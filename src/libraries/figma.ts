/**
 * Live connection to Figma asset libraries. Nothing is stored on the site: the Builder reads the
 * library's published components straight from the Figma REST API in the browser and renders
 * previews on demand. Needs the user's own Figma personal access token (kept in this browser only).
 */

export interface LiveAsset {
  /** "<fileKey>:<slug>" */
  ref: string;
  slug: string;
  name: string;
  category: string;
  /** Figma node per brand ("default" when the asset is the same for every brand) */
  nodes: Record<string, string>;
  /** Figma-hosted thumbnail per brand (fast preview) */
  thumbs: Record<string, string>;
}
export interface LiveLibrary {
  fileKey: string;
  name: string;
  kind: 'icons' | 'images';
  url: string;
  fetchedAt: number;
  assets: LiveAsset[];
}

const TOKEN_KEY = 'wx-figma-token';
const LIBS_KEY = 'wx-live-libs';
const URLS_KEY = 'wx-live-urls';
const URL_TTL = 6 * 24 * 3600 * 1000; // Figma render URLs are temporary; refresh well before they expire

const read = <T,>(k: string, d: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : d;
  } catch {
    return d;
  }
};
const write = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* quota or private mode: works for this session only */
  }
};

export const getToken = () => read<string>(TOKEN_KEY, '');
export const setToken = (t: string) => write(TOKEN_KEY, t.trim());

export class FigmaError extends Error {
  constructor(
    message: string,
    public code: 'no-token' | 'auth' | 'not-found' | 'network' | 'rate' | 'empty',
  ) {
    super(message);
  }
}

async function api<T>(path: string): Promise<T> {
  const token = getToken();
  if (!token) throw new FigmaError('Figma token is missing', 'no-token');
  let res: Response;
  for (let attempt = 1; ; attempt++) {
    try {
      res = await fetch(`https://api.figma.com/v1/${path}`, { headers: { 'X-Figma-Token': token } });
    } catch {
      throw new FigmaError('Figma could not be reached', 'network');
    }
    if (res.status === 429 && attempt < 4) {
      await new Promise((r) => setTimeout(r, (Number(res.headers.get('retry-after')) || 3 * attempt) * 1000));
      continue;
    }
    break;
  }
  if (res.status === 403 || res.status === 401) throw new FigmaError('Figma refused the token', 'auth');
  if (res.status === 404) throw new FigmaError('File not found', 'not-found');
  if (res.status === 429) throw new FigmaError('Figma rate limit', 'rate');
  if (!res.ok) throw new FigmaError(`Figma error ${res.status}`, 'network');
  return res.json() as Promise<T>;
}

/** File key from any Figma file link (design/file/branch). */
export function parseFigmaUrl(url: string) {
  const m = /figma\.com\/(?:design|file)\/([0-9a-zA-Z]{10,})(?:\/branch\/([0-9a-zA-Z]{10,}))?/.exec(url);
  return m ? m[2] || m[1] : '';
}

const slugify = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s/]+/g, '-')
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
const cleanName = (s: string) => s.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '').replace(/^[\s↳]+/, '').trim();
const BRAND = /^Product\w*$/i;

interface PublishedComponent {
  node_id: string;
  name: string;
  thumbnail_url: string;
  containing_frame?: { name?: string; nodeId?: string; pageId?: string; pageName?: string; containingStateGroup?: { name: string; nodeId: string } };
}

/** Reads a library's published components and groups brand variants (Product=MB|SC|BB|XON) into one asset. */
export async function fetchLibrary(fileKey: string, url: string, kind?: LiveLibrary['kind']): Promise<LiveLibrary> {
  const [file, comps] = await Promise.all([
    api<{ name: string }>(`files/${fileKey}?depth=1`),
    api<{ meta: { components: PublishedComponent[] } }>(`files/${fileKey}/components`),
  ]);
  const list = comps.meta.components.filter((c) => !c.name.startsWith('.') && !/\bEXAMPLE\b/i.test(c.containing_frame?.containingStateGroup?.name ?? c.name));
  if (!list.length) throw new FigmaError('No published components in this file', 'empty');

  // Section headings: libraries like Dynamic — Icons 2.0 keep everything on one page and split it with
  // text headings inside a frame ("Navbar", "Main menu"…). Read the top of each page to recover them.
  const headingOf = new Map<string, string>();
  const pageIds = [...new Set(list.map((c) => c.containing_frame?.pageId).filter(Boolean))] as string[];
  type N = { id: string; type: string; name: string; characters?: string; children?: N[] };
  try {
    const r = await api<{ nodes: Record<string, { document: N } | null> }>(`files/${fileKey}/nodes?ids=${encodeURIComponent(pageIds.join(','))}&depth=3`);
    for (const page of Object.values(r.nodes)) {
      for (const top of page?.document.children ?? []) {
        const kids = top.children ?? [];
        const texts = kids.filter((k) => k.type === 'TEXT' && (k.characters ?? k.name).length <= 40);
        if (texts.length < 2) continue;
        let h = '';
        for (const k of kids) {
          if (k.type === 'TEXT') h = (k.characters ?? k.name).trim();
          else if (h) {
            const mark = (n: N) => (headingOf.set(n.id, h), n.children?.forEach(mark));
            mark(k);
          }
        }
      }
    }
  } catch {
    /* headings are a nicety: fall back to page names */
  }

  const groups = new Map<string, LiveAsset>();
  const used = new Map<string, number>();
  for (const c of list) {
    const set = c.containing_frame?.containingStateGroup;
    let base = c.name;
    let brand = 'default';
    if (set) {
      const props = c.name.split(',').map((p) => p.split('=').map((x) => x.trim()));
      const b = props.find(([k]) => BRAND.test(k));
      if (b) brand = b[1].toLowerCase();
      const rest = props.filter(([k]) => !BRAND.test(k)).map(([, v]) => v);
      base = rest.length ? `${set.name} / ${rest.join(' / ')}` : set.name;
    }
    const key = (set?.nodeId ?? c.node_id) + '|' + base;
    let a = groups.get(key);
    if (!a) {
      const s0 = slugify(base) || 'asset';
      const n = (used.get(s0) || 0) + 1;
      used.set(s0, n);
      const slug = n > 1 ? `${s0}-${n}` : s0;
      a = { ref: `${fileKey}:${slug}`, slug, name: base, category: cleanName(headingOf.get(set?.nodeId ?? c.node_id) ?? headingOf.get(c.containing_frame?.nodeId ?? '') ?? c.containing_frame?.pageName ?? file.name), nodes: {}, thumbs: {} };
      groups.set(key, a);
    }
    a.nodes[brand] = c.node_id;
    a.thumbs[brand] = c.thumbnail_url;
  }
  const lib: LiveLibrary = {
    fileKey,
    name: file.name,
    kind: kind ?? (/icon/i.test(file.name) ? 'icons' : 'images'),
    url,
    fetchedAt: Date.now(),
    assets: [...groups.values()],
  };
  return lib;
}

// ---- Connected libraries (manifests cached in this browser)
let libs: LiveLibrary[] = read<LiveLibrary[]>(LIBS_KEY, []);
export const liveLibraries = () => libs;
export function saveLive(lib: LiveLibrary) {
  libs = [...libs.filter((l) => l.fileKey !== lib.fileKey), lib];
  write(LIBS_KEY, libs);
  rebuildIndex();
}
export function removeLive(fileKey: string) {
  libs = libs.filter((l) => l.fileKey !== fileKey);
  write(LIBS_KEY, libs);
  rebuildIndex();
}

let index = new Map<string, { lib: LiveLibrary; asset: LiveAsset }>();
function rebuildIndex() {
  index = new Map(libs.flatMap((lib) => lib.assets.map((asset) => [asset.ref, { lib, asset }] as [string, { lib: LiveLibrary; asset: LiveAsset }])));
}
rebuildIndex();
export const liveAsset = (ref: string) => index.get(ref);

const pickBrand = (rec: Record<string, string>, brand?: string) => {
  const b = (brand ?? document.documentElement.dataset.brand ?? '').toLowerCase();
  return rec[b] ?? rec.default ?? Object.values(rec)[0];
};
export const liveThumb = (ref: string, brand?: string) => {
  const e = index.get(ref);
  return e ? pickBrand(e.asset.thumbs, brand) : '';
};

// ---- On-demand renders (PNG at 2x), batched and cached for a few days
let urls = read<Record<string, { u: string; t: number }>>(URLS_KEY, {});
const pending = new Map<string, { fileKey: string; waiters: ((u: string) => void)[] }>();
let timer = 0;

function flush() {
  timer = 0;
  const byFile = new Map<string, string[]>();
  for (const [id, p] of pending) byFile.set(p.fileKey, [...(byFile.get(p.fileKey) ?? []), id]);
  const batch = new Map(pending);
  pending.clear();
  for (const [fileKey, ids] of byFile) {
    for (let i = 0; i < ids.length; i += 50) {
      const part = ids.slice(i, i + 50);
      api<{ images: Record<string, string | null> }>(`images/${fileKey}?ids=${encodeURIComponent(part.join(','))}&format=png&scale=2`)
        .then((r) => {
          for (const id of part) {
            const u = r.images[id] ?? '';
            if (u) urls[`${fileKey}/${id}`] = { u, t: Date.now() };
            batch.get(id)?.waiters.forEach((w) => w(u));
          }
          write(URLS_KEY, urls);
        })
        .catch(() => part.forEach((id) => batch.get(id)?.waiters.forEach((w) => w(''))));
    }
  }
}

/** Full-quality render URL of an asset for the current (or given) brand. Resolves '' on failure. */
export function liveRender(ref: string, brand?: string): Promise<string> {
  const e = index.get(ref);
  if (!e) return Promise.resolve('');
  const id = pickBrand(e.asset.nodes, brand);
  const hit = urls[`${e.lib.fileKey}/${id}`];
  if (hit && Date.now() - hit.t < URL_TTL) return Promise.resolve(hit.u);
  return new Promise((resolve) => {
    const p = pending.get(id) ?? { fileKey: e.lib.fileKey, waiters: [] };
    p.waiters.push(resolve);
    pending.set(id, p);
    if (!timer) timer = window.setTimeout(flush, 60);
  });
}
export function cachedRender(ref: string, brand?: string) {
  const e = index.get(ref);
  if (!e) return '';
  const hit = urls[`${e.lib.fileKey}/${pickBrand(e.asset.nodes, brand)}`];
  return hit && Date.now() - hit.t < URL_TTL ? hit.u : '';
}
export function clearRenderCache() {
  urls = {};
  write(URLS_KEY, urls);
}

// Resolve only the artwork in the two WandaX Home frames. URLs stay in memory.
export async function homeArtwork(ids: string[], source = 'home') {
  const file = source === 'images' ? '9Pp8g8zwll0en8ymuogOnH'
    : source === 'icons' ? 'xLqv6Ivl9TtRuJYdKRJ502' : '3MbdWPLOGBjBj92Y3EnPYN';
  const params = new URLSearchParams({ids: ids.join(','), format:'png', scale:'2', use_absolute_bounds:'true'});
  const data = await api<{images:Record<string,string|null>}>('images/' + file + '?' + params);
  return data.images;
}

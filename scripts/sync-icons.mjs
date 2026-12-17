#!/usr/bin/env node
/**
 * Sync the Wanda icon library from Figma ("Static — Icons") into src/icons/.
 *
 *   FIGMA_TOKEN=<personal access token, scope file_content:read> node scripts/sync-icons.mjs
 *
 * Output:
 *   src/icons/svg/<slug>.svg          one file per icon (brand variants: <slug>.<brand>.svg)
 *   src/icons/manifest.json           slug, Figma name, group (top frame), category (section heading)
 *
 * Rules (mirrors how the Figma file is organised):
 *   - Every top-level FRAME on the page is a group (General, Sport, Social…).
 *   - A TEXT layer placed directly in that frame starts a new category (System, Casino, Arrows…).
 *   - Every COMPONENT below is an icon. Names starting with "." are private in Figma and skipped.
 *   - A COMPONENT_SET with a Product=MB|SC|BB|XON property is one icon with a variant per brand.
 *   - The icon's neutral grey (#808080) becomes currentColor so it takes the component's color.
 *     Multicolour icons (brand logos) keep their own colours.
 *   - Duplicate names get a -2, -3… suffix and are listed in the manifest under "duplicates".
 */
import fs from 'node:fs/promises';
import path from 'node:path';

const FILE = process.env.FIGMA_ICONS_FILE || 'J3DHQyf6ARy401o7WywySC';
const PAGE = process.env.FIGMA_ICONS_PAGE || '5369:38956';
const TOKEN = process.env.FIGMA_TOKEN;
const OUT = path.resolve(import.meta.dirname, '../src/icons');
const NEUTRAL = /#808080/gi;

if (!TOKEN) {
  console.error('FIGMA_TOKEN is not set. Create a personal access token in Figma (Settings → Security) with file_content:read.');
  process.exit(1);
}

async function api(url) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { 'X-Figma-Token': TOKEN } });
    if (res.ok) return res;
    if ((res.status === 429 || res.status >= 500) && attempt < 6) {
      const wait = Number(res.headers.get('retry-after')) * 1000 || 2000 * attempt;
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}\n${await res.text()}`);
  }
}

const slugify = (s) => s.trim().toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9._-]/g, '');

// 1. Read the page tree
const tree = await (await api(`https://api.figma.com/v1/files/${FILE}/nodes?ids=${encodeURIComponent(PAGE)}`)).json();
const page = tree.nodes[PAGE].document;

const icons = []; // { slug, name, group, category, nodes: { default | mb | sc | bb | xon: nodeId } }
const used = new Map();
const duplicates = [];
const uniqueSlug = (name) => {
  const base = slugify(name);
  const n = (used.get(base) || 0) + 1;
  used.set(base, n);
  if (n > 1) duplicates.push(`${base} → ${base}-${n}`);
  return n > 1 ? `${base}-${n}` : base;
};

for (const top of page.children) {
  if (top.type !== 'FRAME' || top.visible === false) continue;
  let category = top.name;
  const walk = (n) => {
    if (n.visible === false) return;
    if (n.type === 'COMPONENT_SET') {
      if (n.name.startsWith('.')) return;
      const nodes = {};
      for (const v of n.children) {
        const m = /Product=(\w+)/i.exec(v.name);
        nodes[m ? m[1].toLowerCase() : slugify(v.name)] = v.id;
      }
      icons.push({ slug: uniqueSlug(n.name), name: n.name, group: top.name, category, nodes });
      return;
    }
    if (n.type === 'COMPONENT') {
      if (n.name.startsWith('.')) return;
      icons.push({ slug: uniqueSlug(n.name), name: n.name, group: top.name, category, nodes: { default: n.id } });
      return;
    }
    for (const c of n.children || []) {
      c.parent = n;
      walk(c);
    }
  };
  for (const c of top.children || []) {
    if (c.type === 'TEXT') {
      category = (c.characters || c.name).trim();
      continue;
    }
    c.parent = top;
    walk(c);
  }
}

// 2. Render SVGs in batches
const allIds = icons.flatMap((i) => Object.values(i.nodes));
const urls = {};
for (let i = 0; i < allIds.length; i += 80) {
  const ids = allIds.slice(i, i + 80).join(',');
  const r = await (await api(`https://api.figma.com/v1/images/${FILE}?ids=${encodeURIComponent(ids)}&format=svg&svg_include_id=false&svg_simplify_stroke=true`)).json();
  Object.assign(urls, r.images);
}

// 3. Download, normalise, write
await fs.rm(path.join(OUT, 'svg'), { recursive: true, force: true });
await fs.mkdir(path.join(OUT, 'svg'), { recursive: true });

const clean = (svg) => {
  const vb = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? '0 0 24 24';
  const body = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/\n\s*/g, '')
    .replace(NEUTRAL, 'currentColor');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" fill="none">${body}</svg>\n`;
};

const queue = icons.flatMap((icon) => Object.entries(icon.nodes).map(([variant, id]) => ({ icon, variant, id })));
let done = 0;
async function worker() {
  while (queue.length) {
    const { icon, variant, id } = queue.shift();
    if (!urls[id]) throw new Error(`Figma did not render ${icon.name} (${id})`);
    const svg = clean(await (await fetch(urls[id])).text());
    const file = variant === 'default' ? `${icon.slug}.svg` : `${icon.slug}.${variant}.svg`;
    await fs.writeFile(path.join(OUT, 'svg', file), svg);
    if (!svg.includes('currentColor')) icon.multicolor = true;
    done++;
  }
}
await Promise.all(Array.from({ length: 8 }, worker));

const manifest = {
  source: { file: FILE, page: PAGE, name: page.name, syncedAt: new Date().toISOString() },
  icons: icons.map(({ slug, name, group, category, nodes, multicolor }) => ({
    slug,
    name,
    group,
    category,
    ...(nodes.default ? {} : { brands: Object.keys(nodes) }),
    ...(multicolor ? { multicolor: true } : {}),
  })),
  ...(duplicates.length ? { duplicates } : {}),
};
await fs.writeFile(path.join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
console.log(`Synced ${icons.length} icons (${done} files) from Figma.`);
if (duplicates.length) console.warn(`Duplicate names in Figma: ${duplicates.join(', ')}`);

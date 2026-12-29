import { box, catalog } from '../figma/Scene';
import packed from '../figma/catalog.json';
import sourceDoc from '../../tokens/SOURCE.md?raw';
import baselineMetadata from '../../tokens/$metadata.json';

const designFile = '3MbdWPLOGBjBj92Y3EnPYN';
const figmaApi = `https://api.figma.com/v1/files/${designFile}`;
const gitlabApi = `https://git.slygods.com/api/v4/projects/${encodeURIComponent('ys/design/wanda-x')}/repository`;
const tokenSnapshot = sourceDoc.match(/`([a-f\d]{7,40})` \(main/)?.[1] ?? '';
const importedSets = import.meta.glob<unknown>(['../../tokens/**/*.json', '!../../tokens/$metadata.json'], { import: 'default' });

export type Change = { type: 'added' | 'updated' | 'removed'; name: string; detail?: string; url?: string };
export type Report = { revision?: string; baseline?: string; changes: Change[]; checked?: number; skipped?: number; discoveryIncomplete?: boolean; local?: boolean };
export class CheckError extends Error {
  constructor(public code: 'auth' | 'network' | 'rate' | 'data' | 'timeout' | 'http', public status?: number) { super(code); }
}

async function json<T>(url: string, headers: HeadersInit, signal: AbortSignal): Promise<T> {
  const timeout = AbortSignal.timeout(35_000);
  try {
    const response = await fetch(url, { headers, signal: AbortSignal.any([signal, timeout]),
      cache: 'no-store', redirect: 'error', credentials: 'omit' });
    if ([401, 403, 404].includes(response.status)) throw new CheckError('auth', response.status);
    if (response.status === 429) throw new CheckError('rate', response.status);
    if (!response.ok) throw new CheckError('http', response.status);
    return await response.json() as T;
  } catch (error) {
    if (error instanceof CheckError) throw error;
    if (timeout.aborted && !signal.aborted) throw new CheckError('timeout');
    if (error instanceof SyntaxError) throw new CheckError('data');
    throw new CheckError('network');
  }
}

type Color = { r: number; g: number; b: number };
type Paint = { visible?: boolean; type: string; color?: Color; opacity?: number; boundVariables?: { color?: unknown } };
type FigmaNode = { id: string; name: string; type: string; children?: FigmaNode[]; visible?: boolean;
  absoluteBoundingBox?: { width: number; height: number }; rotation?: number; cornerRadius?: number;
  fills?: Paint[]; strokes?: Paint[]; effects?: unknown[]; style?: unknown; characters?: string;
  boundVariables?: unknown; componentPropertyDefinitions?: unknown; componentProperties?: unknown;
};
type FigmaFile = { version: string; document: FigmaNode };
const known = new Map(Object.values(catalog).flatMap((sets) => sets.map((set) => [set.node, set])));
const checkpointKey = `wx-design-check:${designFile}`;
const delimiter = (name: string) => name.replace(/[^a-z]/gi, '').toUpperCase();
const parseProps = (name: string) => Object.fromEntries(name.split(',').flatMap((piece) => {
  const boundary = piece.indexOf('=');
  return boundary > 0 ? [[piece.slice(0, boundary).trim(), piece.slice(boundary + 1).trim()]] : [];
}));
const canonical = (value: unknown) => JSON.stringify(value, (_, item) => {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
  return Object.fromEntries(Object.keys(item).sort().map((key) => [key, item[key]]));
});

// Track only fields that describe a component, without canvas position or unrelated file metadata.
function figmaSignature(node: FigmaNode): unknown {
  return [node.id, node.name, node.type, node.visible, node.absoluteBoundingBox?.width, node.absoluteBoundingBox?.height,
    node.cornerRadius, node.rotation, node.fills, node.strokes, node.effects, node.style, node.characters,
    node.boundVariables, node.componentProperties, node.componentPropertyDefinitions, node.children?.map(figmaSignature)];
}

function componentNodes(root: FigmaNode) {
  const result = new Map<string, FigmaNode>();
  function visit(node: FigmaNode) {
    if (node.type === 'INSTANCE') return;
    if (node.type === 'COMPONENT' || node.type === 'COMPONENT_SET') result.set(node.id, node);
    else node.children?.forEach(visit);
  }
  visit(root);
  return result;
}

async function digest(value: unknown) {
  const serialized = new TextEncoder().encode(canonical(value));
  const hash = await crypto.subtle.digest('SHA-256', serialized);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function differsFromPacked(index: number, node: FigmaNode): boolean {
  const [, , , , style, , , children] = box(index);
  const [fill, stroke, , radius, opacity] = packed.layers[style] as [unknown, unknown, unknown, unknown, number];
  function changedPaint(old: unknown, live?: Paint) {
    if (!Array.isArray(old) || old.length !== 4 || typeof old[0] !== 'number' || live?.visible === false) return false;
    if (!live) return false;
    if (live.type !== 'SOLID' || live.boundVariables?.color) return true;
    if (!live.color) return false;
    const values = [live.color.r, live.color.g, live.color.b, live.opacity ?? 1];
    return values.some((value, channel) => Math.abs(value * 255 - old[channel]) > 1);
  }
  if (changedPaint(fill, node.fills?.[0]) || changedPaint(stroke, node.strokes?.[0])) return true;
  if (typeof radius === 'number' && typeof node.cornerRadius === 'number' && Math.abs(radius - node.cornerRadius) > 1) return true;
  if (node.visible === false || opacity === 0 || ['VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON', 'LINE'].includes(node.type)) return false;
  const visible = node.children?.filter((child) => child.visible !== false);
  if (!visible) return false;
  return visible.length !== children.length || children.some((child, position) => differsFromPacked(child, visible[position]));
}

export async function checkFigmaUpdates(token: string, signal: AbortSignal): Promise<Report> {
  if (!token) throw new CheckError('auth');
  const headers = { 'X-Figma-Token': token };
  // Keep the first request small. Product layouts make a deep document-wide scan expensive.
  const file = await json<FigmaFile>(`${figmaApi}?depth=1`, headers, signal);
  if (!file.version || !Array.isArray(file.document?.children)) throw new CheckError('data');
  const candidates = new Map<string, FigmaNode>();
  const designPages: string[] = [];
  const pageNames = new Set([...Object.keys(catalog), ...[...known.values()].map(({ title }) => title.split('/')[0])].map(delimiter));
  let librarySection = false;
  const addCandidates = (page: FigmaNode, designPage: boolean) => {
    for (const [id, node] of componentNodes(page)) {
      if (known.has(id) || (designPage && !node.name.startsWith('.') && !/\bEXAMPLE\b/i.test(node.name))) candidates.set(id, node);
    }
  };
  for (const page of file.document.children) {
    const label = delimiter(page.name);
    if (['ATOMS', 'MOLECULES', 'ORGANISMS'].includes(label)) librarySection = true;
    if (label === 'PAGES') librarySection = false;
    const designPage = librarySection || pageNames.has(label) || [...componentNodes(page).keys()].some((id) => known.has(id));
    if (designPage && page.id) designPages.push(page.id);
    addCandidates(page, designPage);
  }

  type Nodes = Record<string, { document: FigmaNode } | null>;
  const readNodes = async (ids: string[], depth?: number): Promise<Nodes> => {
    const query = new URLSearchParams({ ids: ids.join(','), version: file.version });
    if (depth !== undefined) query.set('depth', String(depth));
    const result = await json<{ nodes: Nodes }>(`${figmaApi}/nodes?${query}`, headers, signal);
    if (!result.nodes || !ids.some((id) => Object.hasOwn(result.nodes, id))) throw new CheckError('data');
    return result.nodes;
  };
  const recoverable = (error: unknown) => !signal.aborted && error instanceof CheckError && ['network', 'timeout', 'http', 'rate'].includes(error.code);
  let discoveryIncomplete = false;
  let rateLimited = false;
  for (let start = 0; start < designPages.length; start += 24) {
    try {
      const pages = await readNodes(designPages.slice(start, start + 24), 3);
      for (const node of Object.values(pages)) if (node?.document) addCandidates(node.document, true);
    } catch (error) {
      if (!recoverable(error)) throw error;
      discoveryIncomplete = true;
      rateLimited = error instanceof CheckError && error.code === 'rate';
      break;
    }
  }

  const ids = [...new Set([...known.keys(), ...candidates.keys()])];
  const unchecked = new Set(ids);
  // Small sets of IDs bound memory and allow a partial report if a request is too large.
  for (let start = 0; !rateLimited && start < ids.length; start += 28) {
    const batch = ids.slice(start, start + 28);
    try {
      const nodes = await readNodes(batch);
      for (const id of batch) {
        if (!Object.hasOwn(nodes, id)) continue;
        unchecked.delete(id);
        const node = nodes[id]?.document;
        if (node) candidates.set(id, node);
        else candidates.delete(id);
      }
    } catch (error) {
      if (!recoverable(error)) throw error;
      if (error instanceof CheckError && error.code === 'rate') break;
    }
  }
  const baseline = await digest(packed);
  let previous: Record<string, string> = {};
  try {
    const saved = JSON.parse(localStorage.getItem(checkpointKey) ?? '{}');
    if (saved.baseline === baseline) previous = saved.components ?? {};
  } catch { /* Storage is optional. */ }
  const current: Record<string, string> = {};
  const changes: Change[] = [];
  for (const [id, node] of candidates) {
    if (!unchecked.has(id)) current[id] = await digest(figmaSignature(node));
    const set = known.get(id);
    const url = `https://www.figma.com/design/${designFile}/WandaX?node-id=${id.replaceAll(':', '-')}`;
    if (!set) {
      changes.push({ type: 'added', name: node.name, url });
      continue;
    }
    if (unchecked.has(id)) continue;
    const variants = node.type === 'COMPONENT_SET' ? (node.children ?? []).filter((child) => child.type === 'COMPONENT') : [node];
    const byId = new Map(variants.map((variant) => [variant.id, variant]));
    const changedInBuilder = (node.name !== set.title && node.type === 'COMPONENT_SET') || variants.length !== set.options.length || set.options.some((option) => {
      const live = byId.get(option.id);
      if (!live || (node.type === 'COMPONENT_SET' && canonical(parseProps(live.name)) !== canonical(option.props))) return true;
      const [, , width, height] = box(option.root);
      const bounds = live.absoluteBoundingBox;
      return (bounds && !live.rotation && (Math.abs(bounds.width - width) > 1 || Math.abs(bounds.height - height) > 1)) || differsFromPacked(option.root, live);
    });
    if (changedInBuilder || (previous[id] && previous[id] !== current[id])) changes.push({ type: 'updated', name: node.name, url });
  }
  for (const [id, set] of known) if (!unchecked.has(id) && !candidates.has(id)) changes.push({ type: 'removed', name: set.title });
  // Preserve the first successful scan for this Builder catalog as the visual comparison baseline.
  if (!Object.keys(previous).length && !unchecked.size && !discoveryIncomplete) {
    try { localStorage.setItem(checkpointKey, JSON.stringify({ baseline, components: current })); } catch { /* Storage is optional. */ }
  }
  return { revision: file.version, checked: Object.keys(current).length, skipped: unchecked.size, discoveryIncomplete, changes };
}

type Metadata = { tokenSetOrder: string[] };
function metadata(value: unknown): Metadata {
  const sets = (value as Metadata | undefined)?.tokenSetOrder;
  if (!Array.isArray(sets) || !sets.length || !sets.every((path) => typeof path === 'string' && /^[\w-]+(?:\/[\w.-]+)*$/.test(path) && !path.split('/').some((segment) => segment === '..' || segment === '.'))) throw new CheckError('data');
  return { tokenSetOrder: [...new Set(sets)] };
}

function tokenDefinitions(value: unknown, path = '', out = new Map<string, unknown>()) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new CheckError('data');
  if (Object.hasOwn(value, '$value') || Object.hasOwn(value, 'value')) out.set(path, value);
  else for (const [key, child] of Object.entries(value)) {
    if (!key.startsWith('$') && child && typeof child === 'object' && !Array.isArray(child)) tokenDefinitions(child, path ? `${path}.${key}` : key, out);
  }
  return out;
}

async function compareTokens(remote: (path: string) => Promise<unknown>): Promise<Change[]> {
  const source = metadata(await remote('$metadata.json'));
  const oldFiles = new Set(baselineMetadata.tokenSetOrder);
  const newFiles = new Set(source.tokenSetOrder);
  const changes: Change[] = [];
  for (const file of new Set([...oldFiles, ...newFiles])) {
    const old = oldFiles.has(file) ? tokenDefinitions(await importedSets[`../../tokens/${file}.json`]()) : new Map();
    const current = newFiles.has(file) ? tokenDefinitions(await remote(`${file}.json`)) : new Map();
    for (const [name, value] of current) {
      if (!old.has(name)) changes.push({ type: 'added', name, detail: file });
      else if (canonical(old.get(name)) !== canonical(value)) changes.push({ type: 'updated', name, detail: file });
    }
    for (const name of old.keys()) if (!current.has(name)) changes.push({ type: 'removed', name, detail: file });
  }
  for (const [file, old] of [['$metadata.json', baselineMetadata], ['$themes.json', await importedSets['../../tokens/$themes.json']()]] as const) {
    if (canonical(old) !== canonical(await remote(file))) changes.push({ type: 'updated', name: file });
  }
  return changes;
}

export async function checkGitlabTokens(token: string, signal: AbortSignal): Promise<Report> {
  const headers: HeadersInit = token ? { 'PRIVATE-TOKEN': token } : {};
  const branch = await json<{ commit: { id: string } }>(`${gitlabApi}/branches/main`, headers, signal);
  const revision = branch.commit?.id;
  if (!revision || !/^[a-f\d]{40,64}$/.test(revision)) throw new CheckError('data');
  const results = new Map<string, Promise<unknown>>();
  const changes = revision.startsWith(tokenSnapshot) && tokenSnapshot ? [] : await compareTokens((file) => {
    let result = results.get(file);
    if (!result) {
      result = json(`${gitlabApi}/files/${encodeURIComponent(`tokens/${file}`)}/raw?ref=${revision}`, headers, signal);
      results.set(file, result);
    }
    return result;
  });
  return { baseline: tokenSnapshot, revision: revision.slice(0, 8), changes };
}

export async function checkLocalTokens(files: File[]): Promise<Report> {
  const meta = files.find((file) => file.name === '$metadata.json');
  if (!meta) throw new CheckError('data');
  const root = meta.webkitRelativePath.slice(0, -meta.name.length);
  const paths = new Map(files.map((file) => [file.webkitRelativePath, file]));
  const changes = await compareTokens(async (path) => {
    const file = paths.get(root + path);
    if (!file) throw new CheckError('data');
    try { return JSON.parse(await file.text()); } catch { throw new CheckError('data'); }
  });
  return { baseline: tokenSnapshot, changes, local: true };
}

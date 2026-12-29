import packed from '../figma/catalog.json';
import { packCatalog, type Catalog, type CatalogEntry, type CatalogSnapshot, type FigmaNode } from '../figma/catalogSync';
import sourceDoc from '../../tokens/SOURCE.md?raw';
import baselineMetadata from '../../tokens/$metadata.json';
import baselineThemes from '../../tokens/$themes.json';

const designFile = '3MbdWPLOGBjBj92Y3EnPYN';
const figmaApi = `https://api.figma.com/v1/files/${designFile}`;
const gitlabApi = `https://git.slygods.com/api/v4/projects/${encodeURIComponent('ys/design/wanda-x')}/repository`;
const tokenSnapshot = sourceDoc.match(/`([a-f\d]{7,40})` \(main/)?.[1] ?? '';
const importedSets = import.meta.glob<unknown>(['../../tokens/**/*.json', '!../../tokens/$metadata.json', '!../../tokens/$themes.json'], { import: 'default' });

export type Change = { type: 'added' | 'updated' | 'removed'; name: string; detail?: string; url?: string; page?: string; node?: string };
export type SyncProgress = { stage: 'connect' | 'discover' | 'variables' | 'components' | 'save'; done?: number; total?: number };
export type SkippedComponent = { name: string; node: string; reason: string };
export type Report = { revision?: string; baseline?: string; changes: Change[]; checked?: number; skipped?: number; discoveryIncomplete?: boolean; local?: boolean; synced?: boolean; missingBindings?: boolean; skippedComponents?: SkippedComponent[] };
export class CheckError extends Error {
  constructor(public code: 'auth' | 'network' | 'rate' | 'data' | 'timeout' | 'http' | 'storage', public status?: number) { super(code); }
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

type FigmaFile = { version: string; document: FigmaNode };
const delimiter = (name: string) => name.replace(/[^a-z0-9]/gi, '').toUpperCase();
const groups = ['ATOMS', 'MOLECULES', 'ORGANISMS'];
const ignored = new Set(['79220:4707', '79075:3926', '79075:3526', '79215:294208', '79215:4246', '79056:3444', '79056:3449']);
const canonical = (value: unknown) => JSON.stringify(value, (_, item) => {
  if (!item || typeof item !== 'object' || Array.isArray(item)) return item;
  return Object.fromEntries(Object.keys(item).sort().map((key) => [key, item[key]]));
});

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

export async function syncFigmaCatalog(token: string, signal: AbortSignal, active?: CatalogSnapshot, bindings?: Record<string, string>, onProgress?: (progress: SyncProgress) => void) {
  if (!token) throw new CheckError('auth');
  const headers = { 'X-Figma-Token': token };
  const base = active ?? packed as Catalog;
  const known = new Map(Object.entries(base.catalog).flatMap(([page, sets]) => sets.map((set) => [set.node, { page, set }] as const)));
  onProgress?.({ stage: 'connect' });
  const file = await json<FigmaFile>(`${figmaApi}?depth=1`, headers, signal);
  if (!file.version || !Array.isArray(file.document?.children)) throw new CheckError('data');
  const candidates = new Map<string, CatalogEntry>();
  const entries = new Map((active?.entries ?? []).map((entry) => [entry.id, entry]));
  const names = new Map(Object.entries(base.catalog).flatMap(([id, sets]) =>
    [id, ...sets.map(({ title }) => title.split('/')[0])].map((name) => [delimiter(name), id] as const)));
  const designPages = new Map<string, number>();
  let group = -1;
  for (const page of file.document.children) {
    const label = delimiter(page.name);
    const section = groups.indexOf(label);
    if (section !== -1) { group = section; continue; }
    if (label === 'PAGES') group = -1;
    if (group !== -1 || names.has(label)) designPages.set(page.id, Math.max(group, 0));
  }
  type Nodes = Record<string, { document: FigmaNode } | null>;
  const readNodes = async (ids: string[], depth?: number): Promise<Nodes> => {
    const query = new URLSearchParams({ ids: ids.join(','), version: file.version });
    if (depth !== undefined) query.set('depth', String(depth));
    else query.set('geometry', 'paths');
    const result = await json<{ nodes: Nodes }>(`${figmaApi}/nodes?${query}`, headers, signal);
    if (!result.nodes || !ids.some((id) => Object.hasOwn(result.nodes, id))) throw new CheckError('data');
    return result.nodes;
  };
  const recoverable = (error: unknown) => !signal.aborted && error instanceof CheckError && ['network', 'timeout', 'http', 'rate', 'data'].includes(error.code);
  let discoveryIncomplete = false;
  let rateLimited = false;
  const pageIds = [...designPages.keys()];
  onProgress?.({ stage: 'discover', done: 0, total: pageIds.length });
  for (let start = 0; start < pageIds.length; start += 24) {
    const ids = pageIds.slice(start, start + 24);
    try {
      const pages = await readNodes(ids, 3);
      for (const id of ids) {
        const node = pages[id]?.document;
        if (!node) { discoveryIncomplete = true; continue; }
        for (const component of componentNodes(node).values()) {
          if (ignored.has(component.id) || component.name.startsWith('.') || /\bEXAMPLE\b/i.test(component.name)) continue;
          const name = component.name.split('/')[0].trim();
          const family = known.get(component.id)?.page ?? names.get(delimiter(name)) ?? names.get(delimiter(node.name));
          const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          if (!family && (!slug || ['components', 'colors', 'shape', 'icons', 'typography', 'libraries', 'builder', 'demo', 'home-mobile', 'home-desktop', 'token-relations'].includes(slug))) continue;
          const key = family ?? slug;
          const entry = entries.get(key) ?? { id: key, name, group: designPages.get(id)! };
          if (!Object.hasOwn(base.catalog, key)) entries.set(key, entry);
          candidates.set(component.id, entry);
        }
      }
    } catch (error) {
      if (!recoverable(error)) throw error;
      discoveryIncomplete = true;
      if (error instanceof CheckError && error.code === 'rate') { rateLimited = true; break; }
    }
    onProgress?.({ stage: 'discover', done: Math.min(start + 24, pageIds.length), total: pageIds.length });
  }

  type Variables = { meta?: { variables?: Record<string, { id: string; name: string; subscribed_id?: string }> } };
  const variables: Record<string, string> = { ...bindings };
  if (!rateLimited) {
    onProgress?.({ stage: 'variables' });
    try {
      const live = await json<Variables>(`${figmaApi}/variables/local`, headers, signal);
      for (const variable of Object.values(live.meta?.variables ?? {})) {
        variables[variable.id] = variable.name;
        if (variable.subscribed_id) variables[variable.subscribed_id] = variable.name;
      }
    } catch (error) {
      if (signal.aborted || !(error instanceof CheckError)) throw error;
    }
  }
  const ids = [...new Set([...known.keys(), ...candidates.keys()])];
  const unchecked = new Set(ids);
  const removed = new Set<string>();
  const units: { node: FigmaNode; page: string; previous?: Catalog['catalog'][string][number] }[] = [];
  async function load(batch: string[]) {
    try {
      const nodes = await readNodes(batch);
      for (const id of batch) {
        if (!Object.hasOwn(nodes, id)) continue;
        const previous = known.get(id);
        const page = previous?.page ?? candidates.get(id)?.id;
        const node = nodes[id]?.document;
        if (node && page && ['COMPONENT', 'COMPONENT_SET'].includes(node.type)) units.push({ node, page, previous: previous?.set });
        else if (node || !previous || discoveryIncomplete) continue;
        else removed.add(id);
        unchecked.delete(id);
      }
    } catch (error) {
      if (!recoverable(error)) throw error;
      if (error instanceof CheckError && error.code === 'rate') rateLimited = true;
      else if (error instanceof CheckError && [400, 413].includes(error.status ?? 0) && batch.length > 1) {
        const middle = Math.ceil(batch.length / 2);
        await load(batch.slice(0, middle));
        if (!rateLimited) await load(batch.slice(middle));
      }
    }
  }
  onProgress?.({ stage: 'components', done: 0, total: ids.length });
  for (let start = 0; !rateLimited && start < ids.length; start += 12) {
    await load(ids.slice(start, start + 12));
    onProgress?.({ stage: 'components', done: Math.min(start + 12, ids.length), total: ids.length });
  }

  onProgress?.({ stage: 'save' });

  const result = packCatalog(base, units, variables, removed);
  const { catalog, layers, changes, skipped } = result;
  const snapshot = {
    catalog, layers, changes, revision: file.version,
    entries: [...entries.values()].filter(({ id }) => catalog[id]?.length),
  };
  const skippedComponents = [
    ...result.skippedComponents,
    ...Array.from(unchecked, (node) => ({ node, name: known.get(node)?.set.title ?? candidates.get(node)?.name ?? node, reason: 'Source unavailable' })),
  ];
  return { snapshot, checked: units.length - skipped, skipped: skippedComponents.length, discoveryIncomplete, issues: result.issues, skippedComponents };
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
  for (const [file, old] of [['$metadata.json', baselineMetadata], ['$themes.json', baselineThemes]] as const) {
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

import { useSyncExternalStore } from 'react';
import { ICON_CATEGORIES, ICONS } from '../icons';
import { FigmaError, fetchLibrary, liveLibraries, parseFigmaUrl, removeLive, saveLive, type LiveLibrary } from './figma';

/**
 * Asset libraries the Builder can work with.
 * - Static — Icons is part of the Builder (components need it), stored in the repo.
 * - Every other library is connected live from Figma: nothing is copied to the site,
 *   the Builder reads the library in the browser with the user's Figma token.
 */
export interface AssetItem {
  /** Value used in props and code: a plain slug for Static — Icons, "<figmaFileKey>:<slug>" for live libraries */
  ref: string;
  slug: string;
  name: string;
}
export interface AssetLibrary {
  id: string;
  name: string;
  kind: 'icons' | 'images';
  figmaUrl: string;
  live: boolean;
  count: number;
  categories: { category: string; items: AssetItem[] }[];
}

const STATIC: AssetLibrary = {
  id: 'static-icons',
  name: 'Static — Icons',
  kind: 'icons',
  figmaUrl: 'https://www.figma.com/design/J3DHQyf6ARy401o7WywySC/Static-%E2%80%94-Icons?node-id=5369-38956',
  live: false,
  count: ICONS.length,
  categories: ICON_CATEGORIES.map((c) => ({ category: c.category, items: c.icons.map((i) => ({ ref: i.slug, slug: i.slug, name: i.name })) })),
};

/** Team libraries offered in the sidebar (Andrew's list). Any other Figma file can be connected by link. */
export const CATALOGUE: { fileKey: string; name: string; kind: AssetLibrary['kind']; url: string }[] = [
  { fileKey: 'xLqv6Ivl9TtRuJYdKRJ502', name: 'Dynamic — Icons 2.0', kind: 'icons', url: 'https://www.figma.com/design/xLqv6Ivl9TtRuJYdKRJ502/Dynamic---Icons-2.0?node-id=5369-38956' },
  { fileKey: '9Pp8g8zwll0en8ymuogOnH', name: 'Images — Library', kind: 'images', url: 'https://www.figma.com/design/9Pp8g8zwll0en8ymuogOnH/Images-%E2%80%93-Library?node-id=17825-90444' },
];

function fromLive(l: LiveLibrary): AssetLibrary {
  const categories: AssetLibrary['categories'] = [];
  for (const a of l.assets) {
    const c = categories.find((x) => x.category === a.category);
    const item = { ref: a.ref, slug: a.slug, name: a.name };
    if (c) c.items.push(item);
    else categories.push({ category: a.category, items: [item] });
  }
  const known = CATALOGUE.find((c) => c.fileKey === l.fileKey);
  return { id: l.fileKey, name: known?.name ?? l.name, kind: l.kind, figmaUrl: l.url, live: true, count: l.assets.length, categories };
}

const STATIC_KEY = 'wx-static-icons';
const listeners = new Set<() => void>();
let staticOn = (() => {
  try {
    return localStorage.getItem(STATIC_KEY) !== 'off';
  } catch {
    return true;
  }
})();
let loaded: AssetLibrary[] = [];
let busy = new Set<string>();
function refresh() {
  loaded = [...(staticOn ? [STATIC] : []), ...liveLibraries().map(fromLive)];
  listeners.forEach((l) => l());
}
refresh();

/** Connects a Figma library (catalogue id, file key or link). Throws FigmaError with a code the UI explains. */
export async function connectLibrary(input: string) {
  if (input === STATIC.id) {
    staticOn = true;
    try { localStorage.setItem(STATIC_KEY, 'on'); } catch { /* ignore */ }
    return refresh();
  }
  const known = CATALOGUE.find((c) => c.fileKey === input);
  const fileKey = known?.fileKey ?? parseFigmaUrl(input);
  if (!fileKey) throw new FigmaError('Not a Figma file link', 'not-found');
  busy = new Set(busy).add(fileKey);
  refresh();
  try {
    saveLive(await fetchLibrary(fileKey, known?.url ?? input, known?.kind));
  } finally {
    busy = new Set([...busy].filter((b) => b !== fileKey));
    refresh();
  }
}
export function disconnectLibrary(id: string) {
  if (id === STATIC.id) {
    staticOn = false;
    try { localStorage.setItem(STATIC_KEY, 'off'); } catch { /* ignore */ }
  } else removeLive(id);
  refresh();
}

const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));

/** Libraries connected in the Builder (sidebar list). */
export function useLoadedLibraries(kind?: AssetLibrary['kind']) {
  const all = useSyncExternalStore(subscribe, () => loaded);
  return kind ? all.filter((l) => l.kind === kind) : all;
}
export function useConnecting() {
  return useSyncExternalStore(subscribe, () => busy);
}
export { STATIC };

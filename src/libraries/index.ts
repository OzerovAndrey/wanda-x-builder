import { useSyncExternalStore } from 'react';
import { ICON_CATEGORIES, ICONS } from '../icons';
import { RASTER } from './raster';

/**
 * Asset libraries from Figma that the Builder can load. Loaded libraries feed the icon picker,
 * the Icons and Images pages, and later every component slot that takes an asset.
 * To add one: give it a sync (scripts/sync-icons.mjs or scripts/sync-raster.mjs) and an entry here.
 */
export interface AssetItem {
  /** Value used in props and code: a plain slug for Static — Icons, "<library>:<slug>" otherwise */
  ref: string;
  slug: string;
  name: string;
  w?: number;
  h?: number;
}
export interface AssetLibrary {
  id: string;
  name: string;
  kind: 'icons' | 'images';
  figmaUrl: string;
  /** Synced into the repo, so it can be loaded */
  ready: boolean;
  count: number;
  categories: { category: string; items: AssetItem[] }[];
}

function raster(id: string, name: string, kind: AssetLibrary['kind'], figmaUrl: string): AssetLibrary {
  const m = RASTER[id];
  const categories: AssetLibrary['categories'] = [];
  for (const a of m?.assets ?? []) {
    const item = { ref: `${id}:${a.slug}`, slug: a.slug, name: a.name, w: a.w, h: a.h };
    const c = categories.find((x) => x.category === a.category);
    if (c) c.items.push(item);
    else categories.push({ category: a.category, items: [item] });
  }
  return { id, name, kind, figmaUrl, ready: !!m?.assets.length, count: m?.assets.length ?? 0, categories };
}

export const LIBRARIES: AssetLibrary[] = [
  {
    id: 'static-icons',
    name: 'Static — Icons',
    kind: 'icons',
    figmaUrl: 'https://www.figma.com/design/J3DHQyf6ARy401o7WywySC/Static-%E2%80%94-Icons?node-id=5369-38956',
    ready: true,
    count: ICONS.length,
    categories: ICON_CATEGORIES.map((c) => ({ category: c.category, items: c.icons.map((i) => ({ ref: i.slug, slug: i.slug, name: i.name })) })),
  },
  raster('dynamic-icons', 'Dynamic — Icons 2.0', 'icons', 'https://www.figma.com/design/xLqv6Ivl9TtRuJYdKRJ502/Dynamic---Icons-2.0?node-id=5369-38956'),
  raster('images', 'Images — Library', 'images', 'https://www.figma.com/design/9Pp8g8zwll0en8ymuogOnH/Images-%E2%80%93-Library?node-id=17825-90444'),
];

const KEY = 'wx-libs';
const listeners = new Set<() => void>();
const read = (): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (Array.isArray(v)) return v;
  } catch {
    /* ignore */
  }
  return ['static-icons'];
};
let loaded: AssetLibrary[] = LIBRARIES.filter((l) => l.ready && read().includes(l.id));

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(loaded.map((l) => l.id)));
  } catch {
    /* private mode */
  }
  listeners.forEach((l) => l());
}
export function loadLibrary(id: string) {
  const lib = LIBRARIES.find((l) => l.id === id && l.ready);
  if (!lib || loaded.includes(lib)) return;
  loaded = LIBRARIES.filter((l) => l === lib || loaded.includes(l));
  save();
}
export function unloadLibrary(id: string) {
  loaded = loaded.filter((l) => l.id !== id);
  save();
}

/** Libraries loaded into the Builder (sidebar list), in catalogue order. */
export function useLoadedLibraries(kind?: AssetLibrary['kind']) {
  const all = useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => loaded,
  );
  return kind ? all.filter((l) => l.kind === kind) : all;
}

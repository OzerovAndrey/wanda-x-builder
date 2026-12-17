import { useSyncExternalStore } from 'react';
import { ICON_CATEGORIES, type IconMeta } from '../icons';

/**
 * Asset libraries from Figma that component sandboxes can draw from.
 * To add one: sync its assets (like scripts/sync-icons.mjs does for Static — Icons),
 * then add an entry here with `ready: true` and its categories.
 */
export interface AssetLibrary {
  id: string;
  name: string;
  kind: 'icons' | 'images';
  /** Figma file key */
  figma: string;
  /** false = listed as "soon", not selectable yet */
  ready: boolean;
  categories: { category: string; group: string; icons: IconMeta[] }[];
}

export const LIBRARIES: AssetLibrary[] = [
  { id: 'static-icons', name: 'Static — Icons', kind: 'icons', figma: 'J3DHQyf6ARy401o7WywySC', ready: true, categories: ICON_CATEGORIES },
  { id: 'dynamic-icons', name: 'Dynamic — Icons 2.0', kind: 'icons', figma: '', ready: false, categories: [] },
  { id: 'images', name: 'Images — Library', kind: 'images', figma: '', ready: false, categories: [] },
];

const KEY = 'wx-lib';
const listeners = new Set<() => void>();
const readStored = () => {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
};
let current = LIBRARIES.find((l) => l.ready && l.id === readStored()) ?? LIBRARIES[0];

export function setLibrary(id: string) {
  const lib = LIBRARIES.find((l) => l.id === id && l.ready);
  if (!lib || lib === current) return;
  current = lib;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* private mode */
  }
  listeners.forEach((l) => l());
}

/** The asset library selected in the sidebar; sandboxes take icons from it. */
export function useLibrary() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => current,
  );
}

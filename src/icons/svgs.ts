// All icon SVG sources, bundled into one lazily loaded chunk (see ./index.tsx).
const raw = import.meta.glob('./svg/*.svg', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

export const SVGS: Record<string, string> = Object.fromEntries(
  Object.entries(raw).map(([path, src]) => [path.slice('./svg/'.length, -'.svg'.length), src]),
);

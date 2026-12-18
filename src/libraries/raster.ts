/** Raster asset libraries (synced by scripts/sync-raster.mjs). Kept free of other imports so <Icon> can use it. */
export interface RasterAsset {
  slug: string;
  /** Layer name in Figma */
  name: string;
  category: string;
  /** Size in Figma, px */
  w: number;
  h: number;
  /** Brand codes when the asset differs per brand */
  brands?: string[];
}
export interface RasterManifest {
  id: string;
  name: string;
  source: { file: string; syncedAt: string };
  assets: RasterAsset[];
}

const files = import.meta.glob('./*.json', { eager: true, import: 'default' }) as Record<string, RasterManifest>;
export const RASTER: Record<string, RasterManifest> = Object.fromEntries(Object.values(files).map((m) => [m.id, m]));
const index = new Map<string, RasterAsset>(Object.values(RASTER).flatMap((m) => m.assets.map((a) => [`${m.id}:${a.slug}` as string, a] as [string, RasterAsset])));

/** Asset reference used in props and code: "<library>:<slug>", e.g. "dynamic-icons:shop". */
export const rasterAsset = (ref: string) => index.get(ref);

export function rasterUrl(ref: string, brand = document.documentElement.dataset.brand) {
  const [lib, slug] = ref.split(':');
  const a = index.get(ref);
  if (!a) return '';
  const b = a.brands ? (brand && a.brands.includes(brand) ? brand : a.brands[0]) : '';
  return `${import.meta.env.BASE_URL}assets/${lib}/${slug}${b ? '.' + b : ''}.webp`;
}

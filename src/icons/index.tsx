import { useEffect, useState, type SVGProps } from 'react';
import manifest from './manifest.json';
import { rasterAsset, rasterUrl } from '../libraries/raster';

/** Icons from the Figma library "Static — Icons", synced by scripts/sync-icons.mjs. */
export interface IconMeta {
  slug: string;
  /** Layer name in Figma */
  name: string;
  /** Top-level frame in Figma (General, Sport, Social…) */
  group: string;
  /** Section heading inside the frame (Casino, Arrows…) */
  category: string;
  /** Brand codes when the icon differs per brand (Currency) */
  brands?: string[];
  /** Keeps its own colours (logos) instead of following currentColor */
  multicolor?: boolean;
}

export const ICONS: IconMeta[] = manifest.icons as IconMeta[];
export const ICON_SOURCE = manifest.source;
export const iconBySlug = new Map(ICONS.map((i) => [i.slug, i]));

/** Categories in Figma order. */
export const ICON_CATEGORIES: { category: string; group: string; icons: IconMeta[] }[] = [];
for (const icon of ICONS) {
  const last = ICON_CATEGORIES.find((c) => c.category === icon.category && c.group === icon.group);
  if (last) last.icons.push(icon);
  else ICON_CATEGORIES.push({ category: icon.category, group: icon.group, icons: [icon] });
}

let svgs: Record<string, string> | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();
function load() {
  loading ??= import('./svgs').then((m) => {
    svgs = m.SVGS;
    listeners.forEach((l) => l());
  });
  return loading;
}

/** Loads the icon sources once; re-renders when they arrive. */
export function useIconSources() {
  const [, tick] = useState(0);
  useEffect(() => {
    if (svgs) return;
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    load();
    return () => void listeners.delete(l);
  }, []);
  return svgs;
}

const parsed = new Map<string, { viewBox: string; body: string }>();
function parse(src: string) {
  let p = parsed.get(src);
  if (!p) {
    p = { viewBox: /viewBox="([^"]+)"/.exec(src)?.[1] ?? '0 0 24 24', body: src.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '') };
    parsed.set(src, p);
  }
  return p;
}

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  name: string;
  /** Brand code for brand-specific icons; defaults to the page's data-brand. */
  brand?: string;
  size?: number | string;
}

/** Renders a library icon as inline SVG in currentColor. Size defaults to 1em; containers like Button set it. */
export function Icon(props: IconProps) {
  return props.name.includes(':') ? <RasterIcon {...props} /> : <VectorIcon {...props} />;
}

/** Icons from raster libraries (Dynamic — Icons 2.0): "<library>:<slug>", per-brand image. */
function RasterIcon({ name, brand, size, className, style }: IconProps) {
  const a = rasterAsset(name);
  return (
    <img
      src={rasterUrl(name, brand)}
      alt=""
      width={size ?? a?.w}
      height={size ?? a?.h}
      data-icon={name}
      className={className ? `wx-icon wx-icon--raster ${className}` : 'wx-icon wx-icon--raster'}
      style={style}
      loading="lazy"
      decoding="async"
    />
  );
}

function VectorIcon({ name, brand, size, className, ...rest }: IconProps) {
  const sources = useIconSources();
  const meta = iconBySlug.get(name);
  let key = name;
  if (meta?.brands) {
    const b = (brand ?? document.documentElement.dataset.brand ?? meta.brands[0]).toLowerCase();
    key = `${name}.${meta.brands.includes(b) ? b : meta.brands[0]}`;
  }
  const src = sources?.[key];
  const { viewBox, body } = src ? parse(src) : { viewBox: '0 0 24 24', body: '' };
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={viewBox}
      fill="none"
      width={size}
      height={size}
      aria-hidden={rest['aria-label'] ? undefined : true}
      data-icon={name}
      className={className ? `wx-icon ${className}` : 'wx-icon'}
      dangerouslySetInnerHTML={{ __html: body }}
      {...rest}
    />
  );
}

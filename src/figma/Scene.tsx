import { Image, imageProps } from '../components/Image/Image';
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import raw from './catalog.json';
import type { Catalog } from './catalogSync';
import { Progress } from '../components/Progress/Progress';
export type Choice = { id: string; root: number; props: Record<string, string> };
export type SetData = { title: string; node: string; initial: number; options: Choice[] };
type Paint = string | number[] | Paint[] | null;
type Layer = [
  number,
  number,
  number,
  number,
  number,
  number | null,
  number | null,
  number[],
  number,
  string,
  string,
  [number[][], number] | null,
];
type Style = [Paint, Paint, number, number | number[], number, number, number];
type Label = [string, number, number, number, string, string, string];
let { catalog, layers } = raw as Catalog;
export function setSceneCatalog(snapshot: Catalog) {
  ({ catalog, layers } = snapshot);
}
export { catalog };
export const box = (i: number) => layers[i] as Layer;
const aliases: Record<string, string> = {
  'override-slider-start': 'slider-start',
  'override-slider-end': 'slider-end',
  'background-overlay': 'overlay',
  'table-position-bg-active': 'table-bullet-bg-active',
  'table-position-bg-default': 'transparent',
  'menu-block-fill': 'layout-bg',
  'menu-block-border': 'br-primary',
  'menu-banner-border': 'br-secondary',
  'link-neutral-default-invert': 'tt-white',
  'btn-tertiary-invert-color-default': 'tt-white',
  'btn-text-invert-color-default': 'tt-white',
  'gamehall-thumb-providers-background-fill': 'layout-bg',
  'notifications-bonus-popover-border': 'br-primary',
  'fill-subtle-invert': 'br-secondary',
  'badge-icon': 'tt-white',
  'progress-normal-secondary-container': 'progress-indicator-secondary',
  'background-slate2': 'layout-bg',
  'cstm-card-overlay-start': 'overlay',
  'cstm-card-overlay-center': 'overlay',
  'cstm-card-overlay-end': 'transparent',
  'core-grey-700': 'tt-secondary',
  'core-brand60-600': 'layout-bg',
  'core-brand60-700': 'layout-bg',
  'core-brand30-200': 'br-primary',
  'core-brand30-400': 'tt-secondary',
  'core-brand10-500': 'tt-accent1',
  'core-brand-preset-for-gradients-1': 'layout-bg',
  'table-filled-bg': 'table-filled-fill',
  'table-filled-head-bg': 'table-filled-head-fill',
  'table-leaderboard-row-filled-bg': 'table-leaderboard-row-fill-card',
  'table-leaderboard-row-selected-bg': 'table-leaderboard-row-fill-selected',
  'table-leaderboard-row-stripe-bg': 'table-leaderboard-row-fill-stripe',
  'table-leaderboard-filled-bg': 'table-filled-fill',
  'table-leaderboard-filled-head-bg': 'table-filled-head-fill',
  'table-history-row-hover-bg': 'table-history-row-fill-hover',
  'table-history-row-filled-bg': 'table-history-row-fill-card',
  'table-history-panel-bg': 'table-fill',
  'icon-default-primary': 'tt-primary',
  'icon-default-tertiary': 'tt-tertiary',
  'menu-color-primary': 'tt-primary',
  'menu-color-secondary': 'tt-secondary',
  'menu-color-accent': 'tt-accent1',
  'text-default-invert-primary': 'tt-white',
  'text-default-invert-heading': 'tt-white',
  'text-default-invert-secondary': 'fg-inverse-200',
  'text-default-invert-tertiary': 'fg-inverse-300',
  'text-default-heading': 'tt-primary',
  'status-error-text-primary': 'tt-danger',
  'status-error-icon-primary': 'tt-danger',
  'status-success-text-primary': 'tt-success',
  'text-banner-cart-primary': 'tt-white',
  'text-banner-cart-secondary': 'fg-inverse-200',
  'text-banner-cart-tertiary': 'fg-inverse-300',
  'text-brand-secondary': 'tt-accent2',
  'core-brand10-300': 'btn-accent-bg-start-default',
  'core-brand10-600': 'btn-accent-bg-end-default',
  'core-brand-preset-for-gradients-primary-start': 'layout-bg',
  'core-brand-preset-for-gradients-primary-end': 'layout-bg',
  'core-brand-preset-for-gradients-card-start': 'cstm-card-bg-gradient-accent-start',
  'core-brand-preset-for-gradients-card-end': 'cstm-card-bg-gradient-accent-end',
  'core-white-a0': 'transparent',
  'core-white-a50': 'fg-inverse-300',
};
function color(p: Paint, angle = 90): string {
  if (!p) return 'transparent';
  if (p === 'image') return 'var(--br-primary)';
  if (typeof p === 'string') {
    p = aliases[p] || p;
    if (p === 'transparent') return p;
    return 'var(--' + p + ', ' + (/bg|border|br-|fill/.test(p) ? 'transparent' : 'var(--tt-primary)') + ')';
  }
  if (typeof p[0] === 'number') {
    const [r, g, b, a] = p as number[];
    return 'rgba(' + [r, g, b, a / 255].join(',') + ')';
  }
  return 'linear-gradient(' + angle + 'deg,' + (p as Paint[]).map((v) => color(v)).join(',') + ')';
}
export function texts(root: number, out = new Map<number, string>()) {
  const l = box(root);
  if (l[5] !== null) out.set(root, (layers[l[5]] as Label)[0]);
  l[7].forEach((i) => texts(i, out));
  return out;
}
export function scenePaints(root: number) {
  type Role = 'fill' | 'stroke' | 'text' | 'icon';
  const tokens = new Map<string, Set<Role>>();
  const seen = new Set<number>();
  function collect(paint: Paint, role: Role) {
    if (typeof paint === 'string' && paint !== 'image') {
      const roles = tokens.get(paint) ?? new Set<Role>();
      roles.add(role);
      tokens.set(paint, roles);
    }
    if (Array.isArray(paint) && typeof paint[0] !== 'number') (paint as Paint[]).forEach((stop) => collect(stop, role));
  }
  function visit(index: number) {
    if (seen.has(index)) return;
    seen.add(index);
    const [, , , height, style, text, paths, children, , name] = box(index);
    const [fill, stroke, , , opacity] = layers[style] as Style;
    if (!opacity || name === '📐 Sizer' || (text !== null && !height)) return;
    collect(fill, text !== null ? 'text' : paths !== null ? 'icon' : 'fill');
    collect(stroke, 'stroke');
    children.forEach(visit);
  }
  visit(root);
  return Array.from(tokens, ([name, roles]): [string, Role[]] => [name, [...roles]]);
}

type Edits = Record<number, string>;
function LayerView({ index, changes, brand }: { index: number; changes: Edits; brand: string }) {
  const [x, y, w, h, style, txt, paths, children, angle, name, mode, fx] = box(index);
  const [fill, border, weight, r, opacity, clip, ellipse] = layers[style] as Style;
  if (!opacity || name === '📐 Sizer' || (txt !== null && h === 0)) return null;
  const css: CSSProperties = {
    position: 'absolute',
    left: x,
    top: y,
    width: w,
    height: h,
    opacity,
    transformOrigin: '0 0',
    transform: angle ? 'rotate(' + -angle + 'deg)' : undefined,
    borderRadius: ellipse ? '50%' : Array.isArray(r) ? r.map((v) => v + 'px').join(' ') : r || 0,
    overflow: clip ? 'hidden' : undefined,
  };
  if (border && (!w || !h))
    return (
      <div
        style={{
          ...css,
          width: w || weight,
          height: h || weight,
          background: color(border),
          transformOrigin: 'center',
          transform: w ? 'translateY(-50%)' : 'translateX(-50%)',
        }}
      />
    );
  if (txt !== null) {
    const [text, size, bold, line, align, vertical, deco] = layers[txt] as Label;
    const ink = color(fill);
    const grad = ink.startsWith('linear-gradient');
    return (
      <div
        style={{
          ...css,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: vertical === 'CENTER' ? 'center' : vertical === 'BOTTOM' ? 'flex-end' : 'flex-start',
          fontFamily: size >= 20 && bold >= 700 ? 'var(--font-family-heading)' : 'var(--font-family-default)',
          fontSize: size,
          fontWeight: bold,
          lineHeight: line && line < 80 ? line + 'px' : 'normal',
          textAlign: align?.toLowerCase() as CSSProperties['textAlign'],
          textDecoration:
            deco === 'UNDERLINE' ? 'underline' : deco === 'STRIKETHROUGH' ? 'line-through' : undefined,
          color: grad ? 'transparent' : ink,
          background: grad ? ink : undefined,
          backgroundClip: grad ? 'text' : undefined,
          whiteSpace: h <= (line || size * 1.3) + 1 ? 'pre' : 'pre-wrap',
          overflow: 'hidden',
        }}
      >
        {changes[index] ?? text}
      </div>
    );
  }
  if (paths !== null) {
    const ink = color(fill || border);
    return (
      <svg style={{ ...css, overflow: 'visible' }} fill={ink.startsWith('linear-gradient') ? 'currentColor' : ink}>
        {(layers[paths] as [string, string][]).map(([d, rule], i) => (
          <path key={i} d={d} fillRule={rule === 'EVENODD' ? 'evenodd' : 'nonzero'} />
        ))}
      </svg>
    );
  }
  css.background = name === 'Mask' ? 'var(--br-primary)' : color(fill, fx?.[1]);
  const shadows =
    fx?.[0].map(
      ([inner, x, y, blur, spread, r, g, b, a]) =>
        (inner ? 'inset ' : '') +
        [x, y, blur, spread || 0].map((n) => n + 'px').join(' ') +
        ' rgba(' +
        [r * 255, g * 255, b * 255, a].join(',') +
        ')',
    ) || [];
  const start = Array.isArray(fill) ? fill[0] : fill;
  const btn = typeof start === 'string' ? start.match(/^btn-(accent|primary)-bg-(?:start-)?(.*)$/) : null;
  if (btn)
    shadows.splice(0, shadows.length, 'var(--btn-' + btn[1] + '-box-shadow-' + btn[2] + ',0 0 transparent)');
  if (fill === 'tooltip-bg') shadows.push('var(--box-shadow-neutral-md)');
  if (fill === 'dropdown-bg') shadows.splice(0, shadows.length, 'var(--dropdown-box-shadow)');
  if (fill === 'tab-bar-fill') shadows.splice(0, shadows.length, 'var(--tab-bar-box-shadow)');
  if (border && weight) shadows.push('inset 0 0 0 ' + weight + 'px ' + color(border));
  css.boxShadow = shadows.join(',');
  return (
    <div style={css} data-theme={mode || undefined} data-brand={mode ? brand : undefined}>
      {children.map((i, k) => (
        <LayerView brand={brand} key={k} index={i} changes={changes} />
      ))}
    </div>
  );
}
export function Scene({
  set,
  item,
  changes = {},
  compact = false,
  actual = false,
  brand = document.documentElement.dataset.brand || 'mb',
}: {
  set: SetData;
  item: Choice;
  changes?: Edits;
  compact?: boolean;
  actual?: boolean;
  brand?: string;
}) {
  const [, , w, h] = box(item.root);
  const ref = useRef<HTMLDivElement>(null);
  const [width, resize] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current!;
    const obs = new ResizeObserver(() => resize(el.clientWidth));
    resize(el.clientWidth);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  const scale = actual ? 1 : Math.min(1, (width || w) / Math.max(w, 1), (compact ? 116 : 740) / Math.max(h, 1));
  const native = set.title === 'Progress/Circle';
  return (
    <div ref={ref} className="fig-scene" style={{ width: '100%', minWidth: 0 }}>
      <div style={{ position: 'relative', width: w * scale, height: h * scale, margin: 'auto' }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: w,
            height: h,
            transform: 'scale(' + scale + ')',
            transformOrigin: 'top left',
          }}
        >
          {set.title === 'Spinner' ? (
            <svg width={24} height={24} viewBox="0 0 24 24" fill="var(--spinner-thumb)">
              <path d="M12 24 C12.8284 24 13.5 23.3284 13.5 22.5 C13.5 21.6716 12.8284 21 12 21 L12 22.5 L12 24 Z M6.75 21.0933 L6 22.3923 L6.75 21.0933 Z M2.90673 17.25 L1.6077 18 L2.90673 17.25 Z M4.20577 7.5 C4.61998 6.78256 4.37417 5.86518 3.65673 5.45096 C2.93929 5.03675 2.02191 5.28256 1.6077 6 L2.90673 6.75 L4.20577 7.5 Z M12 22.5 L12 21 C10.4202 21 8.86817 20.5841 7.5 19.7942 L6.75 21.0933 L6 22.3923 C7.82423 23.4455 9.89356 24 12 24 L12 22.5 Z M6.75 21.0933 L7.5 19.7942 C6.13183 19.0043 4.99569 17.8682 4.20577 16.5 L2.90673 17.25 L1.6077 18 C2.66092 19.8242 4.17577 21.3391 6 22.3923 L6.75 21.0933 Z M2.90673 17.25 L4.20577 16.5 C3.41586 15.1318 3 13.5798 3 12 L1.5 12 L5.9952e-15 12 C6.69564e-08 14.1064 0.554475 16.1758 1.6077 18 L2.90673 17.25 Z M1.5 12 L3 12 C3 10.4202 3.41586 8.86817 4.20577 7.5 L2.90673 6.75 L1.6077 6 C0.554475 7.82423 -6.69564e-08 9.89356 5.9952e-15 12 L1.5 12 Z" />
            </svg>
          ) : set.title.startsWith('Image/') ? (
            <Image {...imageProps(set.title, item.props)} />
          ) : native ? (
            <Progress part={set.title} v={{ ...item.props, Label: 'true' }} />
          ) : (
            <LayerView brand={brand} index={item.root} changes={changes} />
          )}
        </div>
      </div>
    </div>
  );
}

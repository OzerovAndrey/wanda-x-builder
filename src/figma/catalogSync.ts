import type { SetData } from './Scene';
import themes from '../../tokens/$themes.json';

export type Catalog = { catalog: Record<string, SetData[]>; layers: unknown[] };
export type Matrix = [[number, number, number], [number, number, number]];
type Color = { r: number; g: number; b: number; a?: number };
type Binding = { id: string };
export type Paint = {
  visible?: boolean; type: string; color?: Color; opacity?: number;
  boundVariables?: { color?: Binding }; gradientStops?: { color: Color; boundVariables?: { color?: Binding } }[];
  gradientHandlePositions?: { x: number; y: number }[];
};
type Shape = { path: string; windingRule: string };
export type FigmaNode = {
  id: string; name: string; type: string; children?: FigmaNode[]; visible?: boolean;
  size?: { x: number; y: number }; absoluteBoundingBox?: { width: number; height: number };
  relativeTransform?: Matrix; rotation?: number; cornerRadius?: number; rectangleCornerRadii?: number[];
  fills?: Paint[]; strokes?: Paint[]; strokeWeight?: number; opacity?: number; clipsContent?: boolean;
  effects?: { type: string; visible?: boolean; offset?: { x: number; y: number }; radius: number; spread?: number; color?: Color }[];
  style?: { fontSize?: number; fontWeight?: number; lineHeightPx?: number; textAlignHorizontal?: string; textAlignVertical?: string; textDecoration?: string };
  characters?: string; fillGeometry?: Shape[]; strokeGeometry?: Shape[];
  explicitVariableModes?: Record<string, string>;
  boundVariables?: { fills?: Binding[]; strokes?: Binding[]; textRangeFills?: Binding[] };
};
export type CatalogEntry = { id: string; name: string; group: number };
export type CatalogChange = { type: 'added' | 'updated' | 'removed'; name: string; page: string; node: string };
export type CatalogSnapshot = Catalog & {
  baseline: string;
  revision: string;
  entries: CatalogEntry[];
  changes: CatalogChange[];
};

export const parseProps = (name: string) => Object.fromEntries(name.split(/,\s*(?=[^,=]+=)/).flatMap((piece) => {
  const boundary = piece.indexOf('=');
  return boundary > 0 ? [[piece.slice(0, boundary).trim(), piece.slice(boundary + 1).trim()]] : [];
}));
const toToken = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
const round = (value: number) => Math.round(value * 100) / 100;
const visible = (node: FigmaNode) => node.visible !== false;
const themeModes = new Map(themes.filter(({ name }) => ['Default', 'Inverse'].includes(name))
  .map((theme) => [theme.$figmaModeId, theme.name.toLowerCase()]));
const vectorTypes = new Set(['VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON', 'LINE']);

type Input = { page: string; node: FigmaNode; previous?: SetData };
export function packCatalog(base: Catalog, units: Input[], variables: Record<string, string>, removed: Set<string>) {
  const layers = base.layers.slice();
  const lookup = new Map(layers.map((layer, i) => [JSON.stringify(layer), i]));
  const catalog = Object.fromEntries(Object.entries(base.catalog).map(([id, sets]) => [id, sets.filter((set) => !removed.has(set.node))]));
  const changes: CatalogChange[] = [];
  const issues: Record<string, number> = {};
  const skippedComponents: { name: string; node: string; reason: string }[] = [];
  const intern = (value: unknown) => {
    const key = JSON.stringify(value);
    const existing = lookup.get(key);
    if (existing !== undefined) return existing;
    const index = layers.push(value) - 1;
    lookup.set(key, index);
    return index;
  };
  function rgba(c: Color, opacity = 1) {
    return [c.r, c.g, c.b, (c.a ?? 1) * opacity].map((x) => Math.round(x * 255));
  }
  function paint(value: Paint | undefined, binding?: Binding): unknown {
    if (!value || value.visible === false) return null;
    if (value.type === 'IMAGE') return 'image';
    if (value.gradientStops) return value.gradientStops.map((stop) => paint({ type: 'SOLID', ...stop }));
    const id = value.boundVariables?.color?.id ?? binding?.id;
    if (id) {
      if (!Object.hasOwn(variables, id)) throw new Error('Unresolved color variable');
      return toToken(variables[id]);
    }
    const color = value.color && rgba(value.color, value.opacity);
    return color?.[3] ? color : null;
  }

  function layer(node: FigmaNode, root = false): number {
    const matrix = node.relativeTransform;
    const width = node.size?.x ?? node.absoluteBoundingBox?.width;
    const height = node.size?.y ?? node.absoluteBoundingBox?.height;
    if (width === undefined || height === undefined || (!root && !matrix) || !Number.isFinite(width + height)) {
      throw new Error('Missing layer geometry');
    }
    const vector = vectorTypes.has(node.type);
    const gradient = node.fills?.[0]?.gradientHandlePositions;
    const angle = gradient?.length && gradient[1]
      ? Math.round(Math.atan2(gradient[1].y - gradient[0].y, gradient[1].x - gradient[0].x) * 180 / Math.PI + 90) : 90;
    const shadows = (node.effects ?? []).flatMap((e) => e.visible !== false && e.offset && e.color &&
      ['DROP_SHADOW', 'INNER_SHADOW'].includes(e.type)
      ? [[Number(e.type === 'INNER_SHADOW'), e.offset.x, e.offset.y, e.radius, e.spread ?? 0, e.color.r, e.color.g, e.color.b, e.color.a ?? 1]] : []);
    const fillGeometry = node.fillGeometry ?? [];
    const strokeGeometry = node.strokeGeometry ?? [];
    const shape = vector ? (fillGeometry.length ? fillGeometry : strokeGeometry) : [];
    const fill = paint(node.fills?.[0], node.boundVariables?.fills?.[0] ?? node.boundVariables?.textRangeFills?.[0]);
    const stroke = paint(node.strokes?.[0], node.boundVariables?.strokes?.[0]);
    if (vector && !shape.length && (fill || stroke) && width && height) throw new Error('Missing vector paths');
    const style = intern([vector && !fillGeometry.length ? stroke : fill, stroke, node.strokeWeight ?? null,
      node.rectangleCornerRadii ?? node.cornerRadius ?? null, node.opacity ?? 1, Number(!!node.clipsContent), Number(node.type === 'ELLIPSE')]);
    const text = node.type === 'TEXT' ? intern([
      (node.characters ?? '').replace(/[\w.+-]+@[\w.-]+\.[a-z]+/gi, 'user@example.com').replace(/\+?\d[\d ()-]{9,}\d/g, '000 000 0000'),
      node.style?.fontSize ?? 14, node.style?.fontWeight ?? 400, node.style?.lineHeightPx ?? null,
      node.style?.textAlignHorizontal ?? 'LEFT', node.style?.textAlignVertical ?? 'TOP', node.style?.textDecoration ?? 'NONE',
    ]) : null;
    const rotation = matrix ? -Math.atan2(matrix[1][0], matrix[0][0]) * 180 / Math.PI : (node.rotation ?? 0) * 180 / Math.PI;
    const mode = Object.values(node.explicitVariableModes ?? {}).map((id) => themeModes.get(id)).find(Boolean);
    return intern([
      root ? 0 : round(matrix![0][2]), root ? 0 : round(matrix![1][2]), round(width), round(height),
      style, text, shape.length ? intern(shape.map(({ path, windingRule }) => [path, windingRule])) : null,
      vector ? [] : (node.children ?? []).filter(visible).map((child) => layer(child)),
      root ? 0 : round(rotation), ['Mask', '📐 Sizer'].includes(node.name) ? node.name : '',
      mode ?? '', shadows.length || angle !== 90 ? [shadows, angle] : null,
    ]);
  }

  for (const [page, sets] of Object.entries(base.catalog)) {
    for (const set of sets) if (removed.has(set.node)) changes.push({ type: 'removed', name: set.title, page, node: set.node });
  }
  for (const { page, node, previous } of units) {
    const start = layers.length;
    try {
      const variants = node.type === 'COMPONENT_SET' ? (node.children ?? []).filter((child) => child.type === 'COMPONENT') : [node];
      if (!variants.length) throw new Error('Missing variants');
      const options = variants.map((variant) => ({ id: variant.id, root: layer(variant, true), props: parseProps(variant.name) }));
      if (options.some(({ root }) => !(layers[root] as number[]).slice(2, 4).every((size) => size > 0))) throw new Error('Empty component');
      const initialId = previous?.options[previous.initial]?.id;
      const title = ['88635:10145', '30276:434400'].includes(node.id) ? previous?.title ?? node.name : node.name;
      const set = { title, node: node.id, options, initial: Math.max(0, options.findIndex((option) => option.id === initialId)) };
      if (JSON.stringify(set) === JSON.stringify(previous)) continue;
      if (!Object.hasOwn(catalog, page)) catalog[page] = [];
      const sets = catalog[page];
      const position = sets.findIndex((item) => item.node === node.id);
      if (position === -1) sets.push(set);
      else sets[position] = set;
      changes.push({ type: previous ? 'updated' : 'added', name: title, page, node: node.id });
    } catch (error) {
      for (const value of layers.splice(start)) lookup.delete(JSON.stringify(value));
      if (!(error instanceof Error) || !['Unresolved color variable', 'Missing layer geometry', 'Missing vector paths', 'Missing variants', 'Empty component'].includes(error.message)) throw error;
      issues[error.message] = (issues[error.message] ?? 0) + 1;
      skippedComponents.push({ name: previous?.title ?? node.name, node: node.id, reason: error.message });
    }
  }
  return { catalog, layers, changes, issues, skippedComponents, skipped: skippedComponents.length };
}

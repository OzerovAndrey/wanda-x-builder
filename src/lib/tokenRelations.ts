import usage from '../generated/token-usage.json';
import type { BrandId } from './tokens';

export interface RelationToken {
  source: string;
  type: string;
  value: string | null;
  definition: unknown;
  refs: string[];
  css?: string;
  bindingName?: string;
  modifier?: { type: string; value: string; space?: string; color?: string };
  deprecated?: boolean;
}

export interface TokenSnapshot {
  revision: string | null;
  graph: Record<string, RelationToken>;
}

export type TokenEntry = [path: string, token: RelationToken];

type PaintBinding = { variants: number; fill: boolean; stroke: boolean };
type FigmaSet = { title: string; node: string; bindings: (PaintBinding & { token: string })[] };
type HomeLayout = { device: string; layout: string; parts: { title: string; bindings: { token: string; properties: string[] }[] }[] };
export type UsageEntry =
  | { kind: 'figma'; id: string; title: string; paint: PaintBinding; node: string }
  | { kind: 'style'; id: string }
  | { kind: 'layout'; device: string; layout: string; title: string; properties: string[] };

const components: Record<string, FigmaSet[]> = usage.components;
const layouts: Record<BrandId, HomeLayout[]> = usage.layouts;
const snapshots = import.meta.glob<TokenSnapshot>('../generated/relations-*.json', { import: 'default' });
export const setOrder = usage.sets;

export function loadTokenSnapshot(mode: string) {
  return snapshots[`../generated/relations-${mode}.json`]();
}

export function indexRelations(snapshot: TokenSnapshot, brand: BrandId) {
  const tokens = Object.entries(snapshot.graph);
  const downstream = new Map<string, string[]>();
  const uses = new Map<string, UsageEntry[]>();
  const names = new Map<string, string>();
  const figmaNames = new Map<string, string>();
  for (const [path, token] of tokens) {
    if (token.css) names.set(token.css, path);
    const figmaName = token.css ?? token.bindingName;
    if (figmaName) figmaNames.set(figmaName, path);
    for (const ref of token.refs) {
      const neighbours = downstream.get(ref) ?? [];
      neighbours.push(path);
      downstream.set(ref, neighbours);
    }
  }
  function addUse(path: string | undefined, use: UsageEntry) {
    if (!path) return;
    const entries = uses.get(path) ?? [];
    entries.push(use);
    uses.set(path, entries);
  }
  for (const [id, sets] of Object.entries(components)) {
    for (const { title, node, bindings } of sets) {
      for (const { token, ...paint } of bindings) addUse(figmaNames.get(token), { kind: 'figma', title, node, paint, id });
    }
  }
  for (const [id, cssNames] of Object.entries(usage.styles)) {
    for (const css of cssNames) addUse(names.get(css), { kind: 'style', id });
  }
  for (const { device, layout, parts } of layouts[brand]) {
    for (const { title, bindings } of parts) {
      for (const { token, properties } of bindings) addUse(names.get(token), { kind: 'layout', device, layout, title, properties });
    }
  }
  return { tokens, downstream, uses, names, figmaNames };
}

/** Visit each reachable token once while keeping its nearest distance from the selection. */
export function traceLevels(path: string, adjacent: (path: string) => readonly string[]) {
  const seen = new Set([path]);
  const levels: string[][] = [];
  let current = [path];
  while (current.length) {
    const next: string[] = [];
    for (const token of current) {
      for (const neighbour of adjacent(token)) {
        if (seen.has(neighbour)) continue;
        seen.add(neighbour);
        next.push(neighbour);
      }
    }
    if (next.length) levels.push(next);
    current = next;
  }
  return levels;
}

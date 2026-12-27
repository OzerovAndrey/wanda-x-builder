import usage from '../generated/token-usage.json';
import type { BrandId } from './tokens';

export interface RelationToken {
  source: string;
  type: string;
  value: string | null;
  refs: string[];
  css?: string;
  modifier?: { type: string; value: string; space?: string; color?: string };
  deprecated?: boolean;
}

export interface TokenSnapshot {
  revision: string | null;
  graph: Record<string, RelationToken>;
}

type TokenBinding = { title: string; tokens: string[] };
const componentBindings: Record<string, TokenBinding[]> = usage.components;
const snapshots = import.meta.glob<TokenSnapshot>('../generated/relations-*.json', { import: 'default' });

export function loadTokenSnapshot(mode: string) {
  return snapshots[`../generated/relations-${mode}.json`]();
}

export function indexRelations(snapshot: TokenSnapshot, brand: BrandId) {
  const tokens = Object.entries(snapshot.graph);
  const downstream = new Map<string, string[]>();
  for (const [path, token] of tokens) {
    for (const ref of token.refs) {
      const neighbours = downstream.get(ref) ?? [];
      neighbours.push(path);
      downstream.set(ref, neighbours);
    }
  }
  const names = new Map(tokens.filter(([, token]) => token.css).map(([path, token]) => [token.css, path]));
  const pathsFor = (bindings: TokenBinding[]) => new Set(bindings.flatMap(({ tokens }) => tokens.flatMap((name) => names.get(name) ?? [])));
  const components = Object.entries(componentBindings).map(([id, sets]) => ({ id, paths: pathsFor(sets), sets }));
  const layouts = usage.layouts[brand].map((layout) => ({ ...layout, paths: pathsFor(layout.parts) }));
  return { tokens, downstream, components, layouts };
}

export function traceDependents(path: string, downstream: Map<string, string[]>) {
  const affected = new Set([path]);
  const queue = [path];
  for (const token of queue) {
    for (const dependent of downstream.get(token) ?? []) {
      if (affected.has(dependent)) continue;
      affected.add(dependent);
      queue.push(dependent);
    }
  }
  return affected;
}

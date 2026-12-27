// Build the relationship index from the same sources used to render Builder.
import { readFileSync, writeFileSync } from 'node:fs';

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));
const sourceDoc = readFileSync('tokens/SOURCE.md', 'utf8');
function collectReferences(value, refs) {
  if (typeof value === 'string') {
    for (const [, path] of value.matchAll(/\{([^{}]+)\}/g)) refs.add(path);
  } else if (value && typeof value === 'object') {
    for (const child of Object.values(value)) collectReferences(child, refs);
  }
}

const revision = sourceDoc.match(/Коміт GitLab: `([\da-f]+)`/)?.[1] ?? null;

export function writeTokenGraph(outDir, brand, theme, sources, dictionary, isRendered) {
  const raw = new Map();
  function flatten(node, path, source) {
    if (!node || typeof node !== 'object') return;
    if (Object.hasOwn(node, 'value') || Object.hasOwn(node, '$value')) {
      raw.set(path, { node, source });
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (!key.startsWith('$')) flatten(child, path ? `${path}.${key}` : key, source);
    }
  }
  for (const file of sources) flatten(readJson(file), '', file.slice('tokens/'.length, -'.json'.length));

  const resolved = new Map(dictionary.allTokens.map((token) => [token.path.join('.'), token]));
  const graph = Object.fromEntries(Array.from(raw, ([path, { node, source }]) => {
    const value = node.$value ?? node.value;
    const modifier = node.$extensions?.['studio.tokens']?.modify;
    const refs = new Set();
    collectReferences([value, modifier], refs);
    const token = resolved.get(path);
    const output = token?.$value ?? token?.value;
    const rendered = token && isRendered(token);
    return [path, {
      source,
      type: node.$type ?? node.type ?? token?.$type ?? token?.type ?? '',
      value: typeof output === 'string' || typeof output === 'number' ? String(output) : null,
      refs: [...refs],
      ...(rendered && { css: token.name }),
      ...(modifier && { modifier }),
      ...(node.$deprecated && { deprecated: true }),
    }];
  }));
  writeFileSync(`${outDir}/relations-${brand}-${theme}.json`, JSON.stringify({ revision, graph }));
}

export function writeTokenUsage(outDir) {
  const { catalog, layers } = readJson('src/figma/catalog.json');
  function collectPaint(paint, names) {
    if (typeof paint === 'string' && paint !== 'image') names.add(paint);
    if (Array.isArray(paint) && typeof paint[0] !== 'number') {
      for (const stop of paint) collectPaint(stop, names);
    }
  }
  const components = Object.fromEntries(Object.entries(catalog).map(([id, sets]) => [id, sets.map((set) => {
    const names = new Set();
    const seen = new Set();
    function visit(index) {
      if (seen.has(index)) return;
      seen.add(index);
      const layer = layers[index];
      const [fill, stroke, , , opacity] = layers[layer[4]];
      if (!opacity || layer[9] === '📐 Sizer') return;
      collectPaint(fill, names);
      collectPaint(stroke, names);
      layer[7].forEach(visit);
    }
    set.options.forEach(({ root }) => visit(root));
    return { title: set.title, tokens: [...names].sort() };
  })]));

  const homes = readJson('src/figma/product-homes.json');
  const bindings = readJson('src/figma/home-bindings.json');
  const css = readFileSync('src/figma/product-homes.css', 'utf8');
  const rules = new Map(Array.from(css.matchAll(/\.wx-home \.ph(\d+)\{([^}]*)\}/g), ([, id, body]) => [Number(id), body]));
  const layouts = Object.fromEntries(Object.entries(homes).map(([brand, devices]) => [brand,
    Object.entries(devices).map(([device, { tree }]) => {
      const parts = new Map();
      function visit([, rawName, children, rule], parent = 'Layout') {
        const name = rawName.split('@')[0];
        const part = Object.hasOwn(bindings.pages, name) ? name : parent;
        if (!parts.has(part)) parts.set(part, new Set());
        for (const [, key] of (rules.get(rule) ?? '').matchAll(/var\(--home-([\w-]+)/g)) {
          const token = bindings.tokens[key];
          if (token) parts.get(part).add(token);
        }
        for (const child of children) if (Array.isArray(child)) visit(child, part);
      }
      visit(tree);
      return { device, layout: tree[1], parts: [...parts].map(([title, tokens]) => ({ title, tokens: [...tokens].sort() })) };
    })
  ]));
  writeFileSync(`${outDir}/token-usage.json`, JSON.stringify({ components, layouts }));
}

// Build the relationship index from the same sources used to render Builder.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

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
      definition: value,
      ...(rendered ? { css: token.name } : token && { bindingName: token.name }),
      ...(modifier && { modifier }),
      ...(node.$deprecated && { deprecated: true }),
    }];
  }));
  writeFileSync(`${outDir}/relations-${brand}-${theme}.json`, JSON.stringify({ revision, graph }));
  return secondaryPreviewCss(brand, theme, graph, raw);
}

// Keep draft Accent 2 edits on the same paths used by the exported token sets.
// Relative colours apply the existing Tokens Studio HSL modifiers to the draft seed.
function secondaryPreviewCss(brand, theme, graph, raw) {
  return ['default', 'inverse'].map((seedTheme) => {
    const seed = `${seedTheme}.accent2`;
    const affected = new Set([seed]);
    for (let previous = 0; previous !== affected.size;) {
      previous = affected.size;
      for (const [path, token] of Object.entries(graph)) {
        if (token.refs.some((ref) => affected.has(ref))) affected.add(path);
      }
    }

    function expression(path) {
      if (path === seed) return 'var(--wx-secondary-seed)';
      const token = graph[path];
      const { node } = raw.get(path);
      const value = node.$value ?? node.value;
      if (typeof value !== 'string') throw Error(`Expected a colour expression for ${path}`);
      const color = value.replace(/\{([^{}]+)\}/g, (_, ref) => {
        if (!affected.has(ref)) return graph[ref]?.value ?? `{${ref}}`;
        return graph[ref]?.css ? `var(--${graph[ref].css})` : expression(ref);
      });
      const modifier = token.modifier;
      if (!modifier) return color;
      const amount = Number(modifier.value);
      if (!Number.isFinite(amount) || modifier.space !== 'hsl') throw Error(`Unsupported Accent 2 modifier for ${path}`);
      switch (modifier.type) {
        case 'darken': return `hsl(from ${color} h s calc(l * ${1 - amount}) / alpha)`;
        case 'lighten': return `hsl(from ${color} h s calc(l + (100 - l) * ${amount}) / alpha)`;
        case 'alpha': return `hsl(from ${color} h s l / ${amount})`;
        default: throw Error(`Unsupported Accent 2 modifier for ${path}: ${modifier.type}`);
      }
    }

    const lines = [...affected].filter((path) => graph[path]?.css).map((path) => `  --${graph[path].css}: ${expression(path)};`);
    return `[data-brand="${brand}"][data-theme="${theme}"][data-secondary-source="${seedTheme}"] {\n${lines.join('\n')}\n}`;
  }).join('\n');
}

export function writeTokenUsage(outDir) {
  const { tokenSetOrder: sets } = readJson('tokens/$metadata.json');
  const { catalog, layers } = readJson('src/figma/catalog.json');
  function collectPaint(paint, names) {
    if (typeof paint === 'string' && paint !== 'image') names.add(paint);
    if (Array.isArray(paint) && typeof paint[0] !== 'number') {
      for (const stop of paint) collectPaint(stop, names);
    }
  }
  const variantBindings = {};
  const components = Object.fromEntries(Object.entries(catalog).map(([id, sets]) => [id, sets.map((set) => {
    const counts = new Map();
    for (const { id: variantId, root } of set.options) {
      const paints = { fill: new Set(), text: new Set(), icon: new Set(), stroke: new Set() };
      const seen = new Set();
      function visit(index) {
        if (seen.has(index)) return;
        seen.add(index);
        const layer = layers[index];
        const [fill, stroke, , , opacity] = layers[layer[4]];
        if (!opacity || layer[9] === '📐 Sizer' || (layer[5] !== null && !layer[3])) return;
        collectPaint(fill, paints[layer[5] !== null ? 'text' : layer[6] !== null ? 'icon' : 'fill']);
        collectPaint(stroke, paints.stroke);
        layer[7].forEach(visit);
      }
      visit(root);
      const bindings = new Map();
      for (const [role, names] of Object.entries(paints)) {
        for (const token of names) {
          const roles = bindings.get(token) ?? [];
          roles.push(role);
          bindings.set(token, roles);
        }
      }
      variantBindings[variantId] = Object.fromEntries(bindings);
      for (const [name, roles] of bindings) {
        const entry = counts.get(name) ?? { variants: 0, fill: false, stroke: false };
        entry.variants++;
        entry.fill ||= roles.some((role) => role !== 'stroke');
        entry.stroke ||= roles.includes('stroke');
        counts.set(name, entry);
      }
    }
    return { title: set.title, node: set.node, bindings: [...counts].map(([token, paint]) => ({ token, ...paint })) };
  })]));

  const styles = Object.fromEntries(['Button', 'Divider', 'Image', 'Progress'].map((name) => {
    const dir = `src/components/${name}`;
    const vars = new Set();
    for (const file of readdirSync(dir).filter((file) => /\.(css|tsx)$/.test(file))) {
      for (const [, token] of readFileSync(`${dir}/${file}`, 'utf8').matchAll(/var\(--([\w-]+)/g)) vars.add(token);
    }
    return [name.toLowerCase(), [...vars].sort()];
  }));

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
        const title = name && name !== part ? `${part} / ${name}` : part;
        for (const [, property, value] of (rules.get(rule) ?? '').matchAll(/(?:^|;)([\w-]+):([^;]+)/g)) {
          for (const [, key] of value.matchAll(/var\(--home-([\w-]+)/g)) {
            const token = bindings.tokens[key];
            if (!token) continue;
            if (!parts.has(title)) parts.set(title, new Map());
            const names = parts.get(title);
            if (!names.has(token)) names.set(token, new Set());
            names.get(token).add(property);
          }
        }
        for (const child of children) if (Array.isArray(child)) visit(child, part);
      }
      visit(tree);
      return { device, layout: tree[1], parts: [...parts].map(([title, tokens]) => ({ title, bindings: [...tokens].map(([token, properties]) => ({ token, properties: [...properties].sort() })) })) };
    })
  ]));
  writeFileSync(`${outDir}/token-usage.json`, JSON.stringify({ sets, components, styles, layouts }));
  writeFileSync(`${outDir}/variant-bindings.json`, JSON.stringify(variantBindings));
}

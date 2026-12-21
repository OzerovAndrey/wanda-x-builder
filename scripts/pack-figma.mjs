// Compact the read-only, visible-layer export. No remote URLs or image bytes.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const dir = process.argv[2];
if (!dir) throw Error('Provide the directory containing the Figma layer export');
const read = (file) => JSON.parse(readFileSync(join(dir, file), 'utf8'));
const modeByPath = new Map(
  read('wxs-modes.json')[1].map(([key, v]) => [key, Object.values(v)[0] === '80959:4' ? 'inverse' : 'default']),
);
const fxByPath = new Map();
for (const [effect, keys] of Object.entries(read('wxs-fx.json')))
  for (const key of keys) fxByPath.set(key, JSON.parse(effect));
const sets = read('wxsets.json');
const art = read('wxs-art.json');
const layers = [],
  lookup = new Map(),
  roots = new Map();
const intern = (layer) => {
  const key = JSON.stringify(layer);
  if (!lookup.has(key)) {
    lookup.set(key, layers.length);
    layers.push(layer);
  }
  return lookup.get(key);
};
for (const file of readdirSync(dir)
  .filter((f) => /^wxs-(large|\d+)\.json$/.test(f))
  .sort()) {
  const { dict, names, entries } = read(file);
  const paint = (p) => {
    if (!p || p === 'image') return p;
    if (typeof p === 'string') {
      const token = names[p];
      return token
        ? token
            .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
            .replace(/[^a-zA-Z0-9]+/g, '-')
            .toLowerCase()
        : null;
    }
    if (typeof p[0] === 'number') return p[3] === 0 ? null : p;
    return p.map(paint);
  };

  function layer(id, key) {
    const [x, y, w, h, style, txt, paths, children, , , rotation, name] = dict[id];
    const [fill, stroke, ...rest] = dict[style];
    const text = txt === null ? null : [...dict[txt]];
    if (text) {
      text[0] = text[0]
        .replace(/[\w.+-]+@[\w.-]+\.[a-z]+/gi, 'user@example.com')
        .replace(/\+?\d[\d ()-]{9,}\d/g, '000 000 0000');
    }
    const shape =
      paths === null
        ? null
        : dict[paths].map(([d, rule]) => {
            if (d.startsWith('v') && !art[d]) throw Error('Missing path ' + d);
            return [art[d] || d, rule];
          });
    const result = intern([
      x,
      y,
      w,
      h,
      intern([paint(fill), paint(stroke), ...rest]),
      text ? intern(text) : null,
      shape ? intern(shape) : null,
      children.map((i, n) => layer(i, key + '.' + n)),
      rotation,
      name === 'Mask' || name === '📐 Sizer' ? name : '',
      modeByPath.get(key) || '',
      fxByPath.get(key) || null,
    ]);

    return result;
  }
  for (const [node, id] of entries.flat()) roots.set(node, layer(id, node));
}
const catalog = {};
for (const { id, title, def, variants, node } of sets) {
  // Reconcile the previous export with the current WandaX sections.
  const page = id === 'slider-and-banner' ? (title.startsWith('Banner') ? 'banner' : 'slider') : id;
  const list = (catalog[page] ??= []);
  if (page === 'table' && [
    '79220:4707', '79075:3926', '79075:3526', '79215:294208',
    '79215:4246', '79056:3444', '79056:3449',
  ].includes(node)) continue;
  const options = variants.map((v) => {
    const root = roots.get(v.node);
    if (root === undefined) throw Error('Missing variant ' + v.node + ' ' + title);
    const props = Object.fromEntries(
      v.name
        .split(', ')
        .filter((s) => s.includes('='))
        .map((s) => [s.slice(0, s.indexOf('=')), s.slice(s.indexOf('=') + 1)]),
    );
    return { id: v.node, root, props };
  });
  const item = {
    title: node === '88635:10145' ? 'Table/Cell' : node === '30276:434400' ? 'Table/Cell/Index' : title,
    node,
    options,
    initial: Math.max(
      0,
      variants.findIndex((v) => v.node === def),
    ),
  };
  if (node === '88635:10145' || (id === 'datepicker' && title === 'Datepicker')) list.unshift(item);
  else list.push(item);
}
console.log(Object.keys(catalog).length, Object.values(catalog).flat().length, 'sets', layers.length, 'layers');
writeFileSync('src/figma/catalog.json', JSON.stringify({ catalog, layers }) + '\n');

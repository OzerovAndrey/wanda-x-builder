import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
});
try {
  const { catalog, Scene, box } = await server.ssrLoadModule('/src/figma/Scene.tsx');
  const index = JSON.parse(readFileSync('src/generated/components.json', 'utf8'));
  assert.deepEqual(Object.keys(catalog).sort(), index.map((e) => e.id).sort());
  assert.deepEqual(catalog.table.map(s => [s.title, s.options.length]).sort(), [
    ['Table/Cell', 21], ['Table/Cell/Background', 4], ['Table/Cell/Index', 4],
  ]);
  assert(catalog.banner.every(s => s.title.startsWith('Banner')));
  assert(catalog.slider.every(s => s.title.startsWith('Slider')));
  let count = 0;
  for (const s of Object.values(catalog).flat()) {
    const seen = new Set([s.options[s.initial]]);
    for (const x of seen) {
      const [, , w, h] = box(x.root);
      assert(w > 0 && h > 0, x.id);
      const html = renderToStaticMarkup(createElement(Scene, { set: s, item: x, brand: 'mb' }));
      assert(!/NaN|undefinedpx|Infinitypx/.test(html), x.id);
      for (const k of Object.keys(x.props)) {
        const best = new Map();
        const score = (o) => Object.keys(o.props).filter((j) => o.props[j] === x.props[j]).length;
        for (const o of s.options) {
          const prev = best.get(o.props[k]);
          if (!prev || score(o) > score(prev)) best.set(o.props[k], o);
        }
        for (const v of best.values()) seen.add(v);
      }
      count++;
    }
    assert.equal(seen.size, s.options.length, s.title);
  }
  console.log(
    index.length,
    'pages,',
    Object.values(catalog).flat().length,
    'sets,',
    count,
    'reachable previews rendered',
  );
} finally {
  await server.close();
}

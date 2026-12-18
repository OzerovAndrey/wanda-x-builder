#!/usr/bin/env node
/**
 * Sync raster asset libraries from Figma (3D icons, illustrations) into the Builder.
 *
 *   FIGMA_TOKEN=… node scripts/sync-raster.mjs dynamic-icons|images
 *
 * Output:
 *   public/assets/<lib>/<slug>[.<brand>].webp   one image per asset (and per brand when it differs)
 *   src/libraries/<lib>.json                    manifest: slug, Figma name, category, size, brands
 *
 * Rules:
 *   - A COMPONENT_SET's `Product=MB|SC|BB|XON` property means one asset with a version per brand.
 *     Other variant properties (Type, Theme…) make separate assets: "<set>-<value>".
 *   - Names starting with "." and anything named "… EXAMPLE" (usage demos) are skipped.
 *   - Small assets are exported at 2x (sharp on retina screens), large ones at 1x and capped at MAX_EDGE.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const LIBS = {
  'dynamic-icons': {
    file: 'xLqv6Ivl9TtRuJYdKRJ502',
    name: 'Dynamic — Icons 2.0',
    // node → how to name categories: 'headings' = TEXT layers directly in the frame, otherwise a fixed name
    sources: [
      { node: '7289:258', categories: 'headings' },
      { node: '14218:897', category: 'Graphic icons' },
      { node: '15718:987', category: 'Game experience mood for VIP' },
      { node: '9245:22', category: 'Support' },
    ],
  },
  images: {
    file: '9Pp8g8zwll0en8ymuogOnH',
    name: 'Images — Library',
    // every page except dividers and the cover; category = page name
    sources: 'pages',
  },
};
const MAX_EDGE = 960;
const SMALL = 400; // max edge (px) up to which we export at 2x

const libId = process.argv[2];
const LIB = LIBS[libId];
const TOKEN = process.env.FIGMA_TOKEN;
if (!LIB) {
  console.error(`Usage: node scripts/sync-raster.mjs ${Object.keys(LIBS).join('|')}`);
  process.exit(1);
}
if (!TOKEN) {
  console.error('FIGMA_TOKEN is not set.');
  process.exit(1);
}

async function api(url, tries = 8) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { 'X-Figma-Token': TOKEN } });
    if (res.ok) return res;
    if ((res.status === 429 || res.status >= 500) && attempt < tries) {
      const wait = Math.min(Number(res.headers.get('retry-after')) * 1000 || 5000 * attempt, 120000);
      console.warn(`${res.status} – retry in ${wait / 1000}s`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`${res.status} ${res.statusText} for ${url}\n${(await res.text()).slice(0, 500)}`);
  }
}
const getJson = async (url) => (await api(url)).json();

const slugify = (s) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[\s/]+/g, '-')
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
const cleanName = (s) => s.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, '').replace(/^[\s↳]+/, '').trim();
const BRAND = /^Product\w*$/i;
const skip = (n) => n.visible === false || n.name.startsWith('.') || /\bEXAMPLE\b/i.test(n.name);

// ---- 1. Read Figma tree
let roots; // [{ node, categories?, category? }]
if (LIB.sources === 'pages') {
  const doc = await getJson(`https://api.figma.com/v1/files/${LIB.file}?depth=1`);
  const pages = doc.document.children.filter((p) => !/^[-\s]*$/.test(p.name) && !/^cover$/i.test(p.name.trim()));
  roots = pages.map((p) => ({ node: p.id, category: cleanName(p.name) }));
} else roots = LIB.sources;

const tree = {};
for (let i = 0; i < roots.length; i += 4) {
  const ids = roots.slice(i, i + 4).map((r) => r.node);
  const r = await getJson(`https://api.figma.com/v1/files/${LIB.file}/nodes?ids=${encodeURIComponent(ids.join(','))}`);
  for (const id of ids) tree[id] = r.nodes[id]?.document;
}

const assets = []; // { slug, name, category, w, h, nodes: { default|mb|… : id } }
const used = new Map();
const uniqueSlug = (s) => {
  const n = (used.get(s) || 0) + 1;
  used.set(s, n);
  return n > 1 ? `${s}-${n}` : s;
};
const size = (n) => ({ w: Math.round(n.absoluteBoundingBox?.width ?? 0), h: Math.round(n.absoluteBoundingBox?.height ?? 0) });

function addSet(set, category) {
  const groups = new Map(); // other-props key → { label, nodes }
  for (const v of set.children || []) {
    if (v.type !== 'COMPONENT' || v.visible === false) continue;
    const props = Object.fromEntries(v.name.split(',').map((p) => p.split('=').map((x) => x.trim())));
    const brandKey = Object.keys(props).find((k) => BRAND.test(k));
    const rest = Object.entries(props)
      .filter(([k]) => k !== brandKey)
      .map(([, val]) => val);
    const key = rest.join('-');
    if (!groups.has(key)) groups.set(key, { rest, nodes: {}, first: v });
    groups.get(key).nodes[brandKey ? props[brandKey].toLowerCase() : 'default'] = v.id;
  }
  for (const g of groups.values()) {
    const name = g.rest.length ? `${set.name} / ${g.rest.join(' / ')}` : set.name;
    assets.push({ slug: uniqueSlug(slugify(name) || 'asset'), name, category, ...size(g.first), nodes: g.nodes });
  }
}

function walk(n, root, ctx) {
  if (skip(n)) return;
  if (n.type === 'TEXT' && ctx.parentIsRoot && root.categories === 'headings') {
    ctx.category = n.characters.trim();
    return;
  }
  if (n.type === 'COMPONENT_SET') return addSet(n, ctx.category);
  if (n.type === 'COMPONENT') {
    assets.push({ slug: uniqueSlug(slugify(n.name) || 'asset'), name: n.name, category: ctx.category, ...size(n), nodes: { default: n.id } });
    return;
  }
  if (n.type === 'INSTANCE') return;
  const wasRoot = ctx.parentIsRoot;
  for (const c of n.children || []) {
    ctx.parentIsRoot = false;
    walk(c, root, ctx);
  }
  ctx.parentIsRoot = wasRoot;
}

for (const root of roots) {
  const node = tree[root.node];
  if (!node) {
    console.warn(`Node ${root.node} not found, skipped`);
    continue;
  }
  const ctx = { category: root.category ?? cleanName(node.name), parentIsRoot: true };
  for (const c of node.children || []) {
    ctx.parentIsRoot = true;
    walk(c, root, ctx);
  }
}
console.log(`${LIB.name}: ${assets.length} assets, ${assets.reduce((a, x) => a + Object.keys(x.nodes).length, 0)} images`);

// ---- 2. Render
const jobs = assets.flatMap((a) => Object.entries(a.nodes).map(([variant, id]) => ({ a, variant, id, scale: Math.max(a.w, a.h) <= SMALL ? 2 : 1 })));
const urls = {};
for (const scale of [1, 2]) {
  const ids = jobs.filter((j) => j.scale === scale).map((j) => j.id);
  const batch = scale === 2 ? 50 : 10;
  for (let i = 0; i < ids.length; i += batch) {
    const part = ids.slice(i, i + batch);
    const r = await getJson(`https://api.figma.com/v1/images/${LIB.file}?ids=${encodeURIComponent(part.join(','))}&format=png&scale=${scale}`);
    Object.assign(urls, r.images);
    process.stdout.write(`\rrendered ${Object.keys(urls).length}/${jobs.length}`);
  }
}
console.log();

// ---- 3. Download, convert, write
const outDir = path.resolve(import.meta.dirname, '../public/assets', libId);
await fs.rm(outDir, { recursive: true, force: true });
await fs.mkdir(outDir, { recursive: true });
const failed = [];
const queue = [...jobs];
let done = 0;
async function worker() {
  while (queue.length) {
    const j = queue.shift();
    const url = urls[j.id];
    if (!url) {
      failed.push(`${j.a.name} (${j.variant})`);
      continue;
    }
    try {
      const png = Buffer.from(await (await fetch(url)).arrayBuffer());
      const img = sharp(png).resize({ width: MAX_EDGE * j.scale, height: MAX_EDGE * j.scale, fit: 'inside', withoutEnlargement: true });
      const file = j.variant === 'default' ? `${j.a.slug}.webp` : `${j.a.slug}.${j.variant}.webp`;
      await img.webp({ quality: 82, alphaQuality: 90, effort: 5 }).toFile(path.join(outDir, file));
      j.a.scale = j.scale;
    } catch (e) {
      failed.push(`${j.a.name} (${j.variant}): ${e.message}`);
    }
    if (++done % 50 === 0) process.stdout.write(`\rsaved ${done}/${jobs.length}`);
  }
}
await Promise.all(Array.from({ length: 8 }, worker));
console.log(`\rsaved ${done}/${jobs.length}`);

const manifest = {
  id: libId,
  name: LIB.name,
  source: { file: LIB.file, syncedAt: new Date().toISOString() },
  assets: assets.map(({ slug, name, category, w, h, nodes }) => ({
    slug,
    name,
    category,
    w,
    h,
    ...(nodes.default ? {} : { brands: Object.keys(nodes) }),
  })),
  ...(failed.length ? { failed } : {}),
};
await fs.writeFile(path.resolve(import.meta.dirname, '../src/libraries', `${libId}.json`), JSON.stringify(manifest, null, 1) + '\n');
if (failed.length) console.warn(`Not rendered by Figma: ${failed.length}\n${failed.slice(0, 30).join('\n')}`);

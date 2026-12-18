// Run in a read-only Figma Plugin API context. Return value contains no raster bytes.
export async function exportWanda(figma, groups) {
  const ids = groups.map((g) => g.node);
  const manifests = [];
  for (const { node, id } of groups) {
    const n = await figma.getNodeByIdAsync(node);
    if (!n) throw Error('Missing component ' + node);
    const variants = n.type === 'COMPONENT_SET' ? n.children : [n];
    manifests.push({
      id,
      node,
      title: n.name,
      def: n.defaultVariant?.id || node,
      variants: variants.map((c) => ({ node: c.id, name: c.name })),
    });
  }
  async function layers() {
    const art = {};
    function vec(p) {
      const d = p.data.replace(/-?\d+\.\d+(?:e-\d+)?/g, (m) => String(round(Number(m))));
      let h = 0;
      for (let i = 0; i < d.length; i++) h = (Math.imul(31, h) + d.charCodeAt(i)) | 0;
      const k = 'v' + h;
      if (art[k] && art[k] !== d) throw Error('Conflicting vector keys');
      art[k] = d;
      return k;
    }
    const dict = [],
      index = new Map(),
      vars = new Map();
    const intern = (x) => {
      const s = JSON.stringify(x);
      if (!index.has(s)) {
        index.set(s, dict.length);
        dict.push(x);
      }
      return index.get(s);
    };
    function paint(p) {
      if (!p || p.visible === false) return null;
      if (p.type === 'IMAGE') return 'image';
      if (p.gradientStops)
        return p.gradientStops.map((s) => paint({ color: s.color, boundVariables: s.boundVariables }));
      const id = p.boundVariables?.color?.id;
      if (id) {
        vars.set(id, '');
        return id;
      }
      return p.color ? [p.color.r, p.color.g, p.color.b, p.opacity ?? 1].map((x) => Math.round(x * 255)) : null;
    }
    const round = (x) => Math.round(x * 100) / 100;
    function read(n, root = false) {
      if (!root && !n.visible) return null;
      const text = n.type === 'TEXT',
        vector = ['VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON', 'LINE'].includes(n.type);
      const ref = n.componentPropertyReferences || {};
      const style = [
        paint(n.fills?.[0]),
        paint(n.strokes?.[0]),
        n.strokeWeight,
        n.cornerRadius === figma.mixed
          ? [n.topLeftRadius, n.topRightRadius, n.bottomRightRadius, n.bottomLeftRadius]
          : n.cornerRadius,
        n.opacity,
        n.clipsContent ? 1 : 0,
        n.type === 'ELLIPSE' ? 1 : 0,
      ];
      const t = text
        ? [
            n.characters,
            n.fontSize,
            n.fontWeight,
            n.lineHeight?.value,
            n.textAlignHorizontal,
            n.textAlignVertical,
            n.textDecoration,
          ]
        : null;
      const paths = vector && n.fillGeometry?.length ? n.fillGeometry.map((p) => [vec(p), p.windingRule]) : null;
      const children = !vector && n.children ? n.children.map((c) => read(c)).filter((c) => c !== null) : [];
      return intern([
        root ? 0 : round(n.x),
        root ? 0 : round(n.y),
        round(n.width),
        round(n.height),
        intern(style),
        t ? intern(t) : null,
        paths ? intern(paths) : null,
        children,
        ref.visible || '',
        ref.characters || '',
        n.rotation ? round(n.rotation) : 0,
        n.name,
      ]);
    }
    const entries = [];
    for (const id of ids) {
      const n = await figma.getNodeByIdAsync(id);
      const cs = n.type === 'COMPONENT_SET' ? n.children : [n];
      entries.push(cs.map((c) => [c.id, read(c, true)]));
    }
    const names = {};
    for (const id of vars.keys()) {
      const v = await figma.variables.getVariableByIdAsync(id);
      names[id] = v?.name;
    }
    return { dict, entries, names, art };
  }
  async function modes() {
    const out = [],
      vars = {};
    const seen = {};
    function check(n, key) {
      if (!n.visible) return;
      const m = n.explicitVariableModes || {};
      if (Object.keys(m).length) {
        out.push([key, m]);
        for (let k in m) vars[k] = true;
      }
      if (n.children && n.type !== 'BOOLEAN_OPERATION')
        n.children.filter((c) => c.visible).forEach((c, i) => check(c, key + '.' + i));
    }
    for (const id of ids) {
      const n = await figma.getNodeByIdAsync(id);
      for (const c of n.type === 'COMPONENT_SET' ? n.children : [n]) check(c, c.id);
    }
    for (const k in vars) {
      const v = await figma.variables.getVariableCollectionByIdAsync(k);
      vars[k] = [v?.name, v?.modes];
    }
    return [vars, out];
  }
  async function effects() {
    const map = {},
      refs = {};
    function check(n, key) {
      if (!n.visible) return;
      const eff = (n.effects || [])
        .filter((e) => e.visible && ['DROP_SHADOW', 'INNER_SHADOW'].includes(e.type))
        .map((e) => [
          e.type === 'INNER_SHADOW' ? 1 : 0,
          e.offset.x,
          e.offset.y,
          e.radius,
          e.spread,
          e.color.r,
          e.color.g,
          e.color.b,
          e.color.a,
        ]);
      const gr = n.fills?.[0]?.gradientTransform;
      let angle = gr ? Math.round((Math.atan2(-gr[1][0], gr[1][1]) * 180) / Math.PI + 90) : 90;
      if (eff.length || angle !== 90) {
        const k = JSON.stringify([eff, angle]);
        (map[k] ??= []).push(key);
      }
      if (n.children && n.type !== 'BOOLEAN_OPERATION')
        n.children.filter((c) => c.visible).forEach((c, i) => check(c, key + '.' + i));
    }
    for (const id of ids) {
      const n = await figma.getNodeByIdAsync(id);
      for (const c of n.type === 'COMPONENT_SET' ? n.children : [n]) check(c, c.id);
    }
    return map;
  }
  const { art, ...data } = await layers();
  return {
    'wxsets.json': manifests,
    'wxs-art.json': art,
    'wxs-0.json': data,
    'wxs-modes.json': await modes(),
    'wxs-fx.json': await effects(),
  };
}

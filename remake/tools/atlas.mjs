// Lightmap UVs for this kind of scene: each part is split into a few planar charts
// along its own local axes (or keeps its parametric layout), then charts are packed.
// Far less waste than a general unwrapper on furniture made of rounded boxes and tubes.
import * as THREE from 'three';

const posKey = (p, i) => `${Math.round(p[i * 3] * 5000)},${Math.round(p[i * 3 + 1] * 5000)},${Math.round(p[i * 3 + 2] * 5000)}`;

/** Triangles pressed flat against the room's shell can never be seen (and would leak sky light). */
function cullHidden(m, shell) {
  const kept = [];
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let i = 0; i < m.index.length; i += 3) {
    a.fromArray(m.position, m.index[i] * 3);
    b.fromArray(m.position, m.index[i + 1] * 3);
    c.fromArray(m.position, m.index[i + 2] * 3);
    n.subVectors(b, a).cross(c.clone().sub(a)).normalize();
    const hidden = shell.some(([axis, at, facing]) =>
      n[axis] * facing > 0.95 && [a, b, c].every((p) => Math.abs(p[axis] - at) < 0.0025));
    if (!hidden) kept.push(m.index[i], m.index[i + 1], m.index[i + 2]);
  }
  m.index = Uint32Array.from(kept);
}

function segmentsCross(p, q, r, s) {
  const o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  return o(p, q, r) * o(p, q, s) < 0 && o(r, s, p) * o(r, s, q) < 0;
}

/** Strict overlap of two 2D triangles (touching edges do not count). */
function overlaps(t, u) {
  const shrink = (tri) => {
    const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
    return tri.map(([x, y]) => [cx + (x - cx) * 0.98, cy + (y - cy) * 0.98]);
  };
  const a = shrink(t), b = shrink(u);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) if (segmentsCross(a[i], a[(i + 1) % 3], b[j], b[(j + 1) % 3])) return true;
  }
  const inside = (p, tri) => {
    let sign = 0;
    for (let i = 0; i < 3; i++) {
      const q = tri[i], r = tri[(i + 1) % 3];
      const s = Math.sign((r[0] - q[0]) * (p[1] - q[1]) - (r[1] - q[1]) * (p[0] - q[0]));
      if (s === 0) return false;
      if (sign && s !== sign) return false;
      sign = s;
    }
    return true;
  };
  const mid = (tri) => [(tri[0][0] + tri[1][0] + tri[2][0]) / 3, (tri[0][1] + tri[1][1] + tri[2][1]) / 3];
  return inside(mid(a), b) || inside(mid(b), a);
}

const area2 = (t) => Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])) / 2;

/** Charts for one part: [{ tris: [triangle indices], coords: Map(vertex -> [s, t]) }]. */
function chartsOf(m) {
  const tris = m.index.length / 3;
  const inverse = m.part.frame ? m.part.frame.clone().invert() : new THREE.Quaternion();
  const local = [];
  const v = new THREE.Vector3();
  for (let i = 0; i < m.position.length / 3; i++) {
    local.push(v.fromArray(m.position, i * 3).applyQuaternion(inverse).toArray());
  }
  const direction = new Int8Array(tris);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (let t = 0; t < tris; t++) {
    if (m.param) { direction[t] = 0; continue; }
    a.fromArray(local[m.index[t * 3]]);
    b.fromArray(local[m.index[t * 3 + 1]]);
    c.fromArray(local[m.index[t * 3 + 2]]);
    n.subVectors(b, a).cross(c.sub(a));
    const comp = [n.x, n.y, n.z].map(Math.abs);
    const axis = comp[0] >= comp[1] && comp[0] >= comp[2] ? 0 : comp[1] >= comp[2] ? 1 : 2;
    direction[t] = axis * 2 + (n.getComponent(axis) < 0 ? 1 : 0);
  }
  // join neighbours (by shared edge position) that face the same way
  const parent = Int32Array.from({ length: tris }, (_, i) => i);
  const find = (x) => {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
  };
  const edges = new Map();
  for (let t = 0; t < tris; t++) {
    const keys = [0, 1, 2].map((k) => posKey(m.position, m.index[t * 3 + k]));
    for (let k = 0; k < 3; k++) {
      const e = [keys[k], keys[(k + 1) % 3]].sort().join('|') + `#${direction[t]}`;
      if (edges.has(e)) parent[find(t)] = find(edges.get(e));
      else edges.set(e, t);
    }
  }
  const groups = new Map();
  for (let t = 0; t < tris; t++) {
    const root = find(t);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(t);
  }
  const charts = [];
  for (const list of groups.values()) {
    const dir = direction[list[0]];
    const axis = dir >> 1;
    const [s, r] = axis === 0 ? [2, 1] : axis === 1 ? [0, 2] : [0, 1];
    const coordOf = (i) => (m.param ? [m.param[i * 2], m.param[i * 2 + 1]] : [local[i][s], local[i][r]]);
    // a projection may fold over itself (tubes, rims): split such charts up
    const buckets = [];
    for (const t of list) {
      const shape = [0, 1, 2].map((k) => coordOf(m.index[t * 3 + k]));
      const sliver = area2(shape) < 1e-7;
      let home = null;
      if (list.length > 600 || m.param) home = buckets[0];
      else home = buckets.find((bk) => sliver || !bk.shapes.some((other) => overlaps(shape, other)));
      if (!home) { home = { tris: [], shapes: [] }; buckets.push(home); }
      home.tris.push(t);
      if (!sliver) home.shapes.push(shape);
    }
    for (const bk of buckets) {
      const coords = new Map();
      for (const t of bk.tris) for (let k = 0; k < 3; k++) coords.set(m.index[t * 3 + k], coordOf(m.index[t * 3 + k]));
      charts.push({ tris: bk.tris, coords });
    }
  }
  for (const chart of charts) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [x, y] of chart.coords.values()) {
      x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
    }
    Object.assign(chart, { x0, y0, w: x1 - x0, h: y1 - y0 });
    chart.turn = chart.h > chart.w;
  }
  return charts;
}

/** Skyline bottom-left packing. Returns false if the rectangles do not fit. */
function pack(rects, size) {
  const sky = [{ x: 0, y: 0, w: size }];
  for (const rect of rects) {
    let best = null;
    for (let i = 0; i < sky.length; i++) {
      const x = sky[i].x;
      if (x + rect.w > size) break;
      let y = 0, left = rect.w;
      for (let j = i; left > 0 && j < sky.length; j++) {
        y = Math.max(y, sky[j].y);
        left -= sky[j].w;
      }
      if (y + rect.h > size) continue;
      if (!best || y < best.y) best = { x, y, i };
    }
    if (!best) return false;
    rect.x = best.x;
    rect.y = best.y;
    const node = { x: best.x, y: best.y + rect.h, w: rect.w };
    sky.splice(best.i, 0, node);
    for (let j = best.i + 1; j < sky.length; j++) {
      const over = node.x + node.w - sky[j].x;
      if (over <= 0) break;
      if (over >= sky[j].w) { sky.splice(j, 1); j--; continue; }
      sky[j].x += over;
      sky[j].w -= over;
      break;
    }
    for (let j = 0; j < sky.length - 1; j++) {
      if (sky[j].y === sky[j + 1].y) { sky[j].w += sky[j + 1].w; sky.splice(j + 1, 1); j--; }
    }
  }
  return true;
}

export function unwrap(meshes, size, padding, shell = []) {
  const targets = meshes.filter((m) => m.part.receive);
  const all = [];
  for (const m of targets) {
    cullHidden(m, shell);
    m.charts = chartsOf(m);
    for (const chart of m.charts) all.push({ m, chart });
  }
  const layout = (tpu) => {
    const rects = all.map(({ m, chart }) => {
      const k = tpu * m.part.density;
      const long = Math.max(chart.w, chart.h), short = Math.min(chart.w, chart.h);
      const iw = Math.max(1, Math.ceil(long * k) + 1), ih = Math.max(1, Math.ceil(short * k) + 1);
      return { chart, iw, ih, w: iw + padding * 2, h: ih + padding * 2 };
    });
    rects.sort((a, b) => b.h - a.h || b.w - a.w);
    return pack(rects, size) ? rects : null;
  };
  let lo = 4, hi = 600, best = null;
  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    const result = layout(mid);
    if (result) { best = { tpu: mid, rects: result }; lo = mid; }
    else hi = mid;
  }
  if (!best) throw new Error(`lightmap charts do not fit into ${size}x${size}`);
  for (const rect of best.rects) rect.chart.rect = rect;

  let used = 0;
  for (const m of targets) {
    // vertices are duplicated wherever two charts meet
    const position = [], normal = [], uv = [], color = [], uv1 = [], index = [];
    for (const chart of m.charts) {
      const { rect, x0, y0, w, h, turn } = chart;
      used += rect.w * rect.h;
      const longExt = Math.max(w, h), shortExt = Math.min(w, h);
      const ids = new Map();
      for (const t of chart.tris) {
        for (let k = 0; k < 3; k++) {
          const old = m.index[t * 3 + k];
          if (!ids.has(old)) {
            ids.set(old, position.length / 3);
            for (let c = 0; c < 3; c++) {
              position.push(m.position[old * 3 + c]);
              normal.push(m.normal[old * 3 + c]);
              color.push(m.color[old * 3 + c]);
            }
            uv.push(m.uv[old * 2], m.uv[old * 2 + 1]);
            const [cs, ct] = chart.coords.get(old);
            const along = turn ? ct - y0 : cs - x0;
            const across = turn ? cs - x0 : ct - y0;
            // extremes land on texel centres so filtering stays inside the chart
            const px = rect.x + padding + 0.5 + (longExt > 1e-9 ? (along / longExt) * (rect.iw - 1) : 0);
            const py = rect.y + padding + 0.5 + (shortExt > 1e-9 ? (across / shortExt) * (rect.ih - 1) : 0);
            uv1.push(px / size, py / size);
          }
          index.push(ids.get(old));
        }
      }
    }
    Object.assign(m, {
      position: Float32Array.from(position), normal: Float32Array.from(normal), uv: Float32Array.from(uv),
      color: Float32Array.from(color), uv1: Float32Array.from(uv1), index: Uint32Array.from(index),
    });
    delete m.charts;
  }
  return { texelsPerUnit: best.tpu, charts: all.length, fill: used / (size * size) };
}

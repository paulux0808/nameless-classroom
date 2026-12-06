// The street in the blue hour after four: snow on the pavements, cobbles under a dusting, gas lamps, bare lime
// trees, the houses opposite with their windows lit, and a painted horizon all the way round.
import * as THREE from 'three';
import { quad, lathe, bar, puck, sphere, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { C } from './palette.mjs';
import { level, wallFace } from './shell.mjs';
import { FRONT, T, STREET, SOUTH, FACADE_H } from './layout.mjs';

export const KERB = 0.12;
export const WALK_N = FRONT + T / 2 + 1.4; // the north pavement ends here
export const WALK_S = 12.75; // the south pavement begins here
export const DOME = { cx: 18, cz: 10, r: 40, y0: -2, y1: 40 };

/** The ground: cobbles under a dusting, snow on the pavements, drifts along the kerbs, fields beyond. */
function ground(b) {
  const { x0, x1 } = STREET;
  const z0 = STREET.z0, z1 = STREET.z1;
  b.add(level(x0, WALK_N, x1, WALK_S, 0, 1), { mat: 'cobble', color: '#cfd4df', density: 0.55, jitter: 0 });
  // wheel tracks of old snow along the middle of the carriageway
  for (const z of [9.3, 11.1]) b.add(level(x0, z - 0.26, x1, z + 0.26, 0.004, 1), { mat: 'snow', color: '#b9c2d6', density: 0.3, jitter: 0 });
  // pavements, a step above the cobbles
  b.add(level(x0, z0, x1, WALK_N, KERB, 1), { mat: 'snow', color: C.snow, density: 0.6, jitter: 0 });
  b.add(level(x0, WALK_S, x1, z1, KERB, 1), { mat: 'snow', color: C.snow, density: 0.6, jitter: 0 });
  b.add(quad([x0, 0, WALK_N], [x1, 0, WALK_N], [x1, KERB, WALK_N], [x0, KERB, WALK_N]), { mat: 'plaster', color: C.curb, density: 0.3, jitter: 0 });
  b.add(quad([x1, 0, WALK_S], [x0, 0, WALK_S], [x0, KERB, WALK_S], [x1, KERB, WALK_S]), { mat: 'plaster', color: C.curb, density: 0.3, jitter: 0 });
  // snow banked along both kerbs
  for (const [z, s] of [[WALK_N + 0.35, 1], [WALK_S - 0.4, -1]]) {
    for (let x = x0 + 2; x < x1; x += 2.6 + b.random() * 2.2) {
      b.add(sphere(1, 12, 6), { mat: 'snow', color: C.snow, pos: [x, 0.05, z], scale: [1.3 + b.random() * 1.2, 0.2 + b.random() * 0.12, 0.34 + b.random() * 0.15], density: 0.35, jitter: 0.01 });
    }
  }
  // the fields to the west and east of the row, and the open ground at both ends of the street
  b.add(level(-90, -14, -0.15, z0, 0, 1), { mat: 'snow', color: C.snow, density: 0.08, jitter: 0 });
  b.add(level(36.15, -14, 90, z0, 0, 1), { mat: 'snow', color: C.snow, density: 0.08, jitter: 0 });
  b.add(level(-90, z0, x0, z1 + 8, 0, 1), { mat: 'snow', color: C.snow, density: 0.08, jitter: 0 });
  b.add(level(x1, z0, 90, z1 + 8, 0, 1), { mat: 'snow', color: C.snow, density: 0.08, jitter: 0 });
  b.add(level(x0, z1, x1, z1 + 8, 0, 1), { mat: 'snow', color: C.snow, density: 0.05, jitter: 0 });
}

/** A gas lamp on an iron post, with a lantern that glows and a cap of snow. */
function gasLamp(b, { x, z, power = 24 }) {
  const y = KERB;
  b.add(lathe([[0, 0], [0.13, 0], [0.13, 0.05], [0.09, 0.12], [0.07, 0.4], [0.05, 0.5], [0.04, 3.3], [0.06, 3.4], [0, 3.4]], 12, 45), { mat: 'metal', color: C.iron, pos: [x, y, z], density: 0.5 });
  b.add(bar(V3(x, y + 3.3, z), V3(x, y + 3.52, z), 0.03, 6), { mat: 'metal', color: C.iron, density: 0.4 });
  b.add(rbox(0.3, 0.42, 0.3, 0.02, 1), { mat: 'matte', color: '#ffe3a6', emissive: [1.9, 1.35, 0.6], receive: false, pos: [x, y + 3.75, z], density: 0.3 });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(rbox(0.02, 0.44, 0.02, 0.004, 1), { mat: 'metal', color: C.iron, pos: [x + sx * 0.15, y + 3.75, z + sz * 0.15], density: 0.3 });
  b.add(lathe([[0, 0], [0.24, 0], [0.2, 0.06], [0.04, 0.16], [0, 0.17]], 12, 45), { mat: 'metal', color: C.iron, pos: [x, y + 3.96, z], density: 0.3 });
  b.add(sphere(0.2, 10, 6), { mat: 'snow', color: C.snow, pos: [x, y + 4.07, z], scale: [1, 0.35, 1], density: 0.3, jitter: 0 });
  b.light({ pos: [x, y + 3.75, z], radius: 0.12, color: [1.0, 0.68, 0.36].map((v) => v * power) });
}

/** A bare lime tree: a straight trunk that forks and forks again, a little snow in the forks. */
function limeTree(b, { x, z, h = 3.4, spread = 3.0 }) {
  const y0 = KERB;
  b.add(lathe([[0, 0], [0.34, 0], [0.26, 0.15], [0.17, 0.6], [0.14, h], [0, h]], 10, 50), { mat: 'wood', color: '#4c4036', pos: [x, y0, z], density: 0.6 });
  b.add(sphere(0.55, 10, 6), { mat: 'snow', color: C.snow, pos: [x, y0, z], scale: [1, 0.22, 1], density: 0.3, jitter: 0 });
  const grow = (p, dir, len, r, depth) => {
    const end = p.clone().addScaledVector(dir, len);
    b.add(bar(p, end, Math.max(r, 0.012), depth > 2 ? 5 : 6), { mat: 'wood', color: '#4e4237', density: 0.3, jitter: 0.03 });
    if (depth <= 0) return;
    const n = depth === 3 ? 4 : 2 + Math.floor(b.random() * 2);
    for (let i = 0; i < n; i++) {
      const spin = (i / n) * Math.PI * 2 + b.random() * 0.8;
      const lift = 0.45 + b.random() * 0.35;
      const d = new THREE.Vector3(Math.cos(spin) * (1 - lift) * spread * 0.4, lift * 1.15, Math.sin(spin) * (1 - lift) * spread * 0.4).add(dir.clone().multiplyScalar(0.6)).normalize();
      grow(end, d, len * (0.66 + b.random() * 0.14), r * 0.62, depth - 1);
    }
  };
  grow(V3(x, y0 + h - 0.1, z), V3(0, 1, 0), 1.35, 0.1, 3);
  b.add(sphere(0.2, 8, 5), { mat: 'snow', color: C.snow, pos: [x, y0 + h + 0.55, z], scale: [1, 0.3, 1], density: 0.3, jitter: 0 });
}

/** One window of a house across the street: frame, panes, bars; `lit` windows glow warm behind a half-drawn curtain. */
function houseWindow(b, { x, y, w, h, z, lit = false, tone = 0 }) {
  const f = { mat: 'wood', color: C.trim, density: 0.4, jitter: 0.01 };
  const pane = lit
    ? { mat: 'matte', color: '#ffd9a0', emissive: [1.7 + tone * 0.2, 1.1 + tone * 0.1, 0.5], receive: false, density: 0.2, jitter: 0 }
    : { mat: 'matte', color: C.window, density: 0.2, jitter: 0.04 };
  const zz = z - 0.03;
  b.add(rbox(w, h, 0.03, 0.004, 1), { ...pane, pos: [x, y, zz] });
  if (lit) b.add(rbox(w, h * 0.34, 0.04, 0.004, 1), { mat: 'matte', color: '#e9d7b6', emissive: [0.9, 0.62, 0.3], receive: false, pos: [x + w * 0.2, y + h * 0.33, zz - 0.012], density: 0.2, jitter: 0 });
  const t = 0.07;
  b.add(rbox(w + t * 2, t, 0.08, 0.006, 1), { ...f, pos: [x, y + h / 2 + t / 2, z - 0.04] });
  b.add(rbox(w + t * 2.6, t * 1.1, 0.14, 0.006, 1), { ...f, pos: [x, y - h / 2 - t * 0.5, z - 0.07] });
  for (const s of [-1, 1]) b.add(rbox(t, h, 0.08, 0.006, 1), { ...f, pos: [x + s * (w / 2 + t / 2), y, z - 0.04] });
  b.add(rbox(0.035, h, 0.05, 0.004, 1), { ...f, pos: [x, y, z - 0.05] });
  b.add(rbox(w, 0.035, 0.05, 0.004, 1), { ...f, pos: [x, y + h * 0.12, z - 0.05] });
  b.add(sphere(1, 8, 4), { mat: 'snow', color: C.snow, pos: [x, y - h / 2 - t * 0.2, z - 0.1], scale: [w / 2 + 0.06, 0.06, 0.08], density: 0.25, jitter: 0 });
}

const HOUSES = [
  { x0: -14, x1: -5.4, color: C.stuccoSage, shop: true },
  { x0: -5.4, x1: 3.0, color: C.stucco, shop: false },
  { x0: 3.0, x1: 11.8, color: C.stuccoRose, shop: true },
  { x0: 11.8, x1: 20.6, color: C.stuccoGrey, shop: false },
  { x0: 20.6, x1: 29.2, color: C.stucco, shop: true },
  { x0: 29.2, x1: 37.8, color: C.stuccoSage, shop: false },
  { x0: 37.8, x1: 44.0, color: C.stuccoRose, shop: true },
  { x0: 44.0, x1: 50.0, color: C.stuccoGrey, shop: false },
];
// which upper windows are lit (by house and floor): a living street, never all of it at once
const LIT = new Set(['0:1', '1:2', '2:2', '3:1', '3:3', '4:1', '5:2', '5:3', '6:1', '7:2', '4:3', '1:1']);

/** The row of houses across the street. */
function southRow(b) {
  const zf = SOUTH.z - 0.2;
  HOUSES.forEach((hs, i) => {
    wallFace(b, { axis: 'x', at: zf, from: hs.x0, to: hs.x1, facing: -1, h: SOUTH.h, style: { lower: C.stuccoShade, upper: hs.color, dado: 1.0, mat: 'plaster', density: 0.35 } });
    // end walls between houses, a little proud of the face
    b.add(rbox(0.26, SOUTH.h, 0.3, 0.01, 1), { mat: 'plaster', color: C.cornice, pos: [hs.x0, SOUTH.h / 2, zf - 0.06], density: 0.3, jitter: 0 });
    const w = hs.x1 - hs.x0, cols = Math.max(3, Math.round(w / 2.7));
    const step = w / cols;
    for (let c = 0; c < cols; c++) {
      const x = hs.x0 + step * (c + 0.5);
      for (let fl = 0; fl < 4; fl++) {
        const ground = fl === 0;
        const y = ground ? 1.85 : 3.45 + (fl - 1) * 1.95;
        const h = ground ? (hs.shop ? 1.9 : 1.35) : 1.35;
        const wide = ground && hs.shop ? step * 0.78 : 0.95;
        const lit = ground ? hs.shop : LIT.has(`${i}:${fl}`) && c % 2 === 1;
        houseWindow(b, { x, y: ground && hs.shop ? KERB + 1.2 + h / 2 - 0.3 : y, w: wide, h, z: zf, lit, tone: c % 3 });
      }
    }
    // a string course, a cornice and a cap of snow
    b.add(rbox(w, 0.16, 0.16, 0.01, 1), { mat: 'plaster', color: C.cornice, pos: [(hs.x0 + hs.x1) / 2, 2.95, zf - 0.07], density: 0.3, jitter: 0 });
    b.add(rbox(w + 0.1, 0.34, 0.5, 0.02, 1), { mat: 'plaster', color: C.cornice, pos: [(hs.x0 + hs.x1) / 2, SOUTH.h - 0.17, zf - 0.2], density: 0.3, jitter: 0 });
    b.add(rbox(w + 0.1, 0.16, 0.56, 0.06, 1), { mat: 'snow', color: C.snow, pos: [(hs.x0 + hs.x1) / 2, SOUTH.h + 0.08, zf - 0.2], density: 0.3, jitter: 0 });
    if (hs.shop) {
      // the shop's hanging sign and its warm light spilling onto the snow
      b.add(rbox(1.3, 0.34, 0.05, 0.006, 1), { mat: 'wood', color: '#5a4030', pos: [hs.x0 + 1.4, 3.0, zf - 0.55], density: 0.5 });
      b.add(bar(V3(hs.x0 + 0.8, 3.1, zf - 0.05), V3(hs.x0 + 2.1, 3.1, zf - 0.05), 0.012, 5), { mat: 'metal', color: C.iron, density: 0.3 });
      b.light({ pos: [(hs.x0 + hs.x1) / 2, 2.2, zf - 0.9], radius: 0.2, color: [1.0, 0.62, 0.3].map((v) => v * 14) });
    }
    // a chimney or two
    b.add(rbox(0.7, 1.4, 0.7, 0.02, 1), { mat: 'plaster', color: '#a8826c', pos: [hs.x0 + w * 0.3, SOUTH.h + 0.7, zf + 0.4], density: 0.25, jitter: 0.03 });
    b.add(rbox(0.8, 0.14, 0.8, 0.02, 1), { mat: 'snow', color: C.snow, pos: [hs.x0 + w * 0.3, SOUTH.h + 1.45, zf + 0.4], density: 0.25, jitter: 0 });
  });
}

/** A cylinder of painted horizon, seen from inside: skyline, sky, haze. */
function dome(b) {
  const { cx, cz, r, y0, y1 } = DOME;
  const seg = 96;
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const u = i / seg, a = u * Math.PI * 2;
    for (const [y, v] of [[y0, 0], [y1, 1]]) {
      pos.push(cx + Math.cos(a) * r, y, cz + Math.sin(a) * r);
      uv.push(u, v);
    }
  }
  for (let i = 0; i < seg; i++) {
    const a = i * 2, c = i * 2 + 1, d = i * 2 + 2, e = i * 2 + 3;
    idx.push(a, d, c, d, e, c); // counter-clockwise seen from the middle of the circle: the dome faces inward
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  b.art('dome', 1, 1, [2000, 420], { geometry: g, mat: 'sky', receive: false, occlude: false });
}

/** Where the camera stands in the street for each house (see views.mjs): lamps and trees keep clear of these. */
export const HUB_X = [3.7, 10.9, 17.9, 25.3, 32.3];

export function buildStreet(b) {
  ground(b);
  southRow(b);
  // every lamp and tree stands at least 1.7 m to the side of the places where the camera stands
  for (const x of [-3.5, 5.5, 12.6, 19.8, 27.0, 34.2, 41.4, 48.6]) gasLamp(b, { x, z: WALK_S + 0.35 });
  for (const x of [7.2, 14.2, 21.6, 28.6, 36.0]) gasLamp(b, { x, z: WALK_N - 0.35, power: 22 });
  for (const x of [-0.5, 7.3, 14.4, 21.6, 28.8, 36.2, 43.0]) limeTree(b, { x, z: 13.55, h: 3.4 + b.random() * 0.5 });
  for (const x of [-3, 39]) limeTree(b, { x, z: 7.0, h: 3.2 + b.random() * 0.4 });
  dome(b);
}

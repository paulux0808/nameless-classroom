// A whole head, in head space (origin: the eye line in the middle of the skull, +z forward, +y up, metres):
// painted face, skull, ears, hair, moustache, glasses and hat.
import * as THREE from 'three';
import { torus, tube, lathe, slab, V3 } from '../shapes.mjs';
import { smooth, mix, gridGeometry } from './sdf.mjs';
import { faceOf, FACE_UV, paintSpec } from './facespec.mjs';
import { headMeshes } from './face.mjs';

const deg = Math.PI / 180;
const rgb = (hex) => { const n = parseInt(hex.replace('#', ''), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const linear = (c) => c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
export const HAIR = { black: '#2a211d', brown: '#5a3d28', chestnut: '#7a4c2c', fair: '#b9965f', grey: '#a6a39b', white: '#e4e0d8' };

// hairline: elevation (degrees) above which hair grows, by azimuth from straight ahead
const LINES = {
  full: [[0, 40], [35, 37], [58, 30], [78, 14], [92, 10], [108, -6], [135, -20], [180, -26]],
  high: [[0, 55], [30, 53], [55, 41], [75, 20], [92, 10], [108, -6], [135, -20], [180, -26]],
};
function along(table, a) {
  if (a <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i++) {
    if (a <= table[i][0]) { const t = smooth(table[i - 1][0], table[i][0], a); return mix(table[i - 1][1], table[i][1], t); }
  }
  return table[table.length - 1][1];
}
// how each cut grows: line = hairline, t = thickness (m), crown = extra height on top, ripple = waviness
const STYLES = {
  short: { line: 'full', t: 0.0062, crown: 0.003, ripple: 0 },
  neat: { line: 'full', t: 0.0068, crown: 0.006, ripple: 0.0006, side: 0.3 },
  wavy: { line: 'full', t: 0.0085, crown: 0.012, ripple: 0.0034 },
  receding: { line: 'high', t: 0.0058, crown: 0.003, ripple: 0.0004 },
  curly: { line: 'full', t: 0.0092, crown: 0.017, ripple: 0.0056, side: 0.05 },
  combed: { line: 'full', t: 0.0072, crown: 0.008, ripple: 0.0013, side: 0.2 },
  parted: { line: 'full', t: 0.0080, crown: 0.004, ripple: 0.0012, side: -0.5 },
  bald: { fringe: true, t: 0.0066 },
};

/** Thickness of hair at a point of the skull, and how fully it covers (0..1): the second softens the hairline. */
function hairAt(S, theta, phi, p) {
  const st = STYLES[S.hair.style] || STYLES.short;
  const a = Math.abs(theta) / deg, e = phi / deg;
  let cover, full;
  if (st.fringe) {
    cover = smooth(-34, -22, e) * (1 - smooth(-2, 12, e)) * smooth(86, 106, a);
    full = st.t;
  } else {
    // an uneven hairline, a temple notch, a gentle swell of volume towards the front of the crown
    const line = along(LINES[st.line], a) + 2.2 * Math.sin(theta * 5.3 + 1) + 1.2 * Math.sin(theta * 11.7);
    const swell = 1 + 0.55 * smooth(60, 0, a) * smooth(25, 60, e);
    const flow = 0.5 + 0.5 * Math.sin(theta * 9 + Math.sin(e * 0.09) * 3) * Math.sin(theta * 4.1 + 2);
    cover = smooth(line, line + 10, e);
    full = (st.t + st.crown * smooth(30, 78, e) * swell + st.ripple * flow) * (1 - (st.side ?? 0) * smooth(70, 100, a) * 0.5);
  }
  let t = full * smooth(0, 0.55, cover);
  if (S.mustache) {
    const x = Math.abs(p[0]), y = p[1];
    const half = 0.016 + (-0.0485 - y) * 1.25;
    const m = smooth(half, half - 0.007, x) * smooth(-0.0615, -0.0585, y) * smooth(-0.0475, -0.0497, y);
    if (m > cover) { cover = m; t = Math.max(t, 0.0044 * smooth(0, 0.6, m) * (0.8 + 0.2 * smooth(0.025, 0, x))); }
  }
  if (S.whiskers) { // side whiskers: from the temple down in front of the ear to the jaw
    const x = Math.abs(p[0]), y = p[1], z = p[2];
    const low = S.whiskers === 'long' ? -0.082 : -0.062;
    const m = smooth(0.05, 0.058, x) * smooth(0.058, 0.046, z) * smooth(-0.016, -0.006, z) * smooth(0.034, 0.018, y) * smooth(low - 0.012, low + 0.004, y);
    if (m > cover) { cover = m; t = Math.max(t, 0.0052 * smooth(0, 0.6, m)); }
  }
  return { t, cover };
}

/** The hair as a thin shell over the same grid as the skull, coloured with streaks and darker roots. */
function hairMesh(grid, S, color) {
  const { nc, nr, thetas, phis, pos, nrm } = grid;
  const total = nr * nc + 2;
  const thick = new Float32Array(total), cover = new Float32Array(total);
  const shifted = Float32Array.from(pos);
  for (let v = 0; v < total; v++) {
    const j = v < nr * nc ? Math.floor(v / nc) : -1, i = v % nc;
    const theta = j < 0 ? 0 : thetas[i], phi = j < 0 ? (v === grid.top ? Math.PI / 2 : -Math.PI / 2) : phis[j];
    const h = hairAt(S, theta, phi, [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]]);
    thick[v] = h.t; cover[v] = h.cover;
    const t = Math.max(h.t, 0.0009);
    for (let c = 0; c < 3; c++) shifted[v * 3 + c] += nrm[v * 3 + c] * t;
  }
  const covered = (v) => cover[v] > 0.02;
  const keep = (i, j) => {
    const i2 = (i + 1) % nc;
    const a = j * nc + i, b = j * nc + i2, c = (j + 1) * nc + i, d = (j + 1) * nc + i2;
    if (j < 0) return covered(grid.bottom) || covered(i) || covered(i2);
    if (j >= nr - 1) return covered(grid.top) || covered((nr - 1) * nc + i) || covered((nr - 1) * nc + i2);
    return covered(a) || covered(b) || covered(c) || covered(d);
  };
  const base = rgb(color), skin = rgb(S.skin), spec = { ...grid, pos: shifted };
  const whisker = rgb(S.mustacheColor || color);
  const paint = (v) => {
    const j = v < nr * nc ? Math.floor(v / nc) : 0, i = v % nc;
    const th = thetas[i] ?? 0, ph = phis[j] ?? 0;
    const streak = 0.86 + 0.11 * Math.sin(th * 26 + ph * 9 + Math.sin(ph * 5) * 2) + 0.07 * Math.sin(th * 61 + ph * 3) + 0.05 * Math.sin(ph * 17);
    const root = 0.8 + 0.2 * smooth(0.1, 0.9, cover[v]);
    const onFace = S.mustache && pos[v * 3 + 1] > -0.07 && pos[v * 3 + 1] < -0.04 && Math.abs(pos[v * 3]) < 0.04 && pos[v * 3 + 2] > 0.07;
    const c = onFace ? whisker : base;
    const w = smooth(0.12, 0.75, cover[v]);
    const k = streak * root;
    return [mix(skin[0], c[0] * k, w), mix(skin[1], c[1] * k, w), mix(skin[2], c[2] * k, w)];
  };
  return gridGeometry(spec, { keep, paint });
}

function earShape() {
  const s = new THREE.Shape();
  s.absellipse(0, 0, 0.0185, 0.031, 0, Math.PI * 2, false, 0);
  return s;
}

function glasses(b, F, kind) {
  const E = 0.0315 * F.gap, z = 0.103, ink = kind === 'horn' ? '#2b2420' : '#2e3033';
  const ring = kind === 'horn' ? 0.0028 : 0.0016;
  for (const s of [-1, 1]) {
    b.add(torus(0.0245, ring, 6, 30), { mat: 'metal', color: ink, pos: [s * E, 0.0015, z], density: 1.5, jitter: 0 });
    b.add(tube([[s * (E + 0.0245), 0.008, z - 0.001], [s * 0.0735, 0.0095, z - 0.03], [s * 0.0755, 0.0085, -0.012], [s * 0.0742, -0.016, -0.026]], 0.0014, 0.012, 5), { mat: 'metal', color: ink, density: 1, jitter: 0 });
    b.add(new THREE.CircleGeometry(0.0238, 24), { mat: 'glass', color: '#ffffff', pos: [s * E, 0.0015, z], receive: false, occlude: false, jitter: 0 });
  }
  b.add(tube([[-E + 0.0245, 0.0085, z], [0, 0.0125, z + 0.0015], [E - 0.0245, 0.0085, z]], 0.0015, 0.01, 5), { mat: 'metal', color: ink, density: 1, jitter: 0 });
}

function ears(b, S, skin, ear = 1) {
  for (const s of [-1, 1]) {
    b.at({ pos: [s * 0.0715, -0.012, -0.012], rot: [0, s * (Math.PI / 2 + 0.3), 0], scale: [ear, ear, 1] }, () => {
      b.add(slab(earShape(), 0.009, 0.0035, 12), { mat: 'matte', color: S.skin, density: 3, jitter: 0 });
      b.add(slab(earShape(), 0.004, 0.002, 10), { mat: 'matte', color: S.earInner || '#c58a78', pos: [0, -0.003, 0.0045], scale: [0.55, 0.62, 1], density: 3, jitter: 0 });
    });
  }
}

function hat(b, kind, color) {
  if (kind === 'fedora') {
    b.add(lathe([[0, 0], [0.084, 0], [0.147, 0.006], [0.151, 0.016], [0.13, 0.022], [0.094, 0.026], [0.09, 0.086], [0.081, 0.108], [0.03, 0.113], [0, 0.101]], 28, 40), {
      mat: 'matte', color: color || '#555759', pos: [0, 0.056, -0.004], rot: [-0.07, 0, 0], density: 1.5, jitter: 0.01,
    });
    b.add(lathe([[0.093, 0.026], [0.097, 0.026], [0.095, 0.05], [0.091, 0.05]], 28, 40), { mat: 'matte', color: '#2c2a27', pos: [0, 0.056, -0.004], rot: [-0.07, 0, 0], density: 1.5 });
  } else if (kind === 'cap') {
    b.add(new THREE.SphereGeometry(0.1, 24, 12, 0, Math.PI * 2, 0, 1.42), { mat: 'matte', color: color || '#666a64', pos: [0, 0.046, -0.006], scale: [0.96, 0.78, 1.14], rot: [-0.1, 0, 0], density: 1.5 });
    b.add(new THREE.CylinderGeometry(0.098, 0.1, 0.012, 24), { mat: 'matte', color: '#4d504b', pos: [0, 0.052, -0.006], scale: [1, 1, 1.1], density: 1.5 });
    b.add(new THREE.BoxGeometry(0.1, 0.008, 0.07), { mat: 'matte', color: '#4d504b', pos: [0, 0.052, 0.1], rot: [0.2, 0, 0], density: 1.5 });
  }
}

/** Build one head into the builder's current transform. */
export function buildHead(b, id, S) {
  const F = faceOf(S.face);
  const skin = rgb(S.skin);
  const m = headMeshes(F, { skin, detail: S.detail ?? 2.9 });
  b.art(`face_${id}`, 0.18, 0.22, [FACE_UV.px, FACE_UV.py], { geometry: m.face, albedo: linear(skin), density: 3, jitter: 0 });
  b.add(m.rest, { mat: 'matte', vertexColor: true, color: '#ffffff', density: 1.6, jitter: 0, albedo: linear(skin) });
  ears(b, S, skin, F.ear ?? 1);
  const hairHex = HAIR[S.hair.color] || S.hair.color;
  const g = hairMesh(m.grid, S, hairHex);
  if (g.attributes.position.count) b.add(g, { mat: 'matte', vertexColor: true, color: '#ffffff', density: 1.6, jitter: 0 });
  if (S.bun) { // hair gathered in a knot at the back of the head, and ringlets by the ears
    b.add(new THREE.SphereGeometry(0.052, 20, 14), { mat: 'matte', color: hairHex, pos: [0, 0.022, -0.1], scale: [1.05, 0.82, 0.9], density: 1.6, jitter: 0 });
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) b.add(torus(0.013, 0.0064, 6, 12), { mat: 'matte', color: hairHex, pos: [s * (0.072 + k * 0.001), -0.004 - k * 0.019, 0.004 + k * 0.004], rot: [0, Math.PI / 2, 0], density: 1.6, jitter: 0 });
  }
  if (S.glasses) glasses(b, F, S.glasses === true ? 'wire' : S.glasses);
  if (S.hat) hat(b, S.hat, S.hatColor);
  return m;
}

export { paintSpec };

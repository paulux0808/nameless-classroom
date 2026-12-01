// Stylised people: smooth, simple forms, no photographic detail. Each one is told apart by
// silhouette — build, hair, hat, glasses, coat — and has a head that can turn a little.
import * as THREE from 'three';
import { rbox, sphere, lathe, bar, puck, torus, V3 } from '../../kit/shapes.mjs';
import { C } from './palette.mjs';

const HAIR = { black: '#2b211c', brown: '#5b3d27', chestnut: '#7a4b2a', fair: '#b8925a', grey: '#a8a49b', white: '#e6e2d9' };
export const SKIN = { pale: '#ebc3a2', fair: C.skin1, tan: C.skin2, ruddy: '#d89a78', olive: C.skin3 };

/** The top of a sphere down to `reach` radians from the pole: the cap of hair. */
function cap(r, reach, ws = 20, hs = 10) {
  return new THREE.SphereGeometry(r, ws, hs, 0, Math.PI * 2, 0, reach);
}

const POSES = {
  relaxed: { r: [[0.27, 1.14, 0.02], [0.25, 0.9, 0.08]], l: [[0.27, 1.14, 0.02], [0.25, 0.9, 0.08]] },
  clasped: { r: [[0.25, 1.15, 0.07], [0.05, 1.08, 0.25]], l: [[0.25, 1.15, 0.07], [0.04, 1.06, 0.25]] },
  holding: { r: [[0.25, 1.14, 0.1], [0.1, 1.26, 0.27]], l: [[0.25, 1.14, 0.1], [0.12, 1.2, 0.25]] },
  point: { r: [[0.3, 1.3, 0.2], [0.24, 1.33, 0.5]], l: [[0.27, 1.14, 0.02], [0.25, 0.9, 0.08]] },
  hips: { r: [[0.37, 1.18, 0.0], [0.22, 1.0, 0.06]], l: [[0.37, 1.18, 0.0], [0.22, 1.0, 0.06]] },
  write: { r: [[0.31, 1.38, 0.2], [0.2, 1.52, 0.42]], l: [[0.27, 1.14, 0.04], [0.2, 0.96, 0.14]] },
  welcome: { r: [[0.34, 1.18, 0.12], [0.34, 1.12, 0.38]], l: [[0.34, 1.18, 0.12], [0.34, 1.12, 0.38]] },
  chin: { r: [[0.22, 1.2, 0.14], [0.06, 1.46, 0.16]], l: [[0.25, 1.14, 0.1], [0.12, 1.1, 0.2]] },
};

/**
 * One person standing at `pos`, facing along +z rotated by `ry`.
 * opts: height, build, skin, hair {style, color}, hat 'fedora'|'cap'|null, glasses, mustache,
 *       outfit { kind: 'suit'|'shirt'|'coat'|'work', jacket, trousers, shirt, tie }, pose, hold
 */
export function person(b, id, { pos, ry = 0, height = 1.72, build = 1, skin = SKIN.fair, hair = { style: 'short', color: 'brown' },
  hat = null, glasses = false, mustache = false, outfit = {}, pose = 'relaxed', sit = false } = {}) {
  const k = height / 1.72;
  const o = { kind: 'suit', jacket: '#6d6759', trousers: '#4d4a44', shirt: '#efe9d8', tie: C.redDark, shoes: '#2a211b', ...outfit };
  const hairColor = HAIR[hair.color] || hair.color;
  const dense = 2.2;
  b.at({ pos, rot: [0, ry, 0], scale: k }, () => {
    const body = (geom, opts) => b.add(geom, { mat: 'matte', density: dense, jitter: 0.01, ...opts });
    // legs and shoes (a seated person gets thighs forward and shins down)
    if (!sit) {
      for (const s of [-1, 1]) {
        body(lathe([[0, 0.06], [0.056, 0.06], [0.06, 0.12], [0.07, 0.5], [0.085, 0.92], [0, 0.93]], 14), { color: o.trousers, pos: [0.095 * s * build, 0, 0] });
        body(rbox(0.1, 0.075, 0.27, 0.025, 2), { color: o.shoes, pos: [0.095 * s * build, 0.04, 0.045] });
      }
    } else {
      for (const s of [-1, 1]) {
        body(bar(V3(0.095 * s * build, 0.5, -0.05), V3(0.1 * s * build, 0.52, 0.4), 0.08, 12), { color: o.trousers });
        body(bar(V3(0.1 * s * build, 0.5, 0.4), V3(0.1 * s * build, 0.08, 0.42), 0.06, 12), { color: o.trousers });
        body(rbox(0.1, 0.075, 0.27, 0.025, 2), { color: o.shoes, pos: [0.1 * s * build, 0.04, 0.5] });
      }
    }
    // torso and jacket
    const hem = o.kind === 'coat' ? 0.55 : 0.88;
    const shoulder = Array.from({ length: 7 }, (_, i) => {
      const t = (i / 6) * (Math.PI / 2);
      return [0.052 + 0.172 * Math.cos(t), 1.355 + 0.152 * Math.sin(t)];
    });
    body(lathe([[0, hem], [0.2, hem], [o.kind === 'coat' ? 0.215 : 0.2, 0.95], [0.19, 1.08], [0.2, 1.2], ...shoulder, [0, 1.507]], 22, 70), {
      color: o.kind === 'shirt' ? o.shirt : o.jacket, scale: [build, 1, 0.66],
    });
    if (o.kind === 'suit' || o.kind === 'work') {
      // shirt front, tie, lapels
      body(rbox(0.1, 0.34, 0.012, 0.005, 1), { color: o.shirt, pos: [0, 1.25, 0.152 * 0.66 / 0.66 * 0.92] });
      if (o.tie) body(rbox(0.036, 0.3, 0.012, 0.005, 1), { color: o.tie, pos: [0, 1.22, 0.159] });
      for (const s of [-1, 1]) body(rbox(0.05, 0.3, 0.014, 0.005, 1), { color: o.jacket, pos: [0.075 * s * build, 1.25, 0.15], rot: [0, 0, 0.22 * s] });
    }
    if (o.kind === 'coat') {
      for (const s of [-1, 1]) body(rbox(0.04, 0.34, 0.012, 0.005, 1), { color: o.jacket, pos: [0.045 * s * build, 1.24, 0.147], rot: [0, 0, 0.18 * s] });
      for (const y of [1.13, 0.99, 0.85]) body(puck(0.011, 0.01, 0.003, 8), { color: '#c9c4b2', pos: [0, y, 0.145], rot: [Math.PI / 2, 0, 0] });
    }
    // collar of the shirt at the neck
    body(torus(0.05, 0.013, 6, 18), { color: o.kind === 'coat' ? o.jacket : o.shirt, pos: [0, 1.49, 0.004], rot: [Math.PI / 2, 0, 0] });
    // neck and head
    body(bar(V3(0, 1.46, 0), V3(0, 1.56, 0.005), 0.046, 12), { color: skin });
    // arms
    const p = POSES[pose] || POSES.relaxed;
    for (const [side, s] of [['r', 1], ['l', -1]]) {
      const [e, w] = p[side];
      const shoulder = V3(0.225 * s * build, 1.4, 0);
      const elbow = V3(e[0] * s * build, e[1], e[2]);
      const wrist = V3(w[0] * s * build, w[1], w[2]);
      const sleeve = o.kind === 'shirt' ? o.shirt : o.jacket;
      body(sphere(0.052, 14, 10), { color: sleeve, pos: shoulder.toArray() });
      body(bar(shoulder, elbow, 0.044, 12), { color: sleeve });
      body(sphere(0.042, 12, 8), { color: sleeve, pos: elbow.toArray() });
      body(bar(elbow, wrist, 0.036, 12), { color: sleeve });
      body(puck(0.04, 0.012, 0.004, 14), { color: o.shirt, pos: wrist.clone().add(V3(0, -0.006, 0)).toArray() });
      body(sphere(0.04, 12, 8), { color: skin, pos: wrist.clone().add(V3(0, -0.04, 0.01)).toArray(), scale: [0.9, 1.25, 0.8] });
    }

    // the head turns about the top of the neck; it is drawn relative to that point and a touch large
    b.group(`${id}Head`, [0, 1.54, 0], () => b.at({ pos: [0, 1.54, 0], scale: 1.1 }, () => {
      const head = (geom, opts) => b.add(geom, { mat: 'matte', density: dense, jitter: 0.008, ...opts });
      const dark = (geom, opts) => b.add(geom, { mat: 'glow', color: '#241b17', receive: false, occlude: false, jitter: 0, ...opts });
      const cy = 0.085; // head centre above the neck
      head(sphere(0.106, 22, 16), { color: skin, pos: [0, cy, 0], scale: [0.9, 1.12, 0.98] });
      head(sphere(0.07, 16, 10), { color: skin, pos: [0, cy - 0.04, 0.034], scale: [0.95, 0.95, 0.9] }); // jaw
      for (const s of [-1, 1]) head(sphere(0.026, 10, 8), { color: skin, pos: [0.095 * s, cy - 0.005, -0.004], scale: [0.5, 1, 0.8] }); // ears
      head(sphere(0.017, 10, 8), { color: skin, pos: [0, cy - 0.027, 0.1] }); // nose
      for (const s of [-1, 1]) {
        dark(sphere(0.0105, 8, 6), { pos: [0.036 * s, cy + 0.007, 0.092], scale: [1, 1.3, 0.55] });
        dark(rbox(0.036, 0.007, 0.006, 0.002, 1), { pos: [0.037 * s, cy + 0.03, 0.092], rot: [0, 0, -0.12 * s] });
      }
      dark(rbox(0.036, 0.0045, 0.006, 0.0015, 1), { pos: [0, cy - 0.065, 0.094] });
      // hair: a cap laid back so the hairline climbs the forehead and falls low behind the ears
      const style = hair.style;
      if (style !== 'bald') {
        const reach = style === 'long' ? 1.7 : style === 'receding' ? 1.28 : 1.47;
        const tilt = style === 'receding' ? -0.62 : -0.46;
        head(cap(0.122, reach), { color: hairColor, pos: [0, cy, -0.004], rot: [tilt, 0, 0], scale: [0.96, 1.12, 1.02], density: 1.2 });
        if (style === 'wavy') {
          for (const [x, z, r] of [[-0.05, 0.03, 0.05], [0.05, 0.03, 0.05], [0, 0.0, 0.06], [-0.04, -0.05, 0.05], [0.04, -0.05, 0.05]]) {
            head(sphere(r, 10, 8), { color: hairColor, pos: [x, cy + 0.095, z], scale: [1, 0.62, 1] });
          }
        }
        if (style === 'part') head(rbox(0.1, 0.03, 0.06, 0.012, 1), { color: hairColor, pos: [-0.03, cy + 0.09, 0.06], rot: [0.3, 0, 0.15] });
      } else {
        for (const s of [-1, 1]) head(sphere(0.04, 10, 8), { color: hairColor, pos: [0.088 * s, cy + 0.005, -0.02], scale: [0.55, 1, 1] });
        head(sphere(0.06, 10, 8), { color: hairColor, pos: [0, cy - 0.03, -0.075], scale: [1.3, 0.7, 0.55] });
      }
      if (mustache) {
        for (const s of [-1, 1]) head(rbox(0.04, 0.012, 0.014, 0.005, 1), { color: hairColor, pos: [0.02 * s, cy - 0.049, 0.098], rot: [0, 0, -0.16 * s] });
      }
      if (glasses) {
        for (const s of [-1, 1]) b.add(torus(0.027, 0.0036, 6, 22), { mat: 'metal', color: C.black, pos: [0.04 * s, cy + 0.007, 0.096], density: 1 });
        b.add(bar(V3(-0.014, cy + 0.011, 0.1), V3(0.014, cy + 0.011, 0.1), 0.0035, 6), { mat: 'metal', color: C.black });
        for (const s of [-1, 1]) b.add(bar(V3(0.067 * s, cy + 0.009, 0.092), V3(0.1 * s, cy + 0.005, 0.004), 0.003, 6), { mat: 'metal', color: C.black });
      }
      if (hat === 'fedora') {
        head(lathe([[0, 0], [0.1, 0], [0.188, 0.01], [0.195, 0.022], [0.16, 0.03], [0.116, 0.034], [0.11, 0.1], [0.098, 0.128], [0.03, 0.132], [0, 0.12]], 26, 40), {
          color: '#5a5448', pos: [0, cy + 0.075, 0], rot: [-0.08, 0, 0], density: 1.3,
        });
        head(lathe([[0.112, 0.034], [0.116, 0.034], [0.114, 0.06], [0.11, 0.06]], 26, 40), { color: '#2e2a26', pos: [0, cy + 0.075, 0], rot: [-0.08, 0, 0] });
      } else if (hat === 'cap') {
        head(cap(0.13, 1.42), { color: '#6f6c4c', pos: [0, cy + 0.025, -0.004], scale: [0.96, 0.78, 1.04], rot: [-0.12, 0, 0], density: 1.4 });
        head(rbox(0.12, 0.012, 0.07, 0.006, 1), { color: '#55523a', pos: [0, cy + 0.03, 0.12], rot: [0.22, 0, 0] });
      }
    }));
  });
}

export const FIGURES = [
  ['hans', 'Hans'], ['richard', 'Richard'], ['john', 'John'], ['emilio', 'Emilio'],
  ['george', 'George'], ['luis', 'Luis'], ['enrico', 'Enrico'], ['kenneth', 'Kenneth'],
];

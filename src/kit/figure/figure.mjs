// One person standing at a spot: head, neck, torso in jacket / coat / shirt, arms and hands, legs and shoes.
// Dimensions are for a 1.74 m man and scaled by height.
import * as THREE from 'three';
import { puck, rbox, V3 } from '../shapes.mjs';
import { limb, loft } from './limb.mjs';
import { buildHand } from './hand.mjs';
import { buildHead } from './head.mjs';

const EYE = 1.622, HEAD_SCALE = 1.12, NECK_TOP = 1.535;

// arms: where the wrist goes, a hint for the elbow, which way the palm faces, how the fingers curl (right side;
// the left is mirrored unless given)
const A = (w, e, palm, grip) => ({ w, e, palm, grip });
export const POSES = {
  relaxed: [A([0.255, 0.9, 0.06], [0.27, 1.14, -0.02], [-1, 0, 0.12], 'relaxed')],
  clasped: [A([0.05, 1.08, 0.26], [0.26, 1.14, 0.04], [-0.3, 0.7, 0.6], 'fold'), A([-0.045, 1.06, 0.26], [-0.26, 1.14, 0.04], [0.3, 0.7, 0.6], 'fold')],
  holding: [A([0.1, 1.27, 0.27], [0.27, 1.14, 0.06], [-0.3, 0.9, 0.2], 'hold'), A([-0.12, 1.21, 0.26], [-0.27, 1.14, 0.06], [0.3, 0.9, 0.2], 'hold')],
  point: [A([0.25, 1.34, 0.5], [0.31, 1.28, 0.16], [-0.9, -0.3, 0.2], 'point'), A([-0.255, 0.9, 0.06], [-0.27, 1.14, -0.02], [1, 0, 0.12], 'relaxed')],
  hips: [A([0.2, 0.99, 0.07], [0.4, 1.17, -0.02], [-0.6, 0.1, -0.8], 'relaxed')],
  write: [A([0.2, 1.46, 0.4], [0.31, 1.32, 0.12], [-0.4, -0.8, 0.2], 'hold'), A([-0.2, 0.96, 0.12], [-0.27, 1.14, 0.02], [1, 0, 0.1], 'relaxed')],
  welcome: [A([0.3, 1.14, 0.4], [0.36, 1.2, 0.1], [-0.3, 0.9, 0.2], 'open')],
  chin: [A([0.05, 1.47, 0.16], [0.25, 1.22, 0.1], [-0.2, 0.2, 1], 'relaxed'), A([-0.12, 1.14, 0.2], [-0.27, 1.14, 0.08], [0.3, 0.8, 0.3], 'relaxed')],
};
const mirror = (a) => ({ ...a, w: [-a.w[0], a.w[1], a.w[2]], e: [-a.e[0], a.e[1], a.e[2]], palm: [-a.palm[0], a.palm[1], a.palm[2]] });

/** Elbow position for a two-bone arm. */
function elbowFor(S, W, hint, l1, l2) {
  const u = W.clone().sub(S);
  const d = Math.min(u.length(), l1 + l2 - 0.002);
  u.normalize();
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const pole = hint.clone().sub(S.clone().add(W).multiplyScalar(0.5));
  pole.addScaledVector(u, -pole.dot(u));
  if (pole.lengthSq() < 1e-8) pole.set(0, -1, -0.3);
  return S.clone().addScaledVector(u, a).addScaledVector(pole.normalize(), h);
}

/** A shoe: a lofted last with a sole and heel. */
function shoe(b, { x, color, sole = '#1e1d1c', lift = 0 }) {
  const stations = [ // z, half width, top height, toe-up
    [-0.065, 0.030, 0.066, 0], [-0.04, 0.038, 0.082, 0], [0.02, 0.043, 0.068, 0], [0.09, 0.044, 0.050, 0], [0.15, 0.040, 0.042, 0.004], [0.2, 0.030, 0.036, 0.008], [0.232, 0.014, 0.026, 0.01],
  ];
  const sec = (z, hw, top, up) => Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const px = hw * Math.sign(c) * Math.abs(c) ** 0.7;
    const py = 0.022 + (top - 0.022) * (0.5 + 0.5 * Math.sign(s) * Math.abs(s) ** 0.8);
    return V3(px, py + up * (s > 0 ? 1 : 0), z);
  });
  b.at({ pos: [x, lift, 0] }, () => {
    b.add(loft(stations.map((st) => sec(...st))), { mat: 'matte', color, density: 1.4, jitter: 0.01 });
    b.add(rbox(0.1, 0.022, 0.3, 0.008, 1), { mat: 'matte', color: sole, pos: [0, 0.011, 0.075], density: 1.6, jitter: 0 });
    b.add(rbox(0.082, 0.026, 0.07, 0.006, 1), { mat: 'matte', color: sole, pos: [0, 0.013, -0.045], density: 1.6, jitter: 0 });
  });
}

/**
 * One person. opts: height, build (width), skin, head {…see head.mjs}, outfit {kind, jacket, trousers, shirt, tie, shoes},
 * pose, pos, ry.
 */
export function figure(b, id, { pos, ry = 0, height = 1.74, build = 1, head = {}, outfit = {}, pose = 'relaxed' } = {}) {
  const k = height / 1.74;
  const o = { kind: 'suit', jacket: '#636667', trousers: '#4a4946', shirt: '#dde7ee', tie: '#7a2b2b', shoes: '#232221', vest: '#d9d0ab', cravat: '#eee8d6', collar: '#eee8d6', ...outfit };
  const dress = o.kind === 'dress', frock = o.kind === 'frock';
  const skin = head.skin;
  const dense = 1.3;
  b.at({ pos, rot: [0, ry, 0], scale: k }, () => {
    const body = (geom, opts) => b.add(geom, { mat: 'matte', density: dense, jitter: 0.01, ...opts });

    // ---- legs and shoes: trousers hang from the hips, a little full at the thigh, narrower at the ankle
    for (const s of dress ? [] : [-1, 1]) {
      const hip = [0.098 * s * build, 0.93, 0], knee = [0.09 * s * build, 0.5, 0.014], ankle = [0.085 * s * build, 0.075, -0.002];
      body(limb([hip, [0.094 * s * build, 0.72, 0.006], knee, [0.088 * s * build, 0.29, 0.0], ankle], [0.092, 0.08, 0.064, 0.054, 0.05], { sides: 12, steps: 4 }), { color: o.trousers });
      body(limb([[0.085 * s * build, 0.1, -0.002], [0.085 * s * build, 0.062, -0.002]], [0.054, 0.056], { sides: 12, steps: 1, round: false }), { color: o.trousers, density: 1.8 });
      shoe(b, { x: 0.095 * s * build, color: o.shoes });
    }

    // ---- torso: rings of squarish sections from hem to neck, with real shoulders
    const long = o.kind === 'coat';
    const upper = [[1.08, 0.178, 0.118], [1.2, 0.195, 0.128], [1.3, 0.205, 0.127], [1.37, 0.21, 0.12], [1.4, 0.205, 0.108], [1.425, 0.185, 0.097], [1.447, 0.14, 0.085], [1.465, 0.092, 0.074], [1.482, 0.066, 0.064]];
    const fitted = [[0.98, 0.138, 0.092], [1.05, 0.14, 0.094], [1.16, 0.168, 0.112], [1.27, 0.19, 0.12], [1.345, 0.2, 0.116], [1.4, 0.2, 0.106], ...upper.slice(5)];
    const rows = dress ? fitted
      : frock ? [[0.52, 0.226, 0.15], [0.7, 0.214, 0.142], [0.88, 0.196, 0.13], [1.0, 0.184, 0.122], ...upper.slice(1)]
      : long ? [[0.5, 0.236, 0.158], [0.7, 0.226, 0.15], [0.9, 0.205, 0.135], ...upper]
      : [[0.84, 0.195, 0.128], [0.95, 0.192, 0.125], ...upper];
    const ring = ([y, rx, rz]) => Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
      return V3(build * rx * Math.sign(sn) * Math.abs(sn) ** 0.8, y, rz * Math.sign(c) * Math.abs(c) ** 0.8);
    });
    body(loft(rows.map(ring)), { color: o.kind === 'shirt' ? o.shirt : o.jacket, density: 1.5 });
    if (dress) { // a bell skirt from the waist to the floor
      const disc = ([y, r]) => Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return V3(Math.sin(a) * r * build, y, Math.cos(a) * r * 0.96); });
      body(loft([[0.02, 0.4], [0.1, 0.385], [0.3, 0.33], [0.55, 0.255], [0.78, 0.19], [0.93, 0.15], [1.0, 0.14]].map(disc)), { color: o.jacket, density: 1.3 });
      body(loft([[0.02, 0.402], [0.07, 0.394]].map(disc), { capStart: false, capEnd: false }), { color: o.hem ?? o.collar, density: 1.3 });
      body(loft([[0.99, 0.144], [1.03, 0.145]].map(disc), { capStart: false, capEnd: false }), { color: o.sash ?? o.collar, density: 1.6 });
    }
    const rowAt = (y) => { // half-width and half-depth of the torso at height y (straight between rows, like the surface itself)
      for (let i = 1; i < rows.length; i++) {
        if (y <= rows[i][0]) {
          const t = Math.max(0, (y - rows[i - 1][0]) / (rows[i][0] - rows[i - 1][0]));
          return { rx: rows[i - 1][1] + (rows[i][1] - rows[i - 1][1]) * t, rz: rows[i - 1][2] + (rows[i][2] - rows[i - 1][2]) * t };
        }
      }
      const r = rows[rows.length - 1];
      return { rx: r[1], rz: r[2] };
    };
    const front = (y) => rowAt(y).rz;
    const surfZ = (x, y) => { // how far forward the torso surface lies at sideways position x
      const { rx, rz } = rowAt(y);
      const sn = Math.min(0.999, (Math.abs(x) / (rx * build)) ** 1.25);
      return rz * Math.sqrt(1 - sn * sn) ** 0.8;
    };
    /** A flat piece laid on the front of the torso and following its curve: `pts` is a convex outline [[x, y], …]. */
    const flat = (pts, color, lift = 0.003, cols = 3) => {
      const ys = pts.map((q) => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const levels = [y0, ...rows.map((r) => r[0]).filter((y) => y > y0 + 1e-4 && y < y1 - 1e-4), y1];
      const span = (y) => {
        let lo = Infinity, hi = -Infinity;
        for (let i = 0; i < pts.length; i++) {
          const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
          if ((ay - y) * (by - y) > 1e-12) continue;
          if (Math.abs(by - ay) < 1e-9) { lo = Math.min(lo, ax, bx); hi = Math.max(hi, ax, bx); continue; }
          const x = ax + (bx - ax) * ((y - ay) / (by - ay));
          lo = Math.min(lo, x); hi = Math.max(hi, x);
        }
        return [lo, hi];
      };
      const line = (y) => {
        const [lo, hi] = span(y);
        return Array.from({ length: cols }, (_, i) => { const x = (lo + (hi - lo) * (i / (cols - 1))) * build; return [x, y, surfZ(x, y) + lift]; });
      };
      const v = [];
      const tri = (A, B, C) => {
        const ux = B[0] - A[0], uy = B[1] - A[1], vx = C[0] - A[0], vy = C[1] - A[1];
        if (Math.abs(ux * vy - uy * vx) > 1e-9) v.push(...A, ...B, ...C); // counter-clockwise from the front (+z), skipping slivers
      };
      let prev = line(levels[0]);
      for (let k = 1; k < levels.length; k++) {
        const cur = line(levels[k]);
        for (let i = 0; i < cols - 1; i++) { tri(prev[i], prev[i + 1], cur[i + 1]); tri(prev[i], cur[i + 1], cur[i]); }
        prev = cur;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      g.computeVertexNormals();
      body(g, { color, density: 1.3 });
    };
    const strip = (x0, y0, x1, y1, width, color, lift = 0.006) => {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * width / 2, ny = dx / l * width / 2;
      flat([[x0 + nx, y0 + ny], [x0 - nx, y0 - ny], [x1 - nx, y1 - ny], [x1 + nx, y1 + ny]], color, lift);
    };
    const onFront = (x, y, lift) => [x * build, y, surfZ(x * build, y) + lift];
    if (o.kind === 'suit' || o.kind === 'work') {
      flat([[-0.06, 1.47], [0.06, 1.47], [0.026, 1.1], [-0.026, 1.1]], o.shirt, 0.004);
      if (o.kind === 'suit') {
        for (const s of [-1, 1]) {
          strip(0.085 * s, 1.465, 0.05 * s, 1.1, 0.052, o.jacket, 0.009);
          body(rbox(0.04, 0.026, 0.012, 0.004, 1), { color: o.shirt, pos: onFront(0.036 * s, 1.462, 0.004), rot: [0, 0, -0.5 * s] });
        }
      } else {
        for (const s of [-1, 1]) body(rbox(0.07, 0.07, 0.014, 0.005, 1), { color: o.jacket, pos: onFront(0.09 * s, 1.22, 0.006) });
      }
      if (o.tie) {
        flat([[-0.013, 1.435], [0.013, 1.435], [0.018, 1.28], [0.002, 1.115], [-0.002, 1.115], [-0.018, 1.28]], o.tie, 0.008);
        body(rbox(0.04, 0.034, 0.016, 0.006, 1), { color: o.tie, pos: onFront(0, 1.435, 0.008) });
      }
      for (const y of [1.06, 0.97]) body(puck(0.011, 0.008, 0.003, 8), { color: '#2a2c2e', pos: onFront(0.012, y, 0.002), rot: [Math.PI / 2, 0, 0] });
      for (const s of [-1, 1]) body(rbox(0.07, 0.016, 0.012, 0.004, 1), { color: o.jacket, pos: onFront(0.1 * s, 0.96, 0.004) });
    } else if (o.kind === 'shirt') {
      flat([[-0.05, 1.472], [0.05, 1.472], [0, 1.37]], skin, 0.003);
      for (const s of [-1, 1]) body(rbox(0.05, 0.03, 0.012, 0.004, 1), { color: o.shirt, pos: onFront(0.046 * s, 1.45, 0.004), rot: [0, 0, -0.65 * s] });
      for (const y of [1.3, 1.2, 1.1]) body(puck(0.008, 0.006, 0.002, 8), { color: '#dfe7ec', pos: onFront(0, y, 0.002), rot: [Math.PI / 2, 0, 0] });
    }
    if (frock) {
      // a light waistcoat under a dark coat that is open to the waist in a V, broad revers, brass buttons
      flat([[-0.075, 1.455], [0.075, 1.455], [0.058, 1.0], [0, 0.92], [-0.058, 1.0]], o.vest, 0.004);
      flat([[-0.062, 1.0], [0.062, 1.0], [0.056, 0.62], [-0.056, 0.62]], o.jacket, 0.007);
      for (const s of [-1, 1]) {
        strip(0.1 * s, 1.462, 0.052 * s, 1.0, 0.062, o.jacket, 0.01);
        body(rbox(0.05, 0.03, 0.014, 0.004, 1), { color: o.jacket, pos: onFront(0.058 * s, 1.452, 0.008), rot: [0, 0, -0.5 * s] });
        for (const y of [1.2, 1.12, 1.04]) body(puck(0.007, 0.006, 0.002, 8), { color: o.vestButton ?? '#b9944a', pos: onFront(0.02 * s, y, 0.007), rot: [Math.PI / 2, 0, 0] });
        body(rbox(0.1, 0.012, 0.014, 0.004, 1), { color: o.jacket, pos: onFront(0.115 * s, 0.76, 0.006) }); // pocket flaps
      }
      for (const y of [0.98, 0.88, 0.78, 0.68]) body(puck(0.011, 0.01, 0.003, 8), { color: '#b9944a', pos: onFront(0, y, 0.01), rot: [Math.PI / 2, 0, 0] });
    } else if (dress) {
      flat([[-0.1, 1.462], [0.1, 1.462], [0.11, 1.3], [0, 1.18], [-0.11, 1.3]], o.fichu ?? o.collar, 0.003); // a fichu of white linen over the bodice
      for (const y of [1.24, 1.16, 1.08]) body(puck(0.006, 0.005, 0.002, 8), { color: o.sash ?? o.collar, pos: onFront(0, y, 0.004), rot: [Math.PI / 2, 0, 0] });
    }
    if (long) {
      for (const s of [-1, 1]) strip(0.052 * s, 1.465, 0.02 * s, 1.0, 0.046, o.jacket, 0.008);
      flat([[-0.05, 1.47], [0.05, 1.47], [0.012, 1.2], [-0.012, 1.2]], o.shirt, 0.003);
      for (const y of [1.0, 0.86, 0.72, 0.6]) body(puck(0.011, 0.01, 0.003, 8), { color: '#c3cacd', pos: onFront(0, y, 0.002), rot: [Math.PI / 2, 0, 0] });
      for (const s of [-1, 1]) body(rbox(0.105, 0.115, 0.014, 0.004, 1), { color: o.jacket, pos: onFront(0.115 * s, 0.86, 0.006) });
    }
    // neck
    body(limb([[0, 1.455, -0.012], [0, 1.5, -0.006], [0, 1.57, 0.004]], [0.058, 0.054, 0.05], { sides: 14, steps: 3, round: false }), { color: skin, density: 1.5 });
    if (frock) {
      // a high stiff collar under a white cravat wound twice round the neck, with its knot
      const wind = [[1.462, 0.066], [1.49, 0.075], [1.52, 0.074], [1.548, 0.068]];
      body(loft(wind.map(([y, r]) => Array.from({ length: 18 }, (_, j) => { const a = (j / 18) * Math.PI * 2; return V3(Math.sin(a) * r, y, -0.012 + Math.cos(a) * (r - 0.004)); })), { capStart: false, capEnd: false }), { color: o.cravat, density: 1.8 });
      body(rbox(0.06, 0.05, 0.03, 0.008, 1), { color: o.cravat, pos: [0, 1.5, 0.07] });
      body(rbox(0.036, 0.05, 0.02, 0.006, 1), { color: o.cravat, pos: [0, 1.455, 0.074] });
      for (const s of [-1, 1]) body(rbox(0.018, 0.05, 0.022, 0.004, 1), { color: o.shirt, pos: [0.052 * s, 1.568, 0.04], rot: [0, 0.5 * s, 0.22 * s] });
    } else {
      const band = dress ? o.collar : long ? o.jacket : o.shirt;
      body(loft([0, 1].map((i) => Array.from({ length: 18 }, (_, j) => { const a = (j / 18) * Math.PI * 2; return V3(Math.sin(a) * (0.064 + i * 0.002), 1.466 + i * 0.026, -0.012 + Math.cos(a) * (0.06 + i * 0.002)); })), { capStart: false, capEnd: false }), { color: band, density: 1.8 });
    }

    // ---- arms
    const arms = POSES[pose] || POSES.relaxed;
    const spec = (s) => (s > 0 ? arms[0] : arms[1] || mirror(arms[0]));
    for (const s of [1, -1]) {
      const a = spec(s);
      const S = V3(0.2 * s * build, 1.395, 0), W = V3(a.w[0] * build, a.w[1], a.w[2]);
      const E = elbowFor(S, W, V3(a.e[0] * build, a.e[1], a.e[2]), 0.292, 0.262);
      const sleeve = o.kind === 'shirt' ? o.shirt : o.jacket;
      const bare = Boolean(o.rolled);
      const dir = W.clone().sub(E).normalize();
      body(limb([S.toArray(), S.clone().lerp(E, 0.5).toArray(), E.toArray()], dress ? [0.062, 0.084, 0.05] : [0.056, 0.051, 0.044], { sides: 12, steps: 3 }), { color: sleeve });
      const wr = W.clone().addScaledVector(dir, -0.012);
      body(limb([E.toArray(), E.clone().lerp(wr, 0.55).toArray(), wr.toArray()], dress ? [0.05, 0.04, 0.034] : [0.044, 0.039, bare ? 0.03 : 0.036], { sides: 12, steps: 3 }), { color: bare ? skin : sleeve });
      if (!bare) body(limb([W.clone().addScaledVector(dir, -0.045).toArray(), wr.toArray()], [0.037, 0.0395], { sides: 12, steps: 1, round: false }), { color: dress ? o.collar : o.shirt, density: 2 });
      buildHand(b, { wrist: wr.toArray(), along: dir.toArray(), palm: a.palm, side: s, grip: a.grip, skin });
    }

    // ---- the head turns about the top of the neck, so everything on it lives in one group
    b.group(`${id}Head`, [0, NECK_TOP, 0], () => b.at({ pos: [0, EYE, 0.01], scale: HEAD_SCALE }, () => buildHead(b, id, head)));
  });
}

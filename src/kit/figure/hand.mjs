// A hand: a palm, four fingers of three joints and a thumb of two, curled by a named grip.
import * as THREE from 'three';
import { rbox } from '../shapes.mjs';
import { limb } from './limb.mjs';

const FINGERS = [ // x across the palm (thumb side +), where the finger starts, lengths, thickness
  { x: -0.0285, y: 0.080, len: [0.026, 0.016, 0.014], r: 0.0084, spread: -0.14 },
  { x: -0.0095, y: 0.088, len: [0.032, 0.020, 0.016], r: 0.0092, spread: -0.05 },
  { x: 0.0095, y: 0.090, len: [0.036, 0.023, 0.017], r: 0.0096, spread: 0.02 },
  { x: 0.0285, y: 0.086, len: [0.031, 0.020, 0.016], r: 0.0092, spread: 0.11 },
];
const R = (v) => [0.25 * v, 0.45 * v, 0.3 * v];
export const GRIPS = { // curl of the three joints of each finger (little .. index), then the thumb
  relaxed: { f: [R(1.5), R(1.3), R(1.1), R(0.8)], thumb: [0.15, 0.25] },
  open: { f: [R(0.25), R(0.2), R(0.15), R(0.1)], thumb: [0.0, 0.05] },
  hold: { f: [[0.8, 1.0, 0.7], [0.8, 1.0, 0.7], [0.75, 1.0, 0.65], [0.65, 0.9, 0.6]], thumb: [0.3, 0.35] },
  fold: { f: [R(2.0), R(2.0), R(1.9), R(1.6)], thumb: [0.4, 0.4] },
  fist: { f: [[1.4, 1.6, 1.0], [1.4, 1.6, 1.0], [1.4, 1.6, 1.0], [1.3, 1.5, 0.95]], thumb: [0.6, 0.7] },
  point: { f: [[1.4, 1.6, 1.0], [1.4, 1.6, 1.0], [1.35, 1.55, 1.0], [0.05, 0.05, 0.03]], thumb: [0.5, 0.5] },
};

/**
 * `wrist`: where the hand begins; `along`: unit vector of the forearm; `palm`: direction the palm faces;
 * `side`: +1 for the figure's right hand, -1 for the left.
 */
export function buildHand(b, { wrist, along, palm, side = 1, grip = 'relaxed', skin }) {
  const Y = new THREE.Vector3(...along).normalize();
  const Z = new THREE.Vector3(...palm);
  Z.addScaledVector(Y, -Z.dot(Y)).normalize();
  const X = new THREE.Vector3().crossVectors(Y, Z);
  const euler = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z), 'YXZ');
  const g = GRIPS[grip] || GRIPS.relaxed;
  const t = side > 0 ? -1 : 1; // the thumb lies on -x of a right hand and +x of a left one
  const skinned = (geom, density = 3) => b.add(geom, { mat: 'matte', color: skin, density, jitter: 0 });
  b.at({ pos: wrist, rot: [euler.x, euler.y, euler.z] }, () => {
    skinned(limb([[0, -0.06, 0], [0, 0.02, 0.0]], [0.027, 0.028], { sides: 10, steps: 1, flat: 0.8 }));        // wrist, reaching up inside the sleeve
    b.add(rbox(0.082, 0.092, 0.025, 0.01, 2), { mat: 'matte', color: skin, pos: [0, 0.052, 0], density: 3, jitter: 0, name: 'palm' });
    const bend = (a) => new THREE.Vector3(0, Math.cos(a), Math.sin(a));
    FINGERS.forEach((f, fi) => {
      const curls = g.f[fi];
      let a = 0;
      const pts = [new THREE.Vector3(f.x * t, 0.052 + f.y - 0.036, 0.0)];
      f.len.forEach((len, k) => {
        a += curls[k];
        const d = bend(a);
        pts.push(pts[k].clone().add(new THREE.Vector3(f.spread * t * len * d.y, d.y * len, d.z * len)));
      });
      const r = f.r;
      skinned(limb(pts.map((p) => p.toArray()), [r, r * 0.95, r * 0.86, r * 0.72], { sides: 6, steps: 2 }), 3);
    });
    // thumb
    let a = 0;
    const th = [new THREE.Vector3(0.034 * t, 0.026, 0.004)];
    [0.034, 0.028].forEach((len, k) => {
      a += g.thumb[k] + (k ? 0 : 0.2);
      th.push(th[k].clone().add(new THREE.Vector3(0.5 * t * (1 - 0.4 * k), 0.8 * Math.cos(a), 0.25 + Math.sin(a)).normalize().multiplyScalar(len)));
    });
    skinned(limb(th.map((p) => p.toArray()), [0.0112, 0.0100, 0.0082], { sides: 6, steps: 2 }), 3);
  });
}

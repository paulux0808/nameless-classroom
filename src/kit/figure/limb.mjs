// Smooth tubes and lofts: arms, legs, fingers, shoes.
import * as THREE from 'three';
import { mix } from './sdf.mjs';

/** Rings of points (all the same length) joined into a closed, smooth surface; the ends can be capped. */
export function loft(rings, { capStart = true, capEnd = true } = {}) {
  const n = rings[0].length, m = rings.length;
  const pos = [];
  for (const ring of rings) for (const p of ring) pos.push(p.x, p.y, p.z);
  const index = [];
  for (let k = 0; k < m - 1; k++) {
    for (let i = 0; i < n; i++) {
      const a = k * n + i, b = k * n + (i + 1) % n, c = (k + 1) * n + i, d = (k + 1) * n + (i + 1) % n;
      index.push(a, b, c, b, d, c); // rings turn right-handed about the direction of travel, so this faces outward
    }
  }
  const cap = (k, flip) => {
    const c = new THREE.Vector3();
    rings[k].forEach((p) => c.add(p));
    c.multiplyScalar(1 / n);
    const v = pos.length / 3;
    pos.push(c.x, c.y, c.z);
    for (let i = 0; i < n; i++) {
      const a = k * n + i, b = k * n + (i + 1) % n;
      if (flip) index.push(v, b, a); else index.push(v, a, b);
    }
  };
  if (capStart) cap(0, true);
  if (capEnd) cap(m - 1, false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/**
 * A tube through `points` whose radius follows `radii` (one per point), rounded at both ends.
 * `flat` squashes the section along its binormal (a flatter forearm, a wider thigh).
 */
export function limb(points, radii, { sides = 10, steps = 4, flat = 1, round = true } = {}) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal');
  const n = (points.length - 1) * steps;
  const fr = curve.computeFrenetFrames(n, false);
  const radius = (t) => {
    const f = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(f)), u = f - i;
    return mix(radii[i], radii[i + 1], u * u * (3 - 2 * u));
  };
  const ring = (c, nrm, bin, r) => Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * Math.PI * 2;
    return c.clone().addScaledVector(nrm, Math.cos(a) * r).addScaledVector(bin, Math.sin(a) * r * flat);
  });
  const rings = [];
  const tip = (t, dir, sign) => { // a few shrinking rings make a rounded end
    const c = curve.getPoint(t), r = radius(t), k = fr.normals[t ? n : 0], bi = fr.binormals[t ? n : 0];
    if (!round) return [];
    return [0.7, 0.35].map((f) => ring(c.clone().addScaledVector(dir, sign * r * Math.sqrt(1 - f * f) * 0.9), k, bi, r * f)).reverse();
  };
  const t0 = curve.getTangent(0), t1 = curve.getTangent(1);
  const start = tip(0, t0, -1);
  rings.push(...start);
  for (let k = 0; k <= n; k++) rings.push(ring(curve.getPoint(k / n), fr.normals[k], fr.binormals[k], radius(k / n)));
  rings.push(...tip(1, t1, 1).reverse());
  return loft(rings, { capStart: !round, capEnd: !round });
}

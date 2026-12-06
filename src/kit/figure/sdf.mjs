// Solid shapes described by a distance function, and a way to turn one into a mesh by casting rays out of a point.
// Every shape takes plain numbers (x, y, z) so that evaluating tens of thousands of rays creates no garbage.
import * as THREE from 'three';

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

/** Polynomial smooth minimum: two shapes melt into each other over a band of width k. */
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

export function ell(x, y, z, cx, cy, cz, rx, ry, rz) {
  const a = (x - cx) / rx, b = (y - cy) / ry, c = (z - cz) / rz;
  const k0 = Math.sqrt(a * a + b * b + c * c);
  const a2 = a / rx, b2 = b / ry, c2 = c / rz;
  const k1 = Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2);
  return k1 < 1e-9 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
}

export const sph = (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r;

/** A rod from a to b whose radius runs from ra to rb. */
export function rod(x, y, z, ax, ay, az, bx, by, bz, ra, rb = ra) {
  const px = x - ax, py = y - ay, pz = z - az, qx = bx - ax, qy = by - ay, qz = bz - az;
  const h = clamp((px * qx + py * qy + pz * qz) / (qx * qx + qy * qy + qz * qz));
  return Math.hypot(px - qx * h, py - qy * h, pz - qz * h) - (ra + (rb - ra) * h);
}

/**
 * Angles that are fine inside [focusLo, focusHi] and coarse outside, eased between the two,
 * so a mesh can be dense where the face is and sparse at the back of the head.
 */
export function spread(lo, hi, fine, coarse, focusLo, focusHi, ease = 0.3) {
  const out = [];
  const step = (a) => {
    const into = Math.min(smooth(focusLo - ease, focusLo, a), 1 - smooth(focusHi, focusHi + ease, a));
    return mix(coarse, fine, into);
  };
  let a = lo;
  while (a < hi - 1e-6) { out.push(a); a += step(a); }
  // stretch the last gap so the list ends exactly at hi (open end: hi itself is not listed)
  const gap = hi - out[out.length - 1];
  if (gap < step(hi) * 0.5 && out.length > 2) out.pop();
  return out;
}

/** Distance along a ray from inside a shape to where it leaves it. */
function exitDistance(sdf, ox, oy, oz, dx, dy, dz, tMax) {
  let t = 0.002, before = 0;
  for (let i = 0; i < 120; i++) {
    const d = sdf(ox + dx * t, oy + dy * t, oz + dz * t);
    if (d > 0) {
      let lo = before, hi = t;
      for (let k = 0; k < 12; k++) {
        const m = (lo + hi) / 2;
        if (sdf(ox + dx * m, oy + dy * m, oz + dz * m) > 0) hi = m; else lo = m;
      }
      return (lo + hi) / 2;
    }
    before = t;
    t += Math.max(-d * 0.7, 0.0004);
    if (t > tMax) return tMax;
  }
  return t;
}

/**
 * Cast rays from `origin` over a grid of azimuths (around +y, 0 = +z, positive towards +x) and elevations,
 * and keep where each one leaves the shape. Rows are elevations strictly between the poles; the two poles are
 * single vertices at the bottom and the top.
 */
export function radialGrid(sdf, { origin = [0, 0, 0], thetas, phis, tMax = 0.4 }) {
  const nc = thetas.length, nr = phis.length;
  const total = nr * nc + 2;
  const pos = new Float32Array(total * 3), nrm = new Float32Array(total * 3), radius = new Float32Array(total);
  const [ox, oy, oz] = origin;
  const e = 0.0006;
  const put = (v, dx, dy, dz) => {
    const t = exitDistance(sdf, ox, oy, oz, dx, dy, dz, tMax);
    const x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
    pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
    radius[v] = t;
    let gx = sdf(x + e, y, z) - sdf(x - e, y, z);
    let gy = sdf(x, y + e, z) - sdf(x, y - e, z);
    let gz = sdf(x, y, z + e) - sdf(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1;
    nrm[v * 3] = gx / l; nrm[v * 3 + 1] = gy / l; nrm[v * 3 + 2] = gz / l;
  };
  for (let j = 0; j < nr; j++) {
    const cp = Math.cos(phis[j]), sp = Math.sin(phis[j]);
    for (let i = 0; i < nc; i++) put(j * nc + i, cp * Math.sin(thetas[i]), sp, cp * Math.cos(thetas[i]));
  }
  put(nr * nc, 0, -1, 0);
  put(nr * nc + 1, 0, 1, 0);
  return { pos, nrm, radius, thetas, phis, nc, nr, bottom: nr * nc, top: nr * nc + 1 };
}

/**
 * Smooth out places where neighbouring rays leave the shape at very different distances (grazing hits make steps).
 * Only the outliers are pulled towards the mean of their four neighbours, so real features survive.
 */
export function relaxGrid(grid, { passes = 2, from = 0.0006, to = 0.004, pull = 0.7 } = {}) {
  const { nc, nr, thetas, phis, radius, pos } = grid;
  const at = (j, i) => radius[Math.min(nr - 1, Math.max(0, j)) * nc + ((i + nc) % nc)];
  const next = new Float32Array(radius.length);
  for (let p = 0; p < passes; p++) {
    for (let j = 0; j < nr; j++) {
      for (let i = 0; i < nc; i++) {
        const r = radius[j * nc + i];
        const mean = (at(j - 1, i) + at(j + 1, i) + at(j, i - 1) + at(j, i + 1)) / 4;
        next[j * nc + i] = r + (mean - r) * pull * smooth(from, to, Math.abs(r - mean));
      }
    }
    radius.set(next.subarray(0, nr * nc));
  }
  for (let j = 0; j < nr; j++) {
    const cp = Math.cos(phis[j]), sp = Math.sin(phis[j]);
    for (let i = 0; i < nc; i++) {
      const v = j * nc + i, r = radius[v];
      pos[v * 3] = r * cp * Math.sin(thetas[i]); pos[v * 3 + 1] = r * sp; pos[v * 3 + 2] = r * cp * Math.cos(thetas[i]);
    }
  }
  return grid;
}

/**
 * A mesh from part of a grid. `keep(i, j)` says whether the quad whose lower-left corner is (column i, row j)
 * is wanted; `paint(v)` returns [r, g, b] for a vertex; `uv(v)` returns [u, v].
 */
export function gridGeometry(grid, { keep = () => true, paint = null, uv = null, poles = true } = {}) {
  const { nc, nr } = grid;
  const used = new Map();
  const index = [];
  const take = (v) => { if (!used.has(v)) used.set(v, used.size); return used.get(v); };
  const tri = (a, b, c) => index.push(take(a), take(b), take(c));
  for (let j = 0; j < nr - 1; j++) {
    for (let i = 0; i < nc; i++) {
      if (!keep(i, j)) continue;
      const i2 = (i + 1) % nc;
      const a = j * nc + i, b = j * nc + i2, c = (j + 1) * nc + i, d = (j + 1) * nc + i2;
      tri(a, b, c); tri(b, d, c);
    }
  }
  if (poles) {
    for (let i = 0; i < nc; i++) {
      const i2 = (i + 1) % nc;
      if (keep(i, -1)) tri(grid.bottom, i2, i);
      if (keep(i, nr - 1)) tri(grid.top, (nr - 1) * nc + i, (nr - 1) * nc + i2);
    }
  }
  const n = used.size;
  const position = new Float32Array(n * 3), normal = new Float32Array(n * 3);
  const color = paint ? new Float32Array(n * 3) : null, uvs = uv ? new Float32Array(n * 2) : null;
  for (const [v, k] of used) {
    for (let c = 0; c < 3; c++) { position[k * 3 + c] = grid.pos[v * 3 + c]; normal[k * 3 + c] = grid.nrm[v * 3 + c]; }
    if (paint) { const rgb = paint(v); color[k * 3] = rgb[0]; color[k * 3 + 1] = rgb[1]; color[k * 3 + 2] = rgb[2]; }
    if (uv) { const t = uv(v); uvs[k * 2] = t[0]; uvs[k * 2 + 1] = t[1]; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  if (color) g.setAttribute('color', new THREE.BufferAttribute(color, 3));
  if (uvs) g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  g.setIndex(index);
  return g;
}

/** First point where a ray from (x, y, z0) heading along -z meets the shape: the face seen from the front. */
export function frontZ(sdf, x, y, from = 0.22) {
  let z = from;
  for (let i = 0; i < 80; i++) {
    const d = sdf(x, y, z);
    if (d < 0.0003) return z;
    z -= Math.max(d * 0.8, 0.0003);
    if (z < -0.2) break;
  }
  return null;
}

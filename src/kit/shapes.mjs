// Geometry primitives used by the scene builder. All return non-indexed or indexed
// BufferGeometry with `position` and `normal`. UVs are assigned later by the builder.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function rbox(w, h, d, r = 0.008, seg = Math.max(w, h, d) < 0.16 ? 1 : 2) {
  const rr = Math.max(0.0005, Math.min(r, Math.min(w, h, d) / 2 - 0.0004));
  return new RoundedBoxGeometry(w, h, d, seg, rr);
}

export function box(w, h, d) {
  return new THREE.BoxGeometry(w, h, d);
}

export function plane(w, h) {
  return new THREE.PlaneGeometry(w, h);
}

export function sphere(r, ws = 20, hs = 14) {
  return new THREE.SphereGeometry(r, ws, hs);
}

export function torus(r, tube, radial = 8, tubular = 32, arc = Math.PI * 2) {
  return new THREE.TorusGeometry(r, tube, radial, tubular, arc);
}

export function cyl(rTop, rBot, h, radial = 20, open = false) {
  return new THREE.CylinderGeometry(rTop, rBot, h, radial, 1, open);
}

/**
 * Surface of revolution around Y with hard edges where the profile turns sharply.
 * profile: [[radius, y], ...] ordered from bottom to top (outer surface).
 */
export function lathe(profile, radial = 24, crease = 35) {
  const creaseCos = Math.cos((crease * Math.PI) / 180);
  const segs = [];
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, y0] = profile[i];
    const [r1, y1] = profile[i + 1];
    const dr = r1 - r0, dy = y1 - y0;
    const len = Math.hypot(dr, dy);
    if (len < 1e-7) continue;
    // outward normal of the segment in (r, y) space
    segs.push({ r0, y0, r1, y1, nr: dy / len, ny: -dr / len });
  }
  const pos = [], nrm = [];
  const endNormal = (i, atStart) => {
    const s = segs[i];
    const o = atStart ? segs[i - 1] : segs[i + 1];
    if (o && o.nr * s.nr + o.ny * s.ny > creaseCos) {
      const x = o.nr + s.nr, y = o.ny + s.ny, l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    }
    return [s.nr, s.ny];
  };
  for (let i = 0; i < segs.length; i++) {
    const s = segs[i];
    const [anr, any] = endNormal(i, true);
    const [bnr, bny] = endNormal(i, false);
    for (let j = 0; j < radial; j++) {
      const t0 = (j / radial) * Math.PI * 2, t1 = ((j + 1) / radial) * Math.PI * 2;
      const c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
      const a = [s.r0 * s0, s.y0, s.r0 * c0], an = [anr * s0, any, anr * c0];
      const b = [s.r0 * s1, s.y0, s.r0 * c1], bn = [anr * s1, any, anr * c1];
      const c = [s.r1 * s1, s.y1, s.r1 * c1], cn = [bnr * s1, bny, bnr * c1];
      const d = [s.r1 * s0, s.y1, s.r1 * c0], dn = [bnr * s0, bny, bnr * c0];
      if (s.r0 > 1e-6) { pos.push(...a, ...b, ...c); nrm.push(...an, ...bn, ...cn); }
      if (s.r1 > 1e-6) { pos.push(...a, ...c, ...d); nrm.push(...an, ...cn, ...dn); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  return g;
}

/** Solid cylinder with slightly rounded rims (reads much better than a sharp cylinder). */
export function puck(r, h, bevel = 0.004, radial = 24) {
  const b = Math.min(bevel, r * 0.45, h * 0.45);
  return lathe([
    [0, 0], [r - b, 0], [r - b * 0.29, b * 0.29], [r, b],
    [r, h - b], [r - b * 0.29, h - b * 0.29], [r - b, h], [0, h],
  ], radial, 50);
}

/** Round bar between two points, with closed ends. */
export function bar(a, b, r, radial = 10) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const g = lathe([[0, 0], [r, 0], [r, len], [0, len]], radial, 40);
  const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir.normalize());
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}

/**
 * Tube along a polyline whose corners are rounded with radius `bend`.
 * Straight runs get no extra rings, so desk frames stay cheap.
 */
export function tube(points, r, bend = 0.04, radial = 8) {
  const pts = points.map((p) => (Array.isArray(p) ? V3(...p) : p.clone()));
  const path = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const inDir = p.clone().sub(pts[i - 1]);
    const outDir = pts[i + 1].clone().sub(p);
    const cut = Math.min(bend, inDir.length() * 0.45, outDir.length() * 0.45);
    const curve = new THREE.QuadraticBezierCurve3(
      p.clone().addScaledVector(inDir.normalize(), -cut), p.clone(), p.clone().addScaledVector(outDir.normalize(), cut));
    path.push(...curve.getPoints(5));
  }
  path.push(pts[pts.length - 1]);
  const line = path.filter((p, i) => i === 0 || p.distanceTo(path[i - 1]) > 1e-5);

  // rings carried along the path with minimal twist
  const tangent = (i) => line[Math.min(line.length - 1, i + 1)].clone().sub(line[Math.max(0, i - 1)]).normalize();
  let t = tangent(0);
  let side = new THREE.Vector3(Math.abs(t.y) < 0.9 ? 0 : 1, Math.abs(t.y) < 0.9 ? 1 : 0, 0).cross(t).normalize();
  const rings = line.map((p, i) => {
    const next = tangent(i);
    side = side.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(t, next)).normalize();
    t = next;
    const up = t.clone().cross(side);
    return Array.from({ length: radial }, (_, k) => {
      const a = (k / radial) * Math.PI * 2;
      const n = side.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
      return { p: p.clone().addScaledVector(n, r), n };
    });
  });
  const P = [], N = [];
  const push = (v) => { P.push(v.p.x, v.p.y, v.p.z); N.push(v.n.x, v.n.y, v.n.z); };
  for (let i = 0; i < rings.length - 1; i++) {
    for (let k = 0; k < radial; k++) {
      const a = rings[i][k], b = rings[i][(k + 1) % radial], c = rings[i + 1][(k + 1) % radial], d = rings[i + 1][k];
      push(a); push(b); push(c);
      push(a); push(c); push(d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  return g;
}

/**
 * Parametric sheet. fn(u, v) -> [x, y, z] with u, v in [0, 1].
 * Normals are computed by finite differences so they stay smooth.
 */
export function sheet(fn, su, sv, flip = false) {
  const P = [], N = [], UV = [], idx = [];
  const e = 1e-4;
  for (let j = 0; j <= sv; j++) {
    for (let i = 0; i <= su; i++) {
      const u = i / su, v = j / sv;
      const p = V3(...fn(u, v));
      const du = V3(...fn(Math.min(1, u + e), v)).sub(V3(...fn(Math.max(0, u - e), v)));
      const dv = V3(...fn(u, Math.min(1, v + e))).sub(V3(...fn(u, Math.max(0, v - e))));
      const n = du.cross(dv).normalize();
      if (flip) n.negate();
      P.push(p.x, p.y, p.z);
      N.push(n.x, n.y, n.z);
      UV.push(u, v);
    }
  }
  for (let j = 0; j < sv; j++) {
    for (let i = 0; i < su; i++) {
      const a = j * (su + 1) + i, b = a + 1, c = a + su + 2, d = a + su + 1;
      if (flip) idx.push(a, c, b, a, d, c);
      else idx.push(a, b, c, a, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
  g.setIndex(idx);
  return g;
}

/** Extruded 2D shape (XY plane, depth along +Z, centered on Z) with a soft bevel. */
export function slab(shape, depth, bevel = 0.004, curveSegments = 10) {
  const b = Math.max(0, Math.min(bevel, depth / 2 - 0.0005));
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.001, depth - b * 2),
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelOffset: -b,
    bevelSegments: 2,
    curveSegments,
  });
  g.translate(0, 0, -(depth / 2 - b));
  g.deleteAttribute('uv');
  return g;
}

export function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  const rr = Math.min(r, w / 2, h / 2);
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rr);
  s.lineTo(x + w, y + h - rr);
  s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  s.lineTo(x + rr, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rr);
  s.lineTo(x, y + rr);
  s.quadraticCurveTo(x, y, x + rr, y);
  return s;
}

/** Flat quad, counter-clockwise when seen from its front side. */
export function quad(a, b, c, d) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3));
  g.computeVertexNormals();
  return g;
}

export function circle(r, segments = 40) {
  return new THREE.CircleGeometry(r, segments);
}

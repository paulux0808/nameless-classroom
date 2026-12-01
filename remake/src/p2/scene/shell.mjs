// Rooms as shells: floors, ceilings and walls with doorways and windows, trimmed like a wartime
// wooden building. Plan view: x runs east, z runs south. Every wall is described by its
// centre line, so two rooms can share one wall and each gets its own painted face.
import { quad, box, bar, puck, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { C } from './palette.mjs';

/** Flat rectangle in a vertical plane. axis 'x': the plane z = at (runs along x); 'z': the plane x = at. */
function upright(axis, at, a0, a1, y0, y1, facing) {
  if (axis === 'x') {
    return facing > 0
      ? quad([a0, y0, at], [a1, y0, at], [a1, y1, at], [a0, y1, at])
      : quad([a1, y0, at], [a0, y0, at], [a0, y1, at], [a1, y1, at]);
  }
  return facing > 0
    ? quad([at, y0, a1], [at, y0, a0], [at, y1, a0], [at, y1, a1])
    : quad([at, y0, a0], [at, y0, a1], [at, y1, a1], [at, y1, a0]);
}

/** Flat rectangle facing up (+1) or down (-1). */
export function level(x0, z0, x1, z1, y, facing = 1) {
  return facing > 0
    ? quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0])
    : quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);
}

/**
 * One painted side of a wall, cut around its openings.
 * style: { lower, upper, dado, mat, density }
 */
export function wallFace(b, { axis, at, from, to, facing, h, openings = [], style }) {
  const { lower = C.plaster, upper = C.plaster, dado = 0, mat = 'plaster', lowerMat = mat, density = 0.7 } = style;
  const cuts = [...new Set([from, to, ...openings.flatMap((o) => [o.a0, o.a1])])].sort((p, q) => p - q);
  const paint = (a0, a1, y0, y1) => {
    if (dado > y0 && dado < y1) {
      b.add(upright(axis, at, a0, a1, y0, dado, facing), { mat: lowerMat, color: lower, jitter: 0, density });
      b.add(upright(axis, at, a0, a1, dado, y1, facing), { mat, color: upper, jitter: 0, density });
    } else {
      const low = y1 <= dado;
      b.add(upright(axis, at, a0, a1, y0, y1, facing), { mat: low ? lowerMat : mat, color: low ? lower : upper, jitter: 0, density });
    }
  };
  for (let i = 0; i < cuts.length - 1; i++) {
    const a0 = cuts[i], a1 = cuts[i + 1];
    if (a1 - a0 < 1e-4) continue;
    const mid = (a0 + a1) / 2;
    const hole = openings.find((o) => mid > o.a0 && mid < o.a1);
    const bands = hole ? [[0, hole.y0], [hole.y1, h]] : [[0, h]];
    for (const [y0, y1] of bands) if (y1 - y0 > 1e-4) paint(a0, a1, y0, y1);
  }
}

/** The thickness of a wall seen inside an opening. */
export function reveals(b, { axis, at, t, o, color }) {
  const lo = at - t / 2, hi = at + t / 2;
  const mat = { mat: 'plaster', color, jitter: 0, density: 0.5 };
  b.add(upright(axis === 'x' ? 'z' : 'x', o.a0, lo, hi, o.y0, o.y1, 1), mat);
  b.add(upright(axis === 'x' ? 'z' : 'x', o.a1, lo, hi, o.y0, o.y1, -1), mat);
  const [px0, pz0, px1, pz1] = axis === 'x' ? [o.a0, lo, o.a1, hi] : [lo, o.a0, hi, o.a1];
  b.add(level(px0, pz0, px1, pz1, o.y1, -1), mat);
  if (o.y0 > 0) b.add(level(px0, pz0, px1, pz1, o.y0, 1), mat);
}

/** Flat wooden casing round an opening, on the given sides (+1 and/or -1). */
export function casing(b, { axis, at, t, o, sides, color = C.trim }) {
  const w = 0.085, d = 0.022;
  const wood = { mat: 'wood', color, jitter: 0.01, density: 0.6 };
  for (const s of sides) {
    const face = at + s * (t / 2 + d / 2);
    const place = (a, y, aw, ah) => (axis === 'x'
      ? b.add(rbox(aw, ah, d, 0.006, 1), { ...wood, pos: [a, y, face] })
      : b.add(rbox(d, ah, aw, 0.006, 1), { ...wood, pos: [face, y, a] }));
    const mid = (o.a0 + o.a1) / 2, width = o.a1 - o.a0;
    const low = o.y0 > 0 ? o.y0 - w : 0;
    place(mid, o.y1 + w / 2, width + w * 2, w);
    for (const e of [o.a0 - w / 2, o.a1 + w / 2]) place(e, (low + o.y1) / 2, w, o.y1 - low);
    if (o.y0 > 0) place(mid, o.y0 - w / 2, width + w * 2, w);
  }
}

/**
 * A wall between two rooms (or between a room and the outside).
 *   plus / minus: wall style of the side facing +normal / -normal, or null for a side nobody sees.
 */
export function wall(b, { axis, at, from, to, t = 0.2, h, openings = [], plus = null, minus = null, trim = true }) {
  if (plus) wallFace(b, { axis, at: at + t / 2, from, to, facing: 1, h, openings, style: plus });
  if (minus) wallFace(b, { axis, at: at - t / 2, from, to, facing: -1, h, openings, style: minus });
  for (const o of openings) {
    reveals(b, { axis, at, t, o, color: C.trim });
    if (trim) {
      const sides = [plus && 1, minus && -1].filter(Boolean);
      casing(b, { axis, at, t, o, sides });
    }
  }
}

/** Skirting board along a wall face. */
export function skirting(b, { axis, at, from, to, facing, openings = [], color = C.walnut, height = 0.12 }) {
  const cuts = [from, ...openings.filter((o) => o.y0 <= 0).flatMap((o) => [o.a0, o.a1]), to];
  for (let i = 0; i < cuts.length; i += 2) {
    const a0 = cuts[i], a1 = cuts[i + 1];
    if (a1 - a0 < 0.02) continue;
    const mid = (a0 + a1) / 2, len = a1 - a0, d = 0.02;
    b.add(axis === 'x' ? rbox(len, height, d, 0.006, 1) : rbox(d, height, len, 0.006, 1), {
      mat: 'wood', color, density: 0.4,
      pos: axis === 'x' ? [mid, height / 2, at + facing * d / 2] : [at + facing * d / 2, height / 2, mid],
    });
  }
}

/** Wooden chair rail where the lower paint ends. */
export function rail(b, { axis, at, from, to, facing, y, openings = [], color = C.walnut }) {
  const cuts = [from, ...openings.filter((o) => o.y0 < y && o.y1 > y).flatMap((o) => [o.a0, o.a1]), to];
  for (let i = 0; i < cuts.length; i += 2) {
    const a0 = cuts[i], a1 = cuts[i + 1];
    if (a1 - a0 < 0.02) continue;
    const mid = (a0 + a1) / 2, len = a1 - a0, d = 0.03;
    b.add(axis === 'x' ? rbox(len, 0.05, d, 0.01, 1) : rbox(d, 0.05, len, 0.01, 1), {
      mat: 'wood', color, density: 0.3,
      pos: axis === 'x' ? [mid, y, at + facing * d / 2] : [at + facing * d / 2, y, mid],
    });
  }
}

/**
 * A casement window. `inside` is the side (+1/-1 along the wall's normal) the room is on.
 * Built in a local frame: the room is toward +x, the wall plane is x = 0, width runs along z.
 */
export function windowUnit(b, { axis, at, t, o, inside }) {
  const face = at + inside * (t / 2);
  const ry = axis === 'x' ? (inside > 0 ? -Math.PI / 2 : Math.PI / 2) : inside > 0 ? 0 : Math.PI;
  const mid = (o.a0 + o.a1) / 2, y0 = o.y0, y1 = o.y1, w = o.a1 - o.a0, h = y1 - y0, yc = (y0 + y1) / 2;
  const pos = axis === 'x' ? [mid, 0, face] : [face, 0, mid];
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const x = -t + 0.06;
    const wood = { mat: 'wood', color: C.trim, jitter: 0.01, density: 0.9 };
    const f = 0.06;
    b.add(rbox(0.06, f, w, 0.008), { ...wood, pos: [x, y0 + f / 2, 0] });
    b.add(rbox(0.06, f, w, 0.008), { ...wood, pos: [x, y1 - f / 2, 0] });
    b.add(rbox(0.06, h, f, 0.008), { ...wood, pos: [x, yc, -w / 2 + f / 2] });
    b.add(rbox(0.06, h, f, 0.008), { ...wood, pos: [x, yc, w / 2 - f / 2] });
    b.add(rbox(0.05, h - f * 2, 0.05, 0.008), { ...wood, pos: [x, yc, 0] });
    const rows = h > 1.3 ? 3 : 2;
    for (let k = 1; k < rows; k++) b.add(rbox(0.035, 0.028, w - f * 2, 0.006), { ...wood, pos: [x, y0 + (h * k) / rows, 0] });
    for (const dz of [-0.04, 0.04]) b.add(rbox(0.016, 0.08, 0.016, 0.006), { mat: 'metal', color: C.brass, pos: [x + 0.04, yc, dz] });
    b.add(quad([x - 0.01, y0 + f, w / 2 - f], [x - 0.01, y0 + f, -w / 2 + f], [x - 0.01, y1 - f, -w / 2 + f], [x - 0.01, y1 - f, w / 2 - f]), {
      mat: 'glass', receive: false, occlude: false, jitter: 0,
    });
    // deep sill
    b.add(rbox(t + 0.08, 0.04, w + 0.12, 0.01), { mat: 'wood', color: C.pine, pos: [-t / 2 + 0.04, y0 - 0.004, 0], density: 0.9 });
  });
}

/** Floor and ceiling of a rectangular room. */
export function shell(b, { x0, z0, x1, z1, h, floor, ceiling = C.ceiling, beams = null }) {
  b.add(level(x0, z0, x1, z1, 0, 1), { jitter: 0, density: 1.1, ...floor });
  b.add(level(x0, z0, x1, z1, h, -1), { mat: 'plaster', color: ceiling, jitter: 0, density: 0.4 });
  if (beams) {
    const { along = 'x', every = 2.4, size = [0.16, 0.16], color = C.walnut } = beams;
    const span = along === 'x' ? x1 - x0 : z1 - z0;
    const across = along === 'x' ? z1 - z0 : x1 - x0;
    const n = Math.max(1, Math.round(across / every) - 1);
    for (let i = 1; i <= n; i++) {
      const c = (across * i) / (n + 1);
      b.add(along === 'x' ? rbox(span, size[1], size[0], 0.01, 1) : rbox(size[0], size[1], span, 0.01, 1), {
        mat: 'wood', color, density: 0.4,
        pos: along === 'x' ? [(x0 + x1) / 2, h - size[1] / 2, z0 + c] : [x0 + c, h - size[1] / 2, (z0 + z1) / 2],
      });
    }
  }
}

/** A ceiling lamp: a glowing fitting plus the light it casts. */
export function ceilingLight(b, { pos, kind = 'tube', color = [0.8, 0.93, 1.0], power = 2.4, rot = 0 }) {
  const [x, y, z] = pos;
  if (kind === 'tube') {
    b.at({ pos: [x, y, z], rot: [0, rot, 0] }, () => {
      b.add(rbox(1.25, 0.05, 0.2, 0.012, 1), { mat: 'metal', color: C.enamel, pos: [0, -0.025, 0], density: 0.2 });
      b.add(rbox(1.15, 0.012, 0.13, 0.004, 1), { mat: 'matte', color: '#eef8ff', pos: [0, -0.056, 0], emissive: [0.5, 0.64, 0.78], receive: false, density: 0.1 });
    });
    b.light({ pos: [x, y - 0.1, z], radius: 0.4, color: color.map((v) => v * power) });
  } else {
    // pendant with a white glass globe
    b.add(bar(V3(x, y, z), V3(x, y - 0.5, z), 0.007, 6), { mat: 'metal', color: C.steelDark });
    b.add(puck(0.17, 0.02, 0.006, 20), { mat: 'metal', color: C.enamel, pos: [x, y - 0.52, z], rot: [Math.PI, 0, 0] });
    b.add(puck(0.15, 0.04, 0.015, 24), { mat: 'matte', color: '#f1f8ff', pos: [x, y - 0.57, z], emissive: [0.5, 0.6, 0.72], density: 0.1 });
    b.light({ pos: [x, y - 0.6, z], radius: 0.1, color: color.map((v) => v * power) });
  }
}

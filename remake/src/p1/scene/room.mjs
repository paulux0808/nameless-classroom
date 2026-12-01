// Room shell: floor, walls with window openings, wainscot, ceiling and beams.
import { quad, rbox, box, sheet, bar, V3, puck } from '../../kit/shapes.mjs';
import { C } from './palette.mjs';

export const ROOM = { w: 6.4, d: 6.2, h: 3.1, wall: 0.24, dado: 0.9 };
export const WINDOWS = [
  { z0: 0.95, z1: 2.25, y0: 0.92, y1: 2.62 },
  { z0: 2.8, z1: 4.1, y0: 0.92, y1: 2.62 },
];

/** Rectangle on the left wall plane (x = const), facing +x. */
const leftRect = (x, y0, y1, z0, z1) => quad([x, y0, z1], [x, y0, z0], [x, y1, z0], [x, y1, z1]);

function floor(b) {
  const { w, d } = ROOM;
  b.add(quad([0, 0, d], [w, 0, d], [w, 0, 0], [0, 0, 0]), {
    mat: 'floor', color: '#f2e6d6', swapUv: true, jitter: 0, density: 1.1, name: 'floor',
  });
}

function leftWall(b) {
  const { d, h, wall, dado } = ROOM;
  const cuts = [0, ...WINDOWS.flatMap((w) => [w.z0, w.z1]), d];
  const upper = { mat: 'plaster', color: C.plaster, jitter: 0 };
  const lower = { mat: 'plaster', color: C.sage, jitter: 0 };
  const sill = WINDOWS[0].y0, head = WINDOWS[0].y1;
  // below the sills and above the heads: full length
  b.add(leftRect(0, 0, dado, 0, d), lower);
  if (sill > dado) b.add(leftRect(0, dado, sill, 0, d), upper);
  b.add(leftRect(0, head, h, 0, d), upper);
  // piers between openings
  for (let i = 0; i < cuts.length; i += 2) b.add(leftRect(0, sill, head, cuts[i], cuts[i + 1]), upper);
  // reveals
  for (const { z0, z1, y0, y1 } of WINDOWS) {
    const reveal = { mat: 'plaster', color: C.frame, jitter: 0 };
    b.add(quad([-wall, y0, z0], [0, y0, z0], [0, y1, z0], [-wall, y1, z0]), reveal);
    b.add(quad([0, y0, z1], [-wall, y0, z1], [-wall, y1, z1], [0, y1, z1]), reveal);
    b.add(quad([-wall, y1, z0], [0, y1, z0], [0, y1, z1], [-wall, y1, z1]), reveal);
    b.add(quad([-wall, y0, z1], [0, y0, z1], [0, y0, z0], [-wall, y0, z0]), reveal);
  }
}

function windowUnit(b, { z0, z1, y0, y1 }, index) {
  const w = z1 - z0, h = y1 - y0, zc = (z0 + z1) / 2, yc = (y0 + y1) / 2;
  const x = -ROOM.wall + 0.05;
  const wood = { mat: 'wood', color: C.frame, jitter: 0.01, density: 1.2 };
  const t = 0.07;
  b.add(rbox(0.07, t, w, 0.008), { ...wood, pos: [x, y0 + t / 2, zc] });
  b.add(rbox(0.07, t, w, 0.008), { ...wood, pos: [x, y1 - t / 2, zc] });
  b.add(rbox(0.07, h, t, 0.008), { ...wood, pos: [x, yc, z0 + t / 2] });
  b.add(rbox(0.07, h, t, 0.008), { ...wood, pos: [x, yc, z1 - t / 2] });
  b.add(rbox(0.055, h - t * 2, 0.06, 0.008), { ...wood, pos: [x, yc, zc] });
  for (let k = 1; k < 3; k++) {
    b.add(rbox(0.04, 0.032, w - t * 2, 0.006), { ...wood, pos: [x, y0 + (h * k) / 3, zc] });
  }
  // brass latches on the centre post
  for (const dz of [-0.045, 0.045]) {
    b.add(rbox(0.018, 0.09, 0.018, 0.006), { mat: 'metal', color: C.brass, pos: [x + 0.045, yc, zc + dz] });
  }
  // glass: visual only, never blocks light
  b.add(leftRect(x - 0.01, y0 + t, y1 - t, z0 + t, z1 - t), {
    mat: 'glass', receive: false, occlude: false, jitter: 0,
  });
  // deep wooden sill
  b.add(rbox(ROOM.wall + 0.09, 0.045, w + 0.12, 0.012), {
    mat: 'wood', color: C.oak, pos: [-ROOM.wall / 2 + 0.045, y0 - 0.004, zc], density: 1.4, name: `sill${index}`,
  });
}

function curtains(b) {
  const top = 2.76, bottom = 0.98;
  const fabric = { mat: 'fabric', color: C.curtain, jitter: 0.02, density: 0.8 };
  for (const { z0, z1 } of WINDOWS) {
    for (const side of [-1, 1]) {
      const edge = side < 0 ? z0 - 0.04 : z1 + 0.04;
      const width = (v) => {
        // v: 0 bottom -> 1 top; pinched at the tie-back
        const tie = Math.exp(-Math.pow((v - 0.3) / 0.14, 2));
        return 0.3 - 0.15 * tie;
      };
      const fn = (u, v) => {
        const wv = width(v);
        const folds = 5;
        const x = 0.075 + Math.sin(u * folds * Math.PI * 2) * 0.026 * (0.45 + 0.55 * (wv / 0.3));
        const z = edge - side * u * wv + side * 0.02;
        const y = bottom + (top - bottom) * v;
        return [x, y, z];
      };
      const front = sheet(fn, 40, 14, side < 0);
      const back = sheet((u, v) => { const p = fn(u, v); return [p[0] - 0.003, p[1], p[2]]; }, 40, 14, side > 0);
      b.add(front, { ...fabric, lmSize: [0.5, top - bottom] });
      b.add(back, { ...fabric, density: 0.3, lmSize: [0.5, top - bottom] });
      // tie-back band
      const ty = bottom + (top - bottom) * 0.3;
      b.add(rbox(0.085, 0.05, 0.17, 0.02), {
        mat: 'fabric', color: C.brass, pos: [0.078, ty, edge - side * 0.07 + side * 0.02],
      });
    }
    // rod with finials
    b.add(bar(V3(0.1, 2.8, z0 - 0.17), V3(0.1, 2.8, z1 + 0.17), 0.014, 10), { mat: 'metal', color: C.brass });
    for (const z of [z0 - 0.18, z1 + 0.18]) {
      b.add(puck(0.028, 0.03, 0.012, 14), { mat: 'metal', color: C.brass, pos: [0.1, 2.8, z - 0.015], rot: [Math.PI / 2, 0, 0] });
    }
    for (const z of [z0 - 0.1, z1 + 0.1]) {
      b.add(box(0.1, 0.012, 0.012), { mat: 'metal', color: C.brassDark, pos: [0.05, 2.8, z] });
    }
  }
}

function radiator(b, zc, n = 13) {
  const paint = { mat: 'matte', color: '#e4ddcd', jitter: 0.008 };
  const pitch = 0.07;
  b.at({ pos: [0.1, 0, zc] }, () => {
    for (let i = 0; i < n; i++) {
      const z = (i - (n - 1) / 2) * pitch;
      b.add(rbox(0.1, 0.52, 0.05, 0.022), { ...paint, pos: [0, 0.43, z] });
    }
    for (const y of [0.22, 0.64]) {
      b.add(bar(V3(0, y, -((n - 1) / 2) * pitch), V3(0, y, ((n - 1) / 2) * pitch), 0.022, 10), paint);
    }
    for (const z of [-((n - 1) / 2) * pitch, ((n - 1) / 2) * pitch]) {
      b.add(rbox(0.07, 0.17, 0.05, 0.012), { ...paint, pos: [0, 0.085, z] });
    }
    b.add(puck(0.025, 0.035, 0.008, 12), { mat: 'metal', color: C.brass, pos: [0, 0.2, ((n - 1) / 2) * pitch + 0.055] });
  });
}

/** Sage panelling with battens, chair rail and skirting along one wall. */
function dadoTrim(b, from, to, normal) {
  const dx = to[0] - from[0], dz = to[1] - from[1];
  const len = Math.hypot(dx, dz);
  const ry = Math.atan2(-dz, dx);
  // local frame: +x runs along the wall, +z points into the room
  const localZ = [Math.sin(ry), Math.cos(ry)];
  const flip = localZ[0] * normal[0] + localZ[1] * normal[1] < 0 ? -1 : 1;
  b.at({ pos: [(from[0] + to[0]) / 2, 0, (from[1] + to[1]) / 2], rot: [0, ry, 0] }, () => {
    const n = Math.max(1, Math.round(len / 0.24));
    for (let i = 0; i <= n; i++) {
      const x = -len / 2 + (len * i) / n;
      b.add(rbox(0.045, ROOM.dado - 0.16, 0.014, 0.004, 1), {
        mat: 'plaster', color: C.sageDark, pos: [Math.max(-len / 2 + 0.023, Math.min(len / 2 - 0.023, x)), ROOM.dado / 2 + 0.02, flip * 0.007], density: 0.5,
      });
    }
    b.add(rbox(len, 0.07, 0.03, 0.01), { mat: 'wood', color: C.oakDark, pos: [0, ROOM.dado - 0.02, flip * 0.015] });
    b.add(rbox(len, 0.11, 0.022, 0.006), { mat: 'wood', color: C.oakDark, pos: [0, 0.055, flip * 0.011] });
  });
}

function otherWalls(b) {
  const { w, d, h, dado } = ROOM;
  // front (z = 0, faces +z)
  b.add(quad([0, 0, 0], [w, 0, 0], [w, dado, 0], [0, dado, 0]), { mat: 'plaster', color: C.sage, jitter: 0 });
  b.add(quad([0, dado, 0], [w, dado, 0], [w, h, 0], [0, h, 0]), { mat: 'plaster', color: C.plaster, jitter: 0, density: 1.1 });
  // right (x = w, faces -x)
  b.add(quad([w, 0, 0], [w, 0, d], [w, dado, d], [w, dado, 0]), { mat: 'plaster', color: C.sage, jitter: 0, density: 0.45 });
  b.add(quad([w, dado, 0], [w, dado, d], [w, h, d], [w, h, 0]), { mat: 'plaster', color: C.plaster, jitter: 0, density: 0.45 });
  // back (z = d, faces -z)
  b.add(quad([w, 0, d], [0, 0, d], [0, dado, d], [w, dado, d]), { mat: 'plaster', color: C.sage, jitter: 0, density: 0.25 });
  b.add(quad([w, dado, d], [0, dado, d], [0, h, d], [w, h, d]), { mat: 'plaster', color: C.plaster, jitter: 0, density: 0.25 });

  dadoTrim(b, [0.0, 0.0], [w, 0.0], [0, 1]);
  dadoTrim(b, [0.0, d], [0.0, 0.0], [1, 0]);
  dadoTrim(b, [w, 0.0], [w, d], [-1, 0]);
}

function ceiling(b) {
  const { w, d, h } = ROOM;
  b.add(quad([0, h, 0], [w, h, 0], [w, h, d], [0, h, d]), { mat: 'plaster', color: C.ceiling, jitter: 0, density: 0.55 });
  for (const z of [1.55, 4.35]) {
    b.add(rbox(w, 0.17, 0.15, 0.015), { mat: 'wood', color: C.oakDark, pos: [w / 2, h - 0.085, z], density: 0.7 });
  }
  const crown = { mat: 'wood', color: C.frame, density: 0.5 };
  b.add(rbox(w, 0.07, 0.04, 0.012), { ...crown, pos: [w / 2, h - 0.035, 0.02] });
  b.add(rbox(0.04, 0.07, d, 0.012), { ...crown, pos: [0.02, h - 0.035, d / 2] });
  b.add(rbox(0.04, 0.07, d, 0.012), { ...crown, pos: [w - 0.02, h - 0.035, d / 2] });
}

/** Painted view outside the windows. Unlit and invisible to the light baker. */
function outside(b) {
  b.art('outside', 11, 6.2, [1190, 672], {
    mat: 'sky', receive: false, occlude: false, pos: [-1.9, 1.9, 1.6], rot: [0, Math.PI / 2, 0],
  });
}

export function buildRoom(b) {
  floor(b);
  leftWall(b);
  WINDOWS.forEach((w, i) => windowUnit(b, w, i));
  curtains(b);
  radiator(b, 1.6);
  radiator(b, 3.45);
  otherWalls(b);
  ceiling(b);
  outside(b);
}

// The cottage at Froland: pine boards, an iron stove, a bed made up and empty, a table under the window with papers on it.
import { ROOMS } from './layout.mjs';
import { C } from './palette.mjs';
import * as P from './props.mjs';
import { place } from './cast.mjs';
import { rbox, bar, puck, V3 } from './props.mjs';

export const HC = 2.75; // the cottage is lower than the town rooms

export function buildCottage(b) {
  const r = ROOMS.cottage;
  const x = (dx) => r.x0 + dx;

  P.pendant(b, { pos: [x(3.0), HC, 2.7], drop: 0.45, power: 9, color: [1.0, 0.68, 0.38], glow: [2.4, 1.5, 0.7] });
  // a cast-iron stove with its pipe
  b.at({ pos: [r.x0 + 0.55, 0, 3.4] }, () => {
    const iron = { mat: 'metal', color: '#2b2b2f', jitter: 0.01, density: 1.4 };
    b.add(rbox(0.5, 0.78, 0.42, 0.03, 1), { ...iron, pos: [0, 0.5, 0] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(rbox(0.05, 0.12, 0.05, 0.01, 1), { ...iron, pos: [sx * 0.2, 0.06, sz * 0.16] });
    b.add(rbox(0.16, 0.14, 0.01, 0.003, 1), { mat: 'matte', color: '#ffb060', emissive: [2.8, 1.0, 0.25], receive: false, pos: [0.0, 0.5, 0.22], density: 0.3 });
    b.add(bar(V3(0, 0.9, -0.05), V3(0, HC - 0.02, -0.05), 0.05, 10), { ...iron });
    b.light({ pos: [0.0, 0.5, 0.35], radius: 0.1, color: [1.0, 0.42, 0.14].map((v) => v * 0.8) });
    b.add(rbox(0.4, 0.015, 0.32, 0.004, 1), { ...iron, pos: [0, 0.9, 0] });
  });

  P.bed(b, { pos: [r.x1 - 0.7, 0, 2.5], ry: 0, quilt: '#dcd7c8' });
  P.trunk(b, { pos: [r.x1 - 0.4, 0, 4.35], ry: -Math.PI / 2 });
  // the table under the north window, where he wrote
  P.table(b, { pos: [x(3.9), 0, 0.75], w: 1.5, d: 0.75, color: C.pine, h: 0.74 });
  P.chair(b, { pos: [x(3.7), 0, 1.45], ry: Math.PI - 0.5, color: C.pine, seat: '#6a4c32' });
  P.inkwell(b, { pos: [x(4.4), 0.743, 0.7], ry: 0.3 });
  P.candle(b, { pos: [x(3.25), 0.743, 0.62], power: 0.8 });
  b.group('papersFroland', [0, 0, 0], () => {
    b.hotspot('papers', () => {
      P.paperStack(b, { pos: [x(3.85), 0.743, 0.78], ry: 0.25, n: 7, w: 0.3, d: 0.4 });
      P.paperStack(b, { pos: [x(3.5), 0.743, 0.9], ry: -0.4, n: 3, w: 0.28, d: 0.36 });
    }, 0.08);
  });
  // a coat by the door, a shelf, a ledge for a few books
  P.coatStand(b, { pos: [r.x0 + 2.4, 0, 4.82], ry: Math.PI, coat: '#6b6258' }); // beside the door, out of the way of the camera
  b.add(rbox(1.2, 0.04, 0.22, 0.008, 1), { mat: 'wood', color: C.pine, pos: [x(1.2), 1.55, r.z0 + 0.13], density: 0.9 });
  P.bookPile(b, { pos: [x(1.0), 1.57, r.z0 + 0.14], ry: 0.1, n: 3, w: 0.14, d: 0.2, thick: 0.035 });
  P.rug(b, { key: 'rugCottage', pos: [x(3.0), 0, 2.6], w: 2.6, d: 2.0, px: [520, 400] });

  b.hotspot('christine', () => place(b, 'christine'), 0.05);
}

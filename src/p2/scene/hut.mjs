// The concrete shelter at the test site, before dawn: Kenneth's weather board and Enrico's table of paper strips.
import { sphere, lathe, bar, tube, puck, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { ROOMS } from './layout.mjs';
import { C } from './palette.mjs';
import { place } from './cast.mjs';
import * as P from './props.mjs';

/** A bare bulb on a cord. */
function bulb(b, [x, y, z], power = 2.2) {
  b.add(bar(V3(x, y, z), V3(x, 3.2, z), 0.004, 5), { mat: 'matte', color: '#191a1b' });
  b.add(puck(0.025, 0.04, 0.008, 12), { mat: 'metal', color: '#393939', pos: [x, y, z] });
  b.add(sphere(0.04, 14, 10), { mat: 'glow', color: '#e7eeec', pos: [x, y - 0.045, z], receive: false, occlude: false });
  b.light({ pos: [x, y - 0.05, z], radius: 0.05, color: [0.88, 0.95, 1.0].map((v) => v * power) });
}

export function buildHut(b) {
  const r = ROOMS.hut;
  bulb(b, [21.0, 2.55, 2.0], 2.0);
  bulb(b, [23.6, 2.55, 2.0], 2.0);
  bulb(b, [22.3, 2.5, 4.3], 1.5);

  // a slit of a window: only the night painted in it, so no daylight leaks in
  b.hotspot('slit', () => {
    b.add(rbox(0.5, 0.82, 2.6, 0.01, 1), { mat: 'plaster', color: '#8a8980', pos: [r.x1 - 0.25, 1.6, 2.7], density: 0.6 });
    b.art('nightView', 2.3, 0.55, [920, 220], { mat: 'sky', receive: false, occlude: true, pos: [r.x1 - 0.5, 1.6, 2.7], rot: [0, -Math.PI / 2, 0] });
    b.add(rbox(0.05, 0.03, 2.4, 0.004, 1), { mat: 'metal', color: C.steelDark, pos: [r.x1 - 0.5, 1.9, 2.7] });
    b.add(rbox(0.05, 0.03, 2.4, 0.004, 1), { mat: 'metal', color: C.steelDark, pos: [r.x1 - 0.5, 1.31, 2.7] });
  }, 0.03);

  // --- Kenneth: the weather board, the clock, the telephone
  b.hotspot('kenneth', () => {
    P.board(b, { key: 'weatherBoard', pos: [21.2, 0, r.z0 + 0.03], ry: 0, w: 2.2, h: 1.3, px: [1320, 780], y: 0.85, legs: false, bg: '#26323b', frame: '#474540' });
    place(b, 'kenneth');
  }, 0.04);
  b.hotspot('timeBoard', () => P.framed(b, { key: 'timeBoard', pos: [24.15, 1.95, r.z0 + 0.02], ry: 0, w: 1.3, h: 0.54, px: [1040, 432], bg: '#15191b', frame: '#474540' }), 0.04);

  // the middle table: radios, switches, a telephone
  P.table(b, { pos: [21.4, 0, 3.0], w: 1.9, d: 0.9, color: '#76838a' });
  b.add(rbox(0.7, 0.16, 0.45, 0.012), { mat: 'metal', color: '#566260', pos: [20.9, 0.84, 3.0], density: 1.4 });
  for (let i = 0; i < 6; i++) b.add(puck(0.024, 0.02, 0.006, 12), { mat: 'metal', color: i % 3 ? '#212223' : '#a23b30', pos: [20.68 + i * 0.09, 0.92, 3.17], density: 2 });
  P.phone(b, { pos: [22.0, 0.76, 3.0], ry: Math.PI * 0.9, color: '#292a2e' });
  P.mug(b, { pos: [21.4, 0.76, 2.75], color: '#b3b7b6' });
  P.ashtray(b, { pos: [21.7, 0.76, 3.3] });
  P.sideChair(b, { pos: [21.0, 0, 3.75], ry: Math.PI });
  P.sideChair(b, { pos: [22.0, 0, 3.8], ry: Math.PI + 0.3 });
  P.crate(b, { pos: [r.x0 + 0.5, 0, 4.7], w: 0.8, h: 0.5, d: 0.5 });
  P.crate(b, { pos: [r.x0 + 0.5, 0.5, 4.7], ry: 0.2, w: 0.6, h: 0.35, d: 0.45 });
  P.bin(b, { pos: [r.x0 + 0.5, 0, 0.8] });

  // --- Enrico: a table of paper strips and a rule, against the east wall
  b.hotspot('enrico', () => {
    P.table(b, { pos: [24.4, 0, 3.95], ry: Math.PI / 2, w: 1.5, d: 0.8, color: '#76838a' });
    place(b, 'enrico');
    for (let i = 0; i < 7; i++) b.add(rbox(0.012, 0.0015, 0.09, 0.0004, 1), { mat: 'matte', color: C.paper, pos: [24.4 + (b.random() - 0.5) * 0.5, 0.7615, 3.95 + (b.random() - 0.5) * 1.1], rot: [0, b.random() * 3, 0], density: 2.4 });
    b.add(rbox(0.9, 0.006, 0.04, 0.001, 1), { mat: 'wood', color: '#c0c3bc', pos: [24.2, 0.763, 3.7], rot: [0, Math.PI / 2 + 0.1, 0], density: 2 });
  }, 0.04);
  P.paperStack(b, { pos: [24.5, 0.76, 4.6], ry: 0.2, n: 6 });
}

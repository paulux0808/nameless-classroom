// The observatory room: a transit instrument on stone piers, a refractor at the south window, a regulator clock,
// a table of ledgers with an armillary sphere, and Encke.
import { ROOMS, EDGES } from './layout.mjs';
import { C } from './palette.mjs';
import * as P from './props.mjs';
import { place } from './cast.mjs';

export function buildObs(b) {
  const r = ROOMS.obs;
  const x = (dx) => EDGES[1] + dx;

  P.pendant(b, { pos: [x(3.4), 3.6, 2.6], drop: 0.8, power: 20, color: [0.9, 0.78, 0.58], glow: [2.2, 1.7, 1.0] });
  P.candle(b, { pos: [x(1.6), 0.76 + 0.0, 1.0], power: 0.75 });

  b.hotspot('transit', () => P.transit(b, { pos: [x(3.7), 0, 2.3], ry: 0, len: 1.7 }), 0.06);
  b.hotspot('refractor', () => P.refractor(b, { pos: [x(5.7), 0, 4.7], ry: Math.PI - 0.15, tilt: 0.55, len: 1.5 }), 0.06);

  b.hotspot('regulator', () => P.caseClock(b, { pos: [r.x1 - 0.55, 0, r.z0 + 0.3], ry: 0, h: 2.3 }), 0.05);
  b.hotspot('starChart', () => P.framed(b, { key: 'starChart', pos: [x(3.7), 2.2, r.z0 + 0.012], w: 1.3, h: 0.9, px: [1040, 720], bg: '#1c2840', frame: C.walnut, rim: 0.04 }), 0.05);
  P.framed(b, { key: 'engravingA', pos: [r.x0 + 0.012, 1.8, 2.9], ry: Math.PI / 2, w: 0.55, h: 0.7, px: [400, 496], bg: '#e6dcc0', frame: C.walnut, rim: 0.035 });

  // the ledger table, with the sphere
  P.table(b, { pos: [x(1.5), 0, 1.35], w: 1.5, d: 0.8, color: C.oak, cover: '#3a4f60' });
  b.hotspot('armillary', () => P.armillary(b, { pos: [x(1.2), 0.766, 1.3], r: 0.17 }), 0.04);
  P.bookPile(b, { pos: [x(1.95), 0.766, 1.4], ry: 0.3, n: 3, w: 0.26, d: 0.36, thick: 0.05 });
  P.paperStack(b, { pos: [x(1.55), 0.766, 1.0], ry: 0.2, n: 4 });
  P.stool(b, { pos: [x(1.5), 0, 2.15], h: 0.62 });
  b.hotspot('globe', () => P.globe(b, { pos: [x(0.6), 0, 3.6], r: 0.24 }), 0.05);

  P.bookcase(b, { pos: [r.x1 - 0.19, 0, 3.4], ry: -Math.PI / 2, w: 1.7, h: 2.6, rows: 6, glass: true });
  P.chest(b, { pos: [r.x0 + 0.27, 0, 3.55], ry: Math.PI / 2, w: 1.0, h: 0.9 });
  P.coatStand(b, { pos: [EDGES[1] + 2.5, 0, 5.52], ry: Math.PI, coat: '#34302c' }); // beside the door, out of the way of the camera
  P.rug(b, { key: 'rugObs', pos: [x(3.2), 0, 3.0], w: 3.2, d: 2.6, px: [640, 520] });
  for (const wx of [x(3.6), x(5.6)]) P.curtains(b, { pos: [wx, 0, r.z1 - 0.02], ry: Math.PI, w: 1.3, top: 3.0, color: C.blue, spread: 0.26 });

  b.hotspot('encke', () => place(b, 'encke'), 0.05);
}

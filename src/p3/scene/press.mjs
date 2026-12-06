// The editorial office and print shop of the Journal: a hand press, type cases, proofs on the table, Crelle and the boy.
import { ROOMS, EDGES } from './layout.mjs';
import { C } from './palette.mjs';
import * as P from './props.mjs';
import { place } from './cast.mjs';

export function buildPress(b) {
  const r = ROOMS.press;
  const x = (dx) => EDGES[4] + dx;

  P.pendant(b, { pos: [x(2.3), 3.6, 2.8], drop: 0.7, power: 22 });
  P.pendant(b, { pos: [x(5.2), 3.6, 2.4], drop: 0.7, power: 16 });

  b.hotspot('press', () => P.handPress(b, { pos: [r.x1 - 0.9, 0, 1.9], ry: -Math.PI / 2 }), 0.05);
  b.hotspot('typeCases', () => {
    P.typeCase(b, { pos: [x(1.5), 0, r.z0 + 0.45], ry: 0, w: 1.1, d: 0.7 });
    P.typeCase(b, { pos: [x(2.75), 0, r.z0 + 0.45], ry: 0, w: 1.1, d: 0.7 });
  }, 0.05);

  // the table where proofs are read, with piles of the Journal
  b.hotspot('proofs', () => {
    P.table(b, { pos: [x(3.9), 0, 3.35], w: 2.3, d: 1.0, color: C.oak, cover: '#2f4a3a' });
    P.paperStack(b, { pos: [x(3.3), 0.766, 3.2], ry: 0.2, n: 8, w: 0.3, d: 0.42 });
    P.paperStack(b, { pos: [x(4.1), 0.766, 3.5], ry: -0.3, n: 5, w: 0.3, d: 0.42 });
    P.journals(b, { pos: [x(4.85), 0.766, 3.3], ry: 0.2, n: 5 });
  }, 0.05);
  P.candle(b, { pos: [x(3.0), 0.766, 3.6], power: 0.8 });
  P.chair(b, { pos: [x(3.4), 0, 4.35], ry: Math.PI + 0.2, seat: C.clothGreen });
  P.chair(b, { pos: [x(4.6), 0, 4.4], ry: Math.PI - 0.3, seat: C.clothGreen });
  P.bookcase(b, { pos: [r.x1 - 0.19, 0, 4.1], ry: -Math.PI / 2, w: 1.7, h: 2.6, rows: 6 });
  P.chest(b, { pos: [r.x0 + 0.27, 0, 3.3], ry: Math.PI / 2, w: 1.2, h: 1.0, drawers: 4 });
  P.journals(b, { pos: [r.x0 + 0.27, 1.0, 3.3], ry: 0.4, n: 4 });
  P.stool(b, { pos: [x(1.6), 0, 1.5], h: 0.58 });
  P.coatStand(b, { pos: [EDGES[4] + 2.5, 0, 5.52], ry: Math.PI, coat: '#43382c' }); // beside the door, out of the way of the camera
  P.rug(b, { key: 'rugPress', pos: [x(3.6), 0, 2.9], w: 3.4, d: 2.6, px: [680, 520] });
  for (const wx of [x(3.6), x(5.6)]) P.curtains(b, { pos: [wx, 0, r.z1 - 0.02], ry: Math.PI, w: 1.3, top: 3.0, color: '#4a5f46', spread: 0.2 });

  b.hotspot('crelle', () => place(b, 'crelle'), 0.05);
  b.hotspot('lehrling', () => place(b, 'lehrling'), 0.05);
}

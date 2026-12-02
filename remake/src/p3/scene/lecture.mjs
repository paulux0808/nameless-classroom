// The lecture room: a slate on the north wall, a lectern, two rows of benches facing it, and Dirichlet at the board.
import { ROOMS, EDGES } from './layout.mjs';
import { C } from './palette.mjs';
import * as P from './props.mjs';
import { place } from './cast.mjs';
import { rbox } from './props.mjs';

export function buildLecture(b) {
  const r = ROOMS.lecture;
  const x = (dx) => EDGES[0] + dx;

  P.pendant(b, { pos: [x(3.9), 3.6, 3.0], drop: 0.7, power: 24 });
  P.pendant(b, { pos: [x(1.9), 3.6, 1.8], drop: 0.7, power: 11 });

  // the slate, wall-hung, with a ledge for chalk
  b.hotspot('lectureBoard', () => P.slate(b, { key: 'lectureBoard', pos: [x(3.5), 0, r.z0 + 0.075], w: 3.4, h: 1.55, px: [1700, 775], y: 0.78, legs: false, wall: true }), 0.05);

  // benches for the students, facing north
  for (const [dx, z] of [[4.3, 3.1], [4.3, 4.3]]) P.bench(b, { pos: [x(dx), 0, z], w: 3.0 });
  P.stool(b, { pos: [x(1.1), 0, 4.4], h: 0.5 });

  // the lectern and its book, a table with chalk and a sponge, a cold stove
  P.table(b, { pos: [x(5.9), 0, 1.3], w: 0.7, d: 0.6, h: 1.05, color: C.walnut });
  P.bookPile(b, { pos: [x(5.9), 1.05, 1.3], ry: 0.2, n: 2, w: 0.3, d: 0.4, thick: 0.05 });
  P.candle(b, { pos: [x(6.05), 1.05 + 0.1, 1.45], power: 0.7 });
  P.stove(b, { pos: [r.x0 + 0.5, 0, r.z0 + 1.3], ry: Math.PI / 2, w: 0.7, d: 0.6, h: 2.1, glow: true });
  P.framed(b, { key: 'engravingA', pos: [r.x1 - 0.012, 1.8, 3.2], ry: -Math.PI / 2, w: 0.6, h: 0.75, px: [400, 496], bg: '#e6dcc0', frame: C.walnut, rim: 0.035 });
  P.coatStand(b, { pos: [EDGES[0] + 2.5, 0, 5.52], ry: Math.PI, coat: '#3a3128' }); // beside the door, out of the way of the camera
  P.rug(b, { key: 'rugLecture', pos: [x(2.4), 0, 2.4], w: 3.0, d: 2.4, px: [600, 480] });
  for (const wx of [x(3.6), x(5.6)]) P.curtains(b, { pos: [wx, 0, r.z1 - 0.02], ry: Math.PI, w: 1.3, top: 3.0, color: C.clothGreen, spread: 0.26 });

  b.hotspot('dirichlet', () => place(b, 'dirichlet'), 0.05);
}

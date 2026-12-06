// The drawing room: a tilted drafting table, shelves of plaster solids, big sheets on the wall, and Steiner.
import { ROOMS, EDGES } from './layout.mjs';
import { C } from './palette.mjs';
import * as P from './props.mjs';
import { place } from './cast.mjs';

export function buildDrawing(b) {
  const r = ROOMS.drawing;
  const x = (dx) => EDGES[3] + dx;

  P.pendant(b, { pos: [x(3.5), 3.6, 2.6], drop: 0.75, power: 24 });
  P.deskLamp(b, { pos: [x(3.0), 0.763 + 0.0, 1.0 + 0.0], on: false });

  b.hotspot('drafting', () => P.draftingTable(b, { key: 'drawing', pos: [x(3.5), 0, 1.35], ry: 0, w: 1.7, d: 1.0, px: [1020, 600] }), 0.05);
  b.hotspot('solids', () => {
    P.solidsShelf(b, { pos: [x(1.7), 1.75, r.z0 + 0.19], ry: 0, w: 1.5 });
    P.solidsShelf(b, { pos: [x(5.3), 1.45, r.z0 + 0.19], ry: 0, w: 1.4 });
  }, 0.05);
  b.hotspot('sheet', () => P.framed(b, { key: 'wallSheet', pos: [x(3.5), 2.45, r.z0 + 0.012], w: 1.5, h: 0.62, px: [1200, 496], bg: '#e9e0c6', frame: C.walnut, rim: 0.035 }), 0.05);
  P.chest(b, { pos: [r.x1 - 0.27, 0, 3.0], ry: -Math.PI / 2, w: 1.5, h: 0.95, drawers: 5 });
  P.stool(b, { pos: [x(4.7), 0, 2.2], h: 0.66 });
  P.stove(b, { pos: [r.x0 + 0.5, 0, 3.3], ry: Math.PI / 2, w: 0.8, d: 0.65, h: 2.2, glow: true });
  P.table(b, { pos: [x(5.6), 0, 1.7], w: 1.1, d: 0.7, color: C.oak });
  P.bookPile(b, { pos: [x(5.6), 0.766, 1.7], ry: 0.4, n: 3, w: 0.22, d: 0.3 });
  P.coatStand(b, { pos: [EDGES[3] + 2.5, 0, 5.52], ry: Math.PI, coat: '#50402f' }); // beside the door, out of the way of the camera
  P.rug(b, { key: 'rugDrawing', pos: [x(3.0), 0, 3.0], w: 3.0, d: 2.4, px: [600, 480] });
  for (const wx of [x(3.6), x(5.6)]) P.curtains(b, { pos: [wx, 0, r.z1 - 0.02], ry: Math.PI, w: 1.3, top: 3.0, color: '#7b5a35', spread: 0.24 });

  b.hotspot('steiner', () => place(b, 'steiner'), 0.05);
}

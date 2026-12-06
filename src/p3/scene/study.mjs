// The president's study: a big desk under the north wall, a stove in the corner, two tall windows onto the street.
import { ROOMS, EDGES } from './layout.mjs';
import { C } from './palette.mjs';
import * as P from './props.mjs';
import { rbox, box, bar, V3 } from './props.mjs';

export function buildStudy(b) {
  const r = ROOMS.study;
  const x = (dx) => EDGES[2] + dx; // metres from the west wall of the room

  // the light of the room: an oil lamp from the ceiling, the stove, the candle on the desk
  P.pendant(b, { pos: [x(3.7), 3.6, 2.6], drop: 0.75, power: 26 });

  // west wall: books to the ceiling; the coat stand by the door
  b.hotspot('shelves', () => {
    P.bookcase(b, { pos: [r.x0 + 0.19, 0, 1.45], ry: Math.PI / 2, w: 1.5, h: 2.7, rows: 7, glass: true });
    P.bookcase(b, { pos: [r.x0 + 0.19, 0, 3.15], ry: Math.PI / 2, w: 1.5, h: 2.7, rows: 7 });
  }, 0.04);
  P.coatStand(b, { pos: [EDGES[2] + 2.5, 0, 5.52], ry: Math.PI, coat: '#2a2830' }); // beside the door, out of the way of the camera

  // north wall: the map of Europe, the almanac, the desk below them
  b.hotspot('map', () => P.framed(b, { key: 'wallMap', pos: [x(2.05), 1.75, r.z0 + 0.012], w: 1.7, h: 1.25, px: [1360, 1000], bg: '#dccfa8', frame: C.walnut }), 0.05);
  b.hotspot('almanac', () => P.framed(b, { key: 'almanac', pos: [x(5.55), 1.55, r.z0 + 0.012], w: 0.5, h: 0.72, px: [400, 576], bg: '#ece3c8', frame: C.mahogany, rim: 0.03 }), 0.05);
  P.framed(b, { key: 'engravingA', pos: [x(3.8), 2.15, r.z0 + 0.012], w: 0.5, h: 0.62, px: [400, 496], bg: '#e6dcc0', frame: C.mahogany, rim: 0.03 });

  // the desk and what lies on it
  P.desk(b, { pos: [x(3.8), 0, 1.55], w: 1.9, d: 0.9 });
  P.armchair(b, { pos: [x(3.8), 0, 0.72], ry: 0.04, color: C.leatherGreen });
  b.hotspot('tray', () => P.tray(b, { pos: [x(2.95), 0.763, 1.3], ry: 0.12, name: 'trayLetters', letters: 3 }), 0.06);
  P.inkwell(b, { pos: [x(3.75), 0.763, 1.25], ry: 0.4 });
  P.candle(b, { pos: [x(4.5), 0.763, 1.3], power: 0.8 });
  P.waxSet(b, { pos: [x(3.25), 0.763, 1.78], ry: 0.2 });
  P.paperKnife(b, { pos: [x(2.85), 0.763, 1.75], ry: -0.25 });
  P.paperStack(b, { pos: [x(3.2), 0.763, 1.45], ry: 0.3, n: 4 });
  // five books at the front edge: the first puzzle
  b.hotspot('books', () => {
    b.at({ pos: [x(3.75), 0.763, 1.84], rot: [0, 0.05, 0] }, () => {
      for (let i = 0; i < 5; i++) {
        b.add(rbox(0.26, 0.036, 0.19, 0.004, 1), { mat: 'matte', color: ['#6e2c2e', '#2b4258', '#3f5a43', '#7a6048', '#4e3a56'][i], pos: [0.0, 0.018 + i * 0.037, 0], rot: [0, (i % 2 ? 1 : -1) * 0.01, 0], jitter: 0.04, density: 2 });
        b.add(rbox(0.2, 0.026, 0.186, 0.002, 1), { mat: 'matte', color: '#e5dcc3', pos: [0.015, 0.018 + i * 0.037, 0.003], density: 2 });
      }
    });
  }, 0.05);
  // the letter that was never opened, and the paper that will be signed
  b.group('petition', [0, 0, 0], () => {
    b.hotspot('petition', () => P.sealed(b, { pos: [x(4.4), 0.763, 1.62], ry: 0.5, color: '#e1d6b6' }), 0.06);
  });
  b.group('appointment', [0, 0, 0], () => {
    b.hotspot('appointment', () => {
      b.add(rbox(0.3, 0.003, 0.4, 0.001, 1), { mat: 'matte', color: C.parchment, pos: [x(4.05), 0.7655, 1.5], rot: [0, -0.06, 0], jitter: 0.02, density: 3 });
    }, 0.07);
  });

  // east wall: a chest, a picture over it, the stove in the corner with an armchair beside it
  P.chest(b, { pos: [r.x1 - 0.27, 0, 3.4], ry: -Math.PI / 2, w: 1.2, h: 0.95 });
  P.framed(b, { key: 'engravingB', pos: [r.x1 - 0.012, 1.85, 3.4], ry: -Math.PI / 2, w: 0.7, h: 0.5, px: [560, 400], bg: '#e6dcc0', frame: C.mahogany, rim: 0.035 });
  b.hotspot('stove', () => P.stove(b, { pos: [r.x1 - 0.5, 0, r.z0 + 0.5], ry: 0, w: 0.9, d: 0.7, h: 2.35 }), 0.06);
  P.armchair(b, { pos: [x(5.9), 0, 2.4], ry: -0.7, color: C.leather });

  // the south wall: two tall windows with heavy curtains; a round table between them and the door
  for (const wx of [x(3.6), x(5.6)]) P.curtains(b, { pos: [wx, 0, r.z1 - 0.02], ry: Math.PI, w: 1.3, top: 3.0, color: C.wine, spread: 0.34 });
  b.hotspot('snowWindow', () => {
    b.add(box(1.2, 1.7, 0.04), { mat: 'glass', receive: false, occlude: false, pos: [x(3.6), 1.8, r.z1 - 0.2], jitter: 0 });
  }, 0.02);
  P.table(b, { pos: [x(4.6), 0, 4.55], w: 0.85, round: true, h: 0.72, cover: '#2f4a3a' });
  P.chair(b, { pos: [x(4.0), 0, 4.45], ry: -Math.PI / 2 + 0.2, seat: C.wine });
  P.chair(b, { pos: [x(5.25), 0, 4.55], ry: Math.PI / 2 - 0.3, seat: C.wine });
  P.paperStack(b, { pos: [x(4.6), 0.723, 4.55], ry: 0.5, n: 3, w: 0.2, d: 0.28 });

  P.rug(b, { key: 'rugStudy', pos: [x(3.8), 0, 2.7], w: 4.4, d: 3.2, px: [880, 640] });
}

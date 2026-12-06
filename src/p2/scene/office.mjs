// The Director's office: a desk with an in-tray and a telephone, a blackboard, a map of the mesa.
import { bar, puck, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { ceilingLight } from './shell.mjs';
import { ROOMS, OPENINGS } from './layout.mjs';
import { C } from './palette.mjs';
import * as P from './props.mjs';

export function buildOffice(b) {
  const r = ROOMS.office;
  ceilingLight(b, { pos: [3.2, 3.2, 11.3], kind: 'pendant', power: 2.4 });
  b.light({ pos: [5.4, 2.4, 9.4], radius: 0.4, color: [0.62, 0.76, 0.92] });

  // rug under the desk
  b.add(rbox(3.4, 0.012, 2.5, 0.004, 1), { mat: 'fabric', color: '#33404a', pos: [3.0, 0.006, 11.5], density: 0.7, jitter: 0.02 });
  b.add(rbox(3.0, 0.014, 2.1, 0.004, 1), { mat: 'fabric', color: '#566670', pos: [3.0, 0.007, 11.5], density: 0.7, jitter: 0.02 });
  b.add(rbox(2.2, 0.016, 1.3, 0.004, 1), { mat: 'fabric', color: '#33404a', pos: [3.0, 0.008, 11.5], density: 0.7, jitter: 0.02 });

  // the desk: visitors on the north side, the Director's chair to the south, windows behind it
  P.desk(b, { pos: [3.0, 0, 11.6], ry: Math.PI, w: 1.9, d: 0.95 });
  P.swivelChair(b, { pos: [3.0, 0, 12.45], ry: Math.PI });
  P.sideChair(b, { pos: [2.35, 0, 10.55] });
  P.sideChair(b, { pos: [3.7, 0, 10.6], ry: -0.15 });
  b.add(rbox(0.7, 0.012, 0.46, 0.004, 1), { mat: 'fabric', color: '#31493f', pos: [3.0, 0.766, 11.85], density: 1.4 });
  P.nameplate(b, { pos: [3.0, 0.76, 11.32], ry: Math.PI });
  P.deskLamp(b, { pos: [2.2, 0.76, 11.95], ry: 0.5 });
  P.mug(b, { pos: [2.55, 0.76, 11.55] });
  P.ashtray(b, { pos: [3.5, 0.76, 11.95] });
  P.paperStack(b, { pos: [2.65, 0.76, 11.92], ry: 0.2, n: 5 });

  // the in-tray (stays after the batches are done, only the papers go)
  b.hotspot('tray', () => {
    const tray = { mat: 'wood', color: C.walnut, density: 1.8 };
    b.at({ pos: [3.85, 0.76, 11.5], rot: [0, 0.12, 0] }, () => {
      for (const y of [0, 0.075]) {
        b.add(rbox(0.34, 0.012, 0.26, 0.004, 1), { ...tray, pos: [0, y + 0.006, 0] });
        b.add(rbox(0.012, 0.07, 0.26, 0.004, 1), { ...tray, pos: [-0.164, y + 0.04, 0] });
        b.add(rbox(0.012, 0.07, 0.26, 0.004, 1), { ...tray, pos: [0.164, y + 0.04, 0] });
        b.add(rbox(0.34, 0.07, 0.012, 0.004, 1), { ...tray, pos: [0, y + 0.04, 0.124] });
        b.add(rbox(0.34, 0.03, 0.012, 0.004, 1), { ...tray, pos: [0, y + 0.02, -0.124] });
      }
      for (const s of [-1, 1]) b.add(bar(V3(0.16 * s, 0.07, 0.1), V3(0.16 * s, 0.075, 0.1), 0.012, 6), { ...tray, pos: [0, 0.0, 0] });
      b.group('trayPapers', [0, 0.02, 0], () => {
        for (let i = 0; i < 7; i++) {
          b.add(rbox(0.22, 0.0028, 0.3, 0.0008, 1), { mat: 'matte', color: i % 3 === 0 ? C.manila : C.paper, pos: [(b.random() - 0.5) * 0.02, 0.02 + i * 0.0029, (b.random() - 0.5) * 0.02], rot: [0, (b.random() - 0.5) * 0.18, 0], jitter: 0.03, density: 1.8 });
        }
        b.add(rbox(0.2, 0.0035, 0.26, 0.001, 1), { mat: 'matte', color: C.red, pos: [0.0, 0.043, 0.0], rot: [0, 0.1, 0], density: 1.8 });
      });
    });
  }, 0.05);

  b.hotspot('phone', () => P.phone(b, { pos: [2.88, 0.76, 11.62], ry: Math.PI * 0.8 }), 0.05);

  // north wall: shelves left of the door, files right of it, a clock above
  P.bookcase(b, { pos: [1.5, 0, r.z0 + 0.16], w: 1.8, h: 2.1, rows: 5 });
  P.cabinet(b, { pos: [4.25, 0, r.z0 + 0.31], w: 0.5, h: 1.3 });
  P.cabinet(b, { pos: [4.78, 0, r.z0 + 0.31], w: 0.5, h: 1.3 });
  P.wallClock(b, { pos: [4.5, 2.55, r.z0 + 0.005], ry: 0 });
  b.hotspot('exitOffice', () => P.exitSign(b, { x: 3.2, face: r.z0, into: 1 }), 0.12);
  P.exitMat(b, { x: 3.2, face: r.z0, into: 1 });
  P.bin(b, { pos: [5.5, 0, 8.75] });
  b.add(rbox(0.5, 0.012, 0.36, 0.004, 1), { mat: 'wood', color: C.pineDark, pos: [4.5, 1.31, 8.8], density: 1 });

  // west wall: coat stand in the corner, radiators under the windows
  P.coatStand(b, { pos: [0.5, 0, 9.0] });
  P.radiator(b, { pos: [r.x0 + 0.07, 0, 10.25], ry: Math.PI / 2, w: 1.3 });
  P.radiator(b, { pos: [r.x0 + 0.07, 0, 12.45], ry: Math.PI / 2, w: 1.3 });

  // south wall: a tall case right of the windows, a plant stand left
  P.bookcase(b, { pos: [5.7, 0, r.z1 - 0.16], ry: Math.PI, w: 1.2, h: 2.0, rows: 5, glass: true });
  P.radiator(b, { pos: [2.0, 0, r.z1 - 0.07], w: 1.3 });
  P.radiator(b, { pos: [4.2, 0, r.z1 - 0.07], w: 1.3 });
  P.stool(b, { pos: [0.5, 0, 13.4], h: 0.55 });
  P.crate(b, { pos: [0.55, 0.55, 13.4], w: 0.3, h: 0.2, d: 0.3, color: C.manila });

  // east wall: the blackboard and the map of the mesa
  b.hotspot('officeBoard', () => P.board(b, { key: 'officeBoard', pos: [r.x1 - 0.03, 0, 10.75], ry: -Math.PI / 2, w: 2.0, h: 1.05, px: [1200, 630], y: 0.95, legs: false }), 0.04);
  b.hotspot('map', () => P.framed(b, { key: 'mesaMap', pos: [r.x1 - 0.02, 1.55, 12.95], ry: -Math.PI / 2, w: 1.3, h: 1.0, px: [1040, 800], bg: '#c0c4bd', frame: C.walnut }), 0.04);
  P.stool(b, { pos: [6.1, 0, 9.5], h: 0.5 });
}

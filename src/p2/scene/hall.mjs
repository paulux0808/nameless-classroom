// The long corridor that joins everything: a checkered floor, benches, a notice board, a sign over each door.
import {  } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { ceilingLight } from './shell.mjs';
import { ROOMS, OPENINGS, WALL } from './layout.mjs';
import { C } from './palette.mjs';
import * as P from './props.mjs';

/** A sign over a doorway, facing into the hall. `side` is 'n' for a door in the north wall, 's' for the south wall. */
function sign(b, key, x, side) {
  const north = side === 'n';
  const z = north ? WALL.hallN + 0.1 + 0.014 : WALL.hallS - 0.1 - 0.014;
  b.at({ pos: [x, 2.42, z], rot: [0, north ? 0 : Math.PI, 0] }, () => {
    b.add(rbox(0.66, 0.2, 0.026, 0.006, 1), { mat: 'wood', color: C.walnut, density: 0.8 });
    b.art(key, 0.6, 0.14, [480, 112], { pos: [0, 0, 0.0145], albedo: P.albedoOf('#c4c9c5'), density: 1.6 });
  });
}

/** A door leaf standing wide open against the hall wall beside its doorway. */
function leaf(b, o, side) {
  const north = side === 'n';
  const z = north ? WALL.hallN + 0.1 + 0.025 : WALL.hallS - 0.1 - 0.025;
  b.at({ pos: [north ? o.a1 + 0.12 : o.a0 - 0.12, 0, z], rot: [0, north ? 0 : Math.PI, 0] }, () => {
    P.doorLeaf(b, { pos: [0, 0, 0], w: 0.96, h: 2.08, color: C.pineDark });
  });
}

export function buildHall(b) {
  const r = ROOMS.hall;
  for (const x of [2.2, 5.6, 9.0, 12.4, 15.4]) ceilingLight(b, { pos: [x, 3.2, 7.2], kind: 'tube', power: 1.8, rot: Math.PI / 2 });

  // painted linoleum checker over the floor
  b.art('hallFloor', 16.6, 2.2, [1328, 176], { pos: [8.4, 0.004, 7.2], rot: [-Math.PI / 2, 0, 0], albedo: P.albedoOf('#74818a'), density: 1.0 });
  b.art('hallRunner', 12, 0.9, [960, 72], { pos: [8.4, 0.008, 7.2], rot: [-Math.PI / 2, 0, 0], albedo: P.albedoOf('#3d4b57'), density: 0.8 });

  // notice board between the north doors
  b.hotspot('bulletin', () => {
    P.board(b, { key: 'bulletin', pos: [8.4, 0, r.z0 + 0.03], ry: 0, w: 2.6, h: 1.05, px: [1560, 630], y: 0.95, legs: false, bg: '#968c81', frame: C.walnut });
  }, 0.05);
  P.wallClock(b, { pos: [1.2, 2.45, r.z1 - 0.005], ry: Math.PI });
  P.fireExtinguisher(b, { pos: [7.4, 0, r.z1 - 0.1], ry: Math.PI });
  P.hallBench(b, { pos: [8.5, 0, r.z1 - 0.27], ry: Math.PI, w: 1.6 });
  P.hallBench(b, { pos: [6.0, 0, r.z1 - 0.27], ry: Math.PI, w: 1.6 });
  P.coatStand(b, { pos: [0.5, 0, 6.5] });
  P.bin(b, { pos: [15.6, 0, 8.05] });
  P.radiator(b, { pos: [14.6, 0, r.z1 - 0.07], ry: 0, w: 1.0 });
  P.radiator(b, { pos: [r.x0 + 0.07, 0, 7.05], ry: Math.PI / 2, w: 1.0 });
  b.add(rbox(1.0, 0.02, 0.3, 0.006, 1), { mat: 'wood', color: C.pineDark, pos: [14.6, 0.62, r.z1 - 0.2], density: 0.7 });

  // doors, each with its sign
  const doors = [
    ['doorTheory', OPENINGS.hallN[0], WALL.hallN, -1, 'signTheory', 'n'],
    ['doorLab', OPENINGS.hallN[1], WALL.hallN, -1, 'signLab', 'n'],
    ['doorOffice', OPENINGS.hallS[0], WALL.hallS, 1, 'signOffice', 's'],
    ['doorShop', OPENINGS.hallS[1], WALL.hallS, 1, 'signShop', 's'],
  ];
  for (const [name, o, at, into, key, side] of doors) {
    b.hotspot(name, () => {
      leaf(b, o, side);
      sign(b, key, (o.a0 + o.a1) / 2, side);
    }, 0.05);
  }
  // the way out, east
  const ex = OPENINGS.exit[0];
  b.hotspot('doorExit', () => {
    b.at({ pos: [WALL.east - 0.1 - 0.016, 2.55, (ex.a0 + ex.a1) / 2], rot: [0, -Math.PI / 2, 0] }, () => {
      b.add(rbox(0.8, 0.2, 0.026, 0.006, 1), { mat: 'wood', color: C.walnut, density: 0.8 });
      b.art('signExit', 0.74, 0.14, [592, 112], { pos: [0, 0, 0.0145], albedo: P.albedoOf('#c4c9c5'), density: 1.6 });
    });
    b.add(rbox(0.04, 2.2, 0.08, 0.008, 1), { mat: 'wood', color: C.trim, pos: [WALL.east - 0.13, 1.1, ex.a0 - 0.05], density: 0.5 });
  }, 0.05);
}

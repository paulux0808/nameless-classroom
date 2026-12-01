// The measuring room: Emilio's counter behind a wall of lead bricks.
import { sphere, lathe, bar, tube, puck, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { ceilingLight } from './shell.mjs';
import { ROOMS } from './layout.mjs';
import { C } from './palette.mjs';
import { place } from './cast.mjs';
import * as P from './props.mjs';

/** A counting rack: a steel frame holding a meter, dials and a row of tubes. */
function scaler(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.62, 0.84, 0.42, 0.014), { mat: 'metal', color: '#798b8b', pos: [0, 0.42, 0], density: 1.0 });
    b.add(rbox(0.56, 0.2, 0.012, 0.004, 1), { mat: 'metal', color: '#292e2e', pos: [0, 0.74, 0.216], density: 1.2 });
    b.art('geiger', 0.46, 0.16, [460, 160], { pos: [0, 0.74, 0.224], albedo: P.albedoOf('#cbd1cc'), density: 2 });
    for (let i = 0; i < 4; i++) {
      b.add(puck(0.032, 0.026, 0.008, 16), { mat: 'metal', color: '#212223', pos: [-0.2 + i * 0.133, 0.46, 0.216], rot: [Math.PI / 2, 0, 0], density: 2 });
      b.add(rbox(0.01, 0.026, 0.01, 0.002, 1), { mat: 'metal', color: '#d6e0e4', pos: [-0.2 + i * 0.133, 0.46 + 0.026, 0.248] });
    }
    for (let i = 0; i < 5; i++) b.add(rbox(0.05, 0.05, 0.012, 0.004, 1), { mat: 'metal', color: i % 2 ? '#a23b30' : '#a7a288', pos: [-0.2 + i * 0.1, 0.26, 0.216], density: 1.6 });
    b.add(rbox(0.5, 0.04, 0.012, 0.004, 1), { mat: 'metal', color: '#b9c1c6', pos: [0, 0.12, 0.216], density: 1.4 });
    // a row of glass tubes on top
    for (let i = 0; i < 6; i++) b.add(lathe([[0, 0], [0.017, 0], [0.018, 0.1], [0.012, 0.135], [0, 0.14]], 10, 50), { mat: 'glass', receive: false, occlude: false, pos: [-0.22 + i * 0.088, 0.84, 0], jitter: 0 });
  });
}

/** A rack of small sample vials in a wooden block. */
function vialRack(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.34, 0.05, 0.12, 0.01, 1), { mat: 'wood', color: C.walnut, pos: [0, 0.025, 0], density: 2 });
    for (let i = 0; i < 6; i++) {
      b.add(lathe([[0, 0], [0.013, 0], [0.014, 0.07], [0.01, 0.085], [0, 0.088]], 10, 50), { mat: 'glass', receive: false, occlude: false, pos: [-0.14 + i * 0.056, 0.05, 0], jitter: 0 });
      b.add(lathe([[0, 0], [0.011, 0], [0.012, 0.03], [0, 0.032]], 10, 50), { mat: 'metal', color: i === 3 ? '#c9553f' : '#9ba2a5', pos: [-0.14 + i * 0.056, 0.054, 0], density: 2 });
    }
  });
}

export function buildLab(b) {
  const r = ROOMS.lab;
  for (const [x, z] of [[11.4, 1.9], [14.2, 1.9], [11.4, 4.2], [14.2, 4.2], [16.0, 3.0]]) ceilingLight(b, { pos: [x, 3.2, z], kind: 'tube', power: 1.5, rot: 0 });

  // benches along the walls
  P.bench(b, { pos: [r.x0 + 0.45, 0, 3.0], ry: Math.PI / 2, w: 3.6, d: 0.8, color: '#acb4b3' });
  P.bench(b, { pos: [r.x1 - 0.45, 0, 3.0], ry: -Math.PI / 2, w: 3.6, d: 0.8, color: '#acb4b3' });
  P.cabinet(b, { pos: [10.5, 0, r.z1 - 0.31], ry: Math.PI, w: 0.5, h: 1.3, color: C.enamelGreen });
  P.cabinet(b, { pos: [11.05, 0, r.z1 - 0.31], ry: Math.PI, w: 0.5, h: 1.3, color: C.enamelGreen });
  P.bookcase(b, { pos: [15.6, 0, r.z1 - 0.16], ry: Math.PI, w: 1.3, h: 2.0, rows: 5 });
  for (const x of [11.7, 14.3]) P.radiator(b, { pos: [x, 0, r.z0 + 0.07], w: 1.0 });
  P.wallClock(b, { pos: [11.0, 2.5, r.z1 - 0.005], ry: Math.PI });
  b.hotspot('exitLab', () => P.exitSign(b, { x: 13.0, face: r.z1, into: -1 }), 0.12);
  P.exitMat(b, { x: 13.0, face: r.z1, into: -1 });
  b.add(rbox(0.32, 0.22, 0.014, 0.004, 1), { mat: 'metal', color: C.red, pos: [10.04, 1.85, 4.9], rot: [0, Math.PI / 2, 0], density: 1.2 });
  b.art('hazard', 0.3, 0.2, [240, 160], { pos: [10.04 + 0.009, 1.85, 4.9], rot: [0, Math.PI / 2, 0], albedo: P.albedoOf('#c0bd9a'), density: 1.4 });
  b.hotspot('labChart', () => P.framed(b, { key: 'labChart', pos: [r.x1 - 0.02, 1.7, 3.0], ry: -Math.PI / 2, w: 1.5, h: 1.05, px: [1200, 840], bg: '#d4dde1', frame: C.walnut }), 0.04);

  // equipment on the benches
  scaler(b, { pos: [10.45, 0.92, 2.2], ry: Math.PI / 2 });
  scaler(b, { pos: [10.45, 0.92, 3.5], ry: Math.PI / 2 });
  vialRack(b, { pos: [16.3, 0.92, 2.2], ry: -Math.PI / 2 });
  P.paperStack(b, { pos: [16.3, 0.92, 3.4], ry: 0.4, n: 7 });
  P.mug(b, { pos: [16.3, 0.92, 4.2] });

  // --- Emilio: the island with a lead castle and a counting tube
  b.hotspot('emilio', () => {
    P.bench(b, { pos: [13.0, 0, 3.4], ry: 0, w: 2.6, d: 0.9, color: '#bac3c3' });
    P.brickStack(b, { pos: [12.4, 0.92, 3.4], cols: 4, rows: 4 });
    P.brickStack(b, { pos: [13.6, 0.92, 3.4], cols: 4, rows: 3 });
    b.add(bar(V3(13.0, 0.97, 3.4), V3(13.0, 1.22, 3.4), 0.018, 10), { mat: 'metal', color: '#b9c1c6', density: 1.6 });
    b.add(bar(V3(13.0, 1.22, 3.4), V3(13.6, 1.3, 3.4), 0.006, 6), { mat: 'metal', color: '#212223' });
    vialRack(b, { pos: [13.0, 0.92, 3.75], ry: 0.1 });
    place(b, 'emilio');
  }, 0.04);
  P.stool(b, { pos: [14.7, 0, 3.7], h: 0.6 });
}

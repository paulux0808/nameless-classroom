// The theory room: Hans at his board, John at the table with the thirty-two-panel ball,
// Richard with the card machines.
import * as THREE from 'three';
import { sphere, lathe, bar, tube, puck, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { ceilingLight } from './shell.mjs';
import { ROOMS } from './layout.mjs';
import { C } from './palette.mjs';
import { PANELS, BALL } from '../ball.mjs';
import { place } from './cast.mjs';
import * as P from './props.mjs';

/** The ball as a model: every panel a thin plate on a dark core. */
export function ballModel(b, [x, y, z], r, { penta = '#292a2f', hexa = '#dae3e9' } = {}) {
  const R0 = Math.hypot(...BALL.corners[0]);
  const k = r / R0;
  b.add(sphere(r * 0.955, 24, 16), { mat: 'matte', color: '#222226', pos: [x, y, z], density: 1.4 });
  for (const panel of PANELS) {
    const n = new THREE.Vector3(...panel.normal);
    const u = new THREE.Vector3(...panel.verts[0]).sub(new THREE.Vector3(...panel.centre)).normalize();
    const w = new THREE.Vector3().crossVectors(n, u);
    const c = new THREE.Vector3(...panel.centre);
    const shape = new THREE.Shape();
    panel.verts.forEach((p, i) => {
      const d = new THREE.Vector3(...p).sub(c);
      const sx = d.dot(u) * k * 0.93, sy = d.dot(w) * k * 0.93;
      if (i) shape.lineTo(sx, sy); else shape.moveTo(sx, sy);
    });
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, { depth: r * 0.045, bevelEnabled: false });
    geom.translate(0, 0, c.dot(n) * k - r * 0.03);
    geom.applyMatrix4(new THREE.Matrix4().makeBasis(u, w, n));
    b.add(geom, { mat: 'matte', color: panel.kind === 5 ? penta : hexa, pos: [x, y, z], density: 1.4, jitter: 0.02 });
  }
}

/** A card machine: a grey-green steel cabinet with trays, a row of pockets or a counter window. */
function ibmMachine(b, { pos, ry = 0, w = 1.5, d = 0.7, h = 1.0, kind = 'sorter', tint = '#8a9c91' }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const body = { mat: 'metal', color: tint, density: 1.0, jitter: 0.02 };
    b.add(rbox(w, h, d, 0.02), { ...body, pos: [0, h / 2, 0] });
    b.add(rbox(w + 0.04, 0.04, d + 0.04, 0.012), { ...body, color: '#6a7b70', pos: [0, h + 0.02, 0] });
    b.add(rbox(w - 0.1, 0.08, 0.02, 0.006, 1), { mat: 'metal', color: '#6a7b70', pos: [0, 0.07, d / 2 + 0.002] });
    if (kind === 'sorter') {
      // thirteen pockets along the front, a hopper at one end, a stacker at the other
      for (let i = 0; i < 13; i++) {
        const x = -w / 2 + 0.14 + (i * (w - 0.5)) / 12;
        b.add(rbox(0.07, 0.34, 0.012, 0.004, 1), { mat: 'metal', color: '#4a5950', pos: [x, h * 0.62, d / 2 + 0.003], density: 1.1 });
        b.add(rbox(0.06, 0.012, 0.06, 0.004, 1), { mat: 'metal', color: '#b6c3b7', pos: [x, h * 0.45, d / 2 + 0.02], density: 1.1 });
      }
      b.add(rbox(0.3, 0.1, 0.34, 0.01), { mat: 'metal', color: '#6a7b70', pos: [-w / 2 + 0.2, h + 0.09, 0.0], density: 1.0 });
      b.add(rbox(0.19, 0.06, 0.083, 0.003, 1), { mat: 'matte', color: '#d5dddf', pos: [-w / 2 + 0.2, h + 0.17, 0.0], density: 2 });
    } else {
      // tabulator: a window of counter wheels over a carriage
      b.add(rbox(w - 0.3, 0.22, 0.012, 0.004, 1), { mat: 'metal', color: '#292e2e', pos: [0, h * 0.7, d / 2 + 0.003], density: 1.2 });
      for (let i = 0; i < 8; i++) b.add(puck(0.026, 0.012, 0.003, 12), { mat: 'metal', color: '#d6e0e4', pos: [-0.3 + i * 0.087, h * 0.7 - 0.02, d / 2 + 0.01], rot: [Math.PI / 2, 0, 0], density: 2 });
      b.add(rbox(w - 0.2, 0.05, 0.4, 0.01), { mat: 'metal', color: '#6a7b70', pos: [0, h + 0.07, -0.05], density: 1.0 });
      b.add(rbox(0.3, 0.012, 0.4, 0.004, 1), { mat: 'matte', color: C.paper, pos: [-0.1, h + 0.16, -0.12], rot: [-0.5, 0, 0], density: 1.6 });
    }
    for (const s of [-1, 1]) b.add(puck(0.04, 0.03, 0.01, 12), { mat: 'metal', color: '#292e2e', pos: [s * (w / 2 - 0.1), 0, d / 2 - 0.1] });
  });
}

/** A plugboard on a stand: a grid of jacks joined by coloured cords. */
function plugboard(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.9, 0.62, 0.05, 0.012), { mat: 'wood', color: C.walnut, pos: [0, 1.0, 0], density: 1.0 });
    b.art('plugboard', 0.82, 0.54, [738, 486], { pos: [0, 1.0, 0.027], albedo: P.albedoOf('#686c65'), density: 1.6 });
    for (const s of [-1, 1]) b.add(rbox(0.05, 0.75, 0.06, 0.01), { mat: 'wood', color: C.walnut, pos: [s * 0.42, 0.375, -0.03], rot: [0.08, 0, 0] });
    b.add(rbox(0.95, 0.04, 0.5, 0.01), { mat: 'wood', color: C.walnut, pos: [0, 0.02, -0.08] });
    const cords = [['#a23b30', [-0.28, 1.14], [0.1, 1.04]], ['#2e5f8d', [-0.14, 1.06], [0.26, 0.9]], ['#a7a288', [0.0, 1.17], [-0.2, 0.9]], ['#527c54', [0.2, 1.12], [-0.3, 0.98]]];
    for (const [color, a, c] of cords) {
      b.add(tube([[a[0], a[1], 0.03], [(a[0] + c[0]) / 2, Math.min(a[1], c[1]) - 0.09, 0.075], [c[0], c[1], 0.03]], 0.0065, 0.05, 6), { mat: 'matte', color, density: 1.6 });
    }
  });
}

export function buildTheory(b) {
  const r = ROOMS.theory;
  for (const x of [1.6, 4.9, 8.2]) for (const z of [1.6, 4.2]) ceilingLight(b, { pos: [x, 3.2, z], kind: 'tube', power: 1.4, rot: Math.PI / 2 });

  // south wall: a board left of the door, cases right of it
  P.board(b, { key: 'theoryBoard', pos: [2.0, 0, r.z1 - 0.03], ry: Math.PI, w: 3.0, h: 1.1, px: [1500, 550], y: 0.95, legs: false });
  P.bookcase(b, { pos: [5.9, 0, r.z1 - 0.16], ry: Math.PI, w: 1.3, h: 2.0, rows: 5 });
  P.bookcase(b, { pos: [7.35, 0, r.z1 - 0.16], ry: Math.PI, w: 1.3, h: 2.0, rows: 5 });
  P.cabinet(b, { pos: [8.55, 0, r.z1 - 0.31], ry: Math.PI, w: 0.5, h: 1.3 });
  P.wallClock(b, { pos: [2.0, 2.5, r.z1 - 0.005], ry: Math.PI });
  b.hotspot('exitTheory', () => P.exitSign(b, { x: 4.4, face: r.z1, into: -1 }), 0.12);
  P.exitMat(b, { x: 4.4, face: r.z1, into: -1 });

  // radiators and sills
  for (const z of [1.8, 3.9]) P.radiator(b, { pos: [r.x0 + 0.07, 0, z], ry: Math.PI / 2, w: 1.2 });
  for (const x of [2.7, 5.9, 8.1]) P.radiator(b, { pos: [x, 0, r.z0 + 0.07], w: 1.0 });
  P.coatStand(b, { pos: [0.5, 0, 5.4] });

  // --- Hans: an easel board of calculations
  b.hotspot('hans', () => {
    P.board(b, { key: 'hansBoard', pos: [1.75, 0, 2.45], ry: 0.5, w: 1.7, h: 1.2, px: [1190, 840], y: 0.55 });
    place(b, 'hans');
    P.table(b, { pos: [0.9, 0, 1.0], ry: 0.2, w: 1.0, d: 0.6 });
  }, 0.04);
  P.paperStack(b, { pos: [0.85, 0.76, 0.95], ry: 0.5, n: 8 });
  P.paperStack(b, { pos: [1.1, 0.76, 1.1], ry: -0.3, n: 3, color: C.manila });

  // --- John: a table with the ball and nets on paper
  b.hotspot('john', () => {
    P.table(b, { pos: [5.3, 0, 2.6], w: 2.3, d: 1.0 });
    place(b, 'john');
    b.add(lathe([[0.1, 0], [0.13, 0.012], [0.11, 0.045], [0.07, 0.05], [0.06, 0.03]], 20, 40), { mat: 'wood', color: C.walnut, pos: [5.3, 0.76, 2.6], density: 1.6 });
    ballModel(b, [5.3, 0.76 + 0.2 + 0.03, 2.6], 0.2);
  }, 0.04);
  b.add(rbox(0.5, 0.003, 0.35, 0.001, 1), { mat: 'matte', color: C.paper, pos: [4.5, 0.762, 2.7], rot: [0, 0.2, 0], density: 1.6 });
  b.add(rbox(0.5, 0.003, 0.35, 0.001, 1), { mat: 'matte', color: C.paper, pos: [6.2, 0.762, 2.9], rot: [0, -0.3, 0], density: 1.6 });
  P.paperStack(b, { pos: [4.45, 0.763, 2.35], ry: 0.4, n: 4 });
  P.mug(b, { pos: [6.3, 0.76, 2.35] });
  P.sideChair(b, { pos: [4.0, 0, 3.3], ry: Math.PI + 0.5 });

  // --- Richard: card machines along the east wall, a plugboard, trays of coloured cards
  b.hotspot('richard', () => {
    ibmMachine(b, { pos: [r.x1 - 0.4, 0, 1.55], ry: -Math.PI / 2, w: 1.6, d: 0.7, h: 1.05, kind: 'sorter' });
    ibmMachine(b, { pos: [r.x1 - 0.4, 0, 3.45], ry: -Math.PI / 2, w: 1.3, d: 0.75, h: 1.15, kind: 'tabulator', tint: '#8b9aa9' });
    plugboard(b, { pos: [8.15, 0, 4.7], ry: 0.1 });
    place(b, 'richard');
  }, 0.04);
  P.table(b, { pos: [7.2, 0, 4.9], ry: 0.1, w: 0.9, d: 0.6, h: 0.76 });
  for (const [i, color] of ['#c9553f', '#4979ab', '#c0bd9a', '#62966e'].entries()) {
    P.cards(b, { pos: [6.95 + i * 0.1, 0.76, 4.9], ry: 0.1, n: 14 + i * 3, color, w: 0.083, d: 0.19 });
  }
}

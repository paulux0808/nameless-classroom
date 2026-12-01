// The shop: George's lens bench and Luis's detonator bench under pendant lamps.
import { sphere, lathe, bar, tube, puck, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { ceilingLight } from './shell.mjs';
import { ROOMS } from './layout.mjs';
import { C } from './palette.mjs';
import { place } from './cast.mjs';
import * as P from './props.mjs';

/** A lens model: a cone of fast explosive wrapped round a slow core, shown cut open. */
function lensModel(b, { pos, ry = 0, scale = 1 }) {
  b.at({ pos, rot: [0, ry, 0], scale }, () => {
    b.add(lathe([[0, 0], [0.19, 0], [0.19, 0.012], [0.12, 0.2], [0.02, 0.26], [0, 0.26]], 28, 40), { mat: 'matte', color: '#c5ccc3', density: 2 });
    b.add(lathe([[0, 0.03], [0.1, 0.03], [0.07, 0.15], [0.02, 0.2], [0, 0.2]], 24, 40), { mat: 'matte', color: '#9d4f3a', density: 2 });
    b.add(rbox(0.46, 0.02, 0.46, 0.006, 1), { mat: 'wood', color: C.walnut, pos: [0, -0.01, 0], density: 1.6 });
  });
}

/** An oscilloscope: a steel case with a round green screen. */
function scope(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.48, 0.38, 0.5, 0.02), { mat: 'metal', color: '#6b7c7a', pos: [0, 0.19, 0], density: 1.3 });
    b.add(rbox(0.44, 0.34, 0.012, 0.006, 1), { mat: 'metal', color: '#475452', pos: [0, 0.19, 0.256], density: 1.6 });
    b.add(puck(0.13, 0.03, 0.012, 32), { mat: 'metal', color: '#1e2524', pos: [-0.04, 0.19 + 0.03, 0.26], rot: [Math.PI / 2, 0, 0], density: 2 });
    b.art('scope', 0.2, 0.2, [320, 320], { geometry: undefined, pos: [-0.04, 0.22, 0.2768], albedo: P.albedoOf('#37503f'), density: 2.2 });
    for (let i = 0; i < 3; i++) b.add(puck(0.022, 0.018, 0.006, 14), { mat: 'metal', color: '#212223', pos: [0.16, 0.08 + i * 0.1, 0.256], rot: [Math.PI / 2, 0, 0], density: 2 });
    for (let i = 0; i < 3; i++) b.add(puck(0.018, 0.016, 0.005, 14), { mat: 'metal', color: '#b9c1c6', pos: [-0.14 + i * 0.07, 0.04, 0.256], rot: [Math.PI / 2, 0, 0], density: 2 });
    b.add(tube([[0.2, 0.0, -0.1], [0.3, 0.0, -0.2], [0.5, 0.0, -0.2]], 0.01, 0.05, 6), { mat: 'matte', color: '#212223' });
  });
}

/** A panel of detonator jacks: four rows of eight, a cord to each. */
function jackPanel(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.6, 0.34, 0.06, 0.012), { mat: 'metal', color: '#566260', pos: [0, 0.17, 0], density: 1.3 });
    for (let row = 0; row < 4; row++) for (let i = 0; i < 8; i++) {
      b.add(puck(0.014, 0.014, 0.004, 10), { mat: 'metal', color: i % 2 ? '#a7a288' : '#acb4b9', pos: [-0.25 + i * 0.0714, 0.06 + row * 0.07, 0.03], rot: [Math.PI / 2, 0, 0], density: 2 });
    }
    b.add(tube([[-0.27, 0.0, 0.0], [-0.3, 0.0, 0.2], [-0.6, 0.0, 0.32]], 0.012, 0.06, 6), { mat: 'matte', color: '#212223' });
  });
}

export function buildShop(b) {
  const r = ROOMS.shop;
  for (const x of [8.4, 11.7, 15.0]) for (const z of [10.2, 12.3]) ceilingLight(b, { pos: [x, 3.2, z], kind: 'pendant', power: 1.7 });

  // wall benches and a pegboard of tools
  P.bench(b, { pos: [r.x0 + 0.5, 0, 10.3], ry: Math.PI / 2, w: 3.0, d: 0.8, color: C.pineDark });
  P.bench(b, { pos: [r.x1 - 0.5, 0, 10.9], ry: -Math.PI / 2, w: 3.8, d: 0.8, color: C.pineDark });
  P.cabinet(b, { pos: [13.6, 0, r.z0 + 0.31], w: 0.5, h: 1.6, color: C.enamelGreen });
  P.cabinet(b, { pos: [14.15, 0, r.z0 + 0.31], w: 0.5, h: 1.6, color: C.enamelGreen });
  P.cabinet(b, { pos: [8.2, 0, r.z0 + 0.31], w: 0.5, h: 1.6, color: C.enamelGreen });
  b.add(rbox(1.8, 1.0, 0.03, 0.006, 1), { mat: 'wood', color: '#9a948a', pos: [7.9, 1.6, r.z1 - 0.02], density: 0.9 });
  for (let i = 0; i < 14; i++) {
    const x = 7.1 + (i % 7) * 0.24, y = 1.3 + Math.floor(i / 7) * 0.5;
    b.add(rbox(0.03, 0.26 + (i % 3) * 0.04, 0.012, 0.004, 1), { mat: 'metal', color: i % 2 ? C.steel : C.copper, pos: [x, y, r.z1 - 0.05], density: 1.2 });
  }
  P.crate(b, { pos: [16.15, 0, 13.3], w: 0.7, h: 0.5, d: 0.5 });
  P.crate(b, { pos: [16.15, 0.5, 13.3], ry: 0.3, w: 0.55, h: 0.4, d: 0.4 });
  P.crate(b, { pos: [7.2, 0, 13.4], w: 0.8, h: 0.6, d: 0.55 });
  for (const x of [9.3, 12.0, 15.1]) P.radiator(b, { pos: [x - 0.1, 0, r.z1 - 0.07], w: 1.0 });
  P.wallClock(b, { pos: [10.0, 2.5, r.z0 + 0.005], ry: 0 });
  b.hotspot('exitShop', () => P.exitSign(b, { x: 11.3, face: r.z0, into: 1 }), 0.12);
  P.exitMat(b, { x: 11.3, face: r.z0, into: 1 });
  P.coatStand(b, { pos: [12.5, 0, 8.9] });

  // --- George: a heavy bench with lens models
  b.hotspot('george', () => {
    P.bench(b, { pos: [8.9, 0, 11.7], ry: 0, w: 2.6, d: 1.0, h: 0.92, color: C.oak });
    lensModel(b, { pos: [8.3, 0.92, 11.7], ry: 0.4 });
    lensModel(b, { pos: [9.2, 0.92, 11.8], ry: 1.2, scale: 0.8 });
    place(b, 'george');
  }, 0.04);
  P.stool(b, { pos: [10.2, 0, 11.8], h: 0.6 });

  // --- Luis: an oscilloscope, a jack panel and cords
  b.hotspot('luis', () => {
    P.bench(b, { pos: [14.2, 0, 11.7], ry: 0, w: 2.6, d: 1.0, h: 0.92, color: C.oak });
    scope(b, { pos: [13.6, 0.92, 11.8], ry: 0.15 });
    jackPanel(b, { pos: [14.9, 0.92, 11.7], ry: -0.2 });
    place(b, 'luis');
  }, 0.04);
  P.paperStack(b, { pos: [14.2, 0.92, 11.4], ry: 0.3, n: 5 });
  P.stool(b, { pos: [12.5, 0, 11.4], h: 0.62 });
}

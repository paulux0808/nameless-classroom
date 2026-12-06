// The Director's living room at night: a lamp, the radio, the telephone and a parcel on the table.
import { sphere, lathe, bar, tube, puck, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { ROOMS } from './layout.mjs';
import { C } from './palette.mjs';
import * as P from './props.mjs';

function armchair(b, { pos, ry = 0, color = '#564d4a' }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.8, 0.22, 0.78, 0.06, 3), { mat: 'fabric', color, pos: [0, 0.32, 0], density: 1.2 });
    b.add(rbox(0.8, 0.62, 0.2, 0.07, 3), { mat: 'fabric', color, pos: [0, 0.68, -0.31], rot: [-0.12, 0, 0], density: 1.2 });
    for (const s of [-1, 1]) b.add(rbox(0.16, 0.34, 0.78, 0.06, 3), { mat: 'fabric', color, pos: [0.4 * s, 0.5, 0], density: 1.2 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(bar(V3(0.34 * sx, 0, 0.3 * sz), V3(0.36 * sx, 0.2, 0.32 * sz), 0.03, 8), { mat: 'wood', color: C.walnut });
    b.add(rbox(0.66, 0.1, 0.64, 0.05, 3), { mat: 'fabric', color: '#615955', pos: [0, 0.48, 0.02], density: 1.2 });
  });
}

export function buildHome(b) {
  const r = ROOMS.home;
  // rug and floor lamp
  b.add(rbox(3.4, 0.012, 2.6, 0.004, 1), { mat: 'fabric', color: '#2c353d', pos: [22.1, 0.006, 11.2], density: 0.7, jitter: 0.02 });
  b.add(rbox(3.0, 0.014, 2.2, 0.004, 1), { mat: 'fabric', color: '#46545e', pos: [22.1, 0.007, 11.2], density: 0.7, jitter: 0.02 });
  b.add(bar(V3(20.0, 0.02, 9.4), V3(20.0, 1.55, 9.4), 0.012, 8), { mat: 'metal', color: C.brassDark });
  b.add(puck(0.1, 0.02, 0.006, 20), { mat: 'metal', color: C.brassDark, pos: [20.0, 0, 9.4] });
  b.add(lathe([[0.2, 0], [0.19, 0.01], [0.12, 0.18], [0.1, 0.2], [0, 0.2]], 24, 50), { mat: 'matte', color: '#d5dad7', pos: [20.0, 1.5, 9.4], emissive: [0.55, 0.5, 0.42], density: 0.3 });
  b.add(sphere(0.03, 10, 8), { mat: 'glow', color: '#e1e2db', pos: [20.0, 1.58, 9.4], receive: false, occlude: false });
  // the bulb stays small and well inside the shade (so no sample ever lands on the shade itself); the glow that
  // reaches the ceiling through the shade's top comes from a second, softer light just above it
  b.light({ pos: [20.0, 1.6, 9.4], radius: 0.03, color: [1.0, 0.9, 0.74].map((v) => v * 2.0) });
  b.light({ pos: [20.0, 1.8, 9.4], radius: 0.05, color: [1.0, 0.9, 0.74].map((v) => v * 0.55) });
  b.light({ pos: [23.4, 2.6, 11.4], radius: 0.4, color: [0.55, 0.68, 0.86] });
  b.light({ pos: [22.2, 1.7, 13.3], radius: 0.5, color: [0.42, 0.56, 0.9].map((v) => v * 1.6) }); // moonlight at the window

  armchair(b, { pos: [20.7, 0, 11.4], ry: Math.PI / 2 - 0.3 });
  armchair(b, { pos: [23.6, 0, 12.4], ry: -Math.PI / 2 - 0.4, color: '#4d5c4e' });
  // the window onto the night: painted, and shut to the light
  b.art('homeWindow', 1.5, 1.4, [750, 700], { mat: 'sky', receive: false, occlude: true, pos: [22.2, 1.5, r.z1 - 0.012], rot: [0, Math.PI, 0] });
  for (const s of [-1, 1]) b.add(rbox(0.5, 1.9, 0.06, 0.02, 2), { mat: 'fabric', color: '#3b4752', pos: [22.2 + s * 0.95, 1.35, r.z1 - 0.05], density: 0.8 });
  b.add(rbox(2.6, 0.04, 0.05, 0.01, 1), { mat: 'wood', color: C.walnut, pos: [22.2, 2.35, r.z1 - 0.05] });
  b.add(rbox(1.62, 0.05, 0.1, 0.01, 1), { mat: 'wood', color: C.walnut, pos: [22.2, 0.78, r.z1 - 0.06] });

  // the radio on a low cabinet (north wall)
  b.add(rbox(1.4, 0.7, 0.4, 0.02), { mat: 'wood', color: C.oak, pos: [21.7, 0.35, r.z0 + 0.2], density: 1.2 });
  b.hotspot('radioHome', () => P.radio(b, { pos: [21.7, 0.7, r.z0 + 0.22], ry: 0, w: 0.56, h: 0.34, d: 0.26 }), 0.05);
  P.bookcase(b, { pos: [23.7, 0, r.z0 + 0.16], w: 1.3, h: 1.9, rows: 5 });
  b.hotspot('homeFrame', () => P.framed(b, { key: 'homeFrame', pos: [r.x0 + 0.02, 1.7, 10.6], ry: Math.PI / 2, w: 0.5, h: 0.62, px: [300, 372], bg: '#c4c9c6', frame: C.walnut }), 0.04);

  // a side table with the telephone, a low table with the parcel
  P.table(b, { pos: [r.x1 - 0.4, 0, 9.5], ry: Math.PI / 2, w: 0.8, d: 0.5, h: 0.62, color: C.oak });
  b.hotspot('phoneHome', () => P.phone(b, { pos: [r.x1 - 0.4, 0.62, 9.5], ry: -Math.PI / 2 + 0.2 }), 0.05);
  P.table(b, { pos: [22.1, 0, 11.3], w: 1.1, d: 0.7, h: 0.46, color: C.oak });
  b.hotspot('package', () => {
    b.at({ pos: [22.1, 0.46, 11.3], rot: [0, 0.3, 0] }, () => {
      b.add(rbox(0.36, 0.1, 0.26, 0.012), { mat: 'matte', color: '#9a958d', pos: [0, 0.05, 0], density: 2.2, jitter: 0.03 });
      b.add(rbox(0.012, 0.102, 0.262, 0.002, 1), { mat: 'matte', color: '#b7b7b0', pos: [0, 0.05, 0], density: 2.2 });
      b.add(rbox(0.362, 0.102, 0.012, 0.002, 1), { mat: 'matte', color: '#b7b7b0', pos: [0, 0.05, 0], density: 2.2 });
      b.art('parcelLabel', 0.16, 0.08, [320, 160], { pos: [0.05, 0.1015, 0.04], rot: [-Math.PI / 2, 0, 0.1], albedo: P.albedoOf('#dbe4e7'), density: 2.6 });
    });
  }, 0.05);
  P.mug(b, { pos: [22.6, 0.46, 11.5] });
  P.stool(b, { pos: [r.x0 + 0.5, 0, 12.8], h: 0.5 });
}

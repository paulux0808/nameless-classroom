// Furniture and small things shared by the rooms of the facility. Every helper stands at `pos`,
// turned by `ry` about the vertical axis; "front" is toward local +z unless said otherwise.
import * as THREE from 'three';
import { box, tube, bar, puck, lathe, sphere, torus, circle, cyl, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { C } from './palette.mjs';

export const albedoOf = (hex) => {
  const c = new THREE.Color(hex); // Color stores linear values
  return [c.r, c.g, c.b];
};
export const BOOKS = ['#7a2f2a', '#2e4a65', '#4a5e44', '#716b59', '#593d5e', '#3b3c44', '#726159', '#2e5b59'];
const steel = (color = C.steel) => ({ mat: 'metal', color, jitter: 0.01 });
const wood = (color = C.oak, density = 1) => ({ mat: 'wood', color, density });

/** Desk with two pedestals; the sitter is on the -z side, visitors on +z. Top at `top`. */
export function desk(b, { pos, ry = 0, w = 1.8, d = 0.9, color = C.oak, top = 0.76 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, 0.05, d, 0.012, 3), { ...wood(color, 1.3), pos: [0, top - 0.025, 0] });
    b.add(rbox(w - 0.04, 0.02, d - 0.04, 0.006), { ...wood(C.walnut, 0.6), pos: [0, top - 0.06, 0] });
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - 0.26);
      b.add(rbox(0.44, top - 0.08, d - 0.1, 0.01), { ...wood(C.pineDark, 0.9), pos: [x, (top - 0.08) / 2 + 0.02, 0] });
      b.add(rbox(0.46, 0.05, d - 0.06, 0.01), { ...wood(C.walnut, 0.5), pos: [x, 0.025, 0] });
      for (let i = 0; i < 3; i++) {
        const y = top - 0.2 - i * 0.215;
        b.add(rbox(0.38, 0.19, 0.02, 0.008), { ...wood(color, 0.9), pos: [x, y, d / 2 - 0.04] });
        b.add(rbox(0.1, 0.014, 0.014, 0.005, 1), { ...steel(C.brass), pos: [x, y + 0.01, d / 2 - 0.02] });
      }
    }
    b.add(rbox(w - 0.9, top - 0.28, 0.02, 0.006), { ...wood(C.pineDark, 0.6), pos: [0, (top - 0.28) / 2 + 0.22, -d / 2 + 0.12] });
  });
}

/** A plain table: top, apron and four legs. */
export function table(b, { pos, ry = 0, w = 1.6, d = 0.8, h = 0.76, color = C.oak, legs = C.walnut }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, 0.04, d, 0.01, 3), { ...wood(color, 1.2), pos: [0, h - 0.02, 0] });
    b.add(rbox(w - 0.12, 0.08, 0.025, 0.006, 1), { ...wood(legs, 0.5), pos: [0, h - 0.08, d / 2 - 0.07] });
    b.add(rbox(w - 0.12, 0.08, 0.025, 0.006, 1), { ...wood(legs, 0.5), pos: [0, h - 0.08, -d / 2 + 0.07] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.add(rbox(0.06, h - 0.04, 0.06, 0.01, 1), { ...wood(legs, 0.7), pos: [sx * (w / 2 - 0.07), (h - 0.04) / 2, sz * (d / 2 - 0.07)] });
    }
  });
}

/** Steel workbench with a thick wooden top (a bench along a wall: front toward +z). */
export function bench(b, { pos, ry = 0, w = 2.2, d = 0.8, h = 0.92, color = C.pineDark }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, 0.06, d, 0.012, 3), { ...wood(color, 1.2), pos: [0, h - 0.03, 0] });
    for (const s of [-1, 1]) {
      b.add(rbox(0.05, h - 0.06, d - 0.08, 0.008, 1), { ...steel(C.steelDark), pos: [s * (w / 2 - 0.06), (h - 0.06) / 2, 0] });
    }
    b.add(rbox(w - 0.1, 0.05, 0.05, 0.008, 1), { ...steel(C.steelDark), pos: [0, 0.3, -d / 2 + 0.1] });
    b.add(rbox(w - 0.14, 0.03, d - 0.2, 0.008), { ...wood(C.pineDark, 0.6), pos: [0, 0.22, 0] });
  });
}

/** Wooden swivel chair; the sitter faces +z. */
export function swivelChair(b, { pos, ry = 0, color = C.leather }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.5, 0.075, 0.48, 0.03, 3), { mat: 'fabric', color, pos: [0, 0.48, 0], density: 1.3 });
    b.add(rbox(0.46, 0.03, 0.44, 0.01), { ...wood(C.walnut, 0.6), pos: [0, 0.43, 0] });
    b.add(rbox(0.46, 0.27, 0.06, 0.025, 3), { mat: 'fabric', color, pos: [0, 0.83, -0.225], rot: [-0.14, 0, 0], density: 1.2 });
    for (const s of [-1, 1]) {
      b.add(bar(V3(0.2 * s, 0.44, -0.2), V3(0.215 * s, 1.0, -0.265), 0.012, 8), wood(C.walnut, 0.6));
      b.add(bar(V3(0.27 * s, 0.64, 0.14), V3(0.27 * s, 0.64, -0.2), 0.02, 8), wood(C.walnut, 0.6));
      b.add(bar(V3(0.27 * s, 0.46, 0.12), V3(0.27 * s, 0.64, 0.14), 0.012, 8), wood(C.walnut, 0.5));
    }
    b.add(bar(V3(0, 0.1, 0), V3(0, 0.42, 0), 0.03, 10), steel(C.steelDark));
    for (let i = 0; i < 4; i++) {
      const a = i * (Math.PI / 2) + 0.4;
      b.add(bar(V3(0, 0.085, 0), V3(Math.cos(a) * 0.27, 0.05, Math.sin(a) * 0.27), 0.018, 8), wood(C.walnut, 0.5));
      b.add(sphere(0.026, 8, 6), { mat: 'matte', color: C.rubber, pos: [Math.cos(a) * 0.27, 0.026, Math.sin(a) * 0.27] });
    }
  });
}

/** Straight chair with slatted back; the sitter faces +z. */
export function sideChair(b, { pos, ry = 0, color = C.oak }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.42, 0.035, 0.4, 0.014, 3), { ...wood(color, 1), pos: [0, 0.45, 0] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.add(bar(V3(0.18 * sx, 0, 0.17 * sz), V3(0.18 * sx, 0.44, 0.17 * sz), 0.016, 8), wood(C.walnut, 0.5));
    }
    for (const s of [-1, 1]) b.add(bar(V3(0.18 * s, 0.45, -0.17), V3(0.18 * s, 0.93, -0.19), 0.014, 8), wood(C.walnut, 0.5));
    for (const y of [0.62, 0.76, 0.88]) b.add(rbox(0.36, 0.045, 0.02, 0.008, 1), { ...wood(color, 0.7), pos: [0, y, -0.185] });
  });
}

export function stool(b, { pos, h = 0.62, color = C.oak }) {
  b.at({ pos }, () => {
    b.add(puck(0.17, 0.04, 0.012, 20), { ...wood(color, 1), pos: [0, h - 0.04, 0] });
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + 0.3;
      b.add(bar(V3(Math.cos(a) * 0.12, h - 0.04, Math.sin(a) * 0.12), V3(Math.cos(a) * 0.19, 0, Math.sin(a) * 0.19), 0.016, 8), wood(C.walnut, 0.5));
    }
  });
}

/** Tall bookcase; spines face +z. */
export function bookcase(b, { pos, ry = 0, w = 1.4, h = 2.0, d = 0.3, rows = 5, fill = 0.9, glass = false }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const frame = wood(C.oak, 0.8);
    for (const s of [-1, 1]) b.add(rbox(0.035, h, d, 0.006), { ...frame, pos: [s * (w / 2 - 0.0175), h / 2, 0] });
    b.add(rbox(w - 0.07, h, 0.014, 0.004), { ...wood(C.pineDark, 0.5), pos: [0, h / 2, -d / 2 + 0.007] });
    const pitch = (h - 0.08) / rows;
    for (let i = 0; i <= rows; i++) b.add(rbox(w - 0.07, 0.028, d, 0.006), { ...frame, pos: [0, 0.05 + i * pitch, 0] });
    for (let i = 0; i < rows; i++) {
      const y = 0.064 + i * pitch;
      let x = -w / 2 + 0.06;
      const lean = b.random() < 0.3;
      while (x < w / 2 - 0.1) {
        if (b.random() > fill) { x += 0.05 + b.random() * 0.12; continue; }
        const bw = 0.022 + b.random() * 0.03, bh = Math.min(pitch - 0.05, 0.17 + b.random() * 0.1), bd = d * (0.62 + b.random() * 0.2);
        b.add(rbox(bw, bh, bd, 0.004, 1), { mat: 'fabric', color: BOOKS[Math.floor(b.random() * BOOKS.length)], pos: [x + bw / 2, y + bh / 2, -d / 2 + 0.014 + bd / 2], jitter: 0.1, density: 0.5 });
        x += bw + 0.002;
      }
      if (lean && i === 1) b.add(rbox(0.13, 0.015, 0.18, 0.004, 1), { mat: 'fabric', color: C.manila, pos: [w / 2 - 0.2, y + 0.007, 0], density: 0.5 });
    }
    if (glass) {
      b.add(rbox(w - 0.09, h - 0.12, 0.01, 0.004, 1), { mat: 'glass', receive: false, occlude: false, jitter: 0, pos: [0, h / 2, d / 2 - 0.02] });
    }
  });
}

/** Steel filing cabinet with drawer labels. */
export function cabinet(b, { pos, ry = 0, w = 0.5, h = 1.3, d = 0.6, drawers = 4, color = C.enamelGrey }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, h, d, 0.012), { mat: 'metal', color, pos: [0, h / 2, 0], density: 0.9 });
    const pitch = (h - 0.08) / drawers;
    for (let i = 0; i < drawers; i++) {
      const y = 0.06 + pitch * (i + 0.5);
      b.add(rbox(w - 0.04, pitch - 0.02, 0.012, 0.006, 1), { mat: 'metal', color, pos: [0, y, d / 2 + 0.004], jitter: 0.03, density: 0.8 });
      b.add(rbox(0.16, 0.022, 0.03, 0.006, 1), { ...steel(C.steelDark), pos: [0, y, d / 2 + 0.02] });
      b.add(rbox(0.1, 0.045, 0.004, 0.002, 1), { mat: 'matte', color: C.paper, pos: [0, y + pitch * 0.26, d / 2 + 0.012], density: 1.2 });
    }
  });
}

/** Wooden crate; `lid` leaves the top open. */
export function crate(b, { pos, ry = 0, w = 0.5, h = 0.35, d = 0.4, color = C.canvas }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, h, d, 0.008, 1), { ...wood(color, 0.8), pos: [0, h / 2, 0] });
    for (const s of [-1, 1]) {
      b.add(rbox(0.04, h + 0.012, d + 0.012, 0.004, 1), { ...wood(C.pineDark, 0.5), pos: [s * (w / 2 - 0.1), h / 2, 0] });
    }
  });
}

/** A desk lamp with a brass arm and an enamel shade; lights the desk. */
export function deskLamp(b, { pos, ry = 0, on = true, power = 1.1 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(puck(0.075, 0.02, 0.006, 20), { ...steel(C.brass), pos: [0, 0, 0] });
    b.add(bar(V3(0, 0.02, 0), V3(0.02, 0.3, 0), 0.008, 8), steel(C.brass));
    b.add(bar(V3(0.02, 0.3, 0), V3(0.17, 0.38, 0.02), 0.008, 8), steel(C.brass));
    b.add(sphere(0.014, 8, 6), { ...steel(C.brass), pos: [0.02, 0.3, 0] });
    b.add(lathe([[0.15, 0], [0.145, 0.01], [0.1, 0.06], [0.04, 0.09], [0.034, 0.1], [0, 0.1]], 24, 55), { mat: 'metal', color: '#4e695b', pos: [0.18, 0.31, 0.02], rot: [0.12, 0, 0.3] });
    if (on) {
      b.add(sphere(0.026, 12, 8), { mat: 'glow', color: '#e1e2db', pos: [0.2, 0.285, 0.025], receive: false, occlude: false });
      b.light({ pos: b.world([0.2, 0.26, 0.025]).map((v, i) => v), radius: 0.03, color: [1.0, 0.92, 0.78].map((v) => v * power) });
    }
  });
}

/** Bakelite telephone with a dial. */
export function phone(b, { pos, ry = 0, color = '#1c1d20' }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(lathe([[0, 0], [0.105, 0], [0.098, 0.03], [0.07, 0.07], [0.044, 0.088], [0, 0.09]], 28, 50), { mat: 'matte', color, density: 2.2 });
    b.add(puck(0.052, 0.006, 0.002, 24), { mat: 'metal', color: '#b9c1c6', pos: [0, 0.07, 0.03], rot: [-0.6, 0, 0], density: 2.5 });
    // handset in its cradle
    b.add(bar(V3(-0.095, 0.115, 0), V3(0.095, 0.115, 0), 0.016, 10), { mat: 'matte', color, density: 2 });
    for (const s of [-1, 1]) b.add(sphere(0.03, 12, 8), { mat: 'matte', color, pos: [0.098 * s, 0.108, 0], scale: [0.9, 1, 1], density: 2 });
    for (const s of [-1, 1]) b.add(bar(V3(0.07 * s, 0.1, 0), V3(0.05 * s, 0.075, 0), 0.01, 6), { mat: 'metal', color: '#b9c1c6' });
    b.add(tube([[0.1, 0.01, -0.08], [0.2, 0.004, -0.1], [0.34, 0.004, -0.06]], 0.005, 0.05, 6), { mat: 'matte', color: '#212223', density: 0.5 });
  });
}

/** A radio cabinet: wood case, cloth grille, dial. Front toward +z. */
export function radio(b, { pos, ry = 0, w = 0.5, h = 0.32, d = 0.24, color = C.walnut }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, h, d, 0.03, 3), { ...wood(color, 2), pos: [0, h / 2, 0] });
    b.add(rbox(w * 0.52, h * 0.7, 0.012, 0.006, 1), { mat: 'fabric', color: '#797a73', pos: [-w * 0.17, h / 2, d / 2 + 0.002], density: 1.5 });
    b.art('radioDial', w * 0.27, h * 0.36, [216, 144], { pos: [w * 0.27, h * 0.62, d / 2 + 0.003], albedo: albedoOf('#c2c6c0'), density: 1.5 });
    for (const x of [w * 0.18, w * 0.36]) b.add(puck(0.026, 0.02, 0.006, 16), { mat: 'matte', color: '#211e1d', pos: [x, h * 0.25, d / 2 + 0.002], rot: [Math.PI / 2, 0, 0], density: 2 });
  });
}

/** Free-standing blackboard on an easel (or a board on a wall when `legs` is false): faces +z. */
export function board(b, { key, pos, ry = 0, w, h, px, y = 0.7, legs = true, bg = C.board, frame = C.oak, tray = true }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const f = wood(frame, 0.9);
    const yc = y + h / 2;
    b.art(key, w, h, px, { pos: [0, yc, 0.026], albedo: albedoOf(bg), density: 1.4 });
    b.add(rbox(w + 0.1, 0.05, 0.05, 0.01), { ...f, pos: [0, y + h + 0.025, 0] });
    b.add(rbox(w + 0.1, 0.05, 0.05, 0.01), { ...f, pos: [0, y - 0.025, 0] });
    for (const s of [-1, 1]) b.add(rbox(0.05, h, 0.05, 0.01), { ...f, pos: [s * (w / 2 + 0.025), yc, 0], swapUv: true });
    b.add(rbox(w + 0.04, h, 0.012, 0.004, 1), { ...wood(C.pineDark, 0.5), pos: [0, yc, 0.012] });
    if (tray) b.add(rbox(w + 0.06, 0.025, 0.1, 0.008), { ...f, pos: [0, y - 0.06, 0.06] });
    if (legs) {
      for (const s of [-1, 1]) {
        b.add(rbox(0.06, y + h + 0.05, 0.05, 0.01), { ...f, pos: [s * (w / 2 + 0.03), (y + h + 0.05) / 2, -0.04], swapUv: true });
        b.add(rbox(0.06, 0.04, 0.5, 0.01), { ...f, pos: [s * (w / 2 + 0.03), 0.02, -0.04] });
      }
      b.add(rbox(w + 0.12, 0.04, 0.04, 0.008), { ...f, pos: [0, 0.3, -0.04] });
    }
    for (const [x, color, a] of [[-w * 0.3, C.chalk, 0.2], [-w * 0.27, C.chalkYellow, -0.35], [w * 0.28, C.chalk, 0.5]]) {
      b.add(puck(0.0085, 0.07, 0.002, 10), { color, pos: [x, y - 0.045, 0.085], rot: [0, a, Math.PI / 2] });
    }
  });
}

/** A framed picture or notice on a wall: faces +z, painted at runtime. */
export function framed(b, { key, pos, ry = 0, w, h, px, bg = C.paper, frame = C.walnut, rim = 0.03, density = 1.4 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.art(key, w, h, px, { pos: [0, 0, 0.016], albedo: albedoOf(bg), density });
    const f = wood(frame, 0.7);
    for (const s of [-1, 1]) {
      b.add(rbox(w + rim * 2, rim, 0.03, 0.006, 1), { ...f, pos: [0, s * (h / 2 + rim / 2), 0.015] });
      b.add(rbox(rim, h, 0.03, 0.006, 1), { ...f, pos: [s * (w / 2 + rim / 2), 0, 0.015], swapUv: true });
    }
    b.add(rbox(w, h, 0.014, 0.003, 1), { mat: 'matte', color: C.paper, pos: [0, 0, 0.007], density: 0.4 });
  });
}

/** Round wall clock; its face is painted ('clockFace'). */
export function wallClock(b, { pos, ry = 0, r = 0.17 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(puck(r + 0.025, 0.04, 0.012, 32), { mat: 'metal', color: C.steelDark, pos: [0, 0, 0], rot: [Math.PI / 2, 0, 0] });
    b.art('clockFace', r * 2, r * 2, [256, 256], { geometry: circle(r, 40), pos: [0, 0, 0.0415], albedo: albedoOf(C.paper), density: 1.6 });
  });
}

/** A hall bench: slatted seat and back. Seat faces +z. */
export function hallBench(b, { pos, ry = 0, w = 1.6 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const f = wood(C.oak, 0.9);
    for (const i of [0, 1, 2]) b.add(rbox(w, 0.03, 0.12, 0.008, 1), { ...f, pos: [0, 0.45, -0.1 + i * 0.13] });
    for (const i of [0, 1, 2]) b.add(rbox(w, 0.1, 0.025, 0.008, 1), { ...f, pos: [0, 0.68 + i * 0.12, -0.2], rot: [-0.1, 0, 0] });
    for (const s of [-1, 1]) {
      b.add(rbox(0.05, 0.45, 0.4, 0.008, 1), { ...wood(C.walnut, 0.6), pos: [s * (w / 2 - 0.05), 0.225, -0.02] });
      b.add(rbox(0.05, 0.5, 0.05, 0.008, 1), { ...wood(C.walnut, 0.6), pos: [s * (w / 2 - 0.05), 0.7, -0.2], rot: [-0.1, 0, 0] });
    }
  });
}

/** A painted door leaf with hinges, set in a doorway: used to show a closed door beyond. Opens toward +z. */
export function doorLeaf(b, { pos, ry = 0, w = 1.0, h = 2.1, color = C.pineDark, open = 0 }) {
  b.at({ pos, rot: [0, ry + open, 0] }, () => {
    b.add(rbox(w, h, 0.045, 0.006), { ...wood(color, 0.8), pos: [w / 2, h / 2, 0] });
    for (const y of [0.55, 1.6]) b.add(rbox(w - 0.2, h * 0.3, 0.012, 0.004, 1), { ...wood('#9a9184', 0.6), pos: [w / 2, y, 0.026] });
    b.add(puck(0.025, 0.02, 0.006, 14), { ...steel(C.brass), pos: [w - 0.08, 1.0, 0.025], rot: [Math.PI / 2, 0, 0] });
  });
}

/** Papers lying on a surface: a loose sheaf. */
export function paperStack(b, { pos, ry = 0, n = 6, w = 0.22, d = 0.3, color = C.paper }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    for (let i = 0; i < n; i++) {
      b.add(rbox(w, 0.0025, d, 0.0008, 1), { mat: 'matte', color, pos: [(b.random() - 0.5) * 0.012, 0.0013 + i * 0.0026, (b.random() - 0.5) * 0.012], rot: [0, (b.random() - 0.5) * 0.1, 0], jitter: 0.03, density: 1.6 });
    }
  });
}

/** Stack of colored punched cards (stands in for any tray of cards). */
export function cards(b, { pos, ry = 0, n = 12, color = '#d5dddf', w = 0.19, d = 0.083 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, n * 0.0017, d, 0.0006, 1), { mat: 'matte', color, pos: [0, (n * 0.0017) / 2, 0], jitter: 0.02, density: 2.2 });
  });
}

/** A rolled map or chart hung on a wall rail. */
export function wallPlaque(b, { pos, ry = 0, w = 0.34, h = 0.1, key, px, color = '#b0b0a9' }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w + 0.03, h + 0.03, 0.014, 0.004, 1), { ...steel(C.brass), pos: [0, 0, 0.007] });
    b.art(key, w, h, px, { pos: [0, 0, 0.0155], albedo: albedoOf(color), density: 1.8 });
  });
}

/** A radiator under a window. */
export function radiator(b, { pos, ry = 0, w = 1.0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const n = Math.round(w / 0.07);
    for (let i = 0; i < n; i++) b.add(rbox(0.045, 0.52, 0.1, 0.012, 1), { mat: 'metal', color: '#bac2c5', pos: [-w / 2 + 0.035 + i * (w - 0.07) / (n - 1), 0.36, 0], density: 0.6 });
    for (const y of [0.15, 0.58]) b.add(rbox(w, 0.035, 0.06, 0.008, 1), { ...steel('#bac2c5'), pos: [0, y, 0] });
  });
}

/** Coat stand with a hat and coat; the hat is a tapped decoration only. */
export function coatStand(b, { pos }) {
  b.at({ pos }, () => {
    b.add(bar(V3(0, 0.02, 0), V3(0, 1.75, 0), 0.017, 8), wood(C.walnut, 0.5));
    b.add(puck(0.24, 0.04, 0.015, 20), { ...wood(C.walnut, 0.6), pos: [0, 0, 0] });
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.5;
      b.add(tube([[0, 1.62, 0], [Math.cos(a) * 0.12, 1.66, Math.sin(a) * 0.12], [Math.cos(a) * 0.2, 1.74, Math.sin(a) * 0.2]], 0.01, 0.04, 6), wood(C.walnut, 0.5));
    }
    b.add(lathe([[0, 0], [0.1, 0], [0.19, 0.012], [0.188, 0.024], [0.14, 0.03], [0.11, 0.034], [0.106, 0.1], [0.09, 0.125], [0.03, 0.128], [0, 0.118]], 24, 40), { mat: 'matte', color: '#515354', pos: [0.17 * Math.cos(0.5), 1.74, 0.17 * Math.sin(0.5)], rot: [0, 0, -0.3], density: 1.4 });
    b.add(rbox(0.3, 0.8, 0.12, 0.05, 2), { mat: 'fabric', color: '#5a5955', pos: [0.0, 1.22, -0.2], rot: [0, 0.2, 0.05], density: 0.9 });
  });
}

/** A water cooler / ice chest stand-in for the hall. */
export function fireExtinguisher(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(lathe([[0, 0], [0.065, 0], [0.07, 0.04], [0.07, 0.34], [0.05, 0.4], [0.02, 0.43], [0, 0.43]], 20, 50), { mat: 'metal', color: C.red, density: 1.5 });
    b.add(puck(0.014, 0.05, 0.004, 10), { ...steel(C.brass), pos: [0, 0.42, 0] });
    b.add(bar(V3(0, 0.46, 0), V3(0.06, 0.45, 0.03), 0.008, 6), steel(C.brass));
  });
}

/** A waste basket. */
export function bin(b, { pos, r = 0.14, h = 0.34 }) {
  b.add(lathe([[0, 0.002], [r * 0.8, 0], [r, h], [r * 0.96, h], [r * 0.77, 0.014], [0, 0.014]], 20, 50), { mat: 'metal', color: C.enamelGrey, pos, density: 1.2 });
}

/** A framed brass nameplate on the desk; its words are painted ('nameplate'). */
export function nameplate(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.3, 0.012, 0.075, 0.004, 1), { ...wood(C.walnut, 1.5), pos: [0, 0.006, 0] });
    b.add(rbox(0.28, 0.07, 0.014, 0.004, 1), { ...steel(C.brass), pos: [0, 0.047, -0.02], rot: [-0.35, 0, 0], density: 2 });
    b.art('nameplate', 0.26, 0.05, [312, 60], { pos: [0, 0.05, -0.0125], rot: [-0.35, 0, 0], albedo: albedoOf(C.brass), density: 2 });
  });
}

/** A mug of coffee. */
export function mug(b, { pos, color = '#d7e0e6' }) {
  b.at({ pos }, () => {
    b.add(lathe([[0, 0.002], [0.034, 0], [0.038, 0.09], [0.034, 0.092], [0.03, 0.01], [0, 0.01]], 20, 40), { mat: 'metal', color, density: 2 });
    b.add(torus(0.022, 0.006, 6, 14, Math.PI), { mat: 'metal', color, pos: [0.04, 0.05, 0], rot: [0, 0, -Math.PI / 2], density: 2 });
    b.add(circle(0.031, 16), { color: '#2f2b28', pos: [0, 0.08, 0], rot: [-Math.PI / 2, 0, 0], density: 1.6, jitter: 0 });
  });
}

/** An ashtray with a stub, as every wartime desk had. */
export function ashtray(b, { pos }) {
  b.at({ pos }, () => {
    b.add(lathe([[0, 0], [0.06, 0], [0.07, 0.018], [0.058, 0.02], [0, 0.008]], 18, 40), { mat: 'metal', color: '#79898d', density: 2 });
    b.add(bar(V3(-0.02, 0.014, 0.0), V3(0.025, 0.02, 0.02), 0.005, 6), { color: '#dde6ed', density: 2 });
  });
}

/** The painted end of a long bar of light along a ceiling is made by ceilingLight in shell.mjs. */
export function ductPipe(b, { from, to, r = 0.05 }) {
  b.add(bar(V3(...from), V3(...to), r, 10), { mat: 'metal', color: C.steelDark, density: 0.5 });
}

/** A heavy canvas-covered stack of bags (lab shielding stand-in). */
export function brickStack(b, { pos, ry = 0, cols = 4, rows = 3, color = '#79828f' }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols - (r % 2); c++) {
        const x = (c - (cols - 1) / 2 + (r % 2) * 0.5) * 0.205;
        b.add(rbox(0.2, 0.1, 0.1, 0.006, 1), { mat: 'metal', color, pos: [x, 0.05 + r * 0.102, 0], jitter: 0.07, density: 0.9 });
      }
    }
  });
}

export { box, cyl };

/**
 * The way back out into the hall, seen from inside a room. `face` is the z of the wall face on the room's side;
 * `into` is +1 when the room lies to the south of that wall and -1 when it lies to the north. The plate over the
 * doorway is the thing to tap; the mat is only scenery (a tappable mat would swallow every tap made from the
 * spot where the camera stands just inside the door).
 */
export function exitSign(b, { x, face, into }) {
  b.at({ pos: [x, 2.42, face + into * 0.016], rot: [0, into > 0 ? 0 : Math.PI, 0] }, () => {
    b.add(rbox(0.56, 0.2, 0.026, 0.006, 1), { mat: 'wood', color: C.walnut, density: 0.8 });
    b.art('signHall', 0.5, 0.14, [400, 112], { pos: [0, 0, 0.0145], albedo: albedoOf('#c4c9c5'), density: 1.6 });
  });
}

export function exitMat(b, { x, face, into }) {
  b.add(rbox(0.92, 0.014, 0.56, 0.006, 1), { mat: 'fabric', color: '#2a343b', pos: [x, 0.007, face + into * 0.42], density: 0.7 });
  b.add(rbox(0.8, 0.016, 0.44, 0.005, 1), { mat: 'fabric', color: '#3b4852', pos: [x, 0.008, face + into * 0.42], density: 0.7 });
}

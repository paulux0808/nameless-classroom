// Furniture and small things of a Biedermeier town house, an observatory, a print shop and a drawing room.
// Every helper stands at `pos`, turned by `ry` about the vertical axis; "front" is toward local +z unless said otherwise.
import * as THREE from 'three';
import { box, tube, bar, puck, lathe, sphere, torus, circle, cyl, quad, V3 } from '../../kit/shapes.mjs';
import { rbox } from './rb.mjs';
import { C } from './palette.mjs';

export { box, cyl, sphere, torus, puck, lathe, bar, tube, circle, quad, V3, rbox };

export const albedoOf = (hex) => {
  const c = new THREE.Color(hex); // Color stores linear values
  return [c.r, c.g, c.b];
};
export const BOOKS = ['#6e2c2e', '#2b4258', '#3f5a43', '#6b5a3a', '#4e3a56', '#2f2c30', '#7a6048', '#33524f', '#8a7a52', '#52302a'];
export const wood = (color = C.oak, density = 1) => ({ mat: 'wood', color, density });
export const brass = (color = C.brass) => ({ mat: 'metal', color, jitter: 0.01 });
const cloth = (color, density = 0.8) => ({ mat: 'fabric', color, density });

// ------------------------------------------------------------------ furniture ----

/** A writing desk with two drawer pedestals and a green leather top. The sitter is on the -z side. */
export function desk(b, { pos, ry = 0, w = 1.7, d = 0.85, top = 0.76, color = C.mahogany, leather = C.leatherGreen }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, 0.05, d, 0.012, 3), { ...wood(color, 1.4), pos: [0, top - 0.025, 0] });
    b.add(rbox(w - 0.16, 0.004, d - 0.16, 0.001, 1), { mat: 'matte', color: leather, pos: [0, top + 0.002, 0], density: 1.6 });
    b.add(rbox(w - 0.04, 0.03, d - 0.04, 0.006), { ...wood(C.walnut, 0.5), pos: [0, top - 0.065, 0] });
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - 0.24);
      b.add(rbox(0.4, top - 0.1, d - 0.1, 0.01), { ...wood(color, 0.9), pos: [x, (top - 0.1) / 2 + 0.04, 0] });
      b.add(rbox(0.43, 0.06, d - 0.06, 0.01), { ...wood(C.walnut, 0.5), pos: [x, 0.03, 0] });
      for (let i = 0; i < 3; i++) {
        const y = top - 0.16 - i * 0.2;
        b.add(rbox(0.34, 0.17, 0.016, 0.006), { ...wood(color, 0.9), pos: [x, y, d / 2 - 0.045] });
        b.add(puck(0.016, 0.01, 0.003, 10), { ...brass(), pos: [x, y, d / 2 - 0.03], rot: [Math.PI / 2, 0, 0], density: 2 });
      }
    }
    b.add(rbox(w - 0.8, top - 0.2, 0.02, 0.006), { ...wood(C.walnut, 0.5), pos: [0, (top - 0.2) / 2 + 0.1, -d / 2 + 0.1] });
  });
}

/** A table with turned legs (round when `round`). */
export function table(b, { pos, ry = 0, w = 1.2, d = 0.8, h = 0.76, color = C.oak, round = false, cover = null }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    if (round) {
      b.add(puck(w / 2, 0.04, 0.012, 32), { ...wood(color, 1.2), pos: [0, h - 0.02, 0] });
      b.add(lathe([[0, 0], [0.15, 0], [0.12, 0.03], [0.05, 0.1], [0.04, h * 0.5], [0.06, h - 0.1], [0.12, h - 0.06], [0.12, h - 0.04], [0, h - 0.04]], 14, 50), { ...wood(C.walnut, 0.7), pos: [0, 0, 0] });
      for (let k = 0; k < 3; k++) b.add(rbox(0.36, 0.045, 0.06, 0.012, 1), { ...wood(C.walnut, 0.6), pos: [Math.sin(k * 2.094) * 0.2, 0.03, Math.cos(k * 2.094) * 0.2], rot: [0, k * 2.094, 0] });
      if (cover) b.add(puck(w / 2 + 0.03, 0.006, 0.003, 32), { ...cloth(cover), pos: [0, h + 0.003, 0] });
    } else {
      b.add(rbox(w, 0.04, d, 0.01, 3), { ...wood(color, 1.2), pos: [0, h - 0.02, 0] });
      b.add(rbox(w - 0.12, 0.08, 0.025, 0.006, 1), { ...wood(C.walnut, 0.5), pos: [0, h - 0.08, d / 2 - 0.07] });
      b.add(rbox(w - 0.12, 0.08, 0.025, 0.006, 1), { ...wood(C.walnut, 0.5), pos: [0, h - 0.08, -d / 2 + 0.07] });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        b.add(lathe([[0, 0], [0.022, 0], [0.03, 0.12], [0.026, h * 0.5], [0.034, h - 0.12], [0.034, h - 0.04], [0, h - 0.04]], 8, 50), { ...wood(C.walnut, 0.7), pos: [sx * (w / 2 - 0.07), 0, sz * (d / 2 - 0.07)] });
      }
      if (cover) b.add(rbox(w + 0.04, 0.006, d + 0.04, 0.002, 1), { ...cloth(cover), pos: [0, h + 0.003, 0] });
    }
  });
}

/** A side chair: caned seat, curved back splat. Sitter faces +z. */
export function chair(b, { pos, ry = 0, color = C.oak, seat = C.cloth }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.42, 0.05, 0.4, 0.012, 1), { ...cloth(seat, 1), pos: [0, 0.44, 0] });
    b.add(rbox(0.44, 0.03, 0.42, 0.008, 1), { ...wood(color, 0.7), pos: [0, 0.405, 0] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      b.add(lathe([[0, 0], [0.014, 0], [0.02, 0.2], [0.024, 0.4], [0, 0.4]], 6, 50), { ...wood(color, 0.6), pos: [sx * 0.19, 0, sz * 0.18] });
    }
    for (const sx of [-1, 1]) b.add(rbox(0.03, 0.5, 0.03, 0.008, 1), { ...wood(color, 0.6), pos: [sx * 0.19, 0.67, -0.18], rot: [-0.07, 0, 0] });
    b.add(rbox(0.4, 0.06, 0.03, 0.01, 1), { ...wood(color, 0.7), pos: [0, 0.9, -0.2], rot: [-0.07, 0, 0] });
    b.add(rbox(0.2, 0.3, 0.02, 0.008, 1), { ...wood(color, 0.7), pos: [0, 0.69, -0.195], rot: [-0.07, 0, 0] });
  });
}

/** A high-backed leather armchair. Sitter faces +z. */
export function armchair(b, { pos, ry = 0, color = C.leather, frame = C.mahogany }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.66, 0.16, 0.62, 0.05, 2), { mat: 'matte', color, pos: [0, 0.42, 0.02], density: 1.2 });
    b.add(rbox(0.66, 0.82, 0.14, 0.05, 2), { mat: 'matte', color, pos: [0, 0.84, -0.3], rot: [-0.12, 0, 0], density: 1.2 });
    for (const s of [-1, 1]) {
      b.add(rbox(0.1, 0.22, 0.56, 0.04, 2), { mat: 'matte', color, pos: [s * 0.34, 0.6, 0.02], density: 1.2 });
      b.add(rbox(0.05, 0.3, 0.05, 0.01, 1), { ...wood(frame, 0.6), pos: [s * 0.34, 0.3, 0.25] });
      b.add(rbox(0.05, 0.3, 0.05, 0.01, 1), { ...wood(frame, 0.6), pos: [s * 0.34, 0.3, -0.22] });
    }
    b.add(rbox(0.7, 0.08, 0.64, 0.01, 1), { ...wood(frame, 0.7), pos: [0, 0.3, 0.02] });
  });
}

/** A stool. */
export function stool(b, { pos, h = 0.6, color = C.oak, seat = C.leatherDark }) {
  b.at({ pos }, () => {
    b.add(puck(0.17, 0.05, 0.012, 20), { ...cloth(seat, 1), pos: [0, h - 0.025, 0] });
    for (let k = 0; k < 3; k++) b.add(bar(V3(Math.sin(k * 2.094) * 0.13, 0, Math.cos(k * 2.094) * 0.13), V3(Math.sin(k * 2.094) * 0.1, h - 0.05, Math.cos(k * 2.094) * 0.1), 0.014, 6), { ...wood(color, 0.6) });
  });
}

/** A bookcase, glazed or open, its shelves full of books of every size. Front toward +z. */
export function bookcase(b, { pos, ry = 0, w = 1.4, h = 2.3, d = 0.34, rows = 6, fill = 0.92, glass = false, color = C.mahogany }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const f = wood(color, 0.8);
    for (const s of [-1, 1]) b.add(rbox(0.04, h, d, 0.008, 1), { ...f, pos: [s * (w / 2 - 0.02), h / 2, 0], swapUv: true });
    b.add(rbox(w, 0.04, d, 0.008, 1), { ...f, pos: [0, h - 0.02, 0] });
    b.add(rbox(w + 0.08, 0.06, d + 0.05, 0.01, 1), { ...f, pos: [0, h + 0.03, 0.01] });
    b.add(rbox(w, 0.1, d, 0.008, 1), { ...f, pos: [0, 0.05, 0] });
    b.add(rbox(w - 0.04, h - 0.1, 0.014, 0.004, 1), { ...wood(C.walnut, 0.5), pos: [0, h / 2, -d / 2 + 0.01] });
    const gap = (h - 0.2) / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = 0.1 + r * gap;
      b.add(rbox(w - 0.08, 0.022, d - 0.02, 0.004, 1), { ...f, pos: [0, y0, 0.0] });
      let x = -w / 2 + 0.06;
      const end = w / 2 - 0.06;
      while (x < end - 0.03) {
        const bw = 0.025 + b.random() * 0.03, bh = gap * (0.6 + b.random() * 0.34), bd = d * (0.7 + b.random() * 0.2);
        if (b.random() > fill) { x += 0.05 + b.random() * 0.1; continue; }
        if (x + bw > end) break;
        b.add(box(bw, bh, bd), { mat: 'matte', color: BOOKS[Math.floor(b.random() * BOOKS.length)], pos: [x + bw / 2, y0 + 0.011 + bh / 2, 0.0], jitter: 0.06, density: 0.9 });
        x += bw + 0.002;
      }
    }
    if (glass) b.add(quad([-w / 2 + 0.04, 0.12, d / 2], [w / 2 - 0.04, 0.12, d / 2], [w / 2 - 0.04, h - 0.04, d / 2], [-w / 2 + 0.04, h - 0.04, d / 2]), { mat: 'glass', receive: false, occlude: false, jitter: 0 });
  });
}

/** A low chest of drawers / cabinet. */
export function chest(b, { pos, ry = 0, w = 1.1, h = 0.9, d = 0.5, drawers = 3, color = C.mahogany }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, h - 0.05, d, 0.012, 1), { ...wood(color, 0.9), pos: [0, (h - 0.05) / 2 + 0.05, 0] });
    b.add(rbox(w + 0.04, 0.04, d + 0.03, 0.01, 1), { ...wood(C.walnut, 0.7), pos: [0, h + 0.02 - 0.05, 0.01] });
    b.add(rbox(w - 0.04, 0.06, d - 0.04, 0.008, 1), { ...wood(C.walnut, 0.4), pos: [0, 0.03, 0] });
    for (let i = 0; i < drawers; i++) {
      const y = 0.18 + ((h - 0.3) * (i + 0.5)) / drawers;
      b.add(rbox(w - 0.1, (h - 0.3) / drawers - 0.03, 0.014, 0.004, 1), { ...wood(C.mahogany, 0.8), pos: [0, y, d / 2 + 0.006] });
      b.add(puck(0.014, 0.01, 0.003, 10), { ...brass(), pos: [-0.12, y, d / 2 + 0.018], rot: [Math.PI / 2, 0, 0], density: 2 });
      b.add(puck(0.014, 0.01, 0.003, 10), { ...brass(), pos: [0.12, y, d / 2 + 0.018], rot: [Math.PI / 2, 0, 0], density: 2 });
    }
  });
}

/** A bench with a back-rail for the lecture room: seat faces +z. */
export function bench(b, { pos, ry = 0, w = 2.2, desk: withDesk = true, color = C.pine }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, 0.04, 0.34, 0.008, 1), { ...wood(color, 1), pos: [0, 0.44, 0] });
    for (const s of [-1, 1]) b.add(rbox(0.04, 0.42, 0.3, 0.008, 1), { ...wood(C.walnut, 0.6), pos: [s * (w / 2 - 0.06), 0.21, 0] });
    if (withDesk) {
      b.add(rbox(w, 0.035, 0.36, 0.008, 1), { ...wood(color, 1), pos: [0, 0.78, -0.55], rot: [0.08, 0, 0] });
      for (const s of [-1, 1]) b.add(rbox(0.04, 0.78, 0.3, 0.008, 1), { ...wood(C.walnut, 0.6), pos: [s * (w / 2 - 0.06), 0.39, -0.55] });
    }
  });
}

// ------------------------------------------------------------------ light ----

/** A brass candlestick with a lit candle. `light` casts the glow (the baker allows 64 lights in the whole scene). */
export function candle(b, { pos, h = 0.2, light = true, power = 0.5, lit = true }) {
  b.at({ pos }, () => {
    b.add(lathe([[0, 0], [0.05, 0], [0.052, 0.012], [0.03, 0.03], [0.012, 0.06], [0.016, 0.1], [0.012, 0.115], [0.02, 0.125], [0.02, 0.135], [0, 0.135]], 14, 45), { ...brass(), density: 3 });
    b.add(puck(0.013, h - 0.12, 0.002, 10), { mat: 'matte', color: '#efe6c4', pos: [0, 0.135 + (h - 0.12) / 2, 0], density: 3 });
    if (lit) {
      b.add(sphere(0.011, 8, 6), { mat: 'matte', color: '#fff0c0', emissive: [4.5, 3.2, 1.3], receive: false, pos: [0, h + 0.016, 0], scale: [0.7, 1.7, 0.7], density: 0.3 });
      if (light) b.light({ pos: [0, h + 0.04, 0], radius: 0.03, color: [1.0, 0.62, 0.28].map((v) => v * power) });
    }
  });
}

/** An oil lamp on the ceiling chain: brass bowl, glass shade that glows. */
export function pendant(b, { pos, drop = 0.7, power = 9, color = [1.0, 0.7, 0.4], glow = [2.6, 1.7, 0.8] }) {
  const [x, y, z] = pos;
  b.add(bar(V3(x, y, z), V3(x, y - drop, z), 0.006, 6), { ...brass(C.brassDark) });
  b.add(puck(0.07, 0.03, 0.008, 18), { ...brass(), pos: [x, y - drop - 0.02, z], density: 2 });
  b.add(lathe([[0, 0], [0.09, 0.02], [0.17, 0.12], [0.14, 0.24], [0.05, 0.28], [0, 0.28]], 20, 50), { mat: 'matte', color: '#f4e7c4', emissive: glow, receive: false, density: 0.3, pos: [x, y - drop - 0.28, z] });
  b.add(puck(0.1, 0.014, 0.005, 18), { ...brass(), pos: [x, y - drop - 0.292, z], density: 2 });
  b.light({ pos: [x, y - drop - 0.12, z], radius: 0.12, color: color.map((v) => v * power) });
}

/** A table lamp with a green glass shade. */
export function deskLamp(b, { pos, power = 1.2, on = true }) {
  b.at({ pos }, () => {
    b.add(lathe([[0, 0], [0.07, 0], [0.07, 0.02], [0.025, 0.05], [0.02, 0.2], [0.03, 0.26], [0, 0.26]], 14, 45), { ...brass(), density: 3 });
    b.add(lathe([[0.045, 0.27], [0.07, 0.3], [0.12, 0.36], [0.12, 0.37], [0.05, 0.31], [0.04, 0.28]], 16, 80), { mat: 'matte', color: '#3b6a4c', pos: [0, 0, 0], density: 2, emissive: on ? [0.22, 0.45, 0.28] : null, receive: !on });
    if (on) b.light({ pos: [0, 0.3, 0.01], radius: 0.05, color: [1.0, 0.72, 0.42].map((v) => v * power) });
  });
}

/** A tall tiled stove with a small iron door that glows. Front toward +z. */
export function stove(b, { pos, ry = 0, w = 0.9, d = 0.7, h = 2.3, glow = true }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w + 0.06, 0.12, d + 0.06, 0.01, 1), { ...wood(C.walnut, 0.7), pos: [0, 0.06, 0] });
    b.add(rbox(w, h * 0.46, d, 0.012, 1), { mat: 'matte', color: C.tile, pos: [0, 0.12 + h * 0.23, 0], density: 1.2 });
    b.add(rbox(w + 0.04, 0.06, d + 0.04, 0.012, 1), { mat: 'matte', color: C.tileGreen, pos: [0, 0.15 + h * 0.46, 0], density: 1 });
    b.add(rbox(w - 0.1, h * 0.38, d - 0.1, 0.01, 1), { mat: 'matte', color: C.tile, pos: [0, 0.18 + h * 0.46 + h * 0.19, 0], density: 1.2 });
    b.add(rbox(w - 0.02, 0.07, d - 0.02, 0.012, 1), { mat: 'matte', color: C.tileGreen, pos: [0, 0.15 + h * 0.84 + 0.035, 0], density: 1 });
    b.add(rbox(w + 0.06, 0.06, d + 0.06, 0.012, 1), { mat: 'matte', color: C.tile, pos: [0, 0.15 + h * 0.84 + 0.1, 0], density: 1 });
    // joints of the tiles
    for (let k = 1; k < 5; k++) b.add(rbox(w + 0.004, 0.006, d + 0.004, 0.001, 1), { mat: 'matte', color: '#b7b49a', pos: [0, 0.12 + (h * 0.44 * k) / 5, 0], density: 0.4 });
    // the iron door and its glow
    b.add(rbox(0.3, 0.26, 0.03, 0.01, 1), { ...brass(C.iron), pos: [0, 0.4, d / 2 + 0.012], density: 2 });
    if (glow) {
      b.add(rbox(0.2, 0.08, 0.01, 0.003, 1), { mat: 'matte', color: '#ffb060', emissive: [3.0, 1.15, 0.3], receive: false, pos: [0, 0.4, d / 2 + 0.032], density: 0.3 });
      b.light({ pos: [0, 0.4, d / 2 + 0.12], radius: 0.1, color: [1.0, 0.42, 0.14].map((v) => v * 1.5) });
    }
    b.add(puck(0.018, 0.012, 0.004, 10), { ...brass(), pos: [0.1, 0.4, d / 2 + 0.034], rot: [Math.PI / 2, 0, 0], density: 2 });
  });
}

// ------------------------------------------------------------------ soft things ----

/** Two curtains with a valance on a brass rod; the window is centred at x = 0 in local space, facing +z (the room side). */
export function curtains(b, { pos, ry = 0, w = 1.3, top = 2.95, floor = 0.02, color = C.wine, spread = 0.3 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const len = top - floor;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 4; k++) {
        const x = s * (w / 2 + 0.06 + k * spread / 4 + 0.03);
        b.add(rbox(spread / 4 - 0.004, len, 0.05 + (k % 2) * 0.04, 0.014, 1), { ...cloth(color, 0.6), pos: [x, floor + len / 2, 0.05 + (k % 2) * 0.02], jitter: 0.07 });
      }
    }
    b.add(rbox(w + spread * 2 + 0.3, 0.2, 0.1, 0.03, 1), { ...cloth(color, 0.6), pos: [0, top - 0.1, 0.07], jitter: 0.02 });
    b.add(bar(V3(-w / 2 - spread - 0.2, top + 0.06, 0.08), V3(w / 2 + spread + 0.2, top + 0.06, 0.08), 0.014, 8), { ...brass() });
    for (const s of [-1, 1]) b.add(sphere(0.03, 10, 8), { ...brass(), pos: [s * (w / 2 + spread + 0.22), top + 0.06, 0.08] });
  });
}

/** A rug laid flat on the floor; its pattern is painted at runtime under `key`. */
export function rug(b, { key, pos, ry = 0, w = 3, d = 2, px }) {
  b.art(key, w, d, px, { pos: [pos[0], 0.008, pos[2]], rot: [-Math.PI / 2, 0, ry], density: 1.2 });
}

/** A picture on a wall: faces +z, painted at runtime. */
export function framed(b, { key, pos, ry = 0, w, h, px, bg = C.paper, frame = C.walnut, rim = 0.04, density = 1.4, oval = false }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.art(key, w, h, px, { pos: [0, 0, 0.018], albedo: albedoOf(bg), density });
    const f = wood(frame, 0.7);
    for (const s of [-1, 1]) {
      b.add(rbox(w + rim * 2, rim, 0.04, 0.008, 1), { ...f, pos: [0, s * (h / 2 + rim / 2), 0.02] });
      b.add(rbox(rim, h, 0.04, 0.008, 1), { ...f, pos: [s * (w / 2 + rim / 2), 0, 0.02], swapUv: true });
    }
    b.add(rbox(w, h, 0.014, 0.003, 1), { mat: 'matte', color: C.paper, pos: [0, 0, 0.007], density: 0.4 });
  });
}

// ------------------------------------------------------------------ things on desks ----

export function inkwell(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(lathe([[0, 0], [0.04, 0], [0.042, 0.04], [0.03, 0.05], [0.02, 0.052], [0, 0.052]], 14, 50), { mat: 'glass', receive: false, occlude: false, density: 1, jitter: 0 });
    b.add(puck(0.038, 0.01, 0.003, 14), { ...brass(), pos: [0, 0.005, 0], density: 2 });
    b.add(puck(0.019, 0.004, 0.001, 12), { mat: 'matte', color: C.ink, pos: [0, 0.046, 0], density: 2 });
    // the quill, leaning in the well
    b.add(bar(V3(0.01, 0.05, 0), V3(0.11, 0.2, 0.02), 0.0025, 5), { mat: 'matte', color: '#efe6cc', density: 3 });
    b.add(bar(V3(0.06, 0.125, 0.01), V3(0.12, 0.22, 0.03), 0.01, 5), { mat: 'matte', color: '#e8e0c8', density: 2, scale: [1, 1, 0.3] });
  });
}

/** A loose sheaf of paper. */
export function paperStack(b, { pos, ry = 0, n = 6, w = 0.22, d = 0.3, color = C.paper }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    for (let i = 0; i < n; i++) {
      b.add(rbox(w, 0.0025, d, 0.0008, 1), { mat: 'matte', color, pos: [(b.random() - 0.5) * 0.012, 0.0013 + i * 0.0026, (b.random() - 0.5) * 0.012], rot: [0, (b.random() - 0.5) * 0.1, 0], jitter: 0.03, density: 1.6 });
    }
  });
}

/** A wooden letter tray: the letters in it are a group the game can hide. */
export function tray(b, { pos, ry = 0, name = 'trayLetters', letters = 3 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const f = wood(C.walnut, 1);
    b.add(rbox(0.34, 0.012, 0.26, 0.004, 1), { ...f, pos: [0, 0.006, 0] });
    b.add(rbox(0.34, 0.05, 0.012, 0.004, 1), { ...f, pos: [0, 0.03, 0.124] });
    b.add(rbox(0.34, 0.07, 0.012, 0.004, 1), { ...f, pos: [0, 0.04, -0.124] });
    for (const s of [-1, 1]) b.add(rbox(0.012, 0.05, 0.26, 0.004, 1), { ...f, pos: [s * 0.164, 0.03, 0] });
    b.group(name, [0, 0, 0], () => {
      for (let i = 0; i < letters; i++) {
        b.add(rbox(0.26, 0.003, 0.17, 0.001, 1), { mat: 'matte', color: i % 2 ? C.paper : C.parchment, pos: [0.01 * (i - 1), 0.014 + i * 0.0032, 0.004 * i], rot: [0, 0.07 * (i - 1), 0], jitter: 0.03, density: 1.8 });
      }
      b.add(puck(0.016, 0.004, 0.001, 12), { mat: 'matte', color: C.wax, pos: [0.012, 0.0145 + (letters - 1) * 0.0032 + 0.003, 0.004 * (letters - 1)], density: 3 });
    });
  });
}

/** A sealed letter lying flat: wax seal in the middle of the flap. */
export function sealed(b, { pos, ry = 0, w = 0.24, d = 0.17, color = C.paper, seal = C.wax }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, 0.005, d, 0.001, 1), { mat: 'matte', color, pos: [0, 0.0025, 0], jitter: 0.02, density: 2.4 });
    b.add(puck(0.021, 0.005, 0.002, 14), { mat: 'matte', color: seal, pos: [0, 0.007, 0.01], density: 3.2 });
    b.add(puck(0.014, 0.0016, 0.001, 12), { mat: 'matte', color: C.waxDark, pos: [0, 0.0105, 0.01], density: 3.2 });
  });
}

/** A paper knife. */
export function paperKnife(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.16, 0.003, 0.022, 0.001, 1), { ...brass(C.steel), pos: [0.05, 0.002, 0], density: 3 });
    b.add(rbox(0.07, 0.014, 0.016, 0.004, 1), { ...wood(C.ebony, 0.8), pos: [-0.065, 0.007, 0], density: 3 });
  });
}

/** Sealing wax and a brass seal. */
export function waxSet(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.1, 0.012, 0.014, 0.003, 1), { mat: 'matte', color: C.wax, pos: [0, 0.006, 0], rot: [0, 0.3, 0], density: 3 });
    b.add(lathe([[0, 0], [0.018, 0], [0.018, 0.02], [0.01, 0.03], [0.01, 0.07], [0.016, 0.075], [0.016, 0.085], [0, 0.085]], 12, 45), { ...brass(), pos: [0.08, 0, 0.03], density: 3 });
  });
}

/** Books lying on a surface, heaped. */
export function bookPile(b, { pos, ry = 0, n = 4, w = 0.2, d = 0.28, thick = 0.04 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    for (let i = 0; i < n; i++) {
      b.add(rbox(w * (0.9 + b.random() * 0.15), thick, d * (0.9 + b.random() * 0.1), 0.004, 1), { mat: 'matte', color: BOOKS[(i * 3 + 1) % BOOKS.length], pos: [(b.random() - 0.5) * 0.02, thick / 2 + i * thick, (b.random() - 0.5) * 0.02], rot: [0, (b.random() - 0.5) * 0.25, 0], jitter: 0.05, density: 1.8 });
    }
  });
}

/** A hat on a peg, or a coat on a stand: a coat stand by the door. */
export function coatStand(b, { pos, ry = 0, coat = '#2b2a30' }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(lathe([[0, 0], [0.18, 0], [0.18, 0.03], [0.03, 0.06], [0.025, 1.6], [0.04, 1.7], [0, 1.72]], 12, 45), { ...wood(C.walnut, 0.7) });
    for (let k = 0; k < 4; k++) b.add(bar(V3(0, 1.62, 0), V3(Math.sin(k * 1.57) * 0.16, 1.7, Math.cos(k * 1.57) * 0.16), 0.01, 5), { ...brass() });
    b.add(rbox(0.46, 1.0, 0.16, 0.06, 2), { mat: 'matte', color: coat, pos: [0, 1.14, 0.04], density: 0.8 });
    b.add(puck(0.13, 0.03, 0.01, 16), { mat: 'matte', color: '#25242a', pos: [0, 1.7, 0.1], rot: [0.15, 0, 0], density: 1 });
    b.add(puck(0.075, 0.12, 0.01, 16), { mat: 'matte', color: '#25242a', pos: [0, 1.76, 0.1], rot: [0.15, 0, 0], density: 1 });
  });
}

/** A finger-post: a post with two arrow boards pointing opposite ways (the player's way along the street). */
export function signpost(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(lathe([[0, 0], [0.1, 0], [0.1, 0.05], [0.055, 0.13], [0.05, 2.5], [0.068, 2.58], [0, 2.62]], 10, 40), { ...wood('#3c2f27', 0.6) });
    for (const [y, s] of [[2.28, 1], [1.9, -1]]) {
      b.add(rbox(0.78, 0.2, 0.04, 0.008, 1), { mat: 'wood', color: '#d9cfb4', pos: [s * 0.46, y, 0.06], density: 1 });
      b.add(rbox(0.145, 0.145, 0.04, 0.006, 1), { mat: 'wood', color: '#d9cfb4', pos: [s * 0.855, y, 0.06], rot: [0, 0, Math.PI / 4], density: 1 });
      b.add(rbox(0.74, 0.03, 0.045, 0.004, 1), { mat: 'wood', color: '#5a4636', pos: [s * 0.46, y, 0.062], density: 1 });
      b.add(sphere(1, 8, 4), { mat: 'snow', color: C.snow, pos: [s * 0.46, y + 0.105, 0.06], scale: [0.36, 0.035, 0.03], density: 0.3, jitter: 0 });
    }
    b.add(sphere(0.1, 8, 5), { mat: 'snow', color: C.snow, pos: [0, 2.66, 0], scale: [1, 0.4, 1], density: 0.3, jitter: 0 });
  });
}

/** A tall case clock; the face is painted ('clockFace'). Front toward +z. */
export function caseClock(b, { pos, ry = 0, h = 2.25 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const f = wood(C.mahogany, 1);
    b.add(rbox(0.5, 0.2, 0.3, 0.014, 1), { ...f, pos: [0, 0.1, 0] });
    b.add(rbox(0.4, h * 0.5, 0.26, 0.012, 1), { ...f, pos: [0, 0.2 + h * 0.25, 0] });
    b.add(quad([-0.12, 0.45, 0.133], [0.12, 0.45, 0.133], [0.12, 0.2 + h * 0.5 - 0.1, 0.133], [-0.12, 0.2 + h * 0.5 - 0.1, 0.133]), { mat: 'glass', receive: false, occlude: false, jitter: 0 });
    b.add(bar(V3(0, 0.2 + h * 0.5 - 0.1, 0.05), V3(0, 0.6, 0.05), 0.004, 5), { ...brass() });
    b.add(puck(0.07, 0.012, 0.004, 18), { ...brass(), pos: [0, 0.58, 0.05], rot: [Math.PI / 2, 0, 0], density: 3 });
    b.add(rbox(0.46, h * 0.34, 0.28, 0.012, 1), { ...f, pos: [0, 0.2 + h * 0.5 + h * 0.17, 0] });
    b.add(circle(0.2, 36), { mat: 'metal', color: C.brass, pos: [0, 0.2 + h * 0.5 + h * 0.17, 0.142], density: 2 });
    b.art('clockFace', 0.36, 0.36, [256, 256], { geometry: circle(0.17, 40), pos: [0, 0.2 + h * 0.5 + h * 0.17, 0.1425], albedo: albedoOf(C.paper), density: 2 });
    b.add(rbox(0.5, 0.06, 0.32, 0.012, 1), { ...f, pos: [0, h - 0.05, 0] });
    b.add(rbox(0.42, 0.14, 0.26, 0.02, 1), { ...f, pos: [0, h + 0.05, 0] });
  });
}

// ------------------------------------------------------------------ instruments ----

/** A celestial globe: dark blue with painted stars ('globeSky'), in a wooden ring on legs. */
export function globe(b, { pos, ry = 0, r = 0.22, art = 'globeSky' }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const h = 0.82;
    b.add(torus(r + 0.025, 0.012, 8, 36), { ...wood(C.mahogany, 1), pos: [0, h, 0], rot: [Math.PI / 2, 0, 0] });
    b.art(art, r * 2, r * 2, [512, 256], { geometry: new THREE.SphereGeometry(r, 28, 18), pos: [0, h, 0], rot: [0.4, 0, 0.4], albedo: albedoOf('#e8e4d6'), density: 1.2 });
    b.add(torus(r + 0.01, 0.006, 6, 36), { ...brass(), pos: [0, h, 0], rot: [0.4, 0, 0.4 + Math.PI / 2] });
    for (let k = 0; k < 3; k++) {
      const a = k * 2.094 + 0.4;
      b.add(bar(V3(Math.sin(a) * 0.3, 0, Math.cos(a) * 0.3), V3(Math.sin(a) * 0.05, h - r - 0.05, Math.cos(a) * 0.05), 0.02, 6), { ...wood(C.mahogany, 0.7) });
    }
  });
}

/** An armillary sphere of brass rings on a turned foot. */
export function armillary(b, { pos, ry = 0, r = 0.17 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(lathe([[0, 0], [0.1, 0], [0.1, 0.02], [0.05, 0.05], [0.02, 0.12], [0.03, 0.2], [0.05, 0.22], [0, 0.22]], 14, 45), { ...wood(C.walnut, 0.8) });
    const c = 0.22 + r + 0.04;
    for (const [rx, rz, rr] of [[Math.PI / 2, 0, r], [0, 0, r * 0.97], [0.4, Math.PI / 2, r * 0.94], [0.4 + Math.PI / 2, 0, r * 0.88], [0.4, 0, r * 0.7]]) {
      b.add(torus(rr, 0.005, 6, 36), { ...brass(), pos: [0, c, 0], rot: [rx, 0, rz], density: 2 });
    }
    b.add(sphere(0.04, 12, 8), { mat: 'matte', color: '#6c8aa6', pos: [0, c, 0] });
    b.add(bar(V3(-0.04, c - r * 1.1, 0.05), V3(0.04, c + r * 1.1, -0.05), 0.004, 5), { ...brass() });
  });
}

/** A refractor on a tripod pillar, tilted up toward `-z`... the tube points along local -z. */
export function refractor(b, { pos, ry = 0, tilt = 0.5, len = 1.5 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(lathe([[0, 0], [0.2, 0], [0.2, 0.05], [0.07, 0.1], [0.05, 0.3], [0.06, 1.05], [0.08, 1.12], [0, 1.12]], 16, 45), { ...wood(C.walnut, 0.9) });
    b.add(puck(0.09, 0.08, 0.01, 16), { ...brass(), pos: [0, 1.16, 0], density: 2.4 });
    b.at({ pos: [0, 1.22, 0], rot: [tilt, 0, 0] }, () => {
      b.add(lathe([[0, 0], [0.055, 0], [0.055, len * 0.85], [0.07, len * 0.85], [0.07, len], [0, len]], 20, 30), { ...brass(C.brassDark), rot: [-Math.PI / 2, 0, 0], density: 1.6 });
      b.add(lathe([[0.058, 0], [0.058, len * 0.4], [0.06, len * 0.4]], 20, 30), { mat: 'matte', color: '#2a4c3d', rot: [-Math.PI / 2, 0, 0], density: 1, pos: [0, 0, -len * 0.04] });
      b.add(puck(0.075, 0.018, 0.004, 20), { ...brass(), pos: [0, 0, -len + 0.01], rot: [Math.PI / 2, 0, 0], density: 2 });
      b.add(circle(0.068, 20), { mat: 'glass', receive: false, occlude: false, pos: [0, 0, -len - 0.001], rot: [0, Math.PI, 0], jitter: 0 });
      b.add(bar(V3(0.06, 0, -0.1), V3(0.09, 0.02, -0.5), 0.008, 6), { ...brass() }); // finder
    });
  });
}

/** A telescope seen from the front as a transit instrument: pier, trunnions, a tube on its axis. */
export function transit(b, { pos, ry = 0, len = 1.6 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(0.5, 0.2, 0.5, 0.02, 1), { mat: 'concrete', color: '#b9b4a6', pos: [0, 0.1, 0], density: 1.4 });
    for (const s of [-1, 1]) b.add(rbox(0.22, 1.05, 0.26, 0.02, 1), { mat: 'concrete', color: '#bdb8aa', pos: [s * 0.5, 0.725, 0], density: 1.2 });
    b.add(bar(V3(-0.62, 1.2, 0), V3(0.62, 1.2, 0), 0.022, 10), { ...brass() });
    b.add(lathe([[0, -len / 2], [0.07, -len / 2], [0.07, len / 2 - 0.2], [0.095, len / 2 - 0.2], [0.095, len / 2], [0, len / 2]], 20, 30), { ...brass(C.brassDark), pos: [0, 1.2, 0], rot: [Math.PI / 2 - 0.1, 0, 0], density: 1.6 });
    b.add(torus(0.34, 0.012, 6, 44), { ...brass(), pos: [0.62, 1.2, 0], rot: [0, Math.PI / 2, 0], density: 2 });
  });
}

// ------------------------------------------------------------------ boards and models ----

/** A slate in a wooden frame on a stand. `key` is the painted picture. */
export function slate(b, { key, pos, ry = 0, w, h, px, y = 0.5, legs = true, wall = false, bg = '#27312c' }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const f = wood(C.walnut, 0.9);
    const yc = y + h / 2;
    b.art(key, w, h, px, { pos: [0, yc, 0.026], albedo: albedoOf(bg), density: 1.5 });
    b.add(rbox(w + 0.12, 0.06, 0.06, 0.01), { ...f, pos: [0, y + h + 0.03, 0] });
    b.add(rbox(w + 0.12, 0.06, 0.06, 0.01), { ...f, pos: [0, y - 0.03, 0] });
    for (const s of [-1, 1]) b.add(rbox(0.06, h, 0.06, 0.01), { ...f, pos: [s * (w / 2 + 0.03), yc, 0], swapUv: true });
    b.add(rbox(w + 0.04, h, 0.012, 0.004, 1), { ...wood(C.pine, 0.5), pos: [0, yc, 0.012] });
    b.add(rbox(w + 0.1, 0.03, 0.1, 0.008), { ...f, pos: [0, y - 0.075, 0.07] });
    if (legs && !wall) {
      for (const s of [-1, 1]) {
        b.add(rbox(0.06, y + h + 0.06, 0.06, 0.01), { ...f, pos: [s * (w / 2 + 0.03), (y + h + 0.06) / 2, -0.05], swapUv: true });
        b.add(rbox(0.07, 0.05, 0.55, 0.01), { ...f, pos: [s * (w / 2 + 0.03), 0.025, -0.05] });
      }
      b.add(rbox(w + 0.14, 0.05, 0.05, 0.008), { ...f, pos: [0, 0.3, -0.05] });
    }
    for (const [x, a] of [[-w * 0.3, 0.2], [-w * 0.27, -0.35], [w * 0.28, 0.5]]) b.add(puck(0.009, 0.07, 0.002, 10), { color: '#efeee6', pos: [x, y - 0.1, 0.1], rot: [0, a, Math.PI / 2] });
  });
}

/** A drafting table with a tilted top that carries a painted drawing ('drawing'). Front toward +z; the draughtsman stands on the +z side. */
export function draftingTable(b, { key = 'drawing', pos, ry = 0, w = 1.5, d = 0.95, px = [900, 570] }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const f = wood(C.oak, 1);
    for (const sx of [-1, 1]) {
      b.add(rbox(0.07, 0.9, 0.07, 0.01, 1), { ...wood(C.walnut, 0.7), pos: [sx * (w / 2 - 0.1), 0.45, d / 2 - 0.15] });
      b.add(rbox(0.07, 1.1, 0.07, 0.01, 1), { ...wood(C.walnut, 0.7), pos: [sx * (w / 2 - 0.1), 0.55, -d / 2 + 0.15] });
      b.add(rbox(0.05, 0.05, d - 0.2, 0.008, 1), { ...wood(C.walnut, 0.6), pos: [sx * (w / 2 - 0.1), 0.3, 0] });
    }
    b.add(rbox(w - 0.1, 0.05, 0.05, 0.008, 1), { ...wood(C.walnut, 0.6), pos: [0, 0.3, d / 2 - 0.15] });
    // the top, tilted toward the draughtsman
    b.at({ pos: [0, 1.0, 0], rot: [0.28, 0, 0] }, () => {
      b.add(rbox(w, 0.04, d, 0.01, 2), { ...f, pos: [0, 0, 0] });
      b.add(rbox(w - 0.1, 0.01, 0.05, 0.004, 1), { ...f, pos: [0, 0.03, d / 2 - 0.03] });
      b.art(key, w - 0.16, d - 0.16, px, { pos: [0, 0.0215, 0], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf('#e8e0c6'), density: 2 });
      // a T-square and a pair of compasses lying on it
      b.add(rbox(0.9, 0.012, 0.035, 0.003, 1), { ...wood(C.ebony, 0.8), pos: [0.1, 0.03, -0.2], rot: [0, 0.03, 0], density: 3 });
      b.add(rbox(0.04, 0.012, 0.3, 0.003, 1), { ...wood(C.ebony, 0.8), pos: [-0.35, 0.03, -0.12], density: 3 });
      for (const s of [-1, 1]) b.add(bar(V3(0.38, 0.04, 0.12), V3(0.38 + s * 0.06, 0.03, 0.31), 0.004, 5), { ...brass() });
    });
  });
}

/** A shelf of white plaster solids: cube, tetrahedron, octahedron, dodecahedron, icosahedron, a cone. */
export function solidsShelf(b, { pos, ry = 0, w = 1.5 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const f = wood(C.walnut, 0.9);
    b.add(rbox(w, 0.04, 0.26, 0.008, 1), { ...f, pos: [0, 0, 0] });
    for (const s of [-1, 1]) b.add(rbox(0.04, 0.16, 0.22, 0.006, 1), { ...f, pos: [s * (w / 2 - 0.1), -0.1, -0.02] });
    const plaster = { mat: 'matte', color: '#e6e1d2', density: 2, jitter: 0.02 };
    const items = [
      [new THREE.BoxGeometry(0.12, 0.12, 0.12), 0.06, [0, 0.4, 0]],
      [new THREE.TetrahedronGeometry(0.09), 0.05, [0, 0, 0]],
      [new THREE.OctahedronGeometry(0.085), 0.085, [0, 0.5, 0]],
      [new THREE.DodecahedronGeometry(0.085), 0.08, [0.3, 0, 0.2]],
      [new THREE.IcosahedronGeometry(0.085), 0.08, [0, 0.2, 0.3]],
      [new THREE.ConeGeometry(0.07, 0.17, 20), 0.085, [0, 0, 0]],
    ];
    items.forEach(([g, lift, rot], i) => {
      const x = -w / 2 + 0.2 + (i * (w - 0.4)) / (items.length - 1);
      b.add(g, { ...plaster, pos: [x, 0.02 + lift, 0], rot });
    });
  });
}

// ------------------------------------------------------------------ the print shop ----

/** An iron hand press: cast frame, screw, platen, bar. Front toward +z. */
export function handPress(b, { pos, ry = 0 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const iron = { mat: 'metal', color: '#34353a', jitter: 0.01, density: 1.4 };
    b.add(rbox(0.9, 0.16, 0.6, 0.02, 1), { ...wood(C.walnut, 0.9), pos: [0, 0.08, 0] });
    for (const s of [-1, 1]) b.add(rbox(0.1, 1.5, 0.12, 0.02, 1), { ...iron, pos: [s * 0.32, 0.9, -0.1] });
    b.add(rbox(0.74, 0.16, 0.16, 0.02, 1), { ...iron, pos: [0, 1.62, -0.1] });
    b.add(rbox(0.3, 0.1, 0.26, 0.015, 1), { ...iron, pos: [0, 1.46, -0.1] });
    b.add(bar(V3(0, 1.45, -0.1), V3(0, 0.78, -0.1), 0.045, 12), { ...iron });
    b.add(rbox(0.5, 0.05, 0.4, 0.01, 1), { ...iron, pos: [0, 0.72, -0.1] }); // platen
    b.add(rbox(0.52, 0.06, 0.46, 0.01, 1), { ...wood(C.walnut, 0.8), pos: [0, 0.5, -0.05] }); // bed with the forme
    b.add(rbox(0.4, 0.014, 0.3, 0.003, 1), { mat: 'matte', color: '#1b1b1d', pos: [0, 0.535, -0.05], density: 3 });
    // the bar
    b.add(bar(V3(0.02, 1.2, -0.1), V3(0.5, 1.12, 0.35), 0.016, 8), { ...iron });
    b.add(sphere(0.04, 12, 8), { ...wood(C.walnut, 1), pos: [0.54, 1.1, 0.4] });
  });
}

/** A slanted type case: a wooden frame holding a grid of compartments, painted ('typeCase'). Front toward +z. */
export function typeCase(b, { pos, ry = 0, w = 1.1, d = 0.7 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    for (const s of [-1, 1]) {
      b.add(rbox(0.06, 0.95, 0.06, 0.01, 1), { ...wood(C.walnut, 0.7), pos: [s * (w / 2 - 0.03), 0.475, d / 2 - 0.05] });
      b.add(rbox(0.06, 1.15, 0.06, 0.01, 1), { ...wood(C.walnut, 0.7), pos: [s * (w / 2 - 0.03), 0.575, -d / 2 + 0.05] });
    }
    b.at({ pos: [0, 1.02, 0], rot: [0.32, 0, 0] }, () => {
      b.add(rbox(w, 0.05, d, 0.01, 1), { ...wood(C.oak, 0.9), pos: [0, 0, 0] });
      b.art('typeCase', w - 0.08, d - 0.08, [640, 400], { pos: [0, 0.0265, 0], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf('#9a7c52'), density: 2 });
      for (const s of [-1, 1]) b.add(rbox(0.02, 0.04, d, 0.004, 1), { ...wood(C.walnut, 0.8), pos: [s * (w / 2 - 0.01), 0.03, 0] });
    });
    b.add(rbox(w - 0.1, 0.04, 0.04, 0.008, 1), { ...wood(C.walnut, 0.6), pos: [0, 0.35, d / 2 - 0.05] });
  });
}

/** A pile of bound journals, spines out, and a loose stack of proofs. */
export function journals(b, { pos, ry = 0, n = 5, w = 0.22, d = 0.3 }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    for (let i = 0; i < n; i++) {
      b.add(rbox(w, 0.05, d, 0.004, 1), { mat: 'matte', color: i % 2 ? '#6b5a3a' : '#3f5a43', pos: [(b.random() - 0.5) * 0.015, 0.025 + i * 0.05, (b.random() - 0.5) * 0.015], rot: [0, (b.random() - 0.5) * 0.12, 0], jitter: 0.04, density: 2 });
      b.add(rbox(0.012, 0.03, 0.2, 0.002, 1), { ...brass(), pos: [w / 2 - 0.0, 0.025 + i * 0.05, 0], density: 3 });
    }
  });
}

// ------------------------------------------------------------------ the cottage ----

/** A plain wooden bed with a white quilt. Head toward -z. */
export function bed(b, { pos, ry = 0, quilt = '#e8e4d8', made = true }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    const f = wood(C.pine, 1);
    b.add(rbox(0.96, 0.08, 2.0, 0.01, 1), { ...f, pos: [0, 0.3, 0] });
    for (const sz of [-1, 1]) b.add(rbox(1.0, sz < 0 ? 0.8 : 0.5, 0.06, 0.012, 1), { ...f, pos: [0, sz < 0 ? 0.55 : 0.4, sz * 1.03] });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.add(rbox(0.07, 0.3, 0.07, 0.01, 1), { ...f, pos: [sx * 0.46, 0.15, sz * 0.98] });
    b.add(rbox(0.88, 0.16, 1.9, 0.07, 2), { mat: 'fabric', color: '#d8d2c0', pos: [0, 0.42, 0], density: 1 });
    b.add(rbox(0.9, 0.1, 1.45, 0.05, 2), { mat: 'fabric', color: quilt, pos: [0, 0.54, 0.22], density: 1 });
    b.add(rbox(0.5, 0.12, 0.34, 0.05, 2), { mat: 'fabric', color: '#ece8dc', pos: [0, 0.54, -0.74], density: 1 });
  });
}

/** A pine trunk with a lid. */
export function trunk(b, { pos, ry = 0, w = 0.8, h = 0.45, d = 0.46, color = '#6a4c32' }) {
  b.at({ pos, rot: [0, ry, 0] }, () => {
    b.add(rbox(w, h, d, 0.02, 1), { ...wood(color, 0.9), pos: [0, h / 2, 0] });
    for (const s of [-1, 1]) b.add(rbox(0.04, h + 0.02, d + 0.02, 0.006, 1), { ...brass(C.iron), pos: [s * (w / 2 - 0.12), h / 2, 0], density: 1.4 });
    b.add(rbox(0.05, 0.07, 0.02, 0.004, 1), { ...brass(), pos: [0, h - 0.07, d / 2 + 0.01], density: 2 });
  });
}

/** A wall of vertical pine boards seen from inside: just a face, drawn with the wood texture. */
export function pineWall(b, { x0, z0, x1, z1, y = 3.0, color = C.pine }) {
  return { x0, z0, x1, z1, y, color };
}

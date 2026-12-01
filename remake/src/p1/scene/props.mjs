// Story props: blackboard, clock, scientist frames, star chart, diary, telescope,
// computer, globe, books, plants, lamps, lock box.
import * as THREE from 'three';
import { rbox, box, tube, bar, puck, lathe, sphere, torus, sheet, slab, circle, V3 } from '../../kit/shapes.mjs';
import { C } from './palette.mjs';

const brass = { mat: 'metal', color: C.brass, jitter: 0.01 };
const albedoOf = (hex) => {
  const c = new THREE.Color(hex); // Color stores linear values
  return [c.r, c.g, c.b];
};

export function blackboard(b) {
  const x0 = 1.55, x1 = 4.55, y0 = 0.99, y1 = 2.23;
  const xc = (x0 + x1) / 2, yc = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0;
  b.hotspot('board', () => {
    b.art('board', w, h, [1536, 635], { pos: [xc, yc, 0.018], albedo: albedoOf(C.board), density: 1.1 });
  });
  const frame = { mat: 'wood', color: C.oak };
  b.add(rbox(w + 0.14, 0.07, 0.05, 0.012), { ...frame, pos: [xc, y1 + 0.035, 0.025] });
  b.add(rbox(w + 0.14, 0.07, 0.05, 0.012), { ...frame, pos: [xc, y0 - 0.035, 0.025] });
  b.add(rbox(0.07, h, 0.05, 0.012), { ...frame, pos: [x0 - 0.035, yc, 0.025], swapUv: true });
  b.add(rbox(0.07, h, 0.05, 0.012), { ...frame, pos: [x1 + 0.035, yc, 0.025], swapUv: true });
  // chalk tray with chalk and a felt eraser
  b.add(rbox(w + 0.1, 0.022, 0.11, 0.008), { ...frame, pos: [xc, y0 - 0.075, 0.07] });
  b.add(rbox(w + 0.1, 0.024, 0.014, 0.005), { ...frame, color: C.oakDark, pos: [xc, y0 - 0.062, 0.122] });
  const chalks = [[2.2, C.chalk, 0.2], [2.31, C.chalk, -0.35], [2.9, C.chalkYellow, 0.1], [3.72, '#e6a0a0', 0.4]];
  for (const [x, color, a] of chalks) {
    b.add(puck(0.0085, 0.07, 0.002, 10), { color, pos: [x, y0 - 0.055, 0.085], rot: [0, a, Math.PI / 2] });
  }
  b.add(rbox(0.16, 0.035, 0.062, 0.012), { mat: 'wood', color: C.walnut, pos: [4.0, y0 - 0.036, 0.075], rot: [0, 0.12, 0] });
  b.add(rbox(0.155, 0.018, 0.058, 0.006), { mat: 'fabric', color: '#454a52', pos: [4.0, y0 - 0.058, 0.075], rot: [0, 0.12, 0] });
}

export function clock(b, [x, y]) {
  b.add(puck(0.165, 0.034, 0.008, 40), { mat: 'matte', color: C.walnut, pos: [x, y, 0], rot: [Math.PI / 2, 0, 0] });
  b.add(torus(0.158, 0.016, 10, 56), { ...brass, pos: [x, y, 0.036] });
  b.art('clock', 0.29, 0.29, [384, 384], { geometry: circle(0.145, 48), pos: [x, y, 0.0365], albedo: albedoOf(C.paper) });
  const hand = (name, len, wid, z) => {
    b.group(name, [x, y, z], () => {
      b.add(rbox(wid, len + 0.025, 0.003, 0.0012, 1), { color: C.ink, pos: [x, y + len / 2 - 0.0125, z], occlude: false });
    });
  };
  hand('handH', 0.078, 0.011, 0.042);
  hand('handM', 0.118, 0.007, 0.046);
  b.add(puck(0.011, 0.008, 0.002, 16), { ...brass, pos: [x, y, 0.047], rot: [Math.PI / 2, 0, 0], occlude: false });
}

/** Six framed cards, three above three. Each card can be tapped on its own. */
export function sciFrames(b, [cx, cy], cards) {
  const w = 0.3, h = 0.4, edge = 0.035, gap = 0.07;
  const stepX = w + edge * 2 + gap, stepY = h + edge * 2 + gap;
  const wood = { mat: 'wood', color: C.walnut, jitter: 0.02, density: 1.1 };
  b.hotspot('frames', () => {
    cards.forEach((card, i) => {
      const x = cx + ((i % 3) - 1) * stepX, y = cy + (0.5 - Math.floor(i / 3)) * stepY;
      b.hotspot(`sci-${card.id}`, () => {
        b.add(box(w + edge, h + edge, 0.008), { color: C.paper, pos: [x, y, 0.004] });
        b.art(`sci-${card.id}`, w, h, [300, 400], { pos: [x, y, 0.0095], albedo: albedoOf(C.paper), density: 1.6 });
        for (const sy of [-1, 1]) b.add(rbox(w + edge * 2, edge, 0.028, 0.009), { ...wood, pos: [x, y + sy * (h + edge) / 2, 0.014] });
        for (const sx of [-1, 1]) b.add(rbox(edge, h + 0.004, 0.028, 0.009), { ...wood, pos: [x + sx * (w + edge) / 2, y, 0.014], swapUv: true });
        // a thin brass lip around the picture, and the wire it hangs from
        for (const sy of [-1, 1]) b.add(box(w + 0.012, 0.006, 0.006), { ...brass, pos: [x, y + sy * (h / 2 + 0.003), 0.026], receive: false });
        for (const sx of [-1, 1]) b.add(box(0.006, h, 0.006), { ...brass, pos: [x + sx * (w / 2 + 0.003), y, 0.026], receive: false });
        const top = y + h / 2 + edge;
        b.add(tube([[x - 0.07, top - 0.004, 0.008], [x, top + 0.038, 0.006], [x + 0.07, top - 0.004, 0.008]], 0.0022, 0.006, 5), { color: C.ink });
        b.add(puck(0.008, 0.014, 0.003, 10), { ...brass, pos: [x, top + 0.04, 0], rot: [Math.PI / 2, 0, 0] });
      }, 0.008);
    });
  }, 0.03);
}

export function starChart(b, [x, y]) {
  const w = 0.86, h = 1.06;
  b.hotspot('stars', () => {
    b.art('stars', w, h, [430, 530], { pos: [x, y, 0.012], albedo: albedoOf('#25324d'), density: 1.1 });
    for (const dy of [h / 2 + 0.012, -h / 2 - 0.012]) {
      b.add(bar(V3(x - w / 2 - 0.035, y + dy, 0.018), V3(x + w / 2 + 0.035, y + dy, 0.018), 0.015, 10), { mat: 'wood', color: C.walnut });
      for (const sx of [-1, 1]) {
        b.add(sphere(0.019, 12, 8), { ...brass, pos: [x + sx * (w / 2 + 0.045), y + dy, 0.018] });
      }
    }
    b.add(tube([[x - 0.3, y + h / 2 + 0.02, 0.012], [x, y + h / 2 + 0.13, 0.008], [x + 0.3, y + h / 2 + 0.02, 0.012]], 0.003, 0.02, 6), { color: C.ink });
  });
}

export function diary(b, [x, y, z], ry = 0) {
  const halfW = 0.19, halfD = 0.135;
  const heightAt = (ax) => 0.0045 + 0.017 * (1 - Math.exp(-ax * 38)) - 0.006 * Math.pow(ax / halfW, 2);
  b.hotspot('diary', () => {
    b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
      b.add(rbox(0.41, 0.008, 0.29, 0.003, 1), { color: C.navy, pos: [0, 0.004, 0] });
      for (const side of [-1, 1]) {
        const key = side < 0 ? 'diaryL' : 'diaryR';
        const xAt = (u) => (side < 0 ? -halfW + u * (halfW - 0.002) : 0.002 + u * (halfW - 0.002));
        const top = sheet((u, v) => {
          const px = xAt(u);
          return [px, 0.006 + heightAt(Math.abs(px)), halfD - v * halfD * 2];
        }, 24, 2);
        b.art(key, 0, 0, [372, 532], { geometry: top, albedo: albedoOf(C.paper), density: 1.8 });
        const edge = (zz, flip) => sheet((u, v) => {
          const px = xAt(u);
          return [px, 0.007 + v * (heightAt(Math.abs(px)) - 0.001), zz];
        }, 24, 1, flip);
        b.add(edge(halfD, false), { color: '#e4ddcb', density: 0.8 });
        b.add(edge(-halfD, true), { color: '#e4ddcb', density: 0.4 });
        const ox = side * halfW;
        b.add(box(0.003, heightAt(halfW), halfD * 2), { color: '#ded6c2', pos: [ox, 0.007 + heightAt(halfW) / 2 - 0.001, 0] });
      }
      // ribbon marker
      b.add(box(0.012, 0.002, 0.07), { mat: 'fabric', color: C.curtain, pos: [0.012, 0.009, halfD + 0.032], rot: [0, 0.25, 0] });
    });
  }, 0.05);
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    // fountain pen beside the notebook
    b.at({ pos: [0.245, 0.0085, 0.02], rot: [0, 0.22, 0] }, () => {
      b.add(lathe([[0, -0.07], [0.0045, -0.062], [0.0082, -0.04], [0.0085, 0.015]], 14), { color: C.ink, rot: [Math.PI / 2, 0, 0] });
      b.add(lathe([[0.0092, 0.015], [0.0095, 0.062], [0.0075, 0.072], [0, 0.074]], 14), { color: C.navy, rot: [Math.PI / 2, 0, 0] });
      b.add(lathe([[0.0098, 0.015], [0.0098, 0.024]], 14), { ...brass, rot: [Math.PI / 2, 0, 0] });
      b.add(box(0.0028, 0.002, 0.04), { ...brass, pos: [0, 0.0098, 0.048] });
    });
  });
}

export function telescope(b, [x, z]) {
  const apex = V3(x, 1.0, z);
  const legWood = { mat: 'wood', color: C.walnut };
  b.hotspot('telescope', () => {
    for (let i = 0; i < 3; i++) {
      const a = Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.25;
      const foot = V3(x + Math.cos(a) * 0.3, 0.012, z + Math.sin(a) * 0.3);
      b.add(bar(apex, foot, 0.017, 10), legWood);
      b.add(sphere(0.022, 10, 8), { ...brass, pos: [foot.x, 0.018, foot.z] });
      const mid = apex.clone().lerp(foot, 0.56);
      b.add(bar(mid, V3(x, mid.y, z), 0.006, 8), brass);
    }
    b.add(puck(0.1, 0.016, 0.005, 24), { ...legWood, pos: [x, 0.43, z] });
    b.add(bar(V3(x, 0.96, z), V3(x, 1.14, z), 0.022, 14), brass);
    b.add(rbox(0.075, 0.055, 0.075, 0.018), { ...brass, color: C.brassDark, pos: [x, 1.155, z] });

    const dir = V3(-0.8, 0.42, -0.14).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), dir);
    const e = new THREE.Euler().setFromQuaternion(q, 'YXZ');
    b.at({ pos: [x, 1.225, z], rot: [e.x, e.y, e.z] }, () => {
      b.add(lathe([[0, -0.27], [0.046, -0.27], [0.046, 0.27], [0, 0.27]], 28), { ...brass, color: '#c8a255' });
      for (const yy of [-0.27, -0.06, 0.2]) b.add(lathe([[0.047, yy], [0.052, yy + 0.006], [0.052, yy + 0.026], [0.047, yy + 0.032]], 28), { ...brass, color: C.brassDark });
      b.add(lathe([[0.047, 0.27], [0.058, 0.28], [0.058, 0.37], [0.05, 0.37], [0.05, 0.3]], 28), brass);
      b.add(circle(0.05, 28), { mat: 'metal', color: '#26364d', pos: [0, 0.3, 0], rot: [-Math.PI / 2, 0, 0] });
      b.add(lathe([[0, -0.37], [0.016, -0.37], [0.016, -0.29], [0.028, -0.285], [0.03, -0.27]], 18), { color: C.ink });
      b.add(lathe([[0.017, -0.375], [0.023, -0.372], [0.023, -0.35], [0.017, -0.347]], 18), brass);
      // finder scope
      b.add(lathe([[0, -0.1], [0.013, -0.1], [0.013, 0.08], [0.017, 0.085], [0.017, 0.11], [0, 0.11]], 14), { color: C.ink, pos: [0, 0, 0.082] });
      for (const yy of [-0.07, 0.06]) b.add(box(0.008, 0.012, 0.04), { ...brass, pos: [0, yy, 0.058] });
    });

  }, 0.02);
}

export function computer(b, [x, y, z]) {
  const shell = { color: C.beige, jitter: 0.004 };
  b.at({ pos: [x, y, z] }, () => {
    b.add(rbox(0.2, 0.026, 0.18, 0.01), { ...shell, color: C.beigeDark, pos: [0, 0.013, -0.02] });
    b.add(puck(0.045, 0.036, 0.008, 20), { ...shell, color: C.beigeDark, pos: [0, 0.026, -0.02] });
    b.add(rbox(0.38, 0.31, 0.2, 0.035, 3), { ...shell, pos: [0, 0.215, 0.02] });
    b.add(rbox(0.3, 0.25, 0.14, 0.05, 3), { ...shell, color: C.beigeDark, pos: [0, 0.205, -0.11] });
    b.add(rbox(0.325, 0.24, 0.012, 0.006), { color: '#8f8570', pos: [0, 0.232, 0.121] });
    b.art('screen', 0.29, 0.21, [290, 210], { pos: [0, 0.232, 0.128], albedo: albedoOf(C.screen) });
    b.add(box(0.012, 0.008, 0.004), { mat: 'glow', color: '#7ee08a', pos: [0.14, 0.085, 0.121], receive: false });
    for (let i = 0; i < 6; i++) b.add(box(0.012, 0.004, 0.003), { color: '#77705f', pos: [-0.13 + i * 0.019, 0.085, 0.121] });
    // keyboard and mouse
    b.at({ pos: [-0.02, 0, 0.225], rot: [-0.05, 0, 0] }, () => {
      b.add(rbox(0.36, 0.022, 0.13, 0.008), { ...shell, pos: [0, 0.012, 0] });
      for (let r = 0; r < 5; r++) {
        for (let k = 0; k < 14; k++) {
          if (r === 4 && k > 3 && k < 9) continue;
          b.add(box(0.019, 0.007, 0.018), { color: '#efe7d4', pos: [-0.157 + k * 0.0242, 0.026, -0.047 + r * 0.0232], jitter: 0.02, density: 0.5 });
        }
      }
      b.add(box(0.115, 0.007, 0.018), { color: '#efe7d4', pos: [-0.012, 0.026, 0.046] });
    });
    b.add(rbox(0.052, 0.026, 0.082, 0.013, 3), { ...shell, pos: [0.22, 0.013, 0.22] });
    b.add(tube([[0.22, 0.012, 0.178], [0.215, 0.008, 0.09], [0.12, 0.008, 0.02]], 0.003, 0.03, 6), { color: C.rubber });
  });
}

export function globe(b, [x, y, z]) {
  b.at({ pos: [x, y, z] }, () => {
    b.add(lathe([[0, 0], [0.085, 0], [0.085, 0.012], [0.06, 0.024], [0.018, 0.03], [0.012, 0.07], [0, 0.072]], 28), { mat: 'wood', color: C.walnut });
    const tilt = 0.41;
    b.at({ pos: [0, 0.2, 0], rot: [0, 0, tilt] }, () => {
      b.group('globeBall', [0, 0, 0], () => {
        b.art('globe', 0, 0, [512, 256], { geometry: sphere(0.115, 40, 28), albedo: albedoOf(C.ocean), density: 1.2 });
      });
      b.add(torus(0.132, 0.007, 8, 48, Math.PI), { ...brass, rot: [0, 0, -Math.PI / 2] });
      for (const s of [-1, 1]) b.add(puck(0.01, 0.022, 0.003, 10), { ...brass, pos: [0, s * 0.123 - 0.011, 0] });
    });
    b.add(bar(V3(0, 0.07, 0), V3(0.052, 0.082, 0), 0.007, 8), brass);
  });
}

/** One closed book lying flat; returns its thickness. */
export function lyingBook(b, [x, y, z], ry, [w, t, d], color) {
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    const cover = 0.0055;
    b.add(rbox(w, cover, d, 0.002, 1), { mat: 'fabric', color, pos: [0, cover / 2, 0] });
    b.add(rbox(w, cover, d, 0.002, 1), { mat: 'fabric', color, pos: [0, t - cover / 2, 0] });
    b.add(rbox(0.012, t, d, 0.005, 2), { mat: 'fabric', color, pos: [-w / 2 + 0.005, t / 2, 0] });
    b.add(box(w - 0.016, t - cover * 2, d - 0.008), { color: '#e9e1cc', pos: [0.002, t / 2, 0], density: 0.6 });
  });
  return t;
}

/** Row of upright books standing on a shelf, spines toward +z. */
export function bookRow(b, [x, y, z], widths, colors) {
  let cx = x;
  widths.forEach((w, i) => {
    const h = 0.19 + b.random() * 0.06;
    const d = 0.14 + b.random() * 0.02;
    const color = colors[i % colors.length];
    b.add(rbox(w - 0.002, h, d, 0.006, 2), { mat: 'fabric', color, pos: [cx + w / 2, y + h / 2, z], jitter: 0.08, density: 0.8 });
    b.add(box(w * 0.7, 0.012, 0.002), { ...brass, color: C.brassDark, pos: [cx + w / 2, y + h * 0.76, z + d / 2 + 0.001], receive: false });
    cx += w;
  });
}

export function pencilCup(b, [x, y, z]) {
  b.at({ pos: [x, y, z] }, () => {
    b.add(lathe([[0, 0.002], [0.034, 0], [0.037, 0.092], [0.033, 0.094], [0.031, 0.008], [0, 0.008]], 24), { color: C.enamel });
    const colors = ['#d9a441', '#c6503f', '#3b6ea5', '#4b8a55', '#d9a441'];
    colors.forEach((color, i) => {
      const a = i * 1.3, lean = 0.018 + b.random() * 0.012;
      const from = V3(Math.cos(a) * 0.012, 0.012, Math.sin(a) * 0.012);
      const to = V3(Math.cos(a) * (0.012 + lean), 0.15 + b.random() * 0.02, Math.sin(a) * (0.012 + lean));
      b.add(bar(from, to, 0.0042, 6), { color });
      const tip = to.clone().addScaledVector(to.clone().sub(from).normalize(), 0.012);
      b.add(bar(to, tip, 0.0022, 6), { color: '#e8c9a0' });
    });
  });
}

function leafGeometry(len, wid, bend, flip) {
  return sheet((u, v) => {
    const s = (v - 0.5) * 2;
    const w = wid * Math.pow(Math.sin(Math.PI * Math.min(0.999, Math.max(0.001, u * 0.96 + 0.02))), 0.75);
    return [s * w / 2, bend * u * u * len + Math.abs(s) * w * 0.14, u * len];
  }, 7, 4, flip);
}

function leaf(b, from, yaw, pitch, len, wid, color) {
  b.at({ pos: from, rot: [pitch, yaw, 0] }, () => {
    b.add(leafGeometry(len, wid, 0.28, false), { color, density: 0.5, jitter: 0.1 });
    b.add(leafGeometry(len, wid, 0.28, true), { color, density: 0.25, jitter: 0.1 });
  });
}

export function pot(b, [x, y, z], r, h) {
  b.add(lathe([[0, 0], [r * 0.72, 0], [r * 0.94, h * 0.84], [r * 1.08, h * 0.84], [r * 1.08, h], [r * 0.94, h], [r * 0.9, h * 0.9], [0, h * 0.9]], 28), {
    color: C.terracotta, pos: [x, y, z],
  });
  b.add(circle(r * 0.91, 24), { color: C.soil, pos: [x, y + h * 0.915, z], rot: [-Math.PI / 2, 0, 0] });
}

export function sillPlant(b, [x, y, z]) {
  pot(b, [x, y, z], 0.065, 0.11);
  for (let i = 0; i < 26; i++) {
    const yaw = i * 2.399963, up = 0.2 + b.random() * 1.1;
    const rad = 0.01 + b.random() * 0.025;
    leaf(b, [x + Math.sin(yaw) * rad, y + 0.1 + b.random() * 0.05, z + Math.cos(yaw) * rad], yaw, -up, 0.07 + b.random() * 0.06, 0.045 + b.random() * 0.02, i % 3 ? C.leaf : C.leafDark);
  }
}

export function floorPlant(b, [x, z]) {
  pot(b, [x, 0, z], 0.17, 0.32);
  for (let i = 0; i < 13; i++) {
    const yaw = i * 2.399963 + 0.4;
    const reach = 0.1 + b.random() * 0.2;
    const top = 0.55 + (i / 13) * 0.65 + b.random() * 0.1;
    const end = V3(x + Math.sin(yaw) * reach, top, z + Math.cos(yaw) * reach);
    b.add(tube([[x, 0.28, z], [x + (end.x - x) * 0.25, 0.28 + (top - 0.28) * 0.6, z + (end.z - z) * 0.25], end.toArray()], 0.006, 0.12, 6), { color: C.leafDark, density: 0.3 });
    leaf(b, end.toArray(), yaw, -0.15 + b.random() * 0.5, 0.2 + b.random() * 0.1, 0.15 + b.random() * 0.05, i % 2 ? C.leaf : C.leafDark);
  }
}

export function pendantLamp(b, [x, y, z]) {
  b.add(bar(V3(x, y + 0.14, z), V3(x, 3.1, z), 0.004, 6), { color: C.ink, occlude: false });
  b.add(puck(0.05, 0.02, 0.006, 16), { color: C.ink, pos: [x, 3.08, z] });
  b.add(lathe([[0.19, 0], [0.188, 0.012], [0.15, 0.065], [0.09, 0.098], [0.045, 0.11], [0.032, 0.145], [0, 0.146]], 36, 55), { mat: 'metal', color: C.enamel, pos: [x, y, z] });
  b.add(lathe([[0.04, 0.1], [0.088, 0.09], [0.145, 0.058], [0.182, 0.008], [0.19, 0]], 36, 55), { color: '#fbf4e3', pos: [x, y, z], emissive: [0.62, 0.45, 0.27] });
  b.add(sphere(0.038, 16, 12), { mat: 'glow', color: '#ffe9c2', pos: [x, y + 0.045, z], receive: false, occlude: false });
  b.light({ pos: [x, y + 0.02, z], radius: 0.04, color: [1.0, 0.72, 0.44].map((v) => v * 2.4) });
}

function starShape(outer = 0.04, inner = 0.017) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2, r = i % 2 ? inner : outer;
    if (i) shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else shape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();
  return shape;
}

export function lockBox(b, [x, y, z], ry = 0) {
  const w = 0.3, h = 0.11, d = 0.19;
  const wood = { mat: 'wood', color: C.walnut, jitter: 0.01 };
  b.hotspot('box', () => {
    b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
      // hollow body
      b.add(rbox(w, 0.016, d, 0.004), { ...wood, pos: [0, 0.008, 0] });
      b.add(rbox(w, h, 0.016, 0.004), { ...wood, pos: [0, h / 2, d / 2 - 0.008] });
      b.add(rbox(w, h, 0.016, 0.004), { ...wood, pos: [0, h / 2, -d / 2 + 0.008] });
      b.add(rbox(0.016, h, d - 0.03, 0.004), { ...wood, pos: [-w / 2 + 0.008, h / 2, 0] });
      b.add(rbox(0.016, h, d - 0.03, 0.004), { ...wood, pos: [w / 2 - 0.008, h / 2, 0] });
      b.add(box(w - 0.034, 0.004, d - 0.034), { mat: 'fabric', color: '#7d2f33', pos: [0, 0.019, 0] });
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          b.add(rbox(0.022, h + 0.004, 0.022, 0.006), { ...brass, pos: [sx * (w / 2 - 0.007), h / 2, sz * (d / 2 - 0.007)] });
        }
      }
      // combination plate with eight drums
      b.add(rbox(0.234, 0.05, 0.007, 0.003), { ...brass, pos: [0, 0.056, d / 2 + 0.002] });
      b.art('dials', 0.216, 0.034, [432, 68], { pos: [0, 0.056, d / 2 + 0.0062], albedo: albedoOf('#2a241c'), density: 2 });
      // what waits inside
      const star = starShape();
      // the star itself can be taken out, so it leaves no baked shadow behind
      b.group('boxStar', [-0.055, 0.03, 0.005], () => {
        b.add(slab(star, 0.012, 0.003), { ...brass, color: '#e0bc62', pos: [-0.055, 0.03, 0.005], rot: [-Math.PI / 2, 0, 0.2], occlude: false });
      });
      b.add(box(0.11, 0.006, 0.08), { color: C.paper, pos: [0.06, 0.026, 0.0], rot: [0, -0.18, 0] });
      // The lid never blocks light, so the inside is baked as it looks once opened.
      b.group('lid', [0, h, -d / 2], () => {
        b.add(rbox(w + 0.008, 0.042, d + 0.008, 0.012, 3), { ...wood, pos: [0, h + 0.021, 0], occlude: false });
        // velvet lining, seen only once opened: a little self-light since it is baked face down
        b.add(box(w - 0.04, 0.003, d - 0.04), { mat: 'fabric', color: '#8c353a', pos: [0, h - 0.0016, 0], occlude: false, emissive: [0.3, 0.25, 0.2] });
        b.add(rbox(w + 0.012, 0.01, 0.024, 0.003), { ...brass, pos: [0, h + 0.006, d / 2 - 0.006], occlude: false });
        b.add(rbox(0.09, 0.005, 0.05, 0.002), { ...brass, pos: [0, h + 0.043, 0], occlude: false });
        b.add(rbox(0.03, 0.036, 0.008, 0.003), { ...brass, pos: [0, h + 0.012, d / 2 + 0.006], occlude: false });
      });
    });
  }, 0.03);
}

export function orrery(b, [x, y, z]) {
  b.at({ pos: [x, y, z] }, () => {
    b.add(lathe([[0, 0], [0.1, 0], [0.1, 0.014], [0.07, 0.028], [0.012, 0.032], [0.01, 0.17], [0, 0.172]], 28), { mat: 'wood', color: C.walnut });
    b.add(sphere(0.036, 20, 14), { ...brass, color: '#e2b75a', pos: [0, 0.2, 0] });
    const planets = [[0.07, 0.135, '#b9815a', 0.011, 0.7], [0.11, 0.115, '#4d7f9e', 0.016, 2.5], [0.16, 0.095, '#a7563f', 0.013, 4.4], [0.21, 0.075, '#caa76a', 0.025, 5.6]];
    for (const [r, h, color, size, a] of planets) {
      const px = Math.cos(a) * r, pz = Math.sin(a) * r;
      b.add(bar(V3(0, h, 0), V3(px, h, pz), 0.0028, 6), brass);
      b.add(bar(V3(px, h, pz), V3(px, 0.2, pz), 0.0022, 6), brass);
      b.add(sphere(size, 14, 10), { color, pos: [px, 0.2, pz] });
    }
  });
}

export function noticeBoard(b, z) {
  const y = 1.62;
  b.add(rbox(0.025, 0.86, 1.14, 0.006), { mat: 'wood', color: C.oak, pos: [0.0125, y, z] });
  b.art('notes', 1.06, 0.78, [530, 390], { pos: [0.027, y, z], rot: [0, Math.PI / 2, 0], albedo: albedoOf('#b98d5a'), density: 0.6 });
}

/** A note folded once. It never casts a baked shadow, so it can be taken away. */
export function foldedNote(b, [x, y, z], ry = 0) {
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    b.add(box(0.116, 0.004, 0.086), { color: C.paper, pos: [0, 0.002, 0], occlude: false });
    b.art('foldnote', 0.112, 0.082, [224, 164], { pos: [0, 0.0046, 0], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf(C.paper), density: 2.4, occlude: false });
  });
}

/** A paper bag of sweets, a few of them spilled along the sill. */
export function sweetsBag(b, [x, y, z]) {
  b.at({ pos: [x, y, z] }, () => {
    b.add(lathe([[0, 0], [0.036, 0.001], [0.045, 0.024], [0.04, 0.066], [0.026, 0.08], [0.035, 0.1], [0.03, 0.103], [0.021, 0.084]], 20, 40), { color: '#c8a273', jitter: 0.02 });
    b.add(torus(0.027, 0.0035, 8, 24), { mat: 'fabric', color: '#a8433a', pos: [0, 0.08, 0], rot: [Math.PI / 2, 0, 0] });
    const sweets = [['#c8453a', 0.006, 0.062], ['#e2b64a', -0.018, 0.082], ['#4f8f6a', 0.016, 0.1], ['#5a7fb8', -0.004, 0.118]];
    for (const [color, dx, dz] of sweets) b.add(sphere(0.0105, 12, 8), { color, pos: [dx, 0.0095, dz] });
  });
}

/** Where the seats of the model eight sit along its length (bow towards -x). */
export const BOAT = { length: 1.7, half: 0.062, depth: 0.075, seats: Array.from({ length: 8 }, (_, k) => -0.55 + k * 0.137), cox: 0.58 };

const NAVY = '#1f2c55';

/** A model eight on two trestles; its origin sits at the keel, `rise` above the floor. */
export function racingShell(b, [x, y, z], rise) {
  const { length: L, half, depth: D, seats, cox } = BOAT;
  const widthAt = (u) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 2.4)), 0.75);
  const hull = (inset, raise) => (u, v) => {
    const a = v * Math.PI, w = widthAt(u);
    return [-L / 2 + u * L, D - Math.sin(a) * (D - raise) * (0.35 + 0.65 * w), Math.cos(a) * Math.max(0, half - inset) * w];
  };
  const hullAt = (px) => widthAt((px + L / 2) / L) * half;
  const cedar = { mat: 'wood', color: '#c28b55', jitter: 0.01, density: 1.2 };
  b.at({ pos: [x, y, z] }, () => {
    b.add(sheet(hull(0, 0), 48, 10, true), { ...cedar, lmSize: [L, 0.2] });
    b.add(sheet(hull(0.006, 0.008), 48, 8, false), { ...cedar, color: '#9c6a40', lmSize: [L, 0.16] });
    const edge = (side, drop, grow) => Array.from({ length: 23 }, (_, i) => {
      const u = i / 22;
      return [-L / 2 + u * L, D - drop, side * (widthAt(u) * half + grow)];
    });
    for (const side of [-1, 1]) {
      b.add(tube(edge(side, 0, 0), 0.0045, 0.02, 6), { mat: 'wood', color: C.walnut });
      b.add(tube(edge(side, 0.017, -0.0008), 0.0032, 0.02, 5), { color: NAVY });
    }
    for (const [from, to] of [[0, 0.15], [0.86, 1]]) {
      const deck = (u, v) => {
        const t = from + (to - from) * u;
        return [-L / 2 + t * L, D + 0.0015, (2 * v - 1) * half * widthAt(t)];
      };
      b.add(sheet(deck, 10, 4, true), { ...cedar, color: '#d9a870', lmSize: [(to - from) * L, 0.13] });
    }
    // a seat, a rigger and an oar for each of the eight
    seats.forEach((sx, k) => {
      const side = (k + 1) % 2 === 0 ? 1 : -1; // even seats row on the cox's left (+z)
      b.add(rbox(0.045, 0.008, 0.066, 0.003), { color: NAVY, pos: [sx, D - 0.024, 0] });
      const pin = [sx + 0.035, D + 0.018, side * 0.135];
      const gunwale = hullAt(sx);
      for (const dx of [-0.04, 0.055]) b.add(bar(V3(sx + dx, D, side * gunwale), V3(...pin), 0.0028, 6), { mat: 'metal', color: '#aab0b8' });
      const handle = [sx + 0.062, D + 0.034, -side * 0.012];
      const end = handle.map((h, i) => h + (pin[i] - h) * 2.45);
      b.add(bar(V3(...handle), V3(...end), 0.0042, 6), { mat: 'wood', color: C.oak });
      const dir = V3(...end).sub(V3(...handle)).normalize();
      const blade = [end[0] + dir.x * 0.034, end[1] + dir.y * 0.034, end[2] + dir.z * 0.034];
      b.add(rbox(0.007, 0.04, 0.078, 0.003), { color: NAVY, pos: blade });
      b.add(rbox(0.0085, 0.008, 0.078, 0.002), { color: '#d9b45a', pos: blade });
    });
    // rudder and its two lines to the cox
    b.add(rbox(0.032, 0.05, 0.005, 0.002), { color: NAVY, pos: [L / 2 - 0.12, -0.012, 0] });
    for (const s of [-1, 1]) {
      b.add(tube([[L / 2 - 0.12, D + 0.004, s * 0.008], [L / 2 - 0.16, D + 0.006, s * 0.034], [cox, D + 0.016, s * 0.044]], 0.0016, 0.02, 4), { color: '#e8e0cc' });
    }
    b.add(rbox(0.012, 0.05, 0.07, 0.003), { mat: 'wood', color: C.walnut, pos: [cox + 0.042, D - 0.012, 0] });
    // trestles
    for (const tx of [-0.46, 0.46]) {
      b.add(rbox(0.055, 0.028, 0.18, 0.006), { mat: 'wood', color: C.walnut, pos: [tx, -0.012, 0] });
      for (const dx of [-1, 1]) {
        for (const dz of [-1, 1]) {
          b.add(bar(V3(tx + dx * 0.008, -0.022, dz * 0.07), V3(tx + dx * 0.045, -rise, dz * 0.1), 0.009, 8), { mat: 'wood', color: C.walnut });
        }
      }
      b.add(rbox(0.02, 0.02, 0.19, 0.004), { mat: 'wood', color: C.oakDark, pos: [tx - 0.03, -rise * 0.62, 0] });
      b.add(rbox(0.02, 0.02, 0.19, 0.004), { mat: 'wood', color: C.oakDark, pos: [tx + 0.03, -rise * 0.62, 0] });
    }
    b.add(rbox(0.9, 0.045, 0.014, 0.004), { mat: 'wood', color: C.walnut, pos: [0, -rise * 0.62, 0.1] });
    b.add(rbox(0.3, 0.026, 0.004, 0.002), { ...brass, pos: [0, -rise * 0.62, 0.109] });
  });
}

/** Little rowers and a cox; they appear once the plates are right. Casts no baked shadow. */
export function crewPegs(b, [x, y, z]) {
  const { depth: D, seats, cox } = BOAT;
  const skin = '#e6b995', soft = { occlude: false };
  const seatY = D - 0.02;
  b.at({ pos: [x, y, z] }, () => {
    seats.forEach((sx, k) => {
      const side = (k + 1) % 2 === 0 ? 1 : -1;
      b.add(puck(0.019, 0.055, 0.008, 12), { color: NAVY, pos: [sx, seatY, 0], ...soft });
      b.add(sphere(0.0165, 12, 10), { color: skin, pos: [sx + 0.004, seatY + 0.073, 0], ...soft });
      b.add(sphere(0.0172, 10, 6), { color: k % 3 ? '#5a3a26' : '#2f2420', pos: [sx - 0.0012, seatY + 0.077, 0], scale: [0.98, 0.82, 1.02], ...soft });
      for (const s of [-1, 1]) {
        b.add(bar(V3(sx, seatY + 0.046, s * 0.017), V3(sx + 0.062, D + 0.034, -side * 0.012 + s * 0.007), 0.0048, 6), { color: skin, ...soft });
      }
    });
    b.add(puck(0.019, 0.05, 0.008, 12), { color: '#f1ead6', pos: [cox, seatY, 0], ...soft });
    b.add(sphere(0.0165, 12, 10), { color: skin, pos: [cox - 0.004, seatY + 0.068, 0], ...soft });
    b.add(sphere(0.0176, 12, 8), { color: '#c9a042', pos: [cox - 0.003, seatY + 0.075, 0], scale: [1, 0.72, 1], ...soft });
    // a brass megaphone, pointed at the crew
    b.add(lathe([[0.004, 0], [0.008, 0.012], [0.019, 0.036]], 14, 60), { mat: 'metal', color: C.brass, pos: [cox - 0.019, seatY + 0.062, 0], rot: [0, 0, Math.PI / 2], ...soft });
    for (const s of [-1, 1]) {
      b.add(bar(V3(cox, seatY + 0.042, s * 0.017), V3(cox - 0.03, seatY + 0.052, s * 0.006), 0.0046, 6), { color: skin, ...soft });
    }
  });
}

/** The coach's clipboard; shown only from the third chapter, so no baked shadow. */
export function clipboard(b, [x, y, z], ry = 0) {
  const soft = { occlude: false };
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    b.add(rbox(0.2, 0.01, 0.27, 0.004), { mat: 'wood', color: C.walnut, pos: [0, 0.005, 0], ...soft });
    b.art('clipboard', 0.172, 0.232, [344, 464], { pos: [0, 0.0114, 0.006], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf(C.paper), density: 2, ...soft });
    b.add(rbox(0.082, 0.014, 0.024, 0.005), { ...brass, pos: [0, 0.016, -0.118], ...soft });
    b.add(torus(0.011, 0.0028, 6, 18, Math.PI), { ...brass, pos: [0, 0.019, -0.128], rot: [-0.5, 0, 0], ...soft });
    b.add(bar(V3(0.126, 0.0065, -0.07), V3(0.12, 0.0065, 0.1), 0.0055, 8), { color: '#d7a52c', ...soft });
    b.add(bar(V3(0.12, 0.0065, 0.1), V3(0.1196, 0.0065, 0.116), 0.0026, 6), { color: '#3a2c20', ...soft });
  });
}

// ------------------------------------------------------- fourth fragment ----
/** Half width of the balloon at each height, from the knot up. */
const BALLOON = [[0.005, 0.012], [0.012, 0.03], [0.02, 0.046], [0.05, 0.078], [0.09, 0.108], [0.14, 0.13], [0.19, 0.137], [0.24, 0.128], [0.285, 0.1], [0.315, 0.064], [0.332, 0.028], [0.336, 0.001]];

/** A balloon dotted with galaxies, resting in a brass ring: the lecture-hall picture of an expanding universe. */
export function balloonSkin(b, [x, y, z]) {
  const r = (h) => {
    for (let i = 1; i < BALLOON.length; i++) {
      const [h1, r1] = BALLOON[i], [h0, r0] = BALLOON[i - 1];
      if (h <= h1) return r0 + ((r1 - r0) * (h - h0)) / (h1 - h0);
    }
    return 0;
  };
  const blue = { color: '#2f4f96', occlude: false, jitter: 0.004, density: 1.2 };
  b.add(lathe(BALLOON.map(([h, w]) => [w, h]), 36), { ...blue, pos: [x, y + 0.012, z] });
  b.add(torus(0.006, 0.004, 6, 14), { ...blue, color: '#27427d', pos: [x, y + 0.026, z], rot: [Math.PI / 2, 0, 0] });
  // galaxies scattered over it, evenly enough to look measured
  for (let i = 0; i < 34; i++) {
    const h = 0.05 + 0.265 * ((i + 0.5) / 34);
    const a = i * 2.39996;
    const w = r(h) + 0.0012;
    b.add(sphere(i % 5 === 0 ? 0.0085 : 0.006, 8, 6), { color: i % 7 === 0 ? '#fff4d6' : '#f2d878', pos: [x + Math.cos(a) * w, y + 0.012 + h, z + Math.sin(a) * w], occlude: false, density: 0.4 });
  }
}

export function balloonRing(b, [x, y, z]) {
  b.add(torus(0.042, 0.007, 8, 32), { ...brass, pos: [x, y + 0.02, z], rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.4;
    b.add(bar(V3(x + Math.cos(a) * 0.042, y + 0.02, z + Math.sin(a) * 0.042), V3(x + Math.cos(a) * 0.062, y + 0.002, z + Math.sin(a) * 0.062), 0.0045, 8), brass);
  }
}

// -------------------------------------------------------- fifth fragment ----
/** The star the desk globe lets go of; it rests in front of the stand. */
export function globeStar(b, [x, y, z]) {
  b.add(slab(starShape(0.036, 0.015), 0.012, 0.003), { ...brass, color: '#e0bc62', pos: [x, y, z], rot: [-Math.PI / 2, 0, 0.35], occlude: false });
}

/** The priest's flat map and a little compass; shown only in the fifth chapter. */
export function priestMap(b, [x, y, z], ry = 0) {
  const soft = { occlude: false };
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    b.add(box(0.356, 0.003, 0.27), { color: '#c9ad74', pos: [0, 0.0015, 0], ...soft });
    b.art('priestMap', 0.34, 0.255, [480, 360], { pos: [0, 0.0034, 0], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf('#d9c391'), density: 2, ...soft });
    const at = [0.212, 0, 0.1];
    b.add(puck(0.036, 0.013, 0.004, 28), { ...brass, pos: at, ...soft });
    b.add(circle(0.029, 28), { color: C.white, pos: [at[0], 0.0134, at[2]], rot: [-Math.PI / 2, 0, 0], ...soft });
    for (const [color, dir] of [['#b3372a', -1], ['#2c3547', 1]]) {
      const needle = new THREE.Shape();
      needle.moveTo(-0.005, 0);
      needle.lineTo(0, dir * 0.025);
      needle.lineTo(0.005, 0);
      needle.closePath();
      b.add(slab(needle, 0.0016, 0), { color, pos: [at[0], 0.0148, at[2]], rot: [-Math.PI / 2, 0, 0.6], ...soft });
    }
  });
}

// -------------------------------------------------------- sixth fragment ----
/** The editor's sheet and red pencil on a pupil's desk; shown only in the sixth chapter. */
export function editorNote(b, [x, y, z], ry = 0) {
  const soft = { occlude: false };
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    b.add(box(0.215, 0.002, 0.16), { color: '#c8ad80', pos: [-0.04, 0.001, 0.04], rot: [0, -0.34, 0], ...soft });
    b.add(box(0.196, 0.003, 0.256), { color: '#ebe6d8', pos: [0.02, 0.0035, -0.01], ...soft });
    b.art('editorNote', 0.19, 0.25, [380, 500], { pos: [0.02, 0.0056, -0.01], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf(C.paper), density: 2, ...soft });
    b.add(bar(V3(0.15, 0.007, -0.07), V3(0.168, 0.007, 0.085), 0.0058, 8), { color: '#c1362b', ...soft });
    b.add(bar(V3(0.168, 0.007, 0.085), V3(0.1698, 0.007, 0.101), 0.0026, 6), { color: '#7a2019', ...soft });
  });
}

/** The printed book lying on the teacher's desk. */
export function newBook(b, [x, y, z], ry = 0) {
  const soft = { occlude: false };
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    b.add(rbox(0.15, 0.009, 0.2, 0.002), { color: '#1b2450', pos: [0, 0.0045, 0], ...soft });
    b.add(box(0.138, 0.024, 0.19), { color: '#efe8d4', pos: [0.004, 0.021, 0], ...soft });
    b.add(rbox(0.15, 0.009, 0.2, 0.002), { color: '#1b2450', pos: [0, 0.0375, 0], ...soft });
    b.add(rbox(0.012, 0.042, 0.2, 0.004), { color: '#1b2450', pos: [-0.072, 0.021, 0], ...soft });
    b.art('bookCover', 0.14, 0.19, [300, 408], { pos: [0.002, 0.0427, 0], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf('#1b2450'), density: 2.4, ...soft });
    b.add(box(0.016, 0.002, 0.07), { color: '#b3372a', pos: [0.03, 0.021, 0.12], ...soft });
  });
}

/** The star that came as a bookmark, resting on the cover. */
export function bookStar(b, [x, y, z]) {
  b.add(slab(starShape(0.028, 0.012), 0.01, 0.0025), { ...brass, color: '#e0bc62', pos: [x, y, z], rot: [-Math.PI / 2, 0, 0.5], occlude: false });
}

// ------------------------------------------------------- seventh fragment ----
/** The interpreter's air-mail envelope on the front-left desk. */
export function airmail(b, [x, y, z], ry = 0) {
  const soft = { occlude: false };
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    b.add(box(0.2, 0.004, 0.125), { color: '#efe8d6', pos: [0, 0.002, 0], ...soft });
    b.art('airmail', 0.2, 0.125, [380, 238], { pos: [0, 0.0043, 0], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf('#efe8d6'), density: 2.2, ...soft });
    // the folded note half out of its envelope
    b.add(box(0.1, 0.002, 0.07), { color: '#f7f2e4', pos: [0.05, 0.0055, -0.068], rot: [0, 0.06, 0], ...soft });
  });
}

/** A thick pocket dictionary lying shut on the front-right desk. */
export function dictionary(b, [x, y, z], ry = 0) {
  const soft = { occlude: false };
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    const w = 0.17, d = 0.235, t = 0.055, cover = 0.006;
    b.add(rbox(w, cover, d, 0.002, 1), { mat: 'fabric', color: '#6b2430', pos: [0, cover / 2, 0], ...soft });
    b.add(rbox(w, cover, d, 0.002, 1), { mat: 'fabric', color: '#6b2430', pos: [0, t - cover / 2, 0], ...soft });
    b.add(rbox(0.013, t, d, 0.005, 2), { mat: 'fabric', color: '#6b2430', pos: [-w / 2 + 0.005, t / 2, 0], ...soft });
    b.add(box(w - 0.018, t - cover * 2, d - 0.01), { color: '#ebe3cd', pos: [0.003, t / 2, 0], density: 0.6, ...soft });
    b.art('dictCover', w - 0.012, d - 0.012, [340, 470], { pos: [0.003, t + 0.0003, 0], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf('#6b2430'), density: 2.2, ...soft });
    // thumb notches along the fore-edge
    for (let i = 0; i < 6; i++) b.add(box(0.0012, t - 0.016, 0.014), { color: '#c9a45a', pos: [w / 2 - 0.0035, t / 2, -0.095 + i * 0.038], ...soft });
  });
}

/** The brass star that comes up out of the dictionary. */
export function dictStar(b, [x, y, z]) {
  b.add(slab(starShape(0.03, 0.013), 0.01, 0.0025), { ...brass, color: '#e0bc62', pos: [x, y, z], rot: [-Math.PI / 2, 0, -0.3], occlude: false });
}

// -------------------------------------------------------- eighth fragment ----
/** The technician's typed sheet on the front-left desk, a binder clip on its top edge. */
export function manual(b, [x, y, z], ry = 0) {
  const soft = { occlude: false };
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    b.add(box(0.19, 0.002, 0.25), { color: '#dcd6c4', pos: [0.012, 0.001, 0.01], rot: [0, 0.07, 0], ...soft });
    b.add(box(0.196, 0.0035, 0.256), { color: '#ece8da', pos: [0, 0.0037, 0], ...soft });
    b.art('manual', 0.19, 0.25, [380, 500], { pos: [0, 0.0057, 0], rot: [-Math.PI / 2, 0, 0], albedo: albedoOf('#efeadb'), density: 2, ...soft });
    b.add(rbox(0.05, 0.011, 0.014, 0.003), { color: '#2b2f38', pos: [0.0, 0.0105, -0.122], ...soft });
    b.add(bar(V3(-0.018, 0.0105, -0.131), V3(-0.018, 0.0105, -0.108), 0.0014, 6), { ...brass, ...soft });
    b.add(bar(V3(0.018, 0.0105, -0.131), V3(0.018, 0.0105, -0.108), 0.0014, 6), { ...brass, ...soft });
  });
}

/**
 * The white first-aid case that is set down on the teacher's desk once help is called.
 * Three pieces, so each can move on its own: the body, the hinged lid and the star inside.
 */
export function firstAidKit(b, [x, y, z], ry = 0) {
  const w = 0.2, h = 0.062, d = 0.13, t = 0.006;
  const soft = { occlude: false };
  const shell = { color: '#eeebe2', jitter: 0.004, ...soft };
  const red = { color: '#c3322a', ...soft };
  b.at({ pos: [x, y, z], rot: [0, ry, 0] }, () => {
    b.group('kit', [0, 0, 0], () => {
      b.add(rbox(w, t, d, 0.003), { ...shell, pos: [0, t / 2, 0] });
      b.add(rbox(w, h, t, 0.003), { ...shell, pos: [0, h / 2, d / 2 - t / 2] });
      b.add(rbox(w, h, t, 0.003), { ...shell, pos: [0, h / 2, -d / 2 + t / 2] });
      b.add(rbox(t, h, d - 2 * t, 0.003), { ...shell, pos: [-w / 2 + t / 2, h / 2, 0] });
      b.add(rbox(t, h, d - 2 * t, 0.003), { ...shell, pos: [w / 2 - t / 2, h / 2, 0] });
      b.add(box(w - 2 * t - 0.004, 0.003, d - 2 * t - 0.004), { color: '#c9dde4', pos: [0, t + 0.0015, 0], ...soft });
      // what packs it: a roll of gauze, a small brown bottle, a tin of plasters
      b.add(puck(0.017, 0.042, 0.003, 18), { color: '#f6f3ea', pos: [-0.066, t + 0.022, 0.012], ...soft });
      b.add(puck(0.012, 0.04, 0.003, 14), { color: '#7a4a24', pos: [-0.03, t + 0.021, -0.022], ...soft });
      b.add(puck(0.0095, 0.009, 0.002, 12), { color: '#eeebe2', pos: [-0.03, t + 0.0445, -0.022], ...soft });
      b.add(rbox(0.05, 0.014, 0.034, 0.004), { color: '#8fa5b8', pos: [0.075, t + 0.007, -0.03], ...soft });
      // the clasp that holds the lid down
      b.add(rbox(0.026, 0.02, 0.008, 0.003), { mat: 'metal', color: '#b9bcc2', pos: [0, h - 0.006, d / 2 + 0.003], ...soft });
    });
    // the star waits flat on the lining; it only shows once the lid is up
    b.group('kitStar', [0.05, t + 0.012, 0.0], () => {
      b.add(slab(starShape(0.032, 0.014), 0.01, 0.0025), { ...brass, color: '#e0bc62', pos: [0.05, t + 0.012, 0.0], rot: [-Math.PI / 2, 0, 0.3], occlude: false });
    });
    // the lid never blocks light, so the case is baked as it looks once opened
    b.group('kitLid', [0, h, -d / 2], () => {
      b.add(rbox(w + 0.004, 0.02, d + 0.004, 0.006, 2), { ...shell, pos: [0, h + 0.01, 0] });
      b.add(box(0.1, 0.0016, 0.026), { ...red, pos: [0, h + 0.0208, 0.0] });
      b.add(box(0.026, 0.0016, 0.1), { ...red, pos: [0, h + 0.0208, 0.0] });
      b.add(rbox(0.026, 0.012, 0.006, 0.002), { mat: 'metal', color: '#b9bcc2', pos: [0, h + 0.006, d / 2 + 0.004], ...soft });
      b.add(rbox(0.07, 0.008, 0.012, 0.004), { color: '#2b2f38', pos: [0, h + 0.024, 0.045], ...soft });
    });
  });
}

// Tiling detail textures, generated from seeded noise (no downloaded images).
import sharp from 'sharp';
import { rng } from '../src/kit/builder.mjs';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => t * t * (3 - 2 * t);

/** Value noise that repeats every (px, py) lattice cells. */
function makeNoise(seed) {
  const r = rng(seed);
  const table = new Float32Array(4096).map(() => r());
  const at = (x, y) => table[((x & 63) + (y & 63) * 64) & 4095];
  return (x, y, px, py) => {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = smooth(x - x0), fy = smooth(y - y0);
    const wx = (v) => ((v % px) + px) % px, wy = (v) => ((v % py) + py) % py;
    const a = at(wx(x0), wy(y0)), b = at(wx(x0 + 1), wy(y0));
    const c = at(wx(x0), wy(y0 + 1)), d = at(wx(x0 + 1), wy(y0 + 1));
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}

function render(size, fn) {
  const data = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const c = fn(x / size, y / size, x, y);
      const o = (y * size + x) * 3;
      for (let k = 0; k < 3; k++) data[o + k] = Math.round(clamp01(c[k]) * 255);
    }
  }
  return data;
}

function woodTexture(size) {
  const n = makeNoise(11), n2 = makeNoise(23), n3 = makeNoise(37);
  return render(size, (u, v) => {
    const warp = n(u * 3, v * 6, 3, 6) * 2.2 + n2(u * 8, v * 16, 8, 16) * 0.5;
    const rings = v * 22 + warp * 1.6;
    const f = rings - Math.floor(rings);
    const line = Math.pow(Math.max(0, Math.sin(f * Math.PI)), 6);
    const streak = n3(u * 4, v * 64, 4, 64) - 0.5;
    const pore = n2(u * 128, v * 256, 128, 256) > 0.8 ? -0.035 : 0;
    const g = 0.94 - line * 0.1 + streak * 0.09 + pore + (n(u * 2, v * 3, 2, 3) - 0.5) * 0.07;
    return [g, g * 0.992, g * 0.978];
  });
}

function floorTexture(size) {
  const r = rng(5);
  const rows = 16; // 15 cm boards on a 2.4 m tile
  const boards = [];
  for (let i = 0; i < rows; i++) {
    const cuts = [];
    let x = r();
    const first = x;
    while (x < first + 1) {
      cuts.push({ x, tone: r(), warm: r(), seed: Math.floor(r() * 1000) });
      x += 0.34 + r() * 0.3;
    }
    if (cuts.length > 1 && first + 1 - cuts[cuts.length - 1].x < 0.18) cuts.pop();
    boards.push(cuts);
  }
  const n = makeNoise(51), n2 = makeNoise(77);
  const light = [0.76, 0.565, 0.37], dark = [0.585, 0.395, 0.24], red = [0.7, 0.46, 0.3];
  return render(size, (u, v, px, py) => {
    const row = Math.floor(v * rows);
    const cuts = boards[row];
    let uu = u < cuts[0].x ? u + 1 : u;
    let idx = 0;
    for (let i = 0; i < cuts.length; i++) if (uu >= cuts[i].x) idx = i;
    const board = cuts[idx];
    const end = idx + 1 < cuts.length ? cuts[idx + 1].x : cuts[0].x + 1;
    const base = [0, 1, 2].map((k) => {
      const t = dark[k] + (light[k] - dark[k]) * (0.25 + board.tone * 0.75);
      return t + (red[k] - t) * board.warm * 0.3;
    });
    const vv = v * rows - row;
    const warp = n(u * 6 + board.seed, v * 24, 6, 24) * 1.8;
    const ring = vv * 5 + warp + board.seed * 0.37;
    const line = Math.pow(Math.max(0, Math.sin((ring - Math.floor(ring)) * Math.PI)), 5);
    const streak = n2(u * 6, v * 160, 6, 160) - 0.5;
    let g = 1 - line * 0.13 + streak * 0.11 + (n(u * 40, v * 40, 40, 40) - 0.5) * 0.05;
    const edgeV = Math.min(vv, 1 - vv) * (size / rows);
    const edgeU = Math.min(uu - board.x, end - uu) * size;
    if (edgeV < 1.1 || edgeU < 1.1) g *= 0.56;
    else if (edgeV < 2.4 || edgeU < 2.4) g *= 0.92;
    return base.map((c) => c * g);
  });
}

function plasterTexture(size) {
  const n = makeNoise(91), n2 = makeNoise(97);
  return render(size, (u, v) => {
    const g = 0.972 + (n(u * 5, v * 5, 5, 5) - 0.5) * 0.04 + (n2(u * 96, v * 96, 96, 96) - 0.5) * 0.045;
    return [g, g, g];
  });
}

function fabricTexture(size) {
  const n = makeNoise(103);
  return render(size, (u, v, x, y) => {
    const weave = ((x >> 1) + (y >> 1)) & 1 ? 0.035 : -0.035;
    const g = 0.93 + weave * ((x & 1) ^ (y & 1) ? 1 : 0.4) + (n(u * 32, v * 32, 32, 32) - 0.5) * 0.09;
    return [g, g, g];
  });
}


/** Asphalt-tile linoleum: 30 cm squares in two tones, speckled, with dark joints. Greyscale; the paint colour tints it. */
function linoTexture(size) {
  const n = makeNoise(131), n2 = makeNoise(137), n3 = makeNoise(149);
  const cells = 8; // 2.4 m tile -> 30 cm squares
  return render(size, (u, v, px, py) => {
    const cx = Math.floor(u * cells), cy = Math.floor(v * cells);
    const dark = (cx + cy) & 1;
    let g = dark ? 0.6 : 0.84;
    const fu = u * cells - cx, fv = v * cells - cy;
    // each tile has its own drift in tone, and a slow mottle across the room
    g *= 0.94 + ((Math.sin((cx * 12.9898 + cy * 78.233) * 43758.5453) * 0.5 + 0.5) % 1) * 0.1;
    g *= 0.96 + (n(u * 6, v * 6, 6, 6) - 0.5) * 0.08;
    // fine flecks, like chipped asphalt
    const fleck = n2(u * 160, v * 160, 160, 160);
    if (fleck > 0.86) g *= 0.8; else if (fleck < 0.1) g *= 1.1;
    g += (n3(u * 90, v * 90, 90, 90) - 0.5) * 0.05;
    // joints and slightly rounded tile edges
    const edge = Math.min(fu, 1 - fu, fv, 1 - fv) * (size / cells);
    if (edge < 0.9) g *= 0.45;
    else if (edge < 2.2) g *= 0.9;
    return [g, g, g];
  });
}

/** Poured concrete: pitted, with saw-cut joints every 1.2 m. */
function concreteTexture(size) {
  const n = makeNoise(151), n2 = makeNoise(157), n3 = makeNoise(163);
  return render(size, (u, v) => {
    let g = 0.8 + (n(u * 4, v * 4, 4, 4) - 0.5) * 0.12 + (n2(u * 48, v * 48, 48, 48) - 0.5) * 0.08 + (n3(u * 128, v * 128, 128, 128) - 0.5) * 0.06;
    const pit = n3(u * 96 + 7, v * 96 + 3, 96, 96);
    if (pit > 0.9) g *= 0.72;
    // trowel sweeps
    g += (Math.sin((u * 3 + n(u * 2, v * 2, 2, 2) * 2) * Math.PI * 2) * 0.012);
    const ju = Math.abs(((u * 2) % 1 + 1) % 1 - 0), jv = Math.abs(((v * 2) % 1 + 1) % 1 - 0);
    const line = Math.min(ju, 1 - ju, jv, 1 - jv) * (size / 2);
    if (line < 0.9) g *= 0.6;
    else if (line < 1.8) g *= 0.9;
    return [g, g, g];
  });
}


/** Snow: soft drifts with a faint sparkle. Greyscale; the colour of the surface tints it. */
function snowTexture(size) {
  const n = makeNoise(171), n2 = makeNoise(173), n3 = makeNoise(179);
  return render(size, (u, v) => {
    let g = 0.93 + (n(u * 3, v * 3, 3, 3) - 0.5) * 0.09 + (n2(u * 12, v * 12, 12, 12) - 0.5) * 0.05;
    const sparkle = n3(u * 170, v * 170, 170, 170);
    if (sparkle > 0.93) g += 0.07; else if (sparkle < 0.06) g -= 0.03;
    return [g, g, g];
  });
}

/** Cobbles under a dusting of snow: rounded stones of different grey, dark joints. */
function cobbleTexture(size) {
  const r = rng(181);
  const N = 9;
  const pts = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pts.push({ x: (i + 0.15 + r() * 0.7) / N, y: (j + 0.15 + r() * 0.7) / N, tone: 0.62 + r() * 0.34 });
  const n = makeNoise(191);
  return render(size, (u, v) => {
    let d1 = 9, d2 = 9, best = null;
    const ci = Math.floor(u * N), cj = Math.floor(v * N);
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const i = (ci + di + N) % N, j = (cj + dj + N) % N;
      const p = pts[j * N + i];
      const dx = p.x + (ci + di < 0 ? -1 : ci + di >= N ? 1 : 0) - u, dy = p.y + (cj + dj < 0 ? -1 : cj + dj >= N ? 1 : 0) - v;
      const d = Math.hypot(dx, dy);
      if (d < d1) { d2 = d1; d1 = d; best = p; } else if (d < d2) d2 = d;
    }
    const edge = (d2 - d1) * N;
    let g = best.tone * (0.8 + 0.2 * smooth(Math.min(1, edge / 0.45)));
    if (edge < 0.09) g *= 0.45;
    g += (n(u * 60, v * 60, 60, 60) - 0.5) * 0.08;
    return [g, g, g];
  });
}

const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

function linearAverage(data) {
  const sum = [0, 0, 0];
  for (let i = 0; i < data.length; i += 3) for (let k = 0; k < 3; k++) sum[k] += toLinear(data[i + k] / 255);
  return sum.map((s) => s / (data.length / 3));
}

export async function writeTextures(outDir) {
  const specs = [
    ['wood', 512, woodTexture, 82],
    ['floor', 1024, floorTexture, 82],
    ['plaster', 256, plasterTexture, 80],
    ['fabric', 128, fabricTexture, 85],
    ['lino', 512, linoTexture, 84],
    ['concrete', 512, concreteTexture, 82],
    ['snow', 512, snowTexture, 84],
    ['cobble', 512, cobbleTexture, 84],
  ];
  const averages = {};
  for (const [name, size, make, quality] of specs) {
    const data = make(size);
    averages[name] = linearAverage(data);
    await sharp(data, { raw: { width: size, height: size, channels: 3 } })
      .webp({ quality, effort: 6 })
      .toFile(`${outDir}/${name}.webp`);
  }
  return averages;
}

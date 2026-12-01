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

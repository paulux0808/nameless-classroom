// Float irradiance atlas -> 8-bit sRGB WebP plus the scale needed to read it back.
import fs from 'node:fs';
import sharp from 'sharp';
import { rng } from '../src/kit/builder.mjs';

const toSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

// Sunlit patches get a soft shoulder here, once, so paper and pale wood keep their detail on screen.
const KNEE = 1.8, HEADROOM = 3.0;
function soften(data) {
  for (let i = 0; i < data.length; i += 3) {
    const m = Math.max(data[i], data[i + 1], data[i + 2]);
    if (!(m > KNEE)) continue;
    const s = (KNEE + HEADROOM * (1 - Math.exp(-(m - KNEE) / HEADROOM))) / m;
    data[i] *= s;
    data[i + 1] *= s;
    data[i + 2] *= s;
  }
}

export async function encodeLightmap(binPath, outPath, quality = 92) {
  const buf = fs.readFileSync(binPath);
  if (buf.readUInt32LE(0) !== 0x4d4c434e) throw new Error(`${binPath}: not a baked lightmap`);
  const w = buf.readUInt32LE(4), h = buf.readUInt32LE(8);
  if (buf.length !== 12 + w * h * 12) throw new Error(`${binPath}: size ${buf.length} does not match ${w}x${h}`);
  const data = new Float32Array(buf.buffer.slice(buf.byteOffset + 12, buf.byteOffset + buf.length));
  soften(data);
  // robust maximum: ignore the brightest 0.3 % so one hot spot cannot flatten the range
  const sample = [];
  for (let i = 0; i < data.length; i += 3 * 7) {
    const m = Math.max(data[i], data[i + 1], data[i + 2]);
    if (!Number.isFinite(m)) throw new Error(`${binPath}: non-finite value at texel ${i / 3}`);
    if (m > 0) sample.push(m);
  }
  sample.sort((a, b) => a - b);
  const range = Math.min(8, Math.max(2, sample[Math.floor(sample.length * 0.997)] || 2));
  const r = rng(99);
  const out = Buffer.alloc(w * h * 3);
  for (let i = 0; i < data.length; i++) {
    const v = toSrgb(Math.min(1, Math.max(0, data[i] / range))) * 255;
    out[i] = Math.max(0, Math.min(255, Math.floor(v + r())));
  }
  await sharp(out, { raw: { width: w, height: h, channels: 3 } })
    .webp({ quality, effort: 5, smartSubsample: true })
    .toFile(outPath);
  return { range, width: w, height: h, median: sample[Math.floor(sample.length / 2)] || 0, bytes: fs.statSync(outPath).size };
}

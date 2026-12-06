// Scene -> (1) lightmap UVs, (2) triangle soup for the baker, (3) compact runtime meshes.
import fs from 'node:fs';
import zlib from 'node:zlib';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { unwrap } from './atlas.mjs';

const srgbToLinear = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

function indexPart(part) {
  const geom = mergeVertices(part.geom, 1e-5);
  return {
    part,
    position: Float32Array.from(geom.attributes.position.array),
    normal: Float32Array.from(geom.attributes.normal.array),
    uv: Float32Array.from(geom.attributes.uv.array),
    color: Float32Array.from(geom.attributes.color.array),
    param: geom.attributes.param ? Float32Array.from(geom.attributes.param.array) : null,
    index: Uint32Array.from(geom.index.array),
    uv1: null,
  };
}

function bakeInput(meshes, size, lighting, averages, lights) {
  const FLAG_RECEIVE = 1, FLAG_OCCLUDE = 2;
  const used = meshes.filter((m) => m.part.receive || m.part.occlude);
  const nTris = used.reduce((s, m) => s + m.index.length / 3, 0);
  const header = [];
  const f = (...v) => header.push(['f', ...v]);
  const u = (...v) => header.push(['u', ...v]);
  u(0x4b42434e, 1, nTris, size, size);
  f(...lighting.sunDir, ...lighting.sunColor, lighting.sunSpread);
  f(...lighting.skyZenith, ...lighting.skyHorizon, ...lighting.ground);
  u(lights.length);
  for (const l of lights) f(...l.pos, l.radius, ...l.color);
  const headerBytes = header.reduce((s, h) => s + (h.length - 1) * 4, 0);
  const buf = Buffer.alloc(headerBytes + nTris * 128);
  let o = 0;
  for (const [type, ...values] of header) {
    for (const v of values) {
      if (type === 'u') buf.writeUInt32LE(v >>> 0, o);
      else buf.writeFloatLE(v, o);
      o += 4;
    }
  }
  for (const m of used) {
    const { part } = m;
    const tex = averages[part.mat] || [1, 1, 1];
    const metal = part.mat === 'metal' ? 0.6 : 1;
    const emissive = part.emissive || [0, 0, 0];
    const flags = (part.receive ? FLAG_RECEIVE : 0) | (part.occlude ? FLAG_OCCLUDE : 0);
    for (let i = 0; i < m.index.length; i += 3) {
      const ids = [m.index[i], m.index[i + 1], m.index[i + 2]];
      for (const v of ids) for (let k = 0; k < 3; k++, o += 4) buf.writeFloatLE(m.position[v * 3 + k], o);
      for (const v of ids) for (let k = 0; k < 3; k++, o += 4) buf.writeFloatLE(m.normal[v * 3 + k], o);
      for (const v of ids) for (let k = 0; k < 2; k++, o += 4) buf.writeFloatLE(m.uv1 ? m.uv1[v * 2 + k] : -1, o);
      for (let k = 0; k < 3; k++, o += 4) {
        const albedo = part.albedo
          ? part.albedo[k]
          : srgbToLinear(m.color[ids[0] * 3 + k]) * tex[k] * metal;
        buf.writeFloatLE(Math.min(0.9, albedo), o);
      }
      for (let k = 0; k < 3; k++, o += 4) buf.writeFloatLE(emissive[k], o);
      buf.writeUInt32LE(flags, o);
      o += 4;
    }
  }
  return buf;
}

/** Merge parts per (group, material) and quantise. Positions are stored as normalised uint16. */
function runtimeScene(meshes, builder, art) {
  const buckets = new Map();
  for (const m of meshes) {
    if (!m.part.visible) continue;
    const key = `${m.part.group || ''}|${m.part.mat}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(m);
  }
  const blobs = [];
  let offset = 0;
  const push = (typed) => {
    const bytes = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
    const at = offset;
    blobs.push(bytes);
    offset += bytes.length;
    const pad = (4 - (offset % 4)) % 4;
    if (pad) { blobs.push(Buffer.alloc(pad)); offset += pad; }
    return at;
  };
  const out = [];
  for (const [key, list] of buckets) {
    const [group, mat] = key.split('|');
    const vcount = list.reduce((s, m) => s + m.position.length / 3, 0);
    const icount = list.reduce((s, m) => s + m.index.length, 0);
    const bounds = (getter, dims) => {
      const min = new Array(dims).fill(Infinity), max = new Array(dims).fill(-Infinity);
      for (const m of list) {
        const arr = getter(m);
        for (let i = 0; i < arr.length; i += dims) {
          for (let k = 0; k < dims; k++) {
            if (arr[i + k] < min[k]) min[k] = arr[i + k];
            if (arr[i + k] > max[k]) max[k] = arr[i + k];
          }
        }
      }
      return { min, range: max.map((v, k) => Math.max(1e-6, v - min[k])) };
    };
    const pb = bounds((m) => m.position, 3);
    const tb = bounds((m) => m.uv, 2);
    const pos = new Uint16Array(vcount * 3), uv = new Uint16Array(vcount * 2), uv1 = new Uint16Array(vcount * 2);
    const col = new Uint8Array(vcount * 3);
    const nrm = mat === 'metal' ? new Int8Array(vcount * 3) : null;
    const index = vcount > 65535 ? new Uint32Array(icount) : new Uint16Array(icount);
    let v0 = 0, i0 = 0, hasUv1 = false;
    for (const m of list) {
      const n = m.position.length / 3;
      for (let i = 0; i < n; i++) {
        const v = v0 + i;
        for (let k = 0; k < 3; k++) {
          pos[v * 3 + k] = Math.round(((m.position[i * 3 + k] - pb.min[k]) / pb.range[k]) * 65535);
          col[v * 3 + k] = Math.round(Math.min(1, Math.max(0, m.color[i * 3 + k])) * 255);
          if (nrm) nrm[v * 3 + k] = Math.round(m.normal[i * 3 + k] * 127);
        }
        for (let k = 0; k < 2; k++) {
          uv[v * 2 + k] = Math.round(((m.uv[i * 2 + k] - tb.min[k]) / tb.range[k]) * 65535);
          if (m.uv1) uv1[v * 2 + k] = Math.round(Math.min(1, Math.max(0, m.uv1[i * 2 + k])) * 65535);
        }
      }
      if (m.uv1) hasUv1 = true;
      for (let i = 0; i < m.index.length; i++) index[i0 + i] = m.index[i] + v0;
      v0 += n;
      i0 += m.index.length;
    }
    out.push({
      group: group || null, mat, vcount, icount, wide: vcount > 65535, lit: hasUv1,
      posMin: pb.min, posRange: pb.range, uvMin: tb.min, uvRange: tb.range,
      pos: push(pos), uv: push(uv), uv1: hasUv1 ? push(uv1) : -1, col: push(col),
      nrm: nrm ? push(nrm) : -1, index: push(index),
    });
  }
  return {
    manifest: {
      meshes: out, groups: builder.groups, hotspots: builder.hotspots, views: builder.views, art,
    },
    blob: Buffer.concat(blobs),
  };
}

export async function exportScene({ size, outDir, buildDir, lighting, averages, build, room }) {
  const builder = build();
  const art = builder.packArt(2048);
  const meshes = builder.parts.map(indexPart);
  // [axis, coordinate, direction a face must point to be pressed against that surface]
  const shell = [['y', 0, -1], ['y', room.h, 1], ['x', 0, -1], ['x', room.w, 1], ['z', 0, -1], ['z', room.d, 1]];
  const atlas = unwrap(meshes, size, size >= 2048 ? 2 : 1, shell);
  fs.writeFileSync(`${buildDir}/bake_in.bin`, bakeInput(meshes, size, lighting, averages, builder.lights));
  const { manifest, blob } = runtimeScene(meshes, builder, art);
  const stats = {
    parts: builder.parts.length,
    triangles: meshes.reduce((s, m) => s + m.index.length / 3, 0),
    drawCalls: manifest.meshes.length,
    texelsPerMetre: Math.round(atlas.texelsPerUnit),
    charts: atlas.charts,
    fill: Number(atlas.fill.toFixed(2)),
  };
  return {
    stats,
    write(lightInfo) {
      manifest.light = lightInfo;
      const json = Buffer.from(JSON.stringify(manifest));
      const pad = (4 - (json.length % 4)) % 4;
      const head = Buffer.alloc(8);
      head.writeUInt32LE(0x3153434e, 0); // "NCS1"
      head.writeUInt32LE(json.length + pad, 4);
      const file = Buffer.concat([head, json, Buffer.alloc(pad, 32), blob]);
      const gz = zlib.gzipSync(file, { level: 9 });
      fs.writeFileSync(`${outDir}/scene.bin.gz`, gz);
      return { bytes: file.length, gzip: gz.length };
    },
  };
}

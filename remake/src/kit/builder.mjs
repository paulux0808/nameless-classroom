// Collects scene parts in world space. The same data feeds the lightmap baker and
// the runtime mesh export, so geometry is described exactly once.
import * as THREE from 'three';

// Metres covered by one repeat of each tiling detail texture.
export const TILE = { wood: 0.9, floor: 2.4, plaster: 1.8, fabric: 0.32, lino: 2.4, concrete: 2.4, snow: 2.4, cobble: 1.8 };

export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}

function hexToRgb(hex) {
  if (Array.isArray(hex)) return hex;
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`bad colour "${hex}"`);
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function toMatrix({ pos = [0, 0, 0], rot = [0, 0, 0], scale = 1 } = {}) {
  const s = Array.isArray(scale) ? scale : [scale, scale, scale];
  if (s.some((v) => v <= 0)) throw new Error('negative or zero scale is not supported');
  return new THREE.Matrix4().compose(
    new THREE.Vector3(...pos),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot, 'YXZ')),
    new THREE.Vector3(...s),
  );
}

/** Box projection in local space: each triangle takes the plane its face normal points at. */
function projectUv(geom, tile, swap, offset) {
  const p = geom.attributes.position.array;
  const uv = new Float32Array((p.length / 3) * 2);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  for (let i = 0; i < p.length; i += 9) {
    a.fromArray(p, i); b.fromArray(p, i + 3); c.fromArray(p, i + 6);
    n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a));
    const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
    const axes = ax >= ay && ax >= az ? [2, 1] : ay >= az ? [0, 2] : [0, 1];
    for (let k = 0; k < 3; k++) {
      const o = i + k * 3;
      let u = p[o + axes[0]] / tile + offset[0];
      let v = p[o + axes[1]] / tile + offset[1];
      if (swap) [u, v] = [v, u];
      uv[(o / 3) * 2] = u;
      uv[(o / 3) * 2 + 1] = v;
    }
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export class Builder {
  constructor(seed = 7) {
    this.parts = [];
    this.lights = [];
    this.hotspots = {};
    this.views = {};
    this.groups = {};
    this.arts = [];
    this.stack = [new THREE.Matrix4()];
    this.groupName = null;
    this.hotStack = [];
    this.random = rng(seed);
  }

  get matrix() { return this.stack[this.stack.length - 1]; }

  at(transform, fn) {
    this.stack.push(this.matrix.clone().multiply(toMatrix(transform)));
    try { fn(); } finally { this.stack.pop(); }
  }

  /** World position of a local point under the current transform. */
  world(p) {
    return new THREE.Vector3(...p).applyMatrix4(this.matrix).toArray();
  }

  /** Parts added inside `fn` go to a separately movable mesh rotating about `pivot`. */
  group(name, pivot, fn) {
    if (this.groupName) throw new Error(`nested group "${name}" inside "${this.groupName}"`);
    const axis = (v) => new THREE.Vector3(...v).transformDirection(this.matrix).toArray();
    this.groups[name] = { pivot: this.world(pivot), axisX: axis([1, 0, 0]), axisZ: axis([0, 0, 1]) };
    this.groupName = name;
    try { fn(); } finally { this.groupName = null; }
  }

  /** Parts added inside `fn` form a tappable region. */
  hotspot(name, fn, pad = 0.03) {
    const box = new THREE.Box3();
    this.hotStack.push(box);
    try { fn(); } finally { this.hotStack.pop(); }
    if (box.isEmpty()) throw new Error(`hotspot "${name}" has no geometry`);
    box.expandByScalar(pad);
    this.hotspots[name] = { min: box.min.toArray(), max: box.max.toArray() };
  }

  view(name, spec) { this.views[name] = spec; }

  light(spec) {
    this.lights.push({ pos: this.world(spec.pos), radius: spec.radius, color: spec.color });
  }

  add(geometry, opts = {}) {
    const {
      mat = 'matte', color = '#ffffff', pos, rot, scale, density = 1, receive = true,
      occlude = true, visible = true, swapUv = false, jitter = 0.025, emissive = null,
      albedo = null, uvLocal = null, name = mat, lmSize = null, vertexColor = false,
    } = opts;
    const geom = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    // painted vertices: the geometry's own colours are kept and tinted by `color` (white leaves them as they are)
    const own = vertexColor && geom.attributes.color ? Float32Array.from(geom.attributes.color.array) : null;
    if (!geom.attributes.normal) geom.computeVertexNormals();
    geom.clearGroups();
    const count = geom.attributes.position.count;
    if (count < 3) throw new Error(`empty geometry for ${name}`);
    // folded sheets keep their own flat layout (in metres) for the lightmap
    if (lmSize) {
      const own = geom.attributes.uv;
      if (!own) throw new Error(`part "${name}" has no uv to unfold`);
      const param = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        param[i * 2] = own.getX(i) * lmSize[0];
        param[i * 2 + 1] = own.getY(i) * lmSize[1];
      }
      geom.setAttribute('param', new THREE.BufferAttribute(param, 2));
    }
    for (const key of Object.keys(geom.attributes)) {
      if (!['position', 'normal', 'param'].includes(key) && !(key === 'uv' && uvLocal)) geom.deleteAttribute(key);
    }
    if (!uvLocal) {
      const tile = TILE[mat] || 1;
      projectUv(geom, tile, swapUv, [this.random(), this.random()]);
    }
    const m = this.matrix.clone().multiply(toMatrix({ pos, rot, scale }));
    geom.applyMatrix4(m);
    geom.normalizeNormals();

    const base = hexToRgb(color);
    const k = 1 + (this.random() - 0.5) * 2 * jitter;
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      for (let c = 0; c < 3; c++) col[i * 3 + c] = Math.min(1, (own ? own[i * 3 + c] : 1) * base[c] * k);
    }
    geom.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const arr = geom.attributes.position.array;
    for (let i = 0; i < arr.length; i++) {
      if (!Number.isFinite(arr[i])) throw new Error(`non-finite vertex in part "${name}" (${mat})`);
    }
    if (this.hotStack.length) {
      geom.computeBoundingBox();
      for (const box of this.hotStack) box.union(geom.boundingBox);
    }
    const frame = new THREE.Quaternion();
    m.decompose(new THREE.Vector3(), frame, new THREE.Vector3());
    const part = {
      geom, mat, name, density, receive, occlude, visible, emissive, albedo, frame,
      group: this.groupName,
    };
    this.parts.push(part);
    return part;
  }

  /**
   * A flat panel whose picture is painted at runtime into a shared canvas atlas.
   * `px` is the size of the picture; the panel faces +Z before rotation.
   */
  art(key, w, h, px, opts = {}) {
    const segments = opts.segments || 1;
    const geom = opts.geometry || new THREE.PlaneGeometry(w, h, segments, 1);
    const part = this.add(geom, {
      mat: 'art', color: '#ffffff', jitter: 0, uvLocal: true, name: key, ...opts,
    });
    let region = this.arts.find((a) => a.key === key);
    if (!region) {
      region = { key, w: px[0], h: px[1], parts: [] };
      this.arts.push(region);
    }
    region.parts.push(part);
    return part;
  }

  /** Shelf-pack art regions and rewrite their UVs into atlas space. */
  packArt(width = 2048, pad = 4) {
    const items = [...this.arts].sort((a, b) => b.h - a.h);
    let x = pad, y = pad, row = 0;
    for (const it of items) {
      if (it.w + pad * 2 > width) throw new Error(`art "${it.key}" wider than atlas`);
      if (x + it.w + pad > width) { x = pad; y += row + pad * 2; row = 0; }
      it.x = x; it.y = y;
      x += it.w + pad * 2;
      row = Math.max(row, it.h);
    }
    const height = Math.ceil((y + row + pad) / 64) * 64;
    for (const it of this.arts) {
      for (const part of it.parts) {
        const uv = part.geom.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
          // PlaneGeometry uses v = 1 at the top; canvas rows grow downwards.
          const u = uv.getX(i), v = uv.getY(i);
          uv.setXY(i, (it.x + u * it.w) / width, (it.y + (1 - v) * it.h) / height);
        }
      }
    }
    return {
      width, height,
      regions: Object.fromEntries(this.arts.map((a) => [a.key, [a.x, a.y, a.w, a.h]])),
    };
  }
}

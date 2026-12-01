// Turns the exported buffers into a handful of meshes with baked lighting.
import * as THREE from 'three';

const srgbToLinear16 = new Uint16Array(256).map((_, i) => {
  const c = i / 255;
  return Math.round((c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)) * 65535);
});

function geometryOf(m, blob) {
  const n = m.vcount;
  const qp = new Uint16Array(blob, m.pos, n * 3);
  const qt = new Uint16Array(blob, m.uv, n * 2);
  const qc = new Uint8Array(blob, m.col, n * 3);
  const position = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const color = new Uint16Array(n * 3);
  for (let i = 0; i < n * 3; i++) {
    const k = i % 3;
    position[i] = m.posMin[k] + (qp[i] / 65535) * m.posRange[k];
    color[i] = srgbToLinear16[qc[i]];
  }
  for (let i = 0; i < n * 2; i++) {
    const k = i & 1;
    uv[i] = m.uvMin[k] + (qt[i] / 65535) * m.uvRange[k];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.BufferAttribute(color, 3, true));
  if (m.uv1 >= 0) g.setAttribute('uv1', new THREE.BufferAttribute(new Uint16Array(blob, m.uv1, n * 2), 2, true));
  if (m.nrm >= 0) g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(blob, m.nrm, n * 3), 3, true));
  const Index = m.wide ? Uint32Array : Uint16Array;
  g.setIndex(new THREE.BufferAttribute(new Index(blob, m.index, m.icount), 1));
  g.computeBoundingSphere();
  return g;
}

/** Brass, enamel and glass: baked light plus a cheap fixed highlight for sheen. */
function metalMaterial(lightMap, intensity) {
  return new THREE.ShaderMaterial({
    uniforms: { uLight: { value: lightMap }, intensity: { value: intensity } },
    vertexColors: true,
    vertexShader: /* glsl */ `
      #ifndef USE_UV1
      attribute vec2 uv1;
      #endif
      varying vec2 vLightUv;
      varying vec3 vTint;
      varying vec3 vN;
      varying vec3 vEye;
      void main() {
        vLightUv = uv1;
        vTint = color;
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vEye = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uLight;
      uniform float intensity;
      varying vec2 vLightUv;
      varying vec3 vTint;
      varying vec3 vN;
      varying vec3 vEye;
      void main() {
        vec3 light = texture2D(uLight, vLightUv).rgb * intensity * 0.3183099;
        vec3 n = normalize(vN);
        vec3 v = normalize(vEye);
        vec3 r = reflect(-v, n);
        float key = pow(max(dot(r, normalize(vec3(-0.55, 0.55, 0.63))), 0.0), 22.0);
        float sheen = pow(max(r.y * 0.5 + 0.5, 0.0), 3.0);
        float rim = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 4.0);
        float lum = dot(light, vec3(0.3333));
        vec3 col = vTint * light * (0.55 + 0.55 * sheen);
        col += mix(vTint, vec3(1.0), 0.45) * (key * 1.6 + rim * 0.35) * (lum + 0.06);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}

function materialFactory({ textures, artTexture, lightMap, intensity }) {
  const cache = new Map();
  const lit = (extra) => new THREE.MeshBasicMaterial({ vertexColors: true, lightMap, lightMapIntensity: intensity, ...extra });
  return (mat, hasLight) => {
    if (!cache.has(mat)) {
      let material;
      if (mat === 'matte') material = lit();
      else if (textures[mat]) material = lit({ map: textures[mat] });
      else if (mat === 'art') material = lit({ map: artTexture });
      else if (mat === 'metal') material = metalMaterial(lightMap, intensity);
      else if (mat === 'glow') material = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
      else if (mat === 'sky') material = new THREE.MeshBasicMaterial({ map: artTexture, toneMapped: false });
      else if (mat === 'glass') {
        material = new THREE.MeshBasicMaterial({ color: 0xdfeeff, transparent: true, opacity: 0.07, depthWrite: false });
      } else throw new Error(`unknown material "${mat}"`);
      cache.set(mat, material);
    }
    const material = cache.get(mat);
    if (!hasLight && material.lightMap) throw new Error(`material "${mat}" needs lightmap UVs`);
    return material;
  };
}

export function buildScene({ manifest, blob }, { textures, artCanvas, lightImage }) {
  const make = (image, { repeat = false, mips = true } = {}) => {
    const t = new THREE.Texture(image);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = false;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (!mips) {
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
    }
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };
  const lightMap = make(lightImage, { mips: false });
  lightMap.channel = 1;
  const artTexture = make(artCanvas);
  const maps = Object.fromEntries(Object.entries(textures).map(([k, img]) => [k, make(img, { repeat: true })]));
  const material = materialFactory({
    textures: maps, artTexture, lightMap, intensity: Math.PI * manifest.light.range,
  });

  const root = new THREE.Group();
  const groups = {};
  for (const [name, { pivot, axisX, axisZ }] of Object.entries(manifest.groups)) {
    const g = new THREE.Group();
    g.name = name; // lets tests look a moving part up
    g.position.fromArray(pivot);
    g.userData = { pivot, axisX: new THREE.Vector3(...axisX), axisZ: new THREE.Vector3(...axisZ) };
    groups[name] = g;
    root.add(g);
  }
  for (const m of manifest.meshes) {
    const mesh = new THREE.Mesh(geometryOf(m, blob), material(m.mat, m.lit));
    mesh.matrixAutoUpdate = false;
    if (m.group) {
      const p = groups[m.group].userData.pivot;
      mesh.position.set(-p[0], -p[1], -p[2]);
      mesh.updateMatrix();
      groups[m.group].add(mesh);
    } else {
      root.add(mesh);
    }
    if (m.mat === 'glass') mesh.renderOrder = 2;
  }
  return { root, groups, artTexture };
}

// A quick look at figures: the same geometry and painted pictures as the game, with ordinary lights and shadow maps.
import * as THREE from 'three';
import { paintAtlas } from '../../src/common/draw.js';
import { PAINTERS } from './painters.js';

const srgb = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const meta = await (await fetch('scene.json')).json();
const bin = await (await fetch('scene.bin')).arrayBuffer();

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
document.body.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#57636a');
const camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, 0.02, 80);

const atlas = new THREE.CanvasTexture(paintAtlas(meta.art, PAINTERS));
atlas.colorSpace = THREE.SRGBColorSpace;
atlas.flipY = false;
atlas.anisotropy = 4;
const mats = {
  matte: new THREE.MeshLambertMaterial({ vertexColors: true }),
  art: new THREE.MeshLambertMaterial({ vertexColors: true, map: atlas }),
  metal: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.6, roughness: 0.38 }),
  glass: new THREE.MeshBasicMaterial({ color: 0xdfeeff, transparent: true, opacity: 0.1, depthWrite: false }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
};
const groups = {};
const pivots = {};
for (const [name, g] of Object.entries(meta.groups || {})) { groups[name] = new THREE.Group(); pivots[name] = g.pivot; scene.add(groups[name]); }
let o = 0;
const take = (n) => { const a = new Float32Array(bin, o * 4, n); o += n; return a; };
for (const p of meta.parts) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(take(p.n * 3), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(take(p.n * 3), 3));
  const col = take(p.n * 3).slice();
  for (let i = 0; i < col.length; i++) col[i] = srgb(col[i]);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(take(p.n * 2), 2));
  const mesh = new THREE.Mesh(g, mats[p.mat] || mats.matte);
  mesh.castShadow = p.mat !== 'glass' && p.mat !== 'glow';
  mesh.receiveShadow = p.mat !== 'glass';
  scene.add(mesh);
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ color: '#8d979c' }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

scene.add(new THREE.HemisphereLight('#dfe9f3', '#707579', 1.5));
const key = new THREE.DirectionalLight('#f6f9ff', 2.6);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.0015;
scene.add(key, key.target);
const fill = new THREE.DirectionalLight('#cfe0f2', 0.5);
scene.add(fill, fill.target);

window.shot = (v) => {
  const [x, y, z, lx, ly, lz, fov = 30] = v;
  camera.position.set(x, y, z);
  camera.lookAt(lx, ly, lz);
  camera.fov = fov;
  camera.updateProjectionMatrix();
  const t = new THREE.Vector3(lx, ly, lz);
  const dir = new THREE.Vector3(x - lx, 0, z - lz).normalize();
  const side = new THREE.Vector3(-dir.z, 0, dir.x);
  key.target.position.copy(t);
  key.position.copy(t).addScaledVector(dir, 2.2).addScaledVector(side, -1.6).add(new THREE.Vector3(0, 2.6, 0));
  fill.target.position.copy(t);
  fill.position.copy(t).addScaledVector(dir, 1.5).addScaledVector(side, 2.2).add(new THREE.Vector3(0, 0.4, 0));
  const reach = Math.max(0.5, Math.hypot(x - lx, y - ly, z - lz) * 0.7);
  const sc = key.shadow.camera;
  sc.left = -reach; sc.right = reach; sc.top = reach; sc.bottom = -reach; sc.near = 0.5; sc.far = 8;
  sc.updateProjectionMatrix();
  renderer.render(scene, camera);
};
window.__ready = true;

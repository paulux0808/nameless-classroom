// Which parts of a built scene face inwards? For each part: the share of triangles whose normal points away from the
// part's own centre ("out"), and for one- or two-triangle sheets which way they face.
//   node tools/dev/volcheck.mjs src/p2/lineup.mjs [--all]
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as THREE from 'three';
import { Builder } from '../../src/kit/builder.mjs';
const mod = await import(pathToFileURL(path.resolve(process.argv[2])).href);
const b = new Builder(7);
mod.build(b);
const all = process.argv.includes('--all');
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
let bad = 0;
const rows = [];
b.parts.forEach((p, idx) => {
  const pos = p.geom.attributes.position.array;
  const centre = new THREE.Vector3();
  const n = pos.length / 3;
  for (let i = 0; i < pos.length; i += 3) centre.add(A.fromArray(pos, i));
  centre.multiplyScalar(1 / n);
  let out = 0, tris = 0, nz = 0;
  const mean = new THREE.Vector3();
  for (let i = 0; i < pos.length; i += 9) {
    A.fromArray(pos, i); B.fromArray(pos, i + 3); C.fromArray(pos, i + 6);
    const f = new THREE.Vector3().crossVectors(B.clone().sub(A), C.clone().sub(A));
    const mid = A.clone().add(B).add(C).multiplyScalar(1 / 3).sub(centre);
    if (f.dot(mid) > 0) out++;
    nz += f.z > 0 ? 1 : 0;
    mean.add(f.normalize());
    tris++;
  }
  const frac = out / tris;
  const sheet = tris <= 2;
  const faulty = sheet ? nz / tris < 0.5 : frac < 0.5;
  if (faulty) bad++;
  if (faulty || all) rows.push(`${String(idx).padStart(3)} ${p.name.padEnd(12)} grp=${(p.group || '-').padEnd(12)} tris=${String(tris).padStart(5)} out=${frac.toFixed(2)} facesZ+=${(nz / tris).toFixed(2)} at ${centre.toArray().map((v) => v.toFixed(2)).join(',')}`);
});
console.log(`${b.parts.length} parts, ${bad} facing inwards`);
console.log(rows.slice(0, 80).join('\n'));

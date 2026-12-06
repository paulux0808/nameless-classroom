import path from 'node:path';
import * as THREE from 'three';
const { build } = await import('../../src/p3/scene/index.mjs');
const b = build();
const pts = { home: [15.45, 1.55, 5.15], obs: [8.7, 1.55, 5.15], lecture: [1.5, 1.55, 5.15], drawing: [23.1, 1.55, 5.15], press: [30.1, 1.55, 5.15], cottage: [151.25, 1.5, 4.75] };
const R = Number(process.argv[2] || 1.4);
for (const [name, p] of Object.entries(pts)) {
  console.log('==', name, p.join(','));
  b.parts.forEach((part, i) => {
    part.geom.computeBoundingBox();
    const bb = part.geom.boundingBox.clone();
    const pad = bb.clone().expandByScalar(R);
    if (pad.containsPoint(new THREE.Vector3(...p))) {
      console.log(' ', i, part.name ?? '', 'min', bb.min.toArray().map((v) => v.toFixed(2)).join(','), 'max', bb.max.toArray().map((v) => v.toFixed(2)).join(','));
    }
  });
}

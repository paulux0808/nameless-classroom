import { Builder } from '../../src/kit/builder.mjs';
import { buildHand } from '../../src/kit/figure/hand.mjs';

for (const grip of ['open', 'relaxed', 'fold']) {
  const b = new Builder(1);
  buildHand(b, { wrist: [0, 0, 0], along: [0, -1, 0], palm: [-1, 0, 0.1], side: 1, grip, skin: '#d9a37e' });
  console.log(grip, b.parts.length, 'parts');
  b.parts.forEach((p, i) => { p.geom.computeBoundingBox(); const bb = p.geom.boundingBox; console.log(i, p.name, 'size', ['x','y','z'].map((a) => (bb.max[a]-bb.min[a]).toFixed(3)).join(' '), 'min', bb.min.toArray().map(v=>v.toFixed(3)).join(','), 'max', bb.max.toArray().map(v=>v.toFixed(3)).join(',')); });
}

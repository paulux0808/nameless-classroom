import { headMeshes, faceOf } from '../../src/kit/figure/face.mjs';
export function build(b) {
  const F = faceOf({});
  const m = headMeshes(F, { skin: [0.92, 0.74, 0.62] });
  b.at({ pos: [0, 1.62, 0] }, () => {
    b.add(m.face, { mat: 'art', color: '#ffffff', jitter: 0, uvLocal: true, name: 'face_test', albedo: [0.55, 0.42, 0.34] });
    b.add(m.rest, { mat: 'matte', vertexColor: true, color: '#ffffff', jitter: 0 });
  });
  b.arts.push({ key: 'face_test', w: 368, h: 448, parts: [] });
  const part = b.parts[b.parts.length - 2];
  b.arts[b.arts.length - 1].parts.push(part);
  console.log('grid', m.grid.nc, 'x', m.grid.nr);
}

// The eight people the Director meets, by first name only: how each one looks and stands.
// Plain data, read both by the scene (their bodies) and by the painters (their faces).
export const SKIN = { pale: '#ecc7a8', fair: '#e3b693', tan: '#d9a37e', ruddy: '#d99c7a', olive: '#c48a63' };
const dark = '#2a2018';

export const CAST = {
  hans: {
    height: 1.78, build: 1.12, pose: 'clasped',
    outfit: { kind: 'suit', jacket: '#6e6f6d', trousers: '#444646', tie: '#4f675c' },
    head: { skin: SKIN.ruddy, seed: 11, age: 0.45, eyeColor: '#5b7280', hair: { style: 'neat', color: 'brown' }, brow: { color: '#3b2a1f', thick: 0.005 },
      face: { brow: 1.25, jaw: 1.06, cheek: 1.12, nose: 1.04, chin: 1.04, smile: 0.35 } },
  },
  richard: {
    height: 1.76, build: 0.9, pose: 'hips',
    outfit: { kind: 'shirt', shirt: '#dde7ee', trousers: '#4e5051', rolled: true },
    head: { skin: SKIN.fair, seed: 23, age: 0.2, eyeColor: '#53626d', hair: { style: 'wavy', color: 'black' }, brow: { color: dark, thick: 0.0044 },
      face: { jaw: 0.95, cheek: 0.88, lips: 1.05, smile: 0.7, nose: 1.0 } },
  },
  john: {
    height: 1.68, build: 1.1, pose: 'clasped',
    outfit: { kind: 'suit', jacket: '#393c44', trousers: '#32353c', tie: '#2e4372' },
    head: { skin: SKIN.pale, seed: 37, age: 0.35, eyeColor: '#41301f', hair: { style: 'receding', color: 'brown' }, brow: { color: '#35261a', thick: 0.0046 },
      face: { w: 1.03, cheek: 1.3, jaw: 1.04, chin: 0.94, nose: 0.95, lips: 1.1, smile: 0.5 } },
  },
  emilio: {
    height: 1.72, build: 0.92, pose: 'holding',
    outfit: { kind: 'coat', jacket: '#dce7f1', trousers: '#474644' },
    head: { skin: SKIN.olive, seed: 41, age: 0.3, eyeColor: '#34261d', glasses: true, hair: { style: 'short', color: 'black' }, brow: { color: '#1f1713', thick: 0.0046 },
      face: { jaw: 0.97, nose: 1.1, noseW: 0.95, brow: 1.1, smile: 0.2 } },
  },
  george: {
    height: 1.84, build: 1.1, pose: 'hips',
    outfit: { kind: 'work', jacket: '#69706c', trousers: '#4b4f4d', tie: null, shirt: '#b9c1bd' },
    head: { skin: SKIN.ruddy, seed: 53, age: 0.6, eyeColor: '#4b6b80', hair: { style: 'bald', color: 'grey' }, mustache: true, mustacheColor: '#85827b', stubble: 0.28, brow: { color: '#8b877e', thick: 0.0056 },
      face: { brow: 1.3, jaw: 1.12, cheek: 1.15, chin: 1.14, nose: 1.1, smile: 0.1 } },
  },
  luis: {
    height: 1.86, build: 1.0, pose: 'point',
    outfit: { kind: 'shirt', shirt: '#c5d3da', trousers: '#474e58', rolled: true },
    head: { skin: SKIN.fair, seed: 67, age: 0.25, eyeColor: '#587f96', hair: { style: 'short', color: 'fair' }, brow: { color: '#8a6a3f', thick: 0.0042 },
      face: { jaw: 1.05, brow: 1.05, chin: 1.1, nose: 1.0, smile: 0.35 } },
  },
  enrico: {
    height: 1.64, build: 0.95, pose: 'welcome',
    outfit: { kind: 'coat', jacket: '#c9d3d9', trousers: '#42403d' },
    head: { skin: SKIN.olive, seed: 71, age: 0.4, eyeColor: '#3a2d24', hair: { style: 'receding', color: 'black' }, brow: { color: '#1f1713', thick: 0.0048 },
      face: { w: 0.98, nose: 1.05, noseTip: 1.1, lips: 1.1, smile: 0.5 } },
  },
  kenneth: {
    height: 1.8, build: 1.08, pose: 'holding',
    outfit: { kind: 'work', jacket: '#88897f', trousers: '#535551', tie: null, shirt: '#c8cbc1' },
    head: { skin: SKIN.ruddy, seed: 83, age: 0.65, eyeColor: '#5d7684', hair: { style: 'short', color: 'grey' }, hat: 'cap', mustache: true, mustacheColor: '#8a877f', stubble: 0.18, brow: { color: '#85827a', thick: 0.0052 },
      face: { w: 1.02, jaw: 1.1, cheek: 1.1, brow: 1.15, nose: 1.05, smile: 0.15 } },
  },
};
export const FIGURES = Object.keys(CAST);

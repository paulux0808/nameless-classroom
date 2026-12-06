import { buildHead } from '../../src/kit/figure/head.mjs';
export const SPECS = {
  a: { skin: '#e3b496', age: 0.5, stubble: 0, eyeColor: '#4a3a2a', hair: { style: 'wavy', color: 'black' }, face: { jaw: 1.05, brow: 1.1, nose: 1.0 }, brow: { color: '#2a2018', thick: 0.0046 } },
  b: { skin: '#d79f80', age: 0.7, stubble: 0.6, eyeColor: '#3f5b6b', hair: { style: 'bald', color: 'grey' }, mustache: true, face: { jaw: 1.12, brow: 1.25, cheek: 1.2, chin: 1.1 }, brow: { color: '#8a857c', thick: 0.0055 } },
  c: { skin: '#efc8aa', age: 0.35, eyeColor: '#6a7f5a', hair: { style: 'receding', color: 'brown' }, glasses: true, face: { w: 0.97, jaw: 0.95, nose: 1.05 }, brow: { color: '#4a3524', thick: 0.0042 } },
  d: { skin: '#cf9a76', age: 0.55, stubble: 0.3, eyeColor: '#3a2a22', hair: { style: 'neat', color: 'grey' }, mustache: true, hat: 'fedora', face: { cheek: 1.1 }, brow: { color: '#6a655d', thick: 0.005 } },
};
export function build(b) {
  Object.entries(SPECS).forEach(([id, S], i) => {
    b.at({ pos: [i * 0.5, 1.62, 0] }, () => buildHead(b, id, S));
  });
}

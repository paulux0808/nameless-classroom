// The people of the winter of 1828-29, by first name: how each one looks and stands.
// Plain data, read both by the scene (their bodies) and by the painters (their faces).
// Everything said by them is invented; who they were is not (see record.js).
export const SKIN = { pale: '#ecc7a8', fair: '#e6bc99', ruddy: '#dc9f7e', tan: '#d3a07a', weathered: '#d29a77' };

export const CAST = {
  crelle: {
    // August Leopold Crelle, 48: engineer, Prussian civil servant, founder of the Journal; broad, kindly, always hurrying
    height: 1.72, build: 1.2, pose: 'welcome',
    outfit: { kind: 'frock', jacket: '#2c4236', trousers: '#3a3a3c', vest: '#dcd3ae', cravat: '#f0ece0', shirt: '#f0ece0', shoes: '#1b1a19' },
    head: { skin: SKIN.ruddy, seed: 101, age: 0.55, eyeColor: '#5d7a8b', hair: { style: 'receding', color: 'grey' }, whiskers: 'long', brow: { color: '#8a877f', thick: 0.0052 },
      face: { w: 1.06, jaw: 1.1, cheek: 1.2, chin: 1.0, nose: 1.1, noseW: 1.08, brow: 1.05, smile: 0.55 } },
  },
  encke: {
    // Johann Franz Encke, 37: director of the Berlin Observatory; precise, dry, a little formal
    height: 1.79, build: 0.92, pose: 'holding',
    outfit: { kind: 'frock', jacket: '#26272c', trousers: '#2e2e32', vest: '#8e8f93', cravat: '#1d1d21', shirt: '#ebe8de', vestButton: '#8d8a7e', shoes: '#18181a' },
    head: { skin: SKIN.pale, seed: 113, age: 0.32, eyeColor: '#4a5a66', hair: { style: 'combed', color: 'brown' }, whiskers: true, brow: { color: '#3b2c20', thick: 0.0046 },
      face: { jaw: 0.97, cheek: 0.92, chin: 1.02, nose: 1.06, noseTip: 0.95, lips: 0.9, smile: 0.15 } },
  },
  dirichlet: {
    // Peter Gustav Lejeune Dirichlet, 23: just arrived in Berlin; young, quick, rumpled
    height: 1.73, build: 0.9, pose: 'point',
    outfit: { kind: 'frock', jacket: '#2f3a55', trousers: '#4a4640', vest: '#c9bd96', cravat: '#e6e1d0', shirt: '#ede9dc', vestButton: '#9a8a58', shoes: '#211f1d' },
    head: { skin: SKIN.fair, seed: 127, age: 0.15, eyeColor: '#3f3022', hair: { style: 'curly', color: 'black' }, brow: { color: '#201813', thick: 0.0048 },
      face: { w: 0.97, jaw: 0.93, cheek: 0.95, nose: 1.1, noseW: 0.96, lips: 1.12, smile: 0.5 } },
  },
  steiner: {
    // Jakob Steiner, 32: Swiss, came to learning late; shy, stocky, plain brown coat, thinks in pictures
    height: 1.7, build: 1.12, pose: 'clasped',
    outfit: { kind: 'frock', jacket: '#5a4736', trousers: '#46413a', vest: '#b9ae88', cravat: '#d8d2bd', shirt: '#e4dfcf', vestButton: '#6c5a3a', shoes: '#241e18' },
    head: { skin: SKIN.weathered, seed: 139, age: 0.4, eyeColor: '#576a5e', hair: { style: 'wavy', color: 'chestnut' }, whiskers: true, brow: { color: '#4a3220', thick: 0.0054 },
      face: { w: 1.05, jaw: 1.08, cheek: 1.08, chin: 1.06, nose: 1.0, noseW: 1.1, brow: 1.2, smile: 0.2 } },
  },
  christine: {
    // Christine Kemp, his fiancée, a governess at the Froland ironworks; in black, because of the week
    height: 1.64, build: 0.88, pose: 'clasped',
    outfit: { kind: 'dress', jacket: '#26252b', collar: '#ece7da', fichu: '#e9e4d6', sash: '#3b3a42', hem: '#34333a', shoes: '#1c1b1a' },
    head: { skin: SKIN.pale, seed: 151, age: 0.2, eyeColor: '#5e6f7c', hair: { style: 'parted', color: 'brown' }, bun: true, brow: { color: '#4d3626', thick: 0.0034 },
      face: { w: 0.93, jaw: 0.86, cheek: 0.9, chin: 0.9, brow: 0.7, nose: 0.9, noseW: 0.88, lips: 1.12, smile: 0.1, eyeSize: 1.06 } },
  },
  lehrling: {
    // the printer's boy in Crelle's office; ink to the elbows
    height: 1.58, build: 0.84, pose: 'holding',
    outfit: { kind: 'shirt', shirt: '#d9d3c0', trousers: '#4a4337', rolled: true },
    head: { skin: SKIN.fair, seed: 163, age: 0.05, eyeColor: '#6a7f8b', hair: { style: 'wavy', color: 'fair' }, brow: { color: '#7b5f3a', thick: 0.0038 },
      face: { w: 0.96, jaw: 0.88, cheek: 0.9, nose: 0.92, lips: 1.0, smile: 0.4 } },
  },
};
export const FIGURES = Object.keys(CAST);

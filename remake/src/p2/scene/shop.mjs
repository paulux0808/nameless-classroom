import { ceilingLight } from './shell.mjs';
import { person, SKIN } from './people.mjs';
export function buildShop(b) {
  for (const x of [8.4, 11.7, 15.0]) for (const z of [10.2, 12.3]) ceilingLight(b, { pos: [x, 3.2, z], kind: 'pendant', power: 2.0 });
  if (process.env.P2_LINEUP) {
    const row = [
      ['hans', { height: 1.78, build: 1.12, skin: SKIN.ruddy, hair: { style: 'short', color: 'brown' }, outfit: { kind: 'suit', jacket: '#7c6f5a', trousers: '#4b463d', tie: '#4f6858' }, pose: 'chin' }],
      ['richard', { height: 1.76, build: 0.9, skin: SKIN.fair, hair: { style: 'wavy', color: 'black' }, outfit: { kind: 'shirt', shirt: '#efe9d8', trousers: '#575047' }, pose: 'hips' }],
      ['john', { height: 1.68, build: 1.1, skin: SKIN.pale, hair: { style: 'receding', color: 'brown' }, outfit: { kind: 'suit', jacket: '#3b3d42', trousers: '#34363a', tie: '#2f4370' }, pose: 'clasped' }],
      ['emilio', { height: 1.72, build: 0.92, skin: SKIN.olive, hair: { style: 'short', color: 'black' }, glasses: true, outfit: { kind: 'coat', jacket: '#ece9df', trousers: '#4a4742' }, pose: 'holding' }],
      ['george', { height: 1.84, build: 1.1, skin: SKIN.ruddy, hair: { style: 'bald', color: 'grey' }, mustache: true, outfit: { kind: 'work', jacket: '#6e7358', trousers: '#51503f', tie: null }, pose: 'hips' }],
      ['luis', { height: 1.86, build: 1.0, skin: SKIN.fair, hair: { style: 'short', color: 'fair' }, outfit: { kind: 'shirt', shirt: '#c9d3d6', trousers: '#4a4f55' }, pose: 'point' }],
      ['enrico', { height: 1.64, build: 0.95, skin: SKIN.olive, hair: { style: 'receding', color: 'black' }, outfit: { kind: 'coat', jacket: '#d8d5c6', trousers: '#44413b' }, pose: 'welcome' }],
      ['kenneth', { height: 1.8, build: 1.08, skin: SKIN.ruddy, hair: { style: 'short', color: 'grey' }, hat: 'cap', mustache: true, outfit: { kind: 'work', jacket: '#9a8a5e', trousers: '#5d5640', tie: null }, pose: 'holding' }],
    ];
    row.forEach(([id, o], i) => person(b, id, { pos: [8.3 + (i % 4) * 2.0 + (i >= 4 ? 0.4 : 0), 0, i < 4 ? 11.2 : 12.9], ry: Math.PI, ...o }));
  }
}

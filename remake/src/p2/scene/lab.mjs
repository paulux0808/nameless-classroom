import { ceilingLight } from './shell.mjs';
export function buildLab(b) {
  for (const x of [11.6, 14.8]) for (const z of [1.7, 4.3]) ceilingLight(b, { pos: [x, 3.2, z], kind: 'tube', power: 2.2 });
}

import { ceilingLight } from './shell.mjs';
export function buildTheory(b) {
  for (const x of [2.4, 5.0, 7.6]) for (const z of [1.7, 4.3]) ceilingLight(b, { pos: [x, 3.2, z], kind: 'tube', power: 2.2 });
}

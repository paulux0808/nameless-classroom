import { ceilingLight } from './shell.mjs';
export function buildHall(b) {
  for (const x of [2.5, 6.5, 10.5, 14.5]) ceilingLight(b, { pos: [x, 3.2, 7.2], kind: 'tube', power: 2.2 });
}

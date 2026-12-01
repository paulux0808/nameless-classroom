import { ceilingLight } from './shell.mjs';
export function buildHut(b) {
  ceilingLight(b, { pos: [22.1, 3.2, 2.7], kind: 'pendant', power: 1.2 });
}

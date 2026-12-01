import { ceilingLight } from './shell.mjs';
import { ROOMS } from './layout.mjs';
export function buildOffice(b) {
  const r = ROOMS.office;
  ceilingLight(b, { pos: [(r.x0 + r.x1) / 2, 3.2, (r.z0 + r.z1) / 2], kind: 'pendant', power: 2.2 });
}

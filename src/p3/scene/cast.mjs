// Stand one of the people where PLACES says (or at `pos`, turned `ry`).
import { figure } from '../../kit/figure/figure.mjs';
import { CAST } from '../cast.js';
import { PLACES } from '../places.js';

export function place(b, id, pos = PLACES[id].pos, ry = PLACES[id].ry, extra = {}) {
  const { height, build, pose, outfit, head } = CAST[id];
  figure(b, id, { height, build, pose, outfit, head, pos, ry, ...extra });
}

// A rounded box that gives up its bevel where nobody could see it: thin plates and tiny things
// become plain boxes, which keeps the triangle count of a furnished building down.
import { rbox as rounded, box } from '../../kit/shapes.mjs';

export function rbox(w, h, d, r = 0.008, seg) {
  const small = Math.min(w, h, d) < 0.06 || Math.max(w, h, d) < 0.14;
  if (small && (seg === undefined || seg <= 1)) return box(w, h, d);
  return rounded(w, h, d, r, seg);
}

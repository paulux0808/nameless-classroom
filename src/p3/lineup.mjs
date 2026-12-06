// The six in a row, for looking at them (tools/figview.mjs) without building the whole winter.
import { figure } from '../kit/figure/figure.mjs';
import { CAST, FIGURES } from './cast.js';
export function build(b) {
  FIGURES.forEach((id, i) => {
    const { height, build, pose, outfit, head } = CAST[id];
    figure(b, id, { height, build, pose, outfit, head, pos: [i * 1.25, 0, 0], ry: 0 });
  });
}
export { PAINTERS } from './art.js';

// What every chapter of Part 1 does the same way.
import * as UI from '../../common/ui.js';
import { TEXT } from '../story.js';

export const solved = (g, n = g.state.chapter) => g.state.stars.includes(n);

export const pause = (ms) => new Promise((done) => setTimeout(done, ms));

export function header(data) {
  UI.setHeader({ chapter: data.heading, title: data.title, hintLabel: TEXT.hintLabel });
}

function collect(g, n) {
  if (!solved(g, n)) g.state.stars = [...g.state.stars, n];
  g.save();
  g.refreshProgress();
  const dots = document.getElementById('progress');
  dots.classList.remove('earned');
  void dots.offsetWidth; // let the animation run again
  dots.classList.add('earned');
  g.play('chime');
}

/** The star and its note, then what comes next. */
export function giveStar(g, data, { onTaken, done } = {}) {
  UI.reward(data.reward, () => {
    collect(g, data.n);
    onTaken?.();
    g.updateBars();
    g.placeMarkers();
    g.invalidate();
    setTimeout(() => { if (!UI.sheetOpen()) UI.done(data.done, { ...done, extra: g.recordButton() }); }, 1400);
  });
  g.placeMarkers();
}

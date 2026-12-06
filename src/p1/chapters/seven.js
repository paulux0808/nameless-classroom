// Seventh fragment: a note in a language the reader cannot read, and a pocket
// dictionary on the next desk. Looking each underlined word up and taking the
// first letter of its first meaning spells the name of the country.
import * as UI from '../../common/ui.js';
import { CH1, CH7 } from '../story.js';
import { notebookPage, flightDoodle, koreaBoard } from '../art.js';
import { diary } from '../widgets.js';
import { memoSheet, dictionary } from '../dict.js';
import { solved, header, giveStar, pause } from './common.js';
import { setLid } from './one.js';

const paintBoard = (g) => g.repaint('board', (ctx, w, h) => koreaBoard(ctx, w, h, { done: g.state.dictDone }));

function readMemo(g, turnPage) {
  g.play('page');
  g.state.memo = true;
  g.save();
  g.placeMarkers();
  memoSheet({
    text: CH7.memo,
    onDict: () => openBook(g, turnPage),
    onClose: () => { g.invalidate(); g.placeMarkers(); },
  });
}

function openBook(g, turnPage) {
  if (!g.state.memo) { g.play('deny'); UI.toast(CH7.dict.unread, 3600); return; }
  if (g.state.dictDone && !solved(g, 7)) { riseStar(g, turnPage); return; }
  g.play('page');
  dictionary({
    text: CH7.dict,
    picks: g.state.picks,
    play: g.play,
    onPick: (picks) => { g.state.picks = picks; g.save(); },
    onSolved: () => { g.state.dictDone = true; g.save(); paintBoard(g); g.updateBars(); },
    onClose: () => {
      g.invalidate();
      g.placeMarkers();
      if (g.state.dictDone && !solved(g, 7)) riseStar(g, turnPage);
    },
  });
  g.placeMarkers();
}

const takeStar = (g, turnPage) => giveStar(g, CH7, {
  onTaken: () => { g.world.groups.dictStar.visible = false; },
  done: { onNext: turnPage },
});

let rising = false;

/** The star slides out from between the dictionary's pages. */
async function riseStar(g, turnPage) {
  if (rising || solved(g, 7)) return;
  rising = true;
  const star = g.world.groups.dictStar;
  const [x, y, z] = star.userData.pivot;
  star.visible = true;
  g.play('open');
  await g.animate(1000, (t) => {
    const e = 1 - (1 - t) ** 3;
    star.position.set(x, y - 0.045 * (1 - e) + 0.03 * Math.sin(e * Math.PI), z);
    star.rotation.y = (1 - e) * 2.6;
    star.scale.setScalar(0.6 + 0.4 * e);
  });
  star.position.set(x, y, z);
  star.rotation.y = 0;
  g.play('chime');
  await pause(700);
  rising = false;
  if (!UI.sheetOpen() && !solved(g, 7)) takeStar(g, turnPage);
}

export const seven = {
  data: CH7,
  pointers: ['diary', 'airmail', 'dictionary', 'board'],

  enter(g) {
    header(CH7);
    g.repaint('diaryL', (ctx, w, h) => notebookPage(ctx, w, h, CH7.pages.left, 'L'));
    g.repaint('diaryR', (ctx, w, h) => {
      notebookPage(ctx, w, h, CH7.pages.right, 'R', false);
      flightDoodle(ctx);
    });
    paintBoard(g);
    setLid(g, 1);
  },

  diary(g, { turnPage }) {
    diary(CH7, { onClose: () => g.invalidate(), next: solved(g, 7) ? CH7.done.next : null, onNext: turnPage });
  },

  box: {
    action: () => null,
    caption: () => CH1.boxEmpty,
  },

  board: {
    action: () => null,
    caption: (g) => (g.state.dictDone ? CH7.board.done : CH7.board.look),
  },

  airmail: { act: readMemo },
  dictionary: { act: openBook },
};

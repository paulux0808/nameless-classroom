// The last page: not another fragment but the end of the will. Eight lines of the
// professor's story wait for the eight stars; their letters, read down, are the
// name the will asked someone to call.
import * as UI from '../../common/ui.js';
import { CH1, CH8, CH9 } from '../story.js';
import { notebookPage, lastDoodle, finaleBoard } from '../art.js';
import { diary } from '../widgets.js';
import { assemble, named } from '../final.js';
import { header } from './common.js';
import { setLid } from './one.js';

export const isNamed = (g) => named(g.state.placed);
const paintBoard = (g) => g.repaint('board', (ctx, w, h) => finaleBoard(ctx, w, h, { done: isNamed(g) }));

function finish(g) {
  g.play('chime');
  paintBoard(g);
  UI.done(CH9.done, { onAgain: g.restart, extra: UI.button(CH9.done.record, 'quiet record', () => { UI.closeSheet(); g.openRecord(); }) });
}

function openPage(g) {
  g.play('page');
  assemble({
    text: CH9.name,
    placed: g.state.placed,
    play: g.play,
    onPlace: (placed) => { g.state.placed = placed; g.save(); },
    onNamed: () => { paintBoard(g); g.updateBars(); },
    onCall: () => finish(g),
    onClose: () => { g.invalidate(); g.placeMarkers(); },
  });
  g.placeMarkers();
}

export const nine = {
  data: CH9,
  pointers: ['diary', 'board'],

  enter(g) {
    header(CH9);
    g.repaint('diaryL', (ctx, w, h) => notebookPage(ctx, w, h, CH9.pages.left, 'L'));
    g.repaint('diaryR', (ctx, w, h) => {
      notebookPage(ctx, w, h, CH9.pages.right, 'R', false);
      lastDoodle(ctx);
    });
    paintBoard(g);
    setLid(g, 1);
  },

  diary(g) {
    diary(CH9, { onClose: () => g.invalidate(), next: CH9.open, onNext: () => openPage(g) });
  },

  box: {
    action: () => null,
    caption: () => CH1.boxEmpty,
  },

  board: {
    action: () => null,
    caption: (g) => (isNamed(g) ? CH9.board.done : CH9.board.look),
  },

  teacher: {
    action: () => null,
    caption: () => CH8.computer.done,
  },
};

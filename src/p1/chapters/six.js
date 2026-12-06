// Sixth fragment: the new book. The computer on the teacher's desk comes on at
// last with the manuscript; the figures replace the equations, one equation
// stays, the title gets a better word, and the printed book appears.
import * as UI from '../../common/ui.js';
import { CH1, CH6 } from '../story.js';
import { notebookPage, halveDoodle, bookBoard, manuscriptScreen } from '../art.js';
import { diary, slip } from '../widgets.js';
import { manuscript } from '../book.js';
import { solved, header, giveStar, pause } from './common.js';
import { setLid } from './one.js';

const paintBoard = (g) => g.repaint('board', (ctx, w, h) => bookBoard(ctx, w, h, { done: g.state.published }));

export function readEditor(g) {
  g.play('page');
  slip({ title: CH6.editor.title, lines: CH6.editor.lines, sign: CH6.editor.sign, list: true }, { onClose: () => g.invalidate() });
  g.state.editor = true;
  g.save();
  g.placeMarkers();
}

function openManuscript(g, turnPage) {
  manuscript({
    text: CH6.book,
    draft: g.state.draft,
    start: g.state.sent ? 'cover' : 'pages',
    word: g.state.word,
    editorRead: () => g.state.editor,
    play: g.play,
    onDraft: (draft) => { g.state.draft = draft; g.save(); },
    onAccepted: () => { g.state.sent = true; g.save(); },
    onWord: (word) => { g.state.word = word; g.save(); },
    onPublish: () => {
      g.state.published = true;
      g.save();
      paintBoard(g);
      printBook(g, turnPage);
    },
    onClose: () => { g.invalidate(); g.placeMarkers(); },
  });
  g.placeMarkers();
}

const takeStar = (g, turnPage) => giveStar(g, CH6, {
  onTaken: () => { g.world.groups.bookStar.visible = false; },
  done: { onNext: turnPage },
});

let printing = false;

/** The new book comes down onto the desk, its star bookmark with it. */
async function printBook(g, turnPage) {
  if (printing || solved(g, 6)) return;
  printing = true;
  g.updateBars();
  if (g.view !== 'teacher') await g.go('teacher');
  const { newBook: book, bookStar: star } = g.world.groups;
  const drop = (group, t) => group.position.set(group.userData.pivot[0], group.userData.pivot[1] + 0.22 * (1 - t) ** 2, group.userData.pivot[2]);
  drop(book, 0);
  drop(star, 0);
  book.visible = star.visible = true;
  g.play('open');
  await g.animate(700, (t) => { drop(book, t); drop(star, t); });
  g.play('stamp');
  await pause(900);
  printing = false;
  g.updateBars();
  if (!UI.sheetOpen() && !solved(g, 6)) takeStar(g, turnPage);
}

export const six = {
  data: CH6,
  pointers: ['diary', 'editorNote', 'teacher', 'board'],

  enter(g) {
    header(CH6);
    g.repaint('diaryL', (ctx, w, h) => notebookPage(ctx, w, h, CH6.pages.left, 'L'));
    g.repaint('diaryR', (ctx, w, h) => {
      notebookPage(ctx, w, h, CH6.pages.right, 'R', false);
      halveDoodle(ctx);
    });
    g.repaint('screen', (ctx, w, h) => manuscriptScreen(ctx, w, h, CH6.screen));
    paintBoard(g);
    setLid(g, 1);
  },

  diary(g, { turnPage }) {
    diary(CH6, { onClose: () => g.invalidate(), next: solved(g, 6) ? CH6.done.next : null, onNext: turnPage });
  },

  box: {
    action: () => null,
    caption: () => CH1.boxEmpty,
  },

  board: {
    action: () => null,
    caption: (g) => (g.state.published ? CH6.board.done : CH6.board.look),
  },

  editorNote: { act: readEditor },

  teacher: {
    action: (g) => {
      if (!g.state.published) return CH6.computer.action;
      return solved(g, 6) || printing ? null : CH6.computer.pick;
    },
    caption: (g) => {
      if (!g.state.published) return CH6.computer.look;
      if (printing) return CH6.computer.busy;
      return solved(g, 6) ? CH6.computer.done : '';
    },
    act: (g, { turnPage }) => {
      if (!g.state.published) openManuscript(g, turnPage);
      else if (!solved(g, 6)) printBook(g, turnPage);
    },
  },
};

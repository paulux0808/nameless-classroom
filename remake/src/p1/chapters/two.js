// Second fragment: nicknames. Five notes on five desks, a seating chart on the
// board, and one name tag left over for the writer himself.
import * as UI from '../../common/ui.js';
import { TEXT, SCIENTISTS, CH1, CH2, checkSeats } from '../story.js';
import { notebookPage, childPage, seatingBoard } from '../art.js';
import { childDiary, slip, seatingChart } from '../widgets.js';
import { solved, header, giveStar, pause } from './common.js';
import { setLid } from './one.js';

export const FRIENDS = CH2.seats.filter((s) => s.id !== 'me');

const paintChart = (g, stamp = g.state.stamped ? 1 : 0) =>
  g.repaint('board', (ctx, w, h) => seatingBoard(ctx, w, h, { seats: g.state.seats, stamp }));

function openChart(g, turnPage) {
  seatingChart({
    text: CH2.chart,
    seats: g.state.seats,
    order: CH2.seats,
    cards: SCIENTISTS,
    notes: CH2.notes,
    read: g.state.notes,
    onChange: (seats) => { g.state.seats = seats; g.play('dial'); g.save(); },
    onClose: () => paintChart(g),
    onCheck: (seats) => {
      if (checkSeats(seats)) {
        UI.closeSheet();
        stamp(g, turnPage);
        return '';
      }
      g.play('deny');
      return FRIENDS.some((f) => !g.state.notes[f.id]) ? CH2.chart.unread : CH2.chart.wrong;
    },
  });
  g.placeMarkers();
}

/** The teacher's stamp comes down on the chart, then the star is handed over. */
async function stamp(g, turnPage) {
  if (g.view !== 'board') await g.go('board');
  await pause(380);
  paintChart(g, 0.4);
  g.play('stamp');
  await pause(120);
  g.state.stamped = true;
  g.save();
  paintChart(g);
  g.updateBars();
  await pause(1000);
  if (!UI.sheetOpen() && !solved(g, 2)) takeStar(g, turnPage);
}

const takeStar = (g, turnPage) => giveStar(g, CH2, { done: { onNext: turnPage } });

export function readNote(g, friend) {
  g.play('page');
  slip({ title: CH2.noteTitle(friend.name), lines: CH2.notes[friend.id], sign: friend.name }, { onClose: () => g.invalidate() });
  g.state.notes = { ...g.state.notes, [friend.id]: true };
  g.save();
  g.placeMarkers();
}

export const two = {
  data: CH2,
  pointers: ['diary', 'frames', 'board', ...FRIENDS.map((f) => `note-${f.id}`)],

  enter(g) {
    header(CH2);
    g.repaint('diaryL', (ctx, w, h) => notebookPage(ctx, w, h, CH2.pages.left, 'L'));
    g.repaint('diaryR', childPage);
    paintChart(g);
    setLid(g, 1);
  },

  diary(g, { turnPage }) {
    childDiary(CH2, { onClose: () => g.invalidate(), next: solved(g, 2) ? CH2.done.next : null, onNext: turnPage });
  },

  box: {
    action: () => null,
    caption: () => CH1.boxEmpty,
  },

  board: {
    action: (g) => {
      if (!g.state.stamped) return CH2.boardAction;
      return solved(g, 2) ? null : CH1.actions.boxStar;
    },
    caption: (g) => (g.state.stamped ? CH2.boardStamped : CH2.boardLook),
    act: (g, { turnPage }) => {
      if (!g.state.stamped) openChart(g, turnPage);
      else if (!solved(g, 2)) takeStar(g, turnPage);
    },
  },
};

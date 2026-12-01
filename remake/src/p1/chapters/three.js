// Third fragment: the college eight. The weigh-in is on the board, the coach's
// notes lie on a front desk, and the model boat holds the plates to be hung.
// When every seat is right, the cox takes the boat out.
import * as UI from '../../common/ui.js';
import { CH1, CH3, CREW, BOAT_SEATS, FIXED_PLATES, checkCrew } from '../story.js';
import { notebookPage, boatDoodle, rosterBoard } from '../art.js';
import { diary, slip, crewBoard, weighIn } from '../widgets.js';
import { river } from '../river.js';
import { solved, header, giveStar, pause } from './common.js';
import { setLid } from './one.js';

function openCrew(g) {
  crewBoard({
    text: CH3.lineup,
    seats: BOAT_SEATS,
    crew: CREW,
    fixed: FIXED_PLATES,
    saved: g.state.crew,
    coach: CH3.coach,
    coachRead: g.state.coach,
    onChange: (crew) => { g.state.crew = crew; g.play('dial'); g.save(); },
    onClose: () => g.invalidate(),
    onCheck: (crew) => {
      if (checkCrew(crew)) {
        UI.closeSheet();
        board(g);
        return '';
      }
      g.play('deny');
      return g.state.coach ? CH3.lineup.wrong : CH3.lineup.unread;
    },
  });
  g.placeMarkers();
}

/** The crew takes its seats in the model. */
async function board(g) {
  g.state.crewSet = true;
  g.save();
  if (g.view !== 'boat') await g.go('boat');
  await pause(260);
  g.world.groups.crew.visible = true;
  g.play('chime');
  g.updateBars();
  g.invalidate();
}

function row(g, turnPage) {
  river({
    text: CH3.river,
    play: g.play,
    onClose: () => { g.invalidate(); g.placeMarkers(); },
    onFinish: () => {
      g.state.raced = true;
      g.save();
      g.updateBars();
      if (!solved(g, 3)) takeStar(g, turnPage);
    },
  });
  g.placeMarkers();
}

const takeStar = (g, turnPage) => giveStar(g, CH3, { done: { onNext: turnPage } });

export function readCoach(g) {
  g.play('page');
  slip({ title: CH3.coach.title, lines: CH3.coach.lines, sign: CH3.coach.sign, list: true }, { onClose: () => g.invalidate() });
  g.state.coach = true;
  g.save();
  g.placeMarkers();
}

export const three = {
  data: CH3,
  pointers: ['diary', 'board', 'clipboard', 'boat'],

  enter(g) {
    header(CH3);
    g.repaint('diaryL', (ctx, w, h) => notebookPage(ctx, w, h, CH3.pages.left, 'L'));
    g.repaint('diaryR', (ctx, w, h) => {
      notebookPage(ctx, w, h, CH3.pages.right, 'R', false);
      boatDoodle(ctx);
    });
    g.repaint('board', rosterBoard);
    setLid(g, 1);
  },

  diary(g, { turnPage }) {
    diary(CH3, { onClose: () => g.invalidate(), next: solved(g, 3) ? CH3.done.next : null, onNext: turnPage });
  },

  box: {
    action: () => null,
    caption: () => CH1.boxEmpty,
  },

  board: {
    action: () => CH3.weigh.action,
    caption: () => CH3.boardLook,
    act: (g) => {
      g.play('page');
      weighIn({ text: CH3.weigh, crew: CREW }, { onClose: () => g.invalidate() });
    },
  },

  boat: {
    action: (g) => {
      if (!g.state.crewSet) return CH3.boat.action;
      if (!g.state.raced) return CH3.boat.go;
      return solved(g, 3) ? null : CH1.actions.boxStar;
    },
    caption: (g) => {
      if (!g.state.crewSet) return CH3.boat.look;
      return g.state.raced ? CH3.boat.done : CH3.boat.ready;
    },
    act: (g, { turnPage }) => {
      if (!g.state.crewSet) openCrew(g);
      else if (!g.state.raced) row(g, turnPage);
      else if (!solved(g, 3)) takeStar(g, turnPage);
    },
  },
};

// Fifth fragment: the strange map. The priest's flat map on a front desk seems to
// have edges; the globe on the teacher's desk has none. Seven legs walked on the
// globe spell the answer, and a star drops from under its south pole.
import * as UI from '../../common/ui.js';
import { CH1, CH5, LEGS } from '../story.js';
import { notebookPage, edgeDoodle, globeBoard } from '../art.js';
import { diary } from '../widgets.js';
import { priestMap, priestWalk, walkTrail } from '../globe.js';
import { solved, header, giveStar, pause } from './common.js';
import { setLid } from './one.js';

const arrived = (g) => g.state.walked >= LEGS.length;
const paintBoard = (g) => g.repaint('board', (ctx, w, h) => globeBoard(ctx, w, h, { done: arrived(g) }));

function readPaper(g) {
  g.play('page');
  priestMap({ text: CH5.walk, note: CH5.note }, { trail: walkTrail(g.state.walked), onClose: () => g.invalidate() });
  g.state.priest = true;
  g.save();
  g.placeMarkers();
}

function openWalk(g, turnPage) {
  priestWalk({
    text: CH5.walk,
    note: CH5.note,
    done: g.state.walked,
    play: g.play,
    onStep: (n) => {
      g.state.walked = n;
      g.save();
      if (arrived(g)) {
        paintBoard(g);
        g.updateBars();
      }
    },
    onNext: () => dropStar(g, turnPage),
    onClose: () => { g.invalidate(); g.placeMarkers(); },
  });
  g.placeMarkers();
}

const takeStar = (g, turnPage) => giveStar(g, CH5, {
  onTaken: () => { g.world.groups.globeStar.visible = false; },
  done: { onNext: turnPage, onAgain: g.restart },
});

let falling = false;

/** The globe turns once more on its own and lets go of the star. */
async function dropStar(g, turnPage) {
  if (falling || solved(g, 5)) return;
  falling = true;
  g.updateBars();
  if (g.view !== 'teacher') await g.go('teacher');
  const { globeBall: ball, globeStar: star } = g.world.groups;
  const { axisX, axisZ } = ball.userData;
  const axis = axisZ.clone().cross(axisX).normalize();
  const rest = star.userData.pivot;
  const from = [4.72, 1.0, 0.46];
  const place = (t) => star.position.set(
    from[0] + (rest[0] - from[0]) * t,
    from[1] + (rest[1] - from[1]) * t * t,
    from[2] + (rest[2] - from[2]) * t,
  );
  star.visible = false;
  g.play('dial');
  await g.animate(1100, (t) => ball.quaternion.setFromAxisAngle(axis, (1 - (1 - t) ** 3) * Math.PI * 4));
  ball.quaternion.identity();
  place(0);
  star.visible = true;
  await g.animate(560, place);
  g.play('chime');
  await pause(650);
  falling = false;
  g.updateBars();
  if (!UI.sheetOpen() && !solved(g, 5)) takeStar(g, turnPage);
}

export const five = {
  data: CH5,
  pointers: ['diary', 'priestMap', 'teacher', 'board'],

  enter(g) {
    header(CH5);
    g.repaint('diaryL', (ctx, w, h) => notebookPage(ctx, w, h, CH5.pages.left, 'L'));
    g.repaint('diaryR', (ctx, w, h) => {
      notebookPage(ctx, w, h, CH5.pages.right, 'R', false);
      edgeDoodle(ctx);
    });
    paintBoard(g);
    setLid(g, 1);
  },

  diary(g, { turnPage }) {
    diary(CH5, { onClose: () => g.invalidate(), next: solved(g, 5) ? CH5.done.next : null, onNext: turnPage });
  },

  box: {
    action: () => null,
    caption: () => CH1.boxEmpty,
  },

  board: {
    action: () => null,
    caption: (g) => (arrived(g) ? CH5.boardDone : CH5.board),
  },

  priestMap: { act: readPaper },

  teacher: {
    action: (g) => {
      if (!arrived(g)) return CH5.globe.action;
      return solved(g, 5) || falling ? null : CH5.globe.pick;
    },
    caption: (g) => {
      if (!arrived(g)) return CH5.globe.look;
      return solved(g, 5) ? CH5.globe.done : CH5.globe.arrived;
    },
    act: (g, { turnPage }) => {
      if (!g.state.priest) { g.play('deny'); UI.toast(CH5.walk.unread); return; }
      if (!arrived(g)) openWalk(g, turnPage);
      else if (!solved(g, 5)) dropStar(g, turnPage);
    },
  },
};

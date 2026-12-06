// Fourth fragment: one point. The telescope shows how fast five galaxies are
// leaving, the sky chart on the board winds time back until they all meet, and a
// dotted balloon on a desk says the same thing without words.
import * as UI from '../../common/ui.js';
import { CH1, CH4 } from '../story.js';
import { notebookPage, collapseDoodle, skyBoard } from '../art.js';
import { diary } from '../widgets.js';
import { spectroscope, rewind } from '../sky.js';
import { solved, header, giveStar, pause } from './common.js';
import { setLid } from './one.js';

const paintBoard = (g) => g.repaint('board', (ctx, w, h) => skyBoard(ctx, w, h, { done: g.state.rewound }));

const takeStar = (g, turnPage) => giveStar(g, CH4, { done: { onNext: turnPage, onAgain: g.restart } });

function openScope(g) {
  spectroscope({
    text: CH4.scope,
    seen: g.state.sky,
    onSee: (id) => {
      g.play('dial');
      if (g.state.sky[id]) return;
      g.state.sky[id] = true;
      g.save();
    },
    onClose: () => { g.invalidate(); g.placeMarkers(); },
  });
  g.placeMarkers();
}

function openRewind(g, turnPage) {
  rewind({
    text: CH4.rewind,
    speeds: g.state.speeds,
    seen: g.state.sky,
    play: g.play,
    onChange: (speeds) => { g.state.speeds = speeds; g.save(); },
    onWin: () => {
      g.state.rewound = true;
      g.save();
      paintBoard(g);
      g.updateBars();
    },
    onNext: () => takeStar(g, turnPage),
    onClose: () => { g.invalidate(); g.placeMarkers(); },
  });
  g.placeMarkers();
}

let breathing = false;

/** Let the air out and the dots crowd together, then blow it up again. */
async function deflate(g) {
  if (breathing) return;
  breathing = true;
  const skin = g.world.groups.balloon;
  const ease = (t) => t * t * (3 - 2 * t);
  g.play('splash');
  await g.animate(900, (t) => skin.scale.setScalar(1 - 0.55 * ease(t)));
  UI.toast(CH4.balloon.toast);
  await pause(1500);
  await g.animate(800, (t) => skin.scale.setScalar(0.45 + 0.55 * ease(t)));
  breathing = false;
}

export const four = {
  data: CH4,
  pointers: ['diary', 'telescope', 'board', 'balloon'],

  enter(g) {
    header(CH4);
    g.repaint('diaryL', (ctx, w, h) => notebookPage(ctx, w, h, CH4.pages.left, 'L'));
    g.repaint('diaryR', (ctx, w, h) => {
      notebookPage(ctx, w, h, CH4.pages.right, 'R', false);
      collapseDoodle(ctx);
    });
    paintBoard(g);
    setLid(g, 1);
  },

  diary(g, { turnPage }) {
    diary(CH4, { onClose: () => g.invalidate(), next: solved(g, 4) ? CH4.done.next : null, onNext: turnPage });
  },

  box: {
    action: () => null,
    caption: () => CH1.boxEmpty,
  },

  telescope: {
    action: () => CH4.scope.action,
    caption: () => CH4.scope.look,
    act: openScope,
  },

  board: {
    action: (g) => {
      if (solved(g, 4)) return null;
      return g.state.rewound ? CH1.actions.boxStar : CH4.board.action;
    },
    caption: (g) => (g.state.rewound ? CH4.board.done : CH4.board.look),
    act: (g, { turnPage }) => {
      if (!g.state.rewound) openRewind(g, turnPage);
      else if (!solved(g, 4)) takeStar(g, turnPage);
    },
  },

  balloon: { action: () => CH4.balloon.action, act: deflate },
};

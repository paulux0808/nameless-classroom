// Eighth fragment: after the breathing tube there was no voice. The computer on
// the teacher's desk becomes the machine that speaks with one signal; the
// technician's sheet explains how it lights the keys, and calling for help
// before the breath runs out brings the first-aid case, and the star inside it.
import * as UI from '../../common/ui.js';
import { CH1, CH8 } from '../story.js';
import { notebookPage, smileDoodle, speechBoard, speechScreen } from '../art.js';
import { diary, slip } from '../widgets.js';
import { speaker } from '../scan.js';
import { solved, header, giveStar, pause } from './common.js';
import { setLid } from './one.js';

const paintBoard = (g) => g.repaint('board', (ctx, w, h) => speechBoard(ctx, w, h, { done: g.state.helped }));
const paintScreen = (g) => g.repaint('screen', (ctx, w, h) => speechScreen(ctx, w, h, { said: g.state.helped }));

export function setKit(g, amount) {
  const lid = g.world.groups.kitLid;
  lid.quaternion.setFromAxisAngle(lid.userData.axisX, -1.95 * amount);
}

export function readManual(g) {
  g.play('page');
  slip({ title: CH8.manual.title, lines: CH8.manual.lines, sign: CH8.manual.sign, list: true, kind: 'manual' }, { onClose: () => g.invalidate() });
  g.state.manual = true;
  g.save();
  g.placeMarkers();
}

function openMachine(g, turnPage) {
  if (!g.state.manual) { g.play('deny'); UI.toast(CH8.computer.manual, 3600); return; }
  speaker({
    text: CH8.scan,
    play: g.play,
    onSolved: () => {
      g.state.helped = true;
      g.save();
      paintBoard(g);
      paintScreen(g);
      g.updateBars();
    },
    onClose: () => {
      g.invalidate();
      g.placeMarkers();
      if (g.state.helped && !solved(g, 8)) callKit(g, turnPage);
    },
  });
  g.placeMarkers();
}

const takeStar = (g, turnPage) => giveStar(g, CH8, {
  onTaken: () => { g.world.groups.kitStar.visible = false; },
  done: { onNext: turnPage },
});

let landing = false;

/** Someone comes: the case is set down, its lid swings up, and the star rises out of it. */
async function callKit(g, turnPage) {
  if (landing || solved(g, 8)) return;
  landing = true;
  g.updateBars();
  if (g.view !== 'teacher') await g.go('teacher');
  const { kit, kitLid: lid, kitStar: star } = g.world.groups;
  const parts = [kit, lid, star];
  const drop = (t) => parts.forEach((part) => {
    const [x, y, z] = part.userData.pivot;
    part.position.set(x, y + 0.2 * (1 - t) ** 2, z);
  });
  setKit(g, 0);
  star.visible = false;
  drop(0);
  kit.visible = lid.visible = true;
  UI.toast(CH8.heard, 4800);
  g.play('open');
  await g.animate(700, drop);
  g.play('stamp');
  await pause(600);
  const overshoot = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  g.play('open');
  await g.animate(850, (t) => setKit(g, overshoot(t)));
  const [x, y, z] = star.userData.pivot;
  star.visible = true;
  g.play('chime');
  await g.animate(800, (t) => {
    const e = 1 - (1 - t) ** 3;
    star.position.set(x, y - 0.03 * (1 - e) + 0.03 * Math.sin(e * Math.PI), z);
    star.rotation.y = (1 - e) * 2.4;
    star.scale.setScalar(0.6 + 0.4 * e);
  });
  star.position.set(x, y, z);
  star.rotation.y = 0;
  await pause(700);
  landing = false;
  if (!UI.sheetOpen() && !solved(g, 8)) takeStar(g, turnPage);
}

export const eight = {
  data: CH8,
  pointers: ['diary', 'manual', 'teacher', 'board', 'kit'],

  enter(g) {
    header(CH8);
    g.repaint('diaryL', (ctx, w, h) => notebookPage(ctx, w, h, CH8.pages.left, 'L'));
    g.repaint('diaryR', (ctx, w, h) => {
      notebookPage(ctx, w, h, CH8.pages.right, 'R', false);
      smileDoodle(ctx);
    });
    paintScreen(g);
    paintBoard(g);
    setLid(g, 1);
    setKit(g, g.state.helped ? 1 : 0);
  },

  diary(g, { turnPage }) {
    diary(CH8, { onClose: () => g.invalidate(), next: solved(g, 8) ? CH8.done.next : null, onNext: turnPage });
  },

  box: {
    action: () => null,
    caption: () => CH1.boxEmpty,
  },

  board: {
    action: () => null,
    caption: (g) => (g.state.helped ? CH8.board.done : CH8.board.look),
  },

  manual: { act: readManual },

  kit: {
    act: (g, { turnPage }) => {
      if (g.state.helped && !solved(g, 8) && !landing) takeStar(g, turnPage);
    },
  },

  teacher: {
    action: (g) => (g.state.helped ? null : CH8.computer.action),
    caption: (g) => (g.state.helped ? CH8.computer.done : CH8.computer.look),
    act: (g, { turnPage }) => {
      if (!g.state.helped) openMachine(g, turnPage);
    },
  },
};

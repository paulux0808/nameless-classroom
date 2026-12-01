// Part 1: what each thing in the classroom does, and the first fragment's flow.
import * as UI from '../common/ui.js';
import { TEXT, SCIENTISTS, checkDate } from './story.js';
import { RECORD } from './record.js';
import { PAINTERS, dials as paintDials } from './art.js';
import { lock, eyepiece, cardZoom, diary } from './widgets.js';

function setLid(g, amount) {
  const lid = g.world.groups.lid;
  lid.quaternion.setFromAxisAngle(lid.userData.axisX, -1.95 * amount);
}

function setClock(g) {
  const now = new Date();
  const minutes = now.getMinutes() + now.getSeconds() / 60;
  const hours = (now.getHours() % 12) + minutes / 60;
  const turn = (group, fraction) => group.quaternion.setFromAxisAngle(group.userData.axisZ, -fraction * Math.PI * 2);
  turn(g.world.groups.handH, hours / 12);
  turn(g.world.groups.handM, minutes / 60);
  g.invalidate();
}

const repaintDials = (g) => g.repaint('dials', (ctx, w, h) => paintDials(ctx, w, h, g.state.digits));

function openLock(g) {
  lock({
    text: TEXT.lock,
    digits: g.state.digits,
    onChange: (digits) => { g.state.digits = digits; g.play('dial'); g.save(); },
    onClose: () => repaintDials(g),
    onSubmit: (digits) => {
      const result = checkDate(digits);
      if (result === 'open') {
        g.state.opened = true;
        g.state.read = true;
        g.save();
        UI.closeSheet();
        openBox(g);
        return '';
      }
      g.play('deny');
      if (!g.state.read) return TEXT.lock.noDiary;
      return result === 'deathDay' ? TEXT.lock.deathDay : TEXT.lock.wrong;
    },
  });
  g.placeMarkers();
}

async function openBox(g) {
  g.updateBars();
  g.play('open');
  const overshoot = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  await g.animate(850, (t) => setLid(g, overshoot(t)));
  g.play('chime');
  setTimeout(() => { if (!UI.sheetOpen() && !g.state.collected) showReward(g); }, 650);
}

function showReward(g) {
  UI.reward(TEXT.reward, () => {
    g.state.collected = true;
    g.save();
    g.refreshProgress();
    document.getElementById('progress').classList.add('earned');
    g.play('chime');
    g.updateBars();
    g.invalidate();
    setTimeout(() => UI.done(TEXT.done, { onAgain: g.restart, extra: g.recordButton() }), 1500);
  });
  g.placeMarkers();
}

// `from`: which views show this thing's pointer. `flat`: hangs on a wall.
// `pickIn`: which views it can be tapped in. Things without a view are used at once.
const things = {
  diary: {
    from: ['home'],
    action: () => TEXT.actions.diary,
    act: (g) => {
      g.play('page');
      diary(TEXT, () => { g.state.read = true; g.save(); g.invalidate(); });
    },
  },
  box: {
    from: ['home'],
    action: (g) => {
      if (!g.state.opened) return TEXT.actions.boxLocked;
      return g.state.collected ? null : TEXT.actions.boxStar;
    },
    caption: (g) => (g.state.opened ? TEXT.looks.boxOpen : TEXT.looks.box),
    act: (g) => {
      if (!g.state.opened) openLock(g);
      else if (!g.state.collected) showReward(g);
    },
  },
  telescope: {
    from: ['home'],
    action: () => TEXT.actions.telescope,
    act: (g) => { g.play('tap'); eyepiece({ text: TEXT.scope, onClose: g.invalidate }); },
  },
  frames: { from: ['home'], flat: true, offset: [0, 0, 0.02], pickIn: (view) => view !== 'frames' },
  board: { from: ['home'], flat: true, offset: [-0.75, 0, 0.02] },
  teacher: { from: ['home'], offset: [-0.1, 0.03, 0] },
  stars: { from: ['home'], flat: true },
  ...Object.fromEntries(SCIENTISTS.map((card) => [`sci-${card.id}`, {
    pickIn: (view) => view === 'frames',
    act: (g) => { g.play('page'); cardZoom(card, { onClose: g.invalidate }); },
  }])),
};

export const PART = {
  saveKey: 'nameless.p1.v1',
  text: TEXT,
  record: RECORD,
  painters: PAINTERS,
  things,
  background: '#cfdfea',
  cameraLimits: [[0.45, 0.6, 0.45], [6.15, 2.75, 5.95]],
  progress: {
    points: [[6, 20], [20, 8], [34, 17], [48, 6], [62, 19], [76, 11], [90, 22], [104, 9]],
    count: (state) => (state.collected ? 1 : 0),
    label: TEXT.progress,
  },
  blank: () => ({ read: false, opened: false, collected: false, digits: [0, 0, 0, 0, 0, 0, 0, 0] }),
  valid: (saved) => Array.isArray(saved.digits) && saved.digits.length === 8,
  setup(g) {
    setLid(g, g.state.opened ? 1 : 0);
    setClock(g);
    setInterval(() => { if (!document.hidden) setClock(g); }, 20000);
    repaintDials(g);
  },
  restart(g) {
    setLid(g, 0);
    repaintDials(g);
  },
};

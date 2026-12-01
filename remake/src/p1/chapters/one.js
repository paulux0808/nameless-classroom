// First fragment: the star-gazer, the glass slide, the frames and the date lock.
import * as UI from '../../common/ui.js';
import { TEXT, CH1, checkDate } from '../story.js';
import { PAINTERS, dials as paintDials } from '../art.js';
import { lock, diary } from '../widgets.js';
import { solved, header, giveStar } from './common.js';

export function setLid(g, amount) {
  const lid = g.world.groups.lid;
  lid.quaternion.setFromAxisAngle(lid.userData.axisX, -1.95 * amount);
}

const repaintDials = (g) => g.repaint('dials', (ctx, w, h) => paintDials(ctx, w, h, g.state.digits));

function openLock(g, turnPage) {
  lock({
    text: CH1.lock,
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
        openBox(g, turnPage);
        return '';
      }
      g.play('deny');
      if (!g.state.read) return CH1.lock.noDiary;
      return result === 'deathDay' ? CH1.lock.deathDay : CH1.lock.wrong;
    },
  });
  g.placeMarkers();
}

async function openBox(g, turnPage) {
  g.updateBars();
  g.play('open');
  const overshoot = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  await g.animate(850, (t) => setLid(g, overshoot(t)));
  g.play('chime');
  setTimeout(() => { if (!UI.sheetOpen() && !solved(g, 1)) takeStar(g, turnPage); }, 650);
}

function takeStar(g, turnPage) {
  giveStar(g, CH1, {
    onTaken: () => { g.world.groups.boxStar.visible = false; },
    done: { onNext: turnPage },
  });
}

export const one = {
  data: CH1,
  pointers: ['diary', 'box', 'telescope', 'frames', 'board', 'teacher', 'stars'],

  /** Dress the room for this fragment (also when coming back to it). */
  enter(g) {
    header(CH1);
    g.repaint('diaryL', PAINTERS.diaryL);
    g.repaint('diaryR', PAINTERS.diaryR);
    g.repaint('board', PAINTERS.board);
    setLid(g, g.state.opened ? 1 : 0);
    repaintDials(g);
  },

  diary(g, { turnPage }) {
    diary(CH1, {
      onClose: () => { g.state.read = true; g.save(); g.invalidate(); },
      next: solved(g, 1) ? CH1.done.next : null,
      onNext: turnPage,
    });
  },

  box: {
    action: (g) => {
      if (!g.state.opened) return CH1.actions.boxLocked;
      return solved(g, 1) ? null : CH1.actions.boxStar;
    },
    caption: (g) => {
      if (!g.state.opened) return TEXT.looks.box;
      return solved(g, 1) ? CH1.boxEmpty : CH1.boxOpen;
    },
    act: (g, { turnPage }) => {
      if (!g.state.opened) openLock(g, turnPage);
      else if (!solved(g, 1)) takeStar(g, turnPage);
    },
  },

  board: {
    action: () => null,
    caption: () => TEXT.looks.board,
  },
};

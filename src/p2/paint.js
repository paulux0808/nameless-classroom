// Pictures the game redraws while it runs: the pins on the office board and the clock in the bunker.
import { BATANG, DODUM } from '../common/draw.js';
import { PAINTERS } from './art.js';
import { PERSON_LABEL } from './story.js';
import { TYPEWRITER } from './type.js';

/** The office board with one pinned card for every report that has been approved. */
export function boardWithPins(done) {
  return (ctx, w, h) => {
    PAINTERS.officeBoard(ctx, w, h);
    const cols = 4, x0 = 540, y0 = 270, cw = 150, ch = 130, gap = 14;
    done.forEach((id, i) => {
      const x = x0 + (i % cols) * (cw + gap), y = y0 + Math.floor(i / cols) * (ch + gap);
      ctx.save();
      ctx.translate(x + cw / 2, y + ch / 2);
      ctx.rotate(((i * 37) % 11 - 5) * 0.012);
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(-cw / 2 + 4, -ch / 2 + 6, cw, ch);
      ctx.fillStyle = '#dfe6e2';
      ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
      ctx.fillStyle = '#1c2b33';
      ctx.font = `700 34px ${BATANG}`;
      ctx.textAlign = 'center';
      ctx.fillText(PERSON_LABEL[id], 0, 14);
      ctx.fillStyle = '#4b6a7a';
      ctx.font = `600 22px ${DODUM}`;
      ctx.fillText('승인', 0, 48);
      ctx.fillStyle = '#a8403a';
      ctx.beginPath();
      ctx.arc(0, -ch / 2 + 16, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  };
}

/** The bunker's clock: a label, large figures and the date. */
export function bunkerClock({ label = '예정', figures, lit = false }) {
  return (ctx, w, h) => {
    ctx.fillStyle = '#15191b';
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#d4d7c6';
    ctx.font = `700 70px ${BATANG}`;
    ctx.fillText(label, 60, 140);
    ctx.fillStyle = lit ? '#f1b8aa' : '#d8d5ab';
    ctx.textAlign = 'right';
    ctx.font = `700 220px ${TYPEWRITER}`;
    ctx.fillText(figures, w - 60, 360);
    ctx.fillStyle = 'rgba(233,217,166,0.5)';
    ctx.textAlign = 'left';
    ctx.font = `400 44px ${DODUM}`;
    ctx.fillText('1945년 7월 16일', 60, 450);
  };
}

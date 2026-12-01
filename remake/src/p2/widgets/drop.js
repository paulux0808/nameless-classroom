// Enrico: nine scraps of paper dropped as the blast wave passed. Measure how far each was carried,
// average them, and read the yield off the table.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve, css } from './kit.js';
import { HINTS } from '../story.js';

const SCRAPS = [
  { d: 2.1, a: -0.34 }, { d: 2.4, a: -0.2 }, { d: 2.6, a: -0.08 }, { d: 2.8, a: 0.04 }, { d: 2.5, a: 0.16 },
  { d: 2.3, a: 0.28 }, { d: 2.7, a: 0.4 }, { d: 2.4, a: -0.46 }, { d: 2.7, a: 0.52 },
];
const MEAN = 2.5;
const TABLE = [[1.0, 1], [1.5, 3], [2.0, 6], [2.5, 10], [3.0, 15], [3.5, 21]]; // metres carried → kilotons

export function openDrop({ onSolved, onClose }) {
  const measured = new Set();
  let guess = 2.0, row = -1, solved = false;

  const W = 640, H = 300, ox = 60, oy = 150, scale = 140; // pixels per metre
  const canvas = el('canvas', { class: 'dropview', width: W, height: H, 'aria-label': '종이 조각이 떨어진 자리' });
  const ctx = canvas.getContext('2d');
  const list = el('p', { class: 'readout tally' });
  const total = el('p', { class: 'sub small' });

  const stepper = el('div', { class: 'stepper' },
    el('span', {}, '평균 거리'),
    button('−', 'quiet step', () => { guess = Math.max(0.5, Math.round((guess - 0.1) * 10) / 10); play('dial'); paintMean(); }),
    el('b', { class: 'big' }),
    button('+', 'quiet step', () => { guess = Math.min(4.5, Math.round((guess + 0.1) * 10) / 10); play('dial'); paintMean(); }));
  const meanText = stepper.querySelector('b');
  const mean = el('div', { class: 'meanbox', hidden: true }, total, stepper);

  const rowButtons = TABLE.map(([m, kt], i) => {
    const b = el('button', { type: 'button', class: 'band' }, el('span', {}, `${m.toFixed(1)}m`), el('b', {}, `${kt}킬로톤`));
    b.addEventListener('click', () => { if (solved) return; row = i; play('dial'); paintTable(); });
    return b;
  });
  const tableBox = el('div', { class: 'bands', hidden: true }, el('p', { class: 'sub small' }, '평균이 맞으면 표에서 위력을 고르세요.'), el('div', { class: 'bandlist' }, rowButtons));
  const read = button('이 값으로 보고', 'primary', () => submit());
  read.hidden = true;

  const ui = tool({
    kicker: '시험장 벙커 · 엔리코', title: '종이 조각의 거리',
    sub: '십자(+)가 종이를 떨어뜨린 자리예요. 조각을 눌러 낙하점에서 얼마나 밀려갔는지 재세요.',
    body: [canvas, list, mean, tableBox, read],
    hints: HINTS.enrico, cls: 'dropbox', onClose,
  });

  function paint() {
    ctx.fillStyle = '#0a1319';
    ctx.fillRect(0, 0, W, H);
    // the ground, in metre rings round the drop point
    ctx.strokeStyle = 'rgba(159,195,214,0.16)';
    ctx.fillStyle = '#7f9aa8';
    ctx.font = '600 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 1.5;
    for (let m = 1; m <= 4; m++) {
      ctx.beginPath();
      ctx.arc(ox, oy, m * scale, -1.3, 1.3);
      ctx.stroke();
      ctx.fillText(`${m}m`, ox + m * scale, oy + 150 - 8 > H ? H - 6 : H - 8);
    }
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(W, oy); ctx.setLineDash([6, 8]); ctx.stroke(); ctx.setLineDash([]);
    // the way the blast ran
    ctx.fillStyle = 'rgba(159,195,214,0.55)';
    ctx.font = '600 18px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('충격파 →', ox + 14, 28);
    // the drop point
    ctx.strokeStyle = '#e8eef0';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ox - 12, oy); ctx.lineTo(ox + 12, oy); ctx.moveTo(ox, oy - 12); ctx.lineTo(ox, oy + 12); ctx.stroke();
    SCRAPS.forEach((s, i) => {
      const x = ox + Math.cos(s.a) * s.d * scale, y = oy + Math.sin(s.a) * s.d * scale;
      const seen = measured.has(i);
      if (seen) {
        ctx.strokeStyle = 'rgba(159,195,214,0.7)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 5]);
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(x, y); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(s.a * 3 + i);
      ctx.fillStyle = seen ? '#9fc3d6' : '#e8eef0';
      ctx.fillRect(-11, -6, 22, 12);
      ctx.restore();
      if (seen) {
        ctx.fillStyle = '#e8eef0';
        ctx.font = '700 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.d.toFixed(1), x, y - 16);
      }
    });
  }

  function refresh() {
    paint();
    const done = measured.size === SCRAPS.length;
    const values = [...measured].map((i) => SCRAPS[i].d);
    const sum = values.reduce((a, b) => a + b, 0);
    list.textContent = `잰 조각 ${measured.size} / ${SCRAPS.length}`;
    mean.hidden = !done;
    tableBox.hidden = !done;
    read.hidden = !done;
    if (done) {
      total.textContent = `합계 ${sum.toFixed(1)}m ÷ ${SCRAPS.length}개`;
      paintMean();
      paintTable();
    }
  }
  const paintMean = () => { meanText.textContent = `${guess.toFixed(1)} m`; };
  const paintTable = () => rowButtons.forEach((b, i) => b.classList.toggle('on', i === row));

  canvas.addEventListener('click', (e) => {
    if (solved) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W, y = ((e.clientY - rect.top) / rect.height) * H;
    let best = -1, bestD = 34;
    SCRAPS.forEach((s, i) => {
      const d = Math.hypot(ox + Math.cos(s.a) * s.d * scale - x, oy + Math.sin(s.a) * s.d * scale - y);
      if (d < bestD) { best = i; bestD = d; }
    });
    if (best < 0) return;
    if (!measured.has(best)) { measured.add(best); play('tick'); refresh(); }
  });

  function submit() {
    if (solved) return;
    if (Math.abs(guess - MEAN) > 0.051) {
      play('deny');
      ui.shake();
      ui.say(`평균이 달라요. 합계를 개수로 나눈 값을 맞추세요.`, 'bad');
      return;
    }
    if (row < 0) { play('deny'); ui.say('표에서 위력을 하나 고르세요.', 'bad'); return; }
    if (TABLE[row][0] !== MEAN) {
      play('deny');
      ui.shake();
      ui.say(`평균 ${MEAN.toFixed(1)}m 줄을 골라야 해요.`, 'bad');
      return;
    }
    solved = true;
    play('stamp');
    ui.say(`평균 ${MEAN.toFixed(1)}m, 표로는 약 10킬로톤. 정밀하지 않아도 자릿수는 맞아요.`, 'good');
    read.replaceWith(approve('어림 보고', () => { closeSheet(); onSolved(); }));
    canvas.style.setProperty('pointer-events', 'none');
  }

  refresh();
}

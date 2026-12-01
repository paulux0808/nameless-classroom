// Hans: a table of heat gained and heat lost as the temperature doubles; one entry has a slipped decimal.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve, group } from './kit.js';
import { HINTS } from '../story.js';

const TEMPS = [1, 2, 4, 8, 16, 32];
const GAIN = TEMPS.map((_, i) => 3 * 3 ** i);        // x3 at every doubling
const LOSS = TEMPS.map((_, i) => 4 * 16 ** i);       // radiation: x16 (the fourth power of 2)
const SLIPPED = 1;                                   // row index of the slipped entry
const WHEEL = [0.64, 6.4, 64, 640, 6400];            // what tapping the cell steps through

export function openLedger({ onSolved, onClose }) {
  const loss = LOSS.slice();
  loss[SLIPPED] = 6.4;
  let ratios = false, solved = false;

  const fmt = (v) => (v < 10 ? String(v) : group(v));
  const cells = [];
  const rows = TEMPS.map((t, i) => {
    const gain = el('td', { class: 'num' }, fmt(GAIN[i]));
    const mark = el('td', { class: 'flag' });
    const cell = el('button', { type: 'button', class: 'cell', 'aria-label': `온도 ${t}의 손실` });
    cell.addEventListener('click', () => nudge(i));
    const lossTd = el('td', { class: 'num' }, cell);
    const gap = el('td', { class: 'ratio' });
    cells.push({ cell, mark, gap, gainTd: gain, row: null });
    const tr = el('tr', {}, el('th', { scope: 'row' }, `T = ${t}`), gain, lossTd, gap, mark);
    cells[i].row = tr;
    return tr;
  });
  const head = el('tr', {}, el('th', {}, '온도'), el('th', {}, '얻는 열'), el('th', {}, '잃는 열'), el('th', { class: 'ratio' }, '배율'), el('th', {}, ''));
  const table = el('table', { class: 'ledger' }, el('thead', {}, head), el('tbody', {}, rows));
  const toggle = button('배율 보기', 'quiet small', () => {
    ratios = !ratios;
    toggle.textContent = ratios ? '배율 숨기기' : '배율 보기';
    play('page');
    paint();
  });

  const ui = tool({
    kicker: '이론부 · 한스', title: '대기 점화 점검표',
    sub: '온도가 두 배가 될 때마다의 열 수지예요. 잃는 열이 언제나 더 크면, 불은 번지지 않아요.',
    body: [table, el('div', { class: 'row' }, toggle),
      el('p', { class: 'sub small' }, '잃는 열 칸을 누르면 소수점이 한 칸씩 움직여요.')],
    hints: HINTS.hans, cls: 'ledgerbox', onClose,
  });

  function nudge(i) {
    if (solved) return;
    const at = WHEEL.indexOf(loss[i]);
    // only a slipped decimal can be turned; the other cells are printed
    if (at < 0) { play('deny'); ui.say('이 칸은 기계가 찍은 값이에요. 소수점이 밀린 칸만 손볼 수 있어요.', 'bad'); return; }
    loss[i] = WHEEL[(at + 1) % WHEEL.length];
    play('dial');
    paint();
  }

  function paint() {
    let flipped = 0, off = 0;
    table.classList.toggle('showratio', ratios);
    TEMPS.forEach((_, i) => {
      const c = cells[i];
      c.cell.textContent = fmt(loss[i]);
      const turnable = WHEEL.includes(loss[i]);
      c.cell.classList.toggle('turn', turnable);
      const over = GAIN[i] > loss[i];
      c.mark.textContent = over ? '이득 > 손실' : '';
      c.row.classList.toggle('alert', over);
      if (over) flipped++;
      if (i > 0) {
        const g = GAIN[i] / GAIN[i - 1], l = loss[i] / loss[i - 1];
        c.gap.textContent = `×${g} · ×${Number.isInteger(l) ? l : l.toFixed(1)}`;
        c.gap.classList.toggle('odd', l !== 16);
        if (l !== 16) off++;
      } else {
        c.gap.textContent = '';
      }
    });
    if (!off && !flipped && !solved) finish();
    else if (!solved) ui.say(flipped ? '이득이 손실을 앞서는 칸이 있어요. 표를 다시 보세요.' : '손실의 배율이 칸마다 달라요.');
  }

  function finish() {
    solved = true;
    play('stamp');
    ui.say('모든 온도에서 손실이 이득보다 커요. 소수점이 밀린 한 칸이 겁을 줬을 뿐이에요.', 'good');
    ui.panel.querySelector('.row').replaceWith(approve('점검표 승인', () => { closeSheet(); onSolved(); }));
  }

  paint();
}

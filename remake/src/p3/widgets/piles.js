// Letter II (Dirichlet): two piles of terms, +1, +1/3, +1/5, ... and -1/2, -1/4, -1/6, ... Take from the top of either one.
// Taken in the order 1, -1/2, 1/3, -1/4, ... the total settles on 0.693; taken in another order it settles elsewhere.
// With p from the first pile for every q from the second, the total settles on ln 2 + (1/2) ln (p/q): 3 and 1 gives 1.24.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve, css } from '../../p2/widgets/kit.js';
import { HINTS } from '../story.js';

export const TARGET = 1.25;
export const BAND = 0.02;
export const LIMIT = 600;       // takes allowed in all
const NEED = 60;                // takes before the total counts as settled
const SHOW = 300;               // takes the picture is wide enough for

export const plus = (k) => 1 / (2 * k + 1);     // k = 0, 1, 2 ...
export const minus = (k) => -1 / (2 * k + 2);
export const limitOf = (p, q) => Math.LOG2E ** -1 + 0.5 * Math.log(p / q); // ln 2 + (1/2) ln(p/q)

/** The state of a run, as a plain object so it can be tested without a page. */
export function start() {
  return { p: 0, q: 0, sum: 0, trail: [0] };
}
export function take(s, which) {
  if (s.trail.length - 1 >= LIMIT) return false;
  if (which === '+') { s.sum += plus(s.p); s.p += 1; } else { s.sum += minus(s.q); s.q += 1; }
  s.trail.push(s.sum);
  return true;
}
export function settled(s) {
  const n = s.trail.length - 1;
  if (n < NEED || Math.abs(s.sum - TARGET) > BAND) return false;
  return s.trail.slice(-6).every((v) => Math.abs(v - TARGET) <= 0.06);
}

const frac = (v) => `${v < 0 ? '−' : '+'}1/${Math.round(1 / Math.abs(v))}`;

export function openPiles({ onSolved, onClose }) {
  const s = start();
  let ps = 3, qs = 1, busy = false, solved = false;

  const W = 640, H = 300, L = 46, R = 628, T = 18, B = 268;
  const canvas = el('canvas', { width: W, height: H, 'aria-label': '꺼낸 돌의 합이 움직이는 그래프' });
  const ctx = canvas.getContext('2d');
  const yOf = (v) => B - ((v + 0.2) / 2.4) * (B - T);
  const xOf = (n) => L + (Math.min(n, SHOW) / SHOW) * (R - L);

  const readout = el('p', { class: 'sub readout' });
  const nextPlus = button('', 'take plus', () => doTake('+'));
  const nextMinus = button('', 'take minus', () => doTake('−'));
  const pText = el('b', {}, String(ps)), qText = el('b', {}, String(qs));
  const step = (which, delta) => () => {
    if (busy) return;
    if (which === 'p') ps = Math.max(0, Math.min(6, ps + delta)); else qs = Math.max(0, Math.min(6, qs + delta));
    if (ps + qs === 0) { if (which === 'p') ps = 1; else qs = 1; }
    pText.textContent = String(ps);
    qText.textContent = String(qs);
    play('dial');
  };
  const rule = el('div', { class: 'rule' },
    el('div', { class: 'line' }, el('span', {}, '플러스'), button('−', 'mini', step('p', -1)), pText, button('+', 'mini', step('p', 1)), el('span', {}, '개마다')),
    el('div', { class: 'line' }, el('span', {}, '마이너스'), button('−', 'mini', step('q', -1)), qText, button('+', 'mini', step('q', 1)), el('span', {}, '개씩 꺼내요')));
  const once = button('한 묶음', 'quiet small', () => run(1));
  const ten = button('열 묶음', 'quiet small', () => run(10));
  const far = button('300번까지 굴리기', 'primary small', () => run(Infinity));
  const reset = button('처음부터', 'quiet small', () => {
    if (busy || solved) return;
    s.p = s.q = 0; s.sum = 0; s.trail = [0];
    play('page');
    paint();
  });

  const ui = tool({
    kicker: '강의실 · 디리클레', title: '두 더미의 합',
    sub: '플러스 더미와 마이너스 더미에서 위에서부터만 꺼낼 수 있어요. 돌을 모두 쓰되, 차례를 정해 합을 1.25 부근에 맞춰 보세요.',
    body: [
      canvas, readout,
      el('div', { class: 'row takes' }, nextPlus, nextMinus),
      rule,
      el('div', { class: 'row wrap' }, once, ten, far, reset),
    ],
    hints: HINTS.dirichlet, cls: 'pilebox', onClose,
  });

  function paint() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0d1420';
    ctx.fillRect(0, 0, W, H);
    // the band to land in, the old sum, the axis
    ctx.fillStyle = 'rgba(159,224,196,0.2)';
    ctx.fillRect(L, yOf(TARGET + BAND), R - L, yOf(TARGET - BAND) - yOf(TARGET + BAND));
    ctx.strokeStyle = 'rgba(159,224,196,0.7)';
    ctx.beginPath(); ctx.moveTo(L, yOf(TARGET)); ctx.lineTo(R, yOf(TARGET)); ctx.stroke();
    ctx.setLineDash([3, 5]);
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    const ln2 = Math.LN2;
    ctx.beginPath(); ctx.moveTo(L, yOf(ln2)); ctx.lineTo(R, yOf(ln2)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.font = '500 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('원래 차례의 합 0.693', L + 6, yOf(ln2) + 16);
    ctx.fillStyle = 'rgba(159,224,196,0.95)';
    ctx.fillText(`목표 ${TARGET.toFixed(2)}`, L + 6, yOf(TARGET) - 8);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.beginPath(); ctx.moveTo(L, yOf(0)); ctx.lineTo(R, yOf(0)); ctx.moveTo(L, T); ctx.lineTo(L, B); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.textAlign = 'right';
    for (const v of [0, 0.5, 1, 1.5, 2]) ctx.fillText(String(v), L - 6, yOf(v) + 4);
    ctx.textAlign = 'center';
    for (const n of [100, 200, 300]) ctx.fillText(String(n), xOf(n), B + 16);
    ctx.fillText('꺼낸 돌의 수', (L + R) / 2, B + 34);
    // the walk of the total
    ctx.strokeStyle = '#ffe7a8';
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    s.trail.forEach((v, n) => (n ? ctx.lineTo(xOf(n), yOf(v)) : ctx.moveTo(xOf(n), yOf(v))));
    ctx.stroke();
    ctx.lineWidth = 1;
    const n = s.trail.length - 1;
    ctx.fillStyle = '#ffe7a8';
    ctx.beginPath(); ctx.arc(xOf(n), yOf(s.sum), 5, 0, Math.PI * 2); ctx.fill();
    nextPlus.textContent = `${frac(plus(s.p))}`;
    nextMinus.textContent = `${frac(minus(s.q))}`;
    readout.textContent = `꺼낸 돌 ${n}개 (플러스 ${s.p} · 마이너스 ${s.q}) · 합 ${s.sum.toFixed(4)}`;
    const hit = Math.abs(s.sum - TARGET) <= BAND;
    readout.classList.toggle('reached', hit);
  }

  function doTake(which) {
    if (busy || solved) return;
    if (!take(s, which)) { ui.say('돌이 너무 많이 나왔어요. 처음부터 다시 해 보세요.', 'bad'); return; }
    play('dial');
    paint();
    check();
  }

  async function run(groups) {
    if (busy || solved) return;
    busy = true;
    let g = 0;
    const pattern = [...Array(ps).fill('+'), ...Array(qs).fill('−')];
    while (g < groups && s.trail.length - 1 < (groups === Infinity ? SHOW : LIMIT)) {
      for (const which of pattern) {
        if (!take(s, which)) break;
        if (groups === Infinity && s.trail.length - 1 >= SHOW) break;
      }
      g += 1;
      paint();
      play('dial');
      await new Promise((r) => setTimeout(r, groups === Infinity ? 14 : 70));
      if (!document.body.contains(canvas)) { busy = false; return; }
    }
    busy = false;
    check();
  }

  function check() {
    if (solved) return;
    if (settled(s)) {
      solved = true;
      play('chime');
      ui.say(`합이 ${s.sum.toFixed(3)}에 자리 잡았어요. 돌은 그대로인데 차례만 바꿨어요.`, 'good');
      ui.panel.insertBefore(approve('답장 쓰기', () => { closeSheet(); onSolved(); }), ui.panel.querySelector('.hintrow'));
    } else if (s.trail.length - 1 >= NEED && !busy) {
      ui.say(Math.abs(s.sum - TARGET) <= BAND ? '아직 흔들리고 있어요. 조금 더 이어 보세요.' : '', '');
    }
  }

  css(canvas, { 'max-height': '300px' });
  if (new URLSearchParams(location.search).has('debug')) {
    window.__piles = { s, run: (a, b, k) => { ps = a; qs = b; return run(k); }, state: () => ({ n: s.trail.length - 1, sum: s.sum, solved }) };
  }
  paint();
  return ui;
}

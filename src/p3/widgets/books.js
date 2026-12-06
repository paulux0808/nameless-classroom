// Letter I: five books on the edge of a table. How far past the edge can the top book reach?
// Drag a book: it takes everything above it along. A dot marks where the weight of the pile above each book
// presses; it has to stay over the book beneath (or over the table). Push a pile to its limit and it stops.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve } from '../../p2/widgets/kit.js';
import { HINTS } from '../story.js';

export const N = 5;
export const GOAL = 1.1;   // book-lengths past the table edge
const SNAP = 0.045;        // a pile within this of its limit settles exactly on the limit
const STICK = 0.1;         // and holds there until pulled this much further
const EPS = 1e-9;

/** Where the weight of the pile from book k upward presses (book-lengths, the table edge is 0). */
export const comOf = (xs, k) => xs.slice(k).reduce((a, b) => a + b, 0) / (N - k);
/** The stretch a book (or the table) offers to what rests on it. */
const support = (xs, k) => (k === 0 ? [-3, 0] : [xs[k - 1] - 0.5, xs[k - 1] + 0.5]);
/** Is the whole stack standing? Returns the lowest book whose pile falls, or -1. */
export function failing(xs) {
  for (let k = 0; k < N; k++) {
    const [lo, hi] = support(xs, k);
    const c = comOf(xs, k);
    if (c > hi + EPS || c < lo - EPS) return k;
  }
  return -1;
}
export const overhang = (xs) => Math.max(...xs.map((x) => x + 0.5));

/** How far (d) the pile from book i upward can be shifted from `xs` and still stand: [lowest, highest]. */
export function reach(xs, i) {
  let lo = -Infinity, hi = Infinity;
  const above = xs.slice(i).reduce((a, b) => a + b, 0);
  for (let k = 0; k <= i; k++) {
    const below = xs.slice(k, i).reduce((a, b) => a + b, 0);
    const [sl, sr] = support(xs, k);
    // com_k = (below + above + (N - i) d) / (N - k) must lie in [sl, sr]
    const n = N - i, m = N - k;
    hi = Math.min(hi, (m * sr - below - above) / n);
    lo = Math.max(lo, (m * sl - below - above) / n);
  }
  return [lo, hi];
}

/** What a drag of d does to book i and everything above it, with the pile stopping at its limit. */
export function drag(start, i, d) {
  const [lo, hi] = reach(start, i);
  let use = d;
  if (d >= hi - SNAP && d <= hi + STICK) use = hi;
  else if (d <= lo + SNAP && d >= lo - STICK) use = lo;
  return start.map((x, j) => (j >= i ? x + use : x));
}

const W = 640, H = 400;
const PX = 200;            // pixels per book-length
const EDGE = 380;          // canvas x of the table edge
const TOP = 330;           // canvas y of the table top
const T = 38;              // thickness of a book, in pixels
const COLORS = ['#7a2f2a', '#2f4a3a', '#3c3f66', '#6b5326', '#5a2f4a'];

export function openBooks({ onSolved, onClose }) {
  let xs = Array(N).fill(-0.5);
  let busy = false, solved = false, held = null, falling = null;

  const canvas = el('canvas', { width: W, height: H, 'aria-label': '책 다섯 권과 탁자' });
  const ctx = canvas.getContext('2d');
  const reading = el('p', { class: 'sub readout' });
  const reset = button('처음 모양으로', 'quiet small', () => {
    if (busy || solved) return;
    xs = Array(N).fill(-0.5);
    play('page');
    paint();
  });
  const ui = tool({
    kicker: '총장실 · 첫 번째 편지', title: '책 다섯 권',
    sub: '책을 끌면 그 위 책들이 함께 움직여요. 점이 아래 책 위에 있으면 서 있어요.',
    body: [canvas, reading, el('div', { class: 'row' }, reset)],
    hints: HINTS.books, cls: 'bookbox', onClose,
  });

  const X = (v) => EDGE + v * PX;
  const Y = (k) => TOP - (k + 1) * T;

  function paint() {
    ctx.clearRect(0, 0, W, H);
    // wall and floor
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#2a2e44');
    g.addColorStop(1, '#1b1e30');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#17141b';
    ctx.fillRect(0, 372, W, H - 372);
    // table: top, front board, one leg
    ctx.fillStyle = '#6e4a2d';
    ctx.fillRect(10, TOP, EDGE - 10, 16);
    ctx.fillStyle = '#8a6240';
    ctx.fillRect(10, TOP, EDGE - 10, 4);
    ctx.fillStyle = '#4e3320';
    ctx.fillRect(40, TOP + 16, 22, 372 - TOP - 16);
    // the ruler: one book-length marked beyond the edge, and the goal
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(EDGE, 70);
    ctx.lineTo(EDGE, TOP);
    ctx.stroke();
    ctx.setLineDash([]);
    const gx = X(GOAL);
    ctx.strokeStyle = 'rgba(224,183,95,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx, 70);
    ctx.lineTo(gx, TOP);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.fillStyle = 'rgba(224,183,95,0.95)';
    ctx.font = '600 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`목표 ${GOAL.toFixed(1)}`, gx, 62);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillText('탁자 끝', EDGE, 62);
    // the books (a falling pile is drawn by the animation instead)
    for (let k = 0; k < N; k++) {
      const f = falling && k >= falling.from ? falling : null;
      ctx.save();
      if (f) {
        const t = f.t, dir = f.dir;
        ctx.translate(X(xs[k]) + dir * 180 * t * (0.6 + 0.2 * k), Y(k) + T / 2 + (372 - Y(k) - T - 4 + (k - f.from) * -T) * t * t);
        ctx.rotate(dir * (0.9 + 0.3 * (k - f.from)) * t);
        ctx.translate(-X(xs[k]), -(Y(k) + T / 2));
      }
      const x0 = X(xs[k] - 0.5), y0 = Y(k);
      ctx.fillStyle = COLORS[k];
      ctx.fillRect(x0, y0, PX, T - 2);
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(x0, y0 + T - 8, PX, 6);
      ctx.fillStyle = 'rgba(244,236,214,0.88)';
      ctx.fillRect(x0 + 6, y0 + 5, PX - 12, 3);
      ctx.fillRect(x0 + 6, y0 + T - 13, PX - 12, 3);
      ctx.fillStyle = 'rgba(224,183,95,0.8)';
      ctx.fillRect(x0 + 20, y0 + 12, 30, 3);
      ctx.fillRect(x0 + PX - 50, y0 + 12, 30, 3);
      if (held === k) {
        ctx.strokeStyle = 'rgba(255,231,168,0.9)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x0 - 1, y0 - 1, PX + 2, T);
        ctx.lineWidth = 1;
      }
      ctx.restore();
    }
    // the dots: where the pile from book k upward presses, on whatever carries it
    if (!falling) {
      for (let k = 0; k < N; k++) {
        const c = comOf(xs, k);
        const [lo, hi] = support(xs, k);
        const ok = c <= hi + EPS && c >= lo - EPS;
        const y = k === 0 ? TOP - 1 : Y(k - 1) + 1;
        ctx.beginPath();
        ctx.arc(X(c), y - 2, 6, 0, Math.PI * 2);
        ctx.fillStyle = ok ? '#9fe0c4' : '#f2736a';
        ctx.fill();
        ctx.strokeStyle = '#0c1018';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.lineWidth = 1;
      }
    }
    const over = overhang(xs);
    reading.textContent = `탁자 밖으로 나온 길이 ${Math.max(0, over).toFixed(2)}권 · 목표 ${GOAL.toFixed(1)}권`;
    reading.classList.toggle('reached', over >= GOAL - EPS);
  }

  // ---- dragging
  const toLocal = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  let grab = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (busy || solved) return;
    const p = toLocal(e);
    const level = Math.floor((TOP - p.y) / T);
    if (level < 0 || level >= N) return;
    if (Math.abs(p.x - X(xs[level])) > PX * 0.66) return;
    canvas.setPointerCapture(e.pointerId);
    grab = { level, x: p.x, start: xs.slice() };
    held = level;
    play('tap');
    paint();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!grab) return;
    const d = (toLocal(e).x - grab.x) / PX;
    const next = drag(grab.start, grab.level, d);
    if (next.some((v, j) => Math.abs(v - xs[j]) > 1e-6)) {
      if (Math.abs(next[grab.level] - xs[grab.level]) > 0.0005) play('dial');
      xs = next;
      paint();
    }
  });
  const release = async () => {
    if (!grab) return;
    const back = grab.start;
    grab = null;
    held = null;
    const bad = failing(xs);
    if (bad >= 0) {
      busy = true;
      ui.say('무너졌어요. 위 책들의 무게 중심이 받침을 벗어났어요.', 'bad');
      ui.shake();
      play('topple');
      const dir = comOf(xs, bad) > support(xs, bad)[1] ? 1 : -1;
      await animate(450, (t) => { falling = { from: bad, t, dir }; paint(); });
      falling = null;
      xs = back;
      busy = false;
      paint();
      return;
    }
    paint();
    if (overhang(xs) >= GOAL - EPS) finish();
    else ui.say('', '');
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  const animate = (ms, step) => new Promise((resolve) => {
    const t0 = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      step(t);
      if (t < 1) requestAnimationFrame(tick); else resolve();
    };
    requestAnimationFrame(tick);
  });

  function finish() {
    if (solved) return;
    solved = true;
    play('chime');
    ui.say(`${overhang(xs).toFixed(2)}권. 책 한 권을 넘어 1.1권까지 나왔어요.`, 'good');
    ui.panel.insertBefore(approve('답장 쓰기', () => { closeSheet(); onSolved(); }), ui.panel.querySelector('.hintrow'));
  }

  if (new URLSearchParams(location.search).has('debug')) {
    window.__books = { set: (a) => { xs = a.slice(); paint(); if (failing(xs) < 0 && overhang(xs) >= GOAL - EPS) finish(); }, xs: () => xs.slice(), failing: () => failing(xs) };
  }
  paint();
  return ui;
}

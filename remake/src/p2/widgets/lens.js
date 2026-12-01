// George: a lens turns a wave spreading from one point into one that arrives everywhere at once.
// Fast explosive runs at 7.9 mm/us, slow at 4.9; slow inserts delay the short paths.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve } from './kit.js';
import { HINTS } from '../story.js';

const HEIGHT = 200;                       // mm from the detonator down to the base
const SPOTS = [0, 70, 140];               // where the three paths meet the base (mm from the axis)
const NAMES = ['중심', '중간', '가장자리'];
const FAST = 7.9, SLOW = 4.9, TOL = 0.3;  // mm/us, mm/us, microseconds
const length = (x) => Math.hypot(x, HEIGHT);
const arrive = (x, slow) => (length(x) - slow) / FAST + slow / SLOW;

export function openLens({ onSolved, onClose }) {
  const slow = [0, 0, 0];
  let solved = false, raf = 0;

  const W = 640, H = 420;
  const canvas = el('canvas', { class: 'lensview', width: W, height: H, 'aria-label': '렌즈 단면' });
  const sliders = SPOTS.map((x, i) => {
    const input = el('input', { type: 'range', min: 0, max: Math.floor(length(x)) - 10, step: 1, value: 0, 'aria-label': `${NAMES[i]} 길의 느린 화약 두께` });
    const out = el('b', {}, '0 mm');
    input.addEventListener('input', () => { slow[i] = Number(input.value); out.textContent = `${slow[i]} mm`; refresh(); });
    return { row: el('label', { class: 'slider' }, el('span', {}, `${NAMES[i]} 길`), input, out), input };
  });
  const bars = el('canvas', { class: 'bars', width: W, height: 150, 'aria-label': '도착 시간 막대' });
  const fire = button('점화', 'quiet', () => ignite());
  const ui = tool({
    kicker: '공작소 · 조지', title: '폭약 렌즈',
    sub: '검은 부분은 느린 화약이에요(7.9 → 4.9 mm/µs). 세 길의 도착 시간 막대가 가지런해지도록 두께를 맞추세요.',
    body: [canvas, ...sliders.map((s) => s.row), bars, el('div', { class: 'row' }, fire)],
    hints: HINTS.george, cls: 'lensbox', onClose: () => { cancelAnimationFrame(raf); onClose?.(); },
  });

  const times = () => SPOTS.map((x, i) => arrive(x, slow[i]));
  const spread = () => { const t = times(); return Math.max(...t) - Math.min(...t); };
  const ctx = canvas.getContext('2d'), bctx = bars.getContext('2d');
  let wave = null; // { t0 } while the front is travelling

  function refresh() { draw(); drawBars(); }

  function draw(front = null) {
    ctx.fillStyle = '#0a1319';
    ctx.fillRect(0, 0, W, H);
    const sx = 2.0, ox = W / 2 - 70 * sx, top = 40;
    const X = (mm) => ox + mm * sx, Y = (mm) => top + mm * 1.5;
    // the lens block, drawn as a cone's cross-section, base at the bottom
    ctx.fillStyle = '#17252d';
    ctx.beginPath();
    ctx.moveTo(X(0), Y(0));
    ctx.lineTo(X(-175), Y(HEIGHT));
    ctx.lineTo(X(175), Y(HEIGHT));
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#3c5662';
    ctx.lineWidth = 2;
    ctx.stroke();
    // the three paths
    SPOTS.forEach((x, i) => {
      const len = length(x), k = slow[i] / len;
      const ax = X(0), ay = Y(0), bx = X(x), by = Y(HEIGHT);
      // the slow insert sits at the start of the path, next to the detonator
      const mx = ax + (bx - ax) * k, my = ay + (by - ay) * k;
      ctx.lineCap = 'round';
      ctx.lineWidth = 7;
      ctx.strokeStyle = '#9fc3d6';
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(bx, by); ctx.stroke();
      if (slow[i] > 0) { ctx.strokeStyle = '#05080b'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(mx, my); ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = '#6a8794'; ctx.stroke(); }
      ctx.fillStyle = '#e8eef0';
      ctx.beginPath(); ctx.arc(bx, by, 6, 0, Math.PI * 2); ctx.fill();
    });
    // the detonator
    ctx.fillStyle = '#e8eef0';
    ctx.beginPath(); ctx.arc(X(0), Y(0), 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9fc3d6';
    ctx.font = '700 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('뇌관', X(0), Y(0) - 16);
    // the front, while it runs: each path's progress by its own timetable
    if (front !== null) {
      SPOTS.forEach((x, i) => {
        const t = times()[i];
        const reach = Math.min(1, front / t);
        const len = length(x);
        // position along the path at that time (slow part first)
        const tSlow = slow[i] / SLOW;
        const d = front <= tSlow ? front * SLOW : slow[i] + (front - tSlow) * FAST;
        const k = Math.min(1, d / len);
        const px = X(0) + (X(x) - X(0)) * k, py = Y(0) + (Y(HEIGHT) - Y(0)) * k;
        ctx.fillStyle = reach >= 1 ? '#ffffff' : '#ffe9a8';
        ctx.beginPath(); ctx.arc(px, py, reach >= 1 ? 10 : 7, 0, Math.PI * 2); ctx.fill();
      });
    }
  }

  function drawBars() {
    const t = times();
    bctx.fillStyle = '#0a1319';
    bctx.fillRect(0, 0, W, 150);
    const lo = 24, hi = 32, bx = 150, bw = W - bx - 40;
    const slotY = (i) => 18 + i * 42;
    const tmin = Math.min(...t);
    // the window the three must fit in
    bctx.fillStyle = 'rgba(159,195,214,0.12)';
    bctx.fillRect(bx + ((tmin - lo) / (hi - lo)) * bw, 6, (TOL / (hi - lo)) * bw, 138);
    t.forEach((v, i) => {
      bctx.fillStyle = '#9fc3d6';
      bctx.font = '700 22px sans-serif';
      bctx.textAlign = 'left';
      bctx.fillText(NAMES[i], 8, slotY(i) + 22);
      bctx.fillStyle = Math.abs(v - Math.max(...t)) < 0.001 || spread() <= TOL ? '#9fc3d6' : '#5f8296';
      bctx.fillRect(bx, slotY(i), ((v - lo) / (hi - lo)) * bw, 28);
      bctx.fillStyle = '#e8eef0';
      bctx.textAlign = 'right';
      bctx.fillText(`${v.toFixed(2)} µs`, bx + ((v - lo) / (hi - lo)) * bw - 6, slotY(i) + 22);
    });
    bctx.fillStyle = spread() <= TOL ? '#9fc3d6' : '#d6b87c';
    bctx.textAlign = 'right';
    bctx.font = '700 20px sans-serif';
    bctx.fillText(`시간 차 ${spread().toFixed(2)} µs`, W - 10, 144);
  }

  function ignite() {
    if (solved || wave) return;
    play('open');
    wave = { t0: performance.now() };
    const longest = Math.max(...times());
    const run = (now) => {
      if (!canvas.isConnected) return;
      const t = ((now - wave.t0) / 1000) * 12; // 12 us of explosive per second of screen
      draw(Math.min(t, longest));
      if (t < longest + 4) { raf = requestAnimationFrame(run); return; }
      wave = null;
      refresh();
      if (spread() <= TOL) win();
      else {
        play('deny');
        ui.shake();
        ui.say(`파면이 고르지 않아요. 가장 늦은 길과 빠른 길의 차이가 ${spread().toFixed(2)}µs예요. (허용 ${TOL}µs)`, 'bad');
      }
    };
    raf = requestAnimationFrame(run);
  }

  function win() {
    solved = true;
    play('stamp');
    ui.say(`세 길이 ${spread().toFixed(2)}µs 안에 닿았어요. 퍼지던 파면이 한꺼번에 도착하는 렌즈예요.`, 'good');
    sliders.forEach((s) => { s.input.disabled = true; });
    fire.replaceWith(approve('렌즈 승인', () => { closeSheet(); onSolved(); }));
  }

  refresh();
}

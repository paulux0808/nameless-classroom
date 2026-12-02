// Letter III (Encke): arms on arms, the old astronomers' circles on circles. Four arms turn once, twice, three and four
// times while one point of the chain is read off against the angle; its height draws a wave. Match the sawtooth
// y = x/2, then add arms: a hundred smooth waves still make a line with a break in it.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve } from '../../p2/widgets/kit.js';
import { HINTS } from '../story.js';

export const ARMS = 4;
export const TRUE = (n) => (n % 2 ? 1 : -1) / n;                  // the sine coefficients of x/2
export const FLOOR = [...Array(2000).keys()].slice(ARMS + 1).reduce((a, n) => a + 0.5 / (n * n), 0); // what four arms can never lose
export const TOLERANCE = 0.0098;                                  // mean-square slack allowed over the floor
export const AIM = FLOOR + TOLERANCE;
export const MANY = 40;

/** Mean-square difference between the arms and the sawtooth, for four arms of lengths a. */
export const gap = (a) => 0.5 * a.reduce((s, v, i) => s + (v - TRUE(i + 1)) ** 2, 0) + FLOOR;
export const saw = (x) => ((((x + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) / 2;
export const wave = (a, count, x) => {
  let y = 0;
  for (let n = 1; n <= count; n++) y += (n <= ARMS ? a[n - 1] : TRUE(n)) * Math.sin(n * x);
  return y;
};

const W = 640, H = 340;
const CX = 112, CY = 170;              // the circles
const GX0 = 250, GX1 = 628;            // the graph
const SY = 52;                         // pixels per unit of height, the same for the circles

export function openWaves({ onSolved, onClose }) {
  const a = [0, 0, 0, 0];
  let count = ARMS, zoom = false, matched = false, solved = false, pos = 1, clock = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = el('canvas', { width: W, height: H, 'aria-label': '원 위의 원으로 그리는 물결' });
  const ctx = canvas.getContext('2d');

  const meter = el('div', { class: 'meter', role: 'img', 'aria-label': '차이 눈금' }, el('i', { class: 'fill' }), el('i', { class: 'floor' }));
  const meterNote = el('p', { class: 'sub readout' });
  const rows = a.map((_, i) => {
    const out = el('output', {}, '0.00');
    const input = el('input', { type: 'range', min: '-1.2', max: '1.2', step: '0.01', value: '0', 'aria-label': `팔 ${i + 1} (${i + 1}바퀴)` });
    input.addEventListener('input', () => {
      if (solved) return;
      a[i] = Number(input.value);
      out.textContent = (a[i] >= 0 ? '+' : '−') + Math.abs(a[i]).toFixed(2);
      play('dial');
      update();
    });
    return { row: el('label', { class: 'arm' }, el('span', {}, `팔 ${i + 1}`), input, out), input, out };
  });
  const more = el('input', { type: 'range', min: String(ARMS), max: '60', step: '1', value: String(ARMS), 'aria-label': '팔의 수' });
  const moreOut = el('output', {}, `${ARMS}개`);
  more.addEventListener('input', () => {
    count = Number(more.value);
    moreOut.textContent = `${count}개`;
    play('dial');
    update();
  });
  const moreRow = el('label', { class: 'arm more', hidden: true }, el('span', {}, '팔의 수'), more, moreOut);
  const zoomBtn = button('끊어지는 곳 확대', 'quiet small', () => {
    zoom = !zoom;
    zoomBtn.textContent = zoom ? '전체 보기' : '끊어지는 곳 확대';
    play('page');
    paint();
  });
  zoomBtn.hidden = true;

  const ui = tool({
    kicker: '천문대 · 엥케', title: '원 위의 원',
    sub: '팔마다 길이를 정해 노란 곡선을 점선 톱니에 맞춰 보세요. 팔의 방향은 길이가 음수면 반대로 돌아요.',
    body: [canvas, el('div', { class: 'gauge' }, el('span', {}, '차이'), meter), meterNote, ...rows.map((r) => r.row), moreRow, el('div', { class: 'row' }, zoomBtn)],
    hints: HINTS.encke, cls: 'wavebox', onClose,
  });

  const win = () => (zoom ? [2.3, 4.2] : [-4.3, 4.3]);
  const gx = (x) => GX0 + ((x - win()[0]) / (win()[1] - win()[0])) * (GX1 - GX0);
  const gy = (y) => CY - y * SY;

  function paint() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0d1420';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.moveTo(GX0, CY); ctx.lineTo(GX1, CY);
    ctx.stroke();
    // the places where the target breaks
    ctx.setLineDash([2, 5]);
    for (const k of [-1, 1]) {
      const x = gx(k * Math.PI);
      if (x < GX0 || x > GX1) continue;
      ctx.beginPath(); ctx.moveTo(x, 18); ctx.lineTo(x, H - 20); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = '500 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(k < 0 ? '−π' : 'π', x, H - 6);
    }
    ctx.setLineDash([]);
    const [x0, x1] = win();
    const draw = (fn, color, width, dash) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash || []);
      ctx.beginPath();
      let first = true, prev = null;
      for (let i = 0; i <= 700; i++) {
        const x = x0 + ((x1 - x0) * i) / 700, y = fn(x);
        // do not join the two sides of a break in the target
        if (prev !== null && Math.abs(y - prev) > 1.6 && fn === saw) first = true;
        if (first) ctx.moveTo(gx(x), gy(y)); else ctx.lineTo(gx(x), gy(y));
        first = false;
        prev = y;
      }
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 1;
    };
    draw(saw, 'rgba(255,255,255,0.55)', 2, [6, 5]);
    draw((x) => wave(a, count, x), '#ffe7a8', 2.4);
    // the point being read, and the circles that make it
    let px = CX, py = CY;
    ctx.save();
    for (let n = 1; n <= ARMS; n++) {
      const r = Math.abs(a[n - 1]) * SY;
      const ang = n * pos;
      const nx = px + a[n - 1] * SY * Math.cos(ang), ny = py - a[n - 1] * SY * Math.sin(ang);
      if (r > 0.5) {
        ctx.strokeStyle = 'rgba(159,195,214,0.35)';
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(244,236,214,0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        ctx.lineWidth = 1;
      }
      px = nx; py = ny;
    }
    ctx.restore();
    const xv = ((pos + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    const shown = zoom ? pos : xv;
    const yv = wave(a, count, shown);
    ctx.strokeStyle = 'rgba(255,231,168,0.4)';
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(gx(shown), gy(yv)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffe7a8';
    ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(gx(shown), gy(yv), 5, 0, Math.PI * 2); ctx.fill();
  }

  function update() {
    const g = gap(a);
    const unit = Math.min(1, g / 0.85);
    meter.querySelector('.fill').style.setProperty('width', `${(unit * 100).toFixed(1)}%`);
    meter.querySelector('.floor').style.setProperty('left', `${((FLOOR / 0.85) * 100).toFixed(1)}%`);
    meterNote.textContent = count === ARMS
      ? (g <= AIM ? '눈금선에 닿았어요. 네 개로는 여기가 한계예요.' : '눈금선까지 줄여 보세요. 팔은 하나씩 따로 맞출 수 있어요.')
      : `${count}개의 팔이 곡선을 그려요.`;
    if (!matched && g <= AIM) {
      matched = true;
      play('chime');
      ui.say('네 개로 맞췄어요. 이제 팔을 더 달아 보세요.', 'good');
      moreRow.hidden = false;
      zoomBtn.hidden = false;
    } else if (matched && !solved && count >= MANY) {
      solved = true;
      play('chime');
      ui.say('매끄러운 물결만 더했는데 π에서 곡선이 끊겨요.', 'good');
      for (const r of rows) r.input.disabled = true;
      ui.panel.insertBefore(approve('답장 쓰기', () => { closeSheet(); onSolved(); }), ui.panel.querySelector('.hintrow'));
    }
    paint();
  }

  let frame = 0;
  const t0 = performance.now();
  const loop = (now) => {
    if (!document.body.contains(canvas)) return;
    clock = ((now - t0) / 7000) % 1;
    const [w0, w1] = win();
    pos = calm ? (w0 + w1) / 2 : w0 + clock * (w1 - w0);
    paint();
    frame = requestAnimationFrame(loop);
  };
  frame = requestAnimationFrame(loop);

  if (new URLSearchParams(location.search).has('debug')) {
    window.__waves = { set: (v) => { v.forEach((x, i) => { a[i] = x; rows[i].input.value = String(x); }); update(); }, arms: (n) => { count = n; more.value = String(n); update(); }, gap: () => gap(a), state: () => ({ matched, solved, count }) };
  }
  update();
  return ui;
}

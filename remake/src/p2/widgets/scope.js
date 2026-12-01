// Luis: thirty-two detonator pulses on one screen; one fires a third of a microsecond late.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve } from './kit.js';
import { HINTS } from '../story.js';

const CH = 32, LATE = 0.35;
const ZOOMS = [1, 4, 16];
const SPAN = 8; // microseconds either side of zero at x1

export function openScope({ bad = 17, onSolved, onClose }) {
  const jitter = Array.from({ length: CH }, (_, i) => (((Math.sin(i * 91.7 + 3.1) * 43758.5453) % 1) * 0.05) / 1);
  const at = (i) => (i + 1 === bad ? LATE : jitter[i] * 0.6);
  let zoom = 1, center = 0, pick = -1, solved = false;

  const W = 640, H = 560;
  const canvas = el('canvas', { class: 'scopeview', width: W, height: H, 'aria-label': '32채널 파형' });
  const zooms = ZOOMS.map((z) => button(`×${z}`, 'quiet small zoom', () => {
    zoom = z;
    center = Math.max(-(SPAN - SPAN / z), Math.min(SPAN - SPAN / z, center));
    zooms.forEach((b, k) => b.classList.toggle('on', ZOOMS[k] === zoom));
    play('dial');
    draw();
    mark();
  }));
  zooms[0].classList.add('on');
  const readout = el('p', { class: 'readout' });
  const swap = button('이 채널 교체', 'primary', () => replace());
  const ui = tool({
    kicker: '공작소 · 루이스', title: '기폭 시험 파형',
    sub: '줄 하나가 뇌관 하나예요. 모두 같은 시각에 터져야 해요. 확대하고 옆으로 밀어 보세요.',
    body: [el('div', { class: 'row zooms' }, el('span', { class: 'sub' }, '시간 확대'), zooms), canvas, readout, el('div', { class: 'row' }, swap)],
    hints: HINTS.luis, cls: 'scopebox',
  });
  swap.disabled = true;

  const ctx = canvas.getContext('2d');
  const left = 74, right = W - 20, top = 24, rowH = (H - top - 40) / CH;
  const X = (t) => left + ((t - center) / (SPAN / zoom) + 1) / 2 * (right - left);
  function draw() {
    ctx.fillStyle = '#0a1319';
    ctx.fillRect(0, 0, W, H);
    // the time grid
    const step = zoom === 1 ? 2 : zoom === 4 ? 0.5 : 0.1;
    ctx.font = '600 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(159,195,214,0.14)';
    ctx.fillStyle = '#7f9aa8';
    for (let t = Math.ceil((center - SPAN / zoom) / step) * step; t <= center + SPAN / zoom + 1e-9; t += step) {
      const x = X(t);
      ctx.beginPath(); ctx.moveTo(x, top - 6); ctx.lineTo(x, H - 36); ctx.stroke();
      ctx.fillText(`${(Math.abs(t) < 1e-9 ? 0 : t).toFixed(zoom === 16 ? 1 : zoom === 4 ? 1 : 0)}`, x, H - 14);
    }
    ctx.textAlign = 'right';
    ctx.fillText('µs', W - 4, H - 14);
    // zero: when they should all go off
    ctx.strokeStyle = 'rgba(159,195,214,0.55)';
    ctx.beginPath(); ctx.moveTo(X(0), top - 6); ctx.lineTo(X(0), H - 36); ctx.stroke();
    for (let i = 0; i < CH; i++) {
      const y = top + i * rowH + rowH * 0.75;
      const on = i === pick;
      ctx.fillStyle = on ? 'rgba(159,195,214,0.22)' : i % 2 ? 'rgba(255,255,255,0.025)' : 'transparent';
      ctx.fillRect(0, top + i * rowH, W, rowH);
      ctx.fillStyle = on ? '#ffffff' : '#7f9aa8';
      ctx.font = '600 16px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(String(i + 1), left - 12, y);
      // a pulse: flat line, a sharp spike at its time
      const x = X(at(i));
      ctx.strokeStyle = on ? '#ffffff' : '#9fc3d6';
      ctx.lineWidth = on ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(Math.max(left, Math.min(right, x - 5)), y);
      if (x > left && x < right) { ctx.lineTo(x - 2, y); ctx.lineTo(x, y - rowH * 0.7); ctx.lineTo(x + 3, y + 2); ctx.lineTo(x + 7, y); }
      ctx.lineTo(right, y);
      ctx.stroke();
    }
  }
  function mark() {
    swap.disabled = pick < 0 || solved;
    readout.textContent = pick < 0 ? '줄을 눌러 고르세요.' : `채널 ${pick + 1} · 발화 ${at(pick) >= 0 ? '+' : ''}${at(pick).toFixed(2)} µs`;
  }

  // a tap picks a row; a drag slides the time axis
  let down = null;
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); down = { x: e.clientX, moved: false }; });
  canvas.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (!down.moved && Math.abs(dx) < 6) return;
    down.moved = true;
    const rect = canvas.getBoundingClientRect();
    const per = (2 * SPAN) / zoom / (((right - left) / W) * rect.width);
    center = Math.max(-(SPAN - SPAN / zoom), Math.min(SPAN - SPAN / zoom, center - dx * per));
    down.x = e.clientX;
    draw();
  });
  canvas.addEventListener('pointerup', (e) => {
    const d = down;
    down = null;
    if (!d || d.moved || solved) return;
    const rect = canvas.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * H;
    const i = Math.floor((y - top) / rowH);
    if (i < 0 || i >= CH) return;
    pick = pick === i ? -1 : i;
    play('dial');
    draw();
    mark();
  });
  canvas.addEventListener('pointercancel', () => { down = null; });

  function replace() {
    if (solved || pick < 0) return;
    if (pick + 1 !== bad) {
      play('deny');
      ui.shake();
      ui.say(`채널 ${pick + 1}은 정상이에요(${at(pick).toFixed(2)}µs). 다른 줄을 찾아보세요.`, 'bad');
      return;
    }
    solved = true;
    play('stamp');
    pick = bad - 1;
    ui.say(`채널 ${bad}이 +${LATE}µs 늦었어요. 새 뇌관으로 바꾸자 서른두 줄이 한 줄로 서요.`, 'good');
    center = 0; zoom = 1;
    draw();
    swap.replaceWith(approve('기폭 장치 승인', () => { closeSheet(); onSolved(); }));
  }

  draw();
  mark();
}

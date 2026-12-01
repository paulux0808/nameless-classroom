// John: turn the 32-panel ball, mark each panel as it is counted, and correct the report.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve } from './kit.js';
import { PANELS } from '../ball.mjs';
import { HINTS } from '../story.js';

const SIZE = 320;

export function openBall({ onSolved, onClose }) {
  const marked = new Set();
  let yaw = 0.6, pitch = -0.35, spin = 0.004, solved = false, raf = 0;
  let report = { five: 13, six: 19 };

  const canvas = el('canvas', { class: 'ball', width: SIZE * 2, height: SIZE * 2, 'aria-label': '서른두 면 모형. 끌어서 돌리고, 면을 눌러 표시해요.' });
  const tally = el('p', { class: 'readout tally' });
  const stepper = (label, key, lo, hi) => {
    const out = el('b', { class: 'big' }, String(report[key]));
    const mk = (d, sign) => button(sign, 'quiet step', () => {
      report[key] = Math.min(hi, Math.max(lo, report[key] + d));
      out.textContent = String(report[key]);
      play('dial');
    });
    return el('div', { class: 'stepper' }, el('span', {}, label), mk(-1, '−'), out, mk(1, '+'));
  };
  const fix = el('div', { class: 'fix', hidden: true },
    el('p', { class: 'sub' }, '보고서의 숫자를 센 값에 맞게 고치세요.'),
    el('div', { class: 'steppers' }, stepper('오각형', 'five', 0, 32), stepper('육각형', 'six', 0, 32)),
    button('보고서 정정', 'quiet', () => submit()));

  const ui = tool({
    kicker: '이론부 · 존', title: '서른두 면의 공',
    sub: '모형을 돌려 가며 면을 눌러 표시하세요. 어두운 면이 오각형, 밝은 면이 육각형이에요.',
    body: [canvas, tally, fix],
    hints: HINTS.john, cls: 'ballbox',
    onClose: () => { cancelAnimationFrame(raf); onClose?.(); },
  });

  const counts = () => {
    let five = 0, six = 0;
    for (const i of marked) (PANELS[i].kind === 5 ? five++ : six++);
    return { five, six };
  };
  function refresh() {
    const { five, six } = counts();
    tally.textContent = `센 면: 오각형 ${five} · 육각형 ${six} · 합 ${five + six} / 32`;
    fix.hidden = marked.size < 32;
    if (marked.size === 32 && !solved) ui.say('모두 셌어요. 이제 보고서를 고치세요.');
  }

  function submit() {
    if (solved) return;
    const { five, six } = counts();
    if (report.five !== five || report.six !== six) {
      play('deny');
      ui.shake();
      ui.say(`센 값(오각형 ${five}, 육각형 ${six})과 달라요.`, 'bad');
      return;
    }
    solved = true;
    play('stamp');
    // the check a mathematician would make: every corner is shared by three panels
    ui.say(`맞아요. 꼭짓점은 (5×${five} + 6×${six}) ÷ 3 = 60개, 모서리는 90개. 60 − 90 + 32 = 2.`, 'good');
    fix.replaceWith(approve('모형 승인', () => { closeSheet(); onSolved(); }));
  }

  // ---- drawing: orthographic, back faces dropped, nearest drawn last
  const ctx = canvas.getContext('2d');
  const R = SIZE * 0.82;
  const turn = (p) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy;
    return [x, p[1] * cp - z0 * sp, p[1] * sp + z0 * cp];
  };
  let shown = [];
  function draw() {
    ctx.clearRect(0, 0, SIZE * 2, SIZE * 2);
    const faces = PANELS.map((f, i) => ({ i, f, n: turn(f.normal), c: turn(f.centre), v: f.verts.map(turn) })).filter((q) => q.n[2] > 0.02);
    faces.sort((a, b) => a.c[2] - b.c[2]);
    shown = [];
    for (const q of faces) {
      const pts = q.v.map((p) => [SIZE + p[0] * R * 0.8, SIZE - p[1] * R * 0.8]);
      const lit = 0.55 + 0.45 * Math.max(0, q.n[2]);
      ctx.beginPath();
      pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      const five = q.f.kind === 5;
      const base = five ? [34, 44, 54] : [208, 218, 226];
      const tint = marked.has(q.i) ? (five ? [86, 150, 190] : [130, 190, 225]) : base;
      ctx.fillStyle = `rgb(${tint.map((c) => Math.round(c * lit)).join(',')})`;
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#0c1318';
      ctx.stroke();
      if (marked.has(q.i)) {
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.font = '700 44px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', SIZE + q.c[0] * R * 0.8, SIZE - q.c[1] * R * 0.8);
      }
      shown.push({ i: q.i, pts });
    }
  }
  const inside = (pts, x, y) => {
    let hit = false;
    for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) {
      const [xa, ya] = pts[a], [xb, yb] = pts[b];
      if ((ya > y) !== (yb > y) && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) hit = !hit;
    }
    return hit;
  };

  // drag turns the ball; a tap that did not move marks the panel under the finger
  let down = null;
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    down = { x: e.clientX, y: e.clientY, moved: false };
    spin = 0;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (!down.moved && Math.hypot(dx, dy) < 6) return;
    down.moved = true;
    yaw += dx * 0.012;
    pitch = Math.max(-1.4, Math.min(1.4, pitch + dy * 0.012));
    down.x = e.clientX;
    down.y = e.clientY;
  });
  canvas.addEventListener('pointerup', (e) => {
    const d = down;
    down = null;
    if (!d || d.moved || solved) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * SIZE * 2, y = ((e.clientY - rect.top) / rect.height) * SIZE * 2;
    for (let k = shown.length - 1; k >= 0; k--) {
      if (!inside(shown[k].pts, x, y)) continue;
      const { i } = shown[k];
      if (marked.has(i)) marked.delete(i); else marked.add(i);
      play('dial');
      refresh();
      return;
    }
  });
  canvas.addEventListener('pointercancel', () => { down = null; });

  const tick = () => {
    if (!canvas.isConnected) return;
    if (!down && !solved && marked.size < 32) yaw += spin;
    draw();
    raf = requestAnimationFrame(tick);
  };
  tick();
  refresh();
}

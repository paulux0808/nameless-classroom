// Fourth fragment: the spectroscope on the telescope, and the sky chart whose
// time can be wound back. Everything is drawn on plain canvases.
import { el, button, closeSheet, openOverlay } from '../common/ui.js';
import { BATANG, DODUM, seeded } from '../common/draw.js';
import { SKY, checkSpeeds } from './story.js';

const TICK = 30; // spectrum: one tick of redshift, in canvas pixels
const REST = 62; // where the first dark line sits in the laboratory
const YEARS = 150; // hundred millions of years the right speeds need to reach the start
const REACH = 6.5; // chart radius, in hundred millions of light years

/** A tilted spiral galaxy. */
export function galaxy(c, cx, cy, radius, tilt, seed) {
  c.save();
  c.translate(cx, cy);
  c.rotate(tilt);
  c.scale(1, 0.56);
  const halo = c.createRadialGradient(0, 0, 0, 0, 0, radius * 1.2);
  halo.addColorStop(0, 'rgba(255,242,218,0.98)');
  halo.addColorStop(0.16, 'rgba(255,226,180,0.6)');
  halo.addColorStop(0.55, 'rgba(150,170,255,0.18)');
  halo.addColorStop(1, 'rgba(120,140,255,0)');
  c.fillStyle = halo;
  c.beginPath();
  c.arc(0, 0, radius * 1.2, 0, Math.PI * 2);
  c.fill();
  const r = seeded(seed);
  const dots = Math.round(90 + radius * 2.2);
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < dots; i++) {
      const t = i / dots;
      const a = arm * Math.PI + t * 4.4 + (r() - 0.5) * 0.7;
      const d = radius * (0.1 + 0.95 * t) + (r() - 0.5) * radius * 0.14;
      const size = Math.max(0.6, radius * 0.02 * (1.35 - t) * (0.5 + r()));
      c.fillStyle = r() < 0.28 ? 'rgba(188,204,255,0.95)' : 'rgba(255,238,214,0.8)';
      c.beginPath();
      c.arc(Math.cos(a) * d, Math.sin(a) * d, size, 0, Math.PI * 2);
      c.fill();
    }
  }
  c.restore();
}

function starfield(c, w, h, seed, count, pull = 1) {
  const r = seeded(seed);
  for (let i = 0; i < count; i++) {
    const x = w / 2 + (r() - 0.5) * w * 1.1 * pull, y = h / 2 + (r() - 0.5) * h * 1.1 * pull;
    c.fillStyle = `rgba(230,236,255,${0.2 + r() * 0.6})`;
    const size = 0.6 + r() * 1.6;
    c.fillRect(x, y, size, size);
  }
}

function drawLens(canvas, g, index) {
  const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  const sky = c.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
  sky.addColorStop(0, '#16213f');
  sky.addColorStop(1, '#05070f');
  c.fillStyle = sky;
  c.fillRect(0, 0, w, h);
  starfield(c, w, h, 200 + index, 90);
  galaxy(c, w / 2, h / 2, 250 / (g.d + 0.5), g.tilt, 60 + index);
  if (g.cloudy) {
    const r = seeded(81);
    for (let i = 0; i < 60; i++) {
      const x = r() * w, y = h * 0.2 + r() * h * 0.62, size = 30 + r() * 80;
      const puff = c.createRadialGradient(x, y, 0, x, y, size);
      puff.addColorStop(0, `rgba(170,176,190,${0.18 + r() * 0.2})`);
      puff.addColorStop(1, 'rgba(170,176,190,0)');
      c.fillStyle = puff;
      c.fillRect(x - size, y - size, size * 2, size * 2);
    }
  }
}

const RAINBOW = ['#3a2a7e', '#2f52b4', '#2b93c2', '#3fae6c', '#c9cf4a', '#e39b3a', '#cb4b3e', '#7e302b'];

/** Two strips of light, laboratory above and galaxy below, with a ruler under both. */
function drawBars(canvas, g, text) {
  const c = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  c.fillStyle = '#0d1122';
  c.fillRect(0, 0, w, h);
  const x = 20, width = w - 40;
  const light = (y, shift) => {
    const fill = c.createLinearGradient(x, 0, x + width, 0);
    RAINBOW.forEach((color, i) => fill.addColorStop(i / (RAINBOW.length - 1), color));
    c.fillStyle = fill;
    c.fillRect(x, y, width, 62);
    if (shift === null) return;
    c.fillStyle = '#04060c';
    c.fillRect(x + REST + shift * TICK - 3, y, 6, 62);
    c.fillRect(x + REST + shift * TICK + 17, y, 4, 62);
  };
  c.fillStyle = '#e9e4d2';
  c.textAlign = 'left';
  c.font = `700 22px ${BATANG}`;
  c.fillText(text.lab, x, 28);
  light(38, 0);
  c.fillStyle = '#e9e4d2';
  c.fillText(text.galaxy(g.name), x, 132);
  light(142, g.shift);
  if (g.cloudy) {
    c.fillStyle = 'rgba(150,156,170,0.88)';
    c.fillRect(x, 142, width, 62);
    c.fillStyle = '#141a2c';
    c.textAlign = 'center';
    c.font = `700 24px ${BATANG}`;
    c.fillText(text.cloud, w / 2, 181);
  }
  // the laboratory line, carried down to the ruler
  c.strokeStyle = 'rgba(255,244,214,0.75)';
  c.setLineDash([6, 6]);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x + REST, 100);
  c.lineTo(x + REST, 222);
  c.stroke();
  c.setLineDash([]);
  c.strokeStyle = c.fillStyle = '#e9e4d2';
  c.textAlign = 'center';
  c.font = `700 21px ${DODUM}`;
  c.beginPath();
  c.moveTo(x + REST, 222);
  c.lineTo(x + REST + 14 * TICK, 222);
  c.stroke();
  for (let k = 0; k <= 14; k++) {
    const at = x + REST + k * TICK;
    c.beginPath();
    c.moveTo(at, 222);
    c.lineTo(at, k % 2 ? 232 : 240);
    c.stroke();
    if (k % 2 === 0) c.fillText(String(k), at, 264);
  }
  c.font = `400 19px ${BATANG}`;
  c.textAlign = 'right';
  c.fillText(text.unit, w - 18, 292);
}

export function spectroscope({ text, seen, onSee, onClose }) {
  const lens = el('canvas', { class: 'lens', width: '400', height: '400', role: 'img' });
  const bars = el('canvas', { class: 'bars', width: '600', height: '300', role: 'img' });
  const name = el('h2', {});
  const far = el('p', { class: 'far', 'aria-live': 'polite' });
  let at = Math.max(0, SKY.findIndex((g) => !seen[g.id]));

  const show = (k) => {
    at = (k + SKY.length) % SKY.length;
    const g = SKY[at];
    drawLens(lens, g, at);
    drawBars(bars, g, text);
    name.textContent = text.title(g.name);
    far.textContent = `${text.far(g.d)}  ·  ${at + 1} / ${SKY.length}`;
    lens.setAttribute('aria-label', `${text.title(g.name)}, ${text.far(g.d)}`);
    bars.setAttribute('aria-label', g.cloudy ? text.cloud : `${text.galaxy(g.name)}: ${g.shift}`);
    onSee(g.id);
  };

  const next = button(text.next, 'quiet next', () => show(at + 1));
  const root = el('div', { class: 'scope spectro', role: 'dialog', 'aria-modal': 'true', 'aria-label': text.label },
    name, far,
    el('div', { class: 'views' }, lens, bars),
    el('p', { class: 'how' }, text.help),
    el('div', { class: 'foot' },
      button(text.prev, 'quiet prev', () => show(at - 1)),
      next,
      button(text.close, 'primary', closeSheet)));
  openOverlay(root, { onClose, focus: next });
  show(at);
}

/**
 * The sky chart. Each galaxy gets a speed; dragging the handle into the past
 * moves them all back along their lines. Only the observed speeds bring all five
 * to one point at one moment.
 */
export function rewind({ text, speeds, seen, onChange, onWin, onNext, onClose, play }) {
  const value = Object.fromEntries(SKY.map((g) => [g.id, Number(speeds[g.id]) || 0]));
  const canvas = el('canvas', { role: 'img', 'aria-label': text.label });
  const ago = el('p', { class: 'ago', 'aria-live': 'polite' }, text.ago(0));
  const message = el('p', { class: 'message', 'aria-live': 'polite' });
  const handle = el('input', { type: 'range', min: '0', max: '1250', step: '5', value: '1250', 'aria-label': text.slider });
  const next = button(text.next, 'primary onward', () => { closeSheet(); onNext(); });
  next.hidden = true;
  let tau = 0, won = 0, lastTick = 0;

  const columns = SKY.map((g) => {
    const out = el('output', {}, String(value[g.id]));
    const set = (delta) => {
      if (won) return;
      value[g.id] = Math.max(0, Math.min(14, value[g.id] + delta));
      out.textContent = String(value[g.id]);
      message.textContent = '';
      onChange({ ...value });
      play('dial');
      draw();
    };
    const node = el('div', { class: 'col' },
      el('b', {}, g.name),
      button('+', 'up', () => set(1), { 'aria-label': `${text.speed(g.name)} 올리기` }),
      out,
      button('−', 'down', () => set(-1), { 'aria-label': `${text.speed(g.name)} 내리기` }));
    node.dataset.galaxy = g.id;
    return node;
  });

  const notes = el('ul', { class: 'notes', hidden: true });
  const peek = button(text.peek, 'peek', () => {
    notes.hidden = !notes.hidden;
    notes.replaceChildren(...SKY.map((g) => el('li', {}, seen[g.id] ? text.note(g.name, g.d, g.shift) : text.unseen(g.name))));
  });

  const root = el('div', { class: 'rewind', role: 'dialog', 'aria-modal': 'true', 'aria-label': text.title },
    button('×', 'close', closeSheet, { 'aria-label': '닫기' }),
    el('h2', {}, text.title),
    el('p', { class: 'sub' }, text.sub),
    el('div', { class: 'chart' }, canvas, notes),
    ago,
    el('div', { class: 'time' }, el('span', {}, text.past), handle, el('span', {}, text.now)),
    el('div', { class: 'speeds' }, columns),
    message,
    peek,
    next);

  function draw(now = performance.now()) {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    const c = canvas.getContext('2d');
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const cx = w / 2, cy = h / 2, unit = (Math.min(w, h) / 2 - 14) / REACH;
    const squeeze = Math.min(1, tau);
    c.fillStyle = '#080c1b';
    c.fillRect(0, 0, w, h);
    starfield(c, w, h, 7, 160, 1 - 0.78 * squeeze);
    const glow = c.createRadialGradient(cx, cy, 0, cx, cy, unit * 5);
    glow.addColorStop(0, `rgba(255,214,150,${0.08 + 0.55 * squeeze * squeeze})`);
    glow.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = glow;
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(190,205,255,0.16)';
    c.lineWidth = 1;
    c.setLineDash([4, 6]);
    for (let d = 1; d <= 6; d++) {
      c.beginPath();
      c.arc(cx, cy, d * unit, 0, Math.PI * 2);
      c.stroke();
    }
    c.setLineDash([]);
    c.fillStyle = 'rgba(190,205,255,0.5)';
    c.font = `400 11px ${DODUM}`;
    c.textAlign = 'left';
    for (let d = 2; d <= 6; d += 2) c.fillText(`${d}억`, cx + 3, cy + d * unit - 3);

    const size = Math.max(11, unit * 0.62);
    SKY.forEach((g, i) => {
      const dir = [Math.cos(g.angle), Math.sin(g.angle)];
      const r = g.d - (value[g.id] / 2) * tau;
      const from = [cx + dir[0] * g.d * unit, cy + dir[1] * g.d * unit];
      const to = [cx + dir[0] * r * unit, cy + dir[1] * r * unit];
      if (tau > 0.01) {
        c.strokeStyle = 'rgba(255,214,150,0.55)';
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(from[0], from[1]);
        c.lineTo(to[0], to[1]);
        c.stroke();
        c.beginPath();
        c.arc(from[0], from[1], 4, 0, Math.PI * 2);
        c.stroke();
      }
      galaxy(c, to[0], to[1], size, g.tilt, 60 + i);
      if (won) return;
      c.fillStyle = '#f4f1e4';
      c.font = `700 14px ${BATANG}`;
      c.textAlign = 'center';
      const label = tau < 0.55 ? `${g.name} · ${g.d}억` : g.name;
      c.fillText(label, to[0], to[1] + (to[1] > cy ? size + 14 : -size - 5));
    });
    galaxy(c, cx, cy, size * 1.15, 0.2, 99);
    if (!won) {
      c.fillStyle = '#f2d878';
      c.font = `700 12px ${BATANG}`;
      c.textAlign = 'center';
      c.fillText(text.us, cx, cy + size * 1.15 + 11);
    } else {
      // the first day: light bursting out of the point everything came to
      const t = Math.min(1, (now - won) / 1600);
      const burst = c.createRadialGradient(cx, cy, 0, cx, cy, 20 + t * Math.hypot(w, h) * 0.6);
      burst.addColorStop(0, 'rgba(255,255,250,1)');
      burst.addColorStop(0.35, `rgba(255,232,180,${0.9 - t * 0.5})`);
      burst.addColorStop(1, 'rgba(255,200,120,0)');
      c.fillStyle = burst;
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#4a3208';
      c.font = `700 22px ${BATANG}`;
      c.textAlign = 'center';
      if (t > 0.5) c.fillText(text.ago(YEARS), cx, cy + 8);
      if (t < 1 && root.isConnected) requestAnimationFrame(draw);
    }
  }

  const verdict = () => {
    if (!SKY.every((g) => seen[g.id])) return text.notSeen;
    const times = SKY.map((g) => (value[g.id] ? g.d / (value[g.id] / 2) : Infinity));
    const together = Math.max(...times) - Math.min(...times) < 0.04;
    return together && times[0] <= 1.26 ? text.other : text.scattered;
  };

  const win = () => {
    won = performance.now();
    tau = 1;
    handle.value = '250';
    handle.disabled = true;
    ago.textContent = text.ago(YEARS);
    message.textContent = text.won;
    columns.forEach((col) => col.querySelectorAll('button').forEach((b) => { b.disabled = true; }));
    next.hidden = false;
    peek.hidden = true;
    notes.hidden = true;
    play('chime');
    onWin();
    requestAnimationFrame(draw);
  };

  handle.addEventListener('input', () => {
    if (won) return;
    tau = (1250 - Number(handle.value)) / 1000;
    ago.textContent = text.ago(Math.round(tau * YEARS));
    message.textContent = '';
    if (Math.abs(tau - lastTick) > 0.05) {
      lastTick = tau;
      play('dial');
    }
    if (tau >= 0.985 && checkSpeeds(value)) win();
    else draw();
  });
  handle.addEventListener('change', () => {
    if (!won && tau >= 1.15) {
      message.textContent = verdict();
      play('deny');
    }
  });

  const onResize = () => draw();
  window.addEventListener('resize', onResize);
  openOverlay(root, {
    onClose: () => { window.removeEventListener('resize', onResize); onClose?.(); },
    focus: handle,
  });
  requestAnimationFrame(() => draw());
  document.fonts?.ready?.then(() => draw());
}

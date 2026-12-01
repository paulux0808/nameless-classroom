// Fifth fragment: the priest's flat map and a globe that turns. Seven legs of a
// walk; walking over a pole carries you down the far side of the world.
import { el, button, closeSheet, openSheet, openOverlay } from '../common/ui.js';
import { BATANG } from '../common/draw.js';
import { GRID, ROME, LEGS, walkLeg, walkFlat } from './story.js';
import { globeMap, priestMapArt } from './art.js';

const DEG = Math.PI / 180;
const LAT = (row) => 75 - row * 30;
const LON = (col) => -157.5 + col * 45;
const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];

/** Where the walker stands after n legs, and the squares each of them crossed. */
export const walkEnd = (n) => LEGS.slice(0, n).reduce((at, l) => walkLeg(at, l).at(-1), ROME);
export const walkTrail = (n) => LEGS.slice(0, n).map((l, i) => walkLeg(walkEnd(i), l));

// ------------------------------------------------ vectors on a unit sphere --
const vec = (lat, lon) => [Math.cos(lat * DEG) * Math.sin(lon * DEG), Math.sin(lat * DEG), Math.cos(lat * DEG) * Math.cos(lon * DEG)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const scale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const unit = (a) => scale(a, 1 / Math.hypot(a[0], a[1], a[2]));
const latOf = (v) => Math.asin(Math.max(-1, Math.min(1, v[1]))) / DEG;
const lonOf = (v) => Math.atan2(v[0], v[2]) / DEG;

function slerp(a, b, t) {
  const w = Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
  if (w < 1e-4) return a;
  return add(scale(a, Math.sin((1 - t) * w) / Math.sin(w)), scale(b, Math.sin(t * w) / Math.sin(w)));
}

/** Rotate v about a unit axis by an angle. */
function turn(v, axis, angle) {
  const c = Math.cos(angle), s = Math.sin(angle);
  return add(add(scale(v, c), scale(cross(axis, v), s)), scale(axis, dot(axis, v) * (1 - c)));
}

const north = (c) => {
  const lat = latOf(c) * DEG, lon = lonOf(c) * DEG;
  return [-Math.sin(lat) * Math.sin(lon), Math.cos(lat), -Math.sin(lat) * Math.cos(lon)];
};

/** A view of the globe looking straight at (lat, lon), north up. */
function upright(lat, lon) {
  const c = vec(lat, lon), u = north(c);
  return { c, u, r: cross(u, c) };
}

// ------------------------------------------------------------- the globe ----
const TEX = { w: 720, h: 360 };
let texture = null;
function pixels() {
  if (texture) return texture;
  const canvas = el('canvas', { width: String(TEX.w), height: String(TEX.h) });
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  globeMap(ctx, TEX.w, TEX.h, false);
  texture = { canvas, data: ctx.getImageData(0, 0, TEX.w, TEX.h).data };
  return texture;
}

function projector(view, cx, cy, radius) {
  return (v) => ({ x: cx + dot(v, view.r) * radius, y: cy - dot(v, view.u) * radius, z: dot(v, view.c) });
}

function drawBall(ball, view, size) {
  const off = ball.canvas;
  if (off.width !== size) {
    off.width = off.height = size;
    ball.image = ball.ctx.createImageData(size, size);
  }
  const out = ball.image.data, tex = pixels().data;
  const half = size / 2, radius = half - 1;
  const { r, u, c } = view;
  let k = 0;
  for (let j = 0; j < size; j++) {
    const y = (half - j - 0.5) / radius;
    for (let i = 0; i < size; i++, k += 4) {
      const x = (i + 0.5 - half) / radius;
      const rr = x * x + y * y;
      if (rr > 1) { out[k + 3] = 0; continue; }
      const z = Math.sqrt(1 - rr);
      const vx = x * r[0] + y * u[0] + z * c[0];
      const vy = x * r[1] + y * u[1] + z * c[1];
      const vz = x * r[2] + y * u[2] + z * c[2];
      const lat = Math.asin(vy > 1 ? 1 : vy < -1 ? -1 : vy);
      const lon = Math.atan2(vx, vz);
      const tx = Math.min(TEX.w - 1, ((lon / Math.PI + 1) * 0.5 * TEX.w) | 0);
      const ty = Math.min(TEX.h - 1, ((0.5 - lat / Math.PI) * TEX.h) | 0);
      const p = (ty * TEX.w + tx) * 4;
      const shade = 0.48 + 0.52 * z;
      out[k] = tex[p] * shade;
      out[k + 1] = tex[p + 1] * shade;
      out[k + 2] = tex[p + 2] * shade;
      out[k + 3] = rr > 0.985 ? 255 * (1 - rr) / 0.015 : 255;
    }
  }
  ball.ctx.putImageData(ball.image, 0, 0);
}

function line(ctx, project, points) {
  ctx.beginPath();
  let down = false;
  for (const v of points) {
    const p = project(v);
    if (p.z <= 0.02) { down = false; continue; }
    if (down) ctx.lineTo(p.x, p.y);
    else ctx.moveTo(p.x, p.y);
    down = true;
  }
  ctx.stroke();
}

const MERIDIANS = Array.from({ length: 8 }, (_, k) => Array.from({ length: 37 }, (_, i) => vec(-90 + i * 5, -180 + k * 45)));
const PARALLELS = [60, 30, 0, -30, -60].map((lat) => Array.from({ length: 73 }, (_, i) => vec(lat, -180 + i * 5)));

function cellOutline([row, col]) {
  const top = LAT(row) + 15, bottom = LAT(row) - 15, left = LON(col) - 22.5, right = LON(col) + 22.5;
  const pts = [];
  for (let i = 0; i <= 10; i++) pts.push(vec(top, left + (right - left) * (i / 10)));
  for (let i = 0; i <= 8; i++) pts.push(vec(top + (bottom - top) * (i / 8), right));
  for (let i = 0; i <= 10; i++) pts.push(vec(bottom, right - (right - left) * (i / 10)));
  for (let i = 0; i <= 8; i++) pts.push(vec(bottom + (top - bottom) * (i / 8), left));
  return pts;
}

// ------------------------------------------------------------ the paper ----
/** The priest's flat map with his note pinned under it. */
export function priestMap({ text, note }, { trail = [], onClose } = {}) {
  const canvas = el('canvas', { class: 'flat', role: 'img', 'aria-label': text.label });
  openSheet('priest', [
    el('h2', {}, text.title),
    canvas,
    el('div', { class: 'memo' },
      el('b', {}, note.title),
      el('ul', {}, note.lines.map((l) => el('li', {}, l)))),
  ], { onClose, label: text.title });
  const paint = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w) return;
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    priestMapArt(ctx, w, h, { trail });
  };
  requestAnimationFrame(paint);
  document.fonts?.ready?.then(paint);
}

// -------------------------------------------------------------- the walk ----
export function priestWalk({ text, note, done, onStep, onNext, onClose, play }) {
  let leg = Math.max(0, Math.min(LEGS.length, done));
  let pos = walkEnd(leg);
  let sel = null, busy = false, wrongs = 0;
  const trail = walkTrail(leg);
  let view = upright(Math.max(-48, Math.min(48, LAT(pos[0]))), LON(pos[1]));
  let pin = vec(LAT(pos[0]), LON(pos[1]));
  let flatPin = null;

  const globe = el('canvas', { class: 'ball', role: 'img', 'aria-label': text.drag });
  const flat = el('canvas', { class: 'flat', role: 'img', 'aria-label': text.how });
  const ball = { canvas: el('canvas', {}) };
  ball.ctx = ball.canvas.getContext('2d');
  const prompt = el('p', { class: 'leg', 'aria-live': 'polite' });
  const message = el('p', { class: 'message', 'aria-live': 'polite' });
  const slots = el('div', { class: 'slots', 'aria-hidden': 'true' }, LEGS.map(() => el('span', {})));
  const memo = el('div', { class: 'memo', hidden: true },
    el('b', {}, note.title),
    el('ul', {}, note.lines.map((l) => el('li', {}, l))));
  memo.addEventListener('click', () => { memo.hidden = true; });
  const reread = button(text.reread, 'quiet reread', () => { memo.hidden = !memo.hidden; });
  const here = button(text.here, 'primary here', () => confirm());
  const help = button(text.help, 'quiet help', () => walk());
  help.hidden = true;
  const next = button(text.next, 'primary onward', () => { closeSheet(); onNext(); });
  next.hidden = true;

  const root = el('div', { class: 'walk', role: 'dialog', 'aria-modal': 'true', 'aria-label': text.label },
    button('×', 'close', closeSheet, { 'aria-label': '닫기' }),
    el('h2', {}, text.title),
    prompt,
    el('div', { class: 'globes' }, globe, memo),
    flat,
    slots,
    message,
    el('div', { class: 'row' }, reread, here, help, next));

  const sized = (canvas) => {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx, w, h };
  };

  function drawGlobe() {
    const { ctx, w, h } = sized(globe);
    if (!w) return;
    ctx.clearRect(0, 0, w, h);
    const radius = Math.min(w, h) / 2 - 3, cx = w / 2, cy = h / 2;
    const size = Math.round(Math.min(radius * 2, busy ? 220 : 320));
    drawBall(ball, view, size);
    ctx.drawImage(ball.canvas, cx - radius, cy - radius, radius * 2, radius * 2);
    const project = projector(view, cx, cy, radius);
    ctx.strokeStyle = 'rgba(255,246,214,0.55)';
    ctx.lineWidth = 1;
    for (const m of MERIDIANS) line(ctx, project, m);
    for (const p of PARALLELS) line(ctx, project, p);
    // walked legs
    ctx.strokeStyle = 'rgba(214,70,52,0.9)';
    ctx.lineWidth = 2.5;
    for (const path of trail) {
      for (let i = 1; i < path.length; i++) {
        const a = vec(LAT(path[i - 1][0]), LON(path[i - 1][1])), b = vec(LAT(path[i][0]), LON(path[i][1]));
        line(ctx, project, Array.from({ length: 9 }, (_, k) => slerp(a, b, k / 8)));
      }
    }
    if (sel) {
      ctx.strokeStyle = '#ffd54a';
      ctx.lineWidth = 3.5;
      line(ctx, project, cellOutline(sel));
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    GRID.forEach((row, r) => row.forEach((ch, c) => {
      const p = project(vec(LAT(r), LON(c)));
      if (p.z < 0.24) return;
      const label = same([r, c], ROME) ? `★${text.rome}` : ch;
      ctx.font = `700 ${Math.max(9, radius * 0.13 * Math.sqrt(p.z)) * (same([r, c], ROME) ? 0.8 : 1)}px ${BATANG}`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(20,26,40,0.8)';
      ctx.strokeText(label, p.x, p.y);
      ctx.fillStyle = same([r, c], ROME) ? '#ffe28a' : '#fffaf0';
      ctx.fillText(label, p.x, p.y);
    }));
    for (const [lat, name] of [[90, text.north], [-90, text.south]]) {
      const p = project(vec(lat, 0));
      if (p.z < 0.12) continue;
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      const size = Math.max(11, radius * 0.07);
      ctx.font = `700 ${size}px ${BATANG}`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(20,26,40,0.85)';
      ctx.strokeText(name, p.x, p.y - size);
      ctx.fillText(name, p.x, p.y - size);
    }
    const at = project(pin);
    if (at.z > 0) {
      ctx.fillStyle = '#d64634';
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(at.x, at.y - 12, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(at.x, at.y - 6);
      ctx.lineTo(at.x, at.y + 1);
      ctx.stroke();
    }
    ctx.textBaseline = 'alphabetic';
  }

  function drawFlat() {
    const { ctx, w, h } = sized(flat);
    if (!w) return;
    const mid = [(pos[1] + 0.5) * (w / 8), (pos[0] + 0.5) * (h / 6)];
    priestMapArt(ctx, w, h, { trail, sel, mark: flatPin || mid });
  }

  const draw = () => { drawGlobe(); drawFlat(); };

  function refresh() {
    const done_ = leg >= LEGS.length;
    prompt.textContent = done_ ? text.won : text.leg(leg, text.legs[leg]);
    [...slots.children].forEach((node, i) => {
      const letter = i < leg ? GRID[trail[i].at(-1)[0]][trail[i].at(-1)[1]] : '';
      node.textContent = letter;
      node.classList.toggle('on', Boolean(letter));
    });
    here.disabled = busy || !sel || done_;
    here.hidden = done_;
    next.hidden = !done_;
    help.hidden = done_ || wrongs < 2;
    help.disabled = busy;
  }

  const choose = (cell) => {
    if (busy || leg >= LEGS.length) return;
    sel = cell;
    message.textContent = '';
    memo.hidden = true;
    play('tap');
    refresh();
    draw();
  };

  function confirm() {
    if (busy || !sel || leg >= LEGS.length) return;
    const path = walkLeg(pos, LEGS[leg]);
    if (same(sel, path.at(-1))) { walk(); return; }
    wrongs += 1;
    const flatEnd = walkFlat(pos, LEGS[leg]);
    message.textContent = same(sel, flatEnd) ? text.edge : text.wrong;
    play('deny');
    refresh();
  }

  const tween = (ms, step) => new Promise((resolve) => {
    const start = performance.now();
    const frame = (now) => {
      if (!root.isConnected) { resolve(); return; }
      const t = Math.min(1, (now - start) / ms);
      step(t);
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    };
    requestAnimationFrame(frame);
  });

  /** Look at a point with north up, turning the globe the short way. */
  async function settle(lat, lon, ms = 600) {
    const from = view;
    const target = upright(lat, lon);
    const roll0 = (() => {
      const n = north(from.c), e = cross(n, from.c);
      return Math.atan2(dot(from.u, e), dot(from.u, n));
    })();
    await tween(ms, (t) => {
      const k = t * t * (3 - 2 * t);
      const c = unit(slerp(from.c, target.c, k));
      const n = north(c), e = cross(n, c), a = roll0 * (1 - k);
      const u = add(scale(n, Math.cos(a)), scale(e, Math.sin(a)));
      view = { c, u, r: cross(u, c) };
      drawGlobe();
    });
  }

  async function walk() {
    if (busy || leg >= LEGS.length) return;
    busy = true;
    sel = null;
    message.textContent = '';
    memo.hidden = true;
    refresh();
    const path = walkLeg(pos, LEGS[leg]);
    const target = path.at(-1);
    await settle(Math.max(-75, Math.min(75, LAT(pos[0]))), LON(pos[1]), 350);
    const partial = [path[0]];
    trail.push(partial);
    for (let i = 1; i < path.length; i++) {
      const a = vec(LAT(path[i - 1][0]), LON(path[i - 1][1])), b = vec(LAT(path[i][0]), LON(path[i][1]));
      const over = path[i - 1][0] === path[i][0] && Math.abs(path[i - 1][1] - path[i][1]) === 4;
      const cw = flat.clientWidth / 8, ch = flat.clientHeight / 6;
      const m = (cell) => [(cell[1] + 0.5) * cw, (cell[0] + 0.5) * ch];
      await tween(over ? 620 : 300, (t) => {
        const before = pin;
        pin = unit(slerp(a, b, t));
        // the view walks with the pin, carrying its own idea of "up" over the pole
        const axis = cross(before, pin);
        const angle = Math.asin(Math.min(1, Math.hypot(...axis)));
        if (angle > 1e-5) {
          const k = unit(axis);
          view = { c: turn(view.c, k, angle), u: turn(view.u, k, angle), r: turn(view.r, k, angle) };
        }
        if (over) flatPin = t < 0.5 ? [m(path[i - 1])[0], m(path[i - 1])[1]] : [m(path[i])[0], m(path[i])[1]];
        else {
          const [ax, ay] = m(path[i - 1]), [bx, by] = m(path[i]);
          flatPin = Math.abs(ax - bx) > cw * 6 ? [t < 0.5 ? ax : bx, ay] : [ax + (bx - ax) * t, ay + (by - ay) * t];
        }
        draw();
      });
      play('dial');
      partial.push(path[i]);
    }
    pos = target;
    flatPin = null;
    leg += 1;
    wrongs = 0;
    busy = false;
    onStep(leg);
    play(leg >= LEGS.length ? 'chime' : 'open');
    refresh();
    await settle(Math.max(-48, Math.min(48, LAT(pos[0]))), LON(pos[1]));
    draw();
  }

  // drag to spin; a press that does not move picks a square
  let press = null;
  globe.addEventListener('pointerdown', (e) => {
    if (busy) return;
    globe.setPointerCapture(e.pointerId);
    press = { x: e.clientX, y: e.clientY, lat: latOf(view.c), lon: lonOf(view.c), moved: false };
  });
  globe.addEventListener('pointermove', (e) => {
    if (!press) return;
    const dx = e.clientX - press.x, dy = e.clientY - press.y;
    if (!press.moved && Math.hypot(dx, dy) < 8) return;
    press.moved = true;
    const radius = globe.clientWidth / 2;
    view = upright(Math.max(-88, Math.min(88, press.lat + (dy / radius) * 70)), press.lon - (dx / radius) * 70);
    drawGlobe();
  });
  const lift = (e) => {
    const was = press;
    press = null;
    if (!was || was.moved || e.type === 'pointercancel') return;
    const box = globe.getBoundingClientRect();
    const radius = Math.min(box.width, box.height) / 2 - 3;
    const x = (e.clientX - box.left - box.width / 2) / radius, y = -(e.clientY - box.top - box.height / 2) / radius;
    if (x * x + y * y > 0.98) return;
    const z = Math.sqrt(1 - x * x - y * y);
    const v = add(add(scale(view.r, x), scale(view.u, y)), scale(view.c, z));
    choose([Math.min(5, Math.max(0, Math.floor((90 - latOf(v)) / 30))), Math.floor((lonOf(v) + 180) / 45) % 8]);
  };
  globe.addEventListener('pointerup', lift);
  globe.addEventListener('pointercancel', lift);
  flat.addEventListener('click', (e) => {
    const box = flat.getBoundingClientRect();
    const col = Math.min(7, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * 8)));
    const row = Math.min(5, Math.max(0, Math.floor(((e.clientY - box.top) / box.height) * 6)));
    choose([row, col]);
    settle(Math.max(-60, Math.min(60, LAT(row))), LON(col), 450);
  });

  const onResize = () => draw();
  window.addEventListener('resize', onResize);
  openOverlay(root, { onClose: () => { window.removeEventListener('resize', onResize); onClose?.(); }, focus: root });
  refresh();
  requestAnimationFrame(draw);
  document.fonts?.ready?.then(draw);
}

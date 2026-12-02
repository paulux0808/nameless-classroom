// Letter IV (Steiner): a ruler and a compass, nothing else. Make a corner of the regular pentagon that stands in the circle.
// Points are only ever where lines and circles meet, so every construction is exact; the check just asks whether a point
// that was made (not given) has landed on a corner.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve } from '../../p2/widgets/kit.js';
import { HINTS } from '../story.js';

const EPS = 1e-7;
const MAX_POINTS = 120, MAX_OBJECTS = 24;
export const CORNERS = [72, -72, 144, -144].map((d) => [Math.sin((d * Math.PI) / 180), Math.cos((d * Math.PI) / 180)]);
export const NEAR = 0.012;

// ---------------------------------------------------------------- geometry (math coordinates, the circle has radius 1) ----
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const circleOf = (c, t) => ({ kind: 'c', cx: c[0], cy: c[1], r: dist(c, t) });
const lineOf = (p, q) => {
  const a = q[1] - p[1], b = p[0] - q[0];
  const n = Math.hypot(a, b);
  return { kind: 'l', a: a / n, b: b / n, c: -(a / n * p[0] + b / n * p[1]), p, q };
};
const cc = (u, v) => {
  const d = Math.hypot(v.cx - u.cx, v.cy - u.cy);
  if (d < EPS || d > u.r + v.r + EPS || d < Math.abs(u.r - v.r) - EPS) return [];
  const a = (u.r * u.r - v.r * v.r + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, u.r * u.r - a * a));
  const mx = u.cx + (a * (v.cx - u.cx)) / d, my = u.cy + (a * (v.cy - u.cy)) / d;
  const ox = (-h * (v.cy - u.cy)) / d, oy = (h * (v.cx - u.cx)) / d;
  return h < EPS ? [[mx, my]] : [[mx + ox, my + oy], [mx - ox, my - oy]];
};
const cl = (c, l) => {
  const s = l.a * c.cx + l.b * c.cy + l.c;           // signed distance of the centre from the line
  if (Math.abs(s) > c.r + EPS) return [];
  const fx = c.cx - l.a * s, fy = c.cy - l.b * s;     // foot of the perpendicular
  const h = Math.sqrt(Math.max(0, c.r * c.r - s * s));
  return h < EPS ? [[fx, fy]] : [[fx - l.b * h, fy + l.a * h], [fx + l.b * h, fy - l.a * h]];
};
const ll = (u, v) => {
  const det = u.a * v.b - v.a * u.b;
  if (Math.abs(det) < EPS) return [];
  return [[(u.b * v.c - v.b * u.c) / det, (v.a * u.c - u.a * v.c) / det]];
};
export function intersect(u, v) {
  if (u.kind === 'c' && v.kind === 'c') return cc(u, v);
  if (u.kind === 'c') return cl(u, v);
  if (v.kind === 'c') return cl(v, u);
  return ll(u, v);
}
const sameObject = (u, v) => (u.kind === 'c'
  ? v.kind === 'c' && Math.hypot(u.cx - v.cx, u.cy - v.cy) < EPS && Math.abs(u.r - v.r) < EPS
  : v.kind === 'l' && Math.abs(Math.abs(u.a * v.a + u.b * v.b) - 1) < EPS && Math.abs(u.a * v.p[0] + u.b * v.p[1] + u.c) < EPS && Math.abs(u.a * v.q[0] + u.b * v.q[1] + u.c) < EPS);

/** The drawing board: given points and objects, then what has been drawn, in order. */
export class Board {
  constructor() {
    this.given = [[0, 0, 'O'], [0, 1, 'A'], [0, -1, 'D'], [-1, 0, 'L'], [1, 0, 'R']];
    this.made = [];   // [{ spec: ['c'|'l', i, j] }]
    this.rebuild();
  }

  rebuild() {
    this.points = this.given.map((p) => [...p]);
    const p = this.points;
    this.objects = [circleOf(p[0], p[1]), lineOf(p[3], p[4]), lineOf(p[1], p[2])];
    const specs = this.made;
    this.made = [];
    for (const spec of specs) this.draw(spec[0], spec[1], spec[2]);
  }

  addPoint(q) {
    const at = this.points.findIndex((p) => dist(p, q) < EPS * 10);
    if (at >= 0) return at;
    if (this.points.length >= MAX_POINTS) return -1;
    this.points.push([q[0], q[1], '']);
    return this.points.length - 1;
  }

  /** Draw a circle ('c': centre i through j) or a line ('l': through i and j). Returns '' or the reason it was refused. */
  draw(kind, i, j) {
    if (i === j) return kind === 'c' ? '반지름이 0이에요. 지나갈 점은 다른 점이어야 해요.' : '선은 서로 다른 두 점을 지나야 해요.';
    if (this.made.length >= MAX_OBJECTS) return '그린 선이 너무 많아요. 되돌리거나 처음부터 해 보세요.';
    const P = this.points;
    const object = kind === 'c' ? circleOf(P[i], P[j]) : lineOf(P[i], P[j]);
    if (this.objects.some((o) => sameObject(o, object))) return '같은 선이 이미 있어요.';
    for (const other of this.objects) for (const q of intersect(object, other)) this.addPoint(q);
    this.objects.push(object);
    this.made.push([kind, i, j]);
    return '';
  }

  undo() {
    this.made.pop();
    this.rebuild();
  }

  /** The made point that stands on a corner of the pentagon, as a point index, or -1. */
  corner() {
    for (let k = 5; k < this.points.length; k++) {
      if (CORNERS.some((c) => dist(c, this.points[k]) <= NEAR)) return k;
    }
    return -1;
  }
}

// ---------------------------------------------------------------- the sheet ----
const W = 640, H = 420, OX = 320, OY = 214, R = 128;
const px = (p) => [OX + p[0] * R, OY - p[1] * R];

export function openCompass({ onSolved, onClose }) {
  const board = new Board();
  let tool_ = 'c', first = -1, solved = false, over = null;

  const canvas = el('canvas', { width: W, height: H, 'aria-label': '원과 지름이 그려진 제도판' });
  const ctx = canvas.getContext('2d');
  const prompt = el('p', { class: 'sub readout' });
  const pick = (which, label) => {
    const b = button(label, 'tab', () => { if (solved) return; tool_ = which; first = -1; play('tap'); sync(); paint(); });
    b.dataset.tool = which;
    return b;
  };
  const tabs = [pick('c', '컴퍼스'), pick('l', '자')];
  const undo = button('되돌리기', 'quiet small', () => { if (solved || !board.made.length) return; board.undo(); first = -1; play('page'); paint(); });
  const clear = button('처음부터', 'quiet small', () => { if (solved) return; while (board.made.length) board.undo(); first = -1; play('page'); paint(); });

  const ui = tool({
    kicker: '제도실 · 슈타이너', title: '원 안의 오각형',
    sub: '컴퍼스: 중심이 될 점을 누르고, 지나갈 점을 눌러요. 자: 두 점을 눌러요. 선이 만나는 곳에 점이 생겨요.',
    body: [el('div', { class: 'row tabs' }, ...tabs), canvas, prompt, el('div', { class: 'row' }, undo, clear)],
    hints: HINTS.steiner, cls: 'compassbox', onClose,
  });

  function sync() {
    for (const t of tabs) t.classList.toggle('on', t.dataset.tool === tool_);
    prompt.textContent = first < 0
      ? (tool_ === 'c' ? '컴퍼스: 중심이 될 점을 누르세요.' : '자: 첫 번째 점을 누르세요.')
      : (tool_ === 'c' ? '컴퍼스: 지나갈 점을 누르세요.' : '자: 두 번째 점을 누르세요.');
  }

  const clipped = (l) => {
    // a line as two far-apart points
    const dx = -l.b, dy = l.a, m = [l.p[0], l.p[1]];
    return [[m[0] - dx * 6, m[1] - dy * 6], [m[0] + dx * 6, m[1] + dy * 6]];
  };

  function paint() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#efe6cc';
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    board.objects.forEach((o, n) => {
      const given = n < 3;
      ctx.strokeStyle = given ? 'rgba(40,34,28,0.85)' : 'rgba(110,52,44,0.78)';
      ctx.lineWidth = given ? 2 : 1.6;
      ctx.beginPath();
      if (o.kind === 'c') ctx.arc(OX + o.cx * R, OY - o.cy * R, o.r * R, 0, Math.PI * 2);
      else { const [p, q] = clipped(o).map(px); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); }
      ctx.stroke();
    });
    ctx.restore();
    const hit = board.corner();
    if (hit >= 0) {
      // the pentagon, once a corner stands
      const all = [[0, 1], ...CORNERS].sort((p, q) => Math.atan2(p[0], p[1]) - Math.atan2(q[0], q[1]));
      ctx.strokeStyle = 'rgba(190,140,40,0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      all.forEach((p, n) => (n ? ctx.lineTo(...px(p)) : ctx.moveTo(...px(p))));
      ctx.closePath();
      ctx.stroke();
    }
    board.points.forEach((p, k) => {
      const [x, y] = px(p);
      ctx.beginPath();
      ctx.arc(x, y, k < 5 ? 5 : 4, 0, Math.PI * 2);
      ctx.fillStyle = k === hit ? '#b8860b' : k < 5 ? '#241d17' : '#6e342c';
      ctx.fill();
      if (k === first) { ctx.strokeStyle = '#d99a12'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 11, 0, Math.PI * 2); ctx.stroke(); }
      if (over === k && k !== first) { ctx.strokeStyle = 'rgba(217,154,18,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke(); }
      if (p[2]) {
        ctx.fillStyle = '#241d17';
        ctx.font = '700 15px serif';
        ctx.textAlign = 'center';
        ctx.fillText(p[2], x + (p[2] === 'L' ? -14 : p[2] === 'R' ? 14 : p[2] === 'O' ? 12 : 12), y + (p[2] === 'A' ? -10 : p[2] === 'D' ? 20 : -10));
      }
    });
    ctx.lineWidth = 1;
  }

  const nearest = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
    let best = -1, bd = 26;
    board.points.forEach((p, k) => {
      const [qx, qy] = px(p);
      const d = Math.hypot(qx - x, qy - y);
      if (d < bd) { bd = d; best = k; }
    });
    return best;
  };
  canvas.addEventListener('pointermove', (e) => { const k = nearest(e); if (k !== over) { over = k; paint(); } });
  canvas.addEventListener('pointerdown', (e) => {
    if (solved) return;
    const k = nearest(e);
    if (k < 0) { first = -1; ui.say('점 위를 눌러 주세요. 점은 선이 만나는 곳에만 있어요.', ''); sync(); paint(); return; }
    ui.say('', '');
    if (first < 0) { first = k; play('tap'); sync(); paint(); return; }
    const why = board.draw(tool_, first, k);
    if (why) { play('deny'); ui.say(why, 'bad'); first = -1; sync(); paint(); return; }
    play('quill');
    first = -1;
    sync();
    paint();
    if (board.corner() >= 0) finish();
  });

  function finish() {
    if (solved) return;
    solved = true;
    play('chime');
    ui.say(`선 ${board.made.length}번으로 정오각형의 꼭짓점이 섰어요.`, 'good');
    ui.panel.insertBefore(approve('그림 건네기', () => { closeSheet(); onSolved(); }), ui.panel.querySelector('.hintrow'));
  }

  if (new URLSearchParams(location.search).has('debug')) {
    window.__compass = {
      board,
      run: (steps) => { for (const [k, i, j] of steps) board.draw(k, i, j); paint(); if (board.corner() >= 0) finish(); return board.corner(); },
    };
  }
  sync();
  paint();
  return ui;
}

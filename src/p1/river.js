// Third fragment, last step: the cox steers the eight down the river by its two
// rudder lines. Seen from above on a plain canvas; nothing can sink, a bump only
// slows the boat, and the coach will take the lines if asked.
import { el, button, closeSheet, openOverlay } from '../common/ui.js';
import { BATANG, seeded } from '../common/draw.js';

const COURSE = 100; // length in river units
const HALF = 0.92; // half the width of the water
const SPEED = 7; // units per second
const STROKE = 1.15; // seconds per stroke

/** Where the middle of the river runs, `s` units from the start. */
const middle = (s) => 1.05 * Math.sin(s * 0.087) + 0.32 * Math.sin(s * 0.21 + 1.1) - 0.285;

export function river({ text, onFinish, onClose, play }) {
  const canvas = el('canvas', { role: 'img', 'aria-label': text.sub });
  const call = el('p', { class: 'call', 'aria-live': 'polite' }, text.ready);
  const held = new Set();
  let autopilot = false, finished = false;
  const boat = { s: 0, x: middle(0), vx: 0, slow: 0, clock: -1.4, strokes: 0, bumps: 0 };

  const rope = (label, dir) => {
    const node = button(label, `rope ${dir < 0 ? 'port' : 'starboard'}`, () => {});
    const press = (e) => { e.preventDefault(); node.setPointerCapture?.(e.pointerId); held.add(dir); node.classList.add('held'); };
    const lift = () => { held.delete(dir); node.classList.remove('held'); };
    node.addEventListener('pointerdown', press);
    for (const kind of ['pointerup', 'pointercancel', 'lostpointercapture']) node.addEventListener(kind, lift);
    node.addEventListener('contextmenu', (e) => e.preventDefault());
    return node;
  };
  const left = rope(text.left, -1), right = rope(text.right, 1);
  const auto = button(text.auto, 'quiet auto', () => { autopilot = true; auto.disabled = true; });
  const done = button(text.close, 'primary arrive', () => { closeSheet(); onFinish(); });
  done.hidden = true;
  const ropes = el('div', { class: 'ropes' }, left, right);
  const quit = button('×', 'close', closeSheet, { 'aria-label': '닫기' });
  const root = el('div', { class: 'river', role: 'dialog', 'aria-modal': 'true', 'aria-label': text.label },
    quit, el('h2', {}, text.title), el('p', { class: 'sub' }, text.sub), canvas, call, ropes, auto, done);

  const onKey = (e) => {
    const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
    if (!dir) return;
    e.preventDefault();
    if (e.type === 'keydown') held.add(dir);
    else held.delete(dir);
  };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);

  // scenery fixed along the banks
  const r = seeded(31);
  const trees = Array.from({ length: 150 }, (_, i) => ({ s: i * 0.85 - 12, side: i % 2 ? 1 : -1, off: 0.28 + r() * 1.5, size: 0.14 + r() * 0.2, tone: r() }));
  const ripples = Array.from({ length: 180 }, () => ({ s: r() * (COURSE + 30) - 12, x: r() * 2 - 1, w: 0.05 + r() * 0.12 }));
  const tufts = Array.from({ length: 520 }, () => ({ s: r() * (COURSE + 40) - 14, side: r() < 0.5 ? -1 : 1, off: 0.2 + r() * 2.2, lean: r() - 0.5 }));
  const reeds = Array.from({ length: 90 }, () => ({ s: r() * (COURSE + 30) - 12, side: r() < 0.5 ? -1 : 1, off: 0.03 + r() * 0.08 }));
  // people on the bank cheering near the line
  const crowd = Array.from({ length: 34 }, (_, i) => ({ s: COURSE - 7 + r() * 9, side: i % 2 ? 1 : -1, off: 0.2 + r() * 0.42, tone: ['#c8473d', '#e0b75f', '#3d5f9c', '#e8e2d2', '#7a4a6a'][i % 5], beat: r() * 6 }));

  function step(dt) {
    boat.clock += dt;
    if (boat.clock < 0) return;
    if (!finished) {
      let steer = (held.has(1) ? 1 : 0) - (held.has(-1) ? 1 : 0);
      if (autopilot && !held.size) {
        const want = middle(boat.s + 3.2) - boat.x - boat.vx * 0.55;
        steer = Math.abs(want) < 0.05 ? 0 : Math.sign(want);
      }
      boat.vx += steer * 2.6 * dt;
    }
    boat.vx *= Math.exp(-2.1 * dt);
    boat.x += boat.vx * dt;
    boat.slow = Math.max(0, boat.slow - dt);
    const pace = finished ? Math.max(0, 1 - (boat.s - COURSE) / 6) * 0.5 : boat.slow ? 0.55 : 1;
    boat.s += SPEED * pace * dt;
    const edge = HALF - 0.16;
    const off = boat.x - middle(boat.s);
    if (Math.abs(off) > edge) {
      boat.x = middle(boat.s) + Math.sign(off) * edge;
      boat.vx = -Math.sign(off) * 0.35;
      if (!boat.slow && !finished) {
        boat.slow = 0.9;
        boat.bumps += 1;
        play('stamp');
        call.textContent = text.bump;
      }
    }
    const stroke = Math.floor(boat.clock / STROKE);
    if (!finished && stroke >= boat.strokes) {
      boat.strokes = stroke + 1;
      play('splash');
      if (!boat.slow) call.textContent = stroke === 0 ? text.go : text.calls[(stroke - 1) % text.calls.length];
    }
    if (!finished && boat.s >= COURSE) {
      finished = true;
      held.clear();
      call.textContent = text.arrived;
      play('chime');
      ropes.hidden = auto.hidden = true;
      done.hidden = false;
      done.focus({ preventScroll: true });
    }
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const c = canvas.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const unit = Math.min(w / 5.3, h / 5.2); // pixels per river unit
    const stretch = unit * 0.62; // the way ahead is foreshortened
    const ay = h * 0.7;
    const sx = (x) => w / 2 + x * unit;
    const sy = (s) => ay - (s - boat.s) * stretch;
    const from = boat.s - (h - ay) / stretch - 2, to = boat.s + ay / stretch + 2;

    c.fillStyle = '#5f7c46';
    c.fillRect(0, 0, w, h);
    const bank = (grow, color) => {
      c.fillStyle = color;
      c.beginPath();
      for (let s = from; s <= to + 0.5; s += 0.5) c.lineTo(sx(middle(s) - HALF - grow), sy(s));
      for (let s = to + 0.5; s >= from; s -= 0.5) c.lineTo(sx(middle(s) + HALF + grow), sy(s));
      c.closePath();
      c.fill();
    };
    c.strokeStyle = 'rgba(190,205,130,0.35)';
    c.lineWidth = 1.4;
    for (const t of tufts) {
      if (t.s < from || t.s > to) continue;
      const x = sx(middle(t.s) + t.side * (HALF + t.off)), y = sy(t.s);
      c.beginPath();
      c.moveTo(x - 3, y - 4 + t.lean * 2);
      c.lineTo(x, y);
      c.lineTo(x + 3, y - 5 - t.lean * 2);
      c.stroke();
    }
    bank(0.2, '#8f9c5e');
    bank(0.09, '#c9b283');
    bank(0, '#2f6676');
    bank(-0.24, '#34707f');

    c.strokeStyle = 'rgba(214,238,240,0.32)';
    c.lineWidth = 1.5;
    c.lineCap = 'round';
    for (const p of ripples) {
      if (p.s < from || p.s > to) continue;
      const x = sx(middle(p.s) + p.x * (HALF - 0.12)), y = sy(p.s) + Math.sin(boat.clock * 2 + p.s) * 1.5;
      c.beginPath();
      c.moveTo(x - (p.w * unit) / 2, y);
      c.quadraticCurveTo(x, y - 3, x + (p.w * unit) / 2, y);
      c.stroke();
    }

    c.lineWidth = 1.6;
    for (const reed of reeds) {
      if (reed.s < from || reed.s > to) continue;
      const x = sx(middle(reed.s) + reed.side * (HALF + reed.off)), y = sy(reed.s);
      c.strokeStyle = '#6f7f3a';
      for (const dx of [-4, 0, 4]) {
        c.beginPath();
        c.moveTo(x + dx * 0.4, y + 3);
        c.lineTo(x + dx + Math.sin(boat.clock * 1.6 + reed.s) * 1.5, y - 9);
        c.stroke();
      }
    }

    // the college boathouse and its landing stage at the start
    if (from < 4) {
      const x = sx(middle(1) - HALF - 0.92), y = sy(1), wide = unit * 1.2, tall = unit * 0.9;
      c.fillStyle = '#8a6a48';
      c.fillRect(sx(middle(-1) - HALF) - unit * 0.16, y - tall * 0.2, unit * 0.2, tall * 1.1);
      c.fillStyle = 'rgba(20,30,10,0.3)';
      c.fillRect(x - wide / 2 + 8, y - tall / 2 + 8, wide, tall);
      c.fillStyle = '#e9dfc8';
      c.fillRect(x - wide / 2, y - tall / 2, wide, tall);
      c.fillStyle = '#9d4a3c';
      c.fillRect(x - wide / 2 - 5, y - tall / 2 - 6, wide + 10, tall * 0.48);
      c.fillStyle = '#b25a49';
      c.fillRect(x - wide / 2 - 5, y - tall / 2 - 6, wide + 10, tall * 0.24);
      c.fillStyle = '#1f2c55';
      for (const k of [-0.28, 0, 0.28]) c.fillRect(x + wide * k - wide * 0.07, y + tall * 0.14, wide * 0.14, tall * 0.36);
    }

    for (const p of crowd) {
      if (p.s < from || p.s > to) continue;
      const hop = finished ? Math.abs(Math.sin(boat.clock * 9 + p.beat)) * 4 : 0;
      const x = sx(middle(p.s) + p.side * (HALF + p.off)), y = sy(p.s) - hop;
      c.fillStyle = 'rgba(20,30,10,0.3)';
      c.beginPath();
      c.ellipse(x + 2, y + hop + 6, 6, 3, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = p.tone;
      c.beginPath();
      c.ellipse(x, y, 5, 6.5, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e6b995';
      c.beginPath();
      c.arc(x, y - 7, 3.4, 0, Math.PI * 2);
      c.fill();
    }

    for (const t of trees) {
      if (t.s < from || t.s > to) continue;
      if (t.s > COURSE - 9 && t.s < COURSE + 4 && t.off < 0.75) continue; // room for the crowd
      if (t.s < 5 && t.side < 0 && t.off < 1.9) continue; // and for the boathouse
      const x = sx(middle(t.s) + t.side * (HALF + t.off)), y = sy(t.s), size = t.size * unit;
      c.fillStyle = 'rgba(20,35,15,0.28)';
      c.beginPath();
      c.ellipse(x + size * 0.35, y + size * 0.35, size, size * 0.85, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = t.tone < 0.33 ? '#46683a' : t.tone < 0.66 ? '#587a3c' : '#3d5c37';
      c.beginPath();
      c.arc(x, y, size, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = 'rgba(255,255,220,0.1)';
      c.beginPath();
      c.arc(x - size * 0.25, y - size * 0.25, size * 0.55, 0, Math.PI * 2);
      c.fill();
    }

    // marker buoys, and the finish line with its flags
    for (let s = 10; s < COURSE; s += 10) {
      if (s < from || s > to) continue;
      for (const side of [-1, 1]) {
        c.fillStyle = side < 0 ? '#d9534a' : '#e8e4d4';
        c.beginPath();
        c.arc(sx(middle(s) + side * (HALF - 0.07)), sy(s), unit * 0.045, 0, Math.PI * 2);
        c.fill();
      }
    }
    if (COURSE >= from && COURSE <= to) {
      const x0 = sx(middle(COURSE) - HALF), x1 = sx(middle(COURSE) + HALF), y = sy(COURSE), n = 14, cell = (x1 - x0) / n;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < 2; j++) {
          c.fillStyle = (i + j) % 2 ? '#1f2430' : '#f4f1ea';
          c.fillRect(x0 + i * cell, y - cell + j * cell, cell + 0.5, cell + 0.5);
        }
      }
      for (const x of [x0 - 6, x1 + 6]) {
        c.fillStyle = '#5b4632';
        c.fillRect(x - 1.5, y - 34, 3, 36);
        c.fillStyle = '#d9a642';
        c.beginPath();
        c.moveTo(x, y - 34);
        c.lineTo(x + (x < w / 2 ? -20 : 20), y - 27);
        c.lineTo(x, y - 20);
        c.fill();
      }
    }

    // the eight: eight oars on their strokes, rowers sliding, the cox in the stern
    const length = Math.min(h * 0.38, unit * 2.45), beam = length * 0.085;
    const phase = ((boat.clock % STROKE) + STROKE) % STROKE / STROKE;
    const moving = boat.clock >= 0 && !(finished && boat.s > COURSE + 3);
    const drive = !moving ? 0.5 : phase < 0.42 ? phase / 0.42 : 1 - (phase - 0.42) / 0.58;
    const sweep = 0.62 - drive * 1.18; // radians: blades go from the catch to the finish
    const lean = Math.atan2(boat.vx * unit, SPEED * stretch);
    c.save();
    c.translate(sx(boat.x), ay);
    c.rotate(lean * 0.75);
    if (moving) {
      c.strokeStyle = 'rgba(225,242,244,0.35)';
      c.lineWidth = 2;
      for (const side of [-1, 1]) {
        c.beginPath();
        c.moveTo(side * beam * 0.4, length * 0.5);
        c.quadraticCurveTo(side * beam * 1.8, length * 0.85, side * beam * 3.4, length * 1.15);
        c.stroke();
      }
    }
    for (let k = 0; k < 8; k++) {
      // seat 1 is nearest the bow (top of the screen); even seats row on the left
      const y = -length * 0.28 + k * length * 0.077;
      const side = (k + 1) % 2 === 0 ? -1 : 1;
      const reach = length * 0.36;
      const tipX = side * (beam * 0.5 + Math.cos(sweep) * reach), tipY = y - Math.sin(sweep) * reach;
      c.strokeStyle = '#d8c7a0';
      c.lineWidth = Math.max(1.6, beam * 0.13);
      c.beginPath();
      c.moveTo(side * beam * 0.1, y);
      c.lineTo(tipX, tipY);
      c.stroke();
      c.save();
      c.translate(tipX, tipY);
      c.rotate(Math.atan2(tipY - y, tipX - side * beam * 0.1));
      c.fillStyle = '#1f2c55';
      c.fillRect(-beam * 0.15, -beam * 0.2, beam * 0.95, beam * 0.4);
      c.fillStyle = '#d9b45a';
      c.fillRect(beam * 0.2, -beam * 0.2, beam * 0.2, beam * 0.4);
      c.restore();
      if (moving && phase < 0.1) {
        c.fillStyle = 'rgba(235,248,250,0.7)';
        for (let d = 0; d < 4; d++) {
          c.beginPath();
          c.arc(tipX + side * (d % 2) * 5, tipY + (d - 1.5) * 4, 2.2, 0, Math.PI * 2);
          c.fill();
        }
      }
    }
    c.fillStyle = '#c28b55';
    c.strokeStyle = '#6a4430';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -length * 0.56);
    c.bezierCurveTo(beam * 0.7, -length * 0.3, beam * 0.7, length * 0.28, 0, length * 0.55);
    c.bezierCurveTo(-beam * 0.7, length * 0.28, -beam * 0.7, -length * 0.3, 0, -length * 0.56);
    c.fill();
    c.stroke();
    for (let k = 0; k < 8; k++) {
      const y = -length * 0.28 + k * length * 0.077 + (0.5 - drive) * length * 0.022;
      c.fillStyle = '#1f2c55';
      c.beginPath();
      c.ellipse(0, y, beam * 0.34, beam * 0.24, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#e6b995';
      c.beginPath();
      c.arc(0, y + beam * 0.08, beam * 0.17, 0, Math.PI * 2);
      c.fill();
    }
    const coxY = length * 0.38;
    c.fillStyle = '#f1ead6';
    c.beginPath();
    c.ellipse(0, coxY + beam * 0.1, beam * 0.36, beam * 0.27, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#c9a042';
    c.beginPath();
    c.arc(0, coxY, beam * 0.2, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#b8892f';
    c.beginPath();
    c.moveTo(-beam * 0.06, coxY - beam * 0.2);
    c.lineTo(-beam * 0.18, coxY - beam * 0.55);
    c.lineTo(beam * 0.18, coxY - beam * 0.55);
    c.lineTo(beam * 0.06, coxY - beam * 0.2);
    c.fill();
    c.restore();

    // how far to the line
    const barW = Math.min(160, w * 0.42), bx = w - barW - 12, by = 14;
    c.fillStyle = 'rgba(14,18,34,0.62)';
    c.fillRect(bx - 8, by - 8, barW + 16, 24);
    c.fillStyle = 'rgba(244,242,233,0.25)';
    c.fillRect(bx, by + 1, barW, 6);
    c.fillStyle = '#e0b75f';
    c.fillRect(bx, by + 1, barW * Math.min(1, boat.s / COURSE), 6);
    c.font = `700 14px ${BATANG}`;
    c.textAlign = 'left';
    c.fillStyle = '#f4f2e9';
    if (finished) {
      c.textAlign = 'center';
      c.font = `700 28px ${BATANG}`;
      c.fillText(text.finish, w / 2, h * 0.2);
    }
  }

  let frame = 0, last = 0;
  const tick = (now) => {
    // slow phones take bigger steps, in small slices so the banks still hold
    let dt = Math.min(0.25, last ? (now - last) / 1000 : 0);
    last = now;
    while (dt > 0) {
      step(Math.min(dt, 1 / 60));
      dt -= 1 / 60;
    }
    draw();
    frame = requestAnimationFrame(tick);
  };

  openOverlay(root, {
    focus: left,
    onClose: () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKey);
      onClose?.();
    },
  });
  frame = requestAnimationFrame(tick);
}

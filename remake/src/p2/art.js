// Everything painted at runtime into the shared atlas: the view outside, boards, papers, signs.
import { seeded, BATANG, DODUM } from '../common/draw.js';

import { BOARDS } from './boards.js';
import { paintFace } from '../kit/figure/facepaint.mjs';
import { paintSpec } from '../kit/figure/facespec.mjs';
import { CAST } from './cast.js';
export { TYPEWRITER } from './type.js';

/** The high desert beyond the windows, under a low steel-grey overcast: cold haze, far mountains, flat mesas, black pines. */
function outside(ctx, w, h) {
  const r = seeded(1943);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#5f7691');
  sky.addColorStop(0.42, '#9db0c0');
  sky.addColorStop(0.62, '#cfd8de');
  sky.addColorStop(1, '#a9b4ba');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // a few streaks of cloud
  for (let i = 0; i < 16; i++) {
    const x = r() * w, y = 40 + r() * h * 0.3, rx = 90 + r() * 200, ry = 8 + r() * 14;
    const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
    g.addColorStop(0, 'rgba(226,234,242,0.5)');
    g.addColorStop(1, 'rgba(226,234,242,0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const horizon = h * 0.6;
  // far mountain range
  ctx.fillStyle = '#7d8ba5';
  ctx.beginPath();
  ctx.moveTo(0, horizon);
  for (let x = 0; x <= w; x += 20) ctx.lineTo(x, horizon - 60 - Math.sin(x * 0.006) * 34 - Math.sin(x * 0.019 + 1) * 16 - r() * 5);
  ctx.lineTo(w, horizon);
  ctx.fill();
  // mesas: flat tops, layered cliffs
  const mesa = (x0, x1, top, base, tone) => {
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.moveTo(x0 - 40, base);
    ctx.lineTo(x0, top + 24);
    ctx.lineTo(x0 + 18, top);
    ctx.lineTo(x1 - 18, top + 2);
    ctx.lineTo(x1, top + 26);
    ctx.lineTo(x1 + 50, base);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,42,64,0.22)';
    for (let k = 1; k < 4; k++) ctx.fillRect(x0 + k * 4, top + 10 + k * 18, x1 - x0 - k * 8, 3);
  };
  mesa(w * 0.05, w * 0.3, horizon - 56, horizon + 10, '#838b96');
  mesa(w * 0.42, w * 0.62, horizon - 40, horizon + 10, '#8c949d');
  mesa(w * 0.72, w * 0.97, horizon - 64, horizon + 10, '#7a828e');
  // plain
  const ground = ctx.createLinearGradient(0, horizon, 0, h);
  ground.addColorStop(0, '#9da6a8');
  ground.addColorStop(0.5, '#868f8e');
  ground.addColorStop(1, '#6b7573');
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, w, h - horizon);
  // dry scrub: small dark tufts, denser and larger toward the viewer
  for (let i = 0; i < 380; i++) {
    const x = r() * w, y = horizon + 4 + Math.pow(r(), 1.5) * (h - horizon - 4), s = 1 + (y - horizon) * 0.018;
    ctx.fillStyle = r() < 0.5 ? 'rgba(58,76,72,0.5)' : 'rgba(52,56,60,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y, s * 2.2, s * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // a dirt road running off toward the mesa
  ctx.fillStyle = 'rgba(190,196,198,0.35)';
  ctx.beginPath();
  ctx.moveTo(w * 0.46, horizon + 2);
  ctx.lineTo(w * 0.5, horizon + 2);
  ctx.lineTo(w * 0.62, h);
  ctx.lineTo(w * 0.38, h);
  ctx.fill();
  // black pines, small in the distance
  const pine = (x, y, s) => {
    ctx.fillStyle = '#2f3234';
    ctx.fillRect(x - s * 0.02, y - s * 0.3, s * 0.04, s * 0.3);
    for (let k = 0; k < 5; k++) {
      const yy = y - s * (0.26 + k * 0.16), ww = s * (0.3 - k * 0.045);
      ctx.fillStyle = k % 2 ? '#34504b' : '#3c5a54';
      ctx.beginPath();
      ctx.moveTo(x - ww, yy + s * 0.11);
      ctx.lineTo(x, yy - s * 0.11);
      ctx.lineTo(x + ww, yy + s * 0.11);
      ctx.fill();
    }
  };
  for (let i = 0; i < 12; i++) pine(r() * w, horizon + 14 + r() * (h - horizon - 120), 48 + r() * 56);
  // the double fence of the site, with barbed wire, and a guard tower
  const fenceY = horizon + 52;
  ctx.strokeStyle = 'rgba(38,44,50,0.9)';
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, fenceY + 24);
    ctx.lineTo(x, fenceY - 18);
    ctx.lineTo(x + 8, fenceY - 26);
    ctx.moveTo(x, fenceY - 18);
    ctx.lineTo(x - 8, fenceY - 26);
    ctx.stroke();
  }
  ctx.lineWidth = 1.2;
  for (const dy of [-24, -18, -12]) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 6) ctx.lineTo(x, fenceY + dy + Math.sin(x * 0.7) * 1.4);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(38,44,50,0.5)';
  ctx.lineWidth = 1;
  for (let x = -40; x < w; x += 9) {
    ctx.beginPath();
    ctx.moveTo(x, fenceY + 22);
    ctx.lineTo(x + 40, fenceY - 8);
    ctx.stroke();
  }
  const tower = (x, y) => {
    ctx.fillStyle = '#2b3036';
    for (const dx of [-26, 26]) {
      ctx.beginPath();
      ctx.moveTo(x + dx - 3, y);
      ctx.lineTo(x + dx * 0.5 - 2, y - 120);
      ctx.lineTo(x + dx * 0.5 + 2, y - 120);
      ctx.lineTo(x + dx + 3, y);
      ctx.fill();
    }
    ctx.fillRect(x - 24, y - 124, 48, 36);
    ctx.beginPath();
    ctx.moveTo(x - 32, y - 124);
    ctx.lineTo(x, y - 146);
    ctx.lineTo(x + 32, y - 124);
    ctx.fill();
    ctx.fillStyle = 'rgba(214,226,236,0.9)';
    ctx.fillRect(x - 14, y - 116, 28, 8);
  };
  tower(w * 0.34, fenceY + 24);
  tower(w * 0.83, fenceY + 24);
  // cold haze lying over the plain
  const haze = ctx.createLinearGradient(0, horizon - 80, 0, horizon + 60);
  haze.addColorStop(0, 'rgba(206,218,228,0)');
  haze.addColorStop(0.5, 'rgba(206,218,228,0.42)');
  haze.addColorStop(1, 'rgba(206,218,228,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizon - 80, w, 140);
}

export const PAINTERS = {
  outside,
  ...BOARDS,
  // each person's painted face
  ...Object.fromEntries(Object.entries(CAST).map(([id, c]) => [`face_${id}`, (ctx, w, h) => paintFace(ctx, w, h, paintSpec(c.head))])),
};

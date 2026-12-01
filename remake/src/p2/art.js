// Everything painted at runtime into the shared atlas: the view outside, boards, papers, signs.
import { seeded, BATANG, DODUM } from '../common/draw.js';

export const TYPEWRITER = "'Courier New', 'Nanum Gothic Coding', ui-monospace, monospace";

/** The high desert beyond the windows: haze, far mountains, flat-topped mesas, junipers and pines. */
function outside(ctx, w, h) {
  const r = seeded(1943);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#8fb6e2');
  sky.addColorStop(0.42, '#c9ddec');
  sky.addColorStop(0.62, '#f3e4c4');
  sky.addColorStop(1, '#e6c996');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // a few streaks of cloud
  for (let i = 0; i < 16; i++) {
    const x = r() * w, y = 40 + r() * h * 0.3, rx = 90 + r() * 200, ry = 8 + r() * 14;
    const g = ctx.createRadialGradient(x, y, 4, x, y, rx);
    g.addColorStop(0, 'rgba(255,252,244,0.55)');
    g.addColorStop(1, 'rgba(255,252,244,0)');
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
  ctx.fillStyle = '#9fa9c4';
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
    ctx.fillStyle = 'rgba(120,70,40,0.18)';
    for (let k = 1; k < 4; k++) ctx.fillRect(x0 + k * 4, top + 10 + k * 18, x1 - x0 - k * 8, 3);
  };
  mesa(w * 0.05, w * 0.3, horizon - 56, horizon + 10, '#c49a74');
  mesa(w * 0.42, w * 0.62, horizon - 40, horizon + 10, '#cfa77c');
  mesa(w * 0.72, w * 0.97, horizon - 64, horizon + 10, '#bd9068');
  // plain
  const ground = ctx.createLinearGradient(0, horizon, 0, h);
  ground.addColorStop(0, '#d7b98a');
  ground.addColorStop(1, '#b9946a');
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, w, h - horizon);
  for (let i = 0; i < 520; i++) {
    const x = r() * w, y = horizon + 6 + Math.pow(r(), 1.6) * (h - horizon - 6), s = 2 + (y - horizon) * 0.03;
    ctx.fillStyle = r() < 0.5 ? 'rgba(112,128,78,0.55)' : 'rgba(96,74,50,0.4)';
    ctx.beginPath();
    ctx.ellipse(x, y, s * 1.8, s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // ponderosa pines and junipers
  const pine = (x, y, s) => {
    ctx.fillStyle = '#5d4630';
    ctx.fillRect(x - s * 0.025, y - s * 0.4, s * 0.05, s * 0.4);
    for (let k = 0; k < 5; k++) {
      const yy = y - s * (0.28 + k * 0.17), ww = s * (0.34 - k * 0.05);
      ctx.fillStyle = k % 2 ? '#4f6f48' : '#5d7d52';
      ctx.beginPath();
      ctx.moveTo(x - ww, yy + s * 0.12);
      ctx.lineTo(x, yy - s * 0.12);
      ctx.lineTo(x + ww, yy + s * 0.12);
      ctx.fill();
    }
  };
  for (let i = 0; i < 18; i++) pine(r() * w, horizon + 20 + r() * (h - horizon - 20), 70 + r() * 80);
  const haze = ctx.createLinearGradient(0, horizon - 80, 0, horizon + 40);
  haze.addColorStop(0, 'rgba(255,240,205,0)');
  haze.addColorStop(0.5, 'rgba(255,240,205,0.3)');
  haze.addColorStop(1, 'rgba(255,240,205,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizon - 80, w, 120);
}

export const PAINTERS = {
  outside,
};

// The painted part of a face: skin tone, eyes, brows, mouth, and the marks of age. Canvas only, so it runs in the game.
import { seeded } from '../../common/draw.js';
import { FACE_UV } from './facespec.mjs';

/**
 * spec: { skin, seed, age (0..1), stubble (0..1), eyeColor, brow: { color, thick }, lips, eyeSize, gap, smile, tired }
 * Drawn in head space: x to the side, y up, in metres.
 */
export function paintFace(ctx, w, h, spec) {
  const { x0, x1, y0, y1 } = FACE_UV;
  const k = w / (x1 - x0);
  const X = (x) => (x - x0) * k, Y = (y) => (y1 - y) * (h / (y1 - y0)), L = (v) => v * k;
  const rnd = seeded(spec.seed || 5);
  const age = spec.age ?? 0.3, size = spec.eyeSize ?? 1, E = 0.0315 * (spec.gap ?? 1);
  ctx.fillStyle = spec.skin;
  ctx.fillRect(0, 0, w, h);

  const blob = (x, y, rx, ry, color, alpha) => {
    ctx.save();
    ctx.translate(X(x), Y(y));
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, L(rx));
    g.addColorStop(0, color); g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, L(rx), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  for (const s of [-1, 1]) {
    blob(s * 0.04, -0.042, 0.026, 0.022, 'rgba(205,110,92,1)', 0.2);           // warm cheeks
    blob(s * E, 0.003, 0.027, 0.018, 'rgba(110,70,56,1)', 0.12 + age * 0.08);   // shadow round the eye
    blob(s * E, -0.0155, 0.017, 0.006, 'rgba(100,70,70,1)', 0.08 + age * 0.2); // bag under it
    blob(s * 0.013, -0.024, 0.008, 0.02, 'rgba(90,60,50,1)', 0.1);             // side of the nose
  }
  blob(0, -0.04, 0.016, 0.012, 'rgba(210,120,100,1)', 0.18);                    // nose tip
  blob(0, 0.058, 0.05, 0.03, 'rgba(255,240,225,1)', 0.07);                      // forehead light

  const line = (pts, width, color, alpha = 1) => {
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = L(width);
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))));
    ctx.stroke();
    ctx.restore();
  };

  // ---- marks of age
  if (age > 0.15) {
    for (let i = 0; i < 3; i++) {
      const y = 0.052 + i * 0.012, a = 0.03 - i * 0.004;
      line([[-a, y], [-a * 0.4, y + 0.0012], [a * 0.4, y + 0.0012], [a, y]], 0.0007, 'rgb(110,70,58)', 0.12 * age * (1 - i * 0.2));
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) line([[s * (E + 0.0165), 0.004 - i * 0.003], [s * (E + 0.026), 0.009 - i * 0.0075]], 0.0006, 'rgb(110,70,58)', 0.16 * age);
      line([[s * 0.0225, -0.04], [s * 0.0265, -0.055], [s * 0.0315, -0.068]], 0.0013, 'rgb(120,75,62)', 0.2 * age);
    }
  }

  // ---- eyes
  for (const s of [-1, 1]) {
    const cx = s * E, a = 0.0137 * size, b = 0.0056 * size, tilt = spec.tilt ?? 0.05;
    const P = (u, v) => [X(cx + s * u * a), Y(0.001 + v * b + (u + 1) * 0.5 * tilt * b)];
    const lidDrop = spec.lid ?? 0.74; // < 1: the upper lid covers the top of the iris (calmer, less startled)
    const eye = () => {
      ctx.beginPath();
      ctx.moveTo(...P(-1, 0));
      ctx.bezierCurveTo(...P(-0.55, 1.15 * lidDrop), ...P(0.35, 1.1 * lidDrop), ...P(1, 0.15));
      ctx.bezierCurveTo(...P(0.45, -0.95), ...P(-0.5, -0.8), ...P(-1, 0));
      ctx.closePath();
    };
    ctx.save();
    eye(); ctx.clip();
    const sc = ctx.createLinearGradient(0, Y(0.001 + b), 0, Y(0.001 - b));
    sc.addColorStop(0, '#b3a398'); sc.addColorStop(0.35, '#efebe4'); sc.addColorStop(1, '#ddd2c8');
    ctx.fillStyle = sc; ctx.fillRect(0, 0, w, h);
    const ix = X(cx + s * 0.0007), iy = Y(-0.0004), ir = L(0.0052 * size);
    const ig = ctx.createRadialGradient(ix, iy, ir * 0.15, ix, iy, ir);
    const col = spec.eyeColor || '#5b4030';
    ig.addColorStop(0, col); ig.addColorStop(0.7, col); ig.addColorStop(1, '#1d1612');
    ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(ix, iy, ir, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0b0908'; ctx.beginPath(); ctx.arc(ix, iy, ir * 0.42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath(); ctx.ellipse(ix - ir * 0.34, iy - ir * 0.36, ir * 0.2, ir * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.arc(ix + ir * 0.3, iy + ir * 0.4, ir * 0.12, 0, Math.PI * 2); ctx.fill();
    const lid = ctx.createLinearGradient(0, Y(0.001 + b), 0, Y(0.001 - b * 0.2));
    lid.addColorStop(0, 'rgba(50,30,24,0.6)'); lid.addColorStop(1, 'rgba(50,30,24,0)');
    ctx.fillStyle = lid; ctx.fillRect(0, 0, w, h);
    ctx.restore();
    // lash lines, lid crease, inner corner
    const upper = [[-1, 0], [-0.8, 0.5], [-0.4, 0.95], [0.1, 1.05], [0.6, 0.8], [1, 0.15]].map(([u, v]) => { const p = P(u, v > 0.2 ? v * lidDrop : v); return [p[0], p[1]]; });
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = '#241713'; ctx.lineWidth = L(0.0012);
    ctx.beginPath(); upper.forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
    ctx.lineTo(...P(1.12, 0.32)); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,60,50,0.55)'; ctx.lineWidth = L(0.0005);
    ctx.beginPath(); [[-0.9, -0.1], [-0.4, -0.75], [0.3, -0.85], [0.9, -0.25]].forEach(([u, v], i) => { const p = P(u, v); i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.stroke();
    ctx.strokeStyle = `rgba(105,66,52,${0.4 + age * 0.3})`; ctx.lineWidth = L(0.0007);
    ctx.beginPath(); [[-0.7, 1.0], [-0.2, 1.5], [0.5, 1.42], [1.0, 0.8]].forEach(([u, v], i) => { const p = P(u, v); i ? ctx.lineTo(...p) : ctx.moveTo(...p); }); ctx.stroke();
    ctx.fillStyle = 'rgba(200,110,100,0.7)'; ctx.beginPath(); ctx.arc(...P(-0.93, -0.05), L(0.0009), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ---- brows: many short strokes along an arch
  const bc = spec.brow?.color || '#3a2a20', bt = spec.brow?.thick ?? 0.0042, browY = 0.0215;
  for (const s of [-1, 1]) {
    const at = (t) => {
      const x = E - 0.0125 + t * 0.0405, rise = Math.sin(Math.min(1, t * 1.35) * Math.PI * 0.62) * 0.011 - Math.max(0, t - 0.7) * 0.012;
      return [s * x, browY + rise * (spec.brow?.arch ?? 1)];
    };
    ctx.save();
    ctx.globalAlpha = 0.22; ctx.fillStyle = bc;
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) { const [x, y] = at(i / 12); const th = bt * (1 - (i / 12) * 0.6) * 0.5; i ? ctx.lineTo(X(x), Y(y + th)) : ctx.moveTo(X(x), Y(y + th)); }
    for (let i = 12; i >= 0; i--) { const [x, y] = at(i / 12); const th = bt * (1 - (i / 12) * 0.6) * 0.5; ctx.lineTo(X(x), Y(y - th)); }
    ctx.fill();
    ctx.restore();
    for (let n = 0; n < 150; n++) {
      const t = rnd(), [x, y] = at(t), [x2, y2] = at(Math.min(1, t + 0.04));
      const off = (rnd() - 0.5) * bt * (1 - t * 0.55);
      const dx = (x2 - x) * s, dy = y2 - y, len = Math.hypot(dx, dy) || 1;
      const lift = 0.0016 + (1 - t) * 0.0016, flow = 0.0038 + rnd() * 0.0022;
      const px = x + s * (rnd() - 0.5) * 0.002, py = y + off;
      line([[px, py - lift * 0.4], [px + s * (dx / len) * flow, py + (dy / len) * flow + lift * 0.4]], 0.00048 + rnd() * 0.0003, bc, 0.75);
    }
  }

  // ---- nose
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.globalAlpha = 0.8; ctx.fillStyle = '#3b211d';
    ctx.beginPath(); ctx.ellipse(X(s * 0.0072), Y(-0.0452), L(0.0033), L(0.0019), s * 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    line([[s * 0.0108, -0.0382], [s * 0.0142, -0.0408], [s * 0.0128, -0.0442]], 0.0007, 'rgb(120,70,60)', 0.35);
  }

  // ---- mouth
  const my = -0.0668, mw = 0.0248 * (spec.mouthW ?? 1), up = (spec.smile ?? 0.2) * 0.0035;
  const lip = spec.lips || '#b3695e';
  const curve = (v) => (x) => my + v + up * (x / mw) ** 2;
  const mouth = (sign, depth, color) => {
    ctx.beginPath();
    for (let i = 0; i <= 16; i++) { const x = -mw + (i / 16) * 2 * mw; const y = curve(0)(x); i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)); }
    for (let i = 16; i >= 0; i--) {
      const x = -mw + (i / 16) * 2 * mw, c = 1 - Math.abs(x / mw) ** 2;
      const bow = sign > 0 ? depth * c * (1 + 0.25 * Math.cos((x / mw) * Math.PI * 1.8)) : depth * c;
      ctx.lineTo(X(x), Y(curve(0)(x) + sign * bow));
    }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  };
  ctx.save();
  ctx.globalAlpha = 0.9;
  mouth(1, 0.0098 * (spec.lipFull ?? 1), lip);
  mouth(-1, 0.0118 * (spec.lipFull ?? 1), lip);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.14; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(X(0), Y(my - 0.0065), L(0.006), L(0.0013), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  const cl = []; for (let i = 0; i <= 16; i++) { const x = -mw + (i / 16) * 2 * mw; cl.push([x, curve(0)(x)]); }
  line(cl, 0.0011, '#3b1f1d', 0.9);
  for (const s of [-1, 1]) blob(s * mw, curve(0)(mw) + 0.0004, 0.004, 0.0025, 'rgba(70,35,32,1)', 0.35);

  // ---- stubble over the lower face
  if ((spec.stubble ?? 0) > 0.01) {
    ctx.save();
    ctx.fillStyle = spec.stubbleColor || '#2a2528';
    const n = Math.round(5200 * spec.stubble);
    for (let i = 0; i < n; i++) {
      const x = (rnd() - 0.5) * 0.15, y = -0.11 + rnd() * 0.075;
      const jaw = Math.abs(x) < 0.062 - Math.max(0, 0.04 - (y + 0.11)) * 0.5;
      const mouthZone = Math.abs(x) < mw * 1.05 && y > my - 0.016 && y < my + 0.0125;
      const cheek = y > -0.052 && (Math.abs(x) < 0.03 ? y > -0.05 : Math.abs(x) < 0.064 && y < -0.06 + (0.064 - Math.abs(x)) * 0.35);
      if (!jaw || mouthZone || (y > -0.063 && !(Math.abs(x) < mw && y > -0.06 && y < -0.047) && !cheek)) continue;
      ctx.globalAlpha = 0.18 + rnd() * 0.22;
      ctx.fillRect(X(x), Y(y), L(0.0006), L(0.0006));
    }
    ctx.restore();
  }
  // a little grain so the skin is not flat
  ctx.save();
  for (let i = 0; i < 1400; i++) {
    ctx.globalAlpha = 0.035; ctx.fillStyle = rnd() < 0.5 ? '#fff' : '#5c3a30';
    ctx.fillRect(rnd() * w, rnd() * h, 1.2, 1.2);
  }
  ctx.restore();
}

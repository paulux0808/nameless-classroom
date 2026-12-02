// Everything painted at runtime into the shared atlas: the sky over the city, maps, calendars, boards, rugs, faces.
import { seeded, BATANG, DODUM, wobbly, ring } from '../common/draw.js';
import { paintFace } from '../kit/figure/facepaint.mjs';
import { paintSpec } from '../kit/figure/facespec.mjs';
import { CAST } from './cast.js';
import { LAND, CITIES, projector } from './geo.js';

const text = (c, s, x, y, size, { font = BATANG, weight = 400, align = 'left', color } = {}) => {
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  if (color) c.fillStyle = color;
  c.fillText(s, x, y);
};
const poly = (c, pts, close = true) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (close) c.closePath();
};

/** A closed outline through the midpoints of its corners, so a coast of a few dozen points does not look cut with scissors. */
const smooth = (c, pts) => {
  const n = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.beginPath();
  const m0 = mid(pts[n - 1], pts[0]);
  c.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const m = mid(pts[i], pts[(i + 1) % n]);
    c.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
  }
  c.closePath();
};

// ------------------------------------------------------------------ the sky ----

/** The horizon all the way round: dusk sky, a rose glow in the west, a faint skyline, haze, a few flakes. */
function dome(ctx, w, h) {
  const r = seeded(1829);
  const horizon = h * 0.915;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, '#111a36');
  sky.addColorStop(0.45, '#2b3d6b');
  sky.addColorStop(0.78, '#6c789f');
  sky.addColorStop(1, '#d1a592');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // the glow lies in the west (the middle of the picture), a cool band elsewhere
  const glow = ctx.createRadialGradient(w * 0.5, horizon, 10, w * 0.5, horizon, w * 0.2);
  glow.addColorStop(0, 'rgba(255,170,110,0.75)');
  glow.addColorStop(0.5, 'rgba(240,140,120,0.3)');
  glow.addColorStop(1, 'rgba(240,140,120,0)');
  ctx.save();
  ctx.translate(0, horizon);
  ctx.scale(1, 0.8);
  ctx.translate(0, -horizon);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
  // a handful of first stars
  for (let i = 0; i < 90; i++) {
    const y = r() * horizon * 0.55;
    ctx.fillStyle = `rgba(235,240,255,${0.25 + r() * 0.5})`;
    ctx.fillRect(r() * w, y, 1.6, 1.6);
  }
  // clouds: long dark streaks catching the last light
  for (let i = 0; i < 26; i++) {
    const x = r() * w, y = horizon * (0.25 + r() * 0.5), rx = 80 + r() * 260, ry = 5 + r() * 12;
    const near = Math.abs(((x / w) % 1) - 0.5);
    const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
    const tint = near < 0.2 ? '255,170,140' : '120,130,175';
    g.addColorStop(0, `rgba(${tint},${near < 0.2 ? 0.45 : 0.28})`);
    g.addColorStop(1, `rgba(${tint},0)`);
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
  // the roofs of the city, in two hazy layers, with towers
  const skyline = (base, top, color, seed, towers) => {
    const rr = seeded(seed);
    ctx.fillStyle = color;
    let x = 0;
    ctx.beginPath();
    ctx.moveTo(0, horizon + 4);
    while (x < w) {
      const bw = 10 + rr() * 34, bh = base + rr() * (top - base);
      ctx.lineTo(x, horizon - bh);
      const slope = rr() > 0.55;
      ctx.lineTo(x + bw * (slope ? 0.5 : 1), horizon - bh - (slope ? 6 + rr() * 8 : 0));
      ctx.lineTo(x + bw, horizon - bh);
      x += bw;
    }
    ctx.lineTo(w, horizon + 4);
    ctx.closePath();
    ctx.fill();
    for (const [u, kind, size] of towers) {
      const tx = u * w;
      ctx.fillStyle = color;
      if (kind === 'spire') {
        ctx.fillRect(tx - 5 * size, horizon - 56 * size, 10 * size, 58 * size);
        poly(ctx, [[tx - 7 * size, horizon - 56 * size], [tx, horizon - 100 * size], [tx + 7 * size, horizon - 56 * size]]);
        ctx.fill();
      } else if (kind === 'dome') {
        ctx.fillRect(tx - 24 * size, horizon - 36 * size, 48 * size, 38 * size);
        ctx.beginPath();
        ctx.arc(tx, horizon - 36 * size, 22 * size, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(tx - 2 * size, horizon - 80 * size, 4 * size, 22 * size);
      } else if (kind === 'gate') {
        for (let k = 0; k < 6; k++) ctx.fillRect(tx - 31 * size + k * 12 * size, horizon - 42 * size, 5 * size, 44 * size);
        ctx.fillRect(tx - 36 * size, horizon - 52 * size, 72 * size, 11 * size);
        ctx.fillRect(tx - 12 * size, horizon - 64 * size, 24 * size, 12 * size);
        ctx.fillRect(tx - 8 * size, horizon - 72 * size, 16 * size, 8 * size);
      }
    }
  };
  skyline(8, 40, '#58648c', 11, [[0.012, 'dome', 1.3], [0.06, 'spire', 1.0], [0.94, 'spire', 1.2], [0.99, 'spire', 0.9], [0.35, 'spire', 0.8], [0.67, 'dome', 1.0]]);
  skyline(5, 24, '#303a60', 17, [[0.5, 'gate', 1.0], [0.03, 'spire', 0.8], [0.97, 'dome', 0.9], [0.28, 'spire', 0.7], [0.74, 'spire', 0.9]]);
  // lit windows, smoke
  for (let i = 0; i < 420; i++) {
    ctx.fillStyle = `rgba(255,${190 + r() * 40},${110 + r() * 40},${0.45 + r() * 0.5})`;
    ctx.fillRect(r() * w, horizon - 2 - r() * 26, 1.7, 2.2);
  }
  for (let i = 0; i < 16; i++) {
    const x = r() * w;
    for (let k = 0; k < 5; k++) {
      const px = x + k * 7 + r() * 4, py = horizon - 34 - k * 15, pr = 9 + k * 5;
      const g = ctx.createRadialGradient(px, py, 1, px, py, pr);
      g.addColorStop(0, 'rgba(78,86,120,0.28)');
      g.addColorStop(1, 'rgba(78,86,120,0)');
      ctx.fillStyle = g;
      ctx.fillRect(px - pr, py - pr, pr * 2, pr * 2);
    }
  }
  // haze above the ground, then the snow's own pale edge
  const haze = ctx.createLinearGradient(0, horizon - 70, 0, h);
  haze.addColorStop(0, 'rgba(200,190,210,0)');
  haze.addColorStop(0.55, 'rgba(206,198,214,0.55)');
  haze.addColorStop(1, 'rgba(226,230,242,0.95)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizon - 70, w, h - horizon + 70);
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.35})`;
    ctx.fillRect(r() * w, r() * h * 0.95, 1.4 + r() * 1.2, 1.4 + r() * 1.2);
  }
}

/** The view from the cottage window: pines in the dusk, a smelter's glow far off. */
function froland(ctx, w, h) {
  const r = seeded(1829406);
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, '#23304f');
  sky.addColorStop(0.6, '#7a86a8');
  sky.addColorStop(1, '#d6b8a6');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * 0.74, h * 0.6, 4, w * 0.74, h * 0.6, 260);
  glow.addColorStop(0, 'rgba(255,150,80,0.7)');
  glow.addColorStop(1, 'rgba(255,150,80,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  const pines = (base, size, color, seed, snow) => {
    const rr = seeded(seed);
    for (let x = -20; x < w + 20; x += size * (0.45 + rr() * 0.5)) {
      const hh = size * (1.7 + rr() * 1.3), ww = size * (0.6 + rr() * 0.25);
      ctx.fillStyle = color;
      for (let tier = 0; tier < 5; tier++) {
        const top = base - hh * (0.24 + 0.76 * ((tier + 1) / 5)), bottom = base - hh * (0.1 + 0.62 * (tier / 5));
        const hw = ww * 0.5 * (1 - 0.17 * tier);
        poly(ctx, [[x, top], [x - hw, bottom], [x + hw, bottom]]);
        ctx.fill();
        if (snow) {
          ctx.fillStyle = 'rgba(232,238,252,0.3)';
          poly(ctx, [[x, top], [x - hw * 0.5, top + (bottom - top) * 0.5], [x + hw * 0.5, top + (bottom - top) * 0.5]]);
          ctx.fill();
          ctx.fillStyle = color;
        }
      }
      ctx.fillRect(x - 3, base - hh * 0.12, 6, hh * 0.12 + 2);
    }
  };
  pines(h * 0.64, 70, '#4a5877', 3, false);
  pines(h * 0.7, 110, '#2e3a55', 7, true);
  const ground = ctx.createLinearGradient(0, h * 0.64, 0, h);
  ground.addColorStop(0, '#9aa5c4');
  ground.addColorStop(1, '#e3e8f4');
  ctx.fillStyle = ground;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  pines(h * 0.86, 190, '#1d2740', 11, true);
  for (let i = 0; i < 300; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.5})`;
    ctx.fillRect(r() * w, r() * h, 1.5 + r() * 2, 1.5 + r() * 2);
  }
}

// ------------------------------------------------------------------ paper things ----

function paper(ctx, w, h, base = '#e6d8b4', seed = 5, edge = 0.5) {
  const r = seeded(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    const x = r() * w, y = r() * h, rr = 30 + r() * 120;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, `rgba(120,90,40,${0.02 + r() * 0.035})`);
    g.addColorStop(1, 'rgba(120,90,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75);
  vg.addColorStop(0, 'rgba(90,60,20,0)');
  vg.addColorStop(1, `rgba(90,60,20,${edge * 0.45})`);
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, w, h);
}

/** A chart of the sea and the land round it: the coast drawn with hatching on the water side, as an engraver would. */
function chart(ctx, box, range, { land = '#e6d9b2', sea = '#b9cbca', ink = '#6a5a38' } = {}) {
  const [bx, by, bw, bh] = box;
  const proj = projector(box, range);
  ctx.save();
  ctx.beginPath();
  ctx.rect(bx, by, bw, bh);
  ctx.clip();
  ctx.fillStyle = sea;
  ctx.fillRect(bx, by, bw, bh);
  const shapes = Object.values(LAND).map((pts) => pts.map(proj));
  ctx.strokeStyle = 'rgba(70,92,104,0.4)';
  ctx.lineJoin = 'round';
  for (const [k, off] of [[1, 5], [2, 10], [3, 15], [4, 20]]) {
    ctx.lineWidth = 1.6;
    ctx.globalAlpha = 1 - k * 0.2;
    for (const pts of shapes) {
      ctx.save();
      ctx.translate(-off * 0.5, off * 0.25);
      smooth(ctx, pts);
      ctx.restore();
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = land;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.6;
  for (const pts of shapes) {
    smooth(ctx, pts);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
  return proj;
}

/** The map of Europe on the study wall, with the road to the north lightly dotted. */
function wallMap(ctx, w, h) {
  paper(ctx, w, h, '#ddd0a8', 31, 0.9);
  const box = [60, 100, w - 120, h - 180];
  const proj = chart(ctx, box, [-14, 46, 38, 70]);
  ctx.fillStyle = '#4a3a22';
  for (const k of ['berlin', 'hamburg', 'copenhagen', 'christiania']) {
    const [x, y] = proj(CITIES[k].at);
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  const at = (k) => proj(CITIES[k].at);
  text(ctx, 'Berlin', at('berlin')[0] + 10, at('berlin')[1] + 6, 20, { weight: 700 });
  text(ctx, 'Christiania', at('christiania')[0] - 34, at('christiania')[1] - 12, 18, { weight: 700 });
  text(ctx, 'Hamburg', at('hamburg')[0] - 78, at('hamburg')[1] + 4, 16);
  text(ctx, 'Paris', proj([2.35, 48.85])[0] - 10, proj([2.35, 48.85])[1] + 22, 18);
  text(ctx, 'EUROPA', w / 2, 76, 56, { weight: 700, align: 'center', color: '#3b2f1d' });
  ctx.strokeStyle = '#3b2f1d';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, w - 72, h - 72);
  ctx.lineWidth = 1.2;
  ctx.strokeRect(46, 46, w - 92, h - 92);
  ctx.setLineDash([3, 9]);
  ctx.strokeStyle = '#7a2b25';
  ctx.lineWidth = 3;
  poly(ctx, ['berlin', 'hamburg', 'kiel', 'copenhagen', 'christiania'].map(at), false);
  ctx.stroke();
  ctx.setLineDash([]);
  const cx = w - 190, cy = h - 190;
  ctx.fillStyle = '#4a3a22';
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, len = i % 2 ? 36 : 70;
    poly(ctx, [[cx + Math.cos(a) * len, cy + Math.sin(a) * len], [cx + Math.cos(a + 0.35) * 12, cy + Math.sin(a + 0.35) * 12], [cx, cy], [cx + Math.cos(a - 0.35) * 12, cy + Math.sin(a - 0.35) * 12]]);
    ctx.fill();
  }
  text(ctx, 'N', cx, cy - 82, 22, { weight: 700, align: 'center' });
}

const DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

/** The tear-off almanac: one day on its page. */
export function almanacPainter(date) {
  return (ctx, w, h) => {
    paper(ctx, w, h, '#efe6cd', 41, 0.5);
    ctx.fillStyle = '#7d2a26';
    ctx.fillRect(0, 0, w, h * 0.2);
    text(ctx, MONTHS[date.getMonth()], w / 2, h * 0.135, 54, { weight: 700, align: 'center', color: '#f3e8d0' });
    text(ctx, String(date.getFullYear()), w / 2, h * 0.31, 38, { align: 'center', color: '#5a4630' });
    text(ctx, String(date.getDate()), w / 2, h * 0.64, 210, { weight: 700, align: 'center', color: '#2a2018' });
    text(ctx, DAYS[date.getDay()], w / 2, h * 0.78, 48, { align: 'center', color: '#3b2f1d' });
    ctx.strokeStyle = '#7d2a26';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.2, h * 0.84);
    ctx.lineTo(w * 0.8, h * 0.84);
    ctx.stroke();
    ctx.fillStyle = '#5a4630';
    for (let i = 0; i < 5; i++) ctx.fillRect(w * 0.2 + i * (w * 0.6) / 4 - 2, h * 0.9, 4, 3);
  };
}

/** A sepia print in an oval, hung on the wall: a town in the snow, or a tower on a hill. */
function engraving(landscape) {
  return (ctx, w, h) => {
    const r = seeded(landscape ? 71 : 73);
    paper(ctx, w, h, '#e9dfc2', 43, 0.6);
    ctx.save();
    ctx.beginPath();
    if (landscape) ctx.rect(w * 0.08, h * 0.1, w * 0.84, h * 0.8);
    else ctx.ellipse(w / 2, h * 0.47, w * 0.4, h * 0.38, 0, 0, Math.PI * 2);
    ctx.clip();
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#d9ceb0');
    sky.addColorStop(1, '#bdae8a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(70,52,30,0.7)';
    ctx.lineWidth = 1.2;
    for (let y = 0; y < h; y += 5) {
      ctx.globalAlpha = 0.05 + (y / h) * 0.12;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + r() * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#5b4730';
    // hills, a tower and a few houses
    poly(ctx, [[0, h * 0.7], [w * 0.2, h * 0.55], [w * 0.45, h * 0.66], [w * 0.7, h * 0.5], [w, h * 0.64], [w, h], [0, h]]);
    ctx.fill();
    ctx.fillStyle = '#3b2c1a';
    const tx = w * (landscape ? 0.62 : 0.5);
    ctx.fillRect(tx - 9, h * 0.34, 18, h * 0.2);
    poly(ctx, [[tx - 12, h * 0.34], [tx, h * 0.2], [tx + 12, h * 0.34]]);
    ctx.fill();
    for (let i = 0; i < 9; i++) {
      const x = w * 0.14 + i * (w * 0.08), y = h * (0.62 + (i % 3) * 0.04);
      ctx.fillRect(x, y, 22, 16);
      poly(ctx, [[x - 3, y], [x + 11, y - 12], [x + 25, y]]);
      ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = '#4a3622';
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (landscape) ctx.rect(w * 0.08, h * 0.1, w * 0.84, h * 0.8);
    else ctx.ellipse(w / 2, h * 0.47, w * 0.4, h * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, landscape ? 'Ansicht der Stadt' : 'Der Thurm', w / 2, h * 0.96, Math.round(h * 0.055), { align: 'center', color: '#4a3622' });
  };
}

function clockFace(ctx, w, h) {
  const c = w / 2;
  ctx.fillStyle = '#efe6cd';
  ctx.beginPath();
  ctx.arc(c, c, c, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a2018';
  ctx.lineWidth = 6;
  ctx.stroke();
  const roman = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 - Math.PI / 2;
    text(ctx, roman[i], c + Math.cos(a) * c * 0.76, c + Math.sin(a) * c * 0.76 + 9, 26, { weight: 700, align: 'center', color: '#2a2018' });
  }
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30;
    ctx.fillStyle = '#2a2018';
    ctx.fillRect(c + Math.cos(a) * c * 0.93 - 1, c + Math.sin(a) * c * 0.93 - 1, i % 5 ? 2 : 4, i % 5 ? 2 : 4);
  }
  const hand = (turn, len, width) => {
    const a = turn * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#17120c';
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c - Math.cos(a) * 14, c - Math.sin(a) * 14);
    ctx.lineTo(c + Math.cos(a) * c * len, c + Math.sin(a) * c * len);
    ctx.stroke();
  };
  hand((4 + 36 / 60) / 12, 0.5, 9);
  hand(36 / 60, 0.78, 6);
  ctx.fillStyle = '#17120c';
  ctx.beginPath();
  ctx.arc(c, c, 9, 0, Math.PI * 2);
  ctx.fill();
}

/** A page of a star atlas: the northern sky round the pole. */
function starChart(ctx, w, h) {
  const r = seeded(1828);
  ctx.fillStyle = '#16213d';
  ctx.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, R = h * 0.46;
  ctx.strokeStyle = 'rgba(180,200,235,0.35)';
  ctx.lineWidth = 1.6;
  for (let k = 1; k <= 4; k++) { ctx.beginPath(); ctx.arc(cx, cy, (R * k) / 4, 0, Math.PI * 2); ctx.stroke(); }
  for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(240,200,120,0.6)';
  ctx.beginPath(); ctx.ellipse(cx + R * 0.1, cy + R * 0.12, R * 0.92, R * 0.76, 0.3, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 240; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * R, s = 0.8 + r() * r() * 3.2;
    ctx.fillStyle = `rgba(245,240,225,${0.5 + r() * 0.5})`;
    ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s, 0, Math.PI * 2); ctx.fill();
  }
  const dipper = [[0.42, 0.1], [0.5, 0.2], [0.5, 0.32], [0.38, 0.4], [0.3, 0.55], [0.22, 0.66], [0.1, 0.64]].map(([x, y]) => [cx + (x - 0.3) * R * 1.3, cy + (y - 0.25) * R * 1.4]);
  ctx.strokeStyle = 'rgba(210,225,255,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); dipper.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  ctx.fillStyle = '#fff';
  for (const [x, y] of dipper) { ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); }
  const cass = [[-0.45, -0.1], [-0.35, -0.32], [-0.25, -0.16], [-0.16, -0.34], [-0.05, -0.18]].map(([x, y]) => [cx + x * R, cy + y * R]);
  ctx.beginPath(); cass.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
  for (const [x, y] of cass) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(235,225,190,0.9)';
  text(ctx, 'Polaris', cx + 12, cy - 10, 22);
  text(ctx, 'Ursa Major', dipper[3][0] + 8, dipper[3][1] + 28, 22);
  text(ctx, 'Cassiopeia', cass[1][0] - 40, cass[1][1] - 16, 22);
  text(ctx, 'CÆLUM  BOREALE', w / 2, 52, 34, { weight: 700, align: 'center' });
}

function globeSky(ctx, w, h) {
  const r = seeded(77);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1b2646');
  g.addColorStop(1, '#2a3860');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(200,215,240,0.2)';
  for (let k = 1; k < 12; k++) { ctx.beginPath(); ctx.moveTo((k * w) / 12, 0); ctx.lineTo((k * w) / 12, h); ctx.stroke(); }
  for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(0, (k * h) / 6); ctx.lineTo(w, (k * h) / 6); ctx.stroke(); }
  for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(250,244,228,${0.4 + r() * 0.6})`; ctx.fillRect(r() * w, r() * h, 1 + r() * 2.4, 1 + r() * 2.4); }
  ctx.strokeStyle = 'rgba(235,205,130,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) { const x = (i / 40) * w, y = h / 2 + Math.sin((i / 40) * Math.PI * 2) * h * 0.2; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
  ctx.stroke();
}

// ------------------------------------------------------------------ boards ----

function chalkboard(ctx, w, h, seed, draw) {
  const r = seeded(seed);
  ctx.fillStyle = '#26332d';
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) {
    const x = r() * w, y = r() * h, rx = 60 + r() * 220, ry = 16 + r() * 60;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((r() - 0.5) * 0.5);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(220,230,220,${0.02 + r() * 0.035})`);
    g.addColorStop(1, 'rgba(220,230,220,0)');
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  const chalk = document.createElement('canvas');
  chalk.width = w; chalk.height = h;
  const c = chalk.getContext('2d');
  c.strokeStyle = c.fillStyle = '#ecefe6';
  c.lineWidth = Math.max(3, w / 380);
  c.lineCap = 'round'; c.lineJoin = 'round';
  draw(c, r, w, h);
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < w * h / 34; i++) { c.fillStyle = r() > 0.5 ? 'rgba(0,0,0,0.7)' : 'rgba(0,0,0,0.35)'; c.fillRect(r() * w, r() * h, 2.2 * (0.5 + r()), 2.2 * (0.5 + r())); }
  ctx.drawImage(chalk, 0, 0);
}

function lectureBoard(ctx, w, h) {
  chalkboard(ctx, w, h, 3, (c, r) => {
    text(c, 'Reihen', 110, 150, 96, { weight: 700 });
    wobbly(c, [[104, 176], [470, 170]], 3, r);
    text(c, '1 − ½ + ⅓ − ¼ + ⅕ − …  =  0,6931…', 110, 330, 82);
    c.fillStyle = '#e8d9a0';
    text(c, '1 + ⅓ − ½ + ⅕ + ⅐ − ¼ + …  =  ?', 110, 470, 82);
    c.fillStyle = '#ecefe6';
    // two piles and a number line
    c.strokeStyle = '#a9d4f1';
    wobbly(c, [[110, 590], [1000, 586]], 3, r);
    for (let k = 0; k <= 4; k++) { wobbly(c, [[110 + k * 222, 576], [110 + k * 222, 604]], 2, r); text(c, String(k * 0.5), 110 + k * 222, 650, 38, { align: 'center' }); }
    c.strokeStyle = '#ecefe6';
    for (let i = 0; i < 5; i++) { wobbly(c, [[1170 + i * 6, 560 - i * 40], [1330 - i * 6, 556 - i * 40]], 3, r); wobbly(c, [[1430 + i * 4, 560 - i * 28], [1580 - i * 4, 556 - i * 28]], 3, r); }
    text(c, '+', 1245, 620, 50); text(c, '−', 1495, 620, 56);
    c.fillStyle = '#e8d9a0';
    text(c, 'Die Summe hängt von der Ordnung ab.', 110, 740, 50);
  });
}

function drawing(ctx, w, h) {
  paper(ctx, w, h, '#ece3c8', 51, 0.5);
  const cx = w * 0.5, cy = h * 0.54, R = h * 0.33;
  ctx.strokeStyle = 'rgba(60,50,40,0.85)';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(cx - R * 1.25, cy); ctx.lineTo(cx + R * 1.25, cy); ctx.moveTo(cx, cy - R * 1.25); ctx.lineTo(cx, cy + R * 1.25); ctx.stroke();
  ctx.strokeStyle = 'rgba(90,70,60,0.55)';
  ctx.beginPath(); ctx.arc(cx - R, cy, R, -1.05, 1.05); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx - R / 2, cy, R * 1.118, -0.4, 0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - R / 2, cy - R * 0.9); ctx.lineTo(cx - R / 2, cy + R * 0.9); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,50,40,0.7)';
  ctx.lineWidth = 2.2;
  const v = [0, 1, 2, 3, 4].map((k) => [cx + Math.sin((k * 2 * Math.PI) / 5) * R, cy - Math.cos((k * 2 * Math.PI) / 5) * R]);
  poly(ctx, v); ctx.stroke();
  ctx.fillStyle = 'rgba(60,50,40,0.9)';
  for (const [x, y] of v) { ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); }
  text(ctx, 'Das regelmässige Fünfeck', w * 0.08, h * 0.12, 40, { weight: 700, color: 'rgba(50,40,30,0.9)' });
  text(ctx, 'O', cx - 24, cy + 30, 28, { color: 'rgba(50,40,30,0.9)' });
}

function wallSheet(ctx, w, h) {
  paper(ctx, w, h, '#ebe2c6', 53, 0.6);
  ctx.strokeStyle = 'rgba(70,50,35,0.85)';
  ctx.lineWidth = 2.4;
  const cy = h * 0.52, R = h * 0.36;
  for (const [cx, rr, a0] of [[w * 0.25, R, 0], [w * 0.5, R, 0.3], [w * 0.75, R, 0.6]]) {
    ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke();
    const v = [0, 1, 2, 3, 4].map((k) => [cx + Math.sin(a0 + (k * 2 * Math.PI) / 5) * rr, cy - Math.cos(a0 + (k * 2 * Math.PI) / 5) * rr]);
    poly(ctx, [v[0], v[2], v[4], v[1], v[3]]); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,50,40,0.7)';
    poly(ctx, v); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,50,35,0.85)';
  }
}

function typeCase(ctx, w, h) {
  ctx.fillStyle = '#8f7048';
  ctx.fillRect(0, 0, w, h);
  const r = seeded(9);
  const cols = 16, rows = 8;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) {
      const x = (i / cols) * w, y = (j / rows) * h;
      ctx.fillStyle = '#4a3622';
      ctx.fillRect(x + 3, y + 3, w / cols - 6, h / rows - 6);
      ctx.fillStyle = '#2b2b30';
      for (let k = 0; k < 6; k++) ctx.fillRect(x + 7 + (k % 3) * 8, y + 8 + Math.floor(k / 3) * 12 + r() * 2, 4 + r() * 3, 8 + r() * 3);
    }
  }
}

/** A woven rug: border, medallion, scattered motifs. */
function rugPainter(seed, field, border, accent) {
  return (ctx, w, h) => {
    const r = seeded(seed);
    ctx.fillStyle = border;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(w * 0.03, h * 0.03, w * 0.94, h * 0.94);
    ctx.fillStyle = border;
    ctx.fillRect(w * 0.05, h * 0.05, w * 0.9, h * 0.9);
    ctx.fillStyle = field;
    ctx.fillRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = i % 2 ? accent : '#d8c79a';
      const x = w * 0.06 + (i / 40) * w * 0.88;
      ctx.fillRect(x, h * 0.065, w * 0.012, h * 0.02);
      ctx.fillRect(x, h * 0.915, w * 0.012, h * 0.02);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(2, w / 160);
    for (const k of [0.34, 0.24, 0.14]) {
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w * k, h * k * 0.9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#d8c79a';
    for (let i = 0; i < 90; i++) ctx.fillRect(w * 0.12 + r() * w * 0.76, h * 0.12 + r() * h * 0.76, 3 + r() * 5, 3 + r() * 5);
    ctx.fillStyle = 'rgba(0,0,0,0.05)';
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
  };
}

export const PAINTERS = {
  dome, froland, wallMap, almanac: almanacPainter(new Date(1828, 11, 19)), engravingA: engraving(false), engravingB: engraving(true),
  clockFace, starChart, globeSky, lectureBoard, drawing, wallSheet, typeCase,
  rugStudy: rugPainter(1, '#6d2e35', '#26382c', '#b8964f'),
  rugLecture: rugPainter(2, '#3e5a4a', '#5a4630', '#c9b074'),
  rugObs: rugPainter(3, '#3b4f68', '#22304a', '#c9b074'),
  rugDrawing: rugPainter(4, '#8b4b35', '#3a2a20', '#d0b46c'),
  rugPress: rugPainter(5, '#4a5f46', '#2a2f2a', '#c0a56a'),
  rugCottage: rugPainter(6, '#7a6a52', '#4a3a2a', '#b89a64'),
  ...Object.fromEntries(Object.entries(CAST).map(([id, c]) => [`face_${id}`, (ctx, w, h) => paintFace(ctx, w, h, paintSpec(c.head))])),
};
export { text as paintText, paper as paintPaper, poly as paintPoly, smooth as paintSmooth, chart as paintChart };

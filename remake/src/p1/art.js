// Part 1 pictures and writing, painted onto the room's canvas atlas.
import { BATANG, DODUM, seeded, wobbly, ring, speckle, star } from '../common/draw.js';
import { CH1, CH2, CH3, CREW, SCIENTISTS, SKY, GRID, ROME } from './story.js';

/** Jupiter with its four large moons, used on the board and through the telescope. */
export function jupiterBands(ctx, cx, cy, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#e8d2ab';
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  const bands = [[-0.62, 0.13, '#c79c72'], [-0.3, 0.16, '#b7825c'], [0.02, 0.08, '#efe1c4'], [0.28, 0.18, '#bd8a62'], [0.66, 0.12, '#c9a27c']];
  for (const [y, h, color] of bands) {
    ctx.fillStyle = color;
    ctx.fillRect(cx - radius, cy + y * radius - (h * radius) / 2, radius * 2, h * radius);
  }
  ctx.fillStyle = '#a65a43';
  ctx.beginPath();
  ctx.ellipse(cx + radius * 0.36, cy + radius * 0.29, radius * 0.17, radius * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  const shade = ctx.createRadialGradient(cx - radius * 0.35, cy - radius * 0.35, radius * 0.1, cx, cy, radius);
  shade.addColorStop(0, 'rgba(255,255,255,0.14)');
  shade.addColorStop(0.7, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(40,20,10,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();
}

/** The green board with its old eraser clouds; `draw` writes on it in chalk. */
function chalkboard(ctx, w, h, seed, draw) {
  const r = seeded(seed);
  ctx.fillStyle = '#2d5041';
  ctx.fillRect(0, 0, w, h);
  // eraser clouds
  for (let i = 0; i < 70; i++) {
    const x = r() * w, y = r() * h, rx = 60 + r() * 200, ry = 18 + r() * 55;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((r() - 0.5) * 0.5);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(225,235,225,${0.018 + r() * 0.03})`);
    g.addColorStop(1, 'rgba(225,235,225,0)');
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const chalk = document.createElement('canvas');
  chalk.width = w;
  chalk.height = h;
  const c = chalk.getContext('2d');
  c.strokeStyle = c.fillStyle = '#f1efe4';
  c.lineWidth = 5;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  draw(c, r);
  // chalk grain: nibble tiny holes out of the strokes
  c.globalCompositeOperation = 'destination-out';
  speckle(c, w, h, 26000, ['rgba(0,0,0,0.75)', 'rgba(0,0,0,0.4)'], 2.6, r);
  ctx.drawImage(chalk, 0, 0);
  speckle(ctx, w, h, 2400, ['rgba(240,240,230,0.13)'], 2, r);
}

/** First lesson: a striped world, four companions and today's question. */
function board(ctx, w, h) {
  chalkboard(ctx, w, h, 41, (c, r) => {
    // the drawing on the left: a striped world and four small companions
    const cx = 360, cy = 300;
    wobbly(c, ring(cx, cy, 118, 112), 3, r);
    for (const dy of [-58, -18, 26, 66]) {
      const half = Math.sqrt(118 * 118 - dy * dy) - 6;
      wobbly(c, [[cx - half, cy + dy], [cx, cy + dy + 8], [cx + half, cy + dy]], 3, r);
    }
    for (const [x, y] of [[132, 312], [190, 298], [556, 296], [662, 284]]) {
      c.beginPath();
      c.arc(x, y, 13, 0, Math.PI * 2);
      c.fill();
    }
    c.font = `700 62px ${BATANG}`;
    c.textAlign = 'center';
    c.fillText('1610년 1월', cx, 106);
    c.font = `400 46px ${BATANG}`;
    c.fillText('작은 별 넷이 곁을 맴돌았다', cx, 498);

    // the lesson on the right
    c.textAlign = 'left';
    c.font = `700 58px ${BATANG}`;
    c.fillText('오늘의 질문', 840, 130);
    wobbly(c, [[838, 156], [1130, 150]], 3, r);
    c.font = `400 48px ${BATANG}`;
    c.fillText('누가 가장 먼저 보았을까?', 840, 244);
    c.fillStyle = '#f2d878';
    c.fillText('숙제: 벽의 액자를', 840, 330);
    c.fillText('끝까지 읽어 올 것', 840, 398);
    c.strokeStyle = '#f2d878';
    star(c, 1350, 520, 44);
    c.stroke();
    c.strokeStyle = '#f1efe4';
    wobbly(c, [[1190, 560], [1290, 536]], 3, r);
    c.fillStyle = 'rgba(241,239,228,0.4)';
    c.font = `400 30px ${DODUM}`;
    c.fillText('주번: 창문 닫고 갈 것', 1100, 604);
  });
}

function clockFace(ctx, w, h) {
  const cx = w / 2, cy = h / 2, R = w / 2;
  ctx.fillStyle = '#f4eee0';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ctx.fillStyle = '#2b2a28';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, long = i % 5 === 0;
    ctx.lineWidth = long ? 7 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * R * 0.93, cy - Math.cos(a) * R * 0.93);
    ctx.lineTo(cx + Math.sin(a) * R * (long ? 0.84 : 0.89), cy - Math.cos(a) * R * (long ? 0.84 : 0.89));
    ctx.stroke();
  }
  ctx.font = `700 40px ${BATANG}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2;
    ctx.fillText(String(n), cx + Math.sin(a) * R * 0.69, cy - Math.cos(a) * R * 0.69);
  }
}

const CONSTELLATIONS = [
  { name: '오리온자리', label: [120, 318], stars: [[78, 156], [160, 138], [102, 214], [122, 222], [143, 229], [92, 292], [178, 280]], lines: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] },
  { name: '큰곰자리', label: [296, 190], stars: [[212, 92], [246, 108], [276, 112], [308, 130], [316, 162], [372, 168], [380, 130]], lines: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]] },
  { name: '카시오페이아', label: [292, 420], stars: [[218, 350], [252, 386], [286, 360], [326, 392], [362, 354]], lines: [[0, 1], [1, 2], [2, 3], [3, 4]] },
];

function starChartArt(ctx, w, h) {
  const r = seeded(17);
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1d2745');
  g.addColorStop(1, '#2d3b5e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 420, ['rgba(255,255,255,0.7)', 'rgba(255,240,200,0.5)', 'rgba(200,220,255,0.45)'], 1.8, r);
  ctx.strokeStyle = 'rgba(214,186,120,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.beginPath();
  ctx.arc(w / 2, 265, 195, 0, Math.PI * 2);
  ctx.stroke();
  for (const c of CONSTELLATIONS) {
    ctx.strokeStyle = 'rgba(205,220,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const [a, b] of c.lines) {
      ctx.moveTo(...c.stars[a]);
      ctx.lineTo(...c.stars[b]);
    }
    ctx.stroke();
    ctx.fillStyle = '#fff4cf';
    for (const [x, y] of c.stars) {
      star(ctx, x, y, 9, 4, 0.3);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(225,232,250,0.85)';
    ctx.font = `400 22px ${DODUM}`;
    ctx.textAlign = 'center';
    ctx.fillText(c.name, c.label[0], c.label[1]);
  }
  ctx.fillStyle = '#e4c478';
  ctx.font = `700 44px ${BATANG}`;
  ctx.textAlign = 'center';
  ctx.fillText('겨울 밤하늘', w / 2, h - 42);
}

function outside(ctx, w, h) {
  const r = seeded(63);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#9cc3ee');
  sky.addColorStop(0.55, '#d9e6ee');
  sky.addColorStop(0.75, '#fbe9c6');
  sky.addColorStop(1, '#f3d7a4');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const puff = (x, y, rx, ry, color) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.25, 0, 0, rx);
    g.addColorStop(0, color);
    g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  for (let i = 0; i < 34; i++) puff(r() * w, 60 + r() * h * 0.4, 40 + r() * 90, 16 + r() * 28, 'rgba(255,253,247,0.62)');
  // far town
  for (let layer = 0; layer < 2; layer++) {
    const base = h * (0.74 + layer * 0.06);
    for (let x = -30; x < w; x += 46 + r() * 50) {
      const bw = 44 + r() * 64, bh = 34 + r() * 70 - layer * 10;
      ctx.fillStyle = layer ? ['#c8b3a0', '#b9a79d', '#d3c0a4'][Math.floor(r() * 3)] : '#b5bccb';
      ctx.fillRect(x, base - bh, bw, h - base + bh);
      ctx.fillStyle = layer ? ['#a8685a', '#8e6a62', '#7f7a80'][Math.floor(r() * 3)] : '#9aa3b8';
      ctx.beginPath();
      ctx.moveTo(x - 6, base - bh);
      ctx.lineTo(x + bw / 2, base - bh - 22 - r() * 14);
      ctx.lineTo(x + bw + 6, base - bh);
      ctx.fill();
      if (layer) {
        ctx.fillStyle = 'rgba(255,230,170,0.75)';
        for (let wx = x + 10; wx < x + bw - 12; wx += 20) ctx.fillRect(wx, base - bh + 14, 8, 12);
      }
    }
  }
  // near trees
  const tree = (x, y, size) => {
    ctx.fillStyle = '#6b5842';
    ctx.fillRect(x - size * 0.06, y, size * 0.12, h - y);
    for (let i = 0; i < 46; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * size * 0.55;
      const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.8;
      const light = py < y ? 1 : 0;
      ctx.fillStyle = light ? ['#a9b873', '#b9bd76', '#94ac6a'][Math.floor(r() * 3)] : ['#78955d', '#6c8a58', '#86a064'][Math.floor(r() * 3)];
      ctx.beginPath();
      ctx.arc(px, py, size * (0.13 + r() * 0.1), 0, Math.PI * 2);
      ctx.fill();
    }
  };
  tree(w * 0.1, h * 0.78, 150);
  tree(w * 0.43, h * 0.86, 120);
  tree(w * 0.8, h * 0.76, 170);
  tree(w * 0.96, h * 0.85, 130);
  const haze = ctx.createLinearGradient(0, 0, 0, h);
  haze.addColorStop(0, 'rgba(255,246,224,0.05)');
  haze.addColorStop(1, 'rgba(255,238,200,0.28)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, h);
}

export function notebookPage(ctx, w, h, lines, side, doodle = true) {
  const r = seeded(side === 'L' ? 3 : 4);
  // a little darker than real paper: sunlight in the room brightens it back
  ctx.fillStyle = '#e2dccb';
  ctx.fillRect(0, 0, w, h);
  const shade = ctx.createLinearGradient(side === 'L' ? w : 0, 0, side === 'L' ? w - 90 : 90, 0);
  shade.addColorStop(0, 'rgba(90,70,40,0.3)');
  shade.addColorStop(1, 'rgba(90,70,40,0)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(90,130,180,0.35)';
  ctx.lineWidth = 2;
  for (let y = 74; y < h - 20; y += 34) {
    ctx.beginPath();
    ctx.moveTo(14, y);
    ctx.lineTo(w - 14, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(190,80,70,0.45)';
  ctx.beginPath();
  ctx.moveTo(52, 10);
  ctx.lineTo(52, h - 10);
  ctx.stroke();
  ctx.fillStyle = '#1d2748';
  ctx.textAlign = 'left';
  lines.forEach((line, i) => {
    ctx.font = i === 0 && side === 'L' ? `700 31px ${BATANG}` : `700 24px ${BATANG}`;
    ctx.fillText(line, 62 + (r() - 0.5) * 4, 68 + i * 34);
  });
  if (side === 'R' && doodle) {
    ctx.strokeStyle = '#2b3556';
    ctx.lineWidth = 3;
    wobbly(ctx, [[214, 420], [318, 420], [318, 474], [214, 474], [214, 420]], 2, r);
    wobbly(ctx, [[214, 420], [236, 394], [340, 394], [318, 420]], 2, r);
    wobbly(ctx, [[340, 394], [340, 446], [318, 474]], 2, r);
    ctx.fillStyle = '#c9922c';
    star(ctx, 190, 400, 20);
    ctx.fill();
  }
}

// Rough, made-up outlines: enough to read as a globe from across a room.
const LANDS = [
  [-102, 46, 34, 22], [-86, 18, 14, 9], [-62, -12, 18, 30], [-42, 72, 15, 10], [18, 6, 24, 30], [16, 50, 22, 11],
  [86, 50, 56, 22], [78, 22, 11, 13], [106, 14, 11, 11], [134, -25, 19, 13], [46, 24, 11, 9], [140, 38, 4, 7],
];

export function globeMap(ctx, w, h, grid = true) {
  const r = seeded(29);
  ctx.fillStyle = '#467a99';
  ctx.fillRect(0, 0, w, h);
  const X = (lon) => ((lon + 180) / 360) * w, Y = (lat) => ((90 - lat) / 180) * h;
  for (const [lon, lat, rx, ry] of LANDS) {
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * Math.PI * 2, k = 0.72 + r() * 0.5;
      const x = X(lon + Math.cos(a) * rx * k), y = Y(lat + Math.sin(a) * ry * k);
      ctx[i ? 'lineTo' : 'moveTo'](x, y);
    }
    ctx.closePath();
    ctx.fillStyle = lat > 60 ? '#d9d6c4' : ['#c4ac6e', '#b3a468', '#a99a63'][Math.floor(r() * 3)];
    ctx.fill();
  }
  ctx.fillStyle = '#e6e6de';
  ctx.fillRect(0, Y(-70), w, h - Y(-70));
  if (!grid) return;
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 30) ctx.strokeRect(X(lon), 0, 0.5, h);
  for (let lat = -60; lat <= 60; lat += 30) ctx.strokeRect(0, Y(lat), w, 0.5);
}

function screen(ctx, w, h) {
  ctx.fillStyle = '#17211f';
  ctx.fillRect(0, 0, w, h);
  const g = ctx.createRadialGradient(w * 0.35, h * 0.3, 10, w / 2, h / 2, w * 0.7);
  g.addColorStop(0, 'rgba(150,190,175,0.16)');
  g.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(130,230,150,0.85)';
  ctx.font = `400 26px ${DODUM}`;
  ctx.textAlign = 'left';
  ctx.fillText('> 아직 열 수 없습니다', 22, 58);
  ctx.fillRect(22, 78, 16, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 2);
}

/** Eight drum windows: year (4), month (2), day (2). */
export function dials(ctx, w, h, digits) {
  ctx.fillStyle = '#6e5424';
  ctx.fillRect(0, 0, w, h);
  const gaps = [0, 0, 0, 0, 12, 12, 24, 24];
  const cell = (w - 24 - 16) / 8;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(h * 0.66)}px ${DODUM}`;
  for (let i = 0; i < 8; i++) {
    const x = 6 + i * cell + gaps[i];
    const g = ctx.createLinearGradient(0, 4, 0, h - 4);
    g.addColorStop(0, '#9b8f74');
    g.addColorStop(0.5, '#f6efdc');
    g.addColorStop(1, '#8f836a');
    ctx.fillStyle = g;
    ctx.fillRect(x + 2, 6, cell - 4, h - 12);
    ctx.fillStyle = '#241d10';
    ctx.fillText(digits[i] ?? '0', x + cell / 2, h / 2 + 2);
  }
}

function notes(ctx, w, h) {
  const r = seeded(57);
  ctx.fillStyle = '#b98a5c';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 5200, ['rgba(90,55,25,0.35)', 'rgba(235,200,150,0.3)'], 2.4, r);
  const sheets = [[34, 36, 150, 190, '#f3efe2', '별 관측회'], [214, 58, 128, 120, '#f4dd8e', '청소 당번'], [368, 30, 128, 168, '#e9eef2', '시간표'], [96, 254, 170, 104, '#e9c4bd', '분실물'], [318, 228, 150, 128, '#d7e3c6', '도서 반납']];
  for (const [x, y, sw, sh, color, title] of sheets) {
    ctx.save();
    ctx.translate(x + sw / 2, y + sh / 2);
    ctx.rotate((r() - 0.5) * 0.12);
    ctx.fillStyle = 'rgba(60,35,15,0.28)';
    ctx.fillRect(-sw / 2 + 5, -sh / 2 + 7, sw, sh);
    ctx.fillStyle = color;
    ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
    ctx.fillStyle = '#3b3a36';
    ctx.textAlign = 'center';
    ctx.font = `700 25px ${BATANG}`;
    ctx.fillText(title, 0, -sh / 2 + 38);
    ctx.fillStyle = 'rgba(60,60,55,0.4)';
    for (let yy = -sh / 2 + 58; yy < sh / 2 - 14; yy += 17) ctx.fillRect(-sw / 2 + 16, yy, (sw - 32) * (0.55 + r() * 0.45), 4);
    ctx.fillStyle = '#b1453a';
    ctx.beginPath();
    ctx.arc(0, -sh / 2 + 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ------------------------------------------------------ scientist cards ----
const INK = '#2a2a3c';

export function emblem(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = ctx.fillStyle = INK;
  const stroke = (w) => { ctx.lineWidth = w; ctx.stroke(); };
  if (kind === 'apple') {
    ctx.fillStyle = '#b8433a';
    ctx.beginPath();
    ctx.moveTo(0, -30);
    ctx.bezierCurveTo(30, -52, 64, -26, 52, 18);
    ctx.bezierCurveTo(42, 56, 14, 62, 0, 50);
    ctx.bezierCurveTo(-14, 62, -42, 56, -52, 18);
    ctx.bezierCurveTo(-64, -26, -30, -52, 0, -30);
    ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(2, -50, 12, -62); stroke(6);
    ctx.fillStyle = '#5d7d45';
    ctx.beginPath(); ctx.moveTo(6, -48); ctx.quadraticCurveTo(30, -70, 48, -54); ctx.quadraticCurveTo(28, -34, 6, -48); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(-28, -2, 8, 18, 0.35, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'pi') {
    ctx.beginPath(); ctx.moveTo(-54, -26); ctx.quadraticCurveTo(-40, -44, -18, -40); ctx.lineTo(54, -40); stroke(13);
    ctx.beginPath(); ctx.moveTo(-18, -38); ctx.quadraticCurveTo(-20, 20, -40, 48); stroke(12);
    ctx.beginPath(); ctx.moveTo(22, -38); ctx.quadraticCurveTo(16, 30, 30, 44); ctx.quadraticCurveTo(40, 52, 48, 36); stroke(12);
  } else if (kind === 'root') {
    ctx.beginPath(); ctx.moveTo(-66, 4); ctx.lineTo(-52, -2); ctx.lineTo(-34, 44); ctx.lineTo(-10, -48); ctx.lineTo(64, -48); ctx.lineTo(64, -34); stroke(8);
    ctx.font = `700 70px ${BATANG}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('x', 14, 34);
    ctx.font = `700 32px ${BATANG}`;
    ctx.fillText('5', 44, -6);
  } else if (kind === 'mc2') {
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.font = `700 46px ${BATANG}`;
    const base = 'E = mc';
    const w = ctx.measureText(base).width;
    ctx.fillText(base, -w / 2 - 8, 14);
    ctx.font = `700 28px ${BATANG}`;
    ctx.fillText('2', w / 2 - 6, -12);
    ctx.beginPath(); ctx.moveTo(-70, 36); ctx.lineTo(70, 36); stroke(2.5);
  } else if (kind === 'sun') {
    ctx.strokeStyle = 'rgba(42,42,60,0.55)';
    for (const rr of [42, 62]) { ctx.beginPath(); ctx.arc(0, 0, rr, 0, Math.PI * 2); stroke(2); }
    ctx.fillStyle = '#d49a2a';
    ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d49a2a';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 28, Math.sin(a) * 28); ctx.lineTo(Math.cos(a) * 36, Math.sin(a) * 36); stroke(4);
    }
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(Math.cos(0.7) * 42, Math.sin(0.7) * 42, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(Math.cos(3.7) * 62, Math.sin(3.7) * 62, 7, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'compass') {
    ctx.beginPath(); ctx.arc(0, -46, 9, 0, Math.PI * 2); stroke(5);
    ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(0, -55); stroke(7);
    ctx.beginPath(); ctx.moveTo(-5, -38); ctx.lineTo(-38, 48); stroke(7);
    ctx.beginPath(); ctx.moveTo(5, -38); ctx.lineTo(34, 36); stroke(7);
    ctx.beginPath(); ctx.moveTo(34, 36); ctx.lineTo(40, 52); stroke(2.5);
    ctx.beginPath(); ctx.moveTo(-24, 6); ctx.quadraticCurveTo(0, 16, 22, 4); stroke(3);
    ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.arc(-38, 48, 80, -0.55, 0.02); stroke(2.5);
    ctx.setLineDash([]);
  }
  ctx.restore();
}

/** One framed card: emblem, name, dates and a line about what they did. */
export function sciCard(ctx, w, h, card) {
  const s = w / 300;
  const r = seeded(card.seed);
  ctx.fillStyle = '#ebe3cf';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, Math.round(520 * s), ['rgba(120,95,55,0.08)', 'rgba(255,252,240,0.35)'], 2.2 * s, r);
  ctx.strokeStyle = 'rgba(110,82,40,0.5)';
  ctx.lineWidth = 2 * s;
  ctx.strokeRect(12 * s, 12 * s, w - 24 * s, h - 24 * s);
  ctx.lineWidth = 1 * s;
  ctx.strokeRect(18 * s, 18 * s, w - 36 * s, h - 36 * s);
  emblem(ctx, card.emblem, 150 * s, 106 * s, s);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = INK;
  ctx.font = `700 ${38 * s}px ${BATANG}`;
  ctx.fillText(card.name, w / 2, 214 * s);
  ctx.fillStyle = '#6c5a3a';
  ctx.font = `400 ${17 * s}px ${DODUM}`;
  ctx.fillText(card.latin, w / 2, 240 * s);
  ctx.fillRect(110 * s, 255 * s, 80 * s, 1.5 * s);
  ctx.fillStyle = INK;
  ctx.font = `400 ${19 * s}px ${DODUM}`;
  ctx.fillText(card.years, w / 2, 285 * s);
  ctx.font = `700 ${20 * s}px ${BATANG}`;
  card.note.forEach((line, i) => ctx.fillText(line, w / 2, (324 + i * 30) * s));
}

/** The painted glass slide inside the eyepiece: Jupiter and its four small companions. */
export function glassSlide(ctx, w, h) {
  const s = w / 720;
  ctx.save();
  ctx.scale(s, s);
  const g = ctx.createRadialGradient(360, 360, 40, 360, 360, 380);
  g.addColorStop(0, '#1a2a4a');
  g.addColorStop(1, '#070b17');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 720, 720);
  const r = seeded(12345);
  // brush strokes in the dark paint, so it reads as something made by hand
  ctx.lineCap = 'round';
  for (let i = 0; i < 90; i++) {
    const x = r() * 720, y = r() * 720, a = -0.25 + r() * 0.2;
    ctx.strokeStyle = `rgba(120,150,210,${0.025 + r() * 0.04})`;
    ctx.lineWidth = 6 + r() * 22;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * (60 + r() * 120), y + Math.sin(a) * (60 + r() * 120));
    ctx.stroke();
  }
  for (let i = 0; i < 220; i++) {
    ctx.fillStyle = `rgba(235,240,255,${0.12 + r() * 0.55})`;
    const size = 0.8 + r() * 2;
    ctx.beginPath();
    ctx.arc(r() * 720, r() * 720, size / 2 + 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  const moon = (x, y, size) => {
    const glow = ctx.createRadialGradient(x, y, 0, x, y, size * 4);
    glow.addColorStop(0, 'rgba(255,250,230,0.9)');
    glow.addColorStop(0.25, 'rgba(255,246,215,0.45)');
    glow.addColorStop(1, 'rgba(255,246,215,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - size * 4, y - size * 4, size * 8, size * 8);
    ctx.fillStyle = '#fff8e6';
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  };
  ctx.save();
  ctx.translate(360, 350);
  ctx.rotate(-0.12);
  ctx.translate(-360, -350);
  jupiterBands(ctx, 340, 350, 96);
  for (const [x, size] of [[112, 8], [190, 10], [486, 11], [610, 9]]) moon(x, 350 + (x % 7) - 3, size);
  ctx.restore();
  // the paper label a lantern slide carries, written by hand
  ctx.save();
  ctx.translate(360, 590);
  ctx.rotate(0.025);
  ctx.fillStyle = '#e6dcc0';
  ctx.fillRect(-142, -34, 284, 62);
  ctx.fillStyle = 'rgba(120,90,50,0.35)';
  ctx.fillRect(-142, -34, 14, 62);
  ctx.fillRect(128, -34, 14, 62);
  ctx.fillStyle = '#2b3556';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 32px ${BATANG}`;
  ctx.fillText('1610년 1월의 밤', 0, -2);
  ctx.restore();
  ctx.restore();
}

// ------------------------------------------------------ second fragment ----
const PENCIL = '#27408a';

/** A child's handwriting: every letter sits a little differently. */
export function scrawl(ctx, text, x, y, size, r, color = PENCIL) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `400 ${size}px ${DODUM}`;
  let at = x;
  for (const ch of text) {
    ctx.save();
    ctx.translate(at, y + (r() - 0.5) * size * 0.16);
    ctx.rotate((r() - 0.5) * 0.14);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    at += ctx.measureText(ch).width * (0.97 + r() * 0.08);
  }
  ctx.restore();
}

/** The right-hand page in the second chapter: an old page stuck in with tape. */
export function childPage(ctx, w, h) {
  const r = seeded(77);
  notebookPage(ctx, w, h, [], 'R', false);
  ctx.save();
  ctx.translate(w / 2 + 6, h / 2);
  ctx.rotate(-0.035);
  const pw = w * 0.82, ph = h * 0.86;
  ctx.fillStyle = 'rgba(70,50,20,0.22)';
  ctx.fillRect(-pw / 2 + 6, -ph / 2 + 8, pw, ph);
  ctx.fillStyle = '#efe6c8';
  ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
  CH2.pages.child.forEach((line, i) => scrawl(ctx, line, -pw / 2 + 22, -ph / 2 + 56 + i * 44, i ? 28 : 24, r));
  ctx.fillStyle = 'rgba(232,214,150,0.72)';
  for (const [tx, ty, a] of [[-pw / 2 + 18, -ph / 2 + 4, -0.7], [pw / 2 - 18, ph / 2 - 4, -0.7]]) {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(a);
    ctx.fillRect(-34, -11, 68, 22);
    ctx.restore();
  }
  ctx.restore();
}

/** A note folded once, as it lies on a desk. */
export function foldnote(ctx, w, h) {
  const r = seeded(88);
  ctx.fillStyle = '#f4eedc';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 240, ['rgba(120,95,55,0.1)'], 2, r);
  const fold = ctx.createLinearGradient(0, h * 0.46, 0, h * 0.62);
  fold.addColorStop(0, 'rgba(90,70,40,0)');
  fold.addColorStop(0.5, 'rgba(90,70,40,0.28)');
  fold.addColorStop(1, 'rgba(255,255,255,0.25)');
  ctx.fillStyle = fold;
  ctx.fillRect(0, h * 0.46, w, h * 0.16);
  ctx.strokeStyle = 'rgba(39,64,138,0.75)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (const [y, from, to] of [[0.22, 0.14, 0.82], [0.36, 0.14, 0.62], [0.76, 0.3, 0.72]]) {
    wobbly(ctx, [[w * from, h * y], [w * (from + to) / 2, h * y - 3], [w * to, h * y]], 4, r);
  }
  ctx.strokeStyle = '#c1473a';
  star(ctx, w * 0.84, h * 0.76, h * 0.12);
  ctx.stroke();
}

/** Where each of the six seats sits on the board, in board-picture pixels. */
const SEAT_BOX = (i) => ({ x: 108 + (i % 2) * 404, y: 122 + Math.floor(i / 2) * 164, w: 372, h: 148 });

function stampMark(ctx, cx, cy, radius, text) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.17);
  // a round slip of paper, so the red ink shows against the board
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.arc(6, 8, radius * 1.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3ead2';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ctx.fillStyle = 'rgba(190,40,30,0.95)';
  ctx.lineWidth = radius * 0.07;
  ctx.beginPath();
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    const rr = radius * (1 + 0.06 * Math.abs(Math.sin(a * 8)));
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = radius * 0.03;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const words = text.split(' ');
  ctx.font = `700 ${radius * 0.36}px ${BATANG}`;
  words.forEach((word, i) => ctx.fillText(word, 0, (i - (words.length - 1) / 2) * radius * 0.42));
  ctx.restore();
}

/** The second lesson on the board: a seating chart that holds name tags. */
export function seatingBoard(ctx, w, h, { seats, stamp = 0 }) {
  chalkboard(ctx, w, h, 43, (c, r) => {
    c.textAlign = 'center';
    c.font = `700 56px ${BATANG}`;
    c.fillText(CH2.chart.title, 500, 82);
    wobbly(c, [[318, 102], [682, 98]], 3, r);
    c.save();
    c.translate(62, 372);
    c.rotate(-Math.PI / 2);
    c.font = `400 36px ${BATANG}`;
    c.fillText(CH2.chart.window, 0, 0);
    c.restore();
    CH2.seats.forEach((seat, i) => {
      const box = SEAT_BOX(i);
      wobbly(c, [[box.x, box.y], [box.x + box.w, box.y], [box.x + box.w, box.y + box.h], [box.x, box.y + box.h], [box.x, box.y]], 3, r);
      c.textAlign = 'left';
      c.font = `700 40px ${BATANG}`;
      c.fillStyle = seat.id === 'me' ? '#f2d878' : '#f1efe4';
      c.fillText(seat.name, box.x + 18, box.y + 48);
      c.fillStyle = '#f1efe4';
      if (!seats[seat.id]) {
        c.textAlign = 'center';
        c.font = `400 52px ${BATANG}`;
        c.fillStyle = 'rgba(241,239,228,0.55)';
        c.fillText('?', box.x + box.w / 2, box.y + 112);
        c.fillStyle = '#f1efe4';
      }
    });
    c.textAlign = 'left';
    c.fillStyle = '#f2d878';
    c.font = `700 52px ${BATANG}`;
    c.fillText('위인 별명 놀이', 990, 130);
    c.fillStyle = '#f1efe4';
    c.font = `400 42px ${BATANG}`;
    ['친구 쪽지를 읽고', '액자와 견주어', '이름표를 붙이면', '하나가 남는다!'].forEach((line, i) => c.fillText(line, 996, 206 + i * 58));
    c.fillStyle = 'rgba(241,239,228,0.45)';
    c.font = `400 30px ${DODUM}`;
    c.fillText('검사: 선생님', 996, 540);
  });
  // the name tags are paper cards held up by red magnets, drawn over the chalk
  CH2.seats.forEach((seat, i) => {
    const card = SCIENTISTS.find((s) => s.id === seats[seat.id]);
    if (!card) return;
    const box = SEAT_BOX(i);
    const x = box.x + 20, y = box.y + 62, cw = box.w - 40, chh = 72;
    ctx.save();
    ctx.translate(x + cw / 2, y + chh / 2);
    ctx.rotate(((i * 37) % 5 - 2) * 0.008);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(-cw / 2 + 5, -chh / 2 + 6, cw, chh);
    ctx.fillStyle = '#efe7d0';
    ctx.fillRect(-cw / 2, -chh / 2, cw, chh);
    ctx.fillStyle = '#23294a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${card.name.length > 4 ? 40 : 46}px ${BATANG}`;
    ctx.fillText(card.name, 8, 3);
    ctx.fillStyle = '#b33a30';
    ctx.beginPath();
    ctx.arc(-cw / 2 + 24, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(-cw / 2 + 20, -4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  // the teacher's stamp lands from a little above
  if (stamp > 0) stampMark(ctx, 1424, 190, 86 * (2 - Math.min(1, stamp)), '참 잘했어요');
}

// ------------------------------------------------------- third fragment ----
/** A small eight scribbled under the third entry. */
export function boatDoodle(ctx) {
  const r = seeded(91);
  ctx.save();
  ctx.strokeStyle = '#2b3556';
  ctx.lineWidth = 3;
  const y = 434;
  wobbly(ctx, [[84, y], [128, y - 14], [300, y - 14], [346, y], [300, y + 14], [128, y + 14], [84, y]], 2, r);
  for (let i = 0; i < 8; i++) {
    const x = 142 + i * 22, side = i % 2 ? 1 : -1;
    wobbly(ctx, [[x, y + side * 12], [x - 18, y + side * 50]], 1.5, r);
    ctx.beginPath();
    ctx.ellipse(x - 21, y + side * 56, 4, 9, side * 0.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#b33a30';
  ctx.beginPath();
  ctx.arc(318, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The weigh-in on the blackboard, with a boat drawn under it. */
export function rosterBoard(ctx, w, h) {
  chalkboard(ctx, w, h, 45, (c, r) => {
    c.textAlign = 'left';
    c.font = `700 56px ${BATANG}`;
    c.fillText('체중 측정 (kg)', 90, 92);
    wobbly(c, [[90, 112], [500, 108]], 3, r);
    CREW.forEach((one, i) => {
      const x = 90 + (i % 3) * 330, y = 190 + Math.floor(i / 3) * 70;
      c.fillStyle = one.id === 'me' ? '#f2d878' : '#f1efe4';
      c.textAlign = 'left';
      c.font = `400 44px ${BATANG}`;
      c.fillText(one.name, x, y);
      c.textAlign = 'right';
      c.font = `400 46px ${DODUM}`;
      c.fillText(String(one.kg), x + 282, y);
    });
    c.fillStyle = '#f2d878';
    c.textAlign = 'left';
    c.font = `700 46px ${BATANG}`;
    c.fillText('노잡이 평균', 1130, 190);
    c.fillText('79 kg', 1130, 252);
    c.strokeStyle = '#f2d878';
    wobbly(c, ring(892, 315, 172, 42), 3, r);

    // the boat from above: bow to the left, so the cox's left hand points down
    c.strokeStyle = c.fillStyle = '#f1efe4';
    const y = 490, half = 40;
    wobbly(c, [[80, y], [200, y - half], [1100, y - half], [1196, y], [1100, y + half], [200, y + half], [80, y]], 3, r);
    for (let n = 1; n <= 8; n++) {
      const x = 130 + n * 110, side = n % 2 === 0 ? 1 : -1;
      wobbly(c, [[x, y + side * half], [x - 36, y + side * (half + 62)]], 2.5, r);
      c.beginPath();
      c.ellipse(x - 42, y + side * (half + 72), 10, 19, side * 0.5, 0, Math.PI * 2);
      c.fill();
      c.textAlign = 'center';
      c.font = `700 34px ${BATANG}`;
      c.fillText(String(n), x, y + 12);
    }
    c.fillStyle = '#f2d878';
    c.font = `700 34px ${BATANG}`;
    c.textAlign = 'center';
    c.fillText('타수', 1100, y + 12);
    c.fillStyle = 'rgba(241,239,228,0.8)';
    c.font = `400 32px ${BATANG}`;
    c.textAlign = 'left';
    c.fillText('← 뱃머리', 84, y - 62);
    c.fillText('노잡이는 뒤를,', 1220, 430);
    c.fillText('타수만 앞을 본다', 1220, 474);
  });
}

// ------------------------------------------------------ fourth fragment ----
/** A star falling in on itself, and the question of running it backwards. */
export function collapseDoodle(ctx) {
  const r = seeded(94);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = '#2b3556';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  const y = 458;
  wobbly(ctx, ring(112, y, 30, 30), 2, r);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.2, c = Math.cos(a), s = Math.sin(a);
    wobbly(ctx, [[112 + c * 56, y + s * 56], [112 + c * 38, y + s * 38]], 1, r);
    wobbly(ctx, [[112 + c * 44 - s * 6, y + s * 44 + c * 6], [112 + c * 37, y + s * 37], [112 + c * 44 + s * 6, y + s * 44 - c * 6]], 1, r);
  }
  wobbly(ctx, [[184, y], [250, y]], 1.5, r);
  wobbly(ctx, [[238, y - 8], [252, y], [238, y + 8]], 1, r);
  ctx.beginPath();
  ctx.arc(284, y, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b33a30';
  wobbly(ctx, [[282, y - 24], [250, y - 52], [196, y - 62], [150, y - 44]], 2, r);
  wobbly(ctx, [[160, y - 58], [148, y - 43], [166, y - 38]], 1, r);
  ctx.fillStyle = '#b33a30';
  ctx.font = `700 24px ${BATANG}`;
  ctx.textAlign = 'center';
  ctx.fillText('거꾸로?', 222, y - 72);
  ctx.restore();
}

/** The sky chart on the board: our galaxy and five others drifting away. */
export function skyBoard(ctx, w, h, { done = false } = {}) {
  chalkboard(ctx, w, h, 46, (c, r) => {
    c.textAlign = 'left';
    c.font = `700 56px ${BATANG}`;
    c.fillText('하늘 지도', 90, 96);
    wobbly(c, [[90, 116], [356, 112]], 3, r);
    c.font = `400 38px ${BATANG}`;
    ['별이 무너지면', '→ 한 점', '', '필름을 거꾸로', '돌리면?'].forEach((line, i) => c.fillText(line, 90, 200 + i * 56));
    c.fillStyle = 'rgba(241,239,228,0.75)';
    c.font = `400 30px ${BATANG}`;
    c.fillText('거리는 억 광년', 90, 548);
    c.fillText('빠르기 = ?', 90, 592);

    const cx = 960, cy = 326, unit = 46;
    const spiral = (x, y, size, turn) => {
      for (let arm = 0; arm < 2; arm++) {
        const pts = [];
        for (let i = 0; i <= 18; i++) {
          const t = i / 18, a = arm * Math.PI + t * 3.8 + turn;
          pts.push([x + Math.cos(a) * size * t, y + Math.sin(a) * size * t * 0.62]);
        }
        wobbly(c, pts, 1.5, r);
      }
      c.beginPath();
      c.arc(x, y, 5, 0, Math.PI * 2);
      c.fill();
    };
    c.fillStyle = c.strokeStyle = '#f2d878';
    spiral(cx, cy, 44, 0.3);
    c.font = `700 30px ${BATANG}`;
    c.textAlign = 'center';
    c.fillText('우리', cx, cy + 62);
    for (const g of SKY) {
      const dx = Math.cos(g.angle), dy = Math.sin(g.angle);
      const x = cx + dx * g.d * unit * 1.12, y = cy + dy * g.d * unit * 0.98;
      c.fillStyle = c.strokeStyle = '#f1efe4';
      spiral(x, y, 32, g.tilt);
      c.textAlign = 'center';
      c.font = `700 30px ${BATANG}`;
      c.fillText(`${g.name} ${g.d}억`, x, y + (dy > 0.2 ? 60 : -40));
      // which way it is going
      c.strokeStyle = 'rgba(242,216,120,0.9)';
      wobbly(c, [[x + dx * 40, y + dy * 28], [x + dx * 84, y + dy * 62]], 1.5, r);
      const ex = x + dx * 84, ey = y + dy * 62, a = Math.atan2(dy * 62 - dy * 28, dx * 84 - dx * 40);
      wobbly(c, [[ex - Math.cos(a - 0.5) * 16, ey - Math.sin(a - 0.5) * 16], [ex, ey], [ex - Math.cos(a + 0.5) * 16, ey - Math.sin(a + 0.5) * 16]], 1, r);
    }
    if (done) {
      c.strokeStyle = c.fillStyle = '#f2d878';
      wobbly(c, ring(cx, cy, 74, 52), 3, r);
      c.textAlign = 'left';
      c.font = `700 40px ${BATANG}`;
      c.fillText('첫날!', cx + 84, cy + 96);
    }
  });
}

/**
 * The priest's flat map: parchment, rough lands, six by eight squares with a
 * syllable in each. `trail` draws walked legs, `sel` marks a square and `mark`
 * is where the walker's pin stands, in canvas pixels.
 */
export function priestMapArt(ctx, w, h, { trail = [], sel = null, mark = null } = {}) {
  globeMap(ctx, w, h, false);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = '#e9d29c';
  ctx.fillRect(0, 0, w, h);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(244,230,196,0.35)';
  ctx.fillRect(0, 0, w, h);
  const cw = w / 8, ch = h / 6;
  ctx.strokeStyle = 'rgba(90,60,30,0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let c = 1; c < 8; c++) { ctx.moveTo(c * cw, 0); ctx.lineTo(c * cw, h); }
  for (let r = 1; r < 6; r++) { ctx.moveTo(0, r * ch); ctx.lineTo(w, r * ch); }
  ctx.stroke();
  const mid = ([r, c]) => [(c + 0.5) * cw, (r + 0.5) * ch];
  ctx.strokeStyle = 'rgba(190,50,36,0.8)';
  ctx.lineWidth = Math.max(2, w / 180);
  for (const path of trail) {
    ctx.beginPath();
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      const [ax, ay] = mid(a), [bx, by] = mid(b);
      if (a[0] === b[0] && Math.abs(a[1] - b[1]) === 4) {
        // over a pole: out through the edge, back in four columns along
        const edge = a[0] === 0 ? 0 : h;
        ctx.moveTo(ax, ay);
        ctx.lineTo(ax, edge);
        ctx.moveTo(bx, edge);
        ctx.lineTo(bx, by);
      } else if (a[0] === b[0] && Math.abs(a[1] - b[1]) === 7) {
        ctx.moveTo(ax, ay);
        ctx.lineTo(a[1] === 7 ? w : 0, ay);
        ctx.moveTo(b[1] === 7 ? w : 0, by);
        ctx.lineTo(bx, by);
      } else {
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
      }
    }
    ctx.stroke();
  }
  if (sel) {
    ctx.fillStyle = 'rgba(255,205,60,0.55)';
    ctx.fillRect(sel[1] * cw + 1, sel[0] * ch + 1, cw - 2, ch - 2);
    ctx.strokeStyle = '#8a6018';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(sel[1] * cw + 1.5, sel[0] * ch + 1.5, cw - 3, ch - 3);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  GRID.forEach((row, r) => row.forEach((letter, c) => {
    const [x, y] = mid([r, c]);
    const rome = r === ROME[0] && c === ROME[1];
    ctx.fillStyle = rome ? '#9a2f1e' : '#2f2112';
    ctx.font = `700 ${Math.min(ch * 0.56, cw * 0.46) * (rome ? 0.78 : 1)}px ${BATANG}`;
    ctx.fillText(rome ? '★로마' : letter, x, y + 1);
  }));
  if (mark) {
    ctx.fillStyle = '#d64634';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(mark[0] + cw * 0.3, mark[1] - ch * 0.26, Math.max(4, w / 80), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,60,30,0.9)';
  ctx.lineWidth = Math.max(3, w / 120);
  ctx.strokeRect(1.5, 1.5, w - 3, h - 3);
  ctx.restore();
}

/** Fifth fragment's margin: a flat sheet with edges beside a ball without any. */
export function edgeDoodle(ctx) {
  const r = seeded(95);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = '#2b3556';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  wobbly(ctx, [[78, 420], [178, 420], [178, 490], [78, 490], [78, 420]], 2, r);
  for (const x of [111, 144]) wobbly(ctx, [[x, 422], [x, 488]], 1, r);
  wobbly(ctx, [[80, 455], [176, 455]], 1, r);
  wobbly(ctx, ring(284, 455, 38, 38), 2, r);
  wobbly(ctx, ring(284, 455, 14, 38), 1.5, r);
  wobbly(ctx, [[247, 455], [321, 455]], 1, r);
  ctx.strokeStyle = ctx.fillStyle = '#b33a30';
  // a walk off the sheet stops; a walk round the ball goes on
  wobbly(ctx, [[128, 468], [128, 506]], 1, r);
  wobbly(ctx, [[120, 500], [136, 514]], 1, r);
  wobbly(ctx, [[136, 500], [120, 514]], 1, r);
  wobbly(ctx, [[284, 470], [292, 500], [312, 506], [332, 482], [330, 446]], 2, r);
  wobbly(ctx, [[322, 456], [330, 444], [340, 456]], 1, r);
  ctx.font = `700 26px ${BATANG}`;
  ctx.textAlign = 'center';
  ctx.fillText('끝?', 128, 404);
  ctx.restore();
}

/** Fifth lesson's board: a chalk globe and the question about its southern end. */
export function globeBoard(ctx, w, h, { done = false } = {}) {
  chalkboard(ctx, w, h, 47, (c, r) => {
    c.textAlign = 'left';
    c.font = `700 56px ${BATANG}`;
    c.fillText('우주의 처음', 90, 96);
    wobbly(c, [[90, 116], [400, 112]], 3, r);
    c.font = `400 40px ${BATANG}`;
    ['지도에는 끝이 있다.', '지구에는?', '', '남극보다 남쪽은', '어디일까?'].forEach((line, i) => c.fillText(line, 90, 206 + i * 58));
    const cx = 1010, cy = 318, R = 214;
    wobbly(c, ring(cx, cy, R, R), 3, r);
    for (const rx of [0.35, 0.75]) wobbly(c, ring(cx, cy, R * rx, R), 2, r);
    wobbly(c, [[cx, cy - R], [cx, cy + R]], 2, r);
    for (const dy of [-0.55, 0, 0.55]) {
      const half = Math.sqrt(1 - dy * dy) * R;
      wobbly(c, [[cx - half, cy + dy * R], [cx, cy + dy * R + 12], [cx + half, cy + dy * R]], 2, r);
    }
    c.fillStyle = c.strokeStyle = '#f2d878';
    for (const [y, label] of [[cy - R, '북극'], [cy + R, '남극']]) {
      c.beginPath();
      c.arc(cx, y, 10, 0, Math.PI * 2);
      c.fill();
      c.font = `700 34px ${BATANG}`;
      c.textAlign = 'left';
      c.fillText(label, cx + 22, y + (y < cy ? -6 : 34));
    }
    // a walker's path down to the pole and, dotted, on past it
    c.lineWidth = 6;
    wobbly(c, [[cx + 6, cy - 40], [cx + 8, cy + 90], [cx + 2, cy + R - 14]], 2, r);
    wobbly(c, [[cx - 8, cy + R - 40], [cx + 2, cy + R - 14], [cx + 16, cy + R - 40]], 1, r);
    c.setLineDash([14, 16]);
    wobbly(c, [[cx - 4, cy + R + 14], [cx - 70, cy + R + 40], [cx - 148, cy + R - 4]], 2, r);
    c.setLineDash([]);
    c.font = `700 64px ${BATANG}`;
    c.fillText('?', cx - 208, cy + R + 4);
    if (done) {
      // low on the left, clear of the teacher's computer
      c.fillStyle = c.strokeStyle = '#f2d878';
      c.font = `700 60px ${BATANG}`;
      c.textAlign = 'left';
      c.fillText('가장자리는 없다', 90, 548);
      wobbly(c, [[90, 570], [540, 564]], 3, r);
    }
  });
}

/** Sixth fragment's margin: readers halving, row by row. */
export function halveDoodle(ctx) {
  const r = seeded(96);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = '#2b3556';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  [8, 4, 2, 1].forEach((count, row) => {
    const y = 372 + row * 36;
    for (let i = 0; i < count; i++) {
      const x = 196 + (i - (count - 1) / 2) * 30;
      wobbly(ctx, ring(x, y, 7, 7), 1, r);
      wobbly(ctx, [[x, y + 7], [x, y + 18]], 1, r);
    }
  });
  ctx.fillStyle = '#b33a30';
  ctx.font = `700 26px ${BATANG}`;
  ctx.textAlign = 'center';
  for (let row = 0; row < 3; row++) ctx.fillText('½', 336, 408 + row * 36);
  ctx.restore();
}

/** Sixth lesson's board: the warning every writer hears. */
export function bookBoard(ctx, w, h, { done = false } = {}) {
  chalkboard(ctx, w, h, 48, (c, r) => {
    c.textAlign = 'left';
    c.font = `700 56px ${BATANG}`;
    c.fillText('책 쓰기', 90, 96);
    wobbly(c, [[90, 116], [290, 112]], 3, r);
    c.font = `400 40px ${BATANG}`;
    ['수식 하나마다', '독자는 절반!', '', '그럼 그림은?'].forEach((line, i) => c.fillText(line, 90, 206 + i * 58));
    c.lineWidth = 5;
    [8, 4, 2, 1].forEach((count, row) => {
      const y = 112 + row * 124;
      for (let i = 0; i < count; i++) {
        const x = 1020 + (i - (count - 1) / 2) * 78;
        wobbly(c, ring(x, y, 17, 17), 2, r);
        wobbly(c, [[x, y + 17], [x, y + 54]], 2, r);
        wobbly(c, [[x - 18, y + 32], [x + 18, y + 32]], 2, r);
        wobbly(c, [[x - 15, y + 78], [x, y + 54], [x + 15, y + 78]], 2, r);
      }
      if (row < 3) {
        c.fillStyle = '#f2d878';
        c.font = `700 40px ${BATANG}`;
        c.fillText('×½', 1370, y + 96);
        c.fillStyle = '#f1efe4';
      }
    });
    if (done) {
      c.fillStyle = c.strokeStyle = '#f2d878';
      c.font = `700 56px ${BATANG}`;
      c.fillText('A Brief History of Time', 90, 540);
      wobbly(c, [[90, 566], [700, 558]], 3, r);
    }
  });
}

/** The desk computer, once it has something to show. */
export function manuscriptScreen(ctx, w, h, lines) {
  ctx.fillStyle = '#17211f';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(150,255,170,0.9)';
  ctx.font = `400 28px ${DODUM}`;
  ctx.textAlign = 'left';
  lines.forEach((line, i) => ctx.fillText(line, 22, 58 + i * 44));
  ctx.fillRect(22, 58 + lines.length * 44 - 22, 16, 26);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 2);
}

/** The editor's sheet on the front desk: typed lines and a red pencil's opinion. */
export function editorSheet(ctx, w, h) {
  const r = seeded(97);
  ctx.fillStyle = '#f4f1e8';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#35384a';
  ctx.font = `700 34px ${BATANG}`;
  ctx.textAlign = 'left';
  ctx.fillText('원고 검토', 34, 62);
  ctx.font = `700 30px ${BATANG}`;
  ctx.fillText('A Short History of Time', 34, 118);
  ctx.strokeStyle = 'rgba(70,74,92,0.55)';
  ctx.lineWidth = 6;
  for (let i = 0; i < 9; i++) {
    const y = 170 + i * 30;
    wobbly(ctx, [[34, y], [34 + (w - 90) * (i % 3 === 2 ? 0.55 : 0.98), y]], 1.5, r);
  }
  ctx.strokeStyle = ctx.fillStyle = '#c1362b';
  ctx.lineWidth = 4;
  wobbly(ctx, ring(112, 108, 52, 28), 2.5, r);
  wobbly(ctx, [[150, 130], [196, 152]], 2, r);
  ctx.font = `700 38px ${BATANG}`;
  ctx.fillText('?', 204, 168);
  ctx.fillText('½', w - 60, 250);
  ctx.fillText('½', w - 60, 340);
  wobbly(ctx, [[46, h - 40], [90, h - 56], [132, h - 38], [178, h - 52]], 3, r);
}

/** The cover of the new book, lying on the teacher's desk. */
export function bookCover(ctx, w, h) {
  const r = seeded(98);
  const g = ctx.createRadialGradient(w * 0.6, h * 0.62, 10, w * 0.5, h * 0.55, h * 0.62);
  g.addColorStop(0, '#3b4f86');
  g.addColorStop(1, '#101736');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 260, ['rgba(255,255,255,0.8)', 'rgba(255,240,200,0.55)'], 2.4, r);
  ctx.strokeStyle = 'rgba(224,183,95,0.8)';
  ctx.lineWidth = 3;
  wobbly(ctx, ring(w * 0.5, h * 0.72, w * 0.36, h * 0.07), 1, r);
  ctx.fillStyle = '#f4d27a';
  ctx.textAlign = 'center';
  ctx.font = `700 40px ${BATANG}`;
  ['A Brief', 'History of', 'Time'].forEach((line, i) => ctx.fillText(line, w / 2, 74 + i * 52));
  ctx.fillStyle = 'rgba(244,242,233,0.7)';
  ctx.font = `400 19px ${BATANG}`;
  ctx.fillText('빅뱅에서 블랙홀까지', w / 2, h - 34);
}

/** A paper plane in chalk or ink, nose to the right, centred on (x, y). */
function paperPlane(c, x, y, size, angle = -0.25) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.lineWidth /= size;
  c.beginPath();
  c.moveTo(1, -0.1);
  c.lineTo(-0.7, -0.5);
  c.lineTo(-0.35, 0);
  c.lineTo(-0.5, 0.45);
  c.closePath();
  c.moveTo(1, -0.1);
  c.lineTo(-0.35, 0);
  c.stroke();
  c.restore();
}

/** Seventh fragment's margin: an island, a dotted flight, a place with no name yet. */
export function flightDoodle(ctx) {
  const r = seeded(99);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = '#2b3556';
  ctx.lineWidth = 2.5;
  ctx.lineCap = ctx.lineJoin = 'round';
  wobbly(ctx, ring(112, 468, 30, 18), 3, r);
  wobbly(ctx, ring(126, 450, 13, 11), 2, r);
  ctx.setLineDash([7, 9]);
  ctx.beginPath();
  ctx.moveTo(148, 452);
  ctx.quadraticCurveTo(236, 360, 330, 432);
  ctx.stroke();
  ctx.setLineDash([]);
  paperPlane(ctx, 236, 396, 17, -0.05);
  ctx.font = `700 54px ${BATANG}`;
  ctx.textAlign = 'center';
  ctx.fillText('?', 346, 470);
  ctx.restore();
}

/** Seventh lesson's board: tomorrow's flight, and a country that has no name yet. */
export function koreaBoard(ctx, w, h, { done = false } = {}) {
  chalkboard(ctx, w, h, 49, (c, r) => {
    c.textAlign = 'left';
    c.font = `700 56px ${BATANG}`;
    c.fillText('강연 준비', 90, 96);
    wobbly(c, [[90, 116], [330, 112]], 3, r);
    c.font = `400 40px ${BATANG}`;
    ['9월 10일', '우주의 기원', '블랙홀과 아기 우주', '', '3박 4일, 처음 가는 곳'].forEach((line, i) => c.fillText(line, 90, 206 + i * 58));
    c.lineWidth = 5;
    wobbly(c, ring(930, 430, 74, 44), 3, r);
    wobbly(c, ring(950, 392, 34, 30), 2, r);
    c.setLineDash([16, 18]);
    c.beginPath();
    c.moveTo(1010, 392);
    c.quadraticCurveTo(1190, 180, 1330, 330);
    c.stroke();
    c.setLineDash([]);
    paperPlane(c, 1160, 262, 44, -0.1);
    if (done) {
      c.fillStyle = c.strokeStyle = '#f2d878';
      c.textAlign = 'center';
      c.font = `700 62px ${BATANG}`;
      c.fillText('REPUBLIC', 1330, 408);
      c.fillText('OF KOREA', 1330, 482);
      wobbly(c, [[1130, 506], [1530, 498]], 3, r);
    } else {
      c.font = `700 150px ${BATANG}`;
      c.textAlign = 'center';
      c.fillText('?', 1340, 440);
    }
  });
}

/** The interpreter's envelope: air-mail stripes, a blank stamp, a name crossed out. */
export function airmailEnvelope(ctx, w, h) {
  const r = seeded(100);
  ctx.fillStyle = '#f2ecdc';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 160, ['rgba(120,95,55,0.1)'], 2, r);
  const stripe = 16;
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.rect(14, 14, w - 28, h - 28);
  ctx.clip('evenodd');
  for (let x = -h; x < w + h; x += stripe * 2) {
    ctx.fillStyle = ((x / (stripe * 2)) & 1) ? '#2d5db0' : '#d1473b';
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x + stripe, h);
    ctx.lineTo(x + stripe + h, 0);
    ctx.lineTo(x + h, 0);
    ctx.fill();
  }
  ctx.restore();
  // a blank stamp with a sun over hills
  ctx.fillStyle = '#e9d9a8';
  ctx.fillRect(w - 98, 30, 62, 74);
  ctx.strokeStyle = '#b9893b';
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 3]);
  ctx.strokeRect(w - 98, 30, 62, 74);
  ctx.setLineDash([]);
  ctx.fillStyle = '#c1473a';
  ctx.beginPath();
  ctx.arc(w - 67, 58, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6f8f62';
  ctx.beginPath();
  ctx.moveTo(w - 98, 104);
  ctx.quadraticCurveTo(w - 76, 64, w - 56, 104);
  ctx.fill();
  // address: lines, and a name that was not meant to be read yet
  ctx.fillStyle = '#26304f';
  ctx.fillRect(66, 84, 126, 18);
  ctx.strokeStyle = 'rgba(38,48,79,0.6)';
  ctx.lineWidth = 3;
  for (const [y, to] of [[126, 218], [150, 190], [174, 230]]) wobbly(ctx, [[66, y], [to, y]], 1.5, r);
  ctx.fillStyle = '#26304f';
  ctx.font = `700 22px ${BATANG}`;
  ctx.textAlign = 'left';
  ctx.fillText('통역 담당 드림', 66, 70);
  ctx.strokeStyle = 'rgba(80,60,40,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w - 150, 88, 28, 0, Math.PI * 2);
  ctx.stroke();
  wobbly(ctx, [[w - 176, 80], [w - 124, 80]], 1, r);
  wobbly(ctx, [[w - 176, 94], [w - 124, 94]], 1, r);
}

/** A thick pocket dictionary, cloth-bound, title blocked in gold. */
export function dictCover(ctx, w, h) {
  const r = seeded(101);
  ctx.fillStyle = '#6b2430';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 700, ['rgba(255,220,200,0.07)', 'rgba(20,0,10,0.16)'], 2, r);
  ctx.strokeStyle = '#d9b565';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, w - 44, h - 44);
  ctx.fillStyle = '#e3c273';
  ctx.textAlign = 'center';
  ctx.font = `700 52px ${BATANG}`;
  ctx.fillText('한영', w / 2, h * 0.38);
  ctx.fillText('사전', w / 2, h * 0.38 + 62);
  ctx.font = `400 17px ${BATANG}`;
  ctx.fillText('KOREAN – ENGLISH', w / 2, h * 0.74);
  ctx.fillRect(w * 0.3, h * 0.78, w * 0.4, 2);
  ctx.font = `400 15px ${BATANG}`;
  ctx.fillText('POCKET EDITION', w / 2, h * 0.84);
}

const SPEAK_ROWS = ['ABCDEF', 'GHIJKL', 'MNOPQR', 'STUVWX', 'YZ'];

/** Eighth fragment's margin: a face, one eyebrow lifted, and the seconds it takes. */
export function smileDoodle(ctx) {
  const r = seeded(102);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = '#2b3556';
  ctx.lineWidth = 2.5;
  ctx.lineCap = ctx.lineJoin = 'round';
  wobbly(ctx, ring(132, 452, 36, 40), 3, r);
  ctx.beginPath();
  ctx.arc(120, 452, 3.2, 0, Math.PI * 2);
  ctx.arc(146, 452, 3.2, 0, Math.PI * 2);
  ctx.fill();
  wobbly(ctx, [[110, 434], [120, 426], [130, 434]], 2, r);
  wobbly(ctx, [[138, 440], [147, 439], [156, 441]], 2, r);
  ctx.beginPath();
  ctx.arc(132, 462, 13, 0.25, Math.PI - 0.25);
  ctx.stroke();
  wobbly(ctx, ring(280, 452, 30, 30), 3, r);
  wobbly(ctx, [[280, 452], [280, 432]], 1, r);
  wobbly(ctx, [[280, 452], [294, 458]], 1, r);
  wobbly(ctx, [[274, 418], [286, 418]], 1, r);
  ctx.font = `700 22px ${BATANG}`;
  ctx.textAlign = 'center';
  ctx.fillText('2초', 280, 504);
  ctx.restore();
}

/** Eighth lesson's board: how it was done by hand, before the machine. */
export function speechBoard(ctx, w, h, { done = false } = {}) {
  chalkboard(ctx, w, h, 50, (c, r) => {
    c.textAlign = 'left';
    c.font = `700 56px ${BATANG}`;
    c.fillText('말하는 법', 90, 96);
    wobbly(c, [[90, 116], [310, 112]], 3, r);
    c.font = `400 40px ${BATANG}`;
    ['글자판 한 장', '눈썹이 올라가면', '그 글자!', '', '그다음엔 기계'].forEach((line, i) => c.fillText(line, 90, 206 + i * 58));
    c.lineWidth = 5;
    wobbly(c, [[860, 64], [1290, 64], [1290, 392], [860, 392], [860, 64]], 3, r);
    c.font = `700 40px ${BATANG}`;
    c.textAlign = 'center';
    SPEAK_ROWS.forEach((row, i) => [...row].forEach((ch, k) => c.fillText(ch, 920 + k * 68, 130 + i * 62)));
    c.textAlign = 'left';
    // an eye under a lifted eyebrow
    wobbly(c, ring(1410, 292, 44, 26), 3, r);
    c.beginPath();
    c.arc(1410, 292, 11, 0, Math.PI * 2);
    c.fill();
    wobbly(c, [[1350, 226], [1380, 190], [1420, 182], [1466, 196]], 3, r);
    c.lineWidth = 4;
    wobbly(c, [[1342, 250], [1334, 232]], 2, r);
    wobbly(c, [[1480, 250], [1494, 230]], 2, r);
    if (done) {
      c.fillStyle = c.strokeStyle = '#f2d878';
      c.font = `700 120px ${BATANG}`;
      c.fillText('HELP', 90, 566);
      wobbly(c, [[90, 590], [470, 584]], 3, r);
    }
  });
}

/** The desk computer running the speaking machine; the row being lit, or the word it said. */
export function speechScreen(ctx, w, h, { said = false } = {}) {
  ctx.fillStyle = '#17211f';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(150,255,170,0.9)';
  ctx.textAlign = 'left';
  ctx.font = `400 24px ${DODUM}`;
  ctx.fillText(said ? '말했어요' : '말하는 기계', 22, 38);
  ctx.font = `700 21px ${DODUM}`;
  SPEAK_ROWS.forEach((row, i) => {
    if (i === 1 && !said) {
      ctx.fillStyle = 'rgba(150,255,170,0.2)';
      ctx.fillRect(18, 74 + i * 24 - 17, 196, 23);
      ctx.fillStyle = 'rgba(150,255,170,0.9)';
    }
    [...row].forEach((ch, k) => ctx.fillText(ch, 26 + k * 30, 74 + i * 24));
  });
  ctx.font = `700 30px ${DODUM}`;
  ctx.fillText(said ? '> HELP' : '> _', 22, 196);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let y = 0; y < h; y += 5) ctx.fillRect(0, y, w, 2);
}

/** The technician's sheet on the front desk: a title, a small keyboard, and the shape of instructions. */
export function manualSheet(ctx, w, h) {
  const r = seeded(103);
  ctx.fillStyle = '#f2eee0';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 120, ['rgba(120,100,60,0.1)'], 2, r);
  ctx.fillStyle = '#2f3347';
  ctx.textAlign = 'left';
  ctx.font = `700 33px ${BATANG}`;
  ctx.fillText('신호 하나로', 34, 66);
  ctx.fillText('말하는 법', 34, 108);
  ctx.strokeStyle = 'rgba(47,51,71,0.7)';
  ctx.lineWidth = 3;
  wobbly(ctx, [[34, 124], [w - 40, 122]], 2, r);
  ctx.font = `700 24px ${DODUM}`;
  SPEAK_ROWS.forEach((row, i) => {
    if (i === 1) {
      ctx.fillStyle = 'rgba(224,183,95,0.55)';
      ctx.fillRect(30, 150 + i * 32 - 22, 200, 30);
      ctx.fillStyle = '#2f3347';
    }
    [...row].forEach((ch, k) => ctx.fillText(ch, 38 + k * 32, 150 + i * 32));
  });
  ctx.strokeStyle = '#b3372a';
  ctx.lineWidth = 3.5;
  wobbly(ctx, [[262, 188], [300, 188]], 1.5, r);
  wobbly(ctx, [[290, 178], [302, 188], [290, 198]], 1.5, r);
  ctx.strokeStyle = 'rgba(47,51,71,0.55)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) wobbly(ctx, [[34, 340 + i * 22], [34 + (w - 90) * (i % 3 === 2 ? 0.5 : 0.97), 340 + i * 22]], 1.5, r);
}

/** The notebook's last margin: eight small stars in a row. */
export function lastDoodle(ctx) {
  ctx.save();
  ctx.fillStyle = '#c9922c';
  for (let i = 0; i < 8; i++) {
    star(ctx, 78 + (i % 4) * 82, 410 + Math.floor(i / 4) * 64, 21);
    ctx.fill();
  }
  ctx.restore();
}

/** The last lesson's board: eight stars in a row, and the name once it has been called. */
export function finaleBoard(ctx, w, h, { done = false } = {}) {
  chalkboard(ctx, w, h, 51, (c, r) => {
    c.textAlign = 'left';
    c.font = `700 56px ${BATANG}`;
    c.fillText('마지막 수업', 90, 96);
    wobbly(c, [[90, 116], [390, 112]], 3, r);
    c.font = `400 40px ${BATANG}`;
    ['여덟 줄,', '여덟 조각,', '그리고 이름 하나'].forEach((line, i) => c.fillText(line, 90, 206 + i * 58));
    c.lineWidth = 5;
    for (let i = 0; i < 8; i++) {
      star(c, 190 + i * 170, 470, 56);
      if (done) {
        c.save();
        c.fillStyle = '#f2d878';
        c.fill();
        c.restore();
      }
      c.stroke();
    }
    if (done) {
      c.fillStyle = c.strokeStyle = '#f2d878';
      c.textAlign = 'center';
      c.font = `700 118px ${BATANG}`;
      c.fillText('S. HAWKING', 1020, 250);
      wobbly(c, [[640, 276], [1400, 270]], 3, r);
    }
  });
}

/** The coach's clipboard on the front desk: only the shape of writing. */
export function clipboardSheet(ctx, w, h) {
  const r = seeded(92);
  ctx.fillStyle = '#f2ecdc';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#23294a';
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(w * 0.14)}px ${BATANG}`;
  ctx.fillText(CH3.coach.title, w / 2, h * 0.17);
  ctx.strokeStyle = 'rgba(35,41,74,0.75)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  [0.3, 0.38, 0.5, 0.58, 0.7, 0.78, 0.86].forEach((v, i) => {
    wobbly(ctx, [[w * 0.12, h * v], [w * (i % 2 ? 0.62 : 0.88), h * v + 1]], 3, r);
  });
}

export const PAINTERS = {
  board,
  clock: clockFace,
  stars: starChartArt,
  outside,
  diaryL: (ctx, w, h) => notebookPage(ctx, w, h, CH1.pages.left, 'L'),
  diaryR: (ctx, w, h) => notebookPage(ctx, w, h, CH1.pages.right, 'R'),
  foldnote,
  globe: globeMap,
  screen,
  dials: (ctx, w, h) => dials(ctx, w, h, '00000000'),
  notes,
  clipboard: clipboardSheet,
  priestMap: (ctx, w, h) => priestMapArt(ctx, w, h),
  editorNote: editorSheet,
  bookCover,
  airmail: airmailEnvelope,
  dictCover,
  manual: manualSheet,
  ...Object.fromEntries(SCIENTISTS.map((card) => [`sci-${card.id}`, (ctx, w, h) => sciCard(ctx, w, h, card)])),
};

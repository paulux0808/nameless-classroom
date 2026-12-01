// Boards, signs, maps and instrument faces painted into the atlas.
import { seeded, BATANG, DODUM, wobbly, ring, speckle, star } from '../common/draw.js';
import { TYPEWRITER } from './type.js';

/** A green blackboard with eraser clouds; `draw(c, r, w, h)` writes on it in chalk. */
function chalkboard(ctx, w, h, seed, draw, base = '#304e44') {
  const r = seeded(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    const x = r() * w, y = r() * h, rx = 50 + r() * 190, ry = 16 + r() * 50;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((r() - 0.5) * 0.5);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(225,235,225,${0.02 + r() * 0.03})`);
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
  c.strokeStyle = c.fillStyle = '#e2ecf4';
  c.lineWidth = Math.max(3, w / 300);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  draw(c, r, w, h);
  c.globalCompositeOperation = 'destination-out';
  speckle(c, w, h, w * h / 30, ['rgba(0,0,0,0.75)', 'rgba(0,0,0,0.4)'], 2.4, r);
  ctx.drawImage(chalk, 0, 0);
}

const text = (c, s, x, y, size, { font = BATANG, weight = 400, align = 'left', color } = {}) => {
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  if (color) c.fillStyle = color;
  c.fillText(s, x, y);
};

// ------------------------------------------------------------ offices ----
function officeBoard(ctx, w, h) {
  chalkboard(ctx, w, h, 61, (c, r) => {
    text(c, '이번 주', 70, 120, 64, { weight: 700 });
    wobbly(c, [[66, 146], [330, 142]], 3, r);
    c.fillStyle = '#d8d5ab';
    text(c, '▪ 올라오는 보고서 확인', 70, 230, 50);
    text(c, '▪ 직접 가서 볼 것', 70, 306, 50);
    c.fillStyle = '#e2ecf4';
    text(c, '▪ 승인 도장은 책상 서랍에', 70, 382, 50);
    text(c, '▪ 보안 점검: 매주 월요일', 70, 458, 50);
    c.fillStyle = 'rgba(241,239,228,0.55)';
    text(c, '정문 출입증 · 하루 한 번 교체', 700, 560, 36, { font: DODUM });
    c.strokeStyle = '#9cc4e9';
    wobbly(c, [[820, 90], [1120, 100], [1120, 200], [820, 190], [820, 90]], 4, r);
    c.fillStyle = '#9cc4e9';
    text(c, '메사', 970, 156, 44, { align: 'center' });
    c.strokeStyle = '#e2ecf4';
  });
}

function bulletin(ctx, w, h) {
  const r = seeded(62);
  ctx.fillStyle = '#9c8b77';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 9000, ['rgba(110,70,40,0.35)', 'rgba(220,180,130,0.3)', 'rgba(80,50,30,0.3)'], 3, r);
  const notice = (x, y, nw, nh, rot, lines, tone = '#e0e8e8') => {
    ctx.save();
    ctx.translate(x + nw / 2, y + nh / 2);
    ctx.rotate(rot);
    ctx.fillStyle = 'rgba(40,20,10,0.25)';
    ctx.fillRect(-nw / 2 + 5, -nh / 2 + 6, nw, nh);
    ctx.fillStyle = tone;
    ctx.fillRect(-nw / 2, -nh / 2, nw, nh);
    ctx.fillStyle = '#a23b30';
    ctx.beginPath();
    ctx.arc(0, -nh / 2 + 14, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#262626';
    lines.forEach((l, i) => text(ctx, l[0], -nw / 2 + 16, -nh / 2 + 52 + i * (l[1] * 1.35), l[1], { font: l[2] || BATANG, weight: l[3] || 400 }));
    ctx.restore();
  };
  notice(60, 70, 300, 360, -0.03, [['주의', 54, BATANG, 700], ['이곳에서 하는 일은', 30], ['이곳 밖에서 말하지 말 것', 30], ['벽에도 귀가 있다', 30]]);
  notice(410, 56, 260, 270, 0.02, [['토요일 밤', 44, BATANG, 700], ['식당에서 춤', 32], ['여덟 시부터', 32], ['누구나 환영', 26]], '#d3d6c7');
  notice(716, 90, 330, 230, -0.015, [['식당 식단', 40, BATANG, 700], ['월 · 스튜', 30], ['화 · 스튜', 30], ['수 · 스튜와 빵', 30]], '#dbe4e4');
  notice(1100, 56, 280, 330, 0.03, [['분실물', 48, BATANG, 700], ['가죽 장갑 한 짝', 30], ['측정실 앞 복도', 30], ['찾는 분은 비서에게', 26]]);
  notice(210, 460, 400, 150, 0.02, [['도서관 대출 시간', 36, BATANG, 700], ['오후 두 시에서 네 시', 30]], '#d5e5da');
  notice(700, 360, 300, 230, -0.025, [['차량 배정', 42, BATANG, 700], ['시험장 방면은', 30], ['새벽 두 시 출발', 30]], '#daded4');
  notice(1060, 420, 360, 170, 0.015, [['출입증을 보이세요', 38, BATANG, 700], ['정문 초소 · 24시간', 28]], '#d8e1e3');
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(0, 0, w, 6);
}

function mesaMap(ctx, w, h) {
  const r = seeded(63);
  ctx.fillStyle = '#c3c3b5';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 14000, ['rgba(150,110,70,0.12)', 'rgba(240,225,185,0.18)'], 3, r);
  // contour lines round two high places and a dry river bed
  ctx.strokeStyle = 'rgba(120,80,50,0.5)';
  ctx.lineWidth = 2;
  const blob = (cx, cy, rx, ry, n) => {
    for (let k = 1; k <= n; k++) {
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * Math.PI * 2;
        const wob = 1 + Math.sin(a * 3 + k) * 0.08 + Math.sin(a * 5 + k * 2) * 0.04;
        const x = cx + Math.cos(a) * rx * (k / n) * wob, y = cy + Math.sin(a) * ry * (k / n) * wob;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  };
  blob(330, 270, 280, 190, 7);
  blob(960, 640, 260, 170, 6);
  blob(1010, 210, 150, 110, 4);
  ctx.strokeStyle = '#68a0c1';
  ctx.lineWidth = 5;
  ctx.setLineDash([16, 10]);
  ctx.beginPath();
  ctx.moveTo(40, 760);
  ctx.bezierCurveTo(300, 600, 520, 820, 760, 700);
  ctx.bezierCurveTo(960, 600, 1100, 760, 1230, 640);
  ctx.stroke();
  ctx.setLineDash([]);
  // the road to the south, with a cross for the plain far off
  ctx.strokeStyle = '#675b4e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(620, 360);
  ctx.bezierCurveTo(650, 520, 560, 640, 600, 840);
  ctx.stroke();
  // places
  const place = (x, y, label, fill = '#a23b30') => {
    ctx.fillStyle = fill;
    ctx.fillRect(x - 12, y - 12, 24, 24);
    ctx.fillStyle = '#262626';
    text(ctx, label, x + 22, y + 10, 34, { weight: 700 });
  };
  place(580, 340, '연구소');
  place(560, 520, '정문');
  place(1010, 760, '시험장', '#2e5f8d');
  place(180, 450, '식당');
  ctx.strokeStyle = 'rgba(42,38,34,0.7)';
  ctx.lineWidth = 3;
  ctx.setLineDash([4, 10]);
  ctx.beginPath();
  ctx.moveTo(600, 360);
  ctx.bezierCurveTo(800, 460, 900, 640, 1000, 750);
  ctx.stroke();
  ctx.setLineDash([]);
  // compass rose and a frame
  ctx.strokeStyle = ctx.fillStyle = '#403a32';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1150, 90);
  ctx.lineTo(1150, 190);
  ctx.moveTo(1100, 140);
  ctx.lineTo(1200, 140);
  ctx.stroke();
  text(ctx, '북', 1150, 70, 36, { align: 'center', weight: 700 });
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, w - 20, h - 20);
  text(ctx, '메사 일대', 60, 90, 56, { weight: 700 });
  text(ctx, '1943년 측량', 62, 134, 30, { font: DODUM });
}

function hallFloor(ctx, w, h) {
  const t = 66; // one tile
  for (let y = 0; y * t < h; y++) for (let x = 0; x * t < w; x++) {
    ctx.fillStyle = (x + y) % 2 ? '#46535a' : '#a3b0b6';
    ctx.fillRect(x * t, y * t, t, t);
  }
  const r = seeded(64);
  speckle(ctx, w, h, 3200, ['rgba(20,30,40,0.14)', 'rgba(235,245,255,0.1)'], 3, r);
  ctx.fillStyle = '#2c363c';
  ctx.fillRect(0, 0, w, 7);
  ctx.fillRect(0, h - 7, w, 7);
}

function hallRunner(ctx, w, h) {
  ctx.fillStyle = '#34424e';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#9fb0b9';
  ctx.fillRect(0, 6, w, 4);
  ctx.fillRect(0, h - 10, w, 4);
  ctx.strokeStyle = 'rgba(176,196,206,0.55)';
  ctx.lineWidth = 3;
  for (let x = 24; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, h / 2 - 16);
    ctx.lineTo(x + 24, h / 2);
    ctx.lineTo(x, h / 2 + 16);
    ctx.lineTo(x - 24, h / 2);
    ctx.closePath();
    ctx.stroke();
  }
  const r = seeded(65);
  speckle(ctx, w, h, 2500, ['rgba(8,14,22,0.22)', 'rgba(150,175,195,0.12)'], 2, r);
}

/** A painted sign plate: a line of big words and a smaller line under them. */
function plate(word, sub, tone = '#c6c9bd', ink = '#292a29') {
  return (ctx, w, h) => {
    ctx.fillStyle = tone;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = ink;
    ctx.textBaseline = 'alphabetic';
    text(ctx, word, w / 2, h * (sub ? 0.56 : 0.66), h * 0.5, { weight: 700, align: 'center' });
    if (sub) text(ctx, sub, w / 2, h * 0.86, h * 0.2, { font: TYPEWRITER, align: 'center', color: '#444441' });
  };
}

function clockFace(ctx, w, h) {
  const cx = w / 2, cy = h / 2, R = w / 2;
  ctx.fillStyle = '#e3ecf2';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ctx.fillStyle = '#292a29';
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, long = i % 5 === 0;
    ctx.lineWidth = long ? 7 : 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * R * 0.93, cy - Math.cos(a) * R * 0.93);
    ctx.lineTo(cx + Math.sin(a) * R * (long ? 0.82 : 0.88), cy - Math.cos(a) * R * (long ? 0.82 : 0.88));
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 38px ${BATANG}`;
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2;
    ctx.fillText(String(n), cx + Math.sin(a) * R * 0.66, cy - Math.cos(a) * R * 0.66);
  }
  // hands at twenty to ten
  ctx.lineCap = 'round';
  const hand = (turn, len, width) => {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(turn * Math.PI * 2) * R * len, cy - Math.cos(turn * Math.PI * 2) * R * len);
    ctx.stroke();
  };
  hand((9 + 40 / 60) / 12, 0.45, 9);
  hand(40 / 60, 0.7, 6);
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();
}

function nameplate(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#bdb38a');
  g.addColorStop(1, '#8e8159');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#312a1e';
  ctx.textBaseline = 'middle';
  text(ctx, 'DIRECTOR', w / 2, h / 2 + 2, h * 0.62, { font: "'Courier New', ui-monospace, monospace", weight: 700, align: 'center' });
}

// ------------------------------------------------------------- theory ----
function theoryBoard(ctx, w, h) {
  chalkboard(ctx, w, h, 71, (c, r) => {
    c.textAlign = 'left';
    // a pentagon and a hexagon side by side, the two shapes of the ball
    const poly = (cx, cy, rad, n, rot = -Math.PI / 2) => {
      c.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = rot + (i / n) * Math.PI * 2;
        const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
        if (i) c.lineTo(x, y); else c.moveTo(x, y);
      }
      c.stroke();
    };
    poly(210, 190, 110, 5);
    poly(500, 190, 110, 6, 0);
    text(c, '12', 188, 210, 62, { weight: 700 });
    text(c, '20', 474, 210, 62, { weight: 700 });
    c.fillStyle = '#d8d5ab';
    text(c, '12 + 20 = 32', 90, 400, 76, { weight: 700 });
    c.fillStyle = '#e2ecf4';
    text(c, '꼭짓점 − 모서리 + 면 = 2', 760, 160, 56);
    c.fillStyle = '#9cc4e9';
    text(c, '60 − 90 + 32 = 2', 760, 250, 56);
    c.fillStyle = '#e2ecf4';
    text(c, '한 점에 세 면', 760, 340, 48);
    wobbly(c, [[758, 366], [1060, 360]], 3, r);
    text(c, '안쪽으로 모이는 충격파는', 760, 440, 42, { color: 'rgba(241,239,228,0.7)' });
    text(c, '모든 면에서 동시에 도착해야 한다', 760, 496, 42, { color: 'rgba(241,239,228,0.7)' });
    c.strokeStyle = '#d8d5ab';
    wobbly(c, [[1190, 150], [1360, 150], [1360, 240], [1190, 240], [1190, 150]], 3, r);
  });
}

function hansBoard(ctx, w, h) {
  chalkboard(ctx, w, h, 72, (c, r) => {
    c.textAlign = 'left';
    text(c, '공기에 불이 붙는가', 60, 100, 62, { weight: 700 });
    wobbly(c, [[56, 126], [560, 120]], 3, r);
    const rows = ['온도 T', '반응이 얻는 열', '복사로 잃는 열', '얻는 것 ÷ 잃는 것'];
    rows.forEach((s, i) => {
      text(c, s, 70, 230 + i * 118, 46, { color: i === 3 ? '#d8d5ab' : '#e2ecf4' });
      c.fillStyle = '#e2ecf4';
    });
    c.strokeStyle = '#9cc4e9';
    for (let i = 0; i < 4; i++) wobbly(c, [[420, 240 + i * 118], [1020, 232 + i * 118]], 3, r);
    c.fillStyle = '#9cc4e9';
    text(c, '×2 마다', 440, 214, 36);
    text(c, '× ?', 700, 332, 54);
    text(c, '× 16', 700, 450, 54);
    text(c, '… 작아진다', 560, 686, 50);
    c.strokeStyle = '#e2ecf4';
  });
}

function plugboard(ctx, w, h) {
  const r = seeded(73);
  ctx.fillStyle = '#686c65';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 5000, ['rgba(30,30,25,0.18)', 'rgba(220,220,200,0.12)'], 3, r);
  const cols = 24, rows = 12, px = w / (cols + 1), py = h / (rows + 1.6);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const cx = px * (x + 1), cy = py * (y + 1.1);
    ctx.fillStyle = '#1c1e1b';
    ctx.beginPath();
    ctx.arc(cx, cy, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#acb2af';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d7e0e0';
  for (let x = 0; x < cols; x += 4) text(ctx, String(x * 3 + 1), px * (x + 1), h - 24, 20, { font: TYPEWRITER, align: 'center' });
}

// ---------------------------------------------------------------- lab ----
function geiger(ctx, w, h) {
  ctx.fillStyle = '#cdd1c5';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ctx.fillStyle = '#292a29';
  const cx = w / 2, cy = h * 1.25, R = h * 1.12;
  ctx.lineWidth = 3;
  for (let i = 0; i <= 20; i++) {
    const a = -Math.PI * 0.82 + (i / 20) * Math.PI * 0.64;
    ctx.lineWidth = i % 5 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * R * 0.86, cy + Math.sin(a) * R * 0.86);
    ctx.lineTo(cx + Math.cos(a) * R * (i % 5 === 0 ? 0.74 : 0.8), cy + Math.sin(a) * R * (i % 5 === 0 ? 0.74 : 0.8));
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#a23b30';
  const a = -Math.PI * 0.82 + 0.4 * Math.PI * 0.64;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a) * R * 0.84, cy + Math.sin(a) * R * 0.84);
  ctx.stroke();
  text(ctx, '초당 횟수', w / 2, h * 0.92, 24, { align: 'center', weight: 700 });
}

function hazard(ctx, w, h) {
  ctx.fillStyle = '#c6be85';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#262626';
  ctx.fillRect(0, 0, w, 14);
  ctx.fillRect(0, h - 14, w, 14);
  text(ctx, '주의', w / 2, h * 0.52, h * 0.34, { weight: 700, align: 'center' });
  text(ctx, '측정 중 · 출입 금지', w / 2, h * 0.8, h * 0.16, { font: DODUM, align: 'center' });
}

function labChart(ctx, w, h) {
  const r = seeded(74);
  ctx.fillStyle = '#d5dddd';
  ctx.fillRect(0, 0, w, h);
  speckle(ctx, w, h, 6000, ['rgba(140,110,70,0.1)'], 3, r);
  ctx.strokeStyle = ctx.fillStyle = '#292a29';
  ctx.lineWidth = 4;
  const x0 = 130, y0 = h - 130, x1 = w - 70, y1 = 150;
  ctx.beginPath();
  ctx.moveTo(x0, y1);
  ctx.lineTo(x0, y0);
  ctx.lineTo(x1, y0);
  ctx.stroke();
  text(ctx, '자발 핵분열 · 시료마다', x0, 90, 54, { weight: 700 });
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(43,42,40,0.25)';
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x0, y0 - ((y0 - y1) * i) / 6);
    ctx.lineTo(x1, y0 - ((y0 - y1) * i) / 6);
    ctx.stroke();
  }
  const bars = [['A', 0.18, '#4979ab'], ['B', 0.86, '#a23b30']];
  bars.forEach(([name, v, color], i) => {
    const bx = x0 + 200 + i * 360;
    ctx.fillStyle = color;
    ctx.fillRect(bx, y0 - (y0 - y1) * v, 160, (y0 - y1) * v);
    ctx.fillStyle = '#292a29';
    text(ctx, `시료 ${name}`, bx + 80, y0 + 52, 44, { align: 'center', weight: 700 });
  });
  text(ctx, '세로: 1초에 터지는 횟수', x1, y1 + 10, 32, { font: DODUM, align: 'right' });
}

// --------------------------------------------------------------- shop ----
function scope(ctx, w, h) {
  const r = seeded(75);
  ctx.fillStyle = '#17241c';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(120,230,150,0.25)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    ctx.beginPath();
    ctx.moveTo((w * i) / 8, 0);
    ctx.lineTo((w * i) / 8, h);
    ctx.moveTo(0, (h * i) / 8);
    ctx.lineTo(w, (h * i) / 8);
    ctx.stroke();
  }
  ctx.strokeStyle = '#94eab2';
  ctx.lineWidth = 4;
  ctx.shadowColor = '#94eab2';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  for (let x = 0; x <= w; x += 3) {
    const t = x / w;
    const y = h * 0.62 - Math.exp(-Math.pow((t - 0.28) / 0.02, 2)) * h * 0.45 + (r() - 0.5) * 3;
    if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  const g = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.7);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// ---------------------------------------------------------------- hut ----
function nightView(ctx, w, h) {
  const r = seeded(76);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0a1021');
  sky.addColorStop(0.6, '#1a2741');
  sky.addColorStop(0.85, '#3c3b4b');
  sky.addColorStop(1, '#171615');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = `rgba(255,250,235,${0.25 + r() * 0.6})`;
    ctx.fillRect(r() * w, r() * h * 0.6, 2, 2);
  }
  // the plain, the far tower picked out by lamps, and a little dawn at the rim
  const g = ctx.createLinearGradient(0, h * 0.7, 0, h);
  g.addColorStop(0, 'rgba(120,80,60,0)');
  g.addColorStop(1, 'rgba(120,80,60,0.28)');
  ctx.fillStyle = g;
  ctx.fillRect(0, h * 0.6, w, h * 0.4);
  ctx.fillStyle = '#121110';
  ctx.fillRect(0, h * 0.82, w, h * 0.18);
  const tx = w * 0.58;
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(tx - 12, h * 0.82);
  ctx.lineTo(tx - 4, h * 0.42);
  ctx.moveTo(tx + 12, h * 0.82);
  ctx.lineTo(tx + 4, h * 0.42);
  ctx.moveTo(tx - 10, h * 0.7);
  ctx.lineTo(tx + 10, h * 0.62);
  ctx.moveTo(tx + 10, h * 0.7);
  ctx.lineTo(tx - 10, h * 0.62);
  ctx.stroke();
  for (const [dx, dy, rad] of [[0, 0.4, 30], [-80, 0.82, 22], [90, 0.82, 22], [-190, 0.82, 16], [210, 0.82, 16]]) {
    const gg = ctx.createRadialGradient(tx + dx, h * dy, 1, tx + dx, h * dy, rad);
    gg.addColorStop(0, 'rgba(255,240,200,0.95)');
    gg.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = gg;
    ctx.fillRect(tx + dx - rad, h * dy - rad, rad * 2, rad * 2);
  }
}

function weatherBoard(ctx, w, h) {
  chalkboard(ctx, w, h, 77, (c, r) => {
    c.textAlign = 'left';
    text(c, '시험장 일기', 70, 100, 64, { weight: 700 });
    wobbly(c, [[66, 126], [440, 120]], 3, r);
    c.strokeStyle = '#9cc4e9';
    c.fillStyle = '#9cc4e9';
    // wind arrows
    for (const [x, y, a] of [[160, 300, 0.4], [330, 280, 0.2], [500, 310, 0.5], [250, 440, 0.7], [420, 460, 0.5]]) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(a) * 110, y + Math.sin(a) * 110);
      c.stroke();
      c.beginPath();
      c.moveTo(x + Math.cos(a) * 110, y + Math.sin(a) * 110);
      c.lineTo(x + Math.cos(a - 2.6) * 24 + Math.cos(a) * 110, y + Math.sin(a - 2.6) * 24 + Math.sin(a) * 110);
      c.moveTo(x + Math.cos(a) * 110, y + Math.sin(a) * 110);
      c.lineTo(x + Math.cos(a + 2.6) * 24 + Math.cos(a) * 110, y + Math.sin(a + 2.6) * 24 + Math.sin(a) * 110);
      c.stroke();
    }
    c.strokeStyle = '#d8d5ab';
    for (let i = 0; i < 3; i++) wobbly(c, ring(1020, 280, 70 + i * 52, 52 + i * 38, 1.02, 0.3), 3, r);
    c.fillStyle = '#d8d5ab';
    text(c, '뇌우', 984, 292, 40);
    c.fillStyle = '#e2ecf4';
    text(c, '바람 방향 · 세기', 70, 600, 40, { color: 'rgba(241,239,228,0.75)' });
    text(c, '번개 · 비 · 구름', 70, 660, 40, { color: 'rgba(241,239,228,0.75)' });
    c.strokeStyle = '#e2ecf4';
  }, '#26323b');
}

function timeBoard(ctx, w, h) {
  ctx.fillStyle = '#15191b';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#d4d7c6';
  text(ctx, '예정', 60, 140, 70, { weight: 700 });
  ctx.fillStyle = '#d8d5ab';
  text(ctx, '04 : 00', w - 60, 360, 220, { font: TYPEWRITER, weight: 700, align: 'right' });
  ctx.fillStyle = 'rgba(233,217,166,0.5)';
  text(ctx, '1945년 7월 16일', 60, 450, 44, { font: DODUM });
}

// --------------------------------------------------------------- home ----
function homeWindow(ctx, w, h) {
  const r = seeded(78);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0b1225');
  sky.addColorStop(0.7, '#1a2a46');
  sky.addColorStop(1, '#302a39');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) {
    ctx.fillStyle = `rgba(255,250,235,${0.2 + r() * 0.6})`;
    ctx.fillRect(r() * w, r() * h * 0.55, 2, 2);
  }
  const moon = ctx.createRadialGradient(w * 0.72, h * 0.2, 4, w * 0.72, h * 0.2, 70);
  moon.addColorStop(0, 'rgba(255,248,220,1)');
  moon.addColorStop(0.18, 'rgba(255,248,220,0.95)');
  moon.addColorStop(1, 'rgba(255,248,220,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(w * 0.72 - 80, h * 0.2 - 80, 160, 160);
  ctx.fillStyle = '#0f0e0e';
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 25) ctx.lineTo(x, h * 0.78 - Math.sin(x * 0.02) * 12 - Math.sin(x * 0.007) * 20);
  ctx.lineTo(w, h);
  ctx.fill();
  for (const [x, y] of [[0.2, 0.82], [0.28, 0.84], [0.5, 0.8], [0.62, 0.85]]) {
    ctx.fillStyle = 'rgba(255,220,150,0.9)';
    ctx.fillRect(w * x, h * y, 5, 4);
  }
  // window bars
  ctx.fillStyle = '#d5dad7';
  ctx.fillRect(w / 2 - 5, 0, 10, h);
  ctx.fillRect(0, h / 2 - 5, w, 10);
  ctx.fillRect(0, 0, 14, h);
  ctx.fillRect(w - 14, 0, 14, h);
  ctx.fillRect(0, 0, w, 14);
  ctx.fillRect(0, h - 14, w, 14);
}

function parcelLabel(ctx, w, h) {
  ctx.fillStyle = '#dde4e3';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, w - 12, h - 12);
  ctx.fillStyle = '#262626';
  text(ctx, 'TO.', 30, 64, 40, { font: TYPEWRITER, weight: 700 });
  text(ctx, 'J. ROBERT', 30, 112, 44, { font: TYPEWRITER, weight: 700 });
  text(ctx, 'OPPENHEIMER', 30, 154, 44, { font: TYPEWRITER, weight: 700 });
  ctx.fillStyle = '#a23b30';
  ctx.fillRect(w - 120, 20, 90, 34);
  ctx.fillStyle = '#dde4e3';
  text(ctx, 'HAND', w - 75, 46, 24, { font: TYPEWRITER, weight: 700, align: 'center' });
}

function homeFrame(ctx, w, h) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#c6c9c0');
  g.addColorStop(1, '#969382');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // a sepia mesa at dusk
  ctx.fillStyle = '#5e5a4e';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.7);
  ctx.lineTo(w * 0.22, h * 0.5);
  ctx.lineTo(w * 0.34, h * 0.49);
  ctx.lineTo(w * 0.5, h * 0.7);
  ctx.lineTo(w * 0.7, h * 0.55);
  ctx.lineTo(w, h * 0.7);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
  ctx.fillStyle = 'rgba(70,50,30,0.3)';
  ctx.fillRect(0, h * 0.7, w, h * 0.3);
}

function radioDial(ctx, w, h) {
  ctx.fillStyle = '#c4c6b7';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = ctx.fillStyle = '#292a29';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 24; i++) {
    const x = 14 + (i / 24) * (w - 28);
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x, i % 4 === 0 ? 74 : 58);
    ctx.stroke();
  }
  text(ctx, '550  700  900  1100  1400  1600', w / 2, 112, 20, { font: TYPEWRITER, align: 'center' });
  ctx.strokeStyle = '#a23b30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.58, 26);
  ctx.lineTo(w * 0.58, 130);
  ctx.stroke();
}

export const BOARDS = {
  officeBoard,
  bulletin,
  mesaMap,
  hallFloor,
  hallRunner,
  signTheory: plate('이론부', 'THEORY'),
  signLab: plate('측정실', 'MEASURE'),
  signOffice: plate('책임자실', 'DIRECTOR'),
  signShop: plate('공작소', 'SHOP'),
  signExit: plate('시험장 · 정문', 'EXIT', '#c3c6b1'),
  signHall: plate('복도', 'HALL'),
  clockFace,
  nameplate,
  theoryBoard,
  hansBoard,
  plugboard,
  geiger,
  hazard,
  labChart,
  scope,
  nightView,
  weatherBoard,
  timeBoard,
  homeWindow,
  parcelLabel,
  homeFrame,
  radioDial,
};

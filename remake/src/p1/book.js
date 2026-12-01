// Sixth fragment: the manuscript. Each page's equation gives way to a figure the
// player shapes with one handle until it says what the margin note says; one
// equation stays, and then the title needs one better word.
import { el, button, closeSheet, openOverlay } from '../common/ui.js';
import { DODUM } from '../common/draw.js';
import { BOOK_PAGES, KEPT } from './story.js';

/** An equation as text, with ^{…} raised. */
function setEq(node, text) {
  node.replaceChildren(...text.split(/(\^\{[^}]*\})/).filter(Boolean).map((part) => (part.startsWith('^{') ? el('sup', {}, part.slice(2, -1)) : part)));
}

const fits = (page, v) => typeof v === 'number' && v >= page.ok[0] && v <= page.ok[1];
const decided = (page, draft) => draft[page.id] === 'keep' || fits(page, draft[page.id]);

/** How many people would read it: every equation still on a page halves them. */
export const readers = (draft) => Math.round(10_000_000 / 2 ** BOOK_PAGES.filter((p) => !fits(p, draft[p.id])).length);

/** What the editor says about the draft; '' when it can go to print. */
export function editorSays(draft, text) {
  const open = BOOK_PAGES.filter((p) => !decided(p, draft)).length;
  if (open) return text.left(open);
  const kept = BOOK_PAGES.filter((p) => draft[p.id] === 'keep');
  if (!kept.length) return text.none;
  return kept.every((p) => p.id === KEPT) ? '' : text.other;
}

// ------------------------------------------------------------- figures ----
const INK = '#f2eddc', DIM = 'rgba(242,237,220,0.45)', GOLD = '#f2d878', RED = '#ef7b63';

function label(ctx, text, x, y, color = INK, size = 13, align = 'center') {
  ctx.font = `400 ${size}px ${DODUM}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function line(ctx, x0, y0, x1, y1, color = INK, width = 2, dash = []) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);
}

function arrow(ctx, x0, y0, x1, y1, color = GOLD, width = 4) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  if (len < 3) {
    disc(ctx, x0, y0, width, color);
    return;
  }
  const head = Math.min(11, len * 0.6);
  const a = Math.atan2(y1 - y0, x1 - x0);
  line(ctx, x0, y0, x1 - Math.cos(a) * head * 0.7, y1 - Math.sin(a) * head * 0.7, color, width);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - Math.cos(a - 0.5) * head, y1 - Math.sin(a - 0.5) * head);
  ctx.lineTo(x1 - Math.cos(a + 0.5) * head, y1 - Math.sin(a + 0.5) * head);
  ctx.closePath();
  ctx.fill();
}

function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function apple(ctx, x, y, r) {
  disc(ctx, x - r * 0.35, y, r * 0.82, '#d4483b');
  disc(ctx, x + r * 0.35, y, r * 0.82, '#d4483b');
  line(ctx, x, y - r * 0.6, x + r * 0.2, y - r * 1.35, '#a8c77a', 2);
}

function spiral(ctx, x, y, r, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  for (let arm = 0; arm < 2; arm++) {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, a = arm * Math.PI + t * 3.9;
      const px = x + Math.cos(a) * r * t, py = y + Math.sin(a) * r * t * 0.6;
      ctx[i ? 'lineTo' : 'moveTo'](px, py);
    }
    ctx.stroke();
  }
  disc(ctx, x, y, r * 0.16, color);
}

const FIGURES = {
  gravity(ctx, w, h, v) {
    const cx = w * 0.02, R = h * 0.42, D = (w * 0.86 - cx) / 2, L = w * 0.2;
    disc(ctx, cx, h / 2, R, '#3f6e8c');
    disc(ctx, cx - R * 0.15, h / 2 - R * 0.2, R * 0.35, '#6f9a62');
    disc(ctx, cx + R * 0.2, h / 2 + R * 0.35, R * 0.2, '#6f9a62');
    const rows = [[h * 0.28, 1, 1, '거리 1'], [h * 0.72, 2, v, '거리 2']];
    for (const [y, far, force, name] of rows) {
      const x = cx + D * far;
      line(ctx, cx, y + 18, x, y + 18, DIM, 1.5, [4, 5]);
      line(ctx, x, y + 12, x, y + 24, DIM, 1.5);
      label(ctx, name, (cx + x) / 2 + 24, y + 31, DIM, 12);
      arrow(ctx, x - h * 0.06, y, x - h * 0.06 - L * force, y, far === 1 ? INK : GOLD);
      apple(ctx, x, y, h * 0.06);
    }
    // quarter marks under the far apple's arrow, against the near one's full length
    const x0 = cx + D * 2 - h * 0.06, y = h * 0.72 - 14;
    line(ctx, x0, y, x0 - L, y, DIM, 1);
    for (let k = 0; k <= 4; k++) line(ctx, x0 - (L * k) / 4, y - 4, x0 - (L * k) / 4, y + 4, DIM, 1.5);
    label(ctx, '힘 1', cx + D - h * 0.06 - L / 2, h * 0.28 - 16, INK, 12);
  },

  hubble(ctx, w, h, v) {
    const x0 = w * 0.1, D = w * 0.28, L = w * 0.1, r = Math.min(h * 0.1, w * 0.055);
    spiral(ctx, x0, h / 2, r * 1.5, GOLD);
    label(ctx, '우리', x0, h / 2 + r * 1.5 + 8, GOLD, 12);
    for (const [y, far, speed, name] of [[h * 0.2, 1, 1, '거리 1'], [h * 0.8, 2, v, '거리 2']]) {
      const x = x0 + D * far;
      line(ctx, x0, h / 2, x, y, DIM, 1.2, [4, 5]);
      label(ctx, name, x, y + (far === 1 ? -r - 8 : -r - 10), DIM, 12);
      spiral(ctx, x, y, r, INK);
      arrow(ctx, x + r + 3, y, x + r + 3 + L * speed, y, far === 1 ? INK : GOLD);
    }
    // marks as long as the near galaxy's arrow
    const start = x0 + D * 2 + r + 3, y = h * 0.8 + 14;
    for (let k = 0; k <= 3; k++) line(ctx, start + L * k, y - 4, start + L * k, y + 4, DIM, 1.5);
    line(ctx, start, y, start + L * 3, y, DIM, 1);
  },

  horizon(ctx, w, h, v) {
    const R = Math.min(h * 0.13, w * 0.08);
    for (const [x, size, name] of [[w * 0.24, 1, '무게 1'], [w * 0.68, v, '무게 2']]) {
      const y = h * 0.48;
      const glow = ctx.createRadialGradient(x, y, R * size * 0.9, x, y, R * size * 1.35);
      glow.addColorStop(0, 'rgba(255,170,70,0.9)');
      glow.addColorStop(1, 'rgba(255,170,70,0)');
      disc(ctx, x, y, R * size * 1.35, glow);
      disc(ctx, x, y, R * size, '#05060c');
      line(ctx, x, y, x + R * size, y, INK, 2);
      for (let k = 1; k * R <= R * size + 0.5; k++) line(ctx, x + k * R, y - 5, x + k * R, y + 5, GOLD, 2);
      disc(ctx, x, y, 3, INK);
      label(ctx, name, x, h - 12, INK, 13);
    }
    ctx.strokeStyle = DIM;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.arc(w * 0.68, h * 0.48, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  },

  radiation(ctx, w, h, v) {
    const holes = [[w * 0.27, Math.min(h * 0.24, w * 0.14), 0.3, '큰 블랙홀'], [w * 0.73, Math.min(h * 0.1, w * 0.06), v, '작은 블랙홀']];
    for (const [x, r, g, name] of holes) {
      const y = h * 0.46, reach = r + h * 0.22;
      const glow = ctx.createRadialGradient(x, y, r, x, y, reach);
      glow.addColorStop(0, `rgba(255,190,90,${0.95 * g})`);
      glow.addColorStop(0.35, `rgba(255,120,50,${0.5 * g})`);
      glow.addColorStop(1, 'rgba(255,120,50,0)');
      disc(ctx, x, y, reach, glow);
      disc(ctx, x, y, r, '#05060c');
      // particles slipping away, more of them from a hotter hole
      for (let i = 0; i < Math.round(26 * g); i++) {
        const a = i * 2.39996, d = r + 6 + ((i * 37) % 23) * (h * 0.0085);
        disc(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 1.8, GOLD);
      }
      label(ctx, name, x, h - 12, INK, 13);
    }
  },

  edge(ctx, w, h, v) {
    const cx = w * 0.56, bottom = h * 0.9, top = h * 0.07, span = bottom - top;
    const r0 = Math.min(w * 0.12, h * 0.2), r1 = Math.min(w * 0.27, h * 0.46), y0 = 0.34;
    // t runs from the first moment (0) to now (1)
    const radius = (t) => {
      if (t >= y0) return r0 + (r1 - r0) * ((t - y0) / (1 - y0)) ** 2;
      const u = t / y0;
      const point = u, round = Math.sqrt(Math.max(0, 1 - (1 - u) ** 2)), flat = 1;
      const k = v < 0.5 ? v / 0.5 : (v - 0.5) / 0.5;
      return r0 * (v < 0.5 ? point + (round - point) * k : round + (flat - round) * k);
    };
    const Y = (t) => bottom - t * span;
    ctx.strokeStyle = 'rgba(160,190,255,0.45)';
    ctx.lineWidth = 1.2;
    for (const t of [0.06, 0.16, 0.34, 0.56, 0.78, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx, Y(t), Math.max(0.5, radius(t)), Math.max(0.3, radius(t) * 0.16), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let i = 0; i <= 60; i++) {
        const t = (i / 60) ** 1.6;
        ctx[i ? 'lineTo' : 'moveTo'](cx + side * radius(t), Y(t));
      }
      ctx.stroke();
    }
    if (v > 0.62) {
      ctx.strokeStyle = RED;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, bottom, radius(0), radius(0) * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (v < 0.38) {
      disc(ctx, cx, bottom, 4, RED);
    }
    arrow(ctx, w * 0.12, h * 0.78, w * 0.12, h * 0.18, DIM, 2);
    label(ctx, '시간', w * 0.12, h * 0.1, DIM, 13);
    label(ctx, '맨 처음', w * 0.27, bottom - 4, GOLD, 12);
  },

  energy(ctx, w, h, v) {
    const y = h * 0.48;
    apple(ctx, w * 0.17, y, h * 0.09);
    label(ctx, '사과 한 알', w * 0.17, h - 12, INK, 13);
    arrow(ctx, w * 0.31, y, w * 0.43, y, DIM, 3);
    const x = w * 0.72, reach = Math.min(h * 0.42, w * 0.25) * (0.12 + 0.88 * v);
    const glow = ctx.createRadialGradient(x, y, 2, x, y, reach);
    glow.addColorStop(0, 'rgba(255,250,220,0.95)');
    glow.addColorStop(0.35, 'rgba(255,200,90,0.7)');
    glow.addColorStop(1, 'rgba(255,160,60,0)');
    disc(ctx, x, y, reach, glow);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, inner = reach * 0.45, outer = reach * (i % 2 ? 0.82 : 1.08);
      line(ctx, x + Math.cos(a) * inner, y + Math.sin(a) * inner, x + Math.cos(a) * outer, y + Math.sin(a) * outer, GOLD, 2);
    }
    label(ctx, '에너지', x, h - 12, INK, 13);
  },
};

export function drawFigure(canvas, id, v) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = '#17203a';
  ctx.fillRect(0, 0, w, h);
  FIGURES[id](ctx, w, h, v);
}

// ------------------------------------------------------------ the pages ----
export function manuscript({ text, draft, start = 'pages', word = null, editorRead, onDraft, onAccepted, onWord, onPublish, onClose, play }) {
  const state = { ...draft };
  let page = Math.max(0, BOOK_PAGES.findIndex((p) => !decided(p, state)));
  let value = 0;
  let chosen = word;

  const root = el('div', { class: 'manuscript', role: 'dialog', 'aria-modal': 'true', 'aria-label': text.label });
  const close = button('×', 'close', closeSheet, { 'aria-label': '닫기' });

  // pages
  const count = el('p', { class: 'readers', 'aria-live': 'polite' });
  const name = el('p', { class: 'pageno' });
  const eq = el('p', { class: 'eq' });
  const note = el('p', { class: 'note' });
  const canvas = el('canvas', { class: 'figure', role: 'img' });
  const handle = el('span', {});
  const slider = el('input', { type: 'range', step: '0.01' });
  const paper = el('div', { class: 'paper' }, name, eq, note, canvas, el('label', { class: 'handle' }, handle, slider));
  const message = el('p', { class: 'message', 'aria-live': 'polite' });
  const draw = button(text.draw, 'primary draw', () => commit());
  const keep = button(text.keep, 'quiet keep', () => keepIt());
  const actions = el('div', { class: 'row actions' }, draw, keep);
  const dots = BOOK_PAGES.map((p, i) => button(String(i + 1), 'dot', () => show(i), { 'aria-label': text.page(i + 1, p.title) }));
  const prev = button('◀', 'turn', () => show(page - 1), { 'aria-label': '앞 쪽' });
  const next = button('▶', 'turn', () => show(page + 1), { 'aria-label': '다음 쪽' });
  const pager = el('div', { class: 'pager' }, prev, dots, next);
  const send = button(text.send, 'primary send', () => submit());

  // cover
  const slot = el('span', { class: 'slot' });
  const coverMessage = el('p', { class: 'message', 'aria-live': 'polite' });
  const chips = text.cover.words.map((w) => button(w, 'chip', () => {
    chosen = w;
    onWord(w);
    coverMessage.textContent = '';
    play('dial');
    paintCover();
  }));
  const publish = button(text.cover.publish, 'primary publish', () => {
    if (chosen === 'Brief') {
      closeSheet();
      onPublish();
      return;
    }
    play('deny');
    coverMessage.textContent = chosen === 'Short' && !editorRead() ? text.cover.unread : text.cover.wrong[chosen] || text.cover.pick;
  });
  const cover = el('div', { class: 'cover-step' },
    el('h2', {}, text.cover.title),
    el('div', { class: 'book-cover' },
      el('p', { class: 'sub' }, text.cover.sub),
      el('p', { class: 'main' }, el('span', {}, text.cover.frame[0]), slot, el('span', {}, text.cover.frame[1])),
      el('i', { class: 'orbit' })),
    el('div', { class: 'chips' }, chips),
    coverMessage,
    publish);
  const pages = el('div', { class: 'page-step' }, el('h2', {}, text.title), count, paper, message, actions, pager, send);
  root.append(close, pages, cover);

  const current = () => BOOK_PAGES[page];
  const paint = () => drawFigure(canvas, current().id, value);

  function paintReaders() {
    count.textContent = text.readers(readers(state));
  }

  function refresh() {
    const p = current();
    const pictured = fits(p, state[p.id]);
    const kept = state[p.id] === 'keep';
    paper.classList.toggle('pictured', pictured);
    paper.classList.toggle('kept', kept);
    slider.disabled = pictured || kept;
    draw.hidden = pictured || kept;
    keep.textContent = pictured ? text.undo : kept ? text.unkeep : text.keep;
    dots.forEach((dot, i) => {
      const q = BOOK_PAGES[i];
      dot.classList.toggle('on', i === page);
      dot.classList.toggle('done', fits(q, state[q.id]));
      dot.classList.toggle('kept', state[q.id] === 'keep');
    });
    prev.disabled = page === 0;
    next.disabled = page === BOOK_PAGES.length - 1;
    send.hidden = !BOOK_PAGES.every((q) => decided(q, state));
    paintReaders();
  }

  function show(i) {
    page = Math.max(0, Math.min(BOOK_PAGES.length - 1, i));
    const p = current();
    name.textContent = text.page(page + 1, p.title);
    setEq(eq, p.eq);
    note.textContent = `${text.note}: ${p.note}`;
    handle.textContent = p.handle;
    slider.min = String(p.min);
    slider.max = String(p.max);
    value = fits(p, state[p.id]) ? state[p.id] : p.start;
    slider.value = String(value);
    canvas.setAttribute('aria-label', p.title);
    message.textContent = state[p.id] === 'keep' ? text.kept : '';
    refresh();
    paint();
  }

  function save() {
    onDraft({ ...state });
    refresh();
  }

  function commit() {
    const p = current();
    if (!fits(p, value)) {
      play('deny');
      message.textContent = text.wrong;
      return;
    }
    state[p.id] = value;
    play('chime');
    message.textContent = text.drawn;
    count.classList.remove('grow');
    void count.offsetWidth; // let the animation run again
    count.classList.add('grow');
    save();
  }

  function keepIt() {
    const p = current();
    if (state[p.id] !== undefined) {
      delete state[p.id];
      message.textContent = '';
      play('tap');
    } else {
      // only one equation is ever kept: the last one chosen
      for (const q of BOOK_PAGES) if (state[q.id] === 'keep') delete state[q.id];
      state[p.id] = 'keep';
      message.textContent = text.kept;
      play('tap');
    }
    save();
    paint();
  }

  function submit() {
    const reply = editorSays(state, text);
    if (reply) {
      play('deny');
      message.textContent = reply;
      return;
    }
    play('open');
    onAccepted();
    toCover();
  }

  function paintCover() {
    slot.textContent = chosen || '';
    slot.classList.toggle('filled', Boolean(chosen));
    for (const chip of chips) chip.classList.toggle('on', chip.textContent === chosen);
    publish.disabled = !chosen;
  }

  function toCover() {
    pages.hidden = true;
    cover.hidden = false;
    paintCover();
  }

  slider.addEventListener('input', () => {
    value = Number(slider.value);
    message.textContent = '';
    paint();
  });

  const onResize = () => paint();
  window.addEventListener('resize', onResize);
  openOverlay(root, { onClose: () => { window.removeEventListener('resize', onResize); onClose?.(); }, focus: root });
  if (start === 'cover') toCover();
  else {
    cover.hidden = true;
    show(page);
    requestAnimationFrame(paint);
    document.fonts?.ready?.then(paint);
  }
}

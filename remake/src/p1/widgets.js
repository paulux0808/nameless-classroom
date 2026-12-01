// Part 1 puzzle controls: the date lock, the eyepiece, a framed card up close,
// the notebook, folded notes and the seating chart.
import { el, button, closeSheet, openOverlay, openSheet } from '../common/ui.js';
import { glassSlide, sciCard, emblem } from './art.js';

export function lock({ text, digits, onChange, onSubmit, onClose }) {
  const value = [...digits];
  const message = el('p', { class: 'message', 'aria-live': 'polite' });
  const windows = [];
  const set = (i, delta) => {
    value[i] = (value[i] + delta + 10) % 10;
    windows[i].textContent = value[i];
    windows[i].setAttribute('aria-valuenow', value[i]);
    message.textContent = '';
    onChange([...value]);
  };
  const dial = (i) => {
    const digit = el('div', { class: 'digit', role: 'spinbutton', tabindex: '0', 'aria-label': `${i + 1}번째 숫자`, 'aria-valuemin': '0', 'aria-valuemax': '9', 'aria-valuenow': value[i] }, String(value[i]));
    windows[i] = digit;
    let startY = null;
    digit.addEventListener('pointerdown', (e) => { startY = e.clientY; digit.setPointerCapture(e.pointerId); });
    digit.addEventListener('pointermove', (e) => {
      if (startY === null) return;
      const step = Math.trunc((startY - e.clientY) / 22);
      if (step) { startY -= step * 22; set(i, step % 10); }
    });
    digit.addEventListener('pointerup', () => { startY = null; });
    digit.addEventListener('pointercancel', () => { startY = null; });
    digit.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') { e.preventDefault(); set(i, 1); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); set(i, -1); }
      else if (/^[0-9]$/.test(e.key)) { set(i, Number(e.key) - value[i]); windows[Math.min(7, i + 1)].focus(); }
    });
    return el('div', { class: 'dial' },
      button('▲', 'step', () => set(i, 1), { 'aria-label': `${i + 1}번째 숫자 올리기` }),
      digit,
      button('▼', 'step', () => set(i, -1), { 'aria-label': `${i + 1}번째 숫자 내리기` }));
  };
  const group = (from, to, name) => el('div', { class: 'group' },
    el('div', { class: 'dials' }, Array.from({ length: to - from }, (_, k) => dial(from + k))),
    el('span', {}, name));
  const panel = openSheet('lock', [
    el('h2', {}, text.title),
    el('p', { class: 'sub' }, text.sub),
    el('div', { class: 'wheels' }, group(0, 4, '연'), group(4, 6, '월'), group(6, 8, '일')),
    message,
    button(text.open, 'primary', () => {
      const reply = onSubmit([...value]);
      if (reply) {
        message.textContent = reply;
        panel.classList.remove('shake');
        void panel.offsetWidth; // restart the animation
        panel.classList.add('shake');
      }
    }),
  ], { onClose, label: text.title });
}

const onwardButton = (next, onNext) => (next ? button(next, 'primary onward', () => { closeSheet(); onNext(); }) : null);

export function diary(chapter, { onClose, next, onNext } = {}) {
  openSheet('notebook', [
    el('h2', {}, chapter.diaryTitle),
    ...chapter.diary.map((p) => el('p', {}, p)),
    onwardButton(next, onNext),
  ], { onClose, label: '일기장' });
}

/** A page the professor wrote as a child, taped into the notebook. */
export function childDiary(chapter, { onClose } = {}) {
  openSheet('notebook childhood', [
    el('h2', {}, chapter.diaryTitle),
    el('p', { class: 'frame' }, chapter.frame),
    el('div', { class: 'pasted' },
      el('p', { class: 'date' }, chapter.childDate),
      ...chapter.child.map((line, i) => el('p', { class: `hand tilt${i % 3}` }, line)),
      el('span', { class: 'mark', 'aria-hidden': 'true' }, chapter.teacherMark)),
  ], { onClose, label: '일기장' });
}

export function slip({ title, lines, sign }, { onClose } = {}) {
  openSheet('slip', [
    el('h2', {}, title),
    el('p', { class: 'hand' }, lines.join('\n')),
    el('p', { class: 'sign' }, `— ${sign}`),
  ], { onClose, label: title });
}

function tagIcon(kind) {
  const canvas = el('canvas', { width: '80', height: '80', 'aria-hidden': 'true' });
  emblem(canvas.getContext('2d'), kind, 40, 40, kind === 'mc2' ? 0.52 : 0.58);
  return canvas;
}

/**
 * Six desks drawn as on the board, and six name tags to put on them. Pick a tag,
 * then a desk; or a desk first. `onCheck` returns a message to show, or nothing.
 */
export function seatingChart({ text, seats, order, cards, notes, read, onChange, onCheck, onClose }) {
  const placed = { ...seats };
  let tag = null; // tag in hand
  let desk = null; // empty desk waiting for a tag
  const nameOf = (id) => cards.find((c) => c.id === id)?.name;
  const message = el('p', { class: 'message', 'aria-live': 'polite' });
  const peek = el('p', { class: 'peeked', hidden: true });

  const put = (seatId, cardId) => {
    for (const key of Object.keys(placed)) if (placed[key] === cardId) delete placed[key];
    if (cardId) placed[seatId] = cardId;
    else delete placed[seatId];
    tag = null;
    desk = null;
    message.textContent = '';
    onChange({ ...placed });
    render();
  };
  const tapSeat = (seatId) => {
    if (tag) put(seatId, tag);
    else if (placed[seatId]) put(seatId, null);
    else {
      desk = desk === seatId ? null : seatId;
      render();
    }
  };
  const tapTag = (cardId) => {
    if (desk) put(desk, cardId);
    else {
      tag = tag === cardId ? null : cardId;
      render();
    }
  };

  const desks = order.map((seat) => {
    const label = el('b', {}, seat.name);
    const holder = el('span', {});
    const main = button('', 'desk', () => tapSeat(seat.id));
    main.dataset.seat = seat.id;
    main.append(label, holder);
    const note = notes[seat.id];
    const look = note
      ? button(read[seat.id] ? text.peek : text.unfound, 'peek', () => {
        peek.hidden = false;
        peek.textContent = `${seat.name}: ${note.join(' ')}`;
      }, read[seat.id] ? {} : { disabled: true })
      : el('span', { class: 'peek' }, ' ');
    return { seat, main, holder, node: el('div', { class: `cell${seat.id === 'me' ? ' mine' : ''}` }, main, look) };
  });
  const tags = cards.map((card) => {
    const node = button('', 'tag', () => tapTag(card.id));
    node.dataset.tag = card.id;
    node.append(tagIcon(card.emblem), el('span', {}, card.name));
    return { card, node };
  });
  const check = button(text.check, 'primary check', () => {
    const reply = onCheck({ ...placed });
    if (reply) {
      message.textContent = reply;
      panel.classList.remove('shake');
      void panel.offsetWidth; // restart the animation
      panel.classList.add('shake');
    }
  });

  function render() {
    for (const { seat, main, holder } of desks) {
      const name = nameOf(placed[seat.id]);
      holder.textContent = name || text.empty;
      holder.classList.toggle('long', Boolean(name) && name.length > 4);
      main.classList.toggle('filled', Boolean(name));
      main.classList.toggle('waiting', desk === seat.id);
      main.setAttribute('aria-label', `${seat.name} 자리, ${name || text.empty}`);
    }
    const used = new Set(Object.values(placed));
    for (const { card, node } of tags) {
      node.classList.toggle('used', used.has(card.id));
      node.classList.toggle('held', tag === card.id);
      node.setAttribute('aria-pressed', String(tag === card.id));
    }
    const full = used.size === order.length;
    check.disabled = !full;
    if (!full && !message.textContent) message.textContent = text.notFull;
    if (full && message.textContent === text.notFull) message.textContent = '';
  }

  const panel = openSheet('chart', [
    el('h2', {}, text.title),
    el('p', { class: 'sub' }, text.sub),
    el('div', { class: 'room' },
      el('span', { class: 'front' }, text.front),
      el('span', { class: 'window' }, text.window),
      el('div', { class: 'desks' }, desks.map((d) => d.node))),
    peek,
    el('div', { class: 'tray', role: 'group', 'aria-label': text.tray }, tags.map((t) => t.node)),
    message,
    check,
  ], { onClose, label: text.title });
  render();
}

export function eyepiece({ text, onClose }) {
  const canvas = el('canvas', { width: '720', height: '720', 'aria-label': text.caption, role: 'img' });
  glassSlide(canvas.getContext('2d'), 720, 720);
  const closeIt = button(text.close, 'primary', closeSheet);
  const root = el('div', { class: 'scope', role: 'dialog', 'aria-modal': 'true', 'aria-label': text.label },
    el('div', { class: 'lens' }, canvas),
    el('p', {}, text.caption),
    closeIt);
  openOverlay(root, { onClose, focus: closeIt });
}

export function cardZoom(card, { onClose } = {}) {
  const canvas = el('canvas', { width: '600', height: '800', role: 'img', 'aria-label': `${card.name}. ${card.years}. ${card.note.join(' ')}` });
  sciCard(canvas.getContext('2d'), 600, 800, card);
  openSheet('card', [canvas], { onClose, label: card.name });
}

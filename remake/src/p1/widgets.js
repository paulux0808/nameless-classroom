// Part 1 puzzle controls: the date lock, the eyepiece and a framed card up close.
import { el, button, closeSheet, openOverlay, openSheet } from '../common/ui.js';
import { glassSlide, sciCard } from './art.js';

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

export function diary(text, onClose) {
  openSheet('notebook', [
    el('h2', {}, text.diaryTitle),
    ...text.diary.map((p) => el('p', {}, p)),
  ], { onClose, label: '일기장' });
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

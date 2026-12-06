// The letters on the desk, one sheet each, and the note and cover that come out of the sealed envelope.
import { el, button, openSheet, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';

/** The tray: every letter so far, newest first; the pager turns back through the older ones. */
export function openLetters(letters, { onClose, ok = '알겠습니다' } = {}) {
  play('page');
  let at = letters.length - 1;
  const date = el('p', { class: 'kicker' });
  const from = el('p', { class: 'from' });
  const body = el('div', { class: 'body' });
  const sign = el('p', { class: 'sign' });
  const prev = button('‹ 이전 편지', 'quiet small', () => { at = Math.max(0, at - 1); play('page'); show(); });
  const next = button('다음 편지 ›', 'quiet small', () => { at = Math.min(letters.length - 1, at + 1); play('page'); show(); });
  const pager = el('div', { class: 'row pager' }, prev, next);
  function show() {
    const l = letters[at];
    date.textContent = `서류함 · ${l.date}`;
    from.textContent = l.from;
    body.replaceChildren(...l.lines.map((t) => el('p', { class: 'para' }, t)));
    sign.textContent = l.sign;
    prev.disabled = at === 0;
    next.disabled = at === letters.length - 1;
    pager.hidden = letters.length < 2;
  }
  openSheet('letter memo', [date, from, body, sign, pager, button(ok, 'primary', closeSheet)], { onClose, label: '편지' });
  show();
}

/** A single sheet of paper with a kicker, paragraphs and a signature. */
export function openPaper({ kicker, lines, sign, ok = '알겠습니다', title, sub, by, place, after }, { onClose } = {}) {
  play('page');
  openSheet('letter memo', [
    el('p', { class: 'kicker' }, kicker),
    title ? el('h2', { class: 'cover' }, title) : null,
    sub ? el('p', { class: 'cover sub' }, sub) : null,
    by ? el('p', { class: 'cover by' }, by) : null,
    place ? el('p', { class: 'cover place' }, place) : null,
    ...(lines || []).map((t) => el('p', { class: 'para' }, t)),
    after ? el('p', { class: 'para after' }, after) : null,
    sign ? el('p', { class: 'sign' }, sign) : null,
    button(ok, 'primary', closeSheet),
  ], { onClose, label: kicker });
}

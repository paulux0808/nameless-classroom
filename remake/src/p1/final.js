// The last page of Part 1: eight lines of the professor's story, eight stars.
// Each star goes on the line it belongs to; read down the lines, their letters
// are his name.
import { el, button, closeSheet, openOverlay } from '../common/ui.js';
import { STARS, LAST, NAME } from './story.js';

export const fresh = () => LAST.map(() => 0);
const starOf = (n) => STARS.find((star) => star.n === n);
export const lettersOf = (placed) => placed.map((n) => starOf(n)?.letter ?? '');
export const named = (placed) => lettersOf(placed).join('') === NAME;
const wrongLines = (placed) => placed.map((n, i) => n !== 0 && n !== LAST[i].n);

export function assemble({ text, placed, onPlace, onNamed, onCall, onClose, play }) {
  const slots = placed.length === LAST.length ? placed.slice() : fresh();
  let inHand = 0;
  let flagged = [];

  const close = button('×', 'close', () => closeSheet(), { 'aria-label': text.close });
  const message = el('p', { class: 'message', 'aria-live': 'polite' }, text.hint);
  const reveal = el('p', { class: 'reveal', 'aria-live': 'polite' });
  const call = button(text.call, 'primary call', () => { closeSheet(); onCall(); });
  const rows = LAST.map((entry, i) => button([
    el('i', {}, ''),
    el('span', {}, entry.line),
  ], 'slot', () => touch(i)));
  const chips = STARS.map((star) => button([
    el('b', {}, star.letter),
    el('span', {}, star.title),
  ], 'chip', () => take(star.n), { 'aria-label': `${star.title}: ${star.letter}` }));
  const paper = el('div', { class: 'paper', role: 'group', 'aria-label': text.title }, rows);
  const tray = el('div', { class: 'tray', role: 'group', 'aria-label': '조각' }, chips);
  const root = el('div', { class: 'finale', role: 'dialog', 'aria-modal': 'true', 'aria-label': text.label });
  root.append(close, el('h2', {}, text.title), el('div', { class: 'spread' }, paper, tray), reveal, message, el('div', { class: 'row' }, call));

  function paint() {
    const done = named(slots);
    rows.forEach((row, i) => {
      const star = starOf(slots[i]);
      row.firstChild.textContent = star ? star.letter : '';
      row.classList.toggle('filled', Boolean(star));
      row.classList.toggle('off', Boolean(flagged[i]));
      row.setAttribute('aria-label', `${LAST[i].line}: ${star ? star.letter : text.empty}`);
    });
    chips.forEach((chip, i) => {
      const n = STARS[i].n;
      chip.classList.toggle('placed', slots.includes(n));
      chip.classList.toggle('held', inHand === n);
      chip.setAttribute('aria-pressed', inHand === n ? 'true' : 'false');
    });
    root.classList.toggle('named', done);
    call.hidden = !done;
    reveal.textContent = done ? 'S. HAWKING' : '';
  }

  function settle() {
    flagged = [];
    paint();
    if (slots.some((n) => n === 0)) return;
    if (named(slots)) {
      play('chime');
      message.textContent = text.solved;
      onNamed();
      return;
    }
    flagged = wrongLines(slots);
    play('deny');
    message.textContent = text.wrong;
    paint();
  }

  function take(n) {
    if (named(slots) || slots.includes(n)) return;
    inHand = inHand === n ? 0 : n;
    play('tap');
    message.textContent = text.hint;
    paint();
  }

  function touch(i) {
    if (named(slots)) return;
    if (inHand) {
      slots[i] = inHand;
      inHand = 0;
    } else if (slots[i]) {
      slots[i] = 0;
    } else {
      message.textContent = text.hint;
      return;
    }
    play('tap');
    onPlace(slots.slice());
    settle();
  }

  openOverlay(root, { onClose, focus: root });
  paint();
  if (named(slots)) message.textContent = text.solved;
}

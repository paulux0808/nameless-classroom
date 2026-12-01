// Seventh fragment: the interpreter's note and the pocket dictionary. Each
// underlined word is looked up under its initial; the meaning chosen gives its
// first letter to the row of boxes, and the row spells the country.
import { el, button, closeSheet, openOverlay, openSheet } from '../common/ui.js';
import { DICT, TABS, WORDS, MEMO, COUNTRY, initial, meaningsOf } from './story.js';

/** What each word has been given so far: the index of the meaning picked, or -1. */
export const fresh = () => WORDS.map(() => -1);
export const lettersOf = (picks) => picks.map((k, i) => (k >= 0 ? initial(meaningsOf(WORDS[i])[k]) : ''));
export const spelled = (picks) => lettersOf(picks).join('') === COUNTRY;
const leading = (picks) => lettersOf(picks).slice(0, 8).join('') === COUNTRY.slice(0, 8);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** The note as it lies on the desk: the underlined words are what to look up. */
export function memoSheet({ text, onDict, onClose }) {
  openSheet('slip memo korean', [
    el('h2', {}, text.title),
    el('div', { class: 'body' }, MEMO.map((parts) => el('p', {}, parts.map((part) => (typeof part === 'number' ? el('u', {}, WORDS[part]) : part))))),
    el('p', { class: 'post' }, text.post),
    el('p', { class: 'sign' }, `— ${text.sign}`),
    el('div', { class: 'row' }, button(text.open, 'primary', () => { closeSheet(); onDict(); })),
  ], { onClose, label: text.title });
}

export function dictionary({ text, picks, onPick, onSolved, onClose, play }) {
  const state = picks.length === WORDS.length ? picks.slice() : fresh();
  let tab = TABS[0];
  let alive = true;
  let busy = false;

  const root = el('div', { class: 'dictionary', role: 'dialog', 'aria-modal': 'true', 'aria-label': text.label });
  const close = button('×', 'close', () => closeSheet(), { 'aria-label': '닫기' });
  const box = (i) => el('i', {});
  const cells = WORDS.map((word, i) => button([box(i), el('span', {}, word)], 'cell', () => clear(i)));
  const grid = el('div', { class: 'words', role: 'group', 'aria-label': '찾을 말' }, cells);
  const message = el('p', { class: 'message', 'aria-live': 'polite' });
  const phrase = el('p', { class: 'phrase', 'aria-live': 'polite' });
  const assist = button(text.assist, 'quiet assist', () => fill());
  const finish = button(text.close, 'primary finish', () => closeSheet());
  const tabs = TABS.map((t) => button(t, 'tab', () => open(t), { 'aria-label': `${t} ${text.tabs}` }));
  const page = el('div', { class: 'page', role: 'list' });
  const index = el('div', { class: 'index', role: 'group', 'aria-label': text.tabs }, tabs);
  const side = el('div', { class: 'side' }, grid, message, phrase, el('div', { class: 'row' }, assist, finish));
  const book = el('div', { class: 'book' }, index, page);
  root.append(close, el('h2', {}, text.title), el('div', { class: 'spread' }, side, book));

  function paintCells() {
    const letters = lettersOf(state);
    const full = state.every((k) => k >= 0);
    const solved = spelled(state);
    cells.forEach((cell, i) => {
      cell.firstChild.textContent = letters[i];
      cell.classList.toggle('filled', state[i] >= 0);
      cell.classList.toggle('off', full && !solved && state[i] > 0);
      cell.setAttribute('aria-label', `${WORDS[i]}: ${letters[i] || text.empty}`);
    });
    root.classList.toggle('solved', solved);
    assist.hidden = solved || !leading(state);
    finish.hidden = !solved;
    phrase.textContent = solved ? 'REPUBLIC OF KOREA' : '';
  }

  function open(next) {
    tab = next;
    tabs.forEach((t) => t.classList.toggle('on', t.textContent === tab));
    page.replaceChildren(...DICT[tab].map(([head, means]) => el('div', { class: `entry${WORDS.includes(head) ? ' marked' : ''}`, role: 'listitem' },
      el('b', {}, head),
      el('span', { class: 'means' }, means.map((m, k) => button([el('sup', {}, String(k + 1)), m], 'mean', () => pick(head, k), { 'aria-label': `${head}: ${m}` }))))));
    page.scrollTop = 0;
  }

  function settle() {
    paintCells();
    if (!state.every((k) => k >= 0)) return;
    if (spelled(state)) {
      play('chime');
      message.textContent = text.solved;
      onSolved();
    } else {
      play('deny');
      message.textContent = text.muddled;
    }
  }

  function pick(head, k) {
    if (busy || spelled(state)) return;
    const i = WORDS.indexOf(head);
    if (i < 0) {
      play('deny');
      message.textContent = text.notUnderlined(head);
      return;
    }
    state[i] = k;
    play('tap');
    onPick(state.slice());
    message.textContent = text.found(head, meaningsOf(head)[k]);
    settle();
    const cell = cells[i];
    cell.classList.remove('pop');
    void cell.offsetWidth; // let the animation run again
    cell.classList.add('pop');
  }

  function clear(i) {
    if (busy || spelled(state) || state[i] < 0) return;
    state[i] = -1;
    play('tap');
    onPick(state.slice());
    message.textContent = '';
    paintCells();
  }

  /** The rest of the words, looked up one after another. */
  async function fill() {
    if (busy) return;
    busy = true;
    for (let i = 0; i < WORDS.length && alive; i++) {
      if (state[i] === 0) continue;
      state[i] = 0;
      onPick(state.slice());
      play('page');
      paintCells();
      await wait(150);
    }
    busy = false;
    if (alive) settle();
  }

  openOverlay(root, { onClose: () => { alive = false; onClose?.(); }, focus: root });
  open(tab);
  paintCells();
  message.textContent = spelled(state) ? text.solved : text.hint;
}

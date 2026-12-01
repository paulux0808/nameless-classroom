// Eighth fragment: the machine that lets one signal say anything. It lights each
// row in turn, then each key of the chosen row; the one button below is the only
// way to choose. After a letter it offers likely words along the top, which is
// what makes "HELP" possible before the breath runs out.
import { el, button, closeSheet, openOverlay } from '../common/ui.js';
import { KEYS, LEXICON, SPEAK } from './story.js';

export const STEP = 1000; // how long each row or key stays lit
export const REST = 1000; // the muscle rests after every signal
export const BREATH = 16000; // how long the breath lasts once a letter is chosen

const WORD_SLOTS = 3;

/** Up to three likely words for the word being typed. */
export function suggest(typed) {
  const word = typed.split(' ').pop();
  if (!word) return [];
  return LEXICON.filter(([w]) => w.startsWith(word) && w !== word)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, WORD_SLOTS)
    .map(([w]) => w);
}

/** What typing `item` from a row of `kind` does to the text. */
export function apply(typed, item, kind) {
  if (kind === 'words') return typed.slice(0, typed.lastIndexOf(' ') + 1) + item;
  if (item === '⌫') return typed.slice(0, -1);
  if (item === '␣') return typed && !typed.endsWith(' ') ? `${typed} ` : typed;
  return typed + item;
}

export const said = (typed) => typed.trim() === SPEAK;

export function speaker({ text, play, onSolved, onClose }) {
  let typed = '';
  let phase = 'rows'; // rows → keys → rest → rows …, or over
  let row = 0;
  let key = 0;
  let laps = 0;
  let nextAt = 0;
  let restUntil = 0;
  let breathAt = 0;
  let startedAt = 0;
  let last = 0;
  let timer = 0;
  let alive = true;

  const close = button('×', 'close', () => closeSheet(), { 'aria-label': text.close });
  const textEl = el('span', { class: 'typed-text' });
  const typedLine = el('p', { class: 'typed', 'aria-live': 'polite', 'aria-atomic': 'true' }, textEl, el('i', { class: 'caret', 'aria-hidden': 'true' }));
  const gauge = el('i', {});
  const clock = el('b', { class: 'clock' }, '0.0');
  const message = el('p', { class: 'message', 'aria-live': 'polite' }, text.start);
  const screen = el('div', { class: 'screen' },
    el('p', { class: 'goal' }, text.goal),
    typedLine,
    el('div', { class: 'meters' },
      el('span', { class: 'breath', role: 'img', 'aria-label': text.breath }, el('em', {}, text.breath), el('u', {}, gauge)),
      el('span', { class: 'time' }, clock, '초')));

  const wordCells = Array.from({ length: WORD_SLOTS }, () => el('span', { class: 'cell word' }));
  const wordRow = el('div', { class: 'keyrow words', 'aria-hidden': 'true' }, wordCells);
  const letterRows = KEYS.map((letters) => el('div', { class: 'keyrow', 'aria-hidden': 'true' },
    letters.map((letter) => el('span', { class: `cell${'␣⌫'.includes(letter) ? ' tool' : ''}` }, letter))));
  const keys = el('div', { class: 'keys' }, wordRow, letterRows);

  const pressed = el('span', {}, text.press);
  const sw = el('button', { type: 'button', class: 'switch', 'aria-label': text.press }, pressed);

  const root = el('div', { class: 'scanner', role: 'dialog', 'aria-modal': 'true', 'aria-label': text.label });
  root.append(close, el('h2', {}, text.title), el('div', { class: 'layout' }, screen, keys, message, sw));

  /** The rows the machine is lighting now: the words row only exists once there are words. */
  function rows() {
    const list = [];
    const words = suggest(typed);
    if (words.length) list.push({ kind: 'words', dom: wordRow, cells: wordCells.slice(0, words.length), items: words });
    KEYS.forEach((letters, i) => list.push({ kind: 'keys', dom: letterRows[i], cells: [...letterRows[i].children], items: letters }));
    return list;
  }

  function paint() {
    const words = suggest(typed);
    wordCells.forEach((cell, i) => {
      cell.textContent = words[i] || '';
      cell.classList.toggle('empty', !words[i]);
    });
    const list = rows();
    [wordRow, ...letterRows].forEach((dom) => dom.classList.remove('lit', 'inside'));
    keys.querySelectorAll('.cell.on').forEach((cell) => cell.classList.remove('on'));
    if (phase === 'rows') list[row]?.dom.classList.add('lit');
    if (phase === 'keys') {
      list[row].dom.classList.add('inside');
      list[row].cells[key].classList.add('on');
    }
    textEl.textContent = typed;
    sw.classList.toggle('rest', phase === 'rest');
    pressed.textContent = phase === 'rest' ? text.rest : text.press;
  }

  function meter(now) {
    const left = breathAt ? Math.max(0, (breathAt - now) / BREATH) : 1;
    gauge.style.transform = `scaleX(${left.toFixed(3)})`;
    root.classList.toggle('short', left < 0.3);
    clock.textContent = breathAt ? ((now - startedAt) / 1000).toFixed(1) : '0.0';
  }

  function restart(now, wait) {
    phase = 'rest';
    restUntil = now + wait;
    paint();
  }

  function breathOut(now) {
    typed = '';
    breathAt = 0;
    message.textContent = text.breathOut;
    play('deny');
    restart(now, 1800);
    meter(now);
  }

  function finish(now) {
    phase = 'over';
    clearInterval(timer);
    const seconds = Math.round((now - startedAt) / 100) / 10;
    root.classList.add('said');
    message.textContent = `${text.solved(seconds)} ${text.slow}`;
    paint();
    sw.disabled = true;
    play('voice');
    onSolved(seconds);
    setTimeout(() => { if (alive) closeSheet(); }, 3400);
  }

  function choose(item, kind, now) {
    if (!breathAt) {
      breathAt = now + BREATH;
      startedAt = now;
    }
    typed = apply(typed, item, kind);
    message.textContent = '';
    if (said(typed)) { finish(now); return; }
    restart(now, REST);
  }

  function press() {
    if (!alive || phase === 'over') return;
    const now = performance.now();
    if (phase === 'rest') return; // the muscle is still resting
    play('tap');
    if (phase === 'rows') {
      phase = 'keys';
      key = 0;
      laps = 0;
      nextAt = now + STEP;
      paint();
      return;
    }
    const list = rows();
    choose(list[row].items[key], list[row].kind, now);
  }

  function step(now) {
    const list = rows();
    if (phase === 'rows') {
      row = (row + 1) % list.length;
    } else {
      key += 1;
      if (key >= list[row].items.length) {
        key = 0;
        laps += 1;
        if (laps >= 2) { phase = 'rows'; row = 0; }
      }
    }
    nextAt = now + STEP;
    play('tick');
    paint();
  }

  function tick() {
    if (!alive || phase === 'over') return;
    const now = performance.now();
    const gap = now - last;
    last = now;
    if (gap > 400) { // the tab was away: nobody loses breath for that
      nextAt += gap;
      restUntil += gap;
      if (breathAt) { breathAt += gap; startedAt += gap; }
    }
    if (breathAt && now >= breathAt) { breathOut(now); return; }
    if (phase === 'rest') {
      if (now >= restUntil) {
        phase = 'rows';
        row = 0;
        nextAt = now + STEP;
        paint();
      }
    } else if (now >= nextAt) {
      step(now);
    }
    meter(performance.now());
  }

  // one signal only: the button answers a touch the moment it lands, and Space or Enter
  sw.addEventListener('pointerdown', (event) => { event.preventDefault(); press(); });
  sw.addEventListener('keydown', (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (!event.repeat) press();
  });
  sw.addEventListener('click', (event) => event.preventDefault());

  openOverlay(root, { onClose: () => { alive = false; clearInterval(timer); onClose?.(); }, focus: sw });
  const now = performance.now();
  last = now;
  nextAt = now + STEP;
  paint();
  meter(now);
  timer = setInterval(tick, 50);
  return { press, state: () => ({ typed, phase, row, key, breathAt }) };
}

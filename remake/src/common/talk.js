// A conversation: one line at a time at the foot of the screen, typed out; tap to read on.
import { el, openSheet, closeSheet } from './ui.js';
import { play } from './audio.js';

/**
 * lines: [{ who, text }] where `who` is a key of `names` (or a plain label; '' for narration).
 * Calls frame(px) so the room can keep clear of the box, then frame(0) when it ends.
 */
export function talk(lines, { names = {}, onDone, frame, label = '대화' } = {}) {
  let at = -1, timer = 0, typed = 0, text = '';
  const who = el('div', { class: 'who' });
  const line = el('p', { class: 'line' });
  const more = el('span', { class: 'more', 'aria-hidden': 'true' }, '▾');
  const panel = openSheet('talk', [who, line, more], { dismissable: false, label, rootClass: 'clear' });

  let over = false;
  const finish = () => {
    if (over) return; // a late second tap or key press must not close whatever opened next
    over = true;
    clearInterval(timer);
    closeSheet();
    frame?.(0);
    onDone?.();
  };

  const show = (index) => {
    clearInterval(timer);
    at = index;
    const entry = lines[at];
    text = entry.text;
    typed = 0;
    const name = names[entry.who] ?? entry.who ?? '';
    who.textContent = name;
    who.hidden = !name;
    panel.classList.toggle('narration', !name);
    line.textContent = '';
    more.classList.remove('on');
    timer = setInterval(() => {
      typed += 1;
      line.textContent = text.slice(0, typed);
      if (typed % 3 === 0) play('tick');
      if (typed >= text.length) {
        clearInterval(timer);
        more.classList.add('on');
      }
    }, 26);
  };

  const advance = () => {
    if (typed < text.length) { // first tap shows the whole line
      clearInterval(timer);
      typed = text.length;
      line.textContent = text;
      more.classList.add('on');
      return;
    }
    play('tap');
    if (at + 1 < lines.length) show(at + 1);
    else finish();
  };

  panel.addEventListener('click', advance);
  panel.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); advance(); } });
  // size the box for the longest line (and a name above it) so the room does not have to move between lines
  const longest = lines.reduce((a, b) => (b.text.length > a.length ? b.text : a), '');
  who.textContent = '·';
  line.textContent = longest;
  const height = Math.ceil(panel.getBoundingClientRect().height);
  panel.style.minHeight = `${height}px`;
  line.textContent = '';
  show(0);
  frame?.(height + 6);
  return { skip: finish };
}

// What every puzzle sheet shares: a heading, a message line, a drawer of hints from the secretary.
import { el, openSheet, closeSheet, button } from '../../common/ui.js';
import { play } from '../../common/audio.js';

/** Style a node through the CSSOM (the page may not allow style attributes). */
export const css = (node, props) => {
  for (const [key, value] of Object.entries(props)) node.style.setProperty(key, String(value));
  return node;
};

export const group = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

/**
 * A puzzle sheet. `body` is a list of nodes; the hint drawer and the message line come with it.
 * Returns { panel, say(text, tone), shake(), close() }.
 */
let asIsHook = null;
/** The next sheet opened gets a way to sign the report as it came up, unchecked. */
export function offerAsIs(onAsIs, open) {
  asIsHook = onAsIs;
  try { open(); } finally { asIsHook = null; }
}

export function tool({ kicker, title, sub, body, hints = [], cls = '', onClose }) {
  let level = 0;
  const onAsIs = asIsHook;
  asIsHook = null;
  const asIs = onAsIs ? button('올라온 그대로 승인', 'quiet small asis', () => { play('stamp'); closeSheet(); onAsIs(); }) : null;
  const msg = el('p', { class: 'message', role: 'status' });
  const drawer = el('div', { class: 'hintbox', hidden: true });
  const more = button('비서에게 물어보기', 'quiet small', () => {
    play('page');
    level = Math.min(hints.length, level + 1);
    drawer.hidden = false;
    drawer.replaceChildren(...hints.slice(0, level).map((h, i) => el('p', {}, el('b', {}, `${i + 1}. `), h)));
    more.hidden = level >= hints.length;
  });
  more.hidden = !hints.length;
  const panel = openSheet(`tool ${cls}`.trim(), [
    kicker ? el('p', { class: 'kicker' }, kicker) : null,
    el('h2', {}, title),
    sub ? el('p', { class: 'sub' }, sub) : null,
    ...body,
    msg,
    el('div', { class: 'hintrow' }, asIs, more),
    drawer,
  ], { label: title, onClose });
  const api = {
    panel,
    say(text, tone = '') {
      msg.textContent = text;
      msg.className = `message ${tone}`.trim();
    },
    shake() {
      panel.classList.remove('shake');
      void panel.offsetWidth;
      panel.classList.add('shake');
    },
    close: closeSheet,
  };
  return api;
}

/** The button at the end of a solved puzzle: approve and move on. */
export function approve(label, onClick) {
  return button(label, 'primary approve', onClick);
}

/** Play a short sequence of `tick` sounds, `n` of them, `gap` ms apart. */
export function ticks(n, gap = 70) {
  for (let i = 0; i < n; i++) setTimeout(() => play('tick'), i * gap);
}

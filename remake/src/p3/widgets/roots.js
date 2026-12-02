// Letter V (Crelle): five roots on five pans. Give each pan a weight, then let the roots swap places in all 120 ways and
// count how many different readings the scale shows. One, two, five, ten ... but never three and never four.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve, group } from '../../p2/widgets/kit.js';
import { HINTS } from '../story.js';

export const ROOTS = [1, 10, 100, 1000, 10000];
export const TOP = 4;                 // heaviest weight on a pan
export const NEED_TRIES = 8;

const perms = (() => {
  const out = [];
  const go = (rest, acc) => {
    if (!rest.length) { out.push(acc); return; }
    rest.forEach((v, i) => go([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, v]));
  };
  go([0, 1, 2, 3, 4], []);
  return out;
})();
const parity = (p) => {
  let inv = 0;
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) inv++;
  return inv % 2 ? -1 : 1;
};
const SIGNS = perms.map(parity);

/** What the scale reads for the roots in arrangement `k`: the weighted sum, times the sign when the Δ switch is on. */
export const reading = (w, k, delta) => {
  const p = perms[k];
  let sum = 0;
  for (let i = 0; i < 5; i++) sum += w[i] * ROOTS[p[i]];
  return delta ? SIGNS[k] * sum : sum;
};
/** All the different readings over the 120 arrangements, sorted. */
export function readings(w, delta) {
  const set = new Set();
  for (let k = 0; k < perms.length; k++) set.add(reading(w, k, delta));
  return [...set].sort((a, b) => a - b);
}
export const countOf = (w, delta) => readings(w, delta).length;
export const chipOf = (n) => (n >= 6 ? 6 : n);

export function openRoots({ onSolved, onClose }) {
  const w = [0, 0, 0, 0, 0];
  let delta = false, solved = false, busy = false;
  const lit = new Set();
  const tried = new Set();

  const beads = w.map((_, i) => {
    const num = el('b', { class: 'num' }, '0');
    const plus = button('+', 'mini', () => bump(i, 1));
    const minus = button('−', 'mini', () => bump(i, -1));
    plus.setAttribute('aria-label', `${i + 1}번 구슬 무게 올리기`);
    minus.setAttribute('aria-label', `${i + 1}번 구슬 무게 내리기`);
    return { num, node: el('div', { class: 'bead' }, el('span', { class: 'ball', 'data-i': String(i) }, num), el('div', { class: 'pm' }, minus, plus)) };
  });
  const sign = button('', 'quiet small toggle', () => { delta = !delta; play('tap'); sync(); });
  const shuffle = button('섞어 보기', 'primary small', () => run());
  const show = el('p', { class: 'scalereading', role: 'status' }, '·');
  const chips = [1, 2, 3, 4, 5, 6].map((n) => el('li', { class: 'chip', 'data-n': String(n) }, n === 6 ? '6+' : String(n)));
  const ledger = el('ol', { class: 'chips', 'aria-label': '지금까지 본 서로 다른 눈금의 개수' }, chips);
  const note = el('p', { class: 'sub readout' });

  const ui = tool({
    kicker: '편집실 · 크렐레', title: '다섯 개의 저울',
    sub: '구슬마다 무게를 정하고 섞어 보세요. 다섯 구슬의 자리를 바꿔 놓을 수 있는 방법은 120가지예요. 그동안 눈금이 서로 다르게 몇 가지를 가리키나요?',
    body: [el('div', { class: 'beads' }, beads.map((b) => b.node)), el('div', { class: 'row' }, sign, shuffle), show, ledger, note],
    hints: HINTS.crelle, cls: 'rootbox', onClose,
  });

  function sync() {
    beads.forEach((b, i) => { b.num.textContent = String(w[i]); b.node.querySelector('.ball').classList.toggle('zero', w[i] === 0); });
    sign.textContent = delta ? '부호 곱하기: 켬' : '부호 곱하기: 끔';
    sign.classList.toggle('on', delta);
    chips.forEach((c) => c.classList.toggle('lit', lit.has(Number(c.dataset.n))));
    note.textContent = `시도한 설정 ${tried.size}가지`;
  }
  function bump(i, d) {
    if (busy || solved) return;
    w[i] = Math.max(0, Math.min(TOP, w[i] + d));
    play('dial');
    sync();
  }

  async function run() {
    if (busy || solved) return;
    busy = true;
    const settings = `${w.join('')}${delta ? 'd' : ''}`;
    const all = readings(w, delta);
    const n = all.length;
    for (let f = 0; f < 10; f++) {
      show.textContent = group(reading(w, Math.floor(Math.random() * 120), delta));
      play('dial');
      await new Promise((r) => setTimeout(r, 55));
      if (!document.body.contains(show)) { busy = false; return; }
    }
    const list = all.slice(0, 6).map((v) => group(v)).join(', ');
    show.textContent = `서로 다른 눈금 ${n}개${n > 6 ? ` · ${list} …` : ` · ${list}`}`;
    lit.add(chipOf(n));
    tried.add(settings);
    busy = false;
    sync();
    check();
  }

  function check() {
    if (solved) return;
    if (lit.has(1) && lit.has(2) && lit.has(5) && tried.size >= NEED_TRIES) {
      solved = true;
      play('chime');
      ui.say('1, 2, 5가 나오고 3과 4는 한 번도 안 나왔어요.', 'good');
      ui.panel.insertBefore(approve('3도 4도 만들 수 없다', () => { closeSheet(); onSolved(); }), ui.panel.querySelector('.hintrow'));
    } else if (lit.has(3) || lit.has(4)) {
      ui.say('이 저울이 3이나 4를 보였어요?', '');
    } else if (tried.size > 0 && tried.size < NEED_TRIES) {
      ui.say(`다른 설정을 더 시도해 보세요. (${tried.size}/${NEED_TRIES})`, '');
    } else if (tried.size >= NEED_TRIES) {
      const missing = [1, 2, 5].filter((c) => !lit.has(c));
      ui.say(`아직 ${missing.join(', ')}이 나온 적이 없어요.`, '');
    }
  }

  if (new URLSearchParams(location.search).has('debug')) {
    window.__roots = { set: (a, d) => { a.forEach((v, i) => { w[i] = v; }); delta = Boolean(d); sync(); return run(); }, lit: () => [...lit], tried: () => tried.size, count: (a, d) => countOf(a, d) };
  }
  sync();
  return ui;
}

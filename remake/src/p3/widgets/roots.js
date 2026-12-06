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
  const answers = el('div', { class: 'row answers', hidden: true },
    button('3이나 4를 찾았다', 'quiet', () => answer(false)),
    button('그런 설정은 없다', 'quiet', () => answer(true)));

  const ui = tool({
    kicker: '편집실 · 크렐레', title: '다섯 개의 저울',
    sub: '구슬마다 무게를 정하고 섞어요. 다섯 구슬을 늘어놓는 방법은 120가지예요.',
    body: [el('div', { class: 'beads' }, beads.map((b) => b.node)), el('div', { class: 'row' }, sign, shuffle), show, ledger, note, answers],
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
    answers.hidden = solved || tried.size === 0;
  }

  // Crelle wants an answer, not a demonstration: found one, or there is none.
  function answer(none) {
    if (busy || solved) return;
    if (!none) {
      play('deny');
      ui.say('크렐레: “어디 봅시다… 아니군요. 다시 세어 보니 그 수가 아닙니다.”', 'bad');
      return;
    }
    if (!(lit.has(1) && lit.has(2) && lit.has(5) && tried.size >= NEED_TRIES)) {
      play('deny');
      ui.say('크렐레: “그렇게 단정하시기엔, 저울을 몇 번 돌려 보지 않으셨군요.”', 'bad');
      return;
    }
    solved = true;
    answers.hidden = true;
    play('chime');
    ui.say('', '');
    ui.panel.insertBefore(approve('크렐레에게 답하기', () => { closeSheet(); onSolved(); }), ui.panel.querySelector('.hintrow'));
  }

  if (new URLSearchParams(location.search).has('debug')) {
    window.__roots = { set: (a, d) => { a.forEach((v, i) => { w[i] = v; }); delta = Boolean(d); sync(); return run(); }, lit: () => [...lit], tried: () => tried.size, count: (a, d) => countOf(a, d) };
  }
  sync();
  return ui;
}

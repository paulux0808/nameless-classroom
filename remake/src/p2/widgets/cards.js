// Richard: twelve cards in three colours, four rounds, three cards a round. Cards borrow each other's results.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve } from './kit.js';
import { HINTS } from '../story.js';

const COLORS = { R: '빨강', B: '파랑', Y: '노랑' };
// what each card needs to have been run already
const NEEDS = {
  R1: [], B1: [], Y1: [],
  R2: ['R1'], B2: ['B1'], Y2: ['Y1', 'R1'],
  R3: ['R2', 'B2'], B3: ['B2', 'Y2'], Y3: ['Y2'],
  R4: ['R3'], B4: ['B3'], Y4: ['Y3', 'B3'],
};
const ORDER = ['R3', 'Y1', 'B4', 'R1', 'Y4', 'B2', 'Y3', 'R4', 'B1', 'Y2', 'R2', 'B3'];
const ROUNDS = 4, WIDTH = 3;

export function openCards({ onSolved, onClose }) {
  const placed = []; // card names in the order they were fed
  let done = false, helpOn = false;
  const roundOf = (card) => Math.floor(placed.indexOf(card) / WIDTH);

  const paper = el('div', { class: 'rules' },
    el('p', {}, '한 문제는 1단계부터 4단계까지 차례로 돌린다.'),
    el('p', {}, '남의 결과를 빌려 쓰는 곳이 네 군데 있다.'),
    el('ul', {},
      el('li', {}, '빨강 3단계 ← 파랑 2단계'),
      el('li', {}, '파랑 3단계 ← 노랑 2단계'),
      el('li', {}, '노랑 2단계 ← 빨강 1단계'),
      el('li', {}, '노랑 4단계 ← 파랑 3단계')),
    el('p', {}, '빌려 쓰려면 그 결과가 앞선 라운드에서 끝나 있어야 한다. 한 라운드에는 세 장까지.'));

  const slots = Array.from({ length: ROUNDS * WIDTH }, (_, i) => {
    const s = el('button', { type: 'button', class: 'slot', 'aria-label': `${Math.floor(i / WIDTH) + 1}라운드 ${(i % WIDTH) + 1}번 칸` });
    s.addEventListener('click', () => take(i));
    return s;
  });
  const grid = el('div', { class: 'rounds' },
    ...Array.from({ length: ROUNDS }, (_, r) => el('div', { class: 'round' }, el('span', {}, `${r + 1}라운드`), slots.slice(r * WIDTH, (r + 1) * WIDTH))));
  const needs = (c) => (NEEDS[c].length ? NEEDS[c].join('·') : '');
  const tray = el('div', { class: 'tray' }, ORDER.map((c) => {
    const b = el('button', { type: 'button', class: `punch ${c[0]}`, 'data-card': c, 'aria-label': `${COLORS[c[0]]} ${c[1]}단계` },
      el('b', {}, c), el('small', { class: 'dep' }, needs(c) ? `← ${needs(c)}` : ''));
    b.addEventListener('click', () => feed(c));
    return b;
  }));
  const help = button('연결 표시 켜기', 'quiet small', () => {
    helpOn = !helpOn;
    help.textContent = helpOn ? '연결 표시 끄기' : '연결 표시 켜기';
    tray.classList.toggle('help', helpOn);
    play('page');
  });
  const reset = button('모두 빼기', 'quiet small', () => { if (done) return; placed.length = 0; play('tap'); paint(); ui.say(''); });

  const ui = tool({
    kicker: '이론부 · 리처드', title: '색깔 카드 병렬 계산',
    sub: '열두 장의 카드를 네 라운드에 나눠 기계에 넣어요. 카드를 누르면 다음 빈칸에 들어가요.',
    body: [paper, grid, tray, el('div', { class: 'row' }, help, reset)],
    hints: HINTS.richard, cls: 'cardsbox', onClose,
  });

  function feed(card) {
    if (done || placed.includes(card)) return;
    if (placed.length >= ROUNDS * WIDTH) return;
    const round = Math.floor(placed.length / WIDTH);
    const ready = NEEDS[card].every((n) => placed.includes(n) && roundOf(n) < round);
    if (!ready) {
      play('deny');
      ui.shake();
      ui.say('기계가 걸렸어요. 이 카드가 쓸 결과가 아직 나오지 않았어요.', 'bad');
      const node = tray.querySelector(`[data-card="${card}"]`);
      node.classList.remove('jam');
      void node.offsetWidth;
      node.classList.add('jam');
      return;
    }
    placed.push(card);
    play('dial');
    ui.say('');
    paint();
    if (placed.length === ROUNDS * WIDTH) finish();
  }

  // a card can be taken back only while its round is the latest one; the cards fed after it go with it
  function take(i) {
    if (done || i >= placed.length) return;
    if (Math.floor(i / WIDTH) !== Math.floor((placed.length - 1) / WIDTH)) {
      play('deny');
      ui.say('이미 돌아간 라운드의 카드는 뺄 수 없어요. “모두 빼기”로 처음부터 하세요.', 'bad');
      return;
    }
    placed.splice(i);
    play('tap');
    ui.say('');
    paint();
  }

  function paint() {
    slots.forEach((s, i) => {
      const c = placed[i];
      s.textContent = c || '';
      s.className = `slot${c ? ` filled ${c[0]}` : ''}`;
    });
    tray.querySelectorAll('.punch').forEach((b) => b.classList.toggle('used', placed.includes(b.dataset.card)));
  }

  function finish() {
    done = true;
    play('stamp');
    ui.say('네 번에 열두 장이 모두 돌았어요. 한 줄로 세우면 열두 번이 걸렸을 일이에요.', 'good');
    ui.panel.querySelector('.row:last-of-type').replaceWith(approve('계획 승인', () => { closeSheet(); onSolved(); }));
  }

  paint();
}

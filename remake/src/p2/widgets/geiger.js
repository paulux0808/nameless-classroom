// Emilio: how fast must the two halves meet? Spontaneous fission sets the odds of a fizzle.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, css, approve } from './kit.js';
import { HINTS } from '../story.js';

const REACH = 0.6;      // metres the two pieces travel before they meet
const SAFE = 0.1;       // the line the physicists draw: at most one fizzle in ten
const SAMPLES = {
  A: { name: '시료 A', from: '사이클로트론', rate: 40, info: '사이클로트론에서 만든 시료. 한 번에 만들 수 있는 양은 마이크로그램뿐이에요.' },
  B: { name: '시료 B', from: '반응로', rate: 1200, info: '반응로에서 만든 시료. 킬로그램 단위로 만들 수 있어요.' },
};
export const fizzle = (rate, v) => 1 - Math.exp((-rate * REACH) / v);

export function openGeiger({ onSolved, onClose }) {
  let key = 'A', speed = 300, seenB = false, solved = false;
  let timer = 0;

  const picks = Object.entries(SAMPLES).map(([k, s]) => button(`${s.name} · ${s.from}`, 'quiet pick', () => choose(k)));
  const info = el('p', { class: 'sub info' });
  const strip = el('canvas', { class: 'strip', width: 640, height: 72, 'aria-label': '계수기' });
  const slider = el('input', { type: 'range', min: 100, max: 900, step: 10, value: speed, 'aria-label': '합치는 속도' });
  const speedText = el('b', { class: 'big' });
  const meter = el('div', { class: 'meter' }, el('i', { class: 'fill' }), el('i', { class: 'line' }));
  const fill = meter.querySelector('.fill'), line = meter.querySelector('.line');
  css(line, { left: `${SAFE * 100}%` });
  const chance = el('b', { class: 'big' });
  const readout = el('div', { class: 'readout' },
    el('div', {}, el('span', {}, '합치는 속도'), speedText),
    el('div', {}, el('span', {}, '조기 폭발 확률'), chance));

  const giveUp = button('총 방식을 접는다', 'primary', () => decide(false));
  const keep = button('총 방식으로 간다', 'quiet', () => decide(true));

  const ui = tool({
    kicker: '측정실 · 에밀리오', title: '합치는 속도와 조기 폭발',
    sub: '두 덩어리가 0.6m를 달려 합쳐지는 동안, 저절로 쪼개지는 핵이 먼저 연쇄반응을 일으킬 확률이에요.',
    body: [el('div', { class: 'row picks' }, picks), info, strip, readout, meter,
      el('p', { class: 'sub small' }, '파란 선은 안전선(10%)이에요. 안전선 아래여야 쓸 수 있어요.'),
      el('div', { class: 'row' }, keep, giveUp)],
    hints: HINTS.emilio, cls: 'geiger', onClose: () => { clearTimeout(timer); onClose?.(); },
  });
  slider.addEventListener('input', () => { speed = Number(slider.value); refresh(); });
  ui.panel.querySelector('.readout').before(el('div', { class: 'sliderbox' }, el('span', {}, '느림'), slider, el('span', {}, '빠름')));

  function refresh() {
    const s = SAMPLES[key];
    picks.forEach((b, i) => b.classList.toggle('on', Object.keys(SAMPLES)[i] === key));
    info.textContent = s.info;
    const p = fizzle(s.rate, speed);
    speedText.textContent = `${speed} m/s`;
    chance.textContent = `${(p * 100).toFixed(p < 0.1 ? 1 : 0)}%`;
    css(fill, { width: `${Math.min(100, p * 100)}%` });
    meter.classList.toggle('safe', p <= SAFE);
    if (key === 'B' && speed >= 880) seenB = true;
  }

  function choose(k) {
    if (solved) return;
    key = k;
    play('tap');
    refresh();
    ui.say('');
  }

  function decide(go) {
    if (solved) return;
    const s = SAMPLES[key], p = fizzle(s.rate, speed);
    if (go) {
      play('deny');
      ui.shake();
      if (key === 'A' && p <= SAFE) ui.say('시료 A로는 폭탄 한 개 분량을 만들 수 없어요. 양을 낼 수 있는 건 시료 B뿐이에요.', 'bad');
      else ui.say(`이대로면 ${Math.round(p * 100)}% 확률로 먼저 터져요. 안전선(10%)을 넘었어요.`, 'bad');
      return;
    }
    if (!seenB) {
      play('deny');
      ui.say('아직 결론 내리기 일러요. 시료 B로 속도를 끝까지 올려 보세요.', 'bad');
      return;
    }
    solved = true;
    clearTimeout(timer);
    play('stamp');
    ui.say('시료 B는 어떤 속도에서도 안전선 아래로 내려오지 못해요. 총 방식은 여기서 끝이에요.', 'good');
    keep.disabled = giveUp.disabled = true;
    slider.disabled = true;
    ui.panel.querySelector('.row:last-of-type').replaceWith(approve('결정 승인', () => { closeSheet(); onSolved(); }));
  }

  // the counter: a strip of pulses scrolling by, and a click for most of them
  const ctx = strip.getContext('2d');
  const pulses = [];
  let last = performance.now();
  function frame(now) {
    if (!strip.isConnected) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    const rate = SAMPLES[key].rate;
    const shown = Math.min(rate, 140) * dt;
    for (let n = shown; n > 0; n--) if (Math.random() < Math.min(1, n)) pulses.push({ x: 640, h: 14 + Math.random() * 40 });
    ctx.fillStyle = '#0a1319';
    ctx.fillRect(0, 0, 640, 72);
    ctx.strokeStyle = 'rgba(159,195,214,0.9)';
    ctx.lineWidth = 3;
    for (const p of pulses) {
      p.x -= 160 * dt;
      ctx.beginPath();
      ctx.moveTo(p.x, 66);
      ctx.lineTo(p.x, 66 - p.h);
      ctx.stroke();
    }
    while (pulses.length && pulses[0].x < -4) pulses.shift();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  // the sound of it
  const click = () => {
    if (!strip.isConnected) return;
    const rate = Math.min(30, SAMPLES[key].rate / 8);
    play('tick');
    timer = setTimeout(click, (-Math.log(1 - Math.random()) / rate) * 1000);
  };
  click();
  refresh();
}

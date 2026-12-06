// Kenneth: choose the hour to fire. Rain, lightning and wind must all be under their limits,
// and the forecast (04:45) plus the countdown (20 minutes) leaves nothing earlier than 05:05.
import { el, button, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { tool, approve } from './kit.js';
import { HINTS } from '../story.js';

const LIMITS = { rain: 0.5, strikes: 0, wind: 8 };
const MINUTES = [240, 270, 300, 330, 360, 390, 420];                 // 04:00 … 07:00
const SLOTS = [
  { rain: 6.0, strikes: 14, wind: 5 },
  { rain: 4.5, strikes: 6, wind: 7 },
  { rain: 0.2, strikes: 0, wind: 4 },
  { rain: 0.0, strikes: 0, wind: 6 },
  { rain: 0.0, strikes: 0, wind: 11 },
  { rain: 1.8, strikes: 2, wind: 9 },
  { rain: 0.4, strikes: 0, wind: 12 },
];
const FORECAST = 4 * 60 + 45, COUNTDOWN = 20;
const clock = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export function openWeather({ onSolved, onClose }) {
  let pick = -1, solved = false;

  // one row per hour (seven rows fit a phone; seven columns did not)
  const cols = [['비', 'mm/h', 'rain', (v) => v.toFixed(1)], ['번개', '10km 안', 'strikes', (v) => `${v}회`], ['바람', 'm/s', 'wind', (v) => String(v)]];
  const head = el('tr', {}, el('th', { scope: 'col' }, '시각'),
    cols.map(([name, unit]) => el('th', { scope: 'col' }, el('span', {}, name), el('small', {}, unit))));
  const body = MINUTES.map((m, i) => {
    const b = el('button', { type: 'button', class: 'when', 'aria-label': `${clock(m)}에 쏜다` }, clock(m));
    b.addEventListener('click', () => choose(i));
    return el('tr', { 'data-row': i }, el('th', { scope: 'row' }, b), cols.map(([, , key, fmt]) => el('td', {}, fmt(SLOTS[i][key]))));
  });
  const table = el('table', { class: 'forecast' }, el('thead', {}, head), el('tbody', {}, body));

  const limits = el('p', { class: 'sub small' }, `한계 · 비 ${LIMITS.rain}mm/h 미만 · 번개 ${LIMITS.strikes}회 · 바람 ${LIMITS.wind}m/s 미만`);
  const timing = el('p', { class: 'sub small' }, `예보 ${clock(FORECAST)} 도착 + 카운트다운 ${COUNTDOWN}분 = 이 시각 뒤에야 쏠 수 있어요.`);
  const choice = el('p', { class: 'readout choice' }, '시각을 눌러 고르세요.');
  const go = button('이 시각으로 결정', 'primary', () => decide());
  go.disabled = true;

  const ui = tool({
    kicker: '시험장 벙커 · 케네스', title: '발사 시각',
    sub: '기상반이 보낸 표예요. 시각을 하나 골라 결정하세요.',
    body: [limits, timing, table, choice, el('div', { class: 'row' }, go)],
    hints: HINTS.kenneth, cls: 'weatherbox', onClose,
  });

  const reasons = (i) => {
    const s = SLOTS[i], out = [];
    if (s.rain >= LIMITS.rain) out.push(`비가 ${s.rain}mm/h로 한계(${LIMITS.rain})를 넘어요`);
    if (s.strikes > LIMITS.strikes) out.push(`번개가 ${s.strikes}회 있어요`);
    if (s.wind >= LIMITS.wind) out.push(`바람이 ${s.wind}m/s로 한계(${LIMITS.wind})를 넘어요`);
    if (MINUTES[i] < FORECAST + COUNTDOWN) out.push(`예보와 카운트다운을 합치면 ${clock(FORECAST + COUNTDOWN)} 전에는 쏠 수 없어요`);
    return out;
  };

  function choose(i) {
    if (solved) return;
    pick = i;
    play('dial');
    table.querySelectorAll('tr[data-row]').forEach((r) => r.classList.toggle('on', Number(r.dataset.row) === i));
    table.querySelectorAll('button.when').forEach((b, k) => b.classList.toggle('on', k === i));
    choice.textContent = `${clock(MINUTES[i])}에 쏜다`;
    go.disabled = false;
    ui.say('');
  }

  function decide() {
    if (solved || pick < 0) return;
    const bad = reasons(pick);
    if (bad.length) {
      play('deny');
      ui.shake();
      ui.say(`${clock(MINUTES[pick])}은 안 돼요. ${bad[0]}.`, 'bad');
      return;
    }
    solved = true;
    play('stamp');
    ui.say(`${clock(MINUTES[pick])}. 비, 번개, 바람이 모두 한계 아래이고 카운트다운 시간도 있어요.`, 'good');
    go.replaceWith(approve('발사 시각 확정', () => { closeSheet(); onSolved(clock(MINUTES[pick])); }));
    table.querySelectorAll('button.when').forEach((b) => { b.disabled = true; });
  }
}

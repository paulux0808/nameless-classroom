// The road north, on the map: Berlin, Hamburg, Kiel, Kjøbenhavn, over the sea to Arendal, then Froland.
import { el, button, openSheet, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { paintChart, paintText } from '../art.js';
import { CITIES } from '../geo.js';
import { JOURNEY } from '../story.js';

const W = 460, H = 440;
const RANGE = [3.2, 17.2, 51.6, 60.4];
const SEA = new Set(['copenhagen->arendal']);   // the legs made by ship

export function openJourney({ onDone }) {
  const canvas = el('canvas', { width: W, height: H, 'aria-label': '베를린에서 프롤란까지의 길' });
  const ctx = canvas.getContext('2d');
  const date = el('b', { class: 'date' }, JOURNEY.stops[0].date);
  const line = el('p', { class: 'para' }, JOURNEY.lead);
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    closeSheet();
    onDone();
  };
  const skip = button(JOURNEY.skip, 'quiet small', finish);
  openSheet('journey', [
    el('p', { class: 'kicker' }, '4월 · 북쪽으로'),
    canvas, date, line, skip,
  ], { dismissable: false, label: '여정', rootClass: '' });

  // the sea and the land, drawn once
  const base = document.createElement('canvas');
  base.width = W; base.height = H;
  const bctx = base.getContext('2d');
  bctx.fillStyle = '#e4d9b4';
  bctx.fillRect(0, 0, W, H);
  const proj = paintChart(bctx, [8, 8, W - 16, H - 16], RANGE);
  const pts = JOURNEY.stops.map((s) => ({ ...s, p: proj(CITIES[s.at].at) }));
  bctx.fillStyle = '#3b2f1d';
  for (const s of pts) {
    bctx.beginPath(); bctx.arc(s.p[0], s.p[1], 4, 0, Math.PI * 2); bctx.fill();
    paintText(bctx, CITIES[s.at].name, s.p[0] + (s.at === 'hamburg' || s.at === 'arendal' || s.at === 'froland' ? -10 : 9), s.p[1] + (s.at === 'froland' ? 31 : s.at === 'arendal' ? -6 : 5), 15, { weight: 700, align: s.at === 'hamburg' || s.at === 'arendal' || s.at === 'froland' ? 'right' : 'left', color: '#3b2f1d' });
  }
  bctx.strokeStyle = '#3b2f1d';
  bctx.lineWidth = 2;
  bctx.strokeRect(8, 8, W - 16, H - 16);

  const LEG = 1100, HOLD = 700;
  const legs = pts.slice(1).map((s, i) => ({ from: pts[i], to: s, sea: SEA.has(`${pts[i].at}->${s.at}`) }));
  const t0 = performance.now();
  let lastStop = 0;
  const frame = (now) => {
    if (over || !document.body.contains(canvas)) return;
    const el_ = now - t0;
    const total = legs.length * (LEG + HOLD);
    ctx.drawImage(base, 0, 0);
    let dot = pts[0].p, stop = 0;
    for (let i = 0; i < legs.length; i++) {
      const start = i * (LEG + HOLD);
      const t = Math.max(0, Math.min(1, (el_ - start) / LEG));
      const { from, to, sea } = legs[i];
      ctx.strokeStyle = '#7a2b25';
      ctx.lineWidth = 3;
      ctx.setLineDash(sea ? [2, 8] : [10, 6]);
      ctx.beginPath(); ctx.moveTo(from.p[0], from.p[1]);
      ctx.lineTo(from.p[0] + (to.p[0] - from.p[0]) * t, from.p[1] + (to.p[1] - from.p[1]) * t);
      ctx.stroke();
      ctx.setLineDash([]);
      if (el_ >= start) {
        dot = [from.p[0] + (to.p[0] - from.p[0]) * t, from.p[1] + (to.p[1] - from.p[1]) * t];
        if (t >= 1) stop = i + 1;
      }
    }
    ctx.fillStyle = '#7a2b25';
    ctx.beginPath(); ctx.arc(dot[0], dot[1], 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff3d0';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (stop !== lastStop) {
      lastStop = stop;
      date.textContent = pts[stop].date;
      line.textContent = pts[stop].line;
      play(stop === pts.length - 1 ? 'chime' : 'step');
    }
    if (el_ >= total + 500) { finish(); return; }
    requestAnimationFrame(frame);
  };
  line.textContent = JOURNEY.lead;
  requestAnimationFrame(frame);
  if (new URLSearchParams(location.search).has('debug')) window.__journey = { finish };
}

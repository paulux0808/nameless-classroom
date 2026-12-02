// The sealed envelope: break the wax, then run the paper knife down each of the three uncut folds of the six-page pamphlet.
import { el, button, openSheet, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { openPaper } from './letter.js';
import { PAPERS } from '../story.js';

const W = 520, H = 340;
const FOLDS = [0.28, 0.5, 0.72];     // where the folds run, across the width

export function openPetition({ onOpened, onClose }) {
  let broken = false, cut = 0;
  const done = new Set();
  const canvas = el('canvas', { width: W, height: H, 'aria-label': '봉랍이 찍힌 접힌 봉투' });
  const ctx = canvas.getContext('2d');
  const tip = el('p', { class: 'sub readout' });
  const next = button('펼치기', 'primary', () => {
    closeSheet();
    openPaper(PAPERS.note, { onClose: () => openPaper({ ...PAPERS.pamphlet }, { onClose: onOpened }) });
  });
  next.hidden = true;
  openSheet('petition', [
    el('p', { class: 'kicker' }, '책상 위 · 크리스티아니아에서 온 봉투'),
    el('h2', {}, '뜯지 않은 청원'),
    canvas, tip, next,
  ], { onClose, label: '봉투 열기' });

  let trail = null;
  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  function paint() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#4a3322';
    ctx.fillRect(0, 0, W, H);
    // a folded sheet
    const x0 = 50, y0 = 40, w = W - 100, h = H - 80;
    ctx.fillStyle = '#e4d9ba';
    ctx.fillRect(x0, y0, w, h);
    ctx.strokeStyle = 'rgba(90,70,40,0.5)';
    ctx.strokeRect(x0, y0, w, h);
    FOLDS.forEach((f, i) => {
      const x = x0 + w * f;
      if (done.has(i)) {
        ctx.fillStyle = '#2c2218';
        ctx.fillRect(x - 2, y0, 4, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath(); ctx.moveTo(x - 3, y0); ctx.lineTo(x - 3, y0 + h); ctx.stroke();
      } else {
        ctx.strokeStyle = broken ? 'rgba(110,70,40,0.85)' : 'rgba(110,70,40,0.35)';
        ctx.setLineDash([6, 6]);
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + h); ctx.stroke();
        ctx.setLineDash([]);
      }
    });
    ctx.fillStyle = 'rgba(60,40,20,0.7)';
    ctx.font = '600 15px serif';
    ctx.textAlign = 'center';
    ctx.fillText('Hochgeehrter Herr Rector', W / 2, y0 + 34);
    for (let k = 0; k < 6; k++) ctx.fillRect(x0 + 24, y0 + 56 + k * 14, w - 48 - (k % 3) * 40, 3);
    if (!broken) {
      ctx.fillStyle = '#8a2a22';
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.beginPath(); ctx.arc(W / 2 - 8, H / 2 - 9, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(40,0,0,0.5)';
      ctx.font = '700 22px serif';
      ctx.fillText('✕', W / 2, H / 2 + 8);
    } else {
      ctx.fillStyle = '#8a2a22';
      ctx.beginPath(); ctx.moveTo(W / 2 - 30, H / 2); ctx.lineTo(W / 2 - 4, H / 2 - 8); ctx.lineTo(W / 2 - 8, H / 2 + 22); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W / 2 + 30, H / 2 + 4); ctx.lineTo(W / 2 + 6, H / 2 - 14); ctx.lineTo(W / 2 + 10, H / 2 + 20); ctx.closePath(); ctx.fill();
    }
    // the knife
    if (trail) {
      ctx.strokeStyle = 'rgba(255,231,168,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(trail.x0, trail.y0); ctx.lineTo(trail.x, trail.y); ctx.stroke();
      ctx.lineWidth = 1;
    }
    tip.textContent = !broken ? '봉랍을 눌러 떼세요.' : cut < 3 ? `종이칼로 접힌 줄을 위에서 아래로 쓸어내리세요. (${cut}/3)` : '세 줄이 모두 갈라졌어요.';
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = at(e);
    if (!broken) {
      if (Math.hypot(p.x - W / 2, p.y - H / 2) < 44) { broken = true; play('seal'); paint(); }
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    trail = { x0: p.x, y0: p.y, x: p.x, y: p.y };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!trail) return;
    const p = at(e);
    trail.x = p.x; trail.y = p.y;
    paint();
  });
  const end = () => {
    if (!trail) return;
    const { x0, y0, x, y } = trail;
    trail = null;
    const w = W - 100, top = 40, bottom = H - 40;
    FOLDS.forEach((f, i) => {
      const fx = 50 + w * f;
      // a cut counts when it runs mostly down and stays within a hand's width of the fold
      const mostly = Math.abs(y - y0) > (bottom - top) * 0.6 && Math.abs(x - x0) < 60;
      if (!done.has(i) && mostly && Math.abs((x + x0) / 2 - fx) < 26) {
        done.add(i);
        cut += 1;
        play('slit');
      }
    });
    paint();
    if (cut === 3) { next.hidden = false; tip.textContent = '세 줄이 모두 갈라졌어요.'; play('chime'); }
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  if (new URLSearchParams(location.search).has('debug')) {
    window.__petition = { open: () => { broken = true; cut = 3; FOLDS.forEach((_, i) => done.add(i)); next.hidden = false; paint(); } };
  }
  paint();
}

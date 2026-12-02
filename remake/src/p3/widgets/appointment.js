// The appointment: the name goes in by hand (trace the faint letters with a finger), then the wax.
import { el, button, openSheet, closeSheet } from '../../common/ui.js';
import { play } from '../../common/audio.js';
import { APPOINTMENT } from '../story.js';

const W = 560, H = 320;
const NAME = 'N. H. Abel';
const NEED = 0.8;          // how much of the faint letters must be inked
const SPILL = 0.3;         // how much of the ink may fall outside them

export function openAppointment({ onSealed, onClose }) {
  let named = false, sealed = false, trace = null;
  const canvas = el('canvas', { width: W, height: H, 'aria-label': '이름 칸이 빈 임명서' });
  const ctx = canvas.getContext('2d');
  const layer = (draw) => {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    draw(c.getContext('2d'));
    return c;
  };
  const font = (size) => `italic 700 ${size}px 'NC Batang', 'Nanum Myeongjo', serif`;
  const mask = layer((c) => { c.fillStyle = '#000'; c.font = font(104); c.textAlign = 'center'; c.fillText(NAME, W / 2, 232); });
  const wide = layer((c) => { c.strokeStyle = '#000'; c.lineWidth = 26; c.lineJoin = 'round'; c.font = font(104); c.textAlign = 'center'; c.strokeText(NAME, W / 2, 232); c.fillText(NAME, W / 2, 232); });
  const ink = layer(() => {});
  const inkCtx = ink.getContext('2d');
  const samples = (() => {
    const d = mask.getContext('2d').getImageData(0, 0, W, H).data;
    const out = [];
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 128) out.push((y * W + x) * 4 + 3);
    return out;
  })();
  const wideData = wide.getContext('2d').getImageData(0, 0, W, H).data;

  const meter = el('div', { class: 'meter', role: 'img', 'aria-label': '이름이 이어진 정도' }, el('i', { class: 'fill' }));
  const tip = el('p', { class: 'sub readout' }, APPOINTMENT.trace);
  const seal = button(APPOINTMENT.seal, 'primary', () => doSeal());
  seal.disabled = true;
  const again = button('지우고 다시', 'quiet small', () => { if (sealed) return; inkCtx.clearRect(0, 0, W, H); named = false; seal.disabled = true; measure(); paint(); });

  openSheet('appointment', [
    el('p', { class: 'kicker' }, APPOINTMENT.kicker),
    el('h2', {}, APPOINTMENT.title),
    canvas, el('div', { class: 'gauge' }, el('span', {}, '이름'), meter), tip,
    el('div', { class: 'row' }, again), seal,
  ], { onClose, label: APPOINTMENT.title });

  function paint() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#eadfc0';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(100,70,40,0.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, W - 20, H - 20);
    ctx.lineWidth = 1;
    ctx.strokeRect(18, 18, W - 36, H - 36);
    ctx.fillStyle = 'rgba(60,40,20,0.85)';
    ctx.textAlign = 'center';
    ctx.font = "700 20px 'NC Batang', serif";
    ctx.fillText(APPOINTMENT.title, W / 2, 58);
    ctx.font = "400 14px 'NC Batang', serif";
    APPOINTMENT.lines.forEach((t, i) => ctx.fillText(t, W / 2, 88 + i * 22));
    // the faint name, and the line it stands on
    ctx.fillStyle = 'rgba(120,90,60,0.28)';
    ctx.font = font(104);
    ctx.fillText(NAME, W / 2, 232);
    ctx.strokeStyle = 'rgba(80,55,30,0.6)';
    ctx.beginPath(); ctx.moveTo(90, 248); ctx.lineTo(W - 90, 248); ctx.stroke();
    ctx.fillStyle = 'rgba(60,40,20,0.7)';
    ctx.font = "400 13px 'NC Batang', serif";
    ctx.fillText(APPOINTMENT.date, W / 2, H - 34);
    ctx.drawImage(ink, 0, 0);
    if (sealed) {
      ctx.save();
      ctx.translate(W - 96, H - 76);
      ctx.rotate(-0.15);
      ctx.fillStyle = '#8f2a22';
      ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,200,180,0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,214,196,0.5)';
      ctx.font = "700 30px 'NC Batang', serif";
      ctx.fillText('B', 0, 11);
      ctx.restore();
    }
  }

  function measure() {
    const d = inkCtx.getImageData(0, 0, W, H).data;
    let hit = 0;
    for (const i of samples) if (d[i] > 40) hit += 1;
    let total = 0, outside = 0;
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) {
      const k = (y * W + x) * 4 + 3;
      if (d[k] > 40) { total += 1; if (wideData[k] < 40) outside += 1; }
    }
    const cover = samples.length ? hit / samples.length : 0;
    const spill = total ? outside / total : 0;
    meter.querySelector('.fill').style.setProperty('width', `${Math.min(100, (cover / NEED) * 100).toFixed(0)}%`);
    if (cover >= NEED && spill <= SPILL && !named) {
      named = true;
      seal.disabled = false;
      play('chime');
      tip.textContent = '이름이 이어졌어요. 봉랍을 찍으세요.';
    } else if (!named) {
      tip.textContent = spill > SPILL && total > 40 ? '글씨 밖으로 많이 벗어났어요. 지우고 다시 따라 써 보세요.' : APPOINTMENT.trace;
    }
    return { cover, spill };
  }

  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (sealed || named) return;
    canvas.setPointerCapture(e.pointerId);
    trace = at(e);
    inkCtx.fillStyle = '#17202e';
    inkCtx.beginPath(); inkCtx.arc(trace.x, trace.y, 5.5, 0, Math.PI * 2); inkCtx.fill();
    paint();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!trace) return;
    const p = at(e);
    inkCtx.strokeStyle = '#17202e';
    inkCtx.lineWidth = 11;
    inkCtx.lineCap = 'round';
    inkCtx.beginPath(); inkCtx.moveTo(trace.x, trace.y); inkCtx.lineTo(p.x, p.y); inkCtx.stroke();
    if (Math.hypot(p.x - trace.x, p.y - trace.y) > 14) play('quill');
    trace = p;
    paint();
  });
  const lift = () => { if (!trace) return; trace = null; measure(); };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);

  async function doSeal() {
    if (sealed || !named) return;
    sealed = true;
    seal.disabled = true;
    play('seal');
    paint();
    tip.textContent = APPOINTMENT.sealed;
    await new Promise((r) => setTimeout(r, 1300));
    closeSheet();
    onSealed();
  }

  if (new URLSearchParams(location.search).has('debug')) {
    window.__appointment = {
      write: () => {
        inkCtx.drawImage(layer((c) => { c.fillStyle = '#17202e'; c.font = font(104); c.textAlign = 'center'; c.fillText(NAME, W / 2, 232); }), 0, 0);
        const r = measure();
        paint();
        return r;
      },
      seal: () => doSeal(),
    };
  }
  paint();
}

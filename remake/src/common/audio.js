// Tiny synthesised sound effects; no audio files.
let ctx = null;
let enabled = true;

export function setSound(on) {
  enabled = on;
}

/** Browsers only allow audio after a touch, so call this from input handlers. */
export function wake() {
  if (!enabled) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!ctx) ctx = new Ctx();
  if (ctx.state === 'suspended') ctx.resume();
}

function tone(freq, { at = 0, length = 0.2, type = 'sine', gain = 0.08, slide = 0 } = {}) {
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + length);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

function rustle({ at = 0, length = 0.18, freq = 2400, gain = 0.07, q = 0.8 } = {}) {
  const t = ctx.currentTime + at;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
}

/** A flat, synthetic voice: a buzz run through two moving vowel resonances, H-E-L-P. */
function voice() {
  const t0 = ctx.currentTime + 0.02;
  rustle({ at: 0, length: 0.09, freq: 1700, gain: 0.35, q: 0.9 });
  const buzz = ctx.createOscillator();
  buzz.type = 'sawtooth';
  buzz.frequency.setValueAtTime(124, t0 + 0.07);
  buzz.frequency.linearRampToValueAtTime(100, t0 + 0.5);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, t0 + 0.06);
  amp.gain.linearRampToValueAtTime(0.2, t0 + 0.12);
  amp.gain.setValueAtTime(0.2, t0 + 0.4);
  amp.gain.linearRampToValueAtTime(0.0001, t0 + 0.52);
  amp.connect(ctx.destination);
  for (const [f0, f1, gain] of [[530, 360, 1], [1840, 1250, 0.45]]) {
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.Q.value = 7;
    band.frequency.setValueAtTime(f0, t0 + 0.07);
    band.frequency.setValueAtTime(f0, t0 + 0.24);
    band.frequency.linearRampToValueAtTime(f1, t0 + 0.34);
    const level = ctx.createGain();
    level.gain.value = gain;
    buzz.connect(band).connect(level).connect(amp);
  }
  buzz.start(t0 + 0.06);
  buzz.stop(t0 + 0.56);
  rustle({ at: 0.58, length: 0.06, freq: 950, gain: 0.3, q: 1.2 });
}

const SOUNDS = {
  tick: () => tone(1500, { length: 0.02, gain: 0.012 }),
  voice,
  tap: () => tone(520, { length: 0.09, gain: 0.035, slide: 160 }),
  page: () => { rustle({ length: 0.22 }); rustle({ at: 0.08, length: 0.16, freq: 3600, gain: 0.045 }); },
  dial: () => rustle({ length: 0.035, freq: 4200, gain: 0.12, q: 3 }),
  deny: () => { tone(150, { length: 0.14, type: 'triangle', gain: 0.1 }); tone(118, { at: 0.1, length: 0.18, type: 'triangle', gain: 0.1 }); },
  open: () => { rustle({ length: 0.07, freq: 900, gain: 0.2, q: 4 }); tone(180, { at: 0.06, length: 0.35, type: 'triangle', gain: 0.07, slide: 90 }); },
  splash: () => rustle({ length: 0.32, freq: 760, gain: 0.07, q: 0.5 }),
  stamp: () => { rustle({ length: 0.09, freq: 420, gain: 0.35, q: 1.4 }); tone(92, { length: 0.16, type: 'triangle', gain: 0.16, slide: -30 }); },
  // a shoe on a wooden floor: a soft thump with a little grit
  step: () => { tone(78 + Math.random() * 14, { length: 0.1, type: 'triangle', gain: 0.1, slide: -20 }); rustle({ length: 0.05, freq: 1300, gain: 0.06, q: 0.9 }); },
  door: () => { rustle({ length: 0.08, freq: 700, gain: 0.25, q: 2 }); tone(110, { at: 0.04, length: 0.22, type: 'triangle', gain: 0.09, slide: -40 }); },
  // the blast, far off: a long low rumble with a sine falling under it
  boom: () => { rustle({ length: 2.6, freq: 110, gain: 0.7, q: 0.4 }); tone(64, { length: 2.0, gain: 0.22, slide: -34 }); tone(44, { at: 0.12, length: 2.3, gain: 0.18, slide: -12 }); },
  // Part 3: a quill on paper, a book put down, a knife through a fold, the seal, wind over snow
  quill: () => rustle({ length: 0.07, freq: 5200, gain: 0.07, q: 2.4 }),
  thud: () => { tone(96, { length: 0.14, type: 'triangle', gain: 0.14, slide: -28 }); rustle({ length: 0.06, freq: 700, gain: 0.12, q: 1.2 }); },
  slit: () => { rustle({ length: 0.16, freq: 6200, gain: 0.1, q: 3.2 }); rustle({ at: 0.03, length: 0.1, freq: 3000, gain: 0.05, q: 2 }); },
  seal: () => { rustle({ length: 0.12, freq: 380, gain: 0.3, q: 1 }); tone(70, { length: 0.22, type: 'triangle', gain: 0.14, slide: -20 }); },
  wind: () => rustle({ length: 1.4, freq: 520, gain: 0.05, q: 0.35 }),
  topple: () => { for (let i = 0; i < 4; i++) { tone(110 - i * 12, { at: i * 0.07, length: 0.12, type: 'triangle', gain: 0.1, slide: -24 }); rustle({ at: i * 0.07, length: 0.07, freq: 800, gain: 0.1, q: 1 }); } },
  beep: () => tone(880, { length: 0.12, type: 'square', gain: 0.028 }),
  chime: () => [659.25, 830.61, 987.77, 1318.5].forEach((f, i) => tone(f, { at: i * 0.12, length: 0.9, gain: 0.055 })),
};

export function play(name) {
  if (!enabled || !ctx || ctx.state !== 'running') return;
  SOUNDS[name]?.();
}

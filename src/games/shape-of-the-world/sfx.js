// Quiet synthesised effects (design 7.3). Everything goes through the shared mixer; every call is wrapped,
// rate-limited by a per-name gap, and never sounds like failure: there is no buzzer and no falling run.
import { withMix } from '../../sound.js';

const last = new Map();
const now = () => globalThis.performance?.now?.() ?? Date.now();
function once(key, gap) {
  const t = now();
  if (t - (last.get(key) || 0) < gap) return false;
  last.set(key, t);
  return true;
}

function tone(ctx, dest, time, freq, dur, gain, { slideTo = 0, type = 'sine', attack = 0.012 } = {}) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(40, freq), time);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), time + dur);
  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, Math.min(0.05, gain)), time + Math.min(attack, dur * 0.4));
  amp.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(amp);
  amp.connect(dest);
  osc.start(time);
  osc.stop(time + dur + 0.03);
}

function noise(ctx, dest, time, dur, gain, { freq = 2000, q = 0.8, type = 'bandpass' } = {}) {
  const n = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i += 1) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(Math.min(0.05, gain), time);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  src.connect(f);
  f.connect(amp);
  amp.connect(dest);
  src.start(time);
}

function play(audio, key, gap, build) {
  if (!audio || !once(key, gap)) return;
  withMix(audio, (ctx, dest, time) => {
    try { build(ctx, dest, time || 0); } catch { /* a note must not stop a tap */ }
  });
}

export function createSfx(audio, enabled = () => true) {
  const on = (key, gap, build) => { if (enabled()) play(audio, key, gap, build); };
  return {
    pluck: () => on('pluck', 80, (c, d, t) => tone(c, d, t, 523, 0.09, 0.03, { slideTo: 587, type: 'triangle' })),
    seat: () => on('seat', 90, (c, d, t) => { tone(c, d, t, 196, 0.06, 0.05, { slideTo: 131 }); noise(c, d, t, 0.02, 0.03, { freq: 1200 }); tone(c, d, t + 0.03, 294, 0.14, 0.025); }),
    tick: () => on('tick', 90, (c, d, t) => { tone(c, d, t, 880, 0.22, 0.03); tone(c, d, t, 1320, 0.22, 0.03); }),
    aside: () => on('aside', 200, (c, d, t) => tone(c, d, t, 311, 0.13, 0.02, { slideTo: 247 })),
    paper: () => on('paper', 100, (c, d, t) => noise(c, d, t, 0.16, 0.02, { freq: 3200, q: 0.6 })),
    print: () => on('print', 300, (c, d, t) => { noise(c, d, t, 0.07, 0.03, { freq: 700, type: 'lowpass' }); tone(c, d, t, 110, 0.14, 0.04, { slideTo: 70 }); noise(c, d, t + 0.08, 0.2, 0.015, { freq: 3500 }); }),
    clatter: () => on('clatter', 500, (c, d, t) => { for (let i = 0; i < 6; i += 1) noise(c, d, t + i * 0.06, 0.018, 0.025, { freq: 2500, q: 1.2 }); }),
    flap: () => on('flap', 1500, (c, d, t) => { for (let i = 0; i < 5; i += 1) noise(c, d, t + i * 0.24, 0.3, 0.022, { freq: 600 + i * 60, q: 0.7 }); }),
    knock: () => on('knock', 400, (c, d, t) => { tone(c, d, t, 160, 0.06, 0.04); tone(c, d, t + 0.14, 160, 0.06, 0.04); }),
    bell: () => on('bell', 400, (c, d, t) => { tone(c, d, t, 1318, 0.9, 0.025); tone(c, d, t, 1975, 0.9, 0.02); }),
    warm: () => on('warm', 600, (c, d, t) => { [262, 330, 392].forEach((f, i) => tone(c, d, t + i * 0.09, f, 1.1, 0.025, { attack: 0.05 })); }),
    press: () => on('press', 60, (c, d, t) => { tone(c, d, t, 150, 0.06, 0.03, { slideTo: 100 }); }),
    /** A chapter's five-note motif in its own timbre; slow = half speed and softer. */
    motif: (chapter, slow = false) => on('motif', 1500, (c, d, t) => {
      const M = { 1: [329.6, 392, 440, 392, 329.6], 2: [293.7, 349.2, 392, 440, 392], 3: [196, 293.7, 392, 349.2, 293.7], 4: [220, 261.6, 293.7, 329.6, 293.7], 5: [329.6, 415.3, 493.9, 554.4, 493.9], 6: [261.6, 329.6, 392, 493.9, 523.3] }[chapter] || [329.6, 392, 440, 392, 329.6];
      const step = slow ? 0.62 : 0.34;
      const g = slow ? 0.018 : 0.028;
      M.forEach((f, i) => {
        const tt = t + i * step;
        if (chapter === 4) { tone(c, d, tt, f, 0.5, g); tone(c, d, tt, f * 2.76, 0.25, g * 0.4); }
        else if (chapter === 5 || chapter === 6) { tone(c, d, tt, f, 0.9, g); tone(c, d, tt, f * 3, 0.15, g * 0.5); }
        else if (chapter === 2) { tone(c, d, tt, f, 0.55, g, { attack: 0.04 }); noise(c, d, tt, 0.3, g * 0.3, { freq: f * 2, q: 3 }); }
        else if (chapter === 3) { tone(c, d, tt, f, 0.7, g, { type: 'triangle' }); tone(c, d, tt, f * 2, 0.3, g * 0.3, { type: 'triangle' }); }
        else { tone(c, d, tt, f, 0.5, g); tone(c, d, tt, f * 2, 0.2, g * 0.35, { type: 'triangle' }); }
      });
    }),
  };
}

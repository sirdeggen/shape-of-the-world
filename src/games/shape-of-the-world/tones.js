// Quiet wooden notes for this game. Every one goes through the shared mixer.
// A second tap of the same kind waits, so a mash cannot stack.

import { withMix } from '../../sound.js';

const last = new Map();

function once(key, gap) {
  const now = globalThis.performance?.now?.() ?? Date.now();
  if (now - (last.get(key) || 0) < gap) return false;
  last.set(key, now);
  return true;
}

function note(ctx, dest, time, freq, dur, gain, slideTo) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const start = time;
  osc.type = 'sine';
  osc.frequency.setValueAtTime(Math.max(40, freq), start);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), start + dur);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(Math.max(0.0001, gain), start + Math.min(0.02, dur * 0.35));
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp);
  amp.connect(dest);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

function play(audio, key, gap, build) {
  if (!once(key, gap)) return;
  withMix(audio, (ctx, dest, time) => {
    try {
      build(ctx, dest, time || 0);
    } catch {
      // A note must not stop the tap.
    }
  });
}

/** A name card lifts. */
export function pluck(audio) {
  play(audio, 'pluck', 90, (ctx, dest, time) => {
    note(ctx, dest, time, 494, 0.09, 0.028, 587);
  });
}

/** The piece comes to rest: a soft knock and a fifth above it. */
export function land(audio) {
  play(audio, 'land', 320, (ctx, dest, time) => {
    note(ctx, dest, time, 174, 0.2, 0.05, 92);
    note(ctx, dest, time + 0.02, 349, 0.26, 0.028, 440);
  });
}

/** A finger on the wrong part of the map. Low, not a buzzer. */
export function aside(audio) {
  play(audio, 'aside', 220, (ctx, dest, time) => {
    note(ctx, dest, time, 311, 0.12, 0.022, 247);
  });
}

/** The lantern. */
export function lantern(audio) {
  play(audio, 'lantern', 180, (ctx, dest, time) => {
    note(ctx, dest, time, 523, 0.16, 0.022, 659);
  });
}

/** A stamp pressed into the book. */
export function press(audio) {
  play(audio, 'press', 240, (ctx, dest, time) => {
    note(ctx, dest, time, 196, 0.16, 0.04, 131);
  });
}

/** The end of a journey: one quiet chord, not a fanfare. */
export function warm(audio) {
  play(audio, 'warm', 700, (ctx, dest, time) => {
    note(ctx, dest, time, 262, 0.34, 0.03, 0);
    note(ctx, dest, time + 0.06, 330, 0.3, 0.024, 0);
    note(ctx, dest, time + 0.12, 392, 0.28, 0.02, 0);
  });
}

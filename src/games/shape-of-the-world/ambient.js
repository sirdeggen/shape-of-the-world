// The ambient bed: one quiet loop per chapter, off with the sound toggle (design 7.4). Surf, thin wind, low wind,
// surf and cicadas, a warm hum, a night drone. Gain 0.018, one at a time, faded in and out, stopped while hidden.
import { withMix } from '../../sound.js';

const BEDS = {
  1: { type: 'lowpass', freq: 600, lfo: 0.12, pitch: 0 },
  2: { type: 'bandpass', freq: 700, lfo: 0.07, pitch: 0 },
  3: { type: 'lowpass', freq: 380, lfo: 0.05, pitch: 0 },
  4: { type: 'lowpass', freq: 800, lfo: 0.14, pitch: 5500 },
  5: { type: 'lowpass', freq: 260, lfo: 0.06, pitch: 0 },
  6: { type: 'lowpass', freq: 160, lfo: 0.04, pitch: 164.8 },
};

export function createAmbient(audio, wanted) {
  let running = null;
  let want = 0;

  function stop(r) {
    if (!r) return;
    try {
      const t = r.ctx.currentTime;
      r.gain.gain.cancelScheduledValues(t);
      r.gain.gain.setValueAtTime(r.gain.gain.value, t);
      r.gain.gain.linearRampToValueAtTime(0.0001, t + 1.5);
      setTimeout(() => { try { r.src.stop(); r.lfoOsc.stop(); r.tone?.stop(); } catch { /* already stopped */ } }, 1700);
    } catch { /* a bed must never stop the game */ }
  }

  function start(chapter) {
    withMix(audio, (ctx, dest) => {
      try {
        const spec = BEDS[chapter] || BEDS[1];
        const n = ctx.sampleRate * 3;
        const buf = ctx.createBuffer(1, n, ctx.sampleRate);
        const d = buf.getChannelData(0);
        let last = 0;
        for (let i = 0; i < n; i += 1) { last = (last + (Math.random() * 2 - 1) * 0.08) * 0.98; d[i] = last * 3; }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        const f = ctx.createBiquadFilter();
        f.type = spec.type;
        f.frequency.value = spec.freq;
        f.Q.value = 0.7;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.018, ctx.currentTime + 1.5);
        // the slow swell
        const lfoOsc = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfoOsc.frequency.value = spec.lfo;
        lfoGain.gain.value = 0.006;
        lfoOsc.connect(lfoGain);
        lfoGain.connect(gain.gain);
        src.connect(f);
        f.connect(gain);
        gain.connect(dest);
        let tone = null;
        if (spec.pitch) {
          tone = ctx.createOscillator();
          const tg = ctx.createGain();
          tone.frequency.value = spec.pitch;
          tg.gain.value = spec.pitch > 1000 ? 0.0015 : 0.006;
          tone.connect(tg);
          tg.connect(gain);
          tone.start();
        }
        src.start();
        lfoOsc.start();
        running = { chapter, ctx, src, gain, lfoOsc, tone };
      } catch { /* silence is fine */ }
    });
  }

  return {
    /** Ask for the bed of a chapter (0 or false for none). Safe to call often. */
    set(chapter) {
      want = wanted() ? chapter : 0;
      if (running && running.chapter === want) return;
      stop(running);
      running = null;
      if (want) start(want);
    },
    pause(hidden) { if (hidden) { stop(running); running = null; } else if (want) start(want); },
    stop() { stop(running); running = null; want = 0; },
  };
}

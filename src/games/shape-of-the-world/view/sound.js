import { ticket } from '../art/ui.js';

/** The one sound switch of the game: voice, sounds and the bed go on and off together, with the same word and icon on every screen. */
export function mountSoundSwitch(ctx, slot, { cls = '' } = {}) {
  const draw = () => {
    const on = ctx.prefs.sound || ctx.prefs.voice || ctx.prefs.ambient;
    slot.innerHTML = ticket({ word: on ? 'Sound' : 'Quiet', icon: on ? 'sound' : 'mute', ink: 'navy', id: 'sound', cls, label: on ? 'Sound is on' : 'Everything is quiet' });
    ctx.bind(slot.firstElementChild, () => {
      const next = !on;
      ctx.prefs.sound = next;
      ctx.prefs.voice = next;
      ctx.prefs.ambient = next;
      if (!next) ctx.speech.cancel();
      ctx.save();
      draw();
      if (next) ctx.sfx.pluck();
    });
  };
  draw();
  return draw;
}

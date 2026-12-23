import { ticket } from '../art/ui.js';
import { audrey, stella } from '../art/characters.js';
import { PUZZLES, KIDS } from '../content/puzzles.js';
import { FLIGHT_LINES } from '../content/story.js';
import { PLACE } from '../content/places.js';
import { sceneFor } from './scene-for.js';

let lastLine = '';
/** The flight (3.5 s, skippable): Stella carries Audrey in a basket over the chapter's sky. */
export function mountFlight(ctx, { id }) {
  const { store } = ctx;
  const puzzle = PUZZLES.find((p) => p.id === id);
  const cur = store.data.current;
  const door = cur?.door;
  const el = document.createElement('div');
  el.className = 'flight';
  const placeName = door ? PLACE[door.place]?.name : '';
  el.innerHTML = `
    <div class="flyer"><div class="stella-f">${stella('flying', { frame: 1 })}</div>
      <svg class="ribbons" viewBox="0 0 100 60" aria-hidden="true"><path d="M20 0 L36 50 M70 0 L56 50" stroke="#E5472B" stroke-width="5" stroke-dasharray="7 4" fill="none"/></svg>
      <div class="basket"><svg viewBox="0 0 160 90" aria-hidden="true"><path d="M10 14 H150 L130 84 H30 Z" fill="#C98F2D"/><path d="M10 14 H150 L145 30 H15 Z" fill="#E2B864"/><path d="M40 30 V84 M80 30 V84 M120 30 V84" stroke="#14264A" stroke-width="3" opacity="0.55"/><path d="M6 14 H154" stroke="#14264A" stroke-width="5"/></svg><div class="pilot">${audrey('basket', { lens: true, nosatchel: true })}</div></div>
    </div>
    <div class="inset"><svg viewBox="0 0 200 120" aria-hidden="true"><rect width="200" height="120" fill="#BBD9DD"/><path d="M10 100 C60 70 90 80 130 50" stroke="#14264A" stroke-width="3" fill="none" stroke-dasharray="7 6" class="route"/><circle cx="130" cy="50" r="9" fill="#E5472B"/><circle cx="130" cy="50" r="3.5" fill="#FFF8E6"/></svg><span class="cap">${ctx.esc(placeName || 'The door')}</span></div>
    <div class="skip-wrap">${ticket({ word: 'Skip', icon: 'skip', id: 'skip', ink: 'navy' })}</div>`;
  const line = FLIGHT_LINES.filter((l) => l !== lastLine)[Math.floor(Math.random() * (FLIGHT_LINES.length - 1))];
  lastLine = line;
  let done = false;
  const arrive = () => {
    if (done) return;
    done = true;
    cur.phase = 'door';
    ctx.save();
    ctx.go('door', { id });
  };
  ctx.bind(el.querySelector('[data-id=skip]'), arrive);
  const timer = setTimeout(arrive, ctx.reduce ? 600 : 3500);
  sceneFor(ctx, puzzle.chapter, { play: false });
  ctx.veil(false);
  ctx.sfx.flap();
  setTimeout(() => ctx.say(line, { who: 'stella', at: { x: ctx.layout.W * 0.1, y: ctx.layout.H * 0.84, w: ctx.layout.W * 0.55 } }), 200);
  return {
    el,
    destroy: () => clearTimeout(timer),
    test: { state: () => ({ puzzleId: id, phase: 'flight', door: door ? { ...door } : null }), rects: () => ({ skip: ctx.rect(el.querySelector('[data-id=skip]')) }) },
  };
}

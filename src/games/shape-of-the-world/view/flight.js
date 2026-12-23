import { ticket } from '../art/ui.js';
import { audrey, stella } from '../art/characters.js';
import { PUZZLES, KIDS } from '../content/puzzles.js';
import { FLIGHT_LINES } from '../content/story.js';
import { PLACE } from '../content/places.js';
import { sceneFor } from './scene-for.js';
import { createGlobe } from '../art/globe.js';
import { loadGlobe } from '../logic/atlas.js';
import { lonLatOf, HOME } from '../logic/places-ll.js';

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
    <div class="flyer"><div class="stella-f">${stella('flying', { frame: 1, straps: 120 })}</div>
      <div class="basket"><svg viewBox="0 0 160 90" aria-hidden="true"><path d="M10 14 H150 L130 84 H30 Z" fill="#C98F2D"/><path d="M10 14 H150 L145 30 H15 Z" fill="#E2B864"/><path d="M40 30 V84 M80 30 V84 M120 30 V84" stroke="#14264A" stroke-width="3" opacity="0.55"/><path d="M6 14 H154" stroke="#14264A" stroke-width="5"/></svg><div class="pilot">${audrey('basket', { lens: true, nosatchel: true })}</div></div>
    </div>
    <div class="inset"><canvas aria-hidden="true"></canvas><span class="cap">${ctx.esc(placeName || 'The door')}</span></div>
    <div class="skip-wrap">${ticket({ word: 'Skip', icon: 'skip', id: 'skip', ink: 'navy' })}</div>`;
  // the inset is a small globe: the real great circle from Stella's post office to the door
  const insetCanvas = el.querySelector('.inset canvas');
  const dest = door ? lonLatOf(door.place, ctx.atlas) : null;
  const mid = dest ? [(HOME[0] + dest[0]) / 2, Math.max(-50, Math.min(60, (HOME[1] + dest[1]) / 2))] : [20, 30];
  const mini = createGlobe(insetCanvas, { land: [], palette: 'hub', rot: mid, idle: 0, interactive: false, reduce: true });
  loadGlobe().then((g) => { mini.setOpts({ land: g.land }); mini.redraw(); }).catch(() => {});
  if (dest) mini.setOpts({ routes: [{ a: HOME, b: dest, color: '#FFF8E6', lift: 0.12, width: 4 }] });
  requestAnimationFrame(() => mini.redraw());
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
  ctx.later(() => {
    const L = ctx.layout;
    // beside the Home badge and left of the Skip ticket, never under either
    const home = Math.max(72, 76 * L.u) + 24;
    const x = L.narrow ? home : L.W * 0.12;
    const w = L.narrow ? L.W - x - 150 : L.W * (L.portrait ? 0.56 : 0.55);
    ctx.say(line, { who: 'stella', at: { x, y: L.H * 0.035, w } });
  }, 200);
  return {
    el,
    relayout: () => mini.redraw(),
    destroy: () => { clearTimeout(timer); mini.destroy(); },
    test: { state: () => ({ puzzleId: id, phase: 'flight', door: door ? { ...door } : null }), rects: () => ({ skip: ctx.rect(el.querySelector('[data-id=skip]')) }) },
  };
}

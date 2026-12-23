import { KIDS, REPLIES } from '../content/puzzles.js';

const rk = (id) => id.replace('.', '_');
export const repliesOf = (puzzleId, kid) => REPLIES[rk(puzzleId)]?.[kid] || { home: '', day: '' };

/** Which child answers at a place, for this puzzle. */
export function kidAt(puzzle, place) {
  if (puzzle.assign) return puzzle.letters.find((l) => puzzle.expectAssign[l.id] === place)?.to || null;
  const to = puzzle.to;
  if (typeof to === 'string') return to;
  if (Array.isArray(to)) return to.find((k) => KIDS[k].place === place) || to[0];
  return null;
}

/**
 * The doors a solved puzzle delivers to. `required` are visited in order, always; `optional` are offered
 * after the first delivery (design 2.6). found = the place she tried first; order = tour or assignment order.
 */
export function doorsFor(puzzle, { found = null, order = null } = {}) {
  const mk = (place, extra = {}) => ({ place, kid: kidAt(puzzle, place) || extra.kid, short: false, ...extra });
  switch (puzzle.kind) {
    case 'inlay': return { required: [], optional: [] };
    case 'bearing': return { required: [mk(KIDS[puzzle.to].place)], optional: [] };
    case 'string': return { required: [mk(KIDS[puzzle.to].place)], optional: [] };
    case 'route': return { required: puzzle.goals.map((g) => mk(KIDS[g.kid].place, { kid: g.kid })), optional: [] };
    case 'tour': return { required: (order || puzzle.solution).map((id) => { const s = puzzle.stops.find((x) => x.id === id); return mk(KIDS[s.kid].place, { kid: s.kid, short: true }); }), optional: [] };
    default:
      if (puzzle.assign) return { required: puzzle.letters.map((l) => mk(puzzle.expectAssign[l.id], { kid: l.to, short: true })), optional: [] };
      if (puzzle.expect.length > 1) {
        const first = puzzle.expect.includes(found) ? found : puzzle.expect[0];
        return { required: [mk(first)], optional: puzzle.expect.filter((p) => p !== first).map((p) => mk(p)) };
      }
      return { required: [mk(puzzle.expect[0])], optional: [] };
  }
}

/** The three hello cards: the real one and two from other languages, placed deterministically from the puzzle id. */
export function helloCards(puzzleId, kidId) {
  const kid = KIDS[kidId];
  let h = 0;
  for (const ch of `${puzzleId}:${kidId}`) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const others = [];
  const seen = new Set([kid.tongue]);
  const ids = Object.keys(KIDS);
  for (let i = 0; others.length < 2 && i < ids.length * 2; i += 1) {
    const k = KIDS[ids[(h + i * 7) % ids.length]];
    if (seen.has(k.tongue)) continue;
    seen.add(k.tongue);
    others.push({ text: k.hello[0], say: k.hello[1], tongue: k.tongue });
  }
  const trueIndex = h % 3;
  const cards = [...others];
  cards.splice(trueIndex, 0, { text: kid.hello[0], say: kid.hello[1], tongue: kid.tongue, real: true });
  return { cards, trueIndex };
}

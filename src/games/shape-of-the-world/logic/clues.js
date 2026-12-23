// Clue cards: does a card hold for a place? Canonical for src/.../logic/clues.js.
import { FACTS, NEI, SHAPE, RIVERS, TOUCH, PACIFIC_STATES } from '../content/facts.js';
import { zoneOf } from './geo.js';

export function cardHolds(card, id, board) {
  if (board === 'us') {
    switch (card.type) {
      case 'nei': return (NEI[id]?.[card.arg[0]] || []).includes(card.arg[1]);
      case 'shape': return (SHAPE[id] || []).includes(card.arg);
      case 'water': return PACIFIC_STATES.includes(id);
      case 'touch': return (TOUCH[id] || []).includes(card.arg);
      case 'river': return (RIVERS[id] || []).includes(card.arg);
      default: throw new Error(card.type);
    }
  }
  const f = FACTS[id];
  if (!f) throw new Error(`no facts for ${id}`);
  const z = zoneOf(f.home[1]);
  switch (card.type) {
    case 'zone': return card.arg === 'temperate' ? z.startsWith('temperate') : z === card.arg;
    case 'hemi': return card.arg === 'south' ? f.home[1] < 0 : f.home[1] > 0;
    case 'water': return f.water.includes(card.arg);
    case 'cont': return f.cont === card.arg;
    case 'border': return (f.border || []).includes(card.arg);
    case 'lang': return f.langs.includes(card.arg);
    case 'landmark': return (f.landmarks || []).includes(card.arg);
    case 'fjords': return Boolean(f.fjords) === card.arg;
    case 'landlocked': return Boolean(f.landlocked) === card.arg;
    case 'river': return (f.rivers || []).includes(card.arg);
    default: throw new Error(card.type);
  }
}
export const setOf = (cards, pool, board) => pool.filter((id) => cards.every((c) => cardHolds(c, id, board)));


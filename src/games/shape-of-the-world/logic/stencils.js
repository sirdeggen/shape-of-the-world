/** What each clue card means on the map: pure data the view draws, from the same facts the check uses. */
import { FACTS } from '../content/facts.js';
import { cardHolds } from './clues.js';
import { TROPIC, POLAR } from './geo.js';

/** The pool places a card holds for (the stencil highlights these; it never names the answer). */
export const holding = (card, pool, board) => pool.filter((id) => cardHolds(card, id, board));

/** A short caption for the stencil on first use. */
export function caption(card) {
  switch (card.type) {
    case 'zone': return card.arg === 'tropics' ? 'The tropics: the hot belt where the sun can stand right overhead.' : card.arg === 'arctic' ? 'Inside the Arctic Circle the sun can stay up all night, or all day dark.' : 'In between: four seasons.';
    case 'hemi': return 'South of the equator the seasons are upside down.';
    case 'landlocked': return 'Landlocked means no sea coast.';
    case 'fjords': return 'Fjords are deep sea inlets.';
    case 'river': return 'The Nile is the longest river in Africa.';
    case 'water': return card.arg;
    case 'cont': return `A continent: ${card.arg}.`;
    case 'nei': return 'A neighbour touches your state.';
    case 'shape': return 'A handle is a long thin part.';
    case 'touch': return 'Touches means it shares a border.';
    default: return '';
  }
}

/** Latitude bands (degrees) a zone or hemisphere card marks. */
export function bandsOf(card) {
  if (card.type === 'zone') {
    if (card.arg === 'tropics') return [[-TROPIC, TROPIC]];
    if (card.arg === 'arctic') return [[POLAR, 90]];
    return [[TROPIC, POLAR], [-POLAR, -TROPIC]];
  }
  if (card.type === 'hemi') return [[-90, 0]];
  return [];
}
export const LINES = [['Tropic of Cancer', TROPIC], ['Equator', 0], ['Tropic of Capricorn', -TROPIC], ['Arctic Circle', POLAR]];
/** The Nile, as [lat, lon] points from Lake Victoria to the sea. */
export const NILE = [[-1, 33], [3, 31.6], [9.5, 31.7], [15.6, 32.5], [19, 33], [24, 32.9], [28, 31], [30, 31.2], [31.3, 30.4]];
export const isFjordy = (id) => Boolean(FACTS[id]?.fjords);
export const isLandlocked = (id) => Boolean(FACTS[id]?.landlocked);

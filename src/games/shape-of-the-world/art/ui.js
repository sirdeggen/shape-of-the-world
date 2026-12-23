/** Builders for the printed furniture of the game: tickets, tags, frames, letters (design 6.5). Strings in, strings out. */
import { icon } from './icons.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export { esc };

/** A ticket: stub with an icon, perforation, and a League Gothic word. ink: vermilion (the main action), navy, teal. */
export function ticket({ word, icon: ic, ink = 'navy', id = '', label = '', main = false, cls = '' }) {
  return `<button type="button" class="ticket ${ink} ${main ? 'main' : ''} ${cls}" ${id ? `data-id="${esc(id)}"` : ''} aria-label="${esc(label || word)}"><i class="sh"></i><span class="face"><span class="stub">${ic ? icon(ic) : ''}</span><span class="word">${esc(word)}</span></span></button>`;
}

/** A square ticket (icon above a small caption), for the veranda things and tool rails. */
export function tool({ word, icon: ic, id = '', ink = 'navy', cls = '' }) {
  return `<button type="button" class="tool ${ink} ${cls}" data-id="${esc(id)}" aria-label="${esc(word)}"><i class="sh"></i><span class="face">${icon(ic, 34)}<span class="cap">${esc(word)}</span></span></button>`;
}

/** The round enamel Home badge. */
export function homeBadge() {
  return `<button type="button" class="home-badge" data-id="home" aria-label="Home">${icon('home', 34)}</button>`;
}

/** A paper tag with text (story lines, captions). */
export function tag(text, cls = '') {
  return `<div class="tag ${cls}">${esc(text)}</div>`;
}

/** A speaker button that sits on a card. */
export function speaker(id = '') {
  return `<button type="button" class="speaker" data-id="${esc(id)}" aria-label="Hear it">${icon('hear', 30)}</button>`;
}

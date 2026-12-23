/** Posters for the Poster Press, the veranda wall and the trunk (design 5.5). Pure SVG strings from poster data. */
import { PLACE } from '../content/places.js';
import { HEADLINES } from '../content/story.js';

export const PAPERS = ['#F6EACB', '#D9EDF2', '#F8DCD6'];
export const INKSETS = {
  dawn: ['#F4B731', '#F2705C', '#1D8F94', '#274BA0', '#14264A'],
  andes: ['#F2B632', '#9AAE35', '#D9472B', '#2F55B5', '#1B2A5C'],
  prairie: ['#EDB233', '#2F8F78', '#BF4B2A', '#5E7FB8', '#3A2F63'],
  noon: ['#FFD23F', '#F57C1F', '#E64E67', '#14A3A8', '#0F2A4D'],
  dusk: ['#F7A823', '#D13F7A', '#1E7F86', '#3E1F4E', '#3E1F4E'],
  night: ['#F6D35C', '#5FE3B3', '#7A4FD0', '#2A3FA0', '#0B1736'],
};
let ATLAS = null;
export const setPosterAtlas = (a) => { ATLAS = a; };

export const STAMP_SVG = {
  sun: '<circle r="12" fill="#A"/><path d="M0 -20 V-15 M0 20 V15 M-20 0 H-15 M20 0 H15 M-14 -14 l3 3 M14 14 l-3 -3 M14 -14 l-3 3 M-14 14 l3 -3" stroke="#A" stroke-width="3"/>',
  moon: '<path d="M6 -16 A16 16 0 1 0 12 12 A12 12 0 0 1 6 -16 Z" fill="#A"/>',
  star: '<path d="M0 -17 L4 -4 L17 0 L4 4 L0 17 L-4 4 L-17 0 L-4 -4 Z" fill="#A"/>',
  cloud: '<rect x="-20" y="-9" width="40" height="8" rx="4" fill="#A"/><rect x="-14" y="1" width="28" height="8" rx="4" fill="#A"/>',
  wave: '<path d="M-20 4 q5 -12 10 0 q5 -12 10 0 q5 -12 10 0 q5 -12 10 0" fill="none" stroke="#A" stroke-width="4" stroke-linecap="round"/>',
  ship: '<path d="M-20 4 H20 L14 14 H-14 Z" fill="#A"/><rect x="-10" y="-8" width="18" height="10" fill="#A"/><rect x="-4" y="-16" width="6" height="9" fill="#A"/>',
  stork: '<path d="M-18 6 C-8 2 -2 -8 6 -14 C10 -16 14 -14 18 -12 L10 -8 C8 -2 0 6 -10 10 Z" fill="#A"/><path d="M-8 8 L-14 18 M-2 8 L-6 18" stroke="#A" stroke-width="2.5"/>',
  plane: '<path d="M-18 0 L18 -4 L18 4 Z M-6 -2 L2 -16 L6 -16 L4 -2 Z M-6 2 L2 16 L6 16 L4 2 Z" fill="#A"/>',
  mountain: '<path d="M-20 14 L-4 -14 L4 -2 L10 -10 L20 14 Z" fill="#A"/>',
  palm: '<path d="M0 16 V-4" stroke="#A" stroke-width="4"/><path d="M0 -4 C-8 -14 -16 -10 -20 -4 M0 -4 C8 -14 16 -10 20 -4 M0 -4 C-4 -16 4 -18 8 -14" fill="none" stroke="#A" stroke-width="4" stroke-linecap="round"/>',
  pine: '<path d="M0 -18 L12 2 H-12 Z M0 -8 L16 12 H-16 Z" fill="#A"/><rect x="-2" y="12" width="4" height="6" fill="#A"/>',
  lighthouse: '<path d="M-7 16 L-4 -10 H4 L7 16 Z" fill="#A"/><rect x="-6" y="-16" width="12" height="6" fill="#A"/><path d="M-6 -16 L0 -22 L6 -16" fill="#A"/>',
};

/** The place's shape path and box, or null while the map data is not here yet. */
export function shapeFor(placeId) {
  const pl = PLACE[placeId];
  const s = ATLAS && pl ? ATLAS[pl.map]?.shapes[pl.geo] : null;
  return s ? { d: s.d, b: s.b } : null;
}

export function headlineText(po) {
  const name = (PLACE[po.place]?.name || '').toUpperCase();
  return HEADLINES[po.head % HEADLINES.length].replace('{NAME}', name);
}

/** A poster as an SVG string. */
export function posterSvg(po, { width = 300 } = {}) {
  const [gold, c2, c3, c4, navy] = INKSETS[po.ink] || INKSETS.dawn;
  const paper = PAPERS[po.paper] || PAPERS[0];
  const sh = shapeFor(po.place);
  const items = po.items.map((it, i) => {
    const x = it.x * 300;
    const y = it.y * 330;
    if (it.k === 'shape') {
      if (!sh) return `<circle cx="${x}" cy="${y}" r="${60 * it.s}" fill="${c2}"/>`;
      const [bx, by, bw, bh] = sh.b;
      const k = (196 / Math.max(bw, bh)) * it.s;
      return `<g transform="translate(${x} ${y}) rotate(${it.r}) scale(${k}) translate(${-(bx + bw / 2)} ${-(by + bh / 2)})"><path d="${sh.d}" fill="${navy}" opacity="0.3" transform="translate(${5 / k} ${7 / k})"/><path d="${sh.d}" fill="${c2}"/><path d="${sh.d}" fill="none" stroke="${navy}" stroke-width="${1.4 / k}" stroke-linejoin="round"/></g>`;
    }
    const col = [gold, c3, c4, navy][i % 4];
    return `<g transform="translate(${x} ${y}) rotate(${it.r}) scale(${it.s * 1.15})">${(STAMP_SVG[it.k] || '').replaceAll('#A', col)}</g>`;
  }).join('');
  const hl = headlineText(po);
  // the headline is sized from its length so it always sits inside the navy band, with a margin each side
  const fsPx = Math.min(Math.min(40, 300 / Math.max(6, hl.length) * 1.75) * 1.5, 236 / (hl.length * 0.47));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="${width}" height="${width * 4 / 3}" class="poster-svg" role="img" aria-label="${hl}">
    <rect width="300" height="400" fill="${paper}"/><rect x="8" y="8" width="284" height="384" fill="none" stroke="${navy}" stroke-width="3"/>
    <defs><pattern id="pd" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.3" fill="${navy}" opacity="0.28"/></pattern></defs><rect x="16" y="16" width="268" height="250" fill="${c4}"/><rect x="16" y="16" width="268" height="250" fill="url(#pd)"/><circle cx="214" cy="84" r="34" fill="${gold}"/><path d="M16 214 H284 V266 H16 Z" fill="${c3}" opacity="0.85"/>
    ${[0, 1, 2, 3].map((i) => `<path d="M${16 + i * 4} ${226 + i * 11} q10 -9 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0" fill="none" stroke="${paper}" stroke-width="2.4"/>`).join('')}
    ${items}
    <rect x="16" y="278" width="268" height="96" fill="${navy}"/><text x="150" y="${338}" text-anchor="middle" font-family="League Gothic, Impact, sans-serif" font-size="${fsPx}" fill="#FFF8E6" letter-spacing="2">${hl}</text>
    <rect x="16" y="372" width="268" height="12" fill="${c2}"/></svg>`;
}
export const posterThumb = (po) => posterSvg(po, { width: 120 });

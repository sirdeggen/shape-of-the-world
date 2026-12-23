/** The pictures on the luggage labels (design 6.7): a tiny flat scene in two inks plus navy, in a 60 x 60 box. */
import { shapeFor } from './poster.js';
import { PLACE } from '../content/places.js';

const N = '#14264A';
const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const p = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const r = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const ln = (d, s, w = 3) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

const E = {
  AFRICA: (a, b) => c(42, 18, 9, a) + r(8, 46, 44, 4, N) + ln('M26 46 V30 M26 30 L12 24 M26 30 L40 24 M26 34 L16 34', N, 3) + p('M10 24 Q26 12 42 24 Q26 18 10 24Z', b),
  ASIA: (a, b) => c(30, 32, 10, a) + p('M0 50 L16 24 L26 40 L34 28 L60 50Z', b) + p('M16 24 L12 32 L20 32Z', '#FFF8E6'),
  EUROPE: (a, b) => r(24, 18, 14, 32, b) + p('M22 18 L31 6 L40 18Z', a) + c(31, 28, 5, '#FFF8E6') + ln('M31 28 V25 M31 28 H34', N, 1.6),
  'N-AMERICA': (a, b) => p('M30 8 L34 20 L48 18 L38 28 L44 42 L30 36 L16 42 L22 28 L12 18 L26 20Z', a) + c(30, 28, 4, b) + ln('M30 36 V52', N, 3),
  'S-AMERICA': (a, b) => p('M2 52 L18 20 L26 34 L36 14 L58 52Z', b) + p('M18 20 L14 28 L22 28Z M36 14 L31 24 L41 24Z', '#FFF8E6') + p('M40 10 q8 -6 14 0 q-6 6 -14 0Z', a),
  OCEANIA: (a, b) => ln('M24 52 Q26 32 22 20', N, 4) + ln('M22 20 Q10 16 6 24 M22 20 Q34 14 40 22 M22 20 Q20 8 28 6', b, 4) + c(46, 16, 7, a) + r(4, 50, 52, 4, a),
  ANTARCTICA: (a, b) => p('M4 52 H56 L50 40 H10Z', '#FFF8E6', `stroke="${N}" stroke-width="2"`) + c(30, 24, 8, N) + p('M24 24 Q30 44 36 24Z', '#FFF8E6') + p('M28 22 L33 21 L30 25Z', a) + c(32, 22, 1.4, '#FFF8E6'),
  PACIFIC: (a, b) => c(30, 22, 8, a) + ln('M4 40 Q14 28 22 38 Q30 26 38 38 Q46 28 56 40', b, 5) + r(4, 46, 52, 4, b),
  ATLANTIC: (a, b) => p('M6 34 H54 L48 44 H12Z', b) + r(16, 24, 24, 10, a) + r(36, 14, 6, 11, b) + ln('M4 50 q6 -4 12 0 t12 0 t12 0 t12 0', a, 3),
  INDIAN: (a, b) => p('M10 40 Q30 50 50 40 L44 44 H16Z', b) + p('M30 8 V36 L48 36Z', a) + ln('M30 8 V42', N, 2.4),
  SOUTHERN: (a, b) => p('M10 50 L24 16 L30 30 L38 22 L52 50Z', '#FFF8E6', `stroke="${N}" stroke-width="2"`) + p('M24 16 L30 30 L38 22 L52 50 L40 50Z', b, 'opacity="0.7"') + ln('M0 50 H60', a, 5),
  ARCTIC: (a, b) => c(30, 36, 9, a) + ln('M30 14 V22 M12 24 L18 28 M48 24 L42 28 M8 38 H18 M42 38 H52', a, 3) + r(4, 44, 52, 8, '#FFF8E6'),
  OK: (a, b) => ln('M30 52 V20', N, 2.4) + p('M30 20 Q22 14 24 8 Q32 12 30 20 M30 28 Q22 22 24 16 Q32 20 30 28 M30 36 Q22 30 24 24 Q32 28 30 36 M30 20 Q38 14 36 8 Q28 12 30 20 M30 28 Q38 22 36 16 Q28 20 30 28', a) + ln('M4 40 H20 M40 46 H56 M2 34 H14', b, 3),
  IA: (a, b) => p('M30 6 C42 12 42 38 30 48 C18 38 18 12 30 6Z', a) + p('M14 52 C20 36 26 36 30 48 C34 36 40 36 46 52Z', b) + ln('M24 14 V40 M30 10 V44 M36 14 V40', N, 1.4),
  OR: (a, b) => p('M30 4 L42 22 H34 L46 40 H14 L26 22 H18Z', a) + r(28, 40, 4, 8, N) + `<ellipse cx="30" cy="54" rx="22" ry="5" fill="${b}"/>`,
  WA: (a, b) => p('M6 50 L26 12 L34 12 L54 50Z', a) + p('M26 12 L22 22 L30 18 L36 24 L34 12Z', '#FFF8E6') + p('M48 8 q6 8 0 12 q-6 -4 0 -12Z', b),
  PE: (a, b) => p('M18 52 V32 Q18 22 24 20 L24 10 L30 8 L30 20 Q40 22 40 32 V52Z', a) + c(27, 12, 1.4, N) + r(14, 50, 30, 3, N),
  KEN: (a, b) => c(44, 14, 8, a) + p('M10 40 H48 L42 48 H16Z', b) + p('M28 10 V38 L44 38Z', '#FFF8E6', `stroke="${N}" stroke-width="2"`),
  TZ: (a, b) => p('M2 52 L24 14 L36 34 L58 52Z', b) + p('M24 14 L18 26 L30 26Z', '#FFF8E6') + c(46, 14, 5, a),
  NO: (a, b) => p('M0 52 L12 20 L22 40 L30 28 L40 44 L60 52Z', N) + ln('M6 10 Q20 4 34 12 T58 8', b, 4) + ln('M8 16 Q22 10 36 18', a, 3),
  AU: (a, b) => p('M6 46 Q14 14 24 36 Q28 18 36 36 Q42 22 52 46Z', '#FFF8E6', `stroke="${N}" stroke-width="2"`) + r(4, 46, 52, 6, b) + c(46, 12, 5, a),
  NZ: (a, b) => `<ellipse cx="30" cy="34" rx="16" ry="12" fill="${a}"/>` + p('M44 30 L58 24 L46 36Z', N) + c(36, 30, 2, '#FFF8E6') + ln('M24 44 V52 M34 44 V52', N, 2.6) + r(4, 52, 52, 3, b),
  CL: (a, b) => p('M24 4 H32 L34 20 L30 52 H26 L28 20Z', a) + p('M14 4 L24 6 L24 26 L16 30Z', b, 'opacity="0.85"') + ln('M36 8 Q48 26 38 50', '#274BA0', 4),
  BOL: (a, b) => ln('M4 14 L56 24', N, 2) + r(24, 24, 12, 9, a) + r(4, 40, 14, 12, b) + r(22, 42, 16, 10, b) + r(42, 38, 14, 14, b),
  EG: (a, b) => p('M4 52 L30 8 L56 52Z', a) + p('M30 8 L56 52 L40 52Z', b, 'opacity="0.8"') + r(26, 40, 8, 12, N),
  MX: (a, b) => `<ellipse cx="30" cy="30" rx="12" ry="22" fill="${a}" transform="rotate(30 30 30)"/>` + ln('M20 14 L40 46 M28 10 L44 40', b, 2),
  ES: (a, b) => r(22, 24, 16, 28, b) + p('M20 24 L30 12 L40 24Z', a) + p('M30 14 C26 8 36 6 34 14Z', '#FFF8E6', `stroke="${N}" stroke-width="1.6"`) + ln('M33 14 L42 10', a, 3),
  GB: (a, b) => r(24, 12, 12, 40, b) + p('M22 12 L30 2 L38 12Z', a) + c(30, 24, 4.6, '#FFF8E6') + r(4, 44, 22, 10, a),
  JP: (a, b) => p('M10 30 L28 14 L50 18 L36 30 L30 44 L26 36Z', '#FFF8E6', `stroke="${N}" stroke-width="2"`) + p('M28 14 L24 6 L30 12Z', a) + c(44, 38, 5, a),
  SEN: (a, b) => ln('M30 52 V30', N, 5) + p('M30 30 Q8 30 8 18 Q18 6 30 10 Q42 6 52 18 Q52 30 30 30Z', b) + c(44, 14, 6, a),
  STELLA: (a, b) => p('M10 38 C20 30 28 20 38 14 C42 12 46 12 50 14 L42 18 C40 24 32 34 20 40Z', '#FFF8E6', `stroke="${N}" stroke-width="2"`) + ln('M22 40 L16 52 M28 38 L24 52', '#E5472B', 2.6) + p('M50 14 L58 16 L50 18Z', '#E5472B'),
};

/** The emblem for a label id, or the place's own outline when none was drawn. */
export function emblem(id, a, b) {
  if (E[id]) return `<svg viewBox="0 0 60 60" class="emb" aria-hidden="true">${E[id](a, b)}</svg>`;
  const sh = shapeFor(id);
  if (sh) {
    const [bx, by, bw, bh] = sh.b;
    const k = 46 / Math.max(bw, bh);
    return `<svg viewBox="0 0 60 60" class="emb" aria-hidden="true"><g transform="translate(30 30) scale(${k}) translate(${-(bx + bw / 2)} ${-(by + bh / 2)})"><path d="${sh.d}" fill="${a}" stroke="${N}" stroke-width="${1.6 / k}" stroke-linejoin="round"/></g></svg>`;
  }
  return `<svg viewBox="0 0 60 60" class="emb" aria-hidden="true">${c(30, 30, 16, a)}</svg>`;
}
export const kindWord = (id) => (['PACIFIC', 'ATLANTIC', 'INDIAN', 'SOUTHERN', 'ARCTIC'].includes(id) ? 'ocean' : id === 'STELLA' ? 'stork' : PLACE[id]?.map === 'continents' ? 'continent' : PLACE[id]?.map === 'us' ? 'state' : 'country');
export const labelName = (id) => ({ PACIFIC: 'Pacific', ATLANTIC: 'Atlantic', INDIAN: 'Indian', SOUTHERN: 'Southern', ARCTIC: 'Arctic', STELLA: 'Stella' }[id] || PLACE[id]?.name || id);

/** A small badge for what a label is (a world, a flag, a star, a wave, a feather), so the label needs no printed caption. */
const KIND_GLYPH = {
  continent: '<circle cx="12" cy="12" r="8" fill="none" stroke="#14264A" stroke-width="2.4"/><path d="M4 12 H20 M12 4 Q7 12 12 20 M12 4 Q17 12 12 20" fill="none" stroke="#14264A" stroke-width="1.8"/>',
  country: '<path d="M7 21 V4 M7 5 H19 L16 9.5 L19 14 H7" fill="#14264A" stroke="#14264A" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>',
  state: '<path d="M12 3 L14.6 9.2 L21 9.8 L16.2 14.2 L17.6 20.6 L12 17.2 L6.4 20.6 L7.8 14.2 L3 9.8 L9.4 9.2Z" fill="#14264A"/>',
  ocean: '<path d="M3 10 q4.5 -5 9 0 t9 0 M3 16 q4.5 -5 9 0 t9 0" fill="none" stroke="#14264A" stroke-width="2.6" stroke-linecap="round"/>',
  stork: '<path d="M4 19 C9 18 15 12 20 5 C18 13 13 20 6 21Z" fill="#14264A"/>',
};
export const kindGlyph = (id) => `<svg viewBox="0 0 24 24" class="lbl-glyph" aria-hidden="true">${KIND_GLYPH[kindWord(id)] || KIND_GLYPH.country}</svg>`;

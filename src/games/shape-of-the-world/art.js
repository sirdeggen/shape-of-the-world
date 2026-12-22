export const HOME = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M10 30 L32 12 L54 30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18 28 V52 H46 V28" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
</svg>`;

export const BACK = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M38 14 L18 32 L38 50" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/** Page turns look like a corner of paper, so they never read as "back". */
export const PAGE_PREV = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M46 12 H22 Q14 12 14 20 V44 Q14 52 22 52 H46" fill="#F5EFE4" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
  <path d="M38 22 L28 32 L38 42" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const PAGE_NEXT = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M18 12 H42 Q50 12 50 20 V44 Q50 52 42 52 H18" fill="#F5EFE4" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>
  <path d="M26 22 L36 32 L26 42" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

export const BOOK = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M10 14 H30 C34 14 34 18 34 18 V50 C34 50 34 46 30 46 H10 Z" fill="#F5EFE4" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
  <path d="M54 14 H34 C30 14 30 18 30 18 V50 C30 50 30 46 34 46 H54 Z" fill="#E6D5B8" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="44" cy="30" r="8" fill="none" stroke="#C98A6A" stroke-width="2.5"/>
  <circle cx="44" cy="30" r="4" fill="#D4A857"/>
</svg>`;

/** The passport closed, with a strap: "close the book". */
export const CLOSE_BOOK = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <rect x="14" y="10" width="36" height="44" rx="5" fill="#C98A6A" stroke="currentColor" stroke-width="3.5"/>
  <path d="M20 10 V54" stroke="currentColor" stroke-width="3"/>
  <circle cx="34" cy="30" r="7" fill="none" stroke="#F5EFE4" stroke-width="2.5"/>
  <path d="M44 28 H56 V36 H44" fill="#D4A857" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
</svg>`;

export const WAVE = `
<svg class="sow-wave" viewBox="0 0 32 32" aria-hidden="true">
  <path d="M8 12 V20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <path d="M14 9 Q20 16 14 23" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
  <path d="M20 6 Q28 16 20 26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
</svg>`;

export const NEXT = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M14 32 H42" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
  <path d="M32 16 L50 32 L32 48" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/** The Guide's lantern: for the grown-up, one hint at a time. */
export const LANTERN = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M24 12 Q32 4 40 12" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
  <rect x="22" y="12" width="20" height="6" rx="2" fill="#5E4632"/>
  <path d="M20 18 H44 L41 46 H23 Z" fill="#F5E3B0" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M32 24 Q38 32 32 40 Q26 32 32 24 Z" fill="#D4A857"/>
  <rect x="21" y="46" width="22" height="6" rx="2" fill="#5E4632"/>
</svg>`;

export const LOCK = `
<svg viewBox="0 0 24 24" aria-hidden="true">
  <rect x="5" y="10" width="14" height="10" rx="3" fill="currentColor"/>
  <path d="M8 10 V8 a4 4 0 0 1 8 0 V10" fill="none" stroke="currentColor" stroke-width="2.4"/>
</svg>`;

export const RETRY = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M48 32 A16 16 0 1 1 42 19" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
  <path d="M40 8 L44 20 L32 22" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/** Free explore: a compass rose. */
export const COMPASS = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="22" fill="#F5EFE4" stroke="currentColor" stroke-width="3.5"/>
  <path d="M32 12 L37 32 L32 52 L27 32 Z" fill="#C98A6A" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M12 32 L32 28 L52 32 L32 36 Z" fill="#D4A857" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="32" cy="32" r="3.5" fill="#5E4632"/>
</svg>`;

/** Old friends to meet again: a crescent moon over water. */
export const MOON = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M38 10 A18 18 0 1 0 50 38 A14 14 0 1 1 38 10 Z" fill="#D4A857" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
  <path d="M10 50 H54 M16 56 H48" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>
</svg>`;

/** My Map tab: a folded map. */
export const MAP = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <path d="M8 16 L22 10 L42 16 L56 10 V48 L42 54 L22 48 L8 54 Z" fill="#E6D5B8" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
  <path d="M22 10 V48 M42 16 V54" stroke="currentColor" stroke-width="3"/>
  <path d="M26 26 Q32 22 38 28 Q34 36 28 34 Z" fill="#D4A857"/>
</svg>`;

/** Two explorers: a child and a grown-up side by side. */
export const TWO = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="22" cy="22" r="7" fill="#E0A87A" stroke="currentColor" stroke-width="2.5"/>
  <path d="M12 50 Q12 34 22 34 Q32 34 32 50 Z" fill="#9DB08F" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
  <circle cx="44" cy="18" r="8" fill="#E0A87A" stroke="currentColor" stroke-width="2.5"/>
  <path d="M34 12 H54 L50 8 H38 Z" fill="#C98A6A" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
  <path d="M32 52 Q32 30 44 30 Q56 30 56 52 Z" fill="#93AAB7" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
</svg>`;

/** Turn chips for Two Explorers: the girl, and a grown-up in a wide hat. */
export const LITTLE = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="34" r="17" fill="#E0A87A" stroke="#5E4632" stroke-width="3"/>
  <path d="M15 32 Q15 14 32 14 Q49 14 49 32 Q44 24 32 24 Q20 24 15 32 Z" fill="#5E4632"/>
  <path d="M46 28 Q56 36 52 48 Q48 42 44 40 Z" fill="#5E4632"/>
  <circle cx="26" cy="35" r="2.6" fill="#5E4632"/>
  <circle cx="38" cy="35" r="2.6" fill="#5E4632"/>
  <path d="M26 42 Q32 47 38 42" fill="none" stroke="#5E4632" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;

export const BIG = `
<svg viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="36" r="16" fill="#E0A87A" stroke="#5E4632" stroke-width="3"/>
  <path d="M6 26 Q32 18 58 26 Q50 30 32 30 Q14 30 6 26 Z" fill="#9A6F40" stroke="#5E4632" stroke-width="3" stroke-linejoin="round"/>
  <path d="M18 26 Q20 10 32 10 Q44 10 46 26 Z" fill="#C98A6A" stroke="#5E4632" stroke-width="3" stroke-linejoin="round"/>
  <path d="M19 24 H45" stroke="#5E4632" stroke-width="3"/>
  <circle cx="26" cy="37" r="2.6" fill="#5E4632"/>
  <circle cx="38" cy="37" r="2.6" fill="#5E4632"/>
  <path d="M25 44 Q32 49 39 44" fill="none" stroke="#5E4632" stroke-width="2.5" stroke-linecap="round"/>
</svg>`;

/**
 * A girl in a field vest, with a compass and a satchel. Original, not a
 * princess. Her eyelids blink now and then (opacity only), and on a
 * moonlit chapter she carries a small lantern.
 */
export function explorerSvg() {
  return `
<svg viewBox="0 0 180 220" aria-hidden="true">
  <ellipse class="halo" cx="90" cy="110" rx="92" ry="104" fill="#fbf1dc" opacity="0.55"/>
  <ellipse cx="90" cy="206" rx="46" ry="8" fill="#E6D5B8"/>
  <path fill="#5E4632" d="M58 176 H86 L90 204 H52 Z"/>
  <path fill="#5E4632" d="M96 176 H124 L130 204 H92 Z"/>
  <path fill="#C4B08A" d="M62 150 H118 L126 180 H96 L90 164 L84 180 H54 Z"/>
  <path fill="#93AAB7" d="M48 112 Q90 100 132 112 L140 162 H40 Z"/>
  <path fill="#9DB08F" d="M58 108 Q90 98 122 108 L118 164 H62 Z"/>
  <path fill="#7E9470" d="M90 110 L84 164 H96 Z"/>
  <rect x="100" y="128" width="16" height="14" rx="2" fill="#7E9470"/>
  <path d="M66 116 Q92 132 120 118" fill="none" stroke="#C98A6A" stroke-width="5" stroke-linecap="round"/>
  <rect x="28" y="136" width="36" height="30" rx="6" fill="#C98A6A"/>
  <path fill="#A86E52" d="M28 136 H64 V146 H28 Z"/>
  <circle cx="46" cy="154" r="2.2" fill="#5E4632"/>
  <path d="M52 124 Q30 142 40 158" fill="none" stroke="#E0A87A" stroke-width="14" stroke-linecap="round"/>
  <path d="M124 122 Q150 112 146 90" fill="none" stroke="#E0A87A" stroke-width="14" stroke-linecap="round"/>
  <circle cx="40" cy="160" r="7" fill="#E0A87A"/>
  <circle cx="148" cy="86" r="7" fill="#E0A87A"/>
  <g class="compass" transform="translate(148 70)">
    <circle r="16" fill="#F5EFE4" stroke="#5E4632" stroke-width="3"/>
    <circle r="11" fill="#D4A857"/>
    <path fill="#5E4632" d="M0 -12 L3.2 0 L0 -2.4 L-3.2 0 Z"/>
    <circle r="2.4" fill="#5E4632"/>
  </g>
  <g class="lamp" transform="translate(148 70)">
    <circle r="26" fill="#f6dc98" opacity="0.35"/>
    <path d="M-6 -16 Q0 -22 6 -16" fill="none" stroke="#5E4632" stroke-width="2.5"/>
    <rect x="-8" y="-16" width="16" height="4" rx="1.5" fill="#5E4632"/>
    <path d="M-9 -12 H9 L7 10 H-7 Z" fill="#F5E3B0" stroke="#5E4632" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M0 -6 Q5 0 0 6 Q-5 0 0 -6 Z" fill="#D4A857"/>
    <rect x="-8" y="10" width="16" height="4" rx="1.5" fill="#5E4632"/>
  </g>
  <rect x="80" y="96" width="18" height="16" rx="5" fill="#E0A87A"/>
  <ellipse cx="62" cy="78" rx="7" ry="9" fill="#E0A87A"/>
  <ellipse cx="118" cy="78" rx="7" ry="9" fill="#E0A87A"/>
  <ellipse cx="90" cy="74" rx="34" ry="36" fill="#E0A87A"/>
  <path fill="#5E4632" d="M56 72 Q54 36 90 32 Q126 36 124 74 Q124 56 90 52 Q56 56 56 72 Z"/>
  <path fill="#5E4632" d="M118 62 Q138 78 132 104 Q122 90 114 86 Q124 74 118 62 Z"/>
  <ellipse cx="136" cy="108" rx="7" ry="8" fill="#5E4632"/>
  <path fill="#5E4632" d="M62 66 Q76 52 90 54 Q104 52 118 66 Q106 60 90 62 Q74 60 62 66 Z"/>
  <ellipse cx="72" cy="88" rx="6" ry="3.4" fill="#E8A898" opacity="0.75"/>
  <ellipse cx="108" cy="88" rx="6" ry="3.4" fill="#E8A898" opacity="0.75"/>
  <ellipse cx="76" cy="76" rx="5" ry="6.4" fill="#5E4632"/>
  <circle cx="78" cy="74" r="1.7" fill="#F5EFE4"/>
  <ellipse cx="104" cy="76" rx="5" ry="6.4" fill="#5E4632"/>
  <circle cx="106" cy="74" r="1.7" fill="#F5EFE4"/>
  <g class="lids" fill="#E0A87A">
    <ellipse cx="76" cy="76" rx="6.2" ry="7.4"/>
    <ellipse cx="104" cy="76" rx="6.2" ry="7.4"/>
    <path d="M70 79 Q76 82 82 79 M98 79 Q104 82 110 79" fill="none" stroke="#5E4632" stroke-width="2" stroke-linecap="round"/>
  </g>
  <path d="M78 92 Q90 102 102 92" fill="none" stroke="#5E4632" stroke-width="2.6" stroke-linecap="round"/>
</svg>`;
}

/** Small flat icons for tickets, 32 x 32, drawn in currentColor. Every ticket pairs one with a word. */
const I = {
  home: '<path d="M4 16 L16 5 L28 16 V28 H19 V20 H13 V28 H4 Z" fill="currentColor"/>',
  back: '<path d="M20 5 L8 16 L20 27 L20 20 H28 V12 H20 Z" fill="currentColor"/>',
  help: '<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 6 L19.5 16 L16 26 L12.5 16 Z" fill="currentColor"/><circle cx="16" cy="16" r="2" fill="#14264A"/>',
  hear: '<path d="M4 12 H10 L18 5 V27 L10 20 H4 Z" fill="currentColor"/><path d="M22 11 Q26 16 22 21 M25 7 Q31 16 25 25" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  sound: '<path d="M10 24 V8 L26 5 V21" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><circle cx="8" cy="24" r="4" fill="currentColor"/><circle cx="24" cy="21" r="4" fill="currentColor"/>',
  mute: '<path d="M10 24 V8 L26 5 V21" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" opacity="0.5"/><circle cx="8" cy="24" r="4" fill="currentColor" opacity="0.5"/><circle cx="24" cy="21" r="4" fill="currentColor" opacity="0.5"/><path d="M4 28 L28 4" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
  letters: '<path d="M3 7 H29 V25 H3 Z" fill="currentColor"/><path d="M3 8 L16 18 L29 8" fill="none" stroke="#14264A" stroke-width="2.4" stroke-linejoin="round"/>',
  trunk: '<path d="M4 12 Q4 5 16 5 Q28 5 28 12 V26 H4 Z" fill="currentColor"/><path d="M4 14 H28 M13 14 V19 H19 V14" fill="none" stroke="#14264A" stroke-width="2.4"/>',
  globe: '<circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M4 16 H28 M16 4 Q8 16 16 28 M16 4 Q24 16 16 28" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  press: '<rect x="5" y="8" width="22" height="9" rx="2" fill="currentColor"/><rect x="9" y="17" width="14" height="10" fill="currentColor" opacity="0.8"/><path d="M11 20 H21 M11 23 H18" stroke="#14264A" stroke-width="2"/>',
  undo: '<path d="M12 6 L4 14 L12 22 V17 C20 15 25 18 27 26 C28 15 21 9 12 11 Z" fill="currentColor"/>',
  print: '<path d="M8 4 H24 V12 H8 Z M4 12 H28 V23 H22 V28 H10 V23 H4 Z" fill="currentColor"/><rect x="11" y="19" width="10" height="3" fill="#14264A"/>',
  tick: '<path d="M5 17 L13 25 L28 7" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  fly: '<path d="M3 20 C10 20 14 14 18 9 C20 6 24 5 29 6 C28 11 25 14 22 14 C20 18 16 22 9 24 Z" fill="currentColor"/><path d="M3 20 L12 14" stroke="#14264A" stroke-width="2"/>',
  post: '<path d="M3 7 H29 V25 H3 Z" fill="currentColor"/><path d="M3 8 L16 18 L29 8" fill="none" stroke="#14264A" stroke-width="2.4"/><circle cx="23" cy="20" r="4" fill="#E5472B"/>',
  wave: '<path d="M10 28 V15 L8 9 M14 28 V10 M18 28 V9 M22 28 V12 L26 8 M10 28 Q16 31 24 24 V14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  next: '<path d="M12 5 L24 16 L12 27 L12 20 H4 V12 H12 Z" fill="currentColor"/>',
  skip: '<path d="M5 6 L17 16 L5 26 Z M15 6 L27 16 L15 26 Z" fill="currentColor"/>',
  yes: '<path d="M5 17 L13 25 L28 7" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  no: '<path d="M7 7 L25 25 M25 7 L7 25" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  grown: '<circle cx="12" cy="9" r="5" fill="currentColor"/><path d="M3 28 V20 Q3 14 12 14 Q21 14 21 20 V28 Z" fill="currentColor"/><circle cx="24" cy="15" r="3.4" fill="currentColor"/><path d="M19 28 V24 Q19 19 24 19 Q29 19 29 24 V28 Z" fill="currentColor"/>',
  begin: '<path d="M9 4 L27 16 L9 28 Z" fill="currentColor"/>',
  eye: '<path d="M2 16 Q16 3 30 16 Q16 29 2 16 Z" fill="currentColor"/><circle cx="16" cy="16" r="5" fill="#14264A"/>',
  ask: '<path d="M4 6 H28 V21 H15 L8 28 V21 H4 Z" fill="currentColor"/><path d="M13 11 Q13 8 16 8 Q19 8 19 11 Q19 13 16 14 V16 M16 17.5 V19" fill="none" stroke="#14264A" stroke-width="2.2" stroke-linecap="round"/>',
  plus: '<path d="M16 5 V27 M5 16 H27" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  minus: '<path d="M5 16 H27" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>',
  more: '<circle cx="8" cy="16" r="3.4" fill="currentColor"/><circle cx="16" cy="16" r="3.4" fill="currentColor"/><circle cx="24" cy="16" r="3.4" fill="currentColor"/>',
  moon: '<path d="M22 4 A13 13 0 1 0 28 22 A10 10 0 0 1 22 4 Z" fill="currentColor"/>',
  door: '<path d="M7 28 V12 Q7 4 16 4 Q25 4 25 12 V28 Z" fill="currentColor"/><circle cx="21" cy="18" r="2" fill="#14264A"/>',
  page: '<path d="M9 5 H21 L26 10 V27 H9 Z" fill="currentColor"/><path d="M21 5 V10 H26" fill="none" stroke="#14264A" stroke-width="2"/>',
  left: '<path d="M20 5 L9 16 L20 27" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  right: '<path d="M12 5 L23 16 L12 27" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
  sorry: '<path d="M4 6 H28 V21 H15 L8 28 V21 H4 Z" fill="currentColor"/><path d="M10 15 Q16 20 22 15" fill="none" stroke="#14264A" stroke-width="2.4" stroke-linecap="round"/>',
  bin: '<path d="M7 9 H25 L23 28 H9 Z M5 9 H27 M12 5 H20 V9 H12 Z" fill="currentColor"/>',
  stamp: '<path d="M10 4 H22 V14 H27 V20 H5 V14 H10 Z M5 22 H27 V27 H5 Z" fill="currentColor"/>',
  ink: '<path d="M16 3 C16 3 7 14 7 20 A9 9 0 0 0 25 20 C25 14 16 3 16 3 Z" fill="currentColor"/>',
  words: '<path d="M4 7 H28 M4 14 H24 M4 21 H28 M4 28 H18" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
  shape: '<path d="M5 22 L10 8 L18 5 L22 12 L28 14 L25 24 L14 27 Z" fill="currentColor"/>',
  peek: '<path d="M2 16 Q16 3 30 16 Q16 29 2 16 Z" fill="currentColor"/><circle cx="16" cy="16" r="5" fill="#14264A"/>',
  closed: '<rect x="6" y="13" width="20" height="14" rx="3" fill="currentColor"/><path d="M10 13 V9 Q10 4 16 4 Q22 4 22 9 V13" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="16" cy="20" r="2.4" fill="#14264A"/>',
};

export function icon(name, size = 32) {
  const body = I[name] || I.more;
  return `<svg class="ic" viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true" focusable="false">${body}</svg>`;
}
export const ICON_NAMES = Object.keys(I);

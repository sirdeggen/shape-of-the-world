/** The little pictures on the village stickers (viewBox 48 x 48, drawn in paper white and gold on the badge). */
const W = '#FFF8E6';
const G = '#F4B731';
const N = '#14264A';
export const MAP_ICON = {
  school: `<path d="M8 40 V20 L24 10 L40 20 V40 Z" fill="${W}"/><rect x="20" y="26" width="8" height="14" fill="${N}"/><path d="M24 10 V3 L32 6 L24 8" fill="${G}"/>`,
  well: `<ellipse cx="24" cy="32" rx="14" ry="6" fill="${W}"/><rect x="10" y="22" width="28" height="10" fill="${W}"/><path d="M10 22 L24 10 L38 22" fill="${G}"/><path d="M24 16 V30" stroke="${N}" stroke-width="2.4"/>`,
  house: `<rect x="9" y="22" width="30" height="18" fill="${W}"/><path d="M5 24 L24 8 L43 24 Z" fill="${G}"/><rect x="20" y="28" width="8" height="12" fill="${N}"/><rect x="33" y="10" width="5" height="9" fill="${W}"/>`,
  mill: `<path d="M14 42 L18 20 H30 L34 42 Z" fill="${W}"/><path d="M24 20 L8 6 M24 20 L40 6 M24 20 L8 34 M24 20 L40 34" stroke="${G}" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="20" r="3" fill="${N}"/>`,
  bakery: `<rect x="8" y="22" width="32" height="18" fill="${W}"/><path d="M6 24 Q24 6 42 24 Z" fill="${G}"/><rect x="31" y="8" width="6" height="12" fill="${W}"/><path d="M34 6 q4 -4 0 -6" stroke="${W}" stroke-width="2" fill="none"/><ellipse cx="24" cy="32" rx="8" ry="4" fill="#D9A04A"/>`,
  chapel: `<rect x="10" y="24" width="28" height="16" fill="${W}"/><rect x="19" y="10" width="10" height="16" fill="${W}"/><path d="M17 12 L24 2 L31 12 Z" fill="${G}"/><path d="M24 0 V-3" stroke="${G}"/><rect x="21" y="30" width="6" height="10" fill="${N}"/>`,
  pen: `<path d="M6 38 V20 M16 38 V20 M26 38 V20 M36 38 V20 M44 38 V20 M4 24 H46 M4 33 H46" stroke="${W}" stroke-width="3" stroke-linecap="round"/><path d="M14 36 q3 -10 9 -10 q3 -8 7 -8 l-1 8 q2 6 -1 10 Z" fill="${G}"/>`,
  market: `<path d="M6 18 H42 L40 28 H8 Z" fill="${G}"/><path d="M6 18 l5 10 M16 18 l2 10 M26 18 l0 10 M36 18 l-2 10" stroke="${W}" stroke-width="3"/><rect x="10" y="28" width="28" height="12" fill="${W}"/><circle cx="18" cy="35" r="3" fill="${G}"/><circle cx="30" cy="35" r="3" fill="${G}"/>`,
  bridge: `<path d="M4 34 Q24 6 44 34" stroke="${W}" stroke-width="6" fill="none"/><path d="M2 38 H46" stroke="${G}" stroke-width="5"/><path d="M12 28 V38 M24 20 V38 M36 28 V38" stroke="${W}" stroke-width="3"/>`,
};
export const NAME = { mill: 'mill', school: 'school', bakery: 'bakery', chapel: 'chapel', bridge: 'bridge', pen: 'llama pen', well: 'well', market: 'market', house: 'house' };

/**
 * What the three letters rest on in each chapter, so every chapter opening is its own picture: the harbour rail, a pinned adobe
 * wall, a prairie fence, a beach towel, lantern strings and a night basket. Flat inks with navy keylines; `back` lies behind the
 * envelopes, `front` (only the basket has one) in front of their lower edge.
 */
const N = '#14264A';
const k = `stroke="${N}" stroke-width="4" stroke-linejoin="round"`;
const svg = (body, vb = '0 0 600 220', par = 'none') => `<svg viewBox="${vb}" preserveAspectRatio="${par}" aria-hidden="true" focusable="false">${body}</svg>`;

const planks = (x, y, w, h, n, c1, c2) => Array.from({ length: n }, (_, i) => `<rect x="${x + (i * w) / n}" y="${y}" width="${w / n}" height="${h}" fill="${i % 2 ? c1 : c2}" ${k}/>`).join('');

export const PROPS = {
  // 1: the harbour rail: a rope rail on posts above a plank deck, a bollard and a coil of rope
  1: { back: svg(`<rect x="0" y="150" width="600" height="70" fill="#C98F2D" ${k}/>${planks(0, 150, 600, 70, 10, '#B27A22', '#C98F2D')}
    ${[40, 210, 390, 560].map((x) => `<rect x="${x - 9}" y="40" width="18" height="118" fill="#8B5A2B" ${k}/><circle cx="${x}" cy="40" r="13" fill="#F4B731" ${k}/>`).join('')}
    <path d="M40 58 Q125 92 210 58 T390 58 T560 58" fill="none" stroke="#F6EACB" stroke-width="9" stroke-linecap="round"/><path d="M40 58 Q125 92 210 58 T390 58 T560 58" fill="none" stroke="${N}" stroke-width="3" stroke-dasharray="3 10" stroke-linecap="round"/>
    <ellipse cx="318" cy="196" rx="26" ry="9" fill="#2A3A66" ${k}/><circle cx="560" cy="178" r="18" fill="#E5472B" ${k}/>`) },
  // 2: an adobe wall with the letters pinned on it
  2: { back: svg(`<rect x="0" y="0" width="600" height="220" fill="#E3A94B" ${k}/>
    ${Array.from({ length: 5 }, (_, r) => Array.from({ length: 8 }, (__, c) => `<rect x="${(c + (r % 2) * 0.5) * 80 - 20}" y="${r * 44}" width="76" height="40" fill="${(r + c) % 3 ? '#E3A94B' : '#D99A3A'}" stroke="#C0832A" stroke-width="2"/>`).join('')).join('')}
    <path d="M0 214 H600" stroke="${N}" stroke-width="8"/>`) },
  // 3: a prairie fence: two posts and three rails
  3: { back: svg(`${[0, 1, 2].map((i) => `<rect x="0" y="${40 + i * 52}" width="600" height="22" fill="${i % 2 ? '#A66A2A' : '#C98F2D'}" ${k}/>`).join('')}
    ${[20, 300, 580].map((x) => `<rect x="${x - 14}" y="10" width="28" height="206" fill="#8B5A2B" ${k}/><path d="M${x - 14} 10 L${x} 0 L${x + 14} 10" fill="#8B5A2B" ${k}/>`).join('')}
    <path d="M0 214 H600" stroke="${N}" stroke-width="8"/>`) },
  // 4: a beach towel in stripes with a beach ball
  4: { back: svg(`<path d="M30 40 H570 L600 200 H0 Z" fill="#F6EACB" ${k}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${30 + i * 67.5} 40 H${30 + (i + 1) * 67.5} L${(i + 1) * 75} 200 H${i * 75} Z" fill="${i % 2 ? '#F2705C' : '#14A3A8'}" opacity="0.92"/>`).join('')}
    <path d="M30 40 H570 L600 200 H0 Z" fill="none" ${k}/><path d="M0 200 v18 M30 200 v14 M60 200 v18 M90 200 v14 M120 200 v18 M150 200 v14 M180 200 v18 M210 200 v14 M240 200 v18 M270 200 v14 M300 200 v18 M330 200 v14 M360 200 v18 M390 200 v14 M420 200 v18 M450 200 v14 M480 200 v18 M510 200 v14 M540 200 v18 M570 200 v14 M600 200 v18" stroke="${N}" stroke-width="3"/>
    <circle cx="548" cy="52" r="28" fill="#FFF8E6" ${k}/><path d="M548 24 Q568 52 548 80 M520 52 H576" fill="none" stroke="#E64E67" stroke-width="9"/><path d="M548 24 V80" stroke="#FFD23F" stroke-width="9"/>`) },
  // 5: two strings of lanterns across the top, the letters pegged under them
  5: { back: svg(`${[0, 1].map((r) => `<path d="M0 ${20 + r * 8} Q150 ${70 + r * 14} 300 ${24 + r * 8} T600 ${20 + r * 8}" fill="none" stroke="${N}" stroke-width="4"/>${Array.from({ length: 7 }, (_, i) => { const x = 40 + i * 86 + r * 40; const y = 52 + Math.sin(((x / 600) * Math.PI * 2)) * -8 + r * 14; return `<path d="M${x} ${y - 12} V${y}" stroke="${N}" stroke-width="3"/><ellipse cx="${x}" cy="${y + 22}" rx="16" ry="22" fill="${(i + r) % 2 ? '#F7A823' : '#D13F7A'}" ${k}/><rect x="${x - 9}" y="${y - 2}" width="18" height="6" fill="${N}"/>`; }).join('')}`).join('')}
    <path d="M0 214 H600" stroke="${N}" stroke-width="8"/>`) },
  // 6: a wicker basket the letters poke out of (the front half is drawn over their lower edge)
  6: { back: svg('', '0 0 600 220'), front: svg(`<path d="M30 70 Q300 36 570 70 L540 210 Q300 232 60 210 Z" fill="#C98F2D" ${k}/>
    ${Array.from({ length: 7 }, (_, r) => `<path d="M${40 + r * 2} ${84 + r * 18} Q300 ${60 + r * 18} ${560 - r * 2} ${84 + r * 18}" fill="none" stroke="${r % 2 ? '#8B5A2B' : '#E2B864'}" stroke-width="9"/>`).join('')}
    ${Array.from({ length: 16 }, (_, i) => `<path d="M${50 + i * 33} 76 L${58 + i * 31} 214" stroke="${N}" stroke-width="3" opacity="0.4"/>`).join('')}
    <path d="M30 70 Q300 36 570 70" fill="none" stroke="${N}" stroke-width="10"/><path d="M30 70 Q300 36 570 70" fill="none" stroke="#F4B731" stroke-width="4" opacity="0.7"/>`, '0 0 600 220') },
};

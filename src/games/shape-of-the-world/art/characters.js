/**
 * The people, drawn as flat plates in SVG: base colour, a shade plane, navy details (design 6.6).
 * One builder draws Audrey and every child; Stella has her own. Heads are never covered. No filters.
 */
import { CAST } from '../../../cast.js';
import { mix, NAVY, PAPER_WHITE } from './paint.js';

export const SKIN = ['#F6D9BC', '#EFC7A0', '#D9A678', '#BA8052', '#8E5A38', '#5E3B26'];
const CORAL = '#F2705C';
const GOLD = '#F4B731';
const VERM = '#E5472B';
const ULTRA = '#274BA0';
const TEAL = '#1D8F94';
const sh = (c, t = 0.22) => mix(c, NAVY, t);

const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const circ = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const line = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const rect = (x, y, w, h, fill, r = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;

/** What each outfit family wears. All fully covering: sleeves, long trousers or skirts, proper shoes. */
export const OUTFITS = {
  andes: { top: ULTRA, band: VERM, band2: GOLD, bottom: '#2B2F55', shoes: '#5B3A29', hat: 'chullo', pat: 'zigzag' },
  prairie: { top: '#D9472B', bottom: '#3F63A8', shoes: '#5B3A29', hat: null, pat: 'check', bib: true },
  rain: { top: '#FFD23F', bottom: '#2B3A67', shoes: VERM, hat: null, pat: 'hood' },
  coast: { top: '#FFF1D0', band: TEAL, bottom: '#E8D3A0', shoes: '#F2F2EA', hat: 'sun', pat: 'stripe' },
  arctic: { top: TEAL, bottom: '#26335E', shoes: '#3A2A22', hat: 'knit', pat: 'quilt' },
  beach: { top: '#9FD2E8', bottom: '#F0E2B8', shoes: '#F2F2EA', hat: 'sun', pat: 'plain' },
  warm: { top: '#D13F7A', band: GOLD, bottom: TEAL, shoes: '#6A3E2C', hat: null, pat: 'tunic', skirt: true },
  city: { top: '#C9852D', bottom: '#2D3E6B', shoes: '#F2F2EA', hat: null, pat: 'jacket' },
  audrey: { top: GOLD, bottom: TEAL, shoes: '#5B3A29', hat: null, pat: 'flight' },
};

const POSES = {
  // elbow and wrist of the left (viewer-left) and right arm, head tilt in degrees, face, and whether the hand holds the strap
  idle: { L: [64, 214, 70, 266], R: [178, 212, 150, 226], tilt: 0, face: 'idle', look: [0, 0] },
  glad: { L: [44, 150, 38, 98], R: [196, 150, 202, 98], tilt: 0, face: 'glad', look: [0, 0], hop: -10 },
  thinking: { L: [88, 222, 146, 220], R: [172, 204, 138, 146], tilt: 6, face: 'think', look: [3, -4] },
  reading: { L: [70, 212, 104, 214], R: [170, 212, 138, 214], tilt: -4, face: 'read', look: [0, 4], letter: true },
  pointing: { L: [64, 214, 70, 266], R: [206, 176, 258, 160], tilt: 0, face: 'idle', look: [4, 0], point: true },
  waving: { L: [64, 214, 70, 266], R: [194, 152, 202, 100], tilt: 3, face: 'glad', look: [0, 0], wave: true },
  basket: { L: [78, 232, 104, 258], R: [164, 232, 138, 258], tilt: 0, face: 'glad', look: [0, 0], basket: true },
};

function hand(x, y, ang, skin) {
  const s = sh(skin, 0.18);
  const fingers = [-0.55, -0.18, 0.18, 0.55].map((k, i) => {
    const a = ang + k;
    return circ((x + Math.cos(a) * 11).toFixed(1), (y + Math.sin(a) * 11).toFixed(1), 4.6, skin);
  }).join('');
  const ta = ang + 1.5;
  return `${circ(x, y, 10.5, skin)}${fingers}${circ((x + Math.cos(ta) * 8).toFixed(1), (y + Math.sin(ta) * 8).toFixed(1), 4.6, skin)}${circ(x + 3, y + 3, 4, s, 'opacity="0.35"')}`;
}

function arm(sx, sy, [ex, ey, wx, wy], o, skin, side) {
  const sleeve = o.top;
  const cuff = o.pat === 'flight' ? NAVY : sh(o.top, 0.4);
  const ang = Math.atan2(wy - ey, wx - ex);
  const cx = wx - Math.cos(ang) * 6;
  const cy = wy - Math.sin(ang) * 6;
  return `<g>
    ${line(`M${sx} ${sy} L${ex} ${ey} L${cx} ${cy}`, sleeve, 27)}
    ${line(`M${sx + 4} ${sy + 4} L${ex + 4} ${ey + 3} L${cx + 3} ${cy + 3}`, sh(sleeve, 0.18), 7, 'opacity="0.55"')}
    ${line(`M${cx - Math.cos(ang) * 9} ${cy - Math.sin(ang) * 9} L${cx + Math.cos(ang) * 3} ${cy + Math.sin(ang) * 3}`, cuff, 27)}
    ${hand(wx + Math.cos(ang) * 8, wy + Math.sin(ang) * 8, ang, skin)}
  </g>`;
}

function hairParts(style, color) {
  const dark = sh(color, 0.28);
  const cap = (extra = '') => path('M64 96 C58 46 86 26 120 26 C154 26 182 46 176 96 C170 70 150 54 120 54 C90 54 70 70 64 96 Z', color) + extra;
  const back = [];
  const front = [];
  switch (style) {
    case 'ponytail':
      back.push(path('M62 100 C54 40 90 20 122 22 C156 22 186 44 178 100 L170 84 L70 84 Z', color));
      front.push(path('M66 98 C60 54 86 28 122 28 C150 28 176 48 174 98 C172 78 164 64 150 60 C132 74 100 70 84 66 C74 72 68 84 66 98 Z', color));
      front.push(path('M120 30 C150 28 172 46 174 82 C160 60 142 50 120 50 Z', dark, 'opacity="0.35"'));
      break;
    case 'braids':
      back.push(path('M60 100 C54 44 88 24 120 24 C152 24 186 44 180 100 Z', color));
      front.push(path('M64 98 C58 52 88 26 120 26 C152 26 182 52 176 98 C170 70 150 52 120 52 C90 52 70 70 64 98 Z', color));
      front.push(line('M120 26 L120 56', dark, 3));
      for (const sx of [-1, 1]) {
        const x = 120 + sx * 56;
        for (let i = 0; i < 6; i += 1) front.push(circ(x + sx * (i % 2 ? 3 : -2), 106 + i * 17, 8.5, i % 2 ? color : sh(color, 0.14)));
        front.push(circ(x, 112 + 6 * 17, 5, VERM));
      }
      break;
    case 'short':
      front.push(path('M62 98 C54 44 88 22 122 22 C156 22 188 46 178 98 C172 74 160 58 140 52 C112 62 84 58 72 66 C66 74 64 86 62 98 Z', color));
      front.push(path('M120 24 C156 24 184 48 178 96 C170 66 150 48 120 48 Z', dark, 'opacity="0.3"'));
      break;
    case 'pigtails':
      back.push(path('M62 100 C54 44 88 22 120 22 C152 22 188 44 178 100 Z', color));
      front.push(cap());
      for (const sx of [-1, 1]) {
        const x = 120 + sx * 70;
        front.push(path(`M${x} 70 C${x + sx * 28} 76 ${x + sx * 36} 130 ${x + sx * 14} 156 C${x} 150 ${x - sx * 4} 110 ${x} 70 Z`, color));
        front.push(rect(x - 8, 64, 16, 9, VERM, 4));
      }
      break;
    case 'bun':
      back.push(path('M62 100 C54 44 88 22 120 22 C152 22 188 44 178 100 Z', color));
      front.push(cap());
      front.push(circ(120, 22, 22, color));
      front.push(circ(124, 24, 18, sh(color, 0.18), 'opacity="0.45"'));
      front.push(rect(100, 38, 40, 7, GOLD, 3));
      break;
    case 'puffs':
      back.push(path('M62 100 C54 50 88 28 120 28 C152 28 186 50 178 100 Z', color));
      front.push(path('M66 98 C60 58 88 36 120 36 C152 36 180 58 174 98 C168 76 150 62 120 62 C90 62 72 76 66 98 Z', color));
      for (const sx of [-1, 1]) { front.push(circ(120 + sx * 50, 40, 27, color)); front.push(rect(120 + sx * 50 - 14, 60, 28, 6, GOLD, 3)); }
      break;
    case 'long':
      back.push(path('M58 104 C48 40 90 18 120 18 C152 18 192 40 182 104 L190 190 L50 190 Z', color));
      front.push(path('M64 98 C58 50 90 24 122 24 C152 24 182 50 176 98 C170 74 150 56 124 56 C94 60 72 70 64 98 Z', color));
      front.push(path('M60 100 L66 176 L82 160 L70 96 Z', color), path('M180 100 L174 176 L158 160 L170 96 Z', color));
      break;
    case 'ponytail-low':
      back.push(path('M62 100 C54 44 88 22 120 22 C152 22 188 44 178 100 Z', color));
      back.push(path('M170 86 C204 96 214 150 196 196 C180 190 176 150 166 104 Z', color));
      front.push(cap());
      front.push(rect(164, 82, 16, 10, VERM, 4));
      break;
    case 'plait':
      back.push(path('M62 100 C54 44 88 22 120 22 C152 22 188 44 178 100 Z', color));
      front.push(cap());
      for (let i = 0; i < 7; i += 1) front.push(circ(160 + (i % 2 ? 4 : -2), 108 + i * 15, 9, i % 2 ? color : sh(color, 0.14)));
      front.push(circ(162, 218, 5, GOLD));
      break;
    default:
      front.push(cap());
  }
  return { back: back.join(''), front: front.join('') };
}

function face(kind, look, skin) {
  const [lx, ly] = look;
  const eye = (x) => `${circ(x + lx, 94 + ly, 6.6, NAVY)}${circ(x + lx + 2.2, 91.6 + ly, 2.1, PAPER_WHITE)}`;
  const brow = (x, dir) => line(`M${x - 9} ${80 - (kind === 'think' ? dir * 3 : 0)} Q${x} ${75 - (kind === 'glad' ? 3 : 0)} ${x + 9} ${80 + (kind === 'think' ? dir * 3 : 0)}`, sh(skin, 0.6), 2.8);
  let eyes = eye(100) + eye(140);
  if (kind === 'read') eyes = [100, 140].map((x) => line(`M${x - 7} 96 Q${x} 101 ${x + 7} 96`, NAVY, 3.2)).join('');
  let mouth = line('M109 113 Q120 121 131 113', sh(skin, 0.7), 3.4);
  if (kind === 'glad') mouth = `${path('M107 111 Q120 134 133 111 Z', NAVY)}${path('M112 122 Q120 129 128 122 Q120 125 112 122 Z', CORAL)}`;
  if (kind === 'think') mouth = line('M112 115 Q122 117 129 113', sh(skin, 0.7), 3.2);
  if (kind === 'read') mouth = line('M112 115 Q120 118 128 115', sh(skin, 0.7), 3);
  return `${eyes}${brow(100, -1)}${brow(140, 1)}${circ(120 + lx * 0.6, 104 + ly * 0.4, 2.8, sh(skin, 0.3))}${mouth}${circ(90, 108, 9, CORAL, 'opacity="0.38"')}${circ(150, 108, 9, CORAL, 'opacity="0.38"')}`;
}

function topWear(o, skin) {
  const t = o.top;
  const body = path('M72 150 C70 142 84 136 120 136 C156 136 170 142 168 150 L176 290 C150 300 90 300 64 290 Z', t);
  const shade = path('M136 138 C158 140 170 144 168 152 L176 290 C162 296 148 298 136 298 Z', sh(t, 0.2), 'opacity="0.55"');
  let deco = '';
  switch (o.pat) {
    case 'zigzag':
      for (const [y, c] of [[190, o.band], [226, o.band2]]) deco += line(`M66 ${y} l14 -12 l14 12 l14 -12 l14 12 l14 -12 l14 12 l14 -12 l14 12`, c, 7);
      deco += line('M70 258 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10', o.band2, 6);
      break;
    case 'check':
      for (let i = 0; i < 6; i += 1) deco += rect(70 + i * 18, 140, 8, 150, '#F6EACB', 0, 'opacity="0.4"');
      for (let j = 0; j < 7; j += 1) deco += rect(66, 150 + j * 20, 110, 8, '#F6EACB', 0, 'opacity="0.35"');
      deco += path('M86 214 L104 214 L108 296 L84 296 Z M136 214 L154 214 L158 296 L132 296 Z', '#3F63A8', 'opacity="0"');
      deco += path('M76 214 L164 214 L168 292 C140 300 100 300 72 292 Z', '#3F63A8') + rect(94, 190, 52, 40, '#3F63A8', 6) + line('M90 150 L96 196 M150 150 L144 196', '#3F63A8', 9) + circ(100, 214, 4, GOLD) + circ(140, 214, 4, GOLD);
      break;
    case 'hood':
      deco += path('M84 140 C96 118 144 118 156 140 C140 150 100 150 84 140 Z', sh(t, 0.18)) + line('M120 144 L120 296', sh(t, 0.4), 3) + circ(120, 190, 4, NAVY) + circ(120, 230, 4, NAVY) + circ(120, 270, 4, NAVY);
      break;
    case 'stripe':
      for (let j = 0; j < 7; j += 1) deco += rect(64, 156 + j * 20, 114, 6, o.band, 0, 'opacity="0.85"');
      break;
    case 'quilt':
      for (let j = 0; j < 4; j += 1) deco += line(`M68 ${178 + j * 30} Q120 ${186 + j * 30} 172 ${178 + j * 30}`, sh(t, 0.35), 3);
      deco += path('M92 136 C100 150 140 150 148 136 L148 148 C140 160 100 160 92 148 Z', '#F2705C');
      break;
    case 'tunic':
      deco += path('M64 270 C100 282 140 282 176 270 L176 290 C150 300 90 300 64 290 Z', o.band) + line('M84 214 l8 -9 l8 9 l8 -9 l8 9 l8 -9 l8 9 l8 -9 l8 9', o.band, 5);
      break;
    case 'jacket':
      deco += line('M120 138 L120 296', sh(t, 0.45), 3.4) + path('M96 138 L120 176 L144 138 Z', sh(t, 0.2)) + circ(110, 220, 3.6, NAVY) + circ(110, 252, 3.6, NAVY) + path('M86 138 C100 168 140 168 154 138 L154 160 C140 190 100 190 86 160 Z', '#C94A55');
      break;
    case 'flight':
      deco += path('M92 136 C102 160 138 160 148 136 L148 150 C138 176 102 176 92 150 Z', NAVY) + line('M120 160 L120 296', sh(t, 0.4), 3.4) + rect(64, 280, 112, 16, NAVY, 5) + circ(104, 218, 5, '#C98F2D') + circ(104, 246, 5, '#C98F2D') + rect(72, 200, 28, 24, sh(t, 0.14), 4) + line('M74 206 L98 206', sh(t, 0.4), 2.4);
      break;
    default:
      deco += line('M120 138 L120 160', sh(t, 0.35), 3);
  }
  return `${body}${shade}${deco}`;
}

function bottomWear(o, skin) {
  const b = o.bottom;
  const legs = path('M80 280 L120 280 L118 430 L82 430 Z', b) + path('M120 280 L160 280 L158 430 L122 430 Z', b);
  const shade = path('M142 280 L160 280 L158 430 L146 430 Z', sh(b, 0.25), 'opacity="0.6"') + path('M104 280 L120 280 L118 430 L110 430 Z', sh(b, 0.25), 'opacity="0.35"');
  let extra = '';
  if (o.skirt) extra = path('M70 276 C60 330 54 380 52 410 C90 424 150 424 188 410 C186 380 180 330 170 276 Z', b) + path('M138 276 C150 330 168 380 186 410 L150 418 C150 380 148 330 144 276 Z', sh(b, 0.25), 'opacity="0.55"') + line('M56 396 L184 396', GOLD, 5);
  if (o.bib) extra += '';
  return legs + shade + extra;
}

function shoes(o, flip = false) {
  const c = o.shoes;
  return path('M78 424 L120 424 L122 456 C122 468 116 468 110 468 L62 468 C56 456 66 444 78 438 Z', c) + path('M122 424 L162 424 L164 438 C176 444 184 456 178 468 L132 468 C124 468 122 466 122 456 Z', c) + rect(58, 462, 66, 8, NAVY, 3) + rect(118, 462, 66, 8, NAVY, 3) + path('M84 424 h30 v9 h-30 z M126 424 h30 v9 h-30 z', sh(c, 0.35), 'opacity="0.55"') + path('M96 438 L108 438 M138 438 L150 438', 'none', `stroke="${NAVY}" stroke-width="2" stroke-linecap="round"`);
}

function hatFor(kind, o, color) {
  switch (kind) {
    case 'chullo':
      return path('M60 90 C54 28 90 6 122 6 C154 6 188 28 180 90 C164 72 150 62 120 62 C90 62 76 72 60 90 Z', VERM) + line('M64 70 L176 70', GOLD, 7) + line('M64 56 l14 -9 l14 9 l14 -9 l14 9 l14 -9 l14 9 l14 -9 l14 9', ULTRA, 4) + path('M60 84 L52 140 L74 134 L76 96 Z M180 84 L188 140 L166 134 L164 96 Z', VERM) + circ(54, 146, 6, GOLD) + circ(186, 146, 6, GOLD) + circ(120, 8, 9, GOLD);
    case 'sun':
      return `<ellipse cx="120" cy="52" rx="92" ry="18" fill="${'#F2E1B0'}"/>` + path('M70 52 C70 14 170 14 170 52 Z', '#F2E1B0') + rect(70, 44, 100, 9, o.band || TEAL, 3) + `<ellipse cx="150" cy="58" rx="50" ry="9" fill="${NAVY}" opacity="0.12"/>`;
    case 'knit':
      return path('M64 92 C56 30 90 8 120 8 C152 8 186 30 178 92 C160 76 150 68 120 68 C90 68 80 76 64 92 Z', CORAL) + rect(62, 66, 118, 22, sh(CORAL, 0.18), 8) + line('M72 76 L168 76', PAPER_WHITE, 3, 'opacity="0.6"') + circ(120, 8, 14, PAPER_WHITE);
    case 'straw':
      return `<ellipse cx="120" cy="56" rx="104" ry="20" fill="#E8B84A"/>` + path('M72 56 C72 10 168 10 168 56 Z', '#E8B84A') + rect(72, 44, 96, 10, VERM, 3) + `<ellipse cx="150" cy="62" rx="54" ry="9" fill="${NAVY}" opacity="0.14"/>`;
    default:
      return '';
  }
}

function propFor(kind, x, y) {
  switch (kind) {
    case 'corn':
      return `<g transform="translate(${x - 8} ${y - 38}) rotate(-8)">${path('M14 0 C30 8 30 52 14 62 C-2 52 -2 8 14 0 Z', GOLD)}${path('M-2 40 C10 30 18 30 30 40 L14 74 Z', '#2F8F6B')}${line('M6 10 L6 50 M14 6 L14 56 M22 10 L22 50', '#C98F2D', 2)}</g>`;
    case 'football':
      return `<g transform="translate(${x - 4} ${y + 6})">${circ(0, 0, 26, PAPER_WHITE)}${path('M-10 -8 L0 -16 L10 -8 L6 4 L-6 4 Z', NAVY)}${line('M0 -16 L0 -26 M10 -8 L22 -12 M6 4 L14 16 M-6 4 L-14 16 M-10 -8 L-22 -12', NAVY, 2.4)}</g>`;
    case 'bread':
      return `<g transform="translate(${x - 14} ${y - 8}) rotate(-14)"><ellipse cx="0" cy="0" rx="34" ry="15" fill="#D9A04A"/><path d="M-22 -4 l10 -8 M-4 -6 l10 -8 M14 -4 l10 -8" stroke="#8B5A22" stroke-width="3" stroke-linecap="round"/></g>`;
    case 'umbrella':
      return `<g transform="translate(${x} ${y - 6}) rotate(-12)">${line('M0 -80 L0 34', NAVY, 4)}${path('M-50 -70 C-30 -112 30 -112 50 -70 C30 -80 -30 -80 -50 -70 Z', VERM)}${line('M0 34 q8 10 16 0', NAVY, 4)}</g>`;
    case 'crane':
      return `<g transform="translate(${x + 4} ${y - 6}) rotate(-8)">${path('M-22 0 L0 -18 L24 -4 L8 6 Z', PAPER_WHITE)}${path('M0 -18 L-10 -44 L6 -14 Z', ULTRA)}${path('M24 -4 L40 -20 L26 2 Z', VERM)}${path('M-22 0 L-34 -10 L-18 4 Z', PAPER_WHITE)}${line('M0 -18 L8 6', NAVY, 1.6)}</g>`;
    case 'drum':
      return `<g transform="translate(${x - 8} ${y - 6})"><ellipse cx="0" cy="-22" rx="30" ry="9" fill="#F2E1B0"/><path d="M-30 -22 L-26 20 C-10 30 10 30 26 20 L30 -22 C10 -12 -10 -12 -30 -22 Z" fill="#B3481F"/>${line('M-26 -10 L-10 18 L6 -10 L22 18', PAPER_WHITE, 2.4)}</g>`;
    case 'envelope':
      return `<g transform="translate(${x - 6} ${y - 8}) rotate(-8)">${rect(-26, -17, 52, 34, PAPER_WHITE, 3, `stroke="${NAVY}" stroke-width="2"`)}${line('M-26 -17 L0 4 L26 -17', NAVY, 2)}${circ(0, 4, 5, VERM)}</g>`;
    case 'backpack':
      return '';
    case 'skis':
      return `<g transform="translate(${x + 8} ${y})">${rect(-6, -250, 11, 280, VERM, 5)}${rect(8, -250, 11, 280, ULTRA, 5)}${line('M-6 -250 q5 -14 11 -2', NAVY, 3)}</g>`;
    case 'bicycle':
      return `<g transform="translate(${x - 10} ${y + 70})">${circ(-34, 0, 28, 'none', `stroke="${NAVY}" stroke-width="5"`)}${circ(40, 0, 28, 'none', `stroke="${NAVY}" stroke-width="5"`)}${line('M-34 0 L0 -36 L40 0 M0 -36 L10 -50 M-6 -36 L24 -36', GOLD, 5)}</g>`;
    case 'boots':
      return `<g transform="translate(${x - 4} ${y - 6})">${path('M-24 -26 L-8 -26 L-8 10 L18 10 L18 24 L-24 24 Z', '#FFD23F')}${path('M-40 -18 L-26 -18 L-26 14 L-6 14 L-6 28 L-40 28 Z', '#FFD23F', 'opacity="0"')}</g>`;
    default:
      return '';
  }
}

/**
 * A child as an SVG string. look: { skin 1..6, hair, style, outfit, prop }.
 * opts: { goggles, satchel, bust (head and shoulders only), lens (basket flight goggles down) }.
 */
export function child(look, pose = 'idle', opts = {}) {
  const o = OUTFITS[look.outfit] || OUTFITS.city;
  const skin = SKIN[(look.skin || 1) - 1] || SKIN[0];
  const P = POSES[pose] || POSES.idle;
  const hair = hairParts(look.style, look.hair);
  const dy = P.hop || 0;
  const hatKind = look.prop === 'hat' ? 'straw' : look.prop === 'chullo' ? 'chullo' : look.prop === 'sunhat' ? 'sun' : o.hat;
  const shadeSkin = sh(skin, 0.16);
  const holdsProp = ['idle', 'glad'].includes(pose) && look.prop && !['chullo', 'hat', 'sunhat', 'backpack', 'scarf'].includes(look.prop);
  const goggles = opts.goggles
    ? `${line('M62 54 C80 40 160 40 178 54', NAVY, 8)}${circ(100, 46, 17, '#C98F2D')}${circ(100, 46, 12.5, '#5BB4DC')}${circ(96, 42, 4, PAPER_WHITE)}${circ(140, 46, 17, '#C98F2D')}${circ(140, 46, 12.5, '#5BB4DC')}${circ(136, 42, 4, PAPER_WHITE)}${rect(112, 42, 16, 8, '#C98F2D', 3)}`
    : '';
  const lensDown = opts.lens
    ? `${circ(102, 94, 17, '#C98F2D')}${circ(102, 94, 12.5, '#5BB4DC')}${circ(98, 90, 4, PAPER_WHITE)}${circ(138, 94, 17, '#C98F2D')}${circ(138, 94, 12.5, '#5BB4DC')}${circ(134, 90, 4, PAPER_WHITE)}${rect(116, 90, 8, 7, '#C98F2D', 3)}${line('M62 96 L84 96 M156 96 L178 96', NAVY, 6)}`
    : '';
  const satchel = opts.satchel
    ? `${line('M164 142 L84 292', VERM, 10)}${rect(54, 262, 62, 46, '#F2E1B0', 8, `stroke="${NAVY}" stroke-width="3"`)}${path('M54 270 L116 270 L116 284 C96 296 74 296 54 284 Z', sh('#F2E1B0', 0.12))}${circ(86, 286, 8, 'none', `stroke="${VERM}" stroke-width="3"`)}${circ(86, 286, 3, VERM)}`
    : '';
  const headTilt = P.tilt;
  const letter = P.letter ? `<g transform="rotate(-3 120 212)">${rect(92, 196, 56, 40, PAPER_WHITE, 3, `stroke="${NAVY}" stroke-width="2.5"`)}${line('M100 208 H140 M100 217 H136 M100 226 H128', NAVY, 2.4, 'opacity="0.55"')}${path('M92 196 L120 214 L148 196', 'none', `stroke="${NAVY}" stroke-width="2"`)}</g>` : '';
  const ponytailSwing = opts.swing || 0;
  const tail = look.style === 'ponytail'
    ? `<g transform="rotate(${ponytailSwing} 168 50)">${path('M164 44 C196 36 222 62 214 108 C210 134 196 150 184 150 C190 124 188 100 176 80 C166 70 160 58 164 44 Z', look.hair)}${path('M184 60 C206 66 214 100 206 130 C202 112 196 90 184 76 Z', sh(look.hair, 0.28), 'opacity="0.4"')}${rect(156, 40, 22, 12, VERM, 5)}</g>`
    : '';
  const bust = opts.bust;
  const vb = bust ? '40 8 160 190' : '-40 0 320 480';
  const body = `
    <g transform="translate(0 ${dy})">
      ${look.prop === 'backpack' ? rect(72, 154, 96, 100, '#3F63A8', 14) + rect(78, 200, 84, 44, sh('#3F63A8', 0.2), 8) : ''}
      ${look.style === 'ponytail' ? '' : ''}
      ${hair.back}
      ${bottomWear(o, skin)}
      ${shoes(o)}
      ${rect(108, 124, 24, 24, skin, 6)}${rect(120, 124, 12, 24, shadeSkin, 6, 'opacity="0.7"')}
      ${topWear(o, skin)}
      ${arm(80, 160, P.L, o, skin, 'L')}
      ${look.prop === 'scarf' ? path('M80 148 C100 168 140 168 160 148 L164 168 C140 188 100 188 76 168 Z', VERM) + path('M138 170 L150 226 L132 224 L126 176 Z', VERM) + line('M80 160 L158 160', GOLD, 3) : ''}
      ${satchel}
      ${P.letter ? '' : ''}
      ${arm(160, 160, P.R, o, skin, 'R')}
      ${letter}
      ${holdsProp ? propFor(look.prop, P.L[2], P.L[3]) : ''}
      ${look.prop === 'bicycle' && pose === 'idle' ? '' : ''}
      <g transform="translate(120 132) rotate(${headTilt}) scale(1.1) translate(-120 -132)">
        ${tail}
        ${circ(68, 94, 9, skin)}${circ(172, 94, 9, skin)}
        ${circ(120, 84, 52, skin)}
        ${path('M150 44 C176 60 178 108 150 130 C166 108 166 70 150 44 Z', shadeSkin, 'opacity="0.55"')}
        ${face(P.face, P.look, skin)}
        ${hair.front}
        ${hatKind ? hatFor(hatKind, o, look.hair) : ''}
        ${goggles}
        ${lensDown}
      </g>
    </g>`;
  const pointArm = '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="fig child ${pose}" focusable="false" aria-hidden="true">${body}${pointArm}</svg>`;
}

/** Looks of the children, registered by content so portraits can be drawn anywhere. */
const KIDS_LOOKS = {};
export const registerLooks = (kids) => { for (const [id, k] of Object.entries(kids)) KIDS_LOOKS[id] = k.look; };
const AUDREY_LOOK = { skin: 1, hair: CAST.audrey.hair, style: 'ponytail', outfit: 'audrey', prop: null };
export const audreyLook = AUDREY_LOOK;

/** Audrey: always the same girl, with goggles on her forehead and her mail satchel. */
export function audrey(pose = 'idle', opts = {}) {
  return child(AUDREY_LOOK, pose, { goggles: !opts.lens, satchel: !opts.nosatchel && pose !== 'basket', ...opts });
}

/** A friend's portrait stamp (a round bust). */
export function friend(id) {
  if (id === 'audrey') return child(AUDREY_LOOK, 'idle', { bust: true, goggles: true });
  if (KIDS_LOOKS[id]) return portrait(KIDS_LOOKS[id]);
  const c = CAST[id];
  const looks = {
    hugh: { skin: 1, style: 'short', outfit: 'rain' }, mia: { skin: 1, style: 'long', outfit: 'coast' }, olivia: { skin: 1, style: 'bun', outfit: 'arctic' },
    bella: { skin: 1, style: 'long', outfit: 'warm' }, luke: { skin: 1, style: 'short', outfit: 'city' }, tristan: { skin: 1, style: 'short', outfit: 'prairie' },
  };
  const l = { ...looks[id], hair: c.hair, prop: null };
  return child(l, 'idle', { bust: true });
}

/** A child's own portrait for pins and labels. */
export function portrait(look) {
  return child({ ...look, prop: look.prop === 'hat' || look.prop === 'chullo' || look.prop === 'sunhat' ? look.prop : null }, 'idle', { bust: true });
}

/**
 * Stella, the post stork. pose: idle, glad, thinking, pointing, flying (frame 0..3), landing, sleepy, droop.
 * She faces right; mirror with CSS to face left.
 */
export function stella(pose = 'idle', opts = {}) {
  const W = PAPER_WHITE;
  const SHADE = '#C9D6E8';
  const navy = NAVY;
  const frame = opts.frame || 0;
  let neck = 'M196 266 C244 226 176 176 214 126';
  let head = [216, 104];
  let bill = [240, 100, 352, 112];
  let open = 0;
  let wing = 0;
  let legs = 'stand';
  let eye = 'open';
  let tilt = 0;
  let hop = 0;
  switch (pose) {
    case 'glad': neck = 'M196 266 C250 230 190 178 220 122'; head = [222, 100]; wing = 0.55; open = 1; hop = -8; break;
    case 'thinking': neck = 'M196 266 C236 232 180 190 206 140'; head = [206, 122]; bill = [226, 130, 318, 190]; tilt = 15; wing = 0.2; break;
    case 'pointing': neck = 'M196 266 C250 250 250 210 292 206'; head = [304, 204]; bill = [324, 202, 440, 188]; wing = 0.1; break;
    case 'sleepy': neck = 'M196 266 C230 250 220 220 182 232'; head = [172, 238]; bill = [150, 244, 70, 262]; eye = 'closed'; break;
    case 'droop': wing = -1; neck = 'M196 266 C236 240 196 204 200 150'; head = [204, 134]; bill = [226, 138, 318, 176]; tilt = 8; eye = 'closed'; break;
    case 'landing': wing = 1; legs = 'forward'; hop = -20; break;
    default:
  }
  const flying = pose === 'flying';
  if (flying) return stellaFlying(frame, opts);
  const [hx, hy] = head;
  const [bx0, by0, bx1, by1] = bill;
  const ang = Math.atan2(by1 - by0, bx1 - bx0);
  const len = Math.hypot(bx1 - bx0, by1 - by0);
  const billPath = (a) => `<g transform="translate(${bx0} ${by0}) rotate(${(ang * 180) / Math.PI + a})">${path(`M0 -8 L${len} 0 L0 ${a < 0 ? -1 : 1}Z`, VERM)}</g>`;
  const mouth = open
    ? `<g class="bill-up">${billPath(-9)}</g><g class="bill-low">${path(`M0 -1 L${len * 0.92} 8 L0 9Z`, sh(VERM, 0.12), `transform="translate(${bx0} ${by0}) rotate(${(ang * 180) / Math.PI + 9})"`)}</g>`
    : `<g class="bill">${path(`M0 -8 L${len} 0 L0 9Z`, VERM, `transform="translate(${bx0} ${by0}) rotate(${(ang * 180) / Math.PI})"`)}${path(`M0 4 L${len * 0.94} 2.4 L0 9Z`, sh(VERM, 0.2), `transform="translate(${bx0} ${by0}) rotate(${(ang * 180) / Math.PI})" opacity="0.8"`)}</g>`;
  const legsSvg = legs === 'forward'
    ? `${line('M150 330 L170 410 L196 440', VERM, 9)}${line('M170 334 L206 400 L240 424', VERM, 9)}${line('M196 440 l20 4 M196 440 l16 14 M240 424 l22 2 M240 424 l16 14', VERM, 6)}`
    : `${line('M152 332 L158 420 L150 496', VERM, 9)}${path('M150 496 L186 506 L150 506Z', VERM)}${line('M178 332 L196 394 L174 424', VERM, 9)}${line('M174 424 l-8 -6', VERM, 6)}${circ(158, 420, 5, sh(VERM, 0.3))}`;
  // The wing is one grouped shape, hinged on the shoulder inside the body: white coverts over black flight feathers.
  // wing: -1 hangs low, 0 is folded along the body, up to 1 is raised high behind her.
  const wingAngle = wing < 0 ? -28 : 4 + wing * 78;
  const wingSvg = `<g class="wing-rest" transform="translate(158 280) rotate(${wingAngle}) scale(${0.5 + Math.max(0, wing) * 0.16})">${WING_SHAPE}</g>`;
  const tail = `${path('M92 300 L30 312 L40 322 L28 334 L48 336 L38 348 L100 336 Z', navy)}${path('M92 300 L48 308 L88 322 Z', W)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 520" class="fig stella ${pose}" focusable="false" aria-hidden="true">
    <g transform="translate(0 ${hop})">
      ${legsSvg}
      ${tail}
      ${path('M86 308 C80 268 126 244 176 246 C226 246 258 270 252 306 C248 340 212 358 168 358 C126 358 90 342 86 308 Z', W)}
      ${path('M96 332 C126 356 206 366 244 326 C238 352 206 364 168 364 C130 364 104 352 96 332 Z', SHADE)}
      ${path('M196 262 C226 262 248 276 250 298 C236 284 216 278 196 278 Z', SHADE, 'opacity="0.55"')}
      <g class="neckhead">
      ${line(neck, W, 30)}${line(neck, SHADE, 5, 'transform="translate(10 4)" opacity="0.5"')}
      </g>
      ${wingSvg}
      ${line('M192 270 L246 322', VERM, 8)}${rect(160, 300, 56, 42, '#F2E1B0', 8, `stroke="${navy}" stroke-width="3.5"`)}${path('M160 312 H216', 'none', `stroke="${navy}" stroke-width="3"`)}${circ(188, 326, 7, 'none', `stroke="${VERM}" stroke-width="3.4"`)}
      <g class="neckhead" transform="rotate(${tilt} ${hx} ${hy})">
        ${circ(hx, hy, 19, W)}${circ(hx + 4, hy + 4, 15, SHADE, 'opacity="0.5"')}
        ${mouth}
        ${eye === 'closed' ? line(`M${hx + 2} ${hy - 4} q6 5 12 0`, navy, 3) : `${circ(hx + 7, hy - 3, 6.4, GOLD)}${circ(hx + 8, hy - 3, 3.6, navy)}${circ(hx + 9, hy - 4.6, 1.2, W)}`}
        ${path(`M${hx - 18} ${hy - 8} C${hx - 14} ${hy - 34} ${hx + 18} ${hy - 34} ${hx + 20} ${hy - 8} L${hx + 34} ${hy - 6} C${hx + 22} ${hy - 4} ${hx + 12} ${hy - 2} ${hx - 18} ${hy - 2} Z`, navy)}
        ${circ(hx + 3, hy - 19, 5.4, GOLD)}
      </g>
    </g>
  </svg>`;
}

/** A stork's wing pointing left from its shoulder at the origin: white coverts over black flight feathers with finger tips. */
const WING_SHAPE = `${path('M34 -14 C-30 -56 -190 -64 -330 8 L-312 28 L-302 18 L-292 42 L-272 32 L-258 56 L-234 44 L-216 64 L-188 50 L-162 66 L-132 54 L-102 66 L-70 56 L-38 62 C10 64 40 40 44 12 Z', NAVY)}${path('M34 -14 C-30 -52 -170 -58 -270 -14 C-190 -4 -100 12 -30 38 C16 42 44 20 34 -14 Z', PAPER_WHITE)}${path('M-30 38 C-100 12 -190 -4 -270 -14 C-190 4 -100 26 -20 50 Z', '#C9D6E8', 'opacity="0.7"')}`;

function stellaFlying(frame, opts) {
  const W = PAPER_WHITE;
  const SHADE = '#C9D6E8';
  const ang = [64, 30, -12, -44][frame % 4];
  // one slow beat: the wing group is hinged on the shoulder and CSS moves it between the up and down strokes
  const wing = `<g transform="translate(204 252)"><g class="wing-flap" style="transform: rotate(${ang}deg)">${WING_SHAPE}</g></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-120 -40 640 340" class="fig stella flying" focusable="false" aria-hidden="true">
    ${line('M150 282 L40 330 L16 342', VERM, 7)}${line('M172 284 L60 338 L36 350', VERM, 7)}${line('M16 342 l-12 -8 M16 342 l-6 12 M36 350 l-12 -6 M36 350 l-4 12', VERM, 4)}
    ${path('M130 258 L66 262 L74 272 L62 282 L86 282 L100 296 Z', NAVY)}
    ${path('M310 252 C270 218 150 224 112 262 C148 300 270 296 310 252 Z', W)}${path('M112 262 C150 300 270 296 310 252 C268 304 150 306 112 262 Z', SHADE)}
    ${line('M290 244 C346 246 376 238 402 222', W, 26)}${circ(410, 220, 17, W)}${path('M418 212 L528 228 L418 232Z', VERM)}${circ(416, 214, 5, GOLD)}${circ(417, 214, 2.8, NAVY)}
    ${path('M392 204 C396 184 424 184 430 204 Z', NAVY)}${circ(412, 192, 4.6, GOLD)}
    ${wing}
    ${rect(216, 262, 46, 34, '#F2E1B0', 7, `stroke="${NAVY}" stroke-width="3"`)}${line('M226 262 L284 238', VERM, 6)}${circ(239, 279, 6, 'none', `stroke="${VERM}" stroke-width="3"`)}
  </svg>`;
}

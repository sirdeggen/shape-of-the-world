// A place, cut as a wooden puzzle piece. The outline is the real geography.
// Grain, a birch rim, and a soft shadow are painted once. A piece that is
// about to move skips the blur filter so the iPad can slide it as one layer.

import { PALETTE } from '../../kit/wood.js';

let seq = 0;

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function round(value) {
  return Math.round(value * 100) / 100;
}

/**
 * Inner markup for one piece, in the same coordinates as `frame`.
 * `moving` is the piece that travels home: an offset shadow, no filter.
 */
export function pieceInner(shape, frame, { moving = false, px = 280, id } = {}) {
  const [, , w, h] = frame;
  const safe = esc(id || `piece${(seq += 1).toString(36)}`);
  const span = Math.max(w, h, 1);
  const k = span / Math.max(40, px);
  const d = shape?.d || '';
  const dx = round(k * 3.4);
  const dy = round(k * 4.8);
  const rim = round(k * 4.2);
  const grainW = round(Math.max(k * 16, span * 0.08));
  const grainH = round(grainW * 0.72);
  const blur = moving
    ? ''
    : `<filter id="${safe}-shadow" x="-40%" y="-45%" width="180%" height="190%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="${round(k * 1.7)}" result="blur"/>
        <feOffset dy="${round(k * 2.1)}" in="blur" result="off"/>
        <feFlood flood-color="${PALETTE.walnut}" flood-opacity="0.32"/>
        <feComposite in2="off" operator="in" result="shade"/>
        <feMerge>
          <feMergeNode in="shade"/>
          <feMergeNode in="SourceGraphic"/>
        </feMerge>
      </filter>`;
  const filter = moving ? '' : ` filter="url(#${safe}-shadow)"`;
  return `<defs>
    ${blur}
    <linearGradient id="${safe}-sheen" x1="0" y1="0" x2="0.15" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.62"/>
      <stop offset="0.38" stop-color="#ffffff" stop-opacity="0.08"/>
      <stop offset="1" stop-color="${PALETTE.walnut}" stop-opacity="0.18"/>
    </linearGradient>
    <pattern id="${safe}-grain" width="${grainW}" height="${grainH}" patternUnits="userSpaceOnUse">
      <path d="M0 ${round(grainH * 0.28)} Q${round(grainW * 0.5)} ${round(grainH * 0.08)} ${grainW} ${round(grainH * 0.28)}" fill="${PALETTE.walnut}" fill-opacity="0" stroke="${PALETTE.walnut}" stroke-opacity="0.34" stroke-width="${round(grainH * 0.06)}"/>
      <path d="M0 ${round(grainH * 0.72)} Q${round(grainW * 0.5)} ${round(grainH * 0.52)} ${grainW} ${round(grainH * 0.72)}" fill="${PALETTE.oak}" fill-opacity="0" stroke="${PALETTE.oak}" stroke-opacity="0.55" stroke-width="${round(grainH * 0.055)}"/>
    </pattern>
  </defs>
  <g${filter}>
    <path class="piece-shadow" d="${d}" transform="translate(${dx} ${dy})" fill="${PALETTE.walnut}" opacity="0.22"/>
    <path class="piece-rim" d="${d}" fill="${PALETTE.birch}" stroke="${PALETTE.birch}" stroke-width="${rim}" stroke-linejoin="round" paint-order="stroke"/>
    <path class="piece-face" d="${d}" fill="${PALETTE.oak}"/>
    <path class="piece-grain" d="${d}" fill="url(#${safe}-grain)"/>
    <path class="piece-sheen" d="${d}" fill="url(#${safe}-sheen)"/>
  </g>`;
}

/** A full SVG of the piece. `frame` is the viewBox, usually a padded square. */
export function woodenPiece(shape, frame, { label = '', cls = 'sow-sil', moving = false, px = 280, id } = {}) {
  const [x, y, w, h] = frame;
  const aria = label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"';
  const inner = pieceInner(shape, frame, { moving, px, id });
  return `<svg class="${esc(cls)}" viewBox="${round(x)} ${round(y)} ${round(w)} ${round(h)}"${aria}>${inner}</svg>`;
}

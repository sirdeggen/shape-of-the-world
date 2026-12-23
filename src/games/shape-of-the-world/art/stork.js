/**
 * Stella's wing, head and flying body (design 6.6). Everything faces right; mirror with CSS to face left.
 * A wing is built from separate feathers: six black fingers fanned at the tip, black secondaries along the trailing
 * edge, white coverts laid over the root, and a pale blue shade plane. The same head is used in every pose.
 */
import { NAVY, PAPER_WHITE } from './paint.js';

const W = PAPER_WHITE;
const SHADE = '#C9D6E8';
const DEEP = '#9FB3CF';
const VERM = '#E5472B';
const GOLD = '#F4B731';
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const circ = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const line = (d, stroke, w, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

/** One feather: a leaf from its root at (x, y), turned by `a` degrees from pointing up. */
const leaf = (x, y, a, len, w, fill, extra = '') =>
  `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0 C${w} ${-len * 0.22} ${w * 0.95} ${-len * 0.78} 0 ${-len} C${-w * 0.95} ${-len * 0.78} ${-w} ${-len * 0.22} 0 0Z" fill="${fill}" ${extra}/>`;

/**
 * A wing in its own frame: the shoulder is the origin and the wing points up, trailing edge on the left.
 * fan: 1 spreads the fingers, about 0.2 folds them against the body. far: the second wing, paler.
 */
export function wing({ fan = 1, far = false } = {}) {
  const white = far ? SHADE : W;
  const shade = far ? DEEP : SHADE;
  const ink = far ? '#2A3F6E' : NAVY;
  const f = (a) => a * fan;
  const fold = Math.max(0, Math.min(1, 1 - fan));
  const fingers = [-36, -23, -10, 3, 15, 27]
    .map((a, i) => leaf(-14 + i * 9, -168 - (i % 2) * 6, f(a), [116, 130, 138, 136, 124, 106][i], 15, ink))
    .join('');
  // the black trailing edge: secondaries, longer than the coverts that lie over them
  const seconds = [0, 1, 2, 3, 4, 5]
    .map((i) => leaf(-24 + i * 1.5, -8 - i * 28, -86 + 70 * fold + i * 3, 104 - i * 5, 19, ink))
    .join('');
  const under = path('M30 8 C44 -50 46 -130 34 -190 L-24 -192 C-46 -130 -64 -50 -62 8 Z', ink);
  const greater = [0, 1, 2, 3, 4, 5]
    .map((i) => `${leaf(-22 + i * 3, -16 - i * 28, -80 + 66 * fold + i * 3, 78 - i * 5, 19, white)}${leaf(-22 + i * 3, -16 - i * 28, -80 + 66 * fold + i * 3, 78 - i * 5, 19, shade, 'opacity="0.5" transform="translate(0 9)"')}`)
    .join('');
  // coverts: a broad white plate over the leading half, scalloped lower rows, a shade plane across its trailing side
  const lesser = `${path('M34 8 C52 -50 52 -130 38 -184 C16 -204 -14 -200 -30 -182 C-44 -130 -46 -50 -36 8 Z', white)}${path('M-30 -182 C-44 -130 -46 -50 -36 8 C-20 6 -8 -50 -6 -190 Z', shade, 'opacity="0.55"')}`;
  const scallops = [0, 1, 2, 3, 4].map((i) => line(`M${-30 + (i % 2) * 6} ${-30 - i * 36} q 28 -18 62 -4`, shade, 3.2, 'opacity="0.95"')).join('');
  const rim = line('M34 6 C52 -50 52 -130 38 -184', shade, 4, 'opacity="0.9"');
  return `<g class="wing${far ? ' far' : ''}">${under}${fingers}${seconds}${greater}${lesser}${scallops}${rim}</g>`;
}

/** The head every pose shares: round white head, gold eye with a dark patch, red bill, no cap. */
export function head(hx, hy, bill, { open = 0, eye = 'open' } = {}) {
  const [bx0, by0, bx1, by1] = bill;
  const ang = Math.atan2(by1 - by0, bx1 - bx0);
  const len = Math.hypot(bx1 - bx0, by1 - by0);
  const deg = (ang * 180) / Math.PI;
  const shade = '#B8341C';
  const mouth = open
    ? `<g class="bill-up"><g transform="translate(${bx0} ${by0}) rotate(${deg - 9})">${path(`M0 -8 L${len} 0 L0 -1Z`, VERM)}</g></g><g class="bill-low"><g transform="translate(${bx0} ${by0}) rotate(${deg + 9})">${path(`M0 -1 L${len * 0.92} 8 L0 9Z`, shade)}</g></g>`
    : `<g class="bill"><g transform="translate(${bx0} ${by0}) rotate(${deg})">${path(`M0 -8 L${len} 0 L0 9Z`, VERM)}${path(`M0 4 L${len * 0.94} 2.4 L0 9Z`, shade, 'opacity="0.8"')}</g></g>`;
  const eyeSvg = eye === 'closed'
    ? line(`M${hx + 1} ${hy - 3} q7 6 14 0`, NAVY, 3)
    : `${path(`M${hx - 2} ${hy - 9} C${hx + 8} ${hy - 13} ${hx + 18} ${hy - 6} ${hx + 18} ${hy + 1} C${hx + 10} ${hy + 4} ${hx + 2} ${hy + 2} ${hx - 2} ${hy - 9}Z`, NAVY, 'opacity="0.9"')}${circ(hx + 8, hy - 3, 6.2, GOLD)}${circ(hx + 9, hy - 3, 3.4, NAVY)}${circ(hx + 10, hy - 4.4, 1.2, W)}`;
  return `${circ(hx, hy, 19, W)}${circ(hx + 4, hy + 5, 14, SHADE, 'opacity="0.5"')}${mouth}${eyeSvg}`;
}

/** Frame k (0 up, 1 level, 2 down) of the flight beat: near wing angle and far wing angle in degrees. */
const BEAT = [[16, 40], [-40, -14], [-112, -88]];

/** Where the harness straps leave the body, in viewBox units of the flying figure. */
export const STRAP_ANCHORS = [[208, 0], [376, 0]];
export const FLY_BOX = [640, 400];

/**
 * Stella in flight: long S-curved neck, a broad wing in three frames (the page's CSS steps through them),
 * trailing legs, a belly plate, tail feathers and the harness. opts.straps: how far the straps hang below the body.
 */
export function stellaFlying({ frame = 1, straps = 0, still = false } = {}) {
  const sx = 262;
  const sy = 236;
  const frames = [0, 1, 2].map((k) => {
    const [a, b] = BEAT[k];
    return `<g class="wf wf${k}"${still && k !== frame ? ' style="display:none"' : ''}>`
      + `<g transform="translate(${sx + 22} ${sy - 4}) rotate(${b}) scale(0.74)">${wing({ far: true, fan: 1 })}</g>`
      + `</g>`;
  });
  const near = [0, 1, 2].map((k) => {
    const [a] = BEAT[k];
    return `<g class="wf wf${k}"${still && k !== frame ? ' style="display:none"' : ''}><g transform="translate(${sx} ${sy}) rotate(${a}) scale(0.86)">${wing({ fan: 1 })}</g></g>`;
  });
  const legs = `${line('M196 262 C150 276 108 292 58 300', VERM, 7)}${line('M58 300 l-18 -3 M58 300 l-14 10 M58 300 l-4 13', VERM, 4.5)}${line('M214 268 C170 290 130 310 84 322', VERM, 7)}${line('M84 322 l-18 -2 M84 322 l-12 11 M84 322 l-2 13', VERM, 4.5)}${circ(120, 294, 4.5, '#B8341C')}${circ(142, 306, 4.5, '#B8341C')}`;
  const tail = `${[168, 180, 192].map((a, i) => leaf(176, 250, a + i, 78 - i * 4, 13, i === 1 ? W : W)).join('')}${[170, 184].map((a, i) => leaf(176, 252, a, 52, 11, NAVY, 'opacity="0.95"')).join('')}`;
  const body = `${path('M168 252 C176 224 230 214 300 220 C352 224 384 238 392 256 C384 278 340 294 280 294 C214 294 164 280 168 252 Z', W)}${path('M176 266 C220 296 330 302 388 262 C372 286 330 300 280 300 C226 300 180 288 176 266 Z', SHADE)}${path('M200 250 C240 236 300 238 346 252 C300 252 244 258 200 262 Z', SHADE, 'opacity="0.5"')}`;
  const ruff = `${path('M376 236 L404 252 L388 252 L398 268 L378 262 L380 276 L362 262 Z', W)}${path('M372 266 L396 270 L382 280Z', SHADE, 'opacity="0.7"')}`;
  const neck = `${path('M360 232 C402 220 410 176 446 168 C474 162 492 158 508 150 L514 170 C482 182 462 190 440 198 C412 210 408 262 366 276 Z', W)}${path('M440 198 C412 210 408 262 366 276 C400 268 410 220 442 192 C466 184 486 178 514 170 L512 164 C486 178 462 186 440 198Z', SHADE, 'opacity="0.6"')}`;
  const harness = `${line('M330 236 L258 300', VERM, 9)}${circ(296, 270, 5, GOLD)}`;
  // two straps run from the harness band to the corners of the basket's rim (the page hangs the basket there)
  const rimY = 292 + straps;
  const strapLen = straps ? `${line(`M290 292 L${STRAP_ANCHORS[0][0]} ${rimY}`, '#B8341C', 6)}${line(`M322 292 L${STRAP_ANCHORS[1][0]} ${rimY}`, '#B8341C', 6)}${circ(290, 292, 6, GOLD)}${circ(322, 292, 6, GOLD)}` : '';
  const bag = `${path('M262 258 H320 V298 H262 Z', '#F2E1B0', `stroke="${NAVY}" stroke-width="3.5"`)}${path('M262 270 H320', 'none', `stroke="${NAVY}" stroke-width="3"`)}${circ(291, 284, 6.5, 'none', `stroke="${VERM}" stroke-width="3.4"`)}`;
  const h = head(520, 146, [536, 148, 632, 168]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${FLY_BOX[0]} ${FLY_BOX[1] + (straps ? straps : 0)}" class="fig stella flying" focusable="false" aria-hidden="true">
    ${frames.join('')}${legs}${tail}${body}${neck}${ruff}${near.join('')}${harness}${strapLen}${bag}${h}
  </svg>`;
}

/** "Put it on the map": pure helpers for the tap-where-it-lives question. */
import { FINGER } from '../../kit/touch.js';
import { PLACE, TWIN_OF } from './places.js';

/**
 * Was the tap on the place? A tap on the place itself is a hit. A tap on the
 * sea just beside it (inside its box grown by `slop` map units) is a hit
 * too, and so is a finger on a neighbour when the place is too small or
 * too thin to touch cleanly. A finger on a place in `avoid` (the look-alike twin) is
 * always a miss: telling those two apart is the whole question.
 */
export function judgeTap({ point, tappedGeo = null, target, slop = 0, avoid = [] }) {
  if (tappedGeo && tappedGeo === target.geo) return 'hit';
  if (tappedGeo && avoid.includes(tappedGeo)) return 'miss';
  const [x, y, w, h] = target.box;
  const [px, py] = point;
  const near = px >= x - slop && px <= x + w + slop && py >= y - slop && py <= y + h + slop;
  if (!near) return 'miss';
  if (!tappedGeo) return 'hit';
  // A thin place (a ribbon like Togo) is hard to touch across its narrow side.
  return Math.min(w, h) <= slop * 2 ? 'hit' : 'miss';
}

/** Map shapes a tap may never be forgiven onto for this place: its look-alike twin on the same map. */
export function avoidFor(place) {
  const twin = PLACE[TWIN_OF[place.id]];
  return twin && twin.map === place.map ? [twin.geo] : [];
}

const WORDS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];

/** Compass words from one point to another on a map (y grows downward). */
export function directionWords(from, to, near = 0) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  if (Math.hypot(dx, dy) <= near) return 'close by';
  const angle = Math.atan2(dy, dx);
  const sector = ((Math.round(angle / (Math.PI / 4)) % 8) + 8) % 8;
  return WORDS[sector];
}

export function boxCenter([x, y, w, h]) {
  return [x + w / 2, y + h / 2];
}

function unionOf(boxes) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y, w, h] of boxes) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x + w);
    y1 = Math.max(y1, y + h);
  }
  return [x0, y0, x1 - x0, y1 - y0];
}

function round(value) {
  return Math.round(value * 10) / 10;
}

/** Grow a frame to an aspect ratio around its centre, then keep it on the map when it fits. */
function fit([x, y, w, h], vb, aspect) {
  let fw = w;
  let fh = h;
  if (fw / fh < aspect) fw = fh * aspect;
  else fh = fw / aspect;
  let fx = x + w / 2 - fw / 2;
  let fy = y + h / 2 - fh / 2;
  const [vx, vy, vw, vh] = vb;
  fx = fw <= vw ? Math.max(vx, Math.min(fx, vx + vw - fw)) : vx + vw / 2 - fw / 2;
  fy = fh <= vh ? Math.max(vy, Math.min(fy, vy + vh - fh)) : vy + vh / 2 - fh / 2;
  return [round(fx), round(fy), round(fw), round(fh)];
}

/**
 * The view for a set of places: their union with a margin, at the stage's
 * aspect, kept on the map where it fits.
 */
export function regionFrame(boxes, vb, { aspect = vb[2] / vb[3], pad = 0.16 } = {}) {
  const [x, y, w, h] = unionOf(boxes);
  const margin = Math.max(w, h) * pad + 2;
  return fit([x - margin, y - margin, w + margin * 2, h + margin * 2], vb, aspect);
}

/** A place on a "put it on the map" question is never drawn smaller than a small finger. */
export const PLACE_MIN_PX = FINGER;

/**
 * The view for one "put it on the map" question. It shows the journey's
 * region, but never lets the place shrink below `minPx` on a stage
 * `stageWidth` wide: then it closes in around the place, a little off
 * centre so the middle is not always the answer.
 */
export function placeFrame({ target, boxes, vb, aspect, stageWidth = 590, minPx = PLACE_MIN_PX, rng = Math.random }) {
  const region = regionFrame(boxes.length ? boxes : [target], vb, { aspect });
  const side = Math.max(target[2], target[3]);
  if ((side * stageWidth) / region[2] >= minPx) return region;
  const width = Math.max((side * stageWidth) / minPx, side * 3);
  const height = width / aspect;
  const [cx, cy] = boxCenter(target);
  const room = [Math.max(0, width / 2 - target[2]), Math.max(0, height / 2 - target[3])];
  const ox = (rng() - 0.5) * room[0];
  const oy = (rng() - 0.5) * room[1];
  return fit([cx - width / 2 + ox, cy - height / 2 + oy, width, height], vb, aspect);
}

/** How big a box looks, in CSS px, when `frame` fills a stage `stageWidth` wide. */
export function screenSize(box, frame, stageWidth) {
  return (Math.max(box[2], box[3]) * stageWidth) / frame[2];
}

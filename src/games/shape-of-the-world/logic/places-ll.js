/** Where the places are on the globe: [lon, lat]. The doors are listed by hand; any other place comes from its map box. */
import { PLACE } from '../content/places.js';
import { invert, WORLD_FIT, CONT_FIT } from './geo.js';

export const HARBOUR = [-28, 38.5];
/** Stella's post office, where every flight starts. */
export const HOME = [19, 52.5];
const HAND = {
  OK: [-97.5, 35.5], IA: [-93.5, 42], OR: [-120.5, 44], WA: [-120.5, 47.4], KEN: [37.9, 0.2], TZ: [34.9, -6.4], NO: [8.5, 61], AU: [134, -25], NZ: [172, -41],
  CL: [-71, -33], BOL: [-64.7, -16.7], EG: [30, 27], MX: [-102, 23.6], ES: [-3.7, 40.2], COL: [-74, 4.6], PE: [-75, -9.2], JP: [138, 36], SEN: [-14.5, 14.5], GB: [-2, 54], TX: [-99, 31.5], FL: [-81.7, 28],
};

/** [lon, lat] of a place or continent id (needs the atlas for places outside the hand list). */
export function lonLatOf(id, atlas) {
  if (HAND[id]) return HAND[id];
  const pl = PLACE[id];
  const s = pl && atlas ? atlas[pl.map]?.shapes[pl.geo] : null;
  if (!s) return null;
  const [x, y, w, h] = s.b;
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (pl.map === 'world') return invert([cx, cy], WORLD_FIT);
  if (pl.map === 'continents') return invert([cx, cy], CONT_FIT);
  return [-124 + (cx / 960) * 58, 50 - (cy / 600) * 26];
}

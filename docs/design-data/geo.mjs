// Pure geography helpers, canonical for the build (copy to src/games/shape-of-the-world/logic/geo.js).
// Natural Earth I, the projection the atlas was built with (d3-geo geoNaturalEarth1), plus sphere maths.
export const WORLD_FIT = { k: 174.65227693064648, tx: 480, ty: 285.4195488858523 }; // atlas.world
export const CONT_FIT = { k: 172.78748238889148, tx: 480, ty: 246.22872536816072 }; // atlas.continents

const D2R = Math.PI / 180;

/** [lon, lat] degrees -> [x, y] in atlas units for the given fit. */
export function project([lon, lat], fit = WORLD_FIT) {
  const l = lon * D2R;
  const p = lat * D2R;
  const p2 = p * p;
  const p4 = p2 * p2;
  const x = l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4)));
  const y = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)));
  return [fit.tx + fit.k * x, fit.ty - fit.k * y];
}

/** [x, y] -> [lon, lat] by Newton iteration (same as d3's invert). */
export function invert([x, y], fit = WORLD_FIT) {
  let lon = 0;
  let lat = 0;
  const tx = (x - fit.tx) / fit.k;
  const ty = (fit.ty - y) / fit.k;
  let p = ty;
  for (let i = 0; i < 25; i += 1) {
    const p2 = p * p;
    const p4 = p2 * p2;
    const f = p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4))) - ty;
    const d = 1.007226 + p2 * (0.015085 * 3 + p4 * (-0.044475 * 7 + 0.028874 * 9 * p2 - 0.005916 * 11 * p4));
    p -= f / d;
  }
  const p2 = p * p;
  const p4 = p2 * p2;
  const w = 0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4));
  lon = tx / w / D2R;
  lat = p / D2R;
  return [lon, lat];
}

export const EARTH_KM = 6371.0088;

export function toVec([lon, lat]) {
  const l = lon * D2R;
  const p = lat * D2R;
  return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
}
export function toLonLat([x, y, z]) {
  return [Math.atan2(y, x) / D2R, Math.atan2(z, Math.hypot(x, y)) / D2R];
}
/** Great-circle distance in km. */
export function km(a, b) {
  const [ax, ay, az] = toVec(a);
  const [bx, by, bz] = toVec(b);
  const dot = Math.max(-1, Math.min(1, ax * bx + ay * by + az * bz));
  return Math.acos(dot) * EARTH_KM;
}
/** Point t (0..1) of the short great-circle arc from a to b. */
export function slerp(a, b, t) {
  const A = toVec(a);
  const B = toVec(b);
  const dot = Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]));
  const w = Math.acos(dot);
  if (w < 1e-9) return a;
  const s = Math.sin(w);
  const ka = Math.sin((1 - t) * w) / s;
  const kb = Math.sin(t * w) / s;
  return toLonLat([ka * A[0] + kb * B[0], ka * A[1] + kb * B[1], ka * A[2] + kb * B[2]]);
}
export const TROPIC = 23.4365;
export const POLAR = 66.5635;
export function zoneOf(lat) {
  const a = Math.abs(lat);
  if (a <= TROPIC) return 'tropics';
  if (a < POLAR) return lat > 0 ? 'temperate-north' : 'temperate-south';
  return lat > 0 ? 'arctic' : 'antarctic';
}

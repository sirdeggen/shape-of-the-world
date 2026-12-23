/**
 * Build simplified SVG paths for Shape of the World.
 *
 * State outlines: U.S. Census Bureau cartographic boundaries, packaged as
 * TopoJSON by the us-atlas project (public domain data).
 * Country outlines: Natural Earth 1:110m admin-0 countries, packaged as
 * TopoJSON by the world-atlas project (public domain data). Small quiz
 * countries take their silhouette from the 1:50m set so they keep their shape.
 * Continents are merged from the same countries.
 *
 * Run: node scripts/build-atlas.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  geoAzimuthalEqualArea,
  geoCentroid,
  geoContains,
  geoIdentity,
  geoNaturalEarth1,
  geoPath,
} from 'd3-geo';
import { feature, merge } from 'topojson-client';
import { PLACES } from '../src/games/shape-of-the-world/content/places.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = resolve(root, 'src/games/shape-of-the-world/data/atlas.json');

const quizGeo = {
  us: new Set(PLACES.filter((place) => place.map === 'us').map((place) => place.geo)),
  world: new Set(PLACES.filter((place) => place.map === 'world').map((place) => place.geo)),
};

/**
 * Island places reach further for their pieces. Norway's silhouette drops
 * Svalbard, far out in the Arctic sea.
 */
const QUIZ_RULES = {
  15: { loose: true },
  144: { loose: true },
  192: { loose: true },
  208: { loose: true },
  233: { loose: true },
  300: { loose: true },
  360: { loose: true },
  392: { loose: true, fine: true },
  554: { loose: true, fine: true },
  380: { fine: true },
  598: { loose: true },
  608: { loose: true, fine: true },
  826: { loose: true },
  578: { drop: ([, lat]) => lat > 74 },
  asia: { loose: true },
  oceania: { loose: true },
};

/** A quiz silhouette smaller than this (map units), or marked fine, comes from the 1:50m set. */
const SMALL = 30;

function slug(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** Features without an ISO id (N. Cyprus, Somaliland, Kosovo) keep their own key. */
function keyOf(feat) {
  return feat.id === undefined || feat.id === null ? `x-${slug(feat.properties?.name)}` : String(feat.id);
}

function splitPolygons(feat) {
  const geometry = feat.geometry;
  if (!geometry) return [];
  if (geometry.type === 'Polygon') return [geometry];
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.map((coordinates) => ({ type: 'Polygon', coordinates }));
  }
  return [];
}

function bboxGap(a, b) {
  const gapX = Math.max(0, Math.max(a.x0 - b.x1, b.x0 - a.x1));
  const gapY = Math.max(0, Math.max(a.y0 - b.y1, b.y0 - a.y1));
  return Math.hypot(gapX, gapY);
}

/**
 * Keep the main landmass and islands that sit against it. A chain can grow
 * one step at a time, so Hawaii stays a string of islands, while a far
 * territory such as French Guiana drops off the silhouette.
 */
function quizFeature(feat, path, key = keyOf(feat)) {
  const rule = QUIZ_RULES[key] || {};
  const all = splitPolygons(feat);
  const parts = all
    .filter((geometry) => !rule.drop || !rule.drop(geoCentroid({ type: 'Feature', geometry })))
    .map((geometry) => {
      const piece = { type: 'Feature', properties: {}, geometry };
      const area = Math.abs(path.area(piece));
      const [[x0, y0], [x1, y1]] = path.bounds(piece);
      return { geometry, area, x0, y0, x1, y1 };
    })
    .filter((part) => part.area > 0.05 || all.length === 1);
  if (!parts.length) return { feature: feat, trimmed: false };
  if (parts.length === 1 && all.length === 1) return { feature: feat, trimmed: false };
  parts.sort((a, b) => b.area - a.area);
  const main = parts[0];
  const gapLimit = rule.loose ? 28 : 10;
  const minRatio = rule.loose ? 0.03 : 0.08;
  const keep = [main];
  let grew = true;
  while (grew) {
    grew = false;
    for (const part of parts) {
      if (keep.includes(part)) continue;
      const closest = Math.min(...keep.map((kept) => bboxGap(kept, part)));
      const big = part.area >= main.area * minRatio;
      if (closest <= gapLimit || (big && closest <= gapLimit * 2.4)) {
        keep.push(part);
        grew = true;
      }
    }
  }
  if (keep.length === all.length) return { feature: feat, trimmed: false };
  const geometry =
    keep.length === 1
      ? keep[0].geometry
      : { type: 'MultiPolygon', coordinates: keep.map((part) => part.geometry.coordinates) };
  return {
    feature: { type: 'Feature', id: feat.id, properties: {}, geometry },
    trimmed: true,
  };
}

function boxOf(feat, path) {
  const [[x0, y0], [x1, y1]] = path.bounds(feat);
  const w = x1 - x0;
  const h = y1 - y0;
  if (!(w > 0) || !(h > 0)) return null;
  return [round(x0), round(y0), round(w), round(h)];
}

function round(value) {
  return Math.round(value * 10) / 10;
}

/** Projected rings of a feature, after the projection's own clipping. */
function ringsOf(feat, projection) {
  const rings = [];
  let ring = null;
  geoPath(projection, {
    moveTo(x, y) {
      ring = [[x, y]];
      rings.push(ring);
    },
    lineTo(x, y) {
      ring.push([x, y]);
    },
    closePath() {},
    arc() {},
  })(feat);
  return rings;
}

function ringArea(ring) {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    sum += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1]);
  }
  return Math.abs(sum / 2);
}

/** Douglas-Peucker: drop points closer than `tol` to the line they sit on. */
function simplifyRing(points, tol) {
  if (points.length <= 4) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = 1;
  keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const len = Math.hypot(bx - ax, by - ay) || 1e-9;
    let far = -1;
    let best = tol;
    for (let i = a + 1; i < b; i += 1) {
      const [px, py] = points[i];
      const dist = Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / len;
      if (dist > best) {
        best = dist;
        far = i;
      }
    }
    if (far >= 0) {
      keep[far] = 1;
      stack.push([a, far], [far, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}

/** A simplified path: rings smaller than `minArea` go, the rest lose points under `tol`. */
function simplePath(feat, projection, { tol, digits = 1, minArea = 0 }) {
  const scale = 10 ** digits;
  const fmt = (v) => String(Math.round(v * scale) / scale);
  const rings = ringsOf(feat, projection).filter((ring) => ringArea(ring) >= minArea);
  let d = '';
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const ring of rings) {
    const pts = simplifyRing(ring, tol);
    if (pts.length < 3) continue;
    d += `M${pts.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join('L')}Z`;
    for (const [x, y] of pts) {
      x0 = Math.min(x0, x);
      y0 = Math.min(y0, y);
      x1 = Math.max(x1, x);
      y1 = Math.max(y1, y);
    }
  }
  if (!d) return null;
  return { d, b: [round(x0), round(y0), round(x1 - x0), round(y1 - y0)] };
}

function collect(features, path, digitsFor) {
  const shapes = {};
  for (const feat of features) {
    const id = keyOf(feat);
    path.digits(digitsFor(id));
    const d = path(feat);
    const b = boxOf(feat, path);
    if (!d || !b) continue;
    const quiz = quizFeature(feat, path, id);
    path.digits(1);
    const qd = path(quiz.feature);
    const qb = boxOf(quiz.feature, path);
    const shape = { d, b };
    if (quiz.trimmed && qd && qb) {
      shape.q = qd;
      shape.qb = qb;
    }
    shapes[id] = shape;
  }
  return shapes;
}

/**
 * Natural Earth's default view draws Crimea with Russia. Most school maps,
 * and the United Nations, draw it with Ukraine, so the piece moves across.
 */
function recognizedBorders(topo) {
  const geometries = topo.objects.countries.geometries;
  const russia = geometries.find((g) => g.id === '643');
  const ukraine = geometries.find((g) => g.id === '804');
  const polys = russia.type === 'MultiPolygon' ? russia.arcs : [russia.arcs];
  const crimea = polys.findIndex((arcs) =>
    geoContains(feature(topo, { type: 'Polygon', arcs }), [34.1, 45.2]),
  );
  const features = feature(topo, topo.objects.countries).features;
  if (crimea < 0) return features;
  const rest = polys.filter((_, index) => index !== crimea);
  const newRussia = feature(topo, { type: 'MultiPolygon', arcs: rest, id: russia.id, properties: russia.properties });
  const newUkraine = {
    type: 'Feature',
    id: ukraine.id,
    properties: ukraine.properties,
    geometry: merge(topo, [ukraine, { type: 'Polygon', arcs: polys[crimea] }]),
  };
  return features.map((feat) => {
    if (feat.id === '643') return newRussia;
    if (feat.id === '804') return newUkraine;
    return feat;
  });
}

const usTopo = JSON.parse(readFileSync(resolve(root, 'node_modules/us-atlas/states-albers-10m.json'), 'utf8'));
const us = feature(usTopo, usTopo.objects.states);
const usPath = geoPath(geoIdentity().fitExtent([[8, 8], [952, 592]], us));
const usShapes = collect(us.features, usPath, () => 1);

// Alaska and Hawaii are drawn in boxes off their true places. Say so on the map.
const insets = ['02', '15'].map((id) => {
  const [x, y, w, h] = usShapes[id].b;
  return [round(x - 6), round(y - 6), round(w + 12), round(h + 12)];
});

const worldTopo = JSON.parse(
  readFileSync(resolve(root, 'node_modules/world-atlas/countries-110m.json'), 'utf8'),
);
const worldAll = recognizedBorders(worldTopo);
const land = {
  type: 'FeatureCollection',
  features: worldAll.filter((feat) => String(feat.id) !== '010'),
};
const worldProjection = geoNaturalEarth1().fitExtent([[8, 8], [952, 492]], land);
const worldPath = geoPath(worldProjection);
const worldShapes = collect(
  land.features,
  worldPath,
  (id) => (quizGeo.world.has(id) ? 1 : 0),
);

// Russia's far east crosses the date line; its silhouette keeps the main piece.
{
  const russia = land.features.find((feat) => keyOf(feat) === '643');
  const clipped = geoNaturalEarth1()
    .fitExtent([[8, 8], [952, 492]], land)
    .clipExtent([[300, 0], [960, 500]]);
  const clippedPath = geoPath(clipped).digits(1);
  worldShapes['643'].q = clippedPath(russia);
  worldShapes['643'].qb = boxOf(russia, clippedPath);
}

// Small quiz countries: a finer outline for the silhouette, the same map outline.
const fineTopo = JSON.parse(
  readFileSync(resolve(root, 'node_modules/world-atlas/countries-50m.json'), 'utf8'),
);
const fine = feature(fineTopo, fineTopo.objects.countries).features;
const finer = [];
for (const id of quizGeo.world) {
  const shape = worldShapes[id];
  const box = shape.qb || shape.b;
  if (Math.max(box[2], box[3]) >= SMALL && !QUIZ_RULES[id]?.fine) continue;
  const feat = fine.find((item) => String(item.id) === id);
  if (!feat) continue;
  const quiz = quizFeature(feat, worldPath, id);
  const side = Math.max(box[2], box[3]);
  const fineShape = simplePath(quiz.feature, worldProjection, {
    tol: side / 320,
    digits: side < 18 ? 2 : 1,
    minArea: side * side * 0.0004,
  });
  if (!fineShape) continue;
  shape.q = fineShape.d;
  shape.qb = fineShape.b;
  finer.push(id);
}

// Continents, on their own map that also holds Antarctica.
const EUROPE = new Set(
  '578 752 112 804 616 040 348 498 642 440 428 233 276 100 300 008 191 756 442 056 528 620 724 372 380 208 826 352 705 246 703 203 070 807 688 499 250 x-kosovo'.split(' '),
);
const AFRICA = new Set(
  '834 732 180 706 404 729 148 710 426 716 072 516 686 466 478 204 562 566 120 768 288 384 324 624 430 694 854 140 178 266 226 894 454 508 748 024 108 450 270 788 012 504 818 434 231 262 232 800 646 728 x-somaliland'.split(' '),
);
const NAMERICA = new Set('124 840 332 214 044 304 484 591 188 558 340 222 320 084 630 388 192 780'.split(' '));
const SAMERICA = new Set('032 152 238 858 076 068 604 170 862 328 740 218 600'.split(' '));
const OCEANIA = new Set('242 598 548 540 090 554 036'.split(' '));

/** Which continent a piece of a country lies on (by the piece's centre). */
function continentOf(key, [lon, lat]) {
  if (key === '010') return 'antarctica';
  if (key === '260') return null;
  // Russia's mainland is cut at the Urals below; its islands go by longitude.
  if (key === '643') return lon > 20 && lon < 60 ? 'europe' : lon > 0 ? 'asia' : null;
  if (key === '250' && lon < -30) return 'samerica';
  // The far Aleutians and a sliver of Fiji cross the date line, and Hawaii
  // sits far out in the Pacific: none of them belong in a continent's outline.
  if (key === '840' && (lon > 0 || (lon < -150 && lat < 30))) return null;
  if (key === '242' && lon < 0) return null;
  if (EUROPE.has(key)) return 'europe';
  if (AFRICA.has(key)) return 'africa';
  if (NAMERICA.has(key)) return 'namerica';
  if (SAMERICA.has(key)) return 'samerica';
  if (OCEANIA.has(key)) return 'oceania';
  return 'asia';
}

const globe = { type: 'FeatureCollection', features: worldAll };
const continentProjection = geoNaturalEarth1().fitExtent([[8, 8], [952, 492]], globe);
const continentPath = geoPath(continentProjection);
const [xUral] = continentProjection([60, 58]);
// Pieces of countries go to continents as topology polygons, so merging
// them dissolves the borders inside each continent.
const groups = { africa: [], asia: [], europe: [], namerica: [], samerica: [], oceania: [], antarctica: [] };
let russiaMain = null;
for (const geom of worldTopo.objects.countries.geometries) {
  const key = keyOf(geom);
  const polys = geom.type === 'Polygon' ? [geom.arcs] : geom.type === 'MultiPolygon' ? geom.arcs : [];
  const parts = polys.map((arcs) => ({ type: 'Polygon', arcs }));
  let biggest = null;
  if (key === '643') {
    const areaOf = (part) => continentPath.area(feature(worldTopo, part));
    biggest = parts.reduce((a, b) => (areaOf(b) > areaOf(a) ? b : a));
    russiaMain = feature(worldTopo, biggest);
  }
  for (const part of parts) {
    if (part === biggest) continue;
    const group = continentOf(key, geoCentroid(feature(worldTopo, part)));
    if (group) groups[group].push(part);
  }
}

/** Europe and Asia each take their side of Russia's mainland: a straight cut on this map. */
function withRussia(key) {
  if (key !== 'europe' && key !== 'asia') return null;
  return geoNaturalEarth1()
    .fitExtent([[8, 8], [952, 492]], globe)
    .clipExtent(key === 'europe' ? [[0, 0], [xUral, 500]] : [[xUral, 0], [960, 500]]);
}

const TOLERANCE = { europe: 0.12, oceania: 0.12 };
const continentShapes = {};
for (const [key, parts] of Object.entries(groups)) {
  const multi = { type: 'Feature', id: key, properties: {}, geometry: merge(worldTopo, parts) };
  const opts = { tol: TOLERANCE[key] ?? 0.3, digits: key === 'europe' ? 1 : 0, minArea: 0.4 };
  const main = simplePath(multi, continentProjection, opts);
  const side = withRussia(key);
  const extra = side ? simplePath(russiaMain, side, opts) : null;
  const d = main.d + (extra?.d || '');
  const box = extra
    ? (() => {
      const x0 = Math.min(main.b[0], extra.b[0]);
      const y0 = Math.min(main.b[1], extra.b[1]);
      const x1 = Math.max(main.b[0] + main.b[2], extra.b[0] + extra.b[2]);
      const y1 = Math.max(main.b[1] + main.b[3], extra.b[1] + extra.b[3]);
      return [round(x0), round(y0), round(x1 - x0), round(y1 - y0)];
    })()
    : main.b;
  const shape = { d, b: box };
  if (key === 'antarctica') {
    // Seen from above the South Pole, as a round silhouette of its own.
    const polar = geoAzimuthalEqualArea().rotate([0, 90]).fitExtent([[0, 0], [400, 400]], multi);
    const round0 = simplePath(multi, polar, { tol: 0.8, digits: 0, minArea: 4 });
    shape.p = round0.d;
    shape.pb = round0.b;
  }
  continentShapes[key] = shape;
}

for (const place of PLACES) {
  const shapes = { us: usShapes, world: worldShapes, continents: continentShapes }[place.map];
  if (!shapes?.[place.geo]) {
    throw new Error(`Missing geometry for ${place.id} (${place.geo})`);
  }
}

function fitOf(projection) {
  const [tx, ty] = projection.translate();
  return { k: projection.scale(), tx, ty };
}

const atlas = {
  credit:
    'State shapes: U.S. Census Bureau via us-atlas. Country shapes: Natural Earth via world-atlas. Both public domain.',
  us: { vb: [0, 0, 960, 600], insets, shapes: usShapes },
  world: { vb: [0, 0, 960, 500], fit: fitOf(worldProjection), shapes: worldShapes },
  continents: { vb: [0, 0, 960, 500], fit: fitOf(continentProjection), shapes: continentShapes },
};

writeFileSync(outPath, JSON.stringify(atlas));
const bytes = Buffer.byteLength(JSON.stringify(atlas));
const size = (shapes) => (Buffer.byteLength(JSON.stringify(shapes)) / 1024).toFixed(1);
console.log(
  `wrote ${outPath} ${(bytes / 1024).toFixed(1)}kb  states ${Object.keys(usShapes).length} (${size(usShapes)}kb)  countries ${Object.keys(worldShapes).length} (${size(worldShapes)}kb)  continents ${Object.keys(continentShapes).length} (${size(continentShapes)}kb)`,
);
console.log(`finer silhouettes: ${finer.join(' ')}`);

for (const place of PLACES) {
  const shape = { us: usShapes, world: worldShapes, continents: continentShapes }[place.map][place.geo];
  const box = shape.pb || shape.qb || shape.b;
  const trimmed = shape.p ? ' polar' : shape.q ? ' trimmed' : '';
  console.log(
    `${place.id.padEnd(10)} ${place.geo.padEnd(10)} ${box.map((n) => String(n).padStart(7)).join(' ')}${trimmed}`,
  );
}

// ---- globe.json: Natural Earth 110m land as [lon, lat] rings, simplified (Douglas-Peucker, 0.4 degree), one decimal.
function douglasPeucker(points, tol) {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points[points.length - 1];
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy) || 1e-9;
  let max = 0;
  let at = 0;
  for (let i = 1; i < points.length - 1; i += 1) {
    const d = Math.abs(dy * points[i][0] - dx * points[i][1] + bx * ay - by * ax) / len;
    if (d > max) { max = d; at = i; }
  }
  if (max <= tol) return [points[0], points[points.length - 1]];
  return [...douglasPeucker(points.slice(0, at + 1), tol).slice(0, -1), ...douglasPeucker(points.slice(at), tol)];
}
/** A closed ring: split at the point farthest from the start so Douglas-Peucker has a real baseline. */
function simplifyLonLatRing(ring, tol) {
  let k = 1;
  let far = 0;
  for (let i = 1; i < ring.length - 1; i += 1) {
    const d = Math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1]);
    if (d > far) { far = d; k = i; }
  }
  return [...douglasPeucker(ring.slice(0, k + 1), tol).slice(0, -1), ...douglasPeucker(ring.slice(k), tol)];
}
const landTopo = JSON.parse(readFileSync(resolve(root, 'node_modules/world-atlas/land-110m.json'), 'utf8'));
const landFeature = feature(landTopo, landTopo.objects.land);
const rings = [];
for (const poly of landFeature.type === 'FeatureCollection' ? landFeature.features.flatMap((f) => f.geometry.coordinates) : landFeature.geometry.type === 'MultiPolygon' ? landFeature.geometry.coordinates : [landFeature.geometry.coordinates]) {
  const ring = simplifyLonLatRing(poly[0], 0.4).map(([lo, la]) => [Math.round(lo * 10) / 10, Math.round(la * 10) / 10]);
  if (ring.length >= 4) rings.push(ring);
}
writeFileSync(resolve(root, 'src/games/shape-of-the-world/data/globe.json'), JSON.stringify({ land: rings }));
console.log(`wrote globe.json ${rings.length} rings`);

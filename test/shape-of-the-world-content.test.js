import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { quizShape, silhouetteFrame, washesFor } from '../src/games/shape-of-the-world/map-view.js';
import {
  CHAPTERS,
  FAMILIES,
  JOURNEYS,
  PLACE,
  PLACES,
  RAW_COUNT,
  TWIN_OF,
} from '../src/games/shape-of-the-world/places.js';

const atlas = JSON.parse(
  readFileSync(new URL('../src/games/shape-of-the-world/data/atlas.json', import.meta.url), 'utf8'),
);

/** The places from before journeys. Saved stamps use these ids, so they must never change. */
const LEGACY_IDS = [
  'TX', 'FL', 'CA', 'AK', 'MI', 'HI', 'LA', 'ME', 'NY', 'WA', 'ID', 'OK', 'MD', 'MN', 'NV', 'WV',
  'MA', 'OR', 'CO', 'WY', 'ND', 'SD', 'KS', 'NE', 'AZ', 'NM', 'TN', 'KY', 'AL', 'MS', 'VT', 'NH',
  'AU', 'BR', 'IT', 'JP', 'GB', 'IN', 'CAN', 'MG', 'MX', 'EG', 'CN', 'FR', 'ZA', 'NZ', 'NO', 'CL',
  'IS', 'AR', 'SE', 'BE', 'NL', 'SK', 'CZ', 'UY', 'PY',
];

const STATE_CODES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA', 'KS', 'KY',
  'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM', 'NY', 'NC', 'ND',
  'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA', 'WV', 'WI', 'WY',
];

test('every place id is unique across all maps, and the old ids stay put', () => {
  assert.equal(LEGACY_IDS.length, 57);
  assert.equal(PLACES.length, RAW_COUNT, 'a duplicate id would silently replace a place');
  for (const id of LEGACY_IDS) assert.ok(PLACE[id], id);
  assert.equal(PLACE.CA.name, 'California');
  assert.equal(PLACE.CAN.name, 'Canada');
  assert.equal(PLACE.IN.name, 'India');
  assert.equal(PLACE['IN-US'].name, 'Indiana');
  assert.equal(PLACE.AR.name, 'Argentina');
  assert.equal(PLACE['AR-US'].name, 'Arkansas');
  assert.equal(PLACE.US, undefined, 'the map key is "us"; the country is USA');
  assert.equal(PLACE.USA.name, 'United States');
  for (const [id, name] of [['DEU', 'Germany'], ['MNG', 'Mongolia'], ['COL', 'Colombia'], ['PAN', 'Panama'], ['IDN', 'Indonesia']]) {
    assert.equal(PLACE[id].name, name);
  }
  // A world place never takes a state's postal code.
  for (const place of PLACES) {
    if (place.map === 'world') assert.ok(!STATE_CODES.includes(place.id) || LEGACY_IDS.includes(place.id), place.id);
  }
  const states = PLACES.filter((place) => place.map === 'us');
  assert.equal(states.length, 50);
  assert.equal(new Set(states.map((place) => place.geo)).size, 50);
  assert.ok(PLACES.length >= 105 && PLACES.length <= 125, `${PLACES.length} places`);
});

test('facts are short, kind sentences, and every place has a clue', () => {
  for (const place of PLACES) {
    assert.ok(place.fact.endsWith('.'), place.id);
    const words = place.fact.split(/\s+/).length;
    assert.ok(words <= 16, `${place.id} fact has ${words} words`);
    assert.ok(place.clue && place.clue.endsWith('.'), place.id);
    assert.ok(place.clue.split(/\s+/).length <= 16, place.id);
    assert.ok(!place.clue.toLowerCase().includes(place.name.toLowerCase()), `${place.id} clue names it`);
    assert.doesNotMatch(place.fact, /\b(war|disputed|claims?|conflict)\b/i, place.id);
  }
  assert.match(PLACE.GL.fact, /part of the Kingdom of Denmark/);
  assert.match(PLACE.AK.fact, /box/);
  assert.match(PLACE.HI.fact, /box/);
});

test('twins come in pairs from look-alike families of their own', () => {
  assert.equal(Object.keys(TWIN_OF).length, 36);
  for (const [id, twin] of Object.entries(TWIN_OF)) {
    assert.equal(TWIN_OF[twin], id);
    assert.equal(PLACE[id].map, PLACE[twin].map);
    const family = FAMILIES.find((list) => list.includes(id));
    assert.ok(family.includes(twin), id);
  }
  assert.equal(new Set(FAMILIES.flat()).size, FAMILIES.flat().length, 'a place sits in one family');
  assert.deepEqual(FAMILIES[1], ['IT', 'CL', 'NO', 'SE']);
  assert.deepEqual(FAMILIES[0], ['CO', 'WY', 'ND', 'SD', 'KS', 'NE', 'AZ', 'NM']);
});

test('the atlas has every shape, no holes, and stays small', () => {
  const bytes = Buffer.byteLength(JSON.stringify(atlas));
  assert.ok(bytes < 400_000, `atlas is ${bytes} bytes`);
  assert.equal(atlas.world.shapes.undefined, undefined);
  for (const key of ['x-somaliland', 'x-n-cyprus', 'x-kosovo']) assert.ok(atlas.world.shapes[key], key);
  for (const place of PLACES) {
    const entry = atlas[place.map]?.shapes[place.geo];
    assert.ok(entry, place.id);
    const shape = quizShape(entry);
    assert.match(shape.d, /^M/, place.id);
    assert.doesNotMatch(shape.d, /NaN|undefined/, place.id);
    assert.ok(shape.b[2] > 1 && shape.b[3] > 1, place.id);
    const [, , sw, sh] = silhouetteFrame(shape.b);
    assert.ok(Math.abs(sw - sh) < 0.01);
    // A silhouette never shrinks to a speck in its own box.
    const [, , hw, hh] = shape.homeB;
    assert.ok(Math.max(hw, hh) > 3, place.id);
  }
  assert.equal(Object.keys(atlas.continents.shapes).length, 7);
  assert.ok(quizShape(atlas.continents.shapes.antarctica).own);
  const [, , worldW, worldH] = atlas.continents.vb;
  const europe = atlas.continents.shapes.europe.b;
  assert.ok(europe[2] * europe[3] < worldW * worldH * 0.08, 'Europe keeps to Europe');
  const oceania = atlas.continents.shapes.oceania.b;
  assert.ok(oceania[0] > worldW * 0.6, 'Oceania sits on the right');
  assert.equal(atlas.us.insets.length, 2);
});

test('silhouettes keep their shape: small places, islands and trims', () => {
  const box = (geo) => quizShape(atlas.world.shapes[geo]).b;
  const norway = box('578');
  assert.ok(norway[3] < 40, 'Norway drops Svalbard');
  const russia = box('643');
  assert.ok(russia[2] < 400, 'Russia keeps its main piece');
  // Tiny countries come from the finer outlines.
  for (const geo of ['056', '528', '144', '646', '768']) {
    const entry = atlas.world.shapes[geo];
    assert.ok(entry.q.length > entry.d.length, geo);
  }
  // Crimea is drawn with Ukraine.
  const ukraine = atlas.world.shapes['804'];
  assert.ok(ukraine.b[3] > 20, 'Ukraine reaches the Black Sea coast of Crimea');
});

test('map washes differ between touching neighbours', () => {
  const washes = washesFor(atlas.us);
  assert.notEqual(washes['08'], washes['56']);
  assert.notEqual(washes['20'], washes['31']);
  assert.notEqual(washes['50'], washes['33']);
  assert.equal(washesFor(atlas.us), washes);
});

test('chapters and journeys agree', () => {
  for (const chapter of CHAPTERS) {
    const fromJourneys = new Set(JOURNEYS.filter((j) => j.chapter === chapter.id).flatMap((j) => j.placeIds));
    assert.deepEqual(new Set(chapter.placeIds), fromJourneys);
    assert.ok(chapter.scene && chapter.time, chapter.id);
  }
});

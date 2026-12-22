import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { games } from '../src/games/registry.js';
import { frameFor, quizShape, renderMap, silhouetteFrame } from '../src/games/shape-of-the-world/map-view.js';
import {
  CHAPTERS,
  FAMILIES,
  PLACE,
  PLACES,
  STAMPS_TO_OPEN,
  TWIN_OF,
  chapterById,
  familyOf,
  placesIn,
} from '../src/games/shape-of-the-world/places.js';
import {
  applyAnswer,
  chapterStampCount,
  emptyProgress,
  loadProgress,
  sanitizeProgress,
  saveProgress,
} from '../src/games/shape-of-the-world/progress.js';
import { buildQuestion, pickPlace, placeWeight } from '../src/games/shape-of-the-world/questions.js';
import { createSpeech, spokenLine } from '../src/games/shape-of-the-world/speech.js';

const atlas = JSON.parse(
  readFileSync(new URL('../src/games/shape-of-the-world/data/atlas.json', import.meta.url), 'utf8'),
);
const gameSource = readFileSync(
  new URL('../src/games/shape-of-the-world/game.js', import.meta.url),
  'utf8',
);

function rng(seed) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function memory() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

function boxInside(frame, box) {
  const [fx, fy, fw, fh] = frame;
  const [x, y, w, h] = box;
  return x >= fx - 1 && y >= fy - 1 && x + w <= fx + fw + 1 && y + h <= fy + fh + 1;
}

test('the hub lists Shape of the World once, and its maps load on their own', () => {
  const hits = games.filter((game) => game.id === 'shape-of-the-world');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].name, 'World');
  assert.match(String(hits[0].load), /shape-of-the-world\/game\.js/);
  // The atlas loads as its own file after the game opens, so a failed load can be tried again.
  assert.match(gameSource, /new URL\('\.\/data\/atlas\.json', import\.meta\.url\)/);
  assert.match(gameSource, /fetch\(ATLAS_URL\)/);
  assert.doesNotMatch(gameSource, /import atlas from ['"]\.\/data\/atlas\.json['"]/);
  assert.doesNotMatch(gameSource, /from ['"]\.\/data\/atlas\.json['"]/);
});

test('chapters open in order and start with the distinctive shapes', () => {
  // Continents comes first and the Grand Tour last (changed with journeys).
  assert.deepEqual(CHAPTERS.map((chapter) => chapter.id), ['continents', 'states', 'countries', 'twins', 'tour']);
  assert.deepEqual(placesIn('states').slice(0, 5).map((place) => place.name), [
    'Texas',
    'Florida',
    'California',
    'Alaska',
    'Michigan',
  ]);
  assert.deepEqual(placesIn('countries').slice(0, 4).map((place) => place.id), ['AU', 'BR', 'IT', 'JP']);
  assert.deepEqual(placesIn('twins').slice(0, 4).map((place) => place.id), ['IT', 'CL', 'CO', 'WY']);
  assert.equal(PLACE.CA.name, 'California');
  assert.equal(PLACE.CA.map, 'us');
  assert.equal(PLACE.CAN.name, 'Canada');
  for (const place of PLACES) {
    assert.ok(place.name && place.fact && place.geo && place.map);
    assert.equal(PLACE[place.id], place);
  }
});

test('every tricky twin has a look-alike on the same map', () => {
  for (const [id, twin] of Object.entries(TWIN_OF)) {
    assert.equal(TWIN_OF[twin], id);
    assert.equal(PLACE[id].map, PLACE[twin].map);
    assert.ok(placesIn('twins').some((place) => place.id === id));
    assert.ok(familyOf(id).includes(twin));
  }
  for (const family of FAMILIES) {
    for (const id of family) assert.ok(PLACE[id], id);
  }
});

test('every question keeps the right name among four choices', () => {
  for (const chapter of CHAPTERS) {
    const pool = placesIn(chapter.id);
    for (const place of pool) {
      for (let seed = 1; seed <= 12; seed += 1) {
        const question = buildQuestion(place, pool, rng(seed + place.id.length), {
          twins: chapter.id === 'twins',
        });
        assert.equal(question.optionIds.length, 4, place.id);
        assert.equal(new Set(question.optionIds).size, 4, place.id);
        assert.ok(question.optionIds.includes(place.id), place.id);
        for (const id of question.optionIds) {
          assert.equal(PLACE[id].map, place.map, id);
          assert.ok(pool.some((item) => item.id === id), id);
        }
        if (chapter.id === 'twins') {
          assert.ok(question.optionIds.includes(TWIN_OF[place.id]), `${place.id} twin`);
        }
      }
    }
  }
});

test('tricky-twin distractors stay in the look-alike family', () => {
  const rectangles = ['CO', 'WY', 'ND', 'SD', 'KS', 'NE', 'AZ', 'NM'];
  const longs = ['IT', 'CL', 'NO', 'SE'];
  for (let seed = 1; seed <= 20; seed += 1) {
    const colorado = buildQuestion(PLACE.CO, placesIn('twins'), rng(seed), { twins: true });
    assert.ok(colorado.optionIds.includes('WY'));
    for (const id of colorado.optionIds) assert.ok(rectangles.includes(id), id);

    const italy = buildQuestion(PLACE.IT, placesIn('twins'), rng(seed + 40), { twins: true });
    assert.deepEqual([...italy.optionIds].sort(), [...longs].sort());
  }
});

test('a missed place comes back more often than a new one', () => {
  const places = placesIn('states');
  const chapter = chapterById('states');
  let progress = emptyProgress();
  progress = applyAnswer(progress, 'TX', 'FL').progress;
  assert.equal(progress.stamps.includes('TX'), false);
  assert.equal(progress.misses.TX, 1);
  assert.ok(
    placeWeight(PLACE.TX, progress, places, chapter) >
      placeWeight(PLACE.FL, progress, places, chapter),
  );

  const random = rng(7);
  let texas = 0;
  let florida = 0;
  let later = 0;
  for (let i = 0; i < 400; i += 1) {
    const picked = pickPlace(places, progress, random, { chapter });
    if (picked.id === 'TX') texas += 1;
    if (picked.id === 'FL') florida += 1;
    if (picked.id === 'NY') later += 1;
  }
  assert.ok(texas > florida * 1.3, `texas ${texas} florida ${florida}`);
  assert.ok(later < 20, `later ${later}`);

  const fresh = rng(3);
  let first = 0;
  let lastStarter = 0;
  let side = 0;
  for (let i = 0; i < 500; i += 1) {
    const picked = pickPlace(places, emptyProgress(), fresh, { chapter });
    if (picked.id === 'TX') first += 1;
    if (picked.id === 'ME') lastStarter += 1;
    if (picked.id === 'OR') side += 1;
  }
  assert.ok(first > lastStarter, `texas ${first} maine ${lastStarter}`);
  assert.ok(lastStarter > side, `maine ${lastStarter} oregon ${side}`);
});

test('stamps and misses are saved, and chapters unlock in order', () => {
  let progress = emptyProgress();
  assert.deepEqual(progress.unlocked, ['continents', 'states']);
  progress = applyAnswer(progress, 'TX', 'TX').progress;
  assert.deepEqual(progress.stamps, ['TX']);
  assert.equal(applyAnswer(progress, 'TX', 'TX').newStamp, false);

  for (const id of placesIn('states').slice(0, STAMPS_TO_OPEN - 1).map((place) => place.id)) {
    if (!progress.stamps.includes(id)) progress = applyAnswer(progress, id, id).progress;
  }
  assert.equal(chapterStampCount(progress, 'states'), STAMPS_TO_OPEN - 1);
  assert.deepEqual(progress.unlocked, ['continents', 'states']);
  const nextState = placesIn('states')[STAMPS_TO_OPEN - 1].id;
  const opening = applyAnswer(progress, nextState, nextState);
  progress = opening.progress;
  assert.deepEqual(progress.unlocked, ['continents', 'states', 'countries']);
  assert.deepEqual(opening.opened, ['countries']);

  for (const id of placesIn('countries').slice(0, STAMPS_TO_OPEN).map((place) => place.id)) {
    progress = applyAnswer(progress, id, id).progress;
  }
  assert.deepEqual(progress.unlocked, ['continents', 'states', 'countries', 'twins']);

  const missed = applyAnswer(emptyProgress(), 'FL', 'TX');
  assert.equal(missed.correct, false);
  assert.equal(missed.newStamp, false);
  assert.deepEqual(missed.progress.stamps, []);
  assert.equal(missed.progress.misses.FL, 1);
  assert.deepEqual(missed.progress.unlocked, ['continents', 'states']);
});

test('saved progress ignores junk and keeps a real passport', () => {
  const clean = sanitizeProgress({
    stamps: ['TX', 'nope', 'TX', 4, 'CAN'],
    misses: { FL: 2.9, ZZ: 5, CA: -3, NY: 'lots' },
    seen: ['HI', 'nope'],
    unlocked: ['twins', 'countries', 'mars'],
    extra: true,
  });
  assert.deepEqual(clean.stamps, ['TX', 'CAN']);
  assert.deepEqual(clean.misses, { FL: 2 });
  assert.ok(clean.seen.includes('HI'));
  assert.ok(clean.seen.includes('TX'));
  assert.deepEqual(clean.unlocked, ['continents', 'states', 'countries', 'twins']);
  assert.deepEqual(sanitizeProgress(null).unlocked, ['continents', 'states']);

  const store = memory();
  saveProgress(clean, store);
  store.setItem('sparkle-games:shape-of-the-world', '{');
  assert.deepEqual(loadProgress(store).stamps, []);
  saveProgress(clean, store);
  assert.deepEqual(loadProgress(store).stamps, ['TX', 'CAN']);
});

test('map geometry covers every place and keeps distant scraps off the card', () => {
  assert.ok(atlas.credit.includes('Natural Earth'));
  assert.ok(atlas.credit.includes('Census'));
  const bytes = Buffer.byteLength(JSON.stringify(atlas));
  assert.ok(bytes < 400_000, `atlas is ${bytes} bytes`);

  for (const place of PLACES) {
    const entry = atlas[place.map].shapes[place.geo];
    assert.ok(entry, place.id);
    const shape = quizShape(entry);
    assert.match(shape.d, /^M/);
    assert.ok(shape.b[2] > 1 && shape.b[3] > 1, place.id);
    const frame = frameFor(shape.homeB, atlas[place.map].vb);
    assert.ok(boxInside(frame, shape.homeB), place.id);
    const [sx, sy, sw, sh] = silhouetteFrame(shape.b);
    assert.ok(Math.abs(sw - sh) < 0.01);
    assert.ok(boxInside([sx, sy, sw, sh], shape.b), place.id);
  }

  const france = quizShape(atlas.world.shapes['250']).b;
  const [, , worldW, worldH] = atlas.world.vb;
  assert.ok(france[2] * france[3] < worldW * worldH * 0.02, 'France should stay in Europe');
  const italy = quizShape(atlas.world.shapes['380']).b;
  assert.ok(italy[3] >= italy[2] * 0.9, 'Italy should read as a tall boot');
  const chile = quizShape(atlas.world.shapes['152']).b;
  assert.ok(chile[3] > chile[2] * 2, 'Chile should be a long strip');
  const colorado = quizShape(atlas.us.shapes['08']).b;
  const ratio = colorado[2] / colorado[3];
  assert.ok(ratio > 0.7 && ratio < 1.6, `Colorado ratio ${ratio}`);
  const wyoming = quizShape(atlas.us.shapes['56']).b;
  const wyomingRatio = wyoming[2] / wyoming[3];
  assert.ok(wyomingRatio > 0.7 && wyomingRatio < 1.6);
  assert.ok((quizShape(atlas.us.shapes['15']).d.match(/M/g) || []).length >= 4);
  assert.ok(atlas.us.shapes['02'].q, 'Alaska silhouette should drop the far chain');
  assert.equal(PLACE.CA.geo, '06');
  assert.ok(atlas.us.shapes['06']);
});

test('the reveal frame shows a small place up close and a big one in the whole map', () => {
  const view = [0, 0, 960, 600];
  assert.deepEqual(frameFor([100, 100, 240, 200], view), view);
  const close = frameFor([400, 200, 20, 16], view);
  assert.ok(close[2] < view[2] && close[3] < view[3]);
  assert.ok(boxInside(close, [400, 200, 20, 16]));
  const svg = renderMap(
    {
      vb: view,
      shapes: {
        1: { d: 'M0 0 L10 0 L10 10 Z', b: [0, 0, 10, 10] },
        2: { d: 'M20 0 L30 0 L30 10 Z', b: [20, 0, 10, 10] },
      },
    },
    '2',
    close,
    'Wyoming on the map',
  );
  assert.equal((svg.match(/class="is-on"/g) || []).length, 1);
  assert.match(svg, /data-geo="2"/);
  assert.match(svg, /Wyoming on the map/);
});

test('speech reads the tapped name and, on a miss, the right one too', async () => {
  assert.equal(spokenLine(PLACE.TX, PLACE.TX, true), 'Texas.');
  assert.match(spokenLine(PLACE.TX, PLACE.FL, false), /^Florida\. This shape is Texas\./);

  // No audio and no speech engine here: every call is safe and says nothing.
  const speech = createSpeech(null);
  assert.deepEqual(await speech.speak('Texas'), { how: 'none', done: false });
  speech.prepare(['Texas.']);
  speech.cancel();
  speech.destroy();
  assert.deepEqual(await speech.speak('Texas'), { how: 'none', done: false });
});

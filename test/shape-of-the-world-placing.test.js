import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { flightTransform, flyPoint } from '../src/games/shape-of-the-world/flight.js';
import { JOURNEYS, startJourney } from '../src/games/shape-of-the-world/journeys.js';
import { quizShape } from '../src/games/shape-of-the-world/map-view.js';
import { PLACE, TWIN_OF } from '../src/games/shape-of-the-world/places.js';
import {
  PLACE_MIN_PX,
  avoidFor,
  directionWords,
  judgeTap,
  placeFrame,
  regionFrame,
  screenSize,
} from '../src/games/shape-of-the-world/placing.js';
import { buildQuestion, fadeOption } from '../src/games/shape-of-the-world/questions.js';
import { findLine, placeMissLine, promptLine } from '../src/games/shape-of-the-world/speech.js';

const atlas = JSON.parse(
  readFileSync(new URL('../src/games/shape-of-the-world/data/atlas.json', import.meta.url), 'utf8'),
);

function rng(seed) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

function inside(frame, [x, y, w, h]) {
  const [fx, fy, fw, fh] = frame;
  return x >= fx - 0.2 && y >= fy - 0.2 && x + w <= fx + fw + 0.2 && y + h <= fy + fh + 0.2;
}

test('a tap on the place, or on the sea right beside it, finds it', () => {
  const target = { geo: '12', box: [100, 100, 40, 60] };
  assert.equal(judgeTap({ point: [120, 130], tappedGeo: '12', target, slop: 5 }), 'hit');
  assert.equal(judgeTap({ point: [98, 130], tappedGeo: null, target, slop: 5 }), 'hit');
  assert.equal(judgeTap({ point: [90, 130], tappedGeo: null, target, slop: 5 }), 'miss');
  assert.equal(judgeTap({ point: [120, 130], tappedGeo: '13', target, slop: 5 }), 'miss');
  const tiny = { geo: '44', box: [200, 200, 4, 5] };
  assert.equal(judgeTap({ point: [206, 202], tappedGeo: '09', target: tiny, slop: 4 }), 'hit');
  assert.equal(judgeTap({ point: [212, 202], tappedGeo: '09', target: tiny, slop: 4 }), 'miss');
});

test('compass words cover all eight ways, with y growing down', () => {
  const from = [0, 0];
  const cases = [
    [[10, 0], 'east'], [[10, 10], 'south-east'], [[0, 10], 'south'], [[-10, 10], 'south-west'],
    [[-10, 0], 'west'], [[-10, -10], 'north-west'], [[0, -10], 'north'], [[10, -10], 'north-east'],
    [[10, 1], 'east'], [[1, -10], 'north'],
  ];
  for (const [to, word] of cases) assert.equal(directionWords(from, to), word, String(to));
  assert.equal(directionWords(from, [1, 1], 3), 'close by');
});

test('a region frame holds every box, keeps the stage aspect, and stays on the map', () => {
  const vb = [0, 0, 960, 600];
  const boxes = [[700, 100, 40, 30], [760, 200, 20, 50], [720, 260, 10, 10]];
  for (const aspect of [1.1, 0.8, 1.6]) {
    const frame = regionFrame(boxes, vb, { aspect });
    for (const box of boxes) assert.ok(inside(frame, box));
    assert.ok(Math.abs(frame[2] / frame[3] - aspect) < 0.02, `aspect ${aspect}`);
    assert.ok(inside(vb, frame));
  }
  const all = regionFrame([[0, 0, 960, 600]], vb, { aspect: 1.1 });
  assert.ok(Math.abs(all[2] / all[3] - 1.1) < 0.02);
});

test('no "put it on the map" question frames its place smaller than 16 px', () => {
  for (const journey of JOURNEYS) {
    const run = startJourney(journey, rng(3));
    for (const step of run.steps) {
      if (step.kind !== 'place') continue;
      const place = PLACE[step.placeId];
      const map = atlas[place.map];
      const boxes = journey.placeIds
        .map((id) => PLACE[id])
        .filter((item) => item.map === place.map)
        .map((item) => quizShape(map.shapes[item.geo]).homeB);
      const target = quizShape(map.shapes[place.geo]).homeB;
      for (const aspect of [590 / 520, 700 / 420, 720 / 560]) {
        for (let seed = 1; seed <= 4; seed += 1) {
          const frame = placeFrame({ target, boxes, vb: map.vb, aspect, stageWidth: 590, rng: rng(seed) });
          assert.ok(inside(frame, target), `${journey.id} ${place.id}`);
          assert.ok(screenSize(target, frame, 590) >= 16, `${journey.id} ${place.id} ${screenSize(target, frame, 590)}`);
        }
      }
    }
  }
});

test('the shape flies onto its place: corners land within half a pixel', () => {
  const pairs = [
    [{ x: 100, y: 120, width: 300, height: 290 }, { x: 640, y: 380, width: 60, height: 58 }],
    [{ x: 50, y: 60, width: 200, height: 250 }, { x: 700, y: 180, width: 8, height: 10 }],
    [{ x: 300, y: 300, width: 24, height: 12 }, { x: 20, y: 30, width: 480, height: 240 }],
  ];
  for (const [from, to] of pairs) {
    const t = flightTransform(from, to);
    const a = flyPoint([from.x, from.y], t);
    const b = flyPoint([from.x + from.width, from.y + from.height], t);
    assert.ok(Math.abs(a[0] - to.x) < 0.5 && Math.abs(a[1] - to.y) < 0.5, JSON.stringify(a));
    assert.ok(Math.abs(b[0] - (to.x + to.width)) < 0.5 && Math.abs(b[1] - (to.y + to.height)) < 0.5);
  }
  assert.equal(flightTransform({ x: 0, y: 0, width: 0, height: 0 }, { x: 1, y: 1, width: 2, height: 2 }).s > 0, true);
});

test('the lantern fades a wrong choice, never the answer, and leaves two', () => {
  for (let seed = 1; seed <= 30; seed += 1) {
    const question = buildQuestion(PLACE.CO, [PLACE.CO, PLACE.WY, PLACE.ND, PLACE.TX, PLACE.FL], rng(seed), { twins: true });
    const faded = [];
    for (let i = 0; i < 4; i += 1) {
      const id = fadeOption(question, faded, rng(seed + i));
      if (!id) break;
      assert.notEqual(id, 'CO');
      assert.ok(question.optionIds.includes(id));
      faded.push(id);
    }
    assert.equal(faded.length, 2);
    // Shapes that are not look-alikes go first.
    if (question.optionIds.some((id) => ['TX', 'FL'].includes(id))) assert.ok(!['WY', 'ND'].includes(faded[0]));
  }
});

test('the explorer asks and answers in plain words', () => {
  assert.equal(promptLine('find', PLACE.IT), 'Find Italy!');
  assert.equal(promptLine('place', PLACE.FL), 'Where does Florida go?');
  assert.equal(promptLine('name', PLACE.CO, { twins: true }), 'Which twin is this?');
  assert.match(findLine(PLACE.IT, PLACE.CL, false), /^That one is Chile\. This is Italy\./);
  assert.equal(placeMissLine(PLACE.FL, PLACE.KS, 'south-east'), "That's Kansas. Florida is further south-east.");
  assert.equal(placeMissLine(PLACE.AK, PLACE.WA, 'inset'), "That's Washington. Alaska is in its own box at the bottom.");
});

test('a tap on the look-alike twin is never a right answer', () => {
  const togo = PLACE.TG;
  const benin = PLACE.BJ;
  const box = (place) => quizShape(atlas[place.map].shapes[place.geo]).homeB;
  const target = { geo: togo.geo, box: box(togo) };
  const [x, y, w, h] = target.box;
  // Just east of Togo is Benin: close enough that the neighbour allowance used to forgive it.
  const onBenin = { point: [x + w + 0.3, y + h / 2], tappedGeo: benin.geo, target, slop: Math.max(w, h) };
  assert.equal(judgeTap(onBenin), 'hit');
  assert.equal(judgeTap({ ...onBenin, avoid: avoidFor(togo) }), 'miss');
  assert.deepEqual(avoidFor(togo), [benin.geo]);
  assert.deepEqual(avoidFor(PLACE.TX), []);
  assert.deepEqual(avoidFor(PLACE.JP), [PLACE.NZ.geo]);

  // Every twin, on every twin journey, for one explorer and for two.
  for (const journey of JOURNEYS.filter((item) => item.chapter === 'twins')) {
    for (const players of [1, 2]) {
      const run = startJourney(journey, rng(5), { players });
      for (const step of run.steps) {
        if (step.kind !== 'place') continue;
        const place = PLACE[step.placeId];
        const twin = PLACE[TWIN_OF[place.id]];
        const map = atlas[place.map];
        const boxes = journey.placeIds.map((id) => PLACE[id]).filter((item) => item.map === place.map).map(box);
        for (const aspect of [590 / 520, 700 / 420, 720 / 560]) {
          const frame = placeFrame({ target: box(place), boxes, vb: map.vb, aspect, stageWidth: 590, rng: rng(2) });
          assert.ok(screenSize(box(place), frame, 590) >= PLACE_MIN_PX - 0.5, `${place.id} is big enough to find`);
          const k = frame[2] / 590;
          const [tx, ty, tw, th] = box(twin);
          const judged = judgeTap({
            point: [tx + tw / 2, ty + th / 2],
            tappedGeo: twin.geo,
            target: { geo: place.geo, box: box(place) },
            slop: 28 * k,
            avoid: avoidFor(place),
          });
          assert.equal(judged, 'miss', `${place.id} asked, ${twin.id} tapped`);
        }
      }
    }
  }
  assert.equal(placeMissLine(togo, benin, 'west', { twin: true }), "That's Benin, its twin. Togo is further west.");
});

test('a finger just beside a thin place still finds it, unless it lands on the twin', () => {
  const ribbon = { geo: 'r', box: [100, 100, 6, 40] };
  assert.equal(judgeTap({ point: [109, 120], tappedGeo: 'next-door', target: ribbon, slop: 5 }), 'hit');
  assert.equal(judgeTap({ point: [109, 120], tappedGeo: 'twin', target: ribbon, slop: 5, avoid: ['twin'] }), 'miss');
  assert.equal(judgeTap({ point: [118, 120], tappedGeo: 'next-door', target: ribbon, slop: 5 }), 'miss');
});

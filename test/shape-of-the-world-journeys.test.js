import assert from 'node:assert/strict';
import test from 'node:test';
import {
  JOURNEYS,
  currentStep,
  journeyById,
  journeyOpen,
  journeyPool,
  journeyStatus,
  journeysIn,
  meetAgainJourney,
  nextJourney,
  recordStep,
  runDone,
  runProgress,
  runSummary,
  startJourney,
  turnFor,
} from '../src/games/shape-of-the-world/journeys.js';
import { CHAPTERS, PLACE, TWIN_OF, placesIn } from '../src/games/shape-of-the-world/places.js';
import { completeJourney, emptyProgress } from '../src/games/shape-of-the-world/progress.js';
import { buildQuestion } from '../src/games/shape-of-the-world/questions.js';

function rng(seed) {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

test('twenty-seven journeys of six to eight places, each in its chapter', () => {
  assert.equal(JOURNEYS.length, 27);
  const counts = Object.fromEntries(CHAPTERS.map((chapter) => [chapter.id, journeysIn(chapter.id).length]));
  assert.deepEqual(counts, { continents: 2, states: 8, countries: 8, twins: 6, tour: 3 });
  const ids = new Set();
  for (const journey of JOURNEYS) {
    assert.ok(!ids.has(journey.id), journey.id);
    ids.add(journey.id);
    assert.ok(journey.placeIds.length >= 6 && journey.placeIds.length <= 8, journey.id);
    assert.equal(new Set(journey.placeIds).size, journey.placeIds.length, journey.id);
    assert.equal(journey.kinds.length, journey.placeIds.length, journey.id);
    for (const kind of journey.kinds) assert.ok(['name', 'find', 'place'].includes(kind), journey.id);
    for (const id of journey.placeIds) assert.ok(PLACE[id], `${journey.id} ${id}`);
    assert.ok(journey.name && journey.scene && journey.time, journey.id);
    assert.equal(journeyById(journey.id), journey);
  }
});

test('every state and every country sits in exactly one journey of its chapter', () => {
  for (const chapterId of ['states', 'countries']) {
    const seen = new Map();
    for (const journey of journeysIn(chapterId)) {
      for (const id of journey.placeIds) seen.set(id, (seen.get(id) || 0) + 1);
    }
    for (const place of placesIn(chapterId)) assert.equal(seen.get(place.id), 1, place.id);
  }
  assert.equal(placesIn('states').length, 50);
  assert.equal(placesIn('countries').length, 48);
  assert.equal(placesIn('continents').length, 7);
  assert.equal(placesIn('twins').length, 36);
  for (const place of placesIn('twins')) assert.ok(TWIN_OF[place.id], place.id);
});

test('the first journeys keep the old starter order', () => {
  assert.deepEqual(journeysIn('states')[0].placeIds.slice(0, 5), ['TX', 'FL', 'CA', 'AK', 'MI']);
  assert.deepEqual(journeysIn('countries')[0].placeIds.slice(0, 4), ['AU', 'BR', 'IT', 'JP']);
  assert.deepEqual(journeysIn('twins')[0].placeIds.slice(0, 4), ['IT', 'CL', 'CO', 'WY']);
  const run = startJourney(journeyById('st-famous'), rng(4));
  assert.deepEqual(run.steps.map((step) => step.placeId), ['TX', 'FL', 'CA', 'AK', 'MI', 'HI']);
});

test('every step of every journey builds a fair question', () => {
  for (const journey of JOURNEYS) {
    for (let seed = 1; seed <= 6; seed += 1) {
      const run = startJourney(journey, rng(seed * 31 + journey.id.length));
      for (const step of run.steps) {
        const place = PLACE[step.placeId];
        const pool = journeyPool(journey, place);
        const choices = journey.choices || 4;
        const question = buildQuestion(place, pool, rng(seed), {
          twins: journey.chapter === 'twins',
          choices,
          kind: step.kind,
        });
        assert.equal(question.kind, step.kind);
        if (step.kind === 'place') {
          assert.deepEqual(question.optionIds, [place.id]);
          continue;
        }
        assert.equal(question.optionIds.length, choices, `${journey.id} ${place.id}`);
        assert.equal(new Set(question.optionIds).size, choices);
        assert.ok(question.optionIds.includes(place.id));
        for (const id of question.optionIds) assert.equal(PLACE[id].map, place.map, `${journey.id} ${id}`);
        if (journey.chapter === 'twins') assert.ok(question.optionIds.includes(TWIN_OF[place.id]));
      }
    }
  }
});

test('a missed place comes back once at the end, and every trip ends', () => {
  const journey = journeyById('st-coasts');
  let run = startJourney(journey, rng(9));
  const first = currentStep(run).placeId;
  run = recordStep(run, false);
  assert.equal(run.steps.length, 7);
  assert.equal(run.steps[6].placeId, first);
  assert.equal(run.steps[6].again, true);
  while (!runDone(run)) run = recordStep(run, currentStep(run).placeId !== first);
  assert.deepEqual(runSummary(run, journey).missed, [first]);
  assert.equal(runProgress(run).total, 6);

  for (const trip of JOURNEYS) {
    for (let seed = 1; seed <= 20; seed += 1) {
      const random = rng(seed);
      let steps = 0;
      let r = startJourney(trip, random);
      while (!runDone(r)) {
        r = recordStep(r, random() < 0.4);
        steps += 1;
        assert.ok(steps <= trip.placeIds.length * 2, trip.id);
      }
      const summary = runSummary(r, trip);
      assert.equal(summary.got.length + summary.missed.length, trip.placeIds.length);
    }
  }
});

test('a second try that lands counts as got', () => {
  const journey = journeyById('co-big');
  let run = startJourney(journey, rng(2));
  run = recordStep(run, false);
  let sawAgain = false;
  while (!runDone(run)) {
    if (runProgress(run).again) sawAgain = true;
    run = recordStep(run, true);
  }
  assert.deepEqual(runSummary(run, journey).missed, []);
  assert.equal(sawAgain, true, 'the trail shows "again" during the second try');
  assert.equal(runProgress(run).again, false);
});

test('journeys open two at a time and follow on in order', () => {
  let progress = emptyProgress();
  const states = journeysIn('states');
  assert.deepEqual(states.map((journey) => journeyOpen(progress, journey)), [true, true, false, false, false, false, false, false]);
  assert.equal(journeyOpen(progress, journeysIn('countries')[0]), false);
  assert.equal(journeyOpen(progress, journeysIn('continents')[1]), true);
  progress = completeJourney(progress, 'st-coasts').progress;
  assert.equal(journeyOpen(progress, states[2]), true);
  assert.equal(journeyOpen(progress, states[3]), false);
  assert.equal(nextJourney(progress, states[1]).id, 'st-mountains');
  const done = completeJourney(progress, 'st-famous');
  assert.deepEqual(done.opened, ['countries']);
  assert.equal(done.chapterDone, false);
  progress = done.progress;
  assert.equal(nextJourney(progress, states[0]).id, 'st-mountains');
  assert.equal(journeyStatus(progress, states[0]).done, true);
  assert.equal(journeyOpen(progress, journeysIn('countries')[1]), true);
});

test('finishing a whole chapter is noticed once', () => {
  let progress = emptyProgress();
  let last = null;
  for (const journey of journeysIn('continents')) {
    last = completeJourney(progress, journey.id);
    progress = last.progress;
  }
  assert.equal(last.chapterDone, true);
  assert.equal(completeJourney(progress, 'co-big').chapterDone, false);
});

test('old friends gather up to six missed places from open chapters', () => {
  const progress = emptyProgress();
  assert.equal(meetAgainJourney(progress, rng(1)), null);
  progress.misses = { TX: 3, FL: 1, AK: 2, BR: 5 };
  const trip = meetAgainJourney(progress, rng(1));
  assert.deepEqual(trip.placeIds, ['TX', 'AK', 'FL']);
  progress.misses = { TX: 3, FL: 1, AK: 2, CA: 1, MI: 4, HI: 2, LA: 1, ME: 6 };
  assert.equal(meetAgainJourney(progress, rng(1)).placeIds.length, 6);
  assert.equal(meetAgainJourney(progress, rng(1)).placeIds[0], 'ME');
});

test('two explorers take turns: one names it, the other places it, and roles swap', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map((i) => turnFor(i, 2)), [0, 1, 1, 0, 0, 1, 1, 0]);
  assert.deepEqual([0, 1, 2, 3].map((i) => turnFor(i, 1)), [0, 0, 0, 0]);
  for (const journey of JOURNEYS) {
    const run = startJourney(journey, rng(5), { players: 2 });
    assert.equal(run.players, 2);
    assert.equal(run.steps.length, journey.placeIds.length * 2, journey.id);
    run.steps.forEach((step, index) => {
      assert.equal(step.player, turnFor(index, 2));
      if (index % 2) {
        assert.equal(step.kind, 'place');
        assert.equal(step.placeId, run.steps[index - 1].placeId);
      } else {
        assert.ok(['name', 'find'].includes(step.kind), `${journey.id} ${step.kind}`);
      }
    });
    let trip = run;
    let guard = 0;
    while (!runDone(trip)) {
      trip = recordStep(trip, guard % 3 !== 1);
      guard += 1;
      assert.ok(guard <= journey.placeIds.length * 4, journey.id);
    }
    const again = trip.steps.filter((step) => step.again);
    for (const step of again) assert.equal(typeof step.player, 'number');
  }
  assert.equal(startJourney(journeyById('st-famous'), rng(1)).players, 1);
});

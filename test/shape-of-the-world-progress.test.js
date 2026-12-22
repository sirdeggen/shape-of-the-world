import assert from 'node:assert/strict';
import test from 'node:test';
import { journeyById, journeyOpen, journeyStatus, journeysIn } from '../src/games/shape-of-the-world/journeys.js';
import {
  STORAGE_KEY,
  applyAnswer,
  completeJourney,
  emptyProgress,
  loadProgress,
  myMapFill,
  pagesFor,
  sanitizeProgress,
  saveProgress,
  setPlayers,
} from '../src/games/shape-of-the-world/progress.js';

function memory(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

test('an old save keeps every stamp and finds its finished journeys', () => {
  const old = {
    stamps: ['TX', 'FL', 'CA', 'AK', 'MI', 'HI', 'LA', 'ME', 'IT', 'CO'],
    misses: { NY: 2 },
    seen: ['TX', 'NY'],
    unlocked: ['states', 'countries'],
  };
  const progress = loadProgress(memory({ [STORAGE_KEY]: JSON.stringify(old) }));
  for (const id of old.stamps) assert.ok(progress.stamps.includes(id), id);
  assert.deepEqual(progress.journeys, ['st-famous']);
  assert.deepEqual(progress.got['st-famous'], ['TX', 'FL', 'CA', 'AK', 'MI', 'HI']);
  assert.deepEqual(progress.got['st-coasts'], ['LA', 'ME']);
  assert.deepEqual(progress.got['cn-famous'], ['IT']);
  // Italy was stamped in Countries; the twins chapter was not open yet.
  assert.deepEqual(progress.got['tw-boots'], ['CO']);
  assert.deepEqual(progress.unlocked, ['continents', 'states', 'countries']);
  assert.equal(progress.misses.NY, 2);
  assert.ok(journeyOpen(progress, journeyById('st-coasts')));
  assert.ok(!journeyOpen(progress, journeyById('st-mountains')));
});

test('an old twins player keeps the twin stamps on the twin pages', () => {
  const progress = sanitizeProgress({
    stamps: ['IT', 'CL', 'CO', 'WY', 'ND', 'SD'],
    unlocked: ['states', 'countries', 'twins'],
  });
  assert.ok(progress.journeys.includes('tw-boots'));
  assert.ok(progress.unlocked.includes('twins'));
});

test('a new save is not rebuilt from stamps: the tour stays unplayed', () => {
  const stamps = ['AK', 'CAN', 'GL', 'IS', 'NO', 'SE', 'RU', 'ME'];
  const progress = sanitizeProgress({ stamps, journeys: [], got: {} });
  assert.deepEqual(progress.journeys, []);
  assert.equal(progress.got['tr-north'], undefined);
});

test('saved journeys and pages drop junk and never lose a stamp', () => {
  const progress = sanitizeProgress({
    stamps: ['TX'],
    journeys: ['st-famous', 'mars', 'st-famous', 7],
    got: { 'st-famous': ['FL', 'IT', 'FL', null], nope: ['TX'], 'cn-big': 'CAN' },
    unlocked: 'twins',
  });
  assert.deepEqual(progress.journeys, ['st-famous']);
  assert.deepEqual(progress.got, { 'st-famous': ['FL'] });
  assert.deepEqual(progress.stamps, ['TX', 'FL']);
  assert.deepEqual(progress.unlocked, ['continents', 'states']);

  const store = memory();
  saveProgress(progress, store);
  const back = loadProgress(store);
  assert.deepEqual(back, progress);
});

test('two finished journeys open the next chapter, and the old eight stamps still do', () => {
  let progress = emptyProgress();
  progress = completeJourney(progress, 'st-famous').progress;
  assert.ok(!progress.unlocked.includes('countries'));
  const opened = completeJourney(progress, 'st-sea');
  assert.deepEqual(opened.opened, ['countries']);
  progress = opened.progress;
  progress = completeJourney(progress, 'cn-famous').progress;
  progress = completeJourney(progress, 'cn-big').progress;
  assert.ok(progress.unlocked.includes('twins'));
  assert.ok(!progress.unlocked.includes('tour'));
  progress = completeJourney(progress, 'tw-boots').progress;
  const tour = completeJourney(progress, 'tw-far');
  assert.deepEqual(tour.opened, ['tour']);
  assert.deepEqual(tour.progress.unlocked, ['continents', 'states', 'countries', 'twins', 'tour']);

  // Twelve country stamps without journeys: the old rule opens the twins.
  let stamps = emptyProgress();
  for (const id of ['TX', 'FL', 'CA', 'AK', 'MI', 'HI', 'LA', 'ME']) stamps = applyAnswer(stamps, id, id).progress;
  for (const id of ['AU', 'BR', 'IT', 'JP', 'GB', 'IN', 'CAN', 'MG']) stamps = applyAnswer(stamps, id, id).progress;
  assert.deepEqual(stamps.unlocked, ['continents', 'states', 'countries', 'twins']);
  // Stamps alone never open the tour.
  for (const id of ['CO', 'WY', 'ND', 'SD', 'KS', 'NE', 'AZ', 'NM']) stamps = applyAnswer(stamps, id, id).progress;
  assert.ok(!stamps.unlocked.includes('tour'));
});

test('a right answer takes a miss back, and a journey page gets its stamp', () => {
  let progress = emptyProgress();
  progress = applyAnswer(progress, 'TX', 'FL', { journeyId: 'st-famous' }).progress;
  progress = applyAnswer(progress, 'TX', 'CA', { journeyId: 'st-famous' }).progress;
  assert.equal(progress.misses.TX, 2);
  const right = applyAnswer(progress, 'TX', 'TX', { journeyId: 'st-famous' });
  assert.equal(right.newStamp, true);
  assert.equal(right.progress.misses.TX, 1);
  assert.deepEqual(right.progress.got['st-famous'], ['TX']);
  const again = applyAnswer(right.progress, 'TX', 'TX', { journeyId: 'st-famous' });
  assert.equal(again.newStamp, false);
  assert.equal(again.progress.misses.TX, undefined);
  // The same place on another journey is new for that page.
  const tour = applyAnswer(again.progress, 'TX', 'TX', { journeyId: 'tr-sunny' });
  assert.equal(tour.newStamp, true);
  assert.deepEqual(tour.progress.stamps, ['TX']);
});

test('twin pages start empty even when a place was stamped in Countries', () => {
  let progress = emptyProgress();
  progress = applyAnswer(progress, 'IT', 'IT', { journeyId: 'cn-famous' }).progress;
  assert.equal(progress.got['tw-boots'], undefined);
  assert.equal(journeysIn('twins')[0].placeIds.includes('IT'), true);
});

test('my map fills in with the stamped places of one map', () => {
  let progress = emptyProgress();
  for (const id of ['TX', 'IT', 'CO', 'AFRICA', 'JP']) progress = applyAnswer(progress, id, id).progress;
  assert.deepEqual(myMapFill(progress, 'us'), ['48', '08']);
  assert.deepEqual(myMapFill(progress, 'world'), ['380', '392']);
  assert.deepEqual(myMapFill(progress, 'continents'), ['africa']);
});

test('two explorers is remembered, and anything else means one', () => {
  assert.equal(emptyProgress().players, 1);
  assert.equal(sanitizeProgress({ players: 2 }).players, 2);
  for (const junk of [3, '2', null, -1, 'two']) assert.equal(sanitizeProgress({ players: junk }).players, 1);
  assert.equal(sanitizeProgress({ stamps: ['TX'] }).players, 1, 'an old save plays alone');
  const store = memory();
  saveProgress(setPlayers(emptyProgress(), 2), store);
  assert.equal(loadProgress(store).players, 2);
  assert.equal(setPlayers(emptyProgress(), 7).players, 1);
});

test('an old friend found again inks the pencil slot it was missing from', () => {
  let progress = emptyProgress();
  for (const id of ['FL', 'CA', 'AK', 'MI', 'HI']) progress = applyAnswer(progress, id, id, { journeyId: 'st-famous' }).progress;
  progress = applyAnswer(progress, 'TX', 'FL', { journeyId: 'st-famous' }).progress;
  progress = completeJourney(progress, 'st-famous').progress;
  assert.ok(!progress.got['st-famous'].includes('TX'));
  assert.equal(journeyStatus(progress, journeyById('st-famous')).full, false);

  const friend = applyAnswer(progress, 'TX', 'TX', { journeyId: 'meet-again' });
  assert.equal(friend.newStamp, true, 'a first stamp in Old Friends is celebrated');
  assert.ok(friend.progress.stamps.includes('TX'));
  assert.ok(friend.progress.got['st-famous'].includes('TX'));
  assert.equal(journeyStatus(friend.progress, journeyById('st-famous')).full, true);
  // Pages of journeys not begun stay empty: nothing is filled in ahead of play.
  assert.equal(friend.progress.got['tr-sunny'], undefined);
  assert.deepEqual(pagesFor(progress, 'TX', { journeyId: 'meet-again' }), ['st-famous']);

  // Free explore inks pages of the chapter being explored only.
  assert.deepEqual(pagesFor(progress, 'TX', { chapterId: 'tour' }), []);
  assert.deepEqual(pagesFor(progress, 'TX', { chapterId: 'states' }), ['st-famous']);
  const explored = applyAnswer(progress, 'TX', 'TX', { chapterId: 'states' });
  assert.ok(explored.progress.got['st-famous'].includes('TX'));
  // Found again once more: nothing new.
  assert.equal(applyAnswer(friend.progress, 'TX', 'TX', { journeyId: 'meet-again' }).newStamp, false);
});

test('a save with prototype keys keeps its stamps and drops only the junk', () => {
  const states = ['TX', 'FL', 'CA', 'AK', 'MI', 'HI', 'LA', 'ME'];
  for (const key of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    const raw = JSON.parse(`{"stamps":${JSON.stringify(states)},"journeys":["st-famous","${key}","valueOf"],"got":{"${key}":["TX"],"st-famous":["TX","FL"]},"misses":{"${key}":3,"NY":1}}`);
    const progress = sanitizeProgress(raw);
    assert.deepEqual(progress.stamps, states, key);
    assert.deepEqual(progress.journeys, ['st-famous'], key);
    assert.deepEqual(Object.keys(progress.got), ['st-famous'], key);
    assert.deepEqual(progress.misses, { NY: 1 }, key);
    const store = memory({ [STORAGE_KEY]: JSON.stringify(raw) });
    assert.deepEqual(loadProgress(store).stamps, states, key);
  }
  assert.equal(journeyById('constructor'), null);
  assert.equal(journeyById('__proto__'), null);
  assert.throws(() => applyAnswer(emptyProgress(), 'constructor', 'constructor'));
});

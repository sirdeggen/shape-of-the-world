import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore, sanitize, fresh, STORAGE_KEY, BACKUP_KEY } from '../src/games/shape-of-the-world/store.js';

const memory = (init = {}) => { const m = { ...init }; return { m, getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: (k) => { delete m[k]; } }; };
const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };

test('anything that is not an object gives a fresh save', () => {
  for (const bad of [null, 7, 'x', [], undefined]) assert.deepEqual(sanitize(bad), fresh());
});

test("the gate's two bad payloads leave a valid save", () => {
  const s = createStore({ storage: memory({ [STORAGE_KEY]: '{"v":99,"x":[1,' }) });
  assert.equal(s.data.v, 2);
  const t = sanitize(JSON.parse('{"v":2,"chapter":"zz","done":7,"progress":null}'));
  assert.equal(t.chapter, 1);
  assert.deepEqual(t.done, {});
  assert.equal('progress' in t, false);
});

test('an old quiz save migrates: places are kept, scores are dropped', () => {
  const old = { stamps: ['TX', 'FL', 'NOPE'], misses: { TX: 4 }, seen: ['CA'], unlocked: ['us'], journeys: ['j1'], got: [], players: ['Audrey'] };
  const s = sanitize(old);
  assert.equal(s.v, 2);
  assert.deepEqual(s.legacy.stamps, ['TX', 'FL']);
  assert.deepEqual(s.met.sort(), ['CA', 'FL', 'TX']);
  assert.deepEqual(s.done, {});
  assert.equal(s.stickers.length, 0);
  assert.equal('misses' in s, false);
});

test('unknown ids, doors outside the expected list and huge arrays are cleaned', () => {
  const s = sanitize({ v: 2, done: { 'p4.1': { doors: ['KEN', 'ZZ'], asked: { zawadi: ['home', 'x'], nobody: ['day'] } }, 'p9.9': {} }, stickers: Array.from({ length: 10000 }, () => 'AFRICA'), met: ['TX', 'NOPE'] });
  assert.deepEqual(Object.keys(s.done), ['p4.1']);
  assert.deepEqual(s.done['p4.1'].doors, ['KEN']);
  assert.deepEqual(s.done['p4.1'].asked, { zawadi: ['home'] });
  assert.deepEqual(s.stickers, ['AFRICA']);
  assert.deepEqual(s.met, ['TX']);
});

test('prototype keys do not survive', () => {
  const s = sanitize(JSON.parse('{"v":2,"done":{"__proto__":{"x":1}},"prefs":{"__proto__":{"voice":false}}}'));
  assert.equal({}.x, undefined);
  assert.equal(s.prefs.voice, true);
});

test('a current puzzle with unknown pieces is dropped, a good one is kept', () => {
  assert.equal(sanitize({ v: 2, current: { id: 'p1.2', phase: 'work', state: { seated: ['MARS'] } } }).current.state.seated.length, 0);
  assert.equal(sanitize({ v: 2, current: { id: 'p0.0', state: {} } }).current, null);
  const good = sanitize({ v: 2, current: { id: 'p2.1', phase: 'work', state: { at: { school: [0, 0], ghost: [1, 1], well: [1, 1] } } } });
  assert.deepEqual(good.current.state.at, { school: [0, 0] });
});

test('storage that throws on read and write never stops the game', () => {
  const s = createStore({ storage: broken });
  assert.equal(s.hasProgress, false);
  s.finish('p1.1', []);
  assert.equal(s.flush(), false);
  assert.equal(s.unsaved, true);
  assert.equal(s.hasProgress, true);
});

test('a newer save is read but never overwritten', () => {
  const mem = memory({ [STORAGE_KEY]: JSON.stringify({ v: 7, chapter: 3 }) });
  const s = createStore({ storage: mem });
  assert.equal(s.data.chapter, 3);
  s.flush();
  assert.equal(JSON.parse(mem.m[STORAGE_KEY]).v, 7);
});

test('new game puts the old trip away and keeps posters and prefs', () => {
  const mem = memory();
  const s = createStore({ storage: mem });
  s.finish('p1.1', []);
  s.data.prefs.voice = false;
  s.data.posters.push({ id: 'a', at: 1, paper: 0, ink: 'dawn', place: 'AFRICA', head: 0, items: [{ k: 'shape', x: 0.5, y: 0.5, s: 1, r: 0 }] });
  s.flush();
  s.newGame();
  assert.deepEqual(s.data.done, {});
  assert.equal(s.data.prefs.voice, false);
  assert.equal(s.data.posters.length, 1);
  assert.equal(Object.keys(JSON.parse(mem.m[BACKUP_KEY]).done).length, 1);
  assert.equal(s.hasProgress, false);
});

test('a new trip replays the opening, and the old trip can be brought back', () => {
  const mem = memory();
  const s = createStore({ storage: mem });
  s.data.seenIntro = true;
  s.finish('p1.1', []);
  s.addLabel('STELLA');
  s.flush();
  assert.equal(s.hasPrevious, false);
  s.newGame();
  assert.equal(s.data.seenIntro, false);
  assert.equal(s.hasPrevious, true);
  assert.equal(s.restorePrevious(), true);
  assert.ok(s.data.done['p1.1']);
  assert.ok(s.data.stickers.includes('STELLA'));
  // the trip she left goes into the drawer in its place
  assert.equal(s.hasPrevious, false);
});

test('labels are added once and only for known ids', () => {
  const s = createStore({ storage: memory() });
  assert.equal(s.addLabel('AFRICA'), true);
  assert.equal(s.addLabel('AFRICA'), false);
  assert.equal(s.addLabel('MARS'), false);
});

test('a save taken in flight or at the door keeps its door, its step and the chapter count', () => {
  const state = { at: { school: [1, 0], well: [2, 1], house: [1, 2] } };
  const at = sanitize({ v: 2, current: { id: 'p2.1', phase: 'door', state, chapterBefore: 2, door: { place: 'PE', step: 'bye', helloOk: true, asked: ['home'], short: false, kid: 'pilar', mended: true } } }).current;
  assert.equal(at.phase, 'door');
  assert.equal(at.door.step, 'bye');
  assert.equal(at.door.mended, true);
  assert.equal(at.chapterBefore, 2);
  // a door that cannot be restored falls back to the solved puzzle instead of a door that crashes
  const lost = sanitize({ v: 2, current: { id: 'p2.1', phase: 'flight', state, door: { place: 'NOWHERE' } } }).current;
  assert.equal(lost.phase, 'solved');
  assert.equal(lost.door, null);
  assert.equal(sanitize({ v: 2, current: { id: 'p2.1', phase: 'work', state, chapterBefore: 99 } }).current.chapterBefore, undefined);
});

test('the poster in progress is kept through a save, and goes through the same sanitising as a printed poster', () => {
  const draft = { id: 'p1', at: 5, paper: 1, ink: 'noon', place: 'AFRICA', head: 2, items: [{ k: 'shape', x: 0.5, y: 0.4, s: 1, r: 0 }, { k: 'sun', x: 0.2, y: 0.2, s: 1, r: 0 }] };
  const kept = sanitize({ v: 2, pressDraft: draft }).pressDraft;
  assert.equal(kept.place, 'AFRICA');
  assert.equal(kept.items.length, 2);
  assert.equal(sanitize({ v: 2, pressDraft: { place: 'NOWHERE', ink: 'noon', items: [] } }).pressDraft, null);
  assert.equal(sanitize({ v: 2 }).pressDraft, null);
});

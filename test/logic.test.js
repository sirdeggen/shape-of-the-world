import test from 'node:test';
import assert from 'node:assert/strict';
import { project, invert, km, zoneOf, WORLD_FIT, slerp } from '../src/games/shape-of-the-world/logic/geo.js';
import { holds, solutions, ruleText } from '../src/games/shape-of-the-world/logic/bearing.js';
import { setOf, cardHolds } from '../src/games/shape-of-the-world/logic/clues.js';
import { buildGraph, step, complete, validChain } from '../src/games/shape-of-the-world/logic/route.js';
import { doorsFor, helloCards, kidAt } from '../src/games/shape-of-the-world/logic/doors.js';
import { PUZZLES, KIDS } from '../src/games/shape-of-the-world/content/puzzles.js';

const P = (id) => PUZZLES.find((p) => p.id === id);

test('the projection matches d3 Natural Earth', () => {
  const [x, y] = project([36.8, -1.3], WORLD_FIT);
  assert.ok(Math.abs(x - 577.7) < 4 && Math.abs(y - 289.4) < 4);
  const back = invert(project([10, 40], WORLD_FIT), WORLD_FIT);
  assert.ok(Math.abs(back[0] - 10) < 0.01 && Math.abs(back[1] - 40) < 0.01);
});

test('great-circle distances and zones', () => {
  assert.ok(Math.abs(km([-0.13, 51.51], [139.69, 35.68]) - 9559) < 15);
  assert.equal(zoneOf(10), 'tropics');
  assert.equal(zoneOf(70), 'arctic');
  assert.equal(zoneOf(-34), 'temperate-south');
  const mid = slerp([0, 0], [90, 0], 0.5);
  assert.ok(Math.abs(mid[0] - 45) < 1e-6);
});

test('every bearing puzzle has the solutions the design says and the stored one wins', () => {
  const expected = { 'p2.1': 21, 'p2.2': 40, 'p2.3': 10 };
  for (const [id, n] of Object.entries(expected)) {
    const p = P(id);
    assert.equal(solutions(p).length, n);
    const at = { ...p.fixed, ...p.solution };
    assert.ok(p.rules.every((r) => holds(r, at, p.grid) === true));
    assert.ok(p.rules.every((r) => ruleText(r).endsWith('.')));
  }
});

test('north on the left turns the map: south is to the right, east is up', () => {
  const g = { cols: 4, rows: 3, north: 'left' };
  assert.equal(holds({ r: 'N', a: 'x', b: 'y' }, { x: [0, 1], y: [2, 1] }, g), true);
  assert.equal(holds({ r: 'S', a: 'x', b: 'y' }, { x: [3, 1], y: [1, 1] }, g), true);
  assert.equal(holds({ r: 'E', a: 'x', b: 'y' }, { x: [1, 0], y: [1, 2] }, g), true);
});

test('every clue puzzle ticks exactly the doors it names', () => {
  for (const p of PUZZLES.filter((x) => x.kind === 'clue' && !x.assign)) assert.deepEqual(setOf(p.cards, p.pool, p.board).sort(), [...p.expect].sort(), p.id);
  const a = P('p5.3');
  for (const l of a.letters) assert.ok(setOf(l.cards, a.pool, 'world').includes(a.expectAssign[l.id]));
  assert.equal(cardHolds({ type: 'zone', arg: 'tropics' }, 'KEN', 'world'), true);
});

test('stork routes: land hops, narrow crossings glide, wide sea is refused', () => {
  const p = P('p6.2');
  const g = buildGraph(p);
  assert.equal(step(g, [], 'poland', 'germany'), 'hop');
  assert.equal(step(g, ['germany', 'france'], 'poland', 'algeria'), 'sea');
  assert.equal(step(g, ['germany'], 'poland', 'germany'), 'back');
  assert.equal(step(g, ['spain', 'gibraltar'].slice(0, 0), 'poland', 'spain'), 'no');
  for (const [kid, chain] of Object.entries(p.solution)) {
    assert.ok(validChain(g, chain.slice(1), chain[0]));
    assert.ok(complete(chain.slice(1), p.goals.find((x) => x.kid === kid).node));
  }
});

test('doors: who answers where, and three distinct hello languages', () => {
  assert.equal(kidAt(P('p4.1'), 'TZ'), 'neema');
  assert.equal(kidAt(P('p5.3'), 'ES'), 'pablo');
  assert.equal(doorsFor(P('p6.3')).required.length, 5);
  assert.equal(doorsFor(P('p4.3'), { found: 'NZ' }).optional.length, 2);
  for (const p of PUZZLES) for (const k of [].concat(p.to || [])) {
    const { cards, trueIndex } = helloCards(p.id, k);
    assert.equal(cards.length, 3);
    assert.equal(new Set(cards.map((c) => c.tongue)).size, 3);
    assert.equal(cards[trueIndex].text, KIDS[k].hello[0]);
  }
});

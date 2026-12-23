import test from 'node:test';
import assert from 'node:assert/strict';
import { IDS, PLACE, RAW_COUNT } from '../src/games/shape-of-the-world/content/places.js';
import { PUZZLES, KIDS, REPLIES, CHAPTERS } from '../src/games/shape-of-the-world/content/puzzles.js';
import * as story from '../src/games/shape-of-the-world/content/story.js';
import { RESPELL } from '../src/games/shape-of-the-world/speech.js';
import fs from 'node:fs';

const atlas = JSON.parse(fs.readFileSync(new URL('../src/games/shape-of-the-world/data/atlas.json', import.meta.url), 'utf8'));
const strings = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => strings(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out)); return out; };

test('place ids are unique and every place has a shape in the atlas', () => {
  assert.equal(new Set(IDS).size, RAW_COUNT);
  for (const p of Object.values(PLACE)) assert.ok(atlas[p.map].shapes[p.geo], `${p.id} has no shape`);
  for (const id of ['KEN', 'SDN', 'LBY', 'BOL', 'SEN', 'FIN']) assert.ok(PLACE[id]);
});

test('every id a puzzle uses exists', () => {
  for (const p of PUZZLES) for (const id of [...(p.pool || []), ...(p.seated || []), ...(p.expect || [])]) assert.ok(PLACE[id], `${p.id}: ${id}`);
  for (const k of Object.values(KIDS)) assert.ok(PLACE[k.place], k.name);
  assert.equal(CHAPTERS.length, 6);
  assert.equal(PUZZLES.length, 18);
});

test('every reply exists for every child who answers', () => {
  for (const p of PUZZLES) for (const kid of [].concat(p.to || [])) {
    const r = REPLIES[p.id.replace('.', '_')]?.[kid];
    assert.ok(r?.home && r?.day, `${p.id} ${kid}`);
  }
});

test('lines are short, plain, and never say wrong', () => {
  const lines = [...strings(story), ...strings(PUZZLES.map((p) => [p.letter, p.cards?.map((c) => c.text), p.nearMiss, p.notes, p.oceanLine])), ...strings(REPLIES)];
  for (const l of lines) {
    assert.ok(!/\u2026|\.\.\./.test(l), `ellipsis in: ${l}`);
    assert.ok(!/\b(wrong|oops|incorrect)\b/i.test(l), `bad word in: ${l}`);
    assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(l), `emoji in: ${l}`);
  }
  for (const p of PUZZLES) for (const l of p.letter) assert.ok(l.split(/\s+/).length <= 12, l);
  for (const p of PUZZLES) for (const c of p.cards || []) assert.ok(c.text.split(/\s+/).length <= 12, c.text);
  for (const [id, line] of Object.entries(story.STAMP_LINES)) assert.ok(line.split(/\s+/).length <= 14, id);
});

test('every hello has a spoken form and a respelling', () => {
  for (const k of Object.values(KIDS)) assert.ok(k.hello[1] && k.hello[0].endsWith('!'));
  for (const w of ['Pilar', 'Zawadi', 'Neema', 'Tromsø', 'Haru', 'Fatou', 'Kenya']) assert.ok(RESPELL[w], w);
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { fakeAudio, fakeSystem, fakeTimers, fakeWorkerFactory, memoryStorage, tick } from './voice-fakes.js';

// The iPad's own voice, recording what it is given. Set before the voice is first used.
const heard = [];
globalThis.speechSynthesis = {
  getVoices: () => [],
  addEventListener() {},
  cancel() {
    heard.push('cancel');
  },
  speak(utterance) {
    heard.push(utterance);
    queueMicrotask(() => utterance.onend?.());
  },
};
globalThis.SpeechSynthesisUtterance = class {
  constructor(text) {
    this.text = text;
  }
};

const { CHAPTERS, JOURNEYS, PLACE, PLACES } = await import('../src/games/shape-of-the-world/places.js');
const {
  RESPELL,
  askLine,
  boardLine,
  createSpeech,
  findLine,
  finishLines,
  lookLine,
  nameLine,
  promptLine,
  questionLines,
  sayLine,
  spokenLine,
  stampLine,
  turnLine,
} = await import('../src/games/shape-of-the-world/speech.js');
const { createEngine } = await import('../src/voice/engine.js');
const { planChunks, spokenText } = await import('../src/voice/text.js');

const GAME = 'shape-of-the-world';
const gameSource = readFileSync(new URL('../src/games/shape-of-the-world/game.js', import.meta.url), 'utf8');
const passportSource = readFileSync(new URL('../src/games/shape-of-the-world/passport.js', import.meta.url), 'utf8');

/** The sentences the model is asked to make for a line: what the clip cache is keyed by. */
const chunks = (line) => planChunks(spokenText(line, RESPELL));

function neighbours(place, count) {
  const same = PLACES.filter((item) => item.map === place.map && item.id !== place.id);
  const at = PLACES.indexOf(place) % Math.max(1, same.length);
  return [...same.slice(at), ...same.slice(0, at)].slice(0, count);
}

test('the explorer speaks through the shared voice; the iPad voice keeps the real spelling', async () => {
  const speech = createSpeech(null);
  const result = await speech.speak('Find Czechia!');
  assert.deepEqual(result, { how: 'system', done: true });
  const utterance = heard.filter((item) => item !== 'cancel').at(-1);
  assert.equal(utterance.text, 'Find Czechia!', 'respellings are for the model only');
  assert.equal(utterance.lang, 'en-US');
  speech.prepare(['Which shape is this?']);
  speech.cancel();
  speech.destroy();
  assert.deepEqual(await speech.speak('After Home.'), { how: 'none', done: false });
  assert.equal(heard.some((item) => item.text === 'After Home.'), false);
});

test('the game uses only the shared voice, stops it on destroy and credits it', () => {
  for (const source of [gameSource, passportSource]) {
    assert.doesNotMatch(source, /speechSynthesis|SpeechSynthesisUtterance|new (webkit)?AudioContext/);
  }
  assert.match(gameSource, /const speech = createSpeech\(audio\);/);
  const destroy = gameSource.slice(gameSource.lastIndexOf('destroy() {'));
  assert.match(destroy, /speech\.destroy\(\);/);
  assert.match(gameSource, /<p class="sow-credit">\$\{CREDIT\} \$\{VOICE_CREDIT\}<\/p>/);
  // Home stops the line inside the tap, before the hub opens.
  assert.match(gameSource, /bindPress\(homeBtn, \(\) => \{\s*audio\.unlockFromGesture\(\);\s*speech\.cancel\(\);\s*onHome\(\);/);
});

test('respellings are whole words from the game, and change only what the model reads', () => {
  const words = [...PLACES.flatMap((place) => [place.name, place.fact, place.clue]), ...CHAPTERS.map((c) => c.opens || '')].join(' ');
  for (const [key, value] of Object.entries(RESPELL)) {
    assert.ok(new RegExp(`(?<![\\p{L}])${key}(?![\\p{L}])`, 'u').test(words), `${key} is said somewhere`);
    assert.notEqual(key, value);
  }
  for (const place of PLACES) {
    for (const line of [promptLine('find', place), place.fact]) {
      const spoken = spokenText(line, RESPELL);
      // Only the respelled words change: the rest of the line is the same.
      let expected = line;
      for (const [key, value] of Object.entries(RESPELL)) expected = expected.replaceAll(key, value);
      assert.equal(spoken, expected);
    }
  }
});

test('the lines keep their words: prompts, turns, second tries, bubble lines and the finish', () => {
  assert.equal(askLine('name', PLACE.TX), 'Which shape is this?');
  assert.equal(askLine('name', PLACE.IT, { twins: true }), 'Which twin is this?');
  assert.equal(askLine('find', PLACE.TX, { again: true }), "Let's meet this one again. Find Texas!");
  assert.equal(askLine('place', PLACE.TX, { player: 1 }), 'Daddy, where does Texas go?');
  assert.equal(askLine('place', PLACE.TX, { player: 0, again: true }), `Let's meet this one again. ${turnLine(0, promptLine('place', PLACE.TX))}`);
  assert.equal(nameLine(PLACE.FL), 'Florida.');
  assert.equal(spokenLine(PLACE.TX, PLACE.TX, true), 'Texas.');
  assert.equal(stampLine(PLACE.TX), `Texas. ${PLACE.TX.fact}`);
  assert.equal(boardLine(CHAPTERS[0]), 'Continents. Pick a journey!');
  assert.equal(sayLine('Texas', PLACE.TX.fact), `Texas. ${PLACE.TX.fact}`, 'a bare name ends its sentence');
  assert.equal(sayLine('Texas!', PLACE.TX.fact), `Texas! ${PLACE.TX.fact}`);
  assert.equal(sayLine('Where shall we explore?'), 'Where shall we explore?');
  assert.equal(lookLine('close by'), 'Look near the middle.');
  assert.equal(lookLine('north'), 'Look to the north.');
  assert.deepEqual(finishLines({ found: 6, total: 6 }), { line: 'What a journey! You found all 6.', fact: 'Every stamp is in the book.' });
  assert.deepEqual(finishLines({ found: 4, total: 6, missed: 2, chapterDone: 'US States', opened: 'Countries' }), {
    line: 'What a journey! You found 4 of 6.',
    fact: 'You finished every US States journey! A new chapter is open: Countries!',
  });
});

test('a prepared question covers every sentence its taps can say', () => {
  for (const place of PLACES) {
    const options = [place, ...neighbours(place, 3)];
    const look = lookLine('south');
    const ready = {
      name: new Set(questionLines('name', place, options).flatMap(chunks)),
      find: new Set(questionLines('find', place, options).flatMap(chunks)),
      place: new Set(questionLines('place', place, [place], { look }).flatMap(chunks)),
    };
    const said = {
      name: [
        ...options.map(nameLine),
        ...options.map((option) => spokenLine(place, option, option === place)),
        place.clue,
        'Not that one.',
        'Here is where it lives.',
      ],
      find: [nameLine(place), ...options.map((option) => findLine(place, option, option === place)), place.clue, 'Not that one.'],
      place: [findLine(place, place, true), look, 'Look inside the circle.', 'Look for the glow.'],
    };
    for (const kind of ['name', 'find', 'place']) {
      for (const line of said[kind]) {
        for (const chunk of chunks(line)) assert.ok(ready[kind].has(chunk), `${place.id} ${kind}: "${chunk}"`);
      }
    }
    // A choice's name is the first sentence of the answer that names it, so they share a clip.
    assert.equal(chunks(spokenLine(place, options[1], false))[0], chunks(nameLine(options[1]))[0]);
    assert.equal(chunks(spokenLine(place, place, true))[0], chunks(nameLine(place))[0]);
  }
  // The likeliest line comes first: the names on a "name" question, the name tag on a "find".
  const lines = questionLines('name', PLACE.TX, [PLACE.TX, PLACE.FL, PLACE.CA]);
  assert.deepEqual(lines.slice(0, 4), ['Texas.', 'Florida.', 'California.', spokenLine(PLACE.TX, PLACE.TX, true)]);
  assert.equal(questionLines('find', PLACE.TX, [PLACE.TX])[0], 'Texas.');
});

test('every journey question and fact fits the voice in few sentences', () => {
  for (const journey of JOURNEYS) {
    for (const id of journey.placeIds) {
      const place = PLACE[id];
      assert.ok(chunks(spokenLine(place, place, true)).length <= 3, id);
      for (const chunk of chunks(place.fact)) assert.ok(chunk.length <= 300, id);
    }
  }
});

function engineFor() {
  const timers = fakeTimers();
  const workers = fakeWorkerFactory();
  const system = fakeSystem();
  const audio = fakeAudio();
  const engine = createEngine({
    makeWorker: workers.make,
    storage: memoryStorage(),
    system,
    now: timers.now,
    setTimer: timers.set,
    clearTimer: timers.clear,
  });
  engine.mount('world-1', audio);
  const worker = () => workers.workers.at(-1);
  const synths = () => worker().sent.filter((m) => m.type === 'synth');
  let answered = 0;
  /** Answer every synthesis the engine asks for, one at a time, as the worker would. */
  async function drain() {
    while (synths().length > answered) {
      const job = synths()[answered];
      answered += 1;
      worker().reply({ type: 'done', id: job.id, samples: new Float32Array(4410).fill(0.1), sampleRate: 44100, ms: 5 });
      await tick();
    }
  }
  return { engine, audio, system, worker, synths, drain };
}

test('with the question prepared, every answer plays at once from made clips', async () => {
  const t = engineFor();
  const place = PLACE.TX;
  const options = [PLACE.TX, PLACE.FL, PLACE.CA];
  t.engine.prepare(questionLines('name', place, options), { game: GAME, respell: RESPELL, owner: 'world-1' });
  await tick(); // the engine reads its saved clips first
  t.worker().reply({ type: 'ready', ms: 100, downloaded: 1 });
  await t.drain();
  assert.equal(t.engine.status().model, 'ready');
  const made = t.synths().length;
  assert.equal(new Set(t.synths().map((job) => job.text)).size, made, 'no sentence made twice');
  assert.ok(t.synths().every((job) => job.voice === 'F3' && job.speed === 0.9), 'the explorer guide is F3 at 0.9');

  for (const line of [nameLine(PLACE.FL), spokenLine(place, PLACE.FL, false), spokenLine(place, place, true), place.clue]) {
    const before = t.audio.started.length;
    const said = t.engine.speak(line, { game: GAME, respell: RESPELL, owner: 'world-1' });
    // Every sentence is scheduled inside the tap, the first one now.
    assert.equal(t.audio.started.length, before + chunks(line).length, `"${line}" started inside the tap`);
    assert.equal(t.audio.started[before].when, t.audio.ctx.currentTime);
    assert.equal(t.synths().length, made, 'nothing new to make');
    t.engine.cancel('world-1');
    assert.equal((await said).how, 'model');
  }
  assert.equal(t.system.said.length, 0, 'the iPad voice was never needed');
});

test('quick taps on the names never stack voices', async () => {
  const t = engineFor();
  const names = [PLACE.TX, PLACE.FL, PLACE.CA].map(nameLine);
  t.engine.prepare(names, { game: GAME, respell: RESPELL, owner: 'world-1' });
  await tick(); // the engine reads its saved clips first
  t.worker().reply({ type: 'ready', ms: 100, downloaded: 1 });
  await t.drain();
  const results = names.map((line) => t.engine.speak(line, { game: GAME, respell: RESPELL, owner: 'world-1' }));
  const sources = t.audio.started.slice(-3);
  assert.deepEqual(sources.map((source) => source.stopped), [true, true, false], 'each tap cut the one before');
  assert.deepEqual((await results[0]).done, false);
  assert.deepEqual((await results[1]).done, false);
  sources[2].onended();
  assert.deepEqual(await results[2], { how: 'model', done: true });
});

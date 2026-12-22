import { createVoice } from '../../sound.js';

/**
 * Words the explorer's voice says better spelled for the ear. Only the voice sees these; the
 * words on screen and the iPad's own voice keep the real spelling. Each was picked by rendering
 * every place's prompt and fact with the narrator (F3 at 0.9) and transcribing them with
 * Whisper: unfixed, it heard "child", "Tekia", "Illinois is", "your rigway", "Emerald idol" and
 * "mazes". A second sweep on the browser's own runtime (the Node one sounds different) heard
 * "Consist", "ConnectiCut", "Thighland", "IDO" and "misery" for the last five; respelled, all
 * seven carriers of each ("X.", "X!", "Find X!", "Where does X go?", the stamp) were right.
 */
export const RESPELL = {
  Chile: 'Chili',
  Czechia: 'Checkia',
  Illinois: 'Illinoi',
  Uruguay: 'Yura-gwai',
  Isle: 'Aisle',
  mesas: 'may-suhs',
  Kansas: 'Kan-zuss',
  Connecticut: 'Connetticut',
  Thailand: 'Tie-land',
  Idaho: 'Ida-hoe',
  Missouri: 'Mizzouri',
};

/** The explorer guide's voice: the shared voice with this game's narrator and respellings. */
export function createSpeech(audio = null) {
  const voice = createVoice({ audio, game: 'shape-of-the-world' });
  return {
    /** Call from inside the pointerdown that asked for the line. Never throws. */
    speak: (text) => voice.speak(text, { respell: RESPELL }),
    /** Lines likely to be needed next, most likely first. Replaces the last list. */
    prepare: (lines) => voice.prepare(lines, { respell: RESPELL }),
    cancel: () => voice.cancel(),
    destroy: () => voice.destroy(),
    status: () => voice.status(),
  };
}

/** A name alone, as a sentence, so it shares a clip with the answer lines that open with it. */
export function nameLine(place) {
  return `${place.name}.`;
}

/** A stamp read aloud: its name and fact. */
export function stampLine(place) {
  return `${place.name}. ${place.fact}`;
}

export function boardLine(chapter) {
  return `${chapter.name}. Pick a journey!`;
}

/** The words in the bubble joined for the voice, with a full stop after a bare name. */
export function sayLine(text, fact = '') {
  const head = String(text || '').trim();
  if (!fact) return head;
  if (!head) return fact;
  return /[.!?…]$/.test(head) ? `${head} ${fact}` : `${head}. ${fact}`;
}

/** What is said aloud. The fact stays on the page; the voice keeps it short. */
export function spokenLine(place, choice, correct) {
  if (correct) return nameLine(place);
  return `${choice.name}. This shape is ${place.name}.`;
}

/** What the explorer asks, on screen and aloud. */
export function promptLine(kind, place, { twins = false } = {}) {
  if (kind === 'find') return `Find ${place.name}!`;
  if (kind === 'place') return `Where does ${place.name} go?`;
  return twins ? 'Which twin is this?' : 'Which shape is this?';
}

/** The whole question as the explorer says it: maybe a second try, maybe whose turn it is. */
export function askLine(kind, place, { twins = false, again = false, player = null } = {}) {
  let prompt = promptLine(kind, place, { twins });
  if (player !== null && player !== undefined) prompt = turnLine(player, prompt);
  return again ? `Let's meet this one again. ${prompt}` : prompt;
}

/** After a "find" answer: the right name, and the one that was tapped. */
export function findLine(place, choice, correct) {
  if (correct) return `${place.name}!`;
  return `That one is ${choice.name}. This is ${place.name}.`;
}

/** After a tap on the wrong place: what it was (maybe the look-alike twin), and which way to look. */
export function placeMissLine(target, tapped, words, { twin = false } = {}) {
  let first = tapped ? `That's ${tapped.name}. ` : '';
  if (tapped && twin) first = `That's ${tapped.name}, its twin. `;
  if (words === 'inset') return `${first}${target.name} is in its own box at the bottom.`;
  if (words === 'close by') return `${first}${target.name} is very close.`;
  return `${first}${target.name} is further ${words}.`;
}

/** The lantern's first hint on the map, before the place's clue. */
export function lookLine(words) {
  return words === 'close by' ? 'Look near the middle.' : `Look to the ${words}.`;
}

/**
 * What a question may say next, most likely first, for the voice to make ahead. The voice
 * speaks by sentence, so a line here also readies the longer lines that share its sentences.
 * - name: a first tap says a choice's name, then the answer, right or wrong, then the hints.
 * - find: the name tag, the answer, right or wrong, then the hints.
 * - place: the answer, then the lantern's hints.
 */
export function questionLines(kind, place, options = [], { look = null } = {}) {
  const others = options.filter((option) => option && option.id !== place.id);
  if (kind === 'place') {
    return [
      findLine(place, place, true),
      look || place.clue,
      'Look inside the circle.',
      'Look for the glow.',
    ];
  }
  if (kind === 'find') {
    return [
      nameLine(place),
      findLine(place, place, true),
      ...others.map((option) => findLine(place, option, false)),
      place.clue,
      'Not that one.',
    ];
  }
  return [
    ...options.filter(Boolean).map(nameLine),
    spokenLine(place, place, true),
    ...(others.length ? [spokenLine(place, others[0], false)] : []),
    place.clue,
    'Not that one.',
    'Here is where it lives.',
  ];
}

/** The finish page's words: how the journey went, and what it opened. */
export function finishLines({ found, total, missed = 0, chapterDone = null, opened = null }) {
  const line = found === total ? `What a journey! You found all ${total}.` : `What a journey! You found ${found} of ${total}.`;
  let fact = missed ? 'The pencil ones are friends to meet again.' : 'Every stamp is in the book.';
  if (chapterDone) fact = `You finished every ${chapterDone} journey!`;
  if (opened) fact += ` A new chapter is open: ${opened}!`;
  return { line, fact };
}

/** Whose turn it is when two people play: Audrey, then Daddy. */
export const EXPLORERS = ['Audrey', 'Daddy'];

/** A short line for the end of a journey. The longer words stay on the page. */
export function finishSpeech({ found, total, chapterDone = null, opened = null }) {
  if (opened) return `${opened} is open.`;
  if (chapterDone) return `${chapterDone} is finished.`;
  if (found === total) return `You found all ${total}.`;
  return `You found ${found} of ${total}.`;
}

/** In Two Explorers every prompt names whose turn it is. */
export function turnLine(player, line) {
  return `${EXPLORERS[player] || EXPLORERS[0]}, ${line.charAt(0).toLowerCase()}${line.slice(1)}`;
}

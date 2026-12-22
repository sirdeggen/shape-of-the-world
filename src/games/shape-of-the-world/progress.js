import {
  CHAPTERS,
  JOURNEYS,
  JOURNEYS_TO_OPEN,
  PLACE,
  PLACES,
  STAMPS_TO_OPEN,
  placesIn,
} from './places.js';

export const STORAGE_KEY = 'sparkle-games:shape-of-the-world';

const KNOWN = new Set(PLACES.map((place) => place.id));
const CHAPTER_IDS = CHAPTERS.map((chapter) => chapter.id);
// A Map, so a saved key like 'constructor' or '__proto__' is never mistaken for a journey.
const JOURNEY = new Map(JOURNEYS.map((journey) => [journey.id, journey]));
const ALWAYS_OPEN = ['continents', 'states'];
/** Chapters that existed before journeys; old saves only know these. */
const LEGACY_CHAPTERS = ['states', 'countries', 'twins'];

/**
 * Saved shape:
 * - stamps: every place ever named right (earn order).
 * - misses: place -> how many times it was missed lately (a right answer takes one back).
 * - seen: places met at least once.
 * - unlocked: chapters that are open. An open chapter never closes.
 * - journeys: journeys finished at least once.
 * - got: journey -> places named right on that journey, for its postcard and passport page.
 * - players: 1, or 2 for Two Explorers (take turns naming and placing).
 */
export function emptyProgress() {
  return { stamps: [], misses: {}, seen: [], unlocked: [...ALWAYS_OPEN], journeys: [], got: {}, players: 1 };
}

export function chapterStampCount(progress, chapterId) {
  const ids = new Set(placesIn(chapterId).map((place) => place.id));
  return progress.stamps.filter((id) => ids.has(id)).length;
}

export function journeysDone(progress, chapterId) {
  return progress.journeys.filter((id) => JOURNEY.get(id)?.chapter === chapterId).length;
}

/**
 * Chapters open in order. Two finished journeys open the next chapter, and
 * the first rule (eight stamps) still works for countries and twins. A saved
 * unlock is kept so a full book never closes.
 */
export function deriveUnlocked(progress, stored = []) {
  const unlocked = [...ALWAYS_OPEN];
  const opens = (id, before, stamps) => stored.includes(id)
    || journeysDone(progress, before) >= JOURNEYS_TO_OPEN
    || (stamps && chapterStampCount(progress, before) >= STAMPS_TO_OPEN);
  const countries = opens('countries', 'states', true);
  if (countries) unlocked.push('countries');
  const twins = countries && opens('twins', 'countries', true);
  if (twins) unlocked.push('twins');
  if (twins && opens('tour', 'twins', false)) unlocked.push('tour');
  return unlocked;
}

export function cloneProgress(progress) {
  return {
    stamps: [...progress.stamps],
    misses: { ...progress.misses },
    seen: [...progress.seen],
    unlocked: [...progress.unlocked],
    journeys: [...progress.journeys],
    got: Object.fromEntries(Object.entries(progress.got).map(([id, list]) => [id, [...list]])),
    players: progress.players === 2 ? 2 : 1,
  };
}

function knownList(list, known) {
  const out = [];
  if (!Array.isArray(list)) return out;
  for (const id of list) {
    if (known(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

/**
 * Anything read from storage passes through here. Unknown ids are dropped,
 * numbers are clamped, and a save from before journeys is carried forward:
 * a journey whose places were all stamped counts as finished.
 */
export function sanitizeProgress(raw) {
  const stamps = knownList(raw?.stamps, (id) => KNOWN.has(id));
  const misses = {};
  if (raw?.misses && typeof raw.misses === 'object') {
    for (const [id, count] of Object.entries(raw.misses)) {
      const value = Number(count);
      if (!KNOWN.has(id) || !Number.isFinite(value) || value < 1) continue;
      misses[id] = Math.min(20, Math.floor(value));
    }
  }
  const seen = knownList(raw?.seen, (id) => KNOWN.has(id));
  const storedUnlocks = Array.isArray(raw?.unlocked)
    ? raw.unlocked.filter((id) => CHAPTER_IDS.includes(id))
    : [];

  let journeys;
  const got = {};
  if (Array.isArray(raw?.journeys)) {
    journeys = knownList(raw.journeys, (id) => JOURNEY.has(id));
    if (raw.got && typeof raw.got === 'object') {
      for (const [id, list] of Object.entries(raw.got)) {
        const journey = JOURNEY.get(id);
        if (!journey) continue;
        const places = knownList(list, (placeId) => journey.placeIds.includes(placeId));
        if (places.length) got[id] = places;
      }
    }
  } else {
    // A save from before journeys: rebuild them from the stamps.
    journeys = [];
    const hadTwins = storedUnlocks.includes('twins');
    const countryIds = new Set(placesIn('countries').map((place) => place.id));
    for (const journey of JOURNEYS) {
      if (!LEGACY_CHAPTERS.includes(journey.chapter)) continue;
      const places = journey.placeIds.filter((id) => (
        stamps.includes(id)
        && (journey.chapter !== 'twins' || hadTwins || !countryIds.has(id))
      ));
      if (places.length) got[journey.id] = places;
      if (places.length === journey.placeIds.length) journeys.push(journey.id);
    }
  }
  // A place on a journey page is always in the book too.
  for (const list of Object.values(got)) {
    for (const id of list) if (!stamps.includes(id)) stamps.push(id);
  }
  for (const id of stamps) if (!seen.includes(id)) seen.push(id);
  for (const id of Object.keys(misses)) if (!seen.includes(id)) seen.push(id);

  const players = raw?.players === 2 ? 2 : 1;
  const progress = { stamps, misses, seen, unlocked: [...ALWAYS_OPEN], journeys, got, players };
  progress.unlocked = deriveUnlocked(progress, storedUnlocks);
  return progress;
}

function openedBetween(before, after) {
  return after.filter((id) => !before.includes(id));
}

/**
 * The passport pages a right answer inks. On a journey it is that journey's
 * page. Outside one (Old Friends, or free explore in `chapterId`) it is every
 * page already begun that lists the place, so a "meet again" pencil slot
 * fills in once the friend is found.
 */
export function pagesFor(progress, placeId, { journeyId = null, chapterId = null } = {}) {
  const own = JOURNEY.get(journeyId);
  if (own) return own.placeIds.includes(placeId) ? [own.id] : [];
  return JOURNEYS
    .filter((journey) => (
      journey.placeIds.includes(placeId)
      && (!chapterId || journey.chapter === chapterId)
      && progress.unlocked.includes(journey.chapter)
      && (progress.journeys.includes(journey.id) || (progress.got[journey.id] || []).length > 0)
    ))
    .map((journey) => journey.id);
}

/**
 * Record one answer. A right answer stamps the place (and its passport
 * pages) and takes one miss back; a wrong one remembers the place for later.
 * `newStamp` is true when the book or a page gained the place.
 * `opened` lists chapters that this answer opened.
 */
export function applyAnswer(progress, placeId, choiceId, { journeyId = null, chapterId = null } = {}) {
  if (!KNOWN.has(placeId)) throw new Error(`Unknown place ${placeId}`);
  const next = cloneProgress(progress);
  const correct = choiceId === placeId;
  if (!next.seen.includes(placeId)) next.seen.push(placeId);
  let newStamp = false;
  if (correct) {
    if (!next.stamps.includes(placeId)) {
      next.stamps.push(placeId);
      newStamp = true;
    }
    for (const id of pagesFor(progress, placeId, { journeyId, chapterId })) {
      const list = next.got[id] || [];
      if (!list.includes(placeId)) {
        next.got[id] = [...list, placeId];
        newStamp = true;
      }
    }
    if (next.misses[placeId]) {
      next.misses[placeId] -= 1;
      if (next.misses[placeId] <= 0) delete next.misses[placeId];
    }
  } else {
    next.misses[placeId] = Math.min(20, (next.misses[placeId] || 0) + 1);
  }
  next.unlocked = deriveUnlocked(next, next.unlocked);
  return { progress: next, correct, newStamp, opened: openedBetween(progress.unlocked, next.unlocked) };
}

/**
 * A journey reached its last page. `chapterDone` is true the first time
 * every journey in its chapter is finished.
 */
export function completeJourney(progress, journeyId) {
  const journey = JOURNEY.get(journeyId);
  if (!journey) throw new Error(`Unknown journey ${journeyId}`);
  const next = cloneProgress(progress);
  const first = !next.journeys.includes(journeyId);
  if (first) next.journeys.push(journeyId);
  next.unlocked = deriveUnlocked(next, next.unlocked);
  const inChapter = JOURNEYS.filter((item) => item.chapter === journey.chapter);
  const allDone = inChapter.every((item) => next.journeys.includes(item.id));
  const wasDone = inChapter.every((item) => progress.journeys.includes(item.id));
  return {
    progress: next,
    first,
    opened: openedBetween(progress.unlocked, next.unlocked),
    chapterDone: allDone && !wasDone,
  };
}

/** Two Explorers on or off; saved like everything else. */
export function setPlayers(progress, players) {
  const next = cloneProgress(progress);
  next.players = players === 2 ? 2 : 1;
  return next;
}

/** Geo ids of the stamped places on one map, for the passport's map page. */
export function myMapFill(progress, mapId) {
  const out = [];
  for (const id of progress.stamps) {
    const place = PLACE[id];
    if (place?.map === mapId && !out.includes(place.geo)) out.push(place.geo);
  }
  return out;
}

export function loadProgress(storage) {
  const store = storage || globalThis.localStorage;
  try {
    if (!store) return emptyProgress();
    return sanitizeProgress(JSON.parse(store.getItem(STORAGE_KEY) || '{}'));
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(progress, storage) {
  const store = storage || globalThis.localStorage;
  if (!store) return;
  try {
    store.setItem(
      STORAGE_KEY,
      JSON.stringify({
        stamps: progress.stamps,
        misses: progress.misses,
        seen: progress.seen,
        unlocked: progress.unlocked,
        journeys: progress.journeys,
        got: progress.got,
        players: progress.players === 2 ? 2 : 1,
      }),
    );
  } catch {
    // Private mode can refuse storage. Play continues for this visit.
  }
}

/** Journeys: short trips of 6 to 8 places, the levels of Shape of the World. */
import { CHAPTERS, JOURNEYS, JOURNEYS_TO_OPEN, PLACE, PLACES } from './places.js';

export { JOURNEYS };

const BY_ID = new Map(JOURNEYS.map((journey) => [journey.id, journey]));
export const KINDS = ['name', 'find', 'place'];

export function journeyById(id) {
  return BY_ID.get(id) || null;
}

export function journeysIn(chapterId) {
  return JOURNEYS.filter((journey) => journey.chapter === chapterId);
}

/** The first two journeys of an open chapter are open; each later one opens when the one before is done. */
export function journeyOpen(progress, journey) {
  if (!journey || !progress.unlocked.includes(journey.chapter)) return false;
  const list = journeysIn(journey.chapter);
  const index = list.indexOf(journey);
  if (index < JOURNEYS_TO_OPEN) return true;
  return progress.journeys.includes(list[index - 1].id);
}

export function journeyStatus(progress, journey) {
  const got = (progress.got[journey.id] || []).filter((id) => journey.placeIds.includes(id));
  const total = journey.placeIds.length;
  return {
    got: got.length,
    total,
    done: progress.journeys.includes(journey.id),
    full: got.length === total,
  };
}

export function chapterStatus(progress, chapterId) {
  const list = journeysIn(chapterId);
  const done = list.filter((journey) => progress.journeys.includes(journey.id)).length;
  return { done, total: list.length, full: done === list.length };
}

/** The next journey to play after this one: open, not yet finished, in the same chapter. */
export function nextJourney(progress, journey) {
  const list = journeysIn(journey.chapter);
  const start = list.indexOf(journey);
  for (let step = 1; step <= list.length; step += 1) {
    const candidate = list[(start + step) % list.length];
    if (candidate !== journey && journeyOpen(progress, candidate) && !progress.journeys.includes(candidate.id)) {
      return candidate;
    }
  }
  return null;
}

/**
 * Places the other choices come from. A journey draws from its own places
 * and the journeys before it in the chapter, so the first trips offer
 * familiar names; when that is too few, the whole chapter joins in. The
 * Grand Tour and Old Friends mix maps, so they borrow every place on the
 * same map.
 */
export function journeyPool(journey, place, choices = journey.choices || 4) {
  const chapter = CHAPTERS.find((item) => item.id === journey.chapter);
  if (!chapter || chapter.id === 'tour') return PLACES.filter((item) => item.map === place.map);
  const list = journeysIn(chapter.id);
  const index = list.findIndex((item) => item.id === journey.id);
  const near = [...new Set(list.slice(0, index + 1).flatMap((item) => item.placeIds))].map((id) => PLACE[id]);
  const others = near.filter((item) => item.id !== place.id && item.map === place.map).length;
  if (others >= choices - 1) return near;
  return chapter.placeIds.map((id) => PLACE[id]);
}

export function shuffle(list, rng) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * A run is one trip through a journey. Each step is { placeId, kind, again }.
 * A place missed once is added again at the end of the same trip.
 */
/**
 * Whose turn it is in Two Explorers. Each place takes two steps: one
 * explorer names it, the other puts it on the map, and the roles swap with
 * every place. With one explorer it is always explorer 0.
 */
export function turnFor(stepIndex, players = 1) {
  if (players !== 2) return 0;
  return (Math.floor(stepIndex / 2) + (stepIndex % 2)) % 2;
}

export function startJourney(journey, rng, { players = 1 } = {}) {
  const order = journey.order === 'fixed' ? [...journey.placeIds] : shuffle(journey.placeIds, rng);
  const kinds = journey.kinds || [];
  let steps;
  if (players === 2) {
    steps = order.flatMap((placeId, index) => [
      { placeId, kind: kinds[index] === 'find' ? 'find' : 'name', again: false, player: turnFor(index * 2, 2) },
      { placeId, kind: 'place', again: false, player: turnFor(index * 2 + 1, 2) },
    ]);
  } else {
    steps = order.map((placeId, index) => ({ placeId, kind: kinds[index] || 'name', again: false, player: 0 }));
  }
  return { journeyId: journey.id, players: players === 2 ? 2 : 1, steps, index: 0, results: {} };
}

export function currentStep(run) {
  return run.index < run.steps.length ? run.steps[run.index] : null;
}

export function recordStep(run, correct) {
  const step = currentStep(run);
  if (!step) return run;
  const steps = [...run.steps];
  const results = { ...run.results };
  if (correct) results[step.placeId] = 'got';
  else {
    if (results[step.placeId] !== 'got') results[step.placeId] = 'missed';
    if (!step.again) steps.push({ ...step, again: true });
  }
  return { ...run, steps, results, index: run.index + 1 };
}

export function runDone(run) {
  return run.index >= run.steps.length;
}

/** How far along a trip is: `step` of `total` places (the second tries are extra). */
export function runProgress(run) {
  const firsts = run.steps.filter((step) => !step.again).length;
  const done = Math.min(run.index, firsts);
  return { step: done, total: firsts, again: run.index >= firsts && run.index < run.steps.length };
}

export function runSummary(run, journey) {
  const got = journey.placeIds.filter((id) => run.results[id] === 'got');
  const missed = journey.placeIds.filter((id) => run.results[id] !== 'got');
  return { got, missed };
}

/**
 * Old friends to meet again: up to six missed places from open chapters,
 * most missed first. Fewer than three makes no journey.
 */
export function meetAgainJourney(progress, rng) {
  const open = new Set();
  for (const chapter of CHAPTERS) {
    if (progress.unlocked.includes(chapter.id)) for (const id of chapter.placeIds) open.add(id);
  }
  const missed = Object.entries(progress.misses)
    .filter(([id, count]) => count > 0 && open.has(id))
    .sort((a, b) => b[1] - a[1] || (rng() < 0.5 ? -1 : 1))
    .slice(0, 6)
    .map(([id]) => id);
  if (missed.length < 3) return null;
  return {
    id: 'meet-again',
    chapter: 'again',
    name: 'Old Friends',
    scene: 'countries',
    time: 'moon',
    placeIds: missed,
    kinds: missed.map((_, index) => (index % 2 ? 'find' : 'name')),
  };
}

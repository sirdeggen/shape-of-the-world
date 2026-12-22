import { shuffle } from './journeys.js';
import { TWIN_OF, familyOf } from './places.js';

export { shuffle };

/**
 * Weight for the next silhouette in free explore.
 * Unstamped places are common, starters lead the first tour, and a miss
 * outweighs a brand-new starter so that shape comes back soon.
 */
export function placeWeight(place, progress, places, chapter) {
  const misses = Math.min(progress.misses[place.id] || 0, 6);
  const stamped = progress.stamps.includes(place.id);
  const seen = progress.seen.includes(place.id);
  const starterIds = places.slice(0, chapter.starters || 0).map((item) => item.id);
  const startersPending = starterIds.some((id) => !progress.seen.includes(id));

  let weight = stamped ? 1 : 3;
  if (misses > 0 && !stamped) weight += 18 + misses * 8;
  else if (misses > 0) weight += misses;

  if (misses === 0 && startersPending) {
    const index = starterIds.indexOf(place.id);
    if (index >= 0 && !seen) weight += 4 + (starterIds.length - index);
    else if (!seen) weight = 0.12;
  }
  return weight;
}

export function pickPlace(places, progress, rng, { avoidId, chapter } = {}) {
  const meta = chapter || { starters: 0 };
  const weighted = places.map((place) => ({
    place,
    w: place.id === avoidId ? 0 : placeWeight(place, progress, places, meta),
  }));
  const total = weighted.reduce((sum, item) => sum + item.w, 0);
  if (total <= 0) return places.find((place) => place.id !== avoidId) || places[0];
  let roll = rng() * total;
  for (const item of weighted) {
    roll -= item.w;
    if (roll < 0) return item.place;
  }
  return weighted[weighted.length - 1].place;
}

/**
 * `choices` options (four unless asked). The right one is always included.
 * In the twins chapter the look-alike is always included, and the other
 * options prefer that place's look-alike family.
 */
export function buildQuestion(place, pool, rng, { twins = false, choices = 4, kind = 'name' } = {}) {
  if (kind === 'place') return { placeId: place.id, optionIds: [place.id], kind };
  const sameMap = pool.filter((item) => item.id !== place.id && item.map === place.map);
  const want = Math.max(1, choices - 1);
  const picked = [];
  if (twins) {
    const twin = sameMap.find((item) => item.id === TWIN_OF[place.id]);
    if (!twin) throw new Error(`Twin ${TWIN_OF[place.id]} is missing for ${place.id}`);
    picked.push(twin);
  }
  const family = new Set(familyOf(place.id));
  const rest = sameMap.filter((item) => !picked.some((chosen) => chosen.id === item.id));
  const preferred = shuffle(
    rest.filter((item) => family.has(item.id)),
    rng,
  );
  const others = shuffle(
    rest.filter((item) => !family.has(item.id)),
    rng,
  );
  for (const candidate of [...preferred, ...others]) {
    if (picked.length >= want) break;
    picked.push(candidate);
  }
  if (picked.length < want) throw new Error(`Not enough choices for ${place.id}`);
  const options = shuffle([place, ...picked.slice(0, want)], rng);
  return {
    placeId: place.id,
    optionIds: options.map((item) => item.id),
    kind,
  };
}

/**
 * The lantern's second hint: one wrong option to fade. It prefers a shape
 * that is not a look-alike, never fades the answer, and always leaves at
 * least two options standing. Returns null when nothing more can fade.
 */
export function fadeOption(question, faded, rng) {
  const standing = question.optionIds.filter((id) => !faded.includes(id));
  if (standing.length <= 2) return null;
  const wrong = standing.filter((id) => id !== question.placeId);
  const family = new Set(familyOf(question.placeId));
  const far = wrong.filter((id) => !family.has(id));
  const pool = far.length ? far : wrong;
  return pool[Math.floor(rng() * pool.length)] ?? null;
}

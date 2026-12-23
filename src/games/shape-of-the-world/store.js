/**
 * Everything she keeps: one versioned payload in localStorage (design section 8).
 * Storage may throw on read, write or even on access, so every touch is wrapped and the game
 * keeps an in-memory copy. Everything read back goes through sanitize(): unknown ids are dropped,
 * numbers are clamped, nothing throws, and no prototype keys survive.
 */
import { PUZZLES, KIDS, CONTINENTS } from './content/puzzles.js';
import { IDS } from './content/places.js';

export const STORAGE_KEY = 'sparkle-games:shape-of-the-world';
export const BACKUP_KEY = 'sparkle-games:shape-of-the-world:previous';
export const VERSION = 2;

export const INKS = ['hub', 'dawn', 'andes', 'prairie', 'noon', 'dusk', 'night'];
export const PRESS_INKS = ['dawn', 'andes', 'prairie', 'noon', 'dusk', 'night'];
export const STAMPS = ['sun', 'moon', 'star', 'cloud', 'wave', 'ship', 'stork', 'plane', 'mountain', 'palm', 'pine', 'lighthouse'];
export const OCEANS = ['PACIFIC', 'ATLANTIC', 'INDIAN', 'SOUTHERN', 'ARCTIC'];
export const MAX_POSTERS = 24;
const MAX_STICKERS = 40;

const PUZZLE = new Map(PUZZLES.map((p) => [p.id, p]));
const PLACE_IDS = new Set(IDS);
const LABELS = new Set([...IDS, ...OCEANS, 'STELLA']);
const KID_IDS = new Set(Object.keys(KIDS));
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = (v, lo, hi, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
const list = (v, max = 200) => (Array.isArray(v) ? v.slice(0, max) : []);
const uniq = (v, ok, max) => {
  const out = [];
  for (const x of list(v, 5000)) if (typeof x === 'string' && ok(x) && !out.includes(x)) out.push(x);
  return out.slice(0, max);
};
const bool = (v, d = false) => (typeof v === 'boolean' ? v : d);

export function fresh() {
  return {
    v: VERSION, chapter: 1, puzzle: null, seenIntro: false,
    prefs: { voice: true, sound: true, ambient: true },
    done: {}, stickers: [], met: [], posters: [], pressDraft: null, current: null, legacy: { stamps: [], journeys: [] },
  };
}

const cell = (v, g) => Array.isArray(v) && v.length === 2 && Number.isInteger(v[0]) && Number.isInteger(v[1]) && v[0] >= 0 && v[1] >= 0 && v[0] < g.cols && v[1] < g.rows;
const ll = (v) => Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'number' && Number.isFinite(x)) && Math.abs(v[0]) <= 360 && Math.abs(v[1]) <= 90;

/** The state of the puzzle in hand, by kind. Returns null when anything in it is unknown. */
function sanitizeState(puzzle, st) {
  if (!isObj(st)) return null;
  switch (puzzle.kind) {
    case 'inlay': {
      const oceans = uniq(st.oceans, (x) => OCEANS.includes(x), 5);
      return { seated: uniq(st.seated, (x) => CONTINENTS.includes(x), 7), oceans, pangaea: bool(st.pangaea) };
    }
    case 'bearing': {
      const at = Object.create(null);
      if (isObj(st.at)) {
        const used = new Set(Object.values(puzzle.fixed).map((c) => c.join()));
        for (const k of Object.keys(st.at)) {
          if (!puzzle.items.includes(k) || !cell(st.at[k], puzzle.grid) || used.has(st.at[k].join())) continue;
          used.add(st.at[k].join());
          at[k] = st.at[k].slice();
        }
      }
      return { at: { ...at } };
    }
    case 'clue': {
      const cards = puzzle.assign ? puzzle.letters.map((l) => l.id) : puzzle.cards.map((c) => c.id);
      const flags = {};
      if (isObj(st.flags)) {
        for (const k of Object.keys(st.flags)) {
          if ((k === 'main' && !puzzle.assign) || (puzzle.assign && puzzle.letters.some((l) => l.id === k))) {
            if (typeof st.flags[k] === 'string' && puzzle.pool.includes(st.flags[k])) flags[k] = st.flags[k];
          }
        }
      }
      return {
        card: typeof st.card === 'string' && cards.includes(st.card) ? st.card : null, flags,
        peeked: bool(st.peeked), choice: st.choice === 'keep' || st.choice === 'peek' ? st.choice : null, visited: uniq(st.visited, (x) => puzzle.pool.includes(x), 12),
      };
    }
    case 'route': {
      const chains = {};
      if (isObj(st.chains)) {
        for (const g of puzzle.goals) {
          const c = st.chains[g.kid];
          if (Array.isArray(c)) chains[g.kid] = list(c, 40).filter((n) => typeof n === 'string' && own(puzzle.nodes, n));
        }
      }
      return { chains, sel: puzzle.goals.some((g) => g.kid === st.sel) ? st.sel : puzzle.goals[0].kid };
    }
    case 'string':
      return { handle: ll(st.handle) ? st.handle.slice() : null, rot: ll(st.rot) ? st.rot.slice() : null };
    case 'tour':
      return { order: uniq(st.order, (x) => puzzle.stops.some((s) => s.id === x), 5) };
    default:
      return null;
  }
}

function sanitizeCurrent(c) {
  if (!isObj(c) || typeof c.id !== 'string' || !PUZZLE.has(c.id)) return null;
  const puzzle = PUZZLE.get(c.id);
  const state = sanitizeState(puzzle, c.state);
  if (!state) return null;
  const phase = ['work', 'solved', 'flight', 'door'].includes(c.phase) ? c.phase : 'work';
  let door = null;
  if (isObj(c.door) && typeof c.door.place === 'string' && PLACE_IDS.has(c.door.place)) {
    door = {
      place: c.door.place, step: ['hello', 'ask', 'bye'].includes(c.door.step) ? c.door.step : 'hello',
      helloOk: bool(c.door.helloOk), asked: uniq(c.door.asked, (x) => x === 'home' || x === 'day', 2), short: bool(c.door.short),
      kid: typeof c.door.kid === 'string' && KID_IDS.has(c.door.kid) ? c.door.kid : null, mended: bool(c.door.mended),
    };
  }
  const out = { id: c.id, phase: (phase === 'door' || phase === 'flight') && !door ? 'solved' : phase, state, door };
  // how many letters of the chapter were posted before this one (a reload between two doors must not lose the chapter's end)
  if (Number.isInteger(c.chapterBefore) && c.chapterBefore >= 0 && c.chapterBefore <= 3) out.chapterBefore = c.chapterBefore;
  return out;
}

function sanitizePoster(p) {
  if (!isObj(p)) return null;
  if (typeof p.place !== 'string' || !PLACE_IDS.has(p.place) || !PRESS_INKS.includes(p.ink)) return null;
  const items = [];
  for (const it of list(p.items, 40)) {
    if (!isObj(it) || !(it.k === 'shape' || STAMPS.includes(it.k))) continue;
    items.push({ k: it.k, x: num(it.x, 0, 1, 0.5), y: num(it.y, 0, 1, 0.5), s: num(it.s, 0.3, 3, 1), r: num(it.r, -180, 180, 0) });
  }
  if (!items.length || items[0].k !== 'shape') items.unshift({ k: 'shape', x: 0.5, y: 0.5, s: 1, r: 0 });
  return {
    id: typeof p.id === 'string' ? p.id.slice(0, 24) : `p${Math.floor(num(p.at, 0, 4e9, 0))}`,
    at: num(p.at, 0, 4e9, 0), paper: [0, 1, 2].includes(p.paper) ? p.paper : 0, ink: p.ink, place: p.place,
    head: Number.isInteger(p.head) && p.head >= 0 && p.head <= 7 ? p.head : 0, items,
  };
}

/** Turn anything found in storage into a valid save. Never throws. */
export function sanitize(raw) {
  try {
    if (!isObj(raw)) return fresh();
    if (raw.v === undefined || raw.v === 1) return migrate(raw);
    const s = fresh();
    s.v = VERSION;
    s.chapter = Number.isInteger(raw.chapter) && raw.chapter >= 1 && raw.chapter <= 6 ? raw.chapter : 1;
    s.puzzle = typeof raw.puzzle === 'string' && PUZZLE.has(raw.puzzle) ? raw.puzzle : null;
    s.seenIntro = bool(raw.seenIntro);
    if (isObj(raw.prefs)) for (const k of ['voice', 'sound', 'ambient']) s.prefs[k] = bool(raw.prefs[k], true);
    if (isObj(raw.done)) {
      for (const id of Object.keys(raw.done)) {
        const p = PUZZLE.get(id);
        const d = raw.done[id];
        if (!p || !isObj(d)) continue;
        const valid = p.assign ? Object.values(p.expectAssign) : p.expect || null;
        const asked = {};
        if (isObj(d.asked)) for (const k of Object.keys(d.asked)) if (KID_IDS.has(k)) asked[k] = uniq(d.asked[k], (x) => x === 'home' || x === 'day', 2);
        s.done[id] = { at: num(d.at, 0, 4e9, 0), doors: uniq(d.doors, (x) => (valid ? valid.includes(x) : PLACE_IDS.has(x)), 8), asked, peeked: bool(d.peeked) };
      }
    }
    s.stickers = uniq(raw.stickers, (x) => LABELS.has(x), MAX_STICKERS);
    s.met = uniq(raw.met, (x) => PLACE_IDS.has(x), 400);
    s.posters = list(raw.posters, MAX_POSTERS).map(sanitizePoster).filter(Boolean);
    s.pressDraft = raw.pressDraft ? sanitizePoster(raw.pressDraft) : null;
    s.current = sanitizeCurrent(raw.current);
    if (isObj(raw.legacy)) s.legacy = { stamps: uniq(raw.legacy.stamps, (x) => PLACE_IDS.has(x), 400), journeys: uniq(raw.legacy.journeys, (x) => typeof x === 'string' && x.length < 40, 100) };
    return s;
  } catch {
    return fresh();
  }
}

/** The old quiz save ({ stamps, misses, seen, unlocked, journeys, got, players }) becomes a fresh trip that keeps what she met. */
export function migrate(old) {
  const s = fresh();
  const stamps = uniq(old.stamps, (x) => PLACE_IDS.has(x), 400);
  s.legacy = { stamps, journeys: uniq(old.journeys, (x) => typeof x === 'string' && x.length < 40, 100) };
  s.met = uniq([...stamps, ...list(old.seen, 400)], (x) => PLACE_IDS.has(x), 400);
  return s;
}

function safeGet(storage, key) {
  try { return storage ? storage.getItem(key) : null; } catch { return null; }
}
function safeSet(storage, key, text) {
  try { if (!storage) return false; storage.setItem(key, text); return true; } catch { return false; }
}

/** The store the game talks to. `storage` is injected so a test can break it. */
export function createStore({ storage = defaultStorage(), now = () => Math.floor(Date.now() / 1000) } = {}) {
  let found = null;
  let newer = false;
  const text = safeGet(storage, STORAGE_KEY);
  if (text) {
    try {
      found = JSON.parse(text);
      newer = isObj(found) && typeof found.v === 'number' && found.v > VERSION;
    } catch { found = null; }
  }
  let data = sanitize(found);
  let timer = 0;
  let saved = true;
  const api = {
    get data() { return data; },
    /** True when saves are not reaching the device (the grown-ups note says so once). */
    get unsaved() { return !saved; },
    get hasProgress() { return Object.keys(data.done).length > 0 || Boolean(data.current); },
    now,
    /** Write at once. A newer save from a newer game is never overwritten. */
    flush() {
      clearTimeout(timer);
      timer = 0;
      if (newer) return false;
      saved = safeSet(storage, STORAGE_KEY, JSON.stringify(data));
      return saved;
    },
    /** Write after a short quiet (the game calls this after every meaningful action). */
    touch() {
      clearTimeout(timer);
      timer = setTimeout(() => api.flush(), 120);
    },
    /** Put the old trip away safely and start again; prefs and posters are hers and stay. */
    newGame() {
      if (!newer) safeSet(storage, BACKUP_KEY, JSON.stringify(data));
      const next = fresh();
      next.prefs = data.prefs;
      next.posters = data.posters;
      next.pressDraft = data.pressDraft;
      // a new trip opens with the story again (it has a Skip ticket)
      next.seenIntro = false;
      next.met = data.met;
      next.legacy = data.legacy;
      data = next;
      api.flush();
    },
    /** True when an older trip is waiting in the drawer (a New game put it there). */
    get hasPrevious() {
      const t = safeGet(storage, BACKUP_KEY);
      if (!t) return false;
      try { const old = sanitize(JSON.parse(t)); return Object.keys(old.done).length > 0 || Boolean(old.current); } catch { return false; }
    },
    /** Bring the old trip back; the trip in hand goes into the drawer in its place, so neither is lost. */
    restorePrevious() {
      const t = safeGet(storage, BACKUP_KEY);
      if (!t || newer) return false;
      let old;
      try { old = sanitize(JSON.parse(t)); } catch { return false; }
      safeSet(storage, BACKUP_KEY, JSON.stringify(data));
      old.prefs = data.prefs;
      old.posters = data.posters.length >= old.posters.length ? data.posters : old.posters;
      old.pressDraft = data.pressDraft || old.pressDraft;
      data = old;
      api.flush();
      return true;
    },
    /** Finished puzzle: record, add labels and met places, once. */
    finish(id, doors, asked = {}, peeked = false) {
      const prev = data.done[id];
      data.done[id] = { at: prev?.at || now(), doors: uniq([...(prev?.doors || []), ...doors], () => true, 8), asked: { ...(prev?.asked || {}), ...asked }, peeked: prev?.peeked || peeked };
    },
    addLabel(id) {
      if (LABELS.has(id) && !data.stickers.includes(id) && data.stickers.length < MAX_STICKERS) { data.stickers.push(id); return true; }
      return false;
    },
    addMet(id) { if (PLACE_IDS.has(id) && !data.met.includes(id)) data.met.push(id); },
  };
  return api;
}

function defaultStorage() {
  try { return globalThis.localStorage; } catch { return null; }
}

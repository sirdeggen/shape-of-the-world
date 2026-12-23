// node docs/design-data/verify.mjs
// Proves every puzzle in puzzles.mjs can be solved, how many ways, and that the clue cards are fair.
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { PUZZLES, KIDS, CONTINENTS, GEO, NEW_PLACES, REPLIES, FRIENDS } from './puzzles.mjs';
import { cardHolds, setOf } from './clues.mjs';
import { solutions, ruleText, holds } from './bearing.mjs';
import { km, slerp, project, invert, TROPIC, POLAR } from './geo.mjs';
import { FACTS } from './facts.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '../..');
const atlas = JSON.parse(readFileSync(resolve(repo, 'src/games/shape-of-the-world/data/atlas.json'), 'utf8'));
const { PLACE } = await import(pathToFileURL(resolve(repo, 'src/games/shape-of-the-world/content/places.js')).href);
const out = [];
let bad = 0;
const say = (s) => { out.push(s); console.log(s); };
const fail = (s) => { bad += 1; say(`FAIL ${s}`); };
const words = (s) => s.trim().split(/\s+/).length;
const long = (where, s, max = 14) => { if (words(s) > max) fail(`${where}: ${words(s)} words: ${s}`); if (/\.\.\.|…/.test(s)) fail(`${where}: ellipsis`); };

// ---- ids: old ids stay, new ids are fresh, and each maps to a real shape -------------------------------
const US_GEO = {}; const WORLD_GEO = {};
for (const p of Object.values(PLACE)) (p.map === 'us' ? US_GEO : p.map === 'world' ? WORLD_GEO : {})[p.id] = p.geo;
for (const [id, [geo]] of Object.entries(NEW_PLACES)) {
  // the build has added the six new rows to places.js: each must now exist, on the world map, with the geo the design names
  if (!PLACE[id] || PLACE[id].geo !== geo || PLACE[id].map !== 'world') fail(`new id ${id} is missing from places.js or has the wrong shape`);
  WORLD_GEO[id] = geo;
  if (!atlas.world.shapes[geo]) fail(`new id ${id} has no shape ${geo}`);
}
say(`ids: ${Object.keys(NEW_PLACES).join(' ')} are new; every other id is an old places.js id`);

// ---- clue cards ---------------------------------------------------------------------------------------
// ---- pins: a zone or hemisphere card is judged at the place's town pin, so every pin must sit a few visible degrees from the line ----
const LINES = { tropics: [TROPIC, -TROPIC], arctic: [POLAR], temperate: [TROPIC, -TROPIC, POLAR, -POLAR] };
function pinMargins(p) {
  const cards = p.assign ? p.letters.flatMap((l) => l.cards) : p.cards;
  for (const c of cards) {
    if (c.type !== 'zone' && c.type !== 'hemi') continue;
    const lines = c.type === 'hemi' ? [0] : LINES[c.arg];
    for (const id of p.pool) {
      const lat = FACTS[id].home[1];
      const gap = Math.min(...lines.map((l) => Math.abs(lat - l)));
      if (gap < 1.5) fail(`${p.id} pin ${FACTS[id].home[0]} (${id}) is only ${gap.toFixed(2)} degrees from a line used by card "${c.text}"`);
    }
  }
}
const rows = [];
for (const p of PUZZLES) {
  let info = '';
  if (p.kind === 'clue') pinMargins(p);
  for (const l of p.letter || []) long(`${p.id} letter`, l);
  for (const k of [p.from, p.to].flat()) if (k && k !== 'audrey' && !KIDS[k] && !FRIENDS.includes(k)) fail(`${p.id} unknown person ${k}`);
  const reps = REPLIES[p.id.replace('.', '_')];
  if (p.kind !== 'inlay' && p.kind !== 'bearing' || p.id === 'p2.1') { /* replies checked below */ }
  if (p.kind === 'inlay') {
    const all = [...p.seated, ...p.tray];
    if (new Set(all).size !== 7 || all.length !== 7) fail(`${p.id} needs all seven pieces once`);
    for (const id of all) if (!atlas.continents.shapes[GEO[id]]) fail(`${p.id} missing shape ${id}`);
    for (const [piece, hole] of p.solution) if (piece !== hole || !p.tray.includes(piece)) fail(`${p.id} bad solution ${piece}`);
    if (p.oceans) {
      const [sx] = [1]; // grown by 28 px; on a 620 px board 1 unit = 0.646 px, so slop = 43 units
      const slop = 28 / 0.646;
      for (const a of p.oceans) for (const b of p.oceans) if (a !== b) for (const [cx, cy, rx, ry] of a.e) for (const [bx, by] of b.e) {
        if (((bx - cx) / (rx + slop)) ** 2 + ((by - cy) / (ry + slop)) ** 2 <= 1) fail(`${p.id} ocean ${a.id} (grown by ${Math.round(slop)} units) reaches the centre of ${b.id}`);
      }
      info = `${p.tray.length} pieces, 5 oceans, old puzzle (${p.pangaea.piece} against ${p.pangaea.anchor})`;
    } else info = `${p.tray.length} pieces`;
    if (p.notes) for (const n of Object.values(p.notes)) long(`${p.id} note`, n);
  }
  if (p.kind === 'bearing') {
    const s = solutions(p);
    if (!s.length) fail(`${p.id} has no solution`);
    p.solutionCount = s.length;
    const at = { ...p.fixed, ...p.solution };
    if (!p.rules.every((r) => holds(r, at, p.grid) === true)) fail(`${p.id} stored solution breaks a rule`);
    for (const r of p.rules) long(`${p.id} rule`, ruleText(r), 11);
    // every rule must matter: dropping it must give more solutions
    for (const r of p.rules) { const d = solutions({ ...p, rules: p.rules.filter((x) => x !== r) }).length; if (d <= s.length) fail(`${p.id} rule "${ruleText(r)}" changes nothing`); }
    info = `${s.length} solutions; ${p.rules.length} sentences; north is ${p.grid.north}; stored ${JSON.stringify(p.solution)}`;
  }
  if (p.kind === 'clue') {
    const reps2 = reps || {};
    for (const [k, v] of Object.entries(reps2)) { long(`${p.id} ${k} home`, v.home); long(`${p.id} ${k} day`, v.day); if (!KIDS[k]) fail(`${p.id} reply from unknown ${k}`); }
    for (const id of p.pool) if (!(p.board === 'us' ? US_GEO : WORLD_GEO)[id]) fail(`${p.id} pool id ${id} is not a place`);
    for (const id of p.pool) if (!(p.board === 'us' ? atlas.us.shapes : atlas.world.shapes)[(p.board === 'us' ? US_GEO : WORLD_GEO)[id]]) fail(`${p.id} no shape for ${id}`);
    if (p.assign) {
      const sets = p.letters.map((l) => ({ id: l.id, set: setOf(l.cards, p.pool, p.board) }));
      for (const l of p.letters) for (const c of l.cards) long(`${p.id} card`, c.text, 12);
      const sols = [];
      (function go(i, used, acc) { if (i === sets.length) { sols.push({ ...acc }); return; } for (const c of sets[i].set) if (!used.has(c)) { used.add(c); acc[sets[i].id] = c; go(i + 1, used, acc); used.delete(c); delete acc[sets[i].id]; } })(0, new Set(), {});
      if (sols.length !== 1) fail(`${p.id} assignment solutions ${sols.length}`);
      if (JSON.stringify(sols[0]) !== JSON.stringify(p.expectAssign)) fail(`${p.id} assignment differs ${JSON.stringify(sols[0])}`);
      for (const l of p.letters) if (!KIDS[l.to]) fail(`${p.id} ${l.to}`);
      info = `each letter alone: ${sets.map((s) => `${s.id}=[${s.set}]`).join(' ')}; together exactly 1 way; start with the letter that has one door`;
    } else {
      const v = setOf(p.cards, p.pool, p.board);
      if (JSON.stringify(v) !== JSON.stringify(p.expect)) fail(`${p.id} valid [${v}] expected [${p.expect}]`);
      for (const id of p.solution) if (!v.includes(id)) fail(`${p.id} solution ${id} is not valid`);
      const parts = [];
      const scope = p.sealed ? p.cards.filter((c) => c.outside) : p.cards;
      const scopeSet = setOf(scope, p.pool, p.board);
      p.cards.forEach((c) => long(`${p.id} card`, c.text, 12));
      // R1: a card alone leaves at least two. R2: dropping a card widens the answer (within its group). R3: each card has a decoy with a note.
      for (const c of p.cards) {
        const group = p.sealed && !c.outside ? p.cards : scope;
        const base = p.sealed && !c.outside ? v : scopeSet;
        const alone = setOf([c], p.pool, p.board).length;
        const dropped = setOf(group.filter((x) => x !== c), p.pool, p.board);
        const decoys = p.pool.filter((id) => !cardHolds(c, id, p.board) && group.filter((x) => x !== c).every((x) => cardHolds(x, id, p.board)));
        if (alone < 2 && !(p.sealed && !c.outside)) fail(`${p.id} card ${c.id} alone leaves ${alone}`);
        if (dropped.length <= base.length) fail(`${p.id} card ${c.id} is not needed`);
        const noted = decoys.filter((d) => p.nearMiss?.[d]);
        if (!noted.length) fail(`${p.id} card ${c.id} has no decoy note (decoys: ${decoys})`);
        parts.push(`${c.id}: alone ${alone}, without it [${dropped}], decoys [${decoys}]`);
      }
      for (const id of Object.keys(p.nearMiss || {})) { if (v.includes(id)) fail(`${p.id} nearMiss ${id} is actually valid`); if (!p.pool.includes(id)) fail(`${p.id} nearMiss ${id} not in pool`); long(`${p.id} nearMiss ${id}`, p.nearMiss[id]); }
      if (p.sealed && JSON.stringify(scopeSet) !== JSON.stringify(p.outsideExpect)) fail(`${p.id} outside cards leave [${scopeSet}]`);
      info = `valid [${v}]${p.sealed ? `; outside cards leave [${scopeSet}], the sealed card decides` : ''}; ${parts.join(' ; ')}`;
    }
  }
  if (p.kind === 'string') {
    const D = km(p.a.ll, p.b.ll);
    const pa = project(p.a.ll); const pb = project(p.b.ll);
    const flatMid = invert([(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2]);
    const viaFlat = km(p.a.ll, flatMid) + km(flatMid, p.b.ll);
    let top = -90; for (let i = 0; i <= 200; i += 1) top = Math.max(top, slerp(p.a.ll, p.b.ll, i / 200)[1]);
    const longWay = 2 * Math.PI * 6371.0088 - D;
    p.geodesicKm = Math.round(D); p.flatKm = Math.round(viaFlat); p.handle = slerp(p.a.ll, p.b.ll, 0.5).map((v) => Math.round(v * 10) / 10);
    const hd = km(p.a.ll, p.solution.handle) + km(p.solution.handle, p.b.ll);
    if (hd > D * (1 + p.tol)) fail(`${p.id} stored handle string is ${Math.round(hd)} km, over tolerance`);
    if (!(viaFlat > D * (1 + p.tol * 3))) fail(`${p.id} flat line is not clearly longer`);
    info = `great circle ${Math.round(D)} km, peaks at ${top.toFixed(1)} N; string via the flat-map midpoint ${Math.round(viaFlat)} km (+${((viaFlat / D - 1) * 100).toFixed(1)}%); the long way round is ${Math.round(longWay)} km; stored solution: handle at [lon, lat] ${p.handle}; tolerance ${(p.tol * 100).toFixed(1)}%`;
  }
  if (p.kind === 'route') {
    const adj = {}; const add = (A, a, b) => { (A[a] ||= new Set()).add(b); (A[b] ||= new Set()).add(a); };
    for (const [a, b] of p.land) { if (!p.nodes[a] || !p.nodes[b]) fail(`${p.id} unknown node ${a}-${b}`); add(adj, a, b); }
    for (const [a, b, w] of p.narrow) { if (w > p.seaLimitKm) fail(`${p.id} narrow ${a}-${b} too wide`); add(adj, a, b); }
    for (const [a, b, w] of p.sea) { if (w <= p.seaLimitKm) fail(`${p.id} sea ${a}-${b} is allowed`); if (!p.nodes[a] || !p.nodes[b]) fail(`${p.id} unknown sea node`); }
    const full = {}; for (const [k, v] of Object.entries(adj)) full[k] = new Set(v); for (const [a, b] of p.sea) add(full, a, b);
    const shortest = (A, goal) => { const q = [[p.start]]; const seen = new Set([p.start]); while (q.length) { const path = q.shift(); const n = path.at(-1); if (n === goal) return path; for (const m of A[n] || []) if (!seen.has(m)) { seen.add(m); q.push([...path, m]); } } return null; };
    const paths = (goal) => { const r = []; (function go(n, seen, path) { if (n === goal) { r.push([...path]); return; } for (const m of adj[n] || []) if (!seen.has(m)) { seen.add(m); path.push(m); go(m, seen, path); path.pop(); seen.delete(m); } })(p.start, new Set([p.start]), [p.start]); return r; };
    const parts = [];
    for (const g of p.goals) {
      const ps = paths(g.node);
      const land = shortest(adj, g.node); const cut = shortest(full, g.node);
      if (ps.length < 2) fail(`${g.node}: only ${ps.length} routes`);
      if (!(cut.length < land.length)) fail(`${g.node}: the sea shortcut is not shorter (${cut.length - 1} vs ${land.length - 1} hops)`);
      const st = p.solution[g.kid];
      const okPath = st && st[0] === p.start && st.at(-1) === g.node && st.every((n, i) => i === 0 || adj[st[i - 1]].has(n));
      if (!okPath) fail(`${p.id} stored route for ${g.kid} is not a land route`);
      parts.push(`${g.kid} to ${p.nodes[g.node][0]}: ${ps.length} land routes, shortest ${land.length - 1} hops (${land.join('>')}); a sea shortcut would be ${cut.length - 1} hops (${cut.join('>')})`);
    }
    for (const k of Object.keys(REPLIES.p6_2)) { long(`p6.2 ${k}`, REPLIES.p6_2[k].home); long(`p6.2 ${k}`, REPLIES.p6_2[k].day); }
    info = parts.join(' | ');
  }
  if (p.kind === 'tour') {
    const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
    const len = (order) => { let d = 0; let prev = p.home.ll; for (const id of order) { const s = p.stops.find((x) => x.id === id); d += km(prev, s.ll); prev = s.ll; } return d + km(prev, p.home.ll); };
    const all = perms(p.stops.map((s) => s.id)).map((o) => ({ o, d: len(o) })).sort((a, b) => a.d - b.d);
    const ok = all.filter((r) => r.d <= p.bagKm);
    const loops = new Set(ok.map((r) => [r.o.join(), [...r.o].reverse().join()].sort()[0]));
    const below = ok.at(-1).d; const above = all.find((r) => r.d > p.bagKm).d;
    if (Math.abs(len(p.solution) - all[0].d) > 1) fail(`${p.id} stored solution is not the best`);
    if (loops.size < 2) fail(`${p.id} needs two different loops that fit`);
    if (p.bagKm - below < p.minMarginKm || above - p.bagKm < p.minMarginKm) fail(`${p.id} bag margin too small (${Math.round(p.bagKm - below)} / ${Math.round(above - p.bagKm)})`);
    info = `best ${Math.round(all[0].d)} km, worst ${Math.round(all.at(-1).d)} km; the bag (${p.bagKm} km) fits ${ok.length} of ${all.length} orders = ${loops.size} different loops: ${[...loops].map((l) => l.split(',').join('>')).join(' ; ')}; margins ${Math.round(p.bagKm - below)} km under and ${Math.round(above - p.bagKm)} km over`;
  }
  // every `to` child answers with two lines of 14 words or fewer
  if (p.kind !== 'inlay' && p.kind !== 'bearing' && !p.assign && !reps) fail(`${p.id} has no replies`);
  rows.push({ id: p.id, d: p.d, kind: p.kind, title: p.title, info });
  say(`${p.id} d${p.d} ${p.kind} "${p.title}": ${info}`);
}
for (const [k, r] of Object.entries(REPLIES)) for (const [kid, v] of Object.entries(r)) { long(`${k} ${kid} home`, v.home); long(`${k} ${kid} day`, v.day); }
// bearing replies exist for p2.x
for (const id of ['p2_1', 'p2_2', 'p2_3']) if (!REPLIES[id]?.pilar) fail(`replies for ${id}`);

// ---- projection ---------------------------------------------------------------------------------
const nairobi = project([36.82, -1.29]);
if (Math.hypot(nairobi[0] - 577.7, nairobi[1] - 289.4) > 0.2) fail('projection differs from d3');
const back = invert(project([139.7, 35.7]));
if (Math.hypot(back[0] - 139.7, back[1] - 35.7) > 1e-6) fail('invert differs');
say(`projection ok (Nairobi ${nairobi.map((v) => v.toFixed(1))})`);
say(`${Object.keys(KIDS).length} children appear; ${FRIENDS.length} friends from cast.js write`);
say(bad ? `VERIFY FAIL (${bad})` : 'VERIFY OK');
if (process.argv.includes('--json')) console.log(JSON.stringify({ rows, puzzles: PUZZLES }, null, 1));
process.exit(bad ? 1 : 0);

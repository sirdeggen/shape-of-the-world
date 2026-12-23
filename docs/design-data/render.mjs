// node docs/design-data/render.mjs > puzzles.md : the per-puzzle sections of DESIGN.md, from the verified data.
import { PUZZLES, KIDS, REPLIES, CHAPTERS } from './puzzles.mjs';
import { solutions, ruleText } from './bearing.mjs';
import { cardHolds, setOf } from './clues.mjs';
import { FACTS } from './facts.mjs';
import { km, slerp } from './geo.mjs';

const name = (id) => KIDS[id]?.name || ({ hugh: 'Hugh', mia: 'Mia', olivia: 'Olivia', bella: 'Bella', luke: 'Luke', tristan: 'Tristan', audrey: 'Audrey' }[id] || id);
const list = (x) => [x].flat().filter(Boolean).map(name).join(' and ');
const L = [];
const out = (s = '') => L.push(s);
const grid = (p, at) => {
  const rows = [];
  const nameOf = { market: 'MKT', school: 'SCH', well: 'WEL', house: 'HOU', bridge: 'BRG', mill: 'MIL', bakery: 'BAK', chapel: 'CHA', pen: 'PEN' };
  for (let r = 0; r < p.grid.rows; r += 1) { const row = []; for (let c = 0; c < p.grid.cols; c += 1) { const hit = Object.entries(at).find(([, [x, y]]) => x === c && y === r); row.push(hit ? nameOf[hit[0]] : ' . '); } rows.push(row.join(' ')); }
  const rose = { up: 'North is up.', left: 'North is on the LEFT (east is up).', down: 'North is down.', right: 'North is right.' }[p.grid.north];
  return `\`\`\`\n${rows.join('\n')}\n\`\`\`\n${rose}`;
};
out('| Puzzle | Title | Kind | Difficulty | The one new idea | Valid answers |');
out('|---|---|---|---|---|---|');
for (const p of PUZZLES) {
  let ans = '1 layout';
  if (p.kind === 'inlay') ans = '1 (shape fits)';
  if (p.kind === 'bearing') ans = `${solutions(p).length} layouts`;
  if (p.kind === 'clue' && !p.assign) ans = `${p.expect.length} door${p.expect.length > 1 ? 's' : ''}: ${p.expect.join(', ')}`;
  if (p.assign) ans = '1 assignment';
  if (p.kind === 'string') ans = 'one taut string (two ways round)';
  if (p.kind === 'route') {
    const adj = {}; const add = (a, b) => { (adj[a] ||= new Set()).add(b); (adj[b] ||= new Set()).add(a); };
    for (const [a, b] of [...p.land, ...p.narrow]) add(a, b);
    const count = (goal) => { let n = 0; (function go(x, seen) { if (x === goal) { n += 1; return; } for (const m of adj[x] || []) if (!seen.has(m)) { seen.add(m); go(m, seen); seen.delete(m); } })(p.start, new Set([p.start])); return n; };
    ans = p.goals.map((g) => `${count(g.node)} land routes to ${g.kid}`).join(', ');
  }
  if (p.kind === 'tour') ans = '3 different loops fit the bag';
  out(`| ${p.id} | ${p.title} | ${p.kind} | ${p.d} | ${p.idea} | ${ans} |`);
}
out();
for (const ch of CHAPTERS) {
  out(`### Chapter ${ch.id}: ${ch.name}`);
  out();
  for (const p of PUZZLES.filter((x) => x.chapter === ch.id)) {
    out(`#### ${p.id} "${p.title}" (difficulty ${p.d}, kind: ${p.kind})`);
    out();
    out(`- New idea: ${p.idea}`);
    out(`- Letter from ${list(p.from)}${p.to ? `, for ${list(p.to)}` : ''}${p.finder ? `, found by ${name(p.finder)}` : ''}.`);
    out(`- Letter text, read aloud: ${p.letter.map((l) => `"${l}"`).join(' ')}`);
    if (p.kind === 'inlay') {
      out(`- Board: atlas.continents, ${p.outline} hole outlines, names ${p.names === 'on-tray' ? 'printed on the pieces' : 'shown only after a piece is seated'}.`);
      out(`- Already seated: ${p.seated.join(', ') || 'none'}. Tray (shown in this order, then shuffled by the seed of the puzzle id): ${p.tray.join(', ')}.`);
      if (p.notes) out(`- Notes on the back of the tray pieces: ${Object.entries(p.notes).map(([k, v]) => `${k}: "${v}"`).join('; ')}`);
      if (p.oceans) {
        out('- Phase 2, five ribbons (drag or tap-tap onto water). Each ocean is an ellipse `[cx, cy, rx, ry]` in atlas.continents units (a list: the Pacific has two), accepted when the drop is inside the ellipse grown by 28 screen px and on water:');
        for (const o of p.oceans) out(`  - ${o.name}: \`${JSON.stringify(o.e)}\`; seated line: "${p.oceanLine[o.id]}"`);
        out(`- Epilogue "The Old Puzzle" (optional, after all seven are home): slide ${p.pangaea.piece} and it clicks beside ${p.pangaea.anchor} at the SVG transform \`${p.pangaea.transform}\` (found by search and checked by eye: the two coasts fit). Stella says: "${p.pangaea.line}" Then: "${p.pangaea.fact}"`);
      }
      out(`- Stored solution: ${p.solution.map(([a, b]) => `${a}->${b}`).join(', ')}.`);
    }
    if (p.kind === 'bearing') {
      const s = solutions(p);
      out(`- Grid ${p.grid.cols} by ${p.grid.rows}; fixed: ${Object.entries(p.fixed).map(([k, v]) => `${k} at [${v}]`).join(', ')}; stickers in the tray: ${p.items.join(', ')}. Cells are [column, row], row 0 on top.`);
      out('- Sentences (shown in this order; each shows a tick when it is true):');
      for (const r of p.rules) out(`  - ${ruleText(r)}`);
      out(`- Solutions: **${s.length}**; any layout where every sentence is ticked wins. Stored solution (the hint ladder's "show me" aims at it, adapting to what is placed): \`${JSON.stringify(p.solution)}\``);
      out(grid(p, { ...p.fixed, ...p.solution }));
      out('- Stella lands on the house sticker. The house is the door.');
    }
    if (p.kind === 'clue' && !p.assign) {
      out(`- Board: atlas.${p.board}, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: ${p.pool.join(', ')}.${p.fragment ? ' A torn corner of the pen pal\'s drawing shows part of the answer\'s outline: it is the check after the clues, never the clue.' : ''}`);
      out('- Cards (shown in this order):');
      for (const c of p.cards) out(`  - **${c.id}** (${c.type} ${JSON.stringify(c.arg)})${c.outside === false ? ' *inside the sealed envelope*' : ''}: "${c.text}" leaves [${setOf([c], p.pool, p.board)}]`);
      out(`- Doors that tick every card: **[${p.expect}]**${p.expect.length > 1 ? ` (two or more: the first delivery ends the puzzle; the others are "another door" stickers)` : ''}. Stored solution: ${p.solution}.`);
      out('- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):');
      for (const [k, v] of Object.entries(p.nearMiss)) out(`  - ${k}: "${v}"`);
    }
    if (p.kind === 'clue' && p.assign) {
      out(`- Board: atlas.world, pool ${p.pool.join(', ')}. Five letter cards in a row; each door takes one letter, and a door that holds a letter shows its flag. Moving a letter lifts its flag.`);
      for (const l of p.letters) out(`  - **${l.id}** ${name(l.from)} to ${name(l.to)}: ${l.cards.map((c) => `"${c.text}"`).join(' ')} -> alone leaves [${setOf(l.cards, p.pool, p.board)}]`);
      out(`- One whole solution: ${JSON.stringify(p.solution)}. The order that works by thinking is a chain: L5 has one door (ES); that leaves L4 one door (CL); then L3 (PE); then L2 (COL); then L1 (MX).`);
    }
    if (p.kind === 'string') {
      out(`- Globe with pins at ${p.a.name} [lon, lat] ${JSON.stringify(p.a.ll)} and ${p.b.name} ${JSON.stringify(p.b.ll)}. A loose string starts along the straight line of the flat map (a rhumb-ish path through the flat-map midpoint). Audrey drags the string's middle (the handle) over the globe, which she can also turn.`);
      out('- The string is two great-circle pieces, pin to handle to pin. Its length is shown by the thread spool: spare thread coils out of the spool while the string is slack and goes back as it tightens.');
      out(`- Solved when the string is within ${(p.tol * 100).toFixed(1)}% of the great-circle length ${p.geodesicKm} km (so the handle is near [89.7, 69.0], over northern Siberia). The long way round (30 471 km) is also a taut string: the spool shows how much more thread it needs.`);
      out(`- Flat-map string: ${p.flatKm} km, +${((p.flatKm / p.geodesicKm - 1) * 100).toFixed(1)}%. The great circle peaks at 70.9 N, inside the Arctic Circle.`);
    }
    if (p.kind === 'route') {
      out(`- Board: a map of Europe and Africa (atlas.continents, framed on x 380..700, y 50..400, aspect of the stage). Stella starts at ${p.nodes[p.start][0]}. Perches are the nodes below (rounded stamps, lat/lon shown by the projection). Rule: "${p.rule}"`);
      out(`- Nodes [name, lat, lon]: ${Object.entries(p.nodes).map(([k, v]) => `${k} ${v[0]} (${v[1]}, ${v[2]})`).join('; ')}.`);
      out(`- Land links: ${p.land.map(([a, b]) => `${a}-${b}`).join(' ')}.`);
      out(`- Narrow crossings that are allowed (glide): ${p.narrow.map(([a, b, w]) => `${a}-${b} ${w} km`).join(', ')}.`);
      out(`- Sea shortcuts that are too wide (drawn with waves; Stella droops and says why): ${p.sea.map(([a, b, w]) => `${a}-${b} ${w} km`).join(', ')}.`);
      out(`- Two goals, two letters: ${p.goals.map((g) => `${name(g.kid)} at ${g.node}`).join('; ')}. A route is done when Stella's chain of perches joins the start to the goal.`);
      out(`- Stored solutions (shortest): ${Object.entries(p.solution).map(([k, v]) => `${name(k)}: ${v.join('>')}`).join('; ')}.`);
    }
    if (p.kind === 'tour') {
      out(`- Globe with Stella's chimney (${p.home.name}, [lon, lat] ${JSON.stringify(p.home.ll)}) and five pins. Audrey drags the five name flags into the order rack; the route draws itself as great-circle arcs, and Stella's bag drains as legs are added. Bag: ${p.bagKm} km of fish.`);
      out(`- Stops: ${p.stops.map((s) => `${s.id} ${s.name} ${JSON.stringify(s.ll)} (${name(s.kid)})`).join('; ')}.`);
      out(`- Stored best order: ${p.solution.join('>')} (round trip from the chimney).`);
    }
    // replies
    const reps = REPLIES[p.id.replace('.', '_')];
    if (reps) {
      out('- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):');
      for (const [k, v] of Object.entries(reps)) out(`  - ${name(k)} (${KIDS[k]?.tongue}, "${KIDS[k]?.hello[0]}", spoken "${KIDS[k]?.hello[1]}"): Home: "${v.home}" Day: "${v.day}"`);
    }
    out();
  }
}
console.log(L.join('\n'));

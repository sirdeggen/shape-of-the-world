// Compass placement rules on a small grid. Canonical for src/.../logic/bearing.js.
// Cells are [col,row], row 0 is the top of the screen. `north` says which screen side is north.
const DIRS = {
  up: { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] },
  left: { N: [-1, 0], E: [0, -1], S: [1, 0], W: [0, 1] },
  down: { N: [0, 1], E: [-1, 0], S: [0, -1], W: [1, 0] },
  right: { N: [1, 0], E: [0, 1], S: [-1, 0], W: [0, -1] },
};
export const dirVec = (d, north = 'up') => DIRS[north][d];
/** How far a is from b along compass direction d (positive = a lies that way from b). */
export function along(a, b, d, north = 'up') {
  const v = DIRS[north][d];
  return (a[0] - b[0]) * v[0] + (a[1] - b[1]) * v[1];
}
/** rule: {r:'N'|'E'|'S'|'W', a, b} "a is <dir> of b" (strictly, anywhere that way);
 *  {r:'beside', a, b} touching, also by a corner; {r:'corner', a}; {r:'edge', a} on the outer ring. */
export function holds(rule, at, grid) {
  const a = at[rule.a];
  const b = rule.b ? at[rule.b] : null;
  if (!a || (rule.b && !b)) return null; // not placed yet
  switch (rule.r) {
    case 'N': case 'E': case 'S': case 'W': return along(a, b, rule.r, grid.north) > 0;
    case 'beside': return Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1;
    case 'corner': return (a[0] === 0 || a[0] === grid.cols - 1) && (a[1] === 0 || a[1] === grid.rows - 1);
    case 'edge': return a[0] === 0 || a[1] === 0 || a[0] === grid.cols - 1 || a[1] === grid.rows - 1;
    default: throw new Error(`rule ${rule.r}`);
  }
}
export function solutions(p) {
  const { grid, fixed = {}, items, rules, blocked = [] } = p;
  const taken = new Set(Object.values(fixed).map((c) => c.join()));
  for (const b of blocked) taken.add(b.join());
  const cells = [];
  for (let r = 0; r < grid.rows; r += 1) for (let c = 0; c < grid.cols; c += 1) if (!taken.has([c, r].join())) cells.push([c, r]);
  const out = [];
  const at = { ...fixed };
  const used = new Set(taken);
  (function go(i) {
    if (i === items.length) {
      if (rules.every((rule) => holds(rule, at, grid) === true)) out.push(JSON.parse(JSON.stringify(at)));
      return;
    }
    for (const c of cells) {
      const k = c.join();
      if (used.has(k)) continue;
      used.add(k); at[items[i]] = c;
      // prune: rules fully placed must hold
      if (rules.every((rule) => holds(rule, at, grid) !== false)) go(i + 1);
      used.delete(k); delete at[items[i]];
    }
  })(0);
  return out;
}

const NAME = { mill: 'mill', school: 'school', bakery: 'bakery', chapel: 'chapel', bridge: 'bridge', pen: 'llama pen', well: 'well', market: 'market' };
const THE = (k) => `the ${NAME[k] || k}`;
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const WORD = { N: 'north', E: 'east', S: 'south', W: 'west' };
/** The one sentence a rule is shown and spoken as. */
export function ruleText(rule) {
  switch (rule.r) {
    case 'N': case 'E': case 'S': case 'W': return `${cap(THE(rule.a))} is ${WORD[rule.r]} of ${THE(rule.b)}.`;
    case 'beside': return `${cap(THE(rule.a))} is beside ${THE(rule.b)}.`;
    case 'corner': return `${cap(THE(rule.a))} is in a corner.`;
    case 'edge': return `${cap(THE(rule.a))} is on the edge of the map.`;
    default: throw new Error(rule.r);
  }
}

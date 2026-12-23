/** Stella's road: perches, land links, narrow crossings and the sea rule (design 3.4, route). */
const key = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

export function buildGraph(p) {
  const adj = new Map(Object.keys(p.nodes).map((n) => [n, new Set()]));
  const link = (a, b) => { adj.get(a).add(b); adj.get(b).add(a); };
  for (const [a, b] of p.land) link(a, b);
  for (const [a, b] of p.narrow) link(a, b);
  const sea = new Set(p.sea.map(([a, b]) => key(a, b)));
  return { adj, sea, isSea: (a, b) => sea.has(key(a, b)), narrow: new Set(p.narrow.map(([a, b]) => key(a, b))) };
}

/** What happens when she taps `to` with the chain ending at `end`: 'hop', 'sea' (too wide), 'back' (the last perch again) or 'no'. */
export function step(graph, chain, start, to) {
  const end = chain.length ? chain[chain.length - 1] : start;
  if (chain.length && to === end) return 'back';
  if (graph.adj.get(end)?.has(to)) return chain.includes(to) || to === start ? 'no' : 'hop';
  if (graph.isSea(end, to)) return 'sea';
  return 'no';
}

/** Is this chain joining the start to the goal? */
export const complete = (chain, goal) => chain.length > 0 && chain[chain.length - 1] === goal;
export function validChain(graph, chain, start) {
  let at = start;
  for (const n of chain) { if (!graph.adj.get(at)?.has(n)) return false; at = n; }
  return true;
}

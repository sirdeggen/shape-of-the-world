// node docs/design-data/topo-check.mjs : every neighbour listed in facts.mjs NEI must really touch, by the us-atlas topology,
// and sit roughly on the side it is listed for (centroid bearing within 75 degrees).
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
const here = dirname(fileURLToPath(import.meta.url));
const nm = resolve(here, '../../node_modules');
const { neighbors, feature } = await import(pathToFileURL(resolve(nm, 'topojson-client/src/index.js')).href);
const { geoPath, geoIdentity } = await import(pathToFileURL(resolve(nm, 'd3-geo/dist/d3-geo.mjs')).href);
const { NEI, TOUCH } = await import('./facts.mjs');
const us = JSON.parse(readFileSync(resolve(nm, 'us-atlas/states-albers-10m.json'), 'utf8'));
const fe = feature(us, us.objects.states).features;
const nb = neighbors(us.objects.states.geometries);
const path = geoPath(geoIdentity().fitExtent([[8, 8], [952, 592]], feature(us, us.objects.states)));
const POSTAL = { '01': 'AL', '02': 'AK', '04': 'AZ', '05': 'AR-US', '06': 'CA', '08': 'CO', '15': 'HI', '16': 'ID', '17': 'IL', '18': 'IN-US', '19': 'IA', '20': 'KS', '21': 'KY', '22': 'LA', '27': 'MN', '28': 'MS', '29': 'MO', '30': 'MT', '31': 'NE', '32': 'NV', '35': 'NM', '38': 'ND', '40': 'OK', '41': 'OR', '46': 'SD', '47': 'TN', '48': 'TX', '49': 'UT', '53': 'WA', '55': 'WI', '56': 'WY' };
const by = {}; fe.forEach((f, i) => { if (POSTAL[f.id]) by[POSTAL[f.id]] = { i, c: path.centroid(f) }; });
const adj = (a) => new Set(nb[by[a].i].map((j) => POSTAL[fe[j].id]).filter(Boolean));
let bad = 0;
for (const [s, d] of Object.entries(NEI)) for (const [dir, list] of Object.entries(d)) for (const n of list) {
  if (!by[n]) continue; // a neighbour outside the table (AZ, UT ...) is checked by touching only
  if (!adj(s).has(n)) { console.log('NOT ADJACENT', s, dir, n); bad += 1; continue; }
  const ang = (Math.atan2(-(by[n].c[1] - by[s].c[1]), by[n].c[0] - by[s].c[0]) * 180) / Math.PI;
  const want = { E: 0, N: 90, W: 180, S: -90 }[dir];
  if (Math.abs(((ang - want + 540) % 360) - 180) > 75) { console.log('direction odd', s, dir, n, Math.round(ang)); bad += 1; }
}
for (const [s, list] of Object.entries(TOUCH)) for (const n of list) if (by[n] && !adj(s).has(n)) { console.log('NOT TOUCHING', s, n); bad += 1; }
console.log(bad ? `TOPO FAIL (${bad})` : 'TOPO OK');
process.exit(bad ? 1 : 0);

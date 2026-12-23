import test from 'node:test';
import assert from 'node:assert/strict';
import { toDisc } from '../src/games/shape-of-the-world/art/globe.js';
import { spreadPins, placeLabels, box } from '../src/games/shape-of-the-world/logic/labels.js';
import { PUZZLES } from '../src/games/shape-of-the-world/content/puzzles.js';
import { computeLayout } from '../src/games/shape-of-the-world/layout.js';

const tour = PUZZLES.find((p) => p.id === 'p6.3');
const hits = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 && Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
// text widths of a 15 px bold name, generously (8.6 px a letter plus the label's padding and border)
const labelSize = (name) => ({ w: Math.ceil(name.length * 8.6 + 16), h: 22 });

/** The globe board as the phone, the tall tablet and the wide tablet lay it out: board size and the globe's diameter. */
function boards() {
  const out = [];
  for (const [W, H] of [[390, 844], [768, 1024], [1024, 768]]) {
    const L = computeLayout(W, H, 'globe');
    const r = L.board;
    const foot = r.h > 300 ? 38 : 30;
    const s = Math.max(60, Math.min(r.w - 48, r.h - 24 - foot - 12));
    out.push({ W, H, bw: r.w, bh: r.h, s, top: 24 });
  }
  return out;
}

test('the tour keeps every pin name clear of the other names, the other pins and the turn cue in every rotation', () => {
  const names = [...tour.stops.map((s) => ({ name: s.name, ll: s.ll, r: 28 })), { name: 'Home', ll: tour.home.ll, r: 20, fixed: true }];
  let worst = 0;
  let checked = 0;
  for (const b of boards()) {
    const left = (b.bw - b.s) / 2;
    const bounds = box(-left + 2, -b.top + 2, b.bw - 4, b.bh - 4);
    // the cue: one line, 70 + 8 + about 190 px wide at most, sitting on the board's foot and swinging 10 px either way
    const cue = box(b.bw / 2 - left - 150 - 14, b.bh - 4 - 36 - b.top - 4, 300 + 28, 36 + 8);
    for (let lon = -180; lon < 180; lon += 6) {
      for (let lat = -45; lat <= 55; lat += 10) {
        const items = [];
        names.forEach((n) => { const q = toDisc(n.ll, [lon, lat], b.s / 2, b.s / 2, b.s / 2); if (q.z > 0.04) items.push({ ...n, x: q.x, y: q.y }); });
        const pins = spreadPins(items, { min: 80, bounds: { l: 34 - left, r: b.s + left - 34, t: 34 - b.top, b: b.s + 8 } });
        const spots = placeLabels(pins.map((p) => ({ px: p.px, py: p.py, r: p.r, ...labelSize(p.name) })), { bounds, keepout: [cue] });
        const rects = pins.map((p, i) => { const { w, h } = labelSize(p.name); return box(p.px + spots[i].dx, p.py + spots[i].dy, w, h); });
        checked += 1;
        rects.forEach((a, i) => {
          for (let j = i + 1; j < rects.length; j += 1) assert.equal(hits(a, rects[j]), false, `${b.W}x${b.H} rot ${lon},${lat}: ${pins[i].name} meets ${pins[j].name}`);
          assert.equal(hits(a, cue), false, `${b.W}x${b.H} rot ${lon},${lat}: ${pins[i].name} meets the turn cue`);
          pins.forEach((p, j) => { if (j !== i) assert.equal(hits(a, box(p.px - p.r, p.py - p.r, p.r * 2, p.r * 2)), false, `${b.W}x${b.H} rot ${lon},${lat}: ${pins[i].name} lies on the ${pins[j].name} pin`); });
          assert.ok(a.l >= bounds.l - 1 && a.r <= bounds.r + 1 && a.t >= bounds.t - 1 && a.b <= bounds.b + 1, `${b.W}x${b.H} rot ${lon},${lat}: ${pins[i].name} leaves the board`);
        });
        worst = Math.max(worst, ...spots.map((s) => s.clash));
      }
    }
  }
  assert.ok(checked > 1000);
  assert.equal(worst, 0);
});

test('the globe puzzles give the phone board room for a bigger globe', () => {
  const plain = computeLayout(390, 844, '');
  const globe = computeLayout(390, 844, 'globe');
  assert.ok(globe.board.h >= plain.board.h + 60);
  assert.equal(hits(box(globe.board.x, globe.board.y, globe.board.w, globe.board.h), box(globe.tray.x, globe.tray.y, globe.tray.w, globe.tray.h)), false);
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { quizShape, silhouetteFrame } from '../src/games/shape-of-the-world/map-view.js';
import { CHAPTERS, JOURNEYS } from '../src/games/shape-of-the-world/places.js';
import {
  CLOUD_BLEED,
  SCENE_NAMES,
  TIMES,
  atlasLight,
  compassRose,
  fitFrame,
  mix,
  paintAtlas,
  paintCelebration,
  paintLocator,
  paintPassportPage,
  paintScene,
  paintScreenSky,
  paintSilhouette,
  paintStamp,
  paintValley,
  paintVignette,
  pencilSlot,
} from '../src/games/shape-of-the-world/scenery.js';

const atlas = JSON.parse(
  readFileSync(new URL('../src/games/shape-of-the-world/data/atlas.json', import.meta.url), 'utf8'),
);
const css = readFileSync(new URL('../src/games/shape-of-the-world/game.css', import.meta.url), 'utf8');
const gameSource = readFileSync(new URL('../src/games/shape-of-the-world/game.js', import.meta.url), 'utf8');

/** Tiny well-formedness check: balanced tags, one root <svg>. */
function wellFormed(svg) {
  const stack = [];
  const re = /<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g;
  let m;
  let roots = 0;
  while ((m = re.exec(svg))) {
    const [, close, name, , self] = m;
    if (self) {
      if (!stack.length) roots += 1;
      continue;
    }
    if (close) {
      assert.equal(stack.pop(), name, `mismatched </${name}>`);
    } else {
      if (!stack.length) roots += 1;
      stack.push(name);
    }
  }
  assert.equal(stack.length, 0, `unclosed: ${stack.join(',')}`);
  return roots;
}

/** Every url(#x) / href="#x" must be defined in the same string, and ids never repeat. */
function selfContained(svg) {
  const ids = new Set([...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const refs = [...svg.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map((m) => m[1] || m[2]);
  for (const r of refs) assert.ok(ids.has(r), `missing #${r}`);
  const all = [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(all.length, ids.size, 'duplicate ids inside one svg');
}

function clean(svg) {
  assert.ok(!/NaN|undefined|Infinity/.test(svg), 'bad number');
  assert.ok(!/<filter|filter=|feTurbulence|feGaussian/.test(svg), 'no filters');
  assert.ok(!/<image|data:image/.test(svg), 'no embedded images');
}

test('every scene paints in every light, as self-contained layers', () => {
  for (const scene of SCENE_NAMES) {
    for (const time of Object.keys(TIMES)) {
      const L = paintScene({ scene, time, width: 600, height: 520, stage: true });
      for (const key of ['base', 'clouds', 'cloudsLeft', 'cloudsRight', 'overlay', 'water']) {
        if (!L[key]) continue;
        clean(L[key]);
        assert.equal(wellFormed(L[key]), 1);
        selfContained(L[key]);
      }
      const v = paintVignette({ scene, time, width: 320, height: 200, locked: time === 'moon' });
      clean(v);
      assert.equal(wellFormed(v), 1);
      selfContained(v);
      assert.match(v, /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, 'a postcard can be shown as an image');
    }
  }
});

test('every chapter and journey paints a known scene at its time of day', () => {
  const times = Object.fromEntries(CHAPTERS.map((chapter) => [chapter.id, chapter.time]));
  assert.deepEqual(times, { continents: 'morning', states: 'afternoon', countries: 'golden', twins: 'moon', tour: 'dusk' });
  for (const item of [...CHAPTERS, ...JOURNEYS]) {
    assert.ok(SCENE_NAMES.includes(item.scene), `${item.id} scene ${item.scene}`);
    assert.ok(TIMES[item.time], `${item.id} time ${item.time}`);
  }
});

test('same options give the same art; seeds change it', () => {
  const a = paintVignette({ scene: 'countries', width: 300, height: 400 });
  const b = paintVignette({ scene: 'countries', width: 300, height: 400 });
  const c = paintVignette({ scene: 'countries', width: 300, height: 400, seed: 99 });
  assert.equal(a, b);
  assert.notEqual(a, c);
  assert.equal(paintValley({ width: 1024, height: 768 }), paintValley({ width: 1024, height: 768 }));
});

test('size budgets for an old iPad', () => {
  for (const scene of SCENE_NAMES) {
    const v = paintVignette({ scene, width: 300, height: 390 });
    assert.ok(v.length < 80_000, `${scene} vignette ${v.length}`);
    const L = paintScene({ scene, width: 590, height: 540, stage: true });
    assert.ok(L.base.length < 55_000, `${scene} base ${L.base.length}`);
    assert.ok(L.clouds.length < 40_000, `${scene} clouds ${L.clouds.length}`);
  }
  for (const time of ['golden', 'morning', 'dusk', 'moon']) {
    const sky = paintScreenSky({ width: 1024, height: 768, time });
    clean(sky.svg);
    selfContained(sky.svg);
    assert.ok(sky.svg.length < 30_000);
  }
  const valley = paintValley({ width: 1366, height: 1024 });
  clean(valley);
  selfContained(valley);
  assert.ok(valley.length < 70_000, `valley ${valley.length}`);
});

test('atlas: three stacked layers with one viewBox, lit places on top', () => {
  const map = atlas.world;
  const frame = [400, 80, 160, 140];
  const out = paintAtlas(map, '380', frame, { label: 'Italy on the map', px: 590 });
  for (const key of ['map', 'light', 'place']) {
    clean(out[key]);
    assert.equal(wellFormed(out[key]), 1);
    selfContained(out[key]);
    assert.match(out[key], /viewBox="400 80 160 140"/);
  }
  assert.match(out.map, /aria-label="Italy on the map"/);
  assert.ok(out.place.includes(map.shapes['380'].d));
  const many = paintAtlas(map, ['380', '250'], map.vb, { mood: 'moon', light: false });
  assert.equal(many.light, '');
  assert.equal((many.place.match(/paint-order="stroke"/g) || []).length, 4);
  const none = paintAtlas(map, null, map.vb);
  assert.equal(none.light, '');
  assert.equal(none.place, '');
  const loc = paintLocator(map, frame);
  clean(loc);
  assert.equal(wellFormed(loc), 1);
  assert.deepEqual(fitFrame([100, 100, 50, 100], 1.5), [50, 100, 150, 100]);
  assert.deepEqual(fitFrame([0, 0, 300, 100], 1), [0, -100, 300, 300]);
});

test('stamps, pencil slots, passport paper, silhouette, rose, celebration', () => {
  const tx = quizShape(atlas.us.shapes['48']);
  for (const kind of ['round', 'post', 'oval']) {
    const s = paintStamp(tx, { id: 'TX', kind, label: 'Texas' });
    clean(s);
    assert.equal(wellFormed(s), 1);
    selfContained(s);
    assert.match(s, /aria-label="Texas"/);
  }
  const passportMask = paintStamp(tx, { id: 'TX', scope: 'pp' }).match(/mask id="([^"]+)"/)[1];
  const finishMask = paintStamp(tx, { id: 'TX', scope: 'fin' }).match(/mask id="([^"]+)"/)[1];
  assert.notEqual(passportMask, finishMask, 'one place on two pages keeps two masks');
  const pencil = pencilSlot(tx, { label: 'Texas' });
  clean(pencil);
  assert.match(pencil, /stroke-dasharray/);
  for (const spread of [true, false]) {
    const p = paintPassportPage({ width: 700, height: 560, spread });
    clean(p);
    selfContained(p);
  }
  const sil = paintSilhouette(tx, silhouetteFrame(tx.b), { label: 'A mystery "shape"' });
  assert.match(sil, /aria-label="A mystery &quot;shape&quot;"/);
  assert.equal(wellFormed(compassRose(96)), 1);
  const cel = paintCelebration({ width: 600, height: 500 });
  selfContained(cel.beams);
  selfContained(cel.sweep);
  assert.equal(wellFormed(cel.bird), 1);
});

test('the quiz silhouette is never mirrored or reflected, and has no seams', () => {
  for (const geo of ['50', '33', '01', '28']) {
    const shape = quizShape(atlas.us.shapes[geo]);
    const sil = paintSilhouette(shape, silhouetteFrame(shape.b));
    assert.doesNotMatch(sil, /scale\(\s*-|scale\([^)]*,\s*-|scale\(1 -1\)|<use/);
    assert.doesNotMatch(sil, /fill="none"/, 'rim and ink sit under the fill');
  }
  const europe = quizShape(atlas.continents.shapes.europe);
  assert.doesNotMatch(paintSilhouette(europe, silhouetteFrame(europe.b)), /fill="none"/);
});

test('motion is transform and opacity only, and reduced motion stops it', () => {
  const frames = [...css.matchAll(/@keyframes[^{]+\{([\s\S]*?\})\s*\}/g)].map((m) => m[1]);
  assert.ok(frames.length >= 6);
  for (const body of frames) {
    const props = [...body.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
    for (const p of props) assert.ok(['transform', 'opacity'].includes(p), `animates ${p}`);
  }
  const reduced = css.slice(css.indexOf('prefers-reduced-motion'));
  for (const selector of ['.tk-clouds', '.tk-water', '.sow-hero .lids', '.tk-beams', '.is-open .tk-sweep']) {
    assert.ok(reduced.includes(selector), selector);
  }
  assert.match(reduced, /\.sow\.screen \*,[\s\S]*?transition: none !important/);
  assert.doesNotMatch(css, /filter\s*:/);
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
});

test('every painted or absolute layer sits in a positioned box (the chapter-card bug)', () => {
  const rule = (selector) => {
    const at = css.indexOf(`${selector} {`);
    assert.ok(at >= 0, `${selector} rule`);
    return css.slice(at, css.indexOf('}', at));
  };
  for (const selector of ['.sow-card-art', '.sow-stage', '.sow-page', '.sow-finish-card', '.sow-mymap', '.sow-card', '.sow-slot-art']) {
    assert.match(rule(selector), /position:\s*(relative|absolute)/, selector);
  }
  assert.match(rule('.sow-atlas'), /position:\s*absolute/);
  // Postcards are images now, never whole maps inside a card.
  assert.doesNotMatch(gameSource, /renderMap\(/);
  assert.doesNotMatch(css, /\.eye\b/);
});

test('the framing plane stands in front of the drifting clouds', () => {
  for (const scene of SCENE_NAMES) {
    const L = paintScene({ scene, width: 590, height: 520, stage: true });
    assert.ok(L.front, `${scene} has a front plane`);
    clean(L.front);
    assert.equal(wellFormed(L.front), 1);
    selfContained(L.front);
    assert.match(L.front, /class="tk-layer tk-front"/);
    // The cloud layers bleed past both sides, so a drift never shows their edge.
    const bleed = Math.round(590 * CLOUD_BLEED * 10) / 10;
    for (const key of ['clouds', 'cloudsLeft', 'cloudsRight']) {
      assert.match(L[key], new RegExp(`viewBox="-${bleed} 0 ${590 + bleed * 2} 520"`), `${scene} ${key}`);
    }
  }
  const at = css.indexOf('.tk-layer.tk-clouds {');
  const rule = css.slice(at, css.indexOf('}', at));
  assert.match(rule, new RegExp(`width:\\s*${100 + CLOUD_BLEED * 200}%`));
  assert.match(rule, new RegExp(`left:\\s*-${CLOUD_BLEED * 100}%`));
  // The stage and the finish stack sky and land, clouds, shimmer, then the near plane.
  assert.match(gameSource, /layers\.base \+ layers\.clouds \+ layers\.water \+ layers\.front \+ layers\.overlay/);
  assert.match(gameSource, /cloudsLeft\}\$\{layers\.cloudsRight\}\$\{layers\.front\}/);
  // The chapter-end evening keeps the parted sky: it never brings back the whole drifting bank.
  assert.doesNotMatch(gameSource, /evening\.clouds\}/);
});

test('one light falls on the found place, from one side, with no hard end', () => {
  const place = [420, 180, 30, 24];
  const frame = [300, 100, 300, 240];
  const L = atlasLight([place], frame, { prefix: 'x' });
  const starts = [...L.inner.matchAll(/M(-?[\d.]+) (-?[\d.]+) L/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.ok(starts.length >= 3);
  for (const [x, y] of starts) assert.deepEqual([x, y], L.origin.map((v) => Math.round(v * 10) / 10));
  // Every shaft's far end is near the place: none lands on a neighbour.
  const tips = [...L.inner.matchAll(/L(-?[\d.]+) (-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  for (const [x, y] of tips) assert.ok(Math.hypot(x - L.cx, y - L.cy) < L.reach * 1.3, `tip ${x},${y}`);
  assert.match(L.defs, /gradientUnits="userSpaceOnUse"/);
  assert.doesNotMatch(L.defs, /x1="0" y1="0" x2="1" y2="1"/, 'no box-shaped beam gradient');
});

test('the valley is painted in the strip under the cards, and the moon keeps clear of the quiz shape', () => {
  for (const [width, height, horizon] of [[1024, 768, 0.8], [768, 1024, 0.88], [1366, 1024, 0.83]]) {
    const svg = paintValley({ width, height, horizon });
    const group = svg.slice(svg.indexOf('-refl">'), svg.indexOf('</g>', svg.indexOf('-refl">')));
    const ys = [...group.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2]));
    assert.ok(ys.length > 20);
    assert.ok(Math.min(...ys) >= height * (horizon - 0.035), `nothing mirrored hides behind the cards (${Math.min(...ys)})`);
  }
  const moon = paintScene({ scene: 'twins', time: 'moon', width: 600, height: 520, stage: true }).base;
  const [, cx, cy] = moon.match(/<circle cx="([\d.]+)" cy="([\d.]+)" r="[\d.]+" fill="#fbf3d8"\/>/);
  assert.ok(Number(cx) > 600 * 0.84 && Number(cy) < 520 * 0.14, `moon at ${cx},${cy}`);
  assert.match(moon, /moonpath/, 'a silver path lies under the moon');
});

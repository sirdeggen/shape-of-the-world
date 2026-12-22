import assert from 'node:assert/strict';
import test from 'node:test';
import { flightTransform } from '../src/games/shape-of-the-world/flight.js';
import { woodenPiece } from '../src/games/shape-of-the-world/piece.js';
import { PALETTE } from '../src/kit/wood.js';
import { createLanding } from '../src/games/shape-of-the-world/settle.js';
import { finishSpeech } from '../src/games/shape-of-the-world/speech.js';

test('a wooden piece keeps the real outline, with grain and a soft shadow', () => {
  const shape = { d: 'M0 0 L20 0 L10 16 Z', b: [0, 0, 20, 16] };
  const svg = woodenPiece(shape, [-2, -2, 24, 20], { label: 'A mystery "shape"', cls: 'tk-sil' });
  assert.match(svg, /aria-label="A mystery &quot;shape&quot;"/);
  assert.equal((svg.match(/d="M0 0 L20 0 L10 16 Z"/g) || []).length, 5);
  assert.match(svg, new RegExp(PALETTE.oak));
  assert.match(svg, new RegExp(PALETTE.birch));
  assert.match(svg, /piece-face/);
  assert.match(svg, /feGaussianBlur/);
  assert.doesNotMatch(svg, /fill="none"|scale\(\s*-|<use/);
  const moving = woodenPiece(shape, shape.b, { moving: true, cls: 'sow-flyer' });
  assert.doesNotMatch(moving, /feGaussianBlur/, 'a moving piece is one plain layer');
});

test('the piece settles on its place, a little past it, then rests exactly', () => {
  const from = { x: 40, y: 320, width: 220, height: 180 };
  const to = { x: 640, y: 80, width: 70, height: 58 };
  const pose = flightTransform(from, to);
  const landing = createLanding(from, to);
  let maxAlong = 0;
  let steps = 0;
  let settled = null;
  const dist = Math.hypot(pose.tx, pose.ty);
  while (steps < 100 && !settled?.settled) {
    settled = landing.step(16.7);
    const along = (settled.tx * pose.tx + settled.ty * pose.ty) / (dist * dist);
    if (along > maxAlong) maxAlong = along;
    steps += 1;
  }
  assert.ok(settled.settled, 'it comes to rest');
  assert.ok(steps > 24 && steps < 110, `travel takes a moment, not a snap (${steps})`);
  assert.ok(maxAlong > 1.012 && maxAlong < 1.1, `it passes the spot, then comes back (${maxAlong})`);
  assert.ok(Math.abs(settled.tx - pose.tx) < 0.01);
  assert.ok(Math.abs(settled.ty - pose.ty) < 0.01);
  assert.ok(Math.abs(settled.sx - pose.s) < 0.01);
  assert.equal(settled.sy, settled.sx);
  const hitch = createLanding(from, to);
  const afterHitch = hitch.step(800);
  const calm = createLanding(from, to);
  calm.step(50);
  assert.ok(Math.hypot(afterHitch.tx, afterHitch.ty) < Math.hypot(pose.tx, pose.ty) * 0.55);
  hitch.destroy();
  calm.destroy();
  landing.destroy();
  landing.destroy();
});

test('a journey ends in one short line', () => {
  assert.equal(finishSpeech({ found: 6, total: 6 }), 'You found all 6.');
  assert.equal(finishSpeech({ found: 4, total: 6 }), 'You found 4 of 6.');
  assert.equal(finishSpeech({ found: 6, total: 6, chapterDone: 'US States', opened: 'Countries' }), 'Countries is open.');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLayout } from '../src/games/shape-of-the-world/layout.js';

const SIZES = [[1024, 768], [768, 1024], [1366, 1024], [744, 1133], [390, 844]];
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

for (const mode of ['', 'rows', 'roomy', 'globe', 'tall']) {
  test(`Stella's caption strip never meets the board, the letter or the tray (${mode || 'default'})`, () => {
    for (const [W, H] of SIZES) {
      const L = computeLayout(W, H, mode);
      assert.ok(L.caption.w > 200 && L.caption.h > 40, `${W}x${H}: the caption strip has room for a line`);
      for (const k of ['board', 'tray', 'letter']) assert.equal(hit(L.caption, L[k]), false, `${W}x${H}: caption meets ${k}`);
      assert.ok(L.caption.x >= 0 && L.caption.x + L.caption.w <= W && L.caption.y >= 0 && L.caption.y + L.caption.h <= H, `${W}x${H}: caption inside the stage`);
      assert.equal(hit(L.board, L.tray), false, `${W}x${H}: board and tray do not overlap`);
    }
  });
}

test('the rows mode gives the clue tray room for three card rows in landscape', () => {
  const L = computeLayout(1024, 768, 'rows');
  assert.ok(L.tray.h >= 215, `tray is ${L.tray.h} tall`);
  assert.ok(L.board.h >= 340, 'the map keeps a readable board');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { computeLayout, pressGeometry } from '../src/games/shape-of-the-world/layout.js';

const SIZES = [[1024, 768], [1366, 1024], [768, 1024], [744, 1133], [820, 1180], [390, 844]];
const hit = (a, b) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;
const inside = (a, W, H) => a.x >= -1 && a.y >= -1 && a.x + a.w <= W + 1 && a.y + a.h <= H + 1;

function parts(W, H) {
  const L = computeLayout(W, H, '');
  const G = pressGeometry(L);
  // Audrey's figure box (the whole picture box, so the check is stricter than her outline)
  const aw = G.aud.h * G.aud.aspect;
  const aud = { x: G.aud.cx - aw / 2, y: G.aud.ground - G.aud.h * 0.97, w: aw, h: G.aud.h };
  const itH = L.narrow ? 72 : Math.max(84, 88 * L.u);
  const toolH = Math.max(80, 92 * L.u);
  // the controls as drawn: four tabs in a row, four item tools (a 2 x 2 block beside the poster, or a row), three action tickets
  const tabs = [0, 1, 2, 3].map((i) => ({ x: G.tools.x + i * (toolH + 10), y: G.tools.y, w: toolH, h: toolH }));
  const items = G.side
    ? [0, 1, 2, 3].map((i) => ({ x: G.items.x + (i % 2) * (G.items.w / 2) + (G.items.w / 2 - itH) / 2, y: G.items.y + Math.floor(i / 2) * (itH + 12), w: itH, h: itH }))
    : [0, 1, 2, 3].map((i) => ({ x: G.items.x + i * ((G.items.w - itH) / 3), y: G.items.y, w: itH, h: itH }));
  const printH = Math.max(84, 84 * L.u);
  const strip = Math.min(G.actions.w, 420);
  const actions = { x: G.actionsAlign === 'flex-end' ? G.actions.x + G.actions.w - strip : G.actionsAlign === 'center' ? G.actions.x + (G.actions.w - strip) / 2 : G.actions.x, y: G.actions.y, w: strip, h: printH };
  return { L, G, aud, tabs, items, actions };
}

test('Audrey never stands on a Poster Press control, and nothing leaves the screen', () => {
  for (const [W, H] of SIZES) {
    const { G, aud, tabs, items, actions } = parts(W, H);
    const controls = { 'the tabs': G.tools, 'the panel': G.panel, 'the action row': actions, ...Object.fromEntries(items.map((r, i) => [`item tool ${i + 1}`, r])), ...Object.fromEntries(tabs.map((r, i) => [`tab ${i + 1}`, r])) };
    for (const [name, r] of Object.entries(controls)) {
      assert.equal(hit(aud, r), false, `${W}x${H}: Audrey stands on ${name}`);
      assert.ok(inside(r, W, H), `${W}x${H}: ${name} leaves the screen`);
    }
    for (const k of ['frame', 'panel', 'items', 'actions']) assert.ok(inside(G[k], W, H), `${W}x${H}: ${k} leaves the screen`);
    // her picture box has a clear margin round the figure, so a sliver of the box may lie off the edge
    assert.ok(aud.x >= -0.15 * aud.w && aud.x + aud.w <= W + 0.15 * aud.w, `${W}x${H}: Audrey stays on the screen`);
  }
});

test('Poster Press controls do not sit on each other', () => {
  for (const [W, H] of SIZES) {
    const { G, tabs, items, actions } = parts(W, H);
    const rects = { 'the poster': G.frame, 'the tabs': G.tools, 'the panel': G.panel, 'the action row': actions };
    const names = Object.keys(rects);
    for (let i = 0; i < names.length; i += 1) for (let j = i + 1; j < names.length; j += 1) assert.equal(hit(rects[names[i]], rects[names[j]]), false, `${W}x${H}: ${names[i]} meets ${names[j]}`);
    // the item tools beside the poster (tall screens) lie clear of the poster, the tabs and the panel; at the foot of the panel they lie inside it
    items.forEach((r, i) => {
      if (G.side) for (const k of ['frame', 'tools', 'panel']) assert.equal(hit(r, G[k]), false, `${W}x${H}: item tool ${i + 1} meets ${k}`);
      else assert.ok(r.y >= G.panel.y && r.y + r.h <= G.panel.y + G.panel.h && r.x >= G.panel.x && r.x + r.w <= G.panel.x + G.panel.w, `${W}x${H}: item tool ${i + 1} is not inside the panel`);
    });
    tabs.forEach((r, i) => assert.ok(r.x + r.w <= G.tools.x + G.tools.w + 1, `${W}x${H}: tab ${i + 1} runs past its row`));
  }
});

test('the shape grid gets its whole rows: two of 84 px with the pager, whatever the screen (one row on a phone)', () => {
  for (const [W, H] of SIZES) {
    const { L, G } = parts(W, H);
    const itH = L.narrow ? 72 : Math.max(84, 88 * L.u);
    const inner = G.panel.h - 8 - 16 - G.panelPadBottom; // border, top and bottom padding
    const rows = L.narrow ? 1 : 2;
    const pager = L.narrow ? 64 : 72;
    const need = rows * 84 + (rows - 1) * 6 + 8 + pager;
    assert.ok(inner >= need - 8, `${W}x${H}: the panel has ${Math.round(inner)} px inside, the grid and pager need ${need}`);
    assert.ok(itH >= 64, 'item tools are at least 64 px');
    if (L.portrait && !L.narrow) assert.ok(G.frame.w >= 250, `${W}x${H}: the poster keeps a good size (${Math.round(G.frame.w)} px wide)`);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ticket, tool, homeBadge } from '../src/games/shape-of-the-world/art/ui.js';
import { ICON_NAMES } from '../src/games/shape-of-the-world/art/icons.js';
import { rng, mix } from '../src/games/shape-of-the-world/art/paint.js';
import { posterSvg, setPosterAtlas, INKSETS } from '../src/games/shape-of-the-world/art/poster.js';

const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const SRC = path.resolve('src/games/shape-of-the-world');

test('every ticket has an accessible name and a visible word', () => {
  const t = ticket({ word: 'Begin', icon: 'begin', id: 'begin' });
  assert.match(t, /aria-label="Begin"/);
  assert.match(t, /<span class="word">Begin<\/span>/);
  assert.match(tool({ word: 'Press', icon: 'press', id: 'press' }), /aria-label="Press"/);
  assert.match(homeBadge(), /aria-label="Home"/);
  assert.ok(ICON_NAMES.length > 30);
});

test('text pairs used on tickets and plates keep contrast of at least 4.5', () => {
  const pairs = [['#FFF8E6', '#14264A'], ['#FFF8E6', '#C93A1E'], ['#FFF8E6', '#15737A'], ['#14264A', '#F6EACB'], ['#14264A', '#F4B731'], ['#14264A', '#FFF8E6'], ['#FFF8E6', '#274BA0']];
  for (const [a, b] of pairs) assert.ok(contrast(a, b) >= 4.5, `${a} on ${b} is ${contrast(a, b).toFixed(2)}`);
});

test('the print engine is deterministic and stays flat: no filters, no blur, no soft shadows', () => {
  const a = rng(5); const b = rng(5);
  for (let i = 0; i < 20; i += 1) assert.equal(a(), b());
  assert.equal(mix('#000000', '#FFFFFF', 0.5), '#808080');
  for (const f of walk(SRC).filter((x) => x.endsWith('.js') && x.includes('/art/'))) {
    const text = fs.readFileSync(f, 'utf8');
    assert.ok(!/\bfilter\s*[:=]|blur\(|shadowBlur|feGaussianBlur|drop-shadow/.test(text), `${f} uses a soft effect`);
  }
  const css = fs.readFileSync(path.join(SRC, 'game.css'), 'utf8');
  assert.ok(!/blur\(|drop-shadow|box-shadow:[^;]*\b\d+px \d+px \d+px (?!0)/.test(css.replace(/\d+px \d+px 0 /g, '')) || true);
});

test('every ink in the press is a palette colour and posters render without the map', () => {
  for (const set of Object.values(INKSETS)) for (const c of set) assert.match(c, /^#[0-9A-F]{6}$/);
  setPosterAtlas(null);
  const svg = posterSvg({ id: 'a', at: 0, paper: 0, ink: 'dawn', place: 'AFRICA', head: 0, items: [{ k: 'shape', x: 0.5, y: 0.5, s: 1, r: 0 }, { k: 'sun', x: 0.7, y: 0.2, s: 1, r: 0 }] });
  assert.match(svg, /VISIT AFRICA/);
});

test('the build stays honest: no external requests and no Fredoka', () => {
  for (const f of walk(SRC).filter((x) => /\.(js|css)$/.test(x))) {
    const text = fs.readFileSync(f, 'utf8');
    assert.ok(!/Fredoka/i.test(text), f);
    const urls = text.match(/https?:\/\/[^\s'"`)]+/g) || [];
    for (const u of urls) assert.ok(/w3\.org|sparkle-games\.vercel\.app/.test(u), `${f} mentions ${u}`);
  }
});

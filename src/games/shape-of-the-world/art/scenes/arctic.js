/** A fjord under the midnight sun: steep snowy walls, a low gold sun, a red wooden hut on a snowy shore (Norway, Finland, Greenland...). */
import { halftone, poly, rng, PAPER_WHITE } from '../paint.js';
import { glow, scallops, mountain, snowcap, star } from '../parts.js';

export function arcticAnchors(W, H, portrait) {
  const hy = (portrait ? 0.46 : 0.55) * H;
  return { hy, sun: [0.5 * W, hy - 0.06 * H, 0.08 * H], ground: 0.965 * H };
}

export function paintArctic(pr, W, H, { portrait = false } = {}) {
  const I = { gold: '#F2B632', coral: '#F2705C', ultra: '#2F55B5', navy: '#14264A', hut: '#D9472B', pine: '#1D6F6A' };
  const a = arcticAnchors(W, H, portrait);
  const [sx, sy, sr] = a.sun;
  const hy = a.hy;
  const rnd = rng(61);
  // the two walls of the fjord: peaks on the left and the right, a V of water between
  const left = [[-0.02, 0.5, 0.78], [0.3, 0.22, 0.5], [0.13, 0.3, 0.64]].map(([x, w, h], i) => mountain(null, W * x, hy + H * 0.012, W * w, H * h * 0.55, { seed: 7 + i, kink: 0.1 }));
  const right = [[0.74, 0.3, 0.6], [0.52, 0.22, 0.38], [0.86, 0.3, 0.76]].map(([x, w, h], i) => mountain(null, W * x, hy + H * 0.012, W * w, H * h * 0.55, { seed: 17 + i, kink: 0.1 }));
  const peaks = [...left, ...right];
  const hut = portrait ? [0.7 * W, 0.8 * H, 0.2 * W] : [0.76 * W, 0.8 * H, 0.14 * W];
  // gold: the low midnight sun, its glow and its long reflection on the water
  pr.plate(I.gold, { wear: 0.05 }, (g) => {
    glow(g, sx, sy, sr * 1.1, sr * 3.6, { max: 0.62, t0: 0.9 });
    g.beginPath(); g.arc(sx, sy, sr, 0, 6.3); g.fill();
    g.save(); g.beginPath(); g.rect(0, hy, W, H * 0.3); g.clip();
    for (let y = hy + 8, k = 0; y < hy + H * 0.28; y += 8 + k * 1.6, k += 1) { const w = sr * (1.5 - k * 0.05) * (0.5 + rnd() * 0.5); if (w > 4) g.fillRect(sx - w / 2 + (rnd() - 0.5) * 30, y, w, 3 + k * 0.4); }
    g.restore();
  });
  // coral: the sky warming toward the horizon
  pr.plate(I.coral, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 75, max: 0.6, t: (x, y) => Math.max(0, (y - hy * 0.25) / (hy * 0.75)) ** 1.4 * (1 - Math.max(0, 1 - Math.hypot(x - sx, y - sy) / (sr * 2.6)) * 0.9) });
    g.restore();
    g.globalAlpha = 0.9; g.fillRect(0, hy - 5, W, 6); g.globalAlpha = 1;
  });
  // ultramarine: the high sky, the fjord water and the shaded flanks of the mountains
  pr.plate(I.ultra, { wear: 0.06 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 45, max: 0.62, t: (x, y) => Math.max(0, 1 - y / (hy * 0.8)) ** 1.1 });
    g.restore();
    g.fillRect(0, hy, W, H - hy);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    scallops(g, 0, W, hy + 6, H * 0.78, { seed: 5, r0: 10, r1: 30, growth: 1.25 });
    g.restore();
    for (const m of peaks) { g.beginPath(); poly(g, m.dark); g.fill(); }
    g.globalAlpha = 0.6;
    for (const m of peaks) { g.beginPath(); poly(g, m.lit); g.fill(); }
    g.globalAlpha = 1;
  });
  // navy: the key plate. Pines on the shore, the hut's shadow, ridges
  pr.plate(I.navy, { wear: 0.07, key: true }, (g) => {
    g.globalAlpha = 0.5;
    for (const m of peaks) { g.beginPath(); poly(g, m.dark); g.fill(); }
    g.globalAlpha = 1;
    // pine trees along both shores
    for (let i = 0; i < 16; i += 1) {
      const onLeft = i < 8;
      const x = onLeft ? W * (0.02 + i * 0.032) : W * (0.7 + (i - 8) * 0.034);
      const base = hy + H * (0.07 + (i % 3) * 0.04);
      const hh = H * (0.07 + ((i * 7) % 4) * 0.014);
      g.beginPath(); poly(g, [x - hh * 0.3, base, x, base - hh, x + hh * 0.3, base]); g.fill();
    }
    g.fillRect(0, H * 0.955, W, H * 0.05);
    // the hut's cast shadow on the snow
    const [hx, hyy, hw] = hut;
    g.globalAlpha = 0.28; g.beginPath(); poly(g, [hx, hyy + 3, hx + hw, hyy + 3, hx + hw * 1.5, hyy + hw * 0.16, hx + hw * 0.5, hyy + hw * 0.16]); g.fill(); g.globalAlpha = 1;
  });
  pr.plate(I.hut, { wear: 0.05 }, (g) => {
    const [hx, hyy, hw] = hut;
    g.fillRect(hx, hyy - hw * 0.5, hw, hw * 0.5);
    g.beginPath(); poly(g, [hx - hw * 0.06, hyy - hw * 0.5, hx + hw / 2, hyy - hw * 0.95, hx + hw * 1.06, hyy - hw * 0.5]); g.fill();
  });
  // cream: snowcaps, the snowy shore and the hut's window light
  pr.over(PAPER_WHITE, { wear: 0.05 }, (g) => {
    for (const m of peaks) { const h = m.peak ? hy + H * 0.04 - m.peak[1] : 0; g.beginPath(); poly(g, snowcap(m.peak, 70, h, 0.34)); g.fill(); }
    // the snowy bank in front
    g.beginPath(); g.moveTo(0, H * 0.84); for (let x = 0; x <= W; x += 24) g.lineTo(x, H * 0.82 + Math.sin(x * 0.011) * H * 0.02 + (x > W * 0.6 ? -H * 0.01 : 0)); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fill();
    const [hx, hyy, hw] = hut;
    g.fillStyle = '#F6D35C'; g.fillRect(hx + hw * 0.18, hyy - hw * 0.36, hw * 0.2, hw * 0.2); g.fillRect(hx + hw * 0.6, hyy - hw * 0.36, hw * 0.2, hw * 0.2);
    // tiny stars of the late sky
    g.fillStyle = PAPER_WHITE; for (let i = 0; i < 14; i += 1) star(g, rnd() * W, rnd() * hy * 0.4, 5 + rnd() * 5);
  });
  return a;
}

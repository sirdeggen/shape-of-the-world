/** The hub inks: title (golden hour), and the shared pieces of the veranda family (design S1, S3). */
import { halftone, rampR, poly, rrect, rng, PAPER, PAPER_WHITE, NAVY } from '../paint.js';
import { sunburst, glow, scallops, gull, linerShapes, star } from '../parts.js';

export const HUB = { gold: '#F4B731', teal: '#1D8F94', verm: '#E5472B', ultra: '#274BA0', navy: NAVY };

export function titleAnchors(W, H, portrait) {
  return portrait
    ? { hy: 0.5 * H, sun: [0.88 * W, 0.17 * H, 0.045 * H], globe: [0.5 * W, 0.29 * H, 0.31 * W], stella: [0.32 * W, 0.17 * H, 0.46 * W], audrey: [0.2 * W, 0.95 * H, 0.27 * H], banner: [0.5 * W, 0.595 * H, 0.9 * W, 0.12 * H], pier: 0.76 * H }
    : { hy: 0.56 * H, sun: [0.88 * W, 0.2 * H, 0.07 * H], globe: [0.58 * W, 0.46 * H, 0.28 * H], stella: [0.25 * W, 0.2 * H, 0.34 * W], audrey: [0.15 * W, 0.805 * H, 0.35 * H], banner: [0.38 * W, 0.87 * H, 0.66 * W, 0.14 * H], pier: 0.72 * H };
}

export function paintTitle(pr, W, H, { portrait = false } = {}) {
  const I = HUB;
  const a = titleAnchors(W, H, portrait);
  const { hy, pier } = a;
  const [sx, sy, sr] = a.sun;
  const rnd = rng(5);
  const sil = (g) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fillRect(0, pier, W, H); g.beginPath(); g.arc(sx, sy, sr + 1, 0, Math.PI * 2); g.fill(); g.restore(); };
  // gold: horizon glow, rays, stars of the late sky, planks
  pr.plate(I.gold, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    halftone(g, [0, hy * 0.3, W, hy * 0.7], { cell: 6, angle: 0, max: 0.62, t: (x, y) => Math.max(0, (y - hy * 0.45) / (hy * 0.55)) ** 1.1 });
    g.globalAlpha = 0.9; g.fillRect(0, hy - H * 0.035, W, H * 0.035);
    g.restore();
    glow(g, sx, sy, sr * 1.1, sr * 3.2, { cell: 6, max: 0.6, t0: 0.9 });
    // reflection dashes
    for (let y = hy + 6; y < pier - 4;) { const t = (y - hy) / (pier - hy); const w = (sr * 0.7 + t * sr * 2.4) * (0.4 + rnd() * 0.6); g.fillRect(sx * 0.0 + W * 0.58 - w / 2 + (rnd() - 0.5) * 30, y, w, 2 + t * 3); y += 7 + t * 14; }
    // pier planks, pale
    g.globalAlpha = 0.5; g.fillRect(0, pier, W, H - pier);
  });
  // vermilion: the warm sky, the sun disc, the banner shadow
  pr.plate(I.verm, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 75, max: 0.6, t: (x, y) => Math.max(0, (y - hy * 0.35) / (hy * 0.65)) ** 1.7 * 0.8 * (1 - Math.max(0, 1 - Math.hypot(x - sx, y - sy) / (sr * 2.6)) * 0.9) });
    g.restore();
    g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    // the pier front edge
    g.globalAlpha = 0.9; g.fillRect(0, pier, W, 5);
  });
  // ultramarine: top of sky, sea
  pr.plate(I.ultra, { wear: 0.06 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 45, max: 0.62, t: (x, y) => Math.max(0, 1 - y / (hy * 0.7)) ** 1.15 * Math.min(1, Math.hypot(x - sx, y - sy) / (sr * 3.4)) });
    g.restore();
    g.save(); g.beginPath(); g.rect(0, hy, W, pier - hy); g.clip();
    halftone(g, [0, hy, W, (pier - hy) * 0.3], { cell: 6, angle: 45, max: 0.62, t: (x, y) => 0.42 + 0.58 * Math.min(1, (y - hy) / ((pier - hy) * 0.26)) });
    g.fillRect(0, hy + (pier - hy) * 0.26, W, pier);
    scallops(g, 0, W, hy + 4, pier, { seed: 8, r0: 7, r1: 30, width0: 1.4, width1: 3.2 });
    g.globalCompositeOperation = 'destination-out';
    g.beginPath(); g.moveTo(W * 0.58 - sr * 0.6, hy); g.lineTo(W * 0.58 + sr * 0.6, hy); g.lineTo(W * 0.58 + sr * 1.5, pier); g.lineTo(W * 0.58 - sr * 1.5, pier); g.closePath(); g.fill();
    g.restore();
    sil(g);
  });
  // teal: far hills, planks shade, liner funnel stripe
  pr.plate(I.teal, { wear: 0.05 }, (g) => {
    g.globalAlpha = 0.9;
    for (let y = pier + 14; y < H; y += 20) g.fillRect(0, y, W, 6);
    sil(g);
  });
  // navy: liner, gulls, planks, keylines
  pr.plate(I.navy, { wear: 0.07, key: true }, (g) => {
    const L = linerShapes(W * (portrait ? 0.05 : 0.1), hy - 2, (portrait ? 0.55 : 0.75) * (W / 1024) * 1.15);
    g.beginPath(); poly(g, L.hull); g.fill();
    for (const [x, y, w] of L.decks) g.fillRect(x, y, w, 2.4);
    for (const [x, y, w, h] of L.funnels) g.fillRect(x, y + h - 4, w, 4);
    gull(g, W * 0.46, H * 0.12, 1.2, 0.3); gull(g, W * 0.5, H * 0.16, 0.9, -0.2); gull(g, W * 0.08, H * 0.18, 1, 0.2);
    g.fillRect(0, pier, W, 7);
    for (let y = pier + 22; y < H; y += 20) g.fillRect(0, y, W, 2);
    // pier posts
    for (let x = W * 0.04; x < W; x += W * 0.19) g.fillRect(x, pier - 22, 8, 22);
    g.globalAlpha = 0.28; g.beginPath(); poly(g, [W * 0.04, pier + 10, W * 0.5, pier + 10, W * 0.62, pier + 40, W * 0.12, pier + 40]); g.fill();
  });
  pr.over(PAPER_WHITE, { wear: 0.03 }, (g) => {
    g.globalAlpha = 0.2;
    sunburst(g, sx, sy, sr * 1.2, Math.max(W, H), { wedges: 9, phase: 0.1, clipY: hy });
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.beginPath(); g.arc(sx, sy, sr + 1, 0, Math.PI * 2); g.fill();
  });
  return a;
}

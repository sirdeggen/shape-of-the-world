/** Standard print parts (design 6.4). Each draws on a plate's ctx, in CSS px, in the plate's ink. */
import { rng, halftone, rampR, poly, rrect } from './paint.js';

/** Rays fanning from the sun: 2n wedges, every other one inked. */
export function sunburst(g, cx, cy, r0, r1, { wedges = 18, phase = 0, alpha = 1, clipY = null } = {}) {
  g.save();
  if (clipY !== null) { g.beginPath(); g.rect(cx - r1 - 2, cy - r1 - 2, r1 * 2 + 4, clipY - (cy - r1 - 2)); g.clip(); }
  g.globalAlpha *= alpha;
  const step = (Math.PI * 2) / (wedges * 2);
  g.beginPath();
  for (let i = 0; i < wedges; i += 1) {
    const a = phase + i * step * 2;
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    g.lineTo(cx + Math.cos(a + step) * r1, cy + Math.sin(a + step) * r1);
    g.lineTo(cx + Math.cos(a + step) * r0, cy + Math.sin(a + step) * r0);
    g.closePath();
  }
  g.fill();
  g.restore();
}

/** A radial halftone glow (never a rectangle). */
export function glow(g, cx, cy, r0, r1, { cell = 6, angle = 0, max = 0.6, t0 = 0.85, clip = null } = {}) {
  g.save();
  if (clip) { g.beginPath(); g.rect(...clip); g.clip(); }
  halftone(g, [cx - r1, cy - r1, r1 * 2, r1 * 2], { cell, angle, max, t: rampR(cx, cy, r0, r1, t0, 0) });
  g.restore();
}

/**
 * The sea as a travel poster draws it: flat horizontal bars knocked out of the water, broken into dashes of
 * different lengths, thin at the horizon and fat in front (call inside the sea plate after the solid fill).
 * The name stays from when these were scallops; the signature too, so every scene keeps calling it.
 */
export function scallops(g, x0, x1, y0, y1, { seed = 3, r0 = 12, r1 = 40, growth = 1.4 } = {}) {
  const rnd = rng(seed);
  g.save();
  g.globalCompositeOperation = 'destination-out';
  let y = y0 + r0 * 0.5;
  let step = Math.max(6, r0 * 0.7);
  while (y < y1) {
    const t = Math.min(1, (y - y0) / Math.max(1, y1 - y0));
    const bar = 2 + t * Math.max(8, r1 * 0.3);
    let x = x0 - rnd() * 120;
    while (x < x1) {
      const len = (40 + rnd() * 150) * (0.5 + t * 1.2);
      g.fillRect(x, y, len, bar);
      // a short step above some dashes, like the stepped crest of a poster wave
      if (rnd() < 0.35) g.fillRect(x + len * 0.25, y - bar * 0.9, len * 0.4, bar * 0.7);
      x += len + (24 + rnd() * 80) * (0.6 + t);
    }
    step *= growth ** 0.3;
    y += step + bar * 0.6;
  }
  g.restore();
}

/** Deco cloud: three stacked rounded bars, left aligned with the lit end. */
export function cloud(g, x, y, w, { shadow = false } = {}) {
  const h = [18, 24, 18].map((v) => v * (w / 260));
  const len = [1, 0.7, 0.45];
  let yy = y;
  g.beginPath();
  for (let i = 0; i < 3; i += 1) {
    rrect(g, x, yy, w * len[i], h[i], h[i] / 2);
    yy += h[i] * 0.86;
  }
  g.fill();
  return shadow;
}

/** A faceted mountain: lit and shade polygons split along the ridge facing the sun (sun on the left). */
export function mountain(g, x, base, w, h, { kink = 0.15, seed = 1 } = {}) {
  const rnd = rng(seed);
  const peak = [x + w * (0.45 + (rnd() - 0.5) * 0.12), base - h];
  const kl = [x + w * 0.22, base - h * (0.52 + kink)];
  const kr = [x + w * 0.74, base - h * (0.46 + kink * 0.5)];
  const lit = [x, base, ...kl, ...peak, peak[0] + w * 0.03, base];
  const dark = [peak[0], peak[1], ...kr, x + w, base, peak[0] + w * 0.03, base];
  return { lit, dark, peak, kl, kr };
}

/** A zigzag snowcap polygon beneath a peak. */
export function snowcap(peak, w, h, depth = 0.28) {
  const [px, py] = peak;
  const d = h * depth;
  const half = d * 0.62;
  return [px - half, py + d, px - half * 0.55, py + d * 0.62, px - half * 0.2, py + d * 0.92, px + half * 0.15, py + d * 0.6, px + half * 0.55, py + d * 0.95, px + half, py + d, px, py];
}

/** A liner in side view: hull, decks, funnels. Draw per plate: the hull in navy, funnels in gold, decks left as paper. */
export function linerShapes(x, y, s) {
  return {
    hull: [x, y, x + 180 * s, y, x + 168 * s, y + 20 * s, x + 14 * s, y + 20 * s],
    waterline: [x + 12 * s, y + 14 * s, x + 170 * s, y + 14 * s, x + 168 * s, y + 20 * s, x + 14 * s, y + 20 * s],
    decks: [[x + 20 * s, y - 14 * s, 130 * s, 14 * s], [x + 38 * s, y - 26 * s, 92 * s, 12 * s], [x + 54 * s, y - 36 * s, 56 * s, 10 * s]],
    funnels: [[x + 62 * s, y - 56 * s, 14 * s, 22 * s], [x + 86 * s, y - 56 * s, 14 * s, 22 * s]],
  };
}

/** A gull: a flat V of two arcs. */
export function gull(g, x, y, s, flap = 0) {
  g.beginPath();
  g.moveTo(x - 12 * s, y + flap * 3 * s);
  g.quadraticCurveTo(x - 5 * s, y - 7 * s, x, y);
  g.quadraticCurveTo(x + 5 * s, y - 7 * s, x + 12 * s, y + flap * 3 * s);
  g.lineWidth = 2.2 * s;
  g.lineCap = 'round';
  g.stroke();
}

/** A four-point star: two crossed thin diamonds. */
export function star(g, x, y, r) {
  g.beginPath();
  poly(g, [x, y - r, x + r * 0.16, y - r * 0.16, x + r, y, x + r * 0.16, y + r * 0.16, x, y + r, x - r * 0.16, y + r * 0.16, x - r, y, x - r * 0.16, y - r * 0.16]);
  g.fill();
}

/** A paper lantern: a disc with a cap; the halo is drawn by the caller in another ink. */
export function lanternBody(g, x, y, r) {
  g.beginPath();
  g.ellipse(x, y, r * 0.86, r, 0, 0, Math.PI * 2);
  g.fill();
}

/** Aurora ribbon: vertical 3 px stripes along a sine path, density shifting from the bottom edge up. */
export function auroraRibbon(g, x0, x1, yMid, amp, height, { phase = 0, wave = 1.6, stripe = 3, gap = 2 } = {}) {
  g.beginPath();
  for (let x = x0; x < x1; x += stripe + gap) {
    const u = (x - x0) / (x1 - x0);
    const yy = yMid + Math.sin(u * Math.PI * wave + phase) * amp + Math.sin(u * 9 + phase * 2) * amp * 0.12;
    const hh = height * (0.55 + 0.45 * Math.sin(u * Math.PI));
    g.rect(x, yy - hh, stripe, hh);
  }
  g.fill();
}

/**
 * The screen-print engine. A picture is laid down plate by plate: each ink is drawn on its own layer,
 * dropped out a little where the ink "failed", nudged by that plate's misregistration, and multiplied
 * onto the paper, so overlaps are true overprints. Everything is code-drawn canvas 2D (design 6.4).
 * Paint functions only call plain canvas methods on a ctx, so tests can record them.
 */

export const PAPER = '#F6EACB';
export const PAPER_SHADE = '#E7D3A6';
export const PAPER_WHITE = '#FFF8E6';
export const NAVY = '#14264A';

/** mulberry32: a small seeded random so every scene is the same every time. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

const parse = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const toHex = (v) => `#${v.map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
/** Blend two #RRGGBB colours (t = 0 gives a, 1 gives b). */
export function mix(a, b, t) {
  const A = parse(a);
  const B = parse(b);
  return toHex(A.map((x, i) => x + (B[i] - x) * t));
}
/** The flat shade plane of a colour: itself multiplied once more with navy. */
export const shade = (c, t = 0.3) => mix(c, NAVY, t);
/** A flat tint toward paper. */
export const tint = (c, t = 0.4) => mix(c, PAPER, t);

let wearTile = null;
/** One tile of ink drop-out: pin holes, flecks and fibres, built once (design 6.4). */
export function getWearTile() {
  if (wearTile) return wearTile;
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const g = c.getContext('2d');
  const r = rng(7);
  g.fillStyle = '#000';
  for (let i = 0; i < S * S * 0.014; i += 1) g.fillRect(Math.floor(r() * S), Math.floor(r() * S), 1, 1);
  for (let i = 0; i < S * S * 0.0025; i += 1) {
    const w = 2 + Math.floor(r() * 2);
    g.fillRect(Math.floor(r() * S), Math.floor(r() * S), w, 1 + Math.floor(r() * 2));
  }
  g.globalAlpha = 0.5;
  g.strokeStyle = '#000';
  g.lineWidth = 1;
  for (let i = 0; i < 12; i += 1) {
    const x = r() * S;
    const y = r() * S;
    const a = r() * Math.PI;
    const l = 20 + r() * 40;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  wearTile = c;
  return c;
}

/** Misregistration of each plate in print order, px at 1x. The key plate prints last at (0.5, 0.3). */
export const OFFSETS = [[0, 0], [1.2, -0.8], [-1.0, 1.1], [0.7, 0.9], [-0.8, -0.9]];

export class Print {
  constructor(w, h, { dpr = 1, paper = PAPER, seed = 1 } = {}) {
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    this.seed = seed;
    this.canvas = document.createElement('canvas');
    this.canvas.width = Math.max(1, Math.round(w * dpr));
    this.canvas.height = Math.max(1, Math.round(h * dpr));
    this.g = this.canvas.getContext('2d');
    this.g.fillStyle = paper;
    this.g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.scratch = document.createElement('canvas');
    this.scratch.width = this.canvas.width;
    this.scratch.height = this.canvas.height;
    this.sg = this.scratch.getContext('2d');
    this.index = 0;
    this.paper = paper;
  }

  /** Draw one ink plate. `draw(g)` works in CSS px. Returns this for chaining. */
  plate(color, { off, wear = 0.05, alpha = 1, blend = 'multiply', key = false } = {}, draw) {
    const { sg, g, dpr } = this;
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.globalCompositeOperation = 'source-over';
    sg.globalAlpha = 1;
    sg.clearRect(0, 0, this.scratch.width, this.scratch.height);
    sg.setTransform(dpr, 0, 0, dpr, 0, 0);
    sg.fillStyle = color;
    sg.strokeStyle = color;
    draw(sg);
    sg.setTransform(1, 0, 0, 1, 0, 0);
    if (wear > 0) {
      const pat = sg.createPattern(getWearTile(), 'repeat');
      sg.globalCompositeOperation = 'destination-out';
      sg.globalAlpha = Math.min(1, wear * 9);
      sg.fillStyle = pat;
      sg.fillRect(0, 0, this.scratch.width, this.scratch.height);
      sg.globalAlpha = 1;
      sg.globalCompositeOperation = 'source-over';
    }
    const o = off || (key ? [0.5, 0.3] : OFFSETS[this.index % OFFSETS.length]);
    if (!key && !off) this.index += 1;
    g.globalCompositeOperation = blend;
    g.globalAlpha = alpha;
    g.drawImage(this.scratch, Math.round(o[0] * dpr), Math.round(o[1] * dpr));
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return this;
  }

  /** Opaque paper-white or any colour laid on top (titles, highlights): not multiplied. */
  over(color, { wear = 0.04, off = [0, 0] } = {}, draw) {
    return this.plate(color, { off, wear, blend: 'source-over' }, draw);
  }

  /** Last step: the paper's own speckle over everything. */
  finish(speckle = 0.05) {
    const { g } = this;
    if (!this.tint) {
      const c = getWearTile();
      const t = document.createElement('canvas');
      t.width = c.width;
      t.height = c.height;
      const tg = t.getContext('2d');
      tg.fillStyle = '#8A7752';
      tg.fillRect(0, 0, t.width, t.height);
      tg.globalCompositeOperation = 'destination-in';
      tg.drawImage(c, 0, 0);
      this.tint = t;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = Math.min(1, speckle * 7);
    g.fillStyle = g.createPattern(this.tint, 'repeat');
    g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    return this.canvas;
  }
}

/**
 * Halftone dots on a rotated grid inside a rectangle. `t(x, y)` gives the ramp value 0..1 at a dot's
 * centre; dot radius is cell * max * sqrt(t) so coverage stays under ~85 percent and paper shows between.
 * Clip the context first for any other shape. One path per call.
 */
export function halftone(g, [x0, y0, w, h], { cell = 6, angle = 0, t, max = 0.6 } = {}) {
  const a = (angle * Math.PI) / 180;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const half = Math.hypot(w, h) / 2;
  const cx = x0 + w / 2;
  const cy = y0 + h / 2;
  g.beginPath();
  for (let v = -half; v <= half; v += cell) {
    for (let u = -half; u <= half; u += cell) {
      const x = cx + u * ca - v * sa;
      const y = cy + u * sa + v * ca;
      if (x < x0 - cell || x > x0 + w + cell || y < y0 - cell || y > y0 + h + cell) continue;
      const tv = t(x, y);
      if (tv <= 0.03) continue;
      const r = cell * max * Math.sqrt(Math.min(1, tv));
      g.moveTo(x + r, y);
      g.arc(x, y, r, 0, Math.PI * 2);
    }
  }
  g.fill();
}

/** A vertical ramp: value 1 at y1 falling to 0 at y2 (either direction). */
export const rampY = (y1, y2, ease = 1) => (x, y) => Math.max(0, Math.min(1, (y - y2) / (y1 - y2))) ** ease;
/** A radial ramp: value `t0` at r0 falling to `t1` at r1. */
export const rampR = (cx, cy, r0, r1, t0 = 1, t1 = 0) => (x, y) => {
  const d = Math.hypot(x - cx, y - cy);
  const k = Math.max(0, Math.min(1, (d - r0) / (r1 - r0)));
  return t0 + (t1 - t0) * k;
};

/** Rounded rectangle path. */
export function rrect(g, x, y, w, h, r) {
  const k = Math.min(r, w / 2, h / 2);
  g.moveTo(x + k, y);
  g.arcTo(x + w, y, x + w, y + h, k);
  g.arcTo(x + w, y + h, x, y + h, k);
  g.arcTo(x, y + h, x, y, k);
  g.arcTo(x, y, x + w, y, k);
  g.closePath();
}

/** Polygon from a flat list [x0, y0, x1, y1, ...]. */
export function poly(g, pts) {
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath();
}

/**
 * The flat cast shadow of a silhouette: the same path drawn with a skew anchored at its base.
 * `k` is the skew (dawn 1.5, noon 0.2, dusk 1.4), `s` the squash (0.32).
 */
export function castShadow(g, baseX, baseY, k, s, drawShape, flip = 1) {
  g.save();
  g.translate(baseX, baseY);
  g.transform(1, 0, -k * flip, -s, 0, 0);
  g.translate(-baseX, -baseY);
  drawShape(g);
  g.restore();
}

let grain = null;
/** The paper's speckle as a small tile (a data URL) for the stage's multiply overlay. */
export function grainURL() {
  if (grain) return grain;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  const r = rng(99);
  for (let i = 0; i < 900; i += 1) {
    g.fillStyle = `rgba(110, 90, 58, ${0.1 + r() * 0.22})`;
    g.fillRect(Math.floor(r() * 256), Math.floor(r() * 256), 1 + (r() < 0.15 ? 1 : 0), 1);
  }
  g.strokeStyle = 'rgba(120, 100, 66, 0.12)';
  for (let i = 0; i < 14; i += 1) {
    const x = r() * 256;
    const y = r() * 256;
    const a = r() * Math.PI;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24);
    g.stroke();
  }
  grain = c.toDataURL('image/png');
  return grain;
}

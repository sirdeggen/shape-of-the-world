/**
 * Painted scenery for Shape of the World, after the Alpine landscapes of
 * Josef Thoma (1828-1899): one warm side light, big soft cumulus, planes
 * that cool and pale as they recede, still water with soft reflections.
 * Original shapes only; nothing is traced from a painting.
 *
 * Pure module. Every export returns a string of SVG. There is no DOM, no
 * Math.random and no clock, so the same options always give the same art
 * and every function can be unit-tested in node. There are no filters.
 *
 * Moving parts come as separate layers (clouds, light, shimmer, bird) so the
 * host can stack them as sibling <svg> elements and animate only the
 * element's transform/opacity. The composited layer then moves without
 * repainting the static painting underneath.
 */

import { woodenPiece } from './piece.js';

/* ------------------------------------------------------------------ */
/* numbers, random, ids                                               */
/* ------------------------------------------------------------------ */

const r1 = (n) => Math.round(n * 10) / 10;
const n1 = (n) => String(r1(n));
const pts = (list) => list.map(([x, y]) => `${n1(x)} ${n1(y)}`).join(' L');

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(text) {
  let h = 2166136261;
  const s = String(text);
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const between = (rng, a, b) => a + (b - a) * rng();

/** Mix two #rrggbb colors. */
export function mix(a, b, t) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (p, s) => (p >> s) & 255;
  const m = (s) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
  return `#${((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1)}`;
}

function makeDefs(prefix) {
  const items = [];
  const seen = new Set();
  const stops = (list) => list
    .map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}"${a < 1 ? ` stop-opacity="${r1(a * 100) / 100}"` : ''}/>`)
    .join('');
  const add = (id, xml) => {
    if (!seen.has(id)) {
      seen.add(id);
      items.push(xml);
    }
    return `url(#${id})`;
  };
  return {
    id: (name) => `${prefix}-${name}`,
    lin(name, [x1, y1, x2, y2], list, user = false) {
      const id = `${prefix}-${name}`;
      const units = user ? ' gradientUnits="userSpaceOnUse"' : '';
      return add(id, `<linearGradient id="${id}" x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}"${units}>${stops(list)}</linearGradient>`);
    },
    rad(name, list, { cx = 0.5, cy = 0.5, r = 0.5, fx, fy, user = false } = {}) {
      const id = `${prefix}-${name}`;
      const units = user ? ' gradientUnits="userSpaceOnUse"' : '';
      const focus = fx === undefined ? '' : ` fx="${n1(fx)}" fy="${n1(fy)}"`;
      return add(id, `<radialGradient id="${id}" cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}"${focus}${units}>${stops(list)}</radialGradient>`);
    },
    raw(name, xml) {
      const id = `${prefix}-${name}`;
      add(id, xml.replace('{id}', id));
      return id;
    },
    xml: () => (items.length ? `<defs>${items.join('')}</defs>` : ''),
  };
}

/* ------------------------------------------------------------------ */
/* palette and light                                                  */
/* ------------------------------------------------------------------ */

/**
 * Times of day. `golden` is the default; `moon` is the Tricky Twins night.
 * Every shadow stays warm (umber/olive), never grey-black.
 */
export const TIMES = {
  morning: {
    sky: [[0, '#a9bec6'], [0.36, '#cdd6cc'], [0.7, '#eee3c4'], [1, '#f3dfb4']],
    sun: { x: 0.12, y: 0.42, color: '#fff8e4', halo: '#f2e2b8', disc: false },
    cloud: { lit: '#fdf6e6', warm: '#f0dcc0', shade: '#b7b3b4', deep: '#9d99a0' },
    far: { lit: '#efdcc0', body: '#b9b3b2', shade: '#8f90a3', snow: '#fcf7ec', haze: '#ece6d2' },
    mid: { lit: '#c3b56e', base: '#8f8a4e', shade: '#5f6036', forest: '#464d31', forestLit: '#87894c', rock: '#b2a386' },
    near: { base: '#30291d', mid: '#4a3e27', lit: '#978046', grass: '#66643a', straw: '#c2ad66' },
    water: { top: '#f3ecd6', mid: '#b9c3bd', low: '#3c3d2e', glint: '#fffaf0' },
    wood: { lit: '#cfa56b', wall: '#9d7244', shade: '#5c4129', roof: '#4f4235', roofLit: '#9a8870', stone: '#c2b7a2', win: '#2c2119' },
    beasts: ['#f1e8d6', '#a36d40', '#4a3524'],
    glaze: ['#e0b862', 0.06],
    vignette: ['#2b1f1a', 0.46],
    bird: '#4d3a23',
  },
  afternoon: {
    sky: [[0, '#98b4c0'], [0.36, '#c8d3c6'], [0.7, '#ead9b0'], [1, '#eed2a0']],
    sun: { x: 0.22, y: 0.24, color: '#fff5dc', halo: '#f2dca8', disc: false },
    cloud: { lit: '#fdf5e2', warm: '#efd6a8', shade: '#aca6a4', deep: '#8f8a8e' },
    far: { lit: '#e9d3ae', body: '#b3aaa3', shade: '#8a879b', snow: '#fbf6ea', haze: '#e7dcbf' },
    mid: { lit: '#cdb468', base: '#9a8748', shade: '#635a31', forest: '#4b4b2c', forestLit: '#8b8246', rock: '#b39c78' },
    near: { base: '#32271b', mid: '#4c3b23', lit: '#9a7640', grass: '#6b5f2f', straw: '#c9ab62' },
    water: { top: '#f0e5c8', mid: '#aebdbb', low: '#3a3928', glint: '#fff7e0' },
    wood: { lit: '#cba268', wall: '#9a6f40', shade: '#5c4028', roof: '#4d3e31', roofLit: '#94806a', stone: '#bdb19b', win: '#2c2119' },
    beasts: ['#efe3cc', '#a0683a', '#4a3524'],
    glaze: ['#d6a24a', 0.08],
    vignette: ['#2b1f1a', 0.5],
    bird: '#4d3a23',
  },
  golden: {
    sky: [[0, '#a2b8bf'], [0.34, '#c6d0c3'], [0.66, '#ebd8ae'], [1, '#f1cd95']],
    sun: { x: 0.18, y: 0.34, color: '#fff3d6', halo: '#f4d9a1', disc: false },
    cloud: { lit: '#fbf1dc', warm: '#eccfa3', shade: '#b0a7a3', deep: '#948c8f' },
    far: { lit: '#f2c49a', body: '#b5a8a3', shade: '#86839b', snow: '#fbf2e2', haze: '#e9dbbb' },
    mid: { lit: '#cbb16a', base: '#9c874a', shade: '#665c32', forest: '#4d4c2d', forestLit: '#8a8046', rock: '#b09a78' },
    near: { base: '#33271b', mid: '#4d3a23', lit: '#98743f', grass: '#6c5f2f', straw: '#c4a75f' },
    water: { top: '#f2e6c7', mid: '#b5bfb9', low: '#3d3827', glint: '#fff6dc' },
    wood: { lit: '#caa066', wall: '#9a6f40', shade: '#5c4028', roof: '#4d3e31', roofLit: '#94806a', stone: '#bdb19b', win: '#2c2119' },
    beasts: ['#efe3cc', '#a0683a', '#4a3524'],
    glaze: ['#d6a24a', 0.1],
    vignette: ['#2b1f1a', 0.56],
    bird: '#4d3a23',
  },
  noon: {
    sky: [[0, '#9db7c4'], [0.4, '#c2d2d0'], [0.78, '#e3e0c9'], [1, '#ebdcb4']],
    sun: { x: 0.26, y: 0.16, color: '#fffbea', halo: '#eee4c2', disc: false },
    cloud: { lit: '#fdf8ea', warm: '#efe2c4', shade: '#b4b3b0', deep: '#9a9a9b' },
    far: { lit: '#e2d8c6', body: '#b4b2ad', shade: '#8d91a0', snow: '#fbf8f0', haze: '#e2e0cf' },
    mid: { lit: '#c8b86f', base: '#98894c', shade: '#626034', forest: '#4a4f2f', forestLit: '#869049', rock: '#b3a282' },
    near: { base: '#33291d', mid: '#4b3d25', lit: '#9a7c46', grass: '#6b6632', straw: '#c8b066' },
    water: { top: '#eef0e0', mid: '#a9bdc0', low: '#39402f', glint: '#ffffff' },
    wood: { lit: '#cfa56b', wall: '#9d7244', shade: '#5c4129', roof: '#4f4235', roofLit: '#9a8870', stone: '#c2b7a2', win: '#2c2119' },
    beasts: ['#f1e8d6', '#a36d40', '#4a3524'],
    glaze: ['#d8b060', 0.05],
    vignette: ['#2b1f1a', 0.42],
    bird: '#4d3a23',
  },
  dusk: {
    sky: [[0, '#98a1ab'], [0.34, '#c6bdb3'], [0.66, '#ecc9a0'], [1, '#eab88a']],
    sun: { x: 0.14, y: 0.58, color: '#ffe7c2', halo: '#f0bf8a', disc: false },
    cloud: { lit: '#fce4c6', warm: '#f0bd91', shade: '#a0909a', deep: '#7f7486' },
    far: { lit: '#f0b890', body: '#b39a9a', shade: '#827890', snow: '#fde9d6', haze: '#e7c8a8' },
    mid: { lit: '#b89a57', base: '#7f6c3c', shade: '#54482a', forest: '#403c26', forestLit: '#7d6f3e', rock: '#9c8266' },
    near: { base: '#2d2118', mid: '#46331f', lit: '#8f6536', grass: '#5f5028', straw: '#b8904f' },
    water: { top: '#f1d2ab', mid: '#b2a7a3', low: '#34291d', glint: '#fff0d8' },
    wood: { lit: '#c7925a', wall: '#8f6238', shade: '#553a24', roof: '#47392d', roofLit: '#8e7258', stone: '#b3a08a', win: '#2a1f17' },
    beasts: ['#ecd8bd', '#9a5f34', '#44301f'],
    glaze: ['#c98a4a', 0.09],
    vignette: ['#2b1f1a', 0.52],
    bird: '#46331f',
  },
  moon: {
    sky: [[0, '#2f2c21'], [0.38, '#4e4834'], [0.7, '#7b714f'], [1, '#8a7e58']],
    sun: { x: 0.3, y: 0.22, color: '#fbf3d8', halo: '#cdbb80', disc: true },
    cloud: { lit: '#d9c58c', warm: '#8f8259', shade: '#4d4735', deep: '#3a3629' },
    far: { lit: '#80765a', body: '#5f5943', shade: '#474334', snow: '#c4b995', haze: '#6f6849' },
    mid: { lit: '#655b37', base: '#474027', shade: '#312c1c', forest: '#2a2718', forestLit: '#5c5431', rock: '#6a5f45' },
    near: { base: '#1d1711', mid: '#2c2217', lit: '#56462a', grass: '#3c3520', straw: '#6f6238' },
    water: { top: '#b9a86f', mid: '#5f583d', low: '#1f1b13', glint: '#f6ecc6' },
    wood: { lit: '#8a7348', wall: '#5e4b30', shade: '#33281b', roof: '#2e261c', roofLit: '#5d5140', stone: '#6f6752', win: '#e8c878' },
    beasts: ['#bfb391', '#6b5236', '#2e2419'],
    glaze: ['#8a7a3e', 0.05],
    vignette: ['#140f0b', 0.62],
    bird: '#2c2217',
  },
};

/* ------------------------------------------------------------------ */
/* geometry helpers                                                   */
/* ------------------------------------------------------------------ */

/** Midpoint displacement between control points. Keeps controls exact. */
function ridge(rng, ctrl, rough = 0.18, depth = 4) {
  const out = [ctrl[0]];
  const marks = [0];
  for (let i = 1; i < ctrl.length; i += 1) {
    let seg = [ctrl[i - 1], ctrl[i]];
    let amp = rough;
    for (let d = 0; d < depth; d += 1) {
      const next = [seg[0]];
      for (let k = 1; k < seg.length; k += 1) {
        const [ax, ay] = seg[k - 1];
        const [bx, by] = seg[k];
        const len = Math.hypot(bx - ax, by - ay);
        const mx = (ax + bx) / 2 + (rng() - 0.5) * len * amp * 0.25;
        const my = (ay + by) / 2 + (rng() - 0.5) * len * amp;
        next.push([mx, my], seg[k]);
      }
      seg = next;
      amp *= 0.55;
    }
    out.push(...seg.slice(1));
    marks.push(out.length - 1);
  }
  return { points: out, marks };
}

/** Smooth closed-ish path through points using quadratic midpoints. */
function smooth(points) {
  if (points.length < 3) return `M${pts(points)}`;
  let d = `M${n1(points[0][0])} ${n1(points[0][1])}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += ` Q${n1(x)} ${n1(y)} ${n1((x + nx) / 2)} ${n1((y + ny) / 2)}`;
  }
  const last = points[points.length - 1];
  return `${d} L${n1(last[0])} ${n1(last[1])}`;
}

/** Blob outline (rocks, bushes) around a center. */
function blob(rng, cx, cy, rx, ry, flatBottom = true, n = 9) {
  const list = [];
  for (let i = 0; i < n; i += 1) {
    const a = Math.PI + (i / (n - 1)) * Math.PI;
    const k = between(rng, 0.82, 1.08);
    list.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  if (flatBottom) {
    list.push([cx + rx * 0.96, cy + ry * 0.12], [cx - rx * 0.96, cy + ry * 0.12]);
  }
  return `${smooth(list)} Z`;
}

/* ------------------------------------------------------------------ */
/* painted parts                                                      */
/* ------------------------------------------------------------------ */

function skyPart(c, { glowAt } = {}) {
  const { W, H, L, d } = c;
  const fill = d.lin('sky', [0, 0, 0, 1], L.sky);
  const sx = W * c.sunX;
  const sy = H * c.sunY;
  const glow = d.rad('sun', [[0, L.sun.color, 0.95], [0.22, L.sun.halo, 0.7], [0.6, L.sun.halo, 0.22], [1, L.sun.halo, 0]]);
  let out = `<rect width="${W}" height="${H}" fill="${fill}"/>`;
  out += `<ellipse cx="${n1(sx)}" cy="${n1(sy)}" rx="${n1(W * 0.62)}" ry="${n1(H * 0.5)}" fill="${glow}"/>`;
  if (glowAt) {
    const g2 = d.rad('behind', [[0, L.sun.color, 0.85], [0.45, L.sun.halo, 0.4], [1, L.sun.halo, 0]]);
    out += `<ellipse cx="${n1(W * glowAt[0])}" cy="${n1(H * glowAt[1])}" rx="${n1(W * 0.46)}" ry="${n1(H * 0.42)}" fill="${g2}"/>`;
  }
  if (L.sun.disc) {
    const r = Math.min(W, H) * 0.035;
    out += `<circle cx="${n1(sx)}" cy="${n1(sy)}" r="${n1(r * 2.4)}" fill="${L.sun.color}" opacity="0.18"/>`;
    out += `<circle cx="${n1(sx)}" cy="${n1(sy)}" r="${n1(r)}" fill="${L.sun.color}"/>`;
  }
  return out;
}

function puffDefs(c) {
  const { d, L } = c;
  const soft = (col) => [[0, col, 1], [0.58, col, 0.94], [0.84, col, 0.42], [1, col, 0]];
  return {
    lit: d.rad('pl', soft(L.cloud.lit)),
    warm: d.rad('pw', soft(L.cloud.warm)),
    shade: d.rad('ps', soft(L.cloud.shade)),
    deep: d.rad('pd', soft(L.cloud.deep)),
  };
}

/**
 * A cumulus with one light: the body is lit (cream top, peach below), and a
 * copy of it shifted away from the sun and clipped to the body lays lavender
 * shade over the far side and the belly. Each billow keeps a lit crescent.
 * A faint fringe of soft puffs keeps the outline from looking cut out.
 */
function cumulus(c, cx, cy, w, h, { tiers = 1 } = {}) {
  const lite = !!c.lite;
  const { rng, d, L } = c;
  const P = puffDefs(c);
  const toSun = Math.sign(c.sunX * c.W - cx) || -1;
  c.cloudIndex = (c.cloudIndex || 0) + 1;
  const i0 = c.cloudIndex;
  const litG = d.lin(`cl${i0}`, [0, cy - h, 0, cy + h * 0.3], [[0, L.cloud.lit], [0.55, L.cloud.lit], [1, L.cloud.warm]], true);
  const shadeG = d.lin(`cs${i0}`, [0, cy - h, 0, cy + h * 0.35], [[0, mix(L.cloud.shade, L.cloud.warm, 0.6)], [0.55, mix(L.cloud.shade, L.cloud.warm, 0.25)], [1, L.cloud.deep]], true);
  const parts = [];
  const nb = 4 + Math.floor(rng() * 2);
  for (let i = 0; i < nb; i += 1) {
    const t = (i + 0.5) / nb;
    parts.push([cx + (t - 0.5) * w * 0.92, cy + h * 0.04, w * between(rng, 0.12, 0.16), h * between(rng, 0.16, 0.22)]);
  }
  const peakT = 0.5 + toSun * between(rng, 0.04, 0.14);
  for (let tier = 0; tier < tiers; tier += 1) {
    const span = w * (0.84 - tier * 0.36);
    const nd = tier ? 3 + Math.floor(rng() * 2) : 5 + Math.floor(rng() * 3);
    const baseLift = tier * h * 0.46;
    const centre = cx + toSun * tier * w * 0.06;
    for (let i = 0; i < nd; i += 1) {
      const t = (i + 0.5) / nd;
      const lift = Math.max(0.14, 1 - Math.abs(t - peakT) * 1.7) * between(rng, 0.8, 1.1);
      const r = h * (tier ? 0.2 + 0.2 * lift : 0.2 + 0.3 * lift) * (tiers > 1 ? 0.85 : 1);
      parts.push([centre + (t - 0.5) * span, cy - baseLift - h * 0.5 * lift + r * 0.3, r, r * between(rng, 0.86, 0.98)]);
    }
  }
  const e = ([x, y, rx, ry], fill = '', op = 1, grow = 1) => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx * grow)}" ry="${n1(ry * grow)}"${fill ? ` fill="${fill}"` : ''}${op < 1 ? ` opacity="${op}"` : ''}/>`;
  const shapes = parts.map((p) => e(p)).join('');
  if (lite) {
    // Cheap form for pale, low-contrast skies: one lit-to-shade body, no clip.
    const g = d.lin(`cq${i0}`, [0, cy - h, 0, cy + h * 0.3], [[0, L.cloud.lit], [0.55, L.cloud.warm], [1, L.cloud.shade]], true);
    return `<g fill="${g}">${shapes}</g>`;
  }
  const clip = d.raw(`cc${i0}`, `<clipPath id="{id}">${shapes}</clipPath>`);
  let out = '';
  out += parts.map((p) => e(p, p[1] > cy ? P.shade : P.warm, 0.32, 1.22)).join('');
  out += `<g fill="${litG}">${shapes}</g>`;
  const shifted = parts.map(([x, y, rx, ry]) => e([x - toSun * rx * 0.42, y + ry * 0.62, rx * 1.02, ry * 1.02])).join('');
  out += `<g clip-path="url(#${clip})" fill="${shadeG}" opacity="0.86">${shifted}</g>`;
  // A warm glow where the light hits hardest.
  const top = parts.reduce((a, b) => (b[1] - b[3] < a[1] - a[3] ? b : a));
  out += e([top[0] + toSun * top[2] * 0.3, top[1] - top[3] * 0.1, top[2] * 1.1, top[3] * 0.9], P.lit, 0.55);
  // Soft edges on the sun side: the upper billows get a feathered lit rim that
  // spills a little past the outline, so it never reads as cut paper.
  let fray = '';
  for (const [x, y, rx, ry] of parts) {
    if (y > cy - h * 0.08 || (x - cx) * toSun < -w * 0.2) continue;
    fray += e([x + toSun * rx * 0.1, y - ry * 0.08, rx * 1.1, ry * 1.08]);
  }
  if (fray) out += `<g fill="${P.warm}" opacity="0.28">${fray}</g><g fill="${P.lit}" opacity="0.3">${fray}</g>`;
  return out;
}

/**
 * Sky composition: one towering cloud on the sun side, a few smaller ones,
 * a low bank. With `parts: true` it returns [{ x, svg }] so a host can split
 * the sky and let the clouds part.
 */
function cloudBank(c, { top = 0.06, bottom = 0.34, scale = 1, avoid = null, count = 4, parts = false } = {}) {
  const { W, H, rng } = c;
  const S = Math.max(W, H * 0.85); // tall plates still get big clouds
  const sunLeft = c.sunX < 0.5;
  const band = (t) => H * (top + (bottom - top) * t);
  const out = [];
  const add = (x, y, w, h, opts) => out.push({ x, svg: cumulus(c, x, y, w, h, opts) });
  // Hero: tall, on the sun side, partly lit through.
  const heroX = W * (sunLeft ? between(rng, 0.18, 0.3) : between(rng, 0.7, 0.82));
  const hw = S * 0.34 * scale;
  add(heroX, band(0.8), hw, hw * 0.4, { tiers: 2 });
  // Companions on the far side.
  const far = sunLeft ? 1 : -1;
  const others = Math.max(1, count - 2);
  for (let i = 0; i < others; i += 1) {
    let x = W * (0.5 + far * (0.18 + i * 0.2) + between(rng, -0.04, 0.04));
    if (avoid !== null && Math.abs(x - W * avoid) < W * 0.14) x += far * W * 0.14;
    const cw = S * between(rng, 0.2, 0.3) * scale;
    add(x, band(between(rng, 0.2, 0.7)), cw, cw * between(rng, 0.3, 0.4));
  }
  // Small wisps high up.
  for (let i = 0; i < 2; i += 1) {
    const cw = S * between(rng, 0.1, 0.16) * scale;
    add(W * between(rng, 0.35, 0.95), H * top + between(rng, 0, 1) * H * 0.06, cw, cw * 0.28);
  }
  // A low bank resting on the far ridges.
  const low = H * (c.horizon - 0.2);
  for (let i = 0; i < 3; i += 1) {
    const cw = S * between(rng, 0.24, 0.36) * scale;
    add(W * (0.12 + i * 0.38 + between(rng, -0.05, 0.05)), low + H * between(rng, -0.03, 0.02), cw, cw * 0.18);
  }
  return parts ? out : out.map((part) => part.svg).join('');
}

/**
 * Far mountains: broad peaks with shoulders, a warm lit face and a
 * lavender shadow face, couloirs, snow on the tops, haze at the foot.
 * peaks: [[x, y, spread?]] as fractions of the scene.
 */
function alps(c, { peaks, base, snow = 0.2, x0 = -0.05, x1 = 1.05, tone = 'far', haze = 0.8, id = 'alps' }) {
  const { W, H, L, d, rng } = c;
  const T = typeof tone === 'string' ? (L[tone] || L.far) : tone;
  const ctrl = [[W * x0, H * (base - 0.03)]];
  const apexAt = [];
  const valleyAt = [0];
  peaks.forEach(([px, py, spread = 0.07], i) => {
    const drop = (base - py) * between(rng, 0.22, 0.34);
    ctrl.push([W * (px - spread), H * (py + drop)]);
    apexAt.push(ctrl.length);
    ctrl.push([W * px, H * py]);
    ctrl.push([W * (px + spread * between(rng, 0.8, 1.2)), H * (py + drop * between(rng, 0.8, 1.3))]);
    const next = peaks[i + 1];
    if (next) {
      const vx = (px + next[0]) / 2 + between(rng, -0.02, 0.02);
      const vy = Math.max(py, next[1]) + (base - Math.max(py, next[1])) * between(rng, 0.4, 0.6);
      valleyAt.push(ctrl.length);
      ctrl.push([W * vx, H * Math.min(vy, base - 0.02)]);
    }
  });
  valleyAt.push(ctrl.length);
  ctrl.push([W * x1, H * (base - 0.04)]);
  const { points, marks } = ridge(rng, ctrl, 0.2, 4);
  const top = Math.min(...peaks.map((p) => p[1])) * H;
  const baseY = base * H;
  const bodyFill = d.lin(`${id}-body`, [0, top, 0, baseY], [[0, T.lit], [0.5, T.body], [1, T.haze]], true);
  let out = `<g id="${d.id(id)}">`;
  const bodyD = `M${pts(points)} L${n1(W * x1)} ${n1(baseY)} L${n1(W * x0)} ${n1(baseY)} Z`;
  out += `<path d="${bodyD}" fill="${bodyFill}"/>`;
  // Alpenglow: the upper third of the massif warms toward the low sun.
  const glowA = { golden: 0.6, dusk: 0.65, afternoon: 0.35, morning: 0.3, noon: 0.2, moon: 0.15 }[c.time] ?? 0.3;
  const glowFill = d.lin(`${id}-glow`, [0, top, 0, top + (baseY - top) * 0.36], [[0, T.lit, glowA], [1, T.lit, 0]], true);
  out += `<path d="${bodyD}" fill="${glowFill}"/>`;
  const shadeDir = c.sunX < 0.5 ? 1 : -1;
  let faces = '';
  let caps = '';
  let lines = '';
  let buttress = '';
  apexAt.forEach((ci, i) => {
    const apexIdx = marks[ci];
    const apex = points[apexIdx];
    const height = baseY - apex[1];
    if (snow > 0) {
      const depth = height * snow * between(rng, 0.8, 1.2);
      const limit = apex[1] + depth;
      let a = apexIdx;
      while (a > 0 && points[a - 1][1] < limit) a -= 1;
      let b = apexIdx;
      while (b < points.length - 1 && points[b + 1][1] < limit) b += 1;
      const cap = points.slice(a, b + 1);
      const left = points[a][0];
      const right = points[b][0];
      // The snow line: four or five drips of different lengths down the
      // gullies, joined by soft curves (never a regular sawtooth).
      const drips = 4 + Math.floor(rng() * 2);
      const step = (right - left) / drips;
      const snowY = (t) => Math.min(apex[1] + depth * t, baseY);
      let edgeD = ` L${n1(right)} ${n1(snowY(between(rng, 0.3, 0.55)))}`;
      for (let k = 0; k < drips; k += 1) {
        const x0 = right - step * k;
        const tip = x0 - step * between(rng, 0.35, 0.65);
        const x1 = x0 - step;
        const long = between(rng, 0.75, 1.35);
        const shoulder = snowY(between(rng, 0.3, 0.55));
        edgeD += ` Q${n1(tip + step * 0.18)} ${n1(snowY(long))} ${n1(tip)} ${n1(snowY(long * 0.96))}`;
        edgeD += ` Q${n1(tip - step * 0.2)} ${n1(snowY(long * 0.5))} ${n1(x1)} ${n1(shoulder)}`;
      }
      caps += `M${pts(cap)}${edgeD} Z`;
    }
    // Shadow face: apex to the next valley on the shaded side, back up a crooked spine.
    const valleyCtrl = shadeDir > 0 ? valleyAt.find((v) => v > ci) : [...valleyAt].reverse().find((v) => v < ci);
    const valleyIdx = marks[valleyCtrl];
    const face = [];
    if (shadeDir > 0) for (let k = apexIdx; k <= valleyIdx; k += 1) face.push(points[k]);
    else for (let k = apexIdx; k >= valleyIdx; k -= 1) face.push(points[k]);
    face.push([points[valleyIdx][0], baseY]);
    // The arête between the lit and the shaded face runs down and away from
    // the sun, so each massif turns a broad facet to the light (no vertical curtains).
    const toValley = Math.abs(points[valleyIdx][0] - apex[0]);
    for (let s = 5; s >= 1; s -= 1) {
      const t = s / 5;
      face.push([apex[0] + shadeDir * toValley * (0.1 + 0.42 * t) + between(rng, -1, 1) * W * 0.008, apex[1] + height * t]);
    }
    faces += `M${pts(face)} Z`;
    // Buttresses: shaded ribs down the lit face that taper out halfway down.
    const litValley = marks[shadeDir > 0 ? [...valleyAt].reverse().find((v) => v < ci) : valleyAt.find((v) => v > ci)];
    for (let f = 0; f < 3; f += 1) {
      const k = Math.round(apexIdx + (litValley - apexIdx) * between(rng, 0.15, 0.75));
      const [px, py] = points[Math.max(0, Math.min(points.length - 1, k))];
      const len = (baseY - py) * between(rng, 0.45, 0.6);
      const wA = shadeDir * W * between(rng, 0.003, 0.008);
      const wB = shadeDir * W * between(rng, 0.018, 0.032);
      buttress += `M${n1(px)} ${n1(py)} L${n1(px + wB * 0.6)} ${n1(py + len * 0.3)} L${n1(px + wB * 0.45)} ${n1(py + len * 0.62)} L${n1(px + wA * 2)} ${n1(py + len)} L${n1(px + wA)} ${n1(py + len * 0.5)} Z`;
    }
    // Couloirs down the lit face.
    const litIdx = marks[shadeDir > 0 ? ci - 1 : ci + 1];
    for (let g = 0; g < 5; g += 1) {
      const k = Math.round(apexIdx + (litIdx - apexIdx) * between(rng, 0.1, 0.9));
      const [gx, gy] = points[Math.max(0, Math.min(points.length - 1, k))];
      const len = height * between(rng, 0.12, 0.3);
      lines += `M${n1(gx)} ${n1(gy + height * 0.03)} q${n1(shadeDir * len * 0.08)} ${n1(len * 0.5)} ${n1(-shadeDir * len * 0.06)} ${n1(len)}`;
    }
  });
  if (caps) out += `<path d="${caps}" fill="${T.snow}"/>`;
  out += `<path d="${lines}" fill="none" stroke="${T.shade}" stroke-width="${n1(Math.max(0.8, W * 0.0018))}" stroke-linecap="round" opacity="0.32"/>`;
  out += `<path d="${buttress}" fill="${T.shade}" opacity="0.3"/>`;
  // Shade fades toward the foot, where the valley haze takes over.
  const faceFill = d.lin(`${id}-face`, [0, top, 0, baseY], [[0, T.shade, 0.78], [0.5, T.shade, 0.55], [1, T.shade, 0.1]], true);
  out += `<path d="${faces}" fill="${faceFill}"/>`;
  const hz = d.lin(`${id}-haze`, [0, 0, 0, 1], [[0, T.haze, 0], [1, T.haze, haze]]);
  const hTop = top + (baseY - top) * 0.4;
  out += `<rect x="${n1(W * x0)}" y="${n1(hTop)}" width="${n1(W * (x1 - x0))}" height="${n1(baseY - hTop + 1)}" fill="${hz}"/>`;
  out += '</g>';
  return out;
}

/** The nearer forested range: blue-olive slopes, a serrated tree line, valley mist. */
function foothills(c, { ctrl, base, id = 'hills', mist = 0.55 }) {
  const { W, H, L, d, rng } = c;
  const list = ctrl.map(([x, y]) => [W * x, H * y]);
  const { points } = ridge(rng, list, 0.12, 3);
  const top = Math.min(...points.map((p) => p[1]));
  const baseY = H * base;
  const far = mix(L.far.shade, L.mid.forest, 0.55);
  const lit = mix(L.far.lit, L.mid.forestLit, 0.55);
  const g = d.lin(`${id}-g`, [0, top, 0, baseY], [[0, mix(far, lit, 0.35)], [0.5, far], [1, mix(L.mid.forest, L.near.base, 0.2)]], true);
  let out = `<g id="${d.id(id)}"><path d="${smooth(points)} L${n1(W * 1.05)} ${n1(baseY)} L${n1(-W * 0.05)} ${n1(baseY)} Z" fill="${g}"/>`;
  let trees = '';
  let tips = '';
  const sd = c.sunX < 0.5 ? -1 : 1;
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const steps = Math.max(1, Math.round((bx - ax) / (W * 0.009)));
    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t + H * 0.004;
      const h = H * between(rng, 0.012, 0.03);
      const w = h * 0.4;
      trees += `M${n1(x - w)} ${n1(y + h * 0.3)} L${n1(x)} ${n1(y - h)} L${n1(x + w)} ${n1(y + h * 0.3)} Z`;
      if (rng() < 0.5) tips += `M${n1(x)} ${n1(y - h)} L${n1(x + sd * w * 0.9)} ${n1(y + h * 0.1)} L${n1(x + sd * w * 0.2)} ${n1(y)} Z`;
    }
  }
  out += `<path d="${trees}" fill="${far}"/><path d="${tips}" fill="${lit}" opacity="0.6"/>`;
  // Sunlit flank toward the light.
  const patch = d.rad(`${id}-lit`, [[0, lit, 0.55], [1, lit, 0]]);
  out += `<ellipse cx="${n1(W * (c.sunX < 0.5 ? 0.3 : 0.7))}" cy="${n1(top + (baseY - top) * 0.35)}" rx="${n1(W * 0.26)}" ry="${n1((baseY - top) * 0.4)}" fill="${patch}"/>`;
  const m = d.lin(`${id}-mist`, [0, 0, 0, 1], [[0, L.far.haze, 0], [1, L.far.haze, mist]]);
  out += `<rect x="${n1(-W * 0.05)}" y="${n1(baseY - (baseY - top) * 0.45)}" width="${n1(W * 1.1)}" height="${n1((baseY - top) * 0.45 + 1)}" fill="${m}"/></g>`;
  return out;
}

/** Flat-topped buttes for the American West. */
function mesas(c, { list, base, tone = 'far', near = 0 }) {
  const { W, H, L, d, rng } = c;
  const F = L.far;
  // Near buttes take the full warm light: ochre tops, sienna walls, olive-umber shade.
  const rich = {
    lit: mix(L.wood.lit, '#d49a5a', 0.3),
    body: mix(L.wood.wall, '#a8653a', 0.45),
    shade: mix(L.wood.shade, L.near.base, 0.3),
    haze: mix(L.mid.base, L.wood.wall, 0.4),
  };
  const T = near ? {
    lit: mix(F.lit, rich.lit, near),
    body: mix(F.body, rich.body, near),
    shade: mix(F.shade, rich.shade, near),
    haze: mix(F.haze, rich.haze, near),
  } : F;
  const baseY = base * H;
  let out = '';
  list.forEach(([mx, mw, mh], i) => {
    const x = W * mx;
    const w = W * mw;
    const h = H * mh;
    const topY = baseY - h;
    const tl = x + w * 0.14;
    const tr = x + w * 0.86;
    const topPts = [];
    for (let k = 0; k <= 6; k += 1) topPts.push([tl + ((tr - tl) * k) / 6, topY + between(rng, -1, 1) * h * 0.03]);
    // A sheer cliff band under the flat top, then a talus apron spreading to the plain.
    const body = [[x, baseY], [x + w * 0.1, baseY - h * 0.22], [tl - w * 0.03, baseY - h * 0.5], [tl - w * 0.01, topY + h * 0.06], ...topPts, [tr + w * 0.01, topY + h * 0.08], [tr + w * 0.04, baseY - h * 0.48], [x + w * 0.9, baseY - h * 0.2], [x + w, baseY]];
    const fill = d.lin(`mesa-${tone}-${near ? `n${Math.round(near * 10)}` : 'f'}-${i}`, [0, topY, 0, baseY], [[0, T.lit], [0.55, T.body], [1, T.haze]], true);
    out += `<path d="M${pts(body)} Z" fill="${fill}"/>`;
    const sd = c.sunX < 0.5 ? 1 : -1;
    const edge = sd > 0 ? tr : tl;
    const outer = sd > 0 ? x + w : x;
    const face = [[edge - sd * w * 0.12, topY + h * 0.02], [edge + sd * w * 0.02, topY + h * 0.1], [sd > 0 ? x + w * 0.95 : x + w * 0.05, baseY - h * 0.3], [outer, baseY], [edge - sd * w * 0.2, baseY]];
    out += `<path d="M${pts(face)} Z" fill="${T.shade}" opacity="${near ? 0.8 : 0.55}"/>`;
    let strata = '';
    for (let s = 1; s <= (near ? 3 : 2); s += 1) {
      const yy = topY + h * (0.1 * s + 0.06);
      const a = tl + (tr - tl) * between(rng, 0.02, 0.3);
      const b = tl + (tr - tl) * between(rng, 0.45, 0.8);
      strata += `M${n1(a)} ${n1(yy)} L${n1(b)} ${n1(yy + h * between(rng, -0.015, 0.02))}`;
    }
    out += `<path d="${strata}" stroke="${T.shade}" stroke-width="${n1(Math.max(0.8, h * 0.018))}" opacity="0.22" fill="none" stroke-linecap="round"/>`;
    out += `<path d="M${n1(tl)} ${n1(topY + h * 0.01)} L${n1(tr)} ${n1(topY + h * 0.01)}" stroke="${T.lit}" stroke-width="${n1(Math.max(1, h * 0.03))}" stroke-linecap="round" opacity="0.8"/>`;
  });
  return out;
}

/** Rolling ground with a sunlit patch. `y(x)` shape comes from controls. */
function hill(c, { ctrl, fill: tones, id, patch = true, bottom = 1, rim = false }) {
  const { W, H, d, rng, L } = c;
  const list = ctrl.map(([x, y]) => [W * x, H * y]);
  const top = Math.min(...list.map((p) => p[1]));
  const g = d.lin(`hill-${id}`, [0, top, 0, H * bottom], [[0, tones[0]], [0.4, tones[1]], [1, tones[2]]], true);
  let out = `<path d="${smooth(list)} L${n1(list[list.length - 1][0])} ${n1(H * bottom)} L${n1(list[0][0])} ${n1(H * bottom)} Z" fill="${g}"/>`;
  if (rim) {
    // Light catching the top edge, then grass standing along it.
    out += `<path d="${smooth(list)}" fill="none" stroke="${L.near.straw}" stroke-width="${n1(Math.max(1.2, H * 0.007))}" stroke-linecap="round" opacity="0.75"/>`;
    let blades = '';
    let lit = '';
    for (let i = 1; i < list.length; i += 1) {
      const [ax, ay] = list[i - 1];
      const [bx, by] = list[i];
      const steps = Math.max(2, Math.round(Math.abs(bx - ax) / (W * 0.012)));
      for (let s = 0; s < steps; s += 1) {
        const t = (s + rng()) / steps;
        const x = ax + (bx - ax) * t;
        const y = ay + (by - ay) * t + H * 0.004;
        const hh = H * between(rng, 0.012, 0.035);
        const seg = `M${n1(x)} ${n1(y)} q${n1(between(rng, -1, 1) * hh * 0.2)} ${n1(-hh * 0.6)} ${n1(between(rng, -1, 1) * hh * 0.5)} ${n1(-hh)}`;
        if (rng() < 0.4) lit += seg;
        else blades += seg;
      }
    }
    const sw = n1(Math.max(1, W * 0.002));
    out += `<path d="${blades}" fill="none" stroke="${L.near.grass}" stroke-width="${sw}" stroke-linecap="round"/><path d="${lit}" fill="none" stroke="${L.near.straw}" stroke-width="${sw}" stroke-linecap="round" opacity="0.85"/>`;
  }
  if (patch) {
    const lit = d.rad(`patch-${id}`, [[0, tones[3] || tones[0], 0.7], [1, tones[3] || tones[0], 0]]);
    const px = W * (c.sunX < 0.5 ? between(rng, 0.25, 0.5) : between(rng, 0.5, 0.75));
    out += `<ellipse cx="${n1(px)}" cy="${n1(top + H * 0.035)}" rx="${n1(W * 0.2)}" ry="${n1(H * 0.03)}" fill="${lit}"/>`;
  }
  return out;
}

/**
 * One spruce: ragged drooping branches, a few gaps, warm tips toward the sun.
 * Forms vary so a stand never looks stamped out: tall, broad, slim, or a
 * weathered snag with a bare top.
 */
const SPRUCE_FORMS = {
  tall: { reach: 0.2, tiers: 16, bare: 0, droop: 1 },
  broad: { reach: 0.28, tiers: 13, bare: 0, droop: 1.3 },
  slim: { reach: 0.13, tiers: 19, bare: 0, droop: 0.9 },
  snag: { reach: 0.19, tiers: 14, bare: 0.2, droop: 1.1 },
};

function spruce(c, x, baseY, h, { lean = 0, tone = 'near', form } = {}) {
  const { L, rng } = c;
  const kind = SPRUCE_FORMS[form] ? form : Object.keys(SPRUCE_FORMS)[Math.floor(rng() * 4)];
  const F = SPRUCE_FORMS[kind];
  const dark = tone === 'near' ? mix(L.near.base, L.mid.forest, 0.35) : L.mid.forest;
  const litCol = mix(L.mid.forestLit, L.near.straw, 0.35);
  const sd = c.sunX < 0.5 ? -1 : 1;
  const reach = h * F.reach;
  const crown = h * (0.86 - F.bare);
  let body = `M${n1(x - h * 0.012)} ${n1(baseY)} L${n1(x - h * 0.006)} ${n1(baseY - h)} L${n1(x + h * 0.006)} ${n1(baseY - h)} L${n1(x + h * 0.012)} ${n1(baseY)} Z`;
  let lit = '';
  let twigs = '';
  const top = baseY - h + h * F.bare;
  for (let i = 1; i <= F.tiers; i += 1) {
    const t = i / F.tiers;
    const y = top + t * crown;
    const th = crown / F.tiers;
    for (const side of [-1, 1]) {
      if (rng() < 0.12 && i > 3) continue; // a gap now and then
      const len = reach * (0.06 + 0.94 * Math.pow(t, 0.8)) * between(rng, 0.6, 1.2);
      const tipY = y + th * between(rng, 0.5, 1.1) * F.droop;
      const X = (u) => x + side * u;
      body += `M${n1(X(0))} ${n1(y - th * 0.4)} L${n1(X(len * 0.55))} ${n1(y + th * 0.1)} L${n1(X(len))} ${n1(tipY)} L${n1(X(len * 0.78))} ${n1(tipY - th * 0.15)} L${n1(X(len * 0.7))} ${n1(tipY + th * 0.45)} L${n1(X(len * 0.45))} ${n1(y + th * 0.55)} L${n1(X(len * 0.3))} ${n1(y + th * 0.9)} L${n1(X(0))} ${n1(y + th * 0.7)} Z`;
      if (side === sd && rng() < 0.75) {
        lit += `M${n1(X(len * 0.3))} ${n1(y - th * 0.05)} L${n1(X(len * 0.95))} ${n1(tipY - th * 0.1)} L${n1(X(len * 0.6))} ${n1(y + th * 0.3)} Z`;
      }
    }
  }
  if (F.bare) {
    // Dead twigs on the bare top, like the old snags at a torrent's edge.
    for (let k = 0; k < 4; k += 1) {
      const y = baseY - h + h * F.bare * between(rng, 0.2, 0.95);
      const side = k % 2 ? 1 : -1;
      twigs += `M${n1(x)} ${n1(y)} l${n1(side * reach * between(rng, 0.25, 0.5))} ${n1(-reach * between(rng, 0.05, 0.25))}`;
    }
  }
  const tf = lean ? ` transform="rotate(${n1(lean)} ${n1(x)} ${n1(baseY)})"` : '';
  const twigXml = twigs ? `<path d="${twigs}" stroke="${dark}" stroke-width="${n1(Math.max(0.8, h * 0.008))}" stroke-linecap="round" fill="none"/>` : '';
  return `<g${tf}><path d="${body}" fill="${dark}"/>${twigXml}<path d="${lit}" fill="${litCol}" opacity="0.7"/></g>`;
}

/** Many small leaf dabs as one path (ellipses drawn with arcs). */
function dabs(list) {
  return list
    .map(([x, y, r]) => `M${n1(x - r)} ${n1(y)}a${n1(r)} ${n1(r * 0.78)} 0 1 0 ${n1(r * 2)} 0a${n1(r)} ${n1(r * 0.78)} 0 1 0 ${n1(-r * 2)} 0`)
    .join('');
}

/** Leaves: narrow dabs turned every which way, [x, y, r, angle in degrees]. */
function leaves(list) {
  return list
    .map(([x, y, r, a]) => {
      const t = (a * Math.PI) / 180;
      const dx = Math.cos(t) * r;
      const dy = Math.sin(t) * r;
      return `M${n1(x - dx)} ${n1(y - dy)}a${n1(r)} ${n1(r * 0.52)} ${Math.round(a)} 1 0 ${n1(dx * 2)} ${n1(dy * 2)}a${n1(r)} ${n1(r * 0.52)} ${Math.round(a)} 1 0 ${n1(-dx * 2)} ${n1(-dy * 2)}`;
    })
    .join('');
}

/**
 * A real birch: a slender, slightly bending white trunk with dark marks,
 * thin drooping limbs, and loose clusters of small leaves that catch the
 * light on the sun side.
 */
function birch(c, x, baseY, h, { lean = 0 } = {}) {
  const { L, rng } = c;
  const sd = c.sunX < 0.5 ? -1 : 1;
  const night = c.time === 'moon' ? 0.62 : c.time === 'dusk' ? 0.2 : 0;
  const bark = mix('#efe8d6', L.far.body, night);
  const barkShade = mix('#b9ad95', L.near.mid, night);
  const tw = h * 0.026;
  const bend = h * 0.06 * (lean >= 0 ? 1 : -1) * Math.min(1, Math.abs(lean) / 6 + 0.4);
  const tip = [x + bend, baseY - h * 0.94];
  const at = (t) => [x + bend * t * t, baseY - h * 0.94 * t];
  let out = `<path d="M${n1(x - tw)} ${n1(baseY)} Q${n1(x - tw * 0.7 + bend * 0.25)} ${n1(baseY - h * 0.5)} ${n1(tip[0] - tw * 0.2)} ${n1(tip[1])} L${n1(tip[0] + tw * 0.25)} ${n1(tip[1])} Q${n1(x + tw * 0.7 + bend * 0.25)} ${n1(baseY - h * 0.5)} ${n1(x + tw)} ${n1(baseY)} Z" fill="${bark}"/>`;
  // Shade side of the trunk.
  out += `<path d="M${n1(x - sd * tw * 0.95)} ${n1(baseY)} Q${n1(x - sd * tw * 0.6 + bend * 0.25)} ${n1(baseY - h * 0.5)} ${n1(tip[0] - sd * tw * 0.15)} ${n1(tip[1])}" fill="none" stroke="${barkShade}" stroke-width="${n1(tw * 0.7)}" stroke-linecap="round"/>`;
  let marks = '';
  for (let k = 0; k < 11; k += 1) {
    const t = between(rng, 0.04, 0.8);
    const [mx, my] = at(t);
    const w = tw * (1 - t * 0.5) * between(rng, 0.5, 1.4);
    marks += `M${n1(mx - w)} ${n1(my)} l${n1(w * between(rng, 0.8, 1.6))} ${n1(between(rng, -0.6, 0.6))}`;
  }
  out += `<path d="${marks}" stroke="${L.near.base}" stroke-width="${n1(Math.max(0.8, h * 0.009))}" stroke-linecap="round" opacity="0.8"/>`;
  // Limbs, then leaves hanging from them.
  let limbs = '';
  const shade = [];
  const body = [];
  const lit = [];
  const r0 = h * 0.018;
  for (let k = 0; k < 7; k += 1) {
    const t = 0.42 + k * 0.08 + between(rng, -0.02, 0.02);
    const [bx, by] = at(Math.min(0.98, t));
    const side = k % 2 ? 1 : -1;
    const len = h * between(rng, 0.12, 0.22) * (1.1 - t * 0.5);
    const ex = bx + side * len;
    const ey = by + len * between(rng, 0.25, 0.6);
    limbs += `M${n1(bx)} ${n1(by)} Q${n1(bx + side * len * 0.6)} ${n1(by - len * 0.25)} ${n1(ex)} ${n1(ey)}`;
    for (let m = 0; m < 9; m += 1) {
      const u = between(rng, 0.3, 1.05);
      const px = bx + (ex - bx) * u + between(rng, -1, 1) * len * 0.25;
      const py = by + (ey - by) * u + between(rng, -0.4, 1.1) * len * 0.3;
      const r = r0 * between(rng, 0.7, 1.3);
      const toward = (px - x) * sd > 0;
      (toward && rng() < 0.7 ? lit : rng() < 0.45 ? shade : body).push([px, py, r]);
    }
  }
  out += `<path d="${limbs}" stroke="${barkShade}" stroke-width="${n1(Math.max(0.8, h * 0.008))}" fill="none" stroke-linecap="round"/>`;
  out += `<path d="${dabs(shade)}" fill="${L.mid.shade}"/>`;
  out += `<path d="${dabs(body)}" fill="${mix(L.mid.base, L.mid.lit, 0.35)}"/>`;
  out += `<path d="${dabs(lit)}" fill="${mix(L.mid.lit, L.near.straw, 0.4)}"/>`;
  return out;
}

/**
 * A leafy tree (cottonwood, oak, beech): a curved trunk and a crown built
 * from clumps of small leaf dabs, lit on the sun side and top, deep on the
 * shaded underside. Many small marks instead of a few big puffs.
 */
function leafy(c, x, baseY, h, { tone = 'mid' } = {}) {
  const { L, rng } = c;
  // 'autumn' is the deep amber tree Thoma sets beside a mill: umber masses, sienna and ochre light.
  const TONES = {
    dark: { lit: mix(L.mid.shade, L.near.lit, 0.55), base: mix(L.mid.shade, L.near.mid, 0.5), shade: L.near.base },
    autumn: { lit: mix(L.wood.lit, '#d49a48', 0.35), base: mix(L.near.lit, '#8a5a2a', 0.45), shade: mix(L.near.base, L.near.mid, 0.5) },
  };
  const T = TONES[tone] || L[tone] || L.mid;
  const sd = c.sunX < 0.5 ? -1 : 1;
  const trunk = L.near.mid;
  const tw = h * 0.045;
  let out = `<path d="M${n1(x - tw)} ${n1(baseY)} Q${n1(x - tw * 0.4)} ${n1(baseY - h * 0.5)} ${n1(x + h * 0.03)} ${n1(baseY - h * 0.72)} L${n1(x + h * 0.03 + tw * 0.5)} ${n1(baseY - h * 0.72)} Q${n1(x + tw * 0.6)} ${n1(baseY - h * 0.5)} ${n1(x + tw)} ${n1(baseY)} Z" fill="${trunk}"/>`;
  out += `<path d="M${n1(x)} ${n1(baseY - h * 0.45)} q${n1(-h * 0.08)} ${n1(-h * 0.08)} ${n1(-h * 0.16)} ${n1(-h * 0.12)} M${n1(x + h * 0.01)} ${n1(baseY - h * 0.5)} q${n1(h * 0.08)} ${n1(-h * 0.06)} ${n1(h * 0.15)} ${n1(-h * 0.14)}" stroke="${trunk}" stroke-width="${n1(Math.max(0.8, h * 0.02))}" fill="none" stroke-linecap="round"/>`;
  // A full crown that comes well down the trunk, like Thoma's heavy summer trees.
  const R = h * 0.4;
  const cx = x + h * 0.02;
  const cy = baseY - h * 0.64;
  const under = [];
  const shade = [];
  const body = [];
  const lit = [];
  const clumps = 5;
  for (let k = 0; k < clumps; k += 1) {
    const a = (k / clumps) * Math.PI * 2 + between(rng, -0.4, 0.4);
    const dist = k === 0 ? 0 : R * between(rng, 0.35, 0.62);
    const kx = cx + Math.cos(a) * dist;
    const ky = cy + Math.sin(a) * dist * 0.7 - (k === 0 ? R * 0.1 : 0);
    const kr = R * between(rng, 0.38, 0.52);
    // The clump's dark mass is itself a few loose dabs, never one round disc.
    for (let m = 0; m < 5; m += 1) {
      const b = between(rng, 0, Math.PI * 2);
      under.push([kx + Math.cos(b) * kr * 0.45, ky + Math.sin(b) * kr * 0.35 + kr * 0.12, kr * between(rng, 0.42, 0.6)]);
    }
    // Small, narrow leaves at every angle, so the crown reads as foliage, not balls.
    const count = c.small ? 24 : 38;
    for (let m = 0; m < count; m += 1) {
      const t = Math.sqrt(rng());
      const b = between(rng, 0, Math.PI * 2);
      const px = kx + Math.cos(b) * kr * t;
      const py = ky + Math.sin(b) * kr * t * 0.85;
      const r = R * between(rng, 0.035, 0.07);
      const light = -((py - ky) / kr) * 0.6 + ((px - kx) * sd / kr) * 0.5 + ((ky - cy) / R) * -0.3 + between(rng, -0.3, 0.3);
      (light > 0.35 ? lit : light < -0.2 ? shade : body).push([px, py, r, between(rng, -70, 70)]);
    }
  }
  out += `<path d="${dabs(under)}" fill="${T.shade}"/>`;
  out += `<path d="${leaves(shade)}" fill="${mix(T.shade, T.base, 0.3)}"/>`;
  out += `<path d="${leaves(body)}" fill="${T.base}"/>`;
  out += `<path d="${leaves(lit)}" fill="${T.lit}"/>`;
  return out;
}

/** A shingle-roofed chalet on a stone base; gable face toward the sun. */
function chalet(c, x, baseY, s, { mill = false, barn = false } = {}) {
  const { L } = c;
  // A barn keeps the same bones with weathered red-brown boards.
  const Wd = barn
    ? { ...L.wood, lit: mix(L.wood.lit, '#b0714a', 0.55), wall: mix(L.wood.wall, '#8a4a30', 0.5), shade: mix(L.wood.shade, '#5a2e20', 0.4) }
    : L.wood;
  const sd = c.sunX < 0.5 ? 1 : -1; // side wall goes away from the sun
  const fw = s * 0.46;
  const sw = s * 0.54;
  const h = s * 0.4;
  const rh = s * 0.2;
  const lift = s * 0.035;
  const X = (u) => x + sd * u;
  const A = [X(0), baseY];
  const B = [X(fw), baseY];
  const C = [X(fw + sw), baseY - lift];
  const At = [X(0), baseY - h];
  const Bt = [X(fw), baseY - h];
  const Ct = [X(fw + sw), baseY - h - lift];
  const P = [X(fw / 2), baseY - h - rh];
  const Q = [X(fw / 2 + sw), baseY - h - rh - lift];
  const ov = s * 0.06;
  let out = '';
  out += `<ellipse cx="${n1(X(fw * 0.8))}" cy="${n1(baseY + s * 0.02)}" rx="${n1(s * 0.62)}" ry="${n1(s * 0.05)}" fill="${L.near.base}" opacity="0.28"/>`;
  out += `<path d="M${pts([B, C, Ct, Bt])} Z" fill="${Wd.shade}"/>`;
  out += `<path d="M${pts([A, B, Bt, At])} Z" fill="${Wd.wall}"/>`;
  out += `<path d="M${pts([A, B, [B[0], baseY - h * 0.42], [A[0], baseY - h * 0.42]])} Z" fill="${Wd.stone}"/>`;
  out += `<path d="M${pts([B, C, [C[0], C[1] - h * 0.42], [B[0], baseY - h * 0.42]])} Z" fill="${Wd.stone}" opacity="0.55"/>`;
  out += `<path d="M${pts([At, Bt, P])} Z" fill="${Wd.lit}"/>`;
  // Roof plane with a warm lit ridge.
  out += `<path d="M${pts([[P[0], P[1] - ov * 0.3], [Q[0] + sd * ov * 0.4, Q[1] - ov * 0.3], [Ct[0] + sd * ov, Ct[1] + ov * 0.5], [Bt[0] + sd * ov * 0.5, Bt[1] + ov * 0.5]])} Z" fill="${Wd.roof}"/>`;
  out += `<path d="M${n1(P[0])} ${n1(P[1] - ov * 0.3)} L${n1(Q[0] + sd * ov * 0.4)} ${n1(Q[1] - ov * 0.3)}" stroke="${Wd.roofLit}" stroke-width="${n1(s * 0.03)}" stroke-linecap="round"/>`;
  out += `<path d="M${n1(At[0] - sd * ov)} ${n1(At[1] + ov * 0.5)} L${n1(P[0])} ${n1(P[1] - ov * 0.3)} L${n1(Bt[0] + sd * ov * 0.5)} ${n1(Bt[1] + ov * 0.5)}" fill="none" stroke="${Wd.roofLit}" stroke-width="${n1(s * 0.035)}" stroke-linejoin="round" stroke-linecap="round"/>`;
  // Gallery and windows.
  out += `<path d="M${n1(A[0] - sd * s * 0.02)} ${n1(baseY - h * 0.5)} L${n1(B[0] + sd * s * 0.01)} ${n1(baseY - h * 0.5)}" stroke="${Wd.shade}" stroke-width="${n1(s * 0.03)}"/>`;
  const winW = fw * 0.16;
  [0.26, 0.62].forEach((t) => {
    out += `<rect x="${n1(Math.min(X(fw * t), X(fw * t + winW)))}" y="${n1(baseY - h * 0.86)}" width="${n1(winW)}" height="${n1(h * 0.2)}" fill="${Wd.win}"/>`;
  });
  [0.3, 0.7].forEach((t) => {
    const wx = X(fw + sw * t);
    out += `<rect x="${n1(Math.min(wx, wx + sd * winW))}" y="${n1(baseY - h * 0.8 - lift * t)}" width="${n1(winW)}" height="${n1(h * 0.18)}" fill="${Wd.win}" opacity="0.8"/>`;
  });
  if (mill) {
    const wx = X(-s * 0.08);
    const wr = s * 0.2;
    const wy = baseY - wr * 0.7;
    out += `<circle cx="${n1(wx)}" cy="${n1(wy)}" r="${n1(wr)}" fill="none" stroke="${Wd.shade}" stroke-width="${n1(s * 0.04)}"/>`;
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      out += `<path d="M${n1(wx)} ${n1(wy)} L${n1(wx + Math.cos(a) * wr)} ${n1(wy + Math.sin(a) * wr)}" stroke="${Wd.shade}" stroke-width="${n1(s * 0.02)}"/>`;
    }
  }
  return out;
}

/** Prairie windmill (the American cousin of Thoma's watermill): a sturdy lattice tower and a fan of vanes. */
function windmill(c, x, baseY, h) {
  const { L } = c;
  const col = L.near.mid;
  const lit = mix(L.wood.lit, L.near.straw, 0.4);
  const hub = [x, baseY - h];
  const legW = h * 0.11;
  const sw = n1(Math.max(1, h * 0.028));
  let out = `<path d="M${n1(x - legW)} ${n1(baseY)} L${n1(x - h * 0.02)} ${n1(baseY - h)} M${n1(x + legW)} ${n1(baseY)} L${n1(x + h * 0.02)} ${n1(baseY - h)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
  let braces = '';
  for (let k = 1; k <= 4; k += 1) {
    const t = k / 5;
    const w = legW * (1 - t) + h * 0.02 * t;
    const y = baseY - h * t;
    braces += `M${n1(x - w)} ${n1(y)} L${n1(x + w)} ${n1(y)} M${n1(x - w)} ${n1(y)} L${n1(x + w * 1.1)} ${n1(y + h * 0.2)}`;
  }
  out += `<path d="${braces}" stroke="${col}" stroke-width="${n1(Math.max(0.7, h * 0.012))}" opacity="0.85"/>`;
  let vanes = '';
  const R = h * 0.2;
  for (let k = 0; k < 14; k += 1) {
    const a = (k / 14) * Math.PI * 2;
    const b = a + 0.16;
    vanes += `M${n1(hub[0] + Math.cos(a) * R * 0.25)} ${n1(hub[1] + Math.sin(a) * R * 0.25)} L${n1(hub[0] + Math.cos(a) * R)} ${n1(hub[1] + Math.sin(a) * R)} L${n1(hub[0] + Math.cos(b) * R)} ${n1(hub[1] + Math.sin(b) * R)} Z`;
  }
  out += `<path d="${vanes}" fill="${col}"/>`;
  out += `<path d="M${n1(hub[0])} ${n1(hub[1])} m${n1(-R)} 0 a${n1(R)} ${n1(R)} 0 0 1 ${n1(R * 0.7)} ${n1(-R * 0.7)}" fill="none" stroke="${lit}" stroke-width="${n1(Math.max(0.8, h * 0.012))}" opacity="0.8"/>`;
  out += `<circle cx="${n1(hub[0])}" cy="${n1(hub[1])}" r="${n1(R * 0.18)}" fill="${col}"/>`;
  out += `<path d="M${n1(hub[0])} ${n1(hub[1])} l${n1(h * 0.24)} ${n1(h * 0.02)} l0 ${n1(-h * 0.07)} Z" fill="${col}"/>`;
  return out;
}

function fence(c, x0, x1, y0, y1, h) {
  const { W, H, L } = c;
  const col = L.near.mid;
  const lit = L.wood.lit;
  const n = Math.max(3, Math.round((x1 - x0) * 22));
  let posts = '';
  let rails = '';
  const pt = (t) => [W * (x0 + (x1 - x0) * t), H * (y0 + (y1 - y0) * t)];
  for (let i = 0; i <= n; i += 1) {
    const [px, py] = pt(i / n);
    posts += `M${n1(px)} ${n1(py)} l0 ${n1(-h)}`;
  }
  const [ax, ay] = pt(0);
  const [bx, by] = pt(1);
  rails += `M${n1(ax)} ${n1(ay - h * 0.8)} L${n1(bx)} ${n1(by - h * 0.8)} M${n1(ax)} ${n1(ay - h * 0.4)} L${n1(bx)} ${n1(by - h * 0.4)}`;
  const sw = n1(Math.max(1, h * 0.12));
  return `<path d="${posts}" stroke="${col}" stroke-width="${sw}"/><path d="${rails}" stroke="${lit}" stroke-width="${n1(Math.max(0.8, h * 0.08))}" opacity="0.85"/><path d="${rails}" transform="translate(0 ${n1(h * 0.06)})" stroke="${col}" stroke-width="${n1(Math.max(0.6, h * 0.05))}" opacity="0.6"/>`;
}

function cow(c, x, y, s, k = 0, face = 1) {
  const col = c.L.beasts[k % c.L.beasts.length];
  const leg = c.L.near.base;
  return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${face} 1)"><path d="M${n1(-s * 0.4)} 0 l0 ${n1(s * 0.28)} M${n1(-s * 0.22)} 0 l0 ${n1(s * 0.3)} M${n1(s * 0.2)} 0 l0 ${n1(s * 0.3)} M${n1(s * 0.36)} 0 l0 ${n1(s * 0.28)}" stroke="${leg}" stroke-width="${n1(s * 0.08)}"/><ellipse cx="0" cy="${n1(-s * 0.04)}" rx="${n1(s * 0.5)}" ry="${n1(s * 0.22)}" fill="${col}"/><ellipse cx="${n1(s * 0.56)}" cy="${n1(-s * 0.14)}" rx="${n1(s * 0.15)}" ry="${n1(s * 0.12)}" fill="${col}"/><ellipse cx="0" cy="${n1(s * 0.12)}" rx="${n1(s * 0.46)}" ry="${n1(s * 0.07)}" fill="${leg}" opacity="0.35"/></g>`;
}

function rowboat(c, x, y, s) {
  const { L } = c;
  return `<path d="M${n1(x - s)} ${n1(y - s * 0.12)} Q${n1(x)} ${n1(y + s * 0.28)} ${n1(x + s)} ${n1(y - s * 0.16)} Z" fill="${L.near.base}"/><path d="M${n1(x + s * 0.35)} ${n1(y - s * 0.12)} l${n1(s * 0.02)} ${n1(-s * 0.55)}" stroke="${L.near.mid}" stroke-width="${n1(s * 0.12)}" stroke-linecap="round"/><circle cx="${n1(x + s * 0.37)}" cy="${n1(y - s * 0.72)}" r="${n1(s * 0.08)}" fill="${L.near.mid}"/><path d="M${n1(x + s * 0.2)} ${n1(y - s * 0.7)} L${n1(x - s * 0.7)} ${n1(y + s * 0.3)}" stroke="${L.near.mid}" stroke-width="${n1(s * 0.04)}"/><path d="M${n1(x - s * 0.9)} ${n1(y + s * 0.08)} L${n1(x + s * 0.9)} ${n1(y + s * 0.08)}" stroke="${L.water.glint}" stroke-width="${n1(s * 0.05)}" opacity="0.6"/>`;
}

function sailboat(c, x, y, s, flip = 1) {
  const { L } = c;
  const sail = L.cloud.lit;
  const sailShade = L.cloud.warm;
  return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${flip} 1)"><path d="M${n1(-s)} ${n1(-s * 0.1)} L${n1(s)} ${n1(-s * 0.1)} L${n1(s * 0.7)} ${n1(s * 0.2)} L${n1(-s * 0.7)} ${n1(s * 0.2)} Z" fill="${L.near.base}"/><path d="M0 ${n1(-s * 0.1)} L0 ${n1(-s * 1.9)}" stroke="${L.near.mid}" stroke-width="${n1(s * 0.06)}"/><path d="M${n1(s * 0.05)} ${n1(-s * 1.8)} Q${n1(s * 0.9)} ${n1(-s * 1)} ${n1(s * 0.8)} ${n1(-s * 0.25)} L${n1(s * 0.05)} ${n1(-s * 0.25)} Z" fill="${sail}"/><path d="M${n1(-s * 0.05)} ${n1(-s * 1.6)} Q${n1(-s * 0.7)} ${n1(-s * 0.9)} ${n1(-s * 0.8)} ${n1(-s * 0.3)} L${n1(-s * 0.05)} ${n1(-s * 0.3)} Z" fill="${sailShade}"/></g>`;
}

function rock(c, x, y, w, h) {
  const { L, rng } = c;
  const sd = c.sunX < 0.5 ? -1 : 1;
  let out = `<path d="${blob(rng, x, y, w / 2, h)}" fill="${L.near.base}"/>`;
  out += `<path d="${blob(rng, x + sd * w * 0.1, y - h * 0.18, w * 0.34, h * 0.72)}" fill="${L.near.lit}" opacity="0.62"/>`;
  out += `<path d="${blob(rng, x + sd * w * 0.18, y - h * 0.42, w * 0.18, h * 0.4)}" fill="${L.near.straw}" opacity="0.45"/>`;
  return out;
}

function tufts(c, x0, x1, y, h, count) {
  const { W, H, L, rng } = c;
  let dark = '';
  let lit = '';
  for (let i = 0; i < count; i += 1) {
    const x = W * between(rng, x0, x1);
    const b = H * y + between(rng, -1, 1) * H * 0.02;
    const hh = H * h * between(rng, 0.5, 1.2);
    for (let k = 0; k < 4; k += 1) {
      const dx = between(rng, -0.5, 0.5) * hh * 0.6;
      const seg = `M${n1(x + k * 1.5)} ${n1(b)} q${n1(dx * 0.3)} ${n1(-hh * 0.5)} ${n1(dx)} ${n1(-hh * between(rng, 0.7, 1))}`;
      if (k === 3) lit += seg;
      else dark += seg;
    }
  }
  return `<path d="${dark}" fill="none" stroke="${L.near.grass}" stroke-width="${n1(Math.max(1, W * 0.0025))}" stroke-linecap="round"/><path d="${lit}" fill="none" stroke="${L.near.straw}" stroke-width="${n1(Math.max(1, W * 0.002))}" stroke-linecap="round" opacity="0.8"/>`;
}

/** A flock of sheep or goats: woolly lit backs, dark faces. */
function sheep(c, x, y, s, n = 3) {
  const { L, rng } = c;
  const wool = mix(L.beasts[0], L.cloud.lit, 0.3);
  const shade = mix(L.beasts[0], L.far.shade, 0.35);
  let out = '';
  for (let i = 0; i < n; i += 1) {
    const sx = x + i * s * between(rng, 1.3, 2.1);
    const sy = y + between(rng, -0.4, 0.5) * s;
    const face = rng() < 0.5 ? -1 : 1;
    out += `<g transform="translate(${n1(sx)} ${n1(sy)}) scale(${face} 1)"><path d="M${n1(-s * 0.3)} 0 l0 ${n1(s * 0.3)} M${n1(s * 0.25)} 0 l0 ${n1(s * 0.3)}" stroke="${L.near.base}" stroke-width="${n1(s * 0.09)}"/><ellipse cx="0" cy="${n1(-s * 0.02)}" rx="${n1(s * 0.48)}" ry="${n1(s * 0.3)}" fill="${shade}"/><ellipse cx="${n1(-s * 0.06)}" cy="${n1(-s * 0.1)}" rx="${n1(s * 0.4)}" ry="${n1(s * 0.2)}" fill="${wool}"/><ellipse cx="${n1(s * 0.5)}" cy="${n1(-s * 0.08)}" rx="${n1(s * 0.14)}" ry="${n1(s * 0.11)}" fill="${L.near.mid}"/></g>`;
  }
  return out;
}

/** A haystack: a dome of straw with a lit shoulder and a pole. */
function haystack(c, x, y, s) {
  const { L } = c;
  const sd = c.sunX < 0.5 ? -1 : 1;
  return `<ellipse cx="${n1(x)}" cy="${n1(y + s * 0.02)}" rx="${n1(s * 0.62)}" ry="${n1(s * 0.07)}" fill="${L.near.base}" opacity="0.3"/><path d="M${n1(x - s * 0.5)} ${n1(y)} Q${n1(x - s * 0.5)} ${n1(y - s * 0.95)} ${n1(x)} ${n1(y - s)} Q${n1(x + s * 0.5)} ${n1(y - s * 0.95)} ${n1(x + s * 0.5)} ${n1(y)} Z" fill="${mix(L.near.straw, L.mid.base, 0.35)}"/><path d="M${n1(x + sd * s * 0.45)} ${n1(y)} Q${n1(x + sd * s * 0.42)} ${n1(y - s * 0.8)} ${n1(x)} ${n1(y - s)} Q${n1(x + sd * s * 0.12)} ${n1(y - s * 0.5)} ${n1(x + sd * s * 0.1)} ${n1(y)} Z" fill="${L.near.straw}" opacity="0.9"/><path d="M${n1(x)} ${n1(y - s)} l0 ${n1(-s * 0.2)}" stroke="${L.near.mid}" stroke-width="${n1(s * 0.05)}"/>`;
}

/** A flat-topped savanna tree: a forked trunk under a wide, layered crown. */
function acacia(c, x, baseY, h) {
  const { L, rng } = c;
  const sd = c.sunX < 0.5 ? -1 : 1;
  const trunk = L.near.mid;
  const w = h * between(rng, 1.1, 1.4);
  const top = baseY - h;
  let out = `<path d="M${n1(x - h * 0.03)} ${n1(baseY)} L${n1(x - h * 0.02)} ${n1(baseY - h * 0.55)} L${n1(x - w * 0.28)} ${n1(top + h * 0.12)} M${n1(x - h * 0.02)} ${n1(baseY - h * 0.55)} L${n1(x + w * 0.24)} ${n1(top + h * 0.1)} M${n1(x + h * 0.03)} ${n1(baseY)} L${n1(x + h * 0.01)} ${n1(baseY - h * 0.6)}" stroke="${trunk}" stroke-width="${n1(Math.max(1, h * 0.04))}" stroke-linecap="round" fill="none"/>`;
  const layer = (dy, scale, fill) => `<path d="M${n1(x - w * 0.5 * scale)} ${n1(top + dy)} Q${n1(x - w * 0.3 * scale)} ${n1(top + dy - h * 0.14)} ${n1(x)} ${n1(top + dy - h * 0.12)} Q${n1(x + w * 0.35 * scale)} ${n1(top + dy - h * 0.15)} ${n1(x + w * 0.5 * scale)} ${n1(top + dy)} Q${n1(x)} ${n1(top + dy + h * 0.05)} ${n1(x - w * 0.5 * scale)} ${n1(top + dy)} Z" fill="${fill}"/>`;
  out += layer(h * 0.06, 1, L.mid.shade);
  out += layer(0, 0.9, mix(L.mid.base, L.mid.shade, 0.3));
  out += `<path d="M${n1(x + sd * w * 0.05)} ${n1(top - h * 0.1)} Q${n1(x + sd * w * 0.3)} ${n1(top - h * 0.14)} ${n1(x + sd * w * 0.44)} ${n1(top - h * 0.02)} Q${n1(x + sd * w * 0.2)} ${n1(top - h * 0.04)} ${n1(x + sd * w * 0.05)} ${n1(top - h * 0.1)} Z" fill="${mix(L.mid.lit, L.near.straw, 0.3)}" opacity="0.85"/>`;
  return out;
}

/** A small elephant, side on: the gentlest giant for the savanna. */
function elephant(c, x, y, s, face = 1) {
  const { L } = c;
  const body = mix(L.far.shade, L.near.mid, 0.45);
  const lit = mix(L.far.lit, body, 0.55);
  return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${face} 1)"><path d="M${n1(-s * 0.42)} 0 l0 ${n1(-s * 0.3)} M${n1(-s * 0.2)} 0 l0 ${n1(-s * 0.3)} M${n1(s * 0.16)} 0 l0 ${n1(-s * 0.3)} M${n1(s * 0.36)} 0 l0 ${n1(-s * 0.3)}" stroke="${body}" stroke-width="${n1(s * 0.14)}" stroke-linecap="round"/><ellipse cx="0" cy="${n1(-s * 0.42)}" rx="${n1(s * 0.52)}" ry="${n1(s * 0.3)}" fill="${body}"/><ellipse cx="${n1(-s * 0.08)}" cy="${n1(-s * 0.58)}" rx="${n1(s * 0.38)}" ry="${n1(s * 0.1)}" fill="${lit}" opacity="0.7"/><ellipse cx="${n1(s * 0.56)}" cy="${n1(-s * 0.52)}" rx="${n1(s * 0.2)}" ry="${n1(s * 0.19)}" fill="${body}"/><path d="M${n1(s * 0.7)} ${n1(-s * 0.46)} Q${n1(s * 0.84)} ${n1(-s * 0.2)} ${n1(s * 0.74)} ${n1(-s * 0.02)}" stroke="${body}" stroke-width="${n1(s * 0.08)}" fill="none" stroke-linecap="round"/><ellipse cx="${n1(s * 0.44)}" cy="${n1(-s * 0.5)}" rx="${n1(s * 0.1)}" ry="${n1(s * 0.15)}" fill="${mix(body, L.near.base, 0.3)}"/></g>`;
}

/** A broad southern oak with moss hanging in soft strands. */
function mossOak(c, x, baseY, h, { lean = 0 } = {}) {
  const { L, rng } = c;
  let out = leafy(c, x, baseY, h, { tone: 'dark' });
  let moss = '';
  const R = h * 0.3;
  for (let k = 0; k < 14; k += 1) {
    const mx = x + between(rng, -1.1, 1.1) * R;
    const my = baseY - h * 0.6 + between(rng, 0, 0.2) * h;
    const len = h * between(rng, 0.08, 0.2);
    moss += `M${n1(mx)} ${n1(my)} q${n1(between(rng, -1, 1) * len * 0.15)} ${n1(len * 0.5)} ${n1(between(rng, -1, 1) * len * 0.08)} ${n1(len)}`;
  }
  out += `<path d="${moss}" stroke="${mix(L.far.body, L.mid.lit, 0.3)}" stroke-width="${n1(Math.max(0.8, h * 0.012))}" fill="none" stroke-linecap="round" opacity="0.75"/>`;
  return lean ? `<g transform="rotate(${n1(lean)} ${n1(x)} ${n1(baseY)})">${out}</g>` : out;
}

/** Reeds and cattails along a shore. */
function reeds(c, x0, x1, y, h, count) {
  const { W, H, L, rng } = c;
  let stems = '';
  let heads = '';
  for (let i = 0; i < count; i += 1) {
    const x = W * between(rng, x0, x1);
    const b = H * y + between(rng, -1, 1) * H * 0.01;
    const hh = H * h * between(rng, 0.6, 1.2);
    const bend = between(rng, -0.25, 0.25) * hh;
    stems += `M${n1(x)} ${n1(b)} q${n1(bend * 0.3)} ${n1(-hh * 0.5)} ${n1(bend)} ${n1(-hh)}`;
    if (rng() < 0.4) heads += `<ellipse cx="${n1(x + bend)}" cy="${n1(b - hh * 0.92)}" rx="${n1(Math.max(0.8, hh * 0.035))}" ry="${n1(hh * 0.1)}"/>`;
  }
  return `<path d="${stems}" stroke="${L.near.grass}" stroke-width="${n1(Math.max(0.8, W * 0.0022))}" fill="none" stroke-linecap="round"/><g fill="${L.near.mid}">${heads}</g>`;
}

/** A heron standing in the shallows. */
function heron(c, x, y, s) {
  const { L } = c;
  const col = mix(L.cloud.lit, L.far.body, c.time === 'moon' ? 0.6 : 0.15);
  return `<path d="M${n1(x - s * 0.05)} ${n1(y)} l${n1(s * 0.02)} ${n1(-s * 0.55)} M${n1(x + s * 0.08)} ${n1(y)} l${n1(-s * 0.02)} ${n1(-s * 0.55)}" stroke="${L.near.mid}" stroke-width="${n1(s * 0.04)}"/><ellipse cx="${n1(x)}" cy="${n1(y - s * 0.66)}" rx="${n1(s * 0.26)}" ry="${n1(s * 0.14)}" fill="${col}" transform="rotate(-18 ${n1(x)} ${n1(y - s * 0.66)})"/><path d="M${n1(x + s * 0.16)} ${n1(y - s * 0.74)} Q${n1(x + s * 0.3)} ${n1(y - s * 0.9)} ${n1(x + s * 0.18)} ${n1(y - s * 1.02)} Q${n1(x + s * 0.12)} ${n1(y - s * 1.12)} ${n1(x + s * 0.24)} ${n1(y - s * 1.16)}" stroke="${col}" stroke-width="${n1(s * 0.07)}" fill="none" stroke-linecap="round"/><path d="M${n1(x + s * 0.24)} ${n1(y - s * 1.16)} l${n1(s * 0.2)} ${n1(s * 0.04)}" stroke="${L.wood.lit}" stroke-width="${n1(s * 0.04)}" stroke-linecap="round"/>`;
}

/** A plank jetty on posts, walking out over still water. */
function jetty(c, x0, x1, y, h) {
  const { W, H, L } = c;
  const a = W * x0;
  const b = W * x1;
  const yy = H * y;
  let posts = '';
  const n = Math.max(3, Math.round((b - a) / (h * 1.6)));
  for (let i = 0; i <= n; i += 1) {
    const px = a + ((b - a) * i) / n;
    posts += `M${n1(px)} ${n1(yy)} l0 ${n1(h * 1.1)}`;
  }
  return `<path d="${posts}" stroke="${L.near.base}" stroke-width="${n1(Math.max(1, h * 0.22))}"/><rect x="${n1(a)}" y="${n1(yy - h * 0.25)}" width="${n1(b - a)}" height="${n1(h * 0.3)}" fill="${L.wood.shade}"/><rect x="${n1(a)}" y="${n1(yy - h * 0.28)}" width="${n1(b - a)}" height="${n1(h * 0.1)}" fill="${L.wood.lit}" opacity="0.8"/><path d="M${n1(a)} ${n1(yy + h * 1.2)} L${n1(b)} ${n1(yy + h * 1.2)}" stroke="${L.water.glint}" stroke-width="${n1(Math.max(0.8, h * 0.08))}" opacity="0.5"/>`;
}

/** A small pale lighthouse on a far point. */
function lighthouse(c, x, baseY, h) {
  const { L } = c;
  const sd = c.sunX < 0.5 ? 1 : -1;
  const wall = mix(L.cloud.lit, L.far.lit, 0.3);
  const shade = mix(L.far.shade, wall, 0.4);
  const w0 = h * 0.14;
  const w1 = h * 0.09;
  return `<path d="M${n1(x - w0)} ${n1(baseY)} L${n1(x - w1)} ${n1(baseY - h)} L${n1(x + w1)} ${n1(baseY - h)} L${n1(x + w0)} ${n1(baseY)} Z" fill="${wall}"/><path d="M${n1(x + sd * w0)} ${n1(baseY)} L${n1(x + sd * w1)} ${n1(baseY - h)} L${n1(x)} ${n1(baseY - h)} L${n1(x)} ${n1(baseY)} Z" fill="${shade}" opacity="0.6"/><rect x="${n1(x - w1 * 1.1)}" y="${n1(baseY - h * 0.62)}" width="${n1(w1 * 2.3)}" height="${n1(h * 0.1)}" fill="${mix(L.wood.wall, '#8a4a30', 0.4)}"/><rect x="${n1(x - w1 * 0.9)}" y="${n1(baseY - h * 1.16)}" width="${n1(w1 * 1.8)}" height="${n1(h * 0.16)}" fill="${L.sun.color}"/><path d="M${n1(x - w1 * 1.2)} ${n1(baseY - h * 1.16)} L${n1(x)} ${n1(baseY - h * 1.34)} L${n1(x + w1 * 1.2)} ${n1(baseY - h * 1.16)} Z" fill="${L.near.mid}"/>`;
}

/** A round felt tent of the steppe: a dome on a short drum, the door toward the sun. */
function ger(c, x, baseY, s) {
  const { L } = c;
  const sd = c.sunX < 0.5 ? -1 : 1;
  const felt = mix(L.beasts[0], L.cloud.lit, 0.35);
  const shade = mix(felt, L.far.shade, 0.45);
  const drum = s * 0.3;
  const w = s * 0.5;
  const topY = baseY - drum;
  const crown = topY - s * 0.26;
  let out = `<ellipse cx="${n1(x)}" cy="${n1(baseY + s * 0.02)}" rx="${n1(w * 1.25)}" ry="${n1(s * 0.05)}" fill="${L.near.base}" opacity="0.28"/>`;
  out += `<path d="M${n1(x - w)} ${n1(baseY)} L${n1(x - w)} ${n1(topY)} Q${n1(x)} ${n1(topY + s * 0.03)} ${n1(x + w)} ${n1(topY)} L${n1(x + w)} ${n1(baseY)} Q${n1(x)} ${n1(baseY + s * 0.03)} ${n1(x - w)} ${n1(baseY)} Z" fill="${felt}"/>`;
  out += `<path d="M${n1(x - sd * w)} ${n1(baseY)} L${n1(x - sd * w)} ${n1(topY)} Q${n1(x - sd * w * 0.4)} ${n1(topY + s * 0.02)} ${n1(x - sd * w * 0.2)} ${n1(topY + s * 0.025)} L${n1(x - sd * w * 0.2)} ${n1(baseY + s * 0.025)} Q${n1(x - sd * w * 0.6)} ${n1(baseY + s * 0.02)} ${n1(x - sd * w)} ${n1(baseY)} Z" fill="${shade}" opacity="0.8"/>`;
  out += `<path d="M${n1(x - w * 1.04)} ${n1(topY + s * 0.01)} Q${n1(x - w * 0.8)} ${n1(crown + s * 0.02)} ${n1(x - w * 0.12)} ${n1(crown)} L${n1(x + w * 0.12)} ${n1(crown)} Q${n1(x + w * 0.8)} ${n1(crown + s * 0.02)} ${n1(x + w * 1.04)} ${n1(topY + s * 0.01)} Q${n1(x)} ${n1(topY + s * 0.05)} ${n1(x - w * 1.04)} ${n1(topY + s * 0.01)} Z" fill="${mix(felt, L.cloud.warm, 0.3)}"/>`;
  out += `<path d="M${n1(x - sd * w * 1.04)} ${n1(topY + s * 0.01)} Q${n1(x - sd * w * 0.8)} ${n1(crown + s * 0.02)} ${n1(x - sd * w * 0.12)} ${n1(crown)} L${n1(x)} ${n1(topY + s * 0.04)} Z" fill="${shade}" opacity="0.7"/>`;
  // Ropes round the drum and a little crown on top.
  out += `<path d="M${n1(x - w)} ${n1(topY + drum * 0.35)} Q${n1(x)} ${n1(topY + drum * 0.42)} ${n1(x + w)} ${n1(topY + drum * 0.35)} M${n1(x - w)} ${n1(topY + drum * 0.7)} Q${n1(x)} ${n1(topY + drum * 0.77)} ${n1(x + w)} ${n1(topY + drum * 0.7)}" fill="none" stroke="${L.wood.shade}" stroke-width="${n1(Math.max(0.6, s * 0.018))}" opacity="0.6"/>`;
  out += `<rect x="${n1(x - w * 0.14)}" y="${n1(crown - s * 0.04)}" width="${n1(w * 0.28)}" height="${n1(s * 0.05)}" rx="${n1(s * 0.02)}" fill="${L.wood.wall}"/>`;
  const doorX = x + sd * w * 0.42;
  out += `<rect x="${n1(doorX - w * 0.16)}" y="${n1(baseY - drum * 0.82)}" width="${n1(w * 0.32)}" height="${n1(drum * 0.82)}" fill="${mix(L.wood.lit, '#c0703e', 0.45)}"/>`;
  out += `<path d="M${n1(doorX - w * 0.16)} ${n1(baseY - drum * 0.82)} L${n1(doorX + w * 0.16)} ${n1(baseY - drum * 0.82)}" stroke="${L.wood.shade}" stroke-width="${n1(Math.max(0.6, s * 0.02))}"/>`;
  out += `<path d="M${n1(x + w * 0.3)} ${n1(crown + s * 0.06)} l0 ${n1(-s * 0.14)}" stroke="${L.near.mid}" stroke-width="${n1(Math.max(0.8, s * 0.025))}" stroke-linecap="round"/>`;
  return out;
}

/** A small horse grazing, head down in the grass. */
function horse(c, x, y, s, k = 0, face = 1) {
  const { L } = c;
  const col = [mix(L.beasts[1], L.near.mid, 0.2), L.beasts[2], mix(L.beasts[0], L.beasts[1], 0.45)][k % 3];
  const leg = mix(col, L.near.base, 0.35);
  const lit = mix(col, L.near.straw, 0.35);
  return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${face} 1)"><path d="M${n1(-s * 0.36)} ${n1(-s * 0.05)} l${n1(-s * 0.03)} ${n1(s * 0.42)} M${n1(-s * 0.2)} ${n1(-s * 0.05)} l${n1(s * 0.01)} ${n1(s * 0.43)} M${n1(s * 0.22)} ${n1(-s * 0.05)} l${n1(s * 0.02)} ${n1(s * 0.43)} M${n1(s * 0.36)} ${n1(-s * 0.05)} l${n1(s * 0.04)} ${n1(s * 0.42)}" stroke="${leg}" stroke-width="${n1(s * 0.07)}" stroke-linecap="round"/><ellipse cx="0" cy="${n1(-s * 0.1)}" rx="${n1(s * 0.46)}" ry="${n1(s * 0.2)}" fill="${col}"/><ellipse cx="${n1(-s * 0.06)}" cy="${n1(-s * 0.2)}" rx="${n1(s * 0.34)}" ry="${n1(s * 0.07)}" fill="${lit}" opacity="0.6"/><path d="M${n1(s * 0.3)} ${n1(-s * 0.2)} Q${n1(s * 0.55)} ${n1(-s * 0.18)} ${n1(s * 0.62)} ${n1(s * 0.2)}" stroke="${col}" stroke-width="${n1(s * 0.18)}" fill="none" stroke-linecap="round"/><ellipse cx="${n1(s * 0.64)}" cy="${n1(s * 0.26)}" rx="${n1(s * 0.07)}" ry="${n1(s * 0.11)}" fill="${col}"/><path d="M${n1(s * 0.34)} ${n1(-s * 0.3)} Q${n1(s * 0.5)} ${n1(-s * 0.26)} ${n1(s * 0.56)} ${n1(-s * 0.02)}" stroke="${L.near.base}" stroke-width="${n1(s * 0.05)}" fill="none" opacity="0.7"/><path d="M${n1(-s * 0.46)} ${n1(-s * 0.14)} q${n1(-s * 0.12)} ${n1(s * 0.06)} ${n1(-s * 0.1)} ${n1(s * 0.32)}" stroke="${leg}" stroke-width="${n1(s * 0.06)}" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="${n1(s * 0.38)}" rx="${n1(s * 0.48)}" ry="${n1(s * 0.05)}" fill="${L.near.base}" opacity="0.3"/></g>`;
}

/**
 * The dark foreground bank Thoma framed his pictures with: deep umber
 * ground, a sunlit rim of grass, a few stones. It rises toward `side`.
 */
function bank(c, { side = -1, top = 0.86, rise = 0.08, id = 'bank', stones = 2 } = {}) {
  const { W, H, L } = c;
  const y = (t) => top - (side < 0 ? (1 - t) : t) * rise;
  const ctrl = [[-0.02, y(0)], [0.25, y(0.25) + 0.012], [0.5, y(0.5) - 0.006], [0.75, y(0.75) + 0.01], [1.02, y(1)]];
  let out = hill(c, { rim: true, id, ctrl, fill: [mix(L.near.lit, L.near.mid, 0.45), L.near.mid, L.near.base], patch: false, bottom: 1.02 });
  for (let i = 0; i < stones; i += 1) {
    const t = side < 0 ? 0.06 + i * 0.12 : 0.94 - i * 0.12;
    out += rock(c, W * t, H * (y(t) + 0.05 + i * 0.02), W * 0.1, H * 0.05);
  }
  return out;
}

/** A small still pond in the meadow, mirroring the land group `reflectId` above its far shore. */
function pond(c, { cx, top, rx, ry, reflectId, id = 'pond' }) {
  const { W, H, L, d } = c;
  const x = W * cx;
  const y0 = H * top;
  const w = W * rx;
  const h = H * ry;
  const shape = `M${n1(x - w)} ${n1(y0)} Q${n1(x - w * 0.9)} ${n1(y0 + h * 1.1)} ${n1(x - w * 0.1)} ${n1(y0 + h)} Q${n1(x + w * 0.8)} ${n1(y0 + h * 1.2)} ${n1(x + w)} ${n1(y0 + h * 0.1)} Q${n1(x + w * 0.2)} ${n1(y0 - h * 0.12)} ${n1(x - w)} ${n1(y0)} Z`;
  const clip = d.raw(`${id}-clip`, `<clipPath id="{id}"><path d="${shape}"/></clipPath>`);
  const fill = d.lin(`${id}-fill`, [0, y0, 0, y0 + h], [[0, L.water.top], [0.35, L.water.mid], [1, mix(L.water.mid, L.water.low, 0.6)]], true);
  let out = `<g clip-path="url(#${clip})"><rect x="${n1(x - w)}" y="${n1(y0 - h * 0.2)}" width="${n1(w * 2)}" height="${n1(h * 1.5)}" fill="${fill}"/>`;
  if (reflectId) out += `<use href="#${reflectId}" transform="translate(0 ${n1(2 * y0)}) scale(1 -1)" opacity="0.55"/>`;
  out += `<rect x="${n1(x - w)}" y="${n1(y0 + h * 0.3)}" width="${n1(w * 2)}" height="${n1(h)}" fill="${L.water.low}" opacity="0.18"/></g>`;
  out += `<path d="M${n1(x - w * 0.85)} ${n1(y0 + h * 0.05)} Q${n1(x)} ${n1(y0 - h * 0.08)} ${n1(x + w * 0.9)} ${n1(y0 + h * 0.12)}" stroke="${L.water.glint}" stroke-width="${n1(Math.max(1, H * 0.004))}" fill="none" opacity="0.7"/>`;
  return out;
}

/** Still water with a mirrored reflection of `reflectId` above `top`. */
function lake(c, { top, bottom = 1, reflectId }) {
  const { W, H, L, d } = c;
  const y0 = H * top;
  const y1 = H * bottom;
  const fill = d.lin('lake', [0, 0, 0, 1], [[0, L.water.top], [0.12, L.water.mid], [0.7, L.water.low, 0.95], [1, L.water.low]]);
  let out = `<rect x="0" y="${n1(y0)}" width="${W}" height="${n1(y1 - y0)}" fill="${fill}"/>`;
  if (reflectId) {
    out += `<use href="#${reflectId}" transform="translate(0 ${n1(2 * y0)}) scale(1 -1)" opacity="0.5"/>`;
    const veil = d.lin('lake-veil', [0, 0, 0, 1], [[0, L.water.top, 0.18], [0.35, L.water.mid, 0.45], [1, L.water.low, 0.92]]);
    out += `<rect x="0" y="${n1(y0)}" width="${W}" height="${n1(y1 - y0)}" fill="${veil}"/>`;
  }
  if (L.sun.disc) {
    // A silver path under the moon.
    const path = d.rad('moonpath', [[0, L.water.glint, 0.4], [0.5, L.water.glint, 0.16], [1, L.water.glint, 0]]);
    const ry = (y1 - y0) * 0.7;
    out += `<ellipse cx="${n1(W * c.sunX)}" cy="${n1(y0 + ry * 0.55)}" rx="${n1(W * 0.035)}" ry="${n1(ry)}" fill="${path}"/>`;
  }
  out += `<rect x="0" y="${n1(y0 - 0.5)}" width="${W}" height="${n1(Math.max(1.5, H * 0.006))}" fill="${L.water.glint}" opacity="0.7"/>`;
  return out;
}

/** Glints that shimmer (the host animates this layer's opacity). */
function glints(c, { top, bottom, count = 10, cx = null }) {
  const { W, H, L, rng } = c;
  let d = '';
  for (let i = 0; i < count; i += 1) {
    const y = H * between(rng, top + 0.01, bottom);
    const x = cx === null ? W * between(rng, 0.05, 0.9) : W * (cx + between(rng, -0.08, 0.08));
    const len = W * between(rng, 0.01, 0.06);
    d += `M${n1(x)} ${n1(y)} l${n1(len)} 0`;
  }
  return `<path d="${d}" stroke="${L.water.glint}" stroke-width="${n1(Math.max(1, H * 0.003))}" stroke-linecap="round" opacity="0.5"/>`;
}

function glazeAndVignette(c, strength = 1) {
  const { W, H, L, d } = c;
  const [gc, ga] = L.glaze;
  const [vc, va] = L.vignette;
  const vig = d.rad('vig', [[0, vc, 0], [0.62, vc, 0], [0.86, vc, va * 0.45 * strength], [1, vc, va * strength]], { r: 0.72 });
  return `<rect width="${W}" height="${H}" fill="${gc}" opacity="${ga}"/><rect width="${W}" height="${H}" fill="${vig}"/>`;
}

/** A locked chapter or journey rests "in the clouds": a soft cream veil with long flat mist banks. */
function mistVeil(c) {
  const { W, H, d } = c;
  const veil = d.lin('veil', [0, 0, 0, 1], [[0, '#efe6d2', 0.7], [0.55, '#e9dfc9', 0.62], [1, '#dcd0b6', 0.74]]);
  const puff = d.rad('mist', [[0, '#f6efe0', 0.95], [0.55, '#f6efe0', 0.7], [1, '#f6efe0', 0]]);
  let out = `<rect width="${W}" height="${H}" fill="${veil}"/>`;
  const ry = Math.min(H * 0.07, W * 0.1);
  for (let i = 0; i < 7; i += 1) {
    const x = W * (-0.1 + (i % 4) * 0.4 + (i > 3 ? 0.2 : 0));
    const y = H * (0.42 + (i % 3) * 0.13);
    out += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(W * 0.42)}" ry="${n1(ry)}" fill="${puff}"/>`;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* scene presets                                                      */
/* ------------------------------------------------------------------ */

/**
 * Each preset paints into `back` (static) and may add `water` glints.
 * `c.stage` pushes everything lower and hazier so a silhouette can sit in
 * the sky; `c.small` drops the finest details for card vignettes.
 */
/**
 * A sea cliff: warm rock lit from the sun's side, stepped ledges, a shaded
 * sea wall with dark clefts, trees on top, and an umber foot in white foam.
 */
function headland(c, edge, bottom) {
  const { W, H, L, d, rng } = c;
  const list = edge.map(([x, y]) => [W * x, H * y]);
  const top = Math.min(...list.map((p) => p[1]));
  const foot = list[list.length - 1];
  const yb = H * bottom;
  const edgeX = (y) => {
    for (let i = 1; i < list.length; i += 1) {
      const [ax, ay] = list[i - 1];
      const [bx, by] = list[i];
      if (y >= ay && y <= by) return ax + ((bx - ax) * (y - ay)) / Math.max(1e-6, by - ay);
    }
    return y < list[0][1] ? list[0][0] : foot[0];
  };
  const body = `${smooth(list)} L${n1(foot[0] - W * 0.02)} ${n1(yb)} L${n1(-W * 0.02)} ${n1(yb)} Z`;
  const rockLit = mix(L.mid.rock, L.wood.lit, 0.35);
  const g = d.lin('cliff', [0, top, 0, yb], [[0, rockLit], [0.45, mix(L.mid.rock, L.near.lit, 0.4)], [1, mix(L.near.lit, L.near.mid, 0.6)]], true);
  let out = `<path d="${body}" fill="${g}"/>`;
  // The face toward the sun takes the warm light, fading away from it.
  const lit = d.lin('cliff-lit', [0, top, foot[0], yb], [[0, L.far.lit, 0.45], [0.5, L.far.lit, 0.12], [1, L.far.lit, 0]], true);
  out += `<path d="${body}" fill="${lit}"/>`;
  // Stepped ledges in broken runs: a shaded underside with a lit lip.
  let ledges = '';
  let lips = '';
  for (let i = 0; i < 5; i += 1) {
    const y = top + (yb - top) * (0.16 + i * 0.15 + between(rng, -0.03, 0.03));
    const right = edgeX(y) - W * 0.02;
    let x0 = W * between(rng, -0.02, 0.05);
    while (x0 < right - W * 0.03) {
      const x1 = Math.min(right, x0 + W * between(rng, 0.05, 0.14));
      const tilt = H * between(rng, -0.006, 0.01);
      const drop = H * between(rng, 0.01, 0.024);
      ledges += `M${n1(x0)} ${n1(y)} L${n1(x1)} ${n1(y + tilt)} L${n1(x1 - W * 0.006)} ${n1(y + tilt + drop)} L${n1(x0 + W * 0.01)} ${n1(y + drop * 0.8)} Z`;
      lips += `M${n1(x0)} ${n1(y - 0.6)} L${n1(x1)} ${n1(y + tilt - 0.6)}`;
      x0 = x1 + W * between(rng, 0.01, 0.05);
    }
  }
  out += `<path d="${ledges}" fill="${L.near.mid}" opacity="0.38"/>`;
  out += `<path d="${lips}" fill="none" stroke="${mix(L.far.lit, L.wood.lit, 0.3)}" stroke-width="${n1(Math.max(0.8, H * 0.003))}" stroke-linecap="round" opacity="0.45"/>`;
  // The sea wall turns away from the light, cut by dark clefts.
  const face = list.map(([x, y]) => [x - W * 0.055, y + H * 0.02]).reverse();
  out += `<path d="M${pts([...list, [foot[0], yb], ...face])} Z" fill="${mix(L.far.shade, L.near.mid, 0.4)}" opacity="0.55"/>`;
  let clefts = '';
  for (let i = 0; i < 10; i += 1) {
    const y = top + (yb - top) * between(rng, 0.08, 0.8);
    const x = edgeX(y) - W * between(rng, 0.008, 0.07);
    const len = (yb - top) * between(rng, 0.06, 0.18);
    clefts += `M${n1(x)} ${n1(y)} q${n1(-W * 0.006)} ${n1(len * 0.5)} ${n1(W * 0.003)} ${n1(len)}`;
  }
  out += `<path d="${clefts}" fill="none" stroke="${L.near.base}" stroke-width="${n1(Math.max(0.8, W * 0.003))}" stroke-linecap="round" opacity="0.5"/>`;
  out += `<path d="${smooth(list.slice(0, 3))}" fill="none" stroke="${L.mid.forest}" stroke-width="${n1(H * 0.02)}" stroke-linecap="round"/>`;
  // A dark umber foot where the rock meets the water, and foam along it.
  const wl = H * c.horizon;
  const footTop = Math.max(top, wl - H * 0.01);
  const footEnd = Math.min(yb, foot[1]);
  const footPts = [];
  for (let k = 0; k <= 5; k += 1) {
    const y = footTop + ((footEnd - footTop) * k) / 5;
    footPts.push([edgeX(y), y]);
  }
  const back = footPts.map(([x, y]) => [x - W * 0.035, y]).reverse();
  out += `<path d="M${pts([...footPts, ...back])} Z" fill="${L.near.base}" opacity="0.7"/>`;
  let foam = '';
  for (let k = 0; k < 2; k += 1) {
    const y = wl + H * (0.004 + k * 0.045);
    if (y > footEnd) break;
    foam += `<ellipse cx="${n1(edgeX(y) + W * 0.004)}" cy="${n1(y)}" rx="${n1(W * between(rng, 0.018, 0.03))}" ry="${n1(Math.max(0.8, H * 0.004))}"/>`;
  }
  out += `<g fill="${L.water.glint}" opacity="0.7">${foam}</g>`;
  return out;
}

/** A mountain stream between two banks: dark water, long foam, rocks with white collars. */
function stream(c, leftBank, rightBank) {
  const { W, H, L, d, rng } = c;
  const lb = leftBank.map(([x, y]) => [W * x, H * y]);
  const rb = rightBank.map(([x, y]) => [W * x, H * y]).reverse();
  const topY = Math.min(lb[0][1], rb[rb.length - 1][1]);
  const g = d.lin('stream', [0, topY, 0, H], [[0, L.water.top], [0.25, mix(L.water.mid, L.water.low, 0.3)], [1, L.water.low]], true);
  let out = `<path d="${smooth(lb)} L${n1(rb[0][0])} ${n1(rb[0][1])} ${smooth(rb).replace(/^M/, 'L')} Z" fill="${g}"/>`;
  let foam = '';
  for (let i = 0; i < 18; i += 1) {
    const t = between(rng, 0.05, 1);
    const [ax, ay] = lb[Math.min(lb.length - 1, Math.floor(t * (lb.length - 1)))];
    const [bx] = rb[Math.max(0, rb.length - 1 - Math.floor(t * (rb.length - 1)))];
    const x = ax + (bx - ax) * between(rng, 0.2, 0.8);
    const y = ay + between(rng, 0, 1) * H * 0.04;
    const len = W * between(rng, 0.015, 0.05) * (0.5 + t);
    foam += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(len)}" ry="${n1(Math.max(0.8, H * 0.004 * (0.5 + t)))}" transform="rotate(${n1(between(rng, 18, 32))} ${n1(x)} ${n1(y)})"/>`;
  }
  out += `<g fill="${L.water.glint}" opacity="0.75">${foam}</g>`;
  for (let i = 0; i < 3; i += 1) {
    const t = 0.35 + i * 0.22;
    const x = W * (0.5 + t * 0.2 + between(rng, -0.04, 0.04));
    const y = topY + (H - topY) * t;
    const rw = W * between(rng, 0.04, 0.07);
    out += `<ellipse cx="${n1(x)}" cy="${n1(y + H * 0.01)}" rx="${n1(rw * 0.75)}" ry="${n1(H * 0.012)}" fill="${L.water.glint}" opacity="0.8"/>`;
    out += rock(c, x, y, rw, H * 0.04);
  }
  return out;
}

const SCENES = {
  /** Continents: a clear morning over an alpine lake, a hut, sheep on the near meadow, birches at the edge. */
  meadow(c) {
    const { W, H, L, d } = c;
    const hz = c.horizon;
    let refl = `<g id="${d.id('refl')}">`;
    refl += alps(c, { peaks: [[0.22, hz - 0.3, 0.07], [0.46, hz - 0.4, 0.08], [0.72, hz - 0.33, 0.07], [0.95, hz - 0.24, 0.06]], base: hz - 0.03, snow: 0.34, id: 'alps', haze: 0.95 });
    refl += foothills(c, { ctrl: [[-0.05, hz - 0.12], [0.2, hz - 0.05], [0.45, hz - 0.015], [0.7, hz - 0.03], [1.05, hz - 0.11]], base: hz, id: 'slopes', mist: 0.8 });
    refl += '</g>';
    let back = refl;
    let front = '';
    back += lake(c, { top: hz, reflectId: d.id('refl') });
    // Morning mist resting on the water.
    const mist = d.lin('morning-mist', [0, 0, 0, 1], [[0, L.far.haze, 0], [0.5, L.far.haze, 0.55], [1, L.far.haze, 0]]);
    back += `<rect x="0" y="${n1(H * (hz - 0.035))}" width="${W}" height="${n1(H * 0.07)}" fill="${mist}"/>`;
    back += chalet(c, W * 0.38, H * (hz + 0.006), W * (c.small ? 0.06 : 0.045));
    back += hill(c, { rim: true, id: 'meadowR', ctrl: [[0.46, hz + 0.22], [0.62, hz + 0.1], [0.8, hz + 0.07], [1.02, hz + 0.06]], fill: [L.mid.lit, L.mid.base, L.near.grass, L.near.straw], bottom: 1.02 });
    back += sheep(c, W * 0.7, H * (hz + 0.11), W * 0.022, c.small ? 3 : 4);
    front += leafy(c, W * 0.93, H * (hz + 0.1), H * (c.stage ? 0.3 : 0.42), { tone: 'autumn' });
    front += bank(c, { side: -1, top: 0.9, rise: 0.12 });
    front += birch(c, W * 0.09, H * 0.93, H * (c.stage ? 0.5 : 0.7), { lean: 5 });
    front += birch(c, W * 0.17, H * 0.95, H * (c.stage ? 0.32 : 0.48), { lean: -3 });
    front += tufts(c, 0, 0.5, 0.93, 0.05, c.small ? 10 : 20);
    const water = glints(c, { top: hz + 0.02, bottom: 0.86, count: c.small ? 6 : 10, cx: c.sunX + 0.12 });
    return { back, front, water };
  },

  /** US States: a warm homestead valley: lavender mesas, a barn and windmill, cattle by a still pond. */
  states(c) {
    const { W, H, L, d } = c;
    const hz = c.horizon;
    const k = c.stage ? 0.7 : 1;
    let refl = `<g id="${d.id('refl')}">`;
    refl += mesas(c, { list: [[0.5, 0.2, 0.075 * k], [0.69, 0.13, 0.05 * k], [0.83, 0.22, 0.1 * k], [-0.04, 0.16, 0.05 * k]], base: hz });
    refl += hill(c, { id: 'far', ctrl: [[-0.02, hz + 0.01], [0.3, hz - 0.015], [0.62, hz + 0.02], [1.02, hz]], fill: [L.mid.lit, L.mid.base, L.mid.shade, L.near.straw] });
    refl += '</g>';
    let back = refl;
    let front = '';
    back += leafy(c, W * 0.18, H * (hz + 0.035), H * 0.15 * k, { tone: 'mid' });
    back += leafy(c, W * 0.24, H * (hz + 0.04), H * 0.11 * k, { tone: 'mid' });
    back += chalet(c, W * 0.3, H * (hz + 0.046), W * 0.085 * k, { barn: true });
    if (!c.small) back += windmill(c, W * 0.44, H * (hz + 0.05), H * 0.15 * k);
    back += hill(c, { id: 'near', ctrl: [[-0.02, hz + 0.075], [0.35, hz + 0.055], [0.7, hz + 0.09], [1.02, hz + 0.065]], fill: [L.near.straw, L.mid.base, L.near.grass, L.mid.lit] });
    back += pond(c, { cx: 0.6, top: hz + 0.095, rx: 0.22, ry: 0.075, reflectId: d.id('refl') });
    back += fence(c, 0.02, 0.4, hz + 0.12, hz + 0.095, H * 0.028);
    back += cow(c, W * 0.47, H * (hz + 0.105), W * 0.026, 0, 1);
    back += cow(c, W * 0.8, H * (hz + 0.125), W * 0.028, 1, -1);
    if (!c.small) back += cow(c, W * 0.86, H * (hz + 0.115), W * 0.024, 2, 1);
    front += bank(c, { side: 1, top: 0.9, rise: 0.1 });
    front += leafy(c, W * 0.93, H * 0.92, H * (c.stage ? 0.42 : 0.6), { tone: 'autumn' });
    front += tufts(c, 0.3, 1, 0.93, 0.05, c.small ? 12 : 24);
    return { back, front };
  },

  /** Countries: an alpine lake, a snowy massif between dark forested slopes, a chalet, a rowboat, firs. */
  countries(c) {
    const { W, H, L, d } = c;
    const hz = c.horizon;
    let refl = `<g id="${d.id('refl')}">`;
    refl += alps(c, { peaks: [[0.3, hz - 0.28, 0.06], [0.58, hz - 0.46, 0.08], [0.78, hz - 0.36, 0.07]], base: hz - 0.04, snow: 0.3, id: 'alps' });
    refl += foothills(c, { ctrl: [[-0.05, hz - 0.3], [0.1, hz - 0.22], [0.26, hz - 0.1], [0.42, hz - 0.02], [0.6, hz - 0.015], [0.76, hz - 0.08], [0.9, hz - 0.14], [1.05, hz - 0.2]], base: hz, id: 'slopes' });
    refl += '</g>';
    let back = refl;
    let front = '';
    back += lake(c, { top: hz, reflectId: d.id('refl') });
    back += leafy(c, W * 0.73, H * (hz + 0.006), H * 0.1, { tone: 'autumn' });
    back += chalet(c, W * 0.66, H * (hz + 0.004), W * (c.small ? 0.07 : 0.055));
    back += rowboat(c, W * 0.52, H * (hz + 0.1), W * 0.03);
    front += hill(c, { rim: true, id: 'shoreL', ctrl: [[-0.02, hz + 0.08], [0.12, hz + 0.07], [0.28, hz + 0.15], [0.4, hz + 0.3], [0.44, hz + 0.45]], fill: [mix(L.near.lit, L.mid.base, 0.25), L.near.mid, L.near.base], patch: false, bottom: 1.02 });
    front += rock(c, W * 0.22, H * (hz + 0.19), W * 0.16, H * 0.08);
    front += rock(c, W * 0.34, H * (hz + 0.29), W * 0.12, H * 0.06);
    front += spruce(c, W * 0.06, H * (hz + 0.14), H * (c.stage ? 0.58 : 0.86), { lean: 3, form: 'tall' });
    front += spruce(c, W * 0.15, H * (hz + 0.12), H * (c.stage ? 0.4 : 0.56), { form: 'broad' });
    front += tufts(c, 0, 0.38, hz + 0.22, 0.05, c.small ? 10 : 20);
    const water = glints(c, { top: hz + 0.02, bottom: 0.98, count: c.small ? 6 : 12, cx: 0.55 });
    return { back, front, water };
  },

  /** Tricky Twins: two matching peaks mirrored in still water, a birch at the shore. */
  twins(c) {
    const { W, H, L, d } = c;
    const hz = c.horizon;
    let refl = `<g id="${d.id('refl')}">`;
    refl += alps(c, { peaks: [[0.08, hz - 0.16, 0.06], [0.34, hz - 0.42, 0.085], [0.66, hz - 0.42, 0.085], [0.92, hz - 0.18, 0.06]], base: hz - 0.03, snow: 0.34, id: 'alps' });
    refl += foothills(c, { ctrl: [[-0.05, hz - 0.14], [0.18, hz - 0.06], [0.5, hz - 0.012], [0.82, hz - 0.06], [1.05, hz - 0.14]], base: hz, id: 'slopes', mist: 0.7 });
    refl += '</g>';
    let back = refl;
    let front = '';
    back += lake(c, { top: hz, reflectId: d.id('refl') });
    back += rowboat(c, W * 0.44, H * (hz + 0.14), W * 0.028);
    front += hill(c, { rim: true, id: 'shoreR', ctrl: [[0.6, hz + 0.34], [0.78, hz + 0.16], [0.9, hz + 0.12], [1.02, hz + 0.12]], fill: [mix(L.near.lit, L.mid.base, 0.3), L.near.mid, L.near.base], patch: false, bottom: 1.02 });
    front += birch(c, W * 0.88, H * (hz + 0.16), H * (c.stage ? 0.42 : 0.58), { lean: -4 });
    front += rock(c, W * 0.76, H * (hz + 0.25), W * 0.14, H * 0.07);
    front += tufts(c, 0.64, 1, hz + 0.24, 0.05, c.small ? 8 : 16);
    const water = glints(c, { top: hz + 0.02, bottom: 0.96, count: c.small ? 6 : 10, cx: c.sunX });
    return { back, front, water };
  },

  /** Sea coast: warm cliffs, far islands, two sailboats. */
  islands(c) {
    const { W, H, L } = c;
    const hz = c.horizon;
    let back = alps(c, { peaks: [[0.64, hz - 0.07, 0.05], [0.8, hz - 0.1, 0.05]], base: hz, snow: 0, id: 'isle', haze: 0.95 });
    let front = '';
    back += lake(c, { top: hz, reflectId: c.d.id('isle') });
    back += sailboat(c, W * 0.46, H * (hz + 0.08), W * 0.035);
    back += sailboat(c, W * 0.6, H * (hz + 0.05), W * 0.022, -1);
    back += rowboat(c, W * 0.55, H * (hz + 0.12), W * 0.03);
    front += headland(c, [[-0.02, hz - 0.3], [0.08, hz - 0.29], [0.15, hz - 0.22], [0.2, hz - 0.12], [0.27, hz - 0.02], [0.33, hz + 0.05], [0.36, hz + 0.1]], hz + 0.34);
    front += spruce(c, W * 0.06, H * (hz - 0.27), H * 0.2, { tone: 'mid', form: 'broad' });
    front += spruce(c, W * 0.1, H * (hz - 0.27), H * 0.14, { tone: 'mid', form: 'slim' });
    front += hill(c, { rim: true, id: 'beach', ctrl: [[0.2, hz + 0.3], [0.5, hz + 0.2], [0.8, hz + 0.22], [1.02, hz + 0.18]], fill: [L.near.straw, L.mid.base, L.near.mid], patch: false, bottom: 1.02 });
    front += bank(c, { side: 1, top: 0.94, rise: 0.05, stones: 1 });
    front += tufts(c, 0.3, 1, hz + 0.3, 0.04, c.small ? 6 : 14);
    // The shimmer lies on open water, clear of the cliff.
    const water = glints(c, { top: hz + 0.01, bottom: hz + 0.17, count: c.small ? 6 : 12, cx: 0.56 });
    return { back, front, water };
  },

  /** Watermill on a mountain stream: the most Thoma of motifs. */
  mill(c) {
    const { W, H, L } = c;
    const hz = c.horizon;
    let back = alps(c, { peaks: [[0.3, hz - 0.36, 0.07], [0.62, hz - 0.44, 0.08]], base: hz - 0.04, snow: 0.26, id: 'alps' });
    let front = '';
    back += foothills(c, { ctrl: [[-0.05, hz - 0.14], [0.2, hz - 0.06], [0.5, hz - 0.02], [0.8, hz - 0.1], [1.05, hz - 0.2]], base: hz + 0.02, id: 'slopes' });
    back += hill(c, { id: 'meadow', ctrl: [[-0.02, hz + 0.03], [0.3, hz + 0.01], [0.6, hz + 0.05], [1.02, hz + 0.03]], fill: [L.mid.lit, L.mid.base, L.mid.shade, L.near.straw] });
    front += leafy(c, W * 0.24, H * (hz + 0.1), H * 0.26, { tone: 'autumn' });
    back += chalet(c, W * 0.4, H * (hz + 0.12), W * 0.12, { mill: true });
    front += leafy(c, W * 0.66, H * (hz + 0.1), H * 0.3, { tone: 'autumn' });
    back += stream(c, [[0.34, hz + 0.13], [0.5, hz + 0.19], [0.46, hz + 0.28], [0.62, 1.02]], [[0.52, hz + 0.13], [0.66, hz + 0.18], [0.7, hz + 0.28], [0.98, 1.02]]);
    back += rock(c, W * 0.52, H * (hz + 0.3), W * 0.1, H * 0.06);
    back += rock(c, W * 0.8, H * (hz + 0.34), W * 0.2, H * 0.1);
    front += bank(c, { side: -1, top: 0.92, rise: 0.06, stones: 1 });
    front += spruce(c, W * 0.92, H * (hz + 0.32), H * 0.7, { lean: -3, form: 'snag' });
    front += tufts(c, 0, 0.45, hz + 0.3, 0.05, c.small ? 8 : 16);
    const water = glints(c, { top: hz + 0.2, bottom: 0.98, count: 8, cx: 0.66 });
    return { back, front, water };
  },

  /** High mountains: a snowy massif over forested slopes, a hut on an alpine meadow, goats. */
  peaks(c) {
    const { W, H, L } = c;
    const hz = c.horizon;
    let back = alps(c, { peaks: [[0.18, hz - 0.36, 0.08], [0.44, hz - 0.5, 0.1], [0.66, hz - 0.42, 0.08], [0.9, hz - 0.3, 0.07]], base: hz - 0.02, snow: 0.36, id: 'alps' });
    let front = '';
    back += foothills(c, { ctrl: [[-0.05, hz - 0.18], [0.15, hz - 0.08], [0.4, hz - 0.03], [0.65, hz - 0.06], [0.85, hz - 0.12], [1.05, hz - 0.2]], base: hz + 0.02, id: 'slopes' });
    back += hill(c, { id: 'alm', rim: true, ctrl: [[-0.02, hz + 0.04], [0.3, hz + 0.02], [0.6, hz + 0.05], [1.02, hz + 0.03]], fill: [L.mid.lit, L.mid.base, L.mid.shade, L.near.straw] });
    back += chalet(c, W * 0.56, H * (hz + 0.065), W * (c.small ? 0.075 : 0.06));
    back += sheep(c, W * 0.28, H * (hz + 0.09), W * 0.02, c.small ? 2 : 3);
    back += spruce(c, W * 0.72, H * (hz + 0.075), H * 0.16, { tone: 'mid', form: 'slim' });
    back += spruce(c, W * 0.76, H * (hz + 0.08), H * 0.12, { tone: 'mid', form: 'tall' });
    front += bank(c, { side: 1, top: 0.9, rise: 0.12, stones: 3 });
    front += spruce(c, W * 0.9, H * 0.9, H * (c.stage ? 0.48 : 0.7), { lean: -3, form: 'snag' });
    front += spruce(c, W * 0.97, H * 0.91, H * (c.stage ? 0.38 : 0.56), { form: 'broad' });
    front += tufts(c, 0, 1, 0.93, 0.05, c.small ? 10 : 22);
    return { back, front };
  },

  /** Canyon country: ochre buttes, a dry wash, a lone cottonwood, cattle along a rail fence. */
  mesa(c) {
    const { W, H, L } = c;
    const hz = c.horizon;
    const k = c.stage ? 0.75 : 1;
    let back = mesas(c, { list: [[0.06, 0.16, 0.06 * k], [0.6, 0.22, 0.07 * k], [0.86, 0.14, 0.05 * k]], base: hz - 0.01 });
    let front = '';
    back += mesas(c, { list: [[0.14, 0.4, 0.17 * k], [0.62, 0.32, 0.12 * k]], base: hz + 0.025, near: 1 });
    back += hill(c, { id: 'plain', ctrl: [[-0.02, hz + 0.02], [0.4, hz + 0.01], [0.8, hz + 0.035], [1.02, hz + 0.02]], fill: [L.near.straw, L.mid.base, L.mid.shade, L.mid.lit] });
    const wash = mix(L.near.straw, L.water.top, 0.5);
    back += `<path d="M${n1(W * 0.22)} ${n1(H * (hz + 0.03))} Q${n1(W * 0.46)} ${n1(H * (hz + 0.07))} ${n1(W * 0.36)} ${n1(H * (hz + 0.13))} T${n1(W * 0.56)} ${n1(H * 1.02)}" fill="none" stroke="${wash}" stroke-width="${n1(H * 0.022)}" stroke-linecap="round" opacity="0.7"/>`;
    back += leafy(c, W * 0.44, H * (hz + 0.075), H * 0.14 * k, { tone: 'mid' });
    back += fence(c, 0.56, 0.94, hz + 0.08, hz + 0.1, H * 0.026);
    back += cow(c, W * 0.66, H * (hz + 0.125), W * 0.026, 1, -1);
    back += cow(c, W * 0.74, H * (hz + 0.135), W * 0.024, 0, 1);
    front += bank(c, { side: -1, top: 0.9, rise: 0.1, stones: 3 });
    front += tufts(c, 0, 1, 0.93, 0.05, c.small ? 12 : 26);
    return { back, front };
  },

  /** A wide prairie: golden grass rolling away, haystacks, a barn far off, cattle. */
  prairie(c) {
    const { W, H, L } = c;
    const hz = c.horizon;
    let back = hill(c, { id: 'far', ctrl: [[-0.02, hz - 0.01], [0.25, hz - 0.03], [0.55, hz - 0.005], [0.8, hz - 0.025], [1.02, hz - 0.01]], fill: [mix(L.far.lit, L.mid.lit, 0.5), mix(L.far.body, L.mid.base, 0.5), L.mid.base, L.far.lit] });
    let front = '';
    back += leafy(c, W * 0.64, H * (hz + 0.004), H * 0.08, { tone: 'mid' });
    back += chalet(c, W * 0.7, H * (hz + 0.006), W * 0.05, { barn: true });
    back += hill(c, { id: 'mid', ctrl: [[-0.02, hz + 0.04], [0.3, hz + 0.02], [0.65, hz + 0.05], [1.02, hz + 0.03]], fill: [L.near.straw, L.mid.lit, L.mid.base, L.near.straw] });
    back += haystack(c, W * 0.22, H * (hz + 0.07), W * 0.045);
    back += haystack(c, W * 0.34, H * (hz + 0.065), W * 0.035);
    if (!c.small) back += haystack(c, W * 0.45, H * (hz + 0.06), W * 0.028);
    back += fence(c, 0.5, 1.0, hz + 0.1, hz + 0.08, H * 0.026);
    back += cow(c, W * 0.56, H * (hz + 0.115), W * 0.026, 0, -1);
    back += cow(c, W * 0.62, H * (hz + 0.125), W * 0.028, 2, 1);
    front += bank(c, { side: -1, top: 0.9, rise: 0.08 });
    front += leafy(c, W * 0.08, H * 0.9, H * (c.stage ? 0.36 : 0.5), { tone: 'autumn' });
    front += tufts(c, 0, 1, 0.93, 0.06, c.small ? 14 : 30);
    return { back, front };
  },

  /** The steppe: grass rolling to a far lavender range, a round felt tent, horses grazing. */
  steppe(c) {
    const { W, H, L } = c;
    const hz = c.horizon;
    let back = alps(c, { peaks: [[0.16, hz - 0.1, 0.08], [0.4, hz - 0.15, 0.1], [0.7, hz - 0.12, 0.09], [0.94, hz - 0.08, 0.07]], base: hz, snow: 0.22, id: 'range', haze: 0.95 });
    let front = '';
    back += hill(c, { id: 'far', ctrl: [[-0.02, hz + 0.01], [0.3, hz - 0.012], [0.62, hz + 0.008], [1.02, hz - 0.006]], fill: [mix(L.far.lit, L.mid.lit, 0.55), mix(L.far.body, L.mid.base, 0.5), L.mid.base, L.far.lit] });
    back += hill(c, { id: 'mid', ctrl: [[-0.02, hz + 0.05], [0.35, hz + 0.03], [0.7, hz + 0.055], [1.02, hz + 0.035]], fill: [L.near.straw, L.mid.lit, L.mid.base, L.near.straw] });
    back += ger(c, W * 0.34, H * (hz + 0.055), W * (c.small ? 0.1 : 0.08));
    if (!c.small) back += ger(c, W * 0.2, H * (hz + 0.03), W * 0.045);
    back += horse(c, W * 0.58, H * (hz + 0.065), W * 0.045, 0, -1);
    back += horse(c, W * 0.68, H * (hz + 0.075), W * 0.05, 1, 1);
    if (!c.small) back += horse(c, W * 0.77, H * (hz + 0.06), W * 0.036, 2, -1);
    front += bank(c, { side: 1, top: 0.91, rise: 0.08, stones: 2 });
    front += rock(c, W * 0.1, H * 0.95, W * 0.16, H * 0.06);
    front += tufts(c, 0, 1, 0.93, 0.06, c.small ? 14 : 30);
    return { back, front };
  },

  /** A quiet harbour: a far point with a lighthouse, a jetty, rowboats and a sail. */
  harbour(c) {
    const { W, H, L, d } = c;
    const hz = c.horizon;
    let refl = `<g id="${d.id('refl')}">`;
    refl += foothills(c, { ctrl: [[0.3, hz - 0.005], [0.5, hz - 0.03], [0.72, hz - 0.08], [0.9, hz - 0.12], [1.05, hz - 0.14]], base: hz, id: 'point', mist: 0.6 });
    refl += lighthouse(c, W * 0.52, H * (hz - 0.024), H * 0.07);
    refl += '</g>';
    let back = refl;
    let front = '';
    back += lake(c, { top: hz, reflectId: d.id('refl') });
    back += sailboat(c, W * 0.38, H * (hz + 0.05), W * 0.028);
    back += jetty(c, 0.56, 0.9, hz + 0.14, H * 0.02);
    back += rowboat(c, W * 0.66, H * (hz + 0.2), W * 0.035);
    back += rowboat(c, W * 0.45, H * (hz + 0.25), W * 0.03);
    front += hill(c, { rim: true, id: 'shoreR', ctrl: [[0.74, hz + 0.32], [0.86, hz + 0.15], [0.95, hz + 0.11], [1.02, hz + 0.1]], fill: [mix(L.near.lit, L.mid.base, 0.35), L.near.mid, L.near.base], patch: false, bottom: 1.02 });
    front += bank(c, { side: -1, top: 0.9, rise: 0.08 });
    front += reeds(c, 0.02, 0.3, 0.9, 0.08, c.small ? 10 : 22);
    const water = glints(c, { top: hz + 0.02, bottom: 0.88, count: c.small ? 6 : 12, cx: c.sunX + 0.15 });
    return { back, front, water };
  },

  /** A southern bayou: still water, moss-hung oaks, reeds and a heron. */
  marsh(c) {
    const { W, H, d } = c;
    const hz = c.horizon;
    let refl = `<g id="${d.id('refl')}">`;
    refl += foothills(c, { ctrl: [[-0.05, hz - 0.05], [0.3, hz - 0.035], [0.6, hz - 0.05], [1.05, hz - 0.03]], base: hz, id: 'trees', mist: 0.7 });
    // The far oak rises into the cloud band: it is in the mirror group and painted again in front of the clouds.
    const oak = mossOak(c, W * 0.2, H * hz, H * 0.2);
    refl += oak;
    refl += '</g>';
    let back = refl;
    let front = oak;
    back += lake(c, { top: hz, reflectId: d.id('refl') });
    back += heron(c, W * 0.58, H * (hz + 0.15), H * 0.07);
    back += reeds(c, 0.42, 0.7, hz + 0.16, 0.05, c.small ? 8 : 16);
    front += bank(c, { side: 1, top: 0.9, rise: 0.12 });
    front += mossOak(c, W * 0.88, H * 0.9, H * (c.stage ? 0.5 : 0.66), { lean: -4 });
    front += reeds(c, 0, 0.25, 0.94, 0.07, c.small ? 8 : 18);
    const water = glints(c, { top: hz + 0.02, bottom: 0.86, count: c.small ? 5 : 10, cx: c.sunX + 0.05 });
    return { back, front, water };
  },

  /** Savanna under towering cumulus: a wide golden plain, flat-topped trees, elephants, far blue hills. */
  savanna(c) {
    const { W, H, L } = c;
    const hz = c.horizon;
    let back = alps(c, { peaks: [[0.2, hz - 0.08, 0.1], [0.62, hz - 0.12, 0.12], [0.9, hz - 0.07, 0.08]], base: hz, snow: 0, id: 'hills', haze: 0.9 });
    let front = '';
    back += hill(c, { id: 'plain', ctrl: [[-0.02, hz + 0.005], [0.4, hz - 0.004], [0.8, hz + 0.01], [1.02, hz]], fill: [L.near.straw, L.mid.lit, L.mid.base, L.near.straw] });
    back += acacia(c, W * 0.3, H * (hz + 0.03), H * 0.14);
    back += acacia(c, W * 0.74, H * (hz + 0.015), H * 0.08);
    back += elephant(c, W * 0.5, H * (hz + 0.065), W * 0.05, -1);
    if (!c.small) back += elephant(c, W * 0.58, H * (hz + 0.07), W * 0.03, -1);
    front += bank(c, { side: -1, top: 0.9, rise: 0.08 });
    front += acacia(c, W * 0.1, H * 0.9, H * (c.stage ? 0.26 : 0.34));
    front += tufts(c, 0, 1, 0.93, 0.06, c.small ? 12 : 26);
    return { back, front };
  },

  /** A fjord: steep dark walls, long still water, a far snowy peak, a sail. */
  fjord(c) {
    const { W, H, L, d } = c;
    const hz = c.horizon;
    const wall = {
      lit: mix(L.far.lit, L.mid.rock, 0.5),
      body: mix(L.far.body, L.mid.forest, 0.55),
      shade: mix(L.far.shade, L.mid.forest, 0.6),
      snow: L.far.snow,
      haze: mix(L.far.haze, L.mid.base, 0.3),
    };
    let refl = `<g id="${d.id('refl')}">`;
    refl += alps(c, { peaks: [[0.52, hz - 0.3, 0.06]], base: hz - 0.01, snow: 0.42, id: 'far', haze: 0.9, x0: 0.3, x1: 0.75 });
    refl += alps(c, { peaks: [[0.02, hz - 0.5, 0.12], [0.22, hz - 0.3, 0.08]], base: hz, snow: 0.08, id: 'wallL', tone: wall, x0: -0.1, x1: 0.38, haze: 0.4 });
    refl += alps(c, { peaks: [[0.8, hz - 0.36, 0.08], [0.98, hz - 0.52, 0.12]], base: hz, snow: 0.08, id: 'wallR', tone: wall, x0: 0.62, x1: 1.1, haze: 0.4 });
    refl += '</g>';
    let back = refl;
    let front = '';
    back += lake(c, { top: hz, reflectId: d.id('refl') });
    back += sailboat(c, W * 0.5, H * (hz + 0.06), W * 0.026);
    back += rowboat(c, W * 0.64, H * (hz + 0.13), W * 0.03);
    front += hill(c, { rim: true, id: 'shoreL', ctrl: [[-0.02, hz + 0.1], [0.12, hz + 0.1], [0.26, hz + 0.18], [0.34, hz + 0.32], [0.38, hz + 0.45]], fill: [mix(L.near.lit, L.mid.base, 0.3), L.near.mid, L.near.base], patch: false, bottom: 1.02 });
    front += spruce(c, W * 0.06, H * (hz + 0.14), H * (c.stage ? 0.5 : 0.7), { lean: 2, form: 'tall' });
    front += spruce(c, W * 0.15, H * (hz + 0.16), H * (c.stage ? 0.34 : 0.46), { form: 'slim' });
    front += tufts(c, 0, 0.32, hz + 0.24, 0.05, c.small ? 8 : 16);
    const water = glints(c, { top: hz + 0.02, bottom: 0.96, count: c.small ? 6 : 12, cx: 0.52 });
    return { back, front, water };
  },
};

export const SCENE_NAMES = Object.keys(SCENES);

/* ------------------------------------------------------------------ */
/* public: scenes                                                     */
/* ------------------------------------------------------------------ */

const HORIZON = {
  meadow: 0.6, states: 0.62, countries: 0.6, twins: 0.56, islands: 0.62, mill: 0.5,
  peaks: 0.62, mesa: 0.62, prairie: 0.64, steppe: 0.64, harbour: 0.6, marsh: 0.6, savanna: 0.64, fjord: 0.6,
};

function context({ scene, width, height, time = 'golden', seed, stage = false, small = false, horizon, sun = 'left' }) {
  const L = TIMES[time] || TIMES.golden;
  const W = Math.max(40, Math.round(width));
  const H = Math.max(40, Math.round(height));
  const key = `${scene}|${W}|${H}|${time}|${stage ? 1 : 0}|${small ? 1 : 0}|${sun}`;
  const s = seed ?? hash(scene);
  const prefix = `tk${hash(`${key}|${s}`).toString(36)}`;
  // On the quiz stage the moon keeps to the top corner, clear of the mystery shape.
  const lamp = stage && L.sun.disc ? { x: 0.86, y: 0.1 } : L.sun;
  const sunX = sun === 'right' ? 1 - lamp.x : lamp.x;
  const baseHorizon = HORIZON[scene] ?? 0.6;
  return {
    W, H, L, time, scene, stage, small,
    rng: mulberry32(s),
    d: makeDefs(prefix),
    sunX,
    sunY: lamp.y,
    horizon: horizon ?? (stage ? Math.min(0.78, baseHorizon + 0.16) : baseHorizon),
  };
}

/** Drifting cloud layers are painted this much wider on each side, so their drift never shows an edge. */
export const CLOUD_BLEED = 0.04;

/**
 * Paint a scene as separate layers, back to front.
 * @returns {{ base, clouds, cloudsLeft, cloudsRight, water, front, overlay, width, height }}
 *   base: sky, distance and middle ground (static). clouds: the drifting
 *   layer, also given as cloudsLeft/cloudsRight halves that can part at a
 *   celebration; its viewBox bleeds CLOUD_BLEED past each side. water:
 *   shimmer layer (empty when the scene has none). front: the dark framing
 *   plane (bank, near trees) that stands in front of the clouds. overlay:
 *   glaze + vignette (static). Each value is a complete <svg> sized to
 *   width x height.
 */
export function paintScene(options) {
  const c = context(options);
  const paint = SCENES[c.scene] || SCENES.countries;
  const sky = skyPart(c, { glowAt: c.stage ? [0.5, 0.42] : null });
  const { back, front = '', water = '' } = paint(c);
  const cloudCtx = { ...c, rng: mulberry32((options.seed ?? hash(c.scene)) + 7), d: makeDefs(`${c.d.id('c')}`) };
  const parts = cloudBank(cloudCtx, {
    count: c.small ? 3 : 4,
    bottom: Math.max(0.14, c.horizon - 0.34),
    scale: c.small ? 1.2 : 1,
    avoid: c.stage ? 0.5 : null,
    parts: true,
  });
  const svg = (inner, defs, cls, box = `0 0 ${c.W} ${c.H}`) => `<svg class="tk-layer ${cls}" viewBox="${box}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs}${inner}</svg>`;
  const bleed = r1(c.W * CLOUD_BLEED);
  const cloudBox = `${-bleed} 0 ${r1(c.W + bleed * 2)} ${c.H}`;
  const ovCtx = { ...c, d: makeDefs(c.d.id('o')) };
  const ov = glazeAndVignette(ovCtx, c.small ? 0.75 : 1) + (options.locked ? mistVeil(ovCtx) : '');
  const defs = cloudCtx.d.xml();
  const landDefs = c.d.xml();
  const half = (left) => parts.filter((part) => (part.x < c.W / 2) === left).map((part) => part.svg).join('');
  return {
    width: c.W,
    height: c.H,
    base: svg(sky + back, landDefs, 'tk-base'),
    clouds: svg(parts.map((part) => part.svg).join(''), defs, 'tk-clouds', cloudBox),
    cloudsLeft: svg(half(true), defs, 'tk-clouds tk-clouds-left', cloudBox),
    cloudsRight: svg(half(false), defs, 'tk-clouds tk-clouds-right', cloudBox),
    water: water ? svg(water, '', 'tk-water') : '',
    front: front ? svg(front, landDefs, 'tk-front') : '',
    overlay: svg(ov, ovCtx.d.xml(), 'tk-overlay'),
  };
}

/**
 * One static SVG (no moving layers). For postcards, thumbnails and the
 * reduced-motion path. Clouds sit behind the land; card-sized skies use the
 * light cloud form, which looks the same at that size and draws in half the time.
 */
export function paintVignette({ scene, width = 360, height = 220, time = 'golden', locked = false, seed } = {}) {
  const c = context({ scene, width, height, time, seed, small: width < 520 });
  const paint = SCENES[c.scene] || SCENES.countries;
  const sky = skyPart(c);
  const cloudCtx = { ...c, lite: c.small, rng: mulberry32((seed ?? hash(c.scene)) + 7) };
  const clouds = cloudBank(cloudCtx, { count: 3, bottom: Math.max(0.14, c.horizon - 0.34), scale: 1.25 });
  const { back, front = '', water = '' } = paint(c);
  const ov = glazeAndVignette(c, 0.85) + (locked ? mistVeil(c) : '');
  const label = locked ? ' data-locked="true"' : '';
  return `<svg class="tk-vignette" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.W} ${c.H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"${label}>${c.d.xml()}${sky}${clouds}${back}${water}${front}${ov}</svg>`;
}

/** Pale sky colours behind the paper UI, one set per time of day. */
const SCREEN = {
  golden: { sky: ['#d6ddd4', '#ece6d6', '#f3e7cf'], glow: '#fff6e2', ridge: { lit: '#efe1c8', body: '#e2d8cb', shade: '#cfc8cf', snow: '#fbf6ec', haze: '#f3e9d6' } },
  morning: { sky: ['#d3dbd8', '#eae9df', '#f4eedd'], glow: '#fffaee', ridge: { lit: '#ede5d4', body: '#e0dcd3', shade: '#cdcad2', snow: '#fcf9f2', haze: '#f2eee2' } },
  dusk: { sky: ['#d8d3d1', '#eee1d3', '#f3dfc8'], glow: '#fff0dc', ridge: { lit: '#f0dcc6', body: '#e2d2c8', shade: '#cfc3c9', snow: '#fcf1e6', haze: '#f2e2d2' } },
  moon: { sky: ['#cdc9b6', '#e3ddc8', '#eee5cd'], glow: '#fbf5de', ridge: { lit: '#e2dac2', body: '#d6cfbc', shade: '#c2bcae', snow: '#f4efdf', haze: '#e8e0c9' } },
};
SCREEN.afternoon = SCREEN.golden;
SCREEN.noon = SCREEN.morning;

/**
 * Pale sky for a whole screen behind paper UI: every value stays light so
 * walnut text and paper cards keep full contrast. Static (one <svg>).
 */
export function paintScreenSky({ width, height, time = 'golden', seed = 3 }) {
  const c = context({ scene: 'screen', width, height, time: 'golden', seed, horizon: 0.9 });
  const tint = SCREEN[time] || SCREEN.golden;
  const { W, H, d, L } = c;
  const sky = d.lin('ssky', [0, 0, 0, 1], [[0, tint.sky[0]], [0.5, tint.sky[1]], [1, tint.sky[2]]]);
  const glow = d.rad('sglow', [[0, tint.glow, 0.9], [1, tint.glow, 0]]);
  let out = `<rect width="${W}" height="${H}" fill="${sky}"/><ellipse cx="${n1(W * c.sunX)}" cy="${n1(H * 0.2)}" rx="${n1(W * 0.6)}" ry="${n1(H * 0.45)}" fill="${glow}"/>`;
  if (time === 'moon') {
    const r = Math.min(W, H) * 0.03;
    out += `<circle cx="${n1(W * 0.82)}" cy="${n1(H * 0.16)}" r="${n1(r * 2.6)}" fill="#fbf7e6" opacity="0.5"/><circle cx="${n1(W * 0.82)}" cy="${n1(H * 0.16)}" r="${n1(r)}" fill="#fdfbf0"/>`;
  }
  const soft = { ...c, L: { ...L, far: tint.ridge } };
  const cloudCtx = { ...c, lite: true, L: { ...L, cloud: { lit: '#fdf8ee', warm: '#f4e6cf', shade: '#dcd6d0', deep: '#d2cbc6' } }, rng: mulberry32(seed + 5) };
  out += cloudBank(cloudCtx, { count: 4, top: 0.08, bottom: 0.5, scale: 1.1 });
  out += alps(soft, { peaks: [[0.16, 0.82, 0.07], [0.42, 0.74, 0.08], [0.68, 0.8, 0.06], [0.9, 0.77, 0.07]], base: 1.0, snow: 0.22, id: 'sridge', haze: 0.9 });
  const vig = d.rad('svig', [[0, '#5e4632', 0], [0.7, '#5e4632', 0], [1, '#5e4632', 0.12]], { r: 0.75 });
  out += `<rect width="${W}" height="${H}" fill="${vig}"/>`;
  const one = `<svg class="tk-layer tk-base" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${d.xml()}${out}</svg>`;
  return { svg: one };
}

/**
 * The explorer's valley behind the chapter postcards. The sky stays pale so
 * the title reads; the painting lives in the strip under the cards (from
 * `horizon`, the card line, to the bottom edge): a far lavender shore and a
 * forested one, a still lake with their mirror, a rowboat, a watermill on
 * the near bank, framing firs and a dark foreground bank. Static, drawn once
 * per size.
 */
export function paintValley({ width, height, time = 'golden', seed = 21, horizon = 0.8 }) {
  const c = context({ scene: 'valley', width, height, time, seed, horizon });
  const { W, H, d, L } = c;
  const tint = SCREEN[time] || SCREEN.golden;
  const hz = c.horizon;
  // Heights in the strip under the cards: t(0) is the card line, t(1) the bottom edge.
  const t = (f) => hz + (1 - hz) * f;
  const sky = d.lin('vsky', [0, 0, 0, 1], [[0, tint.sky[0]], [0.45, tint.sky[1]], [0.78, mix(tint.sky[2], L.sky[3][1], 0.35)]]);
  const glow = d.rad('vglow', [[0, tint.glow, 0.9], [1, tint.glow, 0]]);
  let out = `<rect width="${W}" height="${H}" fill="${sky}"/><ellipse cx="${n1(W * c.sunX)}" cy="${n1(H * 0.3)}" rx="${n1(W * 0.6)}" ry="${n1(H * 0.5)}" fill="${glow}"/>`;
  const cloudCtx = { ...c, lite: true, L: { ...L, cloud: { lit: '#fdf8ee', warm: '#f4e3c8', shade: '#d8d0cb', deep: '#cbc3c0' } }, rng: mulberry32(seed + 5) };
  out += cloudBank(cloudCtx, { count: 4, top: 0.06, bottom: 0.48, scale: 1.05 });
  const shore = t(0.26);
  let refl = `<g id="${d.id('refl')}">`;
  refl += hill(c, { id: 'vfar', ctrl: [[-0.02, t(0.06)], [0.16, t(-0.02)], [0.38, t(0.08)], [0.6, t(-0.04)], [0.82, t(0.06)], [1.02, t(0.01)]], fill: [L.far.lit, L.far.body, L.far.haze], patch: false, bottom: shore });
  refl += foothills(c, { ctrl: [[-0.05, t(0.16)], [0.22, t(0.2)], [0.48, t(0.12)], [0.72, t(0.18)], [1.05, t(0.13)]], base: shore, id: 'vshore', mist: 0.55 });
  refl += '</g>';
  out += refl;
  out += lake(c, { top: shore, reflectId: d.id('refl') });
  out += rowboat(c, W * 0.42, H * t(0.48), Math.min(W, H) * 0.03);
  out += glints(c, { top: t(0.3), bottom: t(0.72), count: 10, cx: 0.56 });
  const rise = (1 - hz) * 0.36;
  const bankTop = t(0.9);
  out += bank(c, { side: -1, top: bankTop, rise, id: 'vbank' });
  // The mill stands whole on the near bank, in front of the water.
  const millX = 0.76;
  out += chalet(c, W * millX, H * (bankTop - (1 - millX) * rise + 0.012), Math.min(W, H) * 0.075, { mill: true });
  out += spruce(c, W * 0.02, H * 0.96, H * 0.5, { lean: 2, form: 'tall' });
  out += spruce(c, W * 0.985, H * 0.97, H * 0.36, { form: 'broad' });
  out += tufts(c, 0, 1, 0.97, 0.03, 30);
  const ovCtx = { ...c, d: makeDefs(c.d.id('o')) };
  const [gc, ga] = L.glaze;
  const vig = ovCtx.d.rad('vig', [[0, '#2b1f1a', 0], [0.7, '#2b1f1a', 0], [1, '#2b1f1a', 0.22]], { r: 0.75 });
  const over = `<rect width="${W}" height="${H}" fill="${gc}" opacity="${ga * 0.6}"/><rect width="${W}" height="${H}" fill="${vig}"/>`;
  return `<svg class="tk-layer tk-base" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${d.xml()}${ovCtx.d.xml()}${out}${over}</svg>`;
}

/* ------------------------------------------------------------------ */
/* public: the old painted map                                        */
/* ------------------------------------------------------------------ */

/**
 * The old painted atlas. Two moods: 'day' (warm parchment sea, ochre and
 * olive washes, sepia ink) and 'moon' (the Tricky Twins night: olive-gold
 * land, a deep olive sea, the found place lit cream).
 */
export const ATLAS_MOODS = {
  day: {
    sea: [[0, '#efe3c3'], [0.6, '#e6d5b0'], [1, '#d5c095']],
    ink: '#5b4728',
    night: 0,
    gold: [[0, '#f4d386'], [0.5, '#dfab4c'], [1, '#b8782e']],
    rim: '#fdf4da',
    edge: '#4a3520',
    pool: ['#fff3cc', '#f6dc98'],
  },
  moon: {
    sea: [[0, '#8a7e58'], [0.6, '#6f6546'], [1, '#4e4834']],
    ink: '#2c2217',
    night: 0.42,
    gold: [[0, '#fbf5e2'], [0.5, '#f2efe6'], [1, '#d9cfa8']],
    rim: '#fbf3d8',
    edge: '#2c2217',
    pool: ['#fbf3d8', '#d9c58c'],
  },
};

/** Rhumb lines from two wind roses, like a sea chart. */
export function rhumbPath(map) {
  const [vx, vy, vw, vh] = map.vb;
  let d = '';
  [[vx + vw * 0.34, vy + vh * 0.62], [vx + vw * 0.8, vy + vh * 0.3]].forEach(([rx, ry]) => {
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2;
      d += `M${n1(rx)} ${n1(ry)} L${n1(rx + Math.cos(a) * vw * 1.2)} ${n1(ry + Math.sin(a) * vw * 1.2)}`;
    }
  });
  return d;
}

/** Sea, spotlight and vignette gradients for one atlas svg. The spotlight is moved per place. */
export function atlasDefs(prefix, mood = 'day', spot = { cx: 0, cy: 0, r: 1 }) {
  const M = ATLAS_MOODS[mood] || ATLAS_MOODS.day;
  const d = makeDefs(prefix);
  d.rad('sea', M.sea, { r: 0.75 });
  d.rad('spot', [[0, '#2b1f1a', 0], [0.3, '#2b1f1a', 0], [1, '#2b1f1a', 0.42]], { ...spot, user: true });
  d.rad('vig', [[0, '#3a2a1c', 0], [0.66, '#3a2a1c', 0], [1, '#3a2a1c', 0.4]], { r: 0.75 });
  d.raw('grain', `<pattern id="{id}" width="16" height="12" patternUnits="userSpaceOnUse"><path d="M0 3 Q8 1 16 3" stroke="#5E4632" stroke-opacity="0.28" stroke-width="0.75" fill="#C9A77C" fill-opacity="0"/><path d="M0 8 Q8 6.2 16 8" stroke="#C9A77C" stroke-opacity="0.5" stroke-width="0.65" fill="#C9A77C" fill-opacity="0"/></pattern>`);
  return d;
}

/**
 * Light for the found place: one warm light from the upper left, the side
 * the sun always stands on. A few soft shafts all land on the place and run
 * a little past it, so there is no hard cut, and a warm pool gathers there.
 */
export function atlasLight(boxes, frame, { prefix = 'tl', mood = 'day' } = {}) {
  const M = ATLAS_MOODS[mood] || ATLAS_MOODS.day;
  const [fx, fy, fw, fh] = frame;
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [bx, by, bw, bh] of boxes) {
    x0 = Math.min(x0, bx);
    y0 = Math.min(y0, by);
    x1 = Math.max(x1, bx + bw);
    y1 = Math.max(y1, by + bh);
  }
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const span = Math.max(x1 - x0, y1 - y0);
  const reach = Math.max(span * 0.9, Math.min(fw, fh) * 0.2);
  const d = makeDefs(prefix);
  const pool = d.rad('pool', [[0, M.pool[0], 0.8], [0.5, M.pool[1], 0.38], [1, M.pool[1], 0]], { cx, cy, r: reach * 1.5, user: true });
  const ox = fx - fw * 0.1;
  const oy = fy - fh * 0.25;
  // The shafts brighten toward the place and fade just beyond it.
  const along = Math.atan2(cy - oy, cx - ox);
  const dist = Math.hypot(cx - ox, cy - oy);
  const past = reach * 0.4;
  const ex = cx + Math.cos(along) * past;
  const ey = cy + Math.sin(along) * past;
  const endT = dist / (dist + past);
  const beam = d.lin('beam', [ox, oy, ex, ey], [[0, M.pool[0], 0], [endT * 0.55, M.pool[0], 0.28], [endT, M.pool[0], 0.2], [1, M.pool[0], 0]], true);
  const across = along + Math.PI / 2;
  const shaft = (off, wdt) => {
    const tx = ex + Math.cos(across) * reach * off;
    const ty = ey + Math.sin(across) * reach * off;
    const dx = Math.cos(across) * wdt;
    const dy = Math.sin(across) * wdt;
    return `M${n1(ox)} ${n1(oy)} L${n1(tx + dx)} ${n1(ty + dy)} L${n1(tx - dx)} ${n1(ty - dy)} Z`;
  };
  let soft = '';
  let core = '';
  [-0.25, 0, 0.25].forEach((off, i) => {
    const wdt = reach * (0.22 + i * 0.04);
    soft += shaft(off, wdt * 1.6);
    core += shaft(off, wdt);
  });
  const inner = `<path d="${soft}" fill="${beam}" opacity="0.35"/><path d="${core}" fill="${beam}"/><circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(reach * 1.5)}" fill="${pool}"/>`;
  return { defs: d.xml(), inner, cx, cy, reach, origin: [ox, oy] };
}

/**
 * The lit places on top of the atlas: warm gold, a cream rim, a sepia edge.
 * Rim and edge are painted under the fill (paint-order), so a continent made
 * of many pieces shows no seams inside. `echoId` lights a look-alike in silver.
 */
export function atlasPlaces(map, ids, k, { prefix = 'tp', mood = 'day', echoId = null } = {}) {
  const M = ATLAS_MOODS[mood] || ATLAS_MOODS.day;
  const d = makeDefs(prefix);
  const gold = d.lin('gold', [0, 0, 1, 1], M.gold);
  let out = '';
  if (echoId && map.shapes[echoId]) {
    const silver = d.lin('silver', [0, 0, 1, 1], [[0, '#eef0e6'], [1, '#a7b1ab']]);
    const e = map.shapes[echoId].d;
    out += `<path d="${e}" fill="${silver}" stroke="#fbf3dc" stroke-width="${n1(k * 8)}" paint-order="stroke" stroke-linejoin="round"/><path d="${e}" fill="${silver}" stroke="${M.ink}" stroke-width="${n1(k * 3)}" paint-order="stroke" stroke-linejoin="round"/>`;
  }
  for (const id of ids) {
    const shape = map.shapes[id];
    if (!shape) continue;
    out += `<path d="${shape.d}" fill="${M.rim}" stroke="${M.rim}" stroke-width="${n1(k * 10)}" paint-order="stroke" stroke-linejoin="round"/><path d="${shape.d}" fill="${gold}" stroke="${M.edge}" stroke-width="${n1(k * 4)}" paint-order="stroke" stroke-linejoin="round"/>`;
  }
  return { defs: d.xml(), inner: out };
}

/**
 * One whole atlas as three stacked layers with the same viewBox (map ->
 * light -> place). Used for the passport map and in tests; the play stage
 * keeps its map in the page and only swaps the light and place layers.
 */
export function paintAtlas(map, geoIds, frame, { label = '', echoId = null, px = 640, mood = 'day', washes = null, light = true } = {}) {
  const M = ATLAS_MOODS[mood] || ATLAS_MOODS.day;
  const ids = (Array.isArray(geoIds) ? geoIds : [geoIds]).filter((id) => id && map.shapes[id]);
  const [fx, fy, fw, fh] = frame;
  const k = fw / px;
  const prefix = `ta${hash(`${ids.join(',')}|${frame.join(',')}|${echoId}|${mood}`).toString(36)}`;
  const boxes = ids.map((id) => map.shapes[id].qb || map.shapes[id].b);
  const L = ids.length ? atlasLight(boxes, frame, { prefix: `${prefix}l`, mood }) : null;
  const d = atlasDefs(prefix, mood, L ? { cx: L.cx, cy: L.cy, r: Math.max(fw, fh) * 0.8 } : undefined);
  const vb = `${n1(fx)} ${n1(fy)} ${n1(fw)} ${n1(fh)}`;
  const frameRect = (fill, extra = '') => `<rect x="${n1(fx)}" y="${n1(fy)}" width="${n1(fw)}" height="${n1(fh)}" fill="${fill}"${extra}/>`;
  const land = Object.keys(map.shapes)
    .map((id) => `<path d="${map.shapes[id].d}" fill="${washes?.[id] || WASH_LIST[hash(id) % WASH_LIST.length]}"/>`)
    .join('');
  const landD = Object.values(map.shapes).map((shape) => shape.d).join('');
  let out = `<rect x="${n1(fx - fw)}" y="${n1(fy - fh)}" width="${n1(fw * 3)}" height="${n1(fh * 3)}" fill="url(#${d.id('sea')})"/>`;
  out += `<path d="${rhumbPath(map)}" stroke="${M.ink}" stroke-width="${n1(k * 0.8)}" opacity="0.16" fill="none"/>`;
  out += `<path d="${landD}" fill="#5E4632" opacity="0.16" transform="translate(${n1(k * 2.4)} ${n1(k * 3.6)})"/>`;
  const seamless = Object.keys(map.shapes).length < 20;
  out += `<g stroke="${M.ink}" stroke-width="${n1(k * (seamless ? 2.6 : 1.3))}" stroke-opacity="0.8"${seamless ? ' paint-order="stroke"' : ''}>${land}</g>`;
  out += `<path d="${landD}" fill="url(#${d.id('grain')})" opacity="0.72"/>`;
  if (M.night) out += frameRect('#2f2c21', ` opacity="${M.night}"`);
  if (L) out += frameRect(`url(#${d.id('spot')})`);
  out += frameRect(`url(#${d.id('vig')})`);
  out += frameRect('#d6a24a', ' opacity="0.06"');
  const layer = (cls, inner, defs = '') => `<svg class="tk-layer ${cls}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${defs}${inner}</svg>`;
  const P = ids.length ? atlasPlaces(map, ids, k, { prefix: `${prefix}p`, mood, echoId }) : null;
  const aria = label ? ` role="img" aria-label="${escapeAttr(label)}"` : ' aria-hidden="true"';
  return {
    map: `<svg class="tk-layer tk-atlas" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"${aria}>${d.xml()}${out}</svg>`,
    light: L && light ? layer('tk-light', L.inner, L.defs) : '',
    place: P ? layer('tk-place', P.inner, P.defs) : '',
  };
}

const WASH_LIST = ['#dcc690', '#cfc28e', '#d5b88c', '#c7c59a', '#dccfa0', '#cdb57f', '#d8c29a', '#c4bb88'];

/**
 * Widen a map frame (from frameFor) to the stage's aspect so the atlas
 * layers, which use preserveAspectRatio="slice", never crop the place.
 */
export function fitFrame([x, y, w, h], aspect) {
  let nw = w;
  let nh = h;
  if (w / h < aspect) nw = h * aspect;
  else nh = w / aspect;
  return [r1(x + w / 2 - nw / 2), r1(y + h / 2 - nh / 2), r1(nw), r1(nh)];
}

/** Small inset map in a sepia cartouche, marking the zoomed frame. */
export function paintLocator(map, frame) {
  const [vx, vy, vw, vh] = map.vb;
  const [fx, fy, fw, fh] = frame;
  const k = vw / 120;
  const land = Object.values(map.shapes).map((s) => s.d).join('');
  return `<svg class="tk-locator" viewBox="${vx - k * 6} ${vy - k * 6} ${vw + k * 12} ${vh + k * 12}" aria-hidden="true" focusable="false"><rect x="${vx - k * 5}" y="${vy - k * 5}" width="${vw + k * 10}" height="${vh + k * 10}" rx="${k * 6}" fill="#efe3c3" stroke="#5b4728" stroke-width="${n1(k * 1.6)}"/><rect x="${vx - k * 2.5}" y="${vy - k * 2.5}" width="${vw + k * 5}" height="${vh + k * 5}" rx="${k * 4}" fill="none" stroke="#5b4728" stroke-width="${n1(k * 0.6)}" opacity="0.6"/><path d="${land}" fill="#cdb57f" stroke="#5b4728" stroke-width="${n1(k * 0.5)}"/><rect x="${n1(fx)}" y="${n1(fy)}" width="${n1(fw)}" height="${n1(fh)}" fill="#f6d98f" fill-opacity="0.45" stroke="#5b4728" stroke-width="${n1(k * 1.6)}"/></svg>`;
}

/** An eight-point wind rose in sepia and ochre (original design). */
export function compassRose(size = 96) {
  const s = size / 2;
  const star = (r1a, r2a, rot) => {
    const list = [];
    for (let i = 0; i < 8; i += 1) {
      const a = rot + (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? r1a : r2a;
      list.push([s + Math.cos(a) * r, s + Math.sin(a) * r]);
    }
    return `M${pts(list)} Z`;
  };
  const halves = [];
  for (let i = 0; i < 4; i += 1) {
    const a = -Math.PI / 2 + (i / 4) * Math.PI * 2;
    const tip = [s + Math.cos(a) * s * 0.92, s + Math.sin(a) * s * 0.92];
    const side = [s + Math.cos(a + Math.PI / 4) * s * 0.18, s + Math.sin(a + Math.PI / 4) * s * 0.18];
    halves.push(`M${n1(s)} ${n1(s)} L${n1(tip[0])} ${n1(tip[1])} L${n1(side[0])} ${n1(side[1])} Z`);
  }
  return `<svg class="tk-rose" viewBox="0 0 ${size} ${size}" aria-hidden="true" focusable="false"><circle cx="${s}" cy="${s}" r="${n1(s * 0.62)}" fill="none" stroke="#5b4728" stroke-width="1.2" opacity="0.7"/><circle cx="${s}" cy="${s}" r="${n1(s * 0.56)}" fill="none" stroke="#5b4728" stroke-width="0.6" stroke-dasharray="1.5 2.5" opacity="0.7"/><path d="${star(s * 0.62, s * 0.2, -Math.PI / 2 + Math.PI / 8)}" fill="#cdb57f" stroke="#5b4728" stroke-width="0.8"/><path d="${star(s * 0.92, s * 0.18, -Math.PI / 2)}" fill="#efe3c3" stroke="#5b4728" stroke-width="1"/><path d="${halves.join('')}" fill="#5b4728" opacity="0.85"/><circle cx="${s}" cy="${s}" r="${n1(s * 0.07)}" fill="#d4a857" stroke="#5b4728" stroke-width="0.8"/><path d="M${n1(s)} ${n1(s * 0.02)} l${n1(-s * 0.06)} ${n1(-s * 0.0)} l${n1(s * 0.06)} ${n1(-s * 0.1)} l${n1(s * 0.06)} ${n1(s * 0.1)} Z" fill="#a17732"/></svg>`;
}

/* ------------------------------------------------------------------ */
/* public: silhouettes, stamps, passport                              */
/* ------------------------------------------------------------------ */

/**
 * A quiz silhouette as a wooden piece: birch rim, oak face, grain, a soft
 * shadow. `shape` is { d, b }. The outline is not mirrored or reflected,
 * and the rim sits under the face so a shape of several islands has no seams.
 */
export function paintSilhouette(shape, frame, { label = 'A mystery shape', px = 420 } = {}) {
  return woodenPiece(shape, frame, { label, cls: 'tk-sil', px });
}

const INKS = { continents: '#4f5f5a', states: '#6a4a26', countries: '#8d5a40', twins: '#5f5a2e', tour: '#7a4f36', islands: '#4f5f5a', mill: '#6a4a26' };
/** Each chapter presses its own kind of stamp. */
export const STAMP_KIND = { continents: 'oval', states: 'round', countries: 'post', twins: 'oval', tour: 'post' };

/**
 * A worn sepia passport stamp around a place outline.
 * kind: 'round' (states) | 'post' (countries, perforated) | 'oval' (twins)
 */
export function paintStamp(shape, { id = 'x', kind = 'round', chapter = 'states', label = '', scope = '' } = {}) {
  const rng = mulberry32(hash(id));
  const ink = INKS[chapter] || INKS.states;
  const S = 200;
  const c = S / 2;
  const rot = between(rng, -9, 9);
  // `scope` keeps mask ids unique when one place is stamped on two pages at once.
  const prefix = `ts${hash(`${id}|${kind}|${chapter}|${scope}`).toString(36)}`;
  // Worn ink: a mask with a scatter of little gaps.
  let holes = '';
  for (let i = 0; i < 70; i += 1) {
    holes += `<circle cx="${n1(between(rng, 6, 194))}" cy="${n1(between(rng, 6, 194))}" r="${n1(between(rng, 0.5, 1.7))}" fill="#000"/>`;
  }
  // One pale sweep where the stamp was pressed unevenly.
  holes += `<ellipse cx="${n1(between(rng, 40, 160))}" cy="${n1(between(rng, 40, 160))}" rx="70" ry="22" transform="rotate(${n1(between(rng, -40, 40))} 100 100)" fill="#000" opacity="0.2"/>`;
  const mask = `<mask id="${prefix}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${S}" height="${S}"><rect width="${S}" height="${S}" fill="#fff"/>${holes}</mask>`;
  let frameXml = '';
  if (kind === 'post') {
    let per = '';
    const inset = 18;
    const step = 12;
    for (let x = inset; x <= S - inset; x += step) per += `<circle cx="${x}" cy="${inset - 7}" r="4"/><circle cx="${x}" cy="${S - inset + 7}" r="4"/>`;
    for (let y = inset; y <= S - inset; y += step) per += `<circle cx="${inset - 7}" cy="${y}" r="4"/><circle cx="${S - inset + 7}" cy="${y}" r="4"/>`;
    frameXml = `<rect x="${inset - 7}" y="${inset - 7}" width="${S - 2 * inset + 14}" height="${S - 2 * inset + 14}" fill="#f4e7c8" stroke="${ink}" stroke-width="2"/><g fill="#efe1c0">${per}</g><rect x="${inset + 4}" y="${inset + 4}" width="${S - 2 * inset - 8}" height="${S - 2 * inset - 8}" fill="none" stroke="${ink}" stroke-width="3"/><rect x="${inset + 10}" y="${inset + 10}" width="${S - 2 * inset - 20}" height="${S - 2 * inset - 20}" fill="none" stroke="${ink}" stroke-width="1" stroke-dasharray="2 4"/>`;
  } else if (kind === 'oval') {
    frameXml = `<ellipse cx="${c}" cy="${c}" rx="90" ry="72" fill="none" stroke="${ink}" stroke-width="5"/><ellipse cx="${c}" cy="${c}" rx="80" ry="62" fill="none" stroke="${ink}" stroke-width="1.5"/><path d="${starPath(c - 84, c, 7)}${starPath(c + 84, c, 7)}" fill="${ink}"/>`;
  } else {
    let dots = '';
    for (let i = 0; i < 36; i += 1) {
      const a = (i / 36) * Math.PI * 2;
      dots += `<circle cx="${n1(c + Math.cos(a) * 79)}" cy="${n1(c + Math.sin(a) * 79)}" r="1.8"/>`;
    }
    frameXml = `<circle cx="${c}" cy="${c}" r="92" fill="none" stroke="${ink}" stroke-width="5"/><circle cx="${c}" cy="${c}" r="84" fill="none" stroke="${ink}" stroke-width="1.5"/><g fill="${ink}">${dots}</g><path d="M${c - 86} ${c} l6 -4 l0 8 Z M${c + 86} ${c} l-6 -4 l0 8 Z" fill="${ink}"/>`;
  }
  // Fit the outline into a box inside the frame.
  const [bx, by, bw, bh] = shape.b;
  const room = kind === 'oval' ? 96 : 104;
  const sc = room / Math.max(bw, bh);
  const tx = c - (bx + bw / 2) * sc;
  const ty = c - (by + bh / 2) * sc;
  const art = `<g transform="translate(${n1(tx)} ${n1(ty)}) scale(${Math.round(sc * 10000) / 10000})"><path d="${shape.d}" fill="${ink}" opacity="0.88" stroke="${ink}" stroke-width="${n1(1.2 / sc)}" stroke-linejoin="round"/></g>`;
  const aria = label ? ` role="img" aria-label="${escapeAttr(label)}"` : ' aria-hidden="true"';
  return `<svg class="tk-stamp" viewBox="0 0 ${S} ${S}"${aria}><defs>${mask}</defs><g transform="rotate(${n1(rot)} ${c} ${c})" mask="url(#${prefix}-m)" opacity="0.9">${frameXml}${art}</g></svg>`;
}

/**
 * A stamp not collected yet: the place drawn faintly in pencil, dashed, as
 * if waiting to be inked. Tapping it is always allowed.
 */
export function pencilSlot(shape, { label = '' } = {}) {
  const S = 200;
  const c = S / 2;
  const [bx, by, bw, bh] = shape.b;
  const sc = 100 / Math.max(bw, bh);
  const tx = c - (bx + bw / 2) * sc;
  const ty = c - (by + bh / 2) * sc;
  const aria = label ? ` role="img" aria-label="${escapeAttr(label)}"` : ' aria-hidden="true"';
  return `<svg class="tk-stamp tk-pencil" viewBox="0 0 ${S} ${S}"${aria}><circle cx="${c}" cy="${c}" r="88" fill="none" stroke="#a79f8d" stroke-width="2.5" stroke-dasharray="7 9" stroke-linecap="round" opacity="0.7"/><g transform="translate(${n1(tx)} ${n1(ty)}) scale(${Math.round(sc * 10000) / 10000})"><path d="${shape.d}" fill="#a79f8d" fill-opacity="0.14" stroke="#8d8676" stroke-width="${n1(2.2 / sc)}" stroke-dasharray="${n1(6 / sc)} ${n1(5 / sc)}" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`;
}

/**
 * An aged passport spread: warm paper, foxing, guilloche borders, a faint
 * landscape watermark, and a gutter shadow when `spread` is true.
 */
export function paintPassportPage({ width, height, spread = true, seed = 11 } = {}) {
  const W = Math.round(width);
  const H = Math.round(height);
  const rng = mulberry32(seed);
  const d = makeDefs(`tp${hash(`${W}x${H}|${spread}`).toString(36)}`);
  const paper = d.rad('paper', [[0, '#f6ecd4'], [0.7, '#efe0bf'], [1, '#e2cc9f']], { r: 0.8 });
  let out = `<rect width="${W}" height="${H}" fill="${paper}"/>`;
  const fox = d.rad('fox', [[0, '#b98c4e', 0.16], [0.6, '#b98c4e', 0.06], [1, '#b98c4e', 0]]);
  for (let i = 0; i < 9; i += 1) {
    const r = Math.min(W, H) * between(rng, 0.03, 0.12);
    out += `<ellipse cx="${n1(between(rng, 0, W))}" cy="${n1(between(rng, 0, H))}" rx="${n1(r)}" ry="${n1(r * between(rng, 0.6, 1))}" fill="${fox}"/>`;
  }
  // Guilloche bands along top and bottom.
  const band = (y0, amp) => {
    let g = '';
    for (let j = 0; j < 4; j += 1) {
      const phase = (j / 4) * Math.PI;
      let dd = `M0 ${n1(y0)}`;
      for (let x = 0; x <= W; x += 8) dd += ` L${x} ${n1(y0 + Math.sin(x / 22 + phase) * amp + Math.sin(x / 61 + j) * amp * 0.4)}`;
      g += dd;
    }
    return g;
  };
  out += `<path d="${band(H * 0.06, 6)}${band(H * 0.94, 6)}" fill="none" stroke="#8d6e44" stroke-width="0.8" opacity="0.3"/>`;
  // Watermark: a quiet mountain and lake line in the middle of each page.
  const water = (cx) => {
    const w = Math.min(W / (spread ? 2 : 1), H) * 0.7;
    const y = H * 0.56;
    return `M${n1(cx - w / 2)} ${n1(y)} L${n1(cx - w * 0.2)} ${n1(y - w * 0.28)} L${n1(cx - w * 0.08)} ${n1(y - w * 0.16)} L${n1(cx + w * 0.08)} ${n1(y - w * 0.36)} L${n1(cx + w / 2)} ${n1(y)} M${n1(cx - w * 0.4)} ${n1(y + w * 0.06)} L${n1(cx + w * 0.4)} ${n1(y + w * 0.06)} M${n1(cx - w * 0.28)} ${n1(y + w * 0.12)} L${n1(cx + w * 0.28)} ${n1(y + w * 0.12)}`;
  };
  const mark = spread ? water(W * 0.25) + water(W * 0.75) : water(W / 2);
  out += `<path d="${mark}" fill="none" stroke="#8d6e44" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" opacity="0.09"/>`;
  if (spread) {
    const gut = d.lin('gutter', [0, 0, 1, 0], [[0, '#5e4632', 0], [0.44, '#5e4632', 0.02], [0.5, '#5e4632', 0.2], [0.56, '#5e4632', 0.02], [1, '#5e4632', 0]]);
    out += `<rect x="${n1(W * 0.42)}" width="${n1(W * 0.16)}" height="${H}" fill="${gut}"/>`;
    let stitches = '';
    for (let y = H * 0.1; y < H * 0.9; y += 18) stitches += `M${n1(W / 2)} ${n1(y)} l0 9`;
    out += `<path d="${stitches}" stroke="#8d6e44" stroke-width="1.4" opacity="0.4"/>`;
  }
  const edge = d.rad('edge', [[0, '#6a4a26', 0], [0.75, '#6a4a26', 0], [1, '#6a4a26', 0.2]], { r: 0.75 });
  out += `<rect width="${W}" height="${H}" fill="${edge}"/>`;
  return `<svg class="tk-passport" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${d.xml()}${out}</svg>`;
}

/* ------------------------------------------------------------------ */
/* public: celebration                                                */
/* ------------------------------------------------------------------ */

/** Sunbeams through a cloud gap plus one bird. Host fades/moves the layer. */
export function paintCelebration({ width, height, time = 'golden', at = [0.5, 0.45] } = {}) {
  const L = TIMES[time] || TIMES.golden;
  const W = Math.round(width);
  const H = Math.round(height);
  const d = makeDefs(`tc${hash(`${W}x${H}|${time}`).toString(36)}`);
  const beam = d.lin('b', [0, 0, 0, 1], [[0, L.sun.color, 0.55], [0.7, L.sun.color, 0.18], [1, L.sun.color, 0]]);
  const ox = W * (L.sun.x - 0.05);
  const oy = -H * 0.08;
  const tx = W * at[0];
  const ty = H * at[1];
  let dd = '';
  let soft = '';
  [-0.28, -0.12, 0.04, 0.2].forEach((off, i) => {
    const w = W * (0.035 + i * 0.012);
    const ex = tx + off * W * 0.5;
    const ey = ty + H * 0.4;
    dd += `M${n1(ox + off * W * 0.08)} ${n1(oy)} L${n1(ex - w)} ${n1(ey)} L${n1(ex + w)} ${n1(ey)} Z`;
    // A wider, fainter copy feathers each shaft's edges.
    soft += `M${n1(ox + off * W * 0.08)} ${n1(oy)} L${n1(ex - w * 1.7)} ${n1(ey)} L${n1(ex + w * 1.7)} ${n1(ey)} Z`;
  });
  const beams = `<svg class="tk-layer tk-beams" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${d.xml()}<path d="${soft}" fill="${beam}" opacity="0.35"/><path d="${dd}" fill="${beam}"/></svg>`;
  // One broad sunbeam the host slides across the scene (transform only).
  const sd = makeDefs(`tw${hash(`${W}x${H}|${time}`).toString(36)}`);
  const band = sd.lin('s', [0, 0, 1, 0], [[0, L.sun.color, 0], [0.5, L.sun.color, 0.42], [1, L.sun.color, 0]]);
  const bw = W * 0.2;
  const sweep = `<svg class="tk-layer tk-sweep" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${sd.xml()}<path d="M${n1(W * 0.1)} ${n1(-H * 0.05)} L${n1(W * 0.1 + bw)} ${n1(-H * 0.05)} L${n1(W * 0.1 + bw * 0.4)} ${n1(H * 1.05)} L${n1(W * 0.1 - bw * 0.6)} ${n1(H * 1.05)} Z" fill="${band}"/></svg>`;
  const s = Math.min(W, H) * 0.03;
  const bird = `<svg class="tk-bird" viewBox="-2 -2 ${n1(s * 2 + 4)} ${n1(s + 4)}" width="${n1(s * 2)}" height="${n1(s)}" aria-hidden="true" focusable="false"><path d="M0 ${n1(s * 0.5)} Q${n1(s * 0.5)} 0 ${n1(s)} ${n1(s * 0.55)} Q${n1(s * 1.5)} 0 ${n1(s * 2)} ${n1(s * 0.5)}" fill="none" stroke="${L.bird}" stroke-width="${n1(Math.max(1.5, s * 0.12))}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  return { beams, bird, sweep };
}

function starPath(x, y, r) {
  const list = [];
  for (let i = 0; i < 10; i += 1) {
    const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
    const rr = i % 2 ? r * 0.45 : r;
    list.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]);
  }
  return `M${pts(list)} Z`;
}

function escapeAttr(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

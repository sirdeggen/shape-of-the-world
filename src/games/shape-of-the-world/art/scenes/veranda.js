/** The post office veranda (hub inks): the place everything she keeps lives in (design S3). The window takes the hour. */
import { halftone, poly, rrect, rng, PAPER_WHITE, NAVY } from '../paint.js';
import { glow, scallops, gull, linerShapes, star } from '../parts.js';

export const HOURS = {
  0: { sky: '#F2705C', top: '#274BA0', sun: '#F4B731', sea: '#274BA0', sunAt: [0.5, 0.62], night: false },
  1: { sky: '#F2705C', top: '#274BA0', sun: '#F4B731', sea: '#274BA0', sunAt: [0.62, 0.7], night: false },
  2: { sky: '#FFD23F', top: '#274BA0', sun: '#F4B731', sea: '#1D8F94', sunAt: [0.3, 0.3], night: false },
  3: { sky: '#F4B731', top: '#5E7FB8', sun: '#F4B731', sea: '#274BA0', sunAt: [0.78, 0.55], night: false },
  4: { sky: '#FFD23F', top: '#14A3A8', sun: '#FFD23F', sea: '#14A3A8', sunAt: [0.5, 0.18], night: false },
  5: { sky: '#D13F7A', top: '#3E1F4E', sun: '#F7A823', sea: '#3E1F4E', sunAt: [0.7, 0.8], night: false },
  6: { sky: '#7A4FD0', top: '#0B1736', sun: '#F6D35C', sea: '#2A3FA0', sunAt: [0.78, 0.25], night: true },
};

export function verandaAnchors(W, H, portrait) {
  return portrait
    ? { win: [0.08 * W, 0.07 * H, 0.84 * W, 0.3 * H], posters: [0.06 * W, 0.4 * H, 0.88 * W, 0.12 * H], floor: 0.72 * H, globe: [0.5 * W, 0.6 * H], trunk: [0.2 * W, 0.84 * H], press: [0.82 * W, 0.84 * H], desk: [0.5 * W, 0.86 * H] }
    : { win: [0.16 * W, 0.06 * H, 0.68 * W, 0.42 * H], posters: [0.04 * W, 0.52 * H, 0.92 * W, 0.12 * H], floor: 0.74 * H, globe: [0.5 * W, 0.55 * H], trunk: [0.12 * W, 0.76 * H], press: [0.86 * W, 0.76 * H], desk: [0.7 * W, 0.78 * H] };
}

export function paintVeranda(pr, W, H, { portrait = false, hour = 0 } = {}) {
  const a = verandaAnchors(W, H, portrait);
  const hr = HOURS[hour] || HOURS[0];
  const [wx, wy, ww, wh] = a.win;
  const hy = wy + wh * 0.58;
  const [sx, sy] = [wx + ww * hr.sunAt[0], wy + wh * hr.sunAt[1] * (hr.sunAt[1] > 0.5 ? 0.92 : 1)];
  const rnd = rng(17 + hour);
  const sr = Math.min(ww, wh) * 0.1;
  // wall and window: paper wall with a halftone shade at the edges
  pr.plate('#1D8F94', { wear: 0.05 }, (g) => {
    // teal wall bands and arches on the railing side
    g.globalAlpha = 0.85;
    g.fillRect(0, 0, W, wy - 4);
    g.fillRect(0, wy - 4, wx - 4, wh + 8);
    g.fillRect(wx + ww + 4, wy - 4, W - wx - ww - 4, wh + 8);
    g.fillRect(0, wy + wh + 4, W, a.floor - wy - wh - 4);
    g.globalAlpha = 1;
    // window clear (paper)
    g.globalCompositeOperation = 'destination-out';
    g.fillRect(wx, wy, ww, wh);
  });
  pr.plate(hr.top, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(wx, wy, ww, hy - wy); g.clip();
    halftone(g, [wx, wy, ww, hy - wy], { cell: 6, angle: 45, max: 0.62, t: (x, y) => Math.max(0, 1 - (y - wy) / ((hy - wy) * 0.9)) ** 1.1 });
    g.restore();
    g.save(); g.beginPath(); g.rect(wx, hy, ww, wy + wh - hy); g.clip();
    g.fillStyle = hr.sea; g.fillRect(wx, hy, ww, wh);
    scallops(g, wx, wx + ww, hy + 2, wy + wh, { seed: 4 + hour, r0: 6, r1: 20, width0: 1.2, width1: 2.6 });
    g.restore();
  });
  pr.plate(hr.sky, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(wx, wy, ww, hy - wy); g.clip();
    halftone(g, [wx, wy, ww, hy - wy], { cell: 6, angle: 75, max: 0.6, t: (x, y) => Math.max(0, (y - wy - (hy - wy) * 0.2) / ((hy - wy) * 0.8)) ** 1.5 });
    g.restore();
  });
  pr.plate(hr.sun, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(wx, wy, ww, hy - wy); g.clip();
    glow(g, sx, sy, sr, sr * 3, { cell: 6, max: 0.55, t0: 0.8 });
    g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill();
    g.restore();
    if (hr.night) { g.fillStyle = hr.sun; for (let i = 0; i < 26; i += 1) star(g, wx + rnd() * ww, wy + rnd() * (hy - wy) * 0.8, 3 + rnd() * 5); }
  });
  // floor boards, posts, arches, window frame in navy
  pr.plate(NAVY, { wear: 0.07, key: true }, (g) => {
    g.fillRect(wx - 10, wy - 10, ww + 20, 10); g.fillRect(wx - 10, wy + wh, ww + 20, 12);
    g.fillRect(wx - 10, wy - 10, 10, wh + 22); g.fillRect(wx + ww, wy - 10, 10, wh + 22);
    g.fillRect(wx + ww / 2 - 4, wy, 8, wh);
    g.fillRect(wx, hy, ww, 3);
    const L = linerShapes(wx + ww * 0.1, hy - 1, 0.5 * (ww / 640));
    g.beginPath(); poly(g, L.hull); g.fill();
    gull(g, wx + ww * 0.55, wy + wh * 0.22, 1, 0.3); gull(g, wx + ww * 0.62, wy + wh * 0.28, 0.8, -0.2);
    // floor
    g.fillRect(0, a.floor, W, H - a.floor);
    g.globalCompositeOperation = 'destination-out';
    for (let y = a.floor + 16; y < H; y += 22 + (y - a.floor) * 0.08) g.fillRect(0, y, W, 2.5);
    g.globalCompositeOperation = 'source-over';
    // posts
    for (const x of [W * 0.02, W * 0.98 - 14]) g.fillRect(x, wy - 20, 14, a.floor - wy + 20);
    // wall baseboard
    g.fillRect(0, a.floor - 8, W, 8);
  });
  pr.plate('#F4B731', { wear: 0.05, alpha: 0.9 }, (g) => {
    // brass window latch and the pole that holds the posters
    g.fillRect(wx + ww / 2 - 7, wy + wh * 0.5, 14, 22);
    g.globalAlpha = 0.55; g.fillRect(a.posters[0] - 6, a.posters[1] - 10, a.posters[2] + 12, 5);
  });
  return a;
}

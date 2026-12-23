/** Chapter 1: a harbour post office at dawn (ink set `dawn`). */
import { Print, halftone, rampY, rampR, poly, rrect, rng, castShadow, PAPER, PAPER_WHITE, NAVY } from '../paint.js';
import { sunburst, glow, scallops, cloud, gull, linerShapes } from '../parts.js';

export const DAWN = { gold: '#F4B731', coral: '#F2705C', teal: '#1D8F94', ultra: '#274BA0', navy: NAVY };

/** Where things are, as fractions of the stage, for each composition. */
export function harbourAnchors(W, H, portrait, play) {
  if (play) {
    return portrait
      ? { hy: 0.2 * H, sun: [0.27 * W, 0.105 * H, 0.052 * H], ground: 0.965 * H, office: [0.64 * W, 0.62 * H, 0.34 * W], light: [0.08 * W, 0.2 * H], liner: [0.7 * W, 0.2 * H, 0.5] }
      : { hy: 0.27 * H, sun: [0.245 * W, 0.115 * H, 0.062 * H], ground: 0.965 * H, office: [0.7 * W, 0.62 * H, 0.27 * W], light: [0.05 * W, 0.27 * H], liner: [0.78 * W, 0.27 * H, 0.55] };
  }
  return portrait
    ? { hy: 0.4 * H, sun: [0.62 * W, 0.26 * H, 0.062 * H], ground: 0.93 * H, office: [0.62 * W, 0.78 * H, 0.48 * W], light: [0.12 * W, 0.4 * H], liner: [0.74 * W, 0.4 * H, 0.6] }
    : { hy: 0.58 * H, sun: [0.68 * W, 0.58 * H, 0.07 * H], ground: 0.93 * H, office: [0.8 * W, 0.8 * H, 0.27 * W], light: [0.08 * W, 0.58 * H], liner: [0.8 * W, 0.58 * H, 0.7] };
}

function pierAndOffice(pr, W, H, a, I, portrait, play) {
  const [ox, oy, ow] = a.office; // centre x, base (pier deck) y, width
  const oh = ow * 0.62;
  const x0 = ox - ow / 2;
  const roofTop = oy - oh * 1.55;
  return { x0, oh, roofTop };
}

export function paintHarbour(pr, W, H, { portrait = false, play = false } = {}) {
  const I = DAWN;
  const a = harbourAnchors(W, H, portrait, play);
  const { hy } = a;
  const [sx, sy, sr] = a.sun;
  const rnd = rng(11);
  const deckY = a.ground - 0.02 * H;
  const officeW = a.office[2];
  const ox = a.office[0];
  const oBase = deckY - 0.012 * H; // floor of the hut sits just above deck line
  const stilt = H * (play ? 0.08 : 0.1);
  const hutH = officeW * 0.5;
  const hutTop = oBase - stilt - hutH;
  const hutX = ox - officeW / 2;

  // Everything solid in front of the sky and sea is knocked out of the plates behind it, so inks never muddy.
  const [lx, ly] = a.light;
  const lh = H * (play ? 0.2 : 0.3);
  const lw = lh * 0.17;
  const tx = lx + W * 0.05;
  const roofPts = [hutX - officeW * 0.04, hutTop + hutH * 0.34, ox, hutTop - officeW * 0.02, hutX + officeW * 1.04, hutTop + hutH * 0.34, hutX + officeW * 0.97, hutTop + hutH * 0.34 + 10, ox, hutTop + 8, hutX + officeW * 0.03, hutTop + hutH * 0.34 + 10];
  const sil = (g, withSun = true) => {
    g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.fillStyle = '#000';
    if (withSun) { g.beginPath(); g.rect(0, 0, W, hy); g.clip(); g.beginPath(); g.arc(sx, sy, sr + 1, 0, Math.PI * 2); g.fill(); g.restore(); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; }
    g.beginPath(); poly(g, [lx - W * 0.1, hy + 6, lx - W * 0.04, ly - H * 0.045, lx + W * 0.03, ly - H * 0.06, lx + W * 0.1, ly - H * 0.02, lx + W * 0.18, hy + 6]); g.fill();
    g.beginPath(); poly(g, [tx - lw, ly - H * 0.04, tx - lw * 0.62, ly - lh, tx + lw * 0.62, ly - lh, tx + lw, ly - H * 0.04]); g.fill();
    g.fillRect(tx - lw * 0.8, ly - lh - 14, lw * 1.6, 12);
    g.beginPath(); poly(g, [tx - lw * 0.9, ly - lh - 14, tx, ly - lh - 30, tx + lw * 0.9, ly - lh - 14]); g.fill();
    g.beginPath(); rrect(g, hutX, hutTop + hutH * 0.34, officeW, hutH * 0.66, 3); g.fill();
    g.beginPath(); poly(g, roofPts); g.fill();
    g.fillRect(hutX + officeW * 0.78, hutTop - hutH * 0.05, officeW * 0.07, hutH * 0.32);
    g.fillRect(hutX - 14, oBase - 6, officeW + 28, 8);
    g.fillRect(0, deckY - 4, W, H);
    g.restore();
  };

  // ---- gold: halo, sunburst, sun, reflection, lamp, horn sign
  pr.plate(I.gold, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    glow(g, sx, sy, sr * 1.05, sr * 3.4, { cell: 6, angle: 0, max: 0.6, t0: 0.9 });
    g.restore();
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.fill(); g.restore();
    // reflection column under the sun: gold dashes shrinking with distance
    for (let y = hy + 5; y < deckY - 8;) {
      const t = (y - hy) / (deckY - hy);
      const w = (sr * 1.3 + t * sr * 2.6) * (0.35 + rnd() * 0.65);
      g.fillRect(sx - w / 2 + (rnd() - 0.5) * sr * 0.5, y, w, 2 + t * 3.5);
      y += 6 + t * 16;
    }
    sil(g, false);
    // lighthouse lamp
    g.beginPath(); g.arc(tx, ly - lh - 4, 7, 0, Math.PI * 2); g.fill();
    // horn sign on the post office
    g.beginPath(); g.arc(ox, hutTop - officeW * 0.1, officeW * 0.06, 0, Math.PI * 2); g.fill();
  });

  // ---- coral: sky glow rising from the horizon, roofs
  pr.plate(I.coral, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 75, max: 0.62, t: (x, y) => {
      const t = Math.max(0, Math.min(1, (y - hy * 0.1) / (hy * 0.9)));
      const near = 1 - Math.min(1, Math.hypot(x - sx, (y - sy) * 1.4) / (sr * 2.4));
      return Math.max(t ** 1.4, 0) * (1 - near * 0.85);
    } });
    g.restore();
    // a solid coral band hugging the horizon
    g.save(); g.beginPath(); g.rect(0, hy - H * 0.04, W, H * 0.04); g.clip();
    g.globalAlpha = 0.9; g.fillRect(0, hy - H * 0.04, W, H * 0.04); g.restore();
    sil(g);
    g.beginPath(); poly(g, roofPts); g.fill();
    // pier deck, warm
    g.globalAlpha = 0.55;
    g.fillRect(0, deckY, W, H - deckY);
  });

  // ---- ultramarine: top of sky, sea, hut dark side
  pr.plate(I.ultra, { wear: 0.06 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 45, max: 0.62, t: (x, y) => Math.max(0, 1 - y / (hy * 0.62)) ** 1.3 });
    g.restore();
    // sea: halftone fade from the horizon, solid below
    g.save(); g.beginPath(); g.rect(0, hy, W, H - hy); g.clip();
    halftone(g, [0, hy, W, (H - hy) * 0.3], { cell: 6, angle: 45, max: 0.62, t: (x, y) => 0.42 + 0.58 * Math.min(1, (y - hy) / ((H - hy) * 0.24)) });
    g.fillRect(0, hy + (H - hy) * 0.24, W, H);
    g.restore();
    // wave scallops, and the sun's reflection column left bare for the gold dashes
    g.save();
    g.beginPath(); g.rect(0, hy, W, H - hy); g.clip();
    scallops(g, 0, W, hy + 4, H, { seed: 5, r0: 7, r1: 34, width0: 1.4, width1: 3.6 });
    g.globalCompositeOperation = 'destination-out';
    g.beginPath();
    g.moveTo(sx - sr * 0.7, hy); g.lineTo(sx + sr * 0.7, hy); g.lineTo(sx + sr * 1.9, deckY); g.lineTo(sx - sr * 1.9, deckY); g.closePath();
    g.globalAlpha = 0.55; g.fill();
    g.restore();
    sil(g);
  });

  // ---- teal: far shore, rock, hut walls, liner funnel base
  pr.plate(I.teal, { wear: 0.05 }, (g) => {
    // rocky point under the lighthouse
    g.beginPath(); poly(g, [lx - W * 0.1, hy + 6, lx - W * 0.04, ly - H * 0.045, lx + W * 0.03, ly - H * 0.06, lx + W * 0.1, ly - H * 0.02, lx + W * 0.18, hy + 6]); g.fill();
    // hut walls
    g.beginPath(); rrect(g, hutX, hutTop + hutH * 0.34, officeW, hutH * 0.66, 3); g.fill();
    // stilts legs are navy; deck edge teal
  });

  // ---- navy: details, shadows, keylines
  pr.plate(I.navy, { wear: 0.07, key: true }, (g) => {
    // lighthouse tower stripes
    g.save();
    g.beginPath(); poly(g, [tx - lw, ly - H * 0.04, tx - lw * 0.62, ly - lh, tx + lw * 0.62, ly - lh, tx + lw, ly - H * 0.04]); g.clip();
    for (let i = 0; i < 6; i += 2) g.fillRect(tx - lw, ly - H * 0.04 - (lh - H * 0.04) * ((i + 1) / 6), lw * 2, (lh - H * 0.04) / 6);
    g.restore();
    g.beginPath(); rrect(g, tx - lw * 0.8, ly - lh - 14, lw * 1.6, 10, 2); g.fill();
    g.beginPath(); poly(g, [tx - lw * 0.9, ly - lh - 14, tx, ly - lh - 30, tx + lw * 0.9, ly - lh - 14]); g.fill();
    // rock shade plane
    g.globalAlpha = 0.35;
    g.beginPath(); poly(g, [lx + W * 0.03, ly - H * 0.06, lx + W * 0.1, ly - H * 0.02, lx + W * 0.18, hy + 6, lx + W * 0.06, hy + 6]); g.fill();
    g.globalAlpha = 1;

    // liner on the horizon
    const L = linerShapes(a.liner[0], a.liner[1], a.liner[2] * (W / 1024) * 0.8);
    g.beginPath(); poly(g, L.hull); g.fill();
    for (const [x, y, w, h] of L.decks) g.fillRect(x, y, w, 2.2);
    for (const [x, y, w, h] of L.funnels) g.fillRect(x, y + h - 4, w, 4);

    // stilts and pier
    g.fillStyle = NAVY;
    const nst = 5;
    for (let i = 0; i < nst; i += 1) g.fillRect(hutX + 8 + (officeW - 28) * (i / (nst - 1)), oBase - stilt, 8, stilt + (deckY - oBase) + 8);
    g.globalAlpha = 0.5;
    for (let i = 0; i < nst - 1; i += 1) { g.beginPath(); poly(g, [hutX + 14 + (officeW - 28) * (i / (nst - 1)), oBase - stilt * 0.9, hutX + 14 + (officeW - 28) * ((i + 1) / (nst - 1)), oBase - stilt * 0.3, hutX + 20 + (officeW - 28) * ((i + 1) / (nst - 1)), oBase - stilt * 0.3, hutX + 20 + (officeW - 28) * (i / (nst - 1)), oBase - stilt * 0.9]); g.fill(); }
    g.globalAlpha = 1;
    // platform under the hut
    g.fillRect(hutX - 14, oBase - 6, officeW + 28, 8);
    // hut shade plane (right third of the walls) and windows, door
    g.globalAlpha = 0.28;
    g.fillRect(hutX + officeW * 0.66, hutTop + hutH * 0.34, officeW * 0.34, hutH * 0.66);
    g.globalAlpha = 1;
    const wy = hutTop + hutH * 0.55;
    for (const wx of [hutX + officeW * 0.12, hutX + officeW * 0.74]) { g.beginPath(); rrect(g, wx, wy, officeW * 0.15, hutH * 0.28, 3); g.fill(); }
    g.beginPath(); rrect(g, ox - officeW * 0.08, wy - hutH * 0.02, officeW * 0.16, hutH * 0.46, 3); g.fill();
    // roof underside and ridge
    g.fillRect(hutX - officeW * 0.04, hutTop + hutH * 0.34 + 6, officeW * 1.08, 5);
    // chimney
    g.fillRect(hutX + officeW * 0.78, hutTop - hutH * 0.05, officeW * 0.07, hutH * 0.32);
    // horn sign: a little navy bell mouth
    g.beginPath(); g.arc(ox, hutTop - officeW * 0.1, officeW * 0.075, 0, Math.PI * 2); g.lineWidth = 3; g.stroke();

    // gulls
    gull(g, W * 0.32, H * (play ? 0.2 : 0.31), 1.2, 0.4);
    gull(g, W * 0.37, H * (play ? 0.23 : 0.35), 0.9, -0.2);
    gull(g, W * 0.56, H * (play ? 0.2 : 0.28), 1.0, 0.2);

    // pier deck: planks lines and edge
    g.fillRect(0, deckY + 2, W, 5);
    g.lineWidth = 2;
    for (let y = deckY + 18; y < H; y += 14 + (y - deckY) * 0.08) { g.fillRect(0, y, W, 2); }
    // cast shadow of hut on deck (flat, long: dawn)
    g.globalAlpha = 0.3;
    g.beginPath(); poly(g, [hutX + officeW * 0.1, deckY + 6, hutX + officeW * 1.15, deckY + 6, hutX + officeW * 1.4, deckY + 28, hutX + officeW * 0.3, deckY + 28]); g.fill();
    g.globalAlpha = 1;
  });

  // ---- soft white rays fanning from the sun
  pr.over(PAPER_WHITE, { wear: 0.02, off: [0, 0] }, (g) => {
    g.globalAlpha = 0.2;
    sunburst(g, sx, sy, sr * 1.25, Math.max(W, H) * 0.95, { wedges: 9, phase: 0.2, clipY: hy });
    g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1;
    g.beginPath(); g.arc(sx, sy, sr + 1, 0, Math.PI * 2); g.fill();
  });

  // ---- mist bands: paper halftone over the sea, source-over
  pr.over(PAPER, { wear: 0.02, off: [0, 0] }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    for (const [yy, hh, al] of [[hy - H * 0.02, H * 0.07, 0.62], [hy + (H - hy) * 0.16, H * 0.06, 0.5]]) {
      g.globalAlpha = al;
      halftone(g, [0, yy - hh, W, hh * 2], { cell: 6, angle: 15, max: 0.6, t: (x, y) => Math.max(0, 1 - Math.abs(y - yy) / hh) ** 1.2 * Math.min(1, Math.hypot(x - sx, (y - sy) * 0.6) / (sr * 1.6)) });
    }
    g.restore();
  });

  // ---- white highlights: paper white over the key: hut window lights, wave glints
  pr.over(PAPER_WHITE, { wear: 0.05 }, (g) => {
    const wy = hutTop + hutH * 0.55;
    for (const wx of [hutX + officeW * 0.12, hutX + officeW * 0.74]) g.fillRect(wx + officeW * 0.02, wy + hutH * 0.03, officeW * 0.04, hutH * 0.1);
  });

  return a;
}

/** Slow clouds are a separate layer so they can drift: returns canvases with their position. */
export function paintHarbourClouds(W, H, dpr, portrait, play) {
  const a = harbourAnchors(W, H, portrait, play);
  const mk = (cw, ch, seed, y, x) => {
    const pr = new Print(cw, ch, { dpr, paper: 'rgba(0,0,0,0)', seed });
    pr.g.clearRect(0, 0, pr.canvas.width, pr.canvas.height);
    pr.over(PAPER_WHITE, { wear: 0.03 }, (g) => { cloud(g, 4, 4, cw - 8); });
    pr.plate('#F2705C', { wear: 0.03, alpha: 0.5, off: [5, 8] }, (g) => { cloud(g, 4, 4, cw - 8); });
    return { canvas: pr.canvas, x, y, w: cw, h: ch, speed: seed % 2 ? 14 : 9 };
  };
  const w1 = Math.max(150, W * 0.22);
  const w2 = Math.max(120, W * 0.17);
  return [
    mk(w1, w1 * 0.26, 21, a.hy * (play ? 0.5 : 0.28), play ? W * 0.5 : W * 0.2),
    mk(w2, w2 * 0.26, 22, a.hy * (play ? 0.36 : 0.18), W * (play ? 0.7 : 0.6)),
  ];
}

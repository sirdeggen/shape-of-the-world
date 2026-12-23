/** Chapters 2 to 6: an Andean village, a prairie thunderhead, a noon coast, a lantern town at dusk, a night flight. */
import { Print, halftone, rampR, poly, rrect, rng, castShadow, PAPER, PAPER_WHITE, NAVY, mix } from '../paint.js';
import { sunburst, glow, scallops, cloud, mountain, snowcap, star, auroraRibbon, gull, lanternBody } from '../parts.js';

const place = (W, H, play, portrait) => ({
  hy: play ? (portrait ? 0.2 : 0.27) * H : (portrait ? 0.42 : 0.56) * H,
  sun: play ? [0.25 * W, (portrait ? 0.1 : 0.115) * H, (portrait ? 0.05 : 0.062) * H] : null,
  ground: 0.965 * H,
});

// ---------------------------------------------------------------- 2: Andes, late morning
export function andesAnchors(W, H, portrait, play) {
  const a = place(W, H, play, portrait);
  a.hy = play ? (portrait ? 0.24 : 0.3) * H : (portrait ? 0.4 : 0.5) * H;
  a.sun = play ? a.sun : (portrait ? [0.22 * W, 0.12 * H, 0.06 * H] : [0.24 * W, 0.17 * H, 0.075 * H]);
  return a;
}
export function paintAndes(pr, W, H, { portrait = false, play = false } = {}) {
  const I = { gold: '#F2B632', olive: '#9AAE35', verm: '#D9472B', ultra: '#2F55B5', navy: '#1B2A5C' };
  const a = andesAnchors(W, H, portrait, play);
  const [sx, sy, sr] = a.sun;
  const hy = a.hy;
  const rnd = rng(23);
  const ridge = (y0, amp, f, seed) => { const r = rng(seed); const ph = r() * 6; return (x) => y0 - amp * (0.55 + 0.45 * Math.sin(x * f + ph)) - amp * 0.35 * Math.abs(Math.sin(x * f * 2.3 + ph * 2)); };
  const far = ridge(hy, H * 0.1, 0.007, 3);
  const mid = ridge(hy + H * 0.09, H * 0.09, 0.0095, 9);
  const terraceTop = hy + H * 0.1;
  const village = portrait ? [0.62 * W, 0.62 * H, 0.3 * W] : play ? [0.72 * W, 0.6 * H, 0.2 * W] : [0.6 * W, 0.66 * H, 0.26 * W];
  const sil = (g) => { g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.beginPath(); g.arc(sx, sy, sr + 1, 0, 6.3); g.fill(); g.restore(); };
  pr.plate(I.gold, { wear: 0.05 }, (g) => {
    glow(g, sx, sy, sr * 1.1, sr * 3.4, { max: 0.6, t0: 0.9 });
    g.beginPath(); g.arc(sx, sy, sr, 0, 6.3); g.fill();
    // gold terraces (every other band)
    for (let i = 0, y = terraceTop; y < H; i += 1) {
      const bh = (H - terraceTop) * (0.085 + i * 0.012);
      if (i % 2 === 0) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 24) g.lineTo(x, y + Math.sin(x * 0.011 + i) * 7); g.lineTo(W, y + bh); g.lineTo(0, y + bh); g.closePath(); g.fill(); }
      y += bh;
    }
  });
  pr.plate(I.ultra, { wear: 0.06 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 45, max: 0.62, t: (x, y) => Math.max(0, 1 - y / (hy * 0.85)) ** 1.1 * Math.min(1, Math.max(0, Math.hypot(x - sx, y - sy) - sr * 1.6) / (sr * 2.4)) });
    g.restore();
    // mid ranges, solid ultramarine (lit side)
    g.beginPath(); g.moveTo(0, terraceTop); for (let x = 0; x <= W; x += 16) g.lineTo(x, mid(x)); g.lineTo(W, terraceTop); g.closePath(); g.fill();
    sil(g);
  });
  pr.plate(I.olive, { wear: 0.05 }, (g) => {
    for (let i = 0, y = terraceTop; y < H; i += 1) {
      const bh = (H - terraceTop) * (0.085 + i * 0.012);
      if (i % 2 === 1) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 24) g.lineTo(x, y + Math.sin(x * 0.011 + i) * 7); g.lineTo(W, y + bh); g.lineTo(0, y + bh); g.closePath(); g.fill(); }
      y += bh;
    }
  });
  pr.plate(I.verm, { wear: 0.05 }, (g) => {
    // red roofs / doors of the village, and the woven border
    const [vx, vy, vw] = village;
    for (let i = 0; i < 7; i += 1) { const hx = vx - vw / 2 + (i / 6) * vw; const hh = vw * (0.1 + (i % 3) * 0.02); g.fillRect(hx - vw * 0.04, vy - hh - vw * 0.02, vw * 0.1, vw * 0.02); }
    const by = H * 0.955;
    for (let x = 0; x < W; x += 36) { g.beginPath(); poly(g, [x, by + 22, x + 18, by + 2, x + 36, by + 22]); g.fill(); }
  });
  pr.plate(I.navy, { wear: 0.07, key: true }, (g) => {
    // far snow range in halftone navy, with white caps drawn later
    g.save(); g.globalAlpha = 0.5;
    halftone(g, [0, hy - H * 0.14, W, H * 0.16], { cell: 5, angle: 45, max: 0.6, t: (x, y) => (y > far(x) && y < hy + 8 ? 0.9 : 0) });
    g.restore();
    // shade polygons: mid range dark side
    g.globalAlpha = 0.35;
    for (let x = 0; x < W; x += 130) { const px = x + 60; g.beginPath(); poly(g, [px, mid(px) - 6, px + 70, mid(px + 70) + 30, px + 16, mid(px + 16) + 30]); g.fill(); }
    g.globalAlpha = 1;
    // village cubes with flat shadows
    const [vx, vy, vw] = village;
    for (let i = 0; i < 7; i += 1) {
      const hx = vx - vw / 2 + (i / 6) * vw;
      const hh = vw * (0.1 + (i % 3) * 0.02);
      g.globalAlpha = 0.3; g.fillRect(hx - vw * 0.03, vy, vw * 0.12, vw * 0.022);
      g.globalAlpha = 1; g.fillRect(hx - vw * 0.02, vy - hh * 0.3, vw * 0.03, vw * 0.03);
    }
    // terrace shadow strips under each lower edge
    for (let i = 0, y = terraceTop; y < H; i += 1) { const bh = (H - terraceTop) * (0.085 + i * 0.012); g.globalAlpha = 0.4; g.fillRect(0, y + bh - 4, W, 4); y += bh; }
    g.globalAlpha = 1;
    g.fillRect(0, H * 0.955 + 22, W, H * 0.05);
  });
  pr.over(PAPER_WHITE, { wear: 0.05 }, (g) => {
    g.save(); g.globalAlpha = 0.2; sunburst(g, sx, sy, sr * 1.3, Math.max(W, H) * 0.8, { wedges: 9, phase: 0.1, clipY: hy }); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = 1; g.beginPath(); g.arc(sx, sy, sr + 1, 0, 6.3); g.fill(); g.restore();
    // snowcaps and cube walls
    for (let x = W * 0.05; x < W; x += 150) { const px = x + 40; const py = far(px); g.beginPath(); poly(g, snowcap([px, py], 80, hy - py, 0.3)); g.fill(); }
    const [vx, vy, vw] = village;
    for (let i = 0; i < 7; i += 1) { const hx = vx - vw / 2 + (i / 6) * vw; const hh = vw * (0.1 + (i % 3) * 0.02); g.fillStyle = i % 2 ? PAPER_WHITE : '#F6EACB'; g.fillRect(hx - vw * 0.04, vy - hh, vw * 0.1, hh); g.fillStyle = '#1B2A5C'; g.fillRect(hx - vw * 0.01, vy - hh * 0.55, vw * 0.03, hh * 0.55); }
    if (!play) for (let i = 0; i < 3; i += 1) { const lx = W * (0.1 + i * 0.07); const ly = H * 0.86; g.fillStyle = '#F6EACB'; g.beginPath(); g.ellipse(lx, ly, 26, 14, 0, 0, 6.3); g.fill(); g.fillRect(lx + 10, ly - 38, 10, 34); g.beginPath(); g.ellipse(lx + 18, ly - 40, 12, 8, 0, 0, 6.3); g.fill(); }
  });
  return a;
}

// ---------------------------------------------------------------- 3: prairie under a thunderhead
export function prairieAnchors(W, H, portrait, play) {
  const a = place(W, H, play, portrait);
  a.hy = play ? (portrait ? 0.25 : 0.3) * H : (portrait ? 0.48 : 0.58) * H;
  a.sun = play ? [0.88 * W, (portrait ? 0.13 : 0.12) * H, (portrait ? 0.045 : 0.055) * H] : (portrait ? [0.88 * W, 0.36 * H, 0.06 * H] : [0.86 * W, 0.5 * H, 0.07 * H]);
  return a;
}
export function paintPrairie(pr, W, H, { portrait = false, play = false } = {}) {
  const I = { wheat: '#EDB233', green: '#2F8F78', rust: '#BF4B2A', storm: '#5E7FB8', plum: '#3A2F63' };
  const a = prairieAnchors(W, H, portrait, play);
  const [sx, sy, sr] = a.sun;
  const hy = a.hy;
  const rnd = rng(29);
  const blob = (g, cx, cy, w, h) => { g.beginPath(); g.ellipse(cx, cy, w / 2, h / 2, 0, 0, 6.3); g.fill(); };
  /**
   * A thunderhead as a poster draws it: a stack of round heaps, each lit from the right by the low sun. Per heap there is a
   * mid-blue body, a lit cream lens (the heap shifted up and right, inside itself) and a navy crescent on its lower left.
   * The underside is one flat rounded base. Heaps are listed back to front.
   */
  const heapsOf = (cx, base, w, h) => {
    const R = Math.min(w, h * 1.7);
    return [[0, 0.7, 0.15], [-0.2, 0.55, 0.17], [0.2, 0.52, 0.15], [-0.31, 0.32, 0.17], [0.32, 0.3, 0.16], [0, 0.42, 0.2], [-0.15, 0.14, 0.17], [0.16, 0.14, 0.18], [0.4, 0.1, 0.12], [-0.42, 0.1, 0.12]]
      .map(([dx, dy, dr]) => ({ x: cx + dx * w, y: base - dy * h, r: dr * R }));
  };
  const trace = (g, c, k = 0, dx = 0, dy = 0) => { g.moveTo(c.x + dx * c.r * k + c.r, c.y + dy * c.r * k); g.arc(c.x + dx * c.r * k, c.y + dy * c.r * k, c.r, 0, 6.3); };
  const belowBase = (g, cx, base, w, h) => { g.beginPath(); g.rect(0, 0, W, base); g.ellipse(cx, base, w * 0.5, h * 0.045, 0, 0, 3.15); g.clip(); };
  const stack = (g, cx, base, w, h, kind) => {
    const hs = heapsOf(cx, base, w, h);
    g.save();
    belowBase(g, cx, base, w, h);
    for (const c of hs) {
      if (kind === 'body') { g.beginPath(); trace(g, c); g.fill(); continue; }
      // a later (nearer) heap hides what an earlier one drew under it
      g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); trace(g, c); g.fill(); g.restore();
      g.save(); g.beginPath(); trace(g, c); g.clip();
      g.beginPath();
      if (kind === 'shadow') { g.rect(c.x - c.r - 2, c.y - c.r - 2, c.r * 2 + 4, c.r * 2 + 4); trace(g, c, 0.2, 1, -1); g.fill('evenodd'); } else { g.arc(c.x + c.r * 0.34, c.y - c.r * 0.34, c.r * 0.52, 0, 6.3); g.fill(); }
      g.restore();
    }
    g.restore();
  };
  const cloudTop = play ? H * 0.02 : H * 0.05;
  pr.plate(I.wheat, { wear: 0.05 }, (g) => {
    glow(g, sx, sy, sr * 1.1, sr * 3.2, { max: 0.6, t0: 0.85 });
    g.beginPath(); g.arc(sx, sy, sr, 0, 6.3); g.fill();
    // wheat field: stripes
    for (let y = hy; y < H; y += 12 + (y - hy) * 0.05) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 30) g.lineTo(x, y + Math.sin(x * 0.02 + y * 0.03) * 5); g.lineTo(W, y + 8 + (y - hy) * 0.03); g.lineTo(0, y + 8 + (y - hy) * 0.03); g.closePath(); g.fill(); }
  });
  const cx0 = play ? W * 0.42 : portrait ? W * 0.45 : W * 0.4;
  const cbase = hy - H * 0.01;
  const ch = (hy - cloudTop) * (play ? 0.95 : 0.9);
  const cw = W * (play ? 0.62 : portrait ? 0.86 : 0.62);
  pr.plate(I.storm, { wear: 0.06 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy + 4); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 45, max: 0.6, t: (x, y) => 0.16 + 0.34 * Math.max(0, 1 - y / hy) });
    stack(g, cx0, cbase, cw, ch, 'body');
    g.restore();
  });
  pr.plate(I.plum, { wear: 0.06 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    // the navy crescents of the heaps and, under them, the storm's one flat dark base
    stack(g, cx0, cbase, cw, ch, 'shadow');
    g.globalAlpha = 0.95;
    g.beginPath(); g.ellipse(cx0, cbase - H * 0.012, cw * 0.47, H * 0.036, 0, 0, 6.3); g.fill();
    // rain falling from the base, slanted, in thin plum strokes
    g.strokeStyle = I.plum; g.lineWidth = 2.6; g.globalAlpha = 0.55;
    for (let x = cx0 - cw * 0.4; x < cx0 + cw * 0.1; x += 15) { const len = H * (0.05 + ((x * 7) % 19) / 19 * 0.07); g.beginPath(); g.moveTo(x, cbase + 4); g.lineTo(x - len * 0.35, cbase + 4 + len); g.stroke(); }
    g.globalAlpha = 1;
    halftone(g, [0, cloudTop, W * 0.45, hy - cloudTop], { cell: 5, angle: 70, max: 0.45, t: (x, y) => (y > cbase - H * 0.1 ? 0.75 : 0) * Math.max(0, 1 - Math.abs(x - cx0 + cw * 0.4) / (cw * 0.7)) });
    g.restore();
  });
  pr.plate(I.green, { wear: 0.05 }, (g) => { g.beginPath(); g.moveTo(0, hy + (H - hy) * 0.5); for (let x = 0; x <= W * 0.62; x += 30) g.lineTo(x, hy + (H - hy) * (0.44 + 0.05 * Math.sin(x * 0.012))); g.lineTo(W * 0.62, hy + (H - hy) * 0.7); g.lineTo(W * 0.4, H); g.lineTo(0, H); g.closePath(); g.globalAlpha = 0.9; g.fill(); });
  pr.plate(I.rust, { wear: 0.05 }, (g) => {
    const bx = play ? W * 0.55 : W * 0.34; const by = hy + (H - hy) * 0.28;
    g.fillRect(bx, by - H * 0.07, W * 0.09, H * 0.07); g.beginPath(); poly(g, [bx - 6, by - H * 0.07, bx + W * 0.045, by - H * 0.115, bx + W * 0.096, by - H * 0.07]); g.fill();
  });
  pr.plate(I.plum, { wear: 0.07, key: true }, (g) => {
    const bx = play ? W * 0.55 : W * 0.34; const by = hy + (H - hy) * 0.28;
    g.fillRect(bx + W * 0.03, by - H * 0.04, W * 0.03, H * 0.04);
    // windmill and fence
    const wx = play ? W * 0.8 : W * 0.78; const wy = hy + (H - hy) * 0.25;
    g.lineWidth = 3; g.strokeStyle = I.plum; g.beginPath(); g.moveTo(wx - 14, wy); g.lineTo(wx, wy - H * 0.14); g.lineTo(wx + 14, wy); g.moveTo(wx - 8, wy - H * 0.05); g.lineTo(wx + 8, wy - H * 0.05); g.stroke();
    g.beginPath(); g.arc(wx, wy - H * 0.14, 5, 0, 6.3); g.fill();
    for (let i = 0; i < 8; i += 1) { const aa = i * 0.785 + 0.2; g.beginPath(); g.moveTo(wx, wy - H * 0.14); g.lineTo(wx + Math.cos(aa) * 26, wy - H * 0.14 + Math.sin(aa) * 26); g.lineWidth = 2.5; g.stroke(); }
    g.globalAlpha = 0.3; g.beginPath(); poly(g, [bx, by + 4, bx + W * 0.1, by + 4, bx + W * 0.2, by + 26, bx + W * 0.08, by + 26]); g.fill(); g.globalAlpha = 1;
    for (let x = 10; x < W; x += W * 0.09) g.fillRect(x, H * 0.9, 6, H * 0.08);
    g.fillRect(0, H * 0.925, W, 4);
    // a silent far lightning bolt
    g.strokeStyle = '#EDB233'; g.lineWidth = 3;
  });
  pr.over(PAPER_WHITE, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    // the lit lens of every heap, facing the low sun on the right
    stack(g, cx0, cbase, cw, ch, 'lit');
    g.restore();
  });
  return a;
}

// ---------------------------------------------------------------- 4: a coast at noon
export function coastAnchors(W, H, portrait, play) {
  const a = place(W, H, play, portrait);
  a.hy = play ? (portrait ? 0.22 : 0.28) * H : (portrait ? 0.38 : 0.52) * H;
  a.sun = play ? a.sun : (portrait ? [0.74 * W, 0.17 * H, 0.085 * H] : [0.855 * W, 0.22 * H, 0.1 * H]);
  return a;
}
export function paintCoast(pr, W, H, { portrait = false, play = false } = {}) {
  const I = { sun: '#FFD23F', orange: '#F57C1F', coral: '#E64E67', turq: '#14A3A8', navy: '#0F2A4D' };
  const a = coastAnchors(W, H, portrait, play);
  const [sx, sy, sr] = a.sun;
  const hy = a.hy;
  const rnd = rng(31);
  const deck = H * 0.93;
  pr.plate(I.sun, { wear: 0.05 }, (g) => {
    // the whole sky is a flat wash of sun-yellow, the sun a big solid disc in it
    g.save(); g.globalAlpha = 0.32; g.fillRect(0, 0, W, hy); g.restore();
    g.beginPath(); g.arc(sx, sy, sr, 0, 6.3); g.fill();
    // market walls are paper; sun glints on the water
    for (let i = 0; i < 40; i += 1) { const x = rnd() * W; const y = hy + 10 + rnd() * (deck - hy - 20); g.fillRect(x, y, 10 + rnd() * 22, 2.4); }
  });
  pr.plate(I.orange, { wear: 0.05 }, (g) => {
    // sun rays, no halo (noon is flat)
    sunburst(g, sx, sy, sr * 1.2, sr * 1.9, { wedges: 14, phase: 0 });
    // a flat band of warm sky along the horizon
    g.save(); g.globalAlpha = 0.5; g.fillRect(0, hy - H * 0.09, W, H * 0.09); g.restore();
    const mx = portrait ? W * 0.1 : W * 0.08; const my = hy + (deck - hy) * 0.1;
    // market roofs on the left shore
    for (let i = 0; i < 3; i += 1) { g.beginPath(); poly(g, [mx + i * 120 - 10, my, mx + i * 120 + 50, my - 36, mx + i * 120 + 110, my]); g.fill(); }
    // awning stripes at the bottom
    for (let x = 0; x < W; x += 56) g.fillRect(x, deck, 28, H - deck);
  });
  pr.plate(I.turq, { wear: 0.06 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 45, max: 0.55, t: (x, y) => 0.1 + 0.12 * (1 - y / hy) * Math.min(1, Math.hypot(x - sx, y - sy) / (sr * 2)) });
    g.restore();
    g.save(); g.beginPath(); g.rect(0, hy, W, deck - hy); g.clip();
    g.fillRect(0, hy, W, deck);
    scallops(g, 0, W, hy + 3, deck, { seed: 12, r0: 8, r1: 34, width0: 1.6, width1: 4 });
    g.restore();
  });
  pr.plate(I.coral, { wear: 0.05 }, (g) => { const mx = portrait ? W * 0.1 : W * 0.08; const my = hy + (deck - hy) * 0.1; g.globalAlpha = 0.9; for (let i = 0; i < 3; i += 1) g.fillRect(mx + i * 120 + 6, my - 4, 8, 8); g.fillRect(0, deck - 5, W, 5); });
  pr.plate(I.navy, { wear: 0.07, key: true }, (g) => {
    // dhow with two triangular sails, palms, market doors
    const dx = play ? W * 0.62 : portrait ? W * 0.66 : W * 0.7; const dy = hy + (deck - hy) * 0.2;
    g.beginPath(); poly(g, [dx - 70, dy, dx + 80, dy, dx + 56, dy + 20, dx - 54, dy + 20]); g.fill();
    g.fillRect(dx - 2, dy - 100, 4, 100);
    g.globalAlpha = 0.2; g.beginPath(); poly(g, [dx - 60, dy + 22, dx + 90, dy + 22, dx + 120, dy + 36, dx - 30, dy + 36]); g.fill(); g.globalAlpha = 1;
    const mx = portrait ? W * 0.1 : W * 0.08; const my = hy + (deck - hy) * 0.1;
    for (let i = 0; i < 3; i += 1) { g.fillRect(mx + i * 120 + 18, my + 10, 18, 30); }
    for (const px of [W * 0.02, W * 0.2]) { g.lineWidth = 5; g.strokeStyle = I.navy; g.beginPath(); g.moveTo(px, my + 60); g.quadraticCurveTo(px + 12, my - 20, px + 22, my - 60); g.stroke(); for (const k of [-1, 1]) for (let j = 0; j < 3; j += 1) { g.beginPath(); g.moveTo(px + 22, my - 60); g.quadraticCurveTo(px + 22 + k * 40, my - 90 + j * 14, px + 22 + k * 70, my - 60 + j * 26); g.lineWidth = 4; g.stroke(); } }
    g.fillRect(0, deck + 12, W, 4);
    // one big palm leaning over the shore, as bold as the sun (the chapter table; the play screens keep their band clear)
    if (!play) {
      const bx = W * (portrait ? 0.1 : 0.14); const by = hy + (deck - hy) * 0.55; const tx = bx + W * 0.07; const ty = hy - H * (portrait ? 0.2 : 0.3);
      g.strokeStyle = I.navy; g.lineWidth = H * 0.022; g.lineCap = 'round';
      g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx - W * 0.03, (by + ty) / 2, tx, ty); g.stroke();
      g.lineWidth = H * 0.012;
      const fr = H * (portrait ? 0.15 : 0.19);
      for (const [ang, len] of [[-2.9, 1], [-2.45, 1.05], [-1.95, 0.9], [-1.2, 0.9], [-0.7, 1.05], [-0.25, 1], [0.35, 0.7], [2.8, 0.7]]) {
        g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(ang) * fr * 0.6 * len, ty + Math.sin(ang) * fr * 0.6 * len - fr * 0.25, tx + Math.cos(ang) * fr * len, ty + Math.sin(ang) * fr * len + fr * 0.25); g.stroke();
      }
    }
    // heat shimmer lines are DOM-free here: three short wavy strokes over the water
    g.lineWidth = 2.2; for (let i = 0; i < 3; i += 1) { g.beginPath(); g.moveTo(W * 0.25, hy - 14 - i * 8); for (let x = W * 0.25; x < W * 0.55; x += 14) g.lineTo(x, hy - 14 - i * 8 + Math.sin(x * 0.2) * 2.4); g.stroke(); }
  });
  pr.over(PAPER_WHITE, { wear: 0.05 }, (g) => {
    const dx = play ? W * 0.62 : portrait ? W * 0.66 : W * 0.7; const dy = hy + (deck - hy) * 0.2;
    g.beginPath(); poly(g, [dx + 6, dy - 98, dx + 6, dy - 6, dx + 72, dy - 10]); g.fill();
    g.beginPath(); poly(g, [dx - 6, dy - 80, dx - 6, dy - 6, dx - 56, dy - 10]); g.fill();
    const mx = portrait ? W * 0.1 : W * 0.08; const my = hy + (deck - hy) * 0.1;
    for (let i = 0; i < 3; i += 1) g.fillRect(mx + i * 120, my, 100, 46);
    g.fillStyle = I.navy; for (let i = 0; i < 3; i += 1) g.fillRect(mx + i * 120 + 18, my + 10, 18, 36);
    for (let x = 0; x < W; x += 56) g.fillRect(x + 28, deck, 28, H - deck);
    g.globalAlpha = 0.9; g.fillStyle = PAPER_WHITE;
    // white wave crests
    for (let i = 0; i < 10; i += 1) { g.beginPath(); g.ellipse(W * (0.1 + rnd() * 0.8), hy + (deck - hy) * (0.2 + rnd() * 0.7), 18, 3.4, 0, 0, 6.3); g.fill(); }
  });
  return a;
}

// ---------------------------------------------------------------- 5: a lantern town at dusk
export function duskAnchors(W, H, portrait, play) {
  const a = place(W, H, play, portrait);
  a.hy = play ? (portrait ? 0.22 : 0.3) * H : (portrait ? 0.46 : 0.5) * H;
  a.sun = play ? [0.25 * W, (portrait ? 0.13 : 0.15) * H, (portrait ? 0.05 : 0.062) * H] : (portrait ? [0.7 * W, 0.46 * H, 0.07 * H] : [0.72 * W, 0.5 * H, 0.085 * H]);
  return a;
}
export function paintDusk(pr, W, H, { portrait = false, play = false } = {}) {
  const I = { amber: '#F7A823', mag: '#D13F7A', teal: '#1E7F86', plum: '#3E1F4E' };
  const a = duskAnchors(W, H, portrait, play);
  const [sx, sy, sr] = a.sun;
  const hy = a.hy;
  const rnd = rng(37);
  const hillY = (x) => hy + (play ? 0.02 : 0.03) * H - Math.sin(x * 0.006 + 1) * H * 0.05 - Math.sin(x * 0.017) * H * 0.012;
  const strings = portrait ? 3 : 4;
  const lanternsAt = [];
  for (let s = 0; s < strings; s += 1) { const y0 = H * (play ? 0.08 : 0.1) + s * H * (play ? 0.035 : 0.075); const n = 16; for (let i = 0; i < n; i += 1) { const t = (i + 0.5) / n; lanternsAt.push([W * t, y0 + Math.sin(t * Math.PI) * H * 0.06, 6 + s * 1.5]); } }
  pr.plate(I.amber, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy + H * 0.05); g.clip();
    halftone(g, [0, 0, W, hy + H * 0.05], { cell: 6, angle: 0, max: 0.62, t: (x, y) => Math.max(0, (y - hy * 0.45) / (hy * 0.7)) ** 1.1 });
    g.restore();
    g.beginPath(); g.arc(sx, sy, sr, 0, 6.3); g.fill();
    for (const [x, y, r] of lanternsAt) lanternBody(g, x, y, r * 1.5);
    // lit windows
    for (let i = 0; i < 26; i += 1) { const x = rnd() * W; const y = hillY(x) + 14 + rnd() * H * 0.12; g.fillRect(x, y, 7, 9); }
  });
  pr.plate(I.mag, { wear: 0.05 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy + H * 0.06); g.clip();
    halftone(g, [0, 0, W, hy + H * 0.06], { cell: 6, angle: 75, max: 0.6, t: (x, y) => Math.max(0, 1 - Math.abs(y - hy * 0.7) / (hy * 0.55)) * 0.9 * Math.min(1, Math.hypot(x - sx, y - sy) / (sr * 2)) });
    g.restore();
    for (const [x, y, r] of lanternsAt) halftone(g, [x - r * 3, y - r * 3, r * 6, r * 6], { cell: 4, max: 0.55, t: rampR(x, y, r, r * 2.6, 0.85, 0) });
  });
  // the town: rows of houses climbing the hill; walls stay paper-warm, roofs teal and plum
  const rows = [[0.0, 0.05], [0.07, 0.04], [0.14, 0.035]];
  const houses = [];
  rows.forEach(([dy, hs], r) => { for (let x = -20; x < W; x += 54 + rnd() * 30) { const w = 46 + rnd() * 26; const h = H * (hs + rnd() * 0.03); houses.push({ x, w, h, y: hillY(x) + H * dy + H * 0.025, r }); } });
  houses.sort((p, q) => p.y - q.y);
  const square = H * (play ? 0.9 : 0.8);
  pr.plate(I.plum, { wear: 0.06 }, (g) => {
    g.save(); g.beginPath(); g.rect(0, 0, W, hy + H * 0.1); g.clip();
    halftone(g, [0, 0, W, hy], { cell: 6, angle: 45, max: 0.62, t: (x, y) => Math.max(0, 1 - y / (hy * 0.62)) ** 1.1 });
    g.restore();
    // the hillside behind the houses: plum halftone
    g.save(); g.beginPath(); g.moveTo(0, square); g.lineTo(0, hillY(0)); for (let x = 0; x <= W; x += 14) g.lineTo(x, hillY(x)); g.lineTo(W, square); g.closePath(); g.clip();
    halftone(g, [0, hy - H * 0.1, W, H], { cell: 5, angle: 45, max: 0.55, t: (x, y) => 0.9 });
    g.restore();
    // houses: dark side walls and roofs
    for (const h of houses) { g.fillRect(h.x + h.w * 0.62, h.y, h.w * 0.38, h.h); }
    // cobbled square
    g.fillRect(0, square, W, 5);
    for (let y = square + 24, k = 0; y < H; y += 26, k += 1) for (let x = (k % 2) * 17; x < W; x += 34) g.fillRect(x, y, 22, 2.4);
  });
  pr.plate(I.teal, { wear: 0.05 }, (g) => {
    for (const h of houses) { g.beginPath(); poly(g, [h.x - 5, h.y, h.x + h.w / 2, h.y - h.w * 0.34, h.x + h.w + 5, h.y]); g.fill(); }
    g.globalAlpha = 0.45; g.fillRect(0, square + 5, W, H - square);
  });
  pr.over('#F7C9A0', { wear: 0.04 }, (g) => { for (const h of houses) { g.fillRect(h.x, h.y, h.w * 0.64, h.h); } });
  pr.plate(I.amber, { wear: 0.05 }, (g) => { for (const h of houses) { g.fillRect(h.x + h.w * 0.14, h.y + h.h * 0.3, 8, 10); g.fillRect(h.x + h.w * 0.4, h.y + h.h * 0.3, 8, 10); } });
  pr.plate(I.plum, { wear: 0.07, key: true }, (g) => {
    for (const [x, y, r] of lanternsAt) g.fillRect(x - 2, y - r * 1.5 - 4, 4, 4);
    g.lineWidth = 1.6; g.strokeStyle = I.plum;
    for (let s = 0; s < strings; s += 1) { const y0 = H * (play ? 0.08 : 0.1) + s * H * (play ? 0.035 : 0.075); g.beginPath(); g.moveTo(0, y0); for (let t = 0; t <= 1.001; t += 0.05) g.lineTo(W * t, y0 + Math.sin(t * Math.PI) * H * 0.06); g.stroke(); }
    for (const h of houses) { g.fillRect(h.x + h.w * 0.26, h.y + h.h * 0.55, 10, h.h * 0.45); }
  });
  return a;
}

// ---------------------------------------------------------------- 6: night flight
export function nightAnchors(W, H, portrait, play) {
  const a = place(W, H, play, portrait);
  a.hy = play ? (portrait ? 0.3 : 0.32) * H : (portrait ? 0.62 : 0.66) * H;
  a.sun = play ? [0.25 * W, (portrait ? 0.12 : 0.13) * H, (portrait ? 0.05 : 0.06) * H] : (portrait ? [0.76 * W, 0.12 * H, 0.07 * H] : [0.78 * W, 0.2 * H, 0.09 * H]);
  return a;
}
export function paintNight(pr, W, H, { portrait = false, play = false } = {}) {
  const I = { star: '#F6D35C', mint: '#5FE3B3', violet: '#7A4FD0', ultra: '#2A3FA0', mid: '#0B1736' };
  const a = nightAnchors(W, H, portrait, play);
  const [mx, my, mr] = a.sun;
  const hy = a.hy;
  const rnd = rng(41);
  const stars = Array.from({ length: 70 }, (_, i) => [rnd() * W, rnd() * hy * 0.92, [6, 10, 16][i % 3] * (0.8 + rnd() * 0.5)]).filter(([x, y]) => Math.hypot(x - mx, y - my) > mr * 2.2);
  const ribbons = [[0.13, 0.05, 0.4, 0.075], [0.21, 0.04, 1.6, 0.06], [0.28, 0.035, 2.8, 0.05]].map(([yy, amp, ph, hh]) => [H * yy * (play ? 0.72 : 1), H * amp, H * hh * (play ? 0.72 : 1), ph]);
  const rib = (g, k = 1) => ribbons.forEach(([y, amp, hh, ph]) => auroraRibbon(g, 0, W, y, amp, hh * k, { phase: ph, stripe: 3, gap: 3 }));
  // midnight: solid sky that fades to dots at the horizon; aurora, stars and the moon are knocked out of it
  pr.plate(I.mid, { wear: 0.05 }, (g) => {
    g.fillRect(0, 0, W, hy * 0.45);
    halftone(g, [0, hy * 0.4, W, hy * 0.62], { cell: 6, angle: 45, max: 0.62, t: (x, y) => Math.max(0, 1 - (y - hy * 0.45) / (hy * 0.55)) });
    g.fillRect(0, H * 0.955, W, H * 0.05);
    g.save(); g.globalCompositeOperation = 'destination-out';
    rib(g, 1);
    for (const [x, y, r] of stars) star(g, x, y, r);
    g.beginPath(); g.arc(mx, my, mr * 1.35, 0, 6.3); g.fill();
    g.restore();
  });
  pr.plate(I.ultra, { wear: 0.06 }, (g) => {
    halftone(g, [0, hy * 0.35, W, hy * 0.7], { cell: 6, angle: 75, max: 0.62, t: (x, y) => Math.max(0, (y - hy * 0.4) / (hy * 0.6)) ** 1.1 });
    // the sea of cloud tops
    g.fillRect(0, hy, W, H - hy);
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    for (let y = hy + 16, k = 0; y < H * 0.95; y += 34 + (y - hy) * 0.07, k += 1) for (let x = ((k * 53) % 110) - 60; x < W; x += 110 + ((y * 3) % 50)) { g.beginPath(); rrect(g, x, y, 68 + ((x * 5) % 56), 11, 5.5); g.fill(); }
    g.restore();
  });
  pr.plate(I.violet, { wear: 0.05 }, (g) => { rib(g, 1); });
  pr.plate(I.mint, { wear: 0.05 }, (g) => { ribbons.forEach(([y, amp, hh, ph]) => auroraRibbon(g, 0, W, y + hh * 0.05, amp, hh * 0.42, { phase: ph, stripe: 3, gap: 3 })); });
  pr.plate(I.star, { wear: 0.04 }, (g) => {
    for (const [x, y, r] of stars) star(g, x, y, r);
    glow(g, mx, my, mr * 1.1, mr * 2.6, { max: 0.5, t0: 0.9 });
    for (let y = hy + 6; y < H * 0.93;) { const t = (y - hy) / (H - hy); const w = (mr * 0.5 + t * mr * 1.8) * (0.4 + rnd() * 0.6); g.fillRect(mx - w / 2 + (rnd() - 0.5) * 16, y, w, 2 + t * 3); y += 9 + t * 14; }
  });
  pr.over(PAPER_WHITE, { wear: 0.04 }, (g) => { g.beginPath(); g.arc(mx, my, mr, 0, 6.3); g.fill(); g.fillStyle = '#E7D3A6'; g.beginPath(); g.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.18, 0, 6.3); g.arc(mx + mr * 0.35, my + mr * 0.3, mr * 0.12, 0, 6.3); g.fill(); });
  return a;
}

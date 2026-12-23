/**
 * Pin names on a turning globe. Pins that would land on each other are pushed apart, and each name takes the first free spot
 * round its pin, so no two names touch each other, no name lies on another pin, and none runs into the "Turn the globe" cue
 * or out of the board, whatever the globe's rotation. Pure geometry (px), so a test can sweep every rotation.
 */

const box = (x, y, w, h) => ({ l: x, t: y, r: x + w, b: y + h });
const overlap = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

/** items: [{ x, y, fixed }]. Returns the same items with px, py (where each pin is drawn); `bounds` keeps pin centres on the board. */
export function spreadPins(items, { min = 80, bounds = null } = {}) {
  const out = items.map((i) => ({ ...i, px: i.x, py: i.y }));
  for (let pass = 0; pass < 8; pass += 1) {
    for (let i = 0; i < out.length; i += 1) {
      for (let j = i + 1; j < out.length; j += 1) {
        const a = out[i]; const b = out[j];
        const dx = b.px - a.px; const dy = b.py - a.py;
        const d = Math.hypot(dx, dy) || 0.01;
        if (d >= min) continue;
        const k = min - d;
        const ux = dx / d || 1; const uy = dy / d;
        if (a.fixed) { b.px += ux * k; b.py += uy * k; } else if (b.fixed) { a.px -= ux * k; a.py -= uy * k; } else { a.px -= (ux * k) / 2; a.py -= (uy * k) / 2; b.px += (ux * k) / 2; b.py += (uy * k) / 2; }
      }
    }
    if (bounds) for (const o of out) { if (o.fixed) continue; o.px = Math.max(bounds.l, Math.min(bounds.r, o.px)); o.py = Math.max(bounds.t, Math.min(bounds.b, o.py)); }
  }
  return out;
}

/**
 * pins: [{ px, py, r, w, h }] (pin centre, pin radius, name size). Returns [{ dx, dy, clash }]: the name's top-left corner
 * relative to its pin's centre; `clash` is 0 when the spot is entirely free.
 */
export function placeLabels(pins, { bounds, keepout = [], gap = 4, rings = 2 } = {}) {
  const discs = pins.map((p) => box(p.px - p.r, p.py - p.r, p.r * 2, p.r * 2));
  const placed = [];
  return pins.map((p, n) => {
    const { r, w, h } = p;
    // round the pin: below, above, right, left first, then every 22.5 degrees, then one ring further out
    const spots = [];
    for (const ring of rings > 1 ? [0, h + gap] : [0]) {
      for (const deg of [90, 270, 0, 180, 45, 135, 315, 225, 67.5, 112.5, 247.5, 292.5, 22.5, 157.5, 337.5, 202.5]) {
        const t = (deg * Math.PI) / 180;
        const d = r + gap + ring;
        spots.push([Math.cos(t) * d + (Math.cos(t) - 1) * (w / 2), Math.sin(t) * d + (Math.sin(t) - 1) * (h / 2)]);
      }
    }
    let best = null;
    for (const [dx, dy] of spots) {
      const q = box(p.px + dx, p.py + dy, w, h);
      let clash = 0;
      if (bounds) clash += (w * h - overlap(q, bounds)) * 4;
      discs.forEach((d, i) => { clash += overlap(q, d) * (i === n ? 2 : 3); });
      for (const k of keepout) clash += overlap(q, k) * 3;
      for (const o of placed) clash += overlap(q, o) * 3;
      if (!best || clash < best.clash) best = { dx, dy, clash, q };
      if (clash < 0.5) { clash = 0; best = { dx, dy, clash, q }; break; }
    }
    placed.push(best.q);
    return { dx: best.dx, dy: best.dy, clash: best.clash };
  });
}

export { box };

/** Map framing: pure helpers that choose which part of an atlas a board shows. */

export function boxCenter([x, y, w, h]) {
  return [x + w / 2, y + h / 2];
}

export function unionOf(boxes) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const [x, y, w, h] of boxes) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x + w);
    y1 = Math.max(y1, y + h);
  }
  return [x0, y0, x1 - x0, y1 - y0];
}

const round = (value) => Math.round(value * 10) / 10;

/** Grow a frame to an aspect ratio around its centre; keep it on the map when it fits. */
export function fit([x, y, w, h], vb, aspect) {
  let fw = w;
  let fh = h;
  if (fw / fh < aspect) fw = fh * aspect;
  else fh = fw / aspect;
  let fx = x + w / 2 - fw / 2;
  let fy = y + h / 2 - fh / 2;
  const [vx, vy, vw, vh] = vb;
  fx = fw <= vw ? Math.max(vx, Math.min(fx, vx + vw - fw)) : vx + vw / 2 - fw / 2;
  fy = fh <= vh ? Math.max(vy, Math.min(fy, vy + vh - fh)) : vy + vh / 2 - fh / 2;
  return [round(fx), round(fy), round(fw), round(fh)];
}

/** The view for a set of places: their union with a margin, at the board's aspect, kept on the map where it fits. */
export function regionFrame(boxes, vb, { aspect = vb[2] / vb[3], pad = 0.16 } = {}) {
  const [x, y, w, h] = unionOf(boxes);
  const margin = Math.max(w, h) * pad + 2;
  return fit([x - margin, y - margin, w + margin * 2, h + margin * 2], vb, aspect);
}

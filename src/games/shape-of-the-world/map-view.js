import { woodenPiece } from './piece.js';

function round(value) {
  return Math.round(value * 10) / 10;
}

export function escapeAttr(text) {
  return String(text).replace(/[&<>"]/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
  }[ch]));
}

/** Square frame around a shape, with a little paper margin. */
export function silhouetteFrame(box) {
  const [x, y, w, h] = box;
  const pad = Math.max(w, h) * 0.14 + Math.min(1, Math.max(w, h) * 0.04);
  const side = Math.max(w, h) + pad * 2;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return [cx - side / 2, cy - side / 2, side, side];
}

/**
 * View of the whole map, or a closer frame that still shows neighbors.
 * The frame keeps the map's aspect ratio and always stays inside it.
 */
export function frameFor(box, view) {
  const [vx, vy, vw, vh] = view;
  const [x, y, w, h] = box;
  const span = Math.max(w, h);
  const mapSpan = Math.min(vw, vh);
  // A big place is already easy to see on the whole map.
  if (!(span > 0) || span >= mapSpan * 0.18) return [vx, vy, vw, vh];

  const aspect = vw / vh;
  // Fill about a quarter of the view, and always leave room for neighbors.
  const short = Math.max(span / 0.26, span * 2.8);
  const zw = aspect >= 1 ? short * aspect : short;
  const zh = aspect >= 1 ? short : short / aspect;
  if (zw >= vw - 0.5 || zh >= vh - 0.5) return [vx, vy, vw, vh];

  const cx = x + w / 2;
  const cy = y + h / 2;
  let zx = cx - zw / 2;
  let zy = cy - zh / 2;
  zx = Math.max(vx, Math.min(zx, vx + vw - zw));
  zy = Math.max(vy, Math.min(zy, vy + vh - zh));
  return [round(zx), round(zy), round(zw), round(zh)];
}

/**
 * Widen a frame to a stage's aspect around the same centre, so a layer drawn
 * with preserveAspectRatio "slice" never crops the place.
 */
export function fitFrame([x, y, w, h], aspect) {
  let nw = w;
  let nh = h;
  if (w / h < aspect) nw = h * aspect;
  else nh = w / aspect;
  return [round(x + w / 2 - nw / 2), round(y + h / 2 - nh / 2), round(nw), round(nh)];
}

export function renderSilhouette(shape, { label = 'A mystery shape', cls = 'sow-sil' } = {}) {
  return woodenPiece(shape, silhouetteFrame(shape.b), { label, cls });
}

/** Dashed frames that say "this piece is drawn in a box" (Alaska and Hawaii). */
export function insetFrames(map, k = 1) {
  if (!map.insets?.length) return '';
  return map.insets
    .map(([x, y, w, h]) => `<rect class="sow-inset" x="${x}" y="${y}" width="${w}" height="${h}" rx="${round(6 * k)}"/>`)
    .join('');
}

/**
 * A plain map. `geoIds` may be one id, a list, or null. Every lit place gets
 * one path with class "is-on".
 */
export function renderMap(map, geoIds, frame, label) {
  const [x, y, w, h] = frame;
  const [, , vw, vh] = map.vb;
  const lit = (Array.isArray(geoIds) ? geoIds : [geoIds]).filter((id) => id && map.shapes[id]);
  const paths = Object.keys(map.shapes)
    .filter((id) => !lit.includes(id))
    .map((id) => `<path data-geo="${id}" d="${map.shapes[id].d}"/>`)
    .join('');
  const highlight = lit
    .map((id) => `<path class="is-halo" d="${map.shapes[id].d}"/><path class="is-on" data-geo="${id}" d="${map.shapes[id].d}"/>`)
    .join('');
  const zoomed = w < vw - 1 || h < vh - 1;
  const locator = zoomed ? renderLocator(map, frame) : '';
  return `<div class="sow-map-wrap">${locator}<svg class="sow-map" viewBox="${round(x)} ${round(y)} ${round(w)} ${round(h)}" role="img" aria-label="${escapeAttr(label)}">${paths}${highlight}${insetFrames(map)}</svg></div>`;
}

function renderLocator(map, frame) {
  const [vx, vy, vw, vh] = map.vb;
  const [fx, fy, fw, fh] = frame;
  return `<svg class="sow-locator" viewBox="${vx} ${vy} ${vw} ${vh}" aria-hidden="true"><path d="${allLand(map)}"/><rect x="${round(fx)}" y="${round(fy)}" width="${round(fw)}" height="${round(fh)}"/></svg>`;
}

const landCache = new WeakMap();
/** Every shape of a map joined into one path (for small locator maps). Built once. */
export function allLand(map) {
  if (!landCache.has(map)) landCache.set(map, Object.values(map.shapes).map((shape) => shape.d).join(''));
  return landCache.get(map);
}

/** The shape used for the silhouette. Falls back to the full outline. */
export function quizShape(entry) {
  if (!entry) return null;
  return {
    d: entry.p || entry.q || entry.d,
    b: entry.pb || entry.qb || entry.b,
    mapD: entry.d,
    mapB: entry.b,
    // The main piece on the map: where the silhouette flies to.
    homeB: entry.qb || entry.b,
    // Antarctica is drawn from above the pole: its silhouette has its own frame.
    own: Boolean(entry.p),
  };
}

export const WASHES = ['#dcc690', '#cfc28e', '#d5b88c', '#c7c59a', '#dccfa0', '#cdb57f', '#d8c29a', '#c4bb88'];

function touching(a, b, gap) {
  return a[0] - gap <= b[0] + b[2] && b[0] - gap <= a[0] + a[2]
    && a[1] - gap <= b[1] + b[3] && b[1] - gap <= a[1] + a[3];
}

function stableHash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const washCache = new WeakMap();
/**
 * A wash colour for every shape, chosen so shapes whose boxes touch take
 * different washes where the palette allows (like an old hand-coloured map).
 */
export function washesFor(map) {
  if (washCache.has(map)) return washCache.get(map);
  const ids = Object.keys(map.shapes).sort((a, b) => {
    const [, , aw, ah] = map.shapes[a].b;
    const [, , bw, bh] = map.shapes[b].b;
    return bw * bh - aw * ah;
  });
  const gap = map.vb[2] * 0.004;
  const out = {};
  for (const id of ids) {
    const box = map.shapes[id].b;
    const used = new Set();
    for (const other of Object.keys(out)) {
      if (touching(box, map.shapes[other].b, gap)) used.add(out[other]);
    }
    const start = stableHash(id) % WASHES.length;
    let pick = WASHES[start];
    for (let i = 0; i < WASHES.length; i += 1) {
      const candidate = WASHES[(start + i) % WASHES.length];
      if (!used.has(candidate)) {
        pick = candidate;
        break;
      }
    }
    out[id] = pick;
  }
  washCache.set(map, out);
  return out;
}

const baseCache = new WeakMap();
/**
 * All land paths of a map with their washes and data-geo ids, as one
 * string. Built once per map; a reveal only changes the frame and the lit
 * layer on top.
 */
export function baseMapMarkup(map) {
  if (baseCache.has(map)) return baseCache.get(map);
  const washes = washesFor(map);
  const markup = Object.keys(map.shapes)
    .map((id) => `<path data-geo="${id}" d="${map.shapes[id].d}" fill="${washes[id]}"/>`)
    .join('');
  baseCache.set(map, markup);
  return markup;
}

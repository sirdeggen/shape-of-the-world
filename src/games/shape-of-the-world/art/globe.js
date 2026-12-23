/**
 * The turning globe: orthographic projection on canvas 2D (design 6.4). One function draws it for the title,
 * the globe room, the shortest string, the thank-you tour and the icon. Hit tests use the inverse projection.
 */
import { halftone, NAVY, PAPER_WHITE } from './paint.js';
import { slerp, toVec, km } from '../logic/geo.js';

const D = Math.PI / 180;
export const LIGHT = (() => { const l = [-0.55, -0.45, 0.7]; const n = Math.hypot(...l); return l.map((v) => v / n); })();

/** [lon, lat] to the disc: { x, y, z } with z > 0 on the near side. */
export function toDisc([lon, lat], rot, R, cx = 0, cy = 0) {
  const l = (lon - rot[0]) * D;
  const p = lat * D;
  const p0 = rot[1] * D;
  const x = Math.cos(p) * Math.sin(l);
  const y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l);
  const z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
  return { x: cx + x * R, y: cy - y * R, z };
}

/** The inverse: a point on the disc (relative to the centre, px) to [lon, lat], or null off the disc. */
export function fromDisc(px, py, rot, R) {
  const x = px / R;
  const y = -py / R;
  const rho = Math.hypot(x, y);
  if (rho > 1) return null;
  const c = Math.asin(rho);
  const p0 = rot[1] * D;
  const lat = rho === 0 ? p0 : Math.asin(Math.cos(c) * Math.sin(p0) + (y * Math.sin(c) * Math.cos(p0)) / rho);
  const lon = rot[0] * D + Math.atan2(x * Math.sin(c), rho * Math.cos(p0) * Math.cos(c) - y * Math.sin(p0) * Math.sin(c));
  return [((lon / D + 540) % 360) - 180, lat / D];
}

const PALETTES = {
  hub: { sea: '#274BA0', land: '#F4B731', grat: 'rgba(246,234,203,0.32)', rim: '#F4B731', route: '#F4B731' },
  night: { sea: '#2A3FA0', land: '#F6D35C', grat: 'rgba(246,234,203,0.28)', rim: '#5FE3B3', route: '#5FE3B3' },
  noon: { sea: '#14A3A8', land: '#FFD23F', grat: 'rgba(246,234,203,0.34)', rim: '#F57C1F', route: '#FFF8E6' },
};

/** Points of a great-circle arc, each lifted off the surface by `lift` of R at the middle. */
export function arcPoints(a, b, rot, R, cx, cy, { lift = 0.07, step = 2 } = {}) {
  const n = Math.max(4, Math.ceil(km(a, b) / 111 / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const p = slerp(a, b, t);
    const d = toDisc(p, rot, R, 0, 0);
    const k = 1 + lift * Math.sin(Math.PI * t);
    return { x: cx + d.x * k, y: cy + d.y * k, z: d.z, t };
  });
}

/**
 * Draw the globe into g (CSS px). view: { cx, cy, R, rot: [lon, lat] }. opts: { land (rings), palette,
 * routes: [{ a, b, color? }], strings: [{ pts: [[lon, lat]...], color, width }], night }.
 */
export function drawGlobe(g, view, opts = {}) {
  const { cx, cy, R, rot } = view;
  const pal = PALETTES[opts.palette || 'hub'];
  const land = opts.land || [];
  g.save();
  // 1 sea disc
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fillStyle = pal.sea;
  g.fill();
  g.save();
  g.clip();
  // 2 graticule
  g.strokeStyle = pal.grat;
  g.lineWidth = 1;
  for (let lon = -180; lon < 180; lon += 30) {
    g.beginPath();
    let pen = false;
    for (let lat = -90; lat <= 90; lat += 5) {
      const p = toDisc([lon, lat], rot, R, cx, cy);
      if (p.z > 0) { if (pen) g.lineTo(p.x, p.y); else { g.moveTo(p.x, p.y); pen = true; } } else pen = false;
    }
    g.stroke();
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    g.beginPath();
    let pen = false;
    for (let lon = -180; lon <= 180; lon += 5) {
      const p = toDisc([lon, lat], rot, R, cx, cy);
      if (p.z > 0) { if (pen) g.lineTo(p.x, p.y); else { g.moveTo(p.x, p.y); pen = true; } } else pen = false;
    }
    g.stroke();
  }
  // 3 land: back-side points are pushed to the limb
  const landPath = new Path2D();
  for (const ring of land) {
    let any = false;
    const pts = [];
    for (const pt of ring) {
      const p = toDisc(pt, rot, R, cx, cy);
      if (p.z > 0) any = true;
      if (p.z > 0) pts.push([p.x, p.y]);
      else { const dx = p.x - cx; const dy = p.y - cy; const m = Math.hypot(dx, dy) || 1; pts.push([cx + (dx / m) * R, cy + (dy / m) * R]); }
    }
    if (!any) continue;
    landPath.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i += 1) landPath.lineTo(pts[i][0], pts[i][1]);
    landPath.closePath();
  }
  g.fillStyle = pal.land;
  g.fill(landPath);
  // 4 shadow: the crescent facing away from the light, flat navy multiply, then a halftone edge band
  const [lx, ly, lz] = LIGHT;
  const ang = Math.atan2(ly, lx);
  g.save();
  g.translate(cx, cy);
  g.rotate(ang + Math.PI);
  const shadowPath = new Path2D();
  shadowPath.arc(0, 0, R, -Math.PI / 2, Math.PI / 2);
  shadowPath.ellipse(0, 0, lz * R, R, 0, Math.PI / 2, -Math.PI / 2, true);
  g.save();
  g.clip(shadowPath);
  g.rotate(-(ang + Math.PI));
  g.translate(-cx, -cy);
  g.globalCompositeOperation = 'multiply';
  g.globalAlpha = opts.night ? 0.55 : 0.4;
  g.fillStyle = NAVY;
  g.fillRect(cx - R, cy - R, R * 2, R * 2);
  g.restore();
  g.restore();
  g.restore();
  // 5 limb
  g.lineWidth = Math.max(2.4, R * 0.018);
  g.strokeStyle = NAVY;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.stroke();
  g.save();
  g.beginPath();
  g.arc(cx, cy, R * 1.0, Math.PI * 0.62, Math.PI * 1.38);
  g.arc(cx, cy, R * 0.955, Math.PI * 1.38, Math.PI * 0.62, true);
  g.closePath();
  g.fillStyle = pal.rim;
  g.fill();
  g.restore();
  // 6 routes and strings
  for (const r of opts.routes || []) arcLine(g, arcPoints(r.a, r.b, rot, R, cx, cy, { lift: r.lift ?? 0.07 }), r.color || pal.route, r.width || Math.max(2.5, R * 0.011), r.dash !== false);
  for (const s of opts.strings || []) {
    const pts = [];
    for (let i = 0; i < s.pts.length - 1; i += 1) {
      const seg = arcPoints(s.pts[i], s.pts[i + 1], rot, R, cx, cy, { lift: s.lift ?? 0.03 });
      pts.push(...(i ? seg.slice(1) : seg));
    }
    arcLine(g, pts, s.color || PAPER_WHITE, s.width || 3, false, s.shadow !== false);
  }
  g.restore();
}

function arcLine(g, pts, color, width, dashed, shadow = true) {
  const run = (dx, dy, c) => {
    g.save();
    g.strokeStyle = c;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    if (dashed) g.setLineDash([width * 2.4, width * 2]);
    g.beginPath();
    let pen = false;
    for (const p of pts) {
      if (p.z > 0.02) { if (pen) g.lineTo(p.x + dx, p.y + dy); else { g.moveTo(p.x + dx, p.y + dy); pen = true; } } else pen = false;
    }
    g.stroke();
    g.restore();
  };
  if (shadow) run(2, 3, NAVY);
  run(0, 0, color);
}

/**
 * An interactive globe on a canvas. It turns slowly by itself, stops while touched, spins on with inertia,
 * and redraws only when something changed. Returns { draw, setOpts, rot, project, destroy, onTurn }.
 */
export function createGlobe(canvas, { land, rot = [10, 22], palette = 'hub', idle = 4, reduce = false, interactive = true, onTap = null, onMove = null } = {}) {
  const g = canvas.getContext('2d');
  let opts = { land, palette, routes: [], strings: [] };
  const state = { rot: rot.slice(), vel: [0, 0], down: null, last: 0, w: 0, h: 0, dpr: 1, raf: 0, dirty: true, paused: false, R: 0, cx: 0, cy: 0, still: 0 };
  const size = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    if (!r.width || !r.height) return false;
    const W = Math.round(r.width * dpr);
    const H = Math.round(r.height * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    state.w = r.width; state.h = r.height; state.dpr = dpr;
    state.R = Math.min(r.width, r.height) / 2 - Math.max(3, Math.min(r.width, r.height) * 0.012);
    state.cx = r.width / 2; state.cy = r.height / 2;
    return true;
  };
  const draw = () => {
    if (!size()) return;
    g.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    g.clearRect(0, 0, state.w, state.h);
    drawGlobe(g, { cx: state.cx, cy: state.cy, R: state.R, rot: state.rot }, opts);
    state.dirty = false;
    opts.after?.(g, api);
  };
  const tick = (t) => {
    state.raf = 0;
    const dt = Math.min(0.05, (t - (state.last || t)) / 1000);
    state.last = t;
    if (!state.paused) {
      if (!state.down) {
        if (Math.abs(state.vel[0]) > 0.02 || Math.abs(state.vel[1]) > 0.02) {
          state.rot[0] = wrap(state.rot[0] + state.vel[0] * dt);
          state.rot[1] = clampLat(state.rot[1] + state.vel[1] * dt);
          const k = reduce ? 0 : 0.92 ** (dt * 60);
          state.vel[0] *= k; state.vel[1] *= k;
          state.dirty = true;
          onMove?.(state.rot);
        } else if (idle && !reduce && state.still >= 0) {
          state.rot[0] = wrap(state.rot[0] + idle * dt);
          state.dirty = true;
        }
      }
      if (state.dirty) draw();
    }
    state.raf = globalThis.requestAnimationFrame(tick);
  };
  const point = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left - state.cx, e.clientY - r.top - state.cy];
  };
  const onDown = (e) => {
    if (!interactive) return;
    canvas.setPointerCapture?.(e.pointerId);
    const [x, y] = point(e);
    state.down = { id: e.pointerId, x, y, sx: x, sy: y, t: performance.now(), moved: false, lx: x, ly: y, lt: performance.now() };
    state.vel = [0, 0];
  };
  const onMoveEv = (e) => {
    const d = state.down;
    if (!d || d.id !== e.pointerId) return;
    const [x, y] = point(e);
    const dx = x - d.lx;
    const dy = y - d.ly;
    if (Math.hypot(x - d.sx, y - d.sy) > 6) d.moved = true;
    if (d.moved) {
      const k = 90 / state.R;
      state.rot[0] = wrap(state.rot[0] - dx * k);
      state.rot[1] = clampLat(state.rot[1] + dy * k);
      const now = performance.now();
      const dtm = Math.max(8, now - d.lt) / 1000;
      state.vel = [(-dx * k) / dtm * 0.5, (dy * k) / dtm * 0.5].map((v) => Math.max(-120, Math.min(120, v)));
      d.lt = now;
      state.dirty = true;
      onMove?.(state.rot);
    }
    d.lx = x; d.ly = y;
  };
  const onUp = (e) => {
    const d = state.down;
    if (!d || d.id !== e.pointerId) return;
    state.down = null;
    if (!d.moved) { state.vel = [0, 0]; onTap?.(d.sx, d.sy, fromDisc(d.sx, d.sy, state.rot, state.R), e); }
    else if (performance.now() - d.lt > 90) state.vel = [0, 0];
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMoveEv);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  state.raf = globalThis.requestAnimationFrame(tick);
  const api = {
    get rot() { return state.rot; },
    set rot(v) { state.rot = v.slice(); state.dirty = true; },
    get R() { return state.R; },
    get cx() { return state.cx; },
    get cy() { return state.cy; },
    get dragging() { return Boolean(state.down?.moved); },
    setOpts(next) { opts = { ...opts, ...next }; state.dirty = true; },
    setIdle(v) { idle = v; },
    redraw() { state.dirty = true; },
    draw,
    pause(v) { state.paused = v; state.last = 0; },
    stop() { state.vel = [0, 0]; },
    /** [lon, lat] to CSS px inside the canvas, with `visible`. */
    size: () => state.R * 2,
    project(ll) { const p = toDisc(ll, state.rot, state.R, state.cx, state.cy); return { x: p.x, y: p.y, visible: p.z > 0.04 }; },
    fromPoint: (x, y) => fromDisc(x - state.cx, y - state.cy, state.rot, state.R),
    /** Turn so that [lon, lat] faces the viewer. */
    turnTo(ll) { state.rot = [ll[0], clampLat(ll[1])]; state.vel = [0, 0]; state.dirty = true; },
    destroy() {
      globalThis.cancelAnimationFrame(state.raf);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMoveEv);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
    },
  };
  return api;
}

const wrap = (lon) => ((lon + 540) % 360) - 180;
const clampLat = (lat) => Math.max(-70, Math.min(70, lat));
export { toVec };

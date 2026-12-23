import { GEO } from '../../content/puzzles.js';
import { PLACE } from '../../content/places.js';
import { STAMP_LINES, ANTARCTICA_MORE, NOTES, POST_LINES, HINT } from '../../content/story.js';
import { loadAtlas } from '../../logic/atlas.js';
import { regionFrame, boxCenter } from '../../logic/placing.js';
import { rng, hashSeed } from '../../art/paint.js';
import { ticket } from '../../art/ui.js';

/** Ink of each continent's plate (every continent keeps its colour in every picture). */
export const CONT_INK = { AFRICA: '#F4B731', ASIA: '#F2705C', EUROPE: '#1D8F94', 'N-AMERICA': '#274BA0', 'S-AMERICA': '#E5472B', OCEANIA: '#9AAE35', ANTARCTICA: '#FFF8E6' };
const SHADE = (c) => ({ '#F4B731': '#C98F2D', '#F2705C': '#C4503F', '#1D8F94': '#146A6F', '#274BA0': '#1B3478', '#E5472B': '#B33520', '#9AAE35': '#74852A', '#FFF8E6': '#C9D6E8' }[c] || '#14264A');
const NS = 'http://www.w3.org/2000/svg';

/** The Puzzle Map: seven continents cut as an inlay, then the five oceans (design 3.4). */
export function createInlay(ctx, play, saved) {
  const p = play.puzzle;
  const { hand } = play;
  const state = { seated: saved?.seated?.length || saved ? [...saved.seated] : [...p.seated], oceans: saved?.oceans ? [...saved.oceans] : [], pangaea: Boolean(saved?.pangaea) };
  if (!saved) state.seated = [...p.seated];
  const mine = new Set(); // pieces she seated in this sitting (they print labels)
  let atlas = null;
  let svg = null;
  let frame = null;
  let scale = 1;
  let phase2 = false;
  let missed = false;
  const holes = new Map();
  const cbOf = new Map(); // a tray piece's callbacks, reused when it rests on the board
  const parked = new Map(); // pieces she has set down on open sea while she thinks (they stay lifted until she picks them up)
  const plates = new Map();
  const items = new Map(); // tray elements by id
  const order = (() => { const r = rng(hashSeed(p.id)); return [...p.tray].map((v) => [r(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); })();
  const allOceans = p.oceans || [];

  const shapeOf = (id) => atlas.continents.shapes[GEO[id]];
  const seatedAll = () => state.seated.length === 7;
  const oceansDone = () => !allOceans.length || state.oceans.length === allOceans.length;
  const solved = () => seatedAll() && oceansDone();

  function pxPerUnit() {
    const r = svg.getBoundingClientRect();
    return r.width / frame[2];
  }
  function toUnits(clientX, clientY) {
    const pt = svg.createSVGPoint();
    pt.x = clientX; pt.y = clientY;
    const m = svg.getScreenCTM().inverse();
    const q = pt.matrixTransform(m);
    return [q.x, q.y];
  }
  function fromUnits(x, y) {
    const pt = svg.createSVGPoint();
    pt.x = x; pt.y = y;
    const q = pt.matrixTransform(svg.getScreenCTM());
    return [q.x, q.y];
  }

  function build() {
    const inner = play.boardEl;
    inner.innerHTML = '';
    const r = inner.getBoundingClientRect();
    const aspect = Math.max(0.5, (r.width || 640) / (r.height || 440));
    frame = regionFrame(p.tray.concat(p.seated).map((id) => shapeOf(id).b), atlas.continents.vb, { aspect, pad: 0.04 });
    // widen the frame to the board aspect (sea extends past the map)
    const vb = atlas.continents.vb;
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'map');
    svg.setAttribute('viewBox', frame.join(' '));
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'A poster map of the seven continents, cut as a puzzle');
    const [fx, fy, fw, fh] = frame;
    svg.innerHTML = `<defs>
      <pattern id="seadots-${p.id}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="1.25" fill="#274BA0" opacity="0.38"/></pattern>
      <pattern id="hatch-${p.id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#F6EACB" opacity="0.25"/><rect width="3" height="7" fill="#14264A"/></pattern>
    </defs>
    <rect x="${fx - 200}" y="${fy - 200}" width="${fw + 400}" height="${fh + 400}" fill="#7DC1DA"/>
    <rect x="${fx - 200}" y="${fy - 200}" width="${fw + 400}" height="${fh + 400}" fill="url(#seadots-${p.id})"/>
    <g class="holes"></g><g class="plates"></g><g class="oceans"></g><g class="miss"></g>`;
    inner.append(svg);
    // the scale must be known before anything is drawn in px-sized units (ribbon type, strokes)
    scale = pxPerUnit();
    const hg = svg.querySelector('.holes');
    for (const id of [...p.tray, ...p.seated]) {
      const s = shapeOf(id);
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', s.d);
      path.setAttribute('class', `hole ${p.outline}`);
      path.dataset.id = id;
      hg.append(path);
      holes.set(id, path);
    }
    for (const id of state.seated) seat(id, true);
    for (const o of state.oceans) drawOcean(o, true);
    settleRibbons();
    scale = pxPerUnit();
    styleHoles();
    buildTray();
  }

  function styleHoles() {
    const px = (v) => v / scale;
    for (const [id, path] of holes) {
      const faint = p.outline === 'faint';
      path.setAttribute('fill', '#F6EACB');
      path.setAttribute('stroke', '#14264A');
      path.setAttribute('stroke-width', px(faint ? 1.6 : 2.4));
      if (faint) path.setAttribute('stroke-dasharray', `${px(2)} ${px(5)}`);
      path.style.display = state.seated.includes(id) ? 'none' : '';
    }
  }

  function plateGroup(id, dx = 0, dy = 0) {
    const s = shapeOf(id);
    const ink = CONT_INK[id];
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'plate');
    g.dataset.id = id;
    const k = 1 / scale;
    g.innerHTML = `<path d="${s.d}" fill="#14264A" opacity="0.3" transform="translate(${6 * k} ${8 * k})"/>
      <path d="${s.d}" fill="${SHADE(ink)}" transform="translate(${3 * k} ${4.5 * k})"/>
      <path d="${s.d}" fill="${ink}"/>
      <path class="key" d="${s.d}" fill="none" stroke="#14264A" stroke-width="${1.1 * k}" stroke-linejoin="round"/>`;
    return g;
  }

  /** A navy ribbon with the name in League Gothic. Long names (the oceans) break onto two lines so they stay small and inside the frame. */
  function nameRibbon(id, text, [cx0, cy0], { two = false } = {}) {
    const k = 1 / scale;
    const lines = two ? text.split(' ') : [text];
    const fs = (two ? 17 : 19) * k;
    const longest = Math.max(...lines.map((l) => l.length));
    const w = (longest * 0.47 * (two ? 17 : 19) + 24) * k;
    const h = fs * (1.5 + 1.05 * (lines.length - 1) + 0.3);
    // keep the whole ribbon (and its swallowtails) inside the frame
    const [fx, fy, fw, fh] = frame;
    const m = 10 * k;
    const cx = Math.max(fx + w / 2 + 8 * k + m, Math.min(fx + fw - w / 2 - 8 * k - m, cx0));
    const cy = Math.max(fy + h / 2 + m, Math.min(fy + fh - h / 2 - m, cy0));
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'ribbon-name');
    const ty = cy - ((lines.length - 1) * fs * 1.05) / 2 + fs * 0.34;
    g.innerHTML = `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" fill="#14264A"/><path d="M${cx - w / 2} ${cy - h / 2} l${-8 * k} ${h / 2} l${8 * k} ${h / 2} Z M${cx + w / 2} ${cy - h / 2} l${8 * k} ${h / 2} l${-8 * k} ${h / 2} Z" fill="#14264A"/>${lines.map((l, i) => `<text x="${cx}" y="${ty + i * fs * 1.05}" text-anchor="middle" font-family="League Gothic, Impact, sans-serif" font-size="${fs}" fill="#FFF8E6" letter-spacing="${k}">${l.toUpperCase()}</text>`).join('')}`;
    return g;
  }

  function seat(id, quiet = false) {
    const g = plateGroup(id);
    svg.querySelector('.plates').append(g);
    plates.set(id, g);
    holes.get(id).style.display = 'none';
    const s = shapeOf(id);
    const showName = p.names !== 'on-tray' || mine.has(id) || true;
    if (showName) {
      const c = boxCenter(s.b);
      const c2 = id === 'ANTARCTICA' ? [c[0], c[1] - 4] : c;
      const nm = nameRibbon(id, PLACE[id].name, c2);
      g.append(nm);
      if (p.names === 'after-seat' || p.names === 'on-tray') nm.style.opacity = quiet ? 1 : 1;
    }
    if (!quiet) {
      g.classList.add('seating');
      setTimeout(() => g.classList.remove('seating'), 400);
    }
    settleRibbons();
  }

  function drawOcean(id, quiet = false) {
    const o = allOceans.find((x) => x.id === id);
    const g = nameRibbon(id, o.name, o.lab || o.e[0].slice(0, 2), { two: true });
    g.classList.add('ocean-ribbon');
    svg.querySelector('.oceans').append(g);
    if (!quiet) { g.classList.add('seating'); }
    settleRibbons();
  }

  /**
   * An ocean ribbon that lands on another ribbon moves to the nearest free spot (a search outward in eight directions), inside
   * the frame. Continents never move: their names belong on them.
   */
  function settleRibbons() {
    const [fx, fy, fw, fh] = frame;
    const k = 1 / scale;
    const all = [...svg.querySelectorAll('.ribbon-name')];
    // getBBox ignores the element's own transform, so it is always the ribbon's home place
    const boxOf = (g) => { const b = g.getBBox(); return { x: b.x, y: b.y, w: b.width, h: b.height }; };
    const base = new Map(all.map((g) => [g, boxOf(g)]));
    const placed = [];
    // every ribbon, the continents' names first (the widest keeps its place), looks for the nearest free spot; a name that clashes with nothing stays where it is
    const order = [...all.filter((e) => !e.classList.contains('ocean-ribbon')).sort((a, b) => base.get(b).w - base.get(a).w), ...all.filter((e) => e.classList.contains('ocean-ribbon'))];
    const clash = (r) => placed.some((q) => Math.min(r.x + r.w, q.x + q.w) - Math.max(r.x, q.x) > -3 * k && Math.min(r.y + r.h, q.y + q.h) - Math.max(r.y, q.y) > -3 * k);
    const inside = (r) => r.x >= fx + 4 * k && r.x + r.w <= fx + fw - 4 * k && r.y >= fy + 4 * k && r.y + r.h <= fy + fh - 4 * k;
    for (const g of order) {
      const b0 = base.get(g);
      let best = [0, 0];
      search: for (let step = 0; step <= 30; step += 1) {
        const rad = step * 7 * k;
        const dirs = step === 0 ? [[0, 0]] : [[0, -1], [0, 1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]];
        for (const [ux, uy] of dirs) {
          const r = { x: b0.x + ux * rad, y: b0.y + uy * rad, w: b0.w, h: b0.h };
          if (inside(r) && !clash(r)) { best = [ux * rad, uy * rad]; break search; }
        }
      }
      g.dataset.off = JSON.stringify(best);
      if (best[0] || best[1]) g.setAttribute('transform', `translate(${best[0]} ${best[1]})`); else g.removeAttribute('transform');
      placed.push({ x: b0.x + best[0], y: b0.y + best[1], w: b0.w, h: b0.h });
    }
  }

  /** Shrinks the loose pieces step by step until every one lies inside the tray (a phone, or a tall piece such as South America, would push a row out of the screen). */
  let trayFit = 1;
  function trayPiece(id) {
    const s = shapeOf(id);
    const [bx, by, bw, bh] = s.b;
    const el = document.createElement('div');
    el.className = 'tp';
    el.dataset.id = id;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${PLACE[id].name} piece`);
    const Lr = ctx.layout;
    const n = Math.max(1, (phase2 ? 5 : order.filter((x) => !state.seated.includes(x)).length) + 0);
    const fitPx = Math.sqrt(((Lr.tray.w - 110) * (Lr.tray.h - 20)) / (Math.max(3, order.length - state.seated.filter((x) => order.includes(x)).length) * 2.5));
    const px = Math.max(60, Math.min(140, fitPx * (Lr.narrow ? 0.72 : 1), Math.max(96, Math.max(bw, bh) * 0.36))) * trayFit;
    const pad = 6;
    // a thin piece (Antarctica) is scaled up until its short side can be seen and pressed, within a cap on the long side
    const kBase = Math.max(bw, bh) / px;
    const k = Math.max(Math.max(bw, bh) / 150, Math.min(kBase, Math.min(bw, bh) / 26));
    const note = p.notes?.[id];
    el.innerHTML = `<span class="pc" style="width:${bw / k + 12}px;height:${bh / k + 12}px"><svg viewBox="${bx - pad * k} ${by - pad * k} ${bw + pad * 2 * k} ${bh + pad * 2 * k}" class="tp-svg"><path d="${s.d}" fill="#F6EACB" stroke="#F6EACB" stroke-width="${4.4 * k}" stroke-linejoin="round"/><path d="${s.d}" fill="#14264A" opacity="0.3" transform="translate(${5 * k} ${7 * k})"/><path d="${s.d}" fill="${SHADE(CONT_INK[id])}" transform="translate(${2.5 * k} ${3.5 * k})"/><path d="${s.d}" fill="${CONT_INK[id]}"/><path d="${s.d}" fill="none" stroke="#14264A" stroke-width="${1.1 * k}"/></svg>${note ? '<i class="notecorner" aria-hidden="true"></i>' : ''}</span>${p.names === 'on-tray' ? `<span class="nm">${PLACE[id].name}</span>` : ''}`;
    el.dataset.note = note || '';
    const cbs = {
      size: () => { const sz = [bw * scale, bh * scale]; return sz; },
      ghost: () => { const g = el.querySelector('.pc').cloneNode(true); return g; },
      pick: () => { if (note) play.say(note); },
      tap: () => { if (note) play.say(note); },
      drop: (x, y, info) => dropPiece(id, x, y, el, info),
    };
    cbOf.set(id, { ...cbs, note });
    hand.movable(el, id, cbs);
    return el;
  }

  function oceanRibbon(o) {
    const el = document.createElement('div');
    el.className = 'tp ribbon-tp';
    el.dataset.id = o.id;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', o.name);
    el.innerHTML = `<span>${o.name}</span>`;
    hand.movable(el, o.id, { size: () => [el.offsetWidth, el.offsetHeight], drop: (x, y, info) => dropOcean(o, info.cx ?? x, info.cy ?? y, el) });
    return el;
  }

  function buildTray() {
    fillTray();
    fitTray();
  }

  function fitTray() {
    for (let i = 0; i < 6 && !phase2; i += 1) {
      const r = play.rail.getBoundingClientRect();
      const rects = [...play.rail.querySelectorAll('.tp')].map((e) => e.getBoundingClientRect());
      if (!r.height || !rects.length) return;
      const top = Math.min(...rects.map((q) => q.top));
      const bottom = Math.max(...rects.map((q) => q.bottom));
      if ((top >= r.top - 1 && bottom <= r.bottom + 1) || trayFit <= 0.55) return;
      trayFit *= 0.9;
      fillTray();
    }
  }

  function fillTray() {
    parked.forEach((pk) => pk.remove());
    parked.clear();
    play.rail.innerHTML = '';
    items.clear();
    phase2 = seatedAll() && allOceans.length > 0 && !oceansDone();
    play.rail.classList.toggle('oceans', phase2);
    if (phase2) {
      for (const o of allOceans) if (!state.oceans.includes(o.id)) { const e = oceanRibbon(o); items.set(o.id, e); play.rail.append(e); }
      return;
    }
    for (const id of order) if (!state.seated.includes(id)) { const e = trayPiece(id); items.set(id, e); play.rail.append(e); }
    if (!play.rail.children.length) play.rail.innerHTML = '<span class="rail-note"></span>';
  }

  function holeAt(x, y, sizePx) {
    // x, y in stage px; find the hole under the finger (or near its centre)
    const s = ctx.stage.getBoundingClientRect();
    const cx = x + s.left;
    const cy = y + s.top;
    const [ux, uy] = toUnits(cx, cy);
    const slop = 28 / scale;
    let best = null;
    let bestD = Infinity;
    for (const [id, path] of holes) {
      if (state.seated.includes(id)) continue;
      const [bx, by, bw, bh] = shapeOf(id).b;
      const inside = path.isPointInFill(new DOMPoint(ux, uy));
      const near = ux >= bx - slop && ux <= bx + bw + slop && uy >= by - slop && uy <= by + bh + slop;
      if (!inside && !near) continue;
      const [mx, my] = boxCenter([bx, by, bw, bh]);
      const d = Math.hypot(ux - mx, uy - my) - (inside ? 1e6 : 0);
      if (d < bestD) { bestD = d; best = id; }
    }
    return best;
  }

  /** A piece set down on open sea rests on the board, tilted a little with a lifted shadow, until she picks it up again. */
  function park(id, cx, cy) {
    const home = items.get(id);
    if (!home) return;
    unpark(id, false);
    const pc = home.querySelector('.pc');
    const st = ctx.stage.getBoundingClientRect();
    const br = play.boardEl.getBoundingClientRect();
    const r = pc.getBoundingClientRect();
    const w = r.width || 80;
    const h = r.height || 80;
    const pk = document.createElement('div');
    pk.className = 'tp parked';
    pk.dataset.id = id;
    pk.setAttribute('role', 'button');
    pk.setAttribute('aria-label', `${PLACE[id].name} piece, resting on the board`);
    const copy = pc.cloneNode(true);
    pk.append(copy);
    Object.assign(pk.style, { position: 'absolute', left: `${cx - (br.left - st.left) - w / 2}px`, top: `${cy - (br.top - st.top) - h / 2}px`, zIndex: 6 });
    play.boardEl.append(pk);
    home.style.display = 'none';
    const cb = cbOf.get(id);
    hand.movable(pk, id, { ...cb, ghost: () => pk.querySelector('.pc').cloneNode(true), drop: (x, y, info) => dropPiece(id, x, y, pk, info) });
    parked.set(id, pk);
  }
  function unpark(id, show = true) {
    parked.get(id)?.remove();
    parked.delete(id);
    const home = items.get(id);
    if (home && show) home.style.display = '';
  }
  const onBoard = (cx, cy) => { const st = ctx.stage.getBoundingClientRect(); const br = play.boardEl.getBoundingClientRect(); const x = cx + st.left; const y = cy + st.top; return x > br.left + 8 && x < br.right - 8 && y > br.top + 8 && y < br.bottom - 8; };

  function dropPiece(id, x, y, el, info) {
    const cx0 = info.cx ?? x;
    const cy0 = info.cy ?? y;
    const target = holeAt(cx0, cy0, 0) ?? holeAt(x, y, 0);
    if (target === id) {
      state.seated.push(id);
      mine.add(id);
      seat(id);
      ctx.sfx.seat();
      play.pose('glad', 'glad', 1800);
      ctx.store.addLabel(id);
      ctx.store.addMet(id);
      play.say(STAMP_LINES[id] + (id === 'ANTARCTICA' ? ` ${ANTARCTICA_MORE}` : ''), { hold: false });
      el.remove();
      items.get(id)?.remove();
      parked.get(id)?.remove();
      parked.delete(id);
      items.delete(id);
      afterChange();
      return;
    }
    if (target) { mismatch(id, target); unpark(id); } else if (!info.tap && onBoard(cx0, cy0)) { ctx.sfx.pluck(); park(id, cx0, cy0); } else { ctx.sfx.pluck(); unpark(id); }
    el.classList.remove('lifted');
  }

  function mismatch(id, target) {
    const k = 1 / scale;
    const hs = shapeOf(target);
    const ps = shapeOf(id);
    const [hx, hy] = boxCenter(hs.b);
    const [px, py] = boxCenter(ps.b);
    const g = svg.querySelector('.miss');
    g.innerHTML = `<defs><mask id="mm-${p.id}" maskUnits="userSpaceOnUse" x="${frame[0] - 100}" y="${frame[1] - 100}" width="${frame[2] + 200}" height="${frame[3] + 200}"><rect x="${frame[0] - 100}" y="${frame[1] - 100}" width="${frame[2] + 200}" height="${frame[3] + 200}" fill="#fff"/><path d="${hs.d}" fill="#000"/></mask></defs>
      <path d="${hs.d}" fill="#F4B731" opacity="0.7"/>
      <g transform="translate(${hx - px} ${hy - py})"><path d="${ps.d}" fill="${CONT_INK[id]}" opacity="0.55" mask="url(#mm-${p.id})" style="mix-blend-mode:normal"/></g>
      <g transform="translate(${hx - px} ${hy - py})" mask="url(#mm-${p.id})"><path d="${ps.d}" fill="url(#hatch-${p.id})"/></g>
      <g transform="translate(${hx - px} ${hy - py})"><path d="${ps.d}" fill="none" stroke="#14264A" stroke-width="${2 * k}"/></g>`;
    ctx.sfx.aside();
    if (!missed) { missed = true; play.say(NOTES.hole); }
    setTimeout(() => { g.innerHTML = ''; }, 800);
  }

  function dropOcean(o, x, y, el) {
    const s = ctx.stage.getBoundingClientRect();
    const [ux, uy] = toUnits(x + s.left, y + s.top);
    const grow = 28 / scale;
    const inside = o.e.some(([cx, cy, rx, ry]) => ((ux - cx) / (rx + grow)) ** 2 + ((uy - cy) / (ry + grow)) ** 2 <= 1);
    const onLand = [...holes.values()].some((h) => h.isPointInFill(new DOMPoint(ux, uy))) || [...plates.keys()].some((id) => holes.get(id)?.isPointInFill(new DOMPoint(ux, uy)));
    const thin = o.id === 'ARCTIC' || o.id === 'SOUTHERN';
    if (inside && (thin || !onLand)) {
      state.oceans.push(o.id);
      drawOcean(o.id);
      ctx.sfx.seat();
      ctx.store.addLabel(o.id);
      play.say(p.oceanLine[o.id]);
      el.remove();
      afterChange();
    } else { ctx.sfx.aside(); }
  }

  function afterChange() {
    play.changed();
    if (seatedAll() && allOceans.length && !oceansDone() && !phase2) { buildTray(); play.say('Now name the water.'); }
    if (solved()) {
      buildTray();
      play.solved({ post: true, line: p.pangaea && seatedAll() ? 'Seven pieces, five oceans.' : undefined });
      if (p.pangaea) addEpilogue();
    }
  }

  function addEpilogue() {
    // the tray is empty once every piece and ribbon is home: the old-puzzle ticket waits there, not squeezed into the letter
    const body = play.rail;
    if (body.querySelector('[data-id=pangaea]')) return;
    body.insertAdjacentHTML('beforeend', ticket({ word: 'The old puzzle', icon: 'globe', ink: 'teal', id: 'pangaea' }));
    ctx.bind(body.querySelector('[data-id=pangaea]'), togglePangaea);
    if (state.pangaea) applyPangaea(true);
  }

  function applyPangaea(on) {
    const g = plates.get(p.pangaea.piece);
    if (!g) return;
    g.classList.add('slide');
    const m = /translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+) ([-\d.]+) ([-\d.]+)\)/.exec(p.pangaea.transform);
    g.style.transformOrigin = `${m[4]}px ${m[5]}px`;
    g.style.transform = on ? `translate(${m[1]}px, ${m[2]}px) rotate(${m[3]}deg)` : 'none';
  }
  function togglePangaea() {
    state.pangaea = !state.pangaea;
    applyPangaea(state.pangaea);
    if (state.pangaea) {
      play.say(p.pangaea.line);
      ctx.later(() => play.say(p.pangaea.fact), 2600);
      ctx.sfx.seat();
    }
    play.changed();
  }

  const rectOf = (id) => ctx.rect(holes.get(id)) || null;
  function holeCenterPx(id) {
    const [bx, by, bw, bh] = shapeOf(id).b;
    const [cx, cy] = boxCenter([bx, by, bw, bh]);
    // aim at a point certainly inside the hole: try the centre, else search the path
    let pt = [cx, cy];
    const path = holes.get(id);
    if (!path.isPointInFill(new DOMPoint(cx, cy))) {
      outer: for (let r = 4; r < 120; r += 4) for (let a = 0; a < 6.28; a += 0.5) { const x = cx + Math.cos(a) * r; const y = cy + Math.sin(a) * r; if (path.isPointInFill(new DOMPoint(x, y))) { pt = [x, y]; break outer; } }
    }
    return fromUnits(pt[0], pt[1]);
  }
  const aim = (id, [x, y]) => [x, y + hand.liftFor(shapeOf(id).b[3] * scale)];

  loadAtlas().then((a) => { atlas = a; build(); if (solved()) { play.solved({ post: true }); if (p.pangaea) addEpilogue(); } }).catch(() => {});

  return {
    serialise: () => ({ seated: [...state.seated], oceans: [...state.oceans], pangaea: state.pangaea }),
    relayout() { if (atlas) { const keep = [...state.seated]; build(); void keep; if (solved()) { buildTray(); if (p.pangaea) addEpilogue(); } else fitTray(); } },
    atlasReady() {},
    hint(level) {
      if (!atlas) return null;
      const next = order.find((id) => !state.seated.includes(id));
      if (phase2) {
        const o = allOceans.find((x) => !state.oceans.includes(x.id));
        if (!o) return null;
        return { line: level === 1 ? HINT.look : level === 2 ? `Try the ${o.name}.` : HINT.show, act: () => { const e = items.get(o.id); e?.classList.add('pulse'); setTimeout(() => e?.classList.remove('pulse'), 2400); if (level >= 3) { const [cx, cy] = o.e[0]; const [sx, sy] = fromUnits(cx, cy); const sr = ctx.stage.getBoundingClientRect(); dropOcean(o, sx - sr.left, sy - sr.top, e || document.createElement('i')); } } };
      }
      if (!next) return null;
      const line = level === 1 ? HINT.look : level === 2 ? PLACE[next].clue : HINT.show;
      return {
        line,
        act: () => {
          const e = items.get(next);
          e?.classList.add('pulse');
          holes.get(next).classList.add('pulse');
          setTimeout(() => { e?.classList.remove('pulse'); holes.get(next)?.classList.remove('pulse'); }, 2600);
          if (level >= 3 && e) dropPiece(next, ...(() => { const [sx, sy] = holeCenterPx(next); const sr = ctx.stage.getBoundingClientRect(); return [sx - sr.left, sy - sr.top, { cx: sx - sr.left, cy: sy - sr.top }]; })().slice(0, 2), e, (() => { const [sx, sy] = holeCenterPx(next); const sr = ctx.stage.getBoundingClientRect(); return { cx: sx - sr.left, cy: sy - sr.top }; })());
        },
      };
    },
    undo() {
      if (parked.size) { unpark([...parked.keys()].pop()); ctx.sfx.pluck(); return; }
      if (solved() && play.phase === 'solved') return;
      if (phase2 && state.oceans.length) {
        const o = state.oceans.pop();
        svg.querySelector('.oceans').lastElementChild?.remove();
        buildTray(); play.changed(); return;
      }
      const last = [...mine].pop();
      if (!last) return;
      mine.delete(last);
      state.seated = state.seated.filter((x) => x !== last);
      plates.get(last)?.remove(); plates.delete(last);
      holes.get(last).style.display = '';
      buildTray(); play.changed(); ctx.sfx.pluck();
    },
    firstDoor: () => null,
    onPost() {
      ctx.store.finish(p.id, [], {}, false);
      play.say(POST_LINES[p.id], { who: 'stella' });
      ctx.store.flush();
    },
    testState: () => ({ seated: [...state.seated], placed: { oceans: [...state.oceans] }, door: null }),
    testRects: () => ({}),
    solution() {
      if (!atlas) return [];
      if (phase2) return allOceans.filter((o) => !state.oceans.includes(o.id)).map((o) => { const [x, y] = fromUnits(o.e[0][0], o.e[0][1]); return { drag: [centerOf(items.get(o.id)), [x, y + hand.liftFor(64)]] }; });
      return p.solution.filter(([id]) => !state.seated.includes(id)).map(([id]) => ({ drag: [centerOf(items.get(id)), aim(id, holeCenterPx(id))] }));
    },
    longest: () => ({ note: Math.max(0, ...Object.values(p.notes || {}).map((n) => n.length)) }),
    destroy() { svg = null; },
  };
  function centerOf(e) { const r = ctx.rect(e); return [r.cx, r.cy]; }
}

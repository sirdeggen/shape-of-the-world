import { createGlobe, toDisc } from '../../art/globe.js';
import { loadGlobe, loadAtlas } from '../../logic/atlas.js';
import { km, slerp, toVec, toLonLat, project, invert, WORLD_FIT } from '../../logic/geo.js';
import { KIDS } from '../../content/puzzles.js';
import { HINT, NOTES, WORDS } from '../../content/story.js';
import { portrait } from '../../art/characters.js';
import { ticket } from '../../art/ui.js';
import { spreadPins, placeLabels, box } from '../../logic/labels.js';

const NS = 'http://www.w3.org/2000/svg';

/** Shared: a square globe canvas centred in the board with an overlay layer for pins and beads. */
function globeBoard(ctx, play, opts) {
  const inner = play.boardEl;
  inner.innerHTML = '<canvas class="gcanvas" aria-label="A globe you can turn"></canvas><div class="glayer"></div>';
  inner.style.background = '#14264A';
  const canvas = inner.querySelector('.gcanvas');
  const layer = inner.querySelector('.glayer');
  const globe = createGlobe(canvas, { land: [], palette: 'night', rot: opts.rot, idle: 0, reduce: ctx.reduce, ...opts.globe });
  loadGlobe().then((g) => globe.setOpts({ land: g.land })).catch(() => {});
  const size = () => {
    const r = inner.getBoundingClientRect();
    // 24px of navy all round the globe, and a footer strip for the "Turn the globe" cue
    const foot = r.height > 300 ? 38 : 30;
    const s = Math.max(60, Math.min(r.width - 48, r.height - 24 - foot - 12));
    const top = 24;
    Object.assign(canvas.style, { left: `${(r.width - s) / 2}px`, top: `${top}px`, width: `${s}px`, height: `${s}px` });
    Object.assign(layer.style, { left: `${(r.width - s) / 2}px`, top: `${top}px`, width: `${s}px`, height: `${s}px` });
    layer.dataset.pad = String(top);
    layer.dataset.pw = String((r.width - s) / 2);
    globe.redraw();
  };
  size();
  // She may not know a globe turns: a drawn hand and arrow say so, Stella says so once, and an idle globe gives a small nudge
  const cue = document.createElement('div');
  cue.className = 'turncue';
  cue.innerHTML = '<svg viewBox="0 0 120 60" aria-hidden="true"><path d="M14 44 Q60 4 106 44" fill="none" stroke="#FFF8E6" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/><path d="M106 44 l-14 -3 M106 44 l-4 -14" stroke="#FFF8E6" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="60" cy="28" r="9" fill="#F4B731" stroke="#14264A" stroke-width="3"/></svg><span>Turn the globe</span>';
  inner.append(cue);
  let cueGone = false;
  const hideCue = () => { if (cueGone) return; cueGone = true; cue.classList.add('gone'); setTimeout(() => cue.remove(), 600); clearTimeout(nudgeTimer); };
  canvas.addEventListener('pointerdown', hideCue);
  /** Turn smoothly to face a place (the short way round). */
  let raf = 0;
  const turnSmooth = (ll, ms = 800) => {
    cancelAnimationFrame(raf);
    const from = globe.rot.slice();
    const to = [ll[0], Math.max(-45, Math.min(55, ll[1]))];
    let dl = ((to[0] - from[0] + 540) % 360) - 180;
    if (ctx.reduce) { globe.turnTo(to); return; }
    const t0 = performance.now();
    const step = (t) => { const k = Math.min(1, (t - t0) / ms); const e = k * k * (3 - 2 * k); globe.turnTo([from[0] + dl * e, from[1] + (to[1] - from[1]) * e]); if (k < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  const nudge = () => { const r = globe.rot; turnSmooth([r[0] + 14, r[1]], 1100); };
  let nudgeTimer = setTimeout(function again() { if (cueGone) return; nudge(); nudgeTimer = setTimeout(again, 7000); }, 6000);
  const sayTimer = setTimeout(() => play.say('Turn the globe with your finger.'), 1400);
  const stop = () => { clearTimeout(nudgeTimer); clearTimeout(sayTimer); cancelAnimationFrame(raf); };
  /**
   * Pins that would land on top of each other are pushed apart along a short leader line to their true place and kept inside the
   * board; each pin's name then takes a free spot round it, clear of every other name, every other pin and the turn cue.
   * items: [{ el, label, x, y, fixed, r }] in layer px.
   */
  const spread = (items, min = 80) => {
    const pad = Number(layer.dataset.pad || 0);
    const pw = Number(layer.dataset.pw || 0);
    const lw = layer.offsetWidth;
    const lh = layer.offsetHeight;
    const out = spreadPins(items, { min, bounds: { l: 34 - pw, r: lw + pw - 34, t: 34 - pad, b: lh + 8 } });
    let leaders = layer.querySelector('.leaders');
    if (!leaders) { leaders = document.createElementNS(NS, 'svg'); leaders.setAttribute('class', 'leaders'); leaders.setAttribute('aria-hidden', 'true'); layer.prepend(leaders); }
    leaders.setAttribute('width', lw); leaders.setAttribute('height', lh);
    leaders.style.overflow = 'visible';
    leaders.innerHTML = out.filter((o) => Math.hypot(o.px - o.x, o.py - o.y) > 10).map((o) => `<circle cx="${o.x}" cy="${o.y}" r="4" fill="#FFF8E6"/><path d="M${o.x} ${o.y} L${o.px} ${o.py}" stroke="#FFF8E6" stroke-width="2.5" stroke-dasharray="1 5" stroke-linecap="round"/>`).join('');
    for (const o of out) { o.el.style.left = `${o.px}px`; o.el.style.top = `${o.py}px`; }
    // names
    const lr = layer.getBoundingClientRect();
    const br = inner.getBoundingClientRect();
    const keepout = [];
    if (!cueGone && cue.isConnected) { const c = cue.getBoundingClientRect(); keepout.push(box(c.left - lr.left - 14, c.top - lr.top - 4, c.width + 28, c.height + 8)); }
    const named = out.filter((o) => o.label);
    for (const o of named) { o.label.style.left = '0px'; o.label.style.top = '0px'; o.label.style.transform = 'none'; o.label.style.margin = '0'; }
    const spots = placeLabels(named.map((o) => ({ px: o.px, py: o.py, r: o.r || 28, w: o.label.offsetWidth, h: o.label.offsetHeight })), { bounds: box(br.left - lr.left + 2, br.top - lr.top + 2, br.width - 4, br.height - 4), keepout });
    named.forEach((o, i) => {
      const host = o.label.offsetParent || o.el;
      o.label.style.left = `${host.clientWidth / 2 + spots[i].dx}px`;
      o.label.style.top = `${host.clientHeight / 2 + spots[i].dy}px`;
    });
    return out;
  };
  return { canvas, layer, globe, size, inner, turnSmooth, hideCue, stop, spread };
}

/** The shortest string: drag the bead over the round world until the thread is taut (design 3.4, string). */
export function createString(ctx, play, saved) {
  const p = play.puzzle;
  const A = p.a.ll;
  const B = p.b.ll;
  const shortest = km(A, B);
  const mid = (() => { const a = project(A, WORLD_FIT); const b = project(B, WORLD_FIT); return invert([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], WORLD_FIT); })();
  const state = { handle: saved?.handle || mid, rot: saved?.rot || [60, 50] };
  const flatLen = km(A, mid) + km(mid, B);
  let solvedNow = false;
  const gb = globeBoard(ctx, play, { rot: state.rot });
  const { globe, layer } = gb;
  layer.innerHTML = `<div class="pintag" data-p="a">${ctx.esc(p.a.name)}</div><div class="pintag" data-p="b">${ctx.esc(p.b.name)}</div><div class="bead" role="button" aria-label="The string's bead" tabindex="0"><i></i></div>`;
  const beadEl = layer.querySelector('.bead');
  const tagA = layer.querySelector('[data-p=a]');
  const tagB = layer.querySelector('[data-p=b]');
  const ratio = () => (km(A, state.handle) + km(state.handle, B)) / shortest;
  const coils = () => Math.max(0, Math.min(6, Math.round((ratio() - 1) / 0.025)));

  const place = (el, ll, dy = 0) => { const q = globe.project(ll); el.style.display = q.visible ? '' : 'none'; el.style.left = `${q.x}px`; el.style.top = `${q.y + dy}px`; };
  const sync = () => { place(tagA, A, -24); place(tagB, B, -24); place(beadEl, state.handle); beadEl.classList.toggle('gold', solvedNow); };
  const setStrings = () => globe.setOpts({ strings: [{ pts: [A, state.handle, B], color: solvedNow ? '#F4B731' : '#FFF8E6', width: 3.4 }], after: () => sync() });
  setStrings();
  globe.setOpts({ after: () => sync() });

  const spool = () => {
    const box = play.panelEl;
    const n = coils();
    const far = ratio() > 1.5;
    box.innerHTML = `<div class="spool" aria-label="The thread spool"><div class="sp-reel"><i></i></div><div class="sp-coils">${Array.from({ length: 6 }, (_, i) => `<b class="${i < n ? 'out' : ''}"></b>`).join('')}</div></div><div class="cardtag sp-note"><span class="ct-text">${solvedNow ? 'The thread is taut.' : far ? NOTES.moreThread : 'Pull the string tight.'}</span></div>`;
  };
  spool();

  // dragging the bead over the sphere
  let drag = null;
  beadEl.addEventListener('pointerdown', (e) => {
    if (play.phase === 'solved') return;
    e.preventDefault(); e.stopPropagation();
    beadEl.setPointerCapture(e.pointerId);
    drag = e.pointerId;
    ctx.sfx.pluck();
    play.wake();
  });
  beadEl.addEventListener('pointermove', (e) => {
    if (drag !== e.pointerId) return;
    const r = gb.canvas.getBoundingClientRect();
    const ll = globe.fromPoint(e.clientX - r.left, e.clientY - r.top - 26);
    if (!ll) return;
    state.handle = ll;
    globe.redraw();
    spool();
    setStrings();
  });
  const release = (e) => {
    if (drag !== e.pointerId) return;
    drag = null;
    if (ratio() - 1 <= 0.06) snap(); else if (ratio() > 1.5 && ratio() < 4) ctx.sfx.aside();
    play.changed();
  };
  beadEl.addEventListener('pointerup', release);
  beadEl.addEventListener('pointercancel', release);

  function nearestOnCircle(h) {
    const a = toVec(A); const b = toVec(B);
    const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const nl = Math.hypot(...n);
    const nn = n.map((v) => v / nl);
    const v = toVec(h);
    const d = v[0] * nn[0] + v[1] * nn[1] + v[2] * nn[2];
    const q = v.map((x, i) => x - d * nn[i]);
    const ql = Math.hypot(...q);
    return toLonLat(q.map((x) => x / ql));
  }
  function snap() {
    const to = nearestOnCircle(state.handle);
    const from = state.handle;
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / (ctx.reduce ? 1 : 320));
      const e = 1 - (1 - k) ** 3;
      state.handle = slerp(from, to, e);
      globe.redraw(); setStrings(); spool();
      if (k < 1) requestAnimationFrame(step); else finish();
    };
    requestAnimationFrame(step);
  }
  function finish() {
    if (ratio() <= 1 + p.tol) {
      solvedNow = true;
      beadEl.classList.add('gold');
      setStrings(); spool(); globe.redraw();
      ctx.sfx.tick();
      play.say('The shortest way goes over the top of the world.');
      insetMap();
      play.solved({ line: undefined });
      ctx.later(() => ctx.say('On a flat map the shortest way looks curved.', { who: 'stella' }), 3600);
    }
  }
  function insetMap() {
    if (layer.querySelector('.inset-map')) return;
    loadGlobe().then((g) => {
      const W = 220; const H = 120;
      const sx = W / 960; const sy = H / 500;
      const pts = (ll) => { const q = project(ll, WORLD_FIT); return [q[0] * sx, q[1] * sy]; };
      const land = g.land.map((ring) => `M${ring.map((c) => pts(c).map((v) => v.toFixed(1)).join(' ')).join(' L')}Z`).join('');
      const arc = Array.from({ length: 41 }, (_, i) => pts(slerp(A, B, i / 40)));
      const box = document.createElement('div');
      box.className = 'inset-map';
      box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-label="The same string on a flat map"><rect width="${W}" height="${H}" fill="#BBD9DD"/><path d="${land}" fill="#E9DDBA" stroke="#14264A" stroke-width="0.6"/><path d="M${arc.map((q) => q.join(' ')).join(' L')}" fill="none" stroke="#E5472B" stroke-width="2.4"/><path d="M${pts(A).join(' ')} L${pts(B).join(' ')}" fill="none" stroke="#14264A" stroke-width="1.4" stroke-dasharray="4 3"/></svg>`;
      gb.inner.append(box);
    });
  }
  if (play.phase === 'solved') { solvedNow = true; setStrings(); spool(); insetMap(); }

  return {
    serialise: () => ({ handle: state.handle.slice(), rot: globe.rot.slice() }),
    relayout() { gb.size(); sync(); },
    hint(level) {
      return {
        line: level === 1 ? HINT.look : level === 2 ? HINT.string : HINT.show,
        act: () => {
          gb.hideCue();
          beadEl.classList.add('pulse'); setTimeout(() => beadEl.classList.remove('pulse'), 2600);
          if (level >= 3) { state.handle = nearestOnCircle(state.handle); const a = state.handle; state.handle = p.solution.handle; globe.redraw(); setStrings(); spool(); finish(); }
        },
      };
    },
    firstDoor: () => ({ place: KIDS[p.to].place, kid: p.to }),
    onPost() {},
    testState: () => ({ placed: { handle: state.handle }, seated: [] }),
    testRects: () => ({ bead: ctx.rect(beadEl) }),
    solution() {
      if (solvedNow) return [];
      const r = gb.canvas.getBoundingClientRect();
      // turn so the target is on the near side, then drag the bead there
      globe.turnTo([p.solution.handle[0], Math.min(60, p.solution.handle[1])]);
      globe.draw();
      sync();
      const q = globe.project(p.solution.handle);
      const b = ctx.rect(beadEl);
      return [{ drag: [[b.cx, b.cy], [r.left + q.x, r.top + q.y + 26]] }];
    },
    longest: () => ({ line: 'The shortest way goes over the top of the world.'.length }),
    destroy() { gb.stop(); globe.destroy(); },
  };
}

/** The thank-you tour: five stops, one bag of fish, a short round trip (design 3.4, tour). */
export function createTour(ctx, play, saved) {
  const p = play.puzzle;
  const order = [...(saved?.order || [])];
  const gb = globeBoard(ctx, play, { rot: [40, 38] });
  const { globe, layer } = gb;
  const stops = p.stops;
  layer.innerHTML = `<div class="gpin home" aria-label="Stella's chimney"><span>Home</span></div>${stops.map((s) => `<button type="button" class="gpin" data-id="pin.${s.id}" aria-label="${ctx.esc(s.name)}"><span class="gp">${portrait(KIDS[s.kid].look)}</span><b>${ctx.esc(s.name)}</b></button>`).join('')}`;
  const pins = new Map(stops.map((s) => [s.id, layer.querySelector(`[data-id="pin.${s.id}"]`)]));
  const homeEl = layer.querySelector('.home');
  const legs = () => {
    const seq = [p.home.ll, ...order.map((id) => stops.find((s) => s.id === id).ll)];
    if (order.length === stops.length) seq.push(p.home.ll);
    const out = [];
    let sum = 0;
    for (let i = 0; i < seq.length - 1; i += 1) { const d = km(seq[i], seq[i + 1]); sum += d; out.push({ a: seq[i], b: seq[i + 1], km: Math.round(d), sum, ok: sum <= p.bagKm }); }
    return out;
  };
  const sync = () => {
    const items = [];
    for (const s of stops) { const q = globe.project(s.ll); const el = pins.get(s.id); el.style.display = q.visible ? '' : 'none'; el.classList.toggle('used', order.includes(s.id)); if (q.visible) items.push({ el, label: el.querySelector('b'), r: 28, x: q.x, y: q.y }); }
    const q = globe.project(p.home.ll);
    homeEl.style.display = q.visible ? '' : 'none';
    if (q.visible) items.push({ el: homeEl, label: homeEl.querySelector('span'), r: 20, x: q.x, y: q.y, fixed: true });
    gb.spread(items);
  };
  const refresh = () => {
    const L = legs();
    globe.setOpts({ routes: L.map((l) => ({ a: l.a, b: l.b, color: l.ok ? '#F4B731' : '#9AA0A8', dash: l.ok, lift: 0.08 })), after: sync });
    globe.redraw();
    renderPanel(L);
  };
  const renderPanel = (L) => {
    const total = L.length ? L[L.length - 1].sum : 0;
    const left = Math.max(0, p.bagKm - total);
    const fillPct = Math.max(0, Math.min(100, (left / p.bagKm) * 100));
    play.panelEl.innerHTML = `<div class="bag"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M12 22 Q30 8 48 22 L52 54 H8 Z" fill="#C98F2D"/><path d="M16 22 Q30 12 44 22" stroke="#14264A" stroke-width="3" fill="none"/><path d="M22 36 q8 -8 16 0 q-8 8 -16 0 Z" fill="#FFF8E6"/></svg><div class="bagbar" aria-label="Fish left in the bag"><i style="width:${fillPct}%"></i></div></div>
      <ol class="slots">${stops.map((s, i) => { const id = order[i]; const st = id ? stops.find((x) => x.id === id) : null; const leg = L[i]; return `<li><button type="button" class="slot ${st ? 'full' : ''} ${leg && !leg.ok ? 'dry' : ''}" data-id="slot.${i}" aria-label="${st ? `Stop ${i + 1}: ${ctx.esc(st.name)}` : `Empty stop ${i + 1}`}"><span class="sn">${i + 1}</span><span class="st">${st ? ctx.esc(st.name) : `Stop ${i + 1}`}</span><span class="sk">${leg ? `${leg.km.toLocaleString('en-US')} km` : ''}</span></button></li>`; }).join('')}</ol>`;
    play.panelEl.querySelectorAll('.slot').forEach((b, i) => ctx.bind(b, () => { if (order[i]) { order.length = i; ctx.sfx.pluck(); refresh(); play.changed(); } }));
  };
  const add = (id) => {
    if (order.includes(id) || play.phase === 'solved') return;
    order.push(id);
    ctx.sfx.seat();
    ctx.speakText(stops.find((s) => s.id === id).name);
    refresh();
    play.changed();
    const L = legs();
    if (order.length === stops.length) {
      if (L[L.length - 1].ok) { ctx.sfx.tick(); play.solved({ line: 'A round trip, and fish to spare.' }); }
      else { ctx.sfx.aside(); play.pose(null, 'droop', 2200); play.say(NOTES.bag); }
    } else if (L.length && !L[L.length - 1].ok) { play.say(NOTES.bag); }
  };
  for (const [id, el] of pins) ctx.bind(el, () => add(id));
  refresh();
  if (order.length === stops.length && legs().slice(-1)[0].ok) play.solved({});

  return {
    serialise: () => ({ order: [...order] }),
    relayout() { gb.size(); sync(); },
    hint(level) {
      const next = p.solution.find((id) => !order.includes(id));
      return {
        line: level === 1 ? HINT.look : level === 2 ? HINT.tour : HINT.show,
        act: () => {
          const sn = stops.find((x) => x.id === next); if (sn) gb.turnSmooth(sn.ll); gb.hideCue();
          const el = pins.get(next); el?.classList.add('pulse'); setTimeout(() => el?.classList.remove('pulse'), 2600);
          if (level >= 3) { if (order.some((id, i) => id !== p.solution[i])) { order.length = 0; } add(p.solution.find((id) => !order.includes(id))); }
        },
      };
    },
    undo() { if (order.length && play.phase !== 'solved') { order.pop(); refresh(); play.changed(); } },
    firstDoor: () => { const s = stops.find((x) => x.id === order[0]) || stops[0]; return { place: KIDS[s.kid].place, kid: s.kid, short: true }; },
    onPost() {},
    testState: () => ({ placed: { order: [...order] }, seated: [...order] }),
    testRects: () => ({ pins: Object.fromEntries(stops.map((s) => [s.id, ctx.rect(pins.get(s.id))])) }),
    solution() {
      const next = p.solution.find((id) => !order.includes(id));
      if (!next || play.phase === 'solved') return [];
      // turn the globe so the next stop faces the viewer, then tap its pin
      const s = stops.find((x) => x.id === next);
      globe.turnTo([s.ll[0], Math.max(-40, Math.min(50, s.ll[1]))]);
      globe.draw(); sync();
      const r = ctx.rect(pins.get(next));
      return [{ tap: [r.cx, r.cy] }];
    },
    longest: () => ({ line: NOTES.bag.length }),
    destroy() { gb.stop(); globe.destroy(); },
  };
}

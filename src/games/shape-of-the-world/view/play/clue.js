import { cardHolds, setOf } from '../../logic/clues.js';
import { holding, caption, bandsOf, LINES, NILE } from '../../logic/stencils.js';
import { project } from '../../logic/geo.js';
import { regionFrame, boxCenter } from '../../logic/placing.js';
import { loadAtlas } from '../../logic/atlas.js';
import { FACTS } from '../../content/facts.js';
import { PLACE } from '../../content/places.js';
import { KIDS } from '../../content/puzzles.js';
import { HINT, NOTES, DOOR, WORDS } from '../../content/story.js';
import { icon } from '../../art/icons.js';
import { ticket, speaker } from '../../art/ui.js';
import { friend } from '../../art/characters.js';

const NS = 'http://www.w3.org/2000/svg';
const COLORS = ['#F4B731', '#F2705C', '#1D8F94', '#9AAE35', '#D13F7A', '#5BB4DC', '#E5472B', '#7A4FD0', '#F57C1F', '#2F8F6B'];
const shadeOf = (c) => ({ '#F4B731': '#C98F2D', '#F2705C': '#C4503F', '#1D8F94': '#146A6F', '#9AAE35': '#74852A', '#D13F7A': '#A22E5E', '#5BB4DC': '#3B88AA', '#E5472B': '#B33520', '#7A4FD0': '#5A3AA0', '#F57C1F': '#C25F14', '#2F8F6B': '#1F6A4E' }[c] || '#14264A');

/** Clue cards, stencils and ticks: eleven puzzles share this one view (design 3.4). */
export function createClue(ctx, play, saved) {
  const p = play.puzzle;
  const { hand } = play;
  const assign = Boolean(p.assign);
  const board = p.board;
  const state = { card: saved?.card ?? null, flags: { ...(saved?.flags || {}) }, peeked: Boolean(saved?.peeked), choice: saved?.choice ?? null, visited: [...(saved?.visited || [])] };
  const letters = assign ? p.letters : null;
  let sel = assign ? (letters.find((l) => !state.flags[l.id])?.id || letters[0].id) : null;
  let atlas = null;
  let svg = null;
  let frame = null;
  let scale = 1;
  let fit = null;
  const paths = new Map();
  let stencilG = null;
  let flagTimer = 0;
  let firstUse = new Set();
  let solvedDoor = null;
  const cardsOf = (letterId) => (assign ? letters.find((l) => l.id === letterId).cards : p.cards);
  const visibleCards = () => p.cards.filter((c) => !p.sealed || c.outside !== false || state.choice === 'peek');
  const speakerFor = (text) => ctx.speakText(text);

  const shapeOf = (id) => { const pl = PLACE[id]; return atlas[pl.map].shapes[pl.geo]; };
  const inkOf = (id) => COLORS[p.pool.indexOf(id) % COLORS.length];

  function build() {
    const inner = play.boardEl;
    inner.innerHTML = '';
    const r = inner.getBoundingClientRect();
    const aspect = Math.max(0.5, (r.width || 640) / (r.height || 440));
    const m = atlas[board];
    fit = m.fit || null;
    frame = regionFrame(p.pool.map((id) => shapeOf(id).b), m.vb, { aspect, pad: 0.08 });
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'map');
    svg.setAttribute('viewBox', frame.join(' '));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `A map with ${p.pool.length} places`);
    const [fx, fy, fw, fh] = frame;
    scale = (r.width || 640) / fw;
    const k = 1 / scale;
    let land = '';
    for (const [geo, s] of Object.entries(m.shapes)) {
      if (!p.pool.some((id) => PLACE[id].geo === geo && PLACE[id].map === board)) land += `<path d="${s.d}" fill="#E9DDBA" stroke="#14264A" stroke-opacity="0.45" stroke-width="${0.8 * k}"/>`;
    }
    const inset = board === 'us' && m.insets ? m.insets.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#14264A" stroke-width="${1.4 * k}" stroke-dasharray="${4 * k} ${3 * k}"/>`).join('') : '';
    svg.innerHTML = `<defs><pattern id="warm-${p.id}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="2" fill="#F2705C" opacity="0.8"/></pattern><pattern id="cold-${p.id}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="2" fill="#274BA0" opacity="0.7"/></pattern><pattern id="mild-${p.id}" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="3.5" cy="3.5" r="2" fill="#2F8F6B" opacity="0.7"/></pattern></defs>
      <rect x="${fx - 300}" y="${fy - 300}" width="${fw + 600}" height="${fh + 600}" fill="${board === 'us' ? '#D6E6E3' : '#BBD9DD'}"/><g class="land">${land}</g>${inset}<g class="stencil-under"></g><g class="pool"></g><g class="stencil-over"></g><g class="pins"></g><g class="tags"></g><g class="flags"></g><g class="ghostg"></g>`;
    inner.append(svg);
    const pool = svg.querySelector('.pool');
    for (const id of p.pool) {
      const s = shapeOf(id);
      const col = inkOf(id);
      const g = document.createElementNS(NS, 'g');
      g.dataset.id = id;
      g.innerHTML = `<path d="${s.d}" fill="#14264A" opacity="0.3" transform="translate(${4 * k} ${6 * k})"/><path d="${s.d}" fill="${shadeOf(col)}" transform="translate(${2 * k} ${3 * k})"/><path class="fill" d="${s.d}" fill="${col}"/><path d="${s.d}" fill="none" stroke="#14264A" stroke-width="${1.1 * k}" stroke-linejoin="round"/>`;
      pool.append(g);
      paths.set(id, g.querySelector('.fill'));
    }
    // town pins on the world map: a round enamel dot with a flag
    if (board === 'world' && fit) {
      const pg = svg.querySelector('.pins');
      for (const id of p.pool) {
        const home = FACTS[id]?.home;
        if (!home) continue;
        const [x, y] = project([home[2], home[1]], fit);
        pg.insertAdjacentHTML('beforeend', `<g class="pin" data-id="${id}" transform="translate(${x} ${y})"><circle r="${7.5 * k}" fill="#FFF8E6" stroke="#14264A" stroke-width="${2 * k}"/><circle r="${3 * k}" fill="#E5472B"/><path d="M0 ${-7.5 * k} v${-9 * k} l${8 * k} ${3 * k} l${-8 * k} ${3 * k}" fill="#14264A"/></g>`);
      }
    }
    for (const id of Object.values(state.flags)) drawFlag(id, false);
    if (state.card) drawStencil(state.card, true);
  }

  const centerIn = (id) => {
    // a point surely inside the shape, near its box centre
    const path = paths.get(id);
    const [bx, by, bw, bh] = shapeOf(id).b;
    const [cx, cy] = boxCenter([bx, by, bw, bh]);
    if (path.isPointInFill(new DOMPoint(cx, cy))) return [cx, cy];
    for (let rr = 2; rr < 80; rr += 2) for (let a = 0; a < 6.28; a += 0.45) { const x = cx + Math.cos(a) * rr; const y = cy + Math.sin(a) * rr; if (path.isPointInFill(new DOMPoint(x, y))) return [x, y]; }
    return [cx, cy];
  };
  const toUnits = (cx, cy) => { const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy; const q = pt.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
  const toPage = (x, y) => { const pt = svg.createSVGPoint(); pt.x = x; pt.y = y; const q = pt.matrixTransform(svg.getScreenCTM()); return [q.x, q.y]; };
  const placeAt = (pageX, pageY) => {
    const [ux, uy] = toUnits(pageX, pageY);
    const slop = 28 / scale;
    let best = null;
    let bd = Infinity;
    for (const id of p.pool) {
      const path = paths.get(id);
      const [bx, by, bw, bh] = shapeOf(id).b;
      const inside = path.isPointInFill(new DOMPoint(ux, uy));
      const near = ux >= bx - slop && ux <= bx + bw + slop && uy >= by - slop && uy <= by + bh + slop;
      if (!inside && !near) continue;
      const [mx, my] = boxCenter([bx, by, bw, bh]);
      const d = Math.hypot(ux - mx, uy - my) - (inside ? 1e6 : 0);
      if (d < bd) { bd = d; best = id; }
    }
    return best;
  };

  // ------------------------------------------------------------------ stencils
  function drawStencil(cid, quiet) {
    const g = svg.querySelector('.stencil-over');
    const gu = svg.querySelector('.stencil-under');
    g.innerHTML = ''; gu.innerHTML = '';
    if (!cid) return;
    const cards = assign ? cardsOf(sel) : p.cards;
    const card = cards.find((c) => c.id === cid);
    if (!card) return;
    const k = 1 / scale;
    const [fx, fy, fw, fh] = frame;
    const pat = (n) => `url(#${n}-${p.id})`;
    const hit = holding(card, p.pool, board);
    const glow = (id, col = '#F4B731', w = 5) => { const s = shapeOf(id); g.insertAdjacentHTML('beforeend', `<path d="${s.d}" fill="${col}" fill-opacity="0.45" stroke="${col}" stroke-width="${w * k}" stroke-linejoin="round"/>`); };
    if (fit && ['zone', 'hemi'].includes(card.type)) {
      const bands = bandsOf(card);
      const fill = card.type === 'zone' ? (card.arg === 'tropics' ? 'warm' : card.arg === 'arctic' ? 'cold' : 'mild') : 'cold';
      for (const [a, b] of bands) {
        const y1 = project([0, Math.max(a, b)], fit)[1];
        const y2 = project([0, Math.min(a, b)], fit)[1];
        gu.insertAdjacentHTML('beforeend', `<rect x="${fx - 300}" y="${Math.min(y1, y2)}" width="${fw + 600}" height="${Math.abs(y2 - y1)}" fill="${pat(fill)}" opacity="0.85"/>`);
      }
      for (const [name, lat] of LINES) {
        if (card.type === 'zone' && card.arg === 'arctic' && lat !== 66.5635) continue;
        const y = project([0, lat], fit)[1];
        if (y < fy - 4 || y > fy + fh + 4) continue;
        g.insertAdjacentHTML('beforeend', `<path d="M${fx - 300} ${y} H${fx + fw + 300}" stroke="#14264A" stroke-width="${1.6 * k}" stroke-dasharray="${8 * k} ${5 * k}"/><text x="${fx + 8 * k}" y="${y - 5 * k}" font-family="Andika" font-weight="700" font-size="${14 * k}" fill="#14264A">${name}</text>`);
      }
      svg.querySelectorAll('.pin').forEach((pin) => { const id = pin.dataset.id; if (cardHolds(card, id, board)) pin.classList.add('glow'); else pin.classList.remove('glow'); });
      for (const id of hit) glow(id, '#F4B731', 3);
    } else if (card.type === 'water') {
      for (const id of hit) { const s = shapeOf(id); g.insertAdjacentHTML('beforeend', `<path d="${s.d}" fill="none" stroke="#5BB4DC" stroke-width="${9 * k}" stroke-linejoin="round" opacity="0.7"/><path d="${s.d}" fill="none" stroke="#FFF8E6" stroke-width="${3 * k}" stroke-linejoin="round" stroke-dasharray="${2 * k} ${5 * k}"/>`); }
    } else if (card.type === 'cont') {
      for (const id of hit) glow(id);
    } else if (card.type === 'landlocked' || card.type === 'fjords') {
      for (const id of hit) { const [cx, cy] = centerIn(id); g.insertAdjacentHTML('beforeend', card.type === 'landlocked' ? `<g transform="translate(${cx} ${cy})"><circle r="${13 * k}" fill="#FFF8E6" stroke="#274BA0" stroke-width="${3 * k}" stroke-dasharray="${4 * k} ${3 * k}"/><path d="M${-8 * k} ${2 * k} q${4 * k} ${-6 * k} ${8 * k} 0 t${8 * k} 0" fill="none" stroke="#274BA0" stroke-width="${2.4 * k}"/><path d="M${-9 * k} ${9 * k} L${9 * k} ${-9 * k}" stroke="#E5472B" stroke-width="${3 * k}"/></g>` : `<path d="M${cx - 10 * k} ${cy - 8 * k} l${10 * k} ${16 * k} l${10 * k} ${-16 * k} l${-10 * k} ${6 * k} Z" fill="#5BB4DC" stroke="#14264A" stroke-width="${1.6 * k}"/>`); }
    } else if (card.type === 'river') {
      if (fit) {
        const pts = NILE.map(([la, lo]) => project([lo, la], fit));
        g.insertAdjacentHTML('beforeend', `<path d="M${pts.map((q) => q.join(' ')).join(' L')}" fill="none" stroke="#5BB4DC" stroke-width="${5 * k}" stroke-linecap="round"/><path d="M${pts.map((q) => q.join(' ')).join(' L')}" fill="none" stroke="#FFF8E6" stroke-width="${1.6 * k}" stroke-dasharray="${2 * k} ${5 * k}"/>`);
      }
      for (const id of hit) glow(id, '#5BB4DC', 2);
    } else if (card.type === 'nei' || card.type === 'touch') {
      const [side, nb] = card.type === 'nei' ? card.arg : [null, card.arg];
      const ref = PLACE[nb] ? nb : null;
      if (ref && paths.has(ref) === false) { /* neighbour may be outside the pool: draw it anyway from the atlas */ }
      const pl = PLACE[nb];
      if (pl) { const s = atlas[pl.map].shapes[pl.geo]; g.insertAdjacentHTML('beforeend', `<path d="${s.d}" fill="#F4B731" fill-opacity="0.7" stroke="#14264A" stroke-width="${2 * k}"/>`); }
      for (const id of hit) glow(id, '#F2705C', 3);
      if (side && pl) {
        const [cx, cy] = boxCenter(atlas[pl.map].shapes[pl.geo].b);
        const v = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] }[side];
        const L = 46 * k;
        g.insertAdjacentHTML('beforeend', `<path d="M${cx} ${cy} L${cx + v[0] * L} ${cy + v[1] * L}" stroke="#E5472B" stroke-width="${5 * k}" stroke-linecap="round"/><path d="M${cx + v[0] * L} ${cy + v[1] * L} l${(-v[0] * 14 - v[1] * 9) * k} ${(-v[1] * 14 + v[0] * 9) * k} l${v[1] * 18 * k} ${-v[0] * 18 * k} Z" fill="#E5472B"/>`);
      }
    } else if (card.type === 'shape') {
      const tag = document.createElementNS(NS, 'g');
      g.insertAdjacentHTML('beforeend', `<g transform="translate(${fx + fw - 70 * k} ${fy + 60 * k})"><rect x="${-34 * k}" y="${-26 * k}" width="${68 * k}" height="${52 * k}" fill="#FFF8E6" stroke="#14264A" stroke-width="${2 * k}"/><rect x="${-6 * k}" y="${-10 * k}" width="${28 * k}" height="${20 * k}" fill="#F2705C" stroke="#14264A" stroke-width="${1.6 * k}"/><rect x="${-26 * k}" y="${-4 * k}" width="${22 * k}" height="${8 * k}" fill="#F2705C" stroke="#14264A" stroke-width="${1.6 * k}"/></g>`);
      for (const id of hit) glow(id, '#F2705C', 2);
    }
    if (!quiet) {
      const cap = caption(card);
      if (cap && !firstUse.has(card.type + card.arg)) { firstUse.add(card.type + card.arg); if (card.type !== 'water' && card.type !== 'cont') play.say(cap, { hold: false }); }
    }
  }

  // ------------------------------------------------------------------ flags and ticks
  function tickState(placeId, letterId) {
    const cards = assign ? cardsOf(letterId) : p.cards;
    return cards.map((c) => ({ id: c.id, ok: cardHolds(c, placeId, board) }));
  }
  function drawFlag(placeId, anim = true, color = '#F4B731', label = '') {
    const k = 1 / scale;
    const [cx, cy] = centerIn(placeId);
    const g = svg.querySelector('.flags');
    g.querySelector(`[data-place="${placeId}"]`)?.remove();
    g.insertAdjacentHTML('beforeend', `<g data-place="${placeId}" class="flag ${anim ? 'drop' : ''}" transform="translate(${cx} ${cy})"><path d="M0 0 V${-34 * k}" stroke="#14264A" stroke-width="${3.4 * k}" stroke-linecap="round"/><path d="M0 ${-34 * k} L${22 * k} ${-27 * k} L0 ${-19 * k} Z" fill="${color}" stroke="#14264A" stroke-width="${1.8 * k}" stroke-linejoin="round"/><circle r="${4.4 * k}" fill="#14264A"/></g>`);
  }
  const flagKey = () => (assign ? sel : 'main');

  function tryPlace(placeId, { quiet = false } = {}) {
    if (play.phase === 'solved') return;
    if (assign) return tryAssign(placeId);
    ctx.sfx.seat();
    drawFlag(placeId);
    state.flags.main = placeId;
    if (!state.visited.includes(placeId)) state.visited.push(placeId);
    showName(placeId);
    const ticks = tickState(placeId);
    const all = ticks.every((t) => t.ok);
    renderCards(ticks);
    clearTimeout(flagTimer);
    if (all) {
      ctx.sfx.tick();
      solvedDoor = placeId;
      play.changed();
      play.solved({ line: p.sealed && state.choice === 'peek' ? undefined : `The post can find ${KIDS[p.expect.includes(placeId) && typeof p.to === 'string' ? p.to : Object.values(KIDS).find((k) => k.place === placeId)?.name?.toLowerCase() || 'them'].name || 'them'} now.`.replace('find undefined', 'find them') });
      ghost(placeId);
      return;
    }
    ctx.sfx.aside();
    ghost(placeId);
    const note = p.nearMiss?.[placeId] || NOTES.door;
    play.say(note, { who: placeId === 'WA' && p.id === 'p3.3' ? 'wes' : 'stella' });
    flagTimer = setTimeout(() => { svg?.querySelector(`.flag[data-place="${placeId}"]`)?.remove(); svg?.querySelector('.ghostg').replaceChildren(); delete state.flags.main; renderCards(null); play.changed(); }, 3200);
    play.changed();
  }

  function tryAssign(placeId) {
    const letter = letters.find((l) => l.id === sel);
    const holder = Object.entries(state.flags).find(([, v]) => v === placeId)?.[0];
    if (holder && holder !== sel) { ctx.sfx.aside(); play.say(DOOR.full); shake(placeId); return; }
    if (holder === sel) { delete state.flags[sel]; svg.querySelector(`.flag[data-place="${placeId}"]`)?.remove(); renderCards(null); renderChips(); play.changed(); return; }
    const ticks = tickState(placeId, sel);
    const ok = ticks.every((t) => t.ok);
    renderCards(ticks);
    showName(placeId);
    if (!ok) { ctx.sfx.aside(); drawFlag(placeId, true, '#C9D6E8'); setTimeout(() => svg?.querySelector(`.flag[data-place="${placeId}"]`)?.remove(), 1800); play.say(p.nearMiss?.[placeId] || NOTES.door); return; }
    if (state.flags[sel]) svg.querySelector(`.flag[data-place="${state.flags[sel]}"]`)?.remove();
    state.flags[sel] = placeId;
    ctx.sfx.tick();
    drawFlag(placeId, true, LCOL[letters.findIndex((l) => l.id === sel)]);
    const onlyOne = letters.filter((l) => !state.flags[l.id] || l.id === sel).length;
    if (setOf(letter.cards, p.pool, board).length === 1 && !state.said1) { state.said1 = true; play.say(DOOR.onlyOne); }
    const next = letters.find((l) => !state.flags[l.id]);
    if (next) sel = next.id;
    renderChips(); renderCards(null);
    play.changed();
    if (letters.every((l) => state.flags[l.id])) play.solved({ line: 'Five letters, five doors.' });
  }
  const LCOL = ['#E5472B', '#1D8F94', '#274BA0', '#D13F7A', '#9AAE35'];
  const shake = (id) => { const f = svg.querySelector(`.flag[data-place="${id}"]`); f?.classList.add('shake'); setTimeout(() => f?.classList.remove('shake'), 500); };

  function showName(placeId) {
    const k = 1 / scale;
    const tags = svg.querySelector('.tags');
    tags.innerHTML = '';
    const [cx, cy] = centerIn(placeId);
    const name = PLACE[placeId].name;
    const w = (name.length * 9.5 + 20) * k;
    tags.insertAdjacentHTML('beforeend', `<g transform="translate(${cx} ${cy + 24 * k})"><rect x="${-w / 2}" y="0" width="${w}" height="${24 * k}" fill="#FFF8E6" stroke="#14264A" stroke-width="${2 * k}"/><text y="${17 * k}" text-anchor="middle" font-family="Andika" font-weight="700" font-size="${15 * k}" fill="#14264A">${name}</text></g>`);
    setTimeout(() => { if (svg) tags.innerHTML = ''; }, 2600);
    ctx.speakText(name);
  }

  /** The torn drawing: the pen pal's crayon outline slides over the tried place (a check, never a clue). */
  function ghost(placeId) {
    const gg = svg.querySelector('.ghostg');
    gg.innerHTML = '';
    if (!p.fragment) return;
    const ans = p.expect?.[0];
    const sa = shapeOf(ans);
    const [ax, ay] = boxCenter(sa.b);
    const [tx, ty] = boxCenter(shapeOf(placeId).b);
    const k = 1 / scale;
    gg.innerHTML = `<g transform="translate(${tx - ax} ${ty - ay})"><path d="${sa.d}" fill="none" stroke="#E5472B" stroke-width="${3 * k}" stroke-linecap="round" stroke-dasharray="${9 * k} ${5 * k}" opacity="0.9"/></g>`;
    setTimeout(() => { if (svg) gg.innerHTML = ''; }, 3000);
  }

  // ------------------------------------------------------------------ panel
  function renderChips() {
    const row = play.panelEl.querySelector('.chips');
    if (!row) return;
    row.innerHTML = letters.map((l, i) => `<button type="button" class="chip ${l.id === sel ? 'sel' : ''} ${state.flags[l.id] ? 'placed' : ''}" data-id="chip.${l.id}" aria-label="Letter from ${KIDS[l.to].name ? l.from : ''}" style="--c:${LCOL[i]}"><span class="stamp">${friend(l.from)}</span></button>`).join('');
    row.querySelectorAll('.chip').forEach((b, i) => ctx.bind(b, () => { sel = letters[i].id; if (state.card) state.card = null; renderChips(); renderCards(null); drawStencil(null); }));
  }
  function renderCards(ticks) {
    const box = cardsEl;
    placeCards();
    const cards = assign ? cardsOf(sel) : p.cards;
    const tm = new Map((ticks || []).map((t) => [t.id, t.ok]));
    const placedOk = assign ? Boolean(state.flags[sel]) : play.phase === 'solved';
    box.innerHTML = cards.map((c) => {
      const hidden = p.sealed && c.outside === false && state.choice !== 'peek';
      const st = hidden ? (ticks ? (tm.get(c.id) ? 'true' : 'open') : 'faint') : placedOk ? 'true' : ticks ? (tm.get(c.id) ? 'true' : 'open') : 'faint';
      return `<div class="cardtag ${state.card === c.id ? 'active' : ''} ${hidden ? 'sealedcard' : ''}" data-id="card.${c.id}">${hidden ? `<span class="sealed-env" aria-hidden="true"></span><span class="ct-text">Sealed inside the envelope</span>` : `<i class="ring ${st}"></i><span class="ct-text">${ctx.esc(c.text)}</span>${speaker(`speak.${c.id}`)}`}</div>`;
    }).join('');
    box.querySelectorAll('.cardtag').forEach((el, i) => {
      const c = cards[i];
      ctx.bind(el, (e) => {
        if (e.target.closest('.speaker')) { speakerFor(c.text); return; }
        if (el.classList.contains('sealedcard')) return;
        state.card = state.card === c.id ? null : c.id;
        drawStencil(state.card);
        renderCards(ticks);
        play.changed();
      });
    });
  }

  const cardsEl = document.createElement('div');
  cardsEl.className = 'cards';
  /** Cards sit beside the map in the tray strip (landscape) or in the letter row (portrait). */
  function placeCards() {
    const host = ctx.layout.portrait ? play.panelEl : play.rail;
    if (cardsEl.parentElement !== host) host.prepend(cardsEl);
  }
  function buildPanel() {
    const box = play.panelEl;
    box.innerHTML = assign ? '<div class="chips"></div>' : '';
    play.rail.querySelector('.cards')?.remove();
    if (assign) renderChips();
    renderCards(null);
  }
  /** The sealed letter: keep it closed, or peek inside. Both tickets are equal and both lead to the door. */
  function sealPop() {
    if (!p.sealed || state.choice) return;
    const pop = document.createElement('div');
    pop.className = 'sealpop';
    pop.innerHTML = `<div class="sp-env" aria-hidden="true"><i class="flap"></i><i class="wax"></i></div><p>The third clue is sealed inside.</p><div class="seal-btns">${ticket({ word: 'Keep it closed', icon: 'closed', id: 'keep', ink: 'navy' })}${ticket({ word: 'Peek inside', icon: 'peek', id: 'peek', ink: 'navy' })}</div>`;
    play.boardEl.append(pop);
    ctx.bind(pop.querySelector('[data-id=keep]'), () => { state.choice = 'keep'; pop.remove(); play.changed(); play.say('We will keep it closed.'); });
    ctx.bind(pop.querySelector('[data-id=peek]'), () => { state.choice = 'peek'; state.peeked = true; pop.remove(); renderCards(null); play.changed(); ctx.sfx.paper(); play.pose('idle', 'droop', 2600); play.say('Oh. The seal is broken.'); });
  }

  // flag in the tray
  function buildTray() {
    play.rail.innerHTML = '<div class="flagtray" role="button" aria-label="Brass flag"><svg viewBox="0 0 80 100" aria-hidden="true"><path d="M26 92 V12" stroke="#C98F2D" stroke-width="8" stroke-linecap="round"/><path d="M26 12 L72 28 L26 46 Z" fill="#F4B731" stroke="#14264A" stroke-width="3" stroke-linejoin="round"/><circle cx="26" cy="92" r="7" fill="#C98F2D"/></svg><span class="nm">Flag</span></div>';
    const f = play.rail.querySelector('.flagtray');
    hand.movable(f, 'flag', {
      size: () => [64, 80],
      ghost: () => { const g = f.querySelector('svg').cloneNode(true); g.style.display = 'block'; const d = document.createElement('div'); d.append(g); return d; },
      drop: (x, y, info) => { const s = ctx.stage.getBoundingClientRect(); const id = placeAt((info.cx ?? x) + s.left, (info.cy ?? y) + s.top + 24) || placeAt(x + s.left, y + s.top); if (id) tryPlace(id); },
    });
  }

  // tapping the map tries a door
  function onBoardTap(e) {
    if (hand.held) return;
    const id = placeAt(e.clientX, e.clientY);
    if (id) { e.stopPropagation(); tryPlace(id); }
  }

  loadAtlas().then((a) => {
    atlas = a;
    build();
    buildPanel();
    buildTray();
    sealPop();
    svg.addEventListener('pointerdown', (e) => { if (!hand.held) { e.preventDefault(); onBoardTap(e); } });
    if (play.phase === 'solved' && state.flags.main) { solvedDoor = state.flags.main; renderCards(tickState(state.flags.main)); }
  }).catch(() => {});

  const alone = (card) => holding(card, p.pool, board).length;
  const firstValid = () => (assign ? p.expectAssign[sel] : p.expect.find((id) => !state.visited.includes(id)) || p.expect[0]);
  return {
    serialise: () => ({ card: state.card, flags: { ...state.flags }, peeked: state.peeked, choice: state.choice, visited: [...state.visited] }),
    relayout() { if (atlas) { build(); renderCards(null); placeCards(); } },
    hint(level) {
      if (!atlas) return null;
      const cards = assign ? cardsOf(sel) : visibleCards();
      const best = [...cards].sort((a, b) => alone(a) - alone(b))[0];
      return {
        line: level === 1 ? HINT.look : level === 2 ? HINT.tryDoor : HINT.show,
        act: () => {
          const el = cardsEl.querySelector(`[data-id="card.${best.id}"]`);
          el?.classList.add('pulse'); setTimeout(() => el?.classList.remove('pulse'), 2600);
          if (level >= 2) { state.card = best.id; drawStencil(best.id); renderCards(null); }
          if (level >= 3) { const id = firstValid(); if (assign) { tryAssign(id); } else tryPlace(id); }
        },
      };
    },
    undoDisabled() { if (assign) { const last = [...letters].reverse().find((l) => state.flags[l.id]); if (last) { svg.querySelector(`.flag[data-place="${state.flags[last.id]}"]`)?.remove(); delete state.flags[last.id]; sel = last.id; renderChips(); renderCards(null); play.changed(); } } else { svg?.querySelector('.flags').replaceChildren(); delete state.flags.main; renderCards(null); play.changed(); } },
    firstDoor: () => (assign ? { place: p.expectAssign[letters[0].id], kid: letters[0].to, short: true } : { place: solvedDoor || state.flags.main || p.expect?.[0] }),
    onPost() {},
    testState: () => ({ placed: { ...state.flags }, seated: Object.values(state.flags), door: null }),
    testRects: () => ({ cards: [...cardsEl.querySelectorAll('.cardtag')].map((e) => ctx.rect(e)), keep: ctx.rect(play.boardEl.querySelector('[data-id=keep]')), peek: ctx.rect(play.boardEl.querySelector('[data-id=peek]')) }),
    solution() {
      if (!atlas || !svg) return [];
      if (p.sealed && !state.choice) return [{ tap: (() => { const r = ctx.rect(play.boardEl.querySelector('[data-id=keep]')); return [r.cx, r.cy]; })() }];
      const out = [];
      if (assign) {
        const next = letters.find((l) => !state.flags[l.id]);
        if (!next) return [];
        if (sel !== next.id) { const r = ctx.rect(play.panelEl.querySelector(`[data-id="chip.${next.id}"]`)); return [{ tap: [r.cx, r.cy] }]; }
        const [x, y] = toPage(...centerIn(p.expectAssign[next.id]));
        return [{ tap: [x, y] }];
      }
      const id = p.expect[0];
      const [x, y] = toPage(...centerIn(id));
      return [{ tap: [x, y] }];
    },
    longest: () => ({ card: Math.max(...(p.cards || letters.flatMap((l) => l.cards)).map((c) => c.text.length)) }),
    destroy() { clearTimeout(flagTimer); },
  };
}

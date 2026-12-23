import { ticket, tool } from '../art/ui.js';
import { audrey, stella, portrait } from '../art/characters.js';
import { emblem, kindWord, kindGlyph, labelName } from '../art/emblems.js';
import { createGlobe } from '../art/globe.js';
import { loadGlobe } from '../logic/atlas.js';
import { lonLatOf, HOME } from '../logic/places-ll.js';
import { KIDS, PUZZLES } from '../content/puzzles.js';
import { PLACE } from '../content/places.js';
import { repliesOf } from '../logic/doors.js';
import { rng, hashSeed } from '../art/paint.js';
import { stand } from '../layout.js';

const SHAPES = ['shield', 'rect', 'hex', 'tag'];
const SHAPE_PATH = {
  shield: 'M8 6 H92 V62 Q92 90 50 98 Q8 90 8 62Z', rect: 'M6 8 H94 V92 H6Z', hex: 'M26 4 H74 L98 50 L74 96 H26 L2 50Z',
  tag: 'M32 4 H68 L94 26 V96 H6 V26Z',
};
const INK_PAIRS = [['#F4B731', '#1D8F94'], ['#F2705C', '#274BA0'], ['#9AAE35', '#D13F7A'], ['#5BB4DC', '#E5472B'], ['#D13F7A', '#F4B731'], ['#1D8F94', '#F57C1F']];
let labelSeq = 0;

/**
 * One luggage label as an HTML string: a flat ink shape, the picture on top, the name on a navy band underneath
 * (League Gothic, one or two lines), and a small badge for what it is. Nothing is printed over anything else.
 */
export function labelHtml(id, size = 96, { mini = false } = {}) {
  const h = hashSeed(id);
  const shape = SHAPES[h % SHAPES.length];
  const [a, b] = INK_PAIRS[(h >>> 3) % 6];
  const rot = (((h >>> 6) % 15) - 7);
  const name = labelName(id);
  const clip = `lbl-clip-${labelSeq += 1}`;
  const long = name.length > 9 && name.includes(' ');
  const fs = Math.max(15, Math.round(size * (long ? 0.15 : name.length > 7 ? 0.19 : 0.23)));
  return `<span class="lbl ${mini ? 'mini' : ''}" data-label="${id}" style="--rot:${rot}deg;width:${size}px;height:${size}px"><svg viewBox="0 0 100 100" class="lbl-bg" aria-hidden="true"><defs><clipPath id="${clip}"><path d="${SHAPE_PATH[shape]}"/></clipPath></defs><path d="${SHAPE_PATH[shape]}" fill="#14264A" opacity="0.32" transform="translate(4 5)"/><path d="${SHAPE_PATH[shape]}" fill="#FFF8E6"/><g clip-path="url(#${clip})"><rect x="0" y="0" width="100" height="58" fill="${a}" opacity="0.3"/>${mini ? '' : '<rect x="0" y="58" width="100" height="30" fill="#14264A"/>'}<rect x="0" y="88" width="100" height="12" fill="${b}"/></g><path d="${SHAPE_PATH[shape]}" fill="none" stroke="#14264A" stroke-width="3"/>${shape === 'tag' ? '<circle cx="50" cy="15" r="5" fill="#14264A"/>' : ''}</svg><span class="lbl-em">${emblem(id, a, b)}</span>${mini ? '' : `<span class="lbl-kind" title="${kindWord(id)}">${kindGlyph(id)}</span><span class="lbl-name" style="font-size:${fs}px">${name}</span>`}</span>`;
}

/** The trunk: every door she found, as a luggage label. Tap one for its postcard. */
export function mountTrunk(ctx, { from = 'veranda', chapter = null } = {}) {
  const { store } = ctx;
  const labels = store.data.stickers;
  const el = document.createElement('div');
  el.className = 'trunk-view';
  el.innerHTML = `<div class="trunk-box"><i class="strap s1"></i><i class="strap s2"></i><i class="brass tl"></i><i class="brass tr"></i><i class="brass bl"></i><i class="brass br"></i><div class="lining"></div><i class="clasp"></i></div><div class="fig aud"></div><div class="fig stl"></div>
    <div class="trunk-top">${ticket({ word: 'Back', icon: 'back', id: 'back' })}</div><div class="card-slot"></div>`;
  const q = (s) => el.querySelector(s);
  q('.aud').innerHTML = audrey('idle');
  q('.stl').innerHTML = stella('idle');
  ctx.bind(q('[data-id=back]'), () => ctx.go(from === 'rest' ? 'rest' : 'veranda', from === 'rest' ? { chapter } : {}));
  ctx.scene('veranda', { hour: store.data.chapter });
  ctx.veil(true);
  ctx.home(false);
  const place = (L) => {
    const box = q('.trunk-box');
    const bw = L.W * (L.narrow ? 0.96 : 0.94);
    const bh = L.H * (L.portrait ? (L.narrow ? 0.76 : 0.7) : 0.78);
    const top = L.H * (L.narrow ? 0.12 : 0.13);
    Object.assign(box.style, { width: `${bw}px`, height: `${bh}px`, left: `${(L.W - bw) / 2}px`, top: `${top}px` });
    const lining = q('.lining');
    lining.innerHTML = '';
    // the labels cover the whole lining: the grid is sized from how many there are, so a few labels are big and many are snug
    const side = L.narrow ? 0.05 : 0.11;
    const zw = bw * (1 - 2 * side) - 20;
    const zh = bh - 70;
    Object.assign(lining.style, { left: `${bw * side}px`, top: '26px', width: `${zw}px`, height: `${zh}px` });
    const n = Math.max(1, labels.length);
    const cols = Math.max(1, Math.min(n, Math.ceil(Math.sqrt((n * zw) / zh))));
    const rows = Math.ceil(n / cols);
    const cw = zw / cols;
    const ch = zh / rows;
    const sz = Math.round(Math.max(L.narrow ? 76 : 96, Math.min(170, Math.min(cw, ch) * 1.08)));
    const lastRow = n - cols * (rows - 1);
    labels.forEach((id, i) => {
      const r = rng(hashSeed(id));
      const col = i % cols;
      const row = Math.floor(i / cols);
      const rowN = row === rows - 1 ? lastRow : cols;
      const x0 = (zw - rowN * cw) / 2;
      const x = x0 + (col + 0.5) * cw - sz / 2 + (r() - 0.5) * Math.max(4, cw - sz * 0.9) * 0.6;
      const y = (row + 0.5) * ch - sz / 2 + (r() - 0.5) * Math.max(4, ch - sz * 0.9) * 0.6;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'lbl-btn';
      b.dataset.id = `label.${id}`;
      b.setAttribute('aria-label', `${labelName(id)}, ${kindWord(id)}`);
      b.style.cssText = `left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;z-index:${1 + Math.floor(r() * 5)}`;
      b.innerHTML = labelHtml(id, sz);
      lining.append(b);
      ctx.bind(b, () => openCard(id));
    });
    stand(q('.aud'), L.W * (L.narrow ? 0.1 : 0.075), L.H * 0.995, L.H * (L.portrait ? 0.2 : 0.27), 320 / 480);
    stand(q('.stl'), L.W * (L.narrow ? 0.9 : 0.925), L.H * 0.995, L.H * (L.portrait ? 0.2 : 0.28), 460 / 520);
    Object.assign(q('.trunk-top').style, { left: `${Math.max(72, 76 * L.u) + 28}px`, top: '12px' });
  };
  const openCard = (id) => {
    const owner = Object.values(KIDS).find((k) => k.place === id);
    const heard = (() => { for (const [pid, d] of Object.entries(store.data.done)) { if (owner && d.asked?.[Object.keys(KIDS).find((k) => KIDS[k] === owner)]) return { pid, asked: d.asked[Object.keys(KIDS).find((k) => KIDS[k] === owner)] }; } return null; })();
    const kidId = owner ? Object.keys(KIDS).find((k) => KIDS[k] === owner) : null;
    const rep = heard ? repliesOf(heard.pid, kidId) : null;
    const slot = q('.card-slot');
    slot.innerHTML = `<div class="lbl-card"><div class="lc-label">${labelHtml(id, 150)}</div><div class="lc-post">${owner ? `<div class="pc-head"><span>${ctx.esc(owner.name)}</span><span class="pc-place">${ctx.esc(PLACE[id]?.name || '')}</span></div>${rep ? `<p>${ctx.esc(rep.home)}</p><p class="${heard.asked.includes('day') ? '' : 'dim'}">${heard.asked.includes('day') ? ctx.esc(rep.day) : 'Ask?'}</p>` : '<p class="dim">Ask?</p>'}` : `<p>${ctx.esc(PLACE[id]?.fact || (id === 'STELLA' ? 'Stella carries the post.' : 'A door you found.'))}</p>`}</div>
      <div class="lc-tickets">${owner ? ticket({ word: 'Visit again', icon: 'fly', id: 'visit', ink: 'teal' }) : ''}${ticket({ word: 'Back', icon: 'back', id: 'cardback' })}</div></div>`;
    ctx.bind(slot.querySelector('[data-id=cardback]'), () => { slot.innerHTML = ''; });
    const v = slot.querySelector('[data-id=visit]');
    if (v) ctx.bind(v, () => { const pz = PUZZLES.find((x) => (Array.isArray(x.to) ? x.to : [x.to]).includes(kidId) || x.letters?.some((l) => l.to === kidId)); ctx.go('chapter', { chapter: pz?.chapter || 1 }); });
    ctx.sfx.paper();
    ctx.speakText(labelName(id));
  };
  place(ctx.layout);
  return { el, relayout: place, test: { state: () => ({ phase: 'trunk', stickers: [...labels] }), rects: () => ({ back: ctx.rect(q('[data-id=back]')) }) } };
}

/** The globe room: every delivery is a flight line. */
export function mountGlobeRoom(ctx) {
  const { store } = ctx;
  const d = store.data;
  const el = document.createElement('div');
  el.className = 'globe-room';
  const doors = d.stickers.filter((s) => Object.values(KIDS).some((k) => k.place === s));
  el.innerHTML = `<svg class="gstand" viewBox="0 0 200 240" preserveAspectRatio="none" aria-hidden="true"><circle cx="100" cy="100" r="96" fill="none" stroke="#14264A" stroke-width="13"/><circle cx="100" cy="100" r="96" fill="none" stroke="#F4B731" stroke-width="7"/><path d="M100 196 V214 M56 232 Q100 206 144 232" fill="none" stroke="#14264A" stroke-width="15" stroke-linecap="round"/><path d="M100 196 V214 M56 232 Q100 206 144 232" fill="none" stroke="#C98F2D" stroke-width="8" stroke-linecap="round"/></svg>
    <canvas class="globe-canvas" aria-label="Your globe with every letter you carried"></canvas><div class="gpins"></div><div class="fig aud"></div><div class="fig stl"></div>
    <div class="route-list">${doors.map((id) => `<span class="rl"><i></i>${ctx.esc(labelName(id))}</span>`).join('')}</div>
    <div class="trunk-top">${ticket({ word: 'Back', icon: 'back', id: 'back' })}</div><div class="card-slot"></div>`;
  const q = (s) => el.querySelector(s);
  q('.aud').innerHTML = audrey('thinking');
  q('.stl').innerHTML = stella('idle');
  ctx.bind(q('[data-id=back]'), () => ctx.go('veranda'));
  ctx.scene('night', {});
  ctx.veil(false);
  ctx.home(false);
  const canvas = q('.globe-canvas');
  const globe = createGlobe(canvas, { land: [], palette: 'night', rot: [-20, 28], idle: 4, reduce: ctx.reduce });
  loadGlobe().then((g) => globe.setOpts({ land: g.land })).catch(() => {});
  const pinsEl = q('.gpins');
  let atlas = ctx.atlas;
  const pts = () => {
    const out = [{ id: 'STELLA', ll: HOME, kind: 'home' }];
    for (const id of doors) { const ll = lonLatOf(id, atlas); const kid = Object.values(KIDS).find((k) => k.place === id); if (ll) out.push({ id, ll, kid }); }
    const tiny = d.met.filter((m) => !doors.includes(m)).slice(0, 60).map((id) => ({ id, ll: lonLatOf(id, atlas), tiny: true })).filter((x) => x.ll);
    return [...out, ...tiny];
  };
  const build = () => {
    const P = pts();
    pinsEl.innerHTML = P.map((x, i) => x.tiny ? `<i class="tinypin" data-i="${i}"></i>` : `<button type="button" class="gpin" data-i="${i}" aria-label="${ctx.esc(labelName(x.id))}"><span class="gp">${x.kid ? portrait(x.kid.look) : emblem('STELLA', '#F4B731', '#1D8F94')}</span></button>`).join('');
        let prev = HOME;
    const lines = [];
    for (const x of P.filter((y) => !y.tiny && y.id !== 'STELLA')) { lines.push({ a: prev, b: x.ll, color: '#FFF8E6', lift: 0.1, width: Math.max(4, globe.size() * 0.011) }); prev = x.ll; }
    globe.setOpts({ routes: lines, after: () => sync(P) });
    pinsEl.querySelectorAll('.gpin').forEach((b) => ctx.bind(b, () => openPin(P[+b.dataset.i])));
    globe.redraw();
  };
  /** Portrait stamps that would land on each other are pushed apart on a short leader line to their true place (Stella's chimney stays put). */
  const sync = (P) => {
    const items = [];
    pinsEl.querySelectorAll('[data-i]').forEach((e) => {
      const x = P[+e.dataset.i];
      const q2 = globe.project(x.ll);
      e.style.display = q2.visible ? '' : 'none';
      if (!q2.visible) return;
      e.style.left = `${q2.x}px`;
      e.style.top = `${q2.y}px`;
      if (!e.classList.contains('tinypin')) items.push({ e, x: q2.x, y: q2.y, px: q2.x, py: q2.y, fixed: x.kind === 'home' });
    });
    for (let pass = 0; pass < 8; pass += 1) {
      for (let i = 0; i < items.length; i += 1) for (let j = i + 1; j < items.length; j += 1) {
        const a = items[i]; const b = items[j];
        const dx = b.px - a.px; const dy = b.py - a.py; const dist = Math.hypot(dx, dy) || 0.01;
        if (dist >= 62) continue;
        const k = 62 - dist; const ux = dx / dist || 1; const uy = dy / dist;
        if (a.fixed) { b.px += ux * k; b.py += uy * k; } else if (b.fixed) { a.px -= ux * k; a.py -= uy * k; } else { a.px -= (ux * k) / 2; a.py -= (uy * k) / 2; b.px += (ux * k) / 2; b.py += (uy * k) / 2; }
      }
    }
    let lead = pinsEl.querySelector('.leaders');
    if (!lead) { lead = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); lead.setAttribute('class', 'leaders'); lead.setAttribute('aria-hidden', 'true'); pinsEl.prepend(lead); }
    lead.innerHTML = items.filter((o) => Math.hypot(o.px - o.x, o.py - o.y) > 8).map((o) => `<circle cx="${o.x}" cy="${o.y}" r="4" fill="#FFF8E6"/><path d="M${o.x} ${o.y} L${o.px} ${o.py}" stroke="#FFF8E6" stroke-width="2.5" stroke-dasharray="1 5" stroke-linecap="round"/>`).join('');
    for (const o of items) { o.e.style.left = `${o.px}px`; o.e.style.top = `${o.py}px`; }
  };
  const openPin = (x) => {
    const slot = q('.card-slot');
    const kidId = x.kid ? Object.keys(KIDS).find((k) => KIDS[k] === x.kid) : null;
    slot.innerHTML = `<div class="lbl-card"><div class="lc-label">${labelHtml(x.id, 130)}</div><div class="lc-post"><p>${ctx.esc(x.kid ? `${x.kid.name} lives in ${x.kid.town}.` : 'Stella lives here, on the post office chimney.')}</p></div><div class="lc-tickets">${ticket({ word: 'Back', icon: 'back', id: 'cardback' })}</div></div>`;
    ctx.bind(slot.querySelector('[data-id=cardback]'), () => { slot.innerHTML = ''; });
    ctx.speakText(x.kid ? `${x.kid.name} lives in ${x.kid.town}.` : 'Stella lives on the post office chimney.');
  };
  const relayout = (L) => {
    const s = Math.min(L.W * (L.portrait ? 0.8 : 0.6), L.H * (L.portrait ? 0.46 : 0.6));
    const gx = L.W / 2 - s / 2; const gy = L.H * (L.portrait ? (L.narrow ? 0.12 : 0.1) : 0.12);
    for (const e of [canvas, pinsEl]) Object.assign(e.style, { left: `${gx}px`, top: `${gy}px`, width: `${s}px`, height: `${s}px` });
    // the brass meridian is a little larger than the globe, and the stand carries on below it
    const stand$ = q('.gstand');
    Object.assign(stand$.style, { left: `${gx - s * 0.04}px`, top: `${gy - s * 0.04}px`, width: `${s * 1.08}px`, height: `${s * 1.08 * 1.2}px` });
    stand(q('.aud'), L.W * 0.08, L.H * 0.99, L.H * (L.portrait ? 0.2 : 0.26), 320 / 480);
    stand(q('.stl'), L.W * 0.92, L.H * 0.99, L.H * (L.portrait ? 0.2 : 0.27), 460 / 520);
    Object.assign(q('.trunk-top').style, { left: `${Math.max(72, 76 * L.u) + 28}px`, top: '12px' });
    globe.redraw();
  };
  relayout(ctx.layout);
  build();
  return { el, relayout, atlasReady: (a) => { atlas = a; build(); }, destroy: () => globe.destroy(), pause: (p) => globe.pause(p), test: { state: () => ({ phase: 'globe' }), rects: () => ({ back: ctx.rect(q('[data-id=back]')) }) } };
}

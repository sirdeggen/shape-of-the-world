import { ticket, tool } from '../art/ui.js';
import { audrey, stella, portrait } from '../art/characters.js';
import { emblem, kindWord, labelName } from '../art/emblems.js';
import { createGlobe } from '../art/globe.js';
import { loadGlobe } from '../logic/atlas.js';
import { lonLatOf, HARBOUR } from '../logic/places-ll.js';
import { KIDS, PUZZLES } from '../content/puzzles.js';
import { PLACE } from '../content/places.js';
import { repliesOf } from '../logic/doors.js';
import { rng, hashSeed } from '../art/paint.js';
import { stand } from '../layout.js';

const SHAPES = ['round', 'shield', 'diamond', 'rect', 'oval', 'hex'];
const SHAPE_PATH = {
  round: 'M50 4 A46 46 0 1 1 49.9 4Z', shield: 'M8 6 H92 V52 Q92 86 50 98 Q8 86 8 52Z', diamond: 'M50 2 L98 50 L50 98 L2 50Z', rect: 'M6 14 H94 V86 H6Z',
  oval: 'M50 10 C84 10 96 30 96 50 C96 70 84 90 50 90 C16 90 4 70 4 50 C4 30 16 10 50 10Z', hex: 'M26 6 H74 L98 50 L74 94 H26 L2 50Z',
};
const INK_PAIRS = [['#F4B731', '#1D8F94'], ['#F2705C', '#274BA0'], ['#9AAE35', '#D13F7A'], ['#5BB4DC', '#E5472B'], ['#D13F7A', '#F4B731'], ['#1D8F94', '#F57C1F']];

/** One luggage label as an HTML string (shape by a hash of the id, two inks, an emblem, the name, what it is). */
export function labelHtml(id, size = 96) {
  const h = hashSeed(id);
  const shape = SHAPES[h % 6];
  const [a, b] = INK_PAIRS[(h >>> 3) % 6];
  const rot = (((h >>> 6) % 19) - 9);
  return `<span class="lbl" data-label="${id}" style="--rot:${rot}deg;width:${size}px;height:${size}px"><svg viewBox="0 0 100 100" class="lbl-bg" aria-hidden="true"><path d="${SHAPE_PATH[shape]}" fill="#14264A" opacity="0.3" transform="translate(4 5)"/><path d="${SHAPE_PATH[shape]}" fill="#FFF8E6" stroke="#14264A" stroke-width="3"/><path d="${SHAPE_PATH[shape]}" fill="${a}" opacity="0.28" transform="translate(50 50) scale(0.84) translate(-50 -50)"/></svg><span class="lbl-em">${emblem(id, a, b)}</span><span class="lbl-name">${labelName(id)}</span><span class="lbl-kind">${kindWord(id)}</span></span>`;
}

/** The trunk: every door she found, as a luggage label. Tap one for its postcard. */
export function mountTrunk(ctx, { from = 'veranda', chapter = null } = {}) {
  const { store } = ctx;
  const labels = store.data.stickers;
  const el = document.createElement('div');
  el.className = 'trunk-view';
  el.innerHTML = `<div class="trunk-box"><div class="lid"></div><div class="body"></div></div><div class="fig aud"></div><div class="fig stl"></div>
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
    const bw = L.W * (L.portrait ? 0.94 : 0.92);
    const bh = L.H * (L.portrait ? 0.62 : 0.74);
    Object.assign(box.style, { width: `${bw}px`, height: `${bh}px`, left: `${(L.W - bw) / 2}px`, top: `${L.H * (L.portrait ? 0.14 : 0.14)}px` });
    const lid = q('.lid'); const body = q('.body');
    lid.style.height = `${bh * 0.4}px`; body.style.height = `${bh * 0.6}px`;
    lid.innerHTML = ''; body.innerHTML = '';
    const zones = L.narrow ? [[body, 20, bw * 0.96, bh * 0.56], [lid, 15, bw * 0.92, bh * 0.36]] : [[lid, 15, bw * 0.92, bh * 0.36], [body, 20, bw * 0.96, bh * 0.56]];
    let i = 0;
    for (const [zone, cap, zw, zh] of zones) {
      const cols = L.narrow ? 4 : L.portrait ? 5 : 7;
      const rows = Math.ceil(cap / cols);
      const cw = zw / cols; const ch = zh / rows;
      const sz = Math.max(L.narrow ? 64 : 64, Math.min(100, Math.min(cw, ch) * (L.narrow ? 0.8 : 0.9)));
      for (let n = 0; n < cap && i < labels.length; n += 1, i += 1) {
        const id = labels[i];
        const r = rng(hashSeed(id));
        const col = n % cols; const row = Math.floor(n / cols);
        const x = (col + 0.5) * cw + (r() - 0.5) * Math.max(0, cw - sz) * 0.5 - sz / 2 + (zone === body ? bw * 0.02 : bw * 0.04);
        const y = (row + 0.5) * ch + (r() - 0.5) * Math.max(0, ch - sz) * 0.5 - sz / 2 + 4;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'lbl-btn';
        b.dataset.id = `label.${id}`;
        b.setAttribute('aria-label', `${labelName(id)}, ${kindWord(id)}`);
        b.style.cssText = `left:${x}px;top:${y}px;width:${sz}px;height:${sz}px`;
        b.innerHTML = labelHtml(id, sz);
        zone.append(b);
        ctx.bind(b, () => openCard(id));
      }
    }
    stand(q('.aud'), L.W * 0.08, L.H * 0.99, L.H * (L.portrait ? 0.2 : 0.26), 320 / 480);
    stand(q('.stl'), L.W * 0.92, L.H * 0.99, L.H * (L.portrait ? 0.2 : 0.27), 460 / 520);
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
  el.innerHTML = `<canvas class="globe-canvas" aria-label="Your globe with every letter you carried"></canvas><div class="gpins"></div><div class="fig aud"></div><div class="fig stl"></div>
    <div class="route-list">${doors.map((id) => `<span class="rl">${ctx.esc(labelName(id))}</span>`).join('')}</div>
    <div class="trunk-top">${ticket({ word: 'Back', icon: 'back', id: 'back' })}</div><div class="card-slot"></div>`;
  const q = (s) => el.querySelector(s);
  q('.aud').innerHTML = audrey('thinking');
  q('.stl').innerHTML = stella('idle');
  ctx.bind(q('[data-id=back]'), () => ctx.go('veranda'));
  ctx.scene('veranda', { hour: 6 });
  ctx.veil(true);
  ctx.home(false);
  const canvas = q('.globe-canvas');
  const globe = createGlobe(canvas, { land: [], palette: 'night', rot: [-20, 28], idle: 4, reduce: ctx.reduce });
  loadGlobe().then((g) => globe.setOpts({ land: g.land })).catch(() => {});
  const pinsEl = q('.gpins');
  let atlas = ctx.atlas;
  const pts = () => {
    const out = [{ id: 'STELLA', ll: [19, 52.5], kind: 'home' }];
    for (const id of doors) { const ll = lonLatOf(id, atlas); const kid = Object.values(KIDS).find((k) => k.place === id); if (ll) out.push({ id, ll, kid }); }
    const tiny = d.met.filter((m) => !doors.includes(m)).slice(0, 60).map((id) => ({ id, ll: lonLatOf(id, atlas), tiny: true })).filter((x) => x.ll);
    return [...out, ...tiny];
  };
  const build = () => {
    const P = pts();
    pinsEl.innerHTML = P.map((x, i) => x.tiny ? `<i class="tinypin" data-i="${i}"></i>` : `<button type="button" class="gpin" data-i="${i}" aria-label="${ctx.esc(labelName(x.id))}"><span class="gp">${x.kid ? portrait(x.kid.look) : ''}</span></button>`).join('');
    const route = [{ a: HARBOUR, b: P[0]?.ll }].filter((r) => r.b);
    let prev = HARBOUR;
    const lines = [];
    for (const x of P.filter((y) => !y.tiny && y.id !== 'STELLA')) { lines.push({ a: prev, b: x.ll, color: '#F6D35C', lift: 0.1 }); prev = x.ll; }
    globe.setOpts({ routes: lines, after: () => sync(P) });
    pinsEl.querySelectorAll('.gpin').forEach((b) => ctx.bind(b, () => openPin(P[+b.dataset.i])));
    globe.redraw();
  };
  const sync = (P) => {
    pinsEl.querySelectorAll('[data-i]').forEach((e) => { const x = P[+e.dataset.i]; const q2 = globe.project(x.ll); e.style.display = q2.visible ? '' : 'none'; e.style.left = `${q2.x}px`; e.style.top = `${q2.y}px`; });
  };
  const openPin = (x) => {
    const slot = q('.card-slot');
    const kidId = x.kid ? Object.keys(KIDS).find((k) => KIDS[k] === x.kid) : null;
    slot.innerHTML = `<div class="lbl-card"><div class="lc-label">${labelHtml(x.id, 130)}</div><div class="lc-post"><p>${ctx.esc(x.kid ? `${x.kid.name} lives in ${x.kid.town}.` : 'Stella lives here, on the post office chimney.')}</p></div><div class="lc-tickets">${ticket({ word: 'Back', icon: 'back', id: 'cardback' })}</div></div>`;
    ctx.bind(slot.querySelector('[data-id=cardback]'), () => { slot.innerHTML = ''; });
    ctx.speakText(x.kid ? `${x.kid.name} lives in ${x.kid.town}.` : 'Stella lives on the post office chimney.');
  };
  const relayout = (L) => {
    const s = Math.min(L.W * (L.portrait ? 0.86 : 0.7), L.H * (L.portrait ? 0.55 : 0.74));
    const gx = L.W / 2 - s / 2; const gy = L.H * (L.portrait ? 0.1 : 0.1);
    for (const e of [canvas, pinsEl]) Object.assign(e.style, { left: `${gx}px`, top: `${gy}px`, width: `${s}px`, height: `${s}px` });
    stand(q('.aud'), L.W * 0.1, L.H * 0.99, L.H * (L.portrait ? 0.2 : 0.26), 320 / 480);
    stand(q('.stl'), L.W * 0.9, L.H * 0.99, L.H * (L.portrait ? 0.2 : 0.27), 460 / 520);
    Object.assign(q('.trunk-top').style, { left: `${Math.max(72, 76 * L.u) + 28}px`, top: '12px' });
    globe.redraw();
  };
  relayout(ctx.layout);
  build();
  return { el, relayout, atlasReady: (a) => { atlas = a; build(); }, destroy: () => globe.destroy(), pause: (p) => globe.pause(p), test: { state: () => ({ phase: 'globe' }), rects: () => ({ back: ctx.rect(q('[data-id=back]')) }) } };
}

import { ticket, tool } from '../art/ui.js';
import { audrey, stella, portrait } from '../art/characters.js';
import { icon } from '../art/icons.js';
import { PUZZLES, CHAPTERS, KIDS } from '../content/puzzles.js';
import { INTRO, FIRST_VERANDA, CHAPTER_ENTRANCE, CHAPTER_REST, ENDING } from '../content/story.js';
import { stand } from '../layout.js';
import { verandaAnchors } from '../art/scenes/veranda.js';
import { sceneFor, SCENE_OF } from './scene-for.js';
import { posterThumb } from '../art/poster.js';
import { labelHtml } from './keep.js';
import { PROPS } from './chapter-props.js';
import { createGlobe } from '../art/globe.js';
import { loadGlobe } from '../logic/atlas.js';
import { lonLatOf, HOME } from '../logic/places-ll.js';

const CH_INK = ['#F2705C', '#F2B632', '#EDB233', '#14A3A8', '#D13F7A', '#7A4FD0'];
const CH_BG = ['#274BA0', '#2F55B5', '#5E7FB8', '#14A3A8', '#3E1F4E', '#0B1736'];
const CH_ART = [
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#F2705C"/><circle cx="64" cy="44" r="14" fill="#F4B731"/><rect y="44" width="100" height="36" fill="#274BA0"/><path d="M0 52 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#F6EACB" stroke-width="2"/><path d="M0 62 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#F6EACB" stroke-width="2"/><path d="M14 44 L18 20 H24 L28 44 Z" fill="#14264A"/><path d="M16 36 H26 M17 28 H25" stroke="#F6EACB" stroke-width="3"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#2F55B5"/><circle cx="24" cy="20" r="11" fill="#F2B632"/><path d="M0 52 L22 28 L36 44 L52 22 L74 46 L100 30 V80 H0Z" fill="#1B2A5C"/><path d="M22 28 L18 34 L26 34Z M52 22 L47 30 L57 30Z" fill="#FFF8E6"/><rect y="52" width="100" height="10" fill="#F2B632"/><rect y="62" width="100" height="10" fill="#9AAE35"/><rect y="72" width="100" height="8" fill="#F2B632"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#5E7FB8"/><path d="M30 50 C20 46 22 30 34 26 C34 14 54 12 56 24 C70 22 74 40 62 46 Z" fill="#3A2F63"/><path d="M46 50 C44 38 52 34 58 30 C66 34 66 44 62 50Z" fill="#FFF8E6"/><rect y="50" width="100" height="30" fill="#EDB233"/><path d="M0 58 q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#F6EACB" stroke-width="2"/><rect x="72" y="42" width="14" height="10" fill="#BF4B2A"/><path d="M70 42 L79 35 L88 42Z" fill="#BF4B2A"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#F9E3A0"/><circle cx="74" cy="22" r="15" fill="#FFD23F"/><path d="M74 2 V-2 M74 42 V46 M54 22 H50 M94 22 H98 M60 8 l-3 -3 M88 36 l3 3 M88 8 l3 -3 M60 36 l-3 3" stroke="#F57C1F" stroke-width="4"/><rect y="40" width="100" height="10" fill="#F5A25D"/><rect y="48" width="100" height="32" fill="#14A3A8"/><path d="M6 12 q10 -8 20 0 M16 8 q4 -9 12 -8 M16 8 q-10 -4 -14 2" fill="none" stroke="#0F2A4D" stroke-width="3"/><path d="M16 8 Q18 40 12 62" fill="none" stroke="#0F2A4D" stroke-width="4"/><g stroke="#F6EACB" stroke-width="2.4"><path d="M44 56 h14 M62 62 h20 M20 68 h18 M70 72 h22"/></g><path d="M58 48 L64 32 L70 48Z" fill="#FFF8E6"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#3E1F4E"/><rect y="30" width="100" height="22" fill="#D13F7A"/><rect y="46" width="100" height="14" fill="#F7A823"/><path d="M0 58 Q30 44 56 56 T100 54 V80 H0Z" fill="#3E1F4E"/><g fill="#F7A823"><circle cx="14" cy="14" r="4"/><circle cx="34" cy="20" r="4"/><circle cx="54" cy="14" r="4"/><circle cx="74" cy="20" r="4"/><circle cx="92" cy="14" r="4"/></g><path d="M20 66 L26 58 L32 66Z M46 68 L52 60 L58 68Z M70 66 L76 58 L82 66Z" fill="#1E7F86"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#0B1736"/><circle cx="72" cy="22" r="11" fill="#FFF8E6"/><path d="M0 24 Q30 10 60 22 T100 14" stroke="#5FE3B3" stroke-width="5" fill="none" stroke-dasharray="2 3"/><path d="M0 34 Q30 22 60 32 T100 26" stroke="#7A4FD0" stroke-width="5" fill="none" stroke-dasharray="2 3"/><rect y="58" width="100" height="22" fill="#2A3FA0"/><g fill="#F6D35C"><circle cx="12" cy="12" r="1.8"/><circle cx="30" cy="42" r="1.8"/><circle cx="50" cy="8" r="1.8"/><circle cx="90" cy="44" r="1.8"/></g></svg>',
];
/** A pile of cases with their straps and a hat box, flat inks (the mailbag's floor in tall layouts). */
const LUGGAGE = '<svg viewBox="0 0 200 144" preserveAspectRatio="xMidYMax meet"><rect x="8" y="78" width="130" height="62" rx="6" fill="#C98F2D" stroke="#14264A" stroke-width="4"/><path d="M52 78 V140 M94 78 V140" stroke="#14264A" stroke-width="5"/><rect x="62" y="102" width="20" height="14" fill="#F4B731" stroke="#14264A" stroke-width="3"/><rect x="30" y="34" width="96" height="46" rx="6" fill="#1D8F94" stroke="#14264A" stroke-width="4"/><path d="M62 34 V80 M94 34 V80" stroke="#14264A" stroke-width="4"/><path d="M70 34 V24 H86 V34" fill="none" stroke="#14264A" stroke-width="5"/><ellipse cx="164" cy="104" rx="30" ry="34" fill="#E5472B" stroke="#14264A" stroke-width="4"/><path d="M134 96 H194 M134 114 H194" stroke="#14264A" stroke-width="3"/><circle cx="164" cy="70" r="6" fill="#14264A"/><rect x="96" y="40" width="22" height="26" fill="#F6EACB" stroke="#14264A" stroke-width="2" transform="rotate(8 107 53)"/></svg>';
/** The veranda window shows the hour of the chapter she is on (dawn before she has posted anything). */
const hourOf = (d) => (Object.keys(d.done).length ? d.chapter : 0);

/** The four-panel opening. */
export function mountIntro(ctx) {
  const el = document.createElement('div');
  el.className = 'intro';
  el.innerHTML = `<div class="fig aud"></div><div class="fig stl"></div><div class="drips" aria-hidden="true"><i></i><i></i><i></i></div><div class="intro-tag tag" role="status" aria-live="polite"></div>
    <div class="intro-tickets">${ticket({ word: 'Skip', icon: 'skip', id: 'skip', ink: 'navy' })}${ticket({ word: 'Next', icon: 'next', id: 'next', ink: 'vermilion', main: true })}</div>`;
  const q = (s) => el.querySelector(s);
  let i = 0;
  // four different pictures of the same harbour: the wide dawn, a close look at the wet satchel, the two of them, the pier
  const poses = [['idle', 'landing', 'wide'], ['thinking', 'droop', 'medium'], ['idle', 'idle', 'close'], ['glad', 'glad', 'two']];
  const CROP = { wide: [1, '50% 100%'], medium: [1.45, '66% 100%'], close: [1.6, '30% 100%'], two: [1.18, '55% 100%'] };
  const sceneEl = ctx.stage.querySelector('.scene');
  const cloudsEl = ctx.stage.querySelector('.clouds');
  const zoom = (crop) => {
    const [z, o] = CROP[crop];
    for (const e of [sceneEl, cloudsEl]) { e.style.transition = ctx.reduce ? 'none' : 'transform 700ms ease-in-out'; e.style.transformOrigin = o; e.style.transform = z === 1 ? '' : `scale(${z})`; }
  };
  const show = () => {
    const [ap, sp, crop] = poses[i];
    el.dataset.crop = crop;
    q('.aud').innerHTML = audrey(ap);
    q('.stl').innerHTML = stella(sp);
    const { line, who } = INTRO[i];
    q('.intro-tag').textContent = line;
    q('.intro-tag').dataset.who = who;
    ctx.speakText(line);
    ctx.sfx.paper();
    zoom(crop);
    place(ctx.layout);
    q('[data-id=next]').querySelector('.word').textContent = i === 3 ? "Yes, let's go" : 'Next';
  };
  const done = () => { ctx.store.data.seenIntro = true; ctx.save(); ctx.go('veranda', { first: true }); };
  ctx.bind(q('[data-id=skip]'), done);
  ctx.bind(q('[data-id=next]'), () => { if (i >= 3) done(); else { i += 1; show(); } });
  ctx.bind(q('.intro-tag'), () => ctx.speakText(INTRO[i].line));
  ctx.scene('harbour', {});
  const place = (L) => {
    const c = el.dataset.crop;
    // Audrey is one size in every picture (about a quarter of the height); both stand on the pier planks, never in the sea
    const ground = L.H * 0.965;
    const ah = L.H * (L.portrait ? 0.24 : 0.3);
    const sh = L.H * { wide: 0.3, medium: 0.5, close: 0.48, two: 0.4 }[c];
    stand(q('.aud'), L.W * (c === 'two' ? 0.3 : L.portrait ? 0.2 : 0.16), ground, ah, 320 / 480);
    const sx = c === 'wide' ? 0.55 : c === 'medium' ? 0.55 : c === 'close' ? 0.52 : 0.62;
    stand(q('.stl'), L.W * (L.portrait && c !== 'wide' ? sx + 0.1 : sx), c === 'wide' ? L.H * (L.portrait ? 0.4 : 0.44) : ground, sh, 460 / 520, 0.985);
    const tag = q('.intro-tag');
    // the caption starts to the right of the Home badge and stays in the top band, clear of both figures
    const left = Math.max(96, 100 * L.u) + 12;
    Object.assign(tag.style, { left: `${left}px`, top: `${Math.max(14, L.H * 0.02)}px`, width: `${L.W - left - 16}px`, fontSize: `${Math.max(24, 30 * L.u)}px` });
    // the tickets sit under the caption at the right: clear of the post office, the pier and both figures
    const t = q('.intro-tickets');
    Object.assign(t.style, { right: '16px', top: `${Math.max(14, L.H * 0.02) + tag.offsetHeight + 16}px`, bottom: 'auto' });
    // wet satchel: a few drips falling from Stella's bag in the second picture
    const dr = q('.drips');
    dr.hidden = c !== 'medium';
    const sr = q('.stl').getBoundingClientRect();
    const st = ctx.stage.getBoundingClientRect();
    Object.assign(dr.style, { left: `${sr.left - st.left + sr.width * 0.42}px`, top: `${sr.top - st.top + sr.height * 0.62}px` });
  };
  show();
  return { el, relayout: place, destroy: () => zoom('wide'), test: { state: () => ({ phase: 'intro', step: i }), rects: () => ({ next: ctx.rect(q('[data-id=next]')), skip: ctx.rect(q('[data-id=skip]')) }) } };
}

/** What hangs on the wall: each finished chapter's poster first, then the posters she printed. */
function wallItems(d) {
  const items = [];
  CHAPTERS.forEach((c, i) => {
    if (PUZZLES.filter((p) => p.chapter === c.id && d.done[p.id]).length === 3) items.push({ kind: 'chapter', html: `<span class="pf-art">${CH_ART[i]}</span><span class="pf-cap">${esc(c.name)}</span>` });
  });
  for (const po of d.posters.slice().reverse()) items.push({ kind: 'poster', html: posterThumb(po) });
  return items.slice(0, 6);
}
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Eighteen bulbs on a string over the wall: one for each letter she has posted, lit. */
function lightsHtml(d) {
  const bulbs = PUZZLES.map((p, i) => {
    const t = (i + 0.5) / PUZZLES.length;
    const x = 20 + t * 960;
    const y = 8 + 26 * Math.sin(Math.PI * ((i % 6) + 0.5) / 6) * 0.9 + (Math.floor(i / 6) % 2) * 0;
    return `<g class="bulb ${d.done[p.id] ? 'lit' : ''}"><path d="M${x} ${y - 6} V${y}" stroke="#14264A" stroke-width="2"/><ellipse cx="${x}" cy="${y + 8}" rx="6" ry="8.5" /></g>`;
  });
  const sag = [0, 1, 2].map((k) => `M${20 + k * 320} 8 Q${180 + k * 320} 52 ${340 + k * 320} 8`).join(' ');
  return `<svg class="lights" viewBox="0 0 1000 56" preserveAspectRatio="none" aria-hidden="true"><path d="${sag}" fill="none" stroke="#14264A" stroke-width="3"/>${bulbs.join('')}</svg>`;
}

/** The veranda's furniture, shared by the veranda and the resting scenes: desk, trunk, globe, press and the poster wall. */
function verandaDecor(ctx, el, go, lift = false) {
  const d = ctx.store.data;
  const hang = wallItems(d);
  // six hooks, three each side of the globe; the frames take the hooks nearest the globe first, so the row is always centred on it
  const hooks = [[2], [2, 3], [1, 2, 3], [1, 2, 3, 4], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5]][Math.max(0, hang.length - 1)];
  const frames = [0, 1, 2, 3, 4, 5].map((slot) => {
    const i = hooks.indexOf(slot);
    const it = i >= 0 && hang.length ? hang[i] : null;
    return it ? `<div class="pframe ${it.kind}" style="--tilt:${[-1.4, 1, -0.6, 1.2, -1, 0.8][i]}deg">${it.html}</div>` : '<div class="pframe ghost" aria-hidden="true"></div>';
  }).join('');
  const labels = d.stickers.filter((x) => x !== 'STELLA').slice(-5);
  const trunkLabels = labels.map((id, i) => `<span class="tl" style="left:${[4, 46, 22, 58, 34][i]}%;top:${[20, 14, 40, 44, 8][i]}%">${labelHtml(id, 54, { mini: true })}</span>`).join('');
  el.insertAdjacentHTML('afterbegin', `
    <div class="wall-map" aria-hidden="true"></div>
    ${lightsHtml(d)}
    <div class="wall-posters">${frames}</div>
    <button type="button" class="thing desk" data-id="letters" aria-label="Letters"><svg viewBox="0 0 200 150" aria-hidden="true"><path d="M10 70 H190 V86 H10 Z" fill="#8B5A2B"/><path d="M22 86 V144 M178 86 V144" stroke="#14264A" stroke-width="10"/><g transform="rotate(-6 80 56)"><rect x="40" y="22" width="80" height="50" fill="#FFF8E6" stroke="#14264A" stroke-width="3"/><path d="M40 22 L80 52 L120 22" fill="none" stroke="#14264A" stroke-width="3"/><circle cx="80" cy="52" r="7" fill="#E5472B"/></g><g transform="rotate(7 130 58)"><rect x="96" y="30" width="76" height="44" fill="#FFF8E6" stroke="#14264A" stroke-width="3"/><path d="M96 30 L134 58 L172 30" fill="none" stroke="#14264A" stroke-width="3"/></g></svg><span class="cap">Letters</span></button>
    <button type="button" class="thing trunk" data-id="trunk" aria-label="Trunk"><svg viewBox="0 0 200 150" aria-hidden="true"><path d="M14 40 Q14 14 100 14 Q186 14 186 40 V132 H14 Z" fill="#8B5A2B"/><path d="M14 52 H186" stroke="#14264A" stroke-width="5"/><rect x="86" y="46" width="28" height="24" fill="#F4B731" stroke="#14264A" stroke-width="3"/><path d="M14 132 H186" stroke="#14264A" stroke-width="8"/></svg><span class="tls">${trunkLabels}</span><span class="cap">Trunk</span></button>
    <button type="button" class="thing globe" data-id="globe" aria-label="Globe"><svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 190 V150 M60 190 H140" stroke="#C98F2D" stroke-width="10" stroke-linecap="round"/><circle cx="100" cy="90" r="74" fill="none" stroke="#14264A" stroke-width="12"/><circle cx="100" cy="90" r="74" fill="none" stroke="#F4B731" stroke-width="6"/></svg><canvas class="gmini" aria-hidden="true"></canvas><span class="cap">Globe</span></button>
    <button type="button" class="thing press" data-id="press" aria-label="Press"><svg viewBox="0 0 200 150" aria-hidden="true"><rect x="30" y="50" width="140" height="22" fill="#14264A"/><rect x="40" y="72" width="120" height="58" fill="#1D8F94"/><path d="M60 24 H140 V50 H60 Z" fill="#E5472B"/><circle cx="100" cy="37" r="9" fill="#F4B731"/><rect x="48" y="94" width="104" height="30" fill="#FFF8E6"/><path d="M58 104 H130 M58 114 H112" stroke="#14264A" stroke-width="3"/></svg><span class="cap">Press</span></button>`);
  const q = (s) => el.querySelector(s);
  // a real little globe with her routes on it
  const gm = q('.gmini');
  const mini = createGlobe(gm, { land: [], palette: 'hub', rot: [10, 22], idle: 0, interactive: false, reduce: true });
  loadGlobe().then((g) => { mini.setOpts({ land: g.land }); mini.redraw(); }).catch(() => {});
  const routes = [];
  let prev = HOME;
  for (const id of d.stickers) { const ll = lonLatOf(id, ctx.atlas); if (!ll || id === 'STELLA') continue; routes.push({ a: prev, b: ll, color: '#FFF8E6', lift: 0.1, width: 3 }); prev = ll; }
  mini.setOpts({ routes });
  // the wall map: the real continents, in flat cream, behind the posters
  loadGlobe().then((g) => {
    const rings = (g.land || []).map((r) => `M${r.map(([lo, la]) => `${(lo + 180).toFixed(1)} ${(90 - la).toFixed(1)}`).join('L')}Z`).join('');
    const wm = q('.wall-map');
    if (wm) wm.innerHTML = `<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice"><path d="${rings}" fill="#F6EACB" opacity="0.3"/></svg>`;
  }).catch(() => {});
  ctx.bind(q('[data-id=letters]'), () => ctx.go('mailbag'));
  ctx.bind(q('[data-id=trunk]'), () => ctx.go('trunk', go));
  ctx.bind(q('[data-id=globe]'), () => ctx.go('globeroom'));
  ctx.bind(q('[data-id=press]'), () => ctx.go('press'));
  return (L, spots) => {
    const cell = (sel, cx, cy, w, h) => { const e = q(sel); Object.assign(e.style, { left: `${cx - w / 2}px`, top: `${cy - h / 2}px`, width: `${w}px`, height: `${h}px` }); };
    const big = L.narrow ? 112 : Math.max(120, 140 * L.u);
    if (L.narrow) {
      const y = lift ? 0.66 : 0.84;
      cell('.trunk', L.W * 0.2, L.H * y, big * 1.05, big * 0.85);
      cell('.desk', L.W * 0.5, L.H * y, big * 1.05, big * 0.85);
      cell('.press', L.W * 0.8, L.H * y, big * 1.05, big * 0.85);
      cell('.globe', L.W * 0.5, L.H * (lift ? 0.45 : 0.62), big * 1.5, big * 1.5);
    } else if (!L.portrait) {
      cell('.desk', L.W * 0.74, L.H * 0.75, big * 1.4, big * 1.12);
      cell('.trunk', L.W * 0.12, L.H * 0.75, big * 1.4, big * 1.08);
      cell('.globe', L.W * 0.5, L.H * (lift ? 0.625 : 0.57), big * 1.5, big * 1.5);
      cell('.press', L.W * 0.92, L.H * 0.75, big * 1.05, big * 1.0);
    } else {
      const dy = lift ? -0.1 : 0;
      cell('.desk', L.W * 0.5, L.H * (0.86 + dy), big * 1.4, big * 1.1);
      cell('.trunk', L.W * 0.18, L.H * (0.84 + dy), big * 1.35, big * 1.05);
      cell('.globe', L.W * 0.5, L.H * (lift ? 0.53 : 0.64), big * (lift ? 1.6 : 1.8), big * (lift ? 1.6 : 1.8));
      cell('.press', L.W * 0.84, L.H * (0.84 + dy), big * 1.15, big * 1.05);
    }
    const wp = q('.wall-posters');
    const [px, py, pw, ph] = L.portrait ? [L.W * 0.06, L.H * 0.4, L.W * 0.88, L.H * 0.13] : [L.W * 0.04, L.H * (lift ? 0.45 : 0.52), L.W * 0.92, L.H * 0.14];
    Object.assign(wp.style, { left: `${px}px`, top: `${py}px`, width: `${pw}px`, height: `${ph}px` });
    // the globe stands in front of the middle of the wall: the frames hang to either side of it
    const gl = q('.globe').getBoundingClientRect();
    const st = el.getBoundingClientRect();
    wp.style.setProperty('--gap', `${Math.round(gl.width * 0.9)}px`);
    wp.dataset.gap = '1';
    const gc = q('.gmini');
    const gs = Math.max(0, Math.min(gl.width, gl.height - 22) * 0.74 * 0.97);
    Object.assign(gc.style, { width: `${gs}px`, height: `${gs}px`, left: `${(gl.width - gs) / 2}px`, top: `${(gl.height - 22) * 0.45 - gs / 2}px` });
    mini.redraw();
    const wmap = q('.wall-map');
    const [wx0, wy0, ww0, wh0] = L.portrait ? [0, L.H * 0.37, L.W, L.H * 0.2] : [0, L.H * (lift ? 0.42 : 0.49), L.W, L.H * 0.25];
    Object.assign(wmap.style, { left: `${wx0}px`, top: `${wy0}px`, width: `${ww0}px`, height: `${wh0}px` });
    Object.assign(q('.lights').style, { left: '0px', top: '0px', width: `${L.W}px`, height: `${Math.max(46, L.H * 0.075)}px` });
    // Stella perches on the desk among the letters (landscape) or on top of the press (taller screens), facing the room
    const dk = q('.desk').getBoundingClientRect();
    const pr = q('.press').getBoundingClientRect();
    // Audrey's own place on a tall screen: between the poster row and the trunk, left of the globe, clear of the Globe label
    let aud = null;
    if (L.portrait && !L.narrow) {
      const tk = q('.trunk').getBoundingClientRect();
      const feet = tk.top - st.top - 4;
      const rowBottom = wp.getBoundingClientRect().bottom - st.top + 6;
      const h = Math.max(110, Math.min(L.H * 0.22, feet - rowBottom));
      const w = h * (320 / 480);
      const sphereLeft = gl.left - st.left + gl.width * 0.1;
      aud = { cx: Math.max(w / 2 + 10, Math.min(sphereLeft - 16 - w / 2, L.W * 0.3)), ground: feet, h };
    }
    if (L.portrait) return { cx: pr.left - st.left + pr.width * 0.5, ground: pr.top - st.top + (pr.height - 22) * 0.2, flip: true, aud };
    // she perches on the top edge of the last poster, to the right of the window, so no poster title is ever hidden
    return { cx: L.W * 0.925, ground: L.H * (lift ? 0.45 : 0.52) - 4, flip: false };
  };
}

/** The post office veranda: the desk, the trunk, the globe and the press. */
export function mountVeranda(ctx, { first = false } = {}) {
  const { store } = ctx;
  const d = store.data;
  const el = document.createElement('div');
  el.className = 'veranda';
  el.innerHTML = `<div class="fig aud"></div><div class="fig stl"></div><div class="veranda-top">${ticket({ word: 'Grown-ups', icon: 'grown', ink: 'teal', id: 'grownups' })}</div>`;
  const q = (s) => el.querySelector(s);
  const decor = verandaDecor(ctx, el, { from: 'veranda' });
  ctx.bind(q('[data-id=grownups]'), () => ctx.go('grownups', { from: 'veranda' }));
  q('.aud').innerHTML = audrey('idle');
  q('.stl').innerHTML = stella('idle');
  ctx.scene('veranda', { hour: hourOf(d) });
  ctx.veil(false);
  ctx.home(false);
  const relayout = (L) => {
    const perch = decor(L);
    const sh = L.H * (L.portrait ? 0.2 : 0.25);
    if (!L.portrait) stand(q('.aud'), L.W * 0.33, L.H * 0.97, L.H * 0.3, 320 / 480);
    else if (perch.aud) stand(q('.aud'), perch.aud.cx, perch.aud.ground, perch.aud.h, 320 / 480);
    else stand(q('.aud'), L.W * 0.28, L.H * 0.78, L.H * 0.22, 320 / 480);
    stand(q('.stl'), perch.cx, perch.ground, sh, 460 / 520, 0.985);
    q('.stl').classList.toggle('flip', perch.flip);
  };
  relayout(ctx.layout);
  const timers = [];
  if (first) {
    // the first lines sit in the caption strip over the wall, clear of the figures; they die with the screen
    // the label is hers the moment she arrives; only the second line and the sound wait
    store.addLabel('STELLA');
    ctx.save();
    ctx.say(FIRST_VERANDA[0], { who: 'stella' });
    timers.push(setTimeout(() => { ctx.say(FIRST_VERANDA[1], { who: 'stella' }); ctx.sfx.print(); }, 4200));
  }
  return { el, relayout, destroy: () => timers.forEach(clearTimeout), test: { state: () => ({ phase: 'veranda' }), rects: () => ({ letters: ctx.rect(q('[data-id=letters]')), trunk: ctx.rect(q('[data-id=trunk]')), globe: ctx.rect(q('[data-id=globe]')), press: ctx.rect(q('[data-id=press]')) }) } };
}

/** Choosing a chapter: six travel posters on the wall, Audrey and a pile of luggage below. */
export function mountMailbag(ctx) {
  const { store } = ctx;
  const d = store.data;
  const done = (n) => PUZZLES.filter((p) => p.chapter === n && d.done[p.id]).length;
  const el = document.createElement('div');
  el.className = 'mailbag';
  el.innerHTML = `<div class="mb-title tag">Where shall we fly?</div><div class="mb-rail">${CHAPTERS.map((c, i) => `
    <button type="button" class="mb-poster" data-id="chapters.${c.id}" style="--bg:${CH_BG[i]};--ink:${CH_INK[i]};--tilt:${[-1.2, 0.8, -0.6, 1, -0.9, 0.7][i]}deg" aria-label="Chapter ${c.id}: ${ctx.esc(c.name)}">
      <span class="mb-art">${CH_ART[i]}</span><span class="mb-name">${ctx.esc(c.name)}</span>
      ${done(c.id) === 3 ? '<span class="mb-stamp" aria-label="All three letters posted"><svg viewBox="0 0 120 60" aria-hidden="true"><circle cx="30" cy="30" r="24" fill="none" stroke="#14264A" stroke-width="4"/><circle cx="30" cy="30" r="17" fill="#F4B731" stroke="#14264A" stroke-width="3"/><path d="M21 31 L28 38 L40 23" fill="none" stroke="#14264A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 18 q8 -6 16 0 t16 0 M58 32 q8 -6 16 0 t16 0 M58 46 q8 -6 16 0 t16 0" fill="none" stroke="#14264A" stroke-width="4" stroke-linecap="round"/></svg></span>' : '<span class="mb-env"></span>'}
    </button>`).join('')}</div><div class="mb-luggage" aria-hidden="true">${LUGGAGE}</div><div class="fig aud"></div>
    <div class="mb-back">${ticket({ word: 'Back', icon: 'back', id: 'back' })}</div>`;
  const q = (s) => el.querySelector(s);
  el.querySelectorAll('.mb-poster').forEach((b, i) => ctx.bind(b, () => { d.chapter = i + 1; ctx.go('chapter', { chapter: i + 1 }); }));
  ctx.bind(q('[data-id=back]'), () => ctx.go('veranda'));
  q('.aud').innerHTML = audrey('thinking');
  ctx.scene('veranda', { hour: 0 });
  ctx.veil(true);
  ctx.home(false);
  const relayout = (L) => {
    // Audrey is a quarter of the height, with a pile of luggage beside her; the posters fill the rest
    stand(q('.aud'), L.W * (L.narrow ? 0.14 : L.portrait ? 0.12 : 0.095), L.H * 0.985, L.H * (L.narrow ? 0.2 : L.portrait ? 0.24 : 0.32), 320 / 480);
    const lg = q('.mb-luggage');
    const lw = L.narrow ? L.W * 0.5 : L.portrait ? L.W * 0.4 : L.W * 0.2;
    Object.assign(lg.style, L.portrait ? { left: `${L.W * (L.narrow ? 0.42 : 0.3)}px`, bottom: '6px', width: `${lw}px`, height: `${lw * 0.72}px` } : { left: `${L.W * 0.0}px`, bottom: '0px', width: '0px', height: '0px' });
    lg.hidden = !L.portrait;
    Object.assign(q('.mb-back').style, { left: `${Math.max(72, 76 * L.u) + 28}px`, top: '12px' });
  };
  relayout(ctx.layout);
  ctx.say('Where shall we fly?', { who: 'stella', speak: false });
  return { el, relayout, test: { state: () => ({ phase: 'mailbag' }), rects: () => ({ chapters: Object.fromEntries(CHAPTERS.map((c) => [c.id, ctx.rect(q(`[data-id="chapters.${c.id}"]`))])), back: ctx.rect(q('[data-id=back]')) }) } };
}

/** A chapter table: its scene, three envelopes, Stella and Audrey. */
export function mountChapter(ctx, { chapter = 1, justDone = null, rest = false }) {
  const { store } = ctx;
  const d = store.data;
  d.chapter = chapter;
  const c = CHAPTERS[chapter - 1];
  const ps = PUZZLES.filter((p) => p.chapter === chapter);
  const el = document.createElement('div');
  el.className = 'chapter-table';
  el.dataset.ch = String(chapter);
  const prop = PROPS[chapter];
  // a finished letter wears a postmark ring with wavy cancel lines and a gold tick, not a red wax seal
  const POSTMARK = '<i class="postmark" aria-hidden="true"><svg viewBox="0 0 120 60"><circle cx="30" cy="30" r="24" fill="none" stroke="#14264A" stroke-width="4"/><circle cx="30" cy="30" r="17" fill="#F4B731" stroke="#14264A" stroke-width="3"/><path d="M21 31 L28 38 L40 23" fill="none" stroke="#14264A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 18 q8 -6 16 0 t16 0 t16 0 M58 32 q8 -6 16 0 t16 0 t16 0 M58 46 q8 -6 16 0 t16 0 t16 0" fill="none" stroke="#14264A" stroke-width="4" stroke-linecap="round"/></svg></i>';
  el.innerHTML = `<div class="ribbon ct-title"><span>${ctx.esc(c.name)}</span></div>
    <div class="table prop">${prop.back}</div>
    <div class="envs">${ps.map((p, i) => `<button type="button" class="env ${d.done[p.id] ? 'done' : ''}" data-id="letters.${p.id}" style="--rot:${[-4, 3, -2][i]}deg;--i:${i}" aria-label="Letter ${i + 1}: ${ctx.esc(p.title)}${d.done[p.id] ? ', posted' : ''}"><span class="env-n">${i + 1}</span><span class="env-t">${ctx.esc(p.title)}</span>${d.done[p.id] ? POSTMARK : ''}</button>`).join('')}</div>
    ${prop.front ? `<div class="table-front prop">${prop.front}</div>` : ''}
    <div class="fig aud"></div><div class="fig stl"></div>
    <div class="ct-back">${ticket({ word: 'Back', icon: 'back', id: 'back' })}</div>`;
  const q = (s) => el.querySelector(s);
  for (const p of ps) ctx.bind(q(`[data-id="letters.${p.id}"]`), () => ctx.go('play', { id: p.id, resume: d.current?.id === p.id }));
  ctx.bind(q('[data-id=back]'), () => ctx.go('mailbag'));
  q('.aud').innerHTML = audrey('idle');
  q('.stl').innerHTML = stella('idle');
  sceneFor(ctx, chapter, { play: false });
  ctx.veil(false);
  ctx.home(false);
  const relayout = (L) => {
    const rib = q('.ct-title');
    // the title starts to the right of the Back ticket and shrinks to fit, so the two never meet
    const fitTitle = () => {
      const bk = ctx.rect(q('[data-id=back]'));
      const st = ctx.stage.getBoundingClientRect();
      const minLeft = bk ? bk.x + bk.w - st.left + 22 : 200;
      const fs0 = Math.max(34, 60 * L.u);
      const w0 = c.name.length * 0.43 * fs0 + 96;
      const row = L.portrait ? 0.12 : null;
      const avail = L.portrait ? L.W - 24 : L.W - minLeft - 16;
      const fs = w0 > avail ? Math.max(24, (avail - 96) / (c.name.length * 0.43)) : fs0;
      const cx = L.portrait ? L.W / 2 : Math.max(L.W / 2, minLeft + (c.name.length * 0.43 * fs + 96) / 2);
      Object.assign(rib.style, { left: `${cx}px`, top: `${row ? L.H * row : 14}px`, height: `${Math.max(56, fs * 1.2)}px`, fontSize: `${fs}px`, transform: 'translateX(-50%)' });
    };
    requestAnimationFrame(fitTitle);
    const t = q('.table');
    // each chapter lays its three envelopes out in its own place: rail, wall, fence, towel, strings, basket
    const GEO = {
      1: { x: 0.2, w: 0.62, top: 0.5, h: 0.36 }, 2: { x: 0.2, w: 0.62, top: 0.4, h: 0.44 }, 3: { x: 0.22, w: 0.58, top: 0.46, h: 0.4 },
      4: { x: 0.2, w: 0.62, top: 0.5, h: 0.38 }, 5: { x: 0.2, w: 0.62, top: 0.36, h: 0.44 }, 6: { x: 0.2, w: 0.6, top: 0.46, h: 0.36 },
    };
    // the three letters stop above the two figures' heads, so neither Audrey nor Stella stands in front of a letter
    const geo = L.narrow ? { x: 0.05, w: 0.9, top: 0.27, h: 0.46 } : L.portrait ? { ...GEO[chapter], x: 0.05, w: 0.9, top: GEO[chapter].top - 0.03, h: GEO[chapter].h - 0.05 } : GEO[chapter];
    const tr = L.narrow ? [geo.x - 0.015, geo.w + 0.03, geo.top + geo.h * 0.28, geo.h * 0.8] : [geo.x - 0.015, geo.w + 0.03, geo.top - 0.02, geo.h + 0.07];
    Object.assign(t.style, { left: `${L.W * tr[0]}px`, width: `${L.W * tr[1]}px`, top: `${L.H * tr[2]}px`, height: `${L.H * tr[3]}px` });
    const tf = q('.table-front');
    if (tf) {
      // the basket's front half hides the foot of the letters; stacked on a phone it must only reach the foot of the last one
      if (L.narrow) { const top = L.H * (geo.top + geo.h) - 22; const w = L.W * tr[1]; Object.assign(tf.style, { left: `${L.W * tr[0]}px`, width: `${w}px`, top: `${top}px`, height: `${w * 220 / 600}px` }); }
      else Object.assign(tf.style, { left: `${L.W * tr[0]}px`, width: `${L.W * tr[1]}px`, top: `${L.H * (tr[2] + tr[3] * 0.58)}px`, height: `${L.H * tr[3] * 0.42}px` });
    }
    const e = q('.envs');
    Object.assign(e.style, { left: `${L.W * geo.x}px`, width: `${L.W * geo.w}px`, top: `${L.H * geo.top}px`, height: `${L.H * geo.h}px` });
    stand(q('.aud'), L.W * (L.portrait ? 0.1 : 0.095), L.H * 0.985, L.H * (L.portrait ? 0.2 : 0.32), 320 / 480);
    stand(q('.stl'), L.W * (L.portrait ? 0.9 : 0.915), L.H * 0.985, L.H * (L.portrait ? 0.2 : 0.3), 460 / 520, 0.985);
    Object.assign(q('.ct-back').style, { left: `${Math.max(72, 76 * L.u) + 28}px`, top: '12px' });
  };
  relayout(ctx.layout);
  const timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const firstVisit = !ctx.sitting.chapters.has(chapter);
  if (firstVisit) {
    ctx.sitting.chapters.add(chapter);
    ctx.sfx.motif(chapter);
    // the welcome sits on the floor strip under the table, so the sun or moon behind the banner stays clear
    if (!ps.some((p) => d.done[p.id])) later(() => { const L = ctx.layout; ctx.say(CHAPTER_ENTRANCE[chapter], { who: 'stella', at: { x: L.W * (L.portrait ? 0.2 : 0.2), y: L.H * (L.narrow ? 0.84 : 0.865), w: L.W * (L.portrait ? 0.6 : 0.6), h: L.H * (L.narrow ? 0.11 : 0.1), cap: true } }); }, 900);
  }
  return { el, relayout, destroy: () => timers.forEach(clearTimeout), test: { state: () => ({ phase: 'chapter', chapter }), rects: () => ({ letters: Object.fromEntries(ps.map((p) => [p.id, ctx.rect(q(`[data-id="letters.${p.id}"]`))])), back: ctx.rect(q('[data-id=back]')) }) } };
}

/** A resting scene: the veranda at the chapter's hour with this chapter's poster hung where the window was, three equal tickets, nothing starts by itself. */
export function mountRest(ctx, { chapter = 1, ending = false }) {
  const c = CHAPTERS[chapter - 1];
  const el = document.createElement('div');
  el.className = 'rest';
  el.innerHTML = `<div class="fig stl"></div><div class="fig aud"></div>
    <div class="rest-tickets" ${ending ? 'hidden' : ''}>${ticket({ word: 'Stay and look', icon: 'eye', id: 'stay' })}${ticket({ word: ending ? 'Letters' : 'Next chapter', icon: ending ? 'page' : 'next', id: 'next' })}${ticket({ word: 'Free play', icon: 'press', id: 'free' })}</div>
    <div class="rest-more" hidden>${ticket({ word: 'Choose', icon: 'next', id: 'choose', ink: 'teal' })}</div>`;
  const q = (s) => el.querySelector(s);
  const timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const decor = verandaDecor(ctx, el, { from: 'rest', chapter }, true);
  if (!ending) {
    el.insertAdjacentHTML('afterbegin', `<div class="rest-poster"><div class="rp-art">${CH_ART[chapter - 1]}</div><div class="rp-plaque"><b>${ctx.esc(c.name)}</b><span class="rp-line"></span></div></div>`);
  }
  q('.stl').innerHTML = stella('idle');
  q('.aud').innerHTML = audrey('idle');
  ctx.scene('veranda', { hour: chapter });
  ctx.veil(false);
  ctx.home(false);
  ctx.sfx.warm();
  ctx.sfx.motif(chapter, true);
  ctx.store.data.chapter = chapter;
  ctx.store.data.puzzle = null;
  ctx.save();
  // "Stay and look" clears the tickets away so the scene is all there is; one small ticket brings them back
  ctx.bind(q('[data-id=stay]'), () => { q('.rest-tickets').hidden = true; q('.rest-more').hidden = false; });
  ctx.bind(q('[data-id=choose]'), () => { q('.rest-tickets').hidden = false; q('.rest-more').hidden = true; });
  ctx.bind(q('[data-id=next]'), () => ctx.go(chapter >= 6 ? 'mailbag' : 'chapter', { chapter: Math.min(6, chapter + 1) }));
  ctx.bind(q('[data-id=free]'), () => ctx.go('press'));
  const relayout = (L) => {
    const perch = decor(L);
    if (perch.aud) stand(q('.aud'), perch.aud.cx, perch.aud.ground, perch.aud.h, 320 / 480);
    else stand(q('.aud'), L.W * (L.narrow ? 0.35 : L.portrait ? 0.3 : 0.27), L.H * (L.narrow ? 0.8 : L.portrait ? 0.78 : 0.87), L.H * (L.narrow ? 0.2 : L.portrait ? 0.22 : 0.26), 320 / 480);
    stand(q('.stl'), perch.cx, perch.ground, L.H * (L.narrow ? 0.14 : L.portrait ? 0.2 : 0.25), 460 / 520, 0.985);
    q('.stl').classList.toggle('flip', perch.flip);
    const rp = q('.rest-poster');
    if (rp) {
      const [wx, wy, ww, wh] = verandaAnchors(L.W, L.H, L.portrait).win;
      Object.assign(rp.style, { left: `${wx}px`, top: `${wy}px`, width: `${ww}px`, height: `${wh}px` });
    }
    Object.assign(q('.rest-more').style, { left: '50%', bottom: `${Math.max(16, L.H * 0.03)}px`, transform: 'translateX(-50%)' });
  };
  relayout(ctx.layout);
  const lines = ending ? ENDING.map((e) => e.line) : [CHAPTER_REST[chapter]];
  if (ending) {
    const five = ['leif', 'haru', 'jack', 'pilar', 'zawadi'];
    el.insertAdjacentHTML('afterbegin', `<div class="end-windows">${five.map((k) => `<div class="end-win" data-kid="${k}"><span class="ew-face">${portrait(KIDS[k].look)}</span><span class="ew-hi">${ctx.esc(KIDS[k].hello[0])}</span></div>`).join('')}</div>`);
    five.forEach((k, i) => later(() => { const w = el.querySelector(`[data-kid=${k}]`); if (!w) return; w.classList.add('lit'); ctx.sfx.bell(); ctx.speakText(KIDS[k].hello[0]); }, 1200 + i * 1500));
  }
  // the ending shows its three tickets only once the fifth window is lit, so nothing is offered while the last child is still saying thank you
  if (ending) later(() => { q('.rest-tickets').hidden = false; }, ctx.reduce ? 600 : 9600);
  let k = 0;
  const speak = () => {
    if (ending) { const L = ctx.layout; const x = Math.max(96, 96 * L.u) + 14; ctx.say(lines[k], { who: ENDING[k]?.who === 'narrator' ? 'narrator' : 'stella', at: { x, y: 10, w: L.W - x - 14, h: Math.max(56, Math.min(88, L.H * 0.16 - 16)), cap: true }, hold: true }); }
    else { const ln = q('.rp-line'); if (ln) ln.textContent = lines[k]; ctx.speakText(lines[k]); }
    k += 1;
    if (k < lines.length) later(speak, 4200);
  };
  later(speak, ending ? 9000 : 500);
  return { el, relayout, destroy: () => timers.forEach(clearTimeout), test: { state: () => ({ phase: 'rest', chapter }), rects: () => ({ stay: ctx.rect(q('[data-id=stay]')), next: ctx.rect(q('[data-id=next]')), free: ctx.rect(q('[data-id=free]')) }) } };
}

import { ticket, tool } from '../art/ui.js';
import { audrey, stella, portrait } from '../art/characters.js';
import { icon } from '../art/icons.js';
import { PUZZLES, CHAPTERS, KIDS } from '../content/puzzles.js';
import { INTRO, FIRST_VERANDA, CHAPTER_ENTRANCE, CHAPTER_REST, ENDING } from '../content/story.js';
import { stand } from '../layout.js';
import { sceneFor, SCENE_OF } from './scene-for.js';
import { posterThumb } from '../art/poster.js';

const CH_INK = ['#F2705C', '#F2B632', '#EDB233', '#14A3A8', '#D13F7A', '#7A4FD0'];
const CH_BG = ['#274BA0', '#2F55B5', '#5E7FB8', '#14A3A8', '#3E1F4E', '#0B1736'];
const CH_ART = [
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#F2705C"/><circle cx="64" cy="44" r="14" fill="#F4B731"/><rect y="44" width="100" height="36" fill="#274BA0"/><path d="M0 52 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#F6EACB" stroke-width="2"/><path d="M0 62 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#F6EACB" stroke-width="2"/><path d="M14 44 L18 20 H24 L28 44 Z" fill="#14264A"/><path d="M16 36 H26 M17 28 H25" stroke="#F6EACB" stroke-width="3"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#2F55B5"/><circle cx="24" cy="20" r="11" fill="#F2B632"/><path d="M0 52 L22 28 L36 44 L52 22 L74 46 L100 30 V80 H0Z" fill="#1B2A5C"/><path d="M22 28 L18 34 L26 34Z M52 22 L47 30 L57 30Z" fill="#FFF8E6"/><rect y="52" width="100" height="10" fill="#F2B632"/><rect y="62" width="100" height="10" fill="#9AAE35"/><rect y="72" width="100" height="8" fill="#F2B632"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#5E7FB8"/><path d="M30 50 C20 46 22 30 34 26 C34 14 54 12 56 24 C70 22 74 40 62 46 Z" fill="#3A2F63"/><path d="M46 50 C44 38 52 34 58 30 C66 34 66 44 62 50Z" fill="#FFF8E6"/><rect y="50" width="100" height="30" fill="#EDB233"/><path d="M0 58 q8 -4 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" fill="none" stroke="#F6EACB" stroke-width="2"/><rect x="72" y="42" width="14" height="10" fill="#BF4B2A"/><path d="M70 42 L79 35 L88 42Z" fill="#BF4B2A"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#F6EACB"/><circle cx="50" cy="20" r="12" fill="#FFD23F"/><rect y="42" width="100" height="38" fill="#14A3A8"/><path d="M0 52 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#F6EACB" stroke-width="2"/><path d="M80 42 V20" stroke="#0F2A4D" stroke-width="3"/><path d="M80 20 q-10 -8 -18 -2 M80 20 q10 -8 18 -2 M80 20 q-2 -10 6 -12" fill="none" stroke="#0F2A4D" stroke-width="3"/><path d="M22 60 L30 36 L38 60Z" fill="#FFF8E6"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#3E1F4E"/><rect y="30" width="100" height="22" fill="#D13F7A"/><rect y="46" width="100" height="14" fill="#F7A823"/><path d="M0 58 Q30 44 56 56 T100 54 V80 H0Z" fill="#3E1F4E"/><g fill="#F7A823"><circle cx="14" cy="14" r="4"/><circle cx="34" cy="20" r="4"/><circle cx="54" cy="14" r="4"/><circle cx="74" cy="20" r="4"/><circle cx="92" cy="14" r="4"/></g><path d="M20 66 L26 58 L32 66Z M46 68 L52 60 L58 68Z M70 66 L76 58 L82 66Z" fill="#1E7F86"/></svg>',
  '<svg viewBox="0 0 100 80" preserveAspectRatio="xMidYMid slice"><rect width="100" height="80" fill="#0B1736"/><circle cx="72" cy="22" r="11" fill="#FFF8E6"/><path d="M0 24 Q30 10 60 22 T100 14" stroke="#5FE3B3" stroke-width="5" fill="none" stroke-dasharray="2 3"/><path d="M0 34 Q30 22 60 32 T100 26" stroke="#7A4FD0" stroke-width="5" fill="none" stroke-dasharray="2 3"/><rect y="58" width="100" height="22" fill="#2A3FA0"/><g fill="#F6D35C"><circle cx="12" cy="12" r="1.8"/><circle cx="30" cy="42" r="1.8"/><circle cx="50" cy="8" r="1.8"/><circle cx="90" cy="44" r="1.8"/></g></svg>',
];
const hourOf = (d) => (d.puzzle ? d.chapter : 0);

/** The four-panel opening. */
export function mountIntro(ctx) {
  const el = document.createElement('div');
  el.className = 'intro';
  el.innerHTML = `<div class="fig aud"></div><div class="fig stl"></div><div class="intro-tag tag" role="status" aria-live="polite"></div>
    <div class="intro-tickets">${ticket({ word: 'Skip', icon: 'skip', id: 'skip', ink: 'navy' })}${ticket({ word: 'Next', icon: 'next', id: 'next', ink: 'vermilion', main: true })}</div>`;
  const q = (s) => el.querySelector(s);
  let i = 0;
  const poses = [['idle', 'landing', 'wide'], ['thinking', 'droop', 'medium'], ['idle', 'idle', 'close'], ['glad', 'glad', 'two']];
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
    ctx.layoutNow?.();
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
    const big = { wide: [0.26, 0.3], medium: [0.3, 0.44], close: [0.2, 0.52], two: [0.3, 0.5] }[c];
    const ah = L.H * (L.portrait ? big[0] * 0.9 : big[0]) * 1.1;
    const sh = L.H * (L.portrait ? big[1] * 0.8 : big[1]) * 1.05;
    stand(q('.aud'), L.W * (c === 'close' ? 0.12 : L.portrait ? 0.22 : 0.2), c === 'wide' ? L.H * 0.97 : L.H * 0.9, ah, 320 / 480);
    stand(q('.stl'), L.W * (c === 'wide' ? 0.7 : c === 'close' ? 0.6 : L.portrait ? 0.72 : 0.62), c === 'wide' ? L.H * (L.portrait ? 0.47 : 0.5) : L.H * 0.9, sh, 460 / 520, 0.985);
    const tag = q('.intro-tag');
    // the caption starts to the right of the Home badge and stays in the top band, clear of both figures
    const left = Math.max(96, 100 * L.u) + 12;
    Object.assign(tag.style, { left: `${left}px`, top: `${Math.max(14, L.H * 0.02)}px`, width: `${L.W - left - 16}px`, fontSize: `${Math.max(24, 30 * L.u)}px` });
    const t = q('.intro-tickets');
    Object.assign(t.style, { right: '16px', bottom: `${Math.max(14, L.H * 0.03)}px` });
  };
  show();
  return { el, relayout: place, test: { state: () => ({ phase: 'intro', step: i }), rects: () => ({ next: ctx.rect(q('[data-id=next]')), skip: ctx.rect(q('[data-id=skip]')) }) } };
}

/** The veranda's furniture, shared by the veranda and the resting scenes: desk, trunk, globe, press and the poster wall. */
function verandaDecor(ctx, el, go, lift = false) {
  const d = ctx.store.data;
  const poster = d.posters.slice(-6).reverse();
  const frames = Array.from({ length: 6 }, (_, i) => `<div class="pframe">${poster[i] ? posterThumb(poster[i]) : '<i class="blank"></i>'}</div>`).join('');
  el.insertAdjacentHTML('afterbegin', `
    <div class="wall-posters">${frames}</div>
    <button type="button" class="thing desk" data-id="letters" aria-label="Letters"><svg viewBox="0 0 200 150" aria-hidden="true"><path d="M10 70 H190 V86 H10 Z" fill="#8B5A2B"/><path d="M22 86 V144 M178 86 V144" stroke="#14264A" stroke-width="10"/><g transform="rotate(-6 80 56)"><rect x="40" y="22" width="80" height="50" fill="#FFF8E6" stroke="#14264A" stroke-width="3"/><path d="M40 22 L80 52 L120 22" fill="none" stroke="#14264A" stroke-width="3"/><circle cx="80" cy="52" r="7" fill="#E5472B"/></g><g transform="rotate(7 130 58)"><rect x="96" y="30" width="76" height="44" fill="#FFF8E6" stroke="#14264A" stroke-width="3"/><path d="M96 30 L134 58 L172 30" fill="none" stroke="#14264A" stroke-width="3"/></g></svg><span class="cap">Letters</span></button>
    <button type="button" class="thing trunk" data-id="trunk" aria-label="Trunk"><svg viewBox="0 0 200 150" aria-hidden="true"><path d="M14 40 Q14 14 100 14 Q186 14 186 40 V132 H14 Z" fill="#8B5A2B"/><path d="M14 52 H186" stroke="#14264A" stroke-width="5"/><rect x="86" y="46" width="28" height="24" fill="#F4B731" stroke="#14264A" stroke-width="3"/><rect x="26" y="70" width="40" height="30" rx="4" fill="#FFF8E6" transform="rotate(-6 46 85)"/><circle cx="140" cy="88" r="18" fill="#1D8F94"/><path d="M14 132 H186" stroke="#14264A" stroke-width="8"/></svg><span class="cap">Trunk</span></button>
    <button type="button" class="thing globe" data-id="globe" aria-label="Globe"><svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 190 V150 M60 190 H140" stroke="#C98F2D" stroke-width="10" stroke-linecap="round"/><circle cx="100" cy="90" r="64" fill="#274BA0" stroke="#14264A" stroke-width="4"/><path d="M62 70 Q80 48 100 60 Q108 80 92 100 Q84 120 70 110 Q54 90 62 70 Z M110 84 Q130 70 142 88 Q140 110 120 118 Q104 106 110 84 Z" fill="#F4B731"/><path d="M36 90 H164 M100 26 V154" stroke="#F6EACB" stroke-width="2" opacity="0.5"/></svg><span class="cap">Globe</span></button>
    <button type="button" class="thing press" data-id="press" aria-label="Press"><svg viewBox="0 0 200 150" aria-hidden="true"><rect x="30" y="50" width="140" height="22" fill="#14264A"/><rect x="40" y="72" width="120" height="58" fill="#1D8F94"/><path d="M60 24 H140 V50 H60 Z" fill="#E5472B"/><circle cx="100" cy="37" r="9" fill="#F4B731"/><rect x="48" y="94" width="104" height="30" fill="#FFF8E6"/><path d="M58 104 H130 M58 114 H112" stroke="#14264A" stroke-width="3"/></svg><span class="cap">Press</span></button>`);
  const q = (s) => el.querySelector(s);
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
      cell('.globe', L.W * 0.44, L.H * 0.57, big * 1.5, big * 1.5);
      cell('.press', L.W * 0.92, L.H * 0.75, big * 1.05, big * 1.0);
    } else {
      const dy = lift ? -0.1 : 0;
      cell('.desk', L.W * 0.5, L.H * (0.86 + dy), big * 1.4, big * 1.1);
      cell('.trunk', L.W * 0.18, L.H * (0.84 + dy), big * 1.35, big * 1.05);
      cell('.globe', L.W * (lift ? 0.36 : 0.5), L.H * (lift ? 0.53 : 0.64), big * (lift ? 1.6 : 1.8), big * (lift ? 1.6 : 1.8));
      cell('.press', L.W * 0.84, L.H * (0.84 + dy), big * 1.15, big * 1.05);
    }
    const wp = q('.wall-posters');
    const [px, py, pw, ph] = L.portrait ? [L.W * 0.06, L.H * 0.4, L.W * 0.88, L.H * 0.13] : [L.W * 0.04, L.H * 0.52, L.W * 0.92, L.H * 0.14];
    Object.assign(wp.style, { left: `${px}px`, top: `${py}px`, width: `${pw}px`, height: `${ph}px` });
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
    decor(L);
    if (!L.portrait) { stand(q('.aud'), L.W * 0.33, L.H * 0.97, L.H * 0.3, 320 / 480); stand(q('.stl'), L.W * 0.7, L.H * 0.665, L.H * 0.25, 460 / 520, 0.985); }
    else { stand(q('.aud'), L.W * 0.28, L.H * 0.78, L.H * 0.22, 320 / 480); stand(q('.stl'), L.W * 0.5, L.H * 0.815, L.H * 0.2, 460 / 520, 0.985); }
  };
  relayout(ctx.layout);
  if (first && !d.stickers.includes('STELLA')) {
    ctx.say(FIRST_VERANDA[0], { who: 'stella', at: { x: ctx.layout.W * 0.08, y: ctx.layout.H * 0.2, w: ctx.layout.W * 0.55 } });
    setTimeout(() => { ctx.say(FIRST_VERANDA[1], { who: 'stella', at: { x: ctx.layout.W * 0.08, y: ctx.layout.H * 0.2, w: ctx.layout.W * 0.55 } }); store.addLabel('STELLA'); ctx.sfx.print(); ctx.save(); }, 4200);
  }
  return { el, relayout, test: { state: () => ({ phase: 'veranda' }), rects: () => ({ letters: ctx.rect(q('[data-id=letters]')), trunk: ctx.rect(q('[data-id=trunk]')), globe: ctx.rect(q('[data-id=globe]')), press: ctx.rect(q('[data-id=press]')) }) } };
}

/** Choosing a chapter: six small travel posters, Stella perched on the next one. */
export function mountMailbag(ctx) {
  const { store } = ctx;
  const d = store.data;
  const done = (n) => PUZZLES.filter((p) => p.chapter === n && d.done[p.id]).length;
  const next = CHAPTERS.find((c) => done(c.id) < 3)?.id || 1;
  const el = document.createElement('div');
  el.className = 'mailbag';
  el.innerHTML = `<div class="mb-title tag">Where shall we fly?</div><div class="mb-rail">${CHAPTERS.map((c, i) => `
    <button type="button" class="mb-poster" data-id="chapters.${c.id}" style="--bg:${CH_BG[i]};--ink:${CH_INK[i]}" aria-label="Chapter ${c.id}: ${ctx.esc(c.name)}">
      <span class="mb-art">${CH_ART[i]}</span><span class="mb-name">${ctx.esc(c.name)}</span>
      <span class="mb-env">${[1, 2, 3].map((n) => `<b class="${d.done['p' + c.id + '.' + n] ? 'on' : ''}"></b>`).join('')}</span>
      ${c.id === next ? '<span class="perch fig">' + stella('idle') + '</span>' : ''}
    </button>`).join('')}</div><div class="fig aud"></div>
    <div class="mb-back">${ticket({ word: 'Back', icon: 'back', id: 'back' })}</div>`;
  const q = (s) => el.querySelector(s);
  el.querySelectorAll('.mb-poster').forEach((b, i) => ctx.bind(b, () => { d.chapter = i + 1; ctx.go('chapter', { chapter: i + 1 }); }));
  ctx.bind(q('[data-id=back]'), () => ctx.go('veranda'));
  q('.aud').innerHTML = audrey('thinking');
  ctx.scene('veranda', { hour: 0 });
  ctx.veil(true);
  ctx.home(false);
  const relayout = (L) => {
    stand(q('.aud'), L.W * 0.1, L.H * 0.98, L.H * (L.portrait ? 0.2 : 0.27), 320 / 480);
    Object.assign(q('.mb-back').style, { left: `${Math.max(72, 76 * L.u) + 28}px`, top: '12px' });
  };
  relayout(ctx.layout);
  ctx.say('Where shall we fly?', { who: 'stella', speak: false, at: { x: ctx.layout.W * 0.3, y: ctx.layout.H * (ctx.layout.portrait ? 0.07 : 0.1), w: ctx.layout.W * 0.4 } });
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
  el.innerHTML = `<div class="ribbon ct-title"><span>${ctx.esc(c.name)}</span></div>
    <div class="table"></div>
    <div class="envs">${ps.map((p, i) => `<button type="button" class="env ${d.done[p.id] ? 'done' : ''}" data-id="letters.${p.id}" style="--rot:${[-4, 3, -2][i]}deg" aria-label="Letter ${i + 1}: ${ctx.esc(p.title)}${d.done[p.id] ? ', posted' : ''}"><span class="env-n">${i + 1}</span><span class="env-t">${ctx.esc(p.title)}</span>${d.done[p.id] ? '<i class="seal"></i>' : ''}</button>`).join('')}</div>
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
    Object.assign(rib.style, { left: `${L.W / 2}px`, top: `${L.H * (L.portrait ? 0.12 : 0.1)}px`, height: `${Math.max(64, 74 * L.u)}px`, fontSize: `${Math.max(34, 60 * L.u)}px`, transform: 'translateX(-50%)' });
    const t = q('.table');
    // three big envelopes fill the middle; Audrey and Stella stand in the margins outside them
    const geo = L.narrow ? { x: 0.05, w: 0.9, top: 0.3, h: 0.5 } : L.portrait ? { x: 0.05, w: 0.9, top: 0.43, h: 0.32 } : { x: 0.2, w: 0.6, top: 0.46, h: 0.4 };
    Object.assign(t.style, { left: `${L.W * (geo.x - 0.015)}px`, width: `${L.W * (geo.w + 0.03)}px`, top: `${L.H * (geo.top + geo.h * 0.28)}px`, height: `${L.H * geo.h * 0.8}px` });
    const e = q('.envs');
    Object.assign(e.style, { left: `${L.W * geo.x}px`, width: `${L.W * geo.w}px`, top: `${L.H * geo.top}px`, height: `${L.H * geo.h}px` });
    stand(q('.aud'), L.W * (L.portrait ? 0.1 : 0.095), L.H * 0.985, L.H * (L.portrait ? 0.22 : 0.32), 320 / 480);
    stand(q('.stl'), L.W * (L.portrait ? 0.9 : 0.905), L.H * 0.985, L.H * (L.portrait ? 0.24 : 0.34), 460 / 520, 0.985);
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

/** A resting scene: the veranda at the chapter's hour, three equal tickets, nothing starts by itself. */
export function mountRest(ctx, { chapter = 1, ending = false }) {
  const el = document.createElement('div');
  el.className = 'rest';
  el.innerHTML = `<div class="fig stl"></div><div class="fig aud"></div>
    <div class="rest-tickets">${ticket({ word: 'Stay and look', icon: 'eye', id: 'stay' })}${ticket({ word: 'Next chapter', icon: 'next', id: 'next' })}${ticket({ word: 'Free play', icon: 'press', id: 'free' })}</div>`;
  const q = (s) => el.querySelector(s);
  const decor = verandaDecor(ctx, el, { from: 'rest', chapter }, true);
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
  ctx.bind(q('[data-id=stay]'), () => ctx.go('trunk', { from: 'rest', chapter }));
  ctx.bind(q('[data-id=next]'), () => ctx.go(chapter >= 6 ? 'mailbag' : 'chapter', { chapter: Math.min(6, chapter + 1) }));
  ctx.bind(q('[data-id=free]'), () => ctx.go('press'));
  const relayout = (L) => {
    decor(L);
    stand(q('.aud'), L.W * 0.3, L.H * (L.portrait ? 0.78 : 0.9), L.H * (L.portrait ? 0.22 : 0.28), 320 / 480);
    stand(q('.stl'), L.portrait ? L.W * 0.5 : L.W * 0.7, L.portrait ? L.H * 0.715 : L.H * 0.665, L.H * (L.portrait ? 0.2 : 0.25), 460 / 520, 0.985);
  };
  relayout(ctx.layout);
  const lines = ending ? ENDING.map((e) => e.line) : [CHAPTER_REST[chapter]];
  if (ending) {
    const five = ['leif', 'haru', 'jack', 'pilar', 'zawadi'];
    el.insertAdjacentHTML('afterbegin', `<div class="end-windows">${five.map((k) => `<div class="end-win" data-kid="${k}"><span class="ew-face">${portrait(KIDS[k].look)}</span><span class="ew-hi">${ctx.esc(KIDS[k].hello[0])}</span></div>`).join('')}</div>`);
    five.forEach((k, i) => setTimeout(() => { const w = el.querySelector(`[data-kid=${k}]`); if (!w) return; w.classList.add('lit'); ctx.sfx.bell(); ctx.speakText(KIDS[k].hello[0]); }, 1200 + i * 1500));
  }
  let k = 0;
  const speak = () => { ctx.say(lines[k], { who: ENDING[k]?.who === 'narrator' && ending ? 'narrator' : 'stella', at: { x: ctx.layout.W * 0.08, y: ctx.layout.H * 0.12, w: ctx.layout.W * 0.84 }, hold: true }); k += 1; if (k < lines.length) setTimeout(speak, 4200); };
  setTimeout(speak, ending ? 9000 : 700);
  return { el, relayout, test: { state: () => ({ phase: 'rest', chapter }), rects: () => ({ stay: ctx.rect(q('[data-id=stay]')), next: ctx.rect(q('[data-id=next]')), free: ctx.rect(q('[data-id=free]')) }) } };
}

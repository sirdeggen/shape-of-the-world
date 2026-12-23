import { ticket } from '../art/ui.js';
import { audrey, stella } from '../art/characters.js';
import { createGlobe } from '../art/globe.js';
import { titleAnchors } from '../art/scenes/hub.js';
import { loadGlobe } from '../logic/atlas.js';
import { CHAPTERS, PUZZLES } from '../content/puzzles.js';
import { stand } from '../layout.js';

/** The title: a living poster. Everything here is created synchronously; the globe's land arrives later. */
export function mountTitle(ctx) {
  const { store, layout } = ctx;
  const saved = store.hasProgress;
  const el = document.createElement('div');
  el.className = 'title-view';
  const cur = store.data.current;
  const chap = cur ? PUZZLES.find((p) => p.id === cur.id)?.chapter : store.data.chapter;
  const resume = saved ? `Chapter ${chap || store.data.chapter}: ${CHAPTERS[(chap || store.data.chapter) - 1].name}` : '';
  el.innerHTML = `
    <canvas class="globe-canvas" aria-label="A turning globe"></canvas>
    <div class="fig-wrap stella-fly" aria-hidden="true">${stella('flying', { frame: 1 })}<svg class="post-ribbon" viewBox="0 0 160 70" aria-hidden="true"><path d="M2 8 C40 40 80 4 150 40" fill="none" stroke="#F6EACB" stroke-width="2.4" stroke-dasharray="6 5"/><g class="env"><rect x="40" y="30" width="26" height="18" fill="#FFF8E6" stroke="#14264A" stroke-width="2"/><path d="M40 30 L53 41 L66 30" fill="none" stroke="#14264A" stroke-width="1.6"/></g><g class="env"><rect x="86" y="18" width="26" height="18" fill="#FFF8E6" stroke="#14264A" stroke-width="2" transform="rotate(8 99 27)"/><circle cx="99" cy="27" r="4" fill="#E5472B"/></g></svg></div>
    <div class="fig-wrap audrey-fig" aria-hidden="true">${audrey('idle')}</div>
    <div class="banner"><h1><span class="l1">Shape of</span> <span class="l2">the World</span></h1><i class="star s1"></i><i class="star s2"></i></div>
    <div class="title-tickets">
      ${saved ? `<div class="resume">${ctx.esc(resume)}</div>${ticket({ word: 'Continue', icon: 'begin', ink: 'vermilion', id: 'continue', main: true })}${ticket({ word: 'New game', icon: 'door', ink: 'navy', id: 'newGame' })}` : ticket({ word: 'Begin', icon: 'begin', ink: 'vermilion', id: 'begin', main: true })}
    </div>
    <div class="title-top">${ticket({ word: 'Grown-ups', icon: 'grown', ink: 'teal', id: 'grownups' })}</div>
    <div class="title-sound"></div>`;
  const q = (s) => el.querySelector(s);
  const canvas = q('.globe-canvas');
  const globe = createGlobe(canvas, { land: [], palette: 'hub', rot: [25, 22], reduce: ctx.reduce });
  loadGlobe().then((g) => globe.setOpts({ land: g.land })).catch(() => {});

  const soundBtn = () => {
    // one switch for everything she hears: the voice, the sounds and the bed together
    const on = ctx.prefs.sound || ctx.prefs.voice || ctx.prefs.ambient;
    q('.title-sound').innerHTML = ticket({ word: on ? 'Sound' : 'Quiet', icon: on ? 'sound' : 'mute', ink: 'navy', id: 'sound', label: on ? 'Sound is on' : 'Everything is quiet' });
    ctx.bind(q('[data-id=sound]'), () => { const next = !on; ctx.prefs.sound = next; ctx.prefs.voice = next; ctx.prefs.ambient = next; if (!next) ctx.speech.cancel(); ctx.save(); soundBtn(); if (next) ctx.sfx.pluck(); });
  };
  soundBtn();

  const start = () => {
    store.data.seenIntro ? ctx.go('veranda') : ctx.go('intro');
  };
  const cont = () => {
    if (cur && (cur.phase === 'flight' || cur.phase === 'door') && cur.door) ctx.go('door', { id: cur.id, from: 'resume' });
    else if (cur) ctx.go('play', { id: cur.id, resume: true });
    else ctx.go('veranda');
  };
  ctx.bind(q('[data-id=begin]') || q('[data-id=continue]'), saved ? cont : start);
  if (q('[data-id=newGame]')) ctx.bind(q('[data-id=newGame]'), () => ctx.go('newgame', { from: 'title' }));
  ctx.bind(q('[data-id=grownups]'), () => ctx.go('grownups', { from: 'title' }));
  // long press the banner for the grown-ups note
  let hold = 0;
  q('.banner').addEventListener('pointerdown', () => { hold = setTimeout(() => ctx.go('grownups', { from: 'title' }), 900); });
  for (const t of ['pointerup', 'pointerleave', 'pointercancel']) q('.banner').addEventListener(t, () => clearTimeout(hold));

  ctx.scene('title');
  ctx.home(false);

  const relayout = (L) => {
    const a = titleAnchors(L.W, L.H, L.portrait);
    const [gx, gy, gr] = a.globe;
    Object.assign(canvas.style, { left: `${gx - gr}px`, top: `${gy - gr}px`, width: `${gr * 2}px`, height: `${gr * 2}px` });
    globe.redraw();
    const sw = a.stella[2] * 1.2;
    const sf = q('.stella-fly');
    sf.style.width = `${sw}px`;
    sf.style.height = `${sw * (400 / 640)}px`;
    sf.style.left = `${a.stella[0] - sw / 2}px`;
    sf.style.top = `${a.stella[1] - sw * 0.28}px`;
    const af = q('.audrey-fig');
    stand(af, a.audrey[0], a.audrey[1], a.audrey[2], 320 / 480);
    const b = q('.banner');
    const [bx, by, bw, bh] = a.banner;
    Object.assign(b.style, { left: `${bx - bw / 2}px`, top: `${by - bh / 2}px`, width: `${bw}px`, height: `${bh}px` });
    b.style.setProperty('--bh', `${bh}px`);
    const t = q('.title-tickets');
    if (L.portrait) Object.assign(t.style, { left: `${L.narrow ? L.W * 0.3 : 0}px`, right: '8px', bottom: `${Math.max(14, L.H * 0.025)}px`, top: 'auto' });
    else Object.assign(t.style, { left: `${bx + bw / 2 + 24}px`, right: '16px', top: `${a.pier - Math.max(70, 70 * L.u)}px`, bottom: 'auto' });
  };
  relayout(layout);

  const ids = ['begin', 'continue', 'newGame', 'grownups', 'sound'];
  return {
    el, relayout,
    destroy: () => globe.destroy(),
    pause: (p) => globe.pause(p),
    test: {
      state: () => ({ phase: 'title' }),
      rects: () => Object.fromEntries(ids.map((id) => [id === 'continue' ? 'continue_' : id, ctx.rect(q(`[data-id=${id}]`))]).filter(([, v]) => v)),
    },
  };
}

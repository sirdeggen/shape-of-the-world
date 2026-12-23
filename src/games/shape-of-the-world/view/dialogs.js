import { ticket } from '../art/ui.js';
import { stella, audrey } from '../art/characters.js';
import { NEWGAME, PAUSE, GROWNUPS } from '../content/story.js';
import { VOICE_CREDIT } from '../../../sound.js';
import { KIDS } from '../content/puzzles.js';

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** How many languages the children speak, counted from the cast (the grown-ups note says it in words). */
export const tongueCount = () => new Set(Object.values(KIDS).map((k) => k.tongue)).size;

/** One picture and one voice line, two equal tickets (design 2.10). */
export function mountNewGame(ctx, { from = 'title' } = {}) {
  const el = document.createElement('div');
  el.className = 'dialog-view';
  el.innerHTML = `<div class="dlg ticketcard"><div class="dlg-art"><div class="fig aud-d">${audrey('thinking')}</div><div class="fig stl">${stella('idle')}</div><svg class="trunk-pic" viewBox="0 0 200 150" aria-hidden="true"><path d="M14 40 Q14 14 100 14 Q186 14 186 40 V132 H14 Z" fill="#8B5A2B"/><path d="M14 52 H186" stroke="#14264A" stroke-width="5"/><rect x="86" y="46" width="28" height="24" fill="#F4B731" stroke="#14264A" stroke-width="3"/><circle cx="140" cy="88" r="18" fill="#1D8F94"/><rect x="26" y="70" width="40" height="30" rx="4" fill="#FFF8E6"/></svg></div>
    <p class="dlg-line">${ctx.esc(NEWGAME.line)}</p>
    <div class="dlg-tickets">${ticket({ word: 'Yes, new trip', icon: 'yes', id: 'newYes', ink: 'navy' })}${ticket({ word: 'No, keep flying', icon: 'back', id: 'newNo', ink: 'navy' })}</div></div>`;
  ctx.scene('title');
  ctx.veil(true);
  ctx.home(false);
  ctx.say('', { speak: false });
  ctx.hush();
  ctx.later(() => ctx.speakText(NEWGAME.line), 200);
  ctx.bind(el.querySelector('[data-id=newYes]'), () => { ctx.store.newGame(); ctx.go('title'); });
  ctx.bind(el.querySelector('[data-id=newNo]'), () => ctx.go(from === 'title' ? 'title' : from));
  return { el, test: { state: () => ({ phase: 'newgame' }), rects: () => ({ newYes: ctx.rect(el.querySelector('[data-id=newYes]')), newNo: ctx.rect(el.querySelector('[data-id=newNo]')) }) } };
}

/** The grown-ups note: what this teaches, a question, a thing to do, credits. */
export function mountGrownups(ctx, { from = 'title' } = {}) {
  const el = document.createElement('div');
  el.className = 'dialog-view grownups';
  const g = GROWNUPS;
  const legacy = ctx.store.data.legacy.stamps.length || ctx.store.data.met.length;
  const n = tongueCount();
  const teaches = g.teaches.replace('{n}', NUMBER_WORDS[n] || String(n));
  el.innerHTML = `<div class="sheet"><h2>For grown-ups</h2>
    <div class="cols two">
    <section><h3>What this teaches</h3><p>${ctx.esc(teaches)}</p></section>
    <section><h3>A question to talk about</h3><p>${ctx.esc(g.question)}</p></section>
    <section><h3>One thing to do away from the screen</h3><p>${ctx.esc(g.doThis)}</p></section>
    <section><h3>Credits</h3><p>${ctx.esc(g.credits)} ${ctx.esc(VOICE_CREDIT || '')}</p>${legacy ? `<h3>Your old album</h3><p>${ctx.esc(g.oldAlbum)}</p>` : ''}${ctx.unsavedNote() ? `<p class="warn">${ctx.esc(g.unsaved)}</p>` : ''}</section>
    </div>
    <div class="sheet-tickets">${ticket({ word: ctx.prefs.ambient ? 'Music on' : 'Music off', icon: 'sound', id: 'bed', ink: 'teal', label: 'Background music' })}${ctx.store.hasPrevious ? ticket({ word: 'Old trip back', icon: 'back', id: 'old', ink: 'navy', label: 'Bring back the old trip' }) : ''}${ticket({ word: 'Close', icon: 'yes', id: 'close', ink: 'vermilion' })}</div></div>`;
  ctx.scene('title');
  ctx.veil(true);
  ctx.home(false);
  ctx.bind(el.querySelector('[data-id=close]'), () => ctx.go(from));
  ctx.bind(el.querySelector('[data-id=bed]'), (e) => { ctx.prefs.ambient = !ctx.prefs.ambient; ctx.save(); el.querySelector('[data-id=bed] .word').textContent = ctx.prefs.ambient ? 'Music on' : 'Music off'; });
  const old = el.querySelector('[data-id=old]');
  if (old) ctx.bind(old, () => { if (ctx.store.restorePrevious()) ctx.go('title'); });
  return { el, test: { state: () => ({ phase: 'grownups' }), rects: () => ({ close: ctx.rect(el.querySelector('[data-id=close]')) }) } };
}

/** The soft pause after three chapters in one sitting (once per page load). */
export function mountPause(ctx, { chapter = 1 } = {}) {
  const el = document.createElement('div');
  el.className = 'dialog-view';
  el.className = 'dialog-view pause';
  el.innerHTML = `<div class="pause-art"><svg class="case" viewBox="0 0 240 110" aria-hidden="true"><rect x="6" y="20" width="228" height="84" rx="10" fill="#C98F2D" stroke="#14264A" stroke-width="6"/><path d="M70 20 V104 M170 20 V104" stroke="#14264A" stroke-width="7"/><rect x="108" y="52" width="24" height="18" fill="#F4B731" stroke="#14264A" stroke-width="4"/><path d="M96 20 V8 H144 V20" fill="none" stroke="#14264A" stroke-width="7"/><g transform="rotate(-8 190 60)"><rect x="176" y="40" width="40" height="30" fill="#F6EACB" stroke="#14264A" stroke-width="3"/><circle cx="196" cy="55" r="7" fill="#E5472B"/></g></svg><div class="fig stl">${stella('sleepy')}</div><span class="zz" aria-hidden="true">z z z</span></div>
    <div class="dlg ticketcard"><p class="dlg-line">${ctx.esc(PAUSE.line)}</p>
    <div class="dlg-tickets">${ticket({ word: 'Keep flying', icon: 'fly', id: 'keep', ink: 'navy' })}${ticket({ word: 'Rest', icon: 'moon', id: 'rest', ink: 'navy' })}</div></div>`;
  ctx.scene('veranda', { hour: 6 });
  ctx.veil(true);
  ctx.home(false);
  ctx.sitting.napped = true;
  ctx.later(() => ctx.speakText(PAUSE.line), 200);
  ctx.bind(el.querySelector('[data-id=keep]'), () => ctx.go('rest', { chapter }));
  ctx.bind(el.querySelector('[data-id=rest]'), () => ctx.go('title'));
  return { el, test: { state: () => ({ phase: 'pause' }), rects: () => ({ keep: ctx.rect(el.querySelector('[data-id=keep]')), rest: ctx.rect(el.querySelector('[data-id=rest]')) }) } };
}

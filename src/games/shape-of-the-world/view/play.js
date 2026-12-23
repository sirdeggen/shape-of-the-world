import { mountSoundSwitch } from './sound.js';
import { PUZZLES, CHAPTERS, KIDS } from '../content/puzzles.js';
import { CAST } from '../../../cast.js';
import { ticket, tool, speaker } from '../art/ui.js';
import { audrey, stella, friend } from '../art/characters.js';
import { stand, place } from '../layout.js';
import { createHand } from './hand.js';
import { SCENE_OF } from './scene-for.js';
import { createInlay } from './play/inlay.js';
import { createBearing } from './play/bearing.js';
import { createClue } from './play/clue.js';
import { createRoute } from './play/route.js';
import { createString, createTour } from './play/globeplay.js';

const KINDS = { inlay: createInlay, bearing: createBearing, clue: createClue, route: createRoute, string: createString, tour: createTour };
const nameOf = (k) => CAST[k]?.name || KIDS[k]?.name || 'a friend';
export const LETTER_NAME = (p) => (Array.isArray(p.from) ? (p.from.length === 2 ? p.from.map(nameOf).join(' and ') : 'five friends') : nameOf(p.from));

/**
 * The play screen: a letter gives the task, the board is the material, the tray holds what she moves, Stella helps.
 * The kinds (inlay, bearing, clue, route, string, tour) fill the board, the tray and the panel; this shell owns
 * the header, help ladder, idle wiggle, solved tickets, autosave and the figures.
 */
export function mountPlay(ctx, { id, resume = false, fresh = false }) {
  const { store } = ctx;
  const puzzle = PUZZLES.find((p) => p.id === id) || PUZZLES[0];
  const chapter = CHAPTERS[puzzle.chapter - 1];
  const d = store.data;
  d.chapter = puzzle.chapter;
  d.puzzle = puzzle.id;
  const wasDone = Boolean(d.done[puzzle.id]);
  const useSaved = resume && d.current && d.current.id === puzzle.id && !fresh;
  if (!useSaved) d.current = { id: puzzle.id, phase: 'work', state: null, door: null };
  const cur = d.current;
  const el = document.createElement('div');
  el.className = `play kind-${puzzle.kind}`;
  el.dataset.ch = String(puzzle.chapter);
  const friendId = Array.isArray(puzzle.from) ? puzzle.from[0] : puzzle.from;
  const fromName = LETTER_NAME(puzzle);
  const letterLines = puzzle.letter;
  el.innerHTML = `
    <div class="hdr">
      <div class="hdr-left"><span class="hdr-gap"></span>${ticket({ word: 'Back', icon: 'back', id: 'back', cls: 'sm' })}</div>
      <div class="ribbon title-ribbon"><span>${ctx.esc(chapter.name)}</span></div>
      <div class="hdr-right">${ticket({ word: 'Help', icon: 'help', id: 'help', cls: 'sm', ink: 'teal' })}${ticket({ word: 'Hear', icon: 'hear', id: 'hear', cls: 'sm' })}<span class="snd"></span></div>
    </div>
    <div class="frame board"><div class="inner"></div><i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i></div>
    <div class="panel letter">
      <div class="l-head" role="button" tabindex="0" aria-label="Letter"><span class="stamp" aria-hidden="true">${friend(friendId)}</span><span class="l-from">Letter from ${ctx.esc(fromName)}</span>${speaker('letter')}</div>
      <div class="l-lines">${letterLines.map((l) => `<p>${ctx.esc(l)}</p>`).join('')}</div>
      <div class="l-body"></div>
    </div>
    <div class="tray"><div class="rail"></div><div class="undo">${tool({ word: 'Take back', icon: 'undo', id: 'undo', ink: 'teal' })}</div></div>
    <div class="ledge"></div>
    <div class="busts" aria-hidden="true"><span class="bust a">${friend('audrey')}</span><span class="bust s">${stella('idle').replace('viewBox="0 0 460 520"', 'viewBox="140 44 230 230"')}</span></div>
    <div class="fig audrey-fig">${audrey('reading')}</div>
    <div class="fig stella-fig">${stella('idle')}</div>
    <div class="actions"></div>`;
  const q = (s) => el.querySelector(s);
  const boardFrame = q('.board');
  const boardInner = q('.board .inner');
  const panel = q('.letter');
  const trayEl = q('.tray');
  const rail = q('.tray .rail');
  const actions = q('.actions');
  const audreyEl = q('.audrey-fig');
  const stellaEl = q('.stella-fig');
  const hand = createHand(ctx, el);
  const soundSlot = q('.snd');

  mountSoundSwitch(ctx, soundSlot, { cls: 'sm' });

  // a save taken during the flight or at the door is a solved puzzle
  let phase = ['solved', 'flight', 'door'].includes(cur.phase) ? 'solved' : 'work';
  let userFolded = false;
  let collapsed = false;
  let posting = false;
  let postTimer = 0;
  let goOn = null;
  let helpLevel = 0;
  let helpAt = 0;
  let idleTimer = 0;
  let wiggleAt = 0;
  let poseTimer = 0;
  let kind = null;
  let destroyed = false;

  const play = {
    ctx, puzzle, chapter, el, boardEl: boardInner, boardFrame, trayEl, rail, panelEl: ['tour', 'string'].includes(puzzle.kind) ? rail : q('.l-body'), panel, actions, hand, cur, resumed: useSaved, wasDone, friendId, fromName,
    get phase() { return phase; },
    say: (text, o = {}) => ctx.say(text, { who: 'stella', ...o }),
    pose(a, s, ms = 0) {
      if (a) { audreyEl.innerHTML = audrey(a); audreyEl.dataset.pose = a; }
      if (s) { stellaEl.innerHTML = stella(s); stellaEl.dataset.pose = s; stellaEl.classList.toggle('clatter', s === 'glad'); }
      clearTimeout(poseTimer);
      if (ms) poseTimer = setTimeout(() => play.pose('idle', 'idle'), ms);
    },
    changed() {
      cur.state = kind?.serialise?.() ?? cur.state;
      cur.phase = phase;
      ctx.save();
      wake();
    },
    wake: () => wake(),
    /** The puzzle is solved: Stella is glad; the Fly or Post ticket appears. */
    solved({ line, post = false, doors = null } = {}) {
      if (phase === 'solved') return;
      phase = 'solved';
      cur.phase = 'solved';
      cur.state = kind?.serialise?.() ?? cur.state;
      ctx.save();
      hand.clear();
      ctx.sfx.bell();
      play.pose('glad', 'glad', 4200);
      ctx.sfx.clatter();
      if (line) play.say(line, { hold: false });
      // the sentences stay ticked for a breath, then the letter folds up to make room for the ticket under it
      ctx.later(() => { collapsed = true; if (!destroyed) relayout(ctx.layout); }, ctx.reduce ? 0 : 900);
      showActions(post, doors);
    },
    openDoor(placeId, extra = {}) {
      cur.phase = 'flight';
      cur.door = { place: placeId, step: 'hello', helloOk: false, asked: [], short: false, kid: null, ...extra };
      ctx.save();
      ctx.go('flight', { id: puzzle.id });
    },
    boardRect: () => ctx.rect(boardInner),
    layout: () => ctx.layout,
    stage: ctx.stage,
    toBoard(x, y) { const r = boardInner.getBoundingClientRect(); const s = ctx.stage.getBoundingClientRect(); return [x - (r.left - s.left), y - (r.top - s.top)]; },
  };

  function showActions(post, doors) {
    actions.innerHTML = '';
    const posted = () => {
      if (posting) return;
      posting = true;
      actions.innerHTML = '';
      ctx.sfx.print();
      const count = () => PUZZLES.filter((x) => x.chapter === puzzle.chapter && store.data.done[x.id]).length;
      const before = count();
      kind?.onPost?.();
      const complete = before < 3 && count() === 3;
      store.data.current = null;
      ctx.save();
      goOn = () => {
        clearTimeout(postTimer);
        goOn = null;
        if (destroyed) return;
        if (complete) ctx.go(ctx.sitting.chapters.size >= 3 && !ctx.sitting.napped ? 'pause' : 'rest', { chapter: puzzle.chapter });
        else ctx.go('chapter', { chapter: puzzle.chapter, justDone: puzzle.id });
      };
      postTimer = setTimeout(goOn, ctx.reduce ? 900 : 2200);
    };
    if (post) {
      actions.innerHTML = ticket({ word: 'Post it', icon: 'post', ink: 'vermilion', id: 'post', main: true });
      ctx.bind(actions.firstElementChild, () => { ctx.sfx.paper(); posted(); });
    } else {
      actions.innerHTML = ticket({ word: 'Fly', icon: 'fly', ink: 'vermilion', id: 'fly', main: true });
      ctx.bind(actions.firstElementChild, () => { const place = doors?.() || kind?.firstDoor?.(); const pl = place?.place || place; play.openDoor(pl, place && typeof place === 'object' ? { kid: place.kid || null, short: Boolean(place.short) } : {}); });
    }
    relayout(ctx.layout);
  }

  const help = () => {
    const now = performance.now();
    if (now - helpAt > 20000) helpLevel = 0;
    helpAt = now;
    helpLevel = Math.min(3, helpLevel + 1);
    play.pose('thinking', 'pointing', 3000);
    const h = kind?.hint?.(helpLevel);
    if (h) { play.say(h.line); h.act?.(); }
    else play.say(helpLevel === 1 ? 'Look here.' : 'Let me show you.');
    wake();
  };

  function wake() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(wiggle, 25000);
  }
  function wiggle() {
    if (destroyed || phase !== 'work') return;
    const now = performance.now();
    if (now - wiggleAt < 60000) { wake(); return; }
    wiggleAt = now;
    stellaEl.classList.add('wiggle');
    q('[data-id=help]').classList.add('bounce');
    ctx.sfx.clatter();
    setTimeout(() => { stellaEl.classList.remove('wiggle'); q('[data-id=help]')?.classList.remove('bounce'); }, 1600);
    wake();
  }

  ctx.bind(q('[data-id=back]'), () => { if (goOn) { goOn(); return; } cur.state = kind?.serialise?.() ?? cur.state; ctx.save(); ctx.go('chapter', { chapter: puzzle.chapter }); });
  ctx.bind(q('[data-id=help]'), help);
  ctx.bind(q('[data-id=hear]'), () => ctx.hear());
  ctx.bind(q('[data-id=undo]'), () => { hand.clear(); kind?.undo?.(); wake(); });
  const readLetter = () => ctx.speakText(`A letter from ${fromName}. ${letterLines.join(' ')}`);
  ctx.bind(q('.speaker'), readLetter);
  ctx.bind(q('.l-lines'), readLetter);
  boardFrame.addEventListener('pointerdown', (e) => { const [x, y] = hand.toStage(e); if (hand.held) { e.preventDefault(); hand.tapAt(x, y); } });
  el.addEventListener('pointerdown', wake, true);
  // the letter folds down to its stamp once she starts; tapping the head opens it again
  const fold = (on) => panel.classList.toggle('folded', on);
  ctx.bind(q('.l-head'), (e) => { if (e.target.closest('.speaker')) return; userFolded = true; fold(!panel.classList.contains('folded')); });
  const autoFold = () => { fold(true); boardFrame.removeEventListener('pointerdown', autoFold, true); trayEl.removeEventListener('pointerdown', autoFold, true); };
  boardFrame.addEventListener('pointerdown', autoFold, true);
  trayEl.addEventListener('pointerdown', autoFold, true);
  if (useSaved) fold(true);

  ctx.layoutMode = puzzle.kind === 'clue' ? 'rows' : puzzle.kind === 'bearing' ? 'roomy' : puzzle.kind === 'string' || puzzle.kind === 'tour' ? 'globe' : puzzle.kind === 'inlay' && puzzle.tray.length >= 6 ? 'tall' : '';
  ctx.scene(SCENE_OF[puzzle.chapter] || 'harbour', { play: true });
  ctx.veil(false);
  ctx.home(false);

  kind = KINDS[puzzle.kind]?.(ctx, play, useSaved ? cur.state : null);
  q('.undo').hidden = !kind?.undo;
  trayEl.classList.toggle('has-undo', Boolean(kind?.undo));

  function relayout(L) {
    const small = L.narrow;
    el.querySelectorAll('.sm').forEach((t) => t.classList.toggle('compact', small));
    hand.cancelDrag();
    place(boardFrame, L.board);
    place(panel, L.letter);
    place(trayEl, L.tray);
    place(q('.ledge'), L.ledge);
    const aw = 320 / 480;
    stand(audreyEl, L.audrey.cx, L.audrey.ground, L.audrey.h, aw);
    stand(stellaEl, L.stella.cx, L.stella.ground, L.stella.h, 460 / 520, 0.985);
    placeActions(L);
    const busts = q('.busts');
    if (busts) {
      const c = L.caption;
      busts.style.cssText = `left:0;top:${c.y + (c.h - 54) / 2}px;width:${L.W}px;height:54px`;
      busts.querySelector('.a').style.left = '6px';
      busts.querySelector('.s').style.right = '6px';
    }
    const rib = q('.title-ribbon');
    rib.hidden = small;
    const len = chapter.name.length;
    const fit = () => {
      const bk = ctx.rect(q('[data-id=back]'));
      const hp = ctx.rect(q('[data-id=help]'));
      const st = ctx.stage.getBoundingClientRect();
      if (!bk || !hp || !bk.w) return;
      const gapL = bk.x + bk.w - st.left + 14;
      const gapR = hp.x - st.left - 14;
      const avail = L.portrait ? L.W - 2 * 14 - 40 : gapR - gapL;
      const fs = Math.max(22, Math.min(40 * L.u, (avail - 70) / (len * 0.46)));
      if (L.portrait) Object.assign(rib.style, { left: `${L.W * 0.5}px`, top: `${L.caption.y + (L.caption.h - Math.max(46, 46 * L.u)) / 2}px`, height: `${Math.max(46, 46 * L.u)}px`, fontSize: `${Math.min(fs, 34 * L.u + 4)}px`, transform: 'translateX(-50%)' });
      else Object.assign(rib.style, { left: `${(gapL + gapR) / 2}px`, top: `${12 * L.u}px`, height: `${Math.max(56, 60 * L.u)}px`, fontSize: `${fs}px`, transform: 'translateX(-50%)' });
    };
    requestAnimationFrame(fit);
    kind?.relayout?.(L);
    settlePanel(L);
  }
  /**
   * The Fly / Post ticket has a slot of its own: when a puzzle is solved the letter folds up to its head and the ticket
   * sits right under it, in the letter's column. It never lies over the tray or the cards.
   */
  function placeActions(L) {
    const done = phase === 'solved' && collapsed;
    panel.classList.toggle('done', done);
    const w = L.letter.w;
    const h84 = Math.max(84, 84 * L.u);
    if (done && L.portrait && !L.narrow) {
      // a wide folded letter has room beside a short head: the ticket sits there, inside the letter's own band, clear of the words
      const from = panel.querySelector('.l-from').getBoundingClientRect();
      const spk = panel.querySelector('.speaker').getBoundingClientRect();
      const st = ctx.stage.getBoundingClientRect();
      const tw = 200;
      if (spk.left - (from.right + 24) >= tw + 16) {
        actions.style.left = `${from.right - st.left + 24 + tw / 2}px`;
        actions.style.top = `${panel.offsetTop + panel.offsetHeight / 2}px`;
        return;
      }
    }
    const top = done ? panel.offsetTop + panel.offsetHeight + 12 : L.letter.y + L.letter.h + 8;
    actions.style.left = `${L.letter.x + w / 2}px`;
    actions.style.top = `${top + h84 / 2}px`;
  }
  /** If the unfolded letter would run into the figures, it folds to its stamp (tap the head to read again). */
  function settlePanel(L) {
    if (userFolded || !panel.isConnected) return;
    panel.classList.remove('folded');
    const limit = L.portrait ? L.audrey.ground - L.audrey.h - 6 : L.stella.ground - L.stella.h - 6;
    // offset metrics ignore the unfold animation's transform
    const bottom = panel.offsetTop + panel.offsetHeight;
    if (!L.portrait && bottom > limit) panel.classList.add('folded');
    if (L.portrait && bottom > L.tray.y - 4) panel.classList.add('folded');
  }
  relayout(ctx.layout);
  if (typeof MutationObserver === 'function') new MutationObserver(() => requestAnimationFrame(() => { if (!destroyed) settlePanel(ctx.layout); })).observe(panel, { childList: true, subtree: true });
  wake();

  // Stella opens the envelope; resumed puzzles open quietly
  if (!useSaved) {
    panel.classList.add('unfold');
    ctx.speakText(`A letter from ${fromName}. ${letterLines.join(' ')}`);
    ctx.sfx.paper();
  } else {
    play.pose('idle', 'idle');
  }
  if (phase === 'solved') { collapsed = true; play.pose('glad', 'glad', 3000); showActions(puzzle.chapter === 1, null); }
  if (!ctx.sitting.chapters.has(puzzle.chapter)) { /* the chapter motif plays once per sitting when the table is first entered; see chapter.js */ }

  return {
    el, relayout,
    destroy() { destroyed = true; clearTimeout(postTimer); hand.destroy(); clearTimeout(idleTimer); clearTimeout(poseTimer); kind?.destroy?.(); },
    /** Stella's line has its own strip: beside the title in the header (landscape) or above the board, never over it. */
    bubbleAt() { return ctx.captionSpot(); },
    atlasReady: () => kind?.atlasReady?.(),
    test: {
      state: () => ({ puzzleId: puzzle.id, kind: puzzle.kind, phase, canFly: phase === 'solved' && puzzle.chapter !== 1, canPost: phase === 'solved' && puzzle.chapter === 1, ...(kind?.testState?.() || {}) }),
      rects: () => ({ help: ctx.rect(q('[data-id=help]')), back: ctx.rect(q('[data-id=back]')), fly: ctx.rect(q('[data-id=fly]')), post: ctx.rect(q('[data-id=post]')), ...(kind?.testRects?.() || {}) }),
      solution: () => kind?.solution?.() || [],
      longest: () => kind?.longest?.() || {},
    },
  };
}

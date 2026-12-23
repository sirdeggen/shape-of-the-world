import { ticket } from '../art/ui.js';
import { audrey, stella, child } from '../art/characters.js';
import { doorSvg } from '../art/doors.js';
import { PUZZLES, KIDS } from '../content/puzzles.js';
import { PLACE } from '../content/places.js';
import { DOOR } from '../content/story.js';
import { doorsFor, helloCards, repliesOf, kidAt } from '../logic/doors.js';
import { stand } from '../layout.js';
import { sceneForDoor } from './scene-for.js';

/** The door: hello (the way that child says it), ask (home or day), goodbye, and a label for the trunk (design 2.6, S8). */
export function mountDoor(ctx, { id, from = 'flight' }) {
  const { store } = ctx;
  const puzzle = PUZZLES.find((p) => p.id === id);
  const cur = store.data.current;
  const d = cur.door;
  const kidId = d.kid || kidAt(puzzle, d.place);
  d.kid = kidId;
  const kid = KIDS[kidId];
  const placeName = PLACE[d.place]?.name || '';
  const replies = repliesOf(id, kidId);
  const { cards, trueIndex } = helloCards(id, kidId);
  const el = document.createElement('div');
  el.className = 'door-view';
  el.innerHTML = `
    <div class="door-art-wrap">${doorSvg(d.place)}</div>
    <div class="fig kid-fig" aria-label="${ctx.esc(kid.name)}">${child(kid.look, 'idle')}</div>
    <div class="fig audrey-fig">${audrey('idle')}</div>
    <div class="fig stella-door">${stella('idle')}</div>
    <div class="door-tickets"></div>
    <div class="postcard" hidden></div>`;
  const q = (s) => el.querySelector(s);
  const tickets = q('.door-tickets');
  const kidEl = q('.kid-fig');
  const audEl = q('.audrey-fig');
  const stEl = q('.stella-door');
  const card = q('.postcard');
  let heard = [...d.asked];
  const timers = [];
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const countDone = () => PUZZLES.filter((p) => p.chapter === puzzle.chapter && store.data.done[p.id]).length;

  const setPose = (kidPose, audPose, stPose) => {
    if (kidPose) kidEl.innerHTML = child(kid.look, kidPose);
    if (audPose) audEl.innerHTML = audrey(audPose);
    if (stPose) stEl.innerHTML = stella(stPose);
  };
  const childSays = (text, speak) => ctx.say(text, { who: kid.name.toLowerCase(), hold: true, speak: false, at: bubbleSpot('kid') }) || (speak && ctx.speakText(speak));
  /**
   * Where a line sits: always in one band across the top, right of the Home badge, with the speaker's name on it.
   * It never lies over a face, the roof or a tail that points at nothing; the speaker is named and, for a child, hops.
   */
  const bubbleSpot = () => {
    const L = ctx.layout;
    const x = Math.max(96, 96 * L.u) + 14;
    return { x, y: 10, w: L.W - x - 14, h: Math.max(70, L.H * 0.1), cap: true };
  };
  /** She hears the child's hello and sees only "Listen!" (the writing comes with the right card), unless the voice is off. */
  const helloText = () => (ctx.prefs.voice ? 'Listen!' : kid.hello[0]);
  const childHello = () => {
    ctx.say(helloText(), { who: kid.name.toLowerCase(), at: bubbleSpot('kid'), speak: false, hold: true });
    ctx.speakText(kid.hello[1]);
    kidEl.classList.add('hop');
    later(() => kidEl.classList.remove('hop'), 900);
  };
  const stellaSays = (text) => { ctx.say(text, { who: 'stella', at: bubbleSpot('stella') }); };

  // tapping the child repeats the hello
  kidEl.style.pointerEvents = 'auto';
  kidEl.setAttribute('role', 'button');
  kidEl.tabIndex = 0;
  kidEl.setAttribute('aria-label', `Hear ${kid.name} say hello`);
  // tapping the child hears the hello again and shows it in writing (also her way in when nothing can be heard)
  ctx.bind(kidEl, () => { if (d.step === 'hello') { ctx.say(kid.hello[0], { who: kid.name.toLowerCase(), at: bubbleSpot('kid'), speak: false, hold: true }); ctx.speakText(kid.hello[1]); } });
  const peeked = puzzle.id === 'p3.3' && cur.state?.choice === 'peek';
  const closedKept = puzzle.id === 'p3.3' && cur.state?.choice === 'keep';
  /** She peeked: the flap is open, so she tapes it and says sorry before the hello (mending is the good act). */
  const stepMend = () => {
    d.step = 'mend';
    relayout(ctx.layout);
    setPose('idle', 'thinking', 'droop');
    ctx.say('The flap is open. Can we mend it?', { who: 'stella', at: bubbleSpot('stella'), hold: true });
    card.hidden = false;
    card.innerHTML = '<div class="pc-in mend"><div class="env-open" data-id="envelope" role="button" aria-label="The open letter"><i class="flap-open"></i><i class="tape-on"></i><i class="wax-broken"></i></div><div class="tape-strip" data-id="tape" role="button" aria-label="A roll of tape: drag it onto the letter"><i class="roll"></i><i class="cut"></i><span>Tape</span></div><i class="mend-cue" aria-hidden="true"><svg viewBox="0 0 120 80"><path d="M10 64 C40 64 60 40 98 22" fill="none" stroke="#14264A" stroke-width="5" stroke-dasharray="2 10" stroke-linecap="round"/><path d="M98 22 l-18 2 M98 22 l-4 18" stroke="#14264A" stroke-width="5" stroke-linecap="round"/></svg></i></div>';
    const env = card.querySelector('.env-open');
    const tape = card.querySelector('.tape-strip');
    const cue = card.querySelector('.mend-cue');
    let held = false;
    let helpTimer = 0;
    const apply = () => { clearTimeout(helpTimer); cue.remove(); env.classList.add('taped'); tape.remove(); ctx.sfx.seat(); tickets.innerHTML = ticket({ word: 'Say sorry', icon: 'sorry', ink: 'vermilion', id: 'sorry', main: true }); ctx.bind(tickets.firstElementChild, sorry); };
    ctx.bind(tape, () => { held = !held; tape.classList.toggle('held', held); ctx.sfx.pluck(); cue.classList.add('gone'); });
    ctx.bind(env, () => { if (held) apply(); });
    let drag = null;
    tape.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; cue.classList.add('gone'); tape.setPointerCapture(e.pointerId); });
    tape.addEventListener('pointermove', (e) => { if (drag) tape.style.transform = `translate(${e.clientX - drag.x}px, ${e.clientY - drag.y}px)`; });
    tape.addEventListener('pointerup', (e) => { if (!drag) return; const moved = Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 20; drag = null; const r = env.getBoundingClientRect(); if (moved && e.clientX > r.left - 30 && e.clientX < r.right + 30 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30) { apply(); } tape.style.transform = ''; });
    // she is told what to do, and after a quiet moment Stella offers to do it with her
    later(() => { if (d.step === 'mend') { ctx.say('Put the tape on the letter.', { who: 'stella', at: bubbleSpot('stella'), hold: true }); ctx.speakText('Put the tape on the letter.'); } }, ctx.reduce ? 300 : 2600);
    helpTimer = setTimeout(() => { if (d.step !== 'mend' || env.classList.contains('taped')) return; tape.classList.add('pulse'); tickets.innerHTML = ticket({ word: 'Stella can help', icon: 'help', ink: 'teal', id: 'stellahelp' }); ctx.bind(tickets.firstElementChild, apply); }, ctx.reduce ? 800 : 12000);
    timers.push(helpTimer);
    tickets.innerHTML = '';
    ctx.speakText('The flap is open. Can we mend it?');
  };
  const sorry = () => {
    ctx.sfx.tick();
    card.hidden = true;
    ctx.say('Sorry I peeked.', { who: 'audrey', at: bubbleSpot('aud') });
    ctx.speakText('Sorry I peeked.');
    tickets.innerHTML = '';
    later(() => { setPose('glad', 'idle', 'glad'); const t = 'Thank you for telling me. The tape is a good fix.'; ctx.say(t, { who: kid.name.toLowerCase(), at: bubbleSpot('kid'), speak: false }); ctx.speakText(t); later(() => { d.mended = true; stepHello(true); }, ctx.reduce ? 600 : 3600); }, 1500);
  };

  const stepHello = (afterMend = false) => {
    if (peeked && !afterMend && !d.mended) { stepMend(); return; }
    d.step = 'hello';
    setPose('idle', 'idle', 'idle');
    ctx.sfx.knock();
    ctx.say(DOOR.opens(kid.name), { who: 'narrator', at: bubbleSpot('narr') });
    // the child says hello first, aloud and in writing; then Stella asks Audrey to answer the same way
    later(() => { if (d.step === 'hello') childHello(); }, ctx.reduce ? 150 : 1000);
    later(() => { if (d.step === 'hello') ctx.say(DOOR.sayHello(kid.name), { who: 'stella', at: bubbleSpot('stella'), hold: true }); }, ctx.reduce ? 600 : 3400);
    tickets.innerHTML = cards.map((c, i) => ticket({ word: c.text, icon: 'wave', ink: 'navy', id: `hello.${i}`, label: `Say ${c.text}` })).join('');
    cards.forEach((c, i) => ctx.bind(tickets.children[i], () => pickHello(i)));
    ctx.speech.prepare([...cards.map((c) => c.text), DOOR.greet(kid.hello[0]), replies.home, replies.day]);
    ctx.save();
  };
  const pickHello = (i) => {
    if (d.helloOk) return;
    const c = cards[i];
    if (c.real) {
      d.helloOk = true;
      ctx.sfx.bell();
      setPose('glad', 'glad', 'glad');
      ctx.say(DOOR.greet(kid.hello[0]), { who: kid.name.toLowerCase(), at: bubbleSpot('kid'), speak: false });
      ctx.speakText(DOOR.greet(kid.hello[0]));
      later(() => { stepAsk(); if (closedKept) later(() => { const t = 'It is still closed! Thank you for waiting.'; ctx.say(t, { who: kid.name.toLowerCase(), at: bubbleSpot('kid'), speak: false }); ctx.speakText(t); }, 900); }, ctx.reduce ? 300 : 1700);
    } else {
      ctx.sfx.aside();
      ctx.say(DOOR.again(kid.hello[0]), { who: kid.name.toLowerCase(), at: bubbleSpot('kid'), speak: false });
      ctx.speakText(`In our home we say ${kid.hello[1]}`);
      // the cards shuffle and the right one glows
      const order = [...tickets.children];
      order[trueIndex].classList.add('glow');
    }
    ctx.save();
  };

  const stepAsk = () => {
    d.step = 'ask';
    setPose('idle', 'idle', 'idle');
    stellaSays('What would you like to know?');
    const left = ['home', 'day'].filter((k) => !heard.includes(k));
    const askRow = [];
    if (!d.short || !heard.length) {
      for (const k of left) askRow.push(ticket({ word: k === 'home' ? 'Your home?' : 'Your day?', icon: 'ask', ink: 'teal', id: `ask.${k}`, label: k === 'home' ? 'Ask about your home' : 'Ask about your day' }));
    }
    tickets.innerHTML = askRow.join('');
    [...tickets.children].forEach((t, i) => ctx.bind(t, () => ask(left[i])));
    ctx.save();
  };
  const ask = (k) => {
    heard.push(k);
    d.asked = [...heard];
    ctx.sfx.paper();
    const line = replies[k];
    setPose('glad', 'thinking', null);
    showCard(line);
    ctx.speakText(line);
    const more = !d.short && heard.length < 2;
    tickets.innerHTML = (more ? ticket({ word: 'Ask more', icon: 'ask', ink: 'teal', id: 'more' }) : '') + ticket({ word: 'Wave goodbye', icon: 'wave', ink: 'vermilion', id: 'wave', main: true });
    const t = [...tickets.children];
    if (more) { ctx.bind(t[0], () => { card.hidden = true; stepAsk(); }); ctx.bind(t[1], bye); } else ctx.bind(t[0], bye);
    ctx.save();
  };
  const showCard = (text) => {
    const lines = heard.map((k) => replies[k]);
    card.innerHTML = `<div class="pc-in"><div class="pc-head"><span>${ctx.esc(kid.name)}</span><span class="pc-place">${ctx.esc(placeName)}</span></div>${lines.map((l) => `<p>${ctx.esc(l)}</p>`).join('')}<i class="pc-stamp"></i></div>`;
    card.hidden = false;
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  };

  const bye = () => {
    d.step = 'bye';
    card.hidden = true;
    setPose('waving', 'waving', 'glad');
    ctx.hush();
    ctx.say(DOOR.bye, { who: kid.name.toLowerCase(), at: bubbleSpot('kid'), speak: false });
    ctx.speakText(DOOR.bye);
    tickets.innerHTML = '';
    ctx.sfx.print();
    const first = !store.data.stickers.includes(d.place);
    store.addLabel(d.place);
    store.addMet(d.place);
    const info = doorsFor(puzzle, { found: d.place });
    const asked = { ...(store.data.done[id]?.asked || {}), [kidId]: [...heard] };
    const count = countDone;
    if (cur.chapterBefore === undefined) cur.chapterBefore = count();
    store.finish(id, [d.place], asked, Boolean(d.peeked));
    const chapterComplete = cur.chapterBefore < 3 && count() === 3;
    showLabel(placeName);
    ctx.save();
    store.flush();
    later(() => ctx.say(DOOR.label(placeName), { who: 'narrator', at: bubbleSpot('narr') }), 900);
    later(() => nextStep(info, chapterComplete), ctx.reduce ? 1200 : 2600);
  };
  const showLabel = (name) => {
    const lab = document.createElement('div');
    lab.className = 'fly-label';
    lab.innerHTML = `<span>${ctx.esc(name)}</span>`;
    el.append(lab);
    later(() => lab.remove(), 1600);
  };

  const nextStep = (info, chapterComplete) => {
    const doneDoors = store.data.done[id]?.doors || [];
    const state = puzzle.assign || puzzle.kind === 'route' || puzzle.kind === 'tour' ? info.required.filter((r) => !doneDoors.includes(r.place)) : [];
    if (state.length) {
      const nx = state[0];
      cur.door = { place: nx.place, kid: nx.kid, step: 'hello', helloOk: false, asked: [], short: nx.short };
      ctx.go('door', { id, from: 'door' });
      return;
    }
    const optional = info.optional.filter((o) => !doneDoors.includes(o.place));
    cur.chapterComplete = chapterComplete;
    if (optional.length && puzzle.expect?.length > 1) {
      stellaSays(DOOR.another);
      setPose('idle', 'idle', 'thinking');
      tickets.innerHTML = ticket({ word: 'Another door', icon: 'door', ink: 'teal', id: 'another' }) + ticket({ word: 'Not now', icon: 'back', ink: 'navy', id: 'notnow' });
      ctx.bind(tickets.children[0], () => { const nx = optional[0]; cur.door = { place: nx.place, kid: nx.kid, step: 'hello', helloOk: false, asked: [], short: false }; ctx.go('door', { id, from: 'door' }); });
      ctx.bind(tickets.children[1], () => leave(cur.chapterComplete));
      return;
    }
    leave(chapterComplete);
  };
  const leave = (chapterComplete) => {
    cur.phase = 'done'; cur.door = null;
    store.data.current = null;
    ctx.save();
    if (chapterComplete && puzzle.chapter === 6) { ctx.go('rest', { chapter: 6, ending: true }); return; }
    if (chapterComplete) {
      const n = ctx.sitting.chapters.size;
      ctx.go(n >= 3 && !ctx.sitting.napped ? 'pause' : 'rest', { chapter: puzzle.chapter });
      return;
    }
    ctx.go('chapter', { chapter: puzzle.chapter, justDone: id });
  };

  sceneForDoor(ctx, d.place, puzzle.chapter, { play: false });
  ctx.veil(false);
  const relayout = (L) => {
    const art = q('.door-art-wrap');
    const dh = L.H * (L.portrait ? 0.34 : 0.5);
    const dw = dh * (300 / 420);
    // everyone stands on one ground line above the ticket row, so no ticket sits across anybody's feet
    const ground = L.H * (L.portrait ? 0.76 : 0.79);
    Object.assign(art.style, { width: `${dw}px`, height: `${dh}px`, left: `${L.portrait ? L.W * 0.5 : L.W * 0.6}px`, top: `${ground - dh}px` });
    const fig = L.H * (L.portrait ? 0.3 : 0.4);
    stand(kidEl, L.W * (L.portrait ? 0.45 : 0.52), ground + 4, fig, 320 / 480);
    stand(audEl, L.W * (L.portrait ? 0.17 : 0.19), ground + 4, fig * 0.95, 320 / 480);
    stand(stEl, L.W * (L.portrait ? 0.86 : 0.9), ground + 4, L.H * (L.portrait ? 0.24 : 0.3), 460 / 520, 0.985);
    Object.assign(tickets.style, { left: '0', right: '0', bottom: `${Math.max(14, L.H * 0.03)}px` });
    Object.assign(card.style, { width: `${d.step === 'mend' ? Math.min(L.W * 0.78, 440) : Math.min(L.W * 0.9, 600 * Math.max(0.8, L.u))}px`, top: `${d.step === 'mend' ? L.H * 0.13 : L.portrait ? L.H * 0.12 : L.H * 0.14}px`, transform: 'translate(-50%, 0) rotate(-1deg)' });
  };
  relayout(ctx.layout);

  if (d.step === 'bye') {
    // reloaded after the label was stuck on: finish the leaving, never start the hello again
    later(() => nextStep(doorsFor(puzzle, { found: d.place }), (cur.chapterBefore ?? 3) < 3 && countDone() === 3), 300);
  } else if (d.step === 'ask' && d.helloOk) later(stepAsk, 50);
  else stepHello();
  void closedKept;

  const fmt = (r) => r && { cx: r.cx, cy: r.cy, ...r };
  return {
    el, relayout,
    bubbleAt: (who) => bubbleSpot(who === 'stella' ? 'stella' : 'kid'),
    destroy: () => timers.forEach(clearTimeout),
    test: {
      state: () => ({ puzzleId: id, kind: puzzle.kind, phase: 'door', door: { place: d.place, kid: kidId, step: d.step, trueIndex, helloOk: d.helloOk, asked: [...heard] } }),
      rects: () => ({
        hello: [0, 1, 2].map((i) => ctx.rect(q(`[data-id="hello.${i}"]`))).filter(Boolean),
        ask: { home: ctx.rect(q('[data-id="ask.home"]')), day: ctx.rect(q('[data-id="ask.day"]')) },
        tape: ctx.rect(q('[data-id=tape]')), envelope: ctx.rect(q('[data-id=envelope]')), sorry: ctx.rect(q('[data-id=sorry]')),
        wave: ctx.rect(q('[data-id=wave]')), more: ctx.rect(q('[data-id=more]')), another: ctx.rect(q('[data-id=another]')), notnow: ctx.rect(q('[data-id=notnow]')),
      }),
    },
  };
}

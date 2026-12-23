import './game.css';
import { bindPress, hushPointers } from '../../press.js';
import { createStore } from './store.js';
import { createSpeech } from './speech.js';
import { createSfx } from './sfx.js';
import { createAmbient } from './ambient.js';
import { computeLayout } from './layout.js';
import { paintScene } from './art/scenes.js';
import { grainURL } from './art/paint.js';
import { homeBadge, esc } from './art/ui.js';
import { icon } from './art/icons.js';
import { loadAtlas } from './logic/atlas.js';
import { setPosterAtlas } from './art/poster.js';
import { registerLooks } from './art/characters.js';
import { KIDS } from './content/puzzles.js';
registerLooks(KIDS);
import { views } from './view/index.js';

/**
 * Shape of the World. mount() builds the stage once, then a tiny router swaps one view at a time.
 * Every control of the first screen is created synchronously here (Safari may measure before art arrives);
 * pictures are painted into their canvases afterwards.
 */
export function mount(root, { audio, onHome } = {}) {
  const store = createStore();
  const speech = createSpeech(audio);
  const sfx = createSfx(audio, () => store.data.prefs.sound);
  const ambient = createAmbient(audio, () => store.data.prefs.sound && store.data.prefs.ambient);
  root.innerHTML = `<div class="stage" data-orient="landscape">
    <canvas class="scene" aria-hidden="true"></canvas><div class="clouds" aria-hidden="true"></div><div class="veil" aria-hidden="true" hidden></div>
    <div class="screen"></div>
    <div class="chrome"><div class="bubble" role="status" aria-live="polite" hidden></div></div>
    <div class="overlay"></div><div class="grain" aria-hidden="true"></div></div>`;
  const stage = root.querySelector('.stage');
  const $ = (s) => stage.querySelector(s);
  const sceneEl = $('.scene');
  const cloudsEl = $('.clouds');
  const veil = $('.veil');
  const screenEl = $('.screen');
  const chrome = $('.chrome');
  const overlay = $('.overlay');
  const bubble = $('.bubble');
  $('.grain').style.backgroundImage = `url(${grainURL()})`;

  const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  let atlas = null;
  let view = null;
  let viewName = '';
  let alive = true;
  let sitting = { chapters: new Set(), napped: false };
  let bubbleTimer = 0;
  let lastLine = '';
  let sceneKey = '';
  let sceneReq = null;
  let layout = computeLayout(1024, 768);
  let viewTimers = [];

  const ctx = {
    layoutMode: '',
    /** A timer that belongs to the screen on show: it is cancelled when the screen changes, so a late line never lands on the next screen. */
    later(fn, ms) { const t = setTimeout(fn, ms); viewTimers.push(t); return t; },
    root, stage, screenEl, overlay, chrome, store, speech, sfx, ambient, audio, reduce, sitting,
    get layout() { return layout; },
    get atlas() { return atlas; },
    get view() { return view; },
    get screen() { return viewName; },
    get prefs() { return store.data.prefs; },
    esc, icon,
    onHome: () => onHome?.(),
    save: () => store.touch(),
    bind: (el, fn, opts) => bindPress(el, fn, opts),
    rect(el) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
    },
    /** Show a spoken line in the paper tag near its speaker, and speak it. */
    say(text, { who = 'stella', hold = false, speak = true, at = null } = {}) {
      lastLine = text;
      if (speak && store.data.prefs.voice) speech.speak(text);
      clearTimeout(bubbleTimer);
      const where = at || view?.bubbleAt?.(who) || ctx.captionSpot();
      bubble.innerHTML = `<span class="who">${esc(who === 'narrator' ? '' : who[0].toUpperCase() + who.slice(1))}</span>${esc(text)}`;
      bubble.dataset.who = who;
      bubble.hidden = false;
      bubble.style.left = `${where.x}px`;
      bubble.style.top = `${where.y}px`;
      bubble.style.width = `${where.w}px`;
      bubble.style.maxWidth = `${layout.W - 16}px`;
      bubble.style.fontSize = '';
      bubble.classList.toggle('cap', Boolean(where.cap));
      bubble.classList.toggle('tail', Boolean(where.head));
      if (where.head) {
        // a spoken line sits just above the speaker's head with its tail pointing down at it
        const bw = bubble.offsetWidth;
        const left = Math.max(8, Math.min(layout.W - bw - 8, where.head[0] - bw / 2));
        bubble.style.left = `${left}px`;
        bubble.style.top = `${Math.max(8, where.head[1] - bubble.offsetHeight - 22)}px`;
        bubble.style.setProperty('--tail', `${Math.max(22, Math.min(bw - 22, where.head[0] - left))}px`);
      }
      // a line in the caption band is centred in it; any other line slides up rather than hang below its limit
      if (where.cap && where.h) {
        // a long line shrinks (never below 18 px) until it fits its band, so it can never run over the board
        let fs = parseFloat(globalThis.getComputedStyle(bubble).fontSize);
        while (bubble.offsetHeight > where.h + 2 && fs > 17) { fs -= 1; bubble.style.fontSize = `${fs}px`; }
      }
      if (where.cap) bubble.style.top = `${where.y + Math.max(0, (where.h - bubble.offsetHeight) / 2)}px`;
      else if (where.maxBottom) bubble.style.top = `${Math.max(where.minTop ?? 4, Math.min(where.y, where.maxBottom - bubble.offsetHeight))}px`;
      bubble.classList.remove('in');
      void bubble.offsetWidth;
      bubble.classList.add('in');
      if (!hold) bubbleTimer = setTimeout(() => { bubble.hidden = true; }, 3200 + text.length * 70);
    },
    hush() { clearTimeout(bubbleTimer); bubble.hidden = true; },
    /** The band where a line may sit when the view names none: the strip under the top row, clear of the buttons. */
    captionSpot() {
      const c = layout.caption;
      return { x: c.x, y: c.y, w: c.w, h: c.h, cap: true };
    },
    /** Repeat the last line (the Hear ticket). */
    hear() { if (lastLine) speech.speak(lastLine); },
    speakText: (t) => { if (store.data.prefs.voice) speech.speak(t); },
    /** Paint a scene behind everything. mode: { play } picks the composition that leaves room for the board. */
    scene(name, mode = {}) {
      sceneReq = { name, mode };
      paint();
    },
    veil(on) { veil.hidden = !on; },
    go(name, args = {}) { openView(name, args); },
    dialog(el) { overlay.innerHTML = ''; overlay.append(el); return () => { el.remove(); }; },
    closeDialog() { overlay.innerHTML = ''; },
    unsavedNote: () => store.unsaved,
  };

  function paint() {
    if (!sceneReq || !alive) return;
    const { name, mode } = sceneReq;
    // the scene is a still picture: a large stage is painted at 1.5x at most, which keeps memory and battery down on a big iPad
    const dpr = Math.min(layout.W * layout.H > 900000 ? 1.5 : 2, globalThis.devicePixelRatio || 1);
    const W = layout.W;
    const H = layout.H;
    const key = `${name}:${W}x${H}:${JSON.stringify(mode)}`;
    if (key === sceneKey) return;
    sceneKey = key;
    let result;
    try {
      result = paintScene(name, W, H, { dpr, portrait: layout.portrait, play: Boolean(mode.play), ...mode });
    } catch (error) {
      globalThis.console?.warn?.('scene failed', error);
      return;
    }
    sceneEl.width = result.canvas.width;
    sceneEl.height = result.canvas.height;
    sceneEl.getContext('2d').drawImage(result.canvas, 0, 0);
    cloudsEl.innerHTML = '';
    for (const c of result.clouds || []) {
      const el = c.canvas;
      el.style.left = `${c.x}px`;
      el.style.top = `${c.y}px`;
      el.style.width = `${c.w}px`;
      el.style.height = `${c.h}px`;
      if (!reduce) el.style.animation = `drift ${Math.round((W + c.w) / c.speed)}s linear infinite`;
      el.style.setProperty('--run', `${W - c.x + 20}px`);
      el.style.setProperty('--back', `${-(c.x + c.w + 20)}px`);
      cloudsEl.append(el);
    }
    ctx.anchors = result.anchors;
  }

  function relayout() {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    layout = computeLayout(r.width, r.height, ctx.layoutMode);
    stage.dataset.orient = layout.portrait ? 'portrait' : 'landscape';
    stage.style.setProperty('--u', `${layout.u}px`);
    stage.classList.toggle('narrow', layout.narrow);
    paint();
    view?.relayout?.(layout);
  }

  function openView(name, args = {}) {
    const make = views[name];
    if (!make) return;
    hushPointers(250);
    ctx.hush();
    speech.cancel();
    try { view?.destroy?.(); } catch { /* a view must not stop the next one */ }
    screenEl.innerHTML = '';
    overlay.innerHTML = '';
    ctx.layoutMode = '';
    viewTimers.forEach(clearTimeout);
    viewTimers = [];
    viewName = name;
    stage.dataset.screen = name;
    view = make(ctx, args);
    const bedFor = { play: store.data.chapter, flight: store.data.chapter, door: store.data.chapter, chapter: store.data.chapter, rest: store.data.chapter }[name] || 0;
    ambient.set(bedFor);
    if (view?.el) screenEl.append(view.el);
    if (!reduce) { screenEl.classList.remove('slide'); void screenEl.offsetWidth; screenEl.classList.add('slide'); }
    relayout();
    view?.ready?.();
    store.touch();
  }
  ctx.home = (hidden) => { homeEl.hidden = hidden; };

  // the Home badge is always present, always in the same corner
  chrome.insertAdjacentHTML('afterbegin', homeBadge());
  const homeEl = chrome.querySelector('.home-badge');
  bindPress(homeEl, () => { store.flush(); onHome?.(); });

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => relayout()) : null;
  ro?.observe(stage);
  const onResize = () => relayout();
  globalThis.addEventListener?.('resize', onResize);
  const onHide = () => { ambient.pause(document.hidden); if (document.hidden) { store.flush(); view?.pause?.(true); } else view?.pause?.(false); };
  document.addEventListener('visibilitychange', onHide);
  globalThis.addEventListener?.('pagehide', () => store.flush());

  window.__sparkleTest = {
    state() {
      const v = view?.test?.state?.() || {};
      const d = store.data;
      return {
        screen: viewName, chapter: d.chapter, puzzleId: null, kind: null, phase: null, done: Object.keys(d.done), stickers: [...d.stickers],
        hasSave: store.hasProgress, seated: [], placed: {}, canFly: false, canPost: false, door: null, vw: layout.W, vh: layout.H, ...v,
      };
    },
    rects() {
      const r = { home: ctx.rect(homeEl), ...(view?.test?.rects?.() || {}) };
      return r;
    },
    solution: () => view?.test?.solution?.() || [],
    longest: () => view?.test?.longest?.() || {},
  };

  if (import.meta.env?.DEV) window.__sparkleGo = (name, args) => openView(name, args);
  // the title is the one screen built before anything else, synchronously
  relayout();
  loadAtlas().then((a) => { atlas = a; setPosterAtlas(a); view?.atlasReady?.(a); }).catch(() => {});
  openView('title');

  return () => {
    alive = false;
    ro?.disconnect();
    globalThis.removeEventListener?.('resize', onResize);
    document.removeEventListener('visibilitychange', onHide);
    view?.destroy?.();
    ambient.stop();
    speech.destroy();
    delete window.__sparkleTest;
    root.innerHTML = '';
  };
}

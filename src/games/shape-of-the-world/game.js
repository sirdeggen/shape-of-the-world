import { loop } from '../../kit/motion.js';
import { portrait } from '../../kit/wood.js';
import { bindPress, hushPointers } from '../../press.js';
import { VOICE_CREDIT } from '../../sound.js';
import {
  BACK,
  BOOK,
  CLOSE_BOOK,
  COMPASS,
  HOME,
  LANTERN,
  LOCK,
  MOON,
  NEXT,
  RETRY,
  TWO,
  WAVE,
} from './art.js';
import { createAtlasView } from './atlas-view.js';
import { pieceInner } from './piece.js';
import { createLanding } from './settle.js';
import './game.css';
import {
  chapterStatus,
  currentStep,
  journeyById,
  journeyOpen,
  journeyPool,
  journeyStatus,
  journeysIn,
  meetAgainJourney,
  nextJourney,
  recordStep,
  runDone,
  runProgress,
  runSummary,
  startJourney,
} from './journeys.js';
import { fitFrame, frameFor, quizShape, renderSilhouette, silhouetteFrame } from './map-view.js';
import { createPassport } from './passport.js';
import { CHAPTERS, PLACE, PLACES, TWIN_OF, chapterById, homeChapterOf, placesIn } from './places.js';
import { avoidFor, boxCenter, directionWords, judgeTap, placeFrame } from './placing.js';
import { createPostcards } from './postcards.js';
import { applyAnswer, completeJourney, loadProgress, saveProgress, setPlayers } from './progress.js';
import { buildQuestion, fadeOption, pickPlace } from './questions.js';
import {
  STAMP_KIND,
  paintCelebration,
  paintScene,
  paintScreenSky,
  paintSilhouette,
  paintStamp,
  paintValley,
  pencilSlot,
} from './scenery.js';
import {
  EXPLORERS,
  askLine,
  boardLine,
  createSpeech,
  findLine,
  finishLines,
  lookLine,
  nameLine,
  placeMissLine,
  finishSpeech,
  promptLine,
  questionLines,
  sayLine,
  spokenLine,
  stampLine,
} from './speech.js';
import { aside, land, lantern as lanternTone, pluck, press, warm } from './tones.js';

const CREDIT = 'Map shapes: Natural Earth and the U.S. Census Bureau.';
const ATLAS_URL = new URL('./data/atlas.json', import.meta.url);
let atlasJob = null;
/** The light a chapter ends in, and the light just before it. */
const CHAPTER_END = { continents: 'golden', states: 'golden', countries: 'dusk', twins: 'moon', tour: 'dusk' };
const EARLIER = { golden: 'afternoon', dusk: 'golden', moon: 'dusk' };
/** A finger on a "put it on the map" question may land this far off, in CSS px. */
const SLOP_PX = 36;
/** A touch off the place counts as a try only when it is a tap: lifted this soon, moved this little. */
const TAP_HOLD_MS = 600;
const TAP_MOVE_PX = 24;

// The atlas is a file of its own, fetched the first time the game opens (and
// kept offline by the service worker). Like a module, it then stays for the
// life of the page, so a newer app version replacing the cache cannot take it
// away. A failed fetch can simply be tried again.
function fetchAtlas() {
  if (!atlasJob) {
    const job = fetch(ATLAS_URL).then((response) => {
      if (!response.ok) throw new Error(`atlas ${response.status}`);
      return response.json();
    });
    job.catch(() => {
      if (atlasJob === job) atlasJob = null;
    });
    atlasJob = job;
  }
  return atlasJob;
}

export function mount(root, { audio, onHome }) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const guide = (extra = '') => `
    <div class="sow-guide">
      <div class="sow-hero"></div>
      <div class="sow-bubble">
        <div class="sow-bubble-text"><p class="sow-say"></p><p class="sow-fact"></p></div>
        ${extra}
      </div>
    </div>`;
  root.innerHTML = `
    <section class="screen sow" data-game="shape-of-the-world" data-view="loading" aria-label="Shape of the World">
      <div class="sow-backdrop" aria-hidden="true"></div>
      <header class="sow-bar">
        <button class="home-btn" type="button" aria-label="Home">${HOME}</button>
        <div class="sow-title"><h1>Shape of the World</h1><div class="sow-trail" aria-hidden="true"></div></div>
        <button class="sow-icon-btn sow-lantern" type="button" aria-label="A hint for the grown-up" hidden>${LANTERN}<span class="sow-lantern-dots"><i></i><i></i><i></i></span></button>
        <button class="sow-icon-btn sow-back" type="button" aria-label="Back" hidden>${BACK}</button>
        <button class="sow-icon-btn sow-book-btn" type="button" aria-label="Passport">${BOOK}</button>
      </header>
      <div class="sow-loading">
        <div class="sow-hero sow-hero-lg"></div>
        <p>Unfolding the map…</p>
        <button class="sow-btn sow-retry" type="button" hidden>${RETRY}<span>Try again</span></button>
      </div>
      <div class="sow-chapters" hidden>
        ${guide()}
        <div class="sow-chapter-list"></div>
        <p class="sow-credit">${CREDIT} ${VOICE_CREDIT}</p>
      </div>
      <div class="sow-board" hidden>
        ${guide('<div class="sow-extras"></div>')}
        <div class="sow-journey-grid"></div>
      </div>
      <div class="sow-play" hidden>
        ${guide(`<span class="sow-turn" hidden></span><button class="sow-speak" type="button" aria-label="Hear it again">${WAVE}</button>`)}
        <div class="sow-stage" data-mode="scene">
          <div class="sow-scene tk-scene"></div>
          <div class="sow-atlas-host"></div>
          <div class="sow-sil-wrap"></div>
          <button class="sow-tag" type="button" hidden><span class="sow-tag-name"></span>${WAVE}</button>
          <div class="sow-fx" aria-hidden="true"></div>
        </div>
        <div class="sow-choices"></div>
        <div class="sow-next-slot"><button class="sow-next" type="button" hidden>${NEXT}<span>Next</span></button></div>
      </div>
      <div class="sow-finish" hidden>
        ${guide()}
        <div class="sow-finish-card">
          <div class="sow-finish-scene tk-scene"></div>
          <div class="sow-finish-band">
            <h2></h2>
            <div class="sow-finish-stamps"></div>
          </div>
        </div>
        <div class="sow-finish-actions">
          <button class="sow-btn sow-btn-primary sow-go-next" type="button">${NEXT}<span>Next journey</span></button>
          <button class="sow-btn sow-go-board" type="button"><span>All journeys</span></button>
        </div>
      </div>
      <div class="sow-passport" hidden></div>
    </section>
  `;

  const screen = root.querySelector('.sow');
  screen.querySelectorAll('.sow-hero').forEach((el, index) => {
    el.innerHTML = portrait('audrey', { id: `sow-audrey-${index}` });
  });
  const $ = (selector) => screen.querySelector(selector);
  const backdrop = $('.sow-backdrop');
  const homeBtn = $('.home-btn');
  const titleEl = $('.sow-title h1');
  const trailEl = $('.sow-trail');
  const lanternBtn = $('.sow-lantern');
  const backBtn = $('.sow-back');
  const bookBtn = $('.sow-book-btn');
  const loading = $('.sow-loading');
  const retryBtn = $('.sow-retry');
  const views = {
    chapters: $('.sow-chapters'),
    board: $('.sow-board'),
    play: $('.sow-play'),
    finish: $('.sow-finish'),
    passport: $('.sow-passport'),
  };
  const chapterList = $('.sow-chapter-list');
  const journeyGrid = $('.sow-journey-grid');
  const extrasEl = $('.sow-extras');
  const play = views.play;
  const stage = $('.sow-stage');
  const sceneEl = $('.sow-scene');
  const silWrap = $('.sow-sil-wrap');
  const tagBtn = $('.sow-tag');
  const fxEl = $('.sow-fx');
  const choicesEl = $('.sow-choices');
  const nextBtn = $('.sow-next');
  const speakBtn = $('.sow-speak');
  const turnEl = $('.sow-turn');
  const finishScene = $('.sow-finish-scene');
  const finishTitle = $('.sow-finish-band h2');
  const finishStamps = $('.sow-finish-stamps');
  const goNextBtn = $('.sow-go-next');
  const goBoardBtn = $('.sow-go-board');

  const speech = createSpeech(audio);
  const postcards = createPostcards();
  const timers = new Set();
  const fresh = new Set();
  let alive = true;
  let atlas = null;
  let atlasView = null;
  let passport = null;
  let progress = loadProgress();
  let view = 'loading';
  let returnView = 'chapters';
  let chapterId = 'continents';
  let journey = null;
  let explore = false;
  let run = null;
  let question = null;
  let phase = 'ask';
  let lifted = null;
  let hint = { level: 0, faded: [] };
  let placeTries = 0;
  let lastLine = '';
  let sceneKey = '';
  let backdropKey = '';
  let finishNext = null;
  let finishArt = null;
  let lastChapter = null;
  let passportSize = '';
  let lastPlaceTap = 0;
  let friendsTrip = null;
  // Trips shuffled when their card showed, and the next question built while an answer shows,
  // so the voice can make their lines before the tap.
  const planned = new Map();
  let ahead = null;
  const devKind = devParam('kind');

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (alive) fn();
    }, ms);
    timers.add(id);
    return id;
  }

  // Every question, board, chapter screen and finish page is a new step. A
  // reveal or finish timer only lands on the step that started it, so Next or
  // Back pressed mid-flight never lets an old celebration play over a new question.
  let stepId = 0;
  let stopFlight = () => {};
  function stopFlightNow() {
    const stop = stopFlight;
    stopFlight = () => {};
    stop();
  }
  function newStep() {
    stepId += 1;
    stopFlightNow();
  }

  function laterStep(fn, ms) {
    const token = stepId;
    return later(() => {
      if (token === stepId) fn();
    }, ms);
  }

  function frameStep(fn) {
    const token = stepId;
    frame(() => {
      if (token === stepId) fn();
    });
  }

  function clearTimers() {
    for (const id of timers) clearTimeout(id);
    timers.clear();
  }

  function frame(fn) {
    requestAnimationFrame(() => {
      if (alive) fn();
    });
  }

  bindPress(homeBtn, () => {
    audio.unlockFromGesture();
    speech.cancel();
    onHome();
  });
  bindPress(backBtn, () => {
    audio.unlockFromGesture();
    speech.cancel();
    goBack();
  });
  bindPress(bookBtn, () => {
    audio.unlockFromGesture();
    openPassport();
  });
  bindPress(retryBtn, () => {
    audio.unlockFromGesture();
    retryBtn.hidden = true;
    loading.querySelector('p').textContent = 'Unfolding the map…';
    loadMaps();
  });
  bindPress(nextBtn, () => {
    audio.unlockFromGesture();
    speech.cancel();
    bookBtn.classList.remove('is-fresh');
    advance();
  });
  bindPress(speakBtn, () => {
    audio.unlockFromGesture();
    speech.speak(lastLine);
  });
  bindPress(tagBtn, () => {
    audio.unlockFromGesture();
    if (question) speech.speak(nameLine(PLACE[question.placeId]));
  });
  bindPress(lanternBtn, () => {
    audio.unlockFromGesture();
    giveHint();
  });
  bindPress(goNextBtn, () => {
    audio.unlockFromGesture();
    speech.cancel();
    if (finishNext?.journey) openJourney(finishNext.journey);
    else if (finishNext?.chapter) openBoard(finishNext.chapter);
    else openChapters();
  });
  bindPress(goBoardBtn, () => {
    audio.unlockFromGesture();
    speech.cancel();
    if (journey?.chapter === 'again') openChapters();
    else openBoard(chapterId);
  });

  // Paintings are drawn once per size: only a real change of size redraws them.
  let lastSize = '';
  const resize = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    const size = `${Math.round(width)}x${Math.round(height)}`;
    if (!lastSize || size === lastSize) {
      lastSize = size;
      return;
    }
    lastSize = size;
    clearTimeout(resize.timer);
    resize.timer = setTimeout(() => {
      if (alive) relayout();
    }, 160);
  });
  resize.observe(screen);

  show();
  loadMaps();

  function loadMaps() {
    fetchAtlas()
      .then((data) => {
        if (!alive) return;
        atlas = data;
        atlasView = createAtlasView($('.sow-atlas-host'), atlas);
        passport = createPassport(views.passport, { atlas, audio, speech });
        bindAtlasTaps();
        startDev() || openChapters({ quiet: true });
      }, () => {
        // Only a failed download asks for another try.
        if (!alive) return;
        loading.querySelector('p').textContent = 'The map needs another try.';
        retryBtn.hidden = false;
      });
  }

  /* ---------------------------------------------------------------- */
  /* views                                                            */
  /* ---------------------------------------------------------------- */

  function chapterTime() {
    return chapterById(chapterId)?.time || 'golden';
  }

  function show() {
    loading.hidden = view !== 'loading';
    for (const [name, el] of Object.entries(views)) el.hidden = view !== name;
    backBtn.hidden = view === 'chapters' || view === 'loading';
    backBtn.innerHTML = view === 'passport' ? CLOSE_BOOK : BACK;
    backBtn.setAttribute('aria-label', view === 'passport' ? 'Close the passport' : 'Back');
    bookBtn.hidden = view === 'passport' || view === 'loading';
    lanternBtn.hidden = !(view === 'play' && phase === 'ask');
    screen.dataset.view = view;
    screen.dataset.time = view === 'chapters' || view === 'loading' ? 'golden' : chapterTime();
    screen.dataset.chapter = view === 'chapters' ? '' : chapterId;
    screen.dataset.phase = view === 'play' ? phase : '';
    screen.dataset.place = view === 'play' ? question?.placeId || '' : '';
    screen.dataset.kind = view === 'play' ? question?.kind || '' : '';
    renderTitle();
    paintBackdrop();
  }

  function renderTitle() {
    trailEl.replaceChildren();
    if (view === 'play' && journey && run) {
      titleEl.textContent = journey.name;
      const { step, total, again } = runProgress(run);
      trailEl.innerHTML = Array.from({ length: total }, (_, index) => (
        `<i class="${index < step ? 'is-on' : ''}${index === step && !again ? ' is-now' : ''}"></i>`
      )).join('') + (again ? '<b>again</b>' : '');
    } else if (view === 'play' && explore) {
      titleEl.textContent = 'Free explore';
    } else if (view === 'board' || view === 'finish') {
      titleEl.textContent = journey?.chapter === 'again' ? 'Old Friends' : chapterById(chapterId)?.name || 'Shape of the World';
    } else if (view === 'passport') {
      titleEl.textContent = 'Passport';
    } else {
      titleEl.textContent = 'Shape of the World';
    }
  }

  function paintBackdrop() {
    const rect = screen.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;
    // While the map loads the plain paper shows; the valley waits for the postcards.
    if (view === 'loading') return;
    const valley = view === 'chapters';
    const time = valley ? 'golden' : chapterTime();
    // The valley is painted in the strip under the postcards, so its lake, mill and mirror show whole.
    const list = chapterList.getBoundingClientRect();
    const horizon = list.height > 20
      ? Math.round(Math.max(0.7, Math.min(0.9, (list.bottom - rect.top) / rect.height + 0.015)) * 100) / 100
      : 0.8;
    const key = `${valley ? `valley${horizon}` : 'sky'}|${time}|${Math.round(rect.width / 16)}|${Math.round(rect.height / 16)}`;
    if (key === backdropKey) return;
    backdropKey = key;
    const src = postcards.svgUrl(key, () => (valley
      ? paintValley({ width: rect.width, height: rect.height, time, horizon })
      : paintScreenSky({ width: rect.width, height: rect.height, time }).svg));
    backdrop.innerHTML = postcards.img(src, 'tk-layer tk-base');
  }

  /** What the explorer says on the current screen (and what the speaker button repeats). */
  function say(text, factText = '', spoken = null) {
    const el = views[view];
    const sayEl = el?.querySelector('.sow-say');
    const factEl = el?.querySelector('.sow-fact');
    if (sayEl) sayEl.textContent = text;
    if (factEl) factEl.textContent = factText;
    lastLine = spoken == null ? sayLine(text, factText) : spoken;
  }

  function goBack() {
    if (view === 'passport') {
      view = returnView;
      hushPointers(300);
      show();
      if (view === 'board') renderBoard();
      if (view === 'chapters') renderChapters();
      prepareView();
      // The iPad may have turned while the passport was open.
      if (passportSize !== lastSize) relayout();
      return;
    }
    if (view === 'play' || view === 'finish') {
      if (journey?.chapter === 'again') openChapters();
      else openBoard(chapterId);
      return;
    }
    openChapters();
  }

  /** Back from the passport, whose page lines took the voice's list: this screen's lines again. */
  function prepareView() {
    if (view === 'chapters') prepareChapters();
    else if (view === 'play' && question && phase === 'ask') prepareQuestion();
    else if (view === 'play' && question) prepareAhead();
    else if (view === 'finish' && finishArt) prepareFinish(finishArt.trip, finishNext?.journey || null);
  }

  function relayout() {
    backdropKey = '';
    paintBackdrop();
    if (view === 'chapters') paintChapterArt();
    if (view === 'board') paintBoardArt();
    if (view === 'play') {
      sceneKey = '';
      paintStageScene();
      if (question?.kind === 'name' && phase === 'ask') drawSilhouette();
      const onMap = stage.dataset.mode !== 'scene' || stage.classList.contains('is-peek');
      if (onMap && atlasView?.frame) refitAtlas();
    }
    if (view === 'finish') {
      // Repaint in place: the sky stays parted and nothing sweeps or flies again.
      finishScene.classList.add('is-settled');
      paintFinishScene();
    }
    if (view === 'passport') passport?.relayout();
  }

  /* ---------------------------------------------------------------- */
  /* chapters                                                         */
  /* ---------------------------------------------------------------- */

  function openChapters({ quiet = false } = {}) {
    view = 'chapters';
    journey = null;
    explore = false;
    run = null;
    question = null;
    newStep();
    if (!quiet) hushPointers(400);
    show();
    renderChapters();
    const opened = [...fresh].map((id) => chapterById(id)?.name).filter(Boolean);
    if (opened.length) say(`A new chapter is open: ${opened.join(' and ')}!`);
    else say('Where shall we explore?');
    if (!quiet) speech.speak(lastLine);
    prepareChapters();
  }

  /** A chapter card's greeting, the last-played chapter first; then what the locked cards say. */
  function prepareChapters() {
    const open = CHAPTERS.filter((chapter) => progress.unlocked.includes(chapter.id));
    open.sort((a, b) => Number(b.id === lastChapter) - Number(a.id === lastChapter));
    const locked = CHAPTERS.filter((chapter) => !progress.unlocked.includes(chapter.id));
    speech.prepare([...open.map(boardLine), ...locked.map(lockedLine)]);
  }

  function lockedLine(chapter) {
    return sayLine(`${chapter.name} is still in the clouds.`, chapter.opens || chapter.lock);
  }

  function renderChapters() {
    chapterList.replaceChildren();
    for (const chapter of CHAPTERS) {
      const open = progress.unlocked.includes(chapter.id);
      const status = chapterStatus(progress, chapter.id);
      const card = document.createElement(open ? 'button' : 'div');
      card.className = `sow-card sow-chapter${open ? '' : ' is-locked'}${status.full ? ' is-done' : ''}${fresh.has(chapter.id) ? ' is-new' : ''}`;
      card.dataset.chapter = chapter.id;
      if (open) card.type = 'button';
      else card.setAttribute('aria-disabled', 'true');
      card.innerHTML = `
        <span class="sow-card-art" data-scene="${chapter.scene}" data-time="${chapter.time}"></span>
        <span class="sow-card-copy">
          <span class="sow-card-name"></span>
          <span class="sow-card-line"></span>
        </span>
        ${fresh.has(chapter.id) ? '<span class="sow-card-ribbon">New</span>' : ''}
      `;
      card.querySelector('.sow-card-name').textContent = chapter.name;
      card.querySelector('.sow-card-line').textContent = chapter.line;
      const copy = card.querySelector('.sow-card-copy');
      if (open) {
        copy.insertAdjacentHTML('beforeend', dotsHTML(status.done, status.total, `${status.done} of ${status.total} journeys`));
        card.setAttribute('aria-label', `${chapter.name}. ${status.done} of ${status.total} journeys done.`);
        bindPress(card, () => {
          audio.unlockFromGesture();
          fresh.delete(chapter.id);
          openBoard(chapter.id, { speak: true });
        });
      } else {
        const lock = document.createElement('span');
        lock.className = 'sow-lock';
        lock.innerHTML = LOCK;
        lock.append(chapter.lock);
        copy.appendChild(lock);
        // A locked card says what opens it, for a child who cannot read it yet.
        bindPress(card, () => {
          audio.unlockFromGesture();
          const quiet = `${chapter.name} is still in the clouds.`;
          say(quiet, chapter.opens || chapter.lock, quiet);
          speech.speak(quiet);
        });
      }
      chapterList.appendChild(card);
    }
    paintChapterArt();
  }

  function paintChapterArt() {
    for (const art of chapterList.querySelectorAll('.sow-card-art')) {
      const locked = art.closest('.sow-card').classList.contains('is-locked');
      postcards.paint(art, { scene: art.dataset.scene, time: art.dataset.time, locked });
    }
  }

  function dotsHTML(on, total, label) {
    const marks = Array.from({ length: total }, (_, i) => `<i class="${i < on ? 'is-on' : ''}"></i>`).join('');
    return `<span class="sow-dots" role="img" aria-label="${label}">${marks}</span>`;
  }

  /* ---------------------------------------------------------------- */
  /* journey board                                                    */
  /* ---------------------------------------------------------------- */

  function openBoard(id, { speak = false } = {}) {
    if (!progress.unlocked.includes(id) && !import.meta.env.DEV) return;
    chapterId = id;
    lastChapter = id;
    journey = null;
    explore = false;
    run = null;
    question = null;
    view = 'board';
    newStep();
    hushPointers(400);
    show();
    renderBoard();
    const chapter = chapterById(id);
    const status = chapterStatus(progress, id);
    say(boardLine(chapter), status.done ? `${status.done} of ${status.total} journeys done.` : chapter.line + '.');
    if (speak) speech.speak(boardLine(chapter));
  }

  function renderBoard() {
    journeyGrid.replaceChildren();
    const list = journeysIn(chapterId);
    journeyGrid.dataset.count = String(list.length);
    list.forEach((item, index) => {
      const open = journeyOpen(progress, item) || import.meta.env.DEV && forcedOpen();
      const status = journeyStatus(progress, item);
      const card = document.createElement(open ? 'button' : 'div');
      card.className = `sow-card sow-post${open ? '' : ' is-locked'}${status.done ? ' is-done' : ''}${status.full ? ' is-full' : ''}`;
      card.dataset.journey = item.id;
      if (open) card.type = 'button';
      else card.setAttribute('aria-disabled', 'true');
      card.innerHTML = `
        <span class="sow-card-art" data-scene="${item.scene}" data-time="${item.time}"></span>
        <span class="sow-card-copy">
          <span class="sow-card-name"></span>
        </span>
        ${status.done ? '<span class="sow-seal" aria-hidden="true"></span>' : ''}
      `;
      card.querySelector('.sow-card-name').textContent = item.name;
      const copy = card.querySelector('.sow-card-copy');
      if (open) {
        copy.insertAdjacentHTML('beforeend', dotsHTML(status.got, status.total, `${status.got} of ${status.total} stamps`));
        card.setAttribute('aria-label', `${item.name}. ${status.got} of ${status.total} stamps.`);
        bindPress(card, () => {
          audio.unlockFromGesture();
          openJourney(item);
        });
      } else {
        const lock = document.createElement('span');
        lock.className = 'sow-lock';
        lock.innerHTML = LOCK;
        lock.append(`After ${list[index - 1].name}`);
        copy.appendChild(lock);
        bindPress(card, () => {
          audio.unlockFromGesture();
          say(`${item.name} opens after ${list[index - 1].name}.`);
          speech.speak(lastLine);
        });
      }
      journeyGrid.appendChild(card);
    });
    renderExtras();
    paintBoardArt();
    prepareBoard();
  }

  /**
   * Each open card's trip is shuffled now rather than on the tap, so the voice can make its first
   * question ahead: the next unfinished journey first, then the rest, then the other buttons.
   */
  function prepareBoard() {
    planned.clear();
    const cards = journeysIn(chapterId).filter((item) => journeyOpen(progress, item) || import.meta.env.DEV && forcedOpen());
    cards.sort((a, b) => Number(progress.journeys.includes(a.id)) - Number(progress.journeys.includes(b.id)));
    if (friendsTrip) cards.push(friendsTrip);
    const lines = cards.map((item) => {
      const trip = startJourney(item, Math.random, { players: progress.players });
      planned.set(item, trip);
      return firstAsk(item, trip);
    });
    speech.prepare([...lines, playersLine(progress.players === 2 ? 1 : 2), 'Where shall we explore?']);
  }

  /** The first question of a planned trip, as showQuestion will say it. */
  function firstAsk(item, trip) {
    const step = currentStep(trip);
    const place = PLACE[step.placeId];
    const twins = item.chapter === 'twins' && Boolean(TWIN_OF[place.id]);
    return askLine(step.kind, place, { twins, again: step.again, player: trip.players === 2 ? step.player || 0 : null });
  }

  function playersLine(players) {
    return players === 2 ? 'Audrey and Daddy take turns.' : 'Audrey goes.';
  }

  function renderExtras() {
    extrasEl.replaceChildren();
    const two = document.createElement('button');
    two.type = 'button';
    two.className = `sow-extra sow-two${progress.players === 2 ? ' is-on' : ''}`;
    two.setAttribute('aria-pressed', progress.players === 2 ? 'true' : 'false');
    two.setAttribute('aria-label', 'Two explorers take turns');
    two.innerHTML = `${TWO}<span>${progress.players === 2 ? 'Audrey & Daddy' : 'Audrey'}</span>`;
    bindPress(two, () => {
      audio.unlockFromGesture();
      progress = setPlayers(progress, progress.players === 2 ? 1 : 2);
      saveProgress(progress);
      renderExtras();
      const line = playersLine(progress.players);
      say(line);
      speech.speak(line);
      // Every trip now takes turns (or stops), so its first question changes.
      prepareBoard();
    });
    extrasEl.appendChild(two);
    const status = chapterStatus(progress, chapterId);
    if (status.full) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sow-extra sow-explore';
      button.setAttribute('aria-label', 'Free explore');
      button.innerHTML = `${COMPASS}<span>Explore</span>`;
      bindPress(button, () => {
        audio.unlockFromGesture();
        openExplore();
      });
      extrasEl.appendChild(button);
    }
    const friends = meetAgainJourney(progress, Math.random);
    friendsTrip = friends;
    if (friends) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sow-extra sow-friends';
      button.setAttribute('aria-label', 'Old friends to meet again');
      button.innerHTML = `${MOON}<span>Old friends</span>`;
      bindPress(button, () => {
        audio.unlockFromGesture();
        openJourney(friends);
      });
      extrasEl.appendChild(button);
    }
  }

  function paintBoardArt() {
    for (const art of journeyGrid.querySelectorAll('.sow-card-art')) {
      const locked = art.closest('.sow-card').classList.contains('is-locked');
      postcards.paint(art, { scene: art.dataset.scene, time: art.dataset.time, locked });
    }
  }

  function forcedOpen() {
    return Boolean(devParam('atlas'));
  }

  /* ---------------------------------------------------------------- */
  /* playing a journey                                                */
  /* ---------------------------------------------------------------- */

  function openJourney(item) {
    journey = item;
    explore = false;
    if (item.chapter !== 'again') chapterId = item.chapter;
    const trip = planned.get(item);
    planned.clear();
    run = trip?.players === (progress.players === 2 ? 2 : 1) ? trip : startJourney(item, Math.random, { players: progress.players });
    if (devKind) run.steps = run.steps.map((step) => ({ ...step, kind: devKind }));
    view = 'play';
    sceneKey = '';
    hushPointers(400);
    showQuestion(currentStep(run));
  }

  function openExplore() {
    journey = null;
    explore = true;
    run = null;
    view = 'play';
    sceneKey = '';
    hushPointers(400);
    nextExplore();
  }

  function nextExplore(placeId) {
    const kept = !placeId && ahead?.token === stepId && ahead.explore ? ahead.step : null;
    showQuestion(kept || exploreStep(placeId));
  }

  function exploreStep(placeId) {
    const chapter = chapterById(chapterId);
    const places = placesIn(chapterId);
    const place = placeId ? PLACE[placeId] : pickPlace(places, progress, Math.random, { avoidId: question?.placeId, chapter });
    const kinds = devKind ? [devKind] : ['name', 'name', 'find'];
    return { placeId: place.id, kind: kinds[Math.floor(Math.random() * kinds.length)], again: false };
  }

  function advance() {
    if (explore) {
      nextExplore();
      return;
    }
    if (!run) return;
    if (runDone(run)) finish();
    else showQuestion(currentStep(run));
  }

  function twinsNow() {
    return journey?.chapter === 'twins' || (explore && chapterId === 'twins');
  }

  function poolFor(place) {
    if (journey) return journeyPool(journey, place);
    return placesIn(chapterId);
  }

  function buildFor(step) {
    const place = PLACE[step.placeId];
    const twins = twinsNow() && Boolean(TWIN_OF[place.id]);
    const choices = journey?.choices || (chapterId === 'continents' ? 3 : 4);
    const built = buildQuestion(place, poolFor(place), Math.random, { twins, choices, kind: step.kind });
    built.again = step.again;
    return built;
  }

  /** The question as the explorer asks it, with whose turn it is in Two Explorers. */
  function askFor(step) {
    const place = PLACE[step.placeId];
    const twins = twinsNow() && Boolean(TWIN_OF[place.id]);
    const turns = run?.players === 2 && !explore;
    return askLine(step.kind, place, { twins, again: step.again, player: turns ? step.player || 0 : null });
  }

  function showQuestion(step) {
    const place = PLACE[step.placeId];
    // The question built while the last answer showed, if it is this one.
    const kept = ahead?.token === stepId && ahead.step === step ? ahead.question : null;
    ahead = null;
    question = kept || buildFor(step);
    newStep();
    phase = 'ask';
    lifted = null;
    hint = { level: 0, faded: [] };
    placeTries = 0;
    view = 'play';
    stage.dataset.mode = question.kind === 'place' ? 'atlas' : 'scene';
    stage.classList.remove('is-peek');
    fxEl.replaceChildren();
    fxEl.classList.remove('is-lit');
    bookBtn.classList.remove('is-fresh');
    atlasView.clear();
    nextBtn.hidden = true;
    renderLantern();
    show();
    paintStageScene();
    silWrap.replaceChildren();
    silWrap.classList.remove('is-gone');
    for (const flyer of screen.querySelectorAll('.sow-flyer')) flyer.remove();
    tagBtn.hidden = question.kind !== 'find';
    if (question.kind === 'name') drawSilhouette();
    if (question.kind === 'find') tagBtn.querySelector('.sow-tag-name').textContent = place.name;
    if (question.kind === 'place') framePlaceQuestion();
    renderChoices();
    const turns = run?.players === 2 && !explore;
    turnEl.hidden = !turns;
    if (turns) {
      const player = step.player || 0;
      turnEl.dataset.player = String(player);
      turnEl.innerHTML = `${portrait(player ? 'daddy' : 'audrey', { id: 'sow-turn-doll' })}<span></span>`;
      turnEl.querySelector('span').textContent = EXPLORERS[player];
    }
    say(askFor(step));
    speech.speak(lastLine);
    prepareQuestion();
  }

  /** What this question will likely say next: the names, the answer, then the hints. */
  function prepareQuestion() {
    const place = PLACE[question.placeId];
    const look = question.kind === 'place' ? lookLine(lookWords(place)) : null;
    speech.prepare(questionLines(question.kind, place, question.optionIds.map((id) => PLACE[id]), { look }));
  }

  /**
   * While an answer shows, build the next question (or the finish words) so the voice can make
   * what the Next tap will say, and the lines that question will likely need.
   */
  function prepareAhead() {
    if (!explore && !run) return;
    if (!explore && runDone(run)) {
      speech.prepare([finishWords(journey).spoken]);
      return;
    }
    const step = explore ? exploreStep() : currentStep(run);
    const next = buildFor(step);
    ahead = { token: stepId, explore, step, question: next };
    speech.prepare([
      askFor(step),
      ...questionLines(next.kind, PLACE[step.placeId], next.optionIds.map((id) => PLACE[id])),
    ]);
  }

  function stageSize() {
    const rect = stage.getBoundingClientRect();
    return { width: Math.max(60, rect.width), height: Math.max(60, rect.height) };
  }

  function sceneFor() {
    if (journey && journey.chapter !== 'again') return { scene: journey.scene, time: journey.time };
    const chapter = chapterById(chapterId);
    return { scene: journey?.scene || chapter.scene, time: journey?.time || chapter.time };
  }

  /** The painted plate behind the silhouette: drawn once per journey and stage size. */
  function paintStageScene() {
    const { width, height } = stageSize();
    const { scene, time } = sceneFor();
    const key = `${scene}|${time}|${Math.round(width / 8)}|${Math.round(height / 8)}`;
    if (key === sceneKey) return;
    sceneKey = key;
    const layers = paintScene({ scene, time, width, height, stage: true });
    sceneEl.dataset.time = time;
    sceneEl.innerHTML = postcards.layers(`stage|${key}`, layers.base + layers.clouds + layers.water + layers.front + layers.overlay);
  }

  function drawSilhouette() {
    const place = PLACE[question.placeId];
    const shape = quizShape(atlas[place.map].shapes[place.geo]);
    const rect = silWrap.getBoundingClientRect();
    silWrap.innerHTML = paintSilhouette(shape, silhouetteFrame(shape.b), { px: Math.max(120, Math.min(rect.width, rect.height)) });
  }

  function renderChoices() {
    choicesEl.replaceChildren();
    choicesEl.dataset.kind = question.kind;
    choicesEl.dataset.count = String(question.optionIds.length);
    if (question.kind === 'place') {
      const place = PLACE[question.placeId];
      const shape = quizShape(atlas[place.map].shapes[place.geo]);
      const tray = document.createElement('div');
      tray.className = 'sow-tray';
      tray.innerHTML = `<span class="sow-tray-art">${renderSilhouette(shape, { label: place.name })}</span><span class="sow-tray-name"></span>`;
      tray.querySelector('.sow-tray-name').textContent = place.name;
      choicesEl.appendChild(tray);
      return;
    }
    for (const id of question.optionIds) {
      const option = PLACE[id];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'sow-choice';
      button.dataset.place = id;
      if (question.kind === 'find') {
        const shape = quizShape(atlas[option.map].shapes[option.geo]);
        button.setAttribute('aria-label', `Shape ${question.optionIds.indexOf(id) + 1}`);
        button.innerHTML = `<span class="sow-choice-art">${renderSilhouette(shape, { label: '' })}</span><span class="sow-choice-name"></span>`;
        bindPress(button, () => choose(id));
      } else {
        button.setAttribute('aria-label', option.name);
        button.innerHTML = `${WAVE}<span class="sow-choice-name"></span>`;
        button.querySelector('.sow-choice-name').textContent = option.name;
        bindPress(button, () => pressName(id));
      }
      choicesEl.appendChild(button);
    }
  }

  /** Hear first: the first tap says the name and lifts the card, a second tap answers. */
  function pressName(id) {
    if (phase !== 'ask' || !question) return;
    audio.unlockFromGesture();
    if (lifted !== id) {
      lifted = id;
      for (const button of choicesEl.querySelectorAll('.sow-choice')) {
        button.classList.toggle('is-lifted', button.dataset.place === id);
      }
      pluck(audio);
      speech.speak(nameLine(PLACE[id]));
      return;
    }
    choose(id);
  }

  function choose(id) {
    if (phase !== 'ask' || !question) return;
    audio.unlockFromGesture();
    const place = PLACE[question.placeId];
    const picked = PLACE[id] || { id, name: 'That one', fact: '' };
    const result = record(id === place.id ? place.id : id);
    for (const button of choicesEl.querySelectorAll('.sow-choice')) {
      button.classList.add('is-done');
      button.classList.remove('is-lifted');
      const isMatch = button.dataset.place === place.id;
      const isPicked = button.dataset.place === id;
      if (isMatch) button.classList.add('is-match');
      else if (isPicked) button.classList.add('is-picked');
      else button.classList.add('is-dim');
      if (question.kind === 'find' && (isMatch || isPicked)) {
        button.querySelector('.sow-choice-name').textContent = PLACE[button.dataset.place].name;
      }
    }
    const fromEl = question.kind === 'find'
      ? choicesEl.querySelector(`.sow-choice[data-place="${place.id}"] .piece-face`)
      : silWrap.querySelector('.piece-face');
    fromEl?.closest('.sow-choice, .sow-tray')?.classList.add('is-away');
    reveal(place, result, fromEl);
    const line = question.kind === 'find' ? findLine(place, picked, result.correct) : spokenLine(place, picked, result.correct);
    const shown = question.kind === 'find'
      ? (result.correct ? `${place.name}!` : `That one is ${picked.name}. This is ${place.name}.`)
      : (result.correct ? (result.newStamp ? `${place.name}!` : place.name) : `This shape is ${place.name}.`);
    say(shown, place.fact, line);
    speech.speak(announce(line, result.opened));
    prepareAhead();
  }

  /** Save one answer, move the journey along, and remember any chapter it opened. */
  function record(choiceId) {
    phase = 'reveal';
    const result = applyAnswer(progress, question.placeId, choiceId, {
      journeyId: journey?.id || null,
      chapterId: explore ? chapterId : null,
    });
    progress = result.progress;
    saveProgress(progress);
    if (run) run = recordStep(run, result.correct);
    for (const id of result.opened) fresh.add(id);
    return result;
  }

  function announce(line, opened) {
    if (!opened?.length) return line;
    const names = opened.map((id) => chapterById(id).name).join(' and ');
    const factEl = play.querySelector('.sow-fact');
    if (factEl) factEl.textContent += ` A new chapter is open: ${names}!`;
    const spoken = `${line} ${names} is open.`;
    lastLine = spoken;
    return spoken;
  }

  /** The answer on the map: the wooden piece settles onto its place. */
  function reveal(place, result, fromEl) {
    const map = atlas[place.map];
    const shape = quizShape(map.shapes[place.geo]);
    const fromRect = fromEl?.getBoundingClientRect();
    const mood = twinsNow() ? 'moon' : 'day';
    if (question.kind !== 'place') {
      atlasView.show(place.map, mood);
      const { width, height } = stageSize();
      atlasView.setFrame(fitFrame(frameFor(shape.homeB, map.vb), width / height), width);
    }
    const twin = twinsNow() ? PLACE[TWIN_OF[place.id]] : null;
    question.echoId = twin && twin.map === place.map ? twin.geo : null;
    atlasView.light([place.geo], { echoId: question.echoId });
    stage.dataset.mode = 'atlas';
    stage.classList.remove('is-peek');
    const landed = () => {
      atlasView.el.classList.add('is-lit');
      if (result.correct) celebrateStamp(result.newStamp);
    };
    const toRect = atlasView.screenBox(shape.homeB);
    const home = () => {
      land(audio);
      landed();
    };
    if (reduced) home();
    else if (fromRect && toRect && !shape.own && fromRect.width > 2) settleHome(fromRect, toRect, shape, home);
    else frameStep(home);
    nextBtn.hidden = false;
    renderLantern();
    show();
  }

  function settleHome(fromRect, toRect, shape, done) {
    stopFlightNow();
    const host = screen.getBoundingClientRect();
    const [bx, by, bw, bh] = shape.b;
    const flyer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    flyer.setAttribute('class', 'sow-flyer');
    flyer.setAttribute('viewBox', `${bx} ${by} ${bw} ${bh}`);
    flyer.setAttribute('preserveAspectRatio', 'none');
    flyer.setAttribute('aria-hidden', 'true');
    flyer.innerHTML = pieceInner(shape, shape.b, { moving: true, px: Math.max(bw, bh) });
    Object.assign(flyer.style, {
      left: `${fromRect.x - host.x}px`,
      top: `${fromRect.y - host.y}px`,
      width: `${fromRect.width}px`,
      height: `${fromRect.height}px`,
    });
    screen.appendChild(flyer);
    silWrap.classList.add('is-gone');
    const landing = createLanding(fromRect, toRect);
    let stopped = false;
    let knocked = false;
    const stopLoop = loop((dt) => {
      if (stopped) return;
      const frame = landing.step(dt);
      flyer.style.transform = `translate(${frame.tx}px, ${frame.ty}px) scale(${frame.sx}, ${frame.sy})`;
      if (frame.landed && !knocked) {
        knocked = true;
        done();
      }
      if (!frame.settled) return;
      stopped = true;
      stopLoop();
      landing.destroy();
      flyer.style.transform = `translate(${landing.pose.tx}px, ${landing.pose.ty}px) scale(${landing.pose.s})`;
      if (!knocked) done();
      flyer.classList.add('is-home');
      later(() => flyer.remove(), 700);
    });
    stopFlight = () => {
      if (stopped) return;
      stopped = true;
      stopLoop();
      landing.destroy();
      flyer.remove();
    };
  }

  /**
   * A new stamp: a soft thunk, the passport pulses, and a bird crosses the
   * lit map. The atlas light is the only light: it already falls on the place.
   */
  function celebrateStamp(isNew) {
    if (!isNew) return;
    bookBtn.classList.add('is-fresh');
    laterStep(() => bookBtn.classList.remove('is-fresh'), 900);
    if (reduced) return;
    const { width, height } = stageSize();
    fxEl.innerHTML = paintCelebration({ width, height, time: sceneFor().time }).bird;
    frameStep(() => fxEl.classList.add('is-lit'));
  }

  /* ---------------------------------------------------------------- */
  /* put it on the map                                                */
  /* ---------------------------------------------------------------- */

  function mapBoxes(place) {
    const map = atlas[place.map];
    const ids = journey ? journey.placeIds : [place.id];
    return ids
      .map((id) => PLACE[id])
      .filter((item) => item && item.map === place.map)
      .map((item) => quizShape(map.shapes[item.geo]).homeB);
  }

  function framePlaceQuestion() {
    const place = PLACE[question.placeId];
    const map = atlas[place.map];
    const { width, height } = stageSize();
    const target = quizShape(map.shapes[place.geo]).homeB;
    atlasView.show(place.map, twinsNow() ? 'moon' : 'day');
    question.frame = placeFrame({
      target,
      boxes: mapBoxes(place),
      vb: map.vb,
      aspect: width / height,
      stageWidth: width,
      rng: Math.random,
    });
    atlasView.setFrame(question.frame, width);
  }

  function refitAtlas() {
    if (!question) return;
    const place = PLACE[question.placeId];
    const map = atlas[place.map];
    const { width, height } = stageSize();
    const shape = quizShape(map.shapes[place.geo]);
    // A "put it on the map" question keeps its own view through the reveal.
    const frame = question.kind === 'place' && question.frame ? question.frame : frameFor(shape.homeB, map.vb);
    atlasView.setFrame(fitFrame(frame, width / height), width);
    if (phase === 'reveal') atlasView.light([place.geo], { echoId: question.echoId || null });
    else if (stage.classList.contains('is-peek')) atlasView.ring(shape.homeB);
  }

  function bindAtlasTaps() {
    const el = atlasView.el;
    // Every finger is tracked until it lifts. A finger on the place counts at
    // once. A finger anywhere else only counts as a try when it is a real tap
    // (lifted soon, barely moved), so a resting palm or the grown-up's hand
    // holding the iPad never uses up the child's tries.
    const down = new Map();
    el.addEventListener('pointerdown', (event) => {
      try {
        el.setPointerCapture(event.pointerId);
      } catch {
        // Capture is a nicety; the tap still counts.
      }
      if (event.cancelable) event.preventDefault();
      const miss = onMapDown(event);
      if (miss) down.set(event.pointerId, { ...miss, x: event.clientX, y: event.clientY, at: performance.now(), step: stepId });
    }, { passive: false });
    el.addEventListener('pointermove', (event) => {
      const touch = down.get(event.pointerId);
      if (touch && Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > TAP_MOVE_PX) down.delete(event.pointerId);
    });
    el.addEventListener('pointerup', (event) => {
      const touch = down.get(event.pointerId);
      down.delete(event.pointerId);
      if (!touch || touch.step !== stepId || performance.now() - touch.at > TAP_HOLD_MS) return;
      if (Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > TAP_MOVE_PX) return;
      onMapMiss(touch);
    });
    const drop = (event) => down.delete(event.pointerId);
    el.addEventListener('pointercancel', drop);
    el.addEventListener('lostpointercapture', drop);
  }

  /** A finger lands on the map. A hit answers now; a miss waits to see if it was a tap. */
  function onMapDown(event) {
    if (view !== 'play' || phase !== 'ask' || question?.kind !== 'place') return null;
    audio.unlockFromGesture();
    const hit = atlasView.pick(event);
    if (!hit) return null;
    const place = PLACE[question.placeId];
    const map = atlas[place.map];
    const target = { geo: place.geo, box: quizShape(map.shapes[place.geo]).homeB };
    const judged = judgeTap({ point: hit.point, tappedGeo: hit.geo, target, slop: SLOP_PX * hit.k, avoid: avoidFor(place) });
    if (judged !== 'hit') return { hit };
    const result = record(placeTries < 2 ? place.id : '');
    const fromEl = choicesEl.querySelector('.sow-tray .piece-face');
    choicesEl.querySelector('.sow-tray')?.classList.add('is-done', 'is-away');
    reveal(place, result, fromEl);
    const line = findLine(place, place, true);
    say(`${place.name}!`, place.fact, line);
    speech.speak(announce(line, result.opened));
    prepareAhead();
    return null;
  }

  /** A real tap on the wrong spot: say what it was and which way to look. */
  function onMapMiss({ hit }) {
    if (view !== 'play' || phase !== 'ask' || question?.kind !== 'place') return;
    // Fingers that land together count once.
    const now = performance.now();
    if (now - lastPlaceTap < 300) return;
    lastPlaceTap = now;
    const place = PLACE[question.placeId];
    const map = atlas[place.map];
    const box = quizShape(map.shapes[place.geo]).homeB;
    placeTries += 1;
    const tapped = hit.geo ? PLACES.find((item) => item.map === place.map && item.geo === hit.geo) : null;
    if (hit.geo) atlasView.mark(hit.geo);
    const inset = map.insets?.some(([x, y, w, h]) => {
      const [cx, cy] = boxCenter(box);
      return cx >= x && cx <= x + w && cy >= y && cy <= y + h;
    });
    const from = tapped ? boxCenter(quizShape(map.shapes[tapped.geo]).homeB) : hit.point;
    const words = inset ? 'inset' : directionWords(from, boxCenter(box), SLOP_PX * hit.k);
    const line = placeMissLine(place, tapped, words, { twin: Boolean(tapped) && tapped.id === TWIN_OF[place.id] });
    aside(audio);
    if (placeTries >= 2) {
      atlasView.glow(place.geo);
      say(line, 'Look for the glow.', line);
      speech.speak(line);
    } else {
      say(line);
      speech.speak(line);
    }
  }

  /* ---------------------------------------------------------------- */
  /* the Guide's lantern                                               */
  /* ---------------------------------------------------------------- */

  /** Which way the place lies from the middle of the map view. */
  function lookWords(place) {
    const box = quizShape(atlas[place.map].shapes[place.geo]).homeB;
    const [fx, fy, fw, fh] = atlasView.frame;
    return directionWords([fx + fw / 2, fy + fh / 2], boxCenter(box), Math.min(fw, fh) * 0.12);
  }

  function renderLantern() {
    lanternBtn.dataset.level = String(hint.level);
    lanternBtn.hidden = !(view === 'play' && phase === 'ask');
  }

  function giveHint() {
    if (view !== 'play' || phase !== 'ask' || !question) return;
    const place = PLACE[question.placeId];
    hint.level = Math.min(3, hint.level + 1);
    renderLantern();
    lanternTone(audio);
    if (question.kind === 'place') {
      const map = atlas[place.map];
      const box = quizShape(map.shapes[place.geo]).homeB;
      if (hint.level === 1) {
        const line = lookLine(lookWords(place));
        say(line, place.clue, line);
        speech.speak(line);
      } else if (hint.level === 2) {
        atlasView.ring(box);
        say('Look inside the circle.');
        speech.speak('Look inside the circle.');
      } else {
        atlasView.glow(place.geo);
        say('Look for the glow.');
        speech.speak('Look for the glow.');
      }
      return;
    }
    if (hint.level === 1) {
      say(promptLine(question.kind, place, { twins: twinsNow() }), place.clue);
      speech.speak(place.clue);
      return;
    }
    const fade = fadeOption(question, hint.faded, Math.random);
    if (fade && (hint.level === 2 || question.kind === 'find')) {
      hint.faded.push(fade);
      choicesEl.querySelector(`.sow-choice[data-place="${fade}"]`)?.classList.add('is-faded');
      if (lifted === fade) lifted = null;
      say('Not that one.', place.clue);
      speech.speak('Not that one.');
      return;
    }
    peek(place);
  }

  /**
   * The last hint: the painting steps aside for the map, the mystery shape
   * tucks into a corner, and a dashed circle shows where it lives.
   */
  function peek(place) {
    const map = atlas[place.map];
    const shape = quizShape(map.shapes[place.geo]);
    const { width, height } = stageSize();
    atlasView.show(place.map, twinsNow() ? 'moon' : 'day');
    atlasView.setFrame(fitFrame(frameFor(shape.homeB, map.vb), width / height), width);
    atlasView.ring(shape.homeB);
    // The shape (or the name tag) tucks into the corner farthest from the place.
    const at = atlasView.screenBox(shape.homeB);
    const rect = stage.getBoundingClientRect();
    if (at) {
      const cx = at.x + at.width / 2 - rect.x;
      const cy = at.y + at.height / 2 - rect.y;
      stage.dataset.peek = `${cy < rect.height * 0.4 ? 'b' : 't'}${cx < rect.width * 0.45 ? 'r' : 'l'}`;
    }
    stage.classList.add('is-peek');
    say('Here is where it lives.', place.clue);
    speech.speak('Here is where it lives.');
  }

  /* ---------------------------------------------------------------- */
  /* journey finish                                                   */
  /* ---------------------------------------------------------------- */

  /**
   * How a finished trip went, without saving anything: the answer's reveal uses it to make the
   * finish words ahead, and finish() to show and save them.
   */
  function finishWords(trip) {
    const summary = runSummary(run, trip);
    const result = trip.chapter === 'again' ? null : completeJourney(progress, trip.id);
    const chapterDone = Boolean(result?.chapterDone);
    const opened = result?.opened || [];
    const { line, fact } = finishLines({
      found: summary.got.length,
      total: trip.placeIds.length,
      missed: summary.missed.length,
      chapterDone: chapterDone ? chapterById(trip.chapter).name : null,
      opened: opened.length ? chapterById(opened[0]).name : null,
    });
    return {
      summary,
      result,
      chapterDone,
      opened,
      line,
      fact,
      spoken: finishSpeech({
        found: summary.got.length,
        total: trip.placeIds.length,
        chapterDone: chapterDone ? chapterById(trip.chapter).name : null,
        opened: opened.length ? chapterById(opened[0]).name : null,
      }),
    };
  }

  function finish() {
    const trip = journey;
    const words = finishWords(trip);
    const { summary, chapterDone, opened, line, fact } = words;
    if (words.result) {
      progress = words.result.progress;
      saveProgress(progress);
      for (const id of opened) fresh.add(id);
    }
    view = 'finish';
    question = null;
    newStep();
    hushPointers(400);
    show();
    finishTitle.textContent = trip.name;
    const followOn = trip.chapter === 'again' ? null : nextJourney(progress, trip);
    const newChapter = opened[0] || null;
    finishNext = followOn ? { journey: followOn } : newChapter ? { chapter: newChapter } : null;
    goNextBtn.querySelector('span').textContent = followOn
      ? 'Next journey'
      : newChapter ? `Open ${chapterById(newChapter).name}` : 'All chapters';
    goBoardBtn.hidden = trip.chapter === 'again';
    say(line, fact, words.spoken);
    speech.speak(words.spoken);
    paintFinish(trip, summary, chapterDone);
    warm(audio);
    prepareFinish(trip, followOn);
  }

  /** The next journey's first question (its trip shuffled now), then each stamp's name and fact. */
  function prepareFinish(trip, followOn) {
    planned.clear();
    const lines = [];
    if (followOn) {
      const next = startJourney(followOn, Math.random, { players: progress.players });
      planned.set(followOn, next);
      lines.push(firstAsk(followOn, next));
    }
    speech.prepare([...lines, ...trip.placeIds.map((id) => stampLine(PLACE[id]))]);
  }

  function paintFinish(trip, summary, chapterDone) {
    finishStamps.replaceChildren();
    finishStamps.dataset.count = String(trip.placeIds.length);
    const kind = STAMP_KIND[trip.chapter] || 'round';
    trip.placeIds.forEach((id, index) => {
      const place = PLACE[id];
      const shape = quizShape(atlas[place.map].shapes[place.geo]);
      const got = summary.got.includes(id);
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = `sow-slot ${got ? 'is-inked' : 'is-pencil'}`;
      slot.style.setProperty('--i', index);
      slot.setAttribute('aria-label', got ? place.name : `${place.name}, meet again`);
      slot.innerHTML = `<span class="sow-slot-art">${got
        ? paintStamp(shape, { id, kind, chapter: trip.chapter === 'again' ? homeChapterOf(id)?.id : trip.chapter, scope: 'fin' })
        : pencilSlot(shape)}</span><span class="sow-slot-name"></span>`;
      slot.querySelector('.sow-slot-name').textContent = got ? place.name : 'meet again';
      bindPress(slot, () => {
        audio.unlockFromGesture();
        speech.speak(stampLine(place));
      });
      finishStamps.appendChild(slot);
      if (got && !reduced) {
        laterStep(() => press(audio), 640 + index * 420);
      }
    });
    finishArt = { trip, chapterDone };
    finishScene.classList.remove('is-open', 'is-evening', 'is-settled');
    paintFinishScene();
    frameStep(() => {
      finishScene.classList.add('is-open');
      if (chapterDone) laterStep(() => finishScene.classList.add('is-evening'), reduced ? 0 : 2600);
    });
  }

  /**
   * The finish painting: clouds part, a sunbeam sweeps, a bird crosses. A
   * finished chapter ends its day: the light falls to the chapter's evening
   * over the same parted sky. A new size repaints it in its current state.
   */
  function paintFinishScene() {
    if (!finishArt) return;
    const { trip, chapterDone } = finishArt;
    const rect = finishScene.getBoundingClientRect();
    const width = Math.max(120, rect.width);
    const height = Math.max(120, rect.height);
    const end = CHAPTER_END[trip.chapter] || 'golden';
    const time = chapterDone && trip.time === end ? EARLIER[end] : trip.time;
    // The land sits higher than usual so it shows above the band of stamps.
    const band = finishScene.parentElement.querySelector('.sow-finish-band').getBoundingClientRect();
    const horizon = Math.round(Math.max(0.34, Math.min(0.6, (band.top - rect.top) / height - 0.06)) * 100) / 100;
    const layers = paintScene({ scene: trip.scene, time, width, height, horizon });
    const fx = paintCelebration({ width, height, time, at: [0.5, horizon - 0.2] });
    let html = `${layers.base}${layers.water}${fx.sweep}${fx.beams}${layers.cloudsLeft}${layers.cloudsRight}${layers.front}${layers.overlay}`;
    if (chapterDone) {
      const evening = paintScene({ scene: trip.scene, time: end, width, height, horizon });
      html += `<div class="sow-evening">${evening.base}${evening.water}${evening.cloudsLeft}${evening.cloudsRight}${evening.front}${evening.overlay}</div>`;
    }
    html += fx.bird;
    finishScene.dataset.time = time;
    finishScene.innerHTML = postcards.layers(`finish|${trip.id}|${Math.round(width)}|${Math.round(height)}|${horizon}|${chapterDone}`, html);
  }

  /* ---------------------------------------------------------------- */
  /* passport                                                         */
  /* ---------------------------------------------------------------- */

  function openPassport() {
    if (!passport) return;
    if (view !== 'passport') returnView = view;
    passportSize = lastSize;
    speech.cancel();
    view = 'passport';
    hushPointers(400);
    show();
    // From the chapter screen the book opens where the child last explored.
    let tab = returnView === 'chapters' ? lastChapter || homeChapterOf(progress.stamps[progress.stamps.length - 1])?.id : chapterId;
    let page = 0;
    if (journey && journey.chapter !== 'again') page = journeysIn(journey.chapter).indexOf(journey);
    if (!tab || !progress.unlocked.includes(tab)) tab = 'continents';
    passport.open({ tab, page: Math.max(0, page) }, progress);
  }

  /* ---------------------------------------------------------------- */
  /* dev shortcuts                                                    */
  /* ---------------------------------------------------------------- */

  function startDev() {
    if (!import.meta.env.DEV) return false;
    const target = devParam('atlas');
    if (import.meta.env.DEV) window.__sow = devApi();
    if (!target) return false;
    const key = target.trim();
    if (key === 'passport' || key === 'map') {
      view = 'chapters';
      openChapters({ quiet: true });
      openPassport();
      if (key === 'map') passport.open({ tab: 'map', page: 0 }, progress);
      return true;
    }
    if (key.startsWith('finish:')) {
      const trip = journeyById(key.slice(7));
      if (!trip) return false;
      chapterId = trip.chapter;
      journey = trip;
      run = startJourney(trip, Math.random);
      trip.placeIds.forEach((id, index) => {
        run = recordStep(run, index % 3 !== 2);
        if (index % 3 === 2) run = recordStep(run, false);
      });
      finish();
      return true;
    }
    const trip = journeyById(key);
    if (trip) {
      chapterId = trip.chapter;
      openJourney(trip);
      return true;
    }
    if (chapterById(key)) {
      openBoard(key);
      return true;
    }
    const placeId = Object.keys(PLACE).find((id) => id.toLowerCase() === key.toLowerCase());
    if (placeId) {
      chapterId = homeChapterOf(placeId).id;
      explore = true;
      view = 'play';
      nextExplore(placeId);
      return true;
    }
    return false;
  }

  function devApi() {
    return {
      get state() {
        return { view, phase, chapterId, journey: journey?.id || null, question, run, progress, hint, placeTries };
      },
      answer: (right = true) => {
        if (!question || phase !== 'ask') return;
        if (question.kind === 'place') {
          const place = PLACE[question.placeId];
          const box = atlasView.screenBox(quizShape(atlas[place.map].shapes[place.geo]).homeB);
          return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        }
        const id = right ? question.placeId : question.optionIds.find((item) => item !== question.placeId);
        if (question.kind === 'name') lifted = id;
        choose(id);
        return null;
      },
    };
  }

  return {
    destroy() {
      alive = false;
      clearTimers();
      clearTimeout(resize.timer);
      resize.disconnect();
      stopFlightNow();
      speech.destroy();
      postcards.destroy();
      if (import.meta.env.DEV && window.__sow) delete window.__sow;
      if (screen.isConnected) screen.remove();
    },
  };
}

function devParam(name) {
  if (!import.meta.env.DEV || !globalThis.location) return null;
  return new URLSearchParams(globalThis.location.search).get(name);
}

/**
 * Passport v2: a tab for each open chapter with one page per journey (fixed
 * slots, inked stamps, pencil outlines for places not met yet), and a
 * "My Map" page that fills in as places are collected.
 */
import { bindPress } from '../../press.js';
import { MAP, PAGE_NEXT, PAGE_PREV } from './art.js';
import { journeyStatus, journeysIn } from './journeys.js';
import { fitFrame, quizShape, washesFor } from './map-view.js';
import { CHAPTERS, PLACE, PLACES } from './places.js';
import { myMapFill } from './progress.js';
import { STAMP_KIND, paintAtlas, paintPassportPage, paintStamp, pencilSlot } from './scenery.js';
import { stampLine } from './speech.js';

const MAPS = [
  { id: 'us', name: 'States', unit: ['state', 'states'] },
  { id: 'world', name: 'World', unit: ['country', 'countries'] },
  { id: 'continents', name: 'Continents', unit: ['continent', 'continents'] },
];

export function createPassport(host, { atlas, audio, speech }) {
  host.innerHTML = `
    <div class="sow-tabs" role="tablist" aria-label="Passport chapters"></div>
    <div class="sow-pass-body">
      <button class="sow-flip sow-flip-prev" type="button" aria-label="Previous page">${PAGE_PREV}</button>
      <div class="sow-book"><div class="sow-page"><div class="sow-page-paper"></div><div class="sow-page-inner"></div></div></div>
      <button class="sow-flip sow-flip-next" type="button" aria-label="Next page">${PAGE_NEXT}</button>
    </div>
  `;
  const tabsEl = host.querySelector('.sow-tabs');
  const pageEl = host.querySelector('.sow-page');
  const paperEl = host.querySelector('.sow-page-paper');
  const innerEl = host.querySelector('.sow-page-inner');
  const prevBtn = host.querySelector('.sow-flip-prev');
  const nextBtn = host.querySelector('.sow-flip-next');
  let progress = null;
  let tab = 'continents';
  let page = 0;
  let mapId = 'us';
  let paperKey = '';

  bindPress(prevBtn, () => turn(-1), { repeat: true });
  bindPress(nextBtn, () => turn(1), { repeat: true });

  function tabs() {
    const list = CHAPTERS.filter((chapter) => progress.unlocked.includes(chapter.id)).map((chapter) => ({ id: chapter.id, name: chapter.name }));
    list.push({ id: 'map', name: 'My Map' });
    return list;
  }

  function pageCount() {
    if (tab === 'map') return MAPS.length;
    return journeysIn(tab).length;
  }

  function open(next = {}, current) {
    progress = current;
    if (next.tab) tab = next.tab;
    if (tab !== 'map' && !progress.unlocked.includes(tab)) tab = 'continents';
    page = Math.max(0, Math.min(next.page ?? page, pageCount() - 1));
    if (tab === 'map') mapId = MAPS[page].id;
    render();
  }

  function turn(step) {
    const next = Math.max(0, Math.min(pageCount() - 1, page + step));
    if (next === page) return;
    audio.unlockFromGesture();
    audio.tone({ freq: 520, dur: 0.08, type: 'triangle', gain: 0.03, slideTo: 440 });
    page = next;
    if (tab === 'map') mapId = MAPS[page].id;
    render();
  }

  function setFlip(button, enabled) {
    button.style.visibility = enabled ? 'visible' : 'hidden';
    button.setAttribute('aria-disabled', enabled ? 'false' : 'true');
    button.tabIndex = enabled ? 0 : -1;
  }

  function paintPaper() {
    const rect = pageEl.getBoundingClientRect();
    if (rect.width < 40 || rect.height < 40) return;
    const spread = rect.width > rect.height * 1.15;
    const key = `${Math.round(rect.width / 8)}x${Math.round(rect.height / 8)}|${spread}`;
    if (key === paperKey) return;
    paperKey = key;
    paperEl.innerHTML = paintPassportPage({ width: rect.width, height: rect.height, spread });
  }

  function renderTabs() {
    tabsEl.replaceChildren();
    for (const item of tabs()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `sow-tab${item.id === tab ? ' is-on' : ''}`;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', item.id === tab ? 'true' : 'false');
      button.dataset.tab = item.id;
      button.innerHTML = item.id === 'map' ? `${MAP}<span></span>` : '<span></span>';
      button.querySelector('span').textContent = item.name;
      bindPress(button, () => {
        audio.unlockFromGesture();
        if (tab === item.id) return;
        tab = item.id;
        page = 0;
        mapId = 'us';
        render();
      });
      tabsEl.appendChild(button);
    }
  }

  function note(text) {
    const el = innerEl.querySelector('.sow-page-note');
    if (el) el.textContent = text;
  }

  function renderJourney() {
    const journey = journeysIn(tab)[page];
    const chapter = CHAPTERS.find((item) => item.id === tab);
    const status = journeyStatus(progress, journey);
    const got = new Set(progress.got[journey.id] || []);
    innerEl.innerHTML = `
      <h2></h2>
      <p class="sow-page-sub"></p>
      <div class="sow-slots" data-count="${journey.placeIds.length}"></div>
      <p class="sow-page-note" aria-live="polite"></p>
    `;
    innerEl.querySelector('h2').textContent = journey.name;
    innerEl.querySelector('.sow-page-sub').textContent = `${chapter.name} · ${status.got} of ${status.total} stamps`;
    const slots = innerEl.querySelector('.sow-slots');
    const lines = [];
    for (const id of journey.placeIds) {
      const place = PLACE[id];
      const shape = quizShape(atlas[place.map].shapes[place.geo]);
      const has = got.has(id);
      const met = progress.seen.includes(id);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `sow-slot${has ? ' is-inked' : ' is-pencil'}`;
      button.setAttribute('aria-label', has ? place.name : met ? `${place.name}, meet again` : `${place.name}, not met yet`);
      button.innerHTML = `<span class="sow-slot-art">${has
        ? paintStamp(shape, { id, kind: STAMP_KIND[tab], chapter: tab, label: '', scope: 'pp' })
        : pencilSlot(shape)}</span><span class="sow-slot-name"></span>`;
      button.querySelector('.sow-slot-name').textContent = has ? place.name : '?';
      // Journey names carry their own article ("The Big Pieces"), so none is added.
      const line = has ? stampLine(place) : met ? `Meet it again on ${journey.name}.` : `Not met yet. It waits on ${journey.name}.`;
      lines.push(line);
      bindPress(button, () => {
        audio.unlockFromGesture();
        speech.speak(line);
        note(has ? place.fact : line);
      });
      slots.appendChild(button);
    }
    // A page of stamps begs to be tapped: the voice makes their lines while the page shows.
    speech.prepare(lines);
  }

  function renderMap() {
    const which = MAPS.find((item) => item.id === mapId) || MAPS[0];
    const map = atlas[which.id];
    const lit = myMapFill(progress, which.id);
    const total = PLACES.filter((place) => place.map === which.id).length;
    const count = PLACES.filter((place) => place.map === which.id && progress.stamps.includes(place.id)).length;
    innerEl.innerHTML = `
      <h2>My Map</h2>
      <div class="sow-mapbar" role="group" aria-label="Which map"></div>
      <div class="sow-mymap"></div>
      <p class="sow-page-sub"></p>
    `;
    const bar = innerEl.querySelector('.sow-mapbar');
    MAPS.forEach((item, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `sow-mapbtn${item.id === which.id ? ' is-on' : ''}`;
      button.textContent = item.name;
      bindPress(button, () => {
        audio.unlockFromGesture();
        mapId = item.id;
        page = index;
        render();
      });
      bar.appendChild(button);
    });
    const unit = count === 1 ? which.unit[0] : which.unit[1];
    innerEl.querySelector('.sow-page-sub').textContent = `${count} of ${total} ${unit} in your book`;
    const holder = innerEl.querySelector('.sow-mymap');
    const rect = holder.getBoundingClientRect();
    const aspect = rect.width > 20 && rect.height > 20 ? rect.width / rect.height : 1.6;
    const frame = fitFrame(map.vb, aspect);
    const art = paintAtlas(map, lit, frame, {
      label: `My map: ${count} ${unit} collected`,
      px: Math.max(200, rect.width),
      washes: washesFor(map),
      light: false,
    });
    holder.innerHTML = art.map + art.place;
  }

  function render() {
    if (!progress) return;
    renderTabs();
    paintPaper();
    host.dataset.tab = tab;
    if (tab === 'map') renderMap();
    else renderJourney();
    const count = pageCount();
    setFlip(prevBtn, page > 0);
    setFlip(nextBtn, page < count - 1);
    let dots = innerEl.querySelector('.sow-pages');
    if (count > 1) {
      if (!dots) {
        dots = document.createElement('div');
        dots.className = 'sow-pages';
        dots.setAttribute('aria-hidden', 'true');
        innerEl.appendChild(dots);
      }
      dots.innerHTML = Array.from({ length: count }, (_, index) => `<i class="${index === page ? 'is-on' : ''}"></i>`).join('');
    }
  }

  return {
    open,
    render,
    relayout() {
      paperKey = '';
      if (progress) render();
    },
    get tab() {
      return tab;
    },
    get page() {
      return page;
    },
  };
}

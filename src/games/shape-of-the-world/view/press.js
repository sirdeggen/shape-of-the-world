import { ticket, tool } from '../art/ui.js';
import { audrey } from '../art/characters.js';
import { posterSvg, PAPERS, INKSETS, STAMP_SVG, shapeFor, headlineText } from '../art/poster.js';
import { PLACE } from '../content/places.js';
import { HEADLINES } from '../content/story.js';
import { PRESS_INKS, STAMPS, MAX_POSTERS } from '../store.js';
import { CONTINENTS } from '../content/puzzles.js';
import { stand } from '../layout.js';

const STARTERS = ['AU', 'BR', 'IT', 'JP', 'GB', 'IN', 'CAN', 'MG', 'MX', 'EG', 'TX', 'FL'];
const PAGE_SIZE = 8;

/** Free play: the Poster Press. She prints her own travel posters from any shape she has met (design 5.5). */
export function mountPress(ctx) {
  const { store } = ctx;
  const d = store.data;
  const known = () => {
    const ids = [...CONTINENTS, ...STARTERS, ...d.met, ...d.stickers].filter((id) => PLACE[id]);
    return [...new Set(ids)];
  };
  const start = d.stickers.filter((s) => PLACE[s] && PLACE[s].map !== 'continents').slice(-1)[0] || d.met.slice(-1)[0] || 'AFRICA';
  const fresh = () => ({ id: `p${Date.now()}`, at: store.now(), paper: 0, ink: 'dawn', place: PLACE[start] ? start : 'AFRICA', head: 0, items: [{ k: 'shape', x: 0.5, y: 0.42, s: 1, r: 0 }, { k: 'sun', x: 0.78, y: 0.16, s: 1, r: 0 }, { k: 'cloud', x: 0.22, y: 0.14, s: 1, r: 0 }] });
  // the poster in progress is kept: leaving the press or reloading brings it back
  let po = d.pressDraft ? JSON.parse(JSON.stringify(d.pressDraft)) : fresh();
  const undo = [];
  let sel = 0;
  let tab = 'shape';
  let page = 0;
  let drawer = false;
  const el = document.createElement('div');
  el.className = 'press-view';
  el.innerHTML = `<div class="trunk-top">${ticket({ word: 'Back', icon: 'back', id: 'back' })}</div>
    <div class="frame pframe-big"><div class="inner"><div class="paper"></div><div class="roller" hidden></div></div><i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i></div>
    <div class="ptools"></div><div class="ppanel"></div><div class="pactions"></div><div class="fig aud"></div><div class="drawer" hidden></div>`;
  const q = (s) => el.querySelector(s);
  q('.aud').innerHTML = audrey('pointing');
  ctx.scene('veranda', { hour: 0 });
  ctx.veil(true);
  ctx.home(false);
  ctx.bind(q('[data-id=back]'), () => ctx.go('veranda'));

  const snap = () => undo.push(JSON.stringify(po));
  /** The poster itself (and the ring round the chosen item). A drag redraws only this, once per frame. */
  const renderPaper = () => {
    q('.paper').innerHTML = posterSvg(po, { width: 300 });
    const svg = q('.paper svg');
    svg.style.width = '100%'; svg.style.height = '100%';
    const it = po.items[sel];
    if (it) svg.insertAdjacentHTML('beforeend', `<circle cx="${it.x * 300}" cy="${it.y * 330}" r="${Math.max(24, 38 * it.s)}" fill="none" stroke="#F4B731" stroke-width="3" stroke-dasharray="6 5"/>`);
  };
  const render = () => {
    d.pressDraft = JSON.parse(JSON.stringify(po));
    ctx.save();
    renderPaper();
    renderPanel();
  };
  const toolbar = () => {
    q('.ptools').innerHTML = [['shape', 'Shape', 'shape'], ['inks', 'Inks', 'ink'], ['stamps', 'Stamps', 'stamp'], ['words', 'Words', 'words']].map(([id, w, ic]) => tool({ word: w, icon: ic, id: `tool.${id}`, ink: tab === id ? 'vermilion' : 'navy' })).join('');
    q('.ptools').querySelectorAll('.tool').forEach((b, i) => ctx.bind(b, () => { tab = ['shape', 'inks', 'stamps', 'words'][i]; toolbar(); renderPanel(); }));
    q('.pactions').innerHTML = `${tool({ word: 'Take back', icon: 'undo', id: 'undo', ink: 'navy', cls: 'it' })}${tool({ word: 'Posters', icon: 'page', id: 'posters', ink: 'teal', cls: 'it' })}${ticket({ word: 'Print', icon: 'print', id: 'print', ink: 'vermilion', main: true })}`;
    ctx.bind(q('[data-id=undo]'), () => { const s = undo.pop(); if (s) { po = JSON.parse(s); sel = Math.min(sel, po.items.length - 1); render(); ctx.sfx.pluck(); } });
    ctx.bind(q('[data-id=posters]'), () => openDrawer(false));
    ctx.bind(q('[data-id=print]'), doPrint);
  };
  const renderPanel = () => {
    const box = q('.ppanel');
    let html = '';
    let pager = '';
    if (tab === 'shape') {
      const all = known();
      const PAGE = ctx.layout.narrow ? 4 : PAGE_SIZE;
      const pages = Math.max(1, Math.ceil(all.length / PAGE));
      page = Math.min(page, pages - 1);
      html = `<div class="pgrid">${all.slice(page * PAGE, page * PAGE + PAGE).map((id) => { const sh = shapeFor(id); return `<button type="button" class="pcell ${po.place === id ? 'sel' : ''}" data-id="shape.${id}" aria-label="${ctx.esc(PLACE[id].name)}"><svg viewBox="0 0 100 80">${sh ? `<g transform="translate(50 40) scale(${64 / Math.max(sh.b[2], sh.b[3])}) translate(${-(sh.b[0] + sh.b[2] / 2)} ${-(sh.b[1] + sh.b[3] / 2)})"><path d="${sh.d}" fill="#1D8F94" stroke="#14264A" stroke-width="${2.4 / (64 / Math.max(sh.b[2], sh.b[3]))}"/></g>` : '<circle cx="50" cy="40" r="26" fill="#1D8F94"/>'}</svg><span>${ctx.esc(PLACE[id].name)}</span></button>`; }).join('')}</div>`;
      pager = `${ticket({ word: 'Back', icon: 'left', id: 'pgprev', cls: 'compact sm', label: 'Previous page' })}${ticket({ word: 'More', icon: 'right', id: 'pgnext', cls: 'compact sm', label: 'Next page' })}`;
    } else if (tab === 'inks') {
      html = `<div class="pinks">${PRESS_INKS.map((k) => `<button type="button" class="pink ${po.ink === k ? 'sel' : ''}" data-id="ink.${k}" aria-label="${k} inks">${INKSETS[k].map((c) => `<i style="background:${c}"></i>`).join('')}</button>`).join('')}</div><div class="ppapers">${PAPERS.map((c, i) => `<button type="button" class="ppaper ${po.paper === i ? 'sel' : ''}" data-id="paper.${i}" style="background:${c}" aria-label="Paper ${i + 1}"></button>`).join('')}</div>`;
    } else if (tab === 'stamps') {
      html = `<div class="pgrid st">${STAMPS.map((k) => `<button type="button" class="pcell" data-id="stamp.${k}" aria-label="${k}"><svg viewBox="-26 -26 52 52">${STAMP_SVG[k].replaceAll('#A', '#14264A')}</svg><span>${k}</span></button>`).join('')}</div>`;
    } else {
      html = `<div class="pwords">${HEADLINES.map((h, i) => `<button type="button" class="pword ${po.head === i ? 'sel' : ''}" data-id="word.${i}">${ctx.esc(h.replace('{NAME}', PLACE[po.place].name.toUpperCase()))}</button>`).join('')}</div>`;
    }
    const it = po.items[sel];
    html += `${pager ? `<div class="pager">${pager}</div>` : ''}<div class="pitem">${tool({ word: 'Bigger', icon: 'plus', id: 'big', ink: 'navy', cls: 'it' })}${tool({ word: 'Smaller', icon: 'minus', id: 'small', ink: 'navy', cls: 'it' })}${tool({ word: 'Turn', icon: 'undo', id: 'turn', ink: 'navy', cls: 'it' })}${tool({ word: 'Remove', icon: 'bin', id: 'bin', ink: 'teal', cls: 'it' })}</div>`;
    box.innerHTML = html;
    box.querySelectorAll('[data-id^="shape."]').forEach((b) => ctx.bind(b, () => { snap(); po.place = b.dataset.id.slice(6); ctx.sfx.pluck(); render(); }));
    box.querySelectorAll('[data-id^="ink."]').forEach((b) => ctx.bind(b, () => { snap(); po.ink = b.dataset.id.slice(4); render(); }));
    box.querySelectorAll('[data-id^="paper."]').forEach((b) => ctx.bind(b, () => { snap(); po.paper = +b.dataset.id.slice(6); render(); }));
    box.querySelectorAll('[data-id^="stamp."]').forEach((b) => ctx.bind(b, () => { if (po.items.length >= 40) return; snap(); po.items.push({ k: b.dataset.id.slice(6), x: 0.3 + Math.random() * 0.4, y: 0.25 + Math.random() * 0.4, s: 1, r: 0 }); sel = po.items.length - 1; ctx.sfx.seat(); render(); }));
    box.querySelectorAll('[data-id^="word."]').forEach((b) => ctx.bind(b, () => { snap(); po.head = +b.dataset.id.slice(5); ctx.speakText(headlineText(po)); render(); }));
    const act = (fn) => () => { if (!po.items[sel]) return; snap(); fn(po.items[sel]); render(); ctx.sfx.pluck(); };
    ctx.bind(box.querySelector('[data-id=big]'), act((i) => { i.s = Math.min(3, i.s * 1.2); }));
    ctx.bind(box.querySelector('[data-id=small]'), act((i) => { i.s = Math.max(0.3, i.s / 1.2); }));
    ctx.bind(box.querySelector('[data-id=turn]'), act((i) => { i.r = ((i.r + 30 + 180) % 360) - 180; }));
    ctx.bind(box.querySelector('[data-id=bin]'), () => { if (sel === 0) { ctx.say('The shape stays. You can swap it.', { who: 'stella' }); return; } snap(); po.items.splice(sel, 1); sel = Math.max(0, sel - 1); render(); });
    const pp = box.querySelector('[data-id=pgprev]'); const pn = box.querySelector('[data-id=pgnext]');
    if (pp) { ctx.bind(pp, () => { page = Math.max(0, page - 1); renderPanel(); }); ctx.bind(pn, () => { page += 1; renderPanel(); }); }
  };

  // moving things on the poster
  let drag = null;
  let dragFrame = 0;
  q('.paper').addEventListener('pointerdown', (e) => {
    const r = q('.paper').getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * 300;
    const py = ((e.clientY - r.top) / r.height) * 400;
    let best = -1; let bd = 1e9;
    po.items.forEach((it, i) => { const dd = Math.hypot(it.x * 300 - px, it.y * 330 - py) - (it.k === 'shape' ? 60 * it.s : 24 * it.s); if (dd < bd) { bd = dd; best = i; } });
    if (best >= 0 && bd < 28) { sel = best; snap(); drag = { id: e.pointerId, i: best }; q('.paper').setPointerCapture(e.pointerId); ctx.sfx.pluck(); renderPaper(); }
  });
  q('.paper').addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const r = q('.paper').getBoundingClientRect();
    const it = po.items[drag.i];
    it.x = Math.max(0.05, Math.min(0.95, ((e.clientX - r.left) / r.width * 300) / 300));
    // the shape's centre never slides down under the headline band
    it.y = Math.max(0.05, Math.min(it.k === 'shape' ? 0.7 : 0.9, ((e.clientY - r.top) / r.height * 400) / 330));
    if (!dragFrame) dragFrame = requestAnimationFrame(() => { dragFrame = 0; renderPaper(); });
  });
  const up = () => { if (drag) { drag = null; cancelAnimationFrame(dragFrame); dragFrame = 0; render(); } };
  q('.paper').addEventListener('pointerup', up);
  q('.paper').addEventListener('pointercancel', up);

  const doPrint = () => {
    if (d.posters.length >= MAX_POSTERS) { openDrawer(true); return; }
    commit(null);
  };
  const commit = (replaceIndex) => {
    const roller = q('.roller');
    roller.hidden = false;
    roller.classList.remove('run'); void roller.offsetWidth; roller.classList.add('run');
    ctx.sfx.print();
    ctx.later(() => {
      roller.hidden = true;
      const out = JSON.parse(JSON.stringify({ ...po, id: `p${Date.now()}`, at: store.now() }));
      if (replaceIndex != null) d.posters[replaceIndex] = out; else d.posters.push(out);
      ctx.save();
      ctx.say('Printed! It is in your posters.', { who: 'stella' });
      ctx.sfx.bell();
    }, ctx.reduce ? 200 : 900);
  };
  let removing = false;
  const openDrawer = (replace) => {
    const dr = q('.drawer');
    dr.hidden = false;
    dr.innerHTML = `<div class="dr-in"><p class="dr-t">${replace ? 'The drawer is full. Tap a poster to put it away.' : removing ? 'Tap a poster to put it away.' : 'My posters'}</p><div class="dr-grid">${d.posters.map((x, i) => `<button type="button" class="dr-p" data-id="dr.${i}" aria-label="Poster ${i + 1}">${posterSvg(x, { width: 120 })}</button>`).join('') || '<p>No posters yet. Print one!</p>'}</div><div class="dr-tickets">${!replace && d.posters.length ? ticket({ word: removing ? 'Done' : 'Put away', icon: 'bin', id: 'drbin', ink: 'teal' }) : ''}${ticket({ word: 'Close', icon: 'yes', id: 'drclose' })}</div></div>`;
    dr.querySelectorAll('.dr-p').forEach((b, i) => ctx.bind(b, () => { if (removing && !replace) { d.posters.splice(i, 1); ctx.save(); ctx.sfx.paper(); openDrawer(false); return; } if (replace) { dr.hidden = true; commit(i); } else { po = JSON.parse(JSON.stringify(d.posters[i])); po.id = `p${Date.now()}`; sel = 0; dr.hidden = true; render(); } }));
    ctx.bind(dr.querySelector('[data-id=drclose]'), () => { removing = false; dr.hidden = true; });
    const bin = dr.querySelector('[data-id=drbin]');
    if (bin) ctx.bind(bin, () => { removing = !removing; openDrawer(false); });
  };

  const relayout = (L) => {
    const f = q('.pframe-big');
    const ph = L.narrow ? L.H * 0.3 : L.portrait ? Math.min(L.H * 0.38, L.W * 0.8 * 4 / 3) : L.H * 0.7;
    const pw = ph * 3 / 4;
    Object.assign(f.style, { height: `${ph + 28}px`, width: `${pw + 28}px`, left: `${L.portrait ? (L.W - pw) / 2 - 14 : L.W * 0.14}px`, top: `${L.portrait ? L.hdr.h + 6 : L.H * 0.12}px` });
    const tl = q('.ptools'); const pn = q('.ppanel'); const ac = q('.pactions');
    if (L.portrait) {
      Object.assign(tl.style, { left: '12px', right: '12px', top: `${L.hdr.h + ph + 44}px` });
      Object.assign(pn.style, { left: '12px', right: '12px', top: `${L.hdr.h + ph + 44 + Math.max(80, 92 * L.u) + 12}px`, bottom: `${10 + Math.max(84, 84 * L.u) + 12}px` });
      Object.assign(ac.style, { left: '12px', right: '12px', bottom: '10px', justifyContent: 'center' });
    } else {
      const x = L.W * 0.14 + pw + 54;
      Object.assign(tl.style, { left: `${x}px`, right: '14px', top: `${L.H * 0.11}px` });
      Object.assign(pn.style, { left: `${x}px`, right: '14px', top: `${L.H * 0.11 + Math.max(80, 92 * L.u) + 14}px`, bottom: `${14 + Math.max(84, 84 * L.u) + 14}px` });
      Object.assign(ac.style, { left: `${x}px`, right: '14px', bottom: '14px', justifyContent: 'flex-start' });
    }
    stand(q('.aud'), L.portrait ? L.W * 0.1 : L.W * 0.08, L.H * 0.99, L.H * (L.portrait ? 0.16 : 0.34), 320 / 480);
    Object.assign(q('.trunk-top').style, { left: `${Math.max(72, 76 * L.u) + 28}px`, top: '12px' });
  };
  relayout(ctx.layout);
  toolbar();
  render();
  return { el, relayout, atlasReady: () => render(), test: { state: () => ({ phase: 'press', posters: d.posters.length }), rects: () => ({ back: ctx.rect(q('[data-id=back]')), print: ctx.rect(q('[data-id=print]')) }) } };
}

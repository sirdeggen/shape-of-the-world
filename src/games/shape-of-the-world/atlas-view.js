/**
 * The painted atlas on the play stage. Each map (and mood) is built into the
 * page once; a reveal only moves the view and swaps the small light and
 * place layers on top. Nothing on the map layer ever animates.
 */
import { allLand, baseMapMarkup, insetFrames } from './map-view.js';
import { ATLAS_MOODS, atlasDefs, atlasLight, atlasPlaces, compassRose, hash, rhumbPath } from './scenery.js';

const round = (value) => Math.round(value * 10) / 10;

export function createAtlasView(host, atlas) {
  const root = document.createElement('div');
  root.className = 'sow-atlas';
  root.innerHTML = `
    <div class="sow-atlas-maps"></div>
    <svg class="sow-atlas-layer sow-atlas-light tk-light" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"></svg>
    <svg class="sow-atlas-layer sow-atlas-place" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"></svg>
    <svg class="sow-atlas-layer sow-atlas-hint" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"></svg>
    <svg class="sow-atlas-layer sow-atlas-glow" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"></svg>
    <div class="sow-atlas-locator"></div>
    <div class="sow-atlas-rose">${compassRose(96)}</div>
  `;
  host.appendChild(root);
  const mapsEl = root.querySelector('.sow-atlas-maps');
  const lightEl = root.querySelector('.sow-atlas-light');
  const placeEl = root.querySelector('.sow-atlas-place');
  const hintEl = root.querySelector('.sow-atlas-hint');
  // The glow pulses, so it has an <svg> of its own: its opacity is composited and the map never repaints.
  const glowEl = root.querySelector('.sow-atlas-glow');
  const locatorEl = root.querySelector('.sow-atlas-locator');
  const built = new Map();
  let current = null;
  let frame = null;
  let k = 1;

  function build(mapId, mood) {
    const key = `${mapId}|${mood}`;
    if (built.has(key)) return built.get(key);
    const map = atlas[mapId];
    const M = ATLAS_MOODS[mood] || ATLAS_MOODS.day;
    const prefix = `sa${hash(key).toString(36)}`;
    const defs = atlasDefs(prefix, mood);
    const [vx, vy, vw, vh] = map.vb;
    const night = M.night
      ? `<rect class="sow-frame-rect" fill="#2f2c21" opacity="${M.night}"/>`
      : '';
    // Continents are pieces stitched together: their ink goes under the fill so no seams show.
    const seamless = Object.keys(map.shapes).length < 20;
    const order = seamless ? ' paint-order="stroke"' : '';
    const landD = allLand(map);
    const shade = round(Math.max(vw, vh) * 0.0035);
    mapsEl.insertAdjacentHTML('beforeend', `<svg class="sow-atlas-layer sow-atlas-map" data-map="${mapId}" data-mood="${mood}" preserveAspectRatio="xMidYMid slice" role="img" hidden>${defs.xml()}<rect x="${vx - vw}" y="${vy - vh}" width="${vw * 3}" height="${vh * 3}" fill="url(#${defs.id('sea')})"/><path class="sow-rhumb" d="${rhumbPath(map)}" stroke="${M.ink}" opacity="0.16" fill="none"/><path class="sow-land-shade" d="${landD}" fill="#5E4632" opacity="0.16" transform="translate(${shade} ${round(shade * 1.45)})"/><g class="sow-land" stroke="${M.ink}" stroke-opacity="0.8"${order}>${baseMapMarkup(map)}</g><path class="sow-land-grain" d="${landD}" fill="url(#${defs.id('grain')})" opacity="0.7"/><g class="sow-insets">${insetFrames(map)}</g>${night}<rect class="sow-frame-rect sow-spot" fill="url(#${defs.id('spot')})" opacity="0"/><rect class="sow-frame-rect" fill="url(#${defs.id('vig')})"/><rect class="sow-frame-rect" fill="#d6a24a" opacity="0.06"/></svg>`);
    const svg = mapsEl.lastElementChild;
    const entry = {
      mapId,
      mood,
      map,
      svg,
      ink: seamless ? 2.6 : 1.3,
      land: svg.querySelector('.sow-land'),
      rhumb: svg.querySelector('.sow-rhumb'),
      insets: svg.querySelector('.sow-insets'),
      spot: svg.querySelector(`#${defs.id('spot')}`),
      spotRect: svg.querySelector('.sow-spot'),
      rects: [...svg.querySelectorAll('.sow-frame-rect')],
      locator: null,
    };
    built.set(key, entry);
    return entry;
  }

  function locatorFor(entry) {
    if (entry.locator) return entry.locator;
    const [vx, vy, vw, vh] = entry.map.vb;
    const u = vw / 120;
    locatorEl.insertAdjacentHTML('beforeend', `<svg class="tk-locator" data-map="${entry.mapId}" viewBox="${vx - u * 6} ${vy - u * 6} ${vw + u * 12} ${vh + u * 12}" aria-hidden="true" focusable="false" hidden><rect x="${vx - u * 5}" y="${vy - u * 5}" width="${vw + u * 10}" height="${vh + u * 10}" rx="${u * 6}" fill="#efe3c3" stroke="#5b4728" stroke-width="${round(u * 1.6)}"/><path d="${allLand(entry.map)}" fill="#cdb57f" stroke="#5b4728" stroke-width="${round(u * 0.5)}"/><rect class="sow-locator-frame" fill="#f6d98f" fill-opacity="0.45" stroke="#5b4728" stroke-width="${round(u * 1.6)}"/></svg>`);
    entry.locator = locatorEl.lastElementChild;
    return entry.locator;
  }

  /** Show one map in one mood. Other maps stay built but hidden. */
  function show(mapId, mood = 'day') {
    const entry = build(mapId, mood);
    // SVG elements have no `hidden` property: toggle the attribute itself.
    for (const other of built.values()) {
      other.svg.toggleAttribute('hidden', other !== entry);
      other.locator?.toggleAttribute('hidden', true);
    }
    current = entry;
    root.dataset.mood = mood;
    entry.svg.setAttribute('aria-label', mapId === 'us' ? 'Map of the United States' : 'Map of the world');
    return entry;
  }

  /** Move the view. `px` is the stage width in CSS px, so ink stays the same width at every zoom. */
  function setFrame(next, px) {
    if (!current) return;
    frame = next;
    const [fx, fy, fw, fh] = frame;
    k = fw / Math.max(1, px);
    const vb = `${round(fx)} ${round(fy)} ${round(fw)} ${round(fh)}`;
    for (const el of [current.svg, lightEl, placeEl, hintEl, glowEl]) el.setAttribute('viewBox', vb);
    current.land.setAttribute('stroke-width', round(k * current.ink * 100) / 100);
    current.rhumb.setAttribute('stroke-width', round(k * 0.8 * 100) / 100);
    current.insets.setAttribute('stroke-width', round(k * 2 * 100) / 100);
    current.insets.setAttribute('stroke-dasharray', `${round(k * 7)} ${round(k * 6)}`);
    for (const rect of current.rects) {
      rect.setAttribute('x', round(fx));
      rect.setAttribute('y', round(fy));
      rect.setAttribute('width', round(fw));
      rect.setAttribute('height', round(fh));
    }
    const [, , vw, vh] = current.map.vb;
    const zoomed = fw < vw * 0.8 && fh < vh * 0.8;
    const locator = locatorFor(current);
    locator.toggleAttribute('hidden', !zoomed);
    if (zoomed) {
      const box = locator.querySelector('.sow-locator-frame');
      box.setAttribute('x', round(fx));
      box.setAttribute('y', round(fy));
      box.setAttribute('width', round(fw));
      box.setAttribute('height', round(fh));
    }
  }

  function clear() {
    root.classList.remove('is-lit');
    lightEl.innerHTML = '';
    placeEl.innerHTML = '';
    hintEl.innerHTML = '';
    glowEl.innerHTML = '';
    glowEl.classList.remove('is-on');
    if (current) current.spotRect.setAttribute('opacity', '0');
  }

  /** Light places (a list of geo ids) with a pool of warm light; the host adds `is-lit` to fade it in. */
  function light(geoIds, { echoId = null } = {}) {
    if (!current || !frame) return;
    const map = current.map;
    const ids = geoIds.filter((id) => map.shapes[id]);
    if (!ids.length) return;
    // The place is found: the hints step aside for the light.
    glowEl.innerHTML = '';
    glowEl.classList.remove('is-on');
    hintEl.querySelector('.sow-ring')?.remove();
    const boxes = ids.map((id) => map.shapes[id].qb || map.shapes[id].b);
    const tag = hash(`${ids.join(',')}|${frame.join(',')}|${current.mood}`).toString(36);
    const L = atlasLight(boxes, frame, { prefix: `sl${tag}`, mood: current.mood });
    lightEl.innerHTML = `${L.defs}${L.inner}`;
    const P = atlasPlaces(map, ids, k, { prefix: `sp${tag}`, mood: current.mood, echoId });
    placeEl.innerHTML = `${P.defs}${P.inner}`;
    current.spot.setAttribute('cx', round(L.cx));
    current.spot.setAttribute('cy', round(L.cy));
    current.spot.setAttribute('r', round(Math.max(frame[2], frame[3]) * 0.8));
    current.spotRect.setAttribute('opacity', '1');
  }

  /** A soft outline on a place that was tapped (not the one asked for). */
  function mark(geo) {
    const shape = current?.map.shapes[geo];
    if (!shape) return;
    hintEl.querySelector(`[data-mark="${geo}"]`)?.remove();
    hintEl.insertAdjacentHTML('beforeend', `<path data-mark="${geo}" d="${shape.d}" fill="#9DB08F" fill-opacity="0.35" stroke="#5f6d52" stroke-width="${round(k * 3)}" stroke-linejoin="round"/>`);
  }

  /** A gentle glow on the answer, so a "put it on the map" question always finishes. */
  function glow(geo) {
    const shape = current?.map.shapes[geo];
    if (!shape) return;
    glowEl.innerHTML = `<path d="${shape.d}" fill="#f6dc98" stroke="#fff3cc" stroke-width="${round(k * 12)}" stroke-linejoin="round" paint-order="stroke"/><path d="${shape.d}" fill="#dfab4c" stroke="#5b4728" stroke-width="${round(k * 3)}" stroke-linejoin="round" paint-order="stroke"/>`;
    glowEl.classList.add('is-on');
  }

  /** A dashed ring around a region: "look around here". */
  function ring(box) {
    const [x, y, w, h] = box;
    const r = Math.max(w, h) * 0.9 + k * 28;
    hintEl.querySelector('.sow-ring')?.remove();
    hintEl.insertAdjacentHTML('beforeend', `<circle class="sow-ring" cx="${round(x + w / 2)}" cy="${round(y + h / 2)}" r="${round(r)}" fill="#fff3cc" fill-opacity="0.22" stroke="#5b4728" stroke-width="${round(k * 3)}" stroke-dasharray="${round(k * 10)} ${round(k * 8)}"/>`);
  }

  /** The map point under a pointer event, and the place it landed on. */
  function pick(event) {
    if (!current) return null;
    const matrix = current.svg.getScreenCTM();
    if (!matrix) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    let geo = null;
    const hit = document.elementsFromPoint?.(event.clientX, event.clientY) || [];
    for (const el of hit) {
      if (el.closest?.('.sow-atlas-map') === current.svg && el.dataset?.geo) {
        geo = el.dataset.geo;
        break;
      }
    }
    return { point: [point.x, point.y], geo, k };
  }

  /** Where a map box sits on screen (for the flight). */
  function screenBox([x, y, w, h]) {
    if (!current) return null;
    const matrix = current.svg.getScreenCTM();
    if (!matrix) return null;
    const a = new DOMPoint(x, y).matrixTransform(matrix);
    const b = new DOMPoint(x + w, y + h).matrixTransform(matrix);
    return { x: a.x, y: a.y, width: b.x - a.x, height: b.y - a.y };
  }

  return {
    el: root,
    show,
    setFrame,
    clear,
    light,
    mark,
    glow,
    ring,
    pick,
    screenBox,
    get frame() {
      return frame;
    },
    get mapId() {
      return current?.mapId || null;
    },
  };
}

import { buildGraph, step, complete } from '../../logic/route.js';
import { project, km } from '../../logic/geo.js';
import { regionFrame } from '../../logic/placing.js';
import { loadAtlas } from '../../logic/atlas.js';
import { KIDS } from '../../content/puzzles.js';
import { NOTES, HINT, WORDS } from '../../content/story.js';
import { portrait } from '../../art/characters.js';
import { stella } from '../../art/characters.js';
import { placeLabels, box } from '../../logic/labels.js';

const NS = 'http://www.w3.org/2000/svg';

/** Stella's own road: hop from perch to perch over land to each goal (design 3.4). */
export function createRoute(ctx, play, saved) {
  const p = play.puzzle;
  const graph = buildGraph(p);
  const chains = { fatou: [], neema: [], ...(saved?.chains || {}) };
  let sel = saved?.sel || p.goals[0].kid;
  let atlas = null;
  let svg = null;
  let frame = null;
  let scale = 1;
  let full = null;
  let cam = null;
  let unitsPerDeg = 2.8;
  let camAnim = 0;
  let camGoal = null;
  let seaSaid = false;
  let layer = null;
  const pos = {};
  const goalOf = (kid) => p.goals.find((g) => g.kid === kid);
  const doneGoal = (kid) => complete(chains[kid], goalOf(kid).node);
  const allDone = () => p.goals.every((g) => doneGoal(g.kid));

  function build() {
    const inner = play.boardEl;
    inner.innerHTML = '';
    const r = inner.getBoundingClientRect();
    const aspect = Math.max(0.5, (r.width || 640) / (r.height || 440));
    const fit = atlas.continents.fit;
    const pts = Object.values(p.nodes).map(([, lat, lon]) => project([lon, lat], fit));
    const xs = pts.map((q) => q[0]); const ys = pts.map((q) => q[1]);
    const box = [Math.min(...xs) - 14, Math.min(...ys) - 14, Math.max(...xs) - Math.min(...xs) + 28, Math.max(...ys) - Math.min(...ys) + 28];
    full = regionFrame([box], atlas.continents.vb, { aspect, pad: 0.14 });
    frame = full;
    // strokes and perches are drawn in screen px (non-scaling strokes, perch groups scaled to the camera), so the map can zoom
    const k = 1;
    const deg = project([1, 0], fit)[0] - project([0, 0], fit)[0];
    unitsPerDeg = Math.abs(deg) || 2.8;
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'map');
    svg.setAttribute('viewBox', frame.join(' '));
    svg.classList.add('rmap');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'A map of Europe and Africa with perches for Stella');
    const [fx, fy, fw, fh] = frame;
    let land = '';
    for (const id of ['europe', 'africa', 'asia']) land += `<path d="${atlas.continents.shapes[id].d}" fill="#E9DDBA" stroke="#14264A" stroke-width="${1.2 * k}" stroke-linejoin="round"/>`;
    svg.innerHTML = `<rect x="${fx - 300}" y="${fy - 300}" width="${fw + 600}" height="${fh + 600}" fill="#7DC1DA"/><g>${land}</g><g class="links"></g><g class="trail"></g><g class="perches"></g>`;
    inner.append(svg);
    for (const [id, [name, lat, lon]] of Object.entries(p.nodes)) pos[id] = project([lon, lat], fit);
    const links = svg.querySelector('.links');
    const line = (a, b, cls, extra) => `<path class="${cls}" d="M${pos[a][0]} ${pos[a][1]} L${pos[b][0]} ${pos[b][1]}" ${extra} fill="none" stroke-linecap="round"/>`;
    for (const [a, b] of p.land) links.insertAdjacentHTML('beforeend', line(a, b, 'land', `stroke="#14264A" stroke-opacity="0.55" stroke-width="${2 * k}" stroke-dasharray="${1 * k} ${6 * k}"`));
    for (const [a, b] of p.narrow) links.insertAdjacentHTML('beforeend', line(a, b, 'narrow', `stroke="#274BA0" stroke-width="${3.2 * k}"`));
    for (const [a, b] of p.sea) {
      const [x1, y1] = pos[a]; const [x2, y2] = pos[b];
      const mx = (x1 + x2) / 2; const my = (y1 + y2) / 2;
      links.insertAdjacentHTML('beforeend', `<path class="sea" d="M${x1} ${y1} Q${mx + (y2 - y1) * 0.12} ${my - (x2 - x1) * 0.12} ${x2} ${y2}" stroke="#E5472B" stroke-opacity="0.7" stroke-width="${2.4 * k}" stroke-dasharray="${2 * k} ${5 * k}" fill="none" stroke-linecap="round"/>`);
    }
    const pg = svg.querySelector('.perches');
    for (const [id, [name]] of Object.entries(p.nodes)) {
      const [x, y] = pos[id];
      const goal = p.goals.find((g) => g.node === id);
      pg.insertAdjacentHTML('beforeend', `<g class="rperch" data-id="${id}" transform="translate(${x} ${y})"><circle r="${11 * k}" fill="${id === p.start ? '#F4B731' : goal ? '#E5472B' : '#FFF8E6'}" stroke="#14264A" stroke-width="${2.2 * k}"/>${goal ? `<circle r="${4 * k}" fill="#FFF8E6"/>` : ''}<text class="plabel" y="${25 * k}" text-anchor="middle" font-size="${15 * k}" font-family="Andika, sans-serif" font-weight="700" fill="#14264A" stroke="#F6EACB" stroke-width="${4 * k}" paint-order="stroke" stroke-linejoin="round">${ctx.esc(name.replace(/^the /, '').replace(', Europe side', ''))}</text></g>`);
    }
    layer = document.createElement('div');
    layer.className = 'route-layer';
    inner.append(layer);
    layer.innerHTML = `<div class="stella-pin">${stella('idle')}</div>`;
    cam = null;
    draw();
  }

  /** Where a perch is on the page under a given camera (the camera in flight, or the one it is flying to). */
  const pageUnder = (id, c) => { const r = play.boardEl.getBoundingClientRect(); const rr = svg.getBoundingClientRect(); const sc = Math.min(rr.width / c[2], rr.height / c[3]); const ox = rr.left + (rr.width - c[2] * sc) / 2; const oy = rr.top + (rr.height - c[3] * sc) / 2; return [ox + (pos[id][0] - c[0]) * sc, oy + (pos[id][1] - c[1]) * sc]; };
  const page = (id) => { const pt = svg.createSVGPoint(); pt.x = pos[id][0]; pt.y = pos[id][1]; const q = pt.matrixTransform(svg.getScreenCTM()); return [q.x, q.y]; };
  const endOf = (kid) => (chains[kid].length ? chains[kid][chains[kid].length - 1] : p.start);

  /** The perches she can try from where Stella stands: every neighbour, sea shortcuts included (the sea ones will say no). */
  const near = (id) => {
    const out = new Set(graph.adj.get(id) || []);
    for (const [a, b] of p.sea) { if (a === id) out.add(b); if (b === id) out.add(a); }
    return out;
  };
  function draw() {
    const k = 1;
    // only the perches she can try next are big and named; the rest shrink to dots so the map reads
    const here = endOf(sel);
    const tryable = near(here);
    if (chains[sel].length) tryable.add(here);
    svg.querySelectorAll('.rperch').forEach((g) => {
      const id = g.dataset.id;
      const goal = p.goals.some((x) => x.node === id);
      const big = tryable.has(id) || goal || id === p.start || chains.fatou.includes(id) || chains.neema.includes(id);
      const [x, y] = pos[id];
      g.dataset.f = String(tryable.has(id) ? 1.3 : big ? 1 : 0.42);
      g.classList.toggle('near', tryable.has(id));
      g.classList.toggle('far', !big);
    });
    const trail = svg.querySelector('.trail');
    trail.innerHTML = '';
    p.goals.forEach((g) => {
      const seq = [p.start, ...chains[g.kid]];
      if (seq.length < 2) return;
      const on = g.kid === sel;
      trail.insertAdjacentHTML('beforeend', `<path d="M${seq.map((n) => pos[n].join(' ')).join(' L')}" fill="none" stroke="${on ? '#F4B731' : '#C98F2D'}" stroke-opacity="${on ? 1 : 0.45}" stroke-width="${5 * k}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${on ? '' : `${3 * k} ${8 * k}`}"/><path d="M${seq.map((n) => pos[n].join(' ')).join(' L')}" fill="none" stroke="#14264A" stroke-width="${1.4 * k}" stroke-opacity="0.5" stroke-linecap="round" stroke-linejoin="round" transform="translate(${1.5 * k} ${2 * k})"/>`);
    });
    renderPanel();
    moveCam(cameraFor(here, tryable), true);
  }

  /** The camera: a window on the map around where Stella stands and the perches she can try, never smaller than about 28 degrees wide. */
  function cameraFor(here, tryable) {
    const r = play.boardEl.getBoundingClientRect();
    const aspect = (r.width || 640) / (r.height || 440);
    const ids = [here, ...tryable];
    const xs = ids.map((i) => pos[i][0]); const ys = ids.map((i) => pos[i][1]);
    let w = Math.max(...xs) - Math.min(...xs); let h = Math.max(...ys) - Math.min(...ys);
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2; const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    w = Math.max(w * 1.5 + 24, unitsPerDeg * (r.width < 420 ? 20 : 28), (h * 1.5 + 24) * aspect);
    w = Math.min(w, full[2]);
    h = w / aspect;
    let x = cx - w / 2; let y = cy - h / 2;
    x = Math.max(full[0], Math.min(full[0] + full[2] - w, x));
    y = Math.max(full[1], Math.min(full[1] + full[3] - h, y));
    return [x, y, w, h];
  }
  function moveCam(target, animate) {
    cancelAnimationFrame(camAnim);
    camGoal = target;
    const from = cam || target;
    const t0 = performance.now();
    const dur = animate && cam && !ctx.reduce ? 520 : 0;
    const frameAt = (t) => {
      const e = dur ? Math.min(1, (t - t0) / dur) : 1;
      const k = e < 0.5 ? 2 * e * e : 1 - ((-2 * e + 2) ** 2) / 2;
      cam = from.map((v, i) => v + (target[i] - v) * k);
      applyCam();
      if (e < 1) camAnim = requestAnimationFrame(frameAt); else settlePerchLabels();
    };
    frameAt(t0);
  }
  /**
   * The named perches in view each take a free spot for their name (below the perch if it is free, else beside or above it), so on a small
   * board two close countries (Germany, Czechia, Slovakia) never write over each other, over another perch, or over Stella.
   */
  function settlePerchLabels() {
    if (!svg || !cam) return;
    const br = play.boardEl.getBoundingClientRect();
    const rows = [...svg.querySelectorAll('.rperch')].map((g) => {
      const t = g.querySelector('.plabel');
      const cr = g.querySelector('circle').getBoundingClientRect();
      return { g, t, cx: cr.left + cr.width / 2, cy: cr.top + cr.height / 2, r: cr.width / 2 + 1, f: Number(g.dataset.f || 1), on: !g.classList.contains('far') };
    });
    for (const o of rows) { if (o.t.dataset.y0 === undefined) o.t.dataset.y0 = o.t.getAttribute('y'); o.t.setAttribute('x', '0'); o.t.setAttribute('y', o.t.dataset.y0); }
    for (const o of rows) { const q = o.t.getBoundingClientRect(); o.w = o.on ? q.width + 4 : 0; o.h = o.on ? q.height : 0; o.top = q.top - o.cy; }
    const pin = layer.querySelector('.stella-pin');
    const keepout = [];
    if (pin) { const q = pin.getBoundingClientRect(); keepout.push(box(q.left, q.top, q.width, q.height)); }
    layer.querySelectorAll('.goalpin .gp-face, .goalpin .gp-name').forEach((e) => { const q = e.getBoundingClientRect(); keepout.push(box(q.left - 2, q.top - 2, q.width + 4, q.height + 4)); });
    const spots = placeLabels(rows.map((o) => ({ px: o.cx, py: o.cy, r: o.r, w: o.w, h: o.h })), { bounds: box(br.left + 2, br.top + 2, br.width - 4, br.height - 4), keepout, rings: 1 });
    rows.forEach((o, i) => {
      if (!o.on) return;
      const sp = spots[i];
      o.t.setAttribute('x', String((sp.dx + o.w / 2) / o.f));
      o.t.setAttribute('y', String(Number(o.t.dataset.y0) + (sp.dy - o.top) / o.f));
    });
  }

  /** Everything that depends on the camera: the viewBox, perch sizes, Stella's pin and the pins for goals out of view. */
  function applyCam() {
    if (!svg || !cam) return;
    svg.setAttribute('viewBox', cam.join(' '));
    const r = play.boardEl.getBoundingClientRect();
    scale = (r.width || 640) / cam[2];
    const kz = 1 / scale;
    svg.querySelectorAll('.rperch').forEach((g) => { const [x, y] = pos[g.dataset.id]; g.setAttribute('transform', `translate(${x} ${y}) scale(${kz * Number(g.dataset.f || 1)})`); });
    const pin = layer.querySelector('.stella-pin');
    const [x, y] = page(endOf(sel));
    const h = Math.max(78, Math.min(96, r.height * 0.22));
    Object.assign(pin.style, { left: `${x - r.left - h * 0.3}px`, top: `${y - r.top - h * 0.92}px`, width: `${h * 0.885}px`, height: `${h}px` });
    // a goal that is off the picture shows as a flag pinned to the edge, pointing the way
    layer.querySelectorAll('.goalpin').forEach((e) => e.remove());
    for (const gl of p.goals) {
      const [gx, gy] = page(gl.node);
      const m = 34;
      const inside = gx > r.left + m && gx < r.right - m && gy > r.top + m && gy < r.bottom - m;
      if (inside) continue;
      const px = Math.max(r.left + m, Math.min(r.right - m, gx)); const py = Math.max(r.top + m, Math.min(r.bottom - m, gy));
      const ang = Math.atan2(gy - py, gx - px);
      const left = px - r.left < (r.width / 2);
      const cx = Math.cos(ang) * 40; const cy = Math.sin(ang) * 40;
      layer.insertAdjacentHTML('beforeend', `<div class="goalpin ${gl.kid === sel ? 'on' : ''}" style="left:${px - r.left}px;top:${py - r.top}px"><span class="gp-face">${portrait(KIDS[gl.kid].look)}</span><span class="gp-arrow" style="left:${cx - 9}px;top:${cy - 9}px;transform:rotate(${(ang * 180) / Math.PI}deg)"></span><span class="gp-name ${left ? 'r' : 'l'}">${ctx.esc(p.nodes[gl.node][0].replace(', by the sea', ''))}</span></div>`);
    }
  }

  function renderPanel() {
    const box = play.panelEl;
    box.innerHTML = `<div class="goals">${p.goals.map((g) => `<button type="button" class="goal ${g.kid === sel ? 'sel' : ''} ${doneGoal(g.kid) ? 'done' : ''}" data-id="goal.${g.kid}" aria-label="Letter for ${KIDS[g.kid].name}"><span class="stamp">${portrait(KIDS[g.kid].look)}</span><span class="gn">${ctx.esc(KIDS[g.kid].name)}</span><span class="gs">${ctx.esc(p.nodes[g.node][0])}</span></button>`).join('')}</div>`;
    if (!play.rail.querySelector('.rulecard')) play.rail.insertAdjacentHTML('afterbegin', `<div class="cardtag rulecard"><span class="ct-text">${ctx.esc(p.rule)}</span></div>`);
    box.querySelectorAll('.goal').forEach((b, i) => ctx.bind(b, () => { sel = p.goals[i].kid; draw(); play.changed(); }));
  }

  function hop(id) {
    const r = step(graph, chains[sel], p.start, id);
    if (r === 'hop') {
      chains[sel].push(id);
      ctx.sfx.seat();
      play.pose('idle', 'glad', 700);
      ctx.speakText(p.nodes[id][0]);
      draw();
      play.changed();
      if (doneGoal(sel)) { ctx.sfx.tick(); play.say(`${KIDS[sel].name} is in sight.`, { speak: true }); const other = p.goals.find((g) => !doneGoal(g.kid)); if (other) sel = other.kid; draw(); }
      if (allDone()) play.solved({ line: 'Both roads are open.' });
    } else if (r === 'back') { chains[sel].pop(); ctx.sfx.pluck(); draw(); play.changed(); }
    else if (r === 'sea') {
      ctx.sfx.aside();
      play.pose(null, 'droop', 1600);
      if (!seaSaid) { seaSaid = true; play.say(NOTES.sea); } else ctx.speakText('');
    } else ctx.speakText(p.nodes[id][0]);
  }

  function nearestPerch(cx, cy) {
    let best = null; let bd = 60;
    const cand = near(endOf(sel));
    if (chains[sel].length) cand.add(endOf(sel));
    for (const id of Object.keys(p.nodes)) {
      if (!cand.has(id)) continue;
      // under the camera as it is now, or the one it is flying to: a tap right after a hop still finds its perch
      const [x, y] = page(id); const d = Math.min(Math.hypot(x - cx, y - cy), camGoal ? Math.hypot(...pageUnder(id, camGoal).map((v, i) => v - [cx, cy][i])) : 1e9);
      if (d < bd) { bd = d; best = id; } }
    return best;
  }

  loadAtlas().then((a) => {
    atlas = a;
    build();
    svg.addEventListener('pointerdown', (e) => { e.preventDefault(); const id = nearestPerch(e.clientX, e.clientY); if (id) hop(id); });
    if (allDone()) play.solved({});
  }).catch(() => {});

  const nextPerch = (kid) => { const sol = p.solution[kid]; const i = chains[kid].length; const ok = chains[kid].every((n, j) => n === sol[j + 1]); return ok ? sol[i + 1] : null; };
  return {
    serialise: () => ({ chains: JSON.parse(JSON.stringify(chains)), sel }),
    relayout() { if (atlas) { build(); } },
    hint(level) {
      if (!atlas) return null;
      const g = p.goals.find((x) => !doneGoal(x.kid)) || p.goals[0];
      if (sel !== g.kid) sel = g.kid;
      let nx = nextPerch(sel);
      if (!nx) { chains[sel] = []; nx = p.solution[sel][1]; }
      return {
        line: level === 1 ? HINT.look : level === 2 ? HINT.route : HINT.show,
        act: () => {
          const el = svg.querySelector(`.rperch[data-id="${nx}"]`); el?.classList.add('wiggle'); setTimeout(() => el?.classList.remove('wiggle'), 2600);
          if (level === 2) svg.querySelectorAll('.land').forEach((l) => l.classList.add('bright'));
          if (level >= 3) hop(nx);
          draw();
        },
      };
    },
    undo() { const c = chains[sel]; if (c.length) { c.pop(); ctx.sfx.pluck(); draw(); play.changed(); } },
    firstDoor: () => ({ place: KIDS[p.goals[0].kid].place, kid: p.goals[0].kid, short: false }),
    onPost() {},
    testState: () => ({ placed: JSON.parse(JSON.stringify(chains)), seated: [...chains[sel]] }),
    testRects: () => ({ goals: Object.fromEntries(p.goals.map((g) => [g.kid, ctx.rect(play.panelEl.querySelector(`[data-id="goal.${g.kid}"]`))])) }),
    solution() {
      if (!svg) return [];
      const g = p.goals.find((x) => !doneGoal(x.kid));
      if (!g) return [];
      if (sel !== g.kid) { const r = ctx.rect(play.panelEl.querySelector(`[data-id="goal.${g.kid}"]`)); return [{ tap: [r.cx, r.cy] }]; }
      let nx = nextPerch(g.kid);
      if (!nx) return [{ tap: (() => { const r = ctx.rect(document.querySelector('[data-id=undo]')); return [r.cx, r.cy]; })() }];
      const [x, y] = camGoal ? pageUnder(nx, camGoal) : page(nx);
      return [{ tap: [x, y] }];
    },
    longest: () => ({ rule: p.rule.length }),
    destroy() {},
  };
}

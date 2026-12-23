import { buildGraph, step, complete } from '../../logic/route.js';
import { project, km } from '../../logic/geo.js';
import { regionFrame } from '../../logic/placing.js';
import { loadAtlas } from '../../logic/atlas.js';
import { KIDS } from '../../content/puzzles.js';
import { NOTES, HINT, WORDS } from '../../content/story.js';
import { portrait } from '../../art/characters.js';
import { stella } from '../../art/characters.js';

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
    frame = regionFrame([box], atlas.continents.vb, { aspect, pad: 0.14 });
    scale = (r.width || 640) / frame[2];
    const k = 1 / scale;
    svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'map');
    svg.setAttribute('viewBox', frame.join(' '));
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'A map of Europe and Africa with perches for Stella');
    const [fx, fy, fw, fh] = frame;
    let land = '';
    for (const id of ['europe', 'africa', 'asia']) land += `<path d="${atlas.continents.shapes[id].d}" fill="#E9DDBA" stroke="#14264A" stroke-width="${1.2 * k}" stroke-linejoin="round"/>`;
    svg.innerHTML = `<rect x="${fx - 300}" y="${fy - 300}" width="${fw + 600}" height="${fh + 600}" fill="#BBD9DD"/><g>${land}</g><g class="links"></g><g class="trail"></g><g class="perches"></g>`;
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
    draw();
  }

  const page = (id) => { const pt = svg.createSVGPoint(); pt.x = pos[id][0]; pt.y = pos[id][1]; const q = pt.matrixTransform(svg.getScreenCTM()); return [q.x, q.y]; };
  const endOf = (kid) => (chains[kid].length ? chains[kid][chains[kid].length - 1] : p.start);

  /** The perches she can try from where Stella stands: every neighbour, sea shortcuts included (the sea ones will say no). */
  const near = (id) => {
    const out = new Set(graph.adj.get(id) || []);
    for (const [a, b] of p.sea) { if (a === id) out.add(b); if (b === id) out.add(a); }
    return out;
  };
  function draw() {
    const k = 1 / scale;
    // only the perches she can try next are big and named; the rest shrink to dots so the map reads
    const here = endOf(sel);
    const tryable = near(here);
    if (chains[sel].length) tryable.add(here);
    svg.querySelectorAll('.rperch').forEach((g) => {
      const id = g.dataset.id;
      const goal = p.goals.some((x) => x.node === id);
      const big = tryable.has(id) || goal || id === p.start || chains.fatou.includes(id) || chains.neema.includes(id);
      const [x, y] = pos[id];
      g.setAttribute('transform', `translate(${x} ${y}) scale(${tryable.has(id) ? 1.25 : big ? 1 : 0.42})`);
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
    const pin = layer.querySelector('.stella-pin');
    const [x, y] = page(endOf(sel));
    const r = play.boardEl.getBoundingClientRect();
    const h = Math.max(78, Math.min(96, r.height * 0.22));
    Object.assign(pin.style, { left: `${x - r.left - h * 0.3}px`, top: `${y - r.top - h * 0.92}px`, width: `${h * 0.885}px`, height: `${h}px` });
    renderPanel();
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
      if (!cand.has(id)) continue; const [x, y] = page(id); const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = id; } }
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
      const [x, y] = page(nx);
      return [{ tap: [x, y] }];
    },
    longest: () => ({ rule: p.rule.length }),
    destroy() {},
  };
}

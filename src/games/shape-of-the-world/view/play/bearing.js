import { holds, solutions, dirVec, ruleText } from '../../logic/bearing.js';
import { MAP_ICON, NAME } from '../../art/icons-map.js';
import { HINT, WORDS } from '../../content/story.js';
import { ticket } from '../../art/ui.js';

const INK = { school: '#E5472B', well: '#1D8F94', house: '#274BA0', mill: '#9AAE35', bakery: '#D13F7A', chapel: '#7A4FD0', pen: '#F57C1F', market: '#14264A', bridge: '#14264A' };
const W = { N: 'north', E: 'east', S: 'south', W: 'west' };

/** The village map: stickers into cells, compass sentences judged in map directions (design 3.4). */
export function createBearing(ctx, play, saved) {
  const p = play.puzzle;
  const { hand } = play;
  const g = p.grid;
  const at = { ...(saved?.at || {}) }; // item -> [c, r]
  const fixed = p.fixed;
  const cells = [];
  let tickAt = 0;
  let errTimer = 0;
  let stencilFor = null;
  let roseSaid = false;
  const stickers = new Map();
  const cellKey = (c) => c.join();
  const occupant = (c) => Object.keys(at).find((k) => cellKey(at[k]) === cellKey(c)) || Object.keys(fixed).find((k) => cellKey(fixed[k]) === cellKey(c));
  const pos = (k) => at[k] || fixed[k] || null;
  const world = () => ({ ...fixed, ...at });
  const status = (rule) => {
    const w = world();
    const placedAll = [rule.a, rule.b].every((k) => !k || w[k]);
    if (!placedAll) return 'faint';
    return holds(rule, w, g) ? 'true' : 'open';
  };
  const allPlaced = () => p.items.every((k) => at[k]);
  const solved = () => allPlaced() && p.rules.every((r) => status(r) === 'true');

  const boardEl = play.boardEl;
  boardEl.innerHTML = `<div class="bgrid"></div><svg class="barrows" aria-hidden="true"></svg><div class="rose" aria-hidden="true"></div><div class="stencil" aria-hidden="true"></div><div class="smoke" aria-hidden="true"></div>`;
  const grid = boardEl.querySelector('.bgrid');
  const arrows = boardEl.querySelector('.barrows');
  const rose = boardEl.querySelector('.rose');
  const stencil = boardEl.querySelector('.stencil');
  grid.style.setProperty('--cols', g.cols);
  grid.style.setProperty('--rows', g.rows);
  for (let r = 0; r < g.rows; r += 1) for (let c = 0; c < g.cols; c += 1) {
    const cell = document.createElement('div');
    cell.className = 'bcell';
    cell.dataset.c = `${c},${r}`;
    cell.style.gridColumn = c + 1;
    cell.style.gridRow = r + 1;
    cell.style.setProperty('--tone', (c + r) % 2 ? '#EEDFB5' : '#F6EACB');
    grid.append(cell);
    cells.push({ c, r, el: cell });
  }
  // the compass rose points at north on the map
  const rot = { up: 0, right: 90, down: 180, left: -90 }[g.north];
  rose.innerHTML = `<svg viewBox="0 0 120 120" aria-label="Compass rose"><g transform="rotate(${rot} 60 60)"><path d="M60 8 L72 60 L60 112 L48 60 Z" fill="#14264A"/><path d="M8 60 L60 48 L112 60 L60 72 Z" fill="#F4B731" stroke="#14264A" stroke-width="2"/><path d="M60 8 L72 60 L60 60 Z" fill="#E5472B"/><circle cx="60" cy="60" r="7" fill="#FFF8E6" stroke="#14264A" stroke-width="2"/><text x="60" y="34" text-anchor="middle" font-family="League Gothic" font-size="36" fill="#FFF8E6" stroke="#14264A" stroke-width="5" paint-order="stroke" transform="rotate(${-rot} 60 28)">N</text></g></svg>`;

  const badge = (k, fixedItem = false) => {
    const b = document.createElement('div');
    b.className = `badge ${fixedItem ? 'fixed' : 'sticker'}`;
    b.dataset.id = k;
    b.setAttribute('role', fixedItem ? 'img' : 'button');
    b.setAttribute('aria-label', `${NAME[k]}${fixedItem ? '' : ' sticker'}`);
    b.style.setProperty('--ink', INK[k] || '#14264A');
    b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${MAP_ICON[k] || ''}</svg><span class="bn">${NAME[k]}</span>`;
    return b;
  };

  function sizeOf() { const r = grid.getBoundingClientRect(); const s = ctx.stage.getBoundingClientRect(); const cw = r.width / g.cols; const ch = r.height / g.rows; return { cw, ch, left: r.left - s.left, top: r.top - s.top }; }
  const cellAtStage = (x, y) => {
    const { cw, ch, left, top } = sizeOf();
    const c = Math.floor((x - left) / cw);
    const r = Math.floor((y - top) / ch);
    const slop = 0.14;
    const fx = (x - left) / cw - c;
    const fy = (y - top) / ch - r;
    if (c < -0.2 || r < -0.2 || c > g.cols - 0.8 || r > g.rows - 0.8) return null;
    return [Math.max(0, Math.min(g.cols - 1, c)), Math.max(0, Math.min(g.rows - 1, r))].map((v) => v) && [Math.max(0, Math.min(g.cols - 1, c)), Math.max(0, Math.min(g.rows - 1, r))];
  };

  function renderAll() {
    play.rail.innerHTML = '';
    for (const cell of cells) cell.el.innerHTML = '';
    for (const k of Object.keys(fixed)) cellAt(fixed[k]).append(badge(k, true));
    stickers.clear();
    for (const k of p.items) {
      const b = badge(k);
      stickers.set(k, b);
      if (at[k]) cellAt(at[k]).append(b); else play.rail.append(b);
      hand.movable(b, k, {
        size: () => { const { cw, ch } = sizeOf(); const s = Math.min(cw, ch) * 0.8; return [s, s]; },
        ghost: () => b.cloneNode(true),
        pick: () => { arrows.innerHTML = ''; },
        drop: (x, y, info) => drop(k, x, y, info),
        cancel: () => renderAll(),
      });
    }
    paintRules();
    paintArrows();
  }
  const cellAt = (c) => cells.find((x) => x.c === c[0] && x.r === c[1]).el;

  function drop(k, x, y, info) {
    const cell = cellAtStage(info.cx ?? x, info.cy ?? y) || cellAtStage(x, y);
    if (!cell || fixedAt(cell)) { if (at[k]) { delete at[k]; } renderAll(); play.changed(); ctx.sfx.pluck(); return; }
    const occ = Object.keys(at).find((o) => o !== k && cellKey(at[o]) === cellKey(cell));
    const from = at[k] ? [...at[k]] : null;
    at[k] = cell;
    if (occ) { if (from) at[occ] = from; else delete at[occ]; }
    ctx.sfx.seat();
    after();
  }
  const fixedAt = (c) => Object.keys(fixed).some((k) => cellKey(fixed[k]) === cellKey(c));

  function after() {
    renderAll();
    play.changed();
    clearTimeout(errTimer);
    errTimer = setTimeout(paintArrows, 2000);
    if (solved()) {
      smokeUp();
      boardEl.querySelector('.smoke').classList.add('on');
      play.solved({ line: `${W.N.length ? 'The house is the door.' : ''}` });
      play.pose('glad', 'glad', 3000);
    }
    for (const r of p.rules) if (status(r) === 'true' && !r._ticked) { r._ticked = true; ctx.sfx.tick(); }
    for (const r of p.rules) if (status(r) !== 'true') r._ticked = false;
  }

  function paintRules() {
    const box = play.panelEl;
    box.innerHTML = `<ul class="rules">${p.rules.map((r, i) => `<li><button type="button" class="rule ${status(r)}" data-id="rule.${i}" aria-label="${ctx.esc(ruleText(r))}${status(r) === 'true' ? ', true' : ''}"><i class="ring"></i><span>${ctx.esc(ruleText(r))}</span></button></li>`).join('')}</ul>`;
    box.querySelectorAll('.rule').forEach((b, i) => ctx.bind(b, () => { ctx.speakText(ruleText(p.rules[i])); toggleStencil(i); }));
  }

  function possibleCells(rule, who) {
    const w = world();
    const other = who === rule.a ? rule.b : rule.a;
    if (!other || !w[other]) return [];
    const out = [];
    for (let r = 0; r < g.rows; r += 1) for (let c = 0; c < g.cols; c += 1) {
      const test = { ...w, [who]: [c, r] };
      if (Object.keys(w).some((k) => k !== who && cellKey(w[k]) === `${c},${r}`)) continue;
      if (holds(rule, test, g) === true) out.push([c, r]);
    }
    return out;
  }
  function toggleStencil(i) {
    const rule = p.rules[i];
    if (stencilFor === i) { stencilFor = null; stencil.innerHTML = ''; return; }
    stencilFor = i;
    const w = world();
    const who = !w[rule.a] ? rule.a : !w[rule.b] && rule.b ? rule.b : rule.a;
    const list = possibleCells(rule, who);
    const { cw, ch, left, top } = sizeOf();
    const r0 = boardEl.getBoundingClientRect();
    const s = ctx.stage.getBoundingClientRect();
    const g0 = grid.getBoundingClientRect();
    stencil.innerHTML = list.map(([c, r]) => `<i style="left:${g0.left - r0.left + c * cw}px;top:${g0.top - r0.top + r * ch}px;width:${cw}px;height:${ch}px"></i>`).join('');
    setTimeout(() => { if (stencilFor === i) { stencilFor = null; stencil.innerHTML = ''; } }, 5000);
  }

  function paintArrows() {
    arrows.innerHTML = '';
    const g0 = grid.getBoundingClientRect();
    const r0 = boardEl.getBoundingClientRect();
    arrows.setAttribute('viewBox', `0 0 ${r0.width} ${r0.height}`);
    const { cw, ch } = sizeOf();
    const ctr = (c) => [g0.left - r0.left + (c[0] + 0.5) * cw, g0.top - r0.top + (c[1] + 0.5) * ch];
    for (const rule of p.rules) {
      if (status(rule) !== 'open') continue;
      const A = pos(rule.a);
      const B = pos(rule.b);
      let from = ctr(B);
      let to;
      let letter = '';
      if (['N', 'E', 'S', 'W'].includes(rule.r)) {
        const v = dirVec(rule.r, g.north);
        to = [from[0] + v[0] * cw * 0.9, from[1] + v[1] * ch * 0.9];
        letter = rule.r;
      } else { from = ctr(A); to = ctr(B); }
      const dx = to[0] - from[0];
      const dy = to[1] - from[1];
      const L = Math.hypot(dx, dy) || 1;
      const ux = dx / L;
      const uy = dy / L;
      arrows.insertAdjacentHTML('beforeend', `<g><path d="M${from[0] + ux * cw * 0.3} ${from[1] + uy * ch * 0.3} L${to[0]} ${to[1]}" stroke="#E5472B" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round" fill="none"/><path d="M${to[0]} ${to[1]} l${-ux * 16 - uy * 10} ${-uy * 16 + ux * 10} l${uy * 20} ${-ux * 20} Z" fill="#E5472B"/>${letter ? `<text x="${to[0] + ux * 14}" y="${to[1] + uy * 14 + 8}" text-anchor="middle" font-family="League Gothic" font-size="26" fill="#14264A">${letter}</text>` : ''}</g>`);
    }
  }

  /**
   * The village is printed as a flat-colour map under the squares: furrowed fields in two inks, a river that runs through the
   * bridge's square (or across the map when there is no bridge) and a dashed road crossing it. The squares keep their thin grid.
   */
  function paintGround(gw, gh, cell) {
    if (!(gw > 20 && gh > 20 && cell > 10)) return;
    let svg = grid.querySelector('.bground');
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'bground'); svg.setAttribute('aria-hidden', 'true'); grid.prepend(svg); }
    svg.setAttribute('viewBox', `0 0 ${gw} ${gh}`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.width = '100%'; svg.style.height = '100%';
    let body = '';
    for (const c of cells) {
      const x = c.c * cell; const y = c.r * cell;
      const olive = (c.c + c.r) % 2 === 0;
      body += `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" fill="${olive ? '#CFD97A' : '#F0CF73'}"/>`;
      const n = 6;
      for (let i = 1; i < n; i += 1) body += `<path d="M${x + (i * cell) / n} ${y + 3} V${y + cell - 3}" stroke="${olive ? '#A9B84E' : '#D9B04A'}" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>`;
    }
    const bridge = fixed.bridge;
    const rx = bridge ? (bridge[0] + 0.5) * cell : gw * 0.58;
    const w = cell * 0.34;
    const riv = `M${rx - cell * 0.35} 0 C${rx + cell * 0.45} ${gh * 0.22} ${rx - cell * 0.45} ${gh * 0.5} ${rx + cell * 0.1} ${gh * 0.72} S${rx - cell * 0.1} ${gh * 0.95} ${rx} ${gh}`;
    body += `<path d="${riv}" fill="none" stroke="#14264A" stroke-width="${w + 8}" stroke-linecap="round" opacity="0.35"/><path d="${riv}" fill="none" stroke="#F6EACB" stroke-width="${w + 5}" stroke-linecap="round"/><path d="${riv}" fill="none" stroke="#5BB4DC" stroke-width="${w}" stroke-linecap="round"/><path d="${riv}" fill="none" stroke="#FFF8E6" stroke-width="2.4" stroke-dasharray="6 14" stroke-linecap="round" opacity="0.8"/>`;
    const ry = (bridge ? bridge[1] + 0.5 : g.rows * 0.5) * cell;
    body += `<path d="M0 ${ry} H${gw}" stroke="#14264A" stroke-width="${cell * 0.16 + 4}" opacity="0.3"/><path d="M0 ${ry} H${gw}" stroke="#F6EACB" stroke-width="${cell * 0.16}"/><path d="M0 ${ry} H${gw}" stroke="#B3481F" stroke-width="3" stroke-dasharray="10 12"/>`;
    // the thin printed grid of the squares
    for (let i = 1; i < g.cols; i += 1) body += `<path d="M${i * cell} 0 V${gh}" stroke="#14264A" stroke-width="2.4" opacity="0.5"/>`;
    for (let i = 1; i < g.rows; i += 1) body += `<path d="M0 ${i * cell} H${gw}" stroke="#14264A" stroke-width="2.4" opacity="0.5"/>`;
    svg.innerHTML = body;
  }
  function layoutBoard() {
    const r = boardEl.getBoundingClientRect();
    const pad = 12;
    // the compass rose has its own gutter on the right, so it never lies over the grid and its N is always readable
    const rs = Math.max(r.width < 420 ? 84 : 120, Math.min(150, r.height * 0.42));
    const gutter = rs + pad;
    const cellSize = Math.min((r.width - pad * 2 - gutter) / g.cols, (r.height - pad * 2) / g.rows);
    const gw = cellSize * g.cols;
    const gh = cellSize * g.rows;
    const free = r.width - gutter;
    Object.assign(grid.style, { left: `${Math.max(pad, (free - gw) / 2)}px`, top: `${(r.height - gh) / 2}px`, width: `${gw}px`, height: `${gh}px` });
    Object.assign(rose.style, { width: `${rs}px`, height: `${rs}px`, right: `${Math.max(6, (gutter - rs) / 2)}px`, top: `${Math.max(8, (r.height - rs) / 2 - r.height * 0.12)}px` });
    boardEl.style.setProperty('--cell', `${cellSize}px`);
    paintGround(gw, gh, cellSize);
    paintArrows();
  }

  /** The chimney smoke rises from the house sticker's roof wherever the house stands. */
  const smokeUp = () => {
    const sm = boardEl.querySelector('.smoke');
    const h = boardEl.querySelector('.badge[data-id=house]');
    if (!sm || !h) return;
    const b = boardEl.getBoundingClientRect();
    const r = h.getBoundingClientRect();
    sm.style.setProperty('--sx', `${r.left - b.left + r.width * 0.58}px`);
    sm.style.setProperty('--sy', `${Math.max(4, r.top - b.top - 86)}px`);
  };
  const undoStack = [];
  renderAll();
  layoutBoard();
  if (g.north !== 'up' && !saved) ctx.later(() => { play.say('Look at the rose. North points this way.'); rose.classList.add('pulse'); setTimeout(() => rose.classList.remove('pulse'), 3000); roseSaid = true; }, 2000);
  if (solved()) { smokeUp(); boardEl.querySelector('.smoke').classList.add('on'); play.solved({}); }

  const nextHint = () => {
    const open = p.rules.find((r) => status(r) !== 'true');
    return open;
  };
  const target = (k) => { const w = world(); const sol = p.solution; const taken = new Set(Object.values(w).map(cellKey)); let cell = sol[k]; if (cell && !taken.has(cellKey(cell))) return cell; for (const c of cells) { const cc = [c.c, c.r]; if (taken.has(cellKey(cc))) continue; const test = { ...w, [k]: cc }; if (p.rules.every((r) => holds(r, test, g) !== false)) return cc; } return cell; };

  return {
    serialise: () => ({ at: JSON.parse(JSON.stringify(at)) }),
    relayout() { layoutBoard(); renderAll(); smokeUp(); },
    hint(level) {
      const rule = nextHint();
      if (!rule) return null;
      const key = p.items.find((k) => !at[k]) || rule.a;
      return {
        line: level === 1 ? HINT.look : level === 2 ? ruleText(rule) : HINT.show,
        act: () => {
          const els = [rule.a, rule.b].map((k) => stickers.get(k) || boardEl.querySelector(`.badge.fixed[data-id=${k}]`)).filter(Boolean);
          els.forEach((e) => { e.classList.add('pulse'); setTimeout(() => e.classList.remove('pulse'), 2800); });
          if (level === 2) toggleStencil(p.rules.indexOf(rule));
          if (level >= 3) { const k = p.items.find((x) => !at[x]) || rule.a; const cell = target(k); at[k] = cell; after(); }
        },
      };
    },
    undo() { const last = [...p.items].reverse().find((k) => at[k]); if (last) { delete at[last]; ctx.sfx.pluck(); renderAll(); play.changed(); } },
    firstDoor: () => ({ place: 'PE' }),
    onPost() {},
    testState: () => ({ seated: Object.keys(at), placed: JSON.parse(JSON.stringify(at)) }),
    testRects: () => ({ rules: p.rules.map((_, i) => ctx.rect(play.panelEl.querySelector(`[data-id="rule.${i}"]`))) }),
    solution() {
      const w = world();
      const out = [];
      // place stickers in an order that never breaks a sentence: use the stored layout, falling back to a free cell
      const sol = p.solution;
      const { cw, ch, left, top } = sizeOf();
      const g0 = grid.getBoundingClientRect();
      const toPage = (c) => [g0.left + (c[0] + 0.5) * cw, g0.top + (c[1] + 0.5) * ch];
      for (const k of p.items) {
        if (at[k] && cellKey(at[k]) === cellKey(sol[k])) continue;
        const el = stickers.get(k);
        const r = ctx.rect(el);
        const [tx, ty] = toPage(sol[k]);
        const s = Math.min(cw, ch) * 0.8;
        out.push({ drag: [[r.cx, r.cy], [tx, ty + hand.liftFor(s)]] });
        break;
      }
      return out;
    },
    longest: () => ({ rule: Math.max(...p.rules.map((r) => ruleText(r).length)) }),
    destroy() { clearTimeout(errTimer); },
  };
}

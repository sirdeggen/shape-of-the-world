// The acceptance gate plays through this: real pointer input, state read from window.__sparkleTest.
// play({ page, shot, reload, assert, tap, drag }) returns { solved, continued, reset }.
export async function play({ page, shot, reload, assert, tap, drag }) {
  const T = (fn, ...a) => page.evaluate(([f, x]) => window.__sparkleTest[f](...x), [fn, a]);
  const pick = (r, path) => path.reduce((o, k) => o?.[k], r);
  const at = async (path) => { const r = pick(await T('rects'), path); assert(r, `no ${path.join('.')} on ${(await T('state')).screen}`); return [r.cx, r.cy]; };
  const until = async (fn, msg, ms = 8000) => { const t = Date.now(); for (;;) { if (await fn()) return; assert(Date.now() - t < ms, msg); await page.waitForTimeout(120); } };
  const press = async (path, wait = 350) => { await tap(...(await at(path))); await page.waitForTimeout(wait); };
  const screen = async (name) => { await until(async () => (await T('state')).screen === name, `did not reach ${name}`); await page.waitForTimeout(400); };
  const solve = async () => {
    for (let guard = 0; guard < 30; guard += 1) {
      const steps = await T('solution');
      if (!steps.length) break;
      const s = steps[0];
      if (s.drag) await drag(...s.drag[0], ...s.drag[1]); else await tap(...s.tap);
      await page.waitForTimeout(300);
    }
  };
  const finishDoor = async () => {
    await until(async () => (await T('state')).screen === 'flight' || (await T('state')).screen === 'door', 'no flight');
    if ((await T('state')).screen === 'flight') { await press(['skip']); }
    await screen('door');
    await page.waitForTimeout(400);
    const st = await T('state');
    await press(['hello', st.door.trueIndex], 400);
    await until(async () => !!pick(await T('rects'), ['ask', 'home'])?.w, 'no ask step');
    await press(['ask', 'home']);
    await press(['wave']);
    await page.waitForTimeout(2800);
  };
  /** Nothing that is read may be cut: every card, letter line and caption must fit its box, and Stella's line must stay off the board. */
  const noClip = async (where) => {
    const r = await page.evaluate(() => {
      const bad = [];
      for (const e of document.querySelectorAll('.cardtag, .cardtag .ct-text, .l-lines p, .postcard p, .rulecard, .rest-poster .rp-line, .env .env-t')) {
        const q = e.getBoundingClientRect();
        if (!q.width || getComputedStyle(e).visibility === 'hidden') continue;
        if (e.scrollHeight > e.clientHeight + 8 || e.scrollWidth > e.clientWidth + 2) bad.push(`${e.className} ${e.textContent.trim().slice(0, 30)}`);
      }
      const b = document.querySelector('.bubble:not([hidden])');
      const board = document.querySelector('.board .inner');
      if (b && board) { const x = b.getBoundingClientRect(); const y = board.getBoundingClientRect(); if (x.left < y.right && y.left < x.right && x.top < y.bottom && y.top < x.bottom) bad.push('the bubble covers the board'); }
      // ocean and continent ribbons stay inside the board and never lie on each other
      const rib = [...document.querySelectorAll('.board .ribbon-name')].map((e) => e.getBoundingClientRect()).filter((q) => q.width);
      if (board) { const y = board.getBoundingClientRect(); for (const q of rib) if (q.left < y.left - 1 || q.right > y.right + 1 || q.top < y.top - 1 || q.bottom > y.bottom + 1) bad.push('a ribbon leaves the board'); }
      for (let i = 0; i < rib.length; i += 1) for (let j = i + 1; j < rib.length; j += 1) { const a = rib[i]; const c = rib[j]; if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 3 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 3) bad.push('two ribbons overlap'); }
      // the Fly and Post tickets never lie over the tray, its cards, the stops or the rule text
      for (const t of document.querySelectorAll('[data-id=fly], [data-id=post]')) {
        const a = t.getBoundingClientRect();
        if (!a.width || getComputedStyle(t.parentElement).visibility === 'hidden') continue;
        for (const o of document.querySelectorAll('.tray, .rulecard, .slot, .cardtag')) { const c = o.getBoundingClientRect(); if (c.width && Math.min(a.right, c.right) - Math.max(a.left, c.left) > 4 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 4) bad.push(`${t.dataset.id} ticket lies over ${o.className}`); }
      }
      return bad;
    });
    assert(!r.length, `clipped at ${where}: ${r.join('; ')}`);
  };
  /** The Poster Press (free play): Audrey never stands on a control, every row of the panel is whole, no label is cut, no two controls touch. */
  const pressCheck = async (tab) => {
    const bad = await page.evaluate(() => {
      const out = [];
      const view = document.querySelector('.press-view');
      if (!view) return ['the press is not on show'];
      const vis = (e) => { const q = e.getBoundingClientRect(); return q.width > 2 && q.height > 2 && getComputedStyle(e).visibility !== 'hidden' && !e.closest('[hidden]'); };
      const name = (e) => (e.getAttribute('aria-label') || e.textContent || e.className).toString().trim().replace(/\s+/g, ' ').slice(0, 22);
      const hit = (a, b, m = 3) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > m && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > m;
      const ctrls = [...view.querySelectorAll('button')].filter(vis);
      // Audrey's outline (the box of what is drawn, not of her picture)
      const fig = view.querySelector('.aud');
      let a = fig.getBoundingClientRect();
      try {
        const svg = fig.querySelector('svg'); const bb = svg.getBBox(); const vb = svg.viewBox.baseVal; const sx = a.width / vb.width; const sy = a.height / vb.height;
        a = { left: a.left + (bb.x - vb.x) * sx, top: a.top + (bb.y - vb.y) * sy, right: a.left + (bb.x + bb.width - vb.x) * sx, bottom: a.top + (bb.y + bb.height - vb.y) * sy };
      } catch { /* the box of the picture is stricter anyway */ }
      for (const c of ctrls) if (hit(a, c.getBoundingClientRect(), 4)) out.push(`Audrey stands on [${name(c)}]`);
      // the panel's rows are whole
      const pn = view.querySelector('.ppanel').getBoundingClientRect();
      for (const c of view.querySelectorAll('.ppanel .pcell, .ppanel .pword, .ppanel .pink, .ppanel .ppaper, .ppanel .pager .ticket')) {
        if (!vis(c)) continue;
        const q = c.getBoundingClientRect();
        if (q.bottom > pn.bottom - 3 || q.top < pn.top + 3 || q.left < pn.left + 3 || q.right > pn.right - 3) out.push(`[${name(c)}] is cut by the panel`);
      }
      // a label never leaves its cell
      for (const c of view.querySelectorAll('.pcell')) {
        if (!vis(c)) continue;
        const q = c.getBoundingClientRect(); const l = c.querySelector('span').getBoundingClientRect();
        if (c.scrollWidth > c.clientWidth + 1 || c.scrollHeight > c.clientHeight + 1 || l.left < q.left || l.right > q.right || l.bottom > q.bottom) out.push(`the label of [${name(c)}] is clipped`);
      }
      // no two controls touch, and every control is on the screen
      for (let i = 0; i < ctrls.length; i += 1) {
        const q = ctrls[i].getBoundingClientRect();
        if (q.left < -2 || q.top < -2 || q.right > innerWidth + 2 || q.bottom > innerHeight + 2) out.push(`[${name(ctrls[i])}] is off the screen`);
        for (let j = i + 1; j < ctrls.length; j += 1) if (!ctrls[i].contains(ctrls[j]) && !ctrls[j].contains(ctrls[i]) && hit(q, ctrls[j].getBoundingClientRect(), 4)) out.push(`[${name(ctrls[i])}] meets [${name(ctrls[j])}]`);
      }
      return [...new Set(out)];
    });
    assert(!bad.length, `Poster Press, ${tab}: ${bad.join('; ')}`);
  };
  let solved = 0;
  await shot('title');
  await press(['begin'], 600);
  await screen('intro');
  for (let i = 0; i < 4; i += 1) await press(['next'], 480);
  await screen('veranda');
  assert((await T('state')).stickers.includes('STELLA'), 'Stella label missing on arrival at the veranda');
  // the press, on every tab, before the first letter
  await press(['press'], 600); await screen('press');
  await pressCheck('shapes');
  for (const tab of ['inks', 'stamps', 'words']) { await press(['tabs', tab], 450); await pressCheck(tab); }
  await shot('press');
  await press(['back'], 500); await screen('veranda');
  await press(['letters'], 500); await screen('mailbag');
  await press(['chapters', '1'], 500); await screen('chapter');
  await press(['letters', 'p1.1'], 700); await screen('play');
  await noClip('p1.1');
  await press(['help'], 500); await noClip('p1.1 after help');
  await solve();
  await until(async () => (await T('state')).canPost, 'p1.1 not solved');
  await page.waitForTimeout(1100); // the letter folds up and the ticket settles under it
  await shot('p1.1-solved');
  await noClip('p1.1 solved');
  await press(['post'], 600); solved += 1;
  await screen('chapter');
  await press(['letters', 'p1.2'], 700); await screen('play');
  const first = (await T('solution'))[0];
  await drag(...first.drag[0], ...first.drag[1]);
  await page.waitForTimeout(500);
  assert((await T('state')).seated.length === 4, 'one piece did not seat');
  await reload();
  await press(['continue_'], 800);
  const back = await T('state');
  assert(back.puzzleId === 'p1.2' && back.seated.length === 4, `puzzle not restored: ${JSON.stringify(back.seated)}`);
  const continued = true;
  await solve();
  await until(async () => (await T('state')).canPost, 'p1.2 not solved');
  await press(['post'], 600); solved += 1;
  await shot('p1.2-done');
  await screen('chapter');
  await press(['back'], 500); await screen('mailbag');
  await press(['chapters', '2'], 500); await screen('chapter');
  await press(['letters', 'p2.1'], 700); await screen('play');
  await solve();
  await until(async () => (await T('state')).canFly, 'p2.1 not solved');
  await shot('p2.1-solved');
  await press(['fly'], 500);
  // a reload on the way to the door must come back to the door (it once crashed the game)
  await until(async () => ['flight', 'door'].includes((await T('state')).screen), 'no flight');
  await reload();
  await press(['continue_'], 900);
  await screen('door');
  await noClip('door');
  await finishDoor(); solved += 1;
  await shot('p2.1-door');
  // a clue letter: its cards must fit their rows at this size
  await screen('chapter');
  await press(['back'], 500); await screen('mailbag');
  await press(['chapters', '3'], 500); await screen('chapter');
  await press(['letters', 'p3.1'], 700); await screen('play');
  await page.waitForTimeout(1200);
  await noClip('p3.1');
  await shot('p3.1-cards');
  await reload();
  await press(['newGame'], 600);
  await press(['newYes'], 700);
  await screen('title');
  assert((await T('state')).done.length === 0, 'new game did not reset');
  assert(!pick(await T('rects'), ['continue_']), 'Continue still shown after a new game');
  return { solved, continued, reset: true };
}

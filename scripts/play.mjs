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
  let solved = 0;
  await shot('title');
  await press(['begin'], 600);
  await screen('intro');
  for (let i = 0; i < 4; i += 1) await press(['next'], 480);
  await screen('veranda');
  await press(['letters'], 500); await screen('mailbag');
  await press(['chapters', '1'], 500); await screen('chapter');
  await press(['letters', 'p1.1'], 700); await screen('play');
  await solve();
  await until(async () => (await T('state')).canPost, 'p1.1 not solved');
  await shot('p1.1-solved');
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
  await finishDoor(); solved += 1;
  await shot('p2.1-door');
  await reload();
  await press(['newGame'], 600);
  await press(['newYes'], 700);
  await screen('title');
  assert((await T('state')).done.length === 0, 'new game did not reset');
  assert(!pick(await T('rects'), ['continue_']), 'Continue still shown after a new game');
  return { solved, continued, reset: true };
}

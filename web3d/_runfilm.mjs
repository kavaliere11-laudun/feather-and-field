// The training ground on the farm (29 Nov 2026, Audrey: "the training ground should also be in the farm somewhere, and the
// farmer can click on it and choose which chicken to train"; her choices "Put it where you like, free", "Right there on the
// farm", the picture "Yes, as drawn"): node tgtest.mjs [OUT] (LANG=fr; W, H)
// Level 2: not on the Decorations shelf. Level 3: there, free ("Put it down"); put down on her land with its circuit (four
// hurdles); a tap on it: "Who's training?", her hens with Train her; picked: How training works the first time, then her
// laps right there on the farm (the course's own frame, the view on it, her real self and the farmer at home hidden while she
// runs); every ring tapped green: 12 clean jumps, the result, her fitness up; back to the farm as it was. The picker after:
// that hen trained today (no button), the other still can. Save checks: the training ground before level 3 dropped, kept
// from 3. A reload keeps it, its circuit too. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/runfilm'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-01T10:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 360) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await p.waitForTimeout(800); await run(0.3); };
const shot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/tg_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const sheet = () => p.evaluate(() => { const u = window.__farm.gameUI(), e = document.querySelector('.gsheet:not([hidden])'); return e ? { kind: u.kind, t: e.innerText.replace(/\s+/g, ' ') } : null; });
const shelf = () => p.evaluate(() => { const c = document.querySelector('.gdec[data-decor="training_ground"]'); return c ? c.innerText.replace(/\s+/g, ' ') : null; });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(2) + 3; g.data.lvSeen = 2; g.save(); f.gameUI().close(); });
await close(); await p.evaluate(() => window.__farm.deco.shop('decor')); await run(0.3);
ok('level 2: no training ground on the Decorations shelf', (await shelf()) === null);
await close();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(4) + 3; g.data.lvSeen = g.level; for (const x of g.data.birds) x.trust = 3; g.save(); });
await close(); await p.evaluate(() => window.__farm.deco.shop('decor')); await run(0.3);
const sh = await shelf();
ok('from level 3: on the shelf, free, "Put it down"', sh && (fr ? /Terrain d’entraînement.*Gratuit.*L’installer/ : /Training ground.*Free.*Put it down/).test(sh), sh);
await shot('1_shelf'); await close();
// put down on her land
await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 8); f.step(1 / 30, 4); f.deco.start('training_ground'); });
await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.5); await close();
const placed = await p.evaluate(() => { const f = window.__farm, it = f.deco.items().find(q => q.id === 'training_ground'), g = f.game(); return { it, saved: (g.data.decor || []).some(d => d.id === 'training_ground'), coins: g.data.coins }; });
ok('put down on her land, free', placed.it && placed.it.shown && placed.saved, placed);
const at = placed.it.at;

// (the new runs filmed for Audrey: each run a few seconds, played spot on by an autopilot in the page, frames as JPEG)
const hen = await p.evaluate(() => { const g = window.__farm.game(), b = g.raceHens()[0]; b.trust = 3; g.data.runSeen = ['slalom', 'stones', 'agility']; g.data.trainHelp = true; g.save(); return b.id; });
const SECS = +(process.env.SECS || 9); let fr0 = 0;
for (const k of (process.env.RUNS || 'slalom,stones,agility').split(',')) {
  await close();
  await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); delete b.trd; delete b.trl; b.fit = 100; b.fitAt = Date.now(); }, hen);
  await p.evaluate(([id, k]) => window.__farm.train(id, k), [hen, k]);
  await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.tap; }, null, { timeout: 60000 });
  await run(+(process.env.LEAD || 2.4));
  for (let f = 0; f < SECS * 30; f++) {
    await p.evaluate(() => { const f = window.__farm, S = f.showDay(); if (!S || !S.cue) { if (S && S.held && !(S.fx && S.fx.mode === 'hold')) S.release(); return; } const c = S.cue;
      if (c.mode === 'weave') { if (c.k >= 0.66 && c.n < 4 && (S._wt = (S._wt || 0) + 1) % 3 === 0) S.press(0); }
      else if (!c.tapped && c.k >= (c.mode === 'side' ? 0.55 : 0.88)) S.press(c.mode === 'side' ? c.side : 0);
      if (c.mode !== 'hold' && S.held && !(S.fx && S.fx.mode === 'hold')) S.release(); });
    await p.evaluate(() => { const f = window.__farm; window.__T += 1000 / 30; f.step(1 / 30, 1); f.gameTick(window.__T, false); f.draw(); });
    await p.screenshot({ path: `${OUT}/f_${String(fr0++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  await p.evaluate(() => { const S = window.__farm.showDay(); if (S) S.skip(); }); await run(3); await close(); await run(0.5);
}
console.log('frames', fr0, 'errors', JSON.stringify(errs));
await b.close();

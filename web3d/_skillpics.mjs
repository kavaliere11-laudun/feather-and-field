// (3 Dec 2026) pictures of a hen's two levels and energy: her card's Training tab, the hen picker, the run picker, the obstacle
// course's levels, a run's result. node _skillpics.mjs [OUT] (LANG=fr). Sideways 874x402.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/skillpics'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = 874, H = 402, sfx = fr ? '_fr' : '';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-12-02T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
const shot = async n => { await p.waitForTimeout(1200); await p.screenshot({ path: `${OUT}/${n}${sfx}.png` }); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(6) + 3; g.data.lvSeen = 6; g.data.trainHelp = true; g.data.runSeen = ['arcade', 'slalom', 'stones', 'agility']; g.save(); f.gameUI().close(); });
for (let i = 0; i < 8; i++) { await run(2); await close(); }
const ids = await p.evaluate(() => { const g = window.__farm.game(), d = '20261202', hens = g.data.birds.filter(b => b.sex === 'h');
  const [a, c] = hens; a.trust = 3; a.sk = { d: 165, c: 40 }; a.skd = { d }; a.en = 70; a.end = d; a.arc = { 1: 150, 2: 200, 3: 170, 4: 150 }; a.crs = [82, 64, 0, 0, 0, 0, 0, 0, 0, 0];
  if (c) { c.trust = 2; c.sk = { d: 20, c: 100 }; }
  g.save(); return { a: a.id, c: c && c.id, name: a.name }; });
// 1. her card, the Training tab
await p.evaluate(id => window.__farm.gameUI().birdCard(window.__farm.game().bird(id)), ids.a); await run(0.1);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-btab="train"]').click()); await run(0.1);
await shot('1_card');
const card = await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gtrain').innerText.replace(/\s+/g, ' '));
console.log('card', card);
await close();
// 2. the hen picker
await p.evaluate(() => window.__farm.trainPick()); await run(0.1); await shot('2_hens');
// 3. the run picker
await p.evaluate(id => window.__farm.trainStart(id), ids.a); await run(0.1); await shot('3_runs');
// 4. the course's levels
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="course"]').click()); await run(0.1); await shot('4_course');
await close();
// 4b. the arcade's levels
await p.evaluate(id => window.__farm.runGo(id, 'arcade'), ids.a); await run(0.1); await shot('4_arcade');
await close();
// 5. a result: the course level 2, her level up
await p.evaluate(id => { const g = window.__farm.game(), R = g.skillRun(id, 'c', 2, 92); window.__farm.gameUI().trainResult({ name: g.bird(id).name, clean: 11, scrambled: 1, jumps: 12, run: 'hurdles', sk: R, level: 2, againLv: 2, again: () => {} }); }, ids.a);
await run(0.1); await shot('5_result');
console.log('errors', JSON.stringify(errs.slice(0, 3)));
await b.close();

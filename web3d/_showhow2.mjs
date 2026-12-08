// (8 Dec 2026) the show picker's tiles (nothing out of them) and how shows work as four pictures, sideways, at three phone
// sizes: node _showhow2.mjs OUT (L=en|fr|de|es|it|pt)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/sh'; fs.mkdirSync(OUT, { recursive: true });
const L = process.env.L || 'en';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: L === 'en' ? 'en-GB' : L, timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-12-08T10:00:00Z').getTime());
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
let fails = 0; const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 300) : '')); if (!c) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&lang=${L}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(16) + 5; g.data.lvSeen = 16; g.data.coins = 5000;
  for (const x of g.data.birds) { x.exp = 900; x.trust = 15; } g.save(); });
for (let i = 0; i < 4; i++) { await run(1); await p.evaluate(() => window.__farm.gameUI().close()); }
const fin = () => p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
// what sticks out of its box: each child's right/bottom edge beyond its tile's
const outOf = sel => p.evaluate(sel => { const bad = []; for (const t of document.querySelectorAll(sel)) { const R = t.getBoundingClientRect(); for (const c of t.querySelectorAll('span, b')) { const r = c.getBoundingClientRect(); if (!r.width) continue; if (r.right > R.right + 0.5 || r.left < R.left - 0.5 || r.bottom > R.bottom + 0.5) bad.push((c.className || c.tagName) + ' ' + Math.round(r.right - R.right) + 'px ' + (c.textContent || '').slice(0, 20)); } } return bad; }, sel);
const scroll = () => p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden]) .gsheet-b') || document.querySelector('.gsheet:not([hidden])'); return S.scrollHeight - S.clientHeight; });
for (const [w, h] of [[874, 402], [812, 375], [667, 375]]) {
  await p.setViewportSize({ width: w, height: h }); await run(0.3);
  await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); window.__farm.showsSheet(); }); await run(0.3);
  const sw = await p.$('.gsheet .gshow button.gsh-bird');
  if (sw) { await sw.click(); await run(0.3); await fin(); const bad = await outOf('.gsp-hen'); ok(`${L} ${w}x${h}: the picker's chances inside each tile`, !bad.length, bad.slice(0, 4)); if (w === 874) await p.screenshot({ path: `${OUT}/pick_${L}.png` }); }
  else ok(`${L} ${w}x${h}: a bird to swap`, false);
  await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); window.__farm.showsSheet(); }); await run(0.3);
  await p.click('.gsheet:not([hidden]) [data-showhow]'); await run(0.3); await fin();
  const tiles = await p.$$eval('.gshh', t => t.map(x => x.dataset.how));
  const bad = await outOf('.gshh'), sc = await scroll();
  ok(`${L} ${w}x${h}: how shows work, four pictures, nothing out, nothing to scroll`, tiles.join() === 'judge,when,prize,champ' && !bad.length && sc <= 2, { tiles, bad: bad.slice(0, 3), sc });
  await p.screenshot({ path: `${OUT}/how_${L}_${w}.png` });
  await p.click('.gsheet:not([hidden]) [data-showhow]'); await run(0.2);
  ok(`${L} ${w}x${h}: ? again: the shows`, await p.$$eval('.gsheet:not([hidden]) .gshow', x => x.length) === 3);
}
ok(`${L}: no page errors`, !errs.length, errs);
console.log('fails', fails); await b.close();

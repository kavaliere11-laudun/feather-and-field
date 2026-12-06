// (4 Dec 2026) the training hen picker with its filters, sideways: node _tgpick.mjs OUT (LANG=fr; LV level)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/showcard'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', LV = +(process.env.LV || 16);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-12-03T10:00:00Z').getTime());
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0${fr ? '&lang=fr' : ''}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(LV => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(LV) + 5; g.data.lvSeen = LV; g.data.coins = 5000;
  const B = g.data.birds; [[260, 15], [130, 8], [40, 3], [520, 15], [330, 8], [90, 3], [610, 15], [180, 3]].forEach(([e, t], i) => { if (B[i]) { B[i].exp = e; B[i].trust = t; } }); g.save(); }, LV);
for (let i = 0; i < 4; i++) { await run(1); await p.evaluate(() => window.__farm.gameUI().close()); }
await p.evaluate(() => { const g = window.__farm.game(); g.raceHens().forEach((b, i) => { b.trust = 8; if (i % 2) { b.sk = { d: 40, c: 70 }; } }); g.save(); });
await p.evaluate(() => window.__farm.trainPick()); await run(0.3);
await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (an endless one) */ } }));
await p.screenshot({ path: `${OUT}/tgpick_${fr ? 'fr' : 'en'}.png` });
const pills = await p.evaluate(() => [...document.querySelectorAll('.gsheet [data-tgf]')].map(c => { const r = c.getBoundingClientRect(); return [c.dataset.tgf, c.textContent, Math.round(r.left), Math.round(r.right)]; }));
console.log('pills', JSON.stringify(pills));
for (const k of ['d', 'e']) { await p.click(`.gsheet [data-tgf="${k}"]`); await run(0.2); console.log(k, await p.evaluate(() => document.querySelectorAll('.gsheet [data-trainee]').length)); await p.screenshot({ path: `${OUT}/tgpick_${k}_${fr ? 'fr' : 'en'}.png` }); }
console.log('errors', JSON.stringify(errs)); await b.close();

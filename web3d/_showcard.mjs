// (3 Dec 2026) the Shows card, sideways, en and fr: node _showcard.mjs OUT (LANG=fr; LV level, default 16)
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
await p.evaluate(() => window.__farm.showsSheet()); await run(0.3);
await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (an endless one) */ } }));
await p.screenshot({ path: `${OUT}/shows_${fr ? 'fr' : 'en'}.png` });
const sc = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden]) .gsheet-b') || document.querySelector('.gsheet:not([hidden])'); return [S.scrollHeight, S.clientHeight]; });
console.log('scroll', JSON.stringify(sc));
if (sc[0] > sc[1] + 2) { await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden]) .gsheet-b'); S.scrollTop = S.scrollHeight; }); await p.screenshot({ path: `${OUT}/shows_${fr ? 'fr' : 'en'}_end.png` }); }
if (process.env.PICK) { const sw = await p.$('.gsheet .gshow[data-show^="' + process.env.PICK + '"] button.gsh-bird') || await p.$('.gsheet .gshow button.gsh-bird'); if (sw) { await sw.click(); await run(0.3); await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (an endless one) */ } })); await p.screenshot({ path: `${OUT}/pick_${fr ? 'fr' : 'en'}.png` });
  const sc2 = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden]) .gsheet-b') || document.querySelector('.gsheet:not([hidden])'); return [S.scrollHeight, S.clientHeight]; }); console.log('pick scroll', JSON.stringify(sc2), await p.evaluate(() => document.querySelectorAll('[data-showpick]').length));
  const t2 = await p.$$('[data-showpick]'); if (t2[1]) { await t2[1].click(); await run(0.3); await p.screenshot({ path: `${OUT}/picked_${fr ? 'fr' : 'en'}.png` }); } } else console.log('no swap button'); }
const hb = await p.$('.gsheet:not([hidden]) [data-showhow]'); if (hb) { await hb.click(); await run(0.2); await p.screenshot({ path: `${OUT}/shows_${fr ? 'fr' : 'en'}_how.png` }); }
console.log('errors', JSON.stringify(errs)); await b.close();

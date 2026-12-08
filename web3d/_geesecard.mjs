// (8 Dec 2026) the geese's card with a heart faded, and the farmer's geese tile, sideways: node _geesecard.mjs OUT (L=en|fr|de)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/gc'; fs.mkdirSync(OUT, { recursive: true });
const L = process.env.L || 'en';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: L === 'en' ? 'en-GB' : L, timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-12-08T11:00:00Z').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
let fails = 0; const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 300) : '')); if (!c) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&lang=${L}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(12) + 5; g.data.lvSeen = 12; g.data.coins = 20000; g.save(); });
for (let i = 0; i < 3; i++) { await run(0.6); await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }); }
await p.evaluate(() => { const f = window.__farm; f.animal.buy('geese'); }); await run(1.5);
const key = t => { const d = new Date(t); return '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); };
for (const [name, ago, trust] of [['lost', 4, 7], ['today', 3, 7], ['wary', 7, 7]]) {
  await p.evaluate(([ago, trust, k]) => { const g = window.__farm.game(), a = g.data.animals.geese; a.at = window.__T - 30 * 86400e3; a.trust = trust; a.day = k; a.seen = k; g.save(); const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }, [ago, trust, key(new Date('2026-12-08T11:00:00Z').getTime() - ago * 86400e3)]);
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.classList.remove('on'); window.__farm.geeseTrust.card(); }); await run(0.3);
  await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
  const r = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'), B = [S, ...S.querySelectorAll('*')].reduce((m, e) => Math.max(m, e.scrollHeight - e.clientHeight > 2 && getComputedStyle(e).overflowY !== 'visible' ? e.scrollHeight - e.clientHeight : 0), 0); return { scroll: B, fade: (S.querySelector('.gfade') || {}).textContent || '', hearts: (S.querySelector('.ghearts') || {}).textContent }; });
  ok(`${L} ${name}: the geese's card, nothing to scroll`, r.scroll <= 2, r);
  await p.screenshot({ path: `${OUT}/geese_${name}_${L}.png` });
}
await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); u.farmerTab = null; window.__farm.farmerCard(); }); await run(0.3);
await p.screenshot({ path: `${OUT}/farmer_${L}.png` });
ok('no page errors', !errs.length, errs);
console.log('fails', fails); await b.close();

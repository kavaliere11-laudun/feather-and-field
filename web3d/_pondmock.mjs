// (8 Dec 2026) the pond a fifth bigger and the nicer dock, a mock-up: node _pondmock.mjs OUT NAME (PORT: a server of the game
// or of its mock-up copy; PK: the pond's size, e.g. 1.2)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/pond', NAME = process.argv[3] || 'now'; fs.mkdirSync(OUT, { recursive: true });
const PK = process.env.PK;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(900000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-12-08T11:00:00Z').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00${PK ? '&pondk=' + PK : ''}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 900000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(24) + 5; g.data.lvSeen = g.level; g.data.coins = 1e6; g.data.land = [...Array(40).keys()]; g.fishBag().worms = 10; g.data.fish.got = { roach: 1 }; g.save(); });
for (let i = 0; i < 4; i++) { await run(0.6); await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }); }
await p.evaluate(() => { const f = window.__farm; f.animal.buy('geese'); }); await run(1.5); await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); });
const clean = () => p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.classList.remove('on'); const t = document.getElementById('tag'); if (t) t.classList.remove('on'); document.querySelectorAll('.gfloat').forEach(e => e.remove()); });
await p.evaluate(() => { const f = window.__farm, D = f.dock(); f.focus(-6.4, -6.4, 4.9); }); await run(2); await clean();
await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.visibility = 'hidden'; }); await p.screenshot({ path: `${OUT}/${NAME}_pond.png` });
// the dock close up, by day and at dusk (its lantern lit)
const D0 = await p.evaluate(() => window.__farm.dock());
await p.evaluate(D => { window.__farm.focus((D.stand[0] * 2 + D.mid[0]) / 3, (D.stand[1] * 2 + D.mid[1]) / 3, 1.7); }, D0); await run(1); await clean();
await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.style.visibility = 'hidden'; }); await p.screenshot({ path: `${OUT}/${NAME}_dockday.png` });
await p.evaluate(() => window.__farm.setHour(18.6)); await run(1.5); await p.screenshot({ path: `${OUT}/${NAME}_dockdusk.png` });
await p.evaluate(() => window.__farm.setHour(11)); await run(1);
// out fishing on the dock: the close-up
await p.evaluate(() => window.__farm.startFishing()); for (let i = 0; i < 90; i++) { await run(1); if (await p.evaluate(() => window.__farm.fishing() && window.__farm.fishing().state === 'ready')) break; }
const D = await p.evaluate(() => window.__farm.dock()); console.log(JSON.stringify(D && { stand: D.stand, mid: D.mid }));
await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }); await p.evaluate(D => { window.__farm.focus((D.stand[0] * 2 + D.mid[0]) / 3, (D.stand[1] * 2 + D.mid[1]) / 3, 2.0); }, D); await run(1); await clean();
await p.evaluate(() => { const b = document.querySelector('.fishbar'); if (b) b.hidden = true; document.querySelectorAll('.fishrow, .fishbar, .fishtip').forEach(e => e.style.visibility = 'hidden'); const h = document.getElementById('hint'); if (h) h.style.visibility = 'hidden'; });
await p.screenshot({ path: `${OUT}/${NAME}_dock.png` });
console.log('errors', JSON.stringify(errs)); await b.close();

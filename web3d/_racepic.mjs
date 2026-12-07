// (a quick look at the race on the show field: not a test)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/rp', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' });
const T0 = new Date('2026-12-06T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(3) + 3; g.data.lvSeen = 3; g.save(); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await run(0.5);
const id = await p.evaluate(() => window.__farm.game().raceRunners()[0].id);
await p.evaluate(id => window.__farm.race(id), id);
await p.waitForFunction(() => { const s = window.__farm.showDay(); return s && s.cheer; }, null, { timeout: 60000 });
await run(1.5); await p.screenshot({ path: OUT + '_1.png' });
await run(1.5); for (let i = 0; i < 10; i++) { await p.touchscreen.tap(W / 2, H / 2); await run(0.3); }
await p.screenshot({ path: OUT + '_2.png' });
for (let i = 0; i < 40; i++) { await p.touchscreen.tap(W / 2, H / 2); await run(0.3); const d = await p.evaluate(() => { const s = window.__farm.showDay(); return !s || s.places >= 2; }); if (d) break; }
await run(0.6); await p.screenshot({ path: OUT + '_3.png' });
await b.close();

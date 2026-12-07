// (the training ground's mock-up pictures: not a test) ./withserver.sh node _trainpic.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/tp', W = 874, H = 402;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: process.env.LANG === 'fr' ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
await ctx.addInitScript(() => { window.__T = new Date('2026-12-03T11:00:00+00:00').getTime(); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(6) + 3; g.data.lvSeen = 6; g.save(); });
for (let i = 0; i < 10; i++) { await run(2); await p.evaluate(() => { const u = window.__farm.gameUI(); for (let j = 0; j < 6 && u.isOpen; j++) u.close(); }); }
const id = await p.evaluate(() => window.__farm.game().data.birds.find(b => b.sex === 'h').id);
await p.evaluate(id => window.__farm.train(id, 3), id);
await p.waitForFunction(() => { const s = window.__farm.showDay(); return s && s.tap; }, null, { timeout: 60000 });
await run(2.5);
const shot = async (n, i, k, air) => { await p.evaluate(([i, k, air]) => { const S = window.__farm.showDay(); S.pose(i, k, air); }, [i, k, air]); await run(1 / 30); await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (an endless one) */ } })); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}_${n}.png` }); };
await shot('a', 1, 0.45, false);      // (coming up to the little fence: the ring closing in)
await shot('b', 0, 0.93, false);      // (at the straw bale: the ring green, a tap now is a clean jump)
await shot('c', 0, 0, true);          // (over the straw bale, clean)
await b.close();

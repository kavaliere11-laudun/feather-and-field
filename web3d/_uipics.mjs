// (pictures of the reworked cards: not a test) ./withserver.sh node _uipics.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/ui', W = 874, H = 402, fr = process.env.LANG === 'fr';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
await ctx.addInitScript(() => { window.__T = new Date('2026-12-03T11:00:00+00:00').getTime(); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(9) + 3; g.data.lvSeen = 9; g.data.coins = 562; g.data.grain = 74; g.vegBasket().carrot = 5; g.save(); });
for (let i = 0; i < 8; i++) { await run(2); await p.evaluate(() => { const u = window.__farm.gameUI(); for (let j = 0; j < 6 && u.isOpen; j++) u.close(); }); }
const snap = async n => { await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } })); await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}_${n}.png` }); };
await p.evaluate(() => { const f = window.__farm, g = f.game(), c = g.data.coops[0]; g.feedSet ? 0 : 0; f.gameUI().feederSheet(c, () => {}, () => {}); }); await snap('feeder');
await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); u.close(); u.coopCard(f.game().data.coops[0], () => {}, () => {}); }); await snap('coop');
await p.evaluate(() => { const u = window.__farm.gameUI(); u.close(); window.__farm.deco.shop('decor'); }); await snap('shop');
await b.close();

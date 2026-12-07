// (a Deluxe coop where its apple tree's corner fits only softly: the tree planted? not a test)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' });
await ctx.addInitScript(() => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || new Date('2026-12-03T11:00:00Z').getTime()); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const loaded = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { window.__farm.pause(true); const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); }); };
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await loaded();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.land = [...Array(40).keys()]; g.data.xp = f.xpFor(30); g.data.lvSeen = 30;
  const c = g.data.coops[0]; Object.assign(c, { x: -24, z: 1.5, deg: 0, tier: 4 }); delete c.ap; const h = g.data.birds.find(b => b.sex === 'h'); h.pers = 'glutton'; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await loaded();
for (let i = 0; i < 8; i++) { await run(2); await p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); }); }
const r = await p.evaluate(() => { const f = window.__farm, g = f.game(), c = g.data.coops[0], P = f.gamePlots()[0]; return { c: { x: c.x, z: c.z, deg: c.deg, tier: c.tier, ap: c.ap }, tree: !!P.apple, at: P.apple && P.apple.S.at, strictL: f.apFit(0, 'l', false).fit, strictR: f.apFit(0, 'r', false).fit }; });
console.log(JSON.stringify(r));
await p.evaluate(() => { const f = window.__farm, c = f.game().data.coops[0]; f.focus ? f.focus(c.x, c.z, 3.4) : 0; f.draw(); });
await run(0.3); await p.screenshot({ path: '/tmp/claude-0/appleplant.png' });
await b.close();

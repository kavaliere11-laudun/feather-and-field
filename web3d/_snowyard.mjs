// probe: a coop's yard under the snow, a usual breed and the shelf's Polish colours, Rustic to Deluxe (13 Dec 2026, Audrey: "no snow in the new coops")
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/sy', W = 874, H = 402;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) {} window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) {} }, new Date('2026-12-13T10:12:00Z').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 240000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 8 && u.isOpen; i++) u.close(); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:12`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 180000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(30) + 5; g.data.lvSeen = 30; g.data.land = Array.from({ length: 40 }, (_, i) => i); g.data.coins = 900000; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(1);
for (const br of (process.env.BR || 'pol_gold,pol').split(',')) {
  await p.evaluate(br => { const f = window.__farm, g = f.game(); if (g.buyShelf) g.buyShelf(br); f.place(br); f.move.place(); }, br); await run(1); await close();
}
const plots = await p.evaluate(() => window.__farm.gamePlots().filter(q => q.kind === 'coop').map(q => ({ id: q.gc.id, breed: q.gc.breed, tier: q.gc.tier, x: q.gc.x, z: q.gc.z })));
console.log(JSON.stringify(plots));
for (const q of plots) for (const t of (process.env.TIERS || '0,1,2,4').split(',').map(Number)) {
  await p.evaluate(([id, t]) => { const f = window.__farm, g = f.game(), c = g.coop(id); c.tier = t; g.save(); f.refreshCoops && f.refreshCoops(); }, [q.id, t]);
  await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(0.5);
  await p.evaluate(([x, z]) => { const f = window.__farm; f.snow.force(1, 0); f.focus(x, z, 3.2); f.draw(); }, [q.x, q.z]); await run(0.3);
  await p.screenshot({ path: `${OUT}/${q.breed}_t${t}.jpg`, quality: 80 });
}
console.log('errors', errs.length, errs.slice(0, 3));
await b.close();

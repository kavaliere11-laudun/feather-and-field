// (3 Dec 2026) the Buff Orpingtons' cottage in a given look, close, from several sides: node _roofpic.mjs OUT (TIER=4, AZ=list, BREED=orp)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/roof'; fs.mkdirSync(OUT, { recursive: true });
const TIER = +(process.env.TIER || 4), BREED = process.env.BREED || 'orp', AZS = (process.env.AZ || '0,60,120,180,240,300').split(',').map(Number);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-06-05T11:00:00+01:00').getTime());
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(20); g.data.lvSeen = 20; g.data.coins = 90000; g.data.land = [...Array(20).keys()]; g.save(); f.gameUI().close(); });
for (let i = 0; i < 6; i++) { await run(1); await p.evaluate(() => window.__farm.gameUI().close()); }
const idx = await p.evaluate(B => { const f = window.__farm, g = f.game(); let i = g.data.coops.findIndex(c => c.breed === B); return i; }, BREED);
console.log('coop', idx);
if (idx < 0) { await p.evaluate(B => window.__farm.place(B), BREED); await run(1);
  for (let k = 0; k < 10 && !(await p.evaluate(() => window.__farm.move.state().ok)); k++) await p.evaluate(k => { const f = window.__farm, M = f.move.state(); f.move.to(M.at.x + [3, -3, 0, 0, 5, -5, 5, -5, 8, -8][k], M.at.z + [0, 0, 3, -3, 5, 5, -5, -5, 0, 0][k]); }, k);
  await p.evaluate(() => window.__farm.move.place()); await run(1.5); await p.evaluate(() => window.__farm.gameUI().close()); }
const i0 = await p.evaluate(B => window.__farm.game().data.coops.findIndex(c => c.breed === B), BREED);
const c = await p.evaluate(([i, t]) => { const f = window.__farm, g = f.game(), c = g.data.coops[i]; for (let k = 0; k < 6 && (c.tier | 0) < t; k++) f.upgrade(i, false); f.gameUI().close(); return { x: c.x, z: c.z, tier: c.tier, breed: c.breed }; }, [i0, TIER]);
console.log(JSON.stringify(c));
await run(2);
for (const az of AZS) {
  await p.evaluate(([x, z, az, sz]) => { const f = window.__farm; f.setViewAz(az); f.lookAt(x, z, sz); f.draw(); }, [c.x, c.z, az, +(process.env.SIZE || 2.2)]); await run(0.2);
  await p.screenshot({ path: `${OUT}/${c.breed}_${c.tier}_${az}.png` });
}
console.log('errors', JSON.stringify(errs.slice(0, 3)));
await b.close();

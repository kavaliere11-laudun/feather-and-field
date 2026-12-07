// The fluffy breeds on the farm, close and at the usual distance (7 Dec 2026, the see-through fluff): node _furfarm.mjs OUT (TIME)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/furfarm'; fs.mkdirSync(OUT, { recursive: true });
const TIME = process.env.TIME || '11:00';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-12-07T' + TIME + ':00Z').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; window.__noRare = true; }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=${TIME}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(25) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 10; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 30; k++) f.step(1 / 30, 1); } g.data.coins = 300000; g.save(); f.gameUI().close(); });
for (const br of ['orp', 'bra', 'coc', 'sus']) await p.evaluate(b => { const f = window.__farm; if (f.place(b)) f.move.place(); for (let k = 0; k < 40; k++) f.step(1 / 30, 1); const u = f.gameUI(); for (let i = 0; i < 5 && u.isOpen; i++) u.close(); }, br);
await run(3);
const spots = await p.evaluate(() => window.__farm.game().data.coops.map(c => ({ breed: c.breed, id: c.id })));
for (const s of spots) {
  for (const z of [2.2, 5]) {
    await p.evaluate(([id, z]) => { const f = window.__farm, pl = f.coopPlots().find(q => q.gc && q.gc.id === id); const b = pl && pl.birds.find(q => !q.chick && q.root.visible); if (!b) return; const v = b.root.getWorldPosition(b.root.position.clone()); f.focus(v.x, v.z, z); }, [s.id, z]).catch(e => console.log('focus', e.message));
    await run(0.6);
    await p.screenshot({ path: `${OUT}/${s.breed}_${z}.png` });
  }
}
console.log('errs', errs.length, errs.slice(0, 3), spots.map(s => s.breed).join(','));
await b.close();

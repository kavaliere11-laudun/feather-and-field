// What one frame of an arcade run draws, against the farm's own view (7 Dec 2026, Audrey: "The screen is still lagging for the
// arcade game. Still cutting and slow ish in and out"): node _arcdraw.mjs (TIME=22:30)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const TIME = process.env.TIME || '22:30';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-12-07T' + TIME + ':00Z').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; window.__noRare = true; }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=${TIME}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(30) + 5; g.data.lvSeen = g.level; g.data.runSeen = ['arcade']; g.data.trainSeen = true; for (let i = 0; i < 14; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 30; k++) f.step(1 / 30, 1); } g.data.coins = 300000; g.save(); f.gameUI().close(); });
for (const br of ['orp', 'leg', 'bra', 'sil', 'aya', 'pol', 'sus', 'mar']) await p.evaluate(b => { const f = window.__farm; if (f.place(b)) f.move.place(); for (let k = 0; k < 40; k++) f.step(1 / 30, 1); const u = f.gameUI(); for (let i = 0; i < 5 && u.isOpen; i++) u.close(); }, br);
await run(2);
const farm = await p.evaluate(() => { const f = window.__farm; return { noShadow: f.drawCost(false), shadow: f.drawCost(true), coops: f.game().data.coops.length, birds: f.game().data.birds.length }; });
console.log('FARM', JSON.stringify(farm));
const prof = async tag => { const all = await p.evaluate(() => { const f = window.__farm, out = []; for (let i = 0; i < 40; i++) out.push(f.profFrame(1 / 60)); return out; }); const keys = Object.keys(all[0]); const avg = {}; for (const k of keys) { const v = all.slice(5).map(x => x[k]).sort((a, b) => a - b); avg[k] = +(v.reduce((a, b) => a + b, 0) / v.length).toFixed(2) + (k === 'objects' ? '' : ' / max ' + v[v.length - 1].toFixed(1)); } console.log('PROF', tag, JSON.stringify(avg)); };
await prof('farm');
const id = await p.evaluate(() => { const f = window.__farm, g = f.game(), h = g.raceHens()[0]; h.trust = 3; h.sk = { d: 400 }; h.en = 100; g.save(); return h.id; });
await p.evaluate(id => window.__farm.arcGo(id, 4), id);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
await run(3);
const arc = await p.evaluate(() => { const f = window.__farm; return { noShadow: f.drawCost(false), shadow: f.drawCost(true) }; });
console.log('ARC', JSON.stringify(arc));
await prof('arcade');
// what the scene holds while the run is on: the biggest things drawn (by triangles), visible or not
const parts = await p.evaluate(() => window.__farm.costBy().parts.slice(0, 25).map(x => `${x.name}:${x.tri}/${x.calls}`));
console.log('PARTS', parts.join(' | '));
console.log('errs', errs.length, errs.slice(0, 3));
await b.close();

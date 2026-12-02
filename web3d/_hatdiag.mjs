import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 1 });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; }, new Date('2026-06-05T11:00:00+01:00').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await run(0.5);
await p.evaluate(n => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(12) + 5; g.data.lvSeen = g.level; g.data.moments = { last: window.__T, hen: 1 }; for (let i = 0; i < n; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.data.coins = 20000; g.save(); }, 6);
await run(2); await p.evaluate(() => window.__farm.gameUI().close());
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.animal.buy('geese'); g.data.animals.geese.trust = 30; g.data.animals.geese.happy = 0; g.save(); f.gameUI().close(); }); await run(6);
for (let i = 0; i < 30; i++) { const busy = await p.evaluate(() => { const L = window.__farm.farmLife(); return !L || L.home || !!(L.task && /^(pen|out)/.test(L.task.name)); }); if (!busy) break; await run(1); }
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="geese"] button').click());
for (let i = 0; i < 800; i++) { const sub = await p.evaluate(() => { const L = window.__farm.farmLife(), t = L.task, c = t && t.list ? t.list[t.i] : null; return c && typeof c !== 'function' ? c.name : null; }); if (sub === 'pick') break; await run(0.25); }
const B = null;
for (let k = 0; k < 16; k++) { await p.evaluate(() => { const f = window.__farm, L = f.farmLife(); for (let i = 0; i < 5; i++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.lookAt(L.pos.x, L.pos.z - 0.6, 1.3); f.draw(); }); await p.screenshot({ path: '/tmp/claude-0/hat_' + String(k).padStart(2, '0') + '.png' }); }
console.log(JSON.stringify(B)); await b.close(); process.exit(0);
let last = '', seen = false;
for (let i = 0; i < 400; i++) {
  const s = await p.evaluate(() => { const f = window.__farm, L = f.farmLife(), V = f.geeseTrust.V(), t = L.task; const sub = t && t.list ? t.list[t.i] : null; const G = f.geese().geese;
    return { ph: V ? V.phase : null, sub: sub ? (typeof sub === 'function' ? 'fn' : sub.name) : (t ? t.name : null), i: t ? t.i : -1, lift: +(L.lift || 0).toFixed(2), hat: !!L.hat, p: [+L.pos.x.toFixed(2), +L.pos.z.toFixed(2)], g: G.map(g => [+g.pos.x.toFixed(1), +g.pos.z.toFixed(1), +g.wet.toFixed(1)]), land: V && V.hatLand, from: V && V.hatFrom }; });
  const key = s.ph + ' ' + s.sub + ' ' + s.i;
  if (key !== last) { console.log((i * 0.25).toFixed(2), JSON.stringify(s)); last = key; }
  if (s.ph) seen = true; if (!s.ph && seen) break;
  await run(0.25);
}
console.log('errors', errs.slice(0, 3));
await b.close();

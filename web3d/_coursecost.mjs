// What a frame costs (the GPU's work included: gl.finish) on the farm, in an obstacle-course run on the training ground and in
// the arcade, on a December Sunday (6 Dec 2026, Audrey: "I ran arcade obstacle run and fps was probably low as the image was not
// smooth"): node _coursecost.mjs (PORT). Medians of 30 frames; draw calls and triangles; the slowest frames (hitches)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date(process.env.T0 || '2026-12-06T11:30:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 240000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:30`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(20) + 3; g.data.lvSeen = g.level; g.data.coins = 90000; g.data.land = Array.from({ length: 40 }, (_, i) => i); for (const x of g.data.birds) x.trust = 15; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(1);
await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 8); f.step(1 / 30, 4); f.deco.start('training_ground'); }); await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.5); await close();
const hen = await p.evaluate(() => { const g = window.__farm.game(), b = g.raceHens()[0]; b.trust = 15; b.fit = 90; b.sk = { d: 243, c: 243 }; g.data.runSeen = ['arcade', 'course', 'hurdles', 'slalom', 'stones', 'agility']; g.data.trainSeen = true; g.save(); return b.id; });
const cost = async label => {
  const r = await p.evaluate(() => { const f = window.__farm, t = []; f.glInfo(true); f.glFinish();
    let calls = 0, tris = 0;
    for (let i = 0; i < 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); const a = performance.now(); f.draw(); f.glFinish(); t.push(performance.now() - a); }
    const gi = f.glInfo(); const s = [...t].sort((x, y) => x - y); return { med: +s[15].toFixed(1), max: +s[29].toFixed(1), calls: Math.round(gi.calls / 30), tris: Math.round(gi.tris / 30), progs: gi.progs }; });
  console.log('COST', label.padEnd(26), JSON.stringify(r));
};
await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 3.2); }); await run(0.5);
await cost('farm, usual view');
await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 1.9); }); await run(0.5);
await cost('farm, close');
for (const lv of (process.env.LVS || '3,7').split(',').map(Number)) {
  await p.evaluate(([id, lv]) => window.__farm.train(id, 'course', lv), [hen, lv]);
  await p.waitForFunction(() => !!window.__farm.showDay(), null, { timeout: 60000 });
  const fr = await p.evaluate(() => { const f = window.__farm, out = []; f.glFinish();
    for (let i = 0; i < 100; i++) { window.__T = Math.round(window.__T + 1000 / 30); const a = performance.now(); f.step(1 / 30, 1); f.gameTick(window.__T, false); const b2 = performance.now(); f.glInfo(true); f.draw(); f.glFinish(); const c = performance.now(); const d1 = f.glInfo(); out.push([i, +(b2 - a).toFixed(1), +(c - b2).toFixed(1), d1.calls, d1.tris, d1.progs]); }
    return out.filter(x => x[1] + x[2] > 40 || x[0] % 10 === 0); });
  console.log('SLOW FRAMES L' + lv, JSON.stringify(fr)); if (process.env.ONLY) { await b.close(); process.exit(0); }
  await run(0.5);
  await cost('course L' + lv + ' (start)'); await run(4); await cost('course L' + lv + ' (on)');
  await p.evaluate(() => { const S = window.__farm.showDay(); if (S) S.skip(); }); await run(2); await close(); await run(1);
}
await p.evaluate(id => window.__farm.train(id, 'arcade', 3), hen);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 }); await run(3);
await cost('arcade L3');
await p.evaluate(() => { const S = window.__farm.showDay(); if (S) S.skip(); }); await run(2); await close();
console.log('errors', JSON.stringify(errs));
await b.close();

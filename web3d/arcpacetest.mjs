// The arcade's pace (10 Dec 2026, Audrey: "When I do the arcade level 6, everything works fine but the background is a bit blurry
// as the camera goes very fast"): ./withserver.sh node arcpacetest.mjs. The rule fed made-up runs (window.__farm.arcPaceSim):
// a phone that keeps up keeps every frame; one slow second isn't enough to step down to 30 a second, two in a row are; at 30 it
// goes back to 60 once its pictures are quick again; a new run starts at 60; a phone that truly can't keep up settles at 30
// (twice down in a run at most); ?arc30 keeps it at 30. Then a real run: the country's far layers slower than the track.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 300) : '')); if (!cond) fails++; };
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true });
await ctx.addInitScript(() => { try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => window.__farm.pause(true));
// made-up frames: [time, gap since the last, how long the picture took], every gap ms for secs seconds from t
const seq = (t, secs, gap, work = 4) => { const o = []; for (let x = t + gap; x <= t + secs * 1000; x += gap) o.push([x, gap, work]); return o; };
const sim = (list, forced) => p.evaluate(([l, f]) => window.__farm.arcPaceSim(l, f), [list, forced]);
const halfAt = (out, list, ms) => { let k = 0; while (k < list.length - 1 && list[k][0] < ms) k++; return out[k]; };
{ const L = seq(0, 6, 16.7); const o = await sim(L); ok('a phone that keeps up: every frame, all the run', o.every(h => !h)); }
{ const L = [...seq(0, 2.25, 16.7), ...seq(2250, 0.8, 33), ...seq(3050, 4, 16.7)]; const o = await sim(L); ok('a slow moment (under a second): still every frame', o.every(h => !h)); }
{ const L = [...seq(0, 2, 16.7), ...seq(2000, 6, 16.7).map((f, i) => i % 8 ? f : [f[0], 34, 6])]; const o = await sim(L); ok('a hiccup now and then (one frame in eight late): still every frame', o.every(h => !h)); }
{ const L = [...seq(0, 1.3, 16.7), ...seq(1300, 5, 22, 18)]; const o = await sim(L); ok('an uneven 45 a second: every other frame, evenly', o[o.length - 1] === true); }
{ const L = [...seq(0, 2, 16.7), ...seq(2000, 2.5, 33, 20)]; const o = await sim(L); ok('two slow seconds in a row: every other frame (30 a second)', halfAt(o, L, 4400) === true && halfAt(o, L, 2900) === false, { at29: halfAt(o, L, 2900), at44: halfAt(o, L, 4400) }); }
{ const L = [...seq(0, 2, 16.7), ...seq(2000, 2.2, 33, 20), ...seq(4200, 4, 33.3, 4)]; const o = await sim(L); ok('…then quick pictures again for three seconds: back to every frame', halfAt(o, L, 4600) === true && o[o.length - 1] === false, { at46: halfAt(o, L, 4600), end: o[o.length - 1] }); }
{ const L = [...seq(0, 2, 16.7), ...seq(2000, 2.2, 33, 20), ...seq(4200, 3, 33.3, 15)]; const o = await sim(L); ok('…but slow pictures at 30: stays at 30', o[o.length - 1] === true); }
{ const L = [...seq(0, 2, 16.7), ...seq(2000, 2.5, 33, 20), ['new'], ...seq(0, 0.5, 16.7)]; const o = await sim(L); ok('a new run: every frame again', o[o.length - 1] === false && o.includes(true)); }
{ const down = t => seq(t, 2.2, 33, 20), up = t => seq(t, 3.3, 33.3, 4); let t = 1300; const L = [...seq(0, 1.3, 16.7)];
  for (let i = 0; i < 3; i++) { L.push(...down(t)); t += 2200; L.push(...up(t)); t += 3300; } L.push(...down(t)); t += 2200; L.push(...up(t));
  const o = await sim(L); ok('a phone that truly can\'t keep up: down twice in a run at most, then settled at 30', o[o.length - 1] === true, { end: o[o.length - 1] }); }
{ const L = seq(0, 6, 33.3, 3); const o = await sim(L, true); ok('?arc30: 30 a second all the run', o.every(h => h)); }
// a real run: the far country slower than the track
const hen = await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(12) + 5; g.data.lvSeen = g.level; const h = g.raceHens()[0]; h.trust = 3; h.sk = Object.assign(h.sk || {}, { d: 400 }); g.save(); f.gameUI().close(); return h.id; });
await p.evaluate(id => window.__farm.arcGo(id, 6), hen);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade && S.layers; }, null, { timeout: 60000 });
const ks = await p.evaluate(() => window.__farm.showDay().layers.map(L => L.k));
ok('the run (15 Dec 2026, calmer at the same speed): the track\'s marks and the lamps at her speed; the fence with the hedge behind it slower (0.6, 0.45), the trees and hills slower still (0.25, 0.07), the clouds slowest', JSON.stringify(ks.slice(0, 7)) === JSON.stringify([1, 0.6, 1, 0.45, 0.25, 0.07, 0.04]), ks);
const near = await p.evaluate(() => { const S = window.__farm.showDay(); let front = 0, flowers = 0; for (const L of S.layers) L.g.traverse(m => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; if (bb.min.z > 0.3) front++; if (m.geometry.type === 'BufferGeometry' && /f2d14b|ef8fb0|9b8fe0/.test(m.material.color ? m.material.color.getHexString() : '')) flowers++; }); return { layers: S.layers.length, front, flowers, ks: S.layers.map(L => L.k) }; });
ok('nothing in front of the track and no flowers by it (10 Dec 2026: they hid the things to jump and looked like her golden eggs)', near.front === 0 && near.flowers === 0 && !near.ks.includes(1.25), near);
const fr = await p.evaluate(() => window.__farm.arcFrame());
ok('the view: the track low on the screen (her feet below 80% of its height), little empty ground under it (10 Dec 2026: "make the game full screen")', fr.hen && fr.hen.y > 0.8 && fr.hen.y < 0.92, fr);
for (const [w, h] of [[667, 375], [1180, 820], [1024, 768]]) {
  await p.setViewportSize({ width: w, height: h }); await p.evaluate(id => { const f = window.__farm; f.showDay().skip && f.showDay().skip(); }, hen); await p.waitForTimeout(300);
  await p.evaluate(() => { const f = window.__farm; for (let i = 0; i < 80 && f.showDay(); i++) f.step(0.1, 1); f.gameUI().close(); });
  await p.evaluate(id => window.__farm.arcGo(id, 6), hen);
  await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade && S.layers; }, null, { timeout: 60000 });
  const q = await p.evaluate(() => window.__farm.arcFrame());
  ok(`${w}x${h}: the farmer and her start in sight, the track as low`, q.hen && q.hen.x > 0.1 && q.farmer.x > 0.03 && q.hen.y > 0.8 && q.hen.y < 0.92, q);
}
ok('no page errors', !errs.length, errs);
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close(); process.exit(fails ? 1 : 0);

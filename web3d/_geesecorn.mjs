// (3 Dec 2026) the geese eating the farmer's corn (a visit, TRUST=5: curious, 3: wary), filmed; was: playing chase with the geese, filmed (her "Chase turned round"): node _geesefilm.mjs [OUT] (FIELDS=n fields
// bought first; LANG=fr). The farmer is sent from his card's Play; the film starts as he reaches them, the view following
// him and the lead goose; frames in OUT/film (24 a second of the game's time), then joined with ffmpeg by the caller.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/geesefilm', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: +(process.env.DPR || 1.5) });
ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
const T0 = new Date('2026-06-05T11:00:00+01:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
const close = () => p.evaluate(() => window.__farm.gameUI().close());
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
await run(0.5);
await p.evaluate(n => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(12) + 5; g.data.lvSeen = g.level; g.data.moments = { last: window.__T, hen: 1 }; for (let i = 0; i < n; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.data.coins = 20000; g.save(); }, +(process.env.FIELDS || 6));
await run(2); await close();
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.animal.buy('geese'); g.data.animals.geese.trust = +(window.__TRUST || 5); g.data.animals.geese.happy = 0; g.save(); }); await close(); await run(6);
for (let i = 0; i < 30; i++) { const busy = await p.evaluate(() => { const L = window.__farm.farmLife(); return !L || L.home || !!(L.task && /^(pen|out)/.test(L.task.name)); }); if (!busy) break; await run(1); }

const TRUST = +(process.env.TRUST || 5);
await p.evaluate(t => { window.__TRUST = t; const g = window.__farm.game(); g.data.animals.geese.trust = t; delete g.data.animals.geese.day; g.save(); }, TRUST);
await p.evaluate(() => window.__farm.geeseTrust.visit()); await run(0.2);
console.log('V', await p.evaluate(() => { const V = window.__farm.geeseTrust.V(); return V ? V.stage + ' ' + V.phase : 'none'; }));
for (let i = 0; i < 400; i++) { const ph = await p.evaluate(() => { const V = window.__farm.geeseTrust.V(); return V ? V.phase : null; }); console.log('wait', i, ph, JSON.stringify(await p.evaluate(() => { const f = window.__farm, L = f.farmLife(), V = f.geeseTrust.V(); return [L && L.task && L.task.name, L && [+L.pos.x.toFixed(2), +L.pos.z.toFixed(2)], V && V.stage, f.geese().geese.map(g => g.task && g.task.name + ':' + g.task.stage)]; }))); if (await p.evaluate(() => window.__farm.geeseTrust.corn() > 0)) break; await run(0.5); }
for (let i = 0; i < 400; i++) { const ok = await p.evaluate(() => { const V = window.__farm.geeseTrust.V(); return !V || (V.corn && V.corn()); }); if (ok) break; await run(0.25); }
await run(0.5);
const FR = OUT + '/film'; fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
let k = 0; await p.evaluate(() => { for (const e of document.querySelectorAll('#hint')) e.style.visibility = 'hidden'; });
const log = [];
if (process.env.NOPIC) await p.evaluate(() => { window.__NOPIC = 1; });
await p.evaluate(([e, z]) => { window.__EVERY = e; window.__SZ = z; window.__k = -1; }, [+process.env.EVERY || 1, +process.env.SZ || 1.5]);
const c = await p.evaluate(() => { const V = window.__farm.geeseTrust.V(); return [V.cornAt[0], V.cornAt[1]]; });
let lastN = -1;
for (let i = 0; i < 24 * 40; i++) {
  const st = await p.evaluate(c => { const f = window.__farm, V = f.geeseTrust.V(), G = f.geese().geese; window.__T = Math.round(window.__T + 1000 / 24); f.step(1 / 24, 1); f.gameTick(window.__T, false);
    const near = G.some(g => Math.hypot(g.pos.x - c[0], g.pos.z - c[1]) < 2.2); if (!window.__NOPIC && near && (window.__k = (window.__k || 0) + 1) % (window.__EVERY || 1) === 0) { f.lookAt(c[0], c[1], window.__SZ || 1.5); f.draw(); } return { near, n: V ? V.grains().length : -1, ate: V ? V.ate() : null, ph: V ? V.phase : null, acts: G.map(g => g.act + (g.pecks || 0)), stg: G.map(g => g.task && g.task.stage), dbg: G.map(g => [+Math.hypot(g.pos.x - c[0], g.pos.z - c[1]).toFixed(2), g.task && g.task.grain ? 1 : 0, g.task && +(g.task.gt || 0).toFixed(1), +g.vs.toFixed(2), g.task && g.task.side ? 1 : 0]) }; }, c);
  if (st.n !== lastN || i % 12 === 0) { log.push([+(i / 24).toFixed(1), st.n, st.ate, st.ph, st.acts.join('/'), st.stg.join('/'), JSON.stringify(st.dbg)]); console.log(JSON.stringify(log[log.length - 1])); lastN = st.n; }
  if (!process.env.NOPIC && st.near && i % (+process.env.EVERY || 1) === 0) await p.screenshot({ path: `${FR}/f_${String(k++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
  if (st.ate && st.n === 0 && (st.lateFor = (st.lateFor || 0)) >= 0 && i > 24 * 3) { if (!globalThis.__endAt) globalThis.__endAt = i; if (i - globalThis.__endAt > 48) break; }
  if (!st.ph && i > 48) break;
}
console.log('log', JSON.stringify(log));
console.log('frames', k, 'errors', JSON.stringify(errs.slice(0, 3)));
await b.close();

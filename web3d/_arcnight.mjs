// The arcade run's levels on film (30 Nov 2026, Audrey's "10 levels, a target each"): node _arclvfilm.mjs [OUT] (LANG=fr; LV=6;
// FILM=1 for frames). Levels 1 to LV-1 passed already; the level picker; level LV played as the planner played it (arcsim.mjs:
// /tmp/claude-0/arcmoves_LV.json, the same course, the same frames); the result: stars, the next level unlocked.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/arclv'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-03T' + (process.env.TIME || '10:00') + ':00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 360) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await p.waitForTimeout(800); await run(0.3); };
const shot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/tg_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const sheet = () => p.evaluate(() => { const u = window.__farm.gameUI(), e = document.querySelector('.gsheet:not([hidden])'); return e ? { kind: u.kind, t: e.innerText.replace(/\s+/g, ' ') } : null; });
const shelf = () => p.evaluate(() => { const c = document.querySelector('.gdec[data-decor="training_ground"]'); return c ? c.innerText.replace(/\s+/g, ' ') : null; });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=${process.env.TIME || '10:00'}&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(2) + 3; g.data.lvSeen = 2; g.save(); f.gameUI().close(); });
await close(); await p.evaluate(() => window.__farm.deco.shop('decor')); await run(0.3);
ok('level 2: no training ground on the Decorations shelf', (await shelf()) === null);
await close();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(4) + 3; g.data.lvSeen = g.level; for (const x of g.data.birds) x.trust = 3; g.save(); });
await close(); await p.evaluate(() => window.__farm.deco.shop('decor')); await run(0.3);
const sh = await shelf();
ok('from level 3: on the shelf, free, "Put it down"', sh && (fr ? /Terrain d’entraînement.*Gratuit.*L’installer/ : /Training ground.*Free.*Put it down/).test(sh), sh);
await shot('1_shelf'); await close();
// put down on her land
await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 8); f.step(1 / 30, 4); f.deco.start('training_ground'); });
await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.5); await close();
const placed = await p.evaluate(() => { const f = window.__farm, it = f.deco.items().find(q => q.id === 'training_ground'), g = f.game(); return { it, saved: (g.data.decor || []).some(d => d.id === 'training_ground'), coins: g.data.coins }; });
ok('put down on her land, free', placed.it && placed.it.shown && placed.saved, placed);
const at = placed.it.at;


const LV = +(process.env.LV || 6), moves = JSON.parse(fs.readFileSync(`/tmp/claude-0/arcmoves_${LV}.json`, 'utf8'));
const hen = await p.evaluate(([LV, SIL, FIT, EN]) => { const f = window.__farm, g = f.game(), b = g.raceHens()[0]; b.trust = 3; if (EN) { const d = new Date(Date.now()); b.en = EN; b.end = '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); } b.sk = { d: (LV - 1) * 30 }; g.data.runSeen = ['arcade']; g.data.trainSeen = true;
  if (SIL) b.breed = 'sil'; const best = [150, 170, 140, 180, 230, 260, 250, 330, 400]; b.arc = {}; for (let n = 1; n < LV; n++) b.arc[n] = best[n - 1]; g.save(); return b.id; }, [LV, process.env.SIL === '1', +(process.env.FIT || 62), +(process.env.EN || 0)]);      // (her own levels: 1 Dec 2026)
await close();
const tp = await p.evaluate(at => window.__farm.toScreen(at[0], 0.3, at[1]), at);
await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
await shot('a_runs');
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
const k0 = await p.evaluate(() => window.__farm.gameUI().kind);
if (k0 === 'trainhelp') { await p.evaluate(() => document.querySelector('[data-traingo]').click()); await run(0.3); }
await shot('b_levels');

await p.evaluate(LV => document.querySelector(`.gsheet:not([hidden]) [data-level="${LV}"]`).click(), LV);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
const rows = []; let shotN = 0, names0 = null;
for (let f = 0; f < 70 * 30; f++) {
  const st = await p.evaluate(moves => { const f = window.__farm, S = f.showDay(); if (!S) return null;
    const k = Math.round(S.t * 30); S._rel = S._rel || {};
    for (const m of moves) if (m.f === k) { if (m.a === 'tap') { S.press(); S._rel[k + 2] = 1; } else if (m.a === 'big') { S.press(); S._rel[k + m.hold] = 1; } else { S.press(); S.down(); S._rel[k + (m.hold || 4)] = 1; } }
    if (S._rel[k]) S.release();
    const t0 = performance.now(); window.__T += 1000 / 30; f.step(1 / 30, 1); f.gameTick(window.__T, false); const t1 = performance.now(); f.glInfo(true); if (k % 3 === 0) f.draw(); const t2 = performance.now(); let meshes = 0; if (k % 60 === 0) S.group.traverse(o => { if (o.isMesh && o.visible) meshes++; });
    return { k, ph: S.phase, t: S.t0 !== undefined ? S.t - S.t0 : -1, v: S.v, step: t1 - t0, draw: t2 - t1, n: S.things.length, c: S.corns.length, meshes, ...f.glInfo() }; }, moves);
  if (!st) break;
  rows.push(st);
  if (!names0 && st.t > 0) names0 = await p.evaluate(() => window.__farm.glInfo(false, true));
  if (process.env.WIDE && shotN < 6 && st.t >= shotN * 3 + 2 && st.k % 3 === 0) { await p.evaluate(sz => { const f = window.__farm, S = f.showDay(), c = S.centre(); f.lookAt(c.x, c.z, sz); f.draw(); }, +process.env.WIDE); await p.screenshot({ path: `${OUT}/wide_${shotN}.jpg`, type: 'jpeg', quality: 80 }); shotN++; }
  else if (!process.env.WIDE && shotN < 25 && st.t >= shotN * 1.5 + 1 && st.k % 3 === 0) { await p.screenshot({ path: `${OUT}/night_${String(shotN).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); shotN++; }
  if (st.ph === 'end' && (await p.evaluate(() => window.__farm.gameUI().kind === 'trainres'))) break;
  if (process.env.STOP && st.t > +process.env.STOP) break;
  if (process.env.MOMENTS) { const m = await p.evaluate(() => { const S = window.__farm.showDay(); return { dk: S.dk || 0, big: S.things.some(T => T.arrow && T.h > 0.25 && T.x - S.hen.root.position.x < 1.4) }; });
    if (m.dk > 0.9 && !globalThis.__dshot) { globalThis.__dshot = 1; await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: `${OUT}/duck.jpg`, type: 'jpeg', quality: 85 }); }
    if (m.big && !globalThis.__bshot) { globalThis.__bshot = 1; await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: `${OUT}/big.jpg`, type: 'jpeg', quality: 85 }); } }
  if (process.env.KEYCHECK && !globalThis.__kc && st.t > 1.2 && st.t < 4) { globalThis.__kc = 1;
    const tip = await p.evaluate(() => document.querySelector('.grace-tip').textContent);
    const cam0 = await p.evaluate(() => window.__farm.viewState ? JSON.stringify(window.__farm.viewState()) : null);
    await p.keyboard.down(' '); let air = false; for (let j = 0; j < 12 && !air; j++) { await p.evaluate(() => { const f = window.__farm; window.__T += 1000 / 30; f.step(1 / 30, 1); }); air = await p.evaluate(() => window.__farm.showDay().air); } await p.keyboard.up(' ');
    for (let j = 0; j < 40; j++) await p.evaluate(() => { const f = window.__farm; window.__T += 1000 / 30; f.step(1 / 30, 1); });
    await p.keyboard.down('ArrowDown'); await p.evaluate(() => { const f = window.__farm; window.__T += 1000 / 30; f.step(1 / 30, 1); }); const duck = await p.evaluate(() => window.__farm.showDay().duck); await p.keyboard.up('ArrowDown');
    const c0 = await p.evaluate(() => { const f = window.__farm, c = f.showDay().centre(); return f.toScreen(c.x, 0.3, c.z).map(Math.round); });
    await p.mouse.move(600, 300); await p.mouse.down(); await p.mouse.move(600, 500, { steps: 6 }); await p.mouse.up(); await p.mouse.wheel(0, 300);
    await p.evaluate(() => { const f = window.__farm; window.__T += 1000 / 30; f.step(1 / 30, 1); }); const c1 = await p.evaluate(() => { const f = window.__farm, c = f.showDay().centre(); return f.toScreen(c.x, 0.3, c.z).map(Math.round); });
    console.log('KEYCHECK', JSON.stringify({ tip, air, duck, c0, c1 }));
  }
}
await p.waitForTimeout(400); await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (an endless one) */ } })); await p.screenshot({ path: `${OUT}/result.png` });
fs.writeFileSync(`${OUT}/probe.json`, JSON.stringify(rows));
const R = rows.filter(r => r.t > 0 && r.k % 3 === 0), med = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
console.log('meshes', JSON.stringify(R.filter(r => r.meshes).map(r => r.meshes)), 'calls', JSON.stringify(R.filter((r, i) => i % 90 === 0).map(r => r.calls)));
console.log('frames', R.length, 'calls med', med(R.map(r => r.calls)), 'max', Math.max(...R.map(r => r.calls)), 'tris', med(R.map(r => r.tris)), 'geos start/end', R[0].geos, R[R.length - 1].geos, 'progs', R[0].progs, R[R.length - 1].progs);
console.log('step ms med', med(R.map(r => r.step)).toFixed(2), 'max', Math.max(...R.map(r => r.step)).toFixed(1), 'draw ms med', med(R.map(r => r.draw)).toFixed(1), 'max', Math.max(...R.map(r => r.draw)).toFixed(1));
const spikes = R.filter(r => r.draw > 3 * med(R.map(x => x.draw)) || r.step > 10).map(r => [r.t.toFixed(2), r.step.toFixed(1), r.draw.toFixed(0), r.progs, r.geos]);
console.log('spikes', JSON.stringify(spikes.slice(0, 30)));
{ const n1 = await p.evaluate(() => window.__farm.glInfo(false, true)); console.log('new programs in the run', JSON.stringify(n1.filter(x => !names0.includes(x)))); }
console.log('errors', JSON.stringify(errs));
await b.close();

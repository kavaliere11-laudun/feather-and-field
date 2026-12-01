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
const T0 = new Date('2026-12-01T10:00:00+00:00').getTime();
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
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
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
const hen = await p.evaluate(LV => { const f = window.__farm, g = f.game(), b = g.raceHens()[0]; b.trust = 3; b.fit = 62; g.data.runSeen = ['arcade']; g.data.trainSeen = true;
  const best = [150, 170, 140, 180, 230, 260, 250, 330, 400]; b.arc = {}; for (let n = 1; n < LV; n++) b.arc[n] = best[n - 1]; g.save(); return b.id; }, LV);      // (her own levels: 1 Dec 2026)
await close();
const tp = await p.evaluate(at => window.__farm.toScreen(at[0], 0.3, at[1]), at);
await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
await shot('a_runs');
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
const k0 = await p.evaluate(() => window.__farm.gameUI().kind);
if (k0 === 'trainhelp') { await p.evaluate(() => document.querySelector('[data-traingo]').click()); await run(0.3); }
await shot('b_levels');
const FILM = process.env.FILM === '1';
let fr0 = 0;
const film = async n => { if (!FILM) return; for (let i = 0; i < n; i++) await p.screenshot({ path: `${OUT}/f_${String(fr0++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
await film(1);
await p.evaluate(LV => document.querySelector(`.gsheet:not([hidden]) [data-level="${LV}"]`).click(), LV);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
const AT = (process.env.AT || '4,12,20').split(',').map(Number); let shotN = 0;
for (let f = 0; f < 80 * 30; f++) {
  const st = await p.evaluate(moves => { const f = window.__farm, S = f.showDay(); if (!S) return null;
    const k = Math.round(S.t * 30); S._rel = S._rel || {};
    for (const m of moves) if (m.f === k) { if (m.a === 'tap') { S.press(); S._rel[k + 2] = 1; } else if (m.a === 'big') { S.press(); S._rel[k + m.hold] = 1; } else { S.press(); S.down(); S._rel[k + (m.hold || 4)] = 1; } }
    if (S._rel[k]) S.release();
    window.__T += 1000 / 30; f.step(1 / 30, 1); f.gameTick(window.__T, false); f.draw();
    return { k, ph: S.phase, t: S.t0 !== undefined ? S.t - S.t0 : -1, met: S.met, clean: S.clean, corn: S.corn, eggs: S.eggs, tip: (document.querySelector('.grace-tip') || {}).textContent || '' }; }, moves);
  if (!st) break;
  const WIN = (process.env.WIN || '0-12').split('-').map(Number);
  if (FILM && ((st.t >= WIN[0] && st.t < WIN[1]) || st.ph === 'end')) await film(1);
  else if (!FILM && shotN < AT.length && st.t >= AT[shotN]) { await p.screenshot({ path: `${OUT}/c_run${shotN}${fr ? '_fr' : ''}.png` }); console.log('shot', shotN, JSON.stringify(st)); shotN++; }
  if (st.ph === 'end' && (await p.evaluate(() => window.__farm.gameUI().kind === 'trainres'))) { console.log('end', JSON.stringify(st)); break; }
}
await run(0.6); await shot('d_result'); await film(1);
console.log('result', JSON.stringify(await sheet()), 'open', await p.evaluate(id => window.__farm.game().arcOpen(window.__farm.game().bird(id)), hen));
console.log('frames', fr0, 'errors', JSON.stringify(errs));
await b.close();

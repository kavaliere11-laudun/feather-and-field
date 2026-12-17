// Where she lines up on the obstacle course (17 Dec 2026, Audrey, her picture of level 5: "For this one the starting position of the
// hen is in the water"): node trainstarttest.mjs (LANG=fr; W, H). The training ground on her land, her Course level 10; each of the
// ten levels started: she lines up out of the water (no stepping stone within reach of her start) and clear of every other obstacle;
// skipped. No page errors. (From runstest.mjs.)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/trainstarttest'; fs.mkdirSync(OUT, { recursive: true });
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

const S0 = () => p.evaluate(() => window.__farm.showDay());
const hen = await p.evaluate(() => { const g = window.__farm.game(), b = g.raceHens()[0]; b.trust = 3; g.save(); return b.id; });
// (3 Dec 2026, "Yes, as drawn": her Course level opens the course's ten levels; her first run of the day adds to it; every run uses energy)
const AT = await p.evaluate(() => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(L => L ? window.__farm.game().skillPtsAt(L) : 0));      // (where each level starts: the new levels, 7 Dec 2026)
const setLv = (L, more = {}) => p.evaluate(([id, P, more]) => { const g = window.__farm.game(), b = g.bird(id); b.sk = { c: P }; delete b.skd; delete b.en; delete b.end; Object.assign(b, more); g.save(); }, [hen, AT[L], more]);
const tp = await p.evaluate(at => window.__farm.toScreen(at[0], 0.3, at[1]), at);
const openRuns = async () => { await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3); await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
  await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="course"]').click()); await run(0.2);      // (the Dash and the Obstacle course first; the course's ten levels)
  return p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: s.innerText.replace(/\s+/g, ' '), tiles: [...s.querySelectorAll('[data-level]')].map(t => [+t.dataset.level, t.matches('button')]), scroll: [s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) }; }); };
await setLv(1);
let rp = await openRuns();
ok('her Course level 1: the course\'s ten levels, level 1 open, the others locked "at her level n"', rp.kind === 'crslv' && rp.tiles.length === 10 && rp.tiles.every(([n, o]) => o === (n === 1)) && (fr ? /à son niveau 2/ : /at her level 2/).test(rp.t), rp);
await shot('1_runs_locked');
await setLv(10);
rp = await openRuns();
ok('her Course level 10: all ten open, each its run\'s name, no scrolling', rp.tiles.every(([, o]) => o) && (fr ? /Course de haies.*Slalom.*Agility/i : /Hurdle dash.*Cone slalom.*Stepping stones.*Agility course/).test(rp.t) && !rp.scroll, rp);
await shot('2_runs');
for (let L = 1; L <= 10; L++) {
  await setLv(10); await openRuns();
  await p.evaluate(n => document.querySelector(`.gsheet:not([hidden]) [data-level="${n}"]`).click(), L); await run(0.3);
  const c = await sheet();
  if (c && c.kind === 'trainhelp') { await p.evaluate(() => { const q = document.querySelector('.gsheet:not([hidden]) [data-traingo]'); if (q) q.click(); }); await run(0.3); }
  await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.tap; }, null, { timeout: 60000 });
  const w = await p.evaluate(() => { const S = window.__farm.showDay(), Ln = S.K.LEN; let near = 9, on = 9; for (const H of S.st) for (const c of [H.s, H.s - Ln]) { const d = Math.abs(S.s0 - c); if (H.k === 'stone') near = Math.min(near, d); else on = Math.min(on, d); } const H0 = S.st[0], t0 = H0 ? (H0.s - S.leadOf(H0) - S.s0) / S.speed : 9; return { near: +near.toFixed(2), on: +on.toFixed(2), s0: +S.s0.toFixed(2), stones: S.st.filter(H => H.k === 'stone').length, t0: +t0.toFixed(2), cue: 1.3, warm: S.warm.length }; });
  if (L === 5 || L === 8) await shot('level' + L + '_start');
  ok(`level ${L}: she lines up out of the water (no stone within reach), clear of every obstacle; the first ring still has its time (2 s)`, w.near > 0.45 && w.on > 0.2 && w.t0 >= 1.99, w);
  if (w.warm) { const hop = await p.evaluate(() => { const f = window.__farm, S = f.showDay(), W = S.warm.map(o => ({ c: o.c, k: o.H.k })); let through = 0, wade = 0; const n0 = W.length;
      for (let i = 0; i < 30 * 8 && S.s < 0.05; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); if (S.wade > 0) wade++; for (const o of W) if (Math.abs(S.s - o.c) < 0.03 && !S.air && !S.fx) through++; }
      return { n0, kinds: W.map(o => o.k).join(), left: S.warm.length, through, wade, next: S.next, jumps: S.jumps.length }; });
    ok(`level ${L}: she sets off and takes what lies before the start line by herself (${hop.kinds}: hopped, jumped or round, never through; no tap, nothing counted)`, hop.left === 0 && !hop.through && !hop.wade && hop.next === 0 && hop.jumps === 0, hop); }
  await p.evaluate(() => { const S = window.__farm.showDay(); if (S && S.skip) S.skip(); }); await run(1.5); await close(); await run(0.5);
}
ok('no page errors', errs.length === 0, errs.slice(0, 3));
await b.close();
console.log(fails ? 'FAILED ' + fails : 'ALL PASS');

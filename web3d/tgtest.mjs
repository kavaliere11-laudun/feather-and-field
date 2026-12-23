// The training ground on the farm (29 Nov 2026, Audrey: "the training ground should also be in the farm somewhere, and the
// farmer can click on it and choose which chicken to train"; her choices "Put it where you like, free", "Right there on the
// farm", the picture "Yes, as drawn"): node tgtest.mjs [OUT] (LANG=fr; W, H)
// Level 2: not on the Decorations shelf. Level 3: there, free ("Put it down"); put down on her land with its circuit (four
// hurdles); a tap on it: "Who's training?", her hens with Train her; picked: How training works the first time, then her
// laps right there on the farm (the course's own frame, the view on it, her real self and the farmer at home hidden while she
// runs); every ring tapped green: 8 clean jumps (two laps), the result, her fitness up; back to the farm as it was. The picker after:
// that hen trained today (no Train; her tile opens the arcade run for practice), the other still can. Save checks: the training ground before level 3 dropped, kept
// from 3. A reload keeps it, its circuit too. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/tgtest'; fs.mkdirSync(OUT, { recursive: true });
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
const sheet = () => p.evaluate(async () => { await new Promise(done => { const t0 = performance.now(), go = () => { const g = document.querySelector('.gsheet:not([hidden]) .gsk-grow .gsk-g'); if (!g || g.textContent === g.getAttribute('aria-label') || performance.now() - t0 > 8000) done(); else setTimeout(go, 100); }; go(); }); const u = window.__farm.gameUI(), e = document.querySelector('.gsheet:not([hidden])'); return e ? { kind: u.kind, t: e.innerText.replace(/\s+/g, ' ') } : null; });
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
await p.evaluate(at => { const f = window.__farm; f.lookAt(at[0], at[1] + 0.3, 3.2); for (let i = 0; i < 10; i++) f.step(1 / 30, 2); f.draw(); }, at);
await shot('2_farm');
// a tap on it: the hens to pick from
const tp = await p.evaluate(at => window.__farm.toScreen(at[0], 0.3, at[1]), at);
await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
let s = await sheet();
const picks = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) [data-train]')].map(b => b.dataset.train));
const noScroll = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return ![s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }); });
ok('a tap on it: "Who\'s training?", her two hens with Train her, Move, no scrolling', s && s.kind === 'trainpick' && (fr ? /Qui s’entraîne/ : /Who’s training/).test(s.t) && picks.length === 2 && /Move|Déplacer/.test(s.t) && noScroll, { s, picks, noScroll });
await shot('3_pick');
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), picks[0]); await run(0.2); await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) [data-run="course"]'); if (c) c.click(); }); await run(0.2); await p.evaluate(() => { const r = document.querySelector('.gsheet:not([hidden]) [data-level="1"]'); if (r) r.click(); }); await run(0.2);      // (30 Nov 2026: which run: the hurdle dash)
s = await sheet();
ok('her first session: How training works', s && s.kind === 'trainhelp', s);
await p.evaluate(() => document.querySelector('[data-traingo]').click());
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.tap; }, null, { timeout: 60000 });
await run(0.6);
const on = await p.evaluate(id => { const f = window.__farm, S = f.showDay(), c = S.centre(), v = f.viewAt(), real = f.allBirds ? null : null; return { farm: !!S.G.farm, hurdles: S.hurdles.length, near: Math.hypot(v[0] - c.x, v[1] - c.z) < 2, showday: document.body.classList.contains('showday'), farmerHome: f.farmLifeShown ? f.farmLifeShown() : null }; }, picks[0]);
ok('her laps right there on the farm: the training ground\'s own circuit (four hurdles), the view on it', on.farm && on.hurdles === 4 && on.near && on.showday, on);
// (6 Dec 2026, Audrey: "Look the farmer is on the way": he stood in the middle of the oval, between you and her on its far side)
const fpos = await p.evaluate(() => { const f = window.__farm, S = f.showDay(), T = S.S, P = S.farmer.pos, w = S.farmer.root.getWorldPosition(new S.farmer.root.position.constructor()), fs = f.toScreen(w.x, 0, w.z), c = S.centre(), cs = f.toScreen(c.x, 0, c.z);
  const dx = P.x - T.cx, dz = P.z - T.cz, co = Math.cos(-T.tilt), si = Math.sin(-T.tilt), X = dx * co - dz * si, Z = dx * si + dz * co;
  return { feet: +fs[1].toFixed(0), centre: +cs[1].toFixed(0), out: +((X / (T.a + 0.3)) ** 2 + (Z / (T.b + 0.3)) ** 2).toFixed(2) }; });
ok('the farmer outside the oval, at its far end or its far side as you look at it: never between you and her', fpos.out > 1 && fpos.feet <= fpos.centre + 10, fpos);
await run(1.4);
let seen = { ring: 0, late: 0, firstCue: null, endRing: false };
for (let i = 0; i < 2500; i++) {
  const st = await p.evaluate(() => { const S = window.__farm.showDay(), R = document.querySelector('.gtrain-ring'); return S && S.tap ? { ph: S.phase, t: S.t, cue: S.cue ? { k: S.cue.k, tapped: S.cue.tapped } : null, n: S.jumps.length, ring: !!(R && !R.hidden), after: S.next >= S.laps * S.st.length } : null; });
  if (st && st.cue && seen.firstCue === null) seen.firstCue = +(st.t - 1.6).toFixed(2);
  if (st && st.cue && st.after) seen.late++;
  if (st && st.ph === 'end') { seen.endRing = st.ring; }
  if (!st || st.ph === 'end') break;
  if (st.cue && st.ring) seen.ring++;
  if (st.cue && !st.cue.tapped && st.cue.k >= 0.8) { if (!seen.shot) { seen.shot = true; await shot('4_ring'); } await p.touchscreen.tap(W / 2, H / 2); }
  await run(st.cue ? 1 / 15 : 0.25);
}
for (let i = 0; i < 20 && !(await p.evaluate(() => window.__farm.gameUI().kind === 'trainres')); i++) await run(0.5);
s = await sheet();
const fit = await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); return { pts: g.skillPts(b, 'c'), today: g.skillToday(b, 'c'), en: g.energy(b) }; }, picks[0]);
ok('every ring tapped green: 8 clean jumps of 8 (two laps at level 1 since 4 Dec 2026), the result, her Course level +10 (counted today), her energy 60', s && s.kind === 'trainres' && (fr ? /8 sauts nets sur 8/ : /8 clean jumps of 8/).test(s.t) && fit.pts === 10 && fit.today && fit.en === 60 && seen.ring > 20, { s, fit, seen });
await shot('5_result');
// (6 Dec 2026, Audrey: "When it starts there is no time to tap for the first obstacle"; "The end is confusing it looks like it's going on")
ok('the first ring comes up a moment after "Go!" (0.6 s or more), so it grows the whole way', seen.firstCue !== null && seen.firstCue >= 0.6, seen);
ok('after her last obstacle: no ring (none for the next lap\'s first), none at the end', seen.late === 0 && !seen.endRing, seen);
await close(); await run(1);
const back = await p.evaluate(() => ({ show: !!window.__farm.showDay(), cls: document.body.classList.contains('showday'), ground: !!window.__farm.deco.items().find(q => q.id === 'training_ground') }));
ok('closed: back to the farm, the training ground still there', !back.show && !back.cls && back.ground, back);
await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
const again = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) [data-trainee]')].map(t => [t.dataset.trainee, t.matches('[data-train]') || !!t.querySelector('[data-train]'), t.innerText.replace(/\s+/g, ' '), (t.querySelector('img') || {}).src || '']));      // (30 Nov 2026: the tile itself the button, her own picture)
ok('the picker after: both still tapped; hers her course level (🚧 1, no tick: every run counts since 7 Dec 2026)', again.length === 2 && again.some(x => x[0] === picks[0] && x[1] && /🚧 1\b/.test(x[2]) && !/✓/.test(x[2])) && again.some(x => x[0] !== picks[0] && x[1]), again);
await close();
// (30 Nov 2026, Audrey: "a photo of the single chicken", "for how long is the training going on?", "When I train the chicken
// jumps even when I don't tap this is not ok" (her choice "Runs round it, no ⚡"), "if the player decides to skip it the
// chicken doesn't get the experience"): each tile her own hen's picture; the lap at the top; Skip: nothing counted, her laps
// kept; her laps with no tap: round every hurdle, no jump, no ⚡
ok('each tile: her own hen\'s picture (one hen)', again.every(x => /\/book\/hen\//.test(x[3])), again.map(x => x[3]));
const other = again.find(x => x[0] !== picks[0])[0];
const state2 = () => p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); return { fit: g.skillPts(b, 'c'), today: g.skillToday(b, 'c'), en: g.energy(b), xp: g.data.xp }; }, other);
const before2 = await state2();
await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), other); await run(0.2); await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) [data-run="course"]'); if (c) c.click(); }); await run(0.2); await p.evaluate(() => { const r = document.querySelector('.gsheet:not([hidden]) [data-level="1"]'); if (r) r.click(); }); await run(0.2);      // (30 Nov 2026: which run: the hurdle dash)
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.tap; }, null, { timeout: 60000 }); await run(3.5);
const lapTip = await p.evaluate(() => { const e = document.querySelector('.grace-tip'); return e && !e.hidden ? e.textContent : ''; });
ok('under way: which lap of two, at the top', (fr ? /Tour 1 sur 2/ : /Lap 1 of 2/).test(lapTip), lapTip);
const pills = () => p.evaluate(() => { const g = document.querySelector('.gstat'), t = document.querySelector('.grace-tip'); if (!g || !t) return null; const a = g.getBoundingClientRect(), b = t.getBoundingClientRect(), on = getComputedStyle(g).visibility === 'visible';
  return { on, overlap: on && !t.hidden && a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom }; });
const pl = await pills();
ok('…the level and coins away while it runs (nothing under the line at the top: 9 Dec 2026)', pl && !pl.on && !pl.overlap, pl);
await p.evaluate(() => document.querySelector('.gskip').click()); await run(4);
const plBack = await pills();
ok('…and back on the farm after', plBack && plBack.on, plBack);
const sk = await state2(), skHint = await p.evaluate(() => (window.__hints || []).slice(-3).join(' | ')), skOpen = await p.evaluate(() => ({ show: !!window.__farm.showDay(), kind: window.__farm.gameUI().kind }));
ok('Skip: back on the farm, nothing counted (no level, no XP, no energy used), said', !skOpen.show && skOpen.kind !== 'trainres' && sk.fit === before2.fit && !sk.today && sk.en === 100 && sk.xp === before2.xp && (fr ? /rien de compté/ : /nothing counted/).test(skHint), { before2, sk, skHint, skOpen });
await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), other); await run(0.2); await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) [data-run="course"]'); if (c) c.click(); }); await run(0.2); await p.evaluate(() => { const r = document.querySelector('.gsheet:not([hidden]) [data-level="1"]'); if (r) r.click(); }); await run(0.2);      // (30 Nov 2026: which run: the hurdle dash)
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.tap; }, null, { timeout: 60000 });
const rnd = { off: 0, air: 0, laps: 0 };
for (let i = 0; i < 4000; i++) {
  const st = await p.evaluate(() => { const S = window.__farm.showDay(); return S && S.tap ? { ph: S.phase, off: S.off, air: !!S.air, lap: S.lapNow() } : null; });
  if (!st || st.ph === 'end') break;
  rnd.off = Math.max(rnd.off, st.off); if (st.air) rnd.air++; rnd.laps = Math.max(rnd.laps, st.lap);
  if (rnd.off > 0.3 && !rnd.shot) { rnd.shot = true; await shot('6_round'); }
  await run(0.1);
}
for (let i = 0; i < 20 && !(await p.evaluate(() => window.__farm.gameUI().kind === 'trainres')); i++) await run(0.5);
const nt = await sheet(), ntS = await state2();
ok('no tap at all: round every hurdle (out to its end, never in the air), 0 clean jumps of 8, 0 / 100: her day counted with nothing gained, energy used', rnd.off > 0.35 && rnd.air === 0 && rnd.laps === 2 && nt && nt.kind === 'trainres' && (fr ? /0 saut net sur 8|0 sauts nets sur 8/ : /0 clean jumps of 8/).test(nt.t) && ntS.fit === before2.fit && ntS.today && ntS.en === 60, { rnd, nt, ntS });
await close(); await run(1);
// save checks
const chk = await p.evaluate(() => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), tg = o => (o.decor || []).some(x => x.id === 'training_ground');
  const lo = JSON.parse(JSON.stringify(d)); lo.xp = f.xpFor(2) + 1; return { good: tg(f.check(d)), level2: tg(f.check(lo)) }; });
ok('save checks: kept from level 3; before it, dropped', chk.good && !chk.level2, chk);
// a reload keeps it, its circuit too
await p.evaluate(() => window.__farm.game().save());
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close();
const rl = await p.evaluate(() => { const f = window.__farm, it = f.deco.items().find(q => q.id === 'training_ground'); return { it: !!it }; });
ok('a reload: the training ground still on her land', rl.it, rl);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? 'FAILS ' + fails : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

// The Sunday games (30 Nov 2026, 21:52, Audrey: "keep the 3 games, the race, the little loop with objects and the arcade. The 3
// available on Sunday. Bigger prize if you win the three. Different prizes, win with 3 chickens different, win with the same chicken
// … choose the level of competition depending on how good your chicken is"; her choices "Village, County, National", "Play most,
// form matters", the four pictures "Yes, as drawn"): node suntest.mjs [OUT] (LANG=fr; W, H). A Sunday at level 8 with the Rhode
// Island Reds and the Buff Orpingtons: who's going in the obstacle course (her Friendly hens only, the best form first; Village open
// to all, County and National shut for a hen not ready, "not yet for her"); County: its fee paid as she goes in, the stepping stones
// on the show field (not her training ground); Skip: the fee back, nothing counted; the track dash in County with no finger: level
// 6, her score out of 100 (her play and form), the four in order, 4th, paid a little, saved; her ✓ in it after; the Triple crown
// (one hen first in all three: her three prizes three times over, her champion's sash on her card); the Clean sweep (three hens first
// in one each: their prizes twice over); not a Sunday: shut; save checks; no page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/suntest'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000);
const T0 = new Date('2026-12-06T10:00:00+00:00').getTime();      // (a Sunday)
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 420) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const shot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/sg_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const sheet = () => p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); return S ? { kind: window.__farm.gameUI().kind, t: S.innerText.replace(/\s+/g, ' ') } : null; });
const scrolls = () => p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); return !!S && [S, ...S.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(8) + 3; g.data.lvSeen = 8; g.data.raceHelp = true; g.data.coins = 2000; g.save(); f.gameUI().close(); });
for (let i = 0; i < 6; i++) { await run(1.5); await close(); }
// the Buff Orpingtons' coop put down
await p.evaluate(() => window.__farm.place('orp')); await run(1);
for (let k = 0; k < 10 && !(await p.evaluate(() => window.__farm.move.state().ok)); k++) await p.evaluate(k => { const f = window.__farm, M = f.move.state(); f.move.to(M.at.x + [3, -3, 0, 0, 5, -5, 5, -5, 8, -8][k], M.at.z + [0, 0, 3, -3, 5, 5, -5, -5, 0, 0][k]); }, k);
await p.evaluate(() => window.__farm.move.place()); await run(1.5); await close();
// her hens: A at her best (a Best friend, ⚡⚡⚡⚡, her favourite feed, a treat), B Trusting ⚡⚡⚡, C Friendly and untrained, D Shy, E Trusting
const H5 = await p.evaluate(() => { const g = window.__farm.game(), now = window.__T, hens = g.data.birds.filter(b => b.sex === 'h');
  const set = (b, trust, fit) => { b.trust = trust; delete b.fit; const P = g.skillPtsAt(1 + Math.floor(Math.round(fit * 2.7) / 30)); b.sk = { d: P, c: P }; };      // (the same levels on the new points, 7 Dec 2026)      // (3 Dec 2026: her two levels; fit 90 → level 9, 65 → 6, 10 → 1)
  const [A, B2, C, D, E] = hens; set(A, 15, 90); set(B2, 8, 65); set(C, 3, 10); set(D, 0, 0); if (E) set(E, 8, 70);
  for (const c of g.data.coops) { c.treat = { t: now, crop: 'carrot' }; c.feed = g.feedCap(c); c.fedAt = now; delete c.open; }
  g.coop(A.coop).fav = { t: now, crop: 'carrot' }; g.save();
  return { ids: hens.map(b => b.id), names: hens.map(b => b.name), forms: hens.map(b => g.form(b)), n: hens.length }; });
ok('five hens on the farm (the Reds and the Orpingtons)', H5.n >= 4, H5);
const [A, B2, C, D, E] = H5.ids;
// the card, then who's going in the obstacle course
await p.evaluate(() => window.__farm.feteDay()); await run(0.3);
await shot('1_card');
await p.evaluate(() => document.querySelector('[data-sgenter="course"]').click()); await run(0.2);
const pk = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, ids: [...S.querySelectorAll('[data-sghen]')].map(t => t.dataset.sghen), cls: [...S.querySelectorAll('[data-sgcls]')].map(t => [t.dataset.sgcls, t.matches('button')]) }; });
ok('who\'s going in the obstacle course: her Friendly hens only (not the Shy one), the best form first (A); for A all three classes open', pk.kind === 'sunenter' && pk.ids[0] === A && !pk.ids.includes(D) && pk.ids.includes(C) && pk.cls.every(c => c[1]) && !(await scrolls()), pk);
await shot('2_who');
await p.evaluate(id => document.querySelector(`[data-sghen="${id}"]`).click(), C); await run(0.1);
const pc = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); return [...S.querySelectorAll('[data-sgcls]')].map(t => [t.dataset.sgcls, t.matches('button'), t.innerText.replace(/\s+/g, ' ')]); });
ok('C (Friendly, untrained): Village open; County and National shut with a padlock', pc[0][1] && !pc[1][1] && !pc[2][1] && /🔒/.test(pc[1][2]) && /🔒/.test(pc[2][2]), pc);
// B in County: the fee paid as she goes in; the stepping stones on the show field; Skip: the fee back, nothing counted
await p.evaluate(id => document.querySelector(`[data-sghen="${id}"]`).click(), B2); await run(0.1);
await p.evaluate(() => document.querySelector('[data-sgcls="c"]').click()); await run(0.1);
const goT = await p.evaluate(() => document.querySelector('[data-sggo]').textContent);
ok('B picked, County: "Enter <B> · County"', goT.includes(H5.names[1]) && (fr ? /Régional/ : /County/).test(goT), goT);
const c0 = await p.evaluate(() => window.__farm.game().data.coins);
await p.evaluate(() => document.querySelector('[data-sggo]').click()); await run(0.3);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.ctx && S.ctx.run; }, null, { timeout: 60000 });
const tr = await p.evaluate(() => { const S = window.__farm.showDay(), g = window.__farm.game(); return { run: S.ctx.run, ground: !!S.ctx.ground, coins: g.data.coins, go: g.data.fd.sg.go }; });
ok('County: its fee (50) paid as she goes in; its level\'s course (the tunnel\'s, since 4 Dec 2026) on the show field (not the training ground)', tr.run === 'agility' && !tr.ground && tr.coins === c0 - 50 && tr.go && tr.go.b === B2, { tr, c0 });
await run(3); await shot('3_course');
await p.evaluate(() => document.querySelector('.gskip').click()); await run(2);
const sk = await p.evaluate(() => { const g = window.__farm.game(); return { coins: g.data.coins, sg: g.data.fd.sg, sd: !!window.__farm.showDay() }; });
ok('Skip: the fee back, nothing counted, back to the farm', sk.coins === c0 && !sk.sg.go && sk.sg.course.length === 0 && !sk.sd, sk);
// B in the track dash, County, with no finger: level 6, her score, the four in order, paid, saved
await p.evaluate(() => window.__farm.feteDay()); await run(0.2);
await p.evaluate(() => document.querySelector('[data-sgenter="dash"]').click()); await run(0.2);
await p.evaluate(id => document.querySelector(`[data-sghen="${id}"]`).click(), B2); await run(0.1);
await p.evaluate(() => document.querySelector('[data-sgcls="c"]').click()); await run(0.1);
const c1 = await p.evaluate(() => window.__farm.game().data.coins);
await p.evaluate(() => document.querySelector('[data-sggo]').click()); await run(0.3);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
const lv = await p.evaluate(() => window.__farm.showDay().L.n);
ok('the track dash in County: level 6', lv === 6, lv);
for (let i = 0; i < 200; i++) { const k = await p.evaluate(() => window.__farm.gameUI().kind); if (k === 'sunres') break; await run(0.5); }
const rs = await p.evaluate(() => { const g = window.__farm.game(), S = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: S ? S.innerText.replace(/\s+/g, ' ') : '', rows: S ? S.querySelectorAll('.gsg-tr').length : 0, e: g.data.fd.sg.dash[0], coins: g.data.coins }; });
ok('no finger: her score out of 100 (her play, her form), the four in order, a low place, paid a little, saved', rs.kind === 'sunres' && rs.e && rs.e.b === B2 && rs.e.c === 'c' && rs.rows === 4 && rs.e.pl >= 3 && rs.e.s === Math.round(0.6 * rs.e.p + 0.4 * rs.e.f) && rs.coins === c1 - 50 + rs.e.pay && (fr ? /Votre jeu \d+ · sa forme \d+/ : /Your play \d+ · her form \d+/).test(rs.t) && !(await scrolls()), rs);
await shot('4_result');
// its OK: back to the fête's card, not the farm (6 Dec 2026, Audrey)
await p.evaluate(() => document.querySelector('[data-sunok]').click()); await run(0.6);
const back = await p.evaluate(() => ({ kind: window.__farm.gameUI().kind, show: !!window.__farm.showDay() }));
ok('OK on the result: back to the fête\'s card (not the farm)', back.kind === 'feteday' && !back.show, back);
await close(); await run(1);
// the Triple crown: A first in all three (Village, played spot on)
const crown = await p.evaluate(id => { const g = window.__farm.game(), c0 = g.data.coins, out = [];
  for (const gm of ['race', 'course', 'dash']) { g.sunGo(id, gm, 'v'); out.push(g.sunDone(id, gm, 'v', 100)); }
  return { places: out.map(r => r && r.place), pays: out.map(r => r && r.coins), crown: out[2] && out[2].crown, crowns: g.bird(id).crowns, coins: g.data.coins - c0, tc: g.data.fd.sg.tc }; }, A);
const sumA = crown.pays.reduce((a, x) => a + x, 0);
ok('the Triple crown: A first in all three, her three prizes three times over, her champion\'s sash', crown.places.every(x => x === 1) && crown.crown && crown.crown.coins === 2 * sumA && crown.coins === 3 * sumA && crown.crowns === 1 && crown.tc === A, { crown, sumA });
await p.evaluate(id => { const u = window.__farm.gameUI(); u.birdCard(window.__farm.game().bird(id)); }, A); await run(0.2);
const bc = await p.evaluate(() => window.__farm.gameUI().cardText());
ok('her card: "🏆 Triple crown ×1"', (fr ? /🏆 Triple couronne ×1/ : /🏆 Triple crown ×1/).test(bc), bc.slice(0, 200));
await close();
// the Clean sweep: C first in the course, D (now a Best friend) first in the dash (A has the race): three hens, one each
const sweep = await p.evaluate(([cId, eId]) => { const g = window.__farm.game(); for (const id of [cId, eId]) { const b = g.bird(id); b.trust = 15; b.sk = { d: g.skillPtsAt(9), c: g.skillPtsAt(9) }; } const out = [];
  g.sunGo(cId, 'course', 'c'); out.push(g.sunDone(cId, 'course', 'c', 100)); g.sunGo(eId, 'dash', 'n'); out.push(g.sunDone(eId, 'dash', 'n', 100));      // (Village already run in both by A: each game once a class, 13 Dec 2026)
  return { places: out.map(r => r && r.place), scores: out.map(r => r && r.score), sweep: out[1] && out[1].sweep, sweeps: g.data.sweeps, cs: g.data.fd.sg.cs, again: (g.sunGo(cId, 'course', 'n'), g.data.fd.sg.go) }; }, [C, E || D]);
ok('the Clean sweep: three different hens first in one game each, their prizes twice over, counted; a hen can\'t go in a game twice', sweep.places.every(x => x === 1) && sweep.sweep && sweep.sweep.hens.length === 3 && new Set(sweep.sweep.hens).size === 3 && sweep.sweeps === 1 && sweep.cs === true && !sweep.again, sweep);
await p.evaluate(() => window.__farm.feteDay()); await run(0.3);
const cardT = await p.evaluate(() => document.querySelector('.gsheet:not([hidden])').innerText.replace(/\s+/g, ' '));
ok('the card after: both bonuses "won today!", each game\'s tile with her hens and their scores, no scrolling', (fr ? /Triple couronne · gagnée aujourd’hui.*Grand chelem · gagné aujourd’hui/ : /Triple crown · won today!.*Clean sweep · won today!/).test(cardT) && !(await scrolls()), cardT);
await shot('5_card_after');
await close();
// not a Sunday: shut
const sat = await p.evaluate(id => { const g = window.__farm.game(); return g.sunWhy(g.bird(id), 'race', 'v', new Date('2026-12-05T10:00:00Z').getTime()); }, B2);
ok('not a Sunday: shut', sat === 'closed', sat);
// save checks
const chk = await p.evaluate(([a, c, d]) => { const f = window.__farm, g = f.game(), D = JSON.parse(JSON.stringify(g.data)), cock = D.birds.find(x => x.sex === 'r');
  const t = sg => { const x = JSON.parse(JSON.stringify(D)); x.fd.sg = sg; const o = f.check(x); return o.fd && o.fd.sg; };
  const e = (b, o = {}) => ({ b, c: 'v', p: 90, f: 80, s: 86, pl: 1, pay: 100, ...o });
  return { good: t({ race: [e(a)], course: [e(c)], dash: [e(d)], cs: true, tc: a }), tcGood: t({ race: [e(a)], course: [e(a)], dash: [e(a)], tc: a }),
    bad: t({ race: [e('zz9'), e(cock.id), e(a, { c: 'x' }), e(a, { p: 140 }), e(a, { pl: 7 }), e(a, { pay: 99999 }), e(a), e(a)], course: 'x', dash: [] }),
    tc: t({ race: [e(a)], course: [e(a, { pl: 2 })], dash: [e(a)], tc: a }), cs: t({ race: [e(a)], course: [e(a)], dash: [e(a)], cs: true }), go: t({ race: [], course: [], dash: [], go: { b: a, g: 'race', c: 'n' } }),
    crowns: [7, 9999].map(n => { const x = JSON.parse(JSON.stringify(D)); x.birds.find(y => y.id === a).crowns = n; return f.check(x).birds.find(y => y.id === a).crowns; }),
    sweeps: [3, 5000].map(n => f.check({ ...JSON.parse(JSON.stringify(D)), sweeps: n }).sweeps) }; }, [A, C, E || D]);
ok('save checks: good entries, the Triple crown and the Clean sweep kept; a stranger, a rooster, a bad class, a number out of range, a place out of 1 to 4, too much pay, a hen twice: dropped; a Triple crown or a Clean sweep not won: dropped; one under way kept; sashes and trophies whole numbers up to 999',
  chk.good && chk.good.race.length === 1 && !chk.good.tc && chk.tcGood.tc === A && chk.good.cs === true && chk.bad.race.length === 1 && chk.bad.race[0].b === A && chk.bad.course.length === 0 && !chk.tc.tc && !chk.cs.cs && chk.go.go && chk.go.go.c === 'n' && chk.crowns[0] === 7 && chk.crowns[1] === undefined && chk.sweeps[0] === 3 && chk.sweeps[1] === undefined, chk);
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? 'FAILS ' + fails : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

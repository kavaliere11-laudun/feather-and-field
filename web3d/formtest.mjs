// Her form for the Sunday games (30 Nov 2026, 21:52, Audrey: "the more your chicken loves you, the more odds, but not only.
// Training, food, treats, safety in the coop matters"; her choices "Play most, form matters", the Sunday games "Yes, as drawn"):
// node formtest.mjs [OUT] (LANG=fr; W, H). On a level 8 farm: a Friendly hen, untrained, her feeder full, no treat, no favourite
// feed, her coop never left open: Form 42 (♥ 50, ⚡ 0, 🌾 60, 🥕 0, 🛡️ 100), her card's Race training tab shows "Form 42", five
// little bars and the line to raise her lowest; a Best friend, ⚡⚡⚡⚡, her favourite feed and a treat today: 96; three nights left
// open with no geese or dog: 🛡️ 25 (noted for her coop); with the geese: none noted; save checks for the nights; no page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/formtest'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000);
const T0 = new Date('2026-12-02T11:00:00+00:00').getTime();      // (a Wednesday)
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 400) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const shot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/fm_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(8) + 3; g.data.lvSeen = 8; for (const b of g.data.birds) b.trust = 3; g.save(); f.gameUI().close(); });
for (let i = 0; i < 8; i++) { await run(2); await close(); }
const hen = await p.evaluate(() => { const g = window.__farm.game(), h = g.data.birds.find(b => b.sex === 'h'), c = g.coop(h.coop); delete h.fit; delete h.sk; delete c.treat; delete c.fav; delete c.open; delete c.shut; c.feed = g.feedCap(c); c.fedAt = window.__T; g.save(); return { id: h.id, name: h.name, coop: c.id, level: g.level }; });
const F = () => p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); return { form: g.form(b), parts: g.formParts(b), open: g.coop(b.coop).open || [] }; }, hen.id);
let f = await F();
ok('a Friendly hen, untrained, fed, no treat or favourite feed, never left open: Form 42 (♥ 50 ⚡ 0 🌾 60 🥕 0 🛡️ 100)', f.form === 42 && f.parts.love === 50 && f.parts.train === 0 && f.parts.food === 60 && f.parts.treat === 0 && f.parts.safe === 100, { f, hen });
// her card's Race training tab
await p.evaluate(id => { const u = window.__farm.gameUI(); u.birdCard(window.__farm.game().bird(id)); }, hen.id); await run(0.1);
await p.evaluate(() => { const t = document.querySelector('.gsheet:not([hidden]) [data-btab="train"]'); if (t) t.click(); }); await run(0.1);
const card = await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) .gform'); const s = document.querySelector('.gsheet:not([hidden])'); return c ? { t: c.innerText.replace(/\s+/g, ' '), bars: c.querySelectorAll('.gform-b').length, low: c.querySelectorAll('.gform-b i.low').length, scroll: [s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) } : null; });
ok('her card: "Form 42", five little bars (two low), the line to raise her lowest', card && (fr ? /Forme 42/ : /Form 42/).test(card.t) && card.bars === 5 && card.low === 2 && (fr ? /Entraînez-la|gâterie/ : /Train her|treat today/).test(card.t), card);
await shot('1_card');
await close();
// at her best: a Best friend, ⚡⚡⚡⚡, her favourite feed and a treat today
await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id), c = g.coop(b.coop); b.trust = 15; b.sk = { d: g.skillPtsAt(8), c: g.skillPtsAt(8) };      /* (her two levels at 8: her training part 78, 3 Dec 2026) */ c.fav = { t: window.__T, crop: 'carrot' }; c.treat = { t: window.__T, crop: 'carrot' }; g.save(); }, hen.id);
f = await F();
ok('a Best friend, ⚡⚡⚡⚡, her favourite feed and a treat today: Form 96', f.form === 96 && f.parts.love === 100 && f.parts.food === 100 && f.parts.treat === 100, f);
// three nights left open, no geese or dog
await p.evaluate(() => { const f = window.__farm, g = f.game(); delete g.data.animals; for (const c of g.data.coops) delete c.shut; g.fox().seen = '20261201'; g.save(); });
await p.evaluate(() => { const f = window.__farm, g = f.game(); window.__T += 3 * 86400e3; g.foxTick(window.__T); });
f = await F();
ok('three nights left open with no geese or dog: noted for her coop, 🛡️ 25', f.open.length === 3 && f.parts.safe === 25, f);
// with the geese the nights are guarded: nothing noted
await p.evaluate(() => { const g = window.__farm.game(); for (const c of g.data.coops) delete c.open; g.data.animals = { geese: { at: window.__T - 86400e3 * 10 } }; g.save(); window.__T += 2 * 86400e3; g.foxTick(window.__T); });
f = await F();
ok('with the geese: the nights are guarded, nothing noted, 🛡️ 100', f.open.length === 0 && f.parts.safe === 100, f);
// save checks
const chk = await p.evaluate(id => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), c = d.coops.find(x => x.id === g.bird(id).coop), t = (open) => { c.open = open; const o = f.check(d).coops.find(x => x.id === c.id); return o.open; };
  return [t(['20261201', '20261202']), t(['x', 20261201, '20261201']), t(['20991231']), t(['20261120', '20261121', '20261122', '20261123', '20261124', '20261125', '20261126', '20261127', '20261128'])]; }, hen.id);
ok('save checks: the open nights kept (night keys, none ahead of tonight, the last seven), else dropped', JSON.stringify(chk[0]) === '["20261201","20261202"]' && JSON.stringify(chk[1]) === '["20261201"]' && chk[2] === undefined && chk[3].length === 7 && chk[3][0] === '20261122', chk);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? 'FAILS ' + fails : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

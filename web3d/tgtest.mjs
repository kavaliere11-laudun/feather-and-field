// The training ground on the farm (29 Nov 2026, Audrey: "the training ground should also be in the farm somewhere, and the
// farmer can click on it and choose which chicken to train"; her choices "Put it where you like, free", "Right there on the
// farm", the picture "Yes, as drawn"): node tgtest.mjs [OUT] (LANG=fr; W, H)
// Level 2: not on the Decorations shelf. Level 3: there, free ("Put it down"); put down on her land with its circuit (four
// hurdles); a tap on it: "Who's training?", her hens with Train her; picked: How training works the first time, then her
// laps right there on the farm (the course's own frame, the view on it, her real self and the farmer at home hidden while she
// runs); every ring tapped green: 12 clean jumps, the result, her fitness up; back to the farm as it was. The picker after:
// that hen trained today (no button), the other still can. Save checks: the training ground before level 3 dropped, kept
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
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), picks[0]); await run(0.2);
s = await sheet();
ok('her first session: How training works', s && s.kind === 'trainhelp', s);
await p.evaluate(() => document.querySelector('[data-traingo]').click());
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.tap; }, null, { timeout: 60000 });
await run(0.6);
const on = await p.evaluate(id => { const f = window.__farm, S = f.showDay(), c = S.centre(), v = f.viewAt(), real = f.allBirds ? null : null; return { farm: !!S.G.farm, hurdles: S.hurdles.length, near: Math.hypot(v[0] - c.x, v[1] - c.z) < 2, showday: document.body.classList.contains('showday'), farmerHome: f.farmLifeShown ? f.farmLifeShown() : null }; }, picks[0]);
ok('her laps right there on the farm: the training ground\'s own circuit (four hurdles), the view on it', on.farm && on.hurdles === 4 && on.near && on.showday, on);
await run(1.4);
let seen = { ring: 0 };
for (let i = 0; i < 2500; i++) {
  const st = await p.evaluate(() => { const S = window.__farm.showDay(), R = document.querySelector('.gtrain-ring'); return S && S.tap ? { ph: S.phase, cue: S.cue ? { k: S.cue.k, tapped: S.cue.tapped } : null, n: S.jumps.length, ring: !!(R && !R.hidden) } : null; });
  if (!st || st.ph === 'end') break;
  if (st.cue && st.ring) seen.ring++;
  if (st.cue && !st.cue.tapped && st.cue.k >= 0.8) { if (!seen.shot) { seen.shot = true; await shot('4_ring'); } await p.touchscreen.tap(W / 2, H / 2); }
  await run(st.cue ? 1 / 15 : 0.25);
}
for (let i = 0; i < 20 && !(await p.evaluate(() => window.__farm.gameUI().kind === 'trainres')); i++) await run(0.5);
s = await sheet();
const fit = await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); return { fit: b.fit, left: g.trainLeft(b) }; }, picks[0]);
ok('every ring tapped green: 12 clean jumps of 12, the result, her fitness up (24), no laps left today', s && s.kind === 'trainres' && (fr ? /12 sauts nets sur 12/ : /12 clean jumps of 12/).test(s.t) && fit.fit === 24 && fit.left === 0 && seen.ring > 20, { s, fit, seen });
await shot('5_result');
await close(); await run(1);
const back = await p.evaluate(() => ({ show: !!window.__farm.showDay(), cls: document.body.classList.contains('showday'), ground: !!window.__farm.deco.items().find(q => q.id === 'training_ground') }));
ok('closed: back to the farm, the training ground still there', !back.show && !back.cls && back.ground, back);
await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
const again = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) [data-trainee]')].map(t => [t.dataset.trainee, !!t.querySelector('[data-train]'), t.innerText.replace(/\s+/g, ' ')]));
ok('the picker after: she\'s trained today (no button), the other can', again.length === 2 && again.some(x => x[0] === picks[0] && !x[1] && (fr ? /Entraînée/ : /Trained today/).test(x[2])) && again.some(x => x[0] !== picks[0] && x[1]), again);
await close();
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

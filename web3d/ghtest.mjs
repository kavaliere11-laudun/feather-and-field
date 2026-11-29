// The greenhouse's tomatoes (29 Nov 2026, Audrey: "Is the greenhouse doing anything ? It gives the impression that you can
// grow tomatoes", her choice "Grow tomatoes in it", the picture "Yes, as drawn"): node ghtest.mjs [OUT] (LANG=fr; W, H)
// A level-14 farm buys the greenhouse: no tomato ripe yet, no basket by its door, its plants all green; 4 hours on two ripe,
// the basket with its stars, two red on the plants; its card says so with Pick them; a day on twelve at most; a tap on it
// picks them all at once into the pantry (an XP for two), the basket gone, the plants green again; tomatoes in the pantry,
// asked for in orders, a treat for a coop; a bed can't grow them; save checks (no more than 12 ripe, never ahead of now,
// none without the greenhouse, none in a bed); a reload keeps them. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/ghtest'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-11-30T10:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 360) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await p.waitForTimeout(800); await run(0.3); };
const shot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/gh_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const later = h => p.evaluate(h => { window.__T += Math.round(h * 3600e3); sessionStorage.setItem('__T', window.__T); }, h);
const st = () => p.evaluate(() => { const f = window.__farm, T = f.deco.tomato, g = f.game(); return { n: T.n(), marker: T.marker(), plants: T.plants(), basket: g.vegBasket().tomato || 0, xp: g.data.xp, coins: g.data.coins }; });
const look = () => p.evaluate(() => { const f = window.__farm, it = f.deco.items().find(q => q.id === 'greenhouse'); f.lookAt(it.at[0], it.at[1] + 0.2, 2.2); for (let i = 0; i < 12; i++) f.step(1 / 30, 2); f.draw(); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(14) + 5; g.data.coins = 20000; g.data.lvSeen = g.level; g.save(); f.gameUI().close(); });
await close(); await run(0.3);
// bought and put down
await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 8); f.step(1 / 30, 4); f.deco.start('greenhouse'); });
await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.5); await close();
let s0 = await st();
ok('the greenhouse bought: no tomato ripe yet, no basket by the door, the plants all green', s0.n === 0 && !s0.marker && s0.plants === 0, s0);
await later(4); await run(1); await look();
let s1 = await st();
ok('4 hours on: two ripe, the basket and its stars by the door, two red on the plants', s1.n === 2 && s1.marker && s1.plants === 2, s1);
await shot('1_ripe');
await p.evaluate(() => { const f = window.__farm; f.gameUI().decorCard('greenhouse', () => {}, () => f.deco.tomato.tap()); });
const card = await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden])'); return c ? { t: c.innerText.replace(/\s+/g, ' '), pick: [...c.querySelectorAll('.gbtn')].map(x => x.textContent) } : null; });
ok('its card: two ripe tomatoes, Pick them', card && (fr ? /2 tomates mûres/ : /2 ripe tomatoes/).test(card.t) && card.pick.some(x => (fr ? /Les cueillir/ : /Pick them/).test(x)), card);
await shot('2_card'); await close();
await later(30); await run(0.5);
let s2 = await st();
ok('a day and more on: twelve at most', s2.n === 12 && s2.plants === 12, s2);
// a tap on the greenhouse: picked at once
const tap = await p.evaluate(() => { const f = window.__farm, it = f.deco.items().find(q => q.id === 'greenhouse'); f.lookAt(it.at[0], it.at[1] + 0.2, 2.2); for (let i = 0; i < 6; i++) f.step(1 / 30, 2); f.draw(); return f.toScreen(it.at[0], 0.4, it.at[1]); });
await close();
await p.touchscreen.tap(tap[0], tap[1]); await run(1);
let s3 = await st();
const said = await p.evaluate(() => (window.__hints || []).slice(-2));
ok('a tap on it: all twelve picked into the pantry (6 XP), the basket gone, the plants green, said', s3.n === 0 && s3.basket === 12 && s3.xp === s2.xp + 6 && !s3.marker && s3.plants === 0 && said.some(h => (fr ? /12 tomates dans votre garde-manger/ : /12 tomatoes to your pantry/).test(h)), { s3, said });
await shot('3_picked');
// the pantry, orders, a treat; not a bed's
const more = await p.evaluate(() => { const f = window.__farm, g = f.game(); const row = g.pantry().find(r => r.k === 'tomato');
  return { row, orderCan: g.orderCan('tomato'), bed: g.sowBed(0, 'tomato'), treat: g.treatCan(g.data.coops[0], 'tomato') }; });
ok('tomatoes on a pantry shelf, asked for in orders, a treat for a coop; a bed can\'t grow them', more.row && more.row.n === 12 && more.orderCan && more.bed === null && more.treat, more);
await p.evaluate(() => window.__farm.gameUI().pantrySheet({}));
const pan = await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden])'); return c ? c.innerText.replace(/\s+/g, ' ') : ''; });
ok('the pantry shows them', (fr ? /Tomates 12/ : /Tomatoes 12/).test(pan), pan.slice(0, 300));
await shot('4_pantry'); await close();
// save checks
const chk = await p.evaluate(() => { const f = window.__farm, g = f.game(), C = f.checkFarm || null, now = window.__T;
  const base = JSON.parse(JSON.stringify(g.data)); const out = {};
  const t = (name, fn) => { const d = JSON.parse(JSON.stringify(base)); fn(d); const r = window.__farm.check(d, now); out[name] = { t: r.tomato || null, veg: r.garden && r.garden.veg ? r.garden.veg.tomato : null, bed: r.garden ? r.garden.beds[0].crop : null }; };
  t('good', () => {}); t('too many', d => { d.tomato = { n: 99, at: now }; }); t('ahead', d => { d.tomato = { n: 1, at: now + 9e9 }; });
  t('no greenhouse', d => { d.decor = d.decor.filter(o => o.id !== 'greenhouse'); }); t('in a bed', d => { d.garden.beds[0] = { crop: 'tomato', ripe: now + 1000 }; });
  out.now = now; return out; });
ok('save checks: kept as it is; no more than 12; never ahead of now; none without the greenhouse; none in a bed', chk.good.t && chk.good.veg === 12 && chk['too many'].t.n === 12 && chk.ahead.t.at <= chk.now + 1000 && !chk['no greenhouse'].t && !chk['no greenhouse'].veg && chk['in a bed'].bed === null, chk);
// a reload keeps them
await later(3); await p.evaluate(() => window.__farm.game().save());
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close();
const s4 = await st();
ok('a reload: the pantry\'s 12 kept, two ripe again 3 hours on', s4.basket === 12 && s4.n === 2, s4);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? 'FAILS ' + fails : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

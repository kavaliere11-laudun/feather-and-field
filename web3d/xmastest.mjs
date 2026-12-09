// Christmas on the farm (9 Dec 2026, Audrey's "Winter surprises", as drawn: "Yes, put it in"): ./withserver.sh node xmastest.mjs
// [OUT]   (LANG=fr; W, H: the screen, sideways 874 x 402; PORT)
// 14 December: the stocking on the farmhouse porch, full and twinkling, its pill beside the coins; a tap on it: its card (day
// 1 of 24, today's gift on its button); taken: the gift's coins, the stocking hanging flat, its word; tapped again: "opened
// today"; a reload: kept, unflagged; the next day: full again, day 2. Christmas morning: no stocking, the present by the door
// and its pill; a tap: its card (the snowman, the coins, an egg more from every hen); opened: +500 coins, the stocking gone,
// the snowman to put down: put down, on the farm while the snow lies; every hen's extra egg on its way; a reload: unflagged, no
// present. A save with a stocking opened more times than days, or the snowman with no Christmas: checked and flagged. March:
// the snowman away till next winter (his place kept). The Decorations shelf: the snowman, "Yours to keep". No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/farmer/xmastest', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-14T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const at = iso => p.evaluate(t => { window.__T = t; sessionStorage.setItem('__T', t); }, new Date(iso).getTime());
const shoot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/xmas_${n}${fr ? '_fr' : ''}.png`, timeout: 90000 }).catch(e => console.log('(picture ' + n + ' skipped: ' + e.message.split('\n')[0] + ')')); };
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await run(0.5); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const reload = async () => { await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await run(1.5); await close(); await run(0.5); };
const st = () => p.evaluate(() => { const f = window.__farm, g = f.game(); return { ...f.xmas.st(), card: f.gameUI().kind, coins: g.data.coins, xa: g.data.xa || null, xm: g.data.xm || null, edited: !!g.edited, owned: !!g.decorOwned('snowman'), placing: !!f.deco.state().on, hint: (document.getElementById('hint') || {}).textContent || '', pillText: (document.querySelector('.gmom:not([hidden]), .gmoment:not([hidden])') || {}).textContent || '' }; });
const sheet = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return s ? s.innerText.replace(/\s+/g, ' ') : ''; });
const tapAt = async xy => { await p.touchscreen.tap(xy[0], xy[1]); await run(0.4); };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00${fr ? '&lang=fr' : ''}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(6) + 5; g.data.lvSeen = 6; g.data.moments = { last: window.__T, hen: 1 }; g.data.bk = { d: '20261214', i: 1 }; g.save(); });
await reload();
// 14 December: the stocking, full
let s = await st();
ok('14 December: the stocking on the farmhouse porch, full (not the flat one), its pill beside the coins', s.stock && !s.stockE && !s.present && s.pill === 'xmasa' && (fr ? /chaussette est pleine/ : /stocking is full/).test(s.pillText), s);
await p.evaluate(() => window.__farm.xmas.look('stock', 2.4)); await run(0.6); s = await st(); await shoot('1_stocking');
ok('…seen on the screen when the view is on the farmhouse', !!s.stockAt, s.stockAt);
if (s.stockAt) await tapAt(s.stockAt);
let t = await sheet(); s = await st();
ok('a tap on it: its card, day 1 of 24, today\'s gift on its button', s.card === 'advent' && (fr ? /Jour 1 sur 24/ : /Day 1 of 24/).test(t) && (fr ? /Prendre .*pièces/ : /Take .*coins/).test(t) && (await p.evaluate(() => document.querySelectorAll('.gsheet .gxa-day').length)) === 24, { card: s.card, t: t.slice(0, 220) });
await shoot('2_card');
const c0 = s.coins;
await p.evaluate(() => document.querySelector('.gsheet [data-advent="take"]').click()); await run(0.8); s = await st();
ok('taken: its coins, the card closed, the stocking now hanging flat, its word', !s.card && s.coins > c0 && !s.stock && s.stockE && s.xa && s.xa.i === 1 && (fr ? /Dans votre chaussette/ : /From your stocking/).test(s.hint), { ...s, gained: s.coins - c0 });
await run(3); if (s.stockAt) await tapAt(s.stockAt); s = await st();
ok('tapped again: no card, "opened today"', !s.card && (fr ? /Ouverte aujourd/ : /Opened today/).test(s.hint), s);
await reload(); s = await st();
ok('a reload: kept, unflagged, still flat', s.xa && s.xa.i === 1 && !s.edited && s.stockE && !s.stock, s);
await at('2026-12-15T11:00:00+00:00'); await reload(); s = await st();
ok('the next day: full again', s.stock && !s.stockE && s.pill === 'xmasa', s);
await p.evaluate(() => window.__farm.xmas.look('stock', 2.4)); await run(0.6); s = await st(); if (s.stockAt) await tapAt(s.stockAt); t = await sheet();
ok('…its card: day 2 of 24, day 1 ticked', (fr ? /Jour 2 sur 24/ : /Day 2 of 24/).test(t) && (await p.evaluate(() => document.querySelectorAll('.gsheet .gxa-day.done').length)) === 1, t.slice(0, 160));
await p.evaluate(() => document.querySelector('.gsheet [data-advent="take"]').click()); await run(0.5);
// a save with the stocking opened more times than days: checked and flagged
await p.evaluate(() => { const g = window.__farm.game(); g.data.xa.i = 20; g.save(); }); await reload(); s = await st();
ok('a save with the stocking opened 20 times by 15 December: checked and flagged, not kept', s.edited && !s.xa, s);
// Christmas morning
await at('2026-12-25T09:30:00+00:00'); await reload(); s = await st();
ok('Christmas morning: no stocking, the present by the farmhouse door, its pill', !s.stock && !s.stockE && s.present && s.pill === 'xmasp' && (fr ? /Un cadeau pour vous/ : /A present for you/).test(s.pillText), s);
await p.evaluate(() => window.__farm.xmas.look('present', 2.6)); await run(2); await close(); await run(0.4); await close(); s = await st(); await shoot('3_present');      // (last night's fox card or the like first: closed)
if (s.presentAt) await tapAt(s.presentAt);
t = await sheet(); s = await st();
ok('a tap on it: its card, the snowman, the coins and an egg more from every hen', s.card === 'xmas' && (fr ? /bonhomme de neige/ : /snowman/i).test(t) && /500/.test(t) && (fr ? /Un œuf de plus/ : /One more egg/).test(t) && (await p.evaluate(() => { const i = document.querySelector('.gsheet .gxm-pic'); return !!i && i.complete && i.naturalWidth > 0; })), { card: s.card, t: t.slice(0, 220) });
await shoot('4_present_card');
const c1 = s.coins, hens = await p.evaluate(() => window.__farm.game().xmasHens().length);
await p.evaluate(() => document.querySelector('.gsheet [data-xmas="open"]').click()); await run(0.6); s = await st(); t = await sheet();
ok('opened: +500 coins, the present gone, its card now with the snowman to put down', s.coins === c1 + 500 && !s.present && s.xm && s.card === 'xmas' && !!(await p.evaluate(() => document.querySelector('.gsheet [data-xmas="put"]'))), { ...s, t: t.slice(0, 200) });
const eggs = await p.evaluate(() => window.__farm.game().dueLays(Date.now() + 4 * 3600e3).filter(e => e.xmas).length);
ok('every hen\'s extra egg on its way (within four hours)', eggs === hens && hens > 0, { eggs, hens });
await p.evaluate(() => document.querySelector('.gsheet [data-xmas="put"]').click()); await run(0.6); s = await st();
ok('"Put the snowman down": placing him', s.placing && !s.card, s);
const put = await p.evaluate(() => { const f = window.__farm, d = f.deco.state(); return d.ok ? f.deco.place() : 'bad ' + d.why; }); await run(1); await close(); s = await st();
ok('put down: his, and there while the snow lies', s.owned && s.snowman === true, { put, ...s });
await shoot('5_snowman');
await reload(); s = await st();
ok('a reload: unflagged, no present, the snowman kept', !s.edited && !s.present && s.owned && s.xm, s);
// the shop's Decorations shelf: the snowman, "Yours to keep"
await p.evaluate(() => window.__farm.deco.shop('decor')); await run(0.4);
t = await sheet();
ok('the Decorations shelf: the snowman, "Yours to keep, from Christmas"', (fr ? /Bonhomme de neige.*À vous pour toujours, depuis Noël/ : /Snowman.*Yours to keep, from Christmas/).test(t), t.slice(0, 300));
await close();
// a save with the snowman and no Christmas: checked and flagged
await p.evaluate(() => { const g = window.__farm.game(); delete g.data.xm; g.save(); }); await reload(); s = await st();
ok('a save with the snowman but no Christmas present opened: checked and flagged, no snowman', s.edited && !s.owned, s);
// March: no snowman in sight (the snow gone); his place is still his
await p.evaluate(() => { const g = window.__farm.game(); g.data.xm = { y: 2026, t: new Date('2026-12-25T09:31:00+00:00').getTime() }; g.data.decor.push({ id: 'snowman', x: g.data.coops[0].x + 6, z: g.data.coops[0].z + 6 }); g.save(); });
await at('2027-03-15T11:00:00+00:00'); await reload(); s = await st();
ok('15 March: no stocking, no present, the snowman away till next winter (still his)', !s.stock && !s.stockE && !s.present && s.owned && s.snowman === false, s);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
await b.close();

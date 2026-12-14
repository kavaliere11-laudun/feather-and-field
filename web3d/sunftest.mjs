// The sunflower field (7 Dec 2026, Audrey: "There is a sunflower field so let's use that instead of the beds for sunflower"; her
// "Like the wheat field", "Wild, padlock sign" and her yes to the stages): node sunftest.mjs (LANG=fr; W, H: sideways by default;
// SHOTS: a folder). Before level 24 the village's sunflower bed is gone wild with a padlock sign: a tap says from which level. At 24
// it's raked soil: its card, Sow · 40 coins; sown: shoots after an hour or so, leafy stems with green buds, in flower at six hours
// with gold stars over it; a tap cuts its 10 heads, their seeds to the pantry, +14 XP, back to soil. The beds don't offer sunflowers
// any more; one already growing them finishes and is picked. The save's checks: the field only from its level, never further ahead
// than it takes to grow; a reload not flagged. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402), SHOTS = process.env.SHOTS;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000);
const T0 = new Date('2026-12-07T10:00:00Z').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 400) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const later = ms => p.evaluate(ms => { window.__T += ms; sessionStorage.setItem('__T', window.__T); const f = window.__farm; f.gameTick(window.__T, false); f.step(1 / 30, 2); f.draw(); }, ms);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await p.waitForTimeout(800); await run(0.5); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const said = () => p.evaluate(() => document.getElementById('hint').textContent);
const sheet = () => p.evaluate(() => { const u = window.__farm.gameUI(), e = document.querySelector('.gsheet:not([hidden])'); return e ? { kind: u.kind, t: e.innerText.replace(/\s+/g, ' ') } : null; });
const F = () => p.evaluate(() => { const f = window.__farm, g = f.game(); return { shown: f.sunfield.shown(), stars: f.sunfield.stars(), st: g.sunfStage(), coins: g.data.coins, xp: g.data.xp, seeds: g.vegBasket().sunf || 0, sunf: g.data.sunf || null }; });
const shot = async n => { if (!SHOTS) return; const at = await p.evaluate(() => window.__farm.sunfield.at()); await p.evaluate(([x, z]) => { window.__farm.focus(x, z, 2.6); const h = document.getElementById('hint'); if (h) h.classList.remove('on'); }, [at[0], at[2]]); await run(0.6); await p.screenshot({ path: `${SHOTS}/sunf_${fr ? 'fr' : 'en'}_${n}.png` }); };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(10) + 5; g.data.lvSeen = g.level; g.data.coins = 1000; g.save(); f.gameUI().close(); });
await run(0.5);
let s = await F();
ok('level 10: the sunflower bed gone wild (its padlock sign), nothing saved for it', s.shown === 'wild' && s.st === 'wild' && !s.sunf, s);
await shot('1_wild');
await p.evaluate(() => window.__farm.sunfield.tap()); await run(0.3);
ok('a tap: "Sunflower field · from level 24", no card', (fr ? /Champ de tournesols · à partir du niveau 24/ : /Sunflower field · from level 24/).test(await said()) && !(await p.evaluate(() => window.__farm.gameUI().isOpen)), await said());
// level 24
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(24) + 5; g.data.lvSeen = g.level; g.save(); f.gameUI().close(); }); await close(); await run(1.2);
s = await F();
ok('level 24: raked soil, ready to sow', s.shown === 'soil' && s.st === 'soil' && !s.stars, s);
await shot('2_soil');
await p.evaluate(() => window.__farm.sunfield.tap()); await run(0.3);
let c = await sheet();
ok('a tap: its card, "Raked and ready to sow", its seeds in the pantry, "Sow · 40 coins"', c && c.kind === 'sunfield' && (fr ? /Ratissé et prêt à semer.*Graines de tournesol au garde-manger.*Semer · 40 pièces/ : /Raked and ready to sow.*Sunflower seeds in your pantry.*Sow · 40 coins/).test(c.t), c);
const c0 = s.coins;
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-sunfsow]').click()); await run(0.4);
s = await F();
ok('sown: 40 coins, said, the card closed', s.coins === c0 - 40 && s.sunf && s.sunf.ripe > 0 && s.st === 'sown' && !(await p.evaluate(() => window.__farm.gameUI().isOpen)) && (fr ? /Tournesols semés · −40 pièces/ : /Sunflowers sown · −40 coins/).test(await said()), { s, said: await said() });
await later(3600e3); await run(1.2); s = await F();
ok('an hour on: the shoots', s.st === 'sprouts' && s.shown === 'sprouts', s);
await shot('3_shoots');
await p.evaluate(() => window.__farm.sunfield.tap()); await run(0.3); c = await sheet();
ok('its card while it grows: how far, a bar, "In flower in …", no button', c && c.kind === 'sunfield' && (fr ? /En fleur dans/ : /In flower in/).test(c.t) && !(await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-sunfsow], .gsheet:not([hidden]) [data-sunfcut]'))), c);
await close();
await later(2 * 3600e3); await run(1.2); s = await F();
ok('three hours on: leafy stems, the buds still green', s.st === 'growing' && s.shown === 'growing', s);
await shot('4_growing');
await later(3 * 3600e3 + 60e3); await run(1.2); s = await F();
ok('six hours: in flower, gold stars over it', s.st === 'ripe' && s.shown === 'ripe' && s.stars, s);
await shot('5_ripe');
const x0 = s.xp, n0 = s.seeds;
await p.evaluate(() => window.__farm.sunfield.tap()); await run(0.5); s = await F();
ok('a tap cuts them at once: 10 heads\' seeds to the pantry, +14 XP, back to soil, no stars', s.seeds === n0 + 10 && s.xp >= x0 + 14 && s.st === 'soil' && s.shown === 'soil' && !s.stars && (fr ? /10 têtes de tournesol coupées.*\+14 XP/ : /10 sunflower heads cut.*\+14 XP/).test(await said()), { s, said: await said() });
// a full pantry: they wait on the plants
const full = await p.evaluate(() => { const g = window.__farm.game(), B = g.vegBasket(); g.data.sunf.ripe = window.__T - 1000; B.sunf = g.shelf('sunf'); window.__farm.sunfield.tap(); return { st: g.sunfStage(), seeds: B.sunf, shelf: g.shelf('sunf') }; });
await run(0.3);
const pan = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return s ? { text: s.textContent, sell: !!s.querySelector('[data-sell=sunf]') } : null; });
ok('pantry full: they wait on the plants; the pantry opens, its line saying so, the seeds there to sell (as the garden\'s vegetables: 14 Dec 2026)', full.st === 'ripe' && full.seeds === full.shelf && !!pan && pan.sell && (fr ? /Plus de place pour les graines de tournesol/ : /No room left for sunflower seeds/).test(pan.text), { full, pan: pan && { sell: pan.sell, text: pan.text.slice(0, 160) } });
await shot('6_full_pantry');
await p.evaluate(() => { const b = document.querySelector('.gsheet:not([hidden]) [data-sell=sunf]'); if (b) b.click(); }); await run(0.4);
const sold = await p.evaluate(() => { const g = window.__farm.game(); return { seeds: g.vegBasket().sunf, shelf: g.shelf('sunf') }; });
await p.evaluate(() => { window.__farm.gameUI().close(); window.__farm.sunfield.tap(); }); await run(0.5);
const cut2 = await p.evaluate(() => ({ st: window.__farm.game().sunfStage() }));
ok('some sold: then cut', sold.seeds < sold.shelf && cut2.st === 'soil', { sold, cut2 });
await p.evaluate(() => { const g = window.__farm.game(); g.vegBasket().sunf = 0; g.data.sunf.ripe = 0; g.save(); }); await run(0.5);
// the beds: no sunflowers to sow; one growing them from before finishes and is picked
const beds = await p.evaluate(() => { const f = window.__farm, g = f.game(), G = g.garden(); G.beds[0] = { crop: null, ripe: 0 }; g.data.coins = 1000; const sow = g.sowBed(0, 'sunf'); G.beds[1] = { crop: 'sunf', ripe: window.__T - 1000 }; const st = g.bedStage(1), pick = g.pickBed(1); g.save(); return { sow, st, pick }; });
ok('the beds: sunflowers no longer sown in one; one already growing them ripens and is picked', beds.sow === null && beds.st === 'ripe' && beds.pick && beds.pick.crop === 'sunf' && beds.pick.n > 0, beds);
await p.evaluate(() => { const f = window.__farm; if (f.gardenCard) f.gardenCard(0); else f.gameUI().gardenSheet({}, { only: 0 }); }); await run(0.3);
const sowRow = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) .gbed-sow button')].map(b => b.textContent));
ok('a bed\'s card: its vegetables to sow, no sunflowers among them', sowRow.length > 0 && !sowRow.some(t => /🌻/.test(t)), sowRow);
await close();
// the save's checks
const { checkFarm } = await import(process.cwd() + '/src/game.js');
await p.evaluate(() => window.__farm.game().save());
const raw = await p.evaluate(() => JSON.parse(localStorage.getItem('ff3d.farm')));
const now = await p.evaluate(() => window.__T);
const chk = (sunf, lv) => { const d = JSON.parse(JSON.stringify(raw.d)); d.sunf = sunf; if (lv) d.xp = lv; const o = checkFarm(d, now); return o ? o.sunf : 'refused'; };
const lowXp = await p.evaluate(() => window.__farm.xpFor(20) + 5);
const ck = { good: chk({ ripe: now + 3600e3 }), ahead: chk({ ripe: now + 99 * 3600e3 }), junk: chk({ ripe: 'x' }), low: chk({ ripe: now + 3600e3 }, lowXp) };
ok('save checks: the field kept; never further ahead than six hours; junk: not sown; none before level 24', ck.good && ck.good.ripe === now + 3600e3 && ck.ahead.ripe <= now + 6 * 3600e3 && ck.junk && ck.junk.ripe === 0 && ck.low === undefined, ck);
await p.evaluate(() => { const g = window.__farm.game(); g.sowSunf(window.__T); g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load();
const re = await p.evaluate(() => ({ edited: window.__farm.game().edited, st: window.__farm.game().sunfStage(), shown: window.__farm.sunfield.shown() }));
ok('a reload: sown still, not flagged', !re.edited && re.st === 'sown' && re.shown === 'soil', re);
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

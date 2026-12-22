// The geese's love fading (8 Dec 2026, Audrey: "The love of the geese decreases if the farmer doesn't visit often enough"; her
// choices "A heart every 3 days away" and "All the way to Cross"): node geesefadetest.mjs (LANG=fr; W, H: sideways by default;
// SHOTS: a folder). Geese bought, visited a week: Friends. Two days away: nothing lost; the third day: their card and the
// farmer's tile say "come today"; three whole days missed: a heart gone (Curious), said on their card and the tile; six: Wary;
// nine: Cross, and no lower however long. A visit counts from where their love has got to (Cross +1), and a cuddle or a game
// of chase with friends keeps their love (a cuddle every other day: no heart lost). The card says the rule (3 days without a
// visit: −1 ♥). The save's checks: the day he last came kept; in the future, junk or before his last counted visit: today; a
// farm from before (none): today, not flagged; a reload: the same hearts, not flagged. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402), SHOTS = process.env.SHOTS;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000);
const T0 = new Date('2026-12-08T10:00:00Z').getTime(), DAY = 86400e3;
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 400) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const days = n => p.evaluate(n => { window.__T += n * 86400e3; sessionStorage.setItem('__T', window.__T); const f = window.__farm; f.gameTick(window.__T, false); f.step(1 / 30, 2); }, n);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const tr = () => p.evaluate(() => { const T = window.__farm.game().geeseTrust(); return T && { n: T.n, level: T.level, lost: T.lost, fadeIn: T.fadeIn, today: T.today }; });
const visit = () => p.evaluate(() => { const r = window.__farm.game().visitGeese(window.__T); return r && { level: r.level, counted: r.counted, cuddle: r.cuddle, lost: r.lost }; });
const geeseCard = async () => { await close(); await p.evaluate(() => window.__farm.geeseTrust.card()); await run(0.2); return p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden])'); return e ? { fade: (e.querySelector('.gfade') || {}).textContent || '', rule: (e.querySelector('.gfade-rule') || {}).textContent || '', hearts: (e.querySelector('.ghearts') || {}).textContent || '', t: e.innerText.replace(/\s+/g, ' ') } : null; }); };
const tile = async () => { await close(); await p.evaluate(() => { const u = window.__farm.gameUI(); u.farmerTab = null; window.__farm.farmerCard(); }); await run(0.2); return p.evaluate(() => { const t = document.querySelector('.gsheet:not([hidden]) .gfj-t[data-job="geese"]'); return t ? t.querySelector('.gfj-l').textContent : null; }); };
const shot = async n => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/fade_${fr ? 'fr' : 'en'}_${n}.png` }); };
const L = fr ? { today: /Venez aujourd’hui, sinon un cœur s’en va demain/, lost1: /Arthur leur a manqué : un cœur en moins/, lost2: /Arthur leur a manqué : 2 cœurs en moins/, rule: '💔 3 jours sans visite : −1 ♥', tileS: 'À voir aujourd’hui' }
  : { today: /Come today, or a heart fades tomorrow/, lost1: /They missed Arthur: a heart has faded/, lost2: /They missed Arthur: 2 hearts have faded/, rule: '💔 3 days without a visit: −1 ♥', tileS: 'Visit today' };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00${fr ? '&lang=fr' : ''}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(10) + 5; g.data.lvSeen = g.level; g.data.coins = 20000; g.save(); f.gameUI().close(); });
await run(0.5); await close();
const bought = await p.evaluate(() => { const f = window.__farm; f.animal.buy('geese'); return !!f.game().data.animals.geese; }); await run(1); await close();
ok('the geese bought', bought);
let t = await tr();
ok('new geese: Cross, nothing to lose, no warning', t && t.level === 0 && t.lost === 0 && t.fadeIn === 0, t);
for (let d = 0; d < 7; d++) { await visit(); await days(1); }
t = await tr();
ok('a week of visits: Friends (the day after the last), nothing faded', t.level === 3 && t.lost === 0 && t.fadeIn === 3, t);
let c = await geeseCard();
ok('their card says how love fades: "3 days without a visit: −1 ♥", no warning yet', c && c.rule === L.rule && !c.fade, c && { rule: c.rule, fade: c.fade });
await days(1); t = await tr();
ok('a day missed: still Friends, two days left', t.level === 3 && t.lost === 0 && t.fadeIn === 2, t);
await days(1); t = await tr(); c = await geeseCard();
ok('two missed: still Friends; their card: "come today, or a heart fades tomorrow"', t.level === 3 && t.fadeIn === 1 && L.today.test(c.fade), { t, fade: c.fade });
await shot('1_today');
let tl = await tile();
ok('the farmer\'s geese tile: 💔 Visit today', tl && tl.startsWith('💔 ♥♥♥') && tl.includes(L.tileS), tl);
await shot('2_tile');
await days(1); t = await tr(); c = await geeseCard();
ok('three whole days missed: a heart gone, Curious; said on their card', t.level === 2 && t.lost === 1 && L.lost1.test(c.fade) && c.hearts === '♥♥♡', { t, fade: c.fade, h: c.hearts });
await shot('3_lost');
tl = await tile(); ok('the tile: 💔 and two hearts', tl && tl.startsWith('💔 ♥♥♡') && tl.includes(L.tileS), tl);
await days(3); t = await tr(); c = await geeseCard();
ok('six missed: Wary, "2 hearts"', t.level === 1 && t.lost === 2 && L.lost2.test(c.fade), { t, fade: c.fade });
await days(3); t = await tr();
ok('nine missed: Cross', t.level === 0 && t.lost === 3 && t.n === 0 && t.fadeIn === 0, t);
await days(20); t = await tr();
ok('a month away: Cross still, no lower', t.level === 0 && t.lost === 3 && t.n === 0, t);
// the save while away: a reload, the same hearts, not flagged
await p.evaluate(() => window.__farm.game().save());
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close();
let re = await p.evaluate(() => ({ edited: window.__farm.game().edited }));
t = await tr();
ok('a reload while away: Cross still, not flagged', !re.edited && t.level === 0 && t.lost === 3, { re, t });
// back again: his visit counts from Cross
const v = await visit(); t = await tr();
ok('a visit: counted from Cross (1 of 3 to Wary), nothing faded now', v.counted && v.lost === 3 && t.level === 0 && t.n === 1 && t.lost === 0 && t.today, { v, t });
c = await geeseCard(); ok('their card: no warning once he\'s been', c && !c.fade, c && c.fade);
// back to friends, then a cuddle every other day keeps their love
await p.evaluate(() => { const a = window.__farm.game().data.animals.geese; a.trust = 6; a.day = null; }); await days(1);
await visit(); t = await tr(); ok('friends again', t.level === 3, t);
for (let k = 0; k < 5; k++) { await days(2); await p.evaluate(() => { const a = window.__farm.game().data.animals.geese; a.happy = 0; }); await visit(); }
t = await tr(); ok('a cuddle every other day for ten days: Friends, nothing lost', t.level === 3 && t.lost === 0, t);
await days(2); await p.evaluate(() => window.__farm.farmerCard()); 
const play = await p.evaluate(() => { const r = window.__farm.geesePlay ? null : null; const g = window.__farm.game(); g.visitGeese(window.__T); return g.data.animals.geese.seen; });
const todayKey = await p.evaluate(() => { const d = new Date(window.__T); return '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); });
ok('a game of chase or a cuddle: the day he came kept', play === todayKey, { play, todayKey });
// the save's checks
const { checkFarm } = await import(process.cwd() + '/src/game.js');
await p.evaluate(() => window.__farm.game().save());
const raw = await p.evaluate(() => JSON.parse(localStorage.getItem('ff3d.farm')));
const now = await p.evaluate(() => window.__T);
const chk = (seen, del) => { const d = JSON.parse(JSON.stringify(raw.d)); if (del) delete d.animals.geese.seen; else d.animals.geese.seen = seen; const o = checkFarm(d, now); return o && o.animals.geese ? o.animals.geese.seen : 'refused'; };
const dayBefore = String(+todayKey - 3), lastDay = raw.d.animals.geese.day;
const ck = { good: chk(todayKey), future: chk('20270310'), junk: chk('abc'), before: chk(lastDay ? String(+lastDay - 1) : '20200101'), none: chk(null, true) };
ok('save checks: the day kept; in the future, junk, before his last counted visit, or none: today', ck.good === todayKey && ck.future === todayKey && ck.junk === todayKey && ck.before === todayKey && ck.none === todayKey, { ck, lastDay, dayBefore });
// a farm from before the fading: no day kept, loaded, not flagged, fading from today
await p.evaluate(() => { const g = window.__farm.game(); delete g.data.animals.geese.seen; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close();
re = await p.evaluate(() => ({ edited: window.__farm.game().edited, seen: window.__farm.game().data.animals.geese.seen }));
t = await tr();
ok('a farm from before the fading: not flagged, today kept as the day he came, Friends still', !re.edited && re.seen === todayKey && t.level === 3 && t.lost === 0, { re, t });
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

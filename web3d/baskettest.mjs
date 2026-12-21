// Mrs Potts' basket (28 Nov 2026, Audrey: "Yes, as drawn"): ./withserver.sh node baskettest.mjs [OUT]   (LANG=fr; W, H)
// From level 3, once a day as the farm opens: the card with the seven baskets (today's lit, the seventh's golden egg shown
// ahead), "Take": the gift given and said, the card gone; not again that day (nor after a reload); the next day the next
// basket; the seven in turn: coins, worms, carrots, grain, coins, strawberries, a golden egg (+XP), then from the start;
// a gift that can't be given (the bag of worms full; the garden not open) comes as coins; a day missed loses nothing;
// before level 3 none. Save checks: a basket ahead of today, or one past the seventh: dropped. Each card whole on the
// screen, nothing cut. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/baskettest'; fs.mkdirSync(OUT, { recursive: true });
const LANG = process.env.LANG === 'fr' ? 'fr' : 'en', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 260) : '')); if (!cond) fails++; };
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, locale: LANG === 'fr' ? 'fr-FR' : 'en-GB', hasTouch: true, isMobile: W < 1000 });
await ctx.addInitScript(() => { try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } window.__T = Date.now(); });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&basket`;
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.waitForTimeout(500);
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
const closeAll = async () => { for (let i = 0; i < 8; i++) { const k = await p.evaluate(() => { const u = window.__farm.gameUI(); if (!u.isOpen) return null; const k = u.kind; u.close(); return k; }); if (!k) break; await p.waitForTimeout(200); } };
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); });
await closeAll();
// before level 3: none
const lv1 = await p.evaluate(() => { const g = window.__farm.game(); return { lv: g.level, due: g.basketDue() }; });
ok('level 1: no basket yet', lv1.lv < 3 && !lv1.due, lv1);
// level 3 (its gifts seen, so no level card), then the farm opened again: the basket's card by itself
await p.evaluate(() => { const g = window.__farm.game(); g.data.xp = 400; g.save(); g.data.lvSeen = g.level; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
let shown = false;
for (let i = 0; i < 40 && !shown; i++) { await p.waitForTimeout(500); shown = await p.evaluate(() => { const u = window.__farm.gameUI(); if (u.isOpen && u.kind !== 'basket') u.close(); return u.isOpen && u.kind === 'basket'; }); }
const look = () => p.evaluate(() => {
  document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } });
  const s = document.querySelector('.gsheet:not([hidden])'), R = s.getBoundingClientRect(), days = [...s.querySelectorAll('.gbk-day')];
  const cut = [...s.querySelectorAll('.gbk-day *, .gbtn, .gtext, .gnote')].filter(e => !e.classList.contains('gcoin-t') && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible').map(e => e.textContent);
  return { on: R.top >= -1 && R.bottom <= innerHeight + 1 && R.left >= -1 && R.right <= innerWidth + 1, n: days.length, today: days.findIndex(d => d.classList.contains('today')), done: days.filter(d => d.classList.contains('done')).length, last: days[6] && days[6].innerText.replace(/\n/g, ' '), btn: s.querySelector('[data-basket=take]').textContent, text: s.innerText.slice(0, 120), cut, scroll: s.querySelector('.gsheet-body').scrollHeight > s.querySelector('.gsheet-body').clientHeight + 2 };
});
let L = await look();
ok('level 3, the farm opened: Mrs Potts\' basket by itself, seven in a row, day 1 lit, the seventh\'s golden egg shown', shown && L.n === 7 && L.today === 0 && /🥚/.test(L.last), L);
ok('the card whole on the screen, nothing cut', L.on && !L.cut.length, { on: L.on, cut: L.cut, scroll: L.scroll });
await p.screenshot({ path: `${OUT}/${LANG}_${W}x${H}_day1.png` });
const before = await p.evaluate(() => window.__farm.game().data.coins);
await p.evaluate(() => document.querySelector('[data-basket=take]').click()); await p.waitForTimeout(500);
const t1 = await p.evaluate(() => ({ coins: window.__farm.game().data.coins, open: window.__farm.gameUI().isOpen, hint: document.getElementById('hint').textContent, due: window.__farm.game().basketDue(), bk: window.__farm.game().data.bk }));
ok('Take: day 1\'s coins given, said, the card gone, not again today', t1.coins > before && !t1.open && /Potts/.test(t1.hint) && !t1.due && t1.bk.i === 1, { ...t1, before });
await p.reload({ waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.waitForTimeout(4000);
ok('a reload the same day: no basket', !(await p.evaluate(() => window.__farm.gameUI().isOpen && window.__farm.gameUI().kind === 'basket')));
// the next days, through the game's rules: each basket in turn (the day before set back, as a new day would)
const DAY = 86400e3;
const day = async (setup) => p.evaluate(([setup, DAY]) => {
  const g = window.__farm.game(); if (setup) eval(setup);
  g.data.bk.d = (d => '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'))(new Date(Date.now() - DAY));
  const was = { coins: g.data.coins, xp: g.data.xp, worms: g.fishBag().worms, grain: g.data.grain || 0, veg: { ...(g.gardenOpen() ? g.vegBasket() : {}) } };
  const r = g.takeBasket(); return { r, was, now: { coins: g.data.coins, xp: g.data.xp, worms: g.fishBag().worms, grain: g.data.grain || 0, veg: { ...(g.gardenOpen() ? g.vegBasket() : {}) } }, i: g.data.bk.i, level: g.level };
}, [setup, DAY]);
let d = await day("g.fishBag().worms = 3");
ok('day 2: 5 worms into the bag', d.r && d.r.k === 'worms' && d.now.worms === d.was.worms + 5 && d.i === 2, d);
d = await day();
const garden = await p.evaluate(() => window.__farm.game().cropOpen('carrot'));
ok('day 3: 6 carrots into the basket (coins in their place before the garden opens)', d.r && d.i === 3 && (garden ? d.r.k === 'carrot' && d.now.veg.carrot === (d.was.veg.carrot || 0) + 6 : d.r.k === 'coins' && d.now.coins > d.was.coins), { garden, ...d });
await p.evaluate(() => { const g = window.__farm.game(); g.data.xp = 3000; g.data.lvSeen = g.level; g.save(); });
d = await day();
ok('day 4: a sack of grain', d.r && d.r.k === 'grain' && d.now.grain === d.was.grain + d.r.n && d.r.n > 0, d);
d = await day();
ok('day 5: coins', d.r && d.r.k === 'coins' && d.now.coins === d.was.coins + d.r.c, d);
d = await day();
ok('day 6, the garden open: 4 strawberries into the basket (or coins before their level)', d.r && (d.r.k === 'straw' ? (d.now.veg.straw || 0) === (d.was.veg.straw || 0) + 4 : d.r.k === 'coins'), d);
d = await day();
ok('day 7: a golden egg: coins and XP', d.r && d.r.k === 'gold' && d.now.coins === d.was.coins + d.r.c && d.now.xp === d.was.xp + 20 && d.i === 0, d);
d = await day("g.fishBag().worms = 30");
ok('day 1 again, then day 2 with a full bag of worms: coins in their place', d.r && d.r.k === 'coins' && d.i === 1, d);
d = await day("g.fishBag().worms = 30");
ok('a full bag on worms\' day: coins', d.r && d.r.k === 'coins' && d.i === 2, d);
// a day missed loses nothing: three days away, the next basket in turn
const miss = await p.evaluate(DAY => { const g = window.__farm.game(); const k = d => '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); g.data.bk.d = k(new Date(Date.now() - 3 * DAY)); return { due: g.basketDue(), next: g.basketNext() }; }, DAY);
ok('three days away: the next basket in turn waits (nothing lost)', miss.due && miss.next === 2, miss);
// its card on the day with carrots (French: the words fit too)
await p.evaluate(() => window.__farm.basketCard()); await p.waitForTimeout(500);
L = await look();
ok('the card mid-week: two taken faded, today lit, nothing cut', L.done === 2 && L.today === 2 && L.on && !L.cut.length, L);
await p.screenshot({ path: `${OUT}/${LANG}_${W}x${H}_day3.png` });
await closeAll();
// the save's checks (game.js checkFarm, here in node on the page's own save)
const { checkFarm } = await import(process.cwd() + '/src/game.js');
const raw = await p.evaluate(() => JSON.parse(localStorage.getItem('ff3d.farm')));
const key = d => '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
const test = bk => { const d = JSON.parse(JSON.stringify(raw.d)); d.bk = bk; const out = checkFarm(d); return out ? out.bk || null : 'refused'; };
const chk = { ahead: test({ d: key(new Date(Date.now() + 5 * 86400e3)), i: 1 }), past7: test({ d: key(new Date()), i: 9 }), good: test({ d: key(new Date()), i: 3 }), junk: test('x') };
ok('save checks: a basket ahead of today or past the seventh dropped, a good one kept', chk.ahead === null && chk.past7 === null && chk.junk === null && chk.good && chk.good.i === 3, chk);
ok('no page errors', !errs.length, errs);
await b.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);

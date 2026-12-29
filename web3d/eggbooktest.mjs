// The egg collection (28 Nov 2026, Audrey: "Go for the eggs. Let's create a thing about it, each breed lays specific
// eggs"): ./withserver.sh node eggbooktest.mjs [OUT]   (LANG=fr; W, H)
// A new farm: the first eggs collected put the Rhode Island Reds' brown egg in the collection, said once ("New in your egg
// collection"); the Book's Eggs tab: each breed's egg in the order they come (the found one in its colour, the rest dashed
// outlines), the rare finds; a tap on a found egg says what it is. The rare finds as eggs are collected: at most one at a
// time, paid (coins, XP), counted, said ("… laid a double-yolk egg!", "new in your egg collection" the first time): a
// heart egg only with a best friend, a speckled egg only from the brown-egg breeds, a fairy egg most often from a young
// hen, none from the ducks; the golden egg and the apple egg counted from the hunt and the apple trees. Two milestones
// (Egg collector, Rare finds) count them. The odds (20,000 collections). Save checks: a breed the farm never had, junk:
// dropped; the rare counts kept. Every card whole, nothing cut. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/eggbooktest'; fs.mkdirSync(OUT, { recursive: true });
const LANG = process.env.LANG === 'fr' ? 'fr' : 'en', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 300) : '')); if (!cond) fails++; };
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, locale: LANG === 'fr' ? 'fr-FR' : 'en-GB', hasTouch: true, isMobile: W < 1000 });
await ctx.addInitScript(() => { try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.waitForTimeout(500);
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); for (let i = 0; i < 6 && f.gameUI().isOpen; i++) f.gameUI().close(); });
const said = () => p.evaluate(() => { const h = document.getElementById('hint'); return h.textContent; });
// 1. the first eggs collected: the brown egg found, said once
const first = await p.evaluate(() => {
  const g = window.__farm.game(), c = g.data.coops[0], rnd = Math.random; c.eggs = 3; g.save();
  Math.random = () => 0.99;                                              // (no rare find this time: they're tried below)
  const r = g.collect(c.id, Date.now()); window.__farm.eggNews(r); c.eggs = 2; const r2 = g.collect(c.id, Date.now());
  Math.random = rnd;
  return { newEgg: r.newEgg, again: r2.newEgg, found: g.eggsFound(), mile: g.mileValue('eggbook') };
});
await p.evaluate(() => window.__farm.step && window.__farm.step(1 / 30, 200));
await p.waitForTimeout(300);
let words = ''; for (let i = 0; i < 12 && !/Brown|bruns/.test(words); i++) { await p.evaluate(() => window.__farm.step(1 / 10, 60)); words = await said(); }
ok('the first eggs collected: the Rhode Island Reds\' brown egg found, once; the milestone counts it', first.newEgg === 'rir' && first.again === null && first.found.join() === 'rir' && first.mile === 1, first);
ok('said: "New in your egg collection: Rhode Island Red · Brown eggs"', /Rhode Island Red/.test(words) && /(Brown eggs|Œufs bruns)/.test(words), words);
// 2. the Book's Eggs tab
const book = async () => {
  await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); u.close(); u.bookTab = 'eggs'; f.bookSheet ? f.bookSheet() : document.querySelector('.gbar [data-book], .gbookbtn, .gicon.gbookbtn')?.click(); });
  await p.waitForTimeout(500);
  return p.evaluate(() => {
    document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } });
    const s = document.querySelector('.gsheet:not([hidden])'), R = s.getBoundingClientRect(), cards = [...s.querySelectorAll('.gcard')];
    const eggs = c => [...c.querySelectorAll('.gxegg')].map(e => ({ on: !e.classList.contains('miss'), n: e.innerText.trim(), bg: e.querySelector('.gxegg-shell').style.background.slice(0, 60) }));
    const cut = [...s.querySelectorAll('.gxegg-n, .gcard-t, .gnote, .gchip')].filter(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible').map(e => e.textContent);
    return { tab: (s.querySelector('.gchip.on') || {}).textContent, hens: cards[0] && cards[0].querySelector('.gcard-t').textContent, rare: cards[1] && cards[1].querySelector('.gcard-t').textContent, eggs: cards[0] ? eggs(cards[0]) : [], rares: cards[1] ? eggs(cards[1]) : [], on: R.left >= -1 && R.right <= innerWidth + 1 && R.top >= -1 && R.bottom <= innerHeight + 1, cut };
  });
};
await p.evaluate(() => { if (!window.__farm.bookSheet) window.__farm.bookSheet = () => window.__farm.gameUI().bookSheet({}); });
let B = await book();
ok('the Book\'s Eggs tab: 1 of 13, the brown egg first in its colour, the rest dashed; rare finds 0 of 6', /🥚/.test(B.tab) && /1/.test(B.hens) && /13/.test(B.hens) && B.eggs.length === 13 && B.eggs[0].on && /185, 122, 79|b97a4f/.test(B.eggs[0].bg) && B.eggs.slice(1).every(e => !e.on && e.n === '?') && B.rares.length === 6 && B.rares.every(e => !e.on), { tab: B.tab, hens: B.hens, first: B.eggs[0], rare: B.rare });
ok('the card whole on the screen, nothing cut', B.on && !B.cut.length, { on: B.on, cut: B.cut });
await p.screenshot({ path: `${OUT}/${LANG}_${W}x${H}_book1.png` });
await p.evaluate(() => document.querySelector('.gxegg:not(.miss)').click()); await p.waitForTimeout(400);
ok('a tap on the brown egg says what it is', /Rhode Island Red/.test(await said()) && /(Brown|bruns)/.test(await said()), await said());
// 3. the rare finds (7 Dec 2026, Audrey: "Rare eggs need to actually be rare and each one of them will be layed in different
// circumstances"; her "About one a week" and each from its own moment)
const rr = await p.evaluate(() => {
  const g = window.__farm.game(), c = g.data.coops[0], hens = g.birdsIn(c.id).filter(b => b.sex === 'h');
  const zero = () => 0, D = 86400e3, now = Date.now();
  hens.forEach(h => { h.trust = 0; h.since = now - 10 * D; h.happy = 0; }); delete c.fav; g.data.moment = null; g.data.moments = { last: 0, hen: 0 };
  const plain = g.rareRoll(c, 12, now, zero);                                  // (no moment of any kind: never)
  hens[0].trust = 15; g.cuddle(hens[0].id, now);                            // (a best friend, just cuddled)
  const coins0 = g.data.coins, xp0 = g.data.xp;
  const bf = g.rareRoll(c, 1, now, zero);
  const coins1 = g.data.coins, xp1 = g.data.xp;
  const H = hens[0].happy - now; hens[0].happy = now + 2 * D + H - 60e3; const soon = g.rareRoll(c, 12, now + 2 * D, zero);      // (cuddled again a minute before)                         // (two days later, a best friend cuddled again: not yet)
  hens[0].happy = now - 2 * D;                                               // (her cuddle long gone)
  const t2 = now + 6 * D; hens[1].since = t2 - 3600e3;                        // (six days on: a new hen, just arrived)
  const yo = g.rareRoll(c, 1, t2, zero);
  hens[1].since = now - 10 * D;
  const t3 = now + 12 * D; g.data.moments.rainAt = t3 - 60e3;          // (twelve days on: it's raining, the Reds lay brown eggs)
  const wet = g.rareRoll(c, 1, t3, zero);
  const none = g.rareRoll(c, 1, now + 20 * D, () => 0.99);                   // (nothing this time)
  delete g.data.moments.rainAt; hens.forEach(h => { h.happy = 0; }); const tFound = g.data.eg.t; g.data.eg.t = now;      // (the farm's clock back to now for what follows)
  return { plain, bf, soon, yo, wet, none, tFound, paid: [coins1 - coins0, xp1 - xp0], counts: { sp: g.rareFound('sp'), ht: g.rareFound('ht'), fy: g.rareFound('fy') }, mile: g.mileValue('rarefind'), t: g.data.eg.t };
});
ok('a rare egg only at its moment: none with no moment; a best friend cuddled today, a heart egg; paid (its worth in eggs, XP) and counted', rr.plain === null && rr.bf && rr.bf.k === 'ht' && rr.bf.first && rr.paid[0] === rr.bf.coins && rr.paid[1] === rr.bf.xp && rr.counts.ht === 1, rr);
ok('none for a while after one; then a new hen\'s fairy egg; a brown-egg hen on a rainy day, a speckled egg; nothing most of the time', rr.soon === null && rr.yo && rr.yo.k === 'fy' && rr.wet && rr.wet.k === 'sp' && rr.wet.wet === 'rain' && rr.none === null && rr.mile === 3, { soon: rr.soon, yo: rr.yo, wet: rr.wet, none: rr.none, mile: rr.mile });
await p.evaluate(r => { const u = window.__farm.gameUI(); if (u.isOpen) u.close(); window.__farm.eggNews({ rare: r }); }, rr.wet);
words = ''; for (let i = 0; i < 12 && !/(speckled|tacheté)/i.test(words); i++) { await p.evaluate(() => window.__farm.step(1 / 10, 60)); words = await said(); }
ok('said: "… laid a speckled egg on a rainy day! +… coins · new in your egg collection"', /(speckled egg on a rainy day|œuf tacheté un jour de pluie)/.test(words) && /(new in your egg collection|nouveau dans votre collection)/.test(words), words);
const ducks = await p.evaluate(() => { const g = window.__farm.game(); return g.rareRoll({ id: 'x', breed: 'call' }, 5, Date.now(), () => 0); });
ok('the ducks: no rare eggs', ducks === null, ducks);
// the odds: eight weeks of someone who plays every day, eight collections a day of five eggs from coops with a best friend she
// cuddles each morning: about one a week
const odds = await p.evaluate(() => {
  const g = window.__farm.game(), c = g.data.coops[0], keep = JSON.stringify(g.data.eg), coins = g.data.coins, xp = g.data.xp, hens = g.birdsIn(c.id).filter(b => b.sex === 'h'), D = 86400e3;
  const runs = []; for (let k = 0; k < 40; k++) { delete g.data.eg.t; let n = 0; const t0 = new Date('2027-01-04T07:00:00').getTime();
    for (let d = 0; d < 56; d++) { const day = t0 + d * D; hens[0].trust = 15; hens[0].happy = day + 6 * 3600e3; for (let i = 0; i < 8; i++) if (g.rareRoll(c, 5, day + 3600e3 + i * 1.5 * 3600e3)) n++; }
    runs.push(n); }
  g.data.eg = JSON.parse(keep); g.data.coins = coins; g.data.xp = xp; hens[0].happy = 0;
  const avg = runs.reduce((a, b) => a + b, 0) / runs.length; return { perWeek: +(avg / 8).toFixed(2), min: Math.min(...runs), max: Math.max(...runs) };
});
ok('the odds: about one a week for a daily player (0.7 to 1.2)', odds.perWeek >= 0.7 && odds.perWeek <= 1.2, odds);
// 4. the golden egg and the apple egg counted from where they're found; the page with them
await p.evaluate(() => { const g = window.__farm.game(); g.data.hunt = { last: '', streak: 0, n: 2 }; g.tallyAdd('apple', 1); g.data.eg.b.push('orp', 'sil'); });
B = await book();
ok('the rare finds on the page: speckled, fairy, golden ×2, apple, heart found; double yolk still an outline', B.rares.filter(e => e.on).length === 5 && !B.rares[1].on && /×2/.test(B.rares[3].n), B.rares.map(e => e.n));
ok('nothing cut with names on the eggs', B.on && !B.cut.length, B.cut);
await p.screenshot({ path: `${OUT}/${LANG}_${W}x${H}_book2.png` });
// 5. the save checks (game.js checkFarm in node, on the page's own save)
const { checkFarm } = await import(process.cwd() + '/src/game.js');
await p.evaluate(() => window.__farm.game().save());
const raw = await p.evaluate(() => JSON.parse(localStorage.getItem('ff3d.farm')));
const test = eg => { const d = JSON.parse(JSON.stringify(raw.d)); d.eg = eg; const out = checkFarm(d); return out ? out.eg || null : 'refused'; };
const chk = { never: test({ b: ['rir', 'mar', 'zzz'], r: { sp: 2, dy: -3, xx: 9 } }), junk: test('x'), good: test({ b: ['rir'], r: { ht: 4 }, t: Date.now() - 3600e3 }), ahead: test({ b: ['rir'], r: { ht: 4 }, t: Date.now() + 9 * 86400e3 }), noneFound: test({ b: ['rir'], t: Date.now() - 3600e3 }) };
ok('save checks: a breed the farm never had and junk dropped, the rare counts kept', chk.never && chk.never.b.join() === 'rir' && chk.never.r.sp === 2 && !('dy' in chk.never.r) && !('xx' in chk.never.r) && chk.junk === null && chk.good.r.ht === 4, chk);
ok('save checks: the last rare egg\'s time kept, never ahead of now (a day at most, time zones), only with one found', chk.good.t > 0 && chk.ahead.t <= Date.now() + 86400e3 && !('t' in chk.noneFound), { good: chk.good, ahead: chk.ahead, none: chk.noneFound });
const rain = (ra) => { const d = JSON.parse(JSON.stringify(raw.d)); d.moments = { last: 0, hen: 0, rain: 1, rainAt: ra }; const out = checkFarm(d); return out && out.moments ? out.moments.rainAt : null; };
ok('save checks: the last rainy day kept, never ahead of now (a day at most)', rain(Date.now() - 3600e3) > 0 && rain(Date.now() + 9 * 86400e3) <= Date.now() + 86400e3 && !rain('x'), [rain(Date.now() - 3600e3), rain(Date.now() + 9 * 86400e3), rain('x')]);
// a farm from before (its eggs collected, no collection yet): its breeds' eggs filled in quietly as it opens
const was = await p.evaluate(() => { const g = window.__farm.game(); delete g.data.eg; delete g.data.hunt; if (g.data.tally) delete g.data.tally.apple; g.data.tally = { ...(g.data.tally || {}), eggs: 40 }; g.save(); return g.data.coops.map(c => c.breed); });
await p.reload({ waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
const filled = await p.evaluate(() => ({ found: window.__farm.game().eggsFound(), edited: window.__farm.game().edited }));
ok('a farm from before: its breeds\' eggs in the collection as it opens, not flagged as changed', filled.found.includes('rir') && filled.found.length === new Set(was.map(k => k.replace(/^sil_.*/, 'sil'))).size && !filled.edited, { filled, was });
ok('no page errors', !errs.length, errs);
await b.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);

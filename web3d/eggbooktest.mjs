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
// 3. the rare finds
const rr = await p.evaluate(() => {
  const g = window.__farm.game(), c = g.data.coops[0], hens = g.birdsIn(c.id).filter(b => b.sex === 'h');
  const zero = () => 0, now = Date.now();
  hens.forEach(h => { h.trust = 0; h.since = now - 10 * 86400e3; });
  const coins0 = g.data.coins, xp0 = g.data.xp;
  const a = g.rareRoll(c, 1, now, () => 0.02);                          // (no best friend, no young hen: 0.02 is under the speckled egg's 1 in 40, over the fairy egg's 1 in 150 and the double yolk's 1 in 50)
  const coins1 = g.data.coins, xp1 = g.data.xp;
  hens[0].trust = 15; const bf = g.rareRoll(c, 1, now, zero);           // (a best friend: a heart egg first)
  hens[0].trust = 0; hens[1].since = now - 3600e3; const yo = g.rareRoll(c, 1, now, () => 0.05);      // (a young hen: a fairy egg, one time in twelve)
  hens[1].since = now - 10 * 86400e3;
  const none = g.rareRoll(c, 1, now, () => 0.99);                       // (nothing this time)
  return { a, paid: [coins1 - coins0, xp1 - xp0], bf, yo, none, counts: { sp: g.rareFound('sp'), ht: g.rareFound('ht'), fy: g.rareFound('fy') }, mile: g.mileValue('rarefind') };
});
ok('a rare find: paid (its worth in eggs, XP) and counted; speckled from the brown-egg Reds', rr.a && rr.a.k === 'sp' && rr.a.first && rr.paid[0] === rr.a.coins && rr.paid[1] === rr.a.xp && rr.counts.sp === 1, rr);
ok('a heart egg only with a best friend; a fairy egg from a young hen; nothing most of the time', rr.bf && rr.bf.k === 'ht' && rr.yo && rr.yo.k === 'fy' && rr.none === null && rr.mile === 3, { bf: rr.bf, yo: rr.yo, none: rr.none, mile: rr.mile });
await p.evaluate(r => window.__farm.eggNews({ rare: r }), rr.a);
words = ''; for (let i = 0; i < 12 && !/(speckled|tacheté)/i.test(words); i++) { await p.evaluate(() => window.__farm.step(1 / 10, 60)); words = await said(); }
ok('said: "… laid a speckled egg! +… coins · new in your egg collection"', /(speckled egg|œuf tacheté)/.test(words) && /(new in your egg collection|nouveau dans votre collection)/.test(words), words);
const ducks = await p.evaluate(() => { const g = window.__farm.game(); return g.rareRoll({ id: 'x', breed: 'call' }, 5, Date.now(), () => 0); });
ok('the ducks: no rare eggs', ducks === null, ducks);
// the odds, 20,000 collections of 2 eggs from a coop of grown hens (no best friend)
const odds = await p.evaluate(() => {
  const g = window.__farm.game(), c = g.data.coops[0], keep = JSON.stringify(g.data.eg), coins = g.data.coins, xp = g.data.xp; let n = 0; const by = {};
  for (let i = 0; i < 20000; i++) { const r = g.rareRoll(c, 2, Date.now()); if (r) { n++; by[r.k] = (by[r.k] || 0) + 1; } }
  g.data.eg = JSON.parse(keep); g.data.coins = coins; g.data.xp = xp;
  return { per: n / 20000, by };
});
ok('the odds: a rare egg about one collection of 2 eggs in 12 (Reds, no best friend)', odds.per > 0.05 && odds.per < 0.13 && !odds.by.ht, odds);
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
const chk = { never: test({ b: ['rir', 'mar', 'zzz'], r: { sp: 2, dy: -3, xx: 9 } }), junk: test('x'), good: test({ b: ['rir'], r: { ht: 4 } }) };
ok('save checks: a breed the farm never had and junk dropped, the rare counts kept', chk.never && chk.never.b.join() === 'rir' && chk.never.r.sp === 2 && !('dy' in chk.never.r) && !('xx' in chk.never.r) && chk.junk === null && chk.good.r.ht === 4, chk);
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

// (2 Dec 2026, Audrey: "add a cuddle all after a certain number of chickens or a certain level. Click on the farmer and select go
// to cuddle them all or feed them all… clicking on the farmer should offer to go and play with the dog or the geese"; her
// choices "Jobs first, wardrobe tab" and "from 5 coops"): the farmer's card, sideways. node farmjobstest.mjs (LANG=fr)
// Four coops: Jobs first (and an Outfits tab with his outfits); Cuddle everyone and Fill every feeder locked, saying from 5
// coops and how many she has; the dog and the geese locked with their levels; no button that can't do anything. Five
// coops: "n waiting for a cuddle" and its button: every bird cuddled at once, the tile then "Everyone's had a cuddle"; the
// feeders emptied: "n feeders to fill", the coin and the price it says, every feeder full after, exactly that many coins
// taken; the dog and the geese: Play (a game of fetch starts), the geese's visit; at night: "In the morning", no buttons.
// Every tile whole on the screen, nothing to scroll. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
const T0 = new Date('2026-06-05T10:30:00+01:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
const close = () => p.evaluate(() => window.__farm.gameUI().close());
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:30`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
await run(0.5);
await p.evaluate(lang => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(9) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 6; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.data.coins = 50000; g.save(); }, fr ? 'fr' : 'en');
await run(2); await close();
for (const br of ['orp']) {      // (two coops to begin with: the shortcuts from 3 since 13 Dec 2026)
  await p.evaluate(b => { const f = window.__farm; f.place(b); f.move.place(); }, br); await run(1.5); await close(); }
const card = () => p.evaluate(() => {
  const S = document.querySelector('.gsheet:not([hidden])'); if (!S) return null;
  const tiles = [...S.querySelectorAll('.gfj-t')].map(t => { const r = t.getBoundingClientRect(), bt = t.querySelector('button');
    return { k: t.dataset.job, name: t.querySelector('.gbk-tn').textContent, line: (t.querySelector('.gfj-l') || { textContent: '' }).textContent, chip: (q => q ? q.scrollWidth <= q.clientWidth + 1 && q.getBoundingClientRect().right <= r.right : true)(t.querySelector('.gfj-b')), lock: t.classList.contains('glock'), btn: bt ? bt.textContent : null, coin: !!(bt && bt.querySelector('.gcoin')), whole: r.top >= 0 && r.bottom <= innerHeight + 0.5 && r.left >= 0 && r.right <= innerWidth + 0.5, vis: !t.closest('[hidden]'),
      cut: bt ? bt.scrollWidth > bt.clientWidth + 1 : false, act: (q => q ? [q.width, q.height, q.top].map(v => +v.toFixed(1)) : null)((t.querySelector('button, .gfj-s') || { getBoundingClientRect: () => null }).getBoundingClientRect()),
      pic: (q => q ? [+q.width.toFixed(1), +q.height.toFixed(1)] : null)(t.querySelector('.gfj-i') && t.querySelector('.gfj-i').getBoundingClientRect()) }; });
  const tabs = [...S.querySelectorAll('.gfar-tabs .gchip:not([data-findfarmer])')].map(c => ({ k: c.dataset.tab, on: c.classList.contains('on'), t: c.textContent }));
  const sc = S.querySelector('.gsheet-b') || S; return { kind: window.__farm.gameUI().kind, title: (S.querySelector('h2, .gsheet-t') || {}).textContent || '', tabs, tiles, ward: S.querySelectorAll('.gward-t').length, wardShown: !!S.querySelector('[data-pane="wear"]:not([hidden]) .gward-t'), scroll: sc.scrollHeight > sc.clientHeight + 2 }; });
const tile = (c, k) => c.tiles.find(t => t.k === k) || {};
// (3 Dec 2026, Audrey: "When I click on the farmer button it should open the panel instead on focusing on the farmer. Inside of the panel
// add a button find the farmer"): the corner button opens his card; "📍 Find <him>" in it, at the end of the tabs' row; tapped: the card
// closed, the view on him
await p.evaluate(() => document.getElementById('findfarmer').click()); await run(0.3);
const fb = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'), f = S && S.querySelector('[data-findfarmer]'), r = f && f.getBoundingClientRect(), q = S && S.getBoundingClientRect(), tabs = S && [...S.querySelectorAll('.gfar-tabs .gchip:not([data-findfarmer])')].map(c => c.getBoundingClientRect());
  return { kind: window.__farm.gameUI().kind, t: f && f.textContent, inCard: !!r && r.right <= q.right + 1 && r.left >= q.left, row: !!r && tabs.length && Math.abs(r.top + r.height / 2 - (tabs[0].top + tabs[0].height / 2)) < 8, clear: !!r && tabs.every(c => c.right <= r.left + 1 || c.left >= r.right - 1) }; });
ok('the corner button: his card (not the view moving); "📍 Find …" in the tabs\' row, whole, clear of the tabs', fb.kind === 'farmer' && /📍/.test(fb.t || '') && (fr ? /Trouver/ : /Find/).test(fb.t) && fb.inCard && fb.row && fb.clear, fb);
await p.screenshot({ path: '/tmp/claude-0/farmer_find' + (process.env.LANG === 'fr' ? '_fr' : '') + '.png' });
const v0 = await p.evaluate(() => window.__farm.viewAt());
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-findfarmer]').click()); await run(1.2);
const vf = await p.evaluate(() => { const f = window.__farm, L = f.farmLife(), v = f.viewAt(), at = L.home ? L.o.door : [L.pos.x, L.pos.z]; return { open: f.gameUI().isOpen, d: Math.hypot(v[0] - at[0], v[1] - at[1]) }; });
ok('Find him: the card closed, the view on him', !vf.open && vf.d < 1.5, { vf, v0 });
// four coops
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3);
let c = await card();
ok('the farmer tapped: his card, the Jobs tab first, an Outfits tab beside it', c && c.kind === 'farmer' && c.tabs.length === 2 && c.tabs[0].k === 'jobs' && c.tabs[0].on && c.tabs[1].k === 'wear' && (fr ? /Tâches/ : /Jobs/).test(c.tabs[0].t) && (fr ? /Tenues/ : /Outfits/).test(c.tabs[1].t), c && c.tabs);
ok('six tiles: cuddle everyone, fill every feeder, treat everyone, worms from everyone (13 Dec 2026), the dog, the geese; each whole on the screen, nothing to scroll', c.tiles.length === 6 && c.tiles.some(t => t.k === 'worms') && c.tiles.every(t => t.whole && t.vis && !t.cut) && !c.scroll, c.tiles.map(t => [t.k, t.whole, t.cut]).concat([c.scroll]));
ok('every tile ends in a button or a label of the very same size, all on one line (14 Dec 2026, Audrey: "CTa need to be all the same size")', (() => { const h = c.tiles.map(t => t.act); return h.every(x => x && Math.abs(x[0] - h[0][0]) < 1 && Math.abs(x[1] - h[0][1]) < 1 && Math.abs(x[2] - h[0][2]) < 1); })(), c.tiles.map(t => [t.k, t.act]));
ok('the pictures no smaller than before: at least a third as tall as wide (14 Dec 2026: "the images are too small now")', c.tiles.every(t => t.pic && t.pic[1] >= t.pic[0] / 2.2), c.tiles.map(t => [t.k, t.pic]));
ok('two coops: Cuddle everyone, Fill every feeder and Worms from everyone locked, "from 3 coops", no button', ['cuddle', 'feed', 'worms'].every(k => tile(c, k).lock && !tile(c, k).btn && (fr ? /Dès 3 poulaillers/ : /From 3 coops/).test(tile(c, k).line)), [tile(c, 'cuddle').line, tile(c, 'feed').line, tile(c, 'worms').line]);
await p.screenshot({ path: '/tmp/claude-0/farmjobs_locked' + (fr ? '_fr' : '') + '.png' });
ok('the dog and the geese not on the farm yet: the dog locked with his level; the geese (their level reached) with their price and the shop, not "Comes at level 5" (21 Dec 2026)', tile(c, 'dog').lock && !tile(c, 'dog').btn && /10/.test(tile(c, 'dog').line) && !tile(c, 'geese').lock && /1\D?200/.test(tile(c, 'geese').line) && !!tile(c, 'geese').btn, [tile(c, 'dog').line, tile(c, 'geese').line]);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gfar-tabs [data-tab="wear"]').click()); await run(0.2);
c = await card();
ok('Outfits: his outfits there as before', c.wardShown && c.ward >= 5, { n: c.ward });
await close();
// five coops
for (const br of ['sil', 'aya']) { await p.evaluate(b => { const f = window.__farm; f.place(b); f.move.place(); }, br); await run(1.5); await close(); }
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(12) + 5; g.data.lvSeen = g.level; g.data.coins = 50000; g.save(); f.place('call'); f.move.place(); }); await run(1.5); await close();
const st = () => p.evaluate(() => { const g = window.__farm.game(); return { coops: g.data.coops.length, due: g.cuddleDue().length, birds: g.data.coops.reduce((a, c) => a + g.birdsIn(c.id).length, 0), coins: g.data.coins, grain: g.data.grain || 0, q: g.feedAllQuote(), full: g.data.coops.filter(c => g.birdsIn(c.id).length).every(c => g.fillQuote(c).full) }; });
let s = await st();
await p.evaluate(() => { window.__farm.gameUI().farmerTab = null; window.__farm.farmerCard(); }); await run(0.3);
c = await card();
ok('five coops: "n waiting" on the picture and its button', s.coops === 5 && s.due > 0 && !tile(c, 'cuddle').lock && new RegExp(s.due + (fr ? ' en attente' : ' waiting')).test(tile(c, 'cuddle').line) && (fr ? /Câliner/ : /Cuddle/).test(tile(c, 'cuddle').btn), { s, t: tile(c, 'cuddle') });
ok('level 12, no dog yet: "🪙 2,500" on his picture (not "Comes at level 10") and Shop (13 Dec 2026)', !tile(c, 'dog').lock && /2[,.\s\u202f\u00a0]?500/.test(tile(c, 'dog').line) && !/10/.test(tile(c, 'dog').line) && (fr ? /Boutique/ : /Shop/).test(tile(c, 'dog').btn || ''), tile(c, 'dog'));
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="dog"] button').click()); await run(0.3);
const shopT = await p.evaluate(() => ({ kind: window.__farm.gameUI().kind, tab: (document.querySelector('.gsheet:not([hidden]) .gchip.on') || {}).dataset?.tab }));
ok('…tapped: the shop on its Animals', shopT.tab === 'animals', shopT);
await close(); await p.evaluate(() => { window.__farm.gameUI().farmerTab = null; window.__farm.farmerCard(); }); await run(0.3);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="cuddle"] button').click()); await run(0.5);
const s2 = await st(), h = await p.evaluate(() => document.getElementById('hint').textContent);
ok('…tapped: every bird on the farm cuddled at once, said', s2.due === 0 && new RegExp(String(s.due)).test(h) && /♥/.test(h), { due: s2.due, h });
await run(3);
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('…the tile then: everyone has had a cuddle, when again on its picture (25 Dec 2026), no button', /♥ (in|dans) |Demain matin|In the morning/.test(tile(c, 'cuddle').line) && !tile(c, 'cuddle').btn && await p.evaluate(fr => (fr ? /Tous câlinés/ : /All cuddled/).test(document.querySelector('.gsheet:not([hidden]) [data-job="cuddle"]').textContent), fr), tile(c, 'cuddle'));
await close();
// the feeders
await p.evaluate(() => { const g = window.__farm.game(); for (const c of g.data.coops) { c.feed = 0; c.fedAt = Date.now(); } g.data.grain = 0; g.save(); }); await run(0.2);
s = await st();
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
const fmt = n => n.toLocaleString(fr ? 'fr-FR' : 'en-GB');
ok('feeders empty: "n to fill", the coin and what it costs on its button', s.q.n >= 5 && new RegExp(s.q.n + (fr ? ' à remplir' : ' to fill')).test(tile(c, 'feed').line) && tile(c, 'feed').coin && tile(c, 'feed').btn.replace(/\s/g, '') === fmt(s.q.cost).replace(/\s/g, ''), { q: s.q, t: tile(c, 'feed') });
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="feed"] button').click()); await run(0.5);
const s3 = await st(), h3 = await p.evaluate(() => document.getElementById('hint').textContent);
ok('…tapped: every feeder full, exactly that many coins taken, said', s3.full && s.coins - s3.coins === s.q.cost && new RegExp(String(s.q.n)).test(h3), { before: s.coins, after: s3.coins, cost: s.q.cost, h3 });
await run(2);
// treats for everyone (13 Dec 2026, Audrey: "Maybe we need a shortcut to feed the treats too")
await p.evaluate(() => { const g = window.__farm.game(); for (const c of g.data.coops) c.treat = null; const B = g.vegBasket(); for (const k of Object.keys(B)) B[k] = 0; g.save(); }); await run(0.2);
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('treats, nothing in the pantry: "Garden first", no button', !tile(c, 'treat').btn && (fr ? /Potager d’abord/ : /Garden first/).test(tile(c, 'treat').line), tile(c, 'treat'));
await close();
await p.evaluate(() => { const g = window.__farm.game(), B = g.vegBasket(); B.carrot = 9; B.lettuce = 6; g.save(); }); await run(0.2);
const tq = await p.evaluate(() => { const g = window.__farm.game(), Q = g.treatAllQuote(); return { n: Q.n, due: Q.due, veg: { ...g.vegBasket() } }; });
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('treats: 15 vegetables, enough for 5 coops: "5 coops" and its button', tq.n === 5 && tq.due === 5 && new RegExp('5 ' + (fr ? 'poulaillers' : 'coops')).test(tile(c, 'treat').line) && (fr ? /Régaler/ : /Treat/).test(tile(c, 'treat').btn || ''), { tq, t: tile(c, 'treat') });
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="treat"] button').click()); await run(0.5);
const tg = await p.evaluate(() => { const g = window.__farm.game(); return { today: g.data.coops.filter(c => g.treatToday(c)).length, veg: { ...g.vegBasket() }, q: g.treatAllQuote().due, h: document.getElementById('hint').textContent }; });
ok('…tapped: a treat for every coop, 15 vegetables used, said', tg.today === 5 && tg.q === 0 && (tg.veg.carrot || 0) + (tg.veg.lettuce || 0) === 0 && /5/.test(tg.h), tg);
await run(2);
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('…the tile then: all had their treat today, no button', !tile(c, 'treat').btn && (fr ? /Fait pour aujourd’hui/ : /All done today/).test(tile(c, 'treat').line), tile(c, 'treat'));
await close();
// worms from everyone (13 Dec 2026): every bird's worms for the day into the tin at once
for (let i = 0; i < 40; i++) { const busy = await p.evaluate(() => { const L = window.__farm.farmLife(); return !L || L.home || !!(L.task && /^(pen)/.test(L.task.name)); }); if (!busy) break; await run(1); }
const wq = await p.evaluate(() => { const g = window.__farm.game(); for (const b of g.data.birds) { b.trust = Math.max(b.trust || 0, 8); delete b.worm; } g.fishBag().worms = 2; g.save(); const Q = g.wormsAllQuote(); return { ...Q, tin: g.worms() }; });
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('worms: "n worms" (as many as the tin has room for) and Collect', wq.n > 0 && new RegExp(Math.min(wq.n, wq.room) + (fr ? ' vers' : ' worms')).test(tile(c, 'worms').line) && (fr ? /Ramasser/ : /Collect/).test(tile(c, 'worms').btn || ''), { wq, t: tile(c, 'worms') });
await p.screenshot({ path: '/tmp/claude-0/farmjobs_worms' + (fr ? '_fr' : '') + '.png' });
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="worms"] button').click()); await run(0.5);
const wg = await p.evaluate(() => { const g = window.__farm.game(); return { tin: g.worms(), q: g.wormsAllQuote(), h: document.getElementById('hint').textContent, given: g.data.birds.filter(b => g.wormsGiven(b)).length }; });
ok('…tapped: the worms in the tin (up to its 30), every bird asked, said', wg.tin === Math.min(30, wq.tin + wq.n) && wg.q.n === 0 && wg.given >= wq.k && /🪱/.test(wg.h), wg);
await run(2);
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('…the tile then: all collected today, no button', !tile(c, 'worms').btn && (fr ? /Tous ramassés/ : /All collected today/).test(tile(c, 'worms').line), tile(c, 'worms'));
await close();
await p.evaluate(() => { const g = window.__farm.game(); for (const b of g.data.birds) delete b.worm; g.fishBag().worms = 30; g.save(); });
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('the tin full: "Tin full", no button', !tile(c, 'worms').btn && (fr ? /Boîte pleine/ : /Tin full/).test(tile(c, 'worms').line), tile(c, 'worms'));
await close();
// the dog and the geese
await p.evaluate(() => window.__farm.animal.buy('dog')); await run(1);
let m = await p.evaluate(() => window.__farm.deco.state());
if (!m.ok) { const sp = await p.evaluate(() => { const f = window.__farm; return f.deco.free('kennel', f.view.target.x, f.view.target.z); }); if (sp) { await p.evaluate(sp => window.__farm.deco.to(sp.x, sp.z), sp); await run(0.3); } }
await p.tap('.gmove-go'); await run(1.6);
await p.waitForFunction(() => !document.getElementById('dogname').hidden, null, { timeout: 8000 }).catch(() => {});
if (await p.evaluate(() => !document.getElementById('dogname').hidden)) { await p.tap('#dogname-save'); await run(0.4); }
await close();
await p.evaluate(() => { const f = window.__farm; f.animal.buy('geese'); }); await run(1); await close(); await run(25);
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('the dog on the farm: "Play with Biscuit", a game of fetch, Play', !tile(c, 'dog').lock && /Biscuit/.test(tile(c, 'dog').name) && (fr ? /Jouer/ : /Play/).test(tile(c, 'dog').btn), tile(c, 'dog'));
ok('the geese: their trust and Visit', !tile(c, 'geese').lock && /♡/.test(tile(c, 'geese').line) && (fr ? /Visiter/ : /Visit/).test(tile(c, 'geese').btn), tile(c, 'geese'));
await p.screenshot({ path: '/tmp/claude-0/farmjobs_day' + (fr ? '_fr' : '') + '.png' });
ok('…still six tiles whole, nothing to scroll', c.tiles.length === 6 && c.tiles.every(t => t.whole && !t.cut) && !c.scroll, c.tiles.map(t => [t.k, t.whole, t.cut]));
await close();
for (let i = 0; i < 40; i++) { const busy = await p.evaluate(() => { const L = window.__farm.farmLife(); return !L || L.home || !!(L.task && /^(pen|dogplay|pat)/.test(L.task.name)); }); if (!busy) break; await run(1); }
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="dog"] button').click()); await run(0.5);
const fetching = await p.evaluate(() => { const L = window.__farm.farmLife(), D = window.__farm.dog(); return L ? [L.task && L.task.name, L.pending && L.pending.name, document.getElementById('hint').textContent, D && D.asleep, D && D.group.visible, D && D.guard, D && D.bedtime, L.running, L.home, D && [+D.dog.pos.x.toFixed(1), +D.dog.pos.z.toFixed(1)]] : null; });
ok('Play: the farmer off for a game of fetch (now, or straight after what he is doing)', fetching && fetching.includes('dogplay'), fetching);
await run(40);
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="geese"] button').click()); await run(0.5);
for (let i = 0; i < 12 && await p.evaluate(() => !window.__farm.geeseTrust.V() && window.__farm.jobList().some(j => j.kind === 'geese')); i++) await run(8);      // (the dog's game finished first: 26 Dec 2026)
const gv = await p.evaluate(() => !!window.__farm.geeseTrust.V());
ok('Visit: the farmer off to the geese', gv, gv);
await run(30);
// friends with the geese: a game of chase (2 Dec 2026, her "Chase turned round")
for (let i = 0; i < 40; i++) { const busy = await p.evaluate(() => { const L = window.__farm.farmLife(); return !L || L.home || !!(L.task && /^(pen|dogplay|pat)/.test(L.task.name)) || !!window.__farm.geeseTrust.V(); }); if (!busy) break; await run(1); }
await p.evaluate(() => { const g = window.__farm.game(); g.data.animals.geese.trust = 30; g.save(); });
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('no label runs out of its chip (22 Dec 2026)', c.tiles.every(t => t.chip), c.tiles.map(t => [t.k, t.line, t.chip]));
ok('friends with the geese: "Play with the geese", Play', (fr ? /Jouer avec les oies/ : /Play with the geese/).test(tile(c, 'geese').name) && (fr ? /Jouer/ : /Play/).test(tile(c, 'geese').btn), tile(c, 'geese'));
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="geese"] button').click()); await run(0.3);
const gp = await p.evaluate(() => { const V = window.__farm.geeseTrust.V(), L = window.__farm.farmLife(); return { V: !!V, bench: !!(V && V.bench), play: !!(V && V.up), hint: document.getElementById('hint').textContent }; });
ok('Play: off he goes to play chase with them, said', gp.V && gp.play && (fr ? /jouer au chat avec les oies/ : /play chase with the geese/).test(gp.hint), gp);
const seen = new Set(); let upSeen = false;
for (let i = 0; i < 120; i++) { const q = await p.evaluate(() => { const V = window.__farm.geeseTrust.V(), L = window.__farm.farmLife(); return { ph: V ? V.phase : null, up: (L.lift || 0) > 0.2 }; }); if (q.ph) seen.add(q.ph); if (q.up) upSeen = true; if (!q.ph && i > 5 && seen.size) break; await run(1); }
const end = await p.evaluate(() => { const L = window.__farm.farmLife(); return { V: !!window.__farm.geeseTrust.V(), lift: L.lift || 0, hat: !L.hat, task: L.task ? L.task.name : null }; });
ok('…they run off, turn round and chase him back, then make up with a stroke' + (gp.bench ? '; up on the bench a while' : ''), ['flee', 'turn', 'chaseback', 'friends', 'stroke'].every(k => seen.has(k)) && (!gp.bench || upSeen), { seen: [...seen], upSeen });
ok('…over: back on the ground, his hat on, the visit done', !end.V && end.lift === 0 && end.hat, end);
// at night
await p.evaluate(() => window.__farm.setHour(23)); await run(3);
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3); c = await card();
ok('at night: "In the morning" on the jobs, no buttons', ['cuddle', 'geese'].every(k => !tile(c, k).btn && (fr ? /Demain matin/ : /In the morning/).test(tile(c, k).line)) && !tile(c, 'dog').btn, c.tiles.map(t => [t.k, t.line, t.btn]));
await p.screenshot({ path: '/tmp/claude-0/farmjobs_night' + (fr ? '_fr' : '') + '.png' });
ok('no page errors', errs.length === 0, errs.slice(0, 3));
await b.close(); process.exit(fails ? 1 : 0);

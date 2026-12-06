// The whole winter collection bought, and moving in shown (6 Dec 2026; Audrey: "I tried to buy all the winter coops at once …
// I am redirected to a random one … When you buy the bundle, you need a thank you popup that also offer to move all of them to
// winter style or to cherry pick. Also the animation when you change the current coop for the winter one is missing"):
// ./withserver.sh node wthankstest.mjs [OUT] (LANG=fr; W, H). Apple stood in for by window.__fakeStore. A farm with four coops
// in December. "All 13" bought from the shop: no coop's card, the thank-you card in its place: every coop as the building it
// gets, whole on screen, no scrolling, "Move them all in" and Later; a tap on two: ticked, the others faded, "Move in · 2";
// those two move in one after another, each shown (snow, the building springing up), nearest first, the others left as they
// are; the word at the end. The card again: "Move them all in": the other two the same; a finger on the farm puts the rest
// up at once. One coop from its card: the show, then the word. Out again: shown too. A reload keeps them. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/wthanks', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-05T11:30:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const shoot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/wt_${n}${fr ? '_fr' : ''}.png`, timeout: 90000 }).catch(e => console.log('(picture ' + n + ' skipped: ' + e.message.split('\n')[0] + ')')); };
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await run(0.5);
};
const close = () => p.evaluate(() => window.__farm.gameUI().close());
const reload = async () => { await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(1.2); };
await ctx.addInitScript(() => {
  const get = (k, d) => { try { const v = sessionStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set = (k, v) => sessionStorage.setItem(k, JSON.stringify(v));
  const price = id => /winter\.all$/.test(id) ? '£9.99' : /coins\./.test(id) ? '£0.99' : /silkie\./.test(id) ? '£6.99' : '£1.99';
  if (get('__shop', false)) window.__fakeStore = {
    products: async o => ({ products: o.ids.map(id => ({ id, price: price(id) })) }),
    owned: async () => ({ ids: get('__owned', []) }),
    buy: async o => { const ids = get('__owned', []); ids.push(o.id); set('__owned', ids); return { state: 'bought', ids }; },
    restore: async () => ({ ids: get('__owned', []) }), pending: async () => ({ list: [] }), finish: async () => ({}),
  };
});
const shop = v => p.evaluate(v => { for (const k of Object.keys(v)) sessionStorage.setItem(k, JSON.stringify(v[k])); }, v);
const card = () => p.evaluate(() => { const u = window.__farm.gameUI(), s = document.querySelector('.gsheet:not([hidden])'); if (!s) return null;
  const body = s.querySelector('.gsheet-body'), r = s.getBoundingClientRect(), tiles = [...s.querySelectorAll('.gwt-tile')];
  const inView = el => { const q = el.getBoundingClientRect(); return q.top >= r.top - 1 && q.bottom <= r.bottom + 1 && q.left >= 0 && q.right <= innerWidth && q.width > 0; };
  return { kind: u.kind, t: s.innerText.replace(/\s+/g, ' '), tiles: tiles.map(t => ({ id: t.dataset.coop, n: t.querySelector('.gwt-n').textContent, on: t.classList.contains('on'), op: +getComputedStyle(t).opacity, pic: t.querySelector('img').complete && t.querySelector('img').naturalWidth > 0, view: inView(t) })),
    go: (s.querySelector('[data-wt="go"]') || {}).textContent || null, later: !!s.querySelector('[data-wt="later"]'), goView: !!s.querySelector('[data-wt="go"]') && inView(s.querySelector('[data-wt="go"]')),
    scroll: body ? body.scrollHeight - body.clientHeight : 0, sheet: [Math.round(r.top), Math.round(r.bottom), Math.round(r.left), Math.round(r.right)] }; });
const st = () => p.evaluate(() => { const f = window.__farm, g = f.game(); return { coops: g.data.coops.map(c => ({ id: c.id, b: c.breed, th: c.theme || null, tier: c.tier })), show: f.thShow(), hint: document.getElementById('hint').textContent, view: f.viewAt() }; });
// the show watched: frame by frame, where each coop's building springs up, which coop was on show and when
const watch = async (secs, finger = -1) => p.evaluate(([secs, finger]) => { const f = window.__farm, seen = [], log = []; let last = null;
  for (let i = 0; i < secs * 30; i++) {
    if (i === finger) f.fingerDown(true);
    window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false);
    if (i === finger) f.fingerDown(false);
    const s = f.thShow(); if (s.on && s.at !== last) { last = s.at; seen.push(s.at); } if (s.on) log.push([s.at, s.swapped, s.scale]);
  }
  sessionStorage.setItem('__T', window.__T); f.draw();
  return { seen, swapped: [...new Set(log.filter(x => x[1]).map(x => x[0]))], grew: log.some(x => x[1] && x[2] < 0.9) && log.some(x => x[1] && x[2] > 1), end: f.thShow() }; }, [secs, finger]);

await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:30#big`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(20) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 14; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.data.coins = 60000; g.save(); f.gameUI().close(); });
await run(2); await close();
const put = [];
for (const br of ['orp', 'sil', 'leg']) { put.push(await p.evaluate(b => { const f = window.__farm; const r = f.place(b); const s = f.move.state(); return { b, r: !!r, ok: s.ok, put: f.move.place() }; }, br)); await run(2); await close(); }
ok('a farm with four coops (Red Barn, Orpingtons, Silkies, Leghorns)', put.every(x => x.r && x.put) && (await st()).coops.length === 4, put);
await shop({ __shop: true, __owned: [] }); await reload();

// 1. "All 13" bought from the shop's Seasonal coops: the thank-you card, not a coop's
await p.evaluate(() => window.__farm.shopSheet('coops')); await run(0.4);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gcoops-all').click());
for (let i = 0; i < 10; i++) { await p.waitForTimeout(300); await run(0.1); const c = await card(); if (c && c.kind === 'wthanks') break; }
let c = await card(), s = await st(); if (!c) console.log("errs", errs, await p.evaluate(() => (window.__hints || []).slice(-5)));
ok('"All 13" bought: the thank-you card opens (not a coop\'s card), nothing moved in yet', c && c.kind === 'wthanks' && (fr ? /Merci/.test(c.t) : /Thank you/.test(c.t)) && s.coops.every(x => !x.th), { kind: c && c.kind, t: c && c.t.slice(0, 120), th: s.coops.map(x => x.th) });
ok('…every coop as the building it gets, each picture shown, all in view with no scrolling', c && c.tiles.length === 4 && c.tiles.every(t => t.pic && t.view) && c.scroll <= 2 && c.goView, c && { tiles: c.tiles, scroll: c.scroll, sheet: c.sheet });
ok('…"Move them all in" and Later', c && c.go && (fr ? /Tous emménagent/.test(c.go) : /Move them all in/.test(c.go)) && c.later, c && c.go);
await shoot('1_thanks');
// 2. two picked: ticked, the others faded, "Move in · 2"
const ids = c.tiles.map(t => t.id);
await p.evaluate(([a, b]) => { document.querySelector(`.gwt-tile[data-coop="${a}"]`).click(); document.querySelector(`.gwt-tile[data-coop="${b}"]`).click(); }, [ids[1], ids[3]]);
await p.waitForTimeout(400);
c = await card();
ok('two tapped: those two ticked, the others faded, "Move in · 2"', c.tiles.filter(t => t.on).map(t => t.id).join() === [ids[1], ids[3]].join() && c.tiles.filter(t => !t.on).every(t => t.op < 0.7) && /2/.test(c.go), { tiles: c.tiles.map(t => [t.n, t.on, t.op]), go: c.go });
await shoot('2_picked');
await p.evaluate(() => document.querySelector('[data-wt="go"]').click()); await run(0.1);
s = await st();
const idx = s.coops.reduce((m, x, i) => (m[x.id] = i, m), {});
ok('…the card closes; those two saved in their winter buildings at once, the other two not', s.coops.filter(x => x.th === 'winter').map(x => x.id).sort().join() === [ids[1], ids[3]].sort().join() && s.show.on && s.show.n === 2, { coops: s.coops, show: s.show });
let w = await watch(6);
ok('…shown one after another: each shakes in the snow and springs up as its building (two shows)', w.seen.length === 2 && w.seen.every(i => [idx[ids[1]], idx[ids[3]]].includes(i)) && w.swapped.length === 2 && w.grew && !w.end.on, w);
s = await st();
ok('…the word at the end: both moved in', fr ? /2 poulaillers ont emménagé/.test(s.hint) : /2 coops have moved into/.test(s.hint), s.hint);
await shoot('3_after_two');
// 3. the card again: "Move them all in" for the other two; a finger on the farm puts the rest up at once
await p.evaluate(() => window.__farm.themeThanks('winter')); await run(0.2);
c = await card();
ok('the card again: only the two still in their own coops', c && c.kind === 'wthanks' && c.tiles.length === 2, c && c.tiles.map(t => t.n));
await p.evaluate(() => document.querySelector('[data-wt="go"]').click());
w = await watch(1.2);
const mid = await st();
w = await watch(3, 3);
s = await st();
ok('"Move them all in": the other two in; a finger on the farm mid-show puts the rest up at once, the word said', s.coops.every(x => x.th === 'winter' && x.tier === 4) && !s.show.on && (fr ? /emménagé/.test(s.hint) : /moved into/.test(s.hint)), { mid: mid.show, coops: s.coops.map(x => x.th), hint: s.hint });
// 4. one coop from its card: out of it, shown; back in, shown, then the word (no card after)
await p.evaluate(() => window.__farm.coopCard(0)); await run(0.2);
const outBtn = await p.evaluate(() => { const b = document.querySelector('.gsheet:not([hidden]) [data-themego="off"]'); if (b) b.click(); return !!b; });
w = await watch(3);
s = await st();
ok('from its card, back to its own coop: shown (the coop springs up in its own look), the word', outBtn && w.seen.length === 1 && w.swapped.length === 1 && !s.coops[0].th && (fr ? /a retrouvé/.test(s.hint) : /is its own coop again/.test(s.hint)), { outBtn, w, th: s.coops[0].th, hint: s.hint });
await p.evaluate(() => window.__farm.coopCard(0)); await run(0.2);
const inBtn = await p.evaluate(() => { const b = document.querySelector('.gsheet:not([hidden]) [data-themego="on"]'); if (b) b.click(); return !!b; });
w = await watch(0.9);
await shoot('4_mid_show');
const midT = await st();
w = await watch(2.5);
s = await st();
ok('…and in again: the view goes to it, the snow, the building springs up, the word; its card not opened again', inBtn && midT.show.on && s.coops[0].th === 'winter' && !s.show.on && (fr ? /a emménagé/.test(s.hint) : /has moved in/.test(s.hint)) && !(await card()), { inBtn, mid: midT.show, th: s.coops[0].th, hint: s.hint });
await shoot('5_after_one');
// 5. a reload keeps them all, not flagged
await reload();
s = await st();
const edited = await p.evaluate(() => window.__farm.game().edited);
ok('a reload: all four still in their winter buildings, not flagged', s.coops.every(x => x.th === 'winter') && !edited, { coops: s.coops.map(x => x.th), edited });
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

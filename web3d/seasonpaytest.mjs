// The winter buildings for money in the shop (4 Dec 2026; Audrey: "I am missing the option to buy all of them", "Once I bought it
// it should focus on the coop and offer me to change the design"): ./withserver.sh node seasonpaytest.mjs [OUT] (LANG=fr; W, H)
// Apple's store stood in for by window.__fakeStore. Level 1: the Seasonal coops banner with ⏳, no "All 13". Level 3 in December:
// "All 13 · £9.99" on it, whole on screen, blue on white; Apple failing: nothing owned; bought: all 13 owned, the thank-you card
// offering to move the coop in (6 Dec 2026, Audrey: "I am redirected to a random one … you need a thank you popup"), nothing
// moved in till asked, the banner then without it; one building for money from the shop: in it, the view to the coop,
// its card with "Move out"; the same for coins; in July: no "All 13". No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/seasonpay', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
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
const jump = async ms => { await p.evaluate(ms => { window.__T = Math.round(window.__T + ms); sessionStorage.setItem('__T', window.__T); }, ms); await run(1.5); };
const shoot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/pay_${n}${fr ? '_fr' : ''}.png`, timeout: 90000 }).catch(e => console.log('(picture ' + n + ' skipped: ' + e.message.split('\n')[0] + ')')); };
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await run(0.5);
};
const close = () => p.evaluate(() => window.__farm.gameUI().close());
const hintT = () => p.evaluate(() => document.getElementById('hint').textContent);
const sheetT = () => p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden])'); return e ? e.innerText : ''; });
const S = () => p.evaluate(() => { const g = window.__farm.game(), d = g.data; return { coins: d.coins, tally: (d.tally || {}).coins || 0, txs: d.txs || [], trios: d.trios || [], gift: d.gift || [], shelves: d.shelves === true, basket: (d.basket || []).map(b => b.breed + ':' + b.sex), rare: d.birds.filter(b => /^sil_/.test(b.breed)).map(b => b.breed + ':' + b.sex), coops: d.coops.map(c => c.breed), edited: g.edited, eggsMax: g.pantry().find(r => r.k === 'eggs').max, fin: JSON.parse(sessionStorage.getItem('__fin') || '[]') }; });
const reload = async () => { await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(1.2); };
const PRE = 'com.featherandfield.game.';
await ctx.addInitScript(() => {
  const get = (k, d) => { try { const v = sessionStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set = (k, v) => sessionStorage.setItem(k, JSON.stringify(v));
  const price = id => /coins\.purse$/.test(id) ? '£0.99' : /coins\.basket$/.test(id) ? '£2.99' : /coins\.sack$/.test(id) ? '£4.99' : /coins\.cart$|winter\.all$/.test(id) ? '£9.99' : /silkie\.all$/.test(id) ? '£19.99' : /silkie\./.test(id) ? '£6.99' : '£1.99';
  if (get('__shop', false)) window.__fakeStore = {
    products: async o => ({ products: o.ids.map(id => ({ id, price: price(id) })) }),
    owned: async () => ({ ids: get('__owned', []) }),
    buy: async o => { const how = get('__how', 'bought'), ids = get('__owned', []); if (how !== 'bought') return { state: how, ids };
      if (/\.coins\./.test(o.id)) { const n = get('__n', 1000) + 1; set('__n', n); const tx = { id: String(n), productId: o.id }; set('__open', [...get('__open', []), tx]); return { state: 'bought', ids, tx }; }
      ids.push(o.id); set('__owned', ids); return { state: 'bought', ids }; },
    restore: async () => ({ ids: get('__owned', []) }),
    pending: async () => ({ list: get('__open', []) }),
    finish: async o => { set('__open', get('__open', []).filter(t => t.id !== o.id)); set('__fin', [...get('__fin', []), o.id]); return {}; },
  };
});
const shop = v => p.evaluate(v => { for (const k of Object.keys(v)) sessionStorage.setItem(k, JSON.stringify(v[k])); }, v);
const coopsShelf = async () => { await close(); await p.evaluate(() => window.__farm.shopSheet('coops')); await run(0.4); };
const ban = () => p.evaluate(() => { const b = document.querySelector('.gsheet:not([hidden]) .gcoops-ban'); if (!b) return null; const a = b.querySelector('.gcoops-all'), r = a && a.getBoundingClientRect(), cs = a && getComputedStyle(a);
  return { t: b.innerText.replace(/\s+/g, ' '), all: a ? a.textContent : null, inView: r ? r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth : null, blue: cs ? cs.color + '|' + cs.backgroundColor : null }; });
const card = () => p.evaluate(() => { const u = window.__farm.gameUI(), s = document.querySelector('.gsheet:not([hidden])'); return s ? { kind: u.kind, t: s.innerText.replace(/\s+/g, ' '), go: [...s.querySelectorAll('button[data-themego]')].map(b => b.dataset.themego) } : null; });
const coopXZ = () => p.evaluate(() => { const f = window.__farm, c = f.game().data.coops[0]; return [c.x, c.z]; });
const waitCard = async () => { for (let i = 0; i < 12; i++) { await p.waitForTimeout(400); await run(0.2); const c = await card(); if (c && c.kind === 'coop') return c; } return await card(); };

await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:30`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.coins = 500; g.save(); f.gameUI().close(); });
await shop({ __shop: true, __owned: [], __how: 'bought' }); await reload();

// 1. before level 3: the shelf without the whole collection; its date with ⏳, never a calendar's picture
await coopsShelf(); let B = await ban();
ok('level 1: the winter banner with ⏳ and no calendar; no "All 13" (money waits for level 3)', B && /⏳/.test(B.t) && !/📅/.test(B.t) && B.all === null, B);
// 2. level 3, in season: "All 13 · £9.99" on the banner, whole on screen, blue on white like every money button
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(3) + 1; g.data.lvSeen = g.level; g.save(); }); await reload();
await coopsShelf(); B = await ban();
ok('level 3 in December: "All 13 · £9.99" on the winter banner, whole on screen, blue on white', B && B.all && /13/.test(B.all) && /£9\.99/.test(B.all) && B.inView && B.blue === 'rgb(47, 111, 181)|rgb(255, 255, 255)', B);
await shoot('1_banner');
// 3. Apple says no, or "waiting": nothing owned, the shelf still there
await shop({ __how: 'failed' }); await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gcoops-all').click()); await run(1); await p.waitForTimeout(500); await run(0.5);
let own = await p.evaluate(() => { const g = window.__farm.game(); return { left: g.themeLeft('winter'), paid: (g.data.paid || []).length }; });
ok('"All 13" when Apple fails: nothing owned, all 13 still to have', own.left === 13 && own.paid === 0, own);
// 4. "All 13" bought: every winter building owned, the thank-you card offering to move the coop in, nothing moved in yet
await shop({ __how: 'bought' }); await coopsShelf();
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gcoops-all').click()); await run(1);
let c = null; for (let i = 0; i < 12; i++) { await p.waitForTimeout(300); await run(0.1); c = await card(); if (c && c.kind === 'wthanks') break; }
own = await p.evaluate(() => { const g = window.__farm.game(); return { left: g.themeLeft('winter'), owned: JSON.parse(sessionStorage.getItem('__owned') || '[]'), th: g.data.coops[0].theme || null, tiles: document.querySelectorAll('.gsheet:not([hidden]) .gwt-tile').length }; });
let xz = await coopXZ(), v;
ok('"All 13" bought: all 13 owned (none left), the thank-you card with her coop to move in, nothing moved in yet', own.left === 0 && c && c.kind === 'wthanks' && own.tiles === 1 && !own.th, { own, c: c && { kind: c.kind, t: c.t.slice(0, 120) } });
await shoot('2_after_all'); await close();
await coopsShelf(); B = await ban();
ok('…the banner then without "All 13" (nothing left to have)', B && B.all === null, B);
// 5. one building for money from the shop: the shop closes, the view goes to the coop, it stands in its new building, its card
// opens on it with "Move out" (Audrey, 4 Dec 2026: "Once I bought it it should focus on the coop and offer me to change the design")
await p.evaluate(() => { const g = window.__farm.game(); g.data.paid = []; g.data.themes = []; for (const c of g.data.coops) delete c.theme; g.save(); });
await shop({ __owned: [], __how: 'bought' }); await reload();
await p.evaluate(() => window.__farm.focus(0, 0, 6)); await run(0.5);
await coopsShelf();
const tapped = await p.evaluate(() => { const b = document.querySelector('.gsheet:not([hidden]) button[data-themego="pay"]'); if (b) b.click(); return !!b; });
await run(1); c = await waitCard(); xz = await coopXZ(); v = await p.evaluate(() => window.__farm.viewAt());
const th = await p.evaluate(() => window.__farm.game().data.coops[0].theme || null);
ok('one building bought for money in the shop: in its new building, the view at the coop, its card open with "Move out"', tapped && th === 'winter' && c && c.kind === 'coop' && c.go.includes('off') && Math.hypot(v[0] - xz[0], v[1] - xz[1]) < 3, { tapped, th, c: c && { kind: c.kind, go: c.go, t: c.t.slice(0, 160) }, v, xz });
await shoot('3_after_one');
// 6. the same for coins (no money): the view to the coop and its card
await p.evaluate(() => { const g = window.__farm.game(); g.data.paid = []; g.data.themes = []; for (const c of g.data.coops) delete c.theme; g.data.coins = 40000; g.save(); });
await shop({ __owned: [] }); await reload(); await p.evaluate(() => window.__farm.focus(0, 0, 6)); await run(0.5);
await coopsShelf();
await p.evaluate(() => { const b = document.querySelector('.gsheet:not([hidden]) button[data-themego="buy"]'); if (b) b.click(); }); await run(1);
c = await waitCard(); v = await p.evaluate(() => window.__farm.viewAt());
const s6 = await p.evaluate(() => { const g = window.__farm.game(); return { th: g.data.coops[0].theme || null, coins: g.data.coins }; });
ok('bought for coins in the shop: coins taken, in its building, the view at the coop, its card open', s6.th === 'winter' && s6.coins < 40000 && c && c.kind === 'coop' && Math.hypot(v[0] - xz[0], v[1] - xz[1]) < 3, { s6, c: c && c.kind, v });
// 7. out of season (July): no "All 13", the date it comes back with ⏳
await p.evaluate(() => { window.__T = new Date('2027-07-10T11:00:00+01:00').getTime(); sessionStorage.setItem('__T', window.__T); const g = window.__farm.game(); g.data.paid = []; g.data.themes = []; for (const c of g.data.coops) delete c.theme; g.save(); });
await shop({ __owned: [] }); await reload(); await coopsShelf(); B = await ban();
ok('in July: no "All 13"; when they are back, with ⏳', B && B.all === null && /⏳/.test(B.t) && !/📅/.test(B.t), B);
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

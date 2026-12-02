// The app's shop for real money, the rest (14 Nov 2026, her grid; store.js, the app's plugin stood in for by
// window.__fakeStore): ./withserver.sh node store2test.mjs [OUT]
// Outside the app: no Coins shelf, no Adopt, no shelves to buy, no Restore; a save claiming the shelves or a trio gains
// nothing. In the app: the Coins shelf (four bags at Apple's prices, no advert card, no "Most popular"); a Cart bought:
// 50,000 coins once, Apple told it's done, not counted as coins earned; a receipt left open (the app closed before the
// coins came) paid once on the next opening, never twice; the Book: "Adopt this trio" at Apple's price: a rooster and two
// hens of the colour in the basket by the fire, their Pagoda free to put down (no coins taken); the four: a trio of each,
// never more than a trio of a colour; the Pantry's bigger shelves: bought, bigger, kept over a reload, gone if refunded;
// Settings: Restore purchases. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
// (2 Dec 2026: the shop's Seasonal coops shelf, short of coins, sideways; from store2test.mjs) node _shopcoops.mjs [OUT]
const OUT = process.argv[2] || '/tmp/claude-0/shopcoops', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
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
const shoot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/shop_${n}${fr ? '_fr' : ''}.png`, timeout: 90000 }).catch(e => console.log('(picture ' + n + ' skipped: ' + e.message.split('\n')[0] + ')')); };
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
const btns = sel => p.evaluate(sel => [...document.querySelectorAll('.gsheet:not([hidden]) ' + sel)].map(b => b.textContent), sel);
const tapSel = sel => p.evaluate(sel => { const b = document.querySelector('.gsheet:not([hidden]) ' + sel); if (b) b.click(); return !!b; }, sel);

await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:30`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(15) + 5; g.data.lvSeen = g.level; g.data.coins = 3661; g.save(); });
await shop({ __shop: true, __owned: [], __how: 'bought' });
await reload(); await run(1);
await p.evaluate(() => { window.__farm.gameUI().close(); window.__farm.shopSheet('coops'); }); await run(0.4);
await shoot('coops');
const fit = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) .gbuy-row .gbtn, .gsheet:not([hidden]) .gcoinbtn')].map(b => ({ t: b.textContent, fits: b.scrollWidth <= b.clientWidth + 1 && [...b.querySelectorAll('*')].every(c => { const r = c.getBoundingClientRect(), q = b.getBoundingClientRect(); return r.left >= q.left - 1 && r.right <= q.right + 1; }) })));
ok('every price button: the coin and the price inside it, nothing about how many more', fit.length > 0 && fit.every(x => x.fits && !/more|encore/.test(x.t)), fit.slice(0, 6));
console.log('errors', JSON.stringify(errs));
await b.close();

// (2 Dec 2026) The review pictures for the four new winter buildings' Apple items (…winter.sus|mar|ara|coc): the shop's
// page for each building, its 3D view and its two buttons, sideways at an iPhone's size (932x430 at 3x = 2796x1290, as
// the bags' and the shelf's). The app's shop stood in for (window.__fakeStore). ./withserver.sh node iapshots3.mjs OUT [breed ...]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2], BREEDS = process.argv.slice(3).length ? process.argv.slice(3) : ['sus', 'mar', 'ara', 'coc'];
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const BREED of BREEDS) {
  const ctx = await b.newContext({ viewport: { width: 932, height: 430 }, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 3 });
  ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
  const T0 = new Date('2026-12-05T11:30:00+00:00').getTime();
  await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T;
    window.__fakeStore = { products: async o => ({ products: o.ids.map(id => ({ id, price: /\.all$/.test(id) ? '£9.99' : /coins\.purse$/.test(id) ? '£0.99' : '£1.99' })) }), owned: async () => ({ ids: [] }), buy: async () => ({ state: 'cancelled', ids: [] }), restore: async () => ({ ids: [] }), pending: async () => ({ list: [] }), finish: async () => ({}) }; }, T0);
  const p = await ctx.newPage();
  const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
  const close = () => p.evaluate(() => window.__farm.gameUI().close());
  await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:30`, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.gsheet:not([hidden])');
  await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await run(0.5);
  await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(50) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 8; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.save(); });
  await run(2); await close();
  await p.evaluate(b => { const f = window.__farm, g = f.game(); g.data.coins = 300000; if (!g.data.coops.some(c => g.baseOf(c.breed) === b)) { try { if (b === 'ara' || b === 'coc') g.buyShelf(b); f.place(b); f.move.place(); } catch (e) { console.log('place ' + e.message); } } g.data.coins = 3187; g.save(); }, BREED);
  await run(2); await close(); await run(0.5);
  const have = await p.evaluate(b => window.__farm.game().data.coops.map(c => c.breed), BREED);
  await p.evaluate(() => window.__farm.shopSheet('coops')); await run(0.4);
  const opened = await p.evaluate(k => { const t = document.querySelector(`.gsheet:not([hidden]) .gshopcoop[data-coop="${k}"] .gcard-t`) || document.querySelector(`.gsheet:not([hidden]) .gshopcoop[data-coop="${k}"] .gpic`); if (t) t.click(); return !!t; }, 'winter_' + BREED);
  await p.waitForFunction(() => { const v = window.__farm.gameUI().preview; return v && v.state().frames > 0; }, null, { timeout: 60000 }).catch(() => {});
  await p.evaluate(() => { document.getElementById('hint').hidden = true; }); await p.waitForTimeout(2500);
  const info = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) button.gbtn')].map(b => b.textContent).filter(t => /£|\d/.test(t)));
  await p.screenshot({ path: `${OUT}/winter_${BREED}.png` });
  console.log(BREED, opened, JSON.stringify(have), JSON.stringify(info));
  await ctx.close();
}
await b.close();

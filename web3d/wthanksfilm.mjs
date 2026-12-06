// A film of the whole winter collection bought, then moving in (6 Dec 2026): ./withserver.sh node wthanksfilm.mjs OUT (LANG=fr; FPS)
// A farm with four coops in December: the shop's "All 13" tapped; the thank-you card; two coops tapped, "Move in · 2"; each
// shown moving in; the card again, "Move them all in"; the other two shown.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/wtfilm', fr = process.env.LANG === 'fr', W = 874, H = 402, FPS = +(process.env.FPS || 15);
fs.mkdirSync(OUT, { recursive: true }); for (const f of fs.readdirSync(OUT)) if (/^f_\d+\.jpg$/.test(f)) fs.unlinkSync(OUT + '/' + f);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-12-05T11:30:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
await ctx.addInitScript(() => {
  const get = (k, d) => { try { const v = sessionStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set = (k, v) => sessionStorage.setItem(k, JSON.stringify(v));
  if (get('__shop', false)) window.__fakeStore = {
    products: async o => ({ products: o.ids.map(id => ({ id, price: /winter\.all$/.test(id) ? '£9.99' : '£1.99' })) }),
    owned: async () => ({ ids: get('__owned', []) }), buy: async o => { const ids = get('__owned', []); ids.push(o.id); set('__owned', ids); return { state: 'bought', ids }; },
    restore: async () => ({ ids: get('__owned', []) }), pending: async () => ({ list: [] }), finish: async () => ({}) };
});
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
let n = 0;
const shot = async () => p.screenshot({ path: `${OUT}/f_${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
const tick = () => p.evaluate(fps => { const f = window.__farm; for (let i = 0; i < Math.round(30 / fps); i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); sessionStorage.setItem('__T', window.__T); }, FPS);
const hold = async secs => { for (let i = 0; i < secs * FPS; i++) { await tick(); await shot(); } };
const still = async secs => { for (let i = 0; i < secs * FPS; i++) await shot(); };
const finger = (sel, on) => p.evaluate(([sel, on]) => { let d = document.getElementById('__finger'); if (!on) { if (d) d.remove(); return; } const e = document.querySelector(sel); if (!e) return; const r = e.getBoundingClientRect();
  if (!d) { d = document.createElement('div'); d.id = '__finger'; d.style.cssText = 'position:fixed;z-index:99;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(255,255,255,0.55);box-shadow:0 0 0 3px rgba(0,0,0,0.25);pointer-events:none'; document.body.append(d); }
  d.style.left = (r.left + r.width / 2) + 'px'; d.style.top = (r.top + r.height / 2) + 'px'; }, [sel, on]);
const tap = async sel => { await finger(sel, true); await still(0.5); await p.evaluate(sel => document.querySelector(sel).click(), sel); await finger(sel, false); };
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:30#big`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click()); await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(20) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 14; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.data.coins = 60000; g.save(); f.gameUI().close(); });
for (const br of ['orp', 'sil', 'leg']) { await p.evaluate(b => { const f = window.__farm; f.place(b); f.move.place(); for (let k = 0; k < 60; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.gameUI().close(); }, br); }
await p.evaluate(() => { sessionStorage.setItem('__shop', 'true'); sessionStorage.setItem('__owned', '[]'); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load();
await p.evaluate(() => { const f = window.__farm; f.gameUI().close(); for (let k = 0; k < 60; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); });
await p.evaluate(() => window.__farm.shopSheet('coops')); await p.waitForTimeout(800); await tick();
await still(1);
await tap('.gsheet:not([hidden]) .gcoops-all');
for (let i = 0; i < 20; i++) { await p.waitForTimeout(250); if (await p.evaluate(() => window.__farm.gameUI().kind === 'wthanks')) break; }
await p.waitForTimeout(900); await still(2.2);
const ids = await p.evaluate(() => [...document.querySelectorAll('.gwt-tile')].map(t => t.dataset.coop));
await tap(`.gwt-tile[data-coop="${ids[1]}"]`); await still(0.4);
await tap(`.gwt-tile[data-coop="${ids[3]}"]`); await still(1);
await tap('[data-wt="go"]');
await hold(4.6); await hold(1.2);
await p.evaluate(() => window.__farm.themeThanks('winter')); await p.waitForTimeout(900); await still(1.5);
await tap('[data-wt="go"]');
await hold(4.6); await hold(1.5);
console.log('frames', n, 'errs', errs.length, errs.slice(0, 2));
await b.close();

// probe (13 Dec 2026): the fête card, the farmer's card (Jobs with Treats for everyone) and the top row with Last night beside
// the snow's pill, on a phone (874x402) and her Mac's window (1288x592); W, H; LANG
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/c13', W = +(process.env.W || 874), H = +(process.env.H || 402), fr = process.env.LANG === 'fr', tag = (fr ? 'fr_' : '') + W;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const mob = W < 1000;
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: mob, isMobile: mob, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) {} window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) {} }, new Date('2026-12-13T10:12:00Z').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 240000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 8 && u.isOpen; i++) u.close(); });
const shot = async n => { await p.waitForTimeout(350); await p.screenshot({ path: `${OUT}/${n}_${tag}.jpg`, quality: 82 }); };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:12` + (fr ? '&lang=fr' : ''), { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 180000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(25) + 5; g.data.lvSeen = 25; g.data.land = Array.from({ length: 40 }, (_, i) => i); g.data.coins = 900000; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(1);
for (const br of ['orp', 'sil', 'leg', 'aya', 'sus']) { await p.evaluate(br => { const f = window.__farm; f.place(br); f.move.place(); }, br); await run(0.6); await close(); }
await p.evaluate(() => { window.__farm.animal.buy('geese'); }); await run(0.5); await close();
await p.evaluate(() => { const g = window.__farm.game(), B = g.vegBasket(); B.carrot = 24; B.lettuce = 9; B.straw = 6; g.save(); });
// the fête card (a Sunday)
await p.evaluate(() => window.__farm.feteDay()); await run(0.3); await shot('fete');
await close();
// the farmer's card, Jobs
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3);
const fit = await p.evaluate(() => { const u = window.__farm.gameUI(), b = document.querySelector('.gsheet'); const sc = [...document.querySelectorAll('.gsheet *')].filter(e => e.scrollHeight > e.clientHeight + 2 && ['auto', 'scroll'].includes(getComputedStyle(e).overflowY)).map(e => e.className + ':' + e.scrollHeight + '/' + e.clientHeight); return { sc, tiles: [...document.querySelectorAll('.gfj-t')].map(t => t.dataset.job), fja: getComputedStyle(document.querySelector('.gfjobs')).getPropertyValue('--fja') }; });
console.log('farmer', JSON.stringify(fit)); await shot('farmer');
await close();
// snow and Last night in the top row
await p.evaluate(() => { const f = window.__farm; f.moment.start(); }); await run(2); await close();
await p.evaluate(() => { const r = document.getElementById('replaybtn'); r.hidden = false; }); await run(0.3);
const top = await p.evaluate(() => { const r = document.getElementById('replaybtn').getBoundingClientRect(), m = document.querySelector('.gmom'); const mr = m && !m.hidden ? m.getBoundingClientRect() : null; return { btn: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], mom: mr ? [Math.round(mr.left), Math.round(mr.top), Math.round(mr.width), m.textContent] : null }; });
console.log('top', JSON.stringify(top)); await shot('top');
console.log('errors', errs.length, errs.slice(0, 3));
await b.close();

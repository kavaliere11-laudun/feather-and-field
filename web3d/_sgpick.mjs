// (a look at "who's going" for a Sunday game with six hens and all five parts of the form: not a test)
// node _sgpick.mjs OUT  (W, H, LANG from the environment)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/sgp', W = +(process.env.W || 874), H = +(process.env.H || 402), fr = process.env.LANG === 'fr';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1000, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000);
const T0 = new Date('2026-12-06T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
await p.evaluate(() => {
  const f = window.__farm, g = f.game(), d = g.data; d.guide = { step: 5, done: true }; d.first = null; d.xp = f.xpFor(27) + 3; d.lvSeen = 27; d.coins = 20636;
  const h0 = d.birds.find(x => x.sex === 'h'), names = [['Ivy', 'sil'], ['Margot', 'sil'], ['Ginger', 'rir'], ['Nutmeg', 'sil'], ['Clementine', 'orp'], ['Hazel', 'bra']];
  d.birds = d.birds.filter(x => x.sex !== 'h');
  names.forEach(([n, br], i) => d.birds.push({ ...h0, id: 'bq' + i, name: n, breed: br, trust: 40, colour: null }));
  g.save(); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close();
});
await run(0.3);
await p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); u.sunEnterSheet('dash'); });
await run(0.2); await p.waitForTimeout(400);
const m = await p.evaluate(() => {
  const S = document.querySelector('.gsheet:not([hidden])'), out = [];
  for (const t of S.querySelectorAll('[data-sghen]')) { const r = t.getBoundingClientRect(); for (const e of t.querySelectorAll('*')) { const q = e.getBoundingClientRect(); if (q.width && (q.right > r.right + 1 || q.left < r.left - 1)) { out.push(t.dataset.sghen + ' ' + e.className + ' ' + Math.round(q.right - r.right)); } } }
  const sc = [S, ...S.querySelectorAll('*')].filter(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }).map(e => e.className + ' ' + e.scrollHeight + '/' + e.clientHeight);
  return { over: out.slice(0, 12), scroll: sc, zoom: getComputedStyle(S).zoom, w: S.getBoundingClientRect().width };
});
console.log(JSON.stringify(m));
await p.screenshot({ path: OUT + '.png' });
await b.close();

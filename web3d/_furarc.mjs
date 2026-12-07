// Each breed in the arcade run, close (7 Dec 2026, Audrey: "This chicken has like a transparent layer of feathers around her",
// "Review the other breeds for similar issue"): node _furarc.mjs OUT (TIME=22:30; BREEDS=rir,orp,...; HARD=1: ?hard)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/furarc'; fs.mkdirSync(OUT, { recursive: true });
const TIME = process.env.TIME || '22:30', BREEDS = (process.env.BREEDS || 'rir,orp,leg,bra,pol,aya,sus,mar,ara,coc,sil').split(',');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-12-07T' + TIME + ':00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=${TIME}${process.env.HARD ? '&hard' : ''}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.draw(); const g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(25) + 5; g.data.lvSeen = g.level; g.data.runSeen = ['arcade']; g.data.trainSeen = true; g.save(); f.gameUI().close(); });
await run(0.5);
for (const br of BREEDS) {
  const id = await p.evaluate(br => { const f = window.__farm, g = f.game(), h = g.raceHens()[0]; h.trust = 3; h.breed = br; h.sk = { d: 400 }; h.en = 100; g.save(); return h.id; }, br);
  await p.evaluate(id => window.__farm.arcGo(id, 1), id);
  await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 }).catch(() => {});
  await run(1.2);
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.classList.remove('on'); });
  await p.screenshot({ path: `${OUT}/${br}.png` });
  await p.evaluate(() => { const f = window.__farm; if (f.showDay()) f.showDay().skip(); });
  await run(1); await p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 5 && u.isOpen; i++) u.close(); }); await run(0.5);
}
console.log('errs', errs.length, errs.slice(0, 3));
await b.close();

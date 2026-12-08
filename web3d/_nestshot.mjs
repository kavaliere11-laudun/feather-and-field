// scratch (8 Dec 2026, "Max clipping for the chicken in the nest"): a farm with the big breeds' coops, at night, a hen sitting on
// the nest inside each: node _nestshot.mjs OUT   (PORT; BREEDS=aya,bra,coc)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/nest', BREEDS = (process.env.BREEDS || 'aya,bra,coc,mar,sus').split(',');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' });
await ctx.addInitScript(() => { window.__T = new Date('2026-12-08T11:00:00Z').getTime(); Date.now = () => window.__T; });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8771}/play.html?q=0&lang=en`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.addStyleTag({ content: '#hint, #readout { display: none !important; }' });
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T += 1000 / 30; f.step(1 / 30, 1); f.gameTick(window.__T, false); } }, s);
const close = () => p.evaluate(() => { const f = window.__farm; if (f.gameUI().isOpen) f.gameUI().close(); });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); if (f.gameUI().isOpen) f.gameUI().close(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(40) + 5; g.data.lvSeen = 40; g.data.moments = { last: window.__T, hen: 1 }; g.save(); });
await run(1); await close();
for (let i = 0; i < 24; i++) { await p.evaluate(() => { const f = window.__farm; f.game().data.coins = 900000; f.buyLand(); }); await run(1); await close(); }
for (const breed of BREEDS) { const ok = await p.evaluate(b => { const f = window.__farm; if (!f.place(b)) return 'no place'; const s = f.move.state(); return s.ok ? (f.move.place() ? 'placed' : 'not put') : 'bad ' + s.why; }, breed); console.log(breed, ok); await run(2); await close(); }
await p.evaluate(() => { const f = window.__farm; f.setHour(23.6); for (let k = 0; k < 3000 && !f.coopPlots().every(P => P.birds.every(b => b.asleep)); k++) f.step(1 / 30, 3); });
for (const breed of BREEDS) {
  const r = await p.evaluate(br => { const f = window.__farm, P = f.coopPlots().find(q => q.breed === br); if (!P) return 'none';
    const hen = P.birds.find(b => b.kind === 'hen'); hen.laying = { broody: true, inside: true, stage: 'sit' }; P.nest.count = 3; f.openInside(P); return P.birds.length; }, breed);
  await p.waitForFunction(() => window.__farm.inside.open, null, { timeout: 8000 }).catch(() => console.log('not open', breed));
  await p.waitForTimeout(500);
  await p.evaluate(() => { const f = window.__farm; if (!f.inside.open) return; f.inside.pan = 5; f.stepInside(1 / 30, 4); f.drawInside(); });
  await p.screenshot({ path: `${OUT}_${breed}.png` });
  console.log(breed, r);
  await p.evaluate(() => { const f = window.__farm, P = f.coopPlots().find(q => q.birds.some(b => b.laying && b.laying.stage === 'sit')); f.closeInside(); if (P) for (const b of P.birds) if (b.laying && b.laying.stage === 'sit') b.laying = null; });
  await p.waitForTimeout(900);
}
console.log('errors', errs); await b.close();

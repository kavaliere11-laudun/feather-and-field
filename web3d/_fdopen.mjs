// (does the fête day's card open by itself as the farm opens on a Sunday? not a test)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const W = 874, H = 402;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'Europe/London' });
const T0 = new Date('2026-12-05T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const Q = process.env.Q || 'feteday&moments';
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00&${Q}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(8) + 3; g.data.lvSeen = 8; g.fete().seen = true; g.save(); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await run(2);
// Sunday morning, a few hours later: open the game again
await p.evaluate(() => { window.__T = new Date('2026-12-06T09:30:00+00:00').getTime(); sessionStorage.setItem('__T', window.__T); });
await p.reload({ waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => window.__farm.pause(true));
for (let k = 0; k < 12; k++) {
  await run(1);
  const s = await p.evaluate(() => { const u = window.__farm.gameUI(), m = document.querySelector('.gmom'); return { kind: u.isOpen ? u.kind : null, pill: m && !m.hidden ? m.textContent : null, fd: window.__farm.game().data.fd, on: window.__farm.game().feteDayOn() }; });
  console.log(k, JSON.stringify(s));
  if (s.kind && s.kind !== 'feteday') await p.evaluate(() => window.__farm.gameUI().close());
}
await b.close();

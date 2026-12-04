// the obstacle course's ten levels on the farm's training ground, a picture each (4 Dec 2026): ./withserver.sh node _coursepics.mjs OUT (PORT)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-05T12:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) {} window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) {} }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await p.waitForTimeout(600); await run(0.3); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=12:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click()); await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(6) + 3; g.data.lvSeen = g.level; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); for (let i = 0; i < 3; i++) { await run(1); await close(); }
await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 8); f.step(1 / 30, 4); f.deco.start('training_ground'); });
await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.5); await close();
await p.addStyleTag({ content: '#hint, .gbar, .gacts, .top, #tag, #findfarmer, #farmerbtn, #compass, #replaybtn, #foxbtn, .gicon { display: none !important; }' });
const at = await p.evaluate(() => { const it = window.__farm.deco.items().find(q => q.id === 'training_ground'); return it.at; });
for (let n = 1; n <= 10; n++) {
  const ok = await p.evaluate(n => window.__farm.tgLevel(n), n);
  await p.evaluate(([x, z]) => { const f = window.__farm; f.lookAt(x, z, 2.4); f.step(1 / 30, 2); f.draw(); }, at); await run(0.2);
  await p.screenshot({ path: `${OUT}/lv${n}.png` });
  console.log(n, ok);
}
console.log('errors', errs.slice(0, 3));
await b.close();

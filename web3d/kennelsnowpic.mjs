// The kennel in deep snow (7 Dec 2026, Audrey: "With the snow the dog house should not look white inside"): its floor inside dark,
// its roof and the ground round it white. ./withserver.sh node kennelsnowpic.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/kennelsnow'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, timezoneId: 'Europe/London' });
const T0 = new Date('2026-12-05T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await run(0.5); };
const close = () => p.evaluate(() => window.__farm.gameUI().close());
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click()); await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(12) + 1; g.data.lvSeen = g.level; g.data.coins = 90000; g.data.land = Array.from({ length: 40 }, (_, i) => i); g.save(); f.gameUI().close(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close();
await p.evaluate(() => window.__farm.animal.buy('dog')); await run(1);
const m = await p.evaluate(() => window.__farm.deco.state());
if (!m.ok) { const sp = await p.evaluate(() => { const f = window.__farm; return f.deco.free('kennel', f.view.target.x, f.view.target.z); }); if (sp) { await p.evaluate(sp => window.__farm.deco.to(sp.x, sp.z), sp); await run(0.3); } }
const at = await p.evaluate(() => window.__farm.viewAt());
await p.tap('.gmove-go'); await run(1.6);
await p.waitForFunction(() => !document.getElementById('dogname').hidden, null, { timeout: 8000 }).catch(() => {});
if (await p.evaluate(() => !document.getElementById('dogname').hidden)) { await p.tap('#dogname-save'); await run(0.4); }
await close(); await run(2); await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.classList.remove('on'); });
const K = await p.evaluate(() => { const k = window.__farm.game().kennel(); return k ? [k.x, k.z] : null; }); if (K) at.splice(0, 2, K[0], K[1]);
for (const [n, v] of [['deep', 1], ['none', 0]]) {
  await p.evaluate(([v, at]) => { const f = window.__farm; f.snow.force(v, false); const D = f.dog(); if (D && D.dog) { D.dog.pos.set(at[0] + 3, 0, at[1] + 3); } f.lookAt(at[0], at[1], 2.4); }, [v, at]); await run(0.6);
  await p.screenshot({ path: `${OUT}/kennel_${n}.png` });
}
console.log('errs', errs.length, errs.slice(0, 2));
await b.close();

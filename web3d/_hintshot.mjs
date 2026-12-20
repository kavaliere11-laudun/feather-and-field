// (the message along the bottom beside the first day's guide, on a tablet: not a test) node _hintshot.mjs OUT (W, H)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/hint', W = +(process.env.W || 1180), H = +(process.env.H || 820);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, locale: 'en-GB' });
await ctx.addInitScript(() => { try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage();
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&firstday&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
for (let i = 0; i < 6; i++) { await p.waitForTimeout(400); const n = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); if (!s) return 0; const x = [...s.querySelectorAll('.gbtn')].find(q => !q.classList.contains('galt')); if (x) x.click(); return 1; }); if (!n) break; }
await p.waitForTimeout(1500);
const r = await p.evaluate(() => { const g = window.__farm.game(), e = document.getElementById('hint'); e.textContent = g.t('apple_planted', { name: 'Marguerite' }); e.classList.add('on'); const q = e.getBoundingClientRect(), gd = document.querySelector('.gguide:not([hidden])'); return { hint: [q.left, q.right, q.top, q.bottom].map(Math.round), guide: gd ? [...Object.values(gd.getBoundingClientRect().toJSON())].map(Math.round) : null, W: innerWidth }; });
console.log(JSON.stringify(r));
await p.waitForTimeout(500); await p.screenshot({ path: OUT + '.jpg', quality: 80 });
await b.close();

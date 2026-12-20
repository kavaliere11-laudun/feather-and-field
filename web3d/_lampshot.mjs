// (a look at the lamp posts' shadows on a winter noon: not a test) node _lampshot.mjs OUT  (SPOTS="x,z;x,z", SIZE)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/lamp', W = +(process.env.W || 874), H = +(process.env.H || 402);
const SPOTS = (process.env.SPOTS || '2.549,-6.144').split(';').map(s => s.split(',').map(Number)), SIZE = +(process.env.SIZE || 5), Q = process.env.Q || '';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000);
const T0 = new Date('2026-12-20T12:12:00+00:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=12:12&nbsp${Q}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); f.step(1 / 30, 20); f.draw(); });
let i = 0;
for (const [x, z] of SPOTS) {
  await p.evaluate(([x, z, s]) => { const f = window.__farm; f.focus(x, z, s); for (let k = 0; k < 60; k++) f.step(1 / 30, 1); f.draw(); }, [x, z, SIZE]);
  await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}_${i++}.jpg`, quality: 85 });
}
await b.close();

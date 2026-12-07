// A short film of the three tricks (pictures only, the game's own farm): ./withserver.sh node _trickfilm.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const W = 874, H = 402, ZOOM = +(process.env.ZOOM || 1.9);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-10-24T11:00:00+01:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
const id = await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = 0; g.data.lvSeen = 50; g.data.farmer.name = 'Audrey'; g.data.farmer.look = 'f'; const h = g.data.birds.find(x => x.sex === 'h'); h.trust = 15; g.save(); for (let i = 0; i < 6 && f.gameUI().isOpen; i++) f.gameUI().close(); return h.id; });
await p.reload({ waitUntil: 'domcontentloaded' });
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(z => { const f = window.__farm; f.pause(true); for (let i = 0; i < 6 && f.gameUI().isOpen; i++) f.gameUI().close(); const B = f.allBirds.find(x => x.gid && x.plot && x.plot.kind === 'coop'), q = B.plot.frame.localToWorld(B.root.position.clone().set(0.2, 0, 1.15)); f.focus(q.x, q.z, z); for (let i = 0; i < 40; i++) f.step(1 / 30, 1); f.draw(); }, ZOOM);
let n = 0;
const frame = async () => { await p.screenshot({ path: `${OUT}/f${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
const tick = (k = 1) => p.evaluate(k => { const f = window.__farm; for (let i = 0; i < k; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); for (let j = 0; j < 6 && f.gameUI().isOpen && f.gameUI().kind !== 'bird'; j++) f.gameUI().close(); } f.draw(); }, k);
const quiet = () => p.evaluate(() => { const f = window.__farm; for (let i = 0; i < 30 * 60 && f.farmerJob(); i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); });
for (const trick of (process.env.TRICKS || 'follow,hop,come').split(',')) {
  await quiet();
  await p.evaluate(id => { const f = window.__farm; f.gameUI().close(); f.openBirdCard(f.allBirds.find(x => x.gid === id)); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }); const k = document.querySelector('.gsheet .gtricks'); if (k) k.scrollIntoView({ block: 'center' }); }, id);
  await p.waitForTimeout(200);
  for (let i = 0; i < 45; i++) { await tick(1); await frame(); }      // (the card: 1.5 s)
  await p.evaluate(t => document.querySelector(`.gsheet [data-try=${t}]`).click(), trick);
  await p.evaluate(z => { const f = window.__farm, B = f.allBirds.find(x => x.gid && x.plot && x.plot.kind === 'coop'), q = B.plot.frame.localToWorld(B.root.position.clone().set(0.1, 0, 1.2)); f.focus(q.x, q.z, z); }, +(process.env.ZOOM2 || 1.75));
  // (on his way: fast, till he's at the pen's gate)
  for (let i = 0; i < 400; i++) { const near = await p.evaluate(() => { const f = window.__farm, L = f.farmer(), B = f.allBirds.find(x => x.gid && x.plot && x.plot.kind === 'coop'); return !!B.plot.farmer || (L.task && L.task.name === 'pen' && L.speed < 0.1); }); if (near) break; await tick(6); if (i % 3 === 0) await frame(); }
  // (in the pen: every frame, till he's out of it, a second more)
  let after = 0;
  for (let i = 0; i < 30 * 45 && after < 30; i++) { await tick(1); await frame(); const inPen = await p.evaluate(() => { const f = window.__farm; return f.allBirds.some(x => x.plot && x.plot.farmer); }); if (!inPen) after++; }
  console.log(trick, n);
}
await b.close();

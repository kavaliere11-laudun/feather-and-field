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
  const Z = { follow: +(process.env.ZF || 3.3), hop: +(process.env.ZH || 2.0), come: +(process.env.ZC || 2.8) }[trick], D = { follow: 3.0, hop: 1.1, come: 2.0 }[trick];
  await p.evaluate(([id, z, d, trick]) => { const f = window.__farm, B = f.allBirds.find(x => x.gid === id), P = f.penSpec(B.plot), i = f.gamePlots().indexOf(B.plot), t = f.trickPlan(i);
    if (trick === 'follow' && t && t.loop) { const all = [P.gateW(0), t.at, ...t.loop], cx = all.reduce((a, q) => a + q[0], 0) / all.length, cz = all.reduce((a, q) => a + q[1], 0) / all.length; f.focus(cx, cz, z); }
    else { const q = P.gateW(d); f.focus(q[0], q[1], z); } }, [id, Z, D, trick]);
  // (on his way: fast, till he's by her gate)
  for (let i = 0; i < 400; i++) { const near = await p.evaluate(id => { const f = window.__farm, B = f.allBirds.find(x => x.gid === id); if (!B || B.plot.kind !== 'coop') return true; const P = f.penSpec(B.plot), g = P.gateW(0), L = f.farmer(); return Math.hypot(L.pos.x - g[0], L.pos.z - g[1]) < 6; }, id); if (near) break; await tick(6); }
  // (by her gate: every frame, till she's back in and he's done, a second more)
  let after = 0;
  for (let i = 0; i < 30 * 90 && after < 30; i++) { await tick(1); await frame(); const busy = await p.evaluate(id => { const f = window.__farm, B = f.allBirds.find(x => x.gid === id); return !!f.farmerJob() || !B || B.plot.kind !== 'coop'; }, id); if (!busy) after++; }
  console.log(trick, n);
}
await b.close();

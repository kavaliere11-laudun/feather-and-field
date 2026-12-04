// The river's jetty (4 Dec 2026, Audrey: "Farmer ended up fishing on the other side of the river that's a bug"): ./withserver.sh node
// jettytest.mjs [OUT] (LANG=fr; PORT). A farm with all its land at level 22: Go fishing at the river from the farmhouse, from the
// far bank and from beside the lane: each time he walks out onto the jetty and fishes from its end; then called away from there
// (his task dropped, as night or Rusty would): he first walks back along its boards to its own bank, never over the water to the far
// one. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/jettytest', fr = process.env.LANG === 'fr'; fs.mkdirSync(OUT, { recursive: true });
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 500) : '')); if (!cond) fails++; };
const W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 1 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-05T13:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) {} window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) {} }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await p.waitForTimeout(600); await run(0.3); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=13:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click()); await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(22) + 3; g.data.lvSeen = g.level; g.data.coins = 50000; g.data.land = Array.from({ length: 40 }, (_, i) => i); g.fishBag().worms = 20; g.fishBag().gift = true; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); for (let i = 0; i < 4; i++) { await run(1); await close(); }
const R = await p.evaluate(() => window.__farm.river()); console.log('river', JSON.stringify(R));
const starts = (process.env.STARTS || 'none;-22,-6.5;-20,-1').split(';');
for (const s of starts) {
  await close();
  // wait for him to be free
  for (let i = 0; i < 60; i++) { const busy = await p.evaluate(() => { const L = window.__farm.farmLife(); return !L || L.home || L.running || !!(L.task && /^(pen)/.test(L.task.name)); }); if (!busy) break; await run(1); }
  if (s !== 'none') { const [x, z] = s.split(',').map(Number); await p.evaluate(([x, z]) => { const L = window.__farm.farmLife(); L.pos.set(x, 0, z); }, [x, z]); await run(0.2); }
  const from = await p.evaluate(() => { const L = window.__farm.farmLife(); return [+L.pos.x.toFixed(2), +L.pos.z.toFixed(2)]; });
  await p.evaluate(() => window.__farm.riverCard()); await run(0.2);
  await p.evaluate(() => { const b = document.querySelector('.gsheet:not([hidden]) button[data-fish="go"]'); if (b) b.click(); }); await run(0.3);
  let st = null, trail = [];
  for (let i = 0; i < 120; i++) { await run(1); st = await p.evaluate(() => { const f = window.__farm, L = f.farmLife(), F = f.fishers().river; return { x: +L.pos.x.toFixed(2), z: +L.pos.z.toFixed(2), task: L.task && L.task.name, state: F && F.state }; }); if (i % 5 === 0) trail.push(`${st.x},${st.z}:${st.state}`); if (st.state === 'ready') break; }
  const d = Math.hypot(st.x - R.stand[0], st.z - R.stand[1]);
  ok(`from ${s === 'none' ? 'where he was' : s}: out onto the jetty, fishing from its end`, st.state === 'ready' && d < 0.3, { from, at: [st.x, st.z], d: +d.toFixed(2), state: st.state });
  await close(); await run(0.3); await close(); await p.evaluate(([x, z]) => { const f = window.__farm; f.lookAt(x, z, 4.5); }, [st.x, st.z]); await run(0.5); await close();
  await p.screenshot({ path: `${OUT}/fish_${s.replace(/[^0-9a-z]/gi, '_')}${fr ? '_fr' : ''}.png` }).catch(() => {});
  await close();
  // called away from the jetty: his task dropped, his day goes on from where he stands
  await p.evaluate(() => { const L = window.__farm.farmLife(); L.task = null; L.pending = null; });
  const tr2 = []; for (let i = 0; i < 16; i++) { await run(0.25); tr2.push(await p.evaluate(() => { const L = window.__farm.farmLife(); return [+L.pos.x.toFixed(2), +L.pos.z.toFixed(2)]; })); }
  // (his own bank: the jetty's land end, R.ends[0]; nearer it than the stand within two seconds, and never further from it than the stand was)
  const E = R.ends[0], d0 = Math.hypot(R.stand[0] - E[0], R.stand[1] - E[1]), ds = tr2.map(q => Math.hypot(q[0] - E[0], q[1] - E[1]));
  const mi = ds.indexOf(Math.min(...ds));      // (back to its bank first, nearer it at each step till he's there; then his way on)
  ok(`…called away from there: back along the boards to its own bank first, never over the water`, ds[mi] < 0.3 && ds.slice(0, mi + 1).every((d, i) => i === 0 ? d <= d0 + 0.05 : d <= ds[i - 1] + 0.02), { d0: +d0.toFixed(2), ds: ds.map(d => +d.toFixed(2)) });
}
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

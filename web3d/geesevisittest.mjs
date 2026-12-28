// Every task the farmer may be at, then "Visit" the geese: does he really get to them? (26 Dec 2026, Audrey: "Visiting the geese while
// the farmer is already doing another task bugged again, it said visit done but the farmer never went and just skipped it")
// ./withserver.sh node geesevisittest.mjs   (ALL=1: every task; TRUST=3: friends, Play; FARM=big: app/test/farm30.json; N rounds; HOUR)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const big = process.env.FARM === 'big', N = +(process.env.N || 1), HOUR = process.env.HOUR || '10:30', ONLY = process.env.ALL ? null : (process.env.ONLY || 'cuddle,treat,three,cut').split(',');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; }, Date.UTC(2026, 11, 28, +HOUR.slice(0, 2), +HOUR.slice(3)));
if (big) await ctx.addInitScript(f => { if (!localStorage.getItem('ff3d.farm')) localStorage.setItem('ff3d.farm', f); }, JSON.parse(fs.readFileSync('../app/test/farm30.json')).ls['ff3d.farm']);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('PAGE ERROR', e.message, (e.stack || '').split('\n')[1]));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=${HOUR}`, { waitUntil: 'domcontentloaded' });
if (!big) { await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click()); }
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null);
await p.evaluate(() => { window.R = (s, stop) => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); f.tickJobs(); if (stop && stop()) return i / 30; } return s; }; const f = window.__farm; f.pause(true); R(1); });
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); });
await close();
if (!big) { await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(9) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 6; i++) { g.data.coins = 300000; f.buyLand(); R(4); } g.data.coins = 50000; g.save(); }); await close(); await p.evaluate(() => { const f = window.__farm; f.place('orp'); f.move.place(); R(1.5); }); await close(); }
await p.evaluate(() => { const f = window.__farm; if (!f.game().animalOwned('geese')) f.animal.buy('geese'); R(25); }); await close();
const START = {
  free: () => 1,
  cuddle: () => { const f = window.__farm, P = f.coopPlots()[0], b = P.birds.find(x => x.gid && !x.isGoose && x.kind === 'hen'); f.openBirdCard(b); const q = document.querySelector('.gsheet .gcuddle'); if (q) q.click(); return !!q; },
  cuddleAll: () => window.__farm.cuddleAll(0),
  everyone: () => { window.__farm.farmerCard(); const q = document.querySelector('.gsheet [data-job="cuddle"] button'); if (q) q.click(); return !!q; },
  treat: () => { const f = window.__farm, g = f.game(); f.treat.give(g.data.coops[0].id, 'carrot'); return 1; },
  fill: () => { window.__farm.farmerCard(); const q = document.querySelector('.gsheet [data-job="feed"] button'); if (q) { q.click(); return 1; } return 0; },
  worms: () => { window.__farm.farmerCard(); const q = document.querySelector('.gsheet [data-job="worms"] button'); if (q) { q.click(); return 1; } return 0; },
  dog: () => { const f = window.__farm; f.farmerCard(); const q = document.querySelector('.gsheet [data-job="dog"] button'); if (q) { q.click(); return 1; } return 0; },
  sow: () => { const f = window.__farm; return f.deco.wheat && f.deco.wheat.sow ? (f.deco.wheat.sow(), 1) : 0; },
  harvest: () => { const f = window.__farm, g = f.game(); g.data.wheat.ripe = Date.now() - 1000; f.deco.wheat.harvest(0); return 1; },
  three: () => { const f = window.__farm, ps = f.coopPlots(); let n = 0; for (const P of ps) for (const b of P.birds.filter(x => x.gid && !x.isGoose && x.kind === 'hen').slice(0, 2)) { if (n >= 5) break; f.openBirdCard(b); const q = document.querySelector('.gsheet .gcuddle'); if (q) { q.click(); n++; } } return n; } };
START.cut = () => { const f = window.__farm; f.openBirdCard(f.coopPlots()[0].birds.find(x => x.gid && !x.isGoose && x.kind === 'hen')); const q = document.querySelector('.gsheet .gcuddle'); if (q) q.click(); window.__cut = 1; return 1; };
let lost = 0, all = 0;
for (let r = 0; r < N; r++) for (const k of Object.keys(START)) {
  if (ONLY && !ONLY.includes(k)) continue;
  const o = await p.evaluate(([src, late, TR]) => { const f = window.__farm, g = f.game(), u = f.gameUI(); while (u.isOpen) u.close();
    R(260, () => !f.farmerJob() && !f.jobList().length && !f.geeseTrust.V()); window.__T += 7 * 3600e3 * 0; for (const x of g.data.birds) x.happy = 0; for (const c of g.data.coops) { delete c.treat; } g.data.grain = 500; for (const c of g.data.coops) if (c.feed) c.feed.at = (c.feed.at || Date.now()) - 86400e3 * 2; g.data.coins = Math.max(g.data.coins, 50000); g.vegBasket().carrot = 20;
    const A = g.data.animals && g.data.animals.geese; if (A) { A.trust = TR; delete A.day; delete A.happy; }
    const s = (new Function('return (' + src + ')()'))(); while (u.isOpen) u.close(); R(late); const j0 = f.farmerJob(), q0 = f.jobList().map(j => j.kind);
    f.farmerCard(); const btn = document.querySelector('.gsheet [data-job="geese"] button'); if (btn) btn.click(); const said = document.getElementById('hint').textContent, q1 = f.jobList().map(j => j.kind); while (u.isOpen) u.close();
    let bites = 0, near = 99, phase = null, seenV = 0, t = 0, vs = 0, lastV = null; const order = [];
    t = R(420, () => { const V = f.geeseTrust.V(), jj = f.farmerJob(); if (V && V.bites) bites = V.bites; const kk = jj ? jj.kind : '-'; if (order[order.length - 1] !== kk) order.push(kk); if (window.__cut && kk === 'geese' && !phase) { window.__cutN = (window.__cutN || 0) + 1; if (window.__cutN === 20) { const L = f.farmLife(); L.task = null; L.pending = null; window.__cut = 0; order.push('CUT'); } } if (V) { if (V !== lastV) { vs++; lastV = V; } const a = V.farmer(), c = V.lead(); if (V.inside || V.phase) { near = Math.min(near, Math.hypot(a.x - c.x, a.z - c.z)); phase = V.phase || phase; } } return (phase && !V) || (!V && !jj && !f.jobList().length && t > 0 && (window.__idle = (window.__idle || 0) + 1) > 150); }); window.__idle = 0;
    const G = f.geeseTrust.V(); return { s, btn: !!btn, busy: j0 && j0.kind, q0, q1, said: said.slice(0, 90), near: +near.toFixed(1), phase, visits: vs, secs: Math.round(t), order: order.join('>'), said: f.farmer().said.slice(-3), bites }; }, [START[k].toString(), 1 + r * 2.5, +(process.env.TRUST || 1)]);
  const good = !!o.phase && (+(process.env.TRUST || 1) !== 5 || o.bites >= 3);      // (curious, 28 Dec 2026: a few beakfuls out of the farmer's hand)
  all++; if (!good) lost++; console.log((good ? 'PASS ' : 'FAIL ') + 'he gets to the geese after: ' + k + ' · ' + JSON.stringify(o));
}
console.log(lost ? lost + ' FAILED of ' + all : 'ALL PASS'); await b.close(); process.exit(lost ? 1 : 0);

// (2 Dec 2026) "Watch them play" after an upgrade, filmed: node _learnfilm.mjs [OUT] (LANG=fr; KIND=xylo|swing|dust|cabbage).
// The first coop moved somewhere roomy and made Cosy (KIND swing/dust/cabbage) or Deluxe (xylo); "Watch them play" for
// that toy: the view in close as she gets it wrong first, then works it out. Frames in OUT/film_<kind> (24 a second).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/learnfilm', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402), KIND = process.env.KIND || 'xylo';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: +(process.env.DPR || 1.5) });
ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
const T0 = new Date('2026-06-05T11:00:00+01:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
await run(0.5);
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = Math.max(g.data.xp, 70000); g.data.lvSeen = g.level; g.data.moments = { last: window.__T, hen: 1 }; if (g.data.land.length < 5) g.data.land = [0, 1, 2, 3, 4]; g.data.coins = 50000; g.save(); f.gameUI().close(); });
await run(1); await p.evaluate(() => window.__farm.gameUI().close());
const tier = KIND === 'xylo' ? 4 : 3;
const spot = await p.evaluate(t => {          // (somewhere roomy for that look's pen)
  const f = window.__farm, g = f.game(), c = g.data.coops[0]; let tries = 0;
  for (let r = 0; r < 30; r += 0.5) for (let k = 0; k < Math.max(1, r * 6); k++) { const a = k / Math.max(1, r * 6) * 6.28, x = Math.round((c.x + Math.cos(a) * r) * 4) / 4, z = Math.round((c.z + Math.sin(a) * r) * 4) / 4;
    for (const deg of [0, 90, 180, 270]) { const o = { x, z, deg }; const S = f.coopSpotAt(o, t); if (!(S && S.ok)) continue; if (f.moveCoopTo(0, o)) return o; f.move.cancel(); if (++tries > 40) return null; } }
  return null;
}, tier);
console.log('spot', JSON.stringify(spot));
await run(0.5);
for (let i = 0; i < tier; i++) {
  for (let w = 0; w < 60; w++) { const busy = await p.evaluate(() => { const f = window.__farm, id = f.game().data.coops[0].id; return !!f.coopPlots().find(q => q.gc && q.gc.id === id).farmer; }); if (!busy) break; await run(1); }
  const r = await p.evaluate(() => window.__farm.upgrade(0, false)); console.log('upgrade', r);
  await run(0.3); await p.evaluate(() => window.__farm.gameUI().close());
}
await run(4);       // (the birds about their new pen a moment)
const fresh = KIND === 'xylo' ? ['xylo'] : ['swing', 'dust', 'cabbage'];
for (let w = 0; w < 30; w++) { const free = await p.evaluate(() => { const f = window.__farm, P = f.coopPlots().find(q => q.gc && q.gc.id === f.game().data.coops[0].id); return !P.farmer; }); if (free) break; await run(1); }
await p.evaluate(([fresh, kind]) => window.__farm.watchPlay(0, fresh, kind), [fresh, KIND]);
if (process.env.FREEZE) await p.evaluate(() => { const L = window.__farm.farmLife(); if (L) L.update = () => {}; });      // (the farmer kept where he is, out of the shot: the film is her moment)
const who = await p.evaluate(() => window.__farm.watched()); console.log('watched', JSON.stringify(who));
await p.evaluate(() => { for (const e of document.querySelectorAll('#hint')) e.style.visibility = 'hidden'; });
const FR = OUT + '/film_' + KIND; fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
let k = 0, last = null, done = 0;
const log = [];
const cam = await p.evaluate(() => { const f = window.__farm, P = f.coopPlots().find(q => q.gc && q.gc.id === f.game().data.coops[0].id), b = P.birds.find(x => x.gid === f.watched().gid); const w = b.root.getWorldPosition(new b.root.position.constructor()); const at = b.root.parent.localToWorld(new b.root.position.constructor(b.play.spot[0], 0, b.play.spot[1])); return [w.x, w.z, at.x, at.z]; });
const c = [cam[0] * 0.4 + cam[2] * 0.6, cam[1] * 0.4 + cam[3] * 0.6];
for (let i = 0; i < 24 * 40; i++) {
  const st = await p.evaluate(c => {
    const f = window.__farm, P = f.coopPlots().find(q => q.gc && q.gc.id === f.game().data.coops[0].id), b = P.birds.find(x => x.gid === f.watched().gid);
    window.__T = Math.round(window.__T + 1000 / 24); f.step(1 / 24, 1); f.gameTick(window.__T, false);
    const w = b.root.getWorldPosition(new b.root.position.constructor());
    c[0] += (w.x - c[0]) * 0.05; c[1] += (w.z - c[1]) * 0.05;
    f.lookAt(c[0], c[1], +(window.__SIZE || 1.05)); f.draw();
    let near = null; for (const o of P.birds) { if (o === b || !o.root.visible) continue; const d = Math.hypot(o.root.position.x - b.root.position.x, o.root.position.z - b.root.position.z); if (!near || d < near.d) near = { d: +d.toFixed(2), gid: o.gid, kind: o.kind, act: o.act && o.act.type, then: o.then && o.then.type, play: o.play && o.play.kind, route: !!o.route, mate: !!o.mate, follow: o.follow ? 1 : 0 }; }
    return { c, ph: b.play ? b.play.phase : null, learnt: b.play ? !!b.play.learnt : null, near, kind: b.kind, fx: f.playFxLive(), lt: b.play && b.play.lt };
  }, c);
  c[0] = st.c[0]; c[1] = st.c[1];
  if (st.ph + st.learnt !== last) { log.push([i, st.ph, st.learnt]); last = st.ph + st.learnt; }
  if (process.env.DIAG) { if (i % (+process.env.DIAG) === 0) console.log(i, st.kind, st.ph, st.lt, 'fx', st.fx, JSON.stringify(st.near)); k++; } else await p.screenshot({ path: `${FR}/f_${String(k++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 });
  if (!st.ph && i > 24 && ++done > 40) break;
}
console.log('timeline', JSON.stringify(log));
console.log('frames', k, 'errors', JSON.stringify(errs.slice(0, 3)));
await b.close();

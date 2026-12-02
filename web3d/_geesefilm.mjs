// (2 Dec 2026) Playing chase with the geese, filmed (her "Chase turned round"): node _geesefilm.mjs [OUT] (FIELDS=n fields
// bought first; LANG=fr). The farmer is sent from his card's Play; the film starts as he reaches them, the view following
// him and the lead goose; frames in OUT/film (24 a second of the game's time), then joined with ffmpeg by the caller.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/geesefilm', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: +(process.env.DPR || 1.5) });
ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
const T0 = new Date('2026-06-05T11:00:00+01:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
const close = () => p.evaluate(() => window.__farm.gameUI().close());
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
await run(0.5);
await p.evaluate(n => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(12) + 5; g.data.lvSeen = g.level; g.data.moments = { last: window.__T, hen: 1 }; for (let i = 0; i < n; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.data.coins = 20000; g.save(); }, +(process.env.FIELDS || 6));
await run(2); await close();
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.animal.buy('geese'); g.data.animals.geese.trust = 30; g.data.animals.geese.happy = 0; g.save(); }); await close(); await run(6);
for (let i = 0; i < 30; i++) { const busy = await p.evaluate(() => { const L = window.__farm.farmLife(); return !L || L.home || !!(L.task && /^(pen|out)/.test(L.task.name)); }); if (!busy) break; await run(1); }
await p.evaluate(() => window.__farm.farmerCard()); await run(0.3);
const tile = await p.evaluate(() => { const t = document.querySelector('.gsheet:not([hidden]) [data-job="geese"]'); return t ? t.innerText.replace(/\s+/g, ' ') : null; });
console.log('tile', tile);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="geese"] button').click()); await run(0.2);
const V0 = await p.evaluate(() => { const V = window.__farm.geeseTrust.V(); return V ? { bench: V.bench, noGate: V.noGate, out: V.out } : null; });
console.log('V', JSON.stringify(V0), await p.evaluate(() => document.getElementById('hint').textContent));
// on his way to them, no film
for (let i = 0; i < 240; i++) { const ph = await p.evaluate(() => { const V = window.__farm.geeseTrust.V(); return V ? (V.phase === 'friends' && V.close() < 2.4 && V.ashore()) || (V.phase && V.phase !== 'friends') : 'gone'; }); if (ph) break; await run(0.25); }
const FR = OUT + '/film'; fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
let k = 0, last = null, outN = 0; const frame = async () => { await p.screenshot({ path: `${FR}/f_${String(k++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 90 }); };
await p.evaluate(() => { for (const e of document.querySelectorAll('#hint')) e.style.visibility = 'hidden'; });
const cam = await p.evaluate(() => { const L = window.__farm.farmLife(), G = window.__farm.geese().geese[0]; return [(L.pos.x + G.pos.x) / 2, (L.pos.z + G.pos.z) / 2]; });
const log = [];
for (let i = 0; i < 24 * 75; i++) {
  const st = await p.evaluate(c => {
    const f = window.__farm, L = f.farmLife(), G = f.geese().geese[0], V = f.geeseTrust.V();
    window.__T = Math.round(window.__T + 1000 / 24); f.step(1 / 24, 1); f.gameTick(window.__T, false);
    const tx = (L.pos.x * 0.6 + G.pos.x * 0.4), tz = (L.pos.z * 0.6 + G.pos.z * 0.4); c[0] += (tx - c[0]) * 0.06; c[1] += (tz - c[1]) * 0.06;
    f.lookAt(c[0], c[1], +(window.__SIZE || 2.9)); f.draw();
    const sub = L.task && L.task.list ? L.task.list[L.task.i] : null; return { c, sub: sub && typeof sub !== 'function' ? sub.name : null, out: !!(V && V.phase === 'stroke' && !L.hat && L.want && L.want.waving), ph: V ? V.phase : null, task: L.task ? L.task.name : null, lift: +(L.lift || 0).toFixed(2), d: +Math.hypot(L.pos.x - G.pos.x, L.pos.z - G.pos.z).toFixed(2), say: L.bubble && L.bubble.visible ? 1 : 0 };
  }, cam);
  cam[0] = st.c[0]; cam[1] = st.c[1];
  if (st.ph + st.sub !== last) { log.push([i, st.ph, st.sub, st.lift, st.d]); last = st.ph + st.sub; }
  await frame();
  if (!st.ph && i > 24) break;
  if (st.out && ++outN > 24) break;
}
console.log('timeline', JSON.stringify(log));
console.log('frames', k, 'errors', JSON.stringify(errs.slice(0, 3)));
await b.close();

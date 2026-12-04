// The game of fetch with the dog from all over the farm (4 Dec 2026): ./withserver.sh node dogplaytest.mjs [OUT] (ONLY=bridge2a,bank2)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/dogplay', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-05T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const jump = async ms => { await p.evaluate(ms => { window.__T = Math.round(window.__T + ms); sessionStorage.setItem('__T', window.__T); }, ms); await run(1.5); };
const shoot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/pay_${n}${fr ? '_fr' : ''}.png`, timeout: 90000 }).catch(e => console.log('(picture ' + n + ' skipped: ' + e.message.split('\n')[0] + ')')); };
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await run(0.5);
};
const close = () => p.evaluate(() => window.__farm.gameUI().close());
const hintT = () => p.evaluate(() => document.getElementById('hint').textContent);
const sheetT = () => p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden])'); return e ? e.innerText : ''; });
const S = () => p.evaluate(() => { const g = window.__farm.game(), d = g.data; return { coins: d.coins, tally: (d.tally || {}).coins || 0, txs: d.txs || [], trios: d.trios || [], gift: d.gift || [], shelves: d.shelves === true, basket: (d.basket || []).map(b => b.breed + ':' + b.sex), rare: d.birds.filter(b => /^sil_/.test(b.breed)).map(b => b.breed + ':' + b.sex), coops: d.coops.map(c => c.breed), edited: g.edited, eggsMax: g.pantry().find(r => r.k === 'eggs').max, fin: JSON.parse(sessionStorage.getItem('__fin') || '[]') }; });
const reload = async () => { await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(1.2); };

// "Play with the dog" from all over the farm (4 Dec 2026, Audrey: "I selected play with the dog and the dog has been going in circle
// I think it couldn't find a place to do the action"): open grass by his kennel, each footbridge's two ends, the river's bank, the
// pond's jetty. From each: the game of fetch over within 100 s (three throws, a pat), no ball left where he can't get it, and
// never going round and round (10 s of running about that never leaves a circle of 1.2 m).
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(12) + 1; g.data.lvSeen = g.level; g.data.coins = 90000; g.data.land = Array.from({ length: 40 }, (_, i) => i); g.save(); f.gameUI().close(); });      // (all the land: the river and its footbridges inside the farm)
await reload();
await p.evaluate(() => window.__farm.animal.buy('dog')); await run(1);
let m = await p.evaluate(() => window.__farm.deco.state());
if (!m.ok) { const sp = await p.evaluate(() => { const f = window.__farm; return f.deco.free('kennel', f.view.target.x, f.view.target.z); }); if (sp) { await p.evaluate(sp => window.__farm.deco.to(sp.x, sp.z), sp); await run(0.3); } }
await p.tap('.gmove-go'); await run(1.6);
await p.waitForFunction(() => !document.getElementById('dogname').hidden, null, { timeout: 8000 }).catch(() => {});
if (await p.evaluate(() => !document.getElementById('dogname').hidden)) { await p.tap('#dogname-save'); await run(0.4); }
await close(); await run(3);
for (let i = 0; i < 40; i++) { const s = await p.evaluate(() => window.__farm.dogNow()); if (!s.asleep && s.doing !== 'nap') break; await run(2); }
const K = await p.evaluate(() => { const s = window.__farm.dogNow(); return [s.x, s.z]; });
// (4 Dec 2026, Audrey: "To rename the dog I should click on his house. Clicking him should just give me the option to play with him
// and ofc makes him look at me") a real tap on him: "🎾 Play with Biscuit" (no Rename), and he turns to look at the player; the button:
// the game of fetch; his kennel's card: Rename
{
  for (let i = 0; i < 60; i++) { const L = await p.evaluate(() => { const L = window.__farm.farmLife(); return !L || L.home || L.running || !!(L.task && /^(pen|dogplay)/.test(L.task.name)); }); if (!L) break; await run(1); }
  await p.evaluate(([x, z]) => { const f = window.__farm; f.dogAt(x, z); f.lookAt(x, z, 3); }, K); await run(0.6);
  const sp = await p.evaluate(() => { const f = window.__farm, s = f.dogNow(); return f.screenOf(s.x, s.z, 0.25); });
  await p.touchscreen.tap(sp.x, sp.y); await run(0.4);
  const tp = await p.evaluate(() => { const b = document.getElementById('dogbtn'), f = window.__farm, D = f.dog(), d = D.dog, cam = D.toCamera(d.pos.x, d.pos.z), dh = Math.abs(((d.heading - cam + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    return { btn: b && !b.hidden ? b.textContent : null, task: d.task && d.task.name, face: +dh.toFixed(2) }; });
  await run(1.2);
  const tp2 = await p.evaluate(() => { const f = window.__farm, D = f.dog(), d = D.dog, cam = D.toCamera(d.pos.x, d.pos.z); return +Math.abs(((d.heading - cam + Math.PI * 3) % (Math.PI * 2)) - Math.PI).toFixed(2); });
  ok('a tap on him: "🎾 Play with …" (no Rename), and he turns to look at the player', tp.btn && /🎾/.test(tp.btn) && !(fr ? /Renommer/ : /Rename/).test(tp.btn) && tp2 < 0.6, { tp, tp2 });
  await p.evaluate(() => document.getElementById('dogbtn').click()); await run(0.5);
  const go = await p.evaluate(() => { const L = window.__farm.farmLife(); return [L.task && L.task.name, L.pending && L.pending.name]; });
  ok('…the button: the farmer off for a game of fetch', go.includes('dogplay'), go);
  await p.evaluate(() => { const L = window.__farm.farmLife(); if (L.task && L.task.drop) L.task.drop(); L.task = null; L.pending = null; }); await run(2);
}
// the spots: by the kennel; each footbridge's two ends (1.3 m out along it), the middle of the river bank beside each; the jetty
const BR = [[-15.246, -6.97, -90.3], [0.875, -10.657, 117.2], [4.532, -15.216, 122.4]];
const spots = [['kennel', K[0] + 1.2, K[1] + 1.2]];
for (const [i, [x, z, deg]] of BR.entries()) { const a = deg * Math.PI / 180, ux = Math.cos(a), uz = -Math.sin(a);
  spots.push(['bridge' + (i + 1) + 'a', x + ux * 1.3, z + uz * 1.3], ['bridge' + (i + 1) + 'b', x - ux * 1.3, z - uz * 1.3], ['bank' + (i + 1), x + ux * 1.1 + uz * 1.4, z + uz * 1.1 - ux * 1.4]); }
spots.push(['jetty', -4.525 + 1.0, -5.374 + 1.0]);
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const [name, x0, z0] of spots) {
  if (ONLY && !ONLY.includes(name)) continue;
  // (the nearest free spot to it: where a dog could stand)
  const at = await p.evaluate(([x0, z0]) => { const nav = window.__farm.nav(); for (let r = 0; r < 3; r += 0.1) for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (nav.freeAt(x, z)) return [x, z]; } return null; }, [x0, z0]);
  if (!at) { console.log('(' + name + ': no free spot near it)'); continue; }
  if (!(await p.evaluate(([x, z]) => window.__farm.farmerCanReach(x, z), at))) { console.log('(' + name + ': outside the farm)'); continue; }
  for (let i = 0; i < 60; i++) { const busy = await p.evaluate(() => { const L = window.__farm.farmLife(); return !L || L.home || L.running || !!(L.task && /^(pen|dogplay|pat)/.test(L.task.name)); }); if (!busy) break; await run(1); }
  await p.evaluate(([x, z]) => { const f = window.__farm; f.dogAt(x, z); f.focus(x, z, 5); }, at); await run(0.5);
  for (let i = 0; i < 30; i++) { const s = await p.evaluate(() => window.__farm.dogNow()); if (!s.asleep) break; await run(2); }
  const started = await p.evaluate(() => window.__farm.dogPlay());
  const log = [];
  let over = false, t = 0, mouths = 0, lastBall = null, circle = null;
  while (t < 110) {
    await run(1); t += 1;
    const s = await p.evaluate(() => window.__farm.dogNow()); log.push(s);
    if (s.ball === 'mouth' && lastBall !== 'mouth') mouths++; lastBall = s.ball;
    const L = log.slice(-10);
    if (L.length === 10 && !circle) { let len = 0; for (let k = 1; k < L.length; k++) len += Math.hypot(L[k].x - L[k - 1].x, L[k].z - L[k - 1].z);
      const cx = L.reduce((a, q) => a + q.x, 0) / 10, cz = L.reduce((a, q) => a + q.z, 0) / 10, far = Math.max(...L.map(q => Math.hypot(q.x - cx, q.z - cz)));
      if (len > 4 && far < 1.2 && L.every(q => q.ball !== 'mouth')) circle = { t, len: +len.toFixed(1), far: +far.toFixed(2), at: [L[9].x, L[9].z], ball: [L[9].bx, L[9].bz, L[9].ball, L[9].bfree], task: L[9].task }; }
    if (started && !/dogplay/.test(s.farmer || '') && !/dogplay/.test(s.pending || '') && s.doing !== 'fetchplay' && t > 5) { over = true; break; }
  }
  const last = log[log.length - 1];
  ok(name + ': the game of fetch over within 100 s, three fetches, no going round in circles, the ball where he can get it', started && over && t <= 100 && mouths >= 3 && !circle && !last.lost, { at: at.map(v => +v.toFixed(2)), started, over, t, mouths, circle, last });
  if (!(started && over && t <= 100 && mouths >= 3 && !circle && !last.lost)) console.log('   trail: ' + log.filter((q, i) => i % 3 === 0).map(q => `${q.x},${q.z}:${q.task || '-'}:${q.ball}${q.bfree ? '' : '!'}@${q.bx},${q.bz}|${q.farmer || '-'}@${q.fx},${q.fz}`).join('  '));
}
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

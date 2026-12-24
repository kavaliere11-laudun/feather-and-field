// The farmer's torch at night (9 Dec 2026, Audrey: "When fishing by night the farmer should leave his torch and use only the
// public light", "Same no torch needed here please. Review the torch at night it doesn't make sense for some actions"):
// ./withserver.sh node nighttorchtest.mjs [OUT]   (LANG=fr; PORT)
// At 21:40: walking about or standing, his torch in his hand and its light on the ground. Fishing: as he crouches for the
// rod it's laid down on the dock (its light off), and he fishes by the dock's lantern; the line out, never under the water,
// its hang easing; Stop: picked up again as he lays the rod down, its light back once he's up; nothing left on the dock. At
// the bandstand: his fiddle, no torch in his hand and no light. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/farmer/nighttorchtest', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
await ctx.addInitScript(() => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || new Date('2026-07-15T21:21:00+01:00').getTime()); Date.now = () => window.__T; });
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const shoot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/torch_${n}${fr ? '_fr' : ''}.png`, timeout: 90000 }).catch(e => console.log('(picture ' + n + ' skipped: ' + e.message.split('\n')[0] + ')')); };
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 240000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await run(0.5); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const reload = async () => { await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await p.evaluate(() => window.__farm.setHour(21.35)); await close(); await run(1.2); await close(); };      // (the farm's clock: 21:21, the torch out, fishing still open till 21:36)
const until = async (test, secs, step = 0.25) => { for (let t = 0; t < secs; t += step) { if (await p.evaluate(test)) return true; await run(step); } return p.evaluate(test); };
const st = () => p.evaluate(() => { const f = window.__farm, FL = f.farmLife(), F = f.fishing(), B = FL.f.rig.B;
  return { held: !!FL.torchHeld, hand: B.torch.scale.x > 0.5, beam: +FL.torch.on.toFixed(2), down: !!(F && F.torchDown && F.torchDown.visible), state: F ? F.state : null, task: f.farmerTask(), fid: f.fiddling ? f.fiddling() : null, hour: +f.day.hour.toFixed(2) }; });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0${fr ? '&lang=fr' : ''}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 180000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(25) + 5; g.data.lvSeen = 25; g.data.coins = 90000; g.data.land = Array.from({ length: 40 }, (_, i) => i); g.data.moments = { last: window.__T, hen: 1 }; g.fishBag().gift = true; g.fishBag().worms = 30; g.save(); });
await reload();
// walking about at night
await run(8); let s = await st();
ok('21:21, about the farm: his torch in his hand, its light on the ground', s.held && s.hand && s.beam > 0.5, s);
// fishing
const go = await p.evaluate(() => { const f = window.__farm; f.gameUI().close(); return f.startFishing(); });
const ready = await until(() => { const F = window.__farm.fishing(); return F && F.state === 'ready'; }, 90);
s = await st();
ok('fishing at night: on the dock, his torch laid down on it, none in his hand, no torch light (the dock\'s lantern)', !!go && ready && s.down && !s.hand && s.beam < 0.1, { go, ready, ...s });
await p.evaluate(() => { const f = window.__farm, D = f.dock(), F = f.fishing(); F.tapWater(D.stand[0] + Math.sin(D.face + 0.3) * 2.6, D.stand[1] + Math.cos(D.face + 0.3) * 2.6); });
const sags = [];      // (each step closes the how-to card, shown the first time, or the fish waits)
for (let i = 0; i < 16; i++) { await run(0.25); await close(); sags.push(await p.evaluate(() => { const F = window.__farm.fishing(); return F.sagNow == null ? null : +F.sagNow.toFixed(3); })); }
const under = await p.evaluate(() => { const F = window.__farm.fishing(), W = F.o.waterY; return F.line.mesh.visible ? Math.min(...F.line.pts.slice(2).map(v => v.y - W)) : null; });
const jumps = sags.filter(v => v != null).reduce((m, v, i, a) => i && !(v < a[i - 1] && a[i - 1] > 0.1) ? Math.max(m, Math.abs(v - a[i - 1])) : m, 0);      // (slack, then drawn in at once: a fish biting)
ok('the line out to the float: never under the water, its hang easing (no jumps) to slack on the water by the float (taut again if a fish bites)', under != null && under > -0.002 && jumps < 0.1 && Math.max(...sags.filter(v => v != null)) > 0.1, { under, sags, jumps });
await p.evaluate(() => { const f = window.__farm, L = f.farmLife(); f.view && f.view.lookAt ? f.view.lookAt(L.pos.x, L.pos.z, 3) : null; });
await shoot('1_fishing');
s = await st(); ok('…still no torch in his hand nor its light while the float\'s out', !s.hand && s.beam < 0.1 && s.down, s);
// Stop
await p.evaluate(() => window.__farm.fishing().stop());
const off = await until(() => window.__farm.fishing().state === 'off', 30);
await run(4); s = await st();
ok('Stop: the rod laid down, his torch picked up again (none left on the dock), its light back once he\'s up', off && !s.down && s.hand && s.held && s.beam > 0.3, { off, ...s });
// the bandstand: his fiddle, no torch
await p.evaluate(() => { const f = window.__farm, c = f.gamePlots()[0].gc, sp = f.deco.free('bandstand', c.x + 4, c.z + 4); f.deco.buy('bandstand'); f.deco.start('bandstand'); if (sp) f.deco.to(sp.x, sp.z); }); await run(0.3);
await p.evaluate(() => window.__farm.deco.place()); await run(1); await close();
await p.evaluate(() => { const f = window.__farm; f.deco.card('bandstand'); const b = document.querySelector('.gsheet:not([hidden]) [data-band="play"]'); if (b) b.click(); });
const fid = await until(() => !!window.__farm.fiddling(), 90, 0.5);
await run(2); s = await st();
ok('at the bandstand: his fiddle, no torch in his hand, no torch light', fid && !s.hand && s.beam < 0.1, { fid, ...s });
await shoot('2_bandstand');
ok('no page errors', errs.length === 0, errs);
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
await b.close();

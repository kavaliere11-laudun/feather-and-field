// A film of the game of fetch (7 Dec 2026, Audrey: "Review the playing with the dog the ball doesn't go very far and the dog is
// slow catching it it's a bit unfinished and not entertaining"): ./withserver.sh node dogfetchfilm.mjs OUT (FPS=15)
// A farm with the dog; by his kennel, the farmer calls him, three throws (long, a high lob, a long low one); the view following
// them. Prints how far each throw went, how fast he ran, and whether he caught it in the air.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/dogfetch', FPS = +(process.env.FPS || 15);
fs.mkdirSync(OUT, { recursive: true }); for (const f of fs.readdirSync(OUT)) if (/^f_\d+\.jpg$/.test(f)) fs.unlinkSync(OUT + '/' + f);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, timezoneId: 'Europe/London' });
const T0 = new Date('2026-11-20T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await run(0.5); };
const close = () => p.evaluate(() => window.__farm.gameUI().close());
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click()); await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(12) + 1; g.data.lvSeen = g.level; g.data.coins = 90000; g.data.land = Array.from({ length: 40 }, (_, i) => i); g.save(); f.gameUI().close(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close();
await p.evaluate(() => window.__farm.animal.buy('dog')); await run(1);
const m = await p.evaluate(() => window.__farm.deco.state());
if (!m.ok) { const sp = await p.evaluate(() => { const f = window.__farm; return f.deco.free('kennel', f.view.target.x, f.view.target.z); }); if (sp) { await p.evaluate(sp => window.__farm.deco.to(sp.x, sp.z), sp); await run(0.3); } }
await p.tap('.gmove-go'); await run(1.6);
await p.waitForFunction(() => !document.getElementById('dogname').hidden, null, { timeout: 8000 }).catch(() => {});
if (await p.evaluate(() => !document.getElementById('dogname').hidden)) { await p.tap('#dogname-save'); await run(0.4); }
await close(); await run(3);
for (let i = 0; i < 40; i++) { const s = await p.evaluate(() => window.__farm.dogNow()); if (!s.asleep && s.doing !== 'nap') break; await run(2); }
const K = await p.evaluate(() => { const k = window.__farm.game().kennel(); return [k.x, k.z]; });
const at = await p.evaluate(([x0, z0]) => { const nav = window.__farm.nav(); for (let r = 2; r < 6; r += 0.2) for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (nav.freeAt(x, z) && nav.clearLine(x0 + 1.5, z0 + 1.5, x, z, 0.3)) return [x, z]; } return [x0 + 2, z0 + 2]; }, K);
await p.evaluate(([x, z]) => { const f = window.__farm; f.dogAt(x, z); f.focus(x, z, 4.2); }, at); await run(0.6);
await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.classList.remove('on'); });
const ok = await p.evaluate(() => window.__farm.dogPlay());
console.log('started', ok);
let n = 0; const cam = { x: at[0], z: at[1] }, stats = { throws: [], leaps: 0, catches: 0, top: 0 };
for (let i = 0; i < 70 * FPS; i++) {
  const s = await p.evaluate(([fps, cam]) => { const f = window.__farm, D = f.dog(), d = D.dog, L = f.farmLife(), B = D.ball.mesh.position, st = D.ball.state;
    for (let k = 0; k < Math.round(30 / fps); k++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); }
    const fly = st === 'air' || st === 'roll', far = Math.hypot(d.pos.x - L.pos.x, d.pos.z - L.pos.z) > 4, tx = fly ? d.pos.x * 0.6 + B.x * 0.4 : far ? d.pos.x : (d.pos.x + L.pos.x) / 2, tz = fly ? d.pos.z * 0.6 + B.z * 0.4 : far ? d.pos.z : (d.pos.z + L.pos.z) / 2;      // (on him and his ball while it flies; on him and the farmer between)      // (on him and his ball while it flies; on him and the farmer between)
    cam.x += (tx - cam.x) * 0.25; cam.z += (tz - cam.z) * 0.25; f.lookAt(cam.x, cam.z, +(window.__SIZE || 2.3)); f.draw();
    const now = f.dogNow();
    return { cam, ball: st, bx: B.x, bz: B.z, by: B.y, fx: L.pos.x, fz: L.pos.z, spd: d.spd, air: d.A.airPh !== undefined && d.A.lift > 0.02, task: L.task ? L.task.name : null, doing: now.doing };
  }, [FPS, cam]);
  Object.assign(cam, s.cam);
  stats.top = Math.max(stats.top, s.spd);
  if (s.ball === 'air' && stats.last !== 'air' && stats.last === 'hand') stats.throws.push({ from: [s.fx, s.fz] });
  if (stats.throws.length && (s.ball === 'ground' || s.ball === 'mouth') && stats.last !== s.ball && !stats.throws[stats.throws.length - 1].far) { const T = stats.throws[stats.throws.length - 1]; T.far = +Math.hypot(s.bx - T.from[0], s.bz - T.from[1]).toFixed(1); T.end = s.ball; }
  if (s.air && !stats.inAir) { stats.leaps++; (stats.leapAt = stats.leapAt || []).push(n); } stats.inAir = s.air;
  if (s.ball === 'mouth' && stats.last === 'air') stats.catches++;
  stats.last = s.ball;
  await p.screenshot({ path: `${OUT}/f_${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  if (i > 5 * FPS && s.doing !== 'fetchplay' && !/dogplay|patdog/.test(s.task || '')) { for (let j = 0; j < FPS; j++) { await run(1 / FPS); await p.screenshot({ path: `${OUT}/f_${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); } break; }
}
delete stats.last; delete stats.inAir; stats.top = +stats.top.toFixed(2);
console.log('frames', n, JSON.stringify(stats), 'errs', errs.length, errs.slice(0, 2));
await b.close();

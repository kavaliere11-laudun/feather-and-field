// "Play with the dog" with him, his ball and the farmer far apart (30 Dec 2026, Audrey: "I selected play with the dog but nothing happened seems
// that the dog stayed stuck far away from the farmer"). ./withserver.sh node dogfartest.mjs   (N: how many games; LANG=fr; SEED)
// On a full farm: the dog put anywhere he can roam, his ball by his kennel or anywhere else, the farmer wherever he is. Asked: the dog comes
// straight over to where the farmer's going; the first throw within 12 s of the farmer's getting there; three throws; never sat waiting far from
// him; a pat. Then him where he can't walk out from: he still comes. His ball somewhere he can't get to: the farmer has one.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const N = +(process.env.N || 14), save = JSON.parse(fs.readFileSync(process.env.FARM || '../app/test/farm30.json', 'utf8')).ls['ff3d.farm'];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(280000);
await ctx.addInitScript(([s, T]) => { if (!localStorage.getItem('ff3d.farm')) localStorage.setItem('ff3d.farm', s); window.__T = T; Date.now = () => window.__T; }, [save, Date.UTC(2026, 11, 30, 14)]);
const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); let fails = 0; const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 700) : '')); if (!c) fails++; };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=14:00`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
await p.evaluate(seed => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); f.pause(true); let s = seed; window.__r = () => (s = (s * 16807) % 2147483647) / 2147483647; f.step(1 / 30, 30); }, +(process.env.SEED || 77));
ok('a dog on the farm', await p.evaluate(() => !!window.__farm.dog() && window.__farm.dog().group.visible));
const play = (dogAt, ballAt) => p.evaluate(([dogAt, ballAt]) => { const f = window.__farm, D = f.dog(), d = D.dog, L = f.farmLife(), nav = f.nav(), r = window.__r, tick = s => { for (let i = 0; i < s * 30; i++) { window.__T += 1000 / 30; f.step(1 / 30, 1); } };
  const busy = () => L.home || L.running || (L.task && /^(pen|dogplay|pat)/.test(L.task.name)); for (let k = 0; k < 240 && (busy() || D.asleep || D.guard); k++) tick(1);
  const rnd = () => { for (let k = 0; k < 4000; k++) { const x = -40 + r() * 75, z = -40 + r() * 75; if (nav.freeAt(x, z) && f.farmerCanReach(x, z)) return [x, z]; } return null; };
  const at = dogAt || rnd(); f.dogAt(at[0], at[1]); const B = D.ball; if (ballAt) { B.state = 'ground'; B.lost = false; B.mesh.position.set(ballAt === 'any' ? 0 : ballAt[0], 0.05, ballAt === 'any' ? 0 : ballAt[1]); if (ballAt === 'any') { const q = rnd(); B.mesh.position.x = q[0]; B.mesh.position.z = q[1]; } } tick(0.2);
  let one = null; const o = { dog: at.map(v => +v.toFixed(1)), ball: [+B.mesh.position.x.toFixed(1), +B.mesh.position.z.toFixed(1)], farmer: [+L.pos.x.toFixed(1), +L.pos.z.toFixed(1)], throws: 0, first: null, sat: 0 }; o.go = f.dogPlay(); let t = 0, arr = null, was = B.state;
  for (; t < 200; t += 0.1) { tick(0.1); const T = L.task, dd = Math.hypot(d.pos.x - L.pos.x, d.pos.z - L.pos.z); if (!T || T.name !== 'dogplay') { if (t > 3 && !(L.pending && L.pending.name === 'dogplay')) break; continue; }
    if (one && T !== one) break; one = T;      // (his own next game with him isn't this one)
    if (T.reached && arr === null) { arr = t; o.apart = +dd.toFixed(1); } if (arr !== null && t - arr > 14 && dd > 9) o.sat += 0.1; if (B.state === 'air' && was === 'hand') { o.throws++; if (o.first === null) o.first = +(t - arr).toFixed(1); } was = B.state; }
  o.arrived = arr && +arr.toFixed(1); o.secs = +t.toFixed(1); o.sat = +o.sat.toFixed(1); return o; }, [dogAt, ballAt]);
const good = (o, max = 12) => o.go && o.throws === 3 && o.first !== null && o.first < max && o.sat < 1 && o.secs < 120;
const out = []; for (let i = 0; i < N; i++) { const o = await play(null, i % 2 ? 'any' : null); out.push(o); console.log('     ' + (good(o) ? 'ok  ' : 'bad ') + JSON.stringify(o)); }
ok(`${N} games from all over the farm: he comes, the first throw soon after the farmer's there, three throws, never sat far off`, out.every(o => good(o)), { bad: out.filter(o => !good(o)).length });
const isl = await p.evaluate(() => { const f = window.__farm, nav = f.nav(); for (const P of f.coopPlots()) { const x = P.gc.x, z = P.gc.z; for (let r = 0; r < 2; r += 0.2) for (let k = 0; k < 12; k++) { const X = x + Math.cos(k) * r, Z = z + Math.sin(k) * r; if (nav.freeAt(X, Z) && !f.farmerCanReach(X, Z)) return [X, Z]; } } for (let k = 0; k < 9000; k++) { const X = -40 + window.__r() * 75, Z = -40 + window.__r() * 75; if (nav.freeAt(X, Z) && !f.farmerCanReach(X, Z)) return [X, Z]; } return null; });
if (isl) { const o = await play(isl, null); ok('he can’t walk out from where he is: he still comes to play', good(o, 18), o); const q = await play(null, isl); ok('his ball where he can’t get to it: the farmer has one', good(q), q); }
ok('no page errors', !errs.length, errs); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);

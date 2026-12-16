// (stills every EVERY frames over a window: _arcstill.mjs drawing only those, 16 Dec 2026)
// (a still version of _arcblur.mjs: the run stepped without drawing up to the window, 15 Dec 2026)
// The arcade at speed, frame by frame as a phone shows it (10 Dec 2026, Audrey: "When I do the arcade level 6 … the background is a
// bit blurry as the camera goes very fast"): ./withserver.sh node _arcblur.mjs OUT (LEVEL=6; FPS=60; WIN=16-20; HALF=1: every other
// frame held, as a phone that has stepped down to 30 a second shows it). Played by the planner's moves (/tmp/claude-0/arcmoves_N.json).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/arcblur', LEVEL = +(process.env.LEVEL || 6), FPS = +(process.env.FPS || 60), WIN = (process.env.WIN || '16-20').split('-').map(Number), HALF = !!process.env.HALF;
fs.rmSync(OUT + '/f', { recursive: true, force: true }); fs.mkdirSync(OUT + '/f', { recursive: true });
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, timezoneId: 'Europe/London' });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { f.step(1 / 30, 1); f.gameTick(Date.now(), false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00${process.env.QS || ''}#big`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.draw(); });
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(25) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 14; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 60; k++) { f.step(1 / 30, 1); } } g.data.coins = 300000; g.save(); f.gameUI().close(); });
for (const br of ['orp', 'sil', 'leg', 'aya', 'bra']) await p.evaluate(b => { const f = window.__farm; if (f.place(b)) f.move.place(); for (let k = 0; k < 40; k++) f.step(1 / 30, 1); f.gameUI().close(); }, br);
await run(1);
const hen = await p.evaluate(() => { const g = window.__farm.game(), b = g.raceHens()[0]; b.trust = 3; b.sk = Object.assign(b.sk || {}, { d: 400 }); g.save(); return b.id; });
await p.evaluate(([id, n]) => window.__farm.arcGo(id, n), [hen, LEVEL]);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
if (process.env.OLD) await p.evaluate(() => { for (const L of window.__farm.showDay().layers) L.k = { 0.6: 0.85, 0.35: 0.55, 0.1: 0.18 }[L.k] ?? L.k; });      // (OLD=1: the far scenery at its speeds before 10 Dec)
const moves = JSON.parse(fs.readFileSync(`/tmp/claude-0/arcmoves_${LEVEL}.json`, 'utf8'));
let n = 0, held = null; await p.evaluate(([w, e]) => { window.__WIN0 = w; window.__EVERY = e; }, [WIN[0] - 0.05, +(process.env.EVERY || 1)]);
for (let i = 0; i < 120 * FPS; i++) {
  const st = await p.evaluate(([moves, FPS]) => { const f = window.__farm, S = f.showDay(); if (!S) return null;
    const k = Math.round(S.t * 30); S._rel = S._rel || {}; S._done = S._done || {};
    if (!S._done[k]) { S._done[k] = 1; for (const m of moves) if (m.f === k) { if (m.a === 'tap') { S.press(); S._rel[k + 2] = 1; } else if (m.a === 'big') { S.press(); S._rel[k + m.hold] = 1; } else { S.press(); S.down(); S._rel[k + (m.hold || 4)] = 1; } }
      if (S._rel[k]) S.release(); }
    const pre = !(S.t0 !== undefined && S.t - S.t0 >= window.__WIN0); const dt = pre ? 1 / 30 : 1 / FPS; window.__T = (window.__T || Date.now()) + 1000 * dt; f.step(dt, 1); f.gameTick(Date.now(), false); const cap = !pre && ((window.__k = (window.__k || 0) + 1) % window.__EVERY === 1 || window.__EVERY === 1); if (cap) f.draw(); window.__cap = cap;
    return { ph: S.phase, t: S.t0 !== undefined ? S.t - S.t0 : -1, v: S.v }; }, [moves, FPS]);
  if (!st || st.ph === 'end') break;
  if (st.t >= WIN[0] && st.t < WIN[1] && await p.evaluate(() => window.__cap)) {
    const path = `${OUT}/f/${String(n++).padStart(5, '0')}.jpg`;
    if (HALF && n % 2 === 0 && held) fs.copyFileSync(held, path); else { await p.screenshot({ path, type: 'jpeg', quality: 92 }); held = path; }
    if (n === 1) console.log('from', JSON.stringify(st));
  }
  if (st.t >= WIN[1]) { console.log('to', JSON.stringify(st)); break; }
}
console.log('frames', n, 'errors', JSON.stringify(errs));
await b.close();

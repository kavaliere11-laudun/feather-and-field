// Where an arcade run's time goes, frame by frame (7 Dec 2026, Audrey: "Played arcade level 4 and I still have this non smooth
// frame … coming and going"): ./withserver.sh node arcperf.mjs [OUT] (LEVEL=4; SLOW=4: the CPU slowed as a phone's; SECS=8)
// A farm with several coops, the dog and the geese; a run started; the game's own loop left to run; the time of each frame
// and a profile of what the page's code spent it on.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/arcperf', LEVEL = +(process.env.LEVEL || 4), SLOW = +(process.env.SLOW || 4), SECS = +(process.env.SECS || 8);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, timezoneId: 'Europe/London' });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { f.step(1 / 30, 1); f.gameTick(Date.now(), false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?time=11:00#big`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.draw(); });
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(25) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 14; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 60; k++) { f.step(1 / 30, 1); } } g.data.coins = 300000; g.save(); f.gameUI().close(); });
for (const br of ['orp', 'sil', 'leg', 'aya', 'bra']) await p.evaluate(b => { const f = window.__farm; if (f.place(b)) f.move.place(); for (let k = 0; k < 40; k++) f.step(1 / 30, 1); f.gameUI().close(); }, br);
await p.evaluate(() => { const f = window.__farm; try { f.animal.buy('dog'); f.deco.place && f.deco.place(); } catch (e) { /* */ } f.gameUI().close(); });
await run(1);
const hen = await p.evaluate(() => { const g = window.__farm.game(), b = g.raceHens()[0]; b.trust = 3; b.sk = Object.assign(b.sk || {}, { d: 400 }); g.save(); return b.id; });
await p.evaluate(([id, n]) => window.__farm.arcGo(id, n), [hen, LEVEL]);
await p.waitForTimeout(1500); await run(0.2);
const cdp = await ctx.newCDPSession(p);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
await p.evaluate(() => { window.__frames = []; let last = 0; const probe = t => { if (last) window.__frames.push(+(t - last).toFixed(1)); last = t; window.__probe = requestAnimationFrame(probe); }; window.__probe = requestAnimationFrame(probe); window.__farm.pause(false); });
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start');
await p.waitForTimeout(SECS * 1000);
const { profile } = await cdp.send('Profiler.stop');
const frames = await p.evaluate(() => { cancelAnimationFrame(window.__probe); window.__farm.pause(true); return window.__frames; });
const arc = await p.evaluate(() => { const f = window.__farm; return { on: !!f.showday && !!f.showday(), q: f.quality() }; }).catch(() => null);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
// self time by function
const byId = new Map(profile.nodes.map(n => [n.id, n])), self = new Map();
const dts = profile.timeDeltas; let total = 0;
profile.samples.forEach((id, i) => { const n = byId.get(id), d = dts[i] || 0; total += d; const cf = n.callFrame, k = (cf.functionName || '(anon)') + ' ' + (cf.url || '').split('/').pop() + ':' + cf.lineNumber; self.set(k, (self.get(k) || 0) + d); });
const top = [...self.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => `${(v / total * 100).toFixed(1).padStart(5)}%  ${k}`);
const sorted = frames.slice().sort((a, b) => a - b), pct = q => sorted[Math.floor(q * (sorted.length - 1))];
const res = { level: LEVEL, slow: SLOW, frames: frames.length, median: pct(0.5), p90: pct(0.9), p99: pct(0.99), max: sorted[sorted.length - 1], over50: frames.filter(x => x > 50).length, over100: frames.filter(x => x > 100).length, arc };
fs.writeFileSync(`${OUT}/frames_${LEVEL}_${SLOW}.json`, JSON.stringify(frames));
console.log(JSON.stringify(res)); console.log(top.join('\n')); console.log('errs', errs.length, errs.slice(0, 2));
await b.close();

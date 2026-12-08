// (8 Dec 2026) the bird card with her tricks on its front, sideways at three sizes: node _birdcard2.mjs OUT (L=en|fr|de)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/bc'; fs.mkdirSync(OUT, { recursive: true });
const L = process.env.L || 'en';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: L === 'en' ? 'en-GB' : L, timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-12-08T11:00:00Z').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
let fails = 0; const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 300) : '')); if (!c) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&lang=${L}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(12) + 5; g.data.lvSeen = 12; g.data.coins = 5000;
  const B = g.data.birds; B[1].trust = 99; B[1].tk = 1; B[2].trust = 8; g.save(); });
for (let i = 0; i < 4; i++) { await run(0.6); await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }); }
for (const [w, h] of [[874, 402], [812, 375], [667, 375]]) {
  await p.setViewportSize({ width: w, height: h }); await run(0.3);
  for (const i of [1, 2]) {
    await p.evaluate(i => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); u.birdTab = null; f.gameUI().birdCard(f.game().data.birds[i]); }, i); await run(0.3);
    await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
    const r = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'), B = S.querySelector('.gsheet-b') || S, bar = S.querySelector('.gtrickbar'), R = S.getBoundingClientRect();
      const tk = bar ? [...bar.querySelectorAll('.gtk')].map(k => { const q = k.getBoundingClientRect(); return { id: k.dataset.tk, lock: k.classList.contains('gtk-lock'), done: k.classList.contains('gtk-done'), t: k.textContent, inside: q.right <= R.right + 0.5 && q.left >= R.left - 0.5 }; }) : null;
      return { scroll: B.scrollHeight - B.clientHeight, tk, top: bar ? Math.round(bar.getBoundingClientRect().top - R.top) : null }; });
    ok(`${L} ${w}x${h} bird ${i}: her tricks on the card's front, each inside the card`, r.tk && r.tk.length === 3 && r.tk.every(k => k.inside), r);
    if (w === 874) await p.screenshot({ path: `${OUT}/bird${i}_${L}.png` });
    if (w === 667) await p.screenshot({ path: `${OUT}/bird${i}_${L}_667.png` });
  }
}
// a tap on an open trick: the farmer goes to do it (as the Tricks tab's Try it)
await p.setViewportSize({ width: 874, height: 402 }); await run(0.2);
await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); u.birdCard(f.game().data.birds[1]); }); await run(0.3);
await p.click('.gsheet:not([hidden]) .gtk[data-tk="follow"]'); await run(1);
const job = await p.evaluate(() => { const L = window.__farm.farmer(); return { open: window.__farm.gameUI().isOpen, task: L.task ? L.task.name : null, job: L.task && L.task.job ? L.task.job.kind : (L.pending && L.pending.job ? L.pending.job.kind : null) }; });
ok(`${L}: a tap on Follow me: the card closes, the farmer goes to do it`, !job.open && (job.job === 'trick' || /trick|pen|out/.test(job.task || '')), job);
ok(`${L}: no page errors`, !errs.length, errs);
console.log('fails', fails); await b.close();

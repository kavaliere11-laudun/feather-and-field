// Films the end of a run: her bar growing by the points won (23 Dec 2026). node _barfilm.mjs OUT (./withserver.sh). The other languages: a picture each.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; import { execSync } from 'child_process';
const OUT = process.argv[2]; fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT + '/f', { recursive: true });
const save = JSON.parse(fs.readFileSync('../app/test/farm30.json', 'utf8')).ls['ff3d.farm'];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const L of ['en', 'fr', 'de', 'es', 'it', 'pt']) for (const [W, H] of L === 'en' ? [[874, 402]] : [[874, 402], [667, 375]]) {
  const r = JSON.parse(save); r.d.lang = L; const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, timezoneId: 'Europe/London' });
  await ctx.addInitScript(([s, T]) => { localStorage.setItem('ff3d.farm', s); Date.now = () => T; const real = performance.now.bind(performance); performance.now = () => window.__P === undefined ? real() : window.__P; }, [JSON.stringify(r), Date.UTC(2026, 11, 22, 11)]);
  const p = await ctx.newPage(); p.setDefaultTimeout(240000); await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
  await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); f.pause(true); f.step(1 / 30, 10); f.draw(); window.__P = 0;
    u.trainResult({ name: 'Margot', run: 'stones', clean: 32, jumps: 33, level: 5, againLv: 5, again: () => {}, sk: { k: 'c', level: 5, rate: 98, gain: 23, bonus: 5, out: false, left: 7, lv0: 5, lv: 5, to0: 0.55, to: 0.93, e0: 65, e1: 46, xp: 0, medal: 3, best: 100, newBest: false } }); });
  const at = t => p.evaluate(async t => { window.__P = t; for (const a of document.getAnimations()) { a.pause(); a.currentTime = t; } await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); }, t);
  if (L === 'en') for (let k = 0; k < 108; k++) { await at(Math.min(k * 1000 / 30, 3400)); await p.screenshot({ path: `${OUT}/f/${String(k).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
  await at(3400); const o = await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) .gsk-chip:not(.gsk-en)'), s = c.closest('.gsheet'), h = c.getBoundingClientRect(), B = s.querySelector('.gtrain-btns').getBoundingClientRect(); return { chip: [Math.round(h.width), Math.round(h.height)], btnBottom: Math.round(B.bottom), H: innerHeight, over: s.scrollWidth - s.clientWidth }; });
  console.log(L, W, JSON.stringify(o)); await p.screenshot({ path: `${OUT}/${L}_${W}.png` }); await ctx.close();
}
await b.close(); execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${OUT}/f/%04d.jpg -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -movflags +faststart ${OUT}/progress_bar.mp4`);

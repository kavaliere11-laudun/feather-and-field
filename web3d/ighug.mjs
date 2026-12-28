// Instagram's Reel of the hug (28 Dec 2026): intro.js's scene 8, the camera moving in slowly from the whole family to the two of them. ./withserver.sh node ighug.mjs OUT   (STILLS=1: five pictures)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true }); const ST = !!process.env.STILLS, W = 360, H = 640, N = 270;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +(process.env.DSF || 3) }); p.on('pageerror', e => console.log('ERR', e.message)); p.setDefaultTimeout(300000);
await p.goto(`http://localhost:${process.env.PORT}/index.html?q=0&intro=8&coops=0&time=10:30`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
await p.addStyleTag({ content: '#hint, #readout, .top, #replaybtn, #farmerbtn, #foxbtn, #tag, .vignette { display: none !important; }' });
await p.evaluate(d => { const f = window.__farm; f.pause(true); f.wind(4.2); f.intro().restart(); for (let i = 0; i < 60; i++) f.step(1 / 30, 1); f.sharp(d); }, +(process.env.DSF || 3));
for (let i = 0; i < N; i++) { const t = i / (N - 1), u = t * t * (3 - 2 * t); await p.evaluate(() => window.__farm.step(1 / 30, 1)); if (ST && i % 67) continue;
  await p.evaluate(([at, dist, a]) => { const f = window.__farm; f.posterShot({ ...f.intro().cam, at, dist, el: 11 - 3 * 0, fov: 27, aspect: a }); }, [[0.35 + 0.18 * u, 0.95 + 0.22 * u, 0.05], 8.2 - 4.4 * u, W / H]); await p.screenshot({ path: `${OUT}/f${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); }
await b.close();

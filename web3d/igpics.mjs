// Instagram's pictures (28 Dec 2026): the staged scenes (intro.js 7 and 8) through other cameras. ./withserver.sh node igpics.mjs OUT [names]   (W, H css px 432 x 540, DSF 5: 2160 x 2700, to be halved for smooth feathers)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; const OUT = process.argv[2], ONLY = (process.argv[3] || '').split(',').filter(Boolean); fs.mkdirSync(OUT, { recursive: true });
const W = +(process.env.W || 432), H = +(process.env.H || 540), DSF = +(process.env.DSF || 5);
const SHOTS = {      // the scene, the camera; hide: birds out of the picture
  hug: [8, { at: [0.45, 1.1, 0.05], dist: 6.5, el: 11, fov: 23 }],
  silkies: [7, { at: [0.2, 0.42, 1.12], dist: 2.75, el: 9, fov: 24 }, ['bra', 'pol', 'mar', 'aya']],
  polish: [7, { at: [0.8, 0.52, 0.92], dist: 1.95, el: 4, fov: 24 }],
  peacock: [7, { at: [2.2, 1.12, -0.8], dist: 6.6, el: 9, fov: 25 }],
  brahma: [7, { at: [0.36, 0.72, 0.2], dist: 3.9, el: 7, fov: 25 }],
  group: [7, { at: [0.1, 1.05, 0.0], dist: 9.6, el: 13, fov: 26 }],
};
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const sc of [7, 8]) { const L = Object.entries(SHOTS).filter(([n, s]) => s[0] === sc && (!ONLY.length || ONLY.includes(n))); if (!L.length) continue;
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DSF }); p.on('pageerror', e => console.log('ERR', e.message)); p.setDefaultTimeout(200000);
  await p.goto(`http://localhost:${process.env.PORT}/index.html?q=0&intro=${sc}&coops=0&time=10:30`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
  await p.addStyleTag({ content: '#hint, #readout, .top, #replaybtn, #farmerbtn, #foxbtn, #tag, .vignette { display: none !important; }' });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.wind(4.2); window.__noBlink = true; f.intro().restart(); for (let i = 0; i < 90; i++) f.step(1 / 30, 1); f.sharp(window.devicePixelRatio); });
  for (const [n, s] of L) { const cam = process.env.CAM ? { ...s[1], ...JSON.parse(process.env.CAM) } : s[1]; await p.evaluate(([c, a, hide]) => { const f = window.__farm; for (const b of f.intro().plot.birds) b.root.visible = !(hide || []).includes(b.breed); f.posterShot({ ...f.intro().cam, ...c, aspect: a }); }, [cam, W / H, s[2]]); await p.screenshot({ path: `${OUT}/${n}.png` }); console.log(n); }
  await p.close(); }
await b.close();

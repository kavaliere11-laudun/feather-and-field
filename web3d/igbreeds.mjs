// Instagram's Reel of the breeds (28 Dec 2026): the camera gliding from bird to bird of intro.js's scene 7. ./withserver.sh node igbreeds.mjs OUT   (STILLS=1: the middle of each stop). Prints each stop's frames (names.json) for igreel.py
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true }); const ST = !!process.env.STILLS, FPS = 30;
const W = 360, H = 640, DSF = +(process.env.DSF || 3);
const STOPS = [      // [name, at, dist, seconds]
  ['Rhode Island Red', [-1.72, 0.5, 1.1], 3.0, 1.7], ['Orpington', [-0.86, 0.5, 0.95], 2.7, 1.5], ['Silkie', [0.19, 0.42, 1.15], 2.9, 1.9], ['Light Brahma', [0.42, 0.75, -0.3], 3.6, 1.6], ['Polish', [0.86, 0.5, 0.92], 2.6, 1.6], ['Araucana', [1.53, 0.5, 1.07], 2.6, 1.5], ['Peacock', [2.2, 1.0, -1.0], 7.2, 2.6]];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DSF }); p.on('pageerror', e => console.log('ERR', e.message)); p.setDefaultTimeout(300000);
await p.goto(`http://localhost:${process.env.PORT}/index.html?q=0&intro=7&coops=0&time=10:30`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
await p.addStyleTag({ content: '#hint, #readout, .top, #replaybtn, #farmerbtn, #foxbtn, #tag, .vignette { display: none !important; }' });
await p.evaluate(d => { const f = window.__farm; f.pause(true); f.wind(4.2); f.intro().restart(); for (let i = 0; i < 90; i++) f.step(1 / 30, 1); f.sharp(d); }, DSF);
const MOVE = 0.55, ease = u => u * u * (3 - 2 * u); let n = 0; const names = [];
const shoot = async (at, dist) => { await p.evaluate(([at, dist, a]) => { const f = window.__farm; f.posterShot({ ...f.intro().cam, at, dist, el: 8, fov: 30, aspect: a }); }, [at, dist, W / H]); await p.screenshot({ path: `${OUT}/f${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
for (let k = 0; k < STOPS.length; k++) { const [name, at, dist, secs] = STOPS[k], nx = STOPS[k + 1]; const a = n, S = Math.round(secs * FPS), M = nx ? Math.round(MOVE * FPS) : 0;
  for (let i = 0; i < S; i++) { await p.evaluate(() => window.__farm.step(1 / 30, 1)); if (!ST || i === S >> 1) await shoot([at[0] + 0.05 * (i / S - 0.5), at[1], at[2]], dist * (1.02 - 0.04 * i / S)); n++; }
  names.push([name, a, n]);
  for (let i = 0; i < M; i++) { const u = ease((i + 1) / (M + 1)); await p.evaluate(() => window.__farm.step(1 / 30, 1)); if (!ST) await shoot(at.map((v, j) => v + (nx[1][j] - v) * u + (j === 0 ? 0.025 * (1 - 2 * u) : 0)), dist * 0.98 + (nx[2] * 1.02 - dist * 0.98) * u + 0.5 * Math.sin(Math.PI * u)); n++; } }
fs.writeFileSync(OUT + '/names.json', JSON.stringify(names)); console.log(n, JSON.stringify(names)); await b.close();

// Instagram's pictures (28 Dec 2026): the staged scenes (intro.js 7 and 8) through other cameras. ./withserver.sh node igpics.mjs OUT [names]   (W, H css px 432 x 540, DSF 5: 2160 x 2700, to be halved for smooth feathers)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; const OUT = process.argv[2], ONLY = (process.argv[3] || '').split(',').filter(Boolean); fs.mkdirSync(OUT, { recursive: true });
const W = +(process.env.W || 432), H = +(process.env.H || 540), DSF = +(process.env.DSF || 5);
const SHOTS = {      // the scene, the camera; hide: birds out of the picture
  hug: [8, { at: [0.45, 1.12, 0.05], dist: 6.3, el: 5, fov: 23 }, ['*']],
  silkies: [7, { at: [0.2, 0.43, 1.12], dist: 2.75, el: 5, fov: 24 }, ['bra', 'pol', 'mar', 'aya']],
  polish: [7, { at: [0.8, 0.52, 0.92], dist: 1.95, el: 4, fov: 24 }],
  peacock: [7, { at: [2.0, 1.12, -0.3], dist: 8.0, el: 6, fov: 25 }, ['bra', 'pol', 'mar', 'aya', 'sil']],
  brahma: [7, { at: [0.42, 0.86, 0.35], dist: 5.2, el: 5, fov: 25 }, ['aya', 'mar', 'pea', 'coc']],
  group: [7, { at: [0.1, 1.05, 0.0], dist: 9.6, el: 13, fov: 26 }],
};
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const sc of [7, 8]) { const L = Object.entries(SHOTS).filter(([n, s]) => s[0] === sc && (!ONLY.length || ONLY.includes(n))); if (!L.length) continue;
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DSF }); p.on('pageerror', e => console.log('ERR', e.message)); p.setDefaultTimeout(200000);
  await p.goto(`http://localhost:${process.env.PORT}/index.html?q=0&intro=${sc}&coops=0&time=10:30`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
  await p.addStyleTag({ content: '#hint, #readout, .top, #replaybtn, #farmerbtn, #foxbtn, #tag, .vignette { display: none !important; }' });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.wind(4.2); window.__noBlink = true; f.intro().restart(); for (let i = 0; i < 90; i++) f.step(1 / 30, 1); f.sharp(window.devicePixelRatio);
    // the sky, the hills, the clouds and far trees of the teasers' film set (igstage.mjs): no plain green at the top (29 Dec 2026)
    const T = f.THREE, it = f.intro(), g = new T.Group(); it.g.add(g); const dome = new T.SphereGeometry(70, 48, 32), P = dome.attributes.position, C = new Float32Array(P.count * 3), a = new T.Color('#4fb0ea'), m = new T.Color('#a9defa'), h = new T.Color('#fdf3d6'), c = new T.Color();
    for (let i = 0; i < P.count; i++) { const u = Math.max(0, P.getY(i) / 70); if (u < 0.16) c.copy(h).lerp(m, u / 0.16); else c.copy(m).lerp(a, Math.min(1, (u - 0.16) / 0.4)); C.set([c.r, c.g, c.b], i * 3); } dome.setAttribute('color', new T.BufferAttribute(C, 3));
    const sky = new T.Mesh(dome, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, toneMapped: false, depthWrite: false })); sky.renderOrder = -10; sky.frustumCulled = false; g.add(sky);
    const ball = (x, y, z, sx, sy, sz, col, basic) => { const q = new T.Mesh(new T.SphereGeometry(1, 40, 24), basic ? new T.MeshBasicMaterial({ color: col, fog: false, toneMapped: false }) : new T.MeshLambertMaterial({ color: col })); q.position.set(x, y, z); q.scale.set(sx, sy, sz); g.add(q); };
    ball(-13, -1.2, -34, 17, 5.2, 8, '#8fc46a'); ball(12, -1.4, -38, 20, 6.4, 8, '#7fb95f'); ball(1, -1.6, -27, 13, 3.6, 6, '#9bcf6c'); for (const [x, y, z, s] of [[-5.2, 5.6, -44, 1.25], [6.2, 6.6, -46, 1.4], [1.5, 9.5, -50, 1.1]]) for (const [dx, dy, k] of [[0, 0, 1], [1.15, -0.15, 0.75], [-1.15, -0.2, 0.7], [0.45, 0.45, 0.7]]) ball(x + dx * s, y + dy * s, z, k * s, k * s * 0.72, k * s * 0.6, '#ffffff', true);
    for (const [n, x, z, q] of [['tree_a', -8.5, -17, 140], ['tree_b', 8.6, -18, 200], ['tree_a', -4.6, -15, 60], ['tree_b', 5.6, -16, 10]]) it.prop(n, x, z, q, 1.05); g.updateMatrixWorld(true); });
  for (const [n, s] of L) { const cam = process.env.CAM ? { ...s[1], ...JSON.parse(process.env.CAM) } : s[1]; await p.evaluate(([c, a, hide]) => { const f = window.__farm; for (const b of f.intro().plot.birds) { const no = (hide || []).includes(b.breed) || ((hide || [])[0] === '*' && b.kind !== 'chick' && Math.hypot(b.root.position.x - 0.55, b.root.position.z + 0.2) > 0.5); b.root.visible = !no; if (b.blob) b.blob.visible = !no; } f.posterShot({ ...f.intro().cam, ...c, aspect: a }); }, [cam, W / H, s[2]]); await p.screenshot({ path: `${OUT}/${n}.png` }); console.log(n); }
  await p.close(); }
await b.close();

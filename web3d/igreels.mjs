// Instagram's Reels (28 Dec 2026): 9:16, 1080 x 1920, filmed in the game through a perspective camera, no words of its own burnt
// in (igreel.py adds them). ./withserver.sh node igreels.mjs FARM.json OUT geese|snow   (STILLS=1: one picture in 15; W, H, DSF; CAM: JSON)
// geese: day 1 (they chase him out, his hat flies off), then day 7 (they come for a cuddle). Frames OUT/a_*.jpg, OUT/b_*.jpg.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const [FARM, OUT, KIND = 'geese'] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true }); const J = JSON.parse(fs.readFileSync(FARM)), save = J.save || J.ls['ff3d.farm'];
const W = +(process.env.W || 360), H = +(process.env.H || 640), DSF = +(process.env.DSF || 3), ST = +(process.env.STILLS || 0), FPS = 30, CAM = JSON.parse(process.env.CAM || '{}');
const HIDE = '.gtrain-ring, .grace-tip, .gskip, .graceb, .gstraybub, #hint, #tag, #foxbtn, #replaybtn, #farmerbtn, #henbtns, #compass, #findfarmer, .gbar, .gacts, .gguide, .gbub, .vignette, .gpill, #moment, #turn, .gsheet, .gscrim { display: none !important; }';
const T0 = Date.parse(process.env.DATE || '2026-06-24T10:30:00Z');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const film = async (name, trust, on, off, cam, max) => {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DSF, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(400000);
  await ctx.addInitScript(([s, T]) => { if (!sessionStorage.getItem('s')) { localStorage.setItem('ff3d.farm', s); localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); sessionStorage.setItem('s', 1); } window.__T = T; Date.now = () => window.__T; window.__noRare = true; }, [save, T0]);
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n')[1]));
  await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=10:30`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading')); await p.addStyleTag({ content: HIDE + ' .fsay { font-size: 15px !important; }' });
  console.log(name, JSON.stringify(await p.evaluate(([trust, d]) => { const f = window.__farm, g = f.game(), u = f.gameUI(); f.pause(true); while (u.isOpen) u.close(); f.wind(3); f.sharp(d); const A = g.data.animals.geese; A.at = window.__T - 20 * 864e5; A.trust = trust; delete A.day; delete A.happy; const k = new Date(window.__T); A.seen = `${k.getFullYear()}${String(k.getMonth() + 1).padStart(2, '0')}${String(k.getDate()).padStart(2, '0')}`;
    { const T = f.THREE; let sc = f.gamePlots()[0].frame; while (sc.parent) sc = sc.parent; const dome = new T.SphereGeometry(70, 48, 32), P = dome.attributes.position, C = new Float32Array(P.count * 3), a = new T.Color('#4fb0ea'), m = new T.Color('#a9defa'), h = new T.Color('#fdf3d6'), c = new T.Color(); for (let i = 0; i < P.count; i++) { const u = Math.max(0, P.getY(i) / 70); if (u < 0.16) c.copy(h).lerp(m, u / 0.16); else c.copy(m).lerp(a, Math.min(1, (u - 0.16) / 0.4)); C.set([c.r, c.g, c.b], i * 3); } dome.setAttribute('color', new T.BufferAttribute(C, 3)); const sky = new T.Mesh(dome, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, toneMapped: false, depthWrite: false })); sky.renderOrder = -10; sky.frustumCulled = false; const G0 = f.geese().geese[0].pos; sky.position.set(G0.x, 0, G0.z); sc.add(sky); sky.updateMatrixWorld(true); }      // (a real sky over the trees, not the game's plain green)
    const L = f.farmer(); L.f.o; for (let i = 0; i < 900; i++) { f.step(1 / 30, 1); while (u.isOpen) u.close(); } L.home = false; L.placed = true; L.f.fade(1); L.task = null; L.pending = null; const G = f.geese().geese[0]; const go = f.geeseTrust.start(trust === 0 ? 0 : 3); return { go, g: [G.pos.x, G.pos.z], f: [L.pos.x, L.pos.z], noGate: !!(f.geeseTrust.V() || {}).noGate }; }, [trust, DSF])));
  let rec = false, n = 0, stop = 0, tail = 0; let last = '';
  for (let i = 0; i < 30 * 200; i++) {
    const r = await p.evaluate(([dt, draw, C]) => { const f = window.__farm, L = f.farmer(), V = f.geeseTrust.V(), u = f.gameUI(); window.__T += dt * 1000; f.step(dt, 1); while (u.isOpen) u.close(); const g = f.geese().geese, G = g[0].pos, H = g[1].pos;
      const d = Math.hypot(G.x - L.pos.x, G.z - L.pos.z), wf = C.wf ?? 0.6, gx = (G.x + H.x) / 2, gz = (G.z + H.z) / 2, near = Math.min(1, 3.2 / Math.max(d, 0.1)), w = 1 - (1 - wf) * near, a = window.__a = window.__a && draw ? window.__a : [L.pos.x * w + gx * (1 - w), L.pos.z * w + gz * (1 - w)];
      const k = 1 - Math.exp(-dt * (C.k ?? 3.2)); a[0] += (L.pos.x * w + gx * (1 - w) - a[0]) * k; a[1] += (L.pos.z * w + gz * (1 - w) - a[1]) * k;
      if (draw) { const cam = f.closeShot({ at: [a[0], C.y ?? 0.75, a[1]], dist: C.dist ?? 6.4, el: C.el ?? 17, fov: C.fov ?? 34, az: C.az ?? 0 }), c = document.querySelector('canvas'); let e = document.querySelector('.shotsay'); if (!e) { e = document.createElement('div'); e.className = 'fsay shotsay'; document.body.append(e); const s = document.createElement('style'); s.textContent = '.fsay:not(.shotsay){display:none!important}'; document.head.append(s); }
        const on = L.bubbleT > 0; e.hidden = !on; if (on) { const v = L.pos.clone ? L.pos.clone() : new f.THREE.Vector3(L.pos.x, 0, L.pos.z); const q = new f.THREE.Vector3(L.pos.x, (L.pos.y || 0) + 1.75, L.pos.z).project(cam); e.textContent = L.bubbleText; e.style.opacity = 1; e.style.transform = `translate(${((q.x + 1) / 2 * c.clientWidth).toFixed(1)}px, ${((1 - q.y) / 2 * c.clientHeight).toFixed(1)}px) translate(-50%, -100%)`; } }
      const s = L.task && L.task.list && L.task.list[L.task.i]; return { s: s && s.name, ph: V && V.phase, d: +d.toFixed(2), v: !!V }; }, [1 / FPS, rec, { ...cam, ...CAM }]);
    if (r.s !== last) { console.log(name, i, n, JSON.stringify(r)); last = r.s; }
    if (!rec && on(r)) rec = true; else if (rec) { if (!ST || i % 15 === 0) { if (ST) await p.waitForTimeout(60); await p.screenshot({ path: `${OUT}/${name}_${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); } n++; if (n >= max) break; if (off(r)) { if (++tail > 30) break; } }
    if (!r.v && i > 60 && !rec) break;
  }
  console.log(name, n, 'frames'); await ctx.close();
};
const ONLY = process.env.ONLY || 'ab';
if (ONLY.includes('a')) await film('a', 0, r => r.ph === 'chase' && r.d < 5, r => /^(phew|path|face|pick|puton)$/.test(r.s), { az: -48, dist: 7.0, el: 15, wf: 0.65, fov: 36, y: 0.9 }, 230);
if (ONLY.includes('b')) await film('b', 7, r => r.s === 'closer', () => false, { az: 160, dist: 5.4, el: 15, wf: 0.5, fov: 34, y: 0.8 }, 236);
await b.close();

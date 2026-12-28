// Instagram's teasers (28 Dec 2026, Audrey: "there is lost green space at the top, and some clipping … teasing videos for the start"): a little film
// set over the welcome scene's ground: a real sky, hills, trees far off, and one bird at a time in the middle, nothing over her.
// ./withserver.sh node igstage.mjs OUT flock|cloud|hug   (STILLS=1: the middle of each shot; ONLY=names; DSF). Prints shots.json for igcut.py
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; const OUT = process.argv[2], FILM = process.argv[3] || 'flock'; fs.mkdirSync(OUT, { recursive: true });
const ST = !!process.env.STILLS, FPS = 30, W = 360, H = 640, DSF = +(process.env.DSF || 3), ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
// a shot: name, bird [breed, kind, colour, yaw], pose (over t seconds), camera [at y, dist, el, az], frames
const wob = 'A.lookTilt = 0.12 * Math.sin(t * 2.6); A.lookYaw = 0.22 * Math.sin(t * 1.7);';
const B = 42;      // (frames a breed: three beats of the ukulele, 130 a minute)
const FILMS = {
  flock: [
    ['rir', ['rir', 'hen', null, 0.5], 'A.cluck = 1; A.lookTilt = 0.2 * Math.sin(t * 3.4); A.lookYaw = 0.2 * Math.sin(t * 1.3);', [0.38, 1.72, 7, 0], B * 2],
    ['orp', ['orp', 'hen', null, -0.45], 'A.ruffle = Math.max(0, Math.sin(Math.min(1, t / 1.1) * Math.PI)); ' + wob, [0.41, 1.78, 7, 0], B],
    ['leg', ['leg', 'hen', null, 0.55], 'A.flap = t < 0.9 ? 1 : 0; A.t = t; ' + wob, [0.4, 1.78, 7, 0], B],
    ['pol', ['pol', 'hen', null, -0.5], 'A.lookTilt = 0.35 * Math.sin(t * 5);', [0.41, 1.72, 5, 0], B],
    ['bra', ['bra', 'rooster', null, 0.25], 'A.proud = 0.9; ' + wob, [0.6, 2.5, 4, 0], B],
    ['ara', ['ara', 'hen', null, 0.45], wob, [0.4, 1.7, 7, 0], B],
    ['aya', ['aya', 'rooster', null, 0.75], 'A.crow = t > 0.15 ? 1 : 0; A.t = t; A.proud = 0.6;', [0.58, 2.5, 4, 0], B],
    ['sil', ['sil', 'hen', 'white', 0.4], 'A.lookTilt = 0.25 * Math.sin(t * 3);', [0.33, 1.42, 7, 0], B],
    ['pea', ['pea', 'rooster', null, 0.05], 'A.fan = Math.min(1, t / 0.9); A.proud = 1;', [1.02, 5.9, 5, 0], B * 2],
    ['more', null, '', [0.55, 4.0, 6, 0], B * 2 + 15],
  ],
  hug: [['hug', 'scene', '', [1.0, 6.2, 7, 0], 270]],      // (the welcome scene 8, the camera moving in to the two of them)
  cloud: [      // (a ball of fluff from behind, then she turns round)
    ['back', ['sil', 'hen', 'white', 3.5], 'const T = 4.15, u = Math.max(0, Math.min(1, (t - T) / 0.55)), e = u * u * (3 - 2 * u), y = 3.5 + (6.283 + 0.35 - 3.5) * e; b.heading = y; b.yaw = y; b.root.rotation.y = y; A.turn = u > 0 && u < 1 ? 1 : 0; A.wag = t < T ? Math.max(0, Math.sin(t * 4.5)) * 0.9 : 0; A.ruffle = t > T + 0.7 && t < T + 1.7 ? Math.sin((t - T - 0.7) * Math.PI) : 0; A.lookTilt = t > T + 0.5 ? 0.28 * Math.sin((t - T) * 2.6) : 0;', [0.42, 2.1, 7, 0], 126 + 84 + 63],
  ],
};
const MORE = [['coc', 'hen', null, -0.4, -0.2, 0.6], ['sil', 'hen', 'black', 0.02, 0.35, -0.3], ['mar', 'hen', null, 0.42, -0.2, -0.6]];      // (dark shapes in the cut: igcut.py)
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DSF }); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n')[1])); p.setDefaultTimeout(300000);
await p.goto(`http://localhost:${process.env.PORT}/index.html?q=0&intro=${FILM === 'hug' ? 8 : 7}&coops=0&time=10:30`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
await p.addStyleTag({ content: '#hint, #readout, .top, #replaybtn, #farmerbtn, #foxbtn, #tag, .vignette { display: none !important; }' });
await p.evaluate(([d, HUG]) => { const f = window.__farm, T = f.THREE, it = f.intro(); f.pause(true); f.wind(3); f.sharp(d); window.__noBlink = true;
  if (!HUG) for (const o of [...it.g.children]) o.visible = false; if (!HUG) for (const q of it.plot.birds) { q.root.visible = false; if (q.blob) q.blob.visible = false; }
  const S = window.__S = { g: new T.Group(), birds: {} }; it.g.add(S.g);
  // the sky: a dome with its own colours (untouched by the light), paler to the horizon
  const dome = new T.SphereGeometry(70, 48, 32), P = dome.attributes.position, C = new Float32Array(P.count * 3), a = new T.Color('#4fb0ea'), m = new T.Color('#a9defa'), h = new T.Color('#fdf3d6'), c = new T.Color();
  for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 70, u = Math.max(0, y); if (u < 0.16) c.copy(h).lerp(m, u / 0.16); else c.copy(m).lerp(a, Math.min(1, (u - 0.16) / 0.4)); C.set([c.r, c.g, c.b], i * 3); } dome.setAttribute('color', new T.BufferAttribute(C, 3));
  const sky = new T.Mesh(dome, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false, toneMapped: false, depthWrite: false })); sky.renderOrder = -10; sky.frustumCulled = false; S.g.add(sky);
  const ball = (x, y, z, sx, sy, sz, col, basic) => { const q = new T.Mesh(new T.SphereGeometry(1, 40, 24), basic ? new T.MeshBasicMaterial({ color: col, fog: false, toneMapped: false }) : new T.MeshLambertMaterial({ color: col })); q.position.set(x, y, z); q.scale.set(sx, sy, sz); S.g.add(q); return q; };
  // hills, one behind another; clouds
  ball(-13, -1.2, -34, 17, 5.2, 8, '#8fc46a'); ball(12, -1.4, -38, 20, 6.4, 8, '#7fb95f'); ball(1, -1.6, -27, 13, 3.6, 6, '#9bcf6c');
  for (const [x, y, z, s] of [[-5.2, 5.6, -44, 1.25], [6.2, 6.6, -46, 1.4], [1.5, 9.5, -50, 1.1]]) for (const [dx, dy, r] of [[0, 0, 1], [1.15, -0.15, 0.75], [-1.15, -0.2, 0.7], [0.45, 0.45, 0.7]]) ball(x + dx * s, y + dy * s, z, r * s, r * s * 0.72, r * s * 0.6, '#ffffff', true);
  const n0 = it.g.children.length; for (const [n, x, z, r, s] of [['tree_a', -4.6, -12, 20, 1], ['tree_b', HUG ? 7.4 : 4.8, -13, 70, 1.05], ['tree_a', -8.5, -17, 140, 1.1], ['tree_b', 8.6, -18, 200, 1.1], ['tree_a', 1.6, -20, 60, 1.05], ['tree_b', -2.4, -19, 10, 1], ['bush_a', -2.3, -6.4, 0, 0.8], ['bush_b', 2.5, -6.8, 40, 0.8], ['bush_a', 3.9, -8, 90, 0.8], ['bush_b', -4, -8.6, 0, 0.8]]) it.prop(n, x, z, r, s);
  if (HUG) for (const q of it.plot.birds) if (q.kind !== 'chick' && Math.hypot(q.root.position.x - 0.55, q.root.position.z + 0.2) > 0.5) { q.root.visible = false; if (q.blob) q.blob.visible = false; }      // (nobody half in the picture)
  if (!HUG) it.dress(170, { x0: -4, x1: 4, z0: -8, z1: -1.1, seed: 9, flowers: 0.55 }); if (!HUG) it.dress(46, { x0: -0.6, x1: 0.6, z0: 0.5, z1: 0.95, seed: 4, flowers: 0.6 }); if (!HUG) it.dress(26, { x0: -2.4, x1: 2.4, z0: -1.1, z1: 0.6, clear: [[-0.95, -0.8, 0.95, 0.6]], seed: 5, flowers: 0.6 });
  S.pose = {}; S.t = 0; S.add = (key, [breed, kind, colour, yaw], x = 0, z = 0) => { const q = it.bird(breed, kind, colour, x, z, yaw, A => { const fn = S.birds[key] && S.pose[key]; if (fn) fn(A, S.t, S.birds[key]); }); it.ctx.allBirds.push(q); for (const m of [q.rig && q.rig.mesh, q.rig && q.rig.lo]) if (m) m.castShadow = true; q.root.traverse(o => { if (o.isMesh || o.isSkinnedMesh) o.castShadow = true; }); S.birds[key] = q; q.root.visible = false; return q; }; }, [DSF, FILM === 'hug']);
const SH = FILMS[FILM].filter(s => !ONLY.length || ONLY.includes(s[0])); let n = 0; const out = [];
for (const [name, bird, pose, cam, N] of SH) {
  await p.evaluate(([name, bird, pose, MORE]) => { const S = window.__S, f = window.__farm; for (const q of Object.values(S.birds)) { q.root.visible = false; if (q.blob) q.blob.visible = false; } S.t = 0; S.on = [];
    if (bird === 'scene') { /* everyone as they stand */ } else if (bird) { S.pose[name] = new Function('A', 't', 'b', pose || ''); S.on.push(S.birds[name] || S.add(name, bird)); } else MORE.forEach((m, i) => { S.pose['m' + i] = (A, t) => { A.lookTilt = 0.18 * Math.sin(t * 2.4 + i * 2); A.lookYaw = 0.25 * Math.sin(t * 1.6 + i); }; S.on.push(S.birds['m' + i] || S.add('m' + i, [m[0], m[1], m[2], m[5]], m[3], m[4])); });
    for (const q of S.on) { q.root.visible = true; if (q.blob) q.blob.visible = true; } for (let i = 0; i < 6; i++) f.step(1 / 30, 1); S.t = 0; }, [name, bird, pose, MORE]);
  const a = n, shoot = async (i, ext) => { let [y, dist, el, az] = cam; const u = i / N, push = FILM === 'hug' ? 1 : 1.04 - 0.08 * u; if (FILM === 'hug') { const e = u * u * (3 - 2 * u); y = 1.02 + 0.18 * e; dist = 5.6 - 2.2 * e; await p.evaluate(x => { window.__X = x; }, 0.42 + 0.1 * e); } await p.evaluate(([y, dist, el, az, a]) => window.__farm.posterShot({ at: [window.__X || 0, y, 0], dist, el, az, fov: 30, aspect: a, shadowReach: 3.2 }), [y, dist * Math.max(0.42, push), el, (await p.evaluate(() => window.__farm.intro().cam.az)) || az, W / H]); await p.screenshot({ path: `${OUT}/${ext}`, type: 'jpeg', quality: 93 }); };
  for (let i = 0; i < N; i++) { await p.evaluate(() => { window.__S.t += 1 / 30; window.__farm.step(1 / 30, 1); }); if (!ST || i === (N * 0.6 | 0) || (FILM !== 'flock' && i % 24 === 0)) await shoot(i, ST ? `s_${String(out.length).padStart(2, '0')}_${name}${FILM !== 'flock' ? String(i).padStart(3, '0') : ''}.jpg` : `f${String(n).padStart(4, '0')}.jpg`); n++; }
  if (!bird) { await p.evaluate(() => { for (const q of window.__S.on) { q.root.visible = false; if (q.blob) q.blob.visible = false; } }); await shoot(N, 'empty.jpg'); }
  out.push([name, a, n]); console.log(name, a, n); }
fs.writeFileSync(OUT + '/shots.json', JSON.stringify(out)); await b.close();

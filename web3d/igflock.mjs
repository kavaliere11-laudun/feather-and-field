// The flock teaser again, slower and finer (30 Dec 2026, Audrey: "anything we can do to improve the quality of the videos? teaser-1-flock goes too fast"):
// igstage.mjs's set with a farm behind (coop, fence, hay, apple tree) drawn once for each shot, out of focus, on a card; softer light, less glow on
// the white birds, drawn at 4x and halved down for the feathers, and each bird does something. ./withserver.sh node igflock.mjs OUT (STILLS=1, ONLY=, DSF=)
// Instagram's teasers (28 Dec 2026, Audrey: "there is lost green space at the top, and some clipping … teasing videos for the start"): a little film
// set over the welcome scene's ground: a real sky, hills, trees far off, and one bird at a time in the middle, nothing over her.
// ./withserver.sh node igstage.mjs OUT flock|cloud|hug   (STILLS=1: the middle of each shot; ONLY=names; DSF). Prints shots.json for igcut.py
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; const OUT = process.argv[2], FILM = process.argv[3] || 'flock'; fs.mkdirSync(OUT, { recursive: true });
const ST = !!process.env.STILLS, FPS = 30, W = 360, H = 640, DSF = +(process.env.DSF || 4), ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
// a shot: name, bird [breed, kind, colour, yaw], pose (over t seconds), camera [at y, dist, el, az], frames
const wob = 'A.lookTilt = 0.12 * Math.sin(t * 2.6); A.lookYaw = 0.22 * Math.sin(t * 1.7);';
const B = 42;      // (frames a breed: three beats of the ukulele, 130 a minute)
const E = 'const seg = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))), sm = u => u * u * (3 - 2 * u), hump = (a, b) => Math.sin(seg(a, b) * Math.PI); ';
const FILMS = {
  flock: [
    ['meet', 'group', '', [0.5, 4.75, 7, 0], 56],      // (all together first: the same hen under two signs looked like a bug)
    ['rir', ['rir', 'hen', null, 0.5], 'A.cluck = t < 1.6 ? 1 : 0; A.lookYaw = -0.35 * sm(seg(0.2, 0.7)) + 0.35 * sm(seg(1.8, 2.3)) - 0.4 * sm(seg(3.4, 3.8)); A.lookTilt = 0.28 * hump(0.5, 1.8) - 0.25 * hump(3.5, 4.9); A.peck = Math.max(hump(2.2, 2.75), hump(2.8, 3.35)); A.wag = hump(0.9, 1.6);', [0.4, 1.95, 6, 0], 140],
    ['orp', ['orp', 'hen', null, -0.45], 'A.ruffle = hump(0.45, 1.5); A.wag = hump(1.5, 2.2); A.lookYaw = 0.35 * sm(seg(0.1, 0.5)); A.lookTilt = 0.3 * hump(1.5, 3);', [0.42, 2.0, 6, 0], 84],
    ['pol', ['pol', 'hen', null, -0.5], 'A.lookTilt = 0.38 * Math.sin(t * 7) * hump(0.3, 1.7); A.lookYaw = 0.3 * sm(seg(1.5, 1.9)); A.hopT = t > 1.75 && t < 2.3 ? (t - 1.75) / 0.55 : -1;', [0.44, 2.05, 5, 0], 84],
    ['bra', ['bra', 'rooster', null, 0.25], 'A.proud = 0.9; A.lookYaw = 0.4 * Math.sin(t * 1.5); A.lookTilt = 0.3 * hump(1.3, 2.9); A.ruffle = 0.7 * hump(0.5, 1.2);', [0.62, 2.85, 4, 0], 84],
    ['sil', ['sil', 'hen', 'white', 0.4], 'A.lookYaw = -0.3 * sm(seg(0.1, 0.5)); A.lookTilt = 0.32 * hump(0.4, 1.5) - 0.3 * hump(1.6, 3); A.hopT = t > 1.45 && t < 2.0 ? (t - 1.45) / 0.55 : -1;', [0.36, 1.75, 6, 0], 84],
    ['pea', ['pea', 'rooster', null, 0.05], 'A.fan = sm(seg(0.25, 1.35)); A.proud = 1; A.ruffle = 0.35 * hump(1.8, 2.8); A.lookYaw = 0.3 * Math.sin(t * 1.3);', [1.12, 7.4, 5, 0], 112],
    ['more', null, '', [0.55, 4.0, 6, 0], 104],
  ] };
const MEET = [['bra', 'rooster', null, 0.0, -0.95, 0.1], ['rir', 'hen', null, -0.56, -0.3, 0.4], ['orp', 'hen', null, 0.54, -0.4, -0.45], ['pol', 'hen', null, -0.2, 0.42, -0.12], ['sil', 'hen', 'white', 0.36, 0.36, -0.3]];
const MORE = [['coc', 'hen', null, -0.4, -0.2, 0.6], ['sil', 'hen', 'black', 0.02, 0.35, -0.3], ['mar', 'hen', null, 0.42, -0.2, -0.6]];      // (dark shapes in the cut: igcut.py)
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: DSF }); p.on('console', m => { if (m.text().startsWith('SET')) console.log(m.text()); }); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n')[1])); p.setDefaultTimeout(300000);
await p.route(/\.js(\?|$)/, async r => { const a = await r.fetch(); let t = await a.text(); const n = t.length; t = t.replace(/glow: ?\[0?\.66, ?0?\.8, ?8\], ?vig: ?0?\.35/, 'glow:[0.84,0.35,8],vig:0.16'); if (t.length !== n || t.includes('glow:[0.84')) console.log('light set'); await r.fulfill({ response: a, body: t }); });
await p.goto(`http://localhost:${process.env.PORT}/index.html?q=0&intro=${FILM === 'hug' ? 8 : 7}&coops=0&time=10:30&sun=${process.env.SUN || 4.1}&hemi=${process.env.HEMI || 3.7}`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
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
  const n0 = it.g.children.length; it.prop('tree_b', 7.4, -20, 70, 1); it.prop('tree_a', -7.5, -19, 0, 1);
  if (HUG) for (const q of it.plot.birds) if (q.kind !== 'chick' && Math.hypot(q.root.position.x - 0.55, q.root.position.z + 0.2) > 0.5) { q.root.visible = false; if (q.blob) q.blob.visible = false; }      // (nobody half in the picture)
  const N1 = it.g.children.length;
  const has = []; for (const [n, x, z, r, sc] of [['rustic_rir', 1.75, -9.6, -28, 1.0], ['hay_stack', -1.95, -7.6, 20, 0.75], ['round_bale', -1.05, -6.9, 60, 0.6], ['tree_apple', -3.9, -15.5, 0, 1.1], ['flower_pots', 0.55, -7.3, 10, 0.8], ['windmill', -3.4, -30, 20, 0.62], ['tree_a', 5.2, -15, 0, 1], ['bush_a', 3.2, -7.6, 0, 0.8]]) has.push(n + (it.prop(n, x, z, r, sc) ? '' : ' missing'));
  for (let i = -4; i <= 4; i++) has.push(it.prop('picket_fence', i * 1.95, -12.4, 0, 1) ? 'f' : 'no fence');
  it.dress(220, { x0: -4.5, x1: 4.5, z0: -8, z1: -1.0, seed: 9, flowers: 0.6 }); S.back = it.g.children.slice(n0 - 0).filter(o => o !== S.g);
  const N2 = it.g.children.length; it.dress(120, { x0: -2.6, x1: 2.6, z0: -2.6, z1: 0.7, clear: [[-0.62, -0.75, 0.75, 0.45]], seed: 5, flowers: 0.65 }); it.dress(46, { x0: -1.9, x1: 1.9, z0: 0.3, z1: 1.9, clear: [[-0.36, 0.2, 0.36, 2]], seed: 4, flowers: 0.6 }); S.front = it.g.children.slice(N2);
  // a soft light from behind for the edges of the dark birds
  const rim = new T.DirectionalLight('#ffe9c4', 1.1), tg = new T.Object3D(); rim.position.set(-3, 3.2, -4); tg.position.set(0, 0.4, 0); S.g.add(rim, tg); rim.target = tg;
  console.log('SET ' + has.join(' '));
  S.pose = {}; S.t = 0; S.add = (key, [breed, kind, colour, yaw], x = 0, z = 0) => { const q = it.bird(breed, kind, colour, x, z, yaw, A => { const fn = S.birds[key] && S.pose[key]; if (fn) fn(A, S.t, S.birds[key]); }); it.ctx.allBirds.push(q); for (const m of [q.rig && q.rig.mesh, q.rig && q.rig.lo]) if (m) m.castShadow = true; q.root.traverse(o => { if (o.isMesh || o.isSkinnedMesh) o.castShadow = true; }); S.birds[key] = q; q.root.visible = false; return q; }; }, [DSF, FILM === 'hug']);
const SH = FILMS[FILM].filter(s => !ONLY.length || ONLY.includes(s[0])); let n = 0; const out = [];
for (const [name, bird, pose, cam, N] of SH) {
  await p.evaluate(([name, bird, pose, MORE, E, MEET]) => { const S = window.__S, f = window.__farm; f.wind(name === 'more' ? 0 : 3); for (const q of Object.values(S.birds)) { q.root.visible = false; if (q.blob) q.blob.visible = false; } S.t = 0; S.on = [];
    if (bird === 'scene') { /* everyone as they stand */ } else if (bird === 'group') MEET.forEach((m, i) => { S.pose['g' + i] = (A, t) => { const h = (a, b) => Math.sin(Math.max(0, Math.min(1, (t - a) / (b - a))) * Math.PI); A.lookTilt = 0.22 * Math.sin(t * 3 + i * 1.7); A.lookYaw = 0.25 * Math.sin(t * 1.9 + i * 2.1); if (i === 0) A.proud = 0.8; if (i === 2) A.ruffle = h(0.3, 1.2); if (i === 1) A.cluck = 1; if (i === 4) A.hopT = t > 0.5 && t < 1.05 ? (t - 0.5) / 0.55 : -1; if (i === 3) A.wag = h(0.8, 1.6); }; S.on.push(S.birds['g' + i] || S.add('g' + i, [m[0], m[1], m[2], m[5]], m[3], m[4])); });
    else if (bird) { S.pose[name] = new Function('A', 't', 'b', E + (pose || '')); S.on.push(S.birds[name] || S.add(name, bird)); } else MORE.forEach((m, i) => { S.pose['m' + i] = (A, t) => { A.lookTilt = 0.18 * Math.sin(t * 2.4 + i * 2); A.lookYaw = 0.25 * Math.sin(t * 1.6 + i); }; S.on.push(S.birds['m' + i] || S.add('m' + i, [m[0], m[1], m[2], m[5]], m[3], m[4])); });
    for (const q of S.on) { q.root.visible = true; if (q.blob) q.blob.visible = true; } for (let i = 0; i < 6; i++) f.step(1 / 30, 1); S.t = 0; }, [name, bird, pose, MORE, E, MEET]);
  if (process.env.CARD !== '0') { const [y, dist, el] = cam, az = await p.evaluate(() => window.__farm.intro().cam.az) || 0, WIDE = 34;
    await p.evaluate(() => { const S = window.__S; if (S.card) S.card.visible = false; for (const o of S.back) o.visible = true; for (const o of S.front) o.visible = false; S.hid = S.on.filter(q => q.root.visible); for (const q of S.on) { q.root.visible = false; if (q.blob) q.blob.visible = false; } });
    await p.evaluate(([y, dist, el, az, a, f]) => window.__farm.posterShot({ at: [0, y, 0], dist, el, az, fov: f, aspect: a, shadowReach: 11 }), [y, dist, el, az, W / H, WIDE]); const shot = (await p.screenshot({ type: 'png' })).toString('base64');
    await p.evaluate(async ([src, y, dist, el, az, f, asp]) => { const S = window.__S, T = window.__farm.THREE, it = window.__farm.intro(), im = new Image(); im.src = 'data:image/png;base64,' + src; await im.decode();
      const w = im.width, h = im.height, D = dist + 2.9, k = w / 1080, mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
      // where the ground meets the card (down the picture, 0 to 1): sharp there, more and more out of focus above
      const DG = Math.PI / 180, cy = y + dist * Math.sin(el * DG), hh = 2 * D * Math.tan(f / 2 * DG), mid = cy - D * Math.sin(el * DG), seam = 0.5 + mid / (hh * Math.cos(el * DG));
      const [out, o] = mk(); o.drawImage(im, 0, 0); for (const [r, up0, up1] of [[2.5, 0.0, 0.03], [6, 0.03, 0.09], [9, 0.08, 0.18]]) { const [c, x] = mk(); x.filter = `blur(${r * k}px)`; x.drawImage(im, -r * 3 * k, -r * 3 * k, w + r * 6 * k, h + r * 6 * k); x.filter = 'none'; x.globalCompositeOperation = 'destination-in'; const g = x.createLinearGradient(0, (seam - up0) * h, 0, (seam - up1) * h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, w, h); o.drawImage(c, 0, 0); }
      o.globalCompositeOperation = 'destination-in'; const g = o.createLinearGradient(0, (seam + 0.002) * h, 0, (seam - 0.03) * h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); o.fillStyle = g; o.fillRect(0, 0, w, h);
      const tx = new T.CanvasTexture(out); tx.colorSpace = T.SRGBColorSpace; tx.minFilter = T.LinearFilter; tx.generateMipmaps = false;
      if (!S.card) { S.card = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, fog: false, toneMapped: false, depthWrite: false })); S.card.frustumCulled = false; S.card.renderOrder = -5; window.__farm.scene ? 0 : 0; it.g.add(S.card); }
      if (S.card.material.map) S.card.material.map.dispose(); S.card.material.map = tx; S.card.material.needsUpdate = true;
      it.g.updateMatrixWorld(true); const wt = it.g.localToWorld(new T.Vector3(0, y, 0)), dir = new T.Vector3(0, Math.sin(el * DG), Math.cos(el * DG)).applyAxisAngle(new T.Vector3(0, 1, 0), 45 * DG + az * DG), cp = wt.clone().addScaledVector(dir, dist), pos = cp.clone().addScaledVector(dir, -D);
      const sc = it.g.getWorldScale(new T.Vector3()).x; it.g.worldToLocal(S.card.position.copy(pos)); const cam = new T.PerspectiveCamera(); cam.position.copy(cp); cam.lookAt(wt); S.card.quaternion.copy(it.g.getWorldQuaternion(new T.Quaternion()).invert().multiply(cam.quaternion)); S.card.scale.set(hh * asp / sc, hh / sc, 1);
      S.card.visible = true; for (const o2 of S.back) o2.visible = false; for (const o2 of S.front) o2.visible = true; for (const q of S.hid) { q.root.visible = true; if (q.blob) q.blob.visible = true; } }, [shot, y, dist, el, az, WIDE, W / H]); }
  const a = n, shoot = async (i, ext) => { let [y, dist, el, az] = cam; const u = i / N, push = 1.03 - 0.08 * (u * u * (3 - 2 * u)); if (FILM === 'hug') { const e = u * u * (3 - 2 * u); y = 1.02 + 0.18 * e; dist = 5.6 - 2.2 * e; await p.evaluate(x => { window.__X = x; }, 0.42 + 0.1 * e); } await p.evaluate(([y, dist, el, az, a]) => window.__farm.posterShot({ at: [window.__X || 0, y, 0], dist, el, az, fov: 30, aspect: a, shadowReach: 3.2 }), [y, dist * Math.max(0.42, push), el, (await p.evaluate(() => window.__farm.intro().cam.az)) || az, W / H]); await p.screenshot({ path: `${OUT}/${ext}`, type: 'jpeg', quality: 95 }); };
  for (let i = 0; i < N; i++) { await p.evaluate(() => { window.__S.t += 1 / 30; window.__farm.step(1 / 30, 1); }); if (!ST || (process.env.AT ? process.env.AT.split(',').some(q => i === (N * +q | 0)) : i === (N * 0.6 | 0)) || (FILM !== 'flock' && i % 24 === 0)) await shoot(i, ST ? `s_${String(out.length).padStart(2, '0')}_${name}_${String(i).padStart(3, '0')}.jpg` : `f${String(n).padStart(4, '0')}.jpg`); n++; }
  if (!bird) { await p.evaluate(() => { for (const q of window.__S.on) { q.root.visible = false; if (q.blob) q.blob.visible = false; } }); await shoot(N, 'empty.jpg'); }
  out.push([name, a, n]); console.log(name, a, n); }
fs.writeFileSync(OUT + '/shots.json', JSON.stringify(out)); await b.close();

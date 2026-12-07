// (temporary) The Sunday fête day, as a picture for Audrey: the show field dressed for the fête, a hen race in four lanes
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/fetemock'; fs.mkdirSync(OUT, { recursive: true });
const W = 874, H = 402;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-10-26T10:00:00Z').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (an endless one) */ } }); }, s);
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.tap('.gsheet .gbtn');
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
await p.waitForTimeout(2500); await run(0.5);
await p.evaluate(() => { const g = window.__farm.game(), s = g.openShows()[0], x = g.showBirds(s)[0]; g.enterShow(s.id, x.b.id); const b = g.bird(x.b.id); b.exp = Math.max(b.exp, 300); b.trust = 15; g.save(); });
await p.evaluate(() => { window.__T += 21.2 * 3600e3; sessionStorage.setItem('__T', window.__T); }); await run(2);
await run(0.3); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click()); await p.waitForTimeout(2500); await run(1.5);
await run(14);      // (the farmer's put her in her pen, the judge at the pens)
const info = await p.evaluate(() => {
  const f = window.__farm, T = f.THREE, S = f.showDay(); if (!S) return { none: true };
  const G = S.G, g = G.group, mats = {};
  const M = (c) => mats[c] || (mats[c] = new T.MeshLambertMaterial({ color: c }));
  const box = (w, h, d, c, x, y, z, ry = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const cyl = (r, h, c, x, y, z) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 12), M(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  // the race track in front of the pens: four lanes, chalk lines, a start of straw bales, a finish post either side with a red ribbon across
  const Z0 = 2.55, LW = 0.46, X0 = -3.0, X1 = 3.0;
  for (let i = 0; i <= 4; i++) box(X1 - X0, 0.012, 0.035, '#f6f3ea', 0, 0.01, Z0 + i * LW);
  box(0.05, 0.012, LW * 4, '#f6f3ea', X0, 0.01, Z0 + LW * 2); box(0.05, 0.012, LW * 4, '#f6f3ea', X1, 0.01, Z0 + LW * 2);
  box(0.02, 0.07, LW * 4 + 0.24, '#d9473a', X1, 0.82, Z0 + LW * 2);
  for (let i = 0; i < 3; i++) { box(0.3, 0.26, 0.56, '#d8b55f', X0 - 0.28, 0.13, Z0 + 0.33 + i * 0.6); for (const dz of [-0.14, 0.14]) box(0.31, 0.27, 0.015, '#b0843e', X0 - 0.28, 0.13, Z0 + 0.33 + i * 0.6 + dz); }
  G.sign('Sunday fête', 'Bramley Cross');
  // the fête's bunting on the green (the keepsake's own model), either side of the track
  const out = [];
  // (the fête's bunting along the far side of the track, on ribboned posts; the finish: a post either side, a red ribbon across)
  const ZA = Z0 - 0.3, PH = 1.5, cols = ['#d9473a', '#f2c230', '#4f97d6', '#5fae58', '#ee8fb4', '#f7f3ea', '#f08a3a'];
  const post = (x, z) => { cyl(0.035, PH, '#f4f0e6', x, PH / 2, z); cyl(0.055, 0.06, '#e2b13c', x, PH + 0.04, z); for (let k = 0; k < 9; k++) box(0.075, 0.03, 0.075, k % 2 ? '#3f7fc4' : '#d9473a', x, 0.18 + k * 0.15, z, k * 0.7); };
  const XS = [X0 - 0.1, (X0 + X1) / 2, X1]; for (const x of XS) post(x, ZA);
  post(X1, Z0 + LW * 4 + 0.25); box(0.02, 0.06, LW * 4 + 0.5, '#d9473a', X1, 0.78, Z0 + LW * 2);
  let fk = 0;
  for (let s = 0; s < 2; s++) {
    const xa = XS[s], xb = XS[s + 1], sag = 0.28, at = u => [xa + (xb - xa) * u, PH - 0.05 - sag * 4 * u * (1 - u), ZA];
    for (let k = 0; k < 24; k++) { const a = at(k / 24), c2 = at((k + 1) / 24); const m = new T.Mesh(new T.BoxGeometry(Math.hypot(c2[0] - a[0], c2[1] - a[1]), 0.012, 0.012), M('#cdbb98')); m.position.set((a[0] + c2[0]) / 2, (a[1] + c2[1]) / 2, ZA); m.rotation.z = Math.atan2(c2[1] - a[1], c2[0] - a[0]); g.add(m); }
    const n = 11;
    for (let k = 0; k < n; k++) { const u0 = (k + 0.5) / n, A = at(u0 - 0.42 / n), B = at(u0 + 0.42 / n), tip = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 0.2, ZA + 0.01];
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([...A, ...B, ...tip], 3)); geo.computeVertexNormals();
      const fl = new T.Mesh(geo, new T.MeshLambertMaterial({ color: cols[(fk++) % cols.length], side: T.DoubleSide })); fl.castShadow = true; g.add(fl); }
  }
  out.push('finish');
  // the runners: hers in the lead (lane 2), three of the village's behind, all running for the finish
  const runners = [['rir', null, 1.35, 1], ['orp', null, 0.55, 0], ['sil', 'white', 0.95, 2], ['leg', null, -0.1, 3]];
  for (const [breed, col, x, lane] of runners) {
    const bird = S.ctx.newBird(S.plot, breed, 'hen', col, [x, 0, Z0 + LW * (lane + 0.5)], Math.PI / 2, Math.random); bird.stay = true; S.plot.birds.push(bird); out.push(breed);
  }
  // the farmer at the finish, cheering her on
  S.update = () => {};      // (the judging stopped where it is: the picture)
  if (S.farmer && S.farmer.root) { S.farmer.root.position.set(X1 + 0.7, 0, Z0 + LW * 1.6); S.farmer.root.rotation.y = -Math.PI / 2; }
  // (the trees in front of the track put aside for the picture, as show day does for the tent)
  const tc = G.world(0, 0, Z0 + 1.0), cam = f.camera ? f.camera.position : null, V = new T.Vector3(), Mx = new T.Matrix4(), far = new T.Matrix4().makeTranslation(0, -500, 0);
  f.scene.traverse(o => { if (!o.isInstancedMesh || !o.geometry) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < 0.45) return;
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, Mx); V.setFromMatrixPosition(Mx).applyMatrix4(o.matrixWorld); const lx = G.group.worldToLocal(V.clone()); if (lx.z > Z0 - 0.6 && lx.z < Z0 + 9 && Math.abs(lx.x) < 7.5) { o.setMatrixAt(i, far); o.instanceMatrix.needsUpdate = true; } } });
  const c = G.world(0.3, 0, Z0 + 0.55); f.focus(c.x, c.z, 2.7); for (let i = 0; i < 12; i++) f.step(1 / 30, 1); f.draw();
  return { out, at: [c.x, c.z] };
});
console.log(JSON.stringify(info));
await p.evaluate(() => { document.querySelectorAll('.gskip, #hint').forEach(e => e.style.display = 'none'); });
await p.waitForTimeout(800); await p.screenshot({ path: `${OUT}/scene.png` });
// the fête's card, drawn in the game's own card (what she'd do there)
await p.evaluate(() => {
  const u = window.__farm.gameUI(), b = u.open('fetemock', '🎪 The fête is on!');
  const E = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; };
  b.append(E('p', 'gtext gfete-sub', 'On the show field, till 6 pm.'));
  const tiles = E('div', 'gbk-tiles');
  const tile = (emoji, title, line, btn) => { const c = E('div', 'gbk-tile'); const e = E('div', null, emoji); e.style.fontSize = '44px'; c.append(e, E('p', 'gbk-tn', title), E('p', 'gnote gbk-tb', line)); const go = E('button', 'gbtn gsmallbtn', btn); go.type = 'button'; c.append(go); return c; };
  tiles.append(tile('🏁', 'Hen race', 'Tap to cheer her on!', 'Pick a runner'), tile('🏆', 'Best in show', 'Judged at 4 pm', 'Enter Clementine'));
  b.append(tiles);
});
await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/card.png` });
console.log('errs', errs.slice(0, 3)); await b.close();

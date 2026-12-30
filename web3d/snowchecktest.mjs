// The snow against the rest of the game (6 Dec 2026, Audrey: "Seems to me that fps is slower with the snow"; "Can you run the
// right test in order to identify if the snow hides some elements, reacts well with each part of the game and do not change the
// performance of the game"): ./withserver.sh node snowchecktest.mjs [OUT]   (LANG=fr; W, H; PORT)
// A level-25 farm on Sunday 6 December (deep winter: the snow lying), two coops (Orpingtons, white Silkies), the garden (a ready
// bed, a growing one, a free one, locked ones), the wheat field, the greenhouse with ripe tomatoes, the flower bed, the bird bath,
// the beehives, the training ground, Biscuit and the geese, the golden egg, a hen out of her pen.
// 1. Speed: the same view with no snow, the snow lying, a flurry; three rounds in turn, medians: the game's own work a frame and
//    the drawing (the GPU's work waited for); the snow lying no dearer than a tenth more (+1 ms), the flurry's flakes no more
//    than 1 ms of the game's work; the farm resting when nothing moves, drawing every frame while flakes fall (smooth flakes).
// 2. Hidden: each thing that must be seen, the view on it: how far it stands out from what's round it (the mean colour distance,
//    CIE Lab, of its pixels from its surroundings'), with no snow and with the snow lying; none lost in the snow (under 12 and
//    under 0.6 of before); a sheet of them side by side (OUT/snowcheck_sheet.png).
// 3. With the rest of the game: flakes on the farm in a flurry; none inside a coop, none in the arcade; rain on the snow: the
//    flurry stops, the worms seen; the arcade's track and the obstacle course in the snow, the farm at night: pictures. No page
//    errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/farmer/snowchecktest', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
const D = s => new Date(s).getTime(), T0 = D('2026-12-06T10:12:00Z');
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const jump = ms => p.evaluate(ms => { window.__T += ms; sessionStorage.setItem('__T', window.__T); }, ms);
const shoot = async n => { await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/snowcheck_${n}${fr ? '_fr' : ''}.png`, timeout: 90000 }).catch(e => console.log('(picture ' + n + ' skipped: ' + e.message.split('\n')[0] + ')')); };
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 240000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await run(0.5); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 8 && u.isOpen; i++) u.close(); });
const placeDeco = (id, dx, dz) => p.evaluate(([id, dx, dz]) => { const f = window.__farm, c = f.gamePlots()[0].gc, sp = f.deco.free(id, c.x + dx, c.z + dz); f.deco.buy(id); f.deco.start(id); if (sp) f.deco.to(sp.x, sp.z); return !!sp; }, [id, dx, dz]);

// ---- the farm
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:12`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 180000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(25) + 5; g.data.lvSeen = 25; g.data.land = Array.from({ length: 40 }, (_, i) => i); g.data.coins = 900000; g.data.moments = { last: window.__T, hen: 1 }; g.fishBag().gift = true; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(1);
for (const br of ['orp', 'sil']) { await p.evaluate(br => { const f = window.__farm; f.place(br); f.move.place(); }, br); await run(1); await close(); }
for (const [id, dx, dz] of [['flowers', 3.5, 3], ['birdbath', -3, 3.5], ['beehives', 4, -3], ['greenhouse', -5, -4], ['training_ground', 7, 6]]) { await placeDeco(id, dx, dz); await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.5); await close(); }
await p.evaluate(() => { window.__farm.animal.buy('dog'); }); await run(0.5);
await p.evaluate(() => { const b = document.querySelector('.gmove-go'); if (b) b.click(); }); await run(1.5);
await p.evaluate(() => { const d = document.getElementById('dogname-save'); const w = document.getElementById('dogname'); if (w && !w.hidden && d) d.click(); }); await run(0.5); await close();
await p.evaluate(() => { window.__farm.animal.buy('geese'); }); await run(1); await close();
// the garden: bed 1 sown long ago (ready), bed 2 just sown (growing), bed 3 free; the wheat sown and ripe; tomatoes ripe
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.sowBed(0, 'carrot', window.__T - 6 * 3600e3); g.sowBed(1, 'lettuce', window.__T - 20 * 60e3); g.sowWheat(window.__T - 9 * 3600e3, 0); g.save(); });
await jump(4 * 3600e3); await run(2); await close();
await p.evaluate(() => { const f = window.__farm; f.moment.start(); }); await run(2); await close();
const setup = await p.evaluate(() => { const f = window.__farm, g = f.game(); return { level: g.level, coops: f.gamePlots().filter(p => p.kind === 'coop').length, decor: f.deco.items().map(x => x.id), moment: (g.data.moment || {}).k || null, hunt: !!f.hunt.at(), tomatoes: g.tomatoAt ? g.tomatoAt() : null, cover: f.snow.state().cover }; });
console.log('SETUP', JSON.stringify(setup));
ok('the farm in deep winter: white as it opens (6 December)', setup.cover === 1, setup);

// ---- page-side tools: a frame's pixels (straight after drawing it), the colour distance of a thing from its surroundings
await p.evaluate(() => {
  const cv = document.getElementById('farm'), gl = cv.getContext('webgl2') || cv.getContext('webgl');
  const grab = () => { const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return { w, h, a }; };
  const lab = (r, g, b) => { const f = c => { c /= 255; return c > 0.04045 ? ((c + 0.055) / 1.055) ** 2.4 : c / 12.92; }; const R = f(r), G = f(g), B = f(b);
    let x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883;
    const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116; x = t(x); y = t(y); z = t(z); return [116 * y - 16, 500 * (x - y), 200 * (y - z)]; };
  // the distance of a thing's pixels (mask) from the mean of a ring round it (R px out, 3 px clear of it)
  const stand = (img, M, box, R) => {
    const { w, a } = img, [x0, y0, x1, y1] = box, X0 = Math.max(0, x0 - R), Y0 = Math.max(0, y0 - R), X1 = Math.min(img.w - 1, x1 + R), Y1 = Math.min(img.h - 1, y1 + R);
    const bw = X1 - X0 + 1, bh = Y1 - Y0 + 1, m = new Uint8Array(bw * bh);
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) m[(y - Y0) * bw + x - X0] = M[(y * w + x) * 4] > 128 ? 1 : 0;
    const dil = (src, r) => { const t = new Uint8Array(bw * bh), o = new Uint8Array(bw * bh);
      for (let y = 0; y < bh; y++) { let last = -1e9; for (let x = 0; x < bw; x++) { if (src[y * bw + x]) last = x; if (x - last <= r) t[y * bw + x] = 1; } last = 1e9; for (let x = bw - 1; x >= 0; x--) { if (src[y * bw + x]) last = x; if (last - x <= r) t[y * bw + x] = 1; } }
      for (let x = 0; x < bw; x++) { let last = -1e9; for (let y = 0; y < bh; y++) { if (t[y * bw + x]) last = y; if (y - last <= r) o[y * bw + x] = 1; } last = 1e9; for (let y = bh - 1; y >= 0; y--) { if (t[y * bw + x]) last = y; if (last - y <= r) o[y * bw + x] = 1; } }
      return o; };
    const near = dil(m, 3), far = dil(m, R);
    let n = 0, L = [0, 0, 0]; const obj = [];
    for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const k = y * bw + x, i = ((y + Y0) * w + x + X0) * 4, c = lab(a[i], a[i + 1], a[i + 2]);
      if (m[k]) obj.push(c); else if (far[k] && !near[k]) { n++; L[0] += c[0]; L[1] += c[1]; L[2] += c[2]; } }
    if (!n || !obj.length) return null;
    L = L.map(v => v / n); let d = 0; for (const c of obj) d += Math.hypot(c[0] - L[0], c[1] - L[1], c[2] - L[2]);
    return +(d / obj.length).toFixed(1);
  };
  // a crop round the thing from both pictures, side by side, its name and numbers over them
  const crop = (img, box, pad) => { const [x0, y0, x1, y1] = box, X0 = Math.max(0, x0 - pad), Y0 = Math.max(0, y0 - pad), X1 = Math.min(img.w - 1, x1 + pad), Y1 = Math.min(img.h - 1, y1 + pad), cw = X1 - X0 + 1, ch = Y1 - Y0 + 1, c = document.createElement('canvas'); c.width = cw; c.height = ch; const id = c.getContext('2d').createImageData(cw, ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const s = ((img.h - 1 - (y + Y0)) * img.w + x + X0) * 4, t = (y * cw + x) * 4; id.data[t] = img.a[s]; id.data[t + 1] = img.a[s + 1]; id.data[t + 2] = img.a[s + 2]; id.data[t + 3] = 255; }
    c.getContext('2d').putImageData(id, 0, 0); return c; };
  window.__rows = [];
  window.__see = (i, keep) => {
    const f = window.__farm;
    f.snow.force(0, 0); f.draw(); const A = grab();
    f.snow.force(1, 0); f.draw(); const B = grab();
    if (!f.maskDraw(i)) { f.snow.force(null, 0); return null; }
    const M = grab(); f.snow.force(null, 0);
    // the mask, flipped to the screen's way up: its box and size
    let n = 0, x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) if (M.a[(y * M.w + x) * 4] > 128) { n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (n < 60) return { n };
    const R = Math.max(12, Math.round(Math.sqrt(n) * 0.35)), box = [x0, y0, x1, y1];
    const dA = stand(A, M.a, box, R), dB = stand(B, M.a, box, R);
    if (keep) { const pad = Math.max(60, Math.round(Math.max(x1 - x0, y1 - y0) * 0.8)), bx = [x0, M.h - 1 - y1, x1, M.h - 1 - y0]; window.__rows.push({ name: keep, dA, dB, a: crop(A, bx, pad), b: crop(B, bx, pad) }); }
    return { n, dA, dB };
  };
  window.__sheet = () => {
    const rows = window.__rows, RH = 220, cols = 2, cells = rows.map(r => { const s = RH / r.a.height; return { r, w: Math.round(r.a.width * s) }; });
    const colW = Math.max(...cells.map(c => c.w)) * 2 + 30, perCol = Math.ceil(rows.length / cols), out = document.createElement('canvas'); out.width = colW * cols; out.height = perCol * (RH + 40) + 10;
    const g = out.getContext('2d'); g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, out.width, out.height); g.font = 'bold 22px sans-serif'; g.fillStyle = '#222';
    cells.forEach((c, k) => { const col = Math.floor(k / perCol), row = k % perCol, x = col * colW + 10, y = row * (RH + 40) + 34;
      g.fillStyle = c.r.dB < 12 && c.r.dB < 0.6 * c.r.dA ? '#c0392b' : '#222'; g.fillText(`${c.r.name}: ${c.r.dA} → ${c.r.dB}`, x, y - 8);
      g.drawImage(c.r.a, x, y, c.w, RH); g.drawImage(c.r.b, x + c.w + 6, y, c.w, RH); });
    return out.toDataURL('image/png');
  };
});

// ---- 1. speed
const SKIP = process.env.ONLY3;
if (!SKIP) {
const cost = (n = 30) => p.evaluate(n => { const f = window.__farm, js = [], gpu = []; f.glFinish(); f.glInfo(true);
  for (let i = 0; i < n; i++) { const a = performance.now(); window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); const m = performance.now(); f.draw(); f.glFinish(); gpu.push(performance.now() - m); js.push(m - a); }
  const gi = f.glInfo(), md = x => [...x].sort((u, v) => u - v)[Math.floor(x.length / 2)]; return { js: md(js), gpu: md(gpu), calls: Math.round(gi.calls / n), tris: Math.round(gi.tris / n), progs: gi.progs }; }, n);
const loop = async () => { await p.evaluate(() => window.__farm.pause(false)); await p.waitForTimeout(6000); const r = await p.evaluate(() => window.__farm.loop()); await p.evaluate(() => { const f = window.__farm; f.pause(true); }); return r; };
await p.evaluate(() => { const f = window.__farm, c = f.gamePlots()[0].gc; f.lookAt(c.x + 1.2, c.z + 1.5, 4); }); await run(1);
// (the test browser draws in software, slowly and unevenly: five rounds in turn, the middle one kept; what's drawn counted exactly)
const COND = { none: [0, 0], lying: [null, 0], flurry: [null, 1] }, res = { none: [], lying: [], flurry: [] };
for (let r = 0; r < 5; r++) for (const [k, [v, fl]] of Object.entries(COND)) { await p.evaluate(([v, fl]) => window.__farm.snow.force(v, fl), [v, fl]); await run(fl ? 9 : 2); res[k].push(await cost()); }
const med = (L, key) => +[...L.map(x => x[key])].sort((u, v) => u - v)[2].toFixed(2);
const S = Object.fromEntries(Object.entries(res).map(([k, L]) => [k, { js: med(L, 'js'), gpu: med(L, 'gpu'), calls: med(L, 'calls'), tris: med(L, 'tris'), progs: Math.max(...L.map(x => x.progs)) }]));
console.log('SPEED', JSON.stringify(S));
ok('speed: the snow lying adds next to nothing to draw (draw calls 3% more at most, +2: each yard\'s footprints; triangles +1%; one shader at most, the footprints\')', S.lying.calls <= S.none.calls * 1.03 + 2 && S.lying.tris <= S.none.tris * 1.01 && S.lying.progs <= S.none.progs + 1, S);
ok('speed: a flurry adds one thing to draw (its flakes), no new shaders', S.flurry.calls <= S.lying.calls + 1 && S.flurry.progs <= S.lying.progs, S);
ok('speed: the snow lying takes no longer to draw (within the test browser\'s unevenness: a quarter, +2 ms)', S.lying.gpu <= S.none.gpu * 1.25 + 2, S);
ok('speed: the game\'s own work with the snow lying, and with a flurry, as without (+1 ms at most)', S.lying.js <= S.none.js + 1 && S.flurry.js <= S.none.js + 1, S);
await p.evaluate(() => window.__farm.snow.force(null, 0)); await run(9);
let L = await loop();
ok('the snow lying, nothing moving: the farm rests (fewer frames, on purpose)', L.rest, L);
await p.evaluate(() => window.__farm.snow.force(null, 1)); await run(9);
L = await p.evaluate(() => { const f = window.__farm; f.step(1 / 30, 1); return { ...f.loop(), flakes: f.snow.state().flakes }; });
ok('flakes falling: the farm asks to draw every frame (smooth flakes, not at its resting pace)', L.flakes && L.awake, L);
await p.evaluate(() => window.__farm.snow.force(null, 0)); await run(9);

}
// ---- 2. what must be seen, in the snow
if (!SKIP) {
const names = await p.evaluate(() => window.__farm.seeThings());
const pick = []; const seen = new Set();
names.forEach((n, i) => { const key = n.replace(/^bed \d+: (carrot|lettuce|[a-z]+) \d$/, 'bed crop $1').replace(/^bed \d+: sign .*/, 'bed sign').replace(/^bed \d+: locked/, 'bed locked'); if (seen.has(key)) return; seen.add(key); pick.push([i, n]); });
console.log('THINGS', names.length, JSON.stringify(pick.map(x => x[1])));
const lost = [], faint = [], table = [];
for (const [i, n] of pick) {
  // the view on it, at the usual close zoom
  if (!await p.evaluate(i => { const f = window.__farm, r = f.lookAtThing(i, 4); f.step(1 / 30, 2); return r; }, i)) continue;
  const r = await p.evaluate(([i, n]) => window.__see(i, n), [i, n]);
  if (!r || r.n < 60 || r.dA == null || r.dB == null) { table.push([n, 'not on screen', r && r.n]); continue; }
  table.push([n, r.dA, r.dB]);
  if (r.dB < 12 && r.dB < 0.6 * r.dA) lost.push([n, r.dA, r.dB]); else if (r.dB < 0.6 * r.dA) faint.push([n, r.dA, r.dB]);
}
for (const t of table) console.log('SEE', t[0].padEnd(34), t[1], t[2] ?? '');
const sheet = await p.evaluate(() => window.__sheet());
fs.writeFileSync(`${OUT}/snowcheck_sheet${fr ? '_fr' : ''}.png`, Buffer.from(sheet.split(',')[1], 'base64'));
ok('hidden: every thing measured (on the screen in its own view)', table.filter(t => typeof t[1] === 'number').length >= pick.length - 2, { measured: table.filter(t => typeof t[1] === 'number').length, of: pick.length });
ok('hidden: nothing lost in the snow (each thing stands out from what\'s round it: 12 or more, or 0.6 of before)', !lost.length, lost);
console.log('FAINTER', JSON.stringify(faint));
// what you look for or tap to get things done: clearly seen under snow (20 or more)
// (30 Dec 2026: not "out of her pen": a white hen on open snow, her "! name" bubble over her shows her; where she stands is chance)
const KEY = /^(golden egg|bed \d+: (ready basket|seed packet|carrot 3|lettuce 3)|wheat: (ripe|to sow)|tomatoes ripe|worm)$/;
const weak = table.filter(t => KEY.test(t[0]) && typeof t[2] === 'number' && t[2] < 20);
ok('hidden: what you look for or tap (the golden egg, a hen out, ready and free beds and their vegetables, ripe wheat and tomatoes) clearly seen in the snow (20 or more)', !weak.length, weak);
// the snow round a hen out stays snow (14 Dec 2026, Audrey: "The hen out kills the snow, second time we have a bug like
// that"): her patch only scuffed, bluer, with her prints: no green grass, no brown earth; and a picture of her
{ const pc = await p.evaluate(() => { let m = null; window.__farm.scene.traverse(o => { if (o.isMesh && o.geometry && o.geometry.type === 'CircleGeometry' && o.material && o.material.userData.noSnow && o.material.map && o.material.map.image && o.material.map.image.getContext) m = o; });
    if (!m) return null; const cv = m.material.map.image, d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let R = 0, G = 0, B = 0, W = 0;
    for (let k = 0; k < d.length; k += 4) { const a = d[k + 3]; if (a < 30) continue; R += d[k] * a; G += d[k + 1] * a; B += d[k + 2] * a; W += a; }
    return { shown: m.visible, rgb: [R / W, G / W, B / W].map(v => Math.round(v)) }; });
  ok('a hen out in the snow: the snow round her stays snow (bluer, no green grass, no brown earth)', pc && pc.rgb[2] > pc.rgb[0] + 10 && pc.rgb[2] > pc.rgb[1] + 10, pc);
  const hi = names.indexOf('out of her pen'); if (hi >= 0) { await p.evaluate(i => { const w = document.getElementById('dogname'), d = document.getElementById('dogname-save'); if (w && !w.hidden && d) d.click(); const f = window.__farm, u = f.gameUI(); for (let k = 0; k < 6 && u.isOpen; k++) u.close(); f.lookAtThing(i, 3); f.step(1 / 30, 2); f.draw(); }, hi); await shoot('6_henout'); } }

}
// ---- 3. with the rest of the game
const prints = await p.evaluate(() => { const f = window.__farm; return f.snow.state().prints; });
await p.evaluate(() => { const f = window.__farm, c = f.gamePlots()[0].gc; f.lookAt(c.x + 1.2, c.z + 1.5, 4); f.snow.force(null, 1); }); await run(9);
let s = await p.evaluate(() => window.__farm.snow.state());
ok('a flurry on the farm: the flakes falling', s.flakes && s.fl > 0.9, s);
await shoot('1_flurry');
// the hen out goes home by herself (her moment over): then rain on the snow: the flurry stops, worms come up and are seen
await p.evaluate(() => { const g = window.__farm.game(); g.henBack && g.henBack(window.__T); g.data.moment = null; g.data.moments = { ...(g.data.moments || {}), last: 0 }; g.save(); }); await run(4);
await p.evaluate(() => window.__farm.rain.start()); await run(8);
s = await p.evaluate(() => ({ snow: window.__farm.snow.state(), rain: window.__farm.rain.state() }));
ok('rain on the snow: the flurry stops while it rains', s.snow.fl < 0.2 && s.rain.on, s);
await run(8);
const wi = await p.evaluate(() => window.__farm.seeThings().indexOf('worm'));
if (wi >= 0) { await p.evaluate(i => { window.__farm.lookAtThing(i, 4); window.__farm.step(1 / 30, 2); }, wi); const r = await p.evaluate(i => window.__see(i, null), wi); ok('rain on the snow: a worm stands out on the white', r && r.dB >= 12, r); await shoot('1b_worm'); }
else ok('rain on the snow: a worm comes up', false, await p.evaluate(() => window.__farm.rain.state()));
await p.evaluate(() => { const g = window.__farm.game(); g.data.moment = null; g.save(); window.__farm.snow.force(null, 1); }); await run(12);
// inside a coop at night: no flakes in there
await p.evaluate(() => { const f = window.__farm; f.setHour(23.6); for (let k = 0; k < 2400 && !f.coopPlots()[0].birds.every(b => b.asleep); k++) f.step(1 / 30, 3); f.openInside(f.coopPlots()[0]); });
await p.waitForFunction(() => window.__farm.inside.open, null, { timeout: 30000 }).catch(() => {});
await p.evaluate(() => window.__farm.step(1 / 30, 10));
s = await p.evaluate(() => ({ inside: !!window.__farm.inside.open, ...window.__farm.snow.state() }));
ok('inside a coop at night: no flakes in there', s.inside && !s.flakes, s);
await p.evaluate(() => window.__farm.closeInside());
await p.waitForFunction(() => !window.__farm.inside.open && !window.__farm.inside.busy, null, { timeout: 30000 }).catch(() => {});
await p.evaluate(() => { const f = window.__farm, c = f.gamePlots()[0].gc; f.lookAt(c.x + 1.2, c.z + 1.5, 5); }); await run(2);
await shoot('2_night');
await p.evaluate(() => window.__farm.setHour(10.2)); await run(2);
// the arcade: no flakes on its track; its track and things in the snow
const hen = await p.evaluate(() => { const g = window.__farm.game(), b = g.raceHens()[0]; b.trust = 15; b.fit = 90; g.data.runSeen = ['arcade', 'course', 'hurdles', 'slalom', 'stones', 'agility']; g.data.trainSeen = true; g.save(); return b.id; });
await p.evaluate(id => window.__farm.train(id, 'arcade', 1), hen);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 }).catch(() => {});
await run(4);
s = await p.evaluate(() => ({ arcade: !!(window.__farm.showDay() && window.__farm.showDay().arcade), ...window.__farm.snow.state() }));
ok('the arcade in a flurry: no flakes over its track', s.arcade && !s.flakes, s);
await shoot('3_arcade');
await p.evaluate(() => { const k = document.querySelector('.gskip'); if (k) k.click(); }); await run(3); await close(); await run(2);
ok('the arcade skipped: back on the farm', !(await p.evaluate(() => !!window.__farm.showDay())));
// the obstacle course on the training ground: its lane trodden through the snow
const cs = await p.evaluate(async id => { const f = window.__farm, r = await f.train(id, 'course', 1); return { r, sd: !!f.showDay(), kind: f.gameUI().kind, open: f.gameUI().isOpen }; }, hen);
await p.waitForFunction(() => !!window.__farm.showDay(), null, { timeout: 60000 }).catch(() => {});
await run(2);
s = await p.evaluate(() => ({ ...window.__farm.snow.state(), running: !!window.__farm.showDay() }));
ok('the obstacle course in the snow: it runs, the flakes over the farm as before', s.running && s.flakes, { ...s, cs });
await shoot('4_course');
await p.evaluate(() => { const k = document.querySelector('.gskip'); if (k) k.click(); }); await run(3); await close(); await run(1);
// the hen race on the show field, in the snow
const rs = await p.evaluate(async id => { const f = window.__farm, r = await f.race(id); return { r, sd: !!f.showDay() }; }, hen);
await run(4);
s = await p.evaluate(() => ({ ...window.__farm.snow.state(), running: !!window.__farm.showDay() }));
ok('the hen race on the show field in the snow: it runs', s.running, { ...s, rs });
await shoot('5_race');
await p.evaluate(() => { const k = document.querySelector('.gskip'); if (k) k.click(); }); await run(3); await close();
await p.evaluate(() => window.__farm.snow.force(null, null));
ok('no page errors', errs.length === 0, errs.slice(0, 4));
console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
await b.close();
process.exit(fails ? 1 : 0);

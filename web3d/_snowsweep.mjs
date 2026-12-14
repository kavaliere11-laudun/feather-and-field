// Everything on the ground the snow doesn't cover (14 Dec 2026, Audrey: "The hen out kills the snow, second time we have a bug
// like that can you make sure there is no other one"): a big winter farm, the snow lying, a hen out; each low thing whose
// look the snow leaves alone (not snowed on, or only dusted), listed, and a close picture of each kind.
// ./withserver.sh node _snowsweep.mjs FARM.json OUTDIR   (SHOTS=0: the list only)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const [FARM, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const farm = JSON.parse(fs.readFileSync(FARM, 'utf8')), save = typeof farm.save === 'string' ? farm.save : JSON.stringify(farm.save), T = new Date('2026-12-14T13:00:00Z').getTime();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' });
await ctx.addInitScript(([save, T]) => { if (!sessionStorage.getItem('show')) { localStorage.setItem('ff3d.farm', save); localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); sessionStorage.setItem('show', '1'); } window.__T = T; Date.now = () => window.__T; }, [save, T]);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=13:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 300000 });
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T += 1000 / 30; f.step(1 / 30, 1); if (i % 15 === 0) f.gameTick(window.__T, false); } }, s);
await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); f.pause(true); f.snow.force(1); });
await run(1);
await p.evaluate(() => { const f = window.__farm; const g = f.game(); g.data.moment = null; g.data.moments = { ...(g.data.moments || {}), last: 0 }; f.moment.start(); });
await run(3); await p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); window.__farm.snow.force(1); });
const found = await p.evaluate(() => {
  const f = window.__farm, T3 = f.THREE, out = new Map(), box = new T3.Box3();
  const snowable = m => !m.userData.noSnow && !!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial);
  f.scene.updateMatrixWorld(true);
  f.scene.traverse(o => {
    if (!o.isMesh || o.isSkinnedMesh) return;
    for (let q = o; q; q = q.parent) if (!q.visible) return;
    const bad = [].concat(o.material).filter(m => m && m.visible !== false && !(m.transparent && m.opacity < 0.05) && m.colorWrite !== false && (!m.userData.graded || !snowable(m) || (m.userData.snowMax ?? 1) < 0.9));
    if (!bad.length) return;
    box.setFromObject(o); if (box.isEmpty()) return;
    const sz = box.getSize(new T3.Vector3()), c = box.getCenter(new T3.Vector3());
    if (box.min.y > 0.5 || Math.max(sz.x, sz.z) > 60) return;      // (up off the ground, or the sky, the sea)
    const m = bad[0], why = m.userData.noSnow ? 'noSnow' : !m.userData.graded ? 'ungraded' : !snowable(m) ? m.type : 'snowMax ' + m.userData.snowMax;
    const key = why + '|' + (m.name || '') + '|' + (m.color ? m.color.getHexString() : '') + '|' + (o.name || '') + '|' + ((o.parent && o.parent.name) || '');
    const e = out.get(key) || { key, n: 0, why, mat: m.type, mname: m.name, col: m.color ? m.color.getHexString() : null, map: !!m.map, obj: o.name, par: o.parent && o.parent.name, at: [], size: [] };
    e.n++; if (e.at.length < 3) { e.at.push([+c.x.toFixed(2), +c.y.toFixed(2), +c.z.toFixed(2)]); e.size.push([+sz.x.toFixed(2), +sz.y.toFixed(2), +sz.z.toFixed(2)]); }
    out.set(key, e);
  });
  return [...out.values()].sort((a, b) => a.why < b.why ? -1 : 1);
});
fs.writeFileSync(`${OUT}/found.json`, JSON.stringify(found, null, 1));
for (const e of found) console.log(e.n, e.why, e.mat, e.mname || '-', e.col, e.map ? 'map' : '', e.obj || '-', '<', e.par || '-', JSON.stringify(e.at[0]), JSON.stringify(e.size[0]));
if (process.env.SHOTS !== '0') {
  let i = 0;
  for (const e of found) {
    const [x, y, z] = e.at[0], s = e.size[0], d = Math.min(9, Math.max(2.2, Math.max(s[0], s[2]) * 2.2));
    await p.evaluate(([x, y, z, d]) => window.__farm.closeShot({ at: [x, Math.max(0.1, y), z], az: 0, el: 42, dist: d, fov: 32 }), [x, y, z, d]);
    await p.screenshot({ path: `${OUT}/s${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); e.shot = i++;
  }
  fs.writeFileSync(`${OUT}/found.json`, JSON.stringify(found, null, 1));
}
console.log('errors', errs.length, errs.slice(0, 3));
await b.close();

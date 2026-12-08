// (8 Dec 2026, Audrey: "Clicking on the sunflower field often opens the coop next to it instead") a Deluxe coop put right in
// front of the sunflower field, the view as hers; taps all over the field: what opens. node _sunftap.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
import { createRequire } from 'module'; const sharp = createRequire(import.meta.url)('/opt/npm-tools/node_modules/sharp');
const OUT = process.argv[2] || '/tmp/claude-0/sunftap'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-12-08T10:00:00Z').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
let fails = 0; const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 400) : '')); if (!c) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(24) + 5; g.data.lvSeen = g.level; g.data.coins = 1e6; g.data.land = [...Array(40).keys()]; g.save(); });
for (let i = 0; i < 4; i++) { await run(0.6); await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }); }
// which side of the field is towards the view (lower on the screen): put the coop there, as close as it may stand
const spot = await p.evaluate(() => {
  const f = window.__farm, S = f.sunfield, sc = (x, z) => f.toScreen(...S.pt(x, 0, z));
  const side = sc(0, 1)[1] > sc(0, -1)[1] ? 1 : -1, c = S.pt(0, 0, 0), q = S.pt(0, 0, side), dir = [q[0] - c[0], q[2] - c[2]];
  const g = f.game(); g.data.coops[0].tier = 4;
  for (let d = 2.4; d < 8; d += 0.2) for (const deg of [0, 45, 90, 135, 180, 225, 270, 315]) for (const o of [0, -0.6, 0.6, -1.2, 1.2]) {
    const x = Math.round((c[0] + dir[0] * d + dir[1] * o) * 4) / 4, z = Math.round((c[2] + dir[1] * d - dir[0] * o) * 4) / 4, r = f.coopSpotAt({ x, z, deg }, 4, 0);
    if (r && r.ok) return { x, z, deg, d, side };
    if (r && o === 0 && deg === 0) (window.__why = window.__why || []).push([+d.toFixed(1), r.why]);
  }
  return { none: window.__why, c, dir };
});
ok('a spot for a Deluxe coop right in front of the field', spot && !spot.none, spot); if (!spot || spot.none) process.exit(1);
await p.evaluate(sp => { const f = window.__farm; f.moveCoopTo(0, sp); f.retier(0); f.focus(sp.x * 0.5 + f.sunfield.at()[0] * 0.5, sp.z * 0.5 + f.sunfield.at()[2] * 0.5, 4.2); }, spot);
await run(1.5);
await p.screenshot({ path: OUT + '/view.png' });
for (const stage of ['soil', 'ripe']) {
  if (stage === 'ripe') { const r = await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); const g = f.game(); g.vegBasket().sunf = 0; const r = g.sowSunf(window.__T); window.__T += 7 * 3600e3; f.gameTick(window.__T, false); f.setHour(11); return { r, st: g.sunfStage() }; }); await run(1); await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }); await run(0.2); console.log('ripe', JSON.stringify(r)); await p.screenshot({ path: OUT + '/view_ripe.png' }); }
  const res = { field: 0, coop: 0, coopSeen: 0, wrong: [], other: [] };
  // (where the field is really seen: the picture with it and without it, compared at each point)
  const grab = async () => { await p.evaluate(() => window.__farm.draw()); const buf = await p.screenshot(); const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true }); return { data, info }; };
  const A = await grab(); await p.evaluate(() => window.__farm.sunfield.show(false)); const B = await grab(); await p.evaluate(() => window.__farm.sunfield.show(true)); await p.evaluate(() => window.__farm.draw());
  const differs = (x, y) => { let d = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const i = ((Math.round(y) + dy) * A.info.width + Math.round(x) + dx) * A.info.channels; d += Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]); } return d / 25 > 12; };
  for (let x = -1.6; x <= 1.61; x += 0.4) for (let z = -0.8; z <= 0.81; z += 0.4) {
    const at = await p.evaluate(([x, z]) => window.__farm.toScreen(...window.__farm.sunfield.pt(x, 0.05, z)), [x, z]);
    await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); document.getElementById('hint').textContent = ''; const B = window.__farm.game().vegBasket(); B.sunf = 99999; });
    const seen = differs(at[0], at[1]) ? 'sunfield' : 'coop';
    const before = await p.evaluate(() => window.__farm.game().sunfStage());
    await p.touchscreen.tap(at[0], at[1]); await run(0.25);
    const k = await p.evaluate(() => window.__farm.gameUI().isOpen ? window.__farm.gameUI().kind : null), after = await p.evaluate(() => window.__farm.game().sunfStage());
    const fullSaid = await p.evaluate(() => document.getElementById('hint').textContent === window.__farm.game().t('sunf_full'));      /* (ripe, the pantry's shelf full: "no room", nothing cut, so nothing moves on) */
    if (k === 'sunfield' || fullSaid) res.field++;
    else if (k === 'coop' || await p.evaluate(() => /🥚/.test(document.getElementById('hint').textContent))) { res.coop++; if (seen === 'coop') res.coopSeen++; }
    else res.other.push([+x.toFixed(1), +z.toFixed(1), k, await p.evaluate(() => [document.getElementById('tag').textContent, document.getElementById('hint').textContent, window.__farm.dayHour ? window.__farm.dayHour() : null])]);
    const eggs = await p.evaluate(() => /🥚/.test(document.getElementById('hint').textContent));      /* (the coop's nest at the back of its house: its eggs collected) */
    const got = k === 'coop' || eggs ? 'coop' : (k === 'sunfield' || fullSaid) ? 'sunfield' : null;
    if (got !== seen) res.wrong.push([+x.toFixed(1), +z.toFixed(1), got, seen]);
  }
  ok(`${stage}: a tap on the field opens the field; the coop only where its house is drawn in front (an edge of its roof or cupola at most twice)`, res.wrong.length <= 2 && res.wrong.every(w => w[2] === 'coop') && !res.other.length && res.field >= 33, res);
}
// the coop still opens from its own pen and house
const cp = await p.evaluate(sp => window.__farm.toScreen(sp.x, 1.5, sp.z), spot);
await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }); await p.touchscreen.tap(cp[0], cp[1]); await run(0.25);
ok('a tap on the coop itself: its card', await p.evaluate(() => window.__farm.gameUI().kind) === 'coop', await p.evaluate(() => window.__farm.gameUI().kind));
ok('no page errors', !errs.length, errs);
console.log('fails', fails); await b.close();

// (the apple tree's corner: where a Deluxe coop stands, how often neither side fits as it should, and softly: not a test)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 1, locale: 'en-GB', timezoneId: 'Europe/London' });
await ctx.addInitScript(() => { window.__T = new Date('2026-12-03T11:00:00Z').getTime(); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
const r = await p.evaluate(() => {
  const f = window.__farm, g = f.game(); f.pause(true); g.data.land = [...Array(40).keys()]; g.data.xp = f.xpFor(30); g.data.lvSeen = 30; g.save();
  const c = g.data.coops[0], keep = { x: c.x, z: c.z, deg: c.deg }; c.tier = 4; let n = 0, strict = 0, soft = 0, list = [];
  for (let x = -60; x <= 60; x += 1.5) for (let z = -60; z <= 40; z += 1.5) for (const deg of [0, 90, 45]) {
    c.x = x; c.z = z; c.deg = deg;
    const L = f.apFit(0, 'l', false), R = f.apFit(0, 'r', false); if (!L.bare) continue; n++;
    const s1 = L.fit || R.fit; if (s1) { strict++; continue; }
    const s2 = f.apFit(0, 'l', true).fit || f.apFit(0, 'r', true).fit; if (s2) { soft++; if (list.length < 5) list.push([x, z, deg]); }
  }
  Object.assign(c, keep); c.tier = 0;
  return { spots: n, strict, softToo: soft, neither: n - strict - soft, list };
});
console.log(JSON.stringify(r));
await b.close();

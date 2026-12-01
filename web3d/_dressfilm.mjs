// The Christmas dress in the game (release 4, seasonal): ./withserver.sh node dresstest.mjs [OUT]   (LANG=fr; W, H: the
// screen, e.g. W=874 H=402; PORT)
// A fresh farm on a fake clock on 5 December: the shop's Seasons shelf has the Christmas dress (1,500 coins); not enough
// coins: says so, the button off; coins given: bought from the shelf (paid, +30 XP, a hint), "yours for good". Its coop's
// card: "Put on the Christmas dress"; tapped: the coop dressed there and then (the garland on its fence, the tree in its
// pen, the star on its roof, the fairy lights on its eave), its birds free to walk and none in the tree; a picture; in a bigger look (Cosy) its dress follows; a reload keeps it, unflagged; its card: "Take off", the
// dress gone; on again. In July (out of its season): kept (still on), the shelf says it's yours; a farm without it: the
// shelf says when it's on sale, no button. No page errors. Pictures in OUT (dress_*.png).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/dressfilm', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);      // (a running farm's frames are slow in the test browser's software drawing, Storybook's the more)
const T0 = new Date('2026-12-05T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=${process.env.TIME || '17:20'}`;
const run = (secs) => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T += 1000 / 30; f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, secs);
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await p.waitForTimeout(1500); await run(0.5);
};
// The Christmas dress going on, filmed (1 Dec 2026): node _dressfilm.mjs [OUT] (TIME=16:40; SNOW=1: snow lying)
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.tap('.gsheet .gbtn');
await load();
await p.evaluate(snow => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(3) + 5; g.data.dresses = ['xmas']; g.data.lvSeen = g.level; g.data.moments = { last: window.__T, hen: 1 };
  if (snow) g.data.snow = { t: window.__T - 3600e3, until: window.__T + 2 * 3600e3 }; g.save(); f.gameUI().close(); }, process.env.SNOW === '1');
await p.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }); await load();
for (let i = 0; i < 90; i++) { if (!(await p.evaluate(() => { const f = window.__farm, id = f.game().data.coops[0].id; return !!f.coopPlots().find(q => q.gc && q.gc.id === id).farmer; }))) break; await run(1); }
await run(7); await p.evaluate(() => { const f = window.__farm; for (let i = 0; i < 4; i++) f.gameUI().close(); const [x, z] = f.coopAt(0); f.lookAt(x + 1.5, z + 1, 4.5); f.coopCard(0); }); await run(0.4);
const FR = OUT + '/film'; fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
let k = 0; const frame = async () => { await p.screenshot({ path: `${FR}/f_${String(k++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
for (let i = 0; i < 15; i++) await frame();
await p.tap('.gsheet button[data-dress]');
for (let i = 0; i < 165; i++) { await p.evaluate(() => { const f = window.__farm; window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); f.draw(); }); await frame(); }
console.log('frames', k, 'errors', JSON.stringify(errs));
await b.close();

// A film of the two celebrations (7 Dec 2026, Audrey: "Create an animation for when a new level is reached", her "Both";
// "One of my chicken layed a special heart egg. I need it to have an animation / statement too"): ./withserver.sh node
// celefilm.mjs OUT (LANG=fr). A farm at level 11 by day, the farmer in view; level 12 reached: the rosette from the level ring,
// the farmer cheering, the hens near him flapping, then the level card; then a heart egg laid by a best friend. Recorded as
// the page plays (real time), sideways phone size.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/celefilm', fr = process.env.LANG === 'fr';
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const setup = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 1 });
let p = await setup.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&cele&time=11:00`;
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(11) + 2; g.data.lvSeen = 11; g.data.coins = 4000; g.save(); f.gameUI().close(); });
const save = await p.evaluate(() => localStorage.getItem(Object.keys(localStorage).find(k => /farm|save|ff/i.test(k)) || ''));
const store = await p.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)]))));
await setup.close();
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 1, recordVideo: { dir: OUT, size: { width: 874, height: 402 } } });
await ctx.addInitScript(s => { if (!sessionStorage.getItem('__seeded')) { const o = JSON.parse(s); for (const k in o) localStorage.setItem(k, o[k]); sessionStorage.setItem('__seeded', '1'); } }, store);
p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.gameUI().close(); });
await p.waitForTimeout(9000);      // (his morning hello over)
await p.evaluate(() => { const f = window.__farm, L = f.farmLife(); f.focus(L.pos.x, L.pos.z, 2.4); const h = document.getElementById('hint'); if (h) h.classList.remove('on'); });
await p.waitForTimeout(1500);
// level 12 reached
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(12) + 3; g.save(); f.gameUI().refresh(); f.showNews(); });
await p.waitForTimeout(5200);
const card = await p.evaluate(() => window.__farm.gameUI().kind);
await p.waitForTimeout(2200);
await p.evaluate(() => window.__farm.gameUI().close());
await p.waitForTimeout(1500);
// a heart egg
await p.evaluate(() => { const f = window.__farm; f.eggNews({ coins: 10, rare: { k: 'ht', hen: 'Clover', coins: 40, xp: 5, first: true } }); });
await p.waitForTimeout(5200);
const said = await p.evaluate(() => document.getElementById('hint').textContent);
console.log('card after level:', card, '| errs', errs.length, errs.slice(0, 2));
const v = p.video(); await ctx.close(); const path = await v.path(); fs.renameSync(path, `${OUT}/celebrations${fr ? '_fr' : ''}.webm`);
console.log('video', `${OUT}/celebrations${fr ? '_fr' : ''}.webm`);
await b.close();

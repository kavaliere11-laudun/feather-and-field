// The orders card keeps its place when an order is delivered or turned down (22 Dec 2026, Audrey: "When I fill an order it brings
// me back to the top of the popup I think it should just stay where it is"). ./withserver.sh node staytest.mjs [OUT]
// (FARM: a farm to load, ../app/test/farm30.json). W, H: the screen; LANG=fr. The last order in sight at the bottom: delivered, the card is
// where it was (or at its new end, if shorter); opened again from the farm: from the top.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const OUT = process.argv[2], F = process.env.FARM || '../app/test/farm30.json', save = JSON.parse(fs.readFileSync(F, 'utf8')).ls['ff3d.farm'], fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
await ctx.addInitScript(([s, T]) => { if (!localStorage.getItem('ff3d.farm')) localStorage.setItem('ff3d.farm', s); Date.now = () => T; }, [save, Date.UTC(2026, 11, 22, 11)]);
const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); let fails = 0;
const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i) : '')); if (!c) fails++; };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
const n = await p.evaluate(() => { const f = window.__farm, u = f.gameUI(), g = f.game(); while (u.isOpen) u.close(); f.pause(true); const L = g.data.orders.list; while (L.length < 5) L.push({ ...structuredClone(L[L.length % 2]), id: 9000 + L.length }); for (const o of L) for (const k in o.items) o.got[k] = o.items[k]; return L.length; });
await p.evaluate(() => document.querySelector('.gordbtn').click()); await p.waitForTimeout(400);
const see = () => p.evaluate(() => { const b = window.__farm.gameUI().body; return { y: Math.round(b.scrollTop), max: Math.round(b.scrollHeight - b.clientHeight), n: b.querySelectorAll('.gorder').length }; });
const shot = async k => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: `${OUT}/${k}.png` }); } };
let s0 = await see(); ok('several orders ready, more than the card shows at once', n >= 2 && s0.max > 40, { n, s0 });
await p.evaluate(() => { const b = window.__farm.gameUI().body; b.scrollTop = b.scrollHeight; }); s0 = await see(); await shot('1_before');
await p.evaluate(() => [...document.querySelectorAll('.gsheet [data-ord=deliver]')].pop().click()); await p.waitForTimeout(500);
let s1 = await see(); await shot('2_after'); ok('the last one delivered: gone, the card where it was', s1.n === s0.n - 1 && Math.abs(s1.y - Math.min(s0.y, s1.max)) <= 2 && (s1.max < 5 || s1.y > 0), { s0, s1 });
await p.evaluate(() => { const b = window.__farm.gameUI().body; b.scrollTop = 30; }); const a0 = await see();
await p.evaluate(() => document.querySelector('.gsheet [data-ord=decline]').click()); await p.waitForTimeout(500);
s1 = await see(); ok('one turned down: the same', Math.abs(s1.y - Math.min(a0.y, s1.max)) <= 2, { a0, s1 });
await p.evaluate(() => { const u = window.__farm.gameUI(); u.body.scrollTop = 90; u.close(); document.querySelector('.gordbtn')?.click(); }); await p.waitForTimeout(400);
s1 = await see(); ok('opened again from the farm: from the top', s1.y === 0 && s1.max > 40, s1);
ok('no page errors', !errs.length, errs); await b.close(); process.exit(fails ? 1 : 0);

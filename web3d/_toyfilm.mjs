// (8 Dec 2026) a short film: a toy tapped, its card, a hen cheered on and playing; one who isn't sure. node _toyfilm.mjs OUT (LANG=fr)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/toyfilm'; fs.mkdirSync(OUT + '/f', { recursive: true });
const fr = process.env.LANG === 'fr';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-12-08T11:00:00Z').getTime());
const p = await ctx.newPage();
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
let n = 0; const shot = async () => { await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: `${OUT}/f/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 }); };
const hold = async secs => { await shot(); const src = `${OUT}/f/${String(n - 1).padStart(5, '0')}.jpg`; for (let i = 1; i < secs * 30; i++) fs.copyFileSync(src, `${OUT}/f/${String(n++).padStart(5, '0')}.jpg`); };
const film = async (secs, every = 1) => { for (let i = 0; i < secs * 30 / every; i++) { await p.evaluate(e => { const f = window.__farm; for (let k = 0; k < e; k++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } }, every); await shot(); } };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00${fr ? '&lang=fr' : ''}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(15) + 5; g.data.lvSeen = g.level; g.data.coins = 1e6;
  g.data.coops[0].tier = 4; const B = g.data.birds.filter(x => x.coop === g.data.coops[0].id); B.forEach(x => { x.trust = 99; }); B[1].trust = 0; g.save(); });
for (let i = 0; i < 4; i++) { await run(0.6); await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }); }
await p.evaluate(() => { window.__farm.retier(0); }); await run(2);
await p.addStyleTag({ content: '#hint{transition:none!important} .gfloat{animation-duration:1.4s!important} .gtap{position:fixed;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(255,255,255,.55);border:3px solid rgba(255,255,255,.95);box-shadow:0 0 0 2px rgba(0,0,0,.15);z-index:99999;pointer-events:none}' });
const tapMark = (x, y) => p.evaluate(([x, y]) => { const e = document.createElement('div'); e.className = 'gtap'; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); setTimeout(() => e.remove(), 1); window.__tapEl = e; }, [x, y]);
const unmark = () => p.evaluate(() => { document.querySelectorAll('.gtap').forEach(e => e.remove()); });
const ids = await p.evaluate(() => { const g = window.__farm.game(), B = g.data.birds.filter(x => x.coop === g.data.coops[0].id); return { yes: B[0].id, no: B[1].id }; });
const S = await p.evaluate(() => window.__farm.toyx.spots(0));
const sw = S.find(s => s.k === 'swing'), xy = S.find(s => s.k === 'xylo');
await p.evaluate(w => window.__farm.focus(w[0], w[2], 2.4), sw.w); await run(1);
await hold(1.2);
// the tap on the swing
const at = await p.evaluate(w => window.__farm.toScreen(w[0], 0.35, w[2]), sw.w);
await p.evaluate(([x, y]) => { const e = document.createElement('div'); e.className = 'gtap'; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); }, at); await hold(0.4); await unmark();
await p.evaluate(() => window.__farm.toyx.card(0, 'swing')); await run(0.4); await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
await hold(2.6);
const tile = await p.evaluate(id => { const r = document.querySelector(`.gsheet:not([hidden]) [data-cheer="${id}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ids.yes);
await p.evaluate(([x, y]) => { const e = document.createElement('div'); e.className = 'gtap'; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); }, tile); await hold(0.5); await unmark();
await p.evaluate(id => window.__farm.toyx.cheer(0, 'swing', id), ids.yes);
// (his walk at double speed, then the moment at its own)
for (let i = 0; i < 400; i++) { const st = await p.evaluate(() => { const c = window.__farm.toyx.last().cheer; return c && c.res !== null && c.res !== undefined; }); if (st) break; await film(1 / 15, 2); }
await film(7);
// one who isn't sure: the xylophone
await p.evaluate(w => window.__farm.focus(w[0], w[2], 2.4), xy.w); await run(0.4);
await p.evaluate(() => window.__farm.toyx.card(0, 'xylo')); await run(0.4); await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
await hold(1.6);
const tile2 = await p.evaluate(id => { const r = document.querySelector(`.gsheet:not([hidden]) [data-cheer="${id}"]`).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, ids.no);
await p.evaluate(([x, y]) => { const e = document.createElement('div'); e.className = 'gtap'; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e); }, tile2); await hold(0.5); await unmark();
await p.evaluate(id => window.__farm.toyx.cheer(0, 'xylo', id), ids.no);
for (let i = 0; i < 400; i++) { const st = await p.evaluate(id => { const c = window.__farm.toyx.last().cheer; return c && c.id === id && c.res !== null && c.res !== undefined; }, ids.no); if (st) break; await film(1 / 15, 2); }
await film(4.5);
console.log('frames', n); await b.close();

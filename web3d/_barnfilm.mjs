// The Show barn's film for Audrey (18 Dec 2026): the paddock tapped, Build it, the barn up in a puff; a free pen, a hen picked,
// she pops onto her stand; another; a visitor up to the pens, a word, a coin in the box; the box tapped. Frames as JPEGs, the
// farm's clock stepped (30 a second): ./withserver.sh node _barnfilm.mjs OUT   (LANG=fr; W, H)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/barnfilm'; fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(240000); ctx.setDefaultNavigationTimeout(240000);
const T0 = new Date(process.env.DATE || '2026-06-17T10:30:00+01:00').getTime();
await ctx.addInitScript(() => { addEventListener('DOMContentLoaded', () => { const h = document.getElementById('hint'); if (!h) return; new MutationObserver(() => { h.style.visibility = /Show barn|grange|🎀|🪙/.test(h.textContent) ? '' : 'hidden'; }).observe(h, { childList: true, subtree: true, characterData: true }); }); });      // (the film: only the barn's words)
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=${process.env.Q || 1}&time=10:30&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 240000, polling: 1000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(9); g.data.lvSeen = 9; g.data.coins = 3400; g.data.tips = ['barnnew', 'goldegg', 'rarefish', 'tricks', 'apple', 'honey', 'jobs', 'mile']; g.save(); for (let i = 0; i < 6 && f.gameUI().isOpen; i++) f.gameUI().close(); f.gameUI().refresh(); f.draw(); });
await p.evaluate(() => { const f = window.__farm, a = f.barn.at(0.0, -1.9); f.focus(a[0], a[2], 2.3); for (let i = 0; i < 60; i++) { window.__T += 33; f.step(1 / 30, 1); } f.draw(); });
let n = 0;
const frame = async () => { await p.screenshot({ path: `${OUT}/f${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
const play = async (secs) => { for (let i = 0; i < Math.round(secs * 30); i++) { await p.evaluate(() => { const f = window.__farm; window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); f.draw(); }); await frame(); } };
const tapAt = async (x, y, h) => { const at = await p.evaluate(([x, y, h]) => window.__farm.barn.at(x, y, h), [x, y, h]); const tp = await p.evaluate(a => window.__farm.toScreen(a[0], a[1], a[2]), at); await p.touchscreen.tap(tp[0], tp[1]); };
const click = sel => p.evaluate(s => { const e = document.querySelector('.gsheet:not([hidden]) ' + s); if (e) e.click(); return !!e; }, sel);
// the paddock as it is; tapped: the card; Build it
await play(1.2); await tapAt(0.0, 0.0, 0.4); await play(2.2);
await click('[data-barn="buy"]'); await play(3.2);
await p.evaluate(() => window.__farm.gameUI().close()); await play(0.6);
// its card; a free pen; a hen; she's on her stand
await tapAt(1.4, -1.4, 0.6); await play(1.8);
await click('.gbarn-free[data-pen="0"]'); await play(1.6);
await p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden]) button[data-pick]'); if (e) e.click(); }); await play(2.4);
await tapAt(1.4, -1.4, 0.6); await play(0.8); await click('.gbarn-free[data-pen="1"]'); await play(1.0);
await p.evaluate(() => { const e = document.querySelectorAll('.gsheet:not([hidden]) button[data-pick]'); if (e[0]) e[0].click(); }); await play(2.2);
// a visitor, from a few metres down the lane: the pens, a word, the box
await p.evaluate(() => window.__farm.barn.visit(14, 'p', 9.5));
for (let k = 0; k < 40 * 30; k++) { await play(1 / 30); const v = await p.evaluate(() => { const s = window.__farm.barn.state(); return s.vis ? s.vis.phase + ':' + s.vis.stop : null; }); if (v === 'walk:3') break; }
await play(2.0);
// the box tapped
await p.evaluate(() => { const e = document.querySelector('.gbarnbub'); if (e && !e.hidden) e.click(); }); await play(2.6);
console.log('frames', n, 'errors', errs.slice(0, 3));
await b.close();

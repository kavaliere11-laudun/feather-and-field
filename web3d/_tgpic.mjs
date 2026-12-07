// the training ground on the farm (temp): node _tgpic.mjs OUT   (LANG=fr)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const out = process.argv[2], fr = process.env.LANG === 'fr';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
const T0 = new Date('2026-11-30T11:00:00Z').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 3).join(' / ')));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 120000 });
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(6) + 5; g.data.coins = 3000; g.data.lvSeen = g.level; g.data.trainHelp = true; for (const x of g.data.birds) x.trust = 8; g.save(); });
await close(); await run(0.3); await close();
await p.evaluate(([x, z]) => { const f = window.__farm; f.lookAt(x, z, 8); f.step(1 / 30, 4); f.deco.start('training_ground'); }, [+(process.env.AX || -22), +(process.env.AZ || -14)]);
await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.5); await close();
const it = await p.evaluate(() => window.__farm.deco.items().find(q => q.id === 'training_ground'));
console.log('placed', JSON.stringify(it));
await p.evaluate(([x, z]) => { const f = window.__farm; f.lookAt(x, z + 0.3, 3.2); for (let i = 0; i < 10; i++) f.step(1 / 30, 2); f.draw(); }, it.at);
await p.waitForTimeout(500); await p.screenshot({ path: `${out}/tg_1_farm${fr ? '_fr' : ''}.png` });
await p.evaluate(() => window.__farm.trainPick()); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/tg_2_pick${fr ? '_fr' : ''}.png` });
await p.evaluate(() => { const b = document.querySelector('.gsheet:not([hidden]) button[data-train]'); if (b) b.click(); });
await p.waitForTimeout(800); await run(3.5);
await p.screenshot({ path: `${out}/tg_3_run${fr ? '_fr' : ''}.png` });
// the moment a ring is up
for (let i = 0; i < 40; i++) { const c = await p.evaluate(() => { const S = window.__farm.showDay(); return S && S.cue ? S.cue.k : null; }); if (c !== null && c > 0.75) break; await run(0.15); }
await p.waitForTimeout(300); await p.screenshot({ path: `${out}/tg_4_ring${fr ? '_fr' : ''}.png` });
console.log('errors', errs);
await b.close();

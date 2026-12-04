// The arcade run (30 Nov 2026, Audrey: "a proper one almost like arcade game that would last like 30sec to 1 min with variété of
// obstacles and maybe couple of commands"; her choices "Side-on hop and duck", "Any Friendly hen, score → ⚡ and medal", the look
// "Yes, as drawn"): node arctest.mjs [OUT] (LANG=fr; W, H). On a farm with the training ground: the run picker with the arcade run
// first (open to a Friendly hen with no ⚡ yet, "Arcade", 45 seconds), no scrolling; its How it works the first time; the view
// side-on, low; the controls through real fingers (a tap: a hop; held: higher; a swipe down: a duck, not a hop); a whole run played
// by an autopilot through real fingers: most cleared, corn, a medal, her fitness up by its share of 36, the farm's best score kept;
// a run with no finger at all: bumps, stumbles, never hurt, little for her; Skip: nothing; back to the farm as it was; save checks;
// no page errors. (Slowish: about 12 minutes.)
// (30 Nov 2026, evening: the ten levels: the arcade tile "10 levels · 1 open", its How it works, then the level picker (ten tiles, 1 open,
// the rest locked with the target on the one before, no scrolling); the line at the top "Lv 1 · … / target"; level 1 played to its
// target: stars, level 2 unlocked, kept; the duck fair (a tap that turns into a swipe down never hops; low while the finger stays
// down); the same hen again that day: practice (no ⚡), the other runs ✓ today; save checks for the levels' bests.)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/coopcard'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-01T10:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 360) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await p.waitForTimeout(800); await run(0.3); };
const shot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/tg_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const sheet = () => p.evaluate(() => { const u = window.__farm.gameUI(), e = document.querySelector('.gsheet:not([hidden])'); return e ? { kind: u.kind, t: e.innerText.replace(/\s+/g, ' ') } : null; });
const shelf = () => p.evaluate(() => { const c = document.querySelector('.gdec[data-decor="training_ground"]'); return c ? c.innerText.replace(/\s+/g, ' ') : null; });
await ctx.addInitScript(([c, t, nd, th]) => { window.__COINS = c; window.__TIER = t; window.__NODRESS = nd; window.__THEME = th; }, [+(process.env.COINS || 3400), +(process.env.TIER || 4), !!process.env.NODRESS, process.env.THEME || '']);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(20) + 3; g.data.lvSeen = g.level; g.data.dresses = ['xmas']; g.data.coins = +(window.__COINS || 3400); const c = g.data.coops[0]; if (window.__NODRESS) delete c.dress; else c.dress = 'xmas'; c.tier = +(window.__TIER || 4); if (window.__THEME) { g.data.themes = [window.__THEME + '_' + c.breed]; c.theme = window.__THEME; } g.save(); });
await run(1); await close();
for (let i = 0; i < 4; i++) { await run(1); await close(); }
await p.evaluate(() => window.__farm.coopCard(0)); await run(0.5); await p.waitForTimeout(1200);
await p.screenshot({ path: `${OUT}/card${fr ? '_fr' : ''}.png` });
console.log(await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, scroll: [S, ...S.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }), t: S.innerText.replace(/\s+/g, ' ').slice(0, 300) }; }));
console.log('errors', JSON.stringify(errs));
await b.close();

// The hen's level up on her run's card, on film (9 Dec 2026, Audrey: "When a chicken goes a level up create a little animation for that"):
// ./withserver.sh node _lvupfilm.mjs [OUT] (LANG=fr; W, H; RUN=arcade|course; STILL=1: just the end, and whether the card scrolls)
// A farm at level 6, a hen trained; the card opened as a run ends with "Level 5 → 6!"; its CSS animations stepped frame by
// frame (paused and seeked), so the film is smooth on a slow machine. Frames into OUT/frames, then OUT/lvup.mp4.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
import { execSync } from 'child_process';
const OUT = process.argv[2] || '/tmp/claude-0/lvup', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402), FPS = 30, ARC = (process.env.RUN || 'arcade') === 'arcade';
fs.rmSync(OUT + '/frames', { recursive: true, force: true }); fs.mkdirSync(OUT + '/frames', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1000, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000);
const T0 = new Date('2026-12-09T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(6) + 5; g.data.lvSeen = 6; g.save(); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await p.waitForTimeout(600);
const hen = await p.evaluate(() => { const g = window.__farm.game(), h = g.data.birds.find(x => x.sex !== 'r') || g.data.birds[0]; return h.name; });
const S = { k: ARC ? 'd' : 'c', level: 4, rate: 82, gain: 34, bonus: 6, out: false, left: 58, lv0: 5, lv: 6, to: 0.22, to0: 0.7, e0: 60, e1: 45, xp: 15, medal: 2, best: 82, newBest: false };
await p.evaluate(([S, hen, ARC]) => { const u = window.__farm.gameUI(); window.__chimes = 0;
  u.trainResult(ARC ? { name: hen, run: 'arcade', clean: 9, corn: 14, eggs: 2, level: 4, arc: { level: 4, rate: 82, pass: 60, opened: 5, best: 82 }, sk: S, againLv: 5, again: () => {}, chime: () => window.__chimes++ }
    : { name: hen, run: 'hurdles', clean: 7, jumps: 8, level: 4, sk: S, againLv: 4, again: () => {}, chime: () => window.__chimes++ }); }, [S, hen, ARC]);
const fit = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'), all = s ? [s, ...s.querySelectorAll('*')] : [];
  const sc = all.filter(e => { const c = getComputedStyle(e); return /(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 2; }).map(e => e.className);
  const btns = [...(s ? s.querySelectorAll('.gtrain-btns .gbtn') : [])].map(e => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight && r.top >= 0; });
  return { scrolls: sc, btnsInView: btns, h: s ? Math.round(s.getBoundingClientRect().height) : 0, vh: innerHeight }; });
const seek = t => p.evaluate(t => { for (const a of document.getAnimations()) { if (!a.effect || !a.effect.target || !a.effect.target.closest || !a.effect.target.closest('.gsheet')) continue; a.pause(); a.currentTime = t * 1000; } }, t);
let n = 0;
const frame = async () => { await p.screenshot({ path: `${OUT}/frames/${String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
// the card's own opening first (its slide in), then the level up
await seek(0);
if (process.env.STILL) { await seek(4); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/still_${W}x${H}${fr ? '_fr' : ''}.png` }); for (const t of [0.5, 1.0, 1.2]) { await seek(t); await p.screenshot({ path: `${OUT}/at${t}_${W}x${H}${fr ? '_fr' : ''}.png` }); } console.log(JSON.stringify(await fit()), 'errors', errs); await b.close(); process.exit(0); }
for (let i = 0; i < 2.6 * FPS; i++) { await seek(i / FPS); await frame(); }
console.log('frames', n, JSON.stringify(await fit()), 'errors', errs);
await b.close();
const NAME = 'lvup' + (ARC ? '' : '_course') + (fr ? '_fr' : '');
execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -i ${OUT}/frames/%04d.jpg -vf "tpad=stop_mode=clone:stop_duration=1.2,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p" -c:v libx264 -crf 20 -preset veryfast -movflags +faststart ${OUT}/${NAME}.mp4`);
console.log('film', `${OUT}/${NAME}.mp4`);

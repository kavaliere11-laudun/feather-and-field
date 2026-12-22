// Films a Glutton hen at the farm's apple trees, for Audrey (22 Dec 2026): the leap and the apple, tapped and off, the farmer after
// her, the dodge, caught. ./withserver.sh node _applefilm.mjs OUT (FARM: a farm to load; STILLS=1: a few pictures only)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; import { execSync } from 'child_process';
const OUT = process.argv[2], F = process.env.FARM || '../app/test/farm30.json', save = JSON.parse(fs.readFileSync(F, 'utf8')).ls['ff3d.farm']; fs.rmSync(OUT + '/f', { recursive: true, force: true }); fs.mkdirSync(OUT + '/f', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
await ctx.addInitScript(([s, T]) => { if (!localStorage.getItem('ff3d.farm')) localStorage.setItem('ff3d.farm', s); Date.now = () => T; }, [save, Date.UTC(2026, 11, 22, 11)]);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
await p.addStyleTag({ content: 'body:not(.said) #hint, #tag { display: none !important }' });
await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); f.pause(true); const g = f.game(); g.data.moment = null; g.data.moments = { last: 0, hen: 1 }; g.save(); });
await p.evaluate(() => window.__farm.step(1 / 30, 15));
const id = await p.evaluate(() => { const g = window.__farm.game(); const h = g.data.birds.find(x => x.sex === 'h' && x.breed === 'rir' && g.coop(x.coop)); h.pers = 'glutton'; return h.id; });      // (a red one, seen on the snow)
await p.evaluate(id => window.__farm.moment.trees(id), id); const st = () => p.evaluate(() => { const f = window.__farm, L = f.farmer(); return { b: f.moment.bird(), F: L && [L.pos.x, L.pos.z] }; });
let s = await st(); const D = +(process.env.D || 1.5); await p.evaluate(([x, z, D]) => window.__farm.lookAt(x, z, D), [s.b.at[0] - 0.35, s.b.at[1] - 0.35, D]);
let n = 0; const film = async (secs, stop) => { for (let k = 0; k < secs * 30; k++) { await p.evaluate(() => { window.__farm.step(1 / 30, 1); window.__farm.draw(); }); if (!process.env.STILLS || k % 30 === 0) await p.screenshot({ path: `${OUT}/f/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); if (stop && k % 5 === 0 && stop(await st())) return; } };
await film(6.6); await p.evaluate(() => document.body.classList.add('said')); await p.evaluate(() => window.__farm.moment.tap()); await film(2.6);
s = await st(); await p.evaluate(([x, z, D]) => window.__farm.lookAt(x, z, D), [s.b.at[0], s.b.at[1], D * 1.35]);
for (let k = 0; k < 900; k++) { await p.evaluate(() => window.__farm.step(1 / 30, 3)); s = await st(); if (Math.hypot(s.F[0] - s.b.at[0], s.F[1] - s.b.at[1]) < 4) break; }
console.log('film 2', n, JSON.stringify(s)); let up = 0; await film(11, q => { if (!q.b || q.b.carry >= 0.99) up++; return up > 6; });
await b.close(); console.log('frames', n);
if (!process.env.STILLS) execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${OUT}/f/%05d.jpg -c:v libx264 -crf 20 -preset veryfast -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -movflags +faststart ${OUT}/apple_thief.mp4`);

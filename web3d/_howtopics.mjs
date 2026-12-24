// The "How to play" page's three own pictures (24 Dec 2026): the feeder, the ripe wheat, the eggs in the nest; a new farm in June, no words on them. ./withserver.sh node _howtopics.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 768, height: 480 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
await ctx.addInitScript(() => { window.__T = Date.UTC(2026, 5, 18, 9, 30); Date.now = () => window.__T; });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:30`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.gsheet:not([hidden])'); await p.tap('.gsheet .gbtn'); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); while (f.gameUI().isOpen) f.gameUI().close(); g.data.coops[0].eggs = 6; g.data.wheat.ripe = Date.now() - 1000; f.gameTick(Date.now()); f.step(1 / 30, 60); });
await p.addStyleTag({ content: 'body > *:not(canvas):not(script) { visibility: hidden !important } canvas { visibility: visible !important }' }); await p.waitForTimeout(3000);
const P = await p.evaluate(() => { const f = window.__farm, c = f.game().data.coops[0], w = f.deco.state().find ? f.deco.state().find(x => x.id === 'wheat') : null; return { c: [c.x, c.z], feeder: f.deco.feederOf ? f.deco.feederOf(0) : f.feederOf(0), wheat: f.game().data.wheat }; }); console.log(JSON.stringify(P));
const shot = async (k, x, z, D, run = 20) => { await p.evaluate(([x, z, D, n]) => { const f = window.__farm; f.lookAt(x, z, D); f.step(1 / 30, n); f.draw(); }, [x, z, D, run]); await p.waitForTimeout(300); await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: `${OUT}/${k}.png` }); };
const F = P.feeder; for (const i of [0, 1, 2]) await shot('feed' + i, F[0] - 0.2, F[2] + 0.1, 0.95, 60 + i * 90);
await p.addStyleTag({ content: '.geggs, .geggs * { visibility: visible !important }' }); for (const [i, dx, dz, D] of [[0, 0, 0.3, 1.5], [1, 0.3, 0.2, 1.2], [2, 0, -0.4, 1.3], [3, 0, 0.3, 1.9]]) await shot('eggs' + i, P.c[0] + dx, P.c[1] + dz, D); await p.addStyleTag({ content: '.geggs, .geggs * { visibility: hidden !important }' });
const W = P.wheat; await shot('wheat0', W.x ?? -25.25, W.z ?? -30.75, 1.7); await shot('wheat1', (W.x ?? -25.25) + 0.4, (W.z ?? -30.75) + 0.4, 1.2);
await b.close();

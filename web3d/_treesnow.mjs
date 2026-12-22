// The farm's trees and bushes under snow (22 Dec 2026). ./withserver.sh node _treesnow.mjs FARM.json OUT.png [SNOW 1]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const [F, OUT, S = '1'] = process.argv.slice(2), save = JSON.parse(fs.readFileSync(F, 'utf8')).ls['ff3d.farm'];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
await ctx.addInitScript(([s, T]) => { localStorage.setItem('ff3d.farm', s); Date.now = () => T; }, [save, Date.UTC(2026, 11, 22, 11)]);
const p = await ctx.newPage(); p.on('console', m => { if (m.type() === 'error') console.log(m.text().slice(0, 300)); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
await p.evaluate(s => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); f.pause(true); f.snow.force(s, 0); f.sharp(2); f.lookAt(18, 14, 5.5); f.step(1 / 30, 40); f.draw(); }, +S);
await p.addStyleTag({ content: '#hint, #tag { display: none !important }' }); await p.waitForTimeout(1500); await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: OUT }); await b.close();

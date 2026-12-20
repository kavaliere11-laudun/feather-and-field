// (the onboarding's words, all in one place: each level's card from 2 to 20, the first-day pictures and every tip, for the QA of
// the journey, 20 Dec 2026: not a test) node _onboard.mjs OUT   (LANG)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/onboard', L = process.env.LANG || 'en'; fs.mkdirSync(OUT, { recursive: true });
const LOC = { en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', it: 'it-IT', pt: 'pt-BR' }[L];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, locale: LOC, deviceScaleFactor: 1 });
await ctx.addInitScript(() => { window.__T = new Date('2026-12-21T10:00:00Z').getTime(); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&lang=${L}&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
const out = [];
const text = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return s ? s.innerText.replace(/\s*\n\s*/g, ' | ') : ''; });
await p.evaluate(() => { const f = window.__farm; f.pause(true); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
await p.evaluate(() => window.__farm.gameUI().introCards(() => {}));
for (let i = 0; i < 6; i++) { const t = await text(); if (!t) break; out.push('intro ' + (i + 1) + ': ' + t); await p.evaluate(() => { const n = [...document.querySelectorAll('.gsheet .gbtn')].find(x => !x.classList.contains('galt')); if (n) n.click(); }); await p.waitForTimeout(200); }
for (let lv = 2; lv <= 22; lv++) {
  const t = await p.evaluate(lv => { const f = window.__farm, g = f.game(), u = f.gameUI(); u.close(); g.data.xp = f.xpFor(lv) + 1; g.data.lvSeen = lv - 1; const land = g.landForSale ? g.landForSale() : null; u.levelUpCard(lv, land, () => {}, g.newAt(lv, lv - 1), null); const s = document.querySelector('.gsheet:not([hidden])'); return s ? s.innerText.replace(/\s*\n\s*/g, ' | ') : ''; }, lv);
  out.push('level ' + lv + ': ' + t);
}
for (const id of ['barnnew', 'barn', 'goldegg', 'rarefish', 'tricks', 'apple', 'honey', 'jobs', 'mile']) {
  const t = await p.evaluate(id => { const u = window.__farm.gameUI(); u.close(); u.tipCard(id, { c: '2,500' }); const s = document.querySelector('.gsheet:not([hidden])'); return s ? s.innerText.replace(/\s*\n\s*/g, ' | ') : ''; }, id);
  out.push('tip ' + id + ': ' + t);
}
fs.writeFileSync(OUT + '/onboard_' + L + '.txt', out.join('\n') + '\n');
console.log(out.length, 'lines');
await b.close();

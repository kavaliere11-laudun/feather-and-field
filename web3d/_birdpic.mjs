// the bird card's tabs (temp): node _birdpic.mjs OUT   (LANG=fr)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const out = process.argv[2], fr = process.env.LANG === 'fr';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: +(process.env.W || 874), height: +(process.env.H || 402) }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
const T0 = new Date('2026-11-29T11:00:00Z').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 120000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(19) + 5; g.data.coins = 3000; g.data.lvSeen = g.level; for (const x of g.data.birds) x.trust = 8; g.save(); for (let i = 0; i < 60; i++) { f.step(1 / 30, 2); f.gameTick(window.__T, false); } const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); f.gameUI().refresh(); });
const R = [];
for (const who of ['h', 'r']) {
  await p.evaluate(who => { const f = window.__farm; const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); const P = f.coopPlots().find(q => q.gc); f.openBirdCard(P.birds.find(b => b.gid && b.kind === (who === 'h' ? 'hen' : 'rooster'))); }, who);
  await p.waitForTimeout(600);
  const tabs = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) [data-btab]')].map(t => t.dataset.btab));
  for (const k of tabs) {
    const m = await p.evaluate(k => { document.querySelector(`.gsheet:not([hidden]) [data-btab="${k}"]`).click(); const s = document.querySelector('.gsheet:not([hidden])'); const sc = [s, ...s.querySelectorAll('*')].filter(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }).map(e => [e.className, e.scrollHeight, e.clientHeight]); return sc; }, k);
    R.push([who, k, m]);
    if (k === 'about') R.push(await p.evaluate(() => [...document.querySelector('.gsheet:not([hidden]) .gsheet-body').children].map(e => [e.className.slice(0, 18), Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().height)])));
    await p.waitForTimeout(250); await p.screenshot({ path: `${out}/bird_${who}_${k}${fr ? '_fr' : ''}.png` });
  }
}
console.log(JSON.stringify(R), errs);
await b.close();

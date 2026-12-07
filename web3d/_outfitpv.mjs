import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const farm = JSON.parse(fs.readFileSync('/home/claude/store2/showfarm50.json', 'utf8'));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
await ctx.addInitScript(([save]) => { if (!sessionStorage.getItem('o')) { const d = JSON.parse(save); localStorage.setItem('ff3d.farm', save); sessionStorage.setItem('o', '1'); } localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); }, [farm.save]);
const p = await ctx.newPage();
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0`, { waitUntil: 'domcontentloaded' });
const go = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 300000 }); await p.evaluate(() => { const u = window.__farm.gameUI(); if (u.isOpen) u.close(); }); };
await go();
await p.evaluate(() => { const g = window.__farm.game(); g.data.farmer.look = 'f'; g.data.acctAsk = 1; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await go();
await p.evaluate(() => window.__farm.shopSheet('outfits')); await p.waitForTimeout(1200);
const ok = await p.evaluate(() => { const tiles = [...document.querySelectorAll('.gsheet:not([hidden]) .gviewable')]; const t = tiles.find(x => /Show/.test(x.textContent)); const pic = t && (t.querySelector('.gprev-open') || t); if (pic) pic.click(); return !!pic; });
await p.waitForTimeout(7000);
const r = await p.evaluate(() => { const c = document.querySelector('.gprev-stage canvas'); if (!c) return null; const b = c.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; });
for (const [k, dx] of [[0, 0], [1, 120], [2, 120]]) {
  if (dx && r) { const y = r[1] + r[3] * 0.8; await p.mouse.move(r[0] + r[2] / 2 - dx / 2, y); await p.mouse.down(); await p.mouse.move(r[0] + r[2] / 2 + dx / 2, y, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(1500); }
  if (r) await p.screenshot({ path: `/home/claude/store2/prev/pv${k}.png`, clip: { x: r[0], y: r[1], width: r[2], height: r[3] } });
}
console.log(ok, r);
await b.close();

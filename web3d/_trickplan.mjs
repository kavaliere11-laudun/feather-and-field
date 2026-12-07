// (temporary) the tricks' spots outside the gate and Follow me's walk, in every look of the first coop
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, locale: 'en-GB', deviceScaleFactor: 1 });
ctx.setDefaultTimeout(120000);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:30`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
for (const tier of [0, 1, 2, 3, 4]) {
  const r = await p.evaluate(tier => { const f = window.__farm, g = f.game(), c = g.data.coops[0]; c.tier = tier; g.save(); f.retier(0); const t = f.trickPlan(0); return { tier, at: !!(t && t.at), come: !!(t && t.come), loop: t && t.loop ? t.loop.length : 0, pts: t && t.loop && t.loop.map(q => q.map(v => +v.toFixed(1))), at0: t && t.at && t.at.map(v => +v.toFixed(1)) }; }, tier);
  console.log(JSON.stringify(r));
}
console.log('errs', errs.slice(0, 3)); await b.close();

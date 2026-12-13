// scratch (8 Dec 2026): the grown-up chicks' card with its pictures, for Audrey: node _kidcard.mjs OUT [LANG]  (PORT)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const [OUT = '/tmp/claude-0/kidcard.png', LANG = 'en'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' });
await ctx.addInitScript(() => { window.__T = new Date('2026-12-08T15:00:00Z').getTime(); Date.now = () => window.__T; });
const p = await ctx.newPage();
await p.goto(`http://localhost:${process.env.PORT || 8771}/play.html?q=0&lang=${LANG}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.addStyleTag({ content: '#hint, #readout { display: none !important; }' });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); if (f.gameUI().isOpen) f.gameUI().close(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save();
  const c = g.data.coops[0], hen = g.birdsIn(c.id).find(x => x.sex === 'h'), dad = g.birdsIn(c.id).find(x => x.sex === 'r');
  f.gameUI().congratsCard({ id: 'x', hen: hen.id, dad: dad.id, coop: c.id, kids: [{ sex: 'h', stars: 4, coins: 66 }, { sex: 'r', stars: 3, coins: 53 }, { sex: 'h', stars: 3, coins: 53 }], coins: 172, xp: 14 }, true); });
await p.waitForTimeout(1500);
await p.screenshot({ path: OUT }); await b.close();

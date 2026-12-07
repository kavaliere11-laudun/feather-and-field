// The training ground on the farm by night, for its lamps (7 Dec 2026, Audrey: "Add light to the obstacle course too by night"):
// node _tglamps.mjs OUT (TIMES=22:30,11:00; RUN=agility: that run's things out; SIZE=3.2)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/tglamps'; fs.mkdirSync(OUT, { recursive: true });
const TIMES = (process.env.TIMES || '22:30,11:00').split(','), SIZE = +(process.env.SIZE || 3.2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const TIME of TIMES) {
  const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' });
  ctx.setDefaultTimeout(180000);
  const T0 = new Date('2026-12-07T' + TIME + ':00Z').getTime();
  await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; window.__noRare = true; }, T0);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
  await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=${TIME}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(10) + 5; g.data.lvSeen = g.level; g.save(); f.gameUI().close(); });
  await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 8); f.step(1 / 30, 4); f.deco.start('training_ground'); });
  await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.5);
  await p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
  const at = await p.evaluate(() => { const it = window.__farm.deco.items().find(q => q.id === 'training_ground'); return it && it.at; });
  if (process.env.RUN) await p.evaluate(k => window.__farm.tgCourse(k), process.env.RUN);
  await p.evaluate(([x, z, s]) => { const f = window.__farm; f.focus(x, z, s); const h = document.getElementById('hint'); if (h) h.classList.remove('on'); }, [at[0], at[1], SIZE]);
  await run(1.5);
  await p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.classList.remove('on'); });
  await p.screenshot({ path: `${OUT}/tg_${TIME.replace(':', '')}${process.env.RUN ? '_' + process.env.RUN : ''}.png` });
  console.log(TIME, 'at', JSON.stringify(at), 'errs', errs.length, errs.slice(0, 2));
  await ctx.close();
}
await b.close();

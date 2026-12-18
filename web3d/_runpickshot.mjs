// The run picker ("Which run for Ivy?") as a picture (18 Dec 2026, Audrey: "I need to know the % left for the chicken"): a hen at
// Dash level 8 and Obstacle course level 5, her energy at EN (66): ./withserver.sh node _runpickshot.mjs OUT   (LANG=fr; W, H)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/runpick', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-06-17T10:30:00+01:00').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:30&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000, polling: 1000 });
const info = await p.evaluate(en => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(27); g.data.lvSeen = 27;
  for (let i = 0; i < 6 && f.gameUI().isOpen; i++) f.gameUI().close();
  const bd = g.data.birds.find(x => !g.kindOf(x.breed)); bd.name = 'Ivy'; bd.sk = { d: 600, c: 210 }; const d = new Date(Date.now()); bd.end = '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); bd.en = en; g.save();
  f.gameUI().runPickSheet(bd, { back: () => {} }); f.draw();
  return { d: g.skillLv(bd, 'd'), c: g.skillLv(bd, 'c'), e: g.energy(bd), cd: g.runCost(bd, 'd'), cc: g.runCost(bd, 'c'), scroll: (() => { const s = document.querySelector('.gsheet:not([hidden])'), bd2 = s.querySelector('.gsheet-b, .gbody') || s; return [bd2.scrollHeight, bd2.clientHeight]; })() }; }, +(process.env.EN || 66));
await p.waitForTimeout(800); await p.screenshot({ path: OUT + '.png' });
console.log(JSON.stringify(info), 'errors', errs.slice(0, 2)); await b.close();

// The training ground from the start (25 Dec 2026, Audrey: "Est-ce que tu peux t'assurer que le terrain d'entraînement vienne avec une
// explication"; "elle ne peut pas jouer du coup car les poules n'ont pas eu le temps de l'aimer assez"). A new farm (level 3, Shy hens),
// and one from before the assisted tasks: put down, its explanation at once; its card says how; any hen can run; the 💡 after; How to
// play's Races. ./withserver.sh node groundtest.mjs [OUT] (LANG=fr; W, H)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const OUT = process.argv[2], lang = process.env.L || (process.env.LANG === 'fr' ? 'fr' : 'en'), W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let fails = 0; const errs = [];
const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i) : '')); if (!c) fails++; };
for (const old of [false, true]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: lang, timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
  await ctx.addInitScript(() => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || Date.UTC(2026, 11, 28, 11)); Date.now = () => window.__T; });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); const tag = old ? 'old_' : '';
  const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T += 1000 / 30; f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* endless */ } }); }, s);
  const shot = async k => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: `${OUT}/${tag}${k}_${lang}.png` }); } };
  const shut = () => p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); });
  const G = () => p.evaluate(() => { const f = window.__farm; f.draw(); const s = document.querySelector('.gsheet:not([hidden])'); return { ...f.deco.guide.state(), kind: f.gameUI().kind, L: f.gameUI().o.lesson(), learn: f.game().data.learn, way: s ? s.querySelectorAll('.gtg-way .gwway-s').length : 0, off: s ? s.querySelectorAll('.gtg-off').length : 0, hens: s ? s.querySelectorAll('button.gtg-hen').length : 0 }; });
  const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null); await p.evaluate(() => window.__farm.pause(true)); await p.waitForTimeout(2000); await run(0.5); };
  await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&firstday&time=11:00`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.gsheet:not([hidden])'); await p.tap('.gsheet .gbtn'); await load(); await shut();
  await p.evaluate(old => { const f = window.__farm, g = f.game(); g.data.guide = { step: 6, done: true }; g.data.first = null; g.data.xp = f.xpFor(3) + 2; g.data.lvSeen = 3; if (old) delete g.data.learn; for (const x of g.data.birds) { x.trust = 0; delete x.sk; delete x.skd; } g.save(); }, old);
  await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await shut();
  await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 8); f.step(1 / 30, 4); f.deco.start('training_ground'); }); await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.6); await shut(); await run(0.4);
  let g = await G(); ok(tag + 'put down: its explanation at once, the arrow over it', (old ? g.L.go : g.L.k) === 'run' && !!g.card && (!!g.arrow || g.show), g); await shot('1_down');
  await p.evaluate(() => window.__farm.trainPick()); await run(0.4); g = await G(); ok(tag + 'its card: how it works in four pictures, every Shy hen can be picked', g.way === 4 && g.off === 0 && g.hens === 2, g); await shot('2_pick');
  const fit = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { over: [...s.querySelectorAll('.gwway-t, .gtg-n, .gbtn')].filter(x => x.scrollWidth > x.clientWidth + 1).map(x => x.textContent), low: Math.round(s.querySelector('.gtg-hens').getBoundingClientRect().bottom - innerHeight) }; }); ok(tag + '… nothing cut off', !fit.over.length && fit.low <= 0, fit);
  await p.evaluate(() => document.querySelector('button.gtg-hen').click()); await run(0.3); g = await G(); ok(tag + 'a hen picked: which run', g.kind === 'runpick', g); await p.evaluate(() => document.querySelector('button[data-run=course]').click()); await run(0.3); g = await G(); ok(tag + 'a run picked: on to its levels', ['crslv', 'trainhelp', 'arclv'].includes(g.kind), g.kind);
  const r = await p.evaluate(() => { const g = window.__farm.game(), h = g.data.birds.find(x => x.sex === 'h'), x0 = g.data.xp, r = g.skillRun(h.id, 'c', 1, 80); return { ok: !!r, xp: g.data.xp - x0, sk: h.sk }; }); ok(tag + 'a Shy hen\'s run counts: she learns, 2 XP', r.ok && r.xp === 2 && r.sk && r.sk.c > 0, r);
  await shut(); await p.evaluate(() => window.__farm.trainPick()); await run(0.3); g = await G(); ok(tag + 'after a first run: the pictures gone, 💡 there', g.way === 0 && await p.evaluate(() => !!document.querySelector('[data-tghow]')), g);
  await p.evaluate(() => document.querySelector('[data-tghow]').click()); await p.waitForTimeout(500); await run(0.2); ok(tag + '💡: How to play, Races', await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return window.__farm.gameUI().kind === 'howto' && s.querySelector('.gchip.on').dataset.tab === 'run' && !!s.querySelector('[data-how=run]') && s.querySelector('.ghow-pic').naturalWidth > 0; })); await shot('3_how');
  await p.evaluate(() => document.querySelector('[data-how=run]').click()); await run(1.5); g = await G(); ok(tag + 'Show me: the arrow over the training ground', g.L.go === 'run' && !!g.arrow, g);
  await p.reload({ waitUntil: 'domcontentloaded' }); await load(); ok(tag + 'a reload: nothing flagged, her level kept', await p.evaluate(() => { const g = window.__farm.game(); return !g.edited && g.data.birds.some(x => x.sk && x.sk.c > 0); }));
  await ctx.close();
}
ok('no page errors', !errs.length, errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);

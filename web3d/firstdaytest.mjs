// The game, release 1 step 10 (the first day): node firstdaytest.mjs   (LANG=fr; W, H; SHOTS=folder)
// A new farm (play.html?q=0&firstday: the tests' pages leave the first day out otherwise): the five pictures (titles, dots,
// Next, Let's go!); then the guide, "First day · 1 of 6": the first egg on its way, then collected (the arrow over its
// bubble), +10 coins; a hen cuddled (the arrow over her, then over ♥ Cuddle in her card); the wheat sown ("Show me" when
// its sign is off screen, then the arrow over it and over Sow); Today's jobs; the shop; "Your first day is done!" and the
// bonus; the guide gone, also after a reload. Another new farm: Skip in the pictures, Skip in the guide: gone for good. A
// save changed outside (the guide past its end) is checked and flagged. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 402), H = +(process.env.H || 874), SHOTS = process.env.SHOTS;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const T0 = new Date('2026-10-26T10:00:00Z').getTime();
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&firstday`;
const errs = [];
async function newPage() {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
  ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);      // (a running farm's frames are slow in the test browser's software drawing, Storybook's the more)
  await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
  return p;
}
let p = await newPage();
const run = (secs) => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (the arrow's bounce: endless) */ } }); }, secs);
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await p.waitForTimeout(2500); await run(0.5);
};
const shot = async name => { if (SHOTS) { await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: `${SHOTS}/firstday_${fr ? 'fr' : 'en'}_${W}x${H}_${name}.png`, timeout: 180000 }); } };
const kind = () => p.evaluate(() => window.__farm.gameUI().kind);
const G = () => p.evaluate(() => { window.__farm.draw(); return window.__farm.deco.guide.state(); });      // (drawn once more: a card that slid in, where it is now)
const coins = () => p.evaluate(() => window.__farm.game().data.coins);
const title = () => p.evaluate(() => document.querySelector('.gsheet h2').textContent);
const click = sel => p.evaluate(sel => document.querySelector(sel).click(), sel);
const start = async () => {
  await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
  await p.tap('.gsheet .gbtn');
  await load();
};
const TT = fr ? ['Votre basse-cour pour toujours', 'Œufs et poussins', 'Terres et nouvelles races', 'Rusty le renard', 'Concours, miel et plus encore'] : ['Your forever flock', 'Eggs and chicks', 'Land and new breeds', 'Rusty the fox', 'Shows, honey and more'];
const PIC = [1, 2, 3, 5, 4];      // (the fox's card, scene 5, fourth: 6 Nov 2026)
await start();
// the pictures
const seen = [];
for (let i = 0; i < 5; i++) {
  await p.waitForFunction(() => { const i = document.querySelector('.gintro-pic img'); return i && i.complete; }, null, { timeout: 20000 }).catch(() => {});
  seen.push([await title(), await p.evaluate(() => document.querySelectorAll('.gdots span').length), await p.evaluate(() => document.querySelector('.gstick .gbtn').textContent), await p.evaluate(() => { const i = document.querySelector('.gintro-pic img'); return i.naturalWidth > 0 ? i.src.split('/').pop().split('?')[0] : 'none'; })]);
  if (i === 0) await shot('1_picture');
  await click('.gstick .gbtn'); await run(0.2);
}
ok('a new farm: the five pictures (each shown), Next, then Let\'s go!', seen.every((x, i) => x[0] === TT[i] && x[1] === 5 && x[3] === PIC[i] + (fr && PIC[i] === 3 ? '-fr' : '') + '.webp') && (fr ? /C’est parti/ : /Let’s go/).test(seen[4][2]) && (await kind()) === null, seen);
let g = await G();
ok('then the guide: "First day · 1 of 6", the first egg on its way', g.on && g.step === 'eggs' && (fr ? /Premier jour · 1 sur 6/ : /First day · 1 of 6/).test(g.n) && (fr ? /premier œuf arrive/ : /first egg is on its way/).test(g.card), g);
await shot('2_guide');
// the first egg
for (let i = 0; i < 50 && !(await p.evaluate(() => window.__farm.game().data.coops[0].eggs)); i++) await run(5);
await run(1.5);
g = await G();
ok('the egg laid: the arrow over its bubble', g.step === 'eggs' && (fr ? /Ramassez votre premier œuf/ : /Collect your first egg/).test(g.card) && !!g.arrow, g);
await shot('3_egg');
let c0 = await coins();
await click('.gbub.geggs'); await run(0.5);
await p.waitForTimeout(900); await run(0.2);
g = await G();
const c1 = await coins();
ok('collected: the egg to the pantry, +10 coins for the step, on to feeding (the arrow over "Feed low")', g.step === 'feed' && c1 >= c0 + 10 && !!g.arrow && (fr ? /Vos poules ont faim/ : /Your hens are hungry/).test(g.card), { g, c0, c1 });
// feeding (24 Dec 2026): the feeder low, Grandma's sack of grain; its card says what to do; filled for nothing
const fd = () => p.evaluate(() => { const g = window.__farm.game(); return { left: g.feedLeft(g.data.coops[0]), grain: g.data.grain, coins: g.data.coins }; });
const f0 = await fd(); await click('.gbub.gfeed'); await run(0.3); g = await G();
const say = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'), e = s.querySelector('.gguide-in'), b = [...s.querySelectorAll('.gbtn')].find(x => !x.disabled && x.getBoundingClientRect().height > 0).getBoundingClientRect(), r = s.getBoundingClientRect(); return { say: e && e.textContent, btn: b.bottom <= Math.min(r.bottom, innerHeight) - 4, steps: s.querySelectorAll('.gwway-s').length, over: s.scrollWidth > s.clientWidth + 1 }; });
let sy = await say();
ok('the feeder low, a sack of grain: its card says what to do, the arrow over Fill it (free), in sight', Math.abs(f0.left - 0.2) < 0.02 && f0.grain === 8 && (await kind()) === 'feeder' && !!g.arrow && (fr ? /sac de grain/ : /sack of grain/).test(sy.say || '') && sy.btn && !sy.over, { f0, g, sy });
await shot('3b_feed');
await click('.gsheet [data-fill]'); await run(0.5); const f1 = await fd(); g = await G();
for (let i = 0; i < 20 && ((await kind()) === 'levelup' || g.step !== 'sow'); i++) { if ((await kind()) === 'levelup') await p.evaluate(() => window.__farm.gameUI().close()); await run(1); g = await G(); }
ok('filled with the grain, +10 coins, on to the wheat', f1.left > 0.98 && f1.grain < 1 && g.step === 'sow' && f1.coins === f0.coins + 10, { f0, f1, g });
// the wheat: Show me if its sign is off screen
await p.evaluate(() => { const f = window.__farm; f.lookAt(f.view.target.x + 6, f.view.target.z + 6, 2.6); }); await run(0.3);
g = await G();
for (let k = 0; k < 20 && !g.show && !g.arrow; k++) { await p.waitForTimeout(500); await run(0.1); g = await G(); }      // (the guide looks again on the next frames: slower on GitHub, 5 Dec)
const showMe = g.show;
if (g.show) { await click('.gguide-show'); await run(1.5); }
g = await G();
for (let k = 0; k < 20 && showMe && !g.arrow; k++) { await p.waitForTimeout(500); await run(0.1); g = await G(); }
ok('the wheat\'s sign off screen: "Show me" brings it into view, the arrow over it', showMe && !!g.arrow && !g.show, showMe && g.arrow ? g : { g, showMe, why: await p.evaluate(() => { const f = window.__farm; return { open: f.gameUI().isOpen, sheet: (document.querySelector('.gsheet:not([hidden]) h2, .gsheet:not([hidden]) .gtitle') || {}).textContent || null, hint: (document.getElementById('hint') || {}).textContent || '', moment: f.game().data.moment || null, pills: [...document.querySelectorAll('.gpill, .gtag')].map(e => e.textContent).slice(0, 4) }; }) });      // (on GitHub only, 5 Dec: what's up instead)
await shot('5_sow');
await click('.gbub.gwheat'); await run(0.3);
g = await G();
sy = await say();
ok('its card: what the wheat is for (four little pictures), what to do, the arrow over Sow, in sight', (await kind()) === 'wheat' && !!g.arrow && sy.steps === 4 && !!sy.say && sy.btn && !sy.over, { g, sy });
await shot('5b_wheat');
c0 = await coins();
await click('.gsheet .gbtn'); await run(0.5);
g = await G();
ok('sown: −20 and +10 coins, on to a cuddle (an arrow over a hen, or "Show me")', g.step === 'cuddle' && (await coins()) === c0 - 20 + 10 && (!!g.arrow || g.show), { g, c: await coins(), c0 });
if (g.show) { await click('.gguide-show'); await run(1.5); }
for (let i = 0; i < 3 && (await kind()) === 'levelup'; i++) { await p.evaluate(() => window.__farm.gameUI().close()); await run(2.0); }
// a cuddle: tap the hen the arrow's over, then ♥ Cuddle
const where = () => p.evaluate(() => { const f = window.__farm, T = f.deco.guide.target(); return T.world ? f.screenOf(T.world[0], T.world[2], T.world[1] - 0.35) : null; });
for (let i = 0; i < 6 && (await kind()) !== 'bird'; i++) { if (await kind()) { await p.evaluate(() => window.__farm.gameUI().close()); await run(1.5); } const tgt = await where(); if (tgt) await p.touchscreen.tap(tgt.x, tgt.y); await run(0.4); }      // (the farmer may be in front of her: again a moment later)
g = await G();
ok('her card: the guide card out of the way, the arrow over ♥ Cuddle', (await kind()) === 'bird' && !g.card && !!g.arrow, { kind: await kind(), g });
await shot('4_cuddle');
c0 = await coins();
await click('.gsheet .gcuddle'); await run(0.5);
g = await G();
ok('cuddled: +10 coins, on to Today\'s jobs (the arrow over the clipboard)', g.step === 'jobs' && (await coins()) === c0 + 10, { g, c: await coins(), c0 });
await shot('6_jobs');
await click('.gbar .gjobs'); await run(0.3);
g = await G();
ok('Today\'s jobs opened: on to the shop, waiting while the card is open', g.step === 'shop' && !g.card && !g.arrow, g);
await p.evaluate(() => window.__farm.gameUI().close()); await run(2.0);
const lvUp = await p.evaluate(() => window.__farm.game().level);      // (level 2 comes with the feeding or the wheat since 24 Dec 2026, its card closed above)
ok('the first day\'s XP: level 2 or more by now', lvUp >= 2, lvUp);
for (let i = 0; i < 3 && (await kind()) === 'levelup'; i++) { await p.evaluate(() => window.__farm.gameUI().close()); await run(2.0); }
g = await G();
ok('the card closed: the arrow over the coins', !!g.arrow && (fr ? /Touchez vos pièces/ : /Tap your coins/).test(g.card), g);
await shot('7_shop');
c0 = await coins();
await click('.gbar .gpill:not(.glvl)'); await run(0.3);
const sh = await p.evaluate(() => ({ tab: (document.querySelector('.gshop-tabs .on') || {}).dataset?.tab, come: [...document.querySelectorAll('[data-come]')].map(c => c.dataset.come), lv: (document.querySelector('[data-come=sil]') || {}).textContent, pay: document.querySelectorAll('.gsheet .gpay').length }));
ok('the shop opens on the chickens to come, each with its level, nothing for real money', sh.tab === 'hens' && sh.come.length >= 10 && (fr ? /Niveau 6/ : /Level 6/).test(sh.lv) && !sh.pay, sh);
await p.evaluate(() => window.__farm.gameUI().close()); await run(1);
for (let i = 0; i < 40 && !(fr ? /premier jour est terminé/ : /first day is done/).test(await p.evaluate(() => document.getElementById('hint').textContent)); i++) await run(1);
g = await G();
const w = await p.evaluate(() => document.getElementById('hint').textContent);
ok('the shop: "Your first day is done!", +10 and the bonus +30, the guide gone', !g.step && !g.card && !g.arrow && (await coins()) === c0 + 40 && (fr ? /premier jour est terminé ! \+40 pièces/ : /first day is done! \+40 coins/).test(w), { g, w, c: await coins(), c0 });
await p.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }); await load();
g = await G();
ok('a reload: no guide', !g.step && !g.card && (await kind()) !== 'intro', g);
// another new farm: Skip, Skip
await p.context().close();
p = await newPage();
await start();
await click('.gstick .gbtn.galt'); await run(0.3);
g = await G();
ok('another new farm: Skip in the pictures: the guide', (await kind()) === null && g.step === 'eggs' && !!g.card, g);
await click('.gguide-skip'); await run(0.3);
g = await G();
await p.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }); await load();
const g2 = await G();
ok('Skip in the guide: gone, also after a reload', !g.step && !g.card && !g2.step && !g2.card, { g, g2 });
// a save changed outside
await p.evaluate(() => { const raw = JSON.parse(localStorage.getItem('ff3d.farm')); raw.d.guide = { step: 99, done: false }; localStorage.setItem('ff3d.farm', JSON.stringify(raw)); });
await p.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }); await load();
const ed = await p.evaluate(() => { const g = window.__farm.game(); return { edited: g.edited, guide: g.data.guide }; });
ok('a guide past its end: checked and flagged', ed.edited && ed.guide.step === 6 && ed.guide.done, ed);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
await b.close();

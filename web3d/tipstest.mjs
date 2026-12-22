// The first-time tips (14 Dec 2026, Audrey: "When you start the game, are all the features guided?", her "First-time tip
// cards", "Yes, put them in"): ./withserver.sh node tipstest.mjs [OUT]   (LANG=fr; W, H; PORT; sideways with an iPhone's
// side room). Each of the seven cards: its picture there, its words in the language, on the screen whole, Got it. A farm at
// level 1: none; at level 2, a moment in: the golden egg's, shown once, kept; another due the same visit: not until the next;
// a card open: none; the next visit: the next due (a best friend's tricks), its picture; the save's checks keep only the game's own. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/tipstest', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&tips&time=11:00`;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
await ctx.addInitScript(() => { try { if (!localStorage.getItem('ff3d.age')) localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: { left: 62, top: 0, right: 62, bottom: 20 } });
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const wait = ms => p.waitForTimeout(ms);
const ready = () => p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.tap('.gsheet .gbtn');
await ready();
await p.evaluate(() => { const g = window.__farm.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); window.__farm.gameUI().close(); });
// each card: its picture, its words, whole on the screen
const look = () => p.evaluate(() => {
  const s = document.querySelector('.gsheet:not([hidden])'); if (!s || !s.classList.contains('gtip')) return null;
  const R = s.getBoundingClientRect(), im = s.querySelector('.gtip-pic img'), sv = s.querySelector('.gtip-pic svg, .gtip-emo'), t = s.querySelector('.gtip-t'), btn = s.querySelector('[data-tip]'), body = s.querySelector('.gsheet-body');
  return { title: (s.querySelector('h2') || {}).textContent, text: t && t.textContent, pic: im ? (im.complete && im.naturalWidth > 0) : !!sv, inside: R.left >= 0 && R.right <= innerWidth && R.top >= 0 && R.bottom <= innerHeight, scrolls: body.scrollHeight > body.clientHeight + 2, ok: btn && btn.textContent, cut: t && t.scrollWidth > t.clientWidth + 2 };
});
const WANT = fr ? { rarefish: /Poissons rares/, goldegg: /œuf d’or/, tricks: /Olive a toute confiance/, apple: /pommier de Nutmeg/, honey: /miel/, jobs: /Arthur peut faire la tournée/, mile: /Objectifs/ }
  : { rarefish: /Rare fish/, goldegg: /golden egg/, tricks: /Olive trusts you/, apple: /Nutmeg’s apple tree/, honey: /Honey/, jobs: /Arthur can do the rounds/, mile: /Milestones/ };
for (const [id, v] of [['rarefish', {}], ['goldegg', {}], ['tricks', { name: 'Olive' }], ['apple', { name: 'Nutmeg' }], ['honey', {}], ['jobs', { farmer: 'Arthur' }], ['mile', {}]]) {
  await p.evaluate(([id, v]) => { const u = window.__farm.gameUI(); u.close(); u.tipCard(id, v); }, [id, v]);
  await wait(1200); await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
  const c = await look();
  ok(`${id}: its picture, its words in ${fr ? 'French' : 'English'}, whole on the screen, nothing to scroll, ${fr ? 'Compris' : 'Got it'}`, !!c && c.pic && WANT[id].test(c.title) && c.text.length > 40 && c.inside && !c.scrolls && !c.cut && c.ok === (fr ? 'Compris' : 'Got it'), c);
  await p.screenshot({ path: `${OUT}/tip_${fr ? 'fr' : 'en'}_${id}.png` });
}
await p.evaluate(() => window.__farm.gameUI().close());
// when: level 1, none; level 2, the golden egg's; once
let T = await p.evaluate(() => window.__farm.tips());
ok('level 1: no tip due', !T.due && !T.shown, T);
await p.evaluate(() => { const g = window.__farm.game(); g.data.xp = window.__farm.xpFor(2) + 1; g.data.lvSeen = 2; g.save(); window.__farm.gameUI().refresh(); if (window.__farm.settings) window.__farm.settings(); else window.__farm.gameUI().settings(); }); await wait(400);      // (in one go: between the two, the tip could come first and the card then cover it)
await wait(4500);      // (more than the game's every-3-seconds look for a tip)
ok('a card open: no tip over it', (await p.evaluate(() => window.__farm.gameUI().kind)) !== 'tip' && !(await p.evaluate(() => window.__farm.tips().shown)));
await p.evaluate(() => window.__farm.gameUI().close());
const shown = await p.waitForFunction(() => window.__farm.gameUI().kind === 'tip', null, { timeout: 15000 }).then(() => true).catch(() => false); await wait(500);      // (by itself, once nothing's open)
let c = await look();
T = await p.evaluate(() => window.__farm.tips());
ok('level 2, the card closed, nothing going on: the golden egg\'s tip by itself, marked shown', shown && !!c && WANT.goldegg.test(c.title) && T.seen.includes('goldegg'), { c, T });
await p.tap('.gsheet [data-tip]'); await wait(400);
const hen = await p.evaluate(() => { const g = window.__farm.game(), h = g.data.birds.find(x => x.sex === 'h'); h.trust = 15; g.save(); return h.name; });
await wait(4500); const again = await p.evaluate(() => window.__farm.gameUI().kind === 'tip');
ok('Got it: closed; a best friend now, her tip due too, but one tip a visit: not now', !again && (await p.evaluate(() => window.__farm.gameUI().isOpen)) === false && (await p.evaluate(() => window.__farm.tips().due && window.__farm.tips().due.id)) === 'tricks');
// the next visit
await p.reload({ waitUntil: 'domcontentloaded' }); await ready(); await wait(600);
const next = await p.waitForFunction(() => window.__farm.tips().shown && window.__farm.gameUI().kind === 'tip', null, { timeout: 15000 }).then(() => true).catch(() => false); await wait(800);      // (by itself, a moment in)
c = await look();
T = await p.evaluate(() => window.__farm.tips());
ok('the next visit: by itself, a moment in, the next one due, her tricks\' with her name, its picture; the golden egg\'s not again', next && !!c && c.title.includes(hen) && c.pic && T.seen.includes('goldegg') && T.seen.includes('tricks'), { c, T, hen });
await p.screenshot({ path: `${OUT}/tip_${fr ? 'fr' : 'en'}_tricks_shown.png` });
// the save's checks
const { checkFarm } = await import('./src/game.js');
const kept = checkFarm({ v: 1, tips: ['goldegg', 'honey', 'honey', 'nope', 7, '<b>'] }).tips, none = checkFarm({ v: 1, tips: 'x' }).tips;
ok('the save\'s checks: only the game\'s own tips, once each', JSON.stringify(kept) === '["goldegg","honey"]' && none === undefined, { kept, none });
ok('no page errors', errs.length === 0, errs.slice(0, 3));
await b.close();
console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);

// Apple's rating stars after a win (14 Dec 2026, Audrey: "Ask for a rating after a win", her yes to the rules):
// ./withserver.sh node reviewtest.mjs [OUT]   (LANG=fr; W, H; PORT)
// With Apple's sheet stood in by a fake (window.__fakeReview, as the app's FFReview plugin): a rosette's results card
// closed, or a Sunday game's won, asks once the farm has been played on 3 different days, a moment after the card closes;
// not again within 4 months; not before 3 days; not for a second place; never for a player under 13; never on the website
// (no app, no fake). The days played counted once a day at the saves; the save's checks keep only sane values. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/reviewtest', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const wait = ms => p.waitForTimeout(ms);
const ready = () => p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.tap('.gsheet .gbtn');
await ready();
await p.evaluate(() => { const g = window.__farm.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); window.__farm.gameUI().close(); });
const rv = () => p.evaluate(() => ({ ...(window.__farm.game().data.rv || {}) }));
// the website: no app, no fake: nothing asked, nothing marked
const win = (kind, place = 1) => p.evaluate(({ kind, place }) => {
  const F = window.__farm, ui = F.gameUI(), g = F.game(), hen = g.data.birds.find(x => x.sex === 'h') || g.data.birds[0];
  if (kind === 'show') ui.showResults([{ bird: hen.id, place, id: 'v1', of: 6, coins: 40, xp: 5 }]);
  else ui.sunResult({ game: 'race', cls: 'v', score: 80, play: 40, form: 40, place, coins: 50, xp: 2, rivals: [] }, hen.name);
  ui.close(); ui.close();
}, { kind, place });
let r0 = await rv();
ok('a farm played today: one day counted', r0.d === 1 && /^\d{8}$/.test(r0.k) && !r0.t, r0);
await p.evaluate(() => { window.__farm.game().data.rv.d = 3; });
await win('show'); await wait(3500);
r0 = await rv();
ok('the website (not the app): nothing asked after a win', !r0.t, r0);
// the app (Apple's sheet stood in by a fake)
await p.evaluate(() => { window.__fakeReview = { n: 0, ask() { this.n++; return Promise.resolve({ asked: true }); } }; });
const asked = () => p.evaluate(() => window.__fakeReview.n);
await p.evaluate(() => { window.__farm.game().data.rv.d = 2; });
await win('show'); await wait(3500);
ok('2 days played: not yet', (await asked()) === 0);
await p.evaluate(() => { window.__farm.game().data.rv.d = 3; });
await win('show', 2); await wait(3500);
ok('3 days played, a second place: not asked', (await asked()) === 0);
await p.evaluate(() => { localStorage.setItem('ff3d.age', JSON.stringify({ b: 'child', by: 'asked' })); });
// (the age band is read by the game's Age at start: a reload with a child's band)
await p.reload({ waitUntil: 'domcontentloaded' }); await ready(); await wait(800);
await p.evaluate(() => { window.__fakeReview = { n: 0, ask() { this.n++; return Promise.resolve({ asked: true }); } }; const g = window.__farm.game(); g.data.rv = { d: 5, k: g.data.rv.k, t: 0 }; window.__farm.gameUI().close(); });
const band = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('ff3d.age')).b; } catch (e) { return null; } });
await win('show'); await wait(3500);
ok('a player under 13: never asked', band === 'child' && (await asked()) === 0, band);
await p.evaluate(() => localStorage.removeItem('ff3d.age'));
await p.reload({ waitUntil: 'domcontentloaded' }); await ready(); await wait(800);
await p.evaluate(() => { window.__fakeReview = { n: 0, ask() { this.n++; return Promise.resolve({ asked: true }); } }; const g = window.__farm.game(); g.data.rv = { d: 3, k: g.data.rv.k, t: 0 }; window.__farm.gameUI().close(); });
const t0 = Date.now();
await win('show');
await wait(300);
ok('a rosette: not at once (the card just closed)', (await asked()) === 0);
await wait(3200);
r0 = await rv();
ok('a moment later: Apple\'s stars asked for once, the time kept', (await asked()) === 1 && r0.t >= t0, r0);
await win('sun'); await wait(3500);
ok('a Sunday game won the same day: not again', (await asked()) === 1);
await p.evaluate(() => { const g = window.__farm.game(); g.data.rv.t = Date.now() - 119 * 86400e3; });
await win('sun'); await wait(3500);
ok('119 days later: still not', (await asked()) === 1);
await p.evaluate(() => { const g = window.__farm.game(); g.data.rv.t = Date.now() - 121 * 86400e3; window.__farm.gameUI().close(); });
await win('sun'); await wait(3500);
ok('121 days later, a Sunday game won: asked again', (await asked()) === 2);
// the days counted: once a day, at the saves
const days = await p.evaluate(() => { const g = window.__farm.game(), R = g.data.rv, d0 = R.d; g.save(); g.save(); const same = R.d; R.k = '20200101'; g.save(); return { d0, same, next: R.d }; });
ok('the days played: once a day (two saves the same day: no more; a new day: one more)', days.same === days.d0 && days.next === days.d0 + 1, days);
// the save's checks
const ck = await p.evaluate(() => {
  const g = window.__farm.game(), now = Date.now(), raw = JSON.parse(localStorage.getItem('ff3d.farm'));
  return { has: !!(raw && raw.d && raw.d.rv), d: raw && raw.d && raw.d.rv && raw.d.rv.d };
});
ok('kept with the farm', ck.has && ck.d >= 3, ck);
const { checkFarm } = await import('./src/game.js');
const now = Date.now(), good = checkFarm({ v: 1, rv: { d: 4, k: '20261213', t: now - 1000 } }, now).rv, bad = checkFarm({ v: 1, rv: { d: 'lots', k: '<b>', t: now + 9e12 } }, now).rv, none = checkFarm({ v: 1 }, now).rv;
ok('the save\'s checks: sane values kept, the rest made safe', good.d === 4 && good.k === '20261213' && good.t === now - 1000 && bad.d === 0 && bad.k === '' && bad.t === 0 && none === undefined, { good, bad, none });
await p.screenshot({ path: `${OUT}/review_${fr ? 'fr' : 'en'}_${W}x${H}.png` });
ok('no page errors', errs.length === 0, errs.slice(0, 3));
await b.close();
console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);

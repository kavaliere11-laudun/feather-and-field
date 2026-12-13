// Players in Canada (13 Dec 2026, the January update; Audrey, 6 Dec: "Ok with your recommendation"; age.js):
// ./withserver.sh node canadatest.mjs [OUT]   (W, H: 874 x 402, sideways; LANG=fr; PORT)
// Quebec's law: a parent's consent under 14, no adverts aimed at children under 13. The pretend account (?account=fake);
// in the app, the App Store's country, the videos and Apple's age range pretended (window.__fakeStore, __fakeAds, __fakeAge).
//  1. The site in Canada (Toronto's time zone): My account asks the year first; a year making them 13: "… for players aged
//     14 and over", no buttons; kept as the age group and "in Canada" (no year).
//  2. The same year outside Canada (London): Google's button, as before (13 and over).
//  3. In Canada, an adult: Google's button.
//  4. The phone's region alone (fr-CA, London's time zone): in Canada.
//  5. The app, the App Store of Canada (the phone set to London): in Canada once the store answers; Free coins' Watch asks
//     the year; under 13: no video (nothing asked of Google), the card says the videos are for 13 and over, no button.
//  6. The app, the UK's App Store, under 13: the video, child-directed (as before).
//  7. Once seen in Canada, kept: the phone back in London, still in Canada; a made-up "in Canada" (not a plain true) not
//     believed; a made-up age group with "in Canada": asked again, still in Canada.
//  8. Apple's ranges: 13-14 counts as 13 (under 14 in Canada), 15-17 as 14 to 17. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
import { bandOfYear, bandOfRange } from './src/age.js';
const OUT = process.argv[2] || '/tmp/claude-0/farmer/canadatest', W = +(process.env.W || 874), H = +(process.env.H || 402), LANG = process.env.LANG || 'en';
fs.mkdirSync(OUT, { recursive: true });
const PORT = process.env.PORT || 8770, sfx = LANG !== 'en' ? '_' + LANG : '', fr = LANG === 'fr';
const URL0 = `http://localhost:${PORT}/play.html?q=0&time=11:00&account=fake` + (LANG !== 'en' ? '&lang=' + LANG : '');
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 300) : '')); if (!cond) fails++; };
const Y = new Date().getFullYear();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
// o: { tz, locale, app: null | { store: 'CAN'|'GBR' }, age: stored ff3d.age before the page (a string) }
async function phone(o) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: o.locale || (fr ? 'fr-FR' : 'en-GB'), timezoneId: o.tz || 'Europe/London' });
  ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
  await ctx.exposeFunction('__fakeCloud', () => null);
  if (o.age !== undefined) await ctx.addInitScript(a => { if (!sessionStorage.getItem('__aged')) { localStorage.setItem('ff3d.age', a); sessionStorage.setItem('__aged', '1'); } }, o.age);
  if (o.app) await ctx.addInitScript(app => {
    window.__ffApp = true; window.__adCalls = [];
    window.__fakeAge = { hello: async () => ({ v: 1, api: true }), required: async () => ({ required: false, api: true }), range: async () => ({ status: 'declined' }) };
    window.__fakeAds = { hello: async () => ({ v: 1, privacy: false }), watch: async o => { window.__adCalls.push(o); await new Promise(r => setTimeout(r, 300)); return { earned: true, privacy: false }; }, choices: async () => ({ shown: false }) };
    window.__fakeStore = { products: async o => ({ products: o.ids.map(id => ({ id, price: '$1.99' })) }), owned: async () => ({ ids: [] }), buy: async () => ({ state: 'cancelled', ids: [] }), restore: async () => ({ ids: [] }),
      pending: async () => ({ list: [] }), finish: async () => ({}), hello: async () => ({ v: 1 }), storefront: async () => { await new Promise(r => setTimeout(r, 400)); return { store: app.store }; } };
    window.__fakeNative = { apple: async () => ({ idToken: 'apple-token', name: 'Sam Field', email: '' }), google: async () => ({ idToken: 'google-token' }) };
  }, o.app);
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await p.goto(URL0, { waitUntil: 'domcontentloaded', timeout: 120000 });
  return p;
}
const farmOpen = p => p.waitForFunction(() => window.__farm && window.__farm.game && document.getElementById('loading') === null, null, { timeout: 180000 });
async function newFarm(p) {
  await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
  await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
  await farmOpen(p);
  await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); f.gameUI().close(); f.gameUI().refresh(); });
}
async function until(p, fn, arg, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) { try { if (await p.evaluate(fn, arg)) return true; } catch (e) { /* */ } await p.waitForTimeout(200); }
  return false;
}
const settings = async p => { await p.evaluate(() => { window.__farm.gameUI().close(); window.__farm.gameUI().settings(); }); await p.waitForTimeout(300); await p.evaluate(() => document.querySelector('.gsheet .gacct').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200); };
const acct = p => p.evaluate(() => {
  const c = document.querySelector('.gsheet .gacct'); if (!c) return null;
  return { ask: !!c.querySelector('.gage'), ins: [...c.querySelectorAll('.gacct-in')].map(x => x.className.includes('gacct-apple') ? 'apple' : 'google'), kids: (c.querySelector('.gacct-kids') || {}).textContent || null };
});
const answer = (p, y, where = '.gsheet:not([hidden])') => p.evaluate(([y, w]) => { const q = document.querySelector(w + ' .gage'), s = q.querySelector('select'); s.value = String(y); s.dispatchEvent(new Event('change')); q.querySelector('.gage-ok').click(); }, [y, where]);
const stored = p => p.evaluate(() => JSON.parse(localStorage.getItem('ff3d.age') || 'null'));
const AGE = p => p.evaluate(() => window.__farm.age());
const shot = async (p, n) => { await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } })); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/${n}${sfx}.png` }); };
const kids14 = fr ? /14 ans et plus/ : /aged 14 and over/;

// ---- 1: the site in Canada, a 13-year-old's year
const A = await phone({ tz: 'America/Toronto' });
await newFarm(A);
ok('1: in Canada (Toronto\'s time zone), nothing else known yet', (await AGE(A)).ca === true && (await AGE(A)).band === null, await AGE(A));
await settings(A);
let c = await acct(A);
ok('1: My account asks the year first, no buttons', c && c.ask && c.ins.length === 0, c);
await answer(A, Y - 14); await A.waitForTimeout(400);
c = await acct(A);
ok('1: a year making them 13: "… for players aged 14 and over", no buttons', c && !c.ask && c.ins.length === 0 && kids14.test(c.kids || ''), c);
await shot(A, '1_canada_13');
let st = await stored(A);
ok('1: kept: the age group and "in Canada" only, no year', st && st.b === 'young' && st.by === 'asked' && st.ca === true && Object.keys(st).length === 3, st);
ok('1: no sign-in suggested a few days in', await A.evaluate(() => { const g = window.__farm.game(); g.data.made = Date.now() - 5 * 86400e3; return window.__farm.account().nudge === false; }));
ok('1: no page errors', A.errs.length === 0, A.errs);
await A.context().close();

// ---- 2: the same year outside Canada
const B = await phone({});
await newFarm(B);
await settings(B);
await answer(B, Y - 14); await B.waitForTimeout(400);
c = await acct(B);
ok('2: outside Canada, the same year: Google\'s button, as before', c && c.ins.join() === 'google' && !c.kids, c);
st = await stored(B);
ok('2: kept without "in Canada"', st && st.b === 'young' && !('ca' in st), st);
await B.context().close();

// ---- 3: in Canada, an adult
const C = await phone({ tz: 'America/Vancouver' });
await newFarm(C);
await settings(C);
await answer(C, Y - 30); await C.waitForTimeout(400);
c = await acct(C);
ok('3: in Canada, an adult: Google\'s button', c && c.ins.join() === 'google' && !c.kids, c);
await C.context().close();

// ---- 4: the phone's region alone
const D = await phone({ locale: 'fr-CA' });
await newFarm(D);
ok('4: the phone set to French (Canada), London\'s time zone: in Canada', (await AGE(D)).ca === true, await AGE(D));
await D.context().close();

// ---- 5: the app, Canada's App Store, under 13
const E = await phone({ app: { store: 'CAN' } });
await newFarm(E);
ok('5: the app: in Canada once the App Store answers (the phone set to London)', await until(E, () => window.__farm.age().ca === true), await AGE(E));
await E.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(4) + 5; g.data.lvSeen = 4; g.save(); f.gameUI().close(); f.deco.shop(); const t = [...document.querySelectorAll('.gsheet:not([hidden]) .gchip')].find(x => x.dataset.tab === 'coins'); if (t) t.click(); });
await E.waitForTimeout(300);
ok('5: Free coins: the Watch button while the age isn\'t known', await E.evaluate(() => !!document.querySelector('.gsheet:not([hidden]) .gfree .giap-watch')));
await E.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gfree .giap-watch').click());
await E.waitForTimeout(200);
ok('5: Watch: the year asked first, no video yet', await E.evaluate(() => !!document.querySelector('.gfree .gage') && window.__adCalls.length === 0));
await answer(E, Y - 10, '.gfree'); await E.waitForTimeout(1200);
const fc = await E.evaluate(() => { const f = document.querySelector('.gsheet:not([hidden]) .gfree'); if (f) f.scrollIntoView({ block: 'center' }); return f && { btn: !!f.querySelector('.giap-watch'), kids: (f.querySelector('.gfree-kids') || {}).textContent || null, calls: window.__adCalls.length }; });
ok('5: under 13 in Canada: no video, nothing asked of Google; the card says the videos are for 13 and over, no button', fc && !fc.btn && fc.calls === 0 && (fr ? /13 ans et plus/ : /13 and over/).test(fc.kids || ''), fc);
await shot(E, '5_canada_coins_child');
ok('5: no page errors', E.errs.length === 0, E.errs);
await E.context().close();

// ---- 6: the app, the UK's App Store, under 13: the video, child-directed
const F = await phone({ app: { store: 'GBR' } });
await newFarm(F);
await F.waitForTimeout(800);
ok('6: the UK\'s App Store: not in Canada', (await AGE(F)).ca === false);
await F.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(4) + 5; g.data.lvSeen = 4; g.save(); f.gameUI().close(); f.deco.shop(); const t = [...document.querySelectorAll('.gsheet:not([hidden]) .gchip')].find(x => x.dataset.tab === 'coins'); if (t) t.click(); });
await F.waitForTimeout(300);
await F.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gfree .giap-watch').click()); await F.waitForTimeout(200);
await answer(F, Y - 10, '.gfree');
ok('6: under 13 outside Canada: the video plays, child-directed', await until(F, () => window.__adCalls.length === 1) && (await F.evaluate(() => window.__adCalls[0].child)) === true, await F.evaluate(() => window.__adCalls));
await F.context().close();

// ---- 7: kept once seen; made-up notes not believed
const G = await phone({ age: JSON.stringify({ b: 'young', by: 'asked', ca: true }) });
await newFarm(G);
await settings(G);
c = await acct(G);
ok('7: seen in Canada before, the phone now in London: still in Canada, no buttons for a 13-year-old', (await AGE(G)).ca === true && c.ins.length === 0 && kids14.test(c.kids || ''), c);
await G.context().close();
const H2 = await phone({ age: JSON.stringify({ b: 'young', by: 'asked', ca: 'yes' }) });
await newFarm(H2);
ok('7: a made-up "in Canada" (not a plain true): not believed', (await AGE(H2)).ca === false && (await AGE(H2)).band === 'young', await AGE(H2));
await H2.context().close();
const I = await phone({ age: JSON.stringify({ b: 'baby', by: 'asked', ca: true }) });
await newFarm(I);
ok('7: a made-up age group with "in Canada": asked again, still in Canada', (await AGE(I)).band === null && (await AGE(I)).ca === true, await AGE(I));
await I.context().close();

// ---- 8: Apple's ranges (gates 13, 15, 18) and the years on the edge
const R = [bandOfRange({ upper: 12 }), bandOfRange({ lower: 13, upper: 14 }), bandOfRange({ lower: 15, upper: 17 }), bandOfRange({ lower: 18 })];
ok('8: Apple\'s ranges: under 13, 13-14 (under 14 in Canada), 15-17, 18+', R.join() === 'child,young,teen,adult', R);
const yrs = [13, 14, 15, 18, 19].map(a => bandOfYear(Y - a));
ok('8: the years on the edge to the younger side: 13 child, 14 young, 15 and 18 teen, 19 adult', yrs.join() === 'child,young,teen,teen,adult', yrs);
await b.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);

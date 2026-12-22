// The US safety net (age.js inUS, 22 Dec 2026): on the American App Store, from 1 January 2027, Apple's age range asked at
// the start even when Apple doesn't say the law asks for it. ./withserver.sh node ageustest.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const PORT = process.env.PORT || 8770, W = +(process.env.W || 874), H = +(process.env.H || 402), DAY = 864e5;
let fails = 0;
const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 300) : '')); if (!c) fails++; };
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function phone(o) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: 'en-US', timezoneId: 'America/Los_Angeles' });
  ctx.setDefaultTimeout(180000);
  await ctx.addInitScript(o0 => {
    const m = () => ({ ...o0, ...JSON.parse(sessionStorage.getItem('__m') || '{}') }), now = Date.now.bind(Date), t0 = now();
    Date.now = () => m().at + (now() - t0);
    window.__ffApp = true; window.__calls = []; window.__open = 0; window.__two = false;
    window.__fakeAge = { hello: async () => ({ v: 1, api: true }), required: async () => { window.__calls.push('required'); return { required: m().law, api: true }; },
      range: async () => { window.__calls.push('range'); if (++window.__open > 1) window.__two = true; await new Promise(r => setTimeout(r, 300)); window.__open--; const a = m().apple; return a === 'declined' ? { status: a } : a === 'child' ? { status: 'sharing', upper: 13 } : { status: 'sharing', lower: 18 }; } };
    window.__fakeStore = { products: async () => ({ products: [] }), owned: async () => ({ ids: [] }), buy: async () => ({ state: 'cancelled', ids: [] }), restore: async () => ({ ids: [] }), pending: async () => ({ list: [] }), finish: async () => ({}), hello: async () => ({ v: 1 }), storefront: async () => ({ store: m().store }) };
  }, { law: false, apple: 'adult', store: 'USA', at: Date.UTC(2027, 0, 5, 20), ...o });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  p.open = async () => { await p.waitForFunction(() => window.__farm && window.__farm.game && !document.getElementById('loading')); await p.waitForTimeout(2500); };
  await p.goto(`http://localhost:${PORT}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click()); await p.open();
  p.again = async m => { await p.evaluate(m => sessionStorage.setItem('__m', JSON.stringify(m)), m); await p.reload({ waitUntil: 'domcontentloaded' }); await p.open(); };
  p.see = () => p.evaluate(() => ({ calls: window.__calls.join(), two: window.__two, band: window.__farm.age().band, kept: localStorage.getItem('ff3d.age'), no: localStorage.getItem('ff3d.ageus') }));
  return p;
}
const at = Date.UTC(2027, 0, 5, 20);
let p = await phone({ apple: 'child' }), s = await p.see();
ok('American store, 2027, Apple silent: asked once, under 13 used, nothing kept', s.calls === 'required,range' && s.band === 'child' && !s.kept && !s.no, s);
await p.again({ apple: 'declined' }); s = await p.see();
ok('declined: nothing assumed, the date noted', s.calls === 'required,range' && s.band === null && +s.no > 0, s);
await p.again({ apple: 'declined', at: at + 3 * DAY }); s = await p.see();
ok('three days on: not asked again', s.calls === 'required', s);
await p.again({ apple: 'adult', at: at + 40 * DAY }); s = await p.see();
ok('after 30 days: asked again, shared: adult', s.calls === 'required,range' && s.band === 'adult' && !s.no, s);
await p.again({ law: true, apple: 'adult' }); s = await p.see();
ok('Apple says the law asks: its own way, one sheet only', s.calls === 'required,range' && !s.two && s.band === 'adult', s);
await p.again({ at: Date.UTC(2026, 11, 28) }); s = await p.see();
ok('before 1 January 2027: not asked', s.calls === 'required', s);
await p.again({ store: 'GBR' }); s = await p.see();
ok('the British store: not asked', s.calls === 'required', s);
ok('no page errors', !p.errs.length, p.errs);
await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);

// Every card on every screen (4 Dec 2026, after Audrey's "CTa cut" on her Mac and "Take it off doesn't look like a CTa"):
// ./withserver.sh node screenstest.mjs [OUT]   (LANG=fr or de; SIZES=874x402,1288x592; ONLY=coop,shop)
// A farm well on (level 20, coins, the Christmas dress and a winter building owned, Apple's prices stood in for), and each card
// opened the way she opens it (the side buttons; a coop tapped; the farmer; Settings; each of the shop's shelves), on four
// screens: a phone sideways (874x402), a small phone (667x375), an iPad (1180x820) and her Mac's window (1288x592). On each:
// every button whole on the screen and inside its card, its words not cut; every button that can be tapped looks like one
// (a face of its own against what's behind it, or a ring); nothing in the card wider than the card; the cards meant to fit
// with nothing to scroll (a coop's, the farmer's, the shows', who's training) not scrolling. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/screens'; fs.mkdirSync(OUT, { recursive: true });
const LG = process.env.LANG === 'fr' ? 'fr' : process.env.LANG === 'de' ? 'de' : 'en';
const fr = LG === 'fr';
const SIZES = (process.env.SIZES || '874x402,667x375,1180x820,1288x592').split(',').map(s => s.split('x').map(Number));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 700) : '')); if (!cond) fails++; };
const T0 = new Date('2026-12-05T11:00:00+00:00').getTime();
const errs = [];
// the cards, each opened as she would; fit: meant to show whole with nothing to scroll
const CARDS = [
  ['coop', 'a coop\'s card', p => p.evaluate(() => window.__farm.coopCard(0)), true],
  ['farmer', 'the farmer\'s card', p => p.evaluate(() => window.__farm.farmerCard()), true],
  ['shows', 'the shows', p => p.evaluate(() => window.__farm.showsSheet()), true],
  ['training', 'who\'s training', p => p.evaluate(() => window.__farm.trainPick()), true],
  ['jobs', 'the jobs', p => p.evaluate(() => window.__farm.jobsSheet()), false],
  ['book', 'the Book', p => p.evaluate(() => window.__farm.book()), false],
  ['pantry', 'the pantry', p => p.evaluate(() => window.__farm.pantrySheet()), false],
  ['settings', 'Settings', p => p.evaluate(() => window.__farm.gameUI().settings()), false],
  ...['coins', 'hens', 'coops', 'decor', 'seasons', 'outfits'].map(t => ['shop-' + t, 'the shop: ' + t, p => p.evaluate(t => window.__farm.shopSheet(t), t), false]),
];
// what's wrong with the card on screen now (in the page)
const look = fit => p => p.evaluate(fit => {
  const S = document.querySelector('.gsheet:not([hidden])'); if (!S) return { none: true };
  const vw = innerWidth, vh = innerHeight, sr = S.getBoundingClientRect(), out = { cut: [], off: [], flat: [], wide: [], scroll: false, n: 0 };
  const name = e => (e.getAttribute('aria-label') || e.textContent || e.className).replace(/\s+/g, ' ').trim().slice(0, 40);
  const scroller = e => { for (let q = e.parentElement; q && q !== document.body; q = q.parentElement) { const o = getComputedStyle(q).overflowY; if ((o === 'auto' || o === 'scroll') && q.scrollHeight > q.clientHeight + 2) return q; } return null; };
  const solid = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const v = m[1].split(',').map(Number); return v.length > 3 && v[3] < 0.5 ? null : v.slice(0, 3); };
  const behind = e => { for (let q = e.parentElement; q; q = q.parentElement) { const c = solid(getComputedStyle(q).backgroundColor); if (c) return c; } return [255, 255, 255]; };
  const lum = c => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  for (const bt of S.querySelectorAll('button')) {
    if (bt.offsetParent === null || bt.closest('[hidden]')) continue;
    const r = bt.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    out.n++;
    const sc = scroller(bt);
    // whole: on the screen and in its card (in a list that scrolls, across at least)
    const inX = r.left >= Math.max(0, sr.left) - 1 && r.right <= Math.min(vw, sr.right) + 1, inY = sc ? true : r.top >= Math.max(0, sr.top) - 1 && r.bottom <= Math.min(vh, sr.bottom) + 1;
    if (!inX || !inY) out.off.push([name(bt), Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]);
    // its words not cut: nothing in it wider than it
    if (bt.scrollWidth > bt.clientWidth + 2 || [...bt.querySelectorAll('*')].some(c => { const cr = c.getBoundingClientRect(); return cr.width > 0 && (cr.right > r.right + 1.5 || cr.left < r.left - 1.5); })) out.cut.push(name(bt));
    // looks like a button: its face against what's behind it, or a ring (a little icon button, a ✕ or a pill on a picture, is allowed its own way)
    if (!bt.disabled && !bt.matches('.glink, .gx, .gbackbtn, .gprev-open, .gtheme-pic, .gchip, [data-tgf], .gsp-tile, [data-showpick], .gtile-tap, .gcard-tap') && r.height >= 24) {
      const cs = getComputedStyle(bt), face = solid(cs.backgroundColor), back = behind(bt);
      const ring = (cs.boxShadow && cs.boxShadow !== 'none' && /inset/.test(cs.boxShadow)) || (parseFloat(cs.borderTopWidth) >= 1 && solid(cs.borderTopColor) && cs.borderTopStyle !== 'none');
      const diff = face ? Math.abs(lum(face) - lum(back)) : 0, hue = face ? Math.max(...face.map((v, i) => Math.abs(v - back[i]))) : 0;
      if (!ring && (!face || (diff < 0.04 && hue < 28))) out.flat.push(name(bt));
    }
  }
  // nothing wider than the card
  for (const e of S.querySelectorAll('*')) { if (e.offsetParent === null) continue; const r = e.getBoundingClientRect(); if (r.width > 0 && !e.closest('svg') && (r.right > sr.right + 2 || r.left < sr.left - 2) && !scroller(e)) { const o = getComputedStyle(e.parentElement).overflowX; if (o !== 'auto' && o !== 'scroll' && o !== 'hidden') out.wide.push(name(e)); } }
  out.wide = [...new Set(out.wide)].slice(0, 6);
  if (fit) out.scroll = [S, ...S.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 4; });
  if (fit && out.scroll) out.scrollers = [S, ...S.querySelectorAll('*')].filter(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 4; }).map(e => e.className + ' ' + e.scrollHeight + '/' + e.clientHeight).slice(0, 4);
  out.kind = window.__farm.gameUI().kind;
  return out;
}, fit);

for (const [W, H] of SIZES) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1100, isMobile: W < 1100, locale: LG === 'fr' ? 'fr-FR' : LG === 'de' ? 'de-DE' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 1 });
  ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
  await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ }
    const price = id => /coins\.purse$/.test(id) ? '£0.99' : /coins\.basket$/.test(id) ? '£2.99' : /coins\.sack$/.test(id) ? '£4.99' : /coins\.cart$|winter\.all$/.test(id) ? '£9.99' : /silkie\.all$/.test(id) ? '£19.99' : /silkie\./.test(id) ? '£6.99' : '£1.99';
    window.__fakeStore = { products: async o => ({ products: o.ids.map(id => ({ id, price: price(id) })) }), owned: async () => ({ ids: [] }), buy: async () => ({ state: 'failed', ids: [] }), restore: async () => ({ ids: [] }), pending: async () => ({ list: [] }), finish: async () => ({}) }; }, T0);
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(`${W}x${H}: ` + e.message));
  const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
  const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await p.waitForTimeout(600); await run(0.3); };
  const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
  await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
  await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
  await load();
  await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(20) + 3; g.data.lvSeen = g.level; g.data.coins = 9000; g.data.dresses = ['xmas']; const c = g.data.coops[0]; c.dress = 'xmas'; c.tier = 3; g.data.themes = ['winter_' + c.breed]; g.fishBag().gift = true; g.save(); });
  await p.reload({ waitUntil: 'domcontentloaded' }); await load();
  for (let i = 0; i < 4; i++) { await run(1); await close(); }
  for (const [k, label, open, fit] of CARDS) {
    if (ONLY && !ONLY.includes(k)) continue;
    await close(); await run(0.2);
    try { await open(p); } catch (e) { ok(`${W}x${H} ${label}: opens`, false, e.message.split('\n')[0]); continue; }
    await run(0.3); await p.waitForTimeout(250);
    const o = await look(fit)(p);
    if (o.none) { ok(`${W}x${H} ${label}: opens`, false, 'no card'); continue; }
    await p.screenshot({ path: `${OUT}/${k}_${W}x${H}_${LG}.png` }).catch(() => {});
    ok(`${W}x${H} ${label}: every button whole on the screen and in its card, its words not cut`, !o.off.length && !o.cut.length, { off: o.off, cut: o.cut, n: o.n });
    ok(`${W}x${H} ${label}: every button looks like a button`, !o.flat.length, { flat: o.flat });
    ok(`${W}x${H} ${label}: nothing wider than the card` + (fit ? ', nothing to scroll' : ''), !o.wide.length && !o.scroll, { wide: o.wide, scroll: o.scroll, by: o.scrollers });
  }
  await ctx.close();
}
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

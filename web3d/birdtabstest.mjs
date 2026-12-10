// A bird's card in tabs (10 Dec 2026, Audrey: "Can you create tabs for this popup. It's better than before but just very busy";
// her "Yes, put it in"): ./withserver.sh node birdtabstest.mjs [OUT] (LANG=fr). Under her name and stars only the tabs: ♥ Care
// first and open to begin with (Cuddle, Worms, Treat, her trust), then Tricks, Training, Shows, About; the trick buttons no
// longer on the card's front; each tab with nothing to scroll; the open tab's name whole, the others their picture when
// there's no room for all the names. Sideways at 874x402 and 667x375; a picture of each tab.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/bc'; fs.mkdirSync(OUT, { recursive: true });
const L = process.env.L || (process.env.LANG === 'fr' ? 'fr' : 'en');
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, locale: L === 'en' ? 'en-GB' : L, timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-12-08T11:00:00Z').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
let fails = 0; const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 300) : '')); if (!c) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&lang=${L}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(12) + 5; g.data.lvSeen = 12; g.data.coins = 5000;
  const B = g.data.birds; B[1].trust = 99; B[1].tk = 1; B[2].trust = 8; g.save(); });
for (let i = 0; i < 4; i++) { await run(0.6); await p.evaluate(() => { const u = window.__farm.gameUI(); while (u.isOpen) u.close(); }); }
{ await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); u.birdTab = null; u.birdCard(f.game().data.birds[1]); }); await run(0.3);
  const r = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'), care = S.querySelector('.gbird-pane[data-pane=care]');
    return { tabs: [...S.querySelectorAll('.gbird-tabs .gchip')].map(t => t.dataset.btab), on: (S.querySelector('.gbird-tabs .on') || {}).dataset?.btab, cuddleInCare: !!(care && !care.hidden && care.querySelector('.gcuddle, .gbird-st.ghappy')), worms: !!(care && care.querySelector('.gworms, .gwormsgot')), treat: !!(care && care.querySelector('.gtreat, .gtreatgot')), trust: !!(care && care.querySelector('.gbird-trust')), front: !!S.querySelector('.gtrickbar'), outside: [...S.querySelectorAll('.gbird-acts, .gbird-trust')].filter(e => !e.closest('.gbird-pane')).length }; });
  ok(`${L}: five tabs, Care first and open to begin with`, JSON.stringify(r.tabs) === JSON.stringify(['care', 'tricks', 'train', 'shows', 'about']) && r.on === 'care', r);
  ok(`${L}: Care has her cuddle, worms, treat and trust; nothing of it, nor the trick buttons, on the card's front`, r.cuddleInCare && r.worms && r.treat && r.trust && !r.front && !r.outside, r); }
for (const [w, h] of [[874, 402], [667, 375]]) {
  await p.setViewportSize({ width: w, height: h }); await run(0.3);
  for (const tab of ['care', 'tricks', 'train', 'shows', 'about']) {
    await p.evaluate(tab => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); u.birdTab = tab; u.birdCard(f.game().data.birds[1]); }, tab); await run(0.3);
    await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
    const r = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'), B = S.querySelector('.gsheet-body') || S, on = S.querySelector('.gbird-tabs .on');
      const T = S.querySelector('.gbird-tabs'), t = on && on.querySelector('.gbt-t'), tr = T.getBoundingClientRect();
      return { scroll: B.scrollHeight - B.clientHeight, on: on && on.dataset.btab, tabs: [...S.querySelectorAll('.gbird-tabs .gchip')].map(t => t.textContent.trim()),
        whole: !!t && on.scrollWidth <= on.clientWidth + 1 && getComputedStyle(t).display !== 'none', inRow: [...T.children].every(c => { const q = c.getBoundingClientRect(); return q.left >= tr.left - 1 && q.right <= tr.right + 1 && Math.abs(q.top - tr.top) < 8; }) }; });
    ok(`${L} ${w}x${h} ${tab}: open, its name whole, every tab on one row, nothing to scroll`, r.on === tab && r.whole && r.inRow && r.scroll <= 2, r);
    await p.screenshot({ path: `${OUT}/${tab}_${L}${w === 874 ? '' : '_' + w}.png` });
  }
}
ok('no page errors', !errs.length, errs);
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close(); process.exit(fails ? 1 : 0);

// The new level cards, 2 to 14, in six languages, at three sizes: what's new all in sight, nothing to scroll or cut (25 Dec 2026).
// ./withserver.sh node _levelcards.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true }); let bad = 0;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const lang of (process.env.LANGS || 'en,fr,de,es,it,pt').split(',')) {
  const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, locale: lang, timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
  const p = await ctx.newPage(); await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.gsheet:not([hidden])'); await p.tap('.gsheet .gbtn'); await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null);
  await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 6, done: true }; g.save = () => {}; const u = f.gameUI(); while (u.isOpen) u.close(); });
  for (const [W, H] of [[874, 402], [667, 375], [1180, 820]]) { await p.setViewportSize({ width: W, height: H }); await p.waitForTimeout(300);
    for (let L = 2; L <= 14; L++) {
      const r = await p.evaluate(L => { const f = window.__farm, g = f.game(), u = f.gameUI(); u.levelShown = 0; while (u.isOpen) u.close(); g.data.xp = f.xpFor(L) + 1; g.data.lvSeen = L - 1; u.levelUpCard(L, { price: 120 }, () => {}, g.newAt(L, L - 1), () => {}); const s = document.querySelector('.gsheet:not([hidden])'); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } });
        const o = [], B = [s, ...s.querySelectorAll('*')].filter(e => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 3); if (B.length) o.push('scrolls ' + B.map(e => e.scrollHeight - e.clientHeight)); for (const x of s.querySelectorAll('.gcard-t, .gbtn, .gnote, .glvgift')) if (x.scrollWidth > x.clientWidth + 1) o.push('cut: ' + x.textContent.slice(0, 40)); return o; }, L);
      if (r.length) { bad++; console.log(lang, W + 'x' + H, 'level', L, r.join('; ')); }
      if (lang === 'en' || lang === 'fr' || r.length) { await p.waitForTimeout(120); await p.screenshot({ path: `${OUT}/${lang}_${W}_L${L}.png` }); }
    } }
  await ctx.close();
}
await b.close(); console.log(bad ? bad + ' BAD' : 'ALL OK');

// How to play, every page, in six languages, at two sizes: anything cut off or out of sight; pictures in fr and en. OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true }); const PORT = process.env.PORT; let bad = 0;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const [W, H] of [[874, 402], [667, 375], [1180, 820]]) for (const lang of ['en', 'fr', 'de', 'es', 'it', 'pt']) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: lang, timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
  const farm = JSON.parse(JSON.parse(fs.readFileSync('../app/test/farm30.json')).ls['ff3d.farm']); farm.d.lang = lang; await ctx.addInitScript(f => { if (!localStorage.getItem('ff3d.farm')) localStorage.setItem('ff3d.farm', f); }, JSON.stringify(farm));
  const p = await ctx.newPage(); await p.goto(`http://localhost:${PORT}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null); await p.evaluate(() => { const f = window.__farm; f.pause(true); const u = f.gameUI(); while (u.isOpen) u.close(); });
  await p.evaluate(() => document.querySelector('.ggear').click()); await p.waitForTimeout(500); if (lang === 'fr' || lang === 'en') await p.screenshot({ path: `${OUT}/set_${W}_${lang}.png` });
  await p.evaluate(() => document.querySelector('[data-howto]').click()); await p.waitForTimeout(500);
  for (const k of ['feed', 'wheat', 'eggs', 'love', 'chicks', 'new', 'run', 'fox', 'more']) {
    await p.evaluate(k => document.querySelector(`.ghow-tabs [data-tab=${k}]`).click(), k); await p.waitForFunction(() => { const i = document.querySelector('.ghow-pic'); return i && i.complete; }); await p.waitForTimeout(120);
    const r = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'), R = s.getBoundingClientRect(), w = s.querySelector('.ghow-way').getBoundingClientRect(), t = [...s.querySelectorAll('.ghow-tabs button')].map(x => x.getBoundingClientRect()), o = []; if (!s.querySelector('.ghow-pic').naturalWidth) o.push('no picture'); if (w.bottom > Math.min(R.bottom, innerHeight) + 1) o.push('steps off by ' + Math.round(w.bottom - Math.min(R.bottom, innerHeight))); if (t[t.length - 1].bottom > R.bottom + 1) o.push('last tab off by ' + Math.round(t[t.length - 1].bottom - R.bottom)); for (const x of s.querySelectorAll('.gwway-t, .ghow-tabs button, .ghow p')) if (x.scrollWidth > x.clientWidth + 1) o.push('cut: ' + x.textContent.slice(0, 30)); return o; });
    if (r.length) { bad++; console.log(W, lang, k, r.join('; ')); }
    if (lang === 'fr' || lang === 'en' || lang === 'de') await p.screenshot({ path: `${OUT}/${W}_${lang}_${k}.png` });
  }
  await ctx.close();
}
await b.close(); console.log(bad ? bad + ' BAD' : 'ALL OK');

// Arthur's card, its picture labels in six languages with every wording they can have (22 Dec 2026, Audrey: "Clipping text").
// ./withserver.sh node _jobchips.mjs FARM.json OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const [F, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const farm = JSON.parse(fs.readFileSync(F, 'utf8')), save = farm.ls['ff3d.farm'];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
for (const lang of (process.env.LANGS || 'en,fr,de,es,it,pt').split(',')) {
  const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
  await ctx.addInitScript(([s, T, L]) => { const o = JSON.parse(s); o.d.lang = L; delete o.s; localStorage.setItem('ff3d.farm', JSON.stringify(o)); Date.now = () => T; }, [save, Date.UTC(2026, 11, 22, 11), lang]);
  const p = await ctx.newPage(); await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&lang=${lang}`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
  await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); f.pause(true); f.farmerCard(); });
  for (const [w, h] of [[874, 402], [667, 375], [1180, 820]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(700);
    if (w !== 1180) await p.screenshot({ path: `${OUT}/${lang}_${w}.png` });
    const r = await p.evaluate(() => { const g = window.__farm.game(), t = (k, v) => window.__farm.gameUI().t(k, v), W = [];
      for (const l of [0, 1, 2, 3]) W.push(['♥♥♡', ' ' + t('geese_lv' + l)]); W.push(['💔 ♥♡♡', ' ' + t('geese_fade_s')], t('fj_b_cuddle', { n: 48 }), t('fj_b_feed', { n: 14 }), t('fj_b_treat', { n: 14 }), t('fj_b_worms', { n: 30 }));
      const pw = [...document.querySelectorAll('.gsheet:not([hidden]) .gfj-pw')].pop(); let c = pw.querySelector('.gfj-b'); if (!c) { c = document.createElement('span'); c.className = 'gfj-b'; pw.append(c); } const o = c.textContent, out = [];
      for (const s of W) { c.textContent = Array.isArray(s) ? s[0] : s; if (Array.isArray(s)) { const w = document.createElement('span'); w.className = 'gfj-w'; w.textContent = s[1]; c.append(w); } const q = c.getBoundingClientRect(), z = pw.getBoundingClientRect(); if (c.scrollWidth > c.clientWidth + 1 || q.left < z.left - 1 || q.right > z.right + 1 || q.height > z.height * 0.58) out.push([s, Math.round(q.width), Math.round(q.height), Math.round(z.height)]); }
      c.textContent = o; return out; });
    if (r.length) bad += r.length; console.log(lang, w, r.length ? 'BAD ' + JSON.stringify(r) : 'ok');
  } await ctx.close();
} await b.close(); console.log(bad ? bad + ' BAD' : 'ALL OK');

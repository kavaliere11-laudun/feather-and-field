// The feeder's and the wheat's cards on the first day, in six languages, on two screens (24 Dec 2026): the button in sight, nothing cut. ./withserver.sh node _firstcards.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let bad = 0;
const save = JSON.parse(fs.readFileSync('../app/test/farm30.json', 'utf8')).ls['ff3d.farm'];
for (const [W, H] of [[874, 402], [667, 375]]) { const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, timezoneId: 'Europe/London' });
  await ctx.addInitScript(s => { if (!localStorage.getItem('ff3d.farm')) localStorage.setItem('ff3d.farm', s); Date.now = () => Date.UTC(2026, 11, 24, 11); }, save);
  const p = await ctx.newPage(); p.setDefaultTimeout(240000); await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&firstday&time=11:00`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
  await p.evaluate(() => { const f = window.__farm; f.pause(true); while (f.gameUI().isOpen) f.gameUI().close(); });
  for (const L of ['en', 'fr', 'de', 'es', 'it', 'pt']) for (const k of ['feed', 'sow']) {
    const o = await p.evaluate(async ([L, k]) => { const f = window.__farm, g = f.game(), u = f.gameUI(); g.lang = L; g.data.lang = L; g.data.tally = {}; g.data.guide = { step: k === 'feed' ? 1 : 2, done: false }; const c = g.data.coops[0]; c.feed = g.feedCap(c) * 0.2; c.fedAt = Date.now(); g.data.grain = 8; g.data.wheat.ripe = 0; while (u.isOpen) u.close();
      if (k === 'feed') u.feederSheet(c, () => {}, () => {}); else u.wheatSheet({ sow: () => {} });
      const s = document.querySelector('.gsheet:not([hidden])'), e = document.createElement('p'); if (!s.querySelector('.gguide-in')) { e.className = 'gguide-in'; e.textContent = g.t(k === 'feed' ? 'guide_feed_card' : 'guide_sow_card', { b: g.t('fill_free') }); u.body.prepend(e); }
      for (const a of document.getAnimations()) try { a.finish(); } catch (x) { /* */ } await new Promise(r => setTimeout(r, 200));
      const B = [...s.querySelectorAll('.gbtn')].find(x => !x.disabled).getBoundingClientRect(), r = s.getBoundingClientRect(), cut = [...s.querySelectorAll('.gwway-t, .gguide-in')].filter(x => x.scrollWidth > x.clientWidth + 1).length; return { btn: B.bottom <= Math.min(r.bottom, innerHeight) - 4, h: Math.round(r.height), cut }; }, [L, k]);
    if (!o.btn || o.cut) bad++; console.log(W, L, k, JSON.stringify(o)); if (L !== 'es' && L !== 'pt') await p.screenshot({ path: `${OUT}/${k}_${L}_${W}.png` }); }
  await ctx.close(); }
console.log(bad ? bad + ' BAD' : 'ALL OK'); await b.close();

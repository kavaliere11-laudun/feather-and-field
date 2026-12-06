// pictures of the thank-you card with 1 to 18 coops (the layout only): ./withserver.sh node wthankspics.mjs OUT (LANG=fr; W, H)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const OUT = process.argv[2] || '/tmp/claude-0/wtpics', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', deviceScaleFactor: 2 });
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:30`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.draw(); });
for (const n of (process.env.NS || '1,4,8,13,18').split(',').map(Number)) {
  const r = await p.evaluate(n => { const f = window.__farm, g = f.game(), B = ['rir', 'orp', 'sil', 'aya', 'call', 'leg', 'sus', 'pol', 'bra', 'mar', 'pea', 'ara', 'coc'];
    const list = Array.from({ length: n }, (_, i) => { const b = B[i % B.length]; return { id: 'x' + i, key: 'winter_' + b, name: g.themeName('winter', b), breed: g.breedName(b) }; });
    f.gameUI().themeThanks('winter', list, {}); const s = document.querySelector('.gsheet:not([hidden])'), body = s.querySelector('.gsheet-body'), t = s.querySelector('.gwt-tiles');
    return { scroll: body.scrollHeight - body.clientHeight, cols: t && t.style.getPropertyValue('--cols'), tw: t && t.style.getPropertyValue('--tw') }; }, n);
  await p.waitForTimeout(900); await p.screenshot({ path: `${OUT}/wt_${n}${fr ? '_fr' : ''}_${W}.png` });
  console.log(n, JSON.stringify(r));
}
console.log('errs', errs.length);
await b.close();

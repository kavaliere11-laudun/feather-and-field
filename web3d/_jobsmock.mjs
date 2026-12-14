// mock-ups of the farmer's jobs tiles (14 Dec 2026, Audrey on her Mac: "CTa need to be all the same size. It doesn't works the
// images are too small now. Come with ideas"): the card as it is and each idea, at her Mac's size and a phone's, en and fr
// ./withserver.sh node _jobsmock.mjs SAVE OUTDIR   (VARS=now,a,b; SIZES=mac,phone; LANGS=en,fr)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const [SAVE, OUT] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const farm = JSON.parse(fs.readFileSync(SAVE, 'utf8')), save = typeof farm.save === 'string' ? farm.save : JSON.stringify(farm.save), T = new Date('2026-12-14T14:00:00Z').getTime();
const SIZES = { mac: [1288, 592, 2], phone: [874, 402, 2], se: [667, 375, 2] }, VARS = (process.env.VARS || 'now,a,b').split(','), LANGS = (process.env.LANGS || 'en,fr').split(',');
const SHORT = { en: { cuddle: '♥ Cuddle', treat: '✓ All done', worms: '✓ All done', dog: '🎾 Play', geese: '👋 Visit' }, fr: { cuddle: '♥ Câliner', treat: '✓ Fini', worms: '✓ Fini', dog: '🎾 Jouer', geese: '👋 Visiter' } };
const BADGE = { en: { cuddle: '♥ 36 waiting', feed: '🌾 12 to fill', treat: '🥕 Pick vegetables first', worms: '🪱 All collected today', dog: '🎾 A game of fetch', geese: '♡♡♡ Cross' }, fr: { cuddle: '♥ 36 en attente', feed: '🌾 12 à remplir', treat: '🥕 D’abord les légumes', worms: '🪱 Tout ramassé', dog: '🎾 Une partie de balle', geese: '♡♡♡ Fâchées' } };
const CHIP = new Set(['treat', 'worms']);
const CSS = {
  // A: two rows of three, each tile its picture on the left, the words and the button on the right
  a: `.gbk-tiles.gfjobs{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:10px!important}
      .gfj-t{display:grid!important;grid-template-columns:42% 1fr;grid-template-rows:auto 1fr auto;column-gap:10px;text-align:left!important;align-items:start!important;padding:8px!important}
      .gfj-t .gfj-i{grid-row:1/4;aspect-ratio:1!important;height:100%;margin:0!important}
      .gfj-t .gbk-tn{font-size:16px!important}.gfj-t .gfj-l{margin:2px 0 4px!important;font-size:13px!important}
      .gfj-t .gbtn{white-space:nowrap!important;height:34px;padding-top:0!important;padding-bottom:0!important;align-self:end}`,
  // B: one row of six, taller pictures with what's waiting on them, one short button each, all the same size
  b: `.xchip{height:36px;width:100%;box-sizing:border-box;font-size:13px!important;margin-top:auto;display:flex;align-items:center;justify-content:center;border-radius:14px;background:#e7efdc;color:#3d5a2e;font:800 13.5px Nunito,system-ui,sans-serif;white-space:nowrap;overflow:hidden}
      .gfjobs{--fja:var(--fjb,0.9)!important}.gfj-t{position:relative}.gfj-l{display:none}
      .gfj-t .gbk-tn{font-size:15px!important;min-height:2.4em;display:flex;align-items:center;justify-content:center;margin:4px 0 6px!important}
      .gfj-t .gbtn{white-space:nowrap!important;height:36px;padding-top:0!important;padding-bottom:0!important;margin-top:auto!important}
      .gfj-pw{position:relative;margin-bottom:4px}.gfj-pw .gfj-i{margin:0!important}
      .xbadge{position:absolute;left:4px;right:4px;bottom:4px;text-align:center;pointer-events:none}
      .xbadge span{display:inline-block;background:rgba(255,253,246,.95);color:#24331f;font:800 11.5px/1.2 Nunito,system-ui,sans-serif;padding:3px 7px;border-radius:9px;box-shadow:0 1px 4px rgba(0,0,0,.18);max-width:100%;text-wrap:balance}`,
};
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const L of LANGS) for (const sz of (process.env.SIZES || 'mac,phone').split(',')) {
  const [W, H, D] = SIZES[sz];
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: D, hasTouch: sz === 'phone', isMobile: sz === 'phone', locale: L === 'fr' ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
  await ctx.addInitScript(([save, T]) => { if (!sessionStorage.getItem('show')) { localStorage.setItem('ff3d.farm', save); localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); sessionStorage.setItem('show', '1'); } window.__T = T; Date.now = () => window.__T; }, [save, T]);
  const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=14:00&lang=${L}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 300000 });
  await p.evaluate(l => { const f = window.__farm; f.game().setLang(l); for (let i = 0; i < 60; i++) { f.step(1 / 30, 1); f.gameTick(window.__T += 500, false); } const u = f.gameUI(); if (u.isOpen) u.close(); f.pause(true); }, L);
  for (const v of VARS) {
    await p.evaluate(() => { const f = window.__farm; const u = f.gameUI(); if (u.isOpen) u.close(); document.querySelectorAll('style.xmock').forEach(s => s.remove()); f.farmerCard(); });
    await p.waitForTimeout(600);
    await p.evaluate(([css, short, badge]) => {
      if (css) { const s = document.createElement('style'); s.className = 'xmock'; s.textContent = css; document.head.append(s); }
      for (const t of document.querySelectorAll('.gfj-t')) {
        const k = t.dataset.job, bt = t.querySelector('.gbtn');
        if (short && bt && short[k]) bt.textContent = short[k];
        if (short && !bt && short[k]) { const x = document.createElement('div'); x.className = 'xchip'; x.textContent = short[k]; t.append(x); }
        if (badge && badge[k]) { const im = t.querySelector('.gfj-i'), w = document.createElement('div'); w.className = 'gfj-pw'; im.replaceWith(w); w.append(im); const d = document.createElement('div'); d.className = 'xbadge'; const s = document.createElement('span'); s.textContent = badge[k]; d.append(s); w.append(d); }
      }
      const ui = window.__farm.gameUI(); if (ui.fitJobs && !css) ui.fitJobs();
      if (css && css.includes('--fjb')) { const w = document.querySelector('.gfjobs'), sc = ui.body; let a = 0.9; for (let k = 0; k < 20 && sc.scrollHeight > sc.clientHeight + 1; k++) { a = +(a * 1.1).toFixed(3); w.style.setProperty('--fjb', a); } }
    }, [CSS[v] || null, v === 'now' ? null : SHORT[L], v === 'b' ? BADGE[L] : null]);
    await p.waitForTimeout(500);
    const sc = await p.evaluate(() => { const ui = window.__farm.gameUI(), b = ui.body, w = document.querySelector('.gfjobs'), r = () => [b.scrollHeight, b.clientHeight, w && w.style.getPropertyValue('--fja')]; const a = r(); if (ui.fitJobs) ui.fitJobs(); return [a, r(), b.className, getComputedStyle(b).overflowY, document.querySelector('.gsheet:not([hidden])').scrollHeight, document.querySelector('.gsheet:not([hidden])').clientHeight]; });
    await p.screenshot({ path: `${OUT}/${v}_${sz}_${L}.jpg`, quality: 88, type: 'jpeg' });
    console.log(v, sz, L, 'scroll', JSON.stringify(sc));
  }
  await ctx.close();
}
await b.close();

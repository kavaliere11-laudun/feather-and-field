// A new farm as a new player meets feeding and wheat (24 Dec 2026): pictures of the guide's steps and their cards. ./withserver.sh node _newplayer.mjs OUT (LANG=fr)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const OUT = process.argv[2], L = process.env.LANG === 'fr' ? 'fr' : 'en', W = +(process.env.W || 874), H = +(process.env.H || 402); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, locale: L === 'fr' ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(200000);
await ctx.addInitScript(() => { window.__T = Date.UTC(2026, 11, 24, 10); Date.now = () => window.__T; });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&firstday`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.gsheet:not([hidden])'); await p.tap('.gsheet .gbtn');
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null); await p.evaluate(() => window.__farm.pause(true)); await p.waitForTimeout(2500);
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T += 1000 / 30; f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* endless */ } }); }, s);
const shot = async k => { await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: `${OUT}/${k}_${L}.png` }); };
for (let i = 0; i < 6; i++) { if (!await p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden]) .gstick .gbtn'); if (e && window.__farm.gameUI().kind === 'intro') { e.click(); return true; } return false; })) break; await run(0.2); }
await run(0.5); const say = async k => { const g = await p.evaluate(() => { const f = window.__farm; f.draw(); return { ...f.deco.guide.state(), coins: f.game().data.coins, grain: f.game().data.grain, feed: f.game().data.coops.map(c => f.game().feedLeft(c)) }; }); console.log(k, JSON.stringify(g)); await shot(k); };
await say('a_start');
const open = (what) => p.evaluate(w => { const f = window.__farm; f.gameUI()[w]; }, what);
export { p, run, shot, say, b };
const did = async () => { for (let k = 0; k < 6; k++) await run(0.5); };
const until = async (st, n = 40) => { for (let i = 0; i < n; i++) { if ((await p.evaluate(() => window.__farm.game().guideStep())) === st) return; await run(0.5); const k = await p.evaluate(() => window.__farm.gameUI().kind); if (k === 'levelup') await p.evaluate(() => window.__farm.gameUI().close()); } console.log('NOT REACHED', st); };
if (!process.env.STAY) {
  for (let i = 0; i < 50 && !(await p.evaluate(() => window.__farm.game().data.coops[0].eggs)); i++) await run(5);
  await run(1); await say('b_egg'); await p.evaluate(() => document.querySelector('.gbub.geggs').click()); await until('feed'); await run(4); await say('c_feed');
  await p.evaluate(() => document.querySelector('.gbub.gfeed').click()); await run(0.5); await say('d_feedcard');
  await p.evaluate(() => document.querySelector('.gsheet [data-fill]').click()); await until('sow'); await run(4);
  if (await p.evaluate(() => !document.querySelector('.gguide-show').hidden)) { await p.evaluate(() => document.querySelector('.gguide-show').click()); await run(2); }
  await say('e_sow'); await p.evaluate(() => document.querySelector('.gbub.gwheat').click()); await run(0.5); await say('f_sowcard');
  await p.evaluate(() => [...document.querySelectorAll('.gsheet .gbtn')].find(b => !b.disabled).click()); await until('cuddle'); await run(3); await say('g_cuddle');
  await p.evaluate(() => { const f = window.__farm; f.game().guideDid('cuddle'); f.game().guideDid('jobs'); }); await run(4); await say('h_shop');
  await p.evaluate(() => document.querySelector('.gbar .gpill:not(.glvl)').click()); await run(0.6); await p.waitForTimeout(2500); await say('i_shop');
  const sh = await p.evaluate(() => ({ tabs: [...document.querySelectorAll('.gshop-tabs .gchip')].map(c => c.textContent), come: [...document.querySelectorAll('[data-come]')].map(c => c.textContent), pay: document.querySelectorAll('.gpay').length })); console.log(JSON.stringify(sh));
  await p.evaluate(() => window.__farm.gameUI().close()); await run(1); for (let i = 0; i < 40; i++) { const h = await p.evaluate(() => document.getElementById('hint').textContent); if (/🎁/.test(h)) break; const k = await p.evaluate(() => window.__farm.gameUI().kind); if (k) await p.evaluate(() => window.__farm.gameUI().close()); await run(1); } await say('j_next'); console.log(await p.evaluate(() => document.getElementById('hint').textContent));
  await b.close();
}

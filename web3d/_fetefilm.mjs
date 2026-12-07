// A short film of the fête day's hen race (pictures only, the game's own farm): ./withserver.sh node _fetefilm.mjs OUT (LANG=fr)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = 874, H = 402;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-12-06T11:00:00+00:00').getTime();      // (a Sunday)
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(6) + 3; g.data.lvSeen = 6; g.save(); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
// (a finger's tap, drawn: a ring where it lands)
await p.addStyleTag({ content: '.ftap{position:fixed;z-index:99;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3px solid rgba(255,255,255,.95);background:rgba(255,255,255,.35);box-shadow:0 0 6px rgba(0,0,0,.25);pointer-events:none}' });
const ring = (x, y) => p.evaluate(([x, y]) => { document.querySelectorAll('.ftap').forEach(e => e.remove()); const e = document.createElement('div'); e.className = 'ftap'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.dataset.n = 5; document.body.append(e); }, [x, y]);
let n = 0;
const frame = async () => { await p.evaluate(() => document.querySelectorAll('.ftap').forEach(e => { const k = +e.dataset.n - 1; if (k < 0) e.remove(); else { e.dataset.n = k; e.style.opacity = (k + 1) / 5; e.style.transform = `scale(${1 + (4 - k) * 0.12})`; } })); await p.screenshot({ path: `${OUT}/f${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 }); };
const tick = (k = 1) => p.evaluate(k => { const f = window.__farm; for (let i = 0; i < k; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, k);
const hold = async s => { for (let i = 0; i < s * 30; i++) { await tick(1); await frame(); } };
const centre = sel => p.evaluate(sel => { const r = document.querySelector(sel).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, sel);
const press = async sel => { const [x, y] = await centre(sel); await ring(x, y); await tick(1); await frame(); await tick(1); await frame(); await p.evaluate(sel => document.querySelector(sel).click(), sel); };
for (let i = 0; i < 12; i++) { await tick(60); await p.evaluate(() => { const u = window.__farm.gameUI(); for (let j = 0; j < 6 && u.isOpen; j++) u.close(); }); }      // (the level's words said and gone first)
await hold(1.6);                                     // (the farm, "🎪 The fête is on!" beside the coins)
await press('.gmom'); await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
await hold(2.2);                                     // (its card)
await press('[data-fdrace]'); await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
await hold(2.0);                                     // (the runners)
const id = await p.evaluate(() => document.querySelector('[data-pick]').dataset.pick);
await press(`[data-pick="${id}"]`);
await p.waitForFunction(() => { const s = window.__farm.showDay(); return s && s.cheer; }, null, { timeout: 60000 });
// the race: ready, then a tap every few frames till she's over the line, then its end
let k = 0;
for (let i = 0; i < 30 * 30; i++) {
  const st = await p.evaluate(() => { const s = window.__farm.showDay(), u = window.__farm.gameUI(); return { ph: s ? s.phase : null, mine: s && s.hers ? s.hers.place : 0, card: u.isOpen && u.kind === 'feterace' }; });
  if (st.card) break;
  if (st.ph === 'go' && !st.mine && (k++ % 7) === 0) { const x = W * (0.42 + 0.16 * Math.sin(k)), y = H * (0.55 + 0.1 * Math.cos(k * 1.3)); await ring(x, y); await p.touchscreen.tap(x, y); }
  await tick(1); await frame();
}
await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
await hold(2.4);                                     // (her place)
await press('[data-raceok]');
await hold(1.4);                                     // (back on the farm)
console.log('frames', n);
await b.close();

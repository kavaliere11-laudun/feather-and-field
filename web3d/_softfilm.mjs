// A short film: the game opened on a Sunday (the fête's card by itself), closed, then the tag beside the coins, soft
// (pictures only): ./withserver.sh node _softfilm.mjs OUT
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const W = 874, H = 402;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-12-05T11:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
const tick = (k = 1) => p.evaluate(k => { const f = window.__farm; for (let i = 0; i < k; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, k);
const loaded = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => window.__farm.pause(true)); };
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await loaded();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(6) + 3; g.data.lvSeen = 6; g.fete().seen = true; g.save(); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
for (let i = 0; i < 12; i++) { await tick(60); await p.evaluate(() => { const u = window.__farm.gameUI(); for (let j = 0; j < 6 && u.isOpen; j++) u.close(); }); }
// Sunday morning: the game opened again
await p.evaluate(() => { window.__T = new Date('2026-12-06T09:30:00+00:00').getTime(); sessionStorage.setItem('__T', window.__T); });
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=0&time=09:30&nbsp&feteday`, { waitUntil: 'domcontentloaded' });
await loaded();
await p.addStyleTag({ content: '.ftap{position:fixed;z-index:99;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3px solid rgba(255,255,255,.95);background:rgba(255,255,255,.35);box-shadow:0 0 6px rgba(0,0,0,.25);pointer-events:none}' });
for (let k = 0; k < 20; k++) { await tick(30); const kind = await p.evaluate(() => { const u = window.__farm.gameUI(); return u.isOpen ? u.kind : null; }); if (kind === 'feteday') break; if (kind) await p.evaluate(() => window.__farm.gameUI().close()); }
await p.evaluate(() => document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }));
let n = 0, vt = -1;
// (the tag's own time, set frame by frame: the headless page draws few frames of its own)
const frame = async (clip) => {
  await p.evaluate(vt => { const m = document.querySelector('.gmom'); if (m && vt >= 0) for (const a of m.getAnimations({ subtree: true })) { a.pause(); a.currentTime = vt; }
    document.querySelectorAll('.ftap').forEach(e => { const k = +e.dataset.n - 1; if (k < 0) e.remove(); else { e.dataset.n = k; e.style.opacity = (k + 1) / 5; e.style.transform = `scale(${1 + (4 - k) * 0.12})`; } }); }, vt);
  await p.screenshot({ path: `${OUT}/${clip ? 'c' : 'f'}${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92, ...(clip ? { clip } : {}) });
};
const hold = async (s, clip) => { for (let i = 0; i < s * 30; i++) { await tick(1); if (vt >= 0) vt += 1000 / 30; await frame(clip); } };
await hold(2.4);                                     // (the game opened: "The fête is on!" by itself)
const [x, y] = await p.evaluate(() => { const r = document.querySelector('.gsheet:not([hidden]) .gx, .gsheet:not([hidden]) [aria-label]')?.getBoundingClientRect() || { x: 600, y: 80, width: 30, height: 30 }; return [r.x + r.width / 2, r.y + r.height / 2]; });
await p.evaluate(([x, y]) => { const e = document.createElement('div'); e.className = 'ftap'; e.style.left = x + 'px'; e.style.top = y + 'px'; e.dataset.n = 5; document.body.append(e); }, [x, y]);
await tick(1); await frame(); await tick(1); await frame();
await p.evaluate(() => window.__farm.gameUI().close());
// the tag: settled in, then its glow coming and going
await p.evaluate(() => { const m = document.querySelector('.gmom'); m.hidden = true; void m.offsetWidth; m.hidden = false; });
vt = 0;
await hold(5);
const r = await p.evaluate(() => { const r = document.querySelector('.gmom').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
const cw = 290, ch = Math.round(cw * H / W), clip = { x: Math.max(0, r.x + r.w / 2 - cw / 2 - 40), y: Math.max(0, r.y + r.h / 2 - ch / 2), width: cw, height: ch };
console.log('full', n, 'clip', JSON.stringify(clip));
n = 0; await hold(4.4, clip);
console.log('close', n);
await b.close();

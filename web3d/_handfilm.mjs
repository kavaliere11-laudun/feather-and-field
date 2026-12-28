// The geese at "Curious": corn by the farmer, then out of the farmer's hand. ./withserver.sh node _handfilm.mjs OUT [stills]   (LOOK=m: him; Z: the view)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs'; const OUT = process.argv[2], ST = process.argv[3] === 'stills', fr = process.env.LANG === 'fr', Z = +(process.env.Z || 1.1); fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, deviceScaleFactor: 1.5, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(300000);
const T0 = Date.UTC(2026, 9, 26, 10); await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message, (e.stack || '').split('\n')[1])); let n = 0; const shot = async name => p.screenshot({ path: `${OUT}/${name || 'f' + String(n++).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
const load = async () => { await p.waitForFunction(() => window.__farm && !document.getElementById('loading')); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T, true); while (f.gameUI().isOpen) f.gameUI().close(); }); };
await p.goto(`http://localhost:${process.env.PORT}/play.html?q=1&time=10:30`, { waitUntil: 'domcontentloaded' }); await p.waitForSelector('.gsheet:not([hidden])'); await p.tap('.gsheet .gbtn'); await load();
await p.evaluate(L => { const g = window.__farm.game(); g.data.xp = Math.round(60 * Math.pow(3, 2.1)) + 50; g.data.lvSeen = 4; g.data.land = [0, 1, 2, 3]; g.data.guide = { step: 5, done: true }; g.data.farmer = { ...(g.data.farmer || {}), look: L }; g.data.animals = { geese: { at: window.__T - 9 * 86400e3, trust: 4, day: '20261025' } }; g.save(); sessionStorage.setItem('__T', window.__T); }, process.env.LOOK || 'f');
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await p.addStyleTag({ content: '#readout, #replaybtn { display: none !important; }' });
await p.evaluate(() => { const f = window.__farm, F = f.geese(), L = f.farmer(); const G = F.geese[0], gate = f.geeseTrust.gates().find(q => q.reg === F.regionAt(G.pos.x, G.pos.z)) || f.geeseTrust.gates()[0]; L.task = null; L.pending = null; L.home = false; L.placed = true; L.f.fade(1); L.pos.set(gate.flee[0], 0, gate.flee[1]); f.step(1 / 30, 4); f.geeseTrust.card(); });
await p.evaluate(() => document.querySelector('.gsheet .gcuddle').click());
for (let i = 0; i < +(process.env.TURN || 11); i++) await p.keyboard.press('e');
let last = '', end = 0; const FPS = 24; let on = false;
for (let i = 0; i < 24 * 110; i++) {
  const r = await p.evaluate(([dt, z, draw, TURNN]) => { const f = window.__farm, L = f.farmer(), V = f.geeseTrust.V(); window.__T += dt * 1000; f.step(dt, 1); if (V && !window.__c) { const m = V.cornAt; window.__c = 1; const az = (45 + 12 * TURNN) * Math.PI / 180, k = 0.75; f.lookAt(m[0] * 0.45 + V.meet[0] * 0.55 - Math.sin(az) * k, m[1] * 0.45 + V.meet[1] * 0.55 - Math.cos(az) * k, z); } if (draw) f.draw();
    const s = L.task && L.task.list && L.task.list[L.task.i], G = f.geese().geese[0]; let bill = null; if (V && V.phase === 'hand') { const h = L.handTip(), q = G.rig.bones.head.localToWorld(G.rig.bill.clone()); bill = [+q.distanceTo(h).toFixed(3), +h.y.toFixed(2), +q.y.toFixed(2), G.task && G.task.stage]; }
    return { s: s && s.name, on: !!V, fed: V && V.fed, d: V && +V.close().toFixed(2), bill, say: (document.querySelector('.fsay, .gsay') || {}).textContent }; }, [1 / FPS, Z, on && !ST, +(process.env.TURN || 11)]);
  if (r.s !== last) { console.log(i, JSON.stringify(r)); last = r.s; }
  if ((ST && r.s === 'scatter') || (r.d && r.d < 2.3 && r.s === 'wait')) on = true;
  if (ST) { if (on && i % 30 === 0 || (r.s === 'offer' && i % 12 === 0)) { await p.evaluate(() => window.__farm.draw()); await p.waitForTimeout(80); await shot(); if (r.s === 'offer') console.log(n - 1, JSON.stringify(r)); } } else if (on && i % +(process.env.EVERY || 1) === 0) await shot();
  if (!r.on && i > 100 || (on && r.s === 'walk') || (on && r.s === 'path')) { if (++end > 30) break; }
}
console.log(n, 'frames'); await b.close();

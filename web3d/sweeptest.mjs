// (2 Dec 2026, Audrey: "the trophy for the sunday games", its picture "Yes, put it in") The Clean Sweep trophy: node sweeptest.mjs (LANG=fr)
// The shop's Decorations shelf: "Win it with a Clean sweep at the Sunday games", no button. A Clean sweep's result: its
// coins, "The Clean Sweep trophy is yours", "Put it down": the trophy to place, free, on the farm, with one gold star;
// three Clean sweeps: three stars, after a reload too; the shelf: "Won · 3 ★" and Move; a later sweep's result: a new star
// (no button: it's on the farm); a save with the trophy and no Clean sweep: the trophy dropped. Sideways, no page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
const T0 = new Date('2026-06-05T10:30:00+01:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const close = () => p.evaluate(() => window.__farm.gameUI().close());
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await run(0.5); };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:30`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(10) + 5; g.data.lvSeen = g.level; g.data.coins = 5000; g.save(); });
await run(1); await close();
const shelf = () => p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) .gpage[data-decor="clean_sweep"]'); if (!c) return null; return { t: c.innerText.replace(/\s+/g, ' '), btn: (c.querySelector('button.gpage-go') || {}).textContent || null, img: !!c.querySelector('img') }; });
await p.evaluate(() => window.__farm.shopSheet('decor')); await run(0.3);
let s = await shelf();
ok('the Decorations shelf: the Clean Sweep trophy, "Win it with a Clean sweep at the Sunday games", no button', s && (fr ? /Trophée du Grand chelem/ : /Clean Sweep trophy/).test(s.t) && (fr ? /À gagner avec un Grand chelem/ : /Win it with a Clean sweep/).test(s.t) && !s.btn && s.img, s);
await close();
// a Clean sweep's result card
const res = async (n, put) => { await p.evaluate(([n, put]) => { const f = window.__farm, g = f.game(); g.data.sweeps = n; g.save(); f.gameUI().sunResult({ game: 'race', cls: 'village', play: 90, form: 80, score: 86, place: 1, coins: 120, xp: 30, rivals: [], sweep: { hens: [], coins: 360, n, trophy: n === 1, put } }, 'Olive'); }, [n, put]); await run(0.2);
  return p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); return { t: S.innerText.replace(/\s+/g, ' '), put: !!S.querySelector('button[data-trophy]') }; }); };
let r = await res(1, true);
ok('the first Clean sweep: its coins, "The Clean Sweep trophy is yours, for your farm!", and Put it down', (fr ? /Le trophée du Grand chelem est à vous/ : /The Clean Sweep trophy is yours/).test(r.t) && r.put, r);
await p.tap('.gsheet:not([hidden]) button[data-trophy]'); await run(1);
let m = await p.evaluate(() => window.__farm.deco.state());
if (!m.ok) { const sp = await p.evaluate(() => { const f = window.__farm; return f.deco.free('clean_sweep', f.view.target.x, f.view.target.z); }); if (sp) { await p.evaluate(sp => window.__farm.deco.to(sp.x, sp.z), sp); await run(0.3); } m = await p.evaluate(() => window.__farm.deco.state()); }
ok('…Put it down: the trophy to place, on a good spot', m.on === 'clean_sweep' && m.ok, m);
const coins0 = await p.evaluate(() => window.__farm.game().data.coins);
await p.tap('.gmove-go'); await run(1.5); await close();
let st = await p.evaluate(() => ({ own: window.__farm.game().decorOwned('clean_sweep'), stars: window.__farm.sweepStars(), coins: window.__farm.game().data.coins }));
ok('…placed, free: on the farm with one gold star', st.own && st.stars === 1 && st.coins === coins0, st);
await p.screenshot({ path: '/tmp/claude-0/sweep_farm' + (fr ? '_fr' : '') + '.png' });
r = await res(2, false);
ok('a second Clean sweep: a new gold star on the trophy, no button (it is on the farm)', (fr ? /Une nouvelle étoile dorée sur votre trophée : 2/ : /A new gold star on your trophy: 2/).test(r.t.replace(/ /g, ' ')) && !r.put, r);
await close();
await p.evaluate(() => { const g = window.__farm.game(); g.data.sweeps = 3; g.save(); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(1);
st = await p.evaluate(() => ({ own: window.__farm.game().decorOwned('clean_sweep'), stars: window.__farm.sweepStars(), edited: window.__farm.game().edited }));
ok('three Clean sweeps, the game opened again: the trophy where it was, three stars, nothing flagged', st.own && st.stars === 3 && !st.edited, st);
await p.evaluate(() => window.__farm.shopSheet('decor')); await run(0.3);
s = await shelf();
ok('…the shelf: "Won · 3 ★" and Move', s && /3 ★/.test(s.t) && (fr ? /Déplacer/ : /Move/).test(s.btn || ''), s);
await close();
const chk = await p.evaluate(() => { const f = window.__farm, d = JSON.parse(JSON.stringify(f.game().data)); d.sweeps = 0; const out = f.check(d); return { kept: (out.data || out).decor ? (out.data || out).decor.some(x => x.id === 'clean_sweep') : null }; });
ok('a save with the trophy but no Clean sweep: the trophy dropped', chk.kept === false, chk);
ok('no page errors', errs.length === 0, errs.slice(0, 3));
await b.close(); process.exit(fails ? 1 : 0);

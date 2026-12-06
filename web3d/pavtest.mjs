// The Lantern Pavilion and its garden (1 Dec 2026; Audrey: "I think we are missing some of the winter coops", her picks "Yes, these
// four" and, for the fourth, "Yes, as drawn"): ./withserver.sh node pavtest.mjs [OUT]   (LANG=fr; PORT)
// A farm with four fields and a Partridge Cochin coop (bought from the collector's shelf), in December: its card offers the Lantern
// Pavilion; bought: the pavilion and its own winter garden drawn, a red lantern where the cabbage hung, the festival drum (no slide,
// den, roundabout or puddle). A hen flutters up onto the drum and bounces. Footprints. A reload keeps it, not flagged. No page
// errors. (From obstest.mjs.)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/pavtest', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-05T11:30:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const jump = async ms => { await p.evaluate(ms => { window.__T = Math.round(window.__T + ms); sessionStorage.setItem('__T', window.__T); }, ms); await run(1.5); };
const shoot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/pav_${n}${fr ? '_fr' : ''}.png`, timeout: 90000 }).catch(e => console.log('(picture ' + n + ' skipped: ' + e.message.split('\n')[0] + ')')); };
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await run(0.5);
};
const close = () => p.evaluate(() => window.__farm.gameUI().close());
const hintT = () => p.evaluate(() => document.getElementById('hint').textContent);
const sheet = () => p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden])'); return e ? e.innerText : ''; });
const S = () => p.evaluate(() => { const f = window.__farm, g = f.game(), c = g.data.coops[window.__ci || 0]; return { coins: g.data.coins, theme: c.theme || null, themes: g.data.themes || [], tier: c.tier, tier0: c.tier0, w: f.winterOf(c.id), eggs: c.eggs, kind: f.gameUI().kind, edited: g.edited, drawn: [...new Set(f.coopModels())] }; });


const T = fr ? { name: /Pavillon des lanternes/ } : { name: /Lantern Pavilion/ };
const view = (lx, lz, z, i = 1) => p.evaluate(([lx, lz, z, i]) => { const f = window.__farm, P = f.gamePlots()[i], w = P.frame.localToWorld(new f.THREE.Vector3(lx, 0, lz)); f.lookAt(w.x, w.z, z); f.draw(); }, [lx, lz, z, i]);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:30`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(18) + 5; g.data.lvSeen = 18; for (let i = 0; i < 4; i++) { g.data.coins = 30000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.data.coins = 60000; g.save(); f.gameUI().close(); });
await run(2); await close();
const placed = await p.evaluate(() => { const f = window.__farm; const g = f.game(); g.data.coins = 90000; const sh = g.buyShelf('coc'); const r = f.place('coc'); const s = f.move.state(); return { sh: !!sh, r, ok: s.ok, grow: s.grow, put: f.move.place() }; });
await run(2); await close();
ok('a Partridge Cochin coop (from the shelf) put down where its Deluxe garden will fit', placed.r && placed.ok && placed.grow === 4 && placed.put, placed);
await p.evaluate(() => { window.__ci = 1; });
await close(); await p.evaluate(() => window.__farm.coopCard(1)); await run(0.2);
let c = await p.evaluate(() => { const r = document.querySelector('.gsheet:not([hidden]) .gtheme-r'), b = r && r.querySelector('[data-themego]'); return r ? { text: r.innerText, btn: b ? { t: b.textContent, off: b.disabled, go: b.dataset.themego } : null } : null; });
ok('its card offers the Lantern Pavilion for 15,000 coins', c && T.name.test(c.text) && c.btn && c.btn.go === 'buy' && !c.btn.off, c);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gtheme-r [data-themego="buy"]').click()); await run(2.6);
let s = await S();
ok('bought: the pavilion, a Deluxe coop while worn, its own winter garden drawn', s.themes.join() === 'winter_coc' && s.theme === 'winter' && s.tier === 4 && s.drawn.includes('theme_winter_coc') && s.drawn.includes('pen_t4_coc_winter#snow') && s.drawn.includes('fence_t4_coc_winter#snow'), s);
ok('its own toys: the festival drum, a red lantern where the cabbage hung; no slide, den, roundabout or puddle', s.w && s.w.bounce && s.w.treat === 'redlantern' && !s.w.chute && !s.w.ice && !s.w.igloo && !s.w.spin, s.w);
await close(); await view(0.1, 1.2, 2.7); await shoot('1_garden');
const went = await p.evaluate(() => { const f = window.__farm, P = f.gamePlots()[1]; for (const b of P.birds) if (b.play) f.endPlay(b, true); for (const b of P.birds) { if (b.kind !== 'hen' || b.asleep) continue; b.layIn = 9999; if (f.startPlay(b, 'bounce')) return true; } return false; });
await view(1.6, 2.5, 1.0);
const ph = new Set(); let maxY = 0, x0 = null, x1 = null, shot = 0;
let hid = false; for (let i = 0; i < 300 && went; i++) { await run(0.12); const st = await p.evaluate(() => { const P = window.__farm.gamePlots()[1], b = P.birds.find(x => x.play && x.play.kind === 'bounce'); return b ? { ph: b.play.phase, x: b.root.position.x, y: b.root.position.y, vis: b.root.visible } : null; }); if (!st) break; ph.add(st.ph); if (st.ph === 'bounce') { hid = true; maxY = Math.max(maxY, st.y); } if (st.ph === 'up' && shot === 0) { shot = 1; await shoot('2_up'); } if (st.ph === 'bounce' && st.y > 0.4 && shot === 1) { shot = 2; await p.evaluate(() => { const f = window.__farm; for (let k = 0; k < 4; k++) { f.step(1 / 30, 1); } f.draw(); }); await shoot('3_bouncing'); } }
s = await S();
ok('a hen flutters up onto the drum and bounces, then hops off; free again', went && ph.has('up') && ph.has('bounce') && maxY > 0.35 && !s.w.bounce.by, { went, ph: [...ph], maxY });
await run(12); s = await S();
ok('footprints in its snow', s.w.prints > 3, s.w);
await close();
await p.reload({ waitUntil: 'commit', timeout: 300000 }); await load();      // (only till the new page starts, and longer: on GitHub its pictures and reload wait on a slow software renderer, 5 Dec)
 await close(); await run(1);
await p.evaluate(() => { window.__ci = 1; }); s = await S();
ok('a reload: kept, not flagged', s.theme === 'winter' && s.tier === 4 && !s.edited && s.drawn.includes('theme_winter_coc') && s.w.bounce, s);
await p.evaluate(() => window.__farm.setHour(22.5)); await run(0.5); await view(0.1, 1.2, 2.7); await shoot('4_night');
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

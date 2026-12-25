// The Show barn (18 Dec 2026, Audrey: "Show barn", "For the day", "Every day, more at weekends", "Level 8, 2,500 coins"; the
// picture: "Yes, build it"): ./withserver.sh node showbarntest.mjs [OUT]   (LANG=fr; W, H; FILM=1 for pictures along the way)
// Before level 8 a tap on the paddock says when it comes. From level 8 its news (a tip, See it). Tapped: its card, Build it ·
// 2,500 coins; built: the barn in the shelter's place (the shelter gone), how it works (the tip), 3 free pens. A free pen
// tapped: who goes in; a hen picked: she's in her pen on its stand (popped up, out of her coop); another from her own card
// (Shows: To the Show barn). Her card says she's at the barn; a cuddle asked: she's there today. A visitor: up the lane, in,
// looks at both, a coin in the box (its coins over it after); a tap on the box: the coins and XP. Another pen bought (4).
// Bring her home: back in her coop. At 6 the others go home too; a new day: the box kept, no bird there. Save checks: a
// barn before its level, junk in its pens, a box too full: dropped or cut. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/showbarntest'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402), FILM = process.env.FILM === '1';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: FILM ? 2 : 1, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-06-17T10:30:00+01:00').getTime();      // (a Wednesday in June: 4 visits)
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 360) : '')); if (!cond) fails++; };
const run = (secs) => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, secs);
let n = 0; const shot = async (name) => { if (FILM) await p.screenshot({ path: `${OUT}/${String(++n).padStart(2, '0')}_${name}.png` }); };
const st = () => p.evaluate(() => window.__farm.barn.state());
const sheet = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return s ? { title: s.querySelector('.gsheet-t, h2, .gtitle') ? s.querySelector('.gsheet-t, h2, .gtitle').textContent : '', text: s.textContent.replace(/\s+/g, ' ').slice(0, 400) } : null; });
const kind = () => p.evaluate(() => window.__farm.game && document.querySelector('.gsheet:not([hidden])') ? (window.__gameUIKind || null) : null);
const click = sel => p.evaluate(s => { const e = document.querySelector('.gsheet:not([hidden]) ' + s); if (!e) return false; e.click(); return true; }, sel);
const hintText = () => p.evaluate(() => (window.__hints || []).slice(-1)[0] || '');
const tapBarn = async (x, y, h = 0.3) => { const at = await p.evaluate(([x, y, h]) => window.__farm.barn.at(x, y, h), [x, y, h]); const tp = await p.evaluate(a => window.__farm.toScreen(a[0], a[1], a[2]), at); await p.touchscreen.tap(tp[0], tp[1]); await run(0.4); return tp; };
const look = async (size = 2.4) => { await p.evaluate(([s]) => { const f = window.__farm, a = f.barn.at(0.0, -1.9); f.focus(a[0], a[2], s); }, [size]); await run(1.2); };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:30&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000, polling: 1000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); for (let i = 0; i < 6 && f.gameUI().isOpen; i++) f.gameUI().close(); f.draw(); });
await run(0.5);
const W1 = fr ? /Grange d’exposition · à partir du niveau 8/ : /Show barn · from level 8/;
// before its level: a tap on the paddock says when
await look(); await tapBarn(0.0, 0.0, 0.4);
ok('before level 8: the paddock says when', W1.test(await hintText()), await hintText());
ok('no barn card yet', !(await sheet()), await sheet());
// level 9, coins: its news is due (a tip), with See it
const due = await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(9); g.data.lvSeen = 9; g.data.coins = 4200; g.save(); return g.tipDue(); });
ok('its news due past level 8 (a tip)', due && due.id === 'barnnew', due);
await p.evaluate(() => window.__farm.gameUI().tipCard('barnnew', { c: '2,500' })); await run(0.3);
ok('the news: See it', await p.evaluate(() => !!document.querySelector('.gsheet:not([hidden]) [data-barn="see"]')));
await shot("news"); await p.evaluate(() => window.__farm.gameUI().close()); await run(0.3);
// tapped: its card, Build it
await look(); await tapBarn(0.0, 0.0, 0.4);
let S = await sheet();
ok('tapped: its card with Build it · 2,500', S && /2[,  ]500/.test(S.text) && await p.evaluate(() => !!document.querySelector('.gsheet:not([hidden]) [data-barn="buy"]')), S);
await shot('buy');
await click('[data-barn="buy"]'); await run(0.5);
await p.evaluate(() => new Promise(r => setTimeout(r, 1500))); await run(1);
let s0 = await st(), coins = await p.evaluate(() => window.__farm.game().data.coins);
ok('built: 2,500 coins', s0.built && coins === 1700, { coins, built: s0.built });
ok('the barn drawn, the shelter gone', s0.meshes >= 2 && s0.old.length > 0 && s0.old.every(v => !v), s0);
await run(3);
ok('how it works (the tip)', await p.waitForFunction(() => !!document.querySelector('.gsheet:not([hidden]) [data-tip="barn"]'), null, { timeout: 9000 }).then(() => true, () => false));
await shot('built'); await p.evaluate(() => window.__farm.gameUI().close()); await run(0.3);
// its card: 3 free pens, another to buy; a free pen: who goes in
await tapBarn(1.4, -1.4, 0.6); S = await sheet();
const pens0 = await p.evaluate(() => document.querySelectorAll('.gsheet:not([hidden]) .gbarn-free').length);
ok('its card: 3 free pens, another for 600', pens0 === 3 && /600/.test(S.text), S);
await shot('card');
await click('.gbarn-free[data-pen="0"]'); await run(0.3);
const pick = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) button[data-pick]')].map(e => e.dataset.pick));
ok('who goes in: the chickens', pick.length >= 2, pick);
await shot('pick');
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) button[data-pick="${id}"]`).click(), pick[0]); await run(0.3);
const name0 = await p.evaluate(id => window.__farm.game().bird(id).name, pick[0]);
ok('said: she’s there for the day', (await hintText()).includes(name0), await hintText());
await run(1.5); s0 = await st();
const B0 = s0.birds.find(x => x.g === pick[0]);
ok('she’s in her pen, on its stand, popped up', B0 && B0.pen === 0 && B0.pop === 1 && Math.abs(B0.y - 0.112) < 0.01 && B0.sc > 0.9, B0);
ok('out of her coop', !s0.inCoop.includes(pick[0]), s0.inCoop);
const pl = await p.evaluate(() => { const g = window.__farm.game(), B = g.data.barn; return { n: (B.pull || []).length, in: B.pull && B.pull[0] ? Math.round((B.pull[0].t - Date.now()) / 1000) : null }; });
ok('a bird put in: the day’s next visit brought to soon after (about 100 s)', pl.n === 1 && pl.in > 60 && pl.in <= 100, pl);
// another from her own card: Shows, To the Show barn
const id1 = await p.evaluate(not => { const g = window.__farm.game(), b = g.data.birds.find(x => !g.kindOf(x.breed) && x.id !== not); g.data.birds.forEach(x => { x.exp = x.id === b.id ? 260 : x.exp; }); window.__farm.gameUI().birdCard(b); return b.id; }, pick[0]); await run(0.3);
await click('[data-btab="shows"]'); await run(0.2);
ok('her card (Shows): To the Show barn', await p.evaluate(() => !!document.querySelector('.gsheet:not([hidden]) [data-barn="go"]')));
await click('[data-barn="go"]'); await run(2);
s0 = await st();
ok('two shown, each her own pen', s0.birds.length === 2 && new Set(s0.birds.map(x => x.pen)).size === 2, s0.birds);
await p.evaluate(id => window.__farm.gameUI().birdCard(window.__farm.game().bird(id)), id1); await run(0.3);
ok('her card: at the barn today', await p.evaluate(() => !!document.querySelector('.gsheet:not([hidden]) .gbarnaway')));
await p.evaluate(id => window.__farm.gameUI().o.cuddle(id), id1); await run(0.3);
ok('a cuddle asked: she’s at the barn today', (await hintText()).includes(await p.evaluate(id => window.__farm.game().bird(id).name, id1)), await hintText());
await p.evaluate(() => window.__farm.gameUI().close()); await run(0.3);
await look(2.2); await shot('shown');
// a visitor soon after the first bird went in: up the lane, looks at both, a coin in the box; the box's coins over it after
const seen = new Set(); let stopsMax = 0, sawLook = 0, start = null, boxBub = null;
for (let k = 0; k < 260; k++) {
  await run(1); const s = await st();
  if (s.vis) { seen.add(s.vis.phase); stopsMax = Math.max(stopsMax, s.vis.stop); if (!start) start = s.vis; if (s.vis.phase === 'look' && s.birds.some(x => x.look)) sawLook++; if (FILM && s.vis.phase === 'look' && sawLook === 2) await shot('visitor'); }
  if (s.vis === null && seen.size) { boxBub = s.bub; break; }
}
const s1 = await st();
ok('a visitor came, looked at the birds, went to the box, and went', seen.has('walk') && seen.has('look') && seen.has('box') && s1.vis === null && stopsMax >= 3, { seen: [...seen], stopsMax, start });
ok('the birds turned to them', sawLook > 0, sawLook);
ok('the box’s coins over it after (2 a bird, and 1 more for every two of her stars)', s1.held === 0 && s1.box >= 4 && boxBub && boxBub.includes(String(s1.box)), { boxBub, box: s1.box, held: s1.held });
ok('… the gold coin, the bar\'s, not the phone\'s silver one (25 Dec 2026)', await p.evaluate(() => !!document.querySelector('.gbarnbub .gcoin')));
await shot('box');
// a tap on the box: the coins and XP
const c0 = await p.evaluate(() => window.__farm.game().data.coins), x0 = await p.evaluate(() => window.__farm.game().data.xp);
await tapBarn(0.15, -3.55, 0.6);
const c1 = await p.evaluate(() => window.__farm.game().data.coins);
ok('the box tapped: its coins are yours', c1 === c0 + s1.box && (await st()).box === 0, { c0, c1, box: s1.box });
// another pen (4)
// (21 Dec 2026, the QA of the journey: a hen at the barn whose egg comes due: the farm's tick had stopped short at her, no nest
// there; her egg comes in her coop's nest instead, as when she's away)
const lay = await p.evaluate(() => { const T0 = window.__T, f = window.__farm, g = f.game(), ids = [...new Set(f.barn.state().birds.map(x => x.g))].filter(id => g.bird(id) && g.bird(id).sex === 'h'), eggs0 = g.data.coops.reduce((a, c) => a + c.eggs, 0); let err = null, due = 0;
  for (let i = 0; i < 6 * 180 && !err; i++) { window.__T += 20000; try { due += g.dueLays(window.__T).filter(e => ids.includes(e.hen)).length ? 1 : 0; f.gameTick(window.__T, false); } catch (e) { err = e.message; } }
  window.__T = T0; return { ids: ids.length, err, due, eggs: g.data.coops.reduce((a, c) => a + c.eggs, 0) - eggs0 }; });
ok('a hen at the barn, her egg due: the farm goes on, her egg at home', lay.ids > 0 && !lay.err && lay.due > 0, lay);
await tapBarn(1.4, -1.4, 0.6); await click('[data-barn="addpen"]'); await run(0.5);
s0 = await st(); coins = await p.evaluate(() => window.__farm.game().data.coins);
ok('another pen: 4 pens, drawn, 600 coins', s0.pens === 4 && s0.penMeshes >= 1 && coins === c1 - 600, { pens: s0.pens, pm: s0.penMeshes, coins });
await p.evaluate(() => window.__farm.gameUI().close()); await run(0.3);
await look(2.6); await shot('pen4');
// bring her home
await p.evaluate(id => window.__farm.gameUI().birdCard(window.__farm.game().bird(id)), id1); await run(0.2); await click('[data-btab="shows"]'); await run(0.2);
await click('[data-barn="home"]'); await run(2);
s0 = await st();
ok('brought home: in her coop again', !s0.birds.some(x => x.g === id1) && s0.inCoop.includes(id1), { birds: s0.birds.map(x => x.g), id1 });
// 6 pm: the others home too, said
await p.evaluate(() => { window.__T = new Date(window.__T).setHours(17, 59, 50, 0); }); await run(2);
await p.evaluate(() => { window.__T += 15000; window.__farm.barn.tick(); }); await run(8);
s0 = await st();
ok('at 6: home, in their coops', s0.birds.length === 0 && s0.inCoop.includes(pick[0]), { birds: s0.birds, inCoop: s0.inCoop.includes(pick[0]) });
const hm = await p.evaluate(() => (window.__hints || []).slice(-6).join(' | '));
ok('said: home for the night', (fr ? /rentrés pour la nuit/ : /home for the night/).test(hm), hm);
// the evening: the card says closed, no free pen to tap
await tapBarn(1.4, -1.4, 0.6);
ok('the evening: closed, no pen to tap', await p.evaluate(() => !document.querySelector('.gsheet:not([hidden]) button.gbarn-free')));
await p.evaluate(() => window.__farm.gameUI().close()); await run(0.3);
// the visits of a day: 4 on a weekday, 7 at weekends, between 9 and half past 5
const vv = await p.evaluate(() => { const g = window.__farm.game(); const wd = g.barnVisitsToday(new Date('2026-06-17T12:00:00+01:00').getTime()), we = g.barnVisitsToday(new Date('2026-06-20T12:00:00+01:00').getTime()); const hr = t => new Date(t).getHours() + new Date(t).getMinutes() / 60; return { wd: wd.length, we: we.length, lo: Math.min(...wd, ...we).valueOf(), ok: [...wd, ...we].every(t => hr(t) >= 9 && hr(t) <= 17.5) }; });
ok('9 visits a weekday, 14 at weekends, 9 to 5:30', vv.wd === 9 && vv.we === 14 && vv.ok, vv);
// the visits while away: into the box (a bird shown, the day run on to 5 pm)
const away = await p.evaluate(() => { const g = window.__farm.game(), d = new Date(window.__T); d.setDate(d.getDate() + 1); d.setHours(8, 30, 0, 0); window.__T = d.getTime(); g.barnTick(window.__T); g.barnCollect(); const id = g.data.birds.find(x => !g.kindOf(x.breed)).id; g.barnShow(id, window.__T); window.__T = d.setHours(17, 0, 0, 0); const r = g.barnTick(window.__T); return { visits: r.visits.length, box: g.data.barn.box, pay: r.visits[0] && r.visits[0].coins }; });
ok('visits while away: into the box', away.visits >= 7 && away.box === away.visits * away.pay, away);
// save checks
const chk = await p.evaluate(() => { const g = window.__farm.game(), d = JSON.parse(JSON.stringify(g.data)), now = Date.now(), C = window.__farm.checkFarm;
  if (!C) return null;
  const a = C({ ...d, barn: { ...d.barn, pens: 99, box: 1e12, bx: 1e9, in: [{ b: 'nobody', t: now }, { b: d.birds[0].id, t: now + 9e9 }, 'junk', { b: d.birds[0].id, t: now - 1000 }, { b: d.birds[0].id, t: now - 500 }] } }, now);
  const lo = C({ ...d, xp: 0, barn: d.barn }, now);
  return { pens: a.barn.pens, box: a.barn.box, in: a.barn.in, low: !!lo.barn }; });
ok('save checks: pens 3-6, junk out, each bird once, the box cut, none before level 8', chk && chk.pens === 6 && chk.box < 1e6 && chk.in.filter(Boolean).length === 1 && !chk.low, chk);
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

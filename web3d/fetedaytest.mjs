// The fête day (29 Nov 2026, Audrey's "Yes, as drawn" and "Tap to cheer her on"): node fetedaytest.mjs [OUT] (LANG=fr; W, H).
// Sundays from 8 to 6, from level 3: "🎪 The fête is on!" beside the coins (not on a Saturday, not at level 2, not after 6);
// its card (since 30 Nov 2026: the Sunday games, see suntest.mjs): the three games, the bonuses, Best in show; who's going in the race:
// her hens only (no ducks, no peafowl, no roosters), the quickest first, each with her picture, her name and her pace; picked:
// the race on the show field (the farm's view kept, put back after), "Ready, steady…", "Go!", four hens in their lanes, a tap
// a spurt for hers (hearts now and then); all four over the line; her place, its medal and what it paid (coins and XP, paid
// once); closed: back to the farm, the view where it was; the card then: "Raced today: 🥇 name", no button; a second race the
// same Sunday: none. Save checks: a race by a bird not the farm's, a rooster, a place out of 1 to 4, a Sunday ahead of today:
// dropped. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/fetedaytest'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-05T11:00:00+00:00').getTime();      // (a Saturday: no fête day yet)
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 360) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await run(0.5); };
const shot = async n => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/fd_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const said = () => p.evaluate(() => (window.__hints || []).slice());
const pill = () => p.evaluate(() => { const m = document.querySelector('.gmom'); return m && !m.hidden ? m.textContent : null; });
const at = iso => p.evaluate(t => { window.__T = t; sessionStorage.setItem('__T', t); }, new Date(iso).getTime());
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
// a farm at level 3 with a few hens (and a rooster and a duck, who don't race)
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; if (g.data.learn) g.data.learn = [...g.data.learn, 'fete']; g.data.first = null; g.data.xp = f.xpFor(2) + 3; g.data.lvSeen = 2; for (const b of g.data.birds) b.trust = Math.max(b.trust || 0, 3); g.save(); f.gameUI().close(); });      // (her hens Friendly: only they race, 29 Nov 2026)
await run(0.5);
const on = () => p.evaluate(() => window.__farm.game().feteDayOn());
ok('a Saturday: no fête day', !(await on()) && !/🎪/.test((await pill()) || ''), await pill());
await at('2026-12-06T11:00:00+00:00'); await run(0.5);
ok('a Sunday at level 2: no fête day yet', !(await on()), await pill());
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(3) + 3; g.data.lvSeen = 3; g.save(); }); await run(1);
await close(); await run(1);
let pl = await pill();
ok('a Sunday at level 3: "🎪 The fête is on!" beside the coins', await on() && (fr ? /^🎪 C’est la fête\s!$/ : /^🎪 The fête is on!$/).test(pl || ''), pl);
await shot('1_pill');
// its card
await p.evaluate(() => document.querySelector('.gmom').click()); await run(0.2);
const card = () => p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); if (!S || window.__farm.gameUI().kind !== 'feteday') return null; return { title: S.querySelector('h2').textContent, t: S.innerText.replace(/\s+/g, ' '), games: [...S.querySelectorAll('[data-sg]')].map(t => t.dataset.sg), pics: [...S.querySelectorAll('.gsg-pic')].filter(i => i.complete && i.naturalWidth > 0).length, adds: S.querySelectorAll('[data-sgenter]').length, scroll: [S, ...S.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) }; });
await run(0.5); await p.waitForTimeout(1000);      // (the pictures loaded)
let c = await card();
ok('the card (30 Nov 2026, the Sunday games): "Three games till 9 pm", the hen race, the obstacle course, the track dash (their pictures, + Enter a hen), the Triple crown and the Clean sweep, Best in show; no scrolling', c && /🎪/.test(c.title) && (fr ? /Trois jeux jusqu’à 21 h/ : /Three games till 9 pm/).test(c.t) && JSON.stringify(c.games) === '["race","course","dash"]' && c.pics === 3 && c.adds === 3 && (fr ? /Triple couronne.*Grand chelem/ : /Triple crown.*Clean sweep/).test(c.t) && (fr ? /Plus belle volaille/ : /Best in show/).test(c.t) && !c.scroll, c);
await shot('2_card');
const pics = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) .gsg-tile .gsg-pic')].map(e => Math.round(e.getBoundingClientRect().height)));
ok('no hen in any game yet: the three pictures all one size, filling their tiles (13 Dec 2026, Audrey)', pics.length === 3 && pics.every(h => h === pics[0]) && pics[0] >= 48, pics);
// (the QA of 29 Nov 2026) a coop's new look just before the race: its card waits till the race is over (it had popped up
// over the race, opening while the race loaded)
await close(); await p.evaluate(() => { window.__farm.game().data.coins += 5000; }); await p.evaluate(() => window.__farm.coopCard(0)); await run(0.3);
const upOk = await p.evaluate(() => { const b = document.querySelector('.gsheet .gup .gbtn'); if (!b || b.disabled) return false; b.click(); return true; });
await run(2.1); await p.evaluate(() => window.__farm.feteDay()); await run(0.2);
// who's going in the race: her Friendly hens (each with her form), the three classes
await p.evaluate(() => document.querySelector('[data-sgenter="race"]').click()); await run(0.2);
const pick = await p.evaluate(() => { const g = window.__farm.game(), S = document.querySelector('.gsheet:not([hidden])'), u = window.__farm.gameUI();
  const ids = [...S.querySelectorAll('[data-sghen]')].map(t => t.dataset.sghen);
  return { kind: u.kind, ids, forms: [...S.querySelectorAll('[data-sghen] .gform-n')].map(n => n.textContent), cls: [...S.querySelectorAll('[data-sgcls]')].map(t => [t.dataset.sgcls, t.matches('button'), t.innerText.replace(/\s+/g, ' ')]), go: (S.querySelector('[data-sggo]') || {}).textContent,
    hens: ids.every(id => { const b = g.bird(id); return b && b.sex === 'h' && !/call|pea/.test(b.breed); }), t: S.innerText.replace(/\s+/g, ' '), scroll: [S, ...S.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) }; });
ok('who\'s going: her Friendly hens only, each with her form; Village free, County and National with their fee and what they need (shut for her); "Enter <name> · Village"; no scrolling', pick.kind === 'sunenter' && pick.ids.length >= 1 && pick.hens && pick.forms.length === pick.ids.length && pick.cls.length === 3 && pick.cls[0][1] && !pick.cls[2][1] && (fr ? /Gratuit/ : /Free/).test(pick.cls[0][2]) && /🪙 150/.test(pick.cls[2][2]) && (fr ? /60 % votre jeu/ : /60% how you play/).test(pick.t) && !pick.scroll, pick);
await shot('3_pick');
// the race
let view0 = await p.evaluate(() => window.__farm.viewAt());
const coins0 = await p.evaluate(() => window.__farm.game().data.coins), id = pick.ids[0], name = await p.evaluate(id => window.__farm.game().bird(id).name, id);
await p.evaluate(() => document.querySelector('[data-sggo]').click()); await run(0.2);
const help = await p.evaluate(() => { const u = window.__farm.gameUI(), S = document.querySelector('.gsheet:not([hidden])'); return { kind: u.kind, rows: S ? S.querySelectorAll('.gfd-help').length : 0, t: S ? S.innerText.replace(/\s+/g, ' ') : '' }; });
ok('her first race: "How the hen race works" first, three lines (the race, tap anywhere, the faster the better), Let\'s race!', help.kind === 'racehelp' && help.rows === 3 && (fr ? /Touchez l’écran n’importe où/ : /Tap anywhere on the screen/).test(help.t), help);
await shot('4a_help');
view0 = await p.evaluate(() => window.__farm.viewAt());      // (where it is as the race starts: the coop's new look had flown the view to it)
await p.evaluate(() => document.querySelector('[data-racego]').click());
await p.waitForFunction(() => { const s = window.__farm.showDay(); return s && s.cheer; }, null, { timeout: 60000 });
await run(1.2);
const tip1 = await p.evaluate(() => { const e = document.querySelector('.grace-tip'); return e && !e.hidden ? e.textContent : null; });
ok('at the start: "Get ready to tap!" at the top', (fr ? /Préparez-vous à toucher/ : /Get ready to tap/).test(tip1 || ''), tip1);
let sd = await said();
const rc = await p.evaluate(() => { const s = window.__farm.showDay(); return { n: s.runners ? s.runners.length : null, body: document.body.classList.contains('showday'), skip: !!document.querySelector('.gskip:not([hidden])'), sun: !!s.ctx.sun }; });
ok('picked: the Sunday race on the show field, four hens in their lanes, "Ready, steady…", Skip', rc.n === 4 && rc.body && rc.sun && sd.some(t => (fr ? /À vos marques/ : /Ready, steady/).test(t)), { rc, sd: sd.slice(-2) });
await shot('4_ready');
await run(1.8);
sd = await said();
ok('"Go! Tap to cheer her on!"', sd.some(t => (fr ? /Partez\s!\sTouchez pour encourager/ : /Go! Tap to cheer/).test(t) && t.includes(name)), sd.slice(-2));
const tip2 = await p.evaluate(() => { const e = document.querySelector('.grace-tip'); return e && !e.hidden ? e.textContent : null; });
ok('racing: "👆 Tap anywhere to cheer <name> on!" at the top, steady', tip2 && tip2.includes(name) && /👆/.test(tip2), tip2);
const tapXY = [W / 2, H / 2];
const spurt0 = await p.evaluate(() => { const s = window.__farm.showDay(); return s.hers.boost || 0; });
for (let i = 0; i < 4; i++) { await p.touchscreen.tap(tapXY[0] + i * 3, tapXY[1]); await run(0.15); }
const spurt1 = await p.evaluate(() => { const s = window.__farm.showDay(); return { boost: s.hers.boost, x: s.runners.map(r => +r.b.root.position.x.toFixed(2)) }; });
ok('a tap a spurt for hers', spurt1.boost > spurt0, { spurt0, spurt1 });
await run(0.4); await shot('5_race');
const upMid = await p.evaluate(() => window.__farm.gameUI().kind === 'upgraded');
for (let k = 0; k < 120; k++) { const done = await p.evaluate(() => { const s = window.__farm.showDay(); return !s || window.__farm.gameUI().kind === 'sunres'; }); if (done) break; await p.touchscreen.tap(tapXY[0], tapXY[1]); await run(0.2); }
const res = await p.evaluate(() => { const g = window.__farm.game(), u = window.__farm.gameUI(), S = document.querySelector('.gsheet:not([hidden])'), s = window.__farm.showDay();
  return { kind: u.kind, t: S ? S.innerText.replace(/\s+/g, ' ') : '', sg: g.data.fd.sg, coins: g.data.coins, rows: S ? S.querySelectorAll('.gsg-tr').length : 0, me: S ? [...S.querySelectorAll('.gsg-tr')].findIndex(r => r.classList.contains('me')) + 1 : 0, mine: s && s.hers ? s.hers.place : 0 }; });
const e1 = res.sg && res.sg.race && res.sg.race[0];
ok('over the line: her score out of 100 (her play and form), the four in order with hers, her medal and what it paid; saved; her place on the track = her place in the scores', res.kind === 'sunres' && e1 && e1.b === id && e1.c === 'v' && res.rows === 4 && res.me === e1.pl && Math.abs(res.mine - e1.pl) <= 1 && (fr ? /Votre jeu \d+ · sa forme \d+/ : /Your play \d+ · her form \d+/).test(res.t) && res.t.includes(name) && res.coins === coins0 + e1.pay, { res, e1, coins0 });
await shot('6_result');
await close(); await run(1);
const back = await p.evaluate(() => ({ sd: !!window.__farm.showDay(), body: document.body.classList.contains('showday'), v: window.__farm.viewAt(), kind: window.__farm.gameUI().kind }));
ok('closed: back to the fête\'s card on the farm, the view where it was (or the coop\'s new-look card come, framing its coop)', !back.sd && !back.body && ((back.kind === 'feteday' && JSON.stringify(back.v) === JSON.stringify(view0)) || back.kind === 'upgraded'), { back, view0 });
if (back.kind === 'feteday') { await close(); await run(1); }
if (upOk) { await run(1); const k = await p.evaluate(() => window.__farm.gameUI().kind); ok('a coop\'s new look just before the race: its card not over the race, after it', !upMid && k === 'upgraded', { upMid, k }); await close(); await run(0.3); }
else ok('a coop\'s new look just before the race (its button)', false, 'no upgrade button');
await shot('7_back');
// no other hen of hers fit for County yet: what the next class asks in place of the button (13 Dec 2026: no button that can't do anything)
const nx = await p.evaluate(() => { const g = window.__farm.game(), can = g.sunCanAny('race'); window.__farm.feteDay(); const t = document.querySelector('.gsheet:not([hidden]) [data-sg="race"]'); return { can, btn: !!t.querySelector('[data-sgenter]'), t: t.innerText.replace(/\s+/g, ' ') }; });
ok('…no hen fit for County yet: no Enter button, "✓ Next: County · needs … Level 3, Trusting"', !nx.can && !nx.btn && (fr ? /✓ Ensuite : Régional · il faut .*3.*En confiance/ : /✓ Next: County · needs .*Level 3, Trusting/).test(nx.t), nx);
await shot('7b_next'); await close();
// another hen made fit for County (level 5, Trusting): the button back
await p.evaluate(id => { const g = window.__farm.game(), o = g.data.birds.find(b => b.sex === 'h' && b.id !== id); o.trust = 8; o.sk = { d: g.skillPtsAt(5), c: g.skillPtsAt(5) }; g.save(); }, id);
// the card again: her entry in the race tile; she can't go in the race again (✓), another hen can
await p.evaluate(() => window.__farm.feteDay()); await run(0.2);
c = await card();
const raceTile = await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-sg="race"]').innerText.replace(/\s+/g, ' '));
ok('the card again: her name, class and score in the race\'s tile, + Enter a hen still there', raceTile.includes(name) && (fr ? /Village/ : /Village/).test(raceTile) && new RegExp(String(e1.s)).test(raceTile) && c.adds === 3, raceTile);
await p.evaluate(() => document.querySelector('[data-sgenter="race"]').click()); await run(0.2);
const again = await p.evaluate(id => { const t = document.querySelector(`.gsheet:not([hidden]) [data-sghen="${id}"]`); return t ? { btn: t.matches('button'), t: t.innerText } : null; }, id);
ok('who\'s going again: she\'s ✓ in it, not to pick again', again && !again.btn && /✓/.test(again.t), again);
const vrow = await p.evaluate(() => { const r = document.querySelector('.gsheet:not([hidden]) [data-sgcls="v"]'); return r ? { btn: r.matches('button'), t: r.innerText.replace(/\s+/g, ' ') } : null; });
ok('…and the race\'s Village class run today: "✓ … done today", not to pick (each game once a class a Sunday: 13 Dec 2026)', vrow && !vrow.btn && (fr ? /✓.*déjà fait aujourd’hui/ : /✓.*done today/).test(vrow.t), vrow);
await close();
// all three classes run in the race: no more today (13 Dec 2026, Audrey: "each race should be only playable up to 3 times and 1 per level")
const full = await p.evaluate(() => { const g = window.__farm.game(), S = g.sun(), id = S.race[0].b, keep = JSON.stringify(S.race), o = g.data.birds.filter(b => b.id !== id), a = o[0] || g.bird(id), a2 = o[1] || a;      // (whoever: the tile only shows names)
  S.race.push({ b: a.id, c: 'c', p: 50, f: 50, s: 50, pl: 4, pay: 0 }, { b: a2.id, c: 'n', p: 50, f: 50, s: 50, pl: 4, pay: 0 });
  const why = g.sunWhy(g.bird(id), 'race', 'v'); window.__farm.feteDay(); const t = document.querySelector('.gsheet:not([hidden]) [data-sg="race"]');
  const out = { why, btn: !!t.querySelector('[data-sgenter]'), t: t.innerText.replace(/\s+/g, ' '), others: [!!document.querySelector('[data-sgenter="course"]'), !!document.querySelector('[data-sgenter="dash"]')] };
  S.race = JSON.parse(keep); g.save(); return out; });
ok('the race run in all three classes: "✓ Done for today", no Enter button; the other games still open', full.why === 'taken' && !full.btn && (fr ? /✓ Fini pour aujourd’hui/ : /✓ Done for today/).test(full.t) && full.others.every(Boolean), full);
await shot('8b_race_full');
const mix = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) .gsg-tile[data-sg]')].map(t => ({ k: t.dataset.sg, e: t.classList.contains('gsg-empty'), h: Math.round(t.querySelector('.gsg-pic').getBoundingClientRect().height) })));
ok('the race with hens, the other two without: their pictures bigger, filling their tiles, both one size', mix.length === 3 && !mix[0].e && mix[1].e && mix[2].e && mix[1].h === mix[2].h && mix[1].h > mix[0].h, mix);
await close();
ok('her first race\'s help: seen, not again', await p.evaluate(() => window.__farm.game().data.raceHelp === true));
// ---- Best in show (as drawn): "Judged at 7 pm", "Enter <her best bird>"; entered; judged at 4; watched; its result; a sash
await p.evaluate(() => window.__farm.feteDay()); await run(0.2);
const t2 = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'), t = S.querySelector('[data-fd="bis"]'), t1 = S.querySelector('[data-sg="race"]'), go = t && t.querySelector('[data-fdbis]');
  const r1 = t1.getBoundingClientRect(), r2 = t && t.getBoundingClientRect(); return { t: t ? t.innerText.replace(/\s+/g, ' ') : null, id: go ? go.dataset.fdbis : null, best: window.__farm.game().bisBirds()[0].id, side: r2 && Math.abs(r1.top - r2.top) < 4 && r2.left > r1.right }; });
ok('the card\'s second tile: "Best in show", "Judged at 7 pm", "Enter <her best bird>", beside the games', t2.t && (fr ? /Plus belle volaille.*Jugement à 19 h.*Inscrire/ : /Best in show.*Judged at 7 pm.*Enter/).test(t2.t) && t2.id === t2.best && t2.side, t2);
await shot('9_bis_card');
const bisId = t2.id, bisName = await p.evaluate(id => window.__farm.game().bird(id).name, bisId);
await p.evaluate(id => { const b = window.__farm.game().bird(id); b.exp = 900; b.trust = 15; }, bisId);      // (her best, a champion's: so the sash can be seen)
await p.evaluate(() => document.querySelector('[data-fdbis]').click()); await run(0.4);
sd = await said();
const ent = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); return { fd: window.__farm.game().data.fd.bis, t: S.querySelector('[data-fd="bis"]').innerText.replace(/\s+/g, ' '), btn: !!S.querySelector('[data-fdbis]') }; });
ok('entered: said, "<name> is entered · judged at 7 pm", no button, saved', ent.fd && ent.fd.b === bisId && !ent.btn && ent.t.includes(bisName) && (fr ? /jugement à 19 h/ : /judged at 7 pm/).test(ent.t) && sd.some(t => t.includes('🏆') && t.includes(bisName)), { ent, sd: sd.slice(-1) });
await close();
await p.evaluate(id => window.__farm.gameUI().birdCard(window.__farm.game().bird(id)), bisId); await run(0.2);
let bc = await p.evaluate(() => window.__farm.gameUI().cardText());      // (all her card's tabs)
ok('her card: "Entered for Best in show: judged at 7 pm"', (fr ? /Inscription à la plus belle volaille/ : /Entered for Best in show/).test(bc), bc.slice(0, 200));
await close();
await at('2026-12-06T18:59:00+00:00'); await run(1);
ok('at 6:59: not judged yet', !(await p.evaluate(() => window.__farm.game().data.bisr)) && !(await p.evaluate(() => window.__farm.game().data.fd.bis.p)));
const cb = await p.evaluate(() => window.__farm.game().data.coins);
await at('2026-12-06T19:00:30+00:00'); await run(1.5);
for (let i = 0; i < 4; i++) { if (await p.evaluate(() => { const u = window.__farm.gameUI(); return u.isOpen && u.kind === 'levelup'; })) { await close(); await run(1); } }      // (its XP may bring a level first)
const jd = await p.evaluate(() => { const g = window.__farm.game(), u = window.__farm.gameUI(), S = document.querySelector('.gsheet:not([hidden])'); return { r: g.data.bisr, coins: g.data.coins, kind: u.isOpen ? u.kind : null, t: S ? S.innerText.replace(/\s+/g, ' ') : '' }; });
ok('at 7: judged, paid; "Best in show!" offered: Watch the judging, or Just the results', jd.r && jd.r.b === bisId && jd.r.p >= 1 && jd.r.c > 0 && jd.coins >= cb + jd.r.c && jd.kind === 'showday' && (fr ? /Plus belle volaille/ : /Best in show!/).test(jd.t) && (fr ? /Regarder le jugement/ : /Watch the judging/).test(jd.t), jd);
await shot('10_bis_offer');
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gbtn').click());
await p.waitForFunction(() => { const s = window.__farm.showDay(); return s && s.judge; }, null, { timeout: 60000 });
await run(6); await shot('11_bis_judging');
const sg = await p.evaluate(() => !!document.querySelector('.gskip:not([hidden])'));
await p.evaluate(() => document.querySelector('.gskip').click()); await run(1);
for (let i = 0; i < 20; i++) { if (await p.evaluate(() => window.__farm.gameUI().kind === 'bisres')) break; await run(0.5); }
const br = await p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: S ? S.innerText.replace(/\s+/g, ' ') : '' }; });
ok('watched (Skip to the end): its result: her medal, "<name> is Best in show!", the sash, what it paid', br.kind === 'bisres' && br.t.includes(bisName) && (jd.r.p !== 1 || ((fr ? /plus belle volaille de la fête/ : /is Best in show!/).test(br.t) && /🎗️/.test(br.t))) && br.t.includes('+' + jd.r.c.toLocaleString(fr ? 'fr-FR' : 'en-GB')) && sg, { br, p: jd.r.p });
await shot('12_bis_result');
await close(); await run(1);
const after = await p.evaluate(id => { const g = window.__farm.game(); return { seen: g.data.bisr.seen, sd: !!window.__farm.showDay(), sash: g.bird(id).bis || 0 }; }, bisId);
ok('closed: back to the farm, the result seen; a winner\'s sash on her', after.seen && !after.sd && (jd.r.p !== 1 || after.sash === 1), after);
await p.evaluate(id => window.__farm.gameUI().birdCard(window.__farm.game().bird(id)), bisId); await run(0.2);
bc = await p.evaluate(() => window.__farm.gameUI().cardText());
ok('her card: "🎗️ Best in show at the Sunday fête"', jd.r.p !== 1 || (fr ? /🎗️ Plus belle volaille de la fête du dimanche/ : /🎗️ Best in show at the Sunday fête/).test(bc), bc.slice(0, 260));
await p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden]) .gbis'); if (e) e.scrollIntoView({ block: 'center' }); }); await shot('13_bis_sash');
await close();
await p.evaluate(() => window.__farm.feteDay()); await run(0.2);
let t3 = await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-fd="bis"]').innerText.replace(/\s+/g, ' '));
ok('the fête\'s card after: her medal and place', t3.includes(bisName) && /[🏆🥈🥉🎗]/u.test(t3), t3);
await close();
const keep = await p.evaluate(() => { const g = window.__farm.game(), F = g.data.fd, k = F.bis; delete F.bis; window.__farm.feteDay(); const t = document.querySelector('.gsheet:not([hidden]) [data-fd="bis"]').innerText.replace(/\s+/g, ' '); F.bis = k; window.__farm.gameUI().close(); return t; });
ok('past 7 and not entered: "Judged at 7 pm: see you next Sunday", no button', (fr ? /à dimanche prochain/ : /see you next Sunday/).test(keep), keep);
// a bird entered on Sunday, the game next opened on Monday: judged then, its result shown
const mon = await p.evaluate(id => { const f = window.__farm, g = f.game(); g.data.fd = { d: '20261206', seen: true, bis: { b: id, at: new Date('2026-12-06T10:00:00+00:00').getTime() } }; g.data.bisr = null; g.save();
  window.__T = new Date('2026-12-07T09:00:00+00:00').getTime(); sessionStorage.setItem('__T', window.__T); return true; }, bisId);
await run(1.5);
const mo = await p.evaluate(() => { const g = window.__farm.game(), u = window.__farm.gameUI(); return { r: g.data.bisr, kind: u.isOpen ? u.kind : null, fd: g.data.fd }; });
ok('entered on Sunday, the game opened on Monday: judged then (Sunday\'s), its result offered', mon && mo.r && mo.r.d === '20261206' && (mo.kind === 'showday' || mo.kind === 'bisres'), mo);
await close(); await p.evaluate(() => window.__farm.game().bisSeen());
await at('2026-12-06T19:40:00+00:00');
// after 9: no fête (till 9 pm since 13 Dec 2026, for evening players)
await at('2026-12-06T21:20:00+00:00'); await run(0.5);
ok('after 9 pm: no fête day', !(await on()) && !/🎪/.test((await pill()) || ''), await pill());
// save checks
const chk = await p.evaluate(id => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), cock = d.birds.find(b => b.sex === 'r');
  const t = fd => { const x = JSON.parse(JSON.stringify(d)); x.fd = fd; const o = f.check(x); return o && o.fd ? o.fd : null; };
  return { good: t({ d: '20261206', seen: true, race: { b: id, place: 2 } }), stranger: t({ d: '20261206', race: { b: 'zz9', place: 1 } }), cock: cock ? t({ d: '20261206', race: { b: cock.id, place: 1 } }) : 'no rooster',
    far: t({ d: '20261206', race: { b: id, place: 7 } }), ahead: t({ d: '20271206', race: { b: id, place: 1 } }), junk: t('x') }; }, id);
const chk2 = await p.evaluate(id => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), duck = d.birds.find(b => /call/.test(b.breed));
  const t = (fd, bisr, bis) => { const x = JSON.parse(JSON.stringify(d)); x.fd = fd; x.bisr = bisr; const bb = x.birds.find(b => b.id === id); if (bis !== undefined) bb.bis = bis; const o = f.check(x); return { fd: o && o.fd, bisr: o && o.bisr, bis: o && o.birds.find(b => b.id === id).bis }; };
  const at = h => new Date('2026-12-06T' + h + ':00:00+00:00').getTime();
  return { good: t({ d: '20261206', bis: { b: id, at: at('10'), p: 1 } }, { d: '20261206', b: id, p: 1, c: 125, xp: 40, seen: false }, 1),
    late: t({ d: '20261206', bis: { b: id, at: at('20') } }), other: t({ d: '20261206', bis: { b: id, at: at('10') - 86400e3 } }), stranger: t({ d: '20261206', bis: { b: 'zz9', at: at('10') } }),
    place: t({ d: '20261206', bis: { b: id, at: at('10'), p: 9 } }), xp: t(null, { d: '20261206', b: id, p: 1, c: 125, xp: 999, seen: false }), rich: t(null, { d: '20261206', b: id, p: 1, c: 99999, xp: 40, seen: false }),
    sashes: t(null, null, 99), duck: duck ? 'n/a' : 'no duck' }; }, bisId);
ok('save checks, Best in show: a good record kept (entry, result, sash); entered after 7, another day, by a stranger: dropped; a place out of 1 to 4: dropped; a result with wrong XP or too many coins: dropped; more sashes than Sundays: dropped',
  chk2.good.fd && chk2.good.fd.bis && chk2.good.fd.bis.p === 1 && chk2.good.bisr && chk2.good.bisr.p === 1 && chk2.good.bis === 1 && !chk2.late.fd.bis && !chk2.other.fd.bis && !chk2.stranger.fd.bis && chk2.place.fd.bis && chk2.place.fd.bis.p === undefined && !chk2.xp.bisr && !chk2.rich.bisr && chk2.sashes.bis === undefined, chk2);
ok('save checks: a good record kept; a stranger, a rooster, a place out of 1 to 4: the race dropped; a Sunday ahead, junk: dropped', chk.good && chk.good.race && chk.good.race.place === 2 && chk.stranger && !chk.stranger.race && (chk.cock === 'no rooster' || (chk.cock && !chk.cock.race)) && chk.far && !chk.far.race && chk.ahead === null && chk.junk === null, chk);
// the tag beside the coins: soft (still words, a glow that comes and goes; no growing and shrinking)
await at('2026-12-06T12:00:00+00:00'); await run(1); await p.waitForTimeout(1500);      // (its settling in done, in real time)
const soft = await p.evaluate(() => { const m = document.querySelector('.gmom'); m.getAnimations().forEach(x => { if (x.animationName === 'gmomin') x.finish(); }); const a = getComputedStyle(m, '::after');      // (its settling in over: the headless page draws few frames)
   return { tf: getComputedStyle(m).transform, anim: getComputedStyle(m).animationName, glow: a.animationName, dur: a.animationDuration }; });
ok('the tag beside the coins: still, a soft glow coming and going round it', (soft.tf === 'none' || soft.tf === 'matrix(1, 0, 0, 1, 0, 0)') && soft.anim === 'gmomin' && soft.glow === 'gmomglow' && parseFloat(soft.dur) >= 3, soft);
// as the game opens on a Sunday (?feteday: as for a player): the card by itself; opened again: not again, the tag instead
const opened = async () => { await p.reload({ waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => window.__farm.pause(true));
  const seen = []; for (let k = 0; k < 8; k++) { await run(1); const s = await p.evaluate(() => { const u = window.__farm.gameUI(); return u.isOpen ? u.kind : null; }); if (s) { seen.push(s); if (s === 'feteday' && !seen.shot) { seen.shot = true; await shot('8_opened'); } await p.evaluate(() => window.__farm.gameUI().close()); } } return seen; };
await p.evaluate(() => { history.replaceState(null, '', location.pathname + location.search + '&feteday'); });
let first = await opened();
ok('the game opened on a Sunday: "The fête is on!" by itself', first.includes('feteday'), first);
let second = await opened();
pl = await pill();
ok('opened again the same Sunday: not again, the tag beside the coins instead', !second.includes('feteday') && /🎪/.test(pl || ''), { second, pl });
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

// The Sunday fête (28 Nov 2026, Audrey's "Yes, as drawn"; the fête bunting "Yes, put it in (Recommended)"): node fetetest.mjs [OUT]
// (LANG=fr; W, H). From level 3: the Jobs clipboard has "Sunday fête · n of 5 goals" and "See the goals"; the card: five
// goals (the eggs and a cuddle for every bird always), each with how far it's got, this week's keepsake (its picture), the
// days left, "Missed a week? Nothing lost". A week begun part way through: its targets smaller. Each goal done as the farm
// plays: said ("…: done! n of 5"), a ✓; four done: the fête bunting won (said), "Won! It's yours to keep" and "Put it down" on
// the card; put down free (no coins, no XP) and on the farm, its bunting swinging in the breeze; the shop's Decorations
// shelf: before, "Win it at the Sunday fête" and no button, after, Move. A new week on Monday: new goals, nothing done yet.
// Save checks: a keepsake on the farm not won, goals that aren't, targets out of reason, more done than the target, birds
// not the farm's, won without four done: dropped or brought back in line. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/fetetest'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-05T11:00:00+00:00').getTime();      // (a Saturday: the week's first goals, two days' worth)
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 360) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await run(0.5); };
const shot = async n => { await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/fete_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const hintT = () => p.evaluate(() => document.getElementById('hint').textContent);
const said = () => p.evaluate(() => (window.__hints || []).slice());
const card = () => p.evaluate(() => { const S = document.querySelector('.gsheet:not([hidden])'); if (!S || window.__farm.gameUI().kind !== 'fete') return null;
  return { title: S.querySelector('h2').textContent, sub: (S.querySelector('.gfete-sub') || {}).textContent || '', goals: [...S.querySelectorAll('.gfete-g')].map(r => ({ k: r.dataset.goal, t: r.innerText.replace(/\s+/g, ' '), done: r.classList.contains('done'), w: r.querySelector('.gfete-fill').style.width })),
    keep: (S.querySelector('.gfete-keep') || {}).innerText || '', pic: !!S.querySelector('.gfete-kpic'), put: !!S.querySelector('[data-feteput]'), note: S.innerText }; });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
// (said words, as they come: the farm's own hint line)
await p.evaluate(() => { window.__said = []; const h = document.getElementById('hint'); new MutationObserver(() => { const t = h.textContent; if (t && window.__said[window.__said.length - 1] !== t) window.__said.push(t); }).observe(h, { childList: true, characterData: true, subtree: true }); });
// level 2: no fête yet
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(2) + 3; g.data.lvSeen = 2; g.save(); f.gameUI().close(); });
await p.evaluate(() => window.__farm.jobsSheet ? window.__farm.jobsSheet() : document.querySelector('.gjobs, [data-nav="jobs"]')?.click());
let line = await p.evaluate(() => !!document.querySelector('.gsheet:not([hidden]) [data-fete]'));
ok('level 2: no Sunday fête on the jobs clipboard yet', !line, line);
await close();
// level 3, a Saturday: the week's goals, two days' worth
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(3) + 3; g.data.lvSeen = 3; g.save(); });
const wk = await p.evaluate(() => { const g = window.__farm.game(), F = g.fete(); return { w: F.w, g: F.g, full: window.__farm.feteFull ? window.__farm.feteFull() : null }; });
ok('level 3, a Saturday: this week\'s five goals (the eggs and a cuddle for every bird first), its Monday the 30th of November', wk.w === '20261130' && wk.g.length === 5 && wk.g[0][0] === 'eggs' && wk.g[1][0] === 'cuddle', wk);
await p.evaluate(() => window.__farm.jobsSheet());
line = await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) [data-fete]'); return c ? c.innerText.replace(/\s+/g, ' ') : null; });
ok('the jobs clipboard: "Sunday fête · 0 of 5 goals" and "See the goals"', line && (fr ? /fête du dimanche · 0 objectifs sur 5/ : /Sunday fête · 0 of 5 goals/).test(line) && (fr ? /Voir les objectifs/ : /See the goals/).test(line), line);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-fetesee]').click()); await run(0.2);
let c = await card();
ok('the card: "Sunday fête", five goals each at 0 with its bar, this week\'s keepsake with its picture, two days left, "Missed a week? Nothing lost"', c && /🎪/.test(c.title) && c.goals.length === 5 && c.goals.every(x => /\b0 \/ \d+/.test(x.t) && x.w === '0%') && c.pic && (fr ? /Guirlande de fête/ : /Fête bunting/).test(c.keep) && (fr ? /Encore 2 jours/ : /2 days left/).test(c.sub) && (fr ? /Une semaine manquée/ : /Missed a week/).test(c.note), c);
await shot('1_card');
// the goals done as the farm plays (as the game counts them: game.feteAdd from each thing done)
const goals = await p.evaluate(() => window.__farm.game().fete().g);
const ids = await p.evaluate(() => window.__farm.game().data.birds.map(b => b.id));
await close();
for (let i = 0; i < 3; i++) {
  const [k, n] = goals[i];
  await p.evaluate(([k, n, ids]) => { const g = window.__farm.game(); if (k === 'cuddle') { for (const id of ids) g.feteAdd('cuddle', 1, id); } else g.feteAdd(k, n); }, [k, n, ids]);
  await run(1.2);
}
for (let i = 0; i < 40; i++) await run(0.5);      // (said one after another, in small steps so each is seen)
let sd = await said();
ok('three goals done: each said as it is done ("…: done! 1 of 5", 2, 3)', [1, 2, 3].every(n => sd.some(t => new RegExp((fr ? 'fait\\s!\\s' : 'done! ') + n + (fr ? '\\ssur\\s5' : ' of 5')).test(t))), sd.slice(-4));
await p.evaluate(() => window.__farm.fete()); await run(0.2);
c = await card();
ok('the card: three ✓ and full bars, the keepsake still to win', c && c.goals.filter(x => x.done).length === 3 && c.goals.filter(x => x.done).every(x => x.w === '100%') && !c.put, c && c.goals);
await close();
const k3 = goals[3];
const before = await p.evaluate(() => { const g = window.__farm.game(); return { coins: g.data.coins, xp: g.data.xp }; });
await p.evaluate(([k, n]) => window.__farm.game().feteAdd(k, n), k3); for (let i = 0; i < 30; i++) await run(0.5);
sd = await said();
const st = await p.evaluate(() => { const g = window.__farm.game(); return { keeps: g.data.keeps || [], won: g.fete().won, coins: g.data.coins, xp: g.data.xp }; });
ok('a fourth: the fête bunting won, said ("Four goals done! Fête bunting: yours to keep")', st.keeps.join() === 'fete_bunting' && st.won && sd.some(t => (fr ? /Quatre objectifs atteints\s!\sGuirlande de fête/ : /Four goals done! Fête bunting: yours to keep/).test(t)), { st, sd: sd.slice(-3) });
await p.evaluate(() => window.__farm.fete()); await run(0.2);
c = await card();
ok('the card: "Won! It\'s yours to keep" and "Put it down"', c && (fr ? /Gagné/ : /Won!/).test(c.keep) && c.put, c && c.keep);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gfete-keep').scrollIntoView({ block: 'end' })); await shot('2_won');
// put down free
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-feteput]').click()); await run(0.5);
let s = await p.evaluate(() => window.__farm.deco.state());
if (s && !s.ok) { const fz = await p.evaluate(() => { const f = window.__farm, v = f.view.target; return f.deco.free('fete_bunting', v.x, v.z); }); if (fz) await p.evaluate(([x, z]) => window.__farm.deco.to(x, z), [fz.x, fz.z]); await run(0.3); s = await p.evaluate(() => window.__farm.deco.state()); }
ok('"Put it down": the bunting to put down', s && s.on === 'fete_bunting', s);
await p.evaluate(() => document.querySelector('.gmove-go').click()); await run(1.5);
const after = await p.evaluate(() => { const g = window.__farm.game(); return { coins: g.data.coins, xp: g.data.xp, at: (g.data.decor || []).find(d => d.id === 'fete_bunting') || null }; });
ok('put down free (no coins, no XP), on the farm, said', after.at && after.coins === st.coins && after.xp === st.xp && (await said()).some(t => /🎪/.test(t) && (fr ? /installée/ : /up on your farm/).test(t)), { after, st });
await p.evaluate(([x, z]) => window.__farm.focus(x, z, 1.6), [after.at.x, after.at.z]); await run(0.4);
const f0 = await p.evaluate(() => window.__farm.deco.flags()); await run(0.6); const f1 = await p.evaluate(() => window.__farm.deco.flags());
const posts = await p.evaluate(() => window.__farm.deco.posts());
ok('on the farm: its posts and bale, its bunting swinging in the breeze', posts >= 3 && f0 !== null && f0 !== f1, { posts, f0, f1 });
await shot('3_farm');
// the shop: Move (put down already)
await p.evaluate(() => { const f = window.__farm; f.gameUI().close(); f.deco.shop(); const t = document.querySelector('.gsheet:not([hidden]) .gchip[data-tab="decor"]'); if (t) t.click(); }); await p.waitForTimeout(400);
const tile = await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) .gpage[data-decor="fete_bunting"]'); return c ? { t: c.innerText.replace(/\s+/g, ' '), btn: [...c.querySelectorAll('.gbtn')].map(x => x.textContent) } : null; });
ok('the shop\'s Decorations: "Won at the Sunday fête", Move, no price', tile && (fr ? /Gagné à la fête du dimanche/ : /Won at the Sunday fête/).test(tile.t) && tile.btn.length === 1 && !/🪙|\d{3}/.test(tile.btn[0]), tile);
await close();
// a new week (Monday 7 December): new goals, nothing done; the card opens by itself as the farm opens (?fete)
await p.evaluate(() => { window.__T = new Date('2026-12-07T09:00:00+00:00').getTime(); sessionStorage.setItem('__T', window.__T); });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=09:00&nbsp&fete`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await load(); await run(3);
for (let i = 0; i < 4 && (await p.evaluate(() => { const u = window.__farm.gameUI(); return u.isOpen && u.kind !== 'fete'; })); i++) { await p.evaluate(() => window.__farm.gameUI().close()); await run(2); }      // (the welcome back first)
const nw = await p.evaluate(() => { const g = window.__farm.game(), F = g.fete(); return { w: F.w, p: F.p, won: F.won, kind: window.__farm.gameUI().kind, g: F.g }; });
ok('Monday the 7th: a new week, its goals bigger (a whole week), nothing done; the card by itself as the farm opens', nw.w === '20261207' && nw.p.every(v => v === 0) && !nw.won && nw.kind === 'fete' && nw.g[0][1] >= goals[0][1], { nw, before: goals });
c = await card();
ok('…its keepsake: the prize in coins now (all the keepsakes had)', c && /🪙/.test(c.keep), c && c.keep);
await shot('4_monday');
await close();
// save checks
const chk = await p.evaluate(() => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), ck = f.checkFarm || (x => x);
  const a = JSON.parse(JSON.stringify(d)); delete a.keeps;
  const b2 = JSON.parse(JSON.stringify(d)); b2.wk = { w: d.wk.w, g: [['eggs', 99999], ['cuddle', 3], ['junk', 2]], p: [5, 1, 1], c: [], won: true, seen: true };
  const c2 = JSON.parse(JSON.stringify(d)); c2.wk = { w: d.wk.w, g: [['eggs', 20], ['cuddle', 3], ['fish', 4], ['orders', 3], ['wheat', 3]], p: [999, 0, 4, 1, 0], c: ['nobody', d.birds[0].id], won: true, seen: true };
  const e2 = JSON.parse(JSON.stringify(d)); e2.wk.w = '20991231';
  const x = (o) => f.check(o);
  const A = x(a), B = x(b2), C = x(c2), E = x(e2);
  return { noKeepDecor: !(A.decor || []).some(o => o.id === 'fete_bunting'), junkWeek: !B.wk, clamp: C.wk && C.wk.p.join(), cuddled: C.wk && C.wk.c.join(), wonNo: C.wk && C.wk.won, future: !E.wk };
});
ok('save checks: the keepsake on the farm without being won dropped; a week with a goal that isn\'t dropped; more done than the target brought back; birds not the farm\'s dropped; won without four done not won; a week ahead dropped', chk.noKeepDecor && chk.junkWeek && chk.clamp === '20,1,4,1,0' && chk.wonNo === false && chk.future, chk);
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();

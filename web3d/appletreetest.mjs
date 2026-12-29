// A Glutton hen slips out to the farm's own apple trees (22 Dec 2026, Audrey, of the four on the field by the Show barn paddock:
// "can we get the glutton chickens to escape and go to these trees sometimes? to eat some apples"). ./withserver.sh node appletreetest.mjs [OUT]
// (FARM: a farm to load, ../app/test/farm30.json; LANG=fr; W, H the screen). When it can come; where she stands; the leap, the
// apple down and eaten; a reload in the middle; tapped: off she runs, the farmer after her, home; a save changed outside;
// no tree left: no such escape.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const OUT = process.argv[2], F = process.env.FARM || '../app/test/farm30.json', save = JSON.parse(fs.readFileSync(F, 'utf8')).ls['ff3d.farm'], fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const saveL = (() => { const r = JSON.parse(save); r.d.lang = fr ? 'fr' : 'en'; return JSON.stringify(r); })();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(240000);
await ctx.addInitScript(([s, T]) => { if (!localStorage.getItem('ff3d.farm')) localStorage.setItem('ff3d.farm', s); Date.now = () => T; }, [saveL, Date.UTC(2026, 11, 22, 11)]);
const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); let fails = 0;
const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i) : '')); if (!c) fails++; };
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`;
const load = async () => { await p.waitForFunction(() => window.__farm && !document.getElementById('loading')); await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); f.pause(true); }); };
const run = s => p.evaluate(n => window.__farm.step(1 / 30, n), Math.round(s * 30));
const shot = async k => { if (OUT) { fs.mkdirSync(OUT, { recursive: true }); await p.evaluate(() => { document.querySelectorAll('#hint, #tag').forEach(e => { e.style.display = 'none'; }); window.__farm.draw(); }); await p.screenshot({ path: `${OUT}/${k}.png` }); } };
const st = () => p.evaluate(() => { const f = window.__farm; return { b: f.moment.bird(), a: f.moment.apple(), pill: f.moment.pill(), bub: f.moment.bub(), m: f.game().data.moment }; });
await p.goto(URL, { waitUntil: 'domcontentloaded' }); await load();
const TR = [[16.8, 8.9], [19.5, 8.2], [20.1, 11.6], [22.3, 10.2]];
const hen = await p.evaluate(() => { const g = window.__farm.game(), l = g.data.birds.filter(x => x.sex === 'h' && g.coop(x.coop)); let b = l.find(x => x.pers === 'glutton' && x.breed === 'pol') || l.find(x => x.pers === 'glutton');      // (one who is already: made one here, her coop would get its own apple tree, and on this crowded farm that shuts others in)
  if (!b) { b = l[0]; b.pers = 'glutton'; } g.data.moment = null; g.data.moments = { last: 0, hen: 1 }; g.save();
  const due = g.momentDue(11, Date.now()); g.data.moments.apples = 1; const later = g.momentDue(11, Date.now()); const was = g.data.birds.filter(x => x.pers === 'glutton'); was.forEach(x => { x.pers = 'mum'; }); const none = g.momentDue(11, Date.now()); was.forEach(x => { x.pers = 'glutton'; }); delete g.data.moments.apples; g.save();
  return { id: b.id, name: b.name, coins: g.data.coins, due: [due && due.apples, due && due.firstApples, later && later.firstApples, none && none.apples], cleared: (g.data.cleared || []).filter(x => /^t5[5-8]$/.test(x)) }; });
ok('it can come with a Glutton hen here, the first for sure; not without one', JSON.stringify(hen.due) === '[true,true,false,false]', hen);
await run(0.5); const m = await p.evaluate(id => window.__farm.moment.trees(id), hen.id); await run(0.4); let s = await st();
const near = at => Math.min(...TR.map(t => Math.hypot(t[0] - at[0], t[1] - at[1])));
ok('out she is, under one of the apple trees: "Apple thief!" beside the coins, "🍎 her name" over her', m && m.o === 2 && s.b && near(s.b.at) < 1.3 && (fr ? /Voleuse de pommes/ : /Apple thief/).test(s.pill || ''), { m, s, d: s.b && near(s.b.at) });
await p.evaluate(at => window.__farm.lookAt(at[0], at[1], +(window.__D || 2.2)), s.b.at); await run(0.1);
let up = 0, fell = false, bites = new Set(), gone = 0; const y0 = s.b.y; for (let k = 0; k < 90; k++) { await run(0.1); s = await st(); up = Math.max(up, s.b.y - y0); if (s.a.st !== 'off') { if (!fell) await shot('1_falls'); fell = true; bites.add(Math.round(s.a.k * 3)); if (bites.size === 2 && !gone) { gone = 1; await shot('2_eats'); } } else if (fell) gone = 2; }
ok('she leaps, an apple falls, she eats it in three bites', up > 0.15 && fell && bites.size >= 3 && gone === 2, { up, fell, bites: [...bites], gone });
await shot('3_after');
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await run(0.5); s = await st(); const ed = await p.evaluate(() => window.__farm.game().edited);
ok('a reload: still there, nothing flagged', s.b && s.m && s.m.o === 2 && near(s.b.at) < 1.3 && !ed, { s, ed });
await p.evaluate(at => window.__farm.lookAt(at[0] - 10, at[1] - 8, 4), s.b.at); await p.evaluate(() => document.querySelector('.gmom').click()); await run(1); { const q = await p.evaluate(() => { const e = [...document.querySelectorAll('.gbub')].find(x => !x.hidden && /🍎/.test(x.textContent)), r = e && e.getBoundingClientRect(); return r && [Math.abs(r.left + r.width / 2 - innerWidth / 2) / innerWidth, Math.abs(r.top + r.height / 2 - innerHeight / 2) / innerHeight]; }); ok('"Apple thief!" tapped: the view goes to her (29 Dec 2026)', q && q[0] < 0.2 && q[1] < 0.4, q); await shot('4_pill'); }
await run(1.6); await p.evaluate(at => window.__farm.lookAt(at[0], at[1], 3.4), s.b.at);
const coins = await p.evaluate(() => window.__farm.game().data.coins), tapped = await p.evaluate(() => window.__farm.moment.tap()); await run(0.4); await shot('4_runs'); await run(2.6);
s = await st(); const seq = await p.evaluate(() => ({ seq: window.__farm.moment.seq(), coins: window.__farm.game().data.coins, why: window.__farm.moment.why() }));
ok('tapped: paid, off she runs, the farmer after her; the apple left behind gone', tapped && s.b && !s.m && seq.seq && seq.coins > coins && s.a.st === 'off', { s, seq, coins });
let home = false, dodged = false, secs = 0; for (let k = 0; k < 600 && !home; k++) { await run(0.25); secs += 0.25; const h = await p.evaluate(id => { const f = window.__farm, b = f.moment.bird(); return { d: !!(b && b.dodged), home: !b && f.coopPlots().some(P => P.birds.some(x => x.gid === id)) }; }, hen.id); if (h.d && !dodged) await shot('5_dodge'); dodged = dodged || h.d; home = h.home; }
ok('he catches her and carries her home', home, { home, dodged, secs, end: await st(), farmer: await p.evaluate(() => { const L = window.__farm.farmer(); return L && { task: L.task && L.task.name, pos: [L.pos.x, L.pos.z] }; }) });
// a save changed outside: only a Glutton hen can be there; rubbish not kept
const san = await p.evaluate(() => { const f = window.__farm, g = f.game(), raw = () => JSON.parse(localStorage.getItem('ff3d.farm')); const o = g.data.birds.find(x => x.sex === 'h' && x.pers !== 'glutton' && g.coop(x.coop)); g.data.moment = null; g.data.moments = { last: 0, hen: 1 }; return { refused: g.henOut(o.id, [17, 9], Date.now(), 'trees'), bad: g.henOut(o.id, [1e9, 9], Date.now(), 'trees'), id: o.id }; });
await p.evaluate(id => { const r = JSON.parse(localStorage.getItem('ff3d.farm')); r.d.moment = { k: 'hen', b: id, at: [17, 9], t: Date.now() - 1000, o: 2 }; r.d.moments = { ...(r.d.moments || {}), apples: -5 }; localStorage.setItem('ff3d.farm', JSON.stringify(r)); }, san.id);
await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await run(0.3);
const chk = await p.evaluate(() => { const g = window.__farm.game(); return { m: g.data.moment, a: (g.data.moments || {}).apples, edited: g.edited }; });
ok('a save changed outside: a hen who\'s no Glutton isn\'t the apple thief, a count below nothing not kept, flagged', !san.refused && !san.bad && (!chk.m || !chk.m.o) && chk.a === undefined && chk.edited, { san, chk });
const cut = await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.moment = null; const l = g.data.cleared; for (const t of ['t55', 't56', 't57', 't58']) if (!l.includes(t)) l.push(t); return f.moment.trees(); });
ok('no apple tree left standing: no such escape', cut === null, cut);
ok('no page errors', !errs.length, errs.slice(0, 3)); await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);

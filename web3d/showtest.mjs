// The game, release 1 step 9a (shows): node showtest.mjs   (LANG=fr; W, H: the screen, e.g. W=874 H=402; SHOTS=folder for pictures)
// A fresh farm on a fake clock (10:00): the rosette up top with a red dot (a show open today); Shows: the Village show (its
// name, any breed, results at 7:00, the prizes), the best bird with her chance of a rosette and "Enter … · 10", the County
// and the National locked; the dot gone once looked at. Entered: the fee, a word, "… is entered", her card says so; no second
// bird in that show; a reload keeps it. The next morning at 7: the results card (her place, the prizes), the coins and XP,
// her rosette on her card; seen, it doesn't come back ("Show day!" first: here, just the results; showdaytest watches). Level 4: the level card brings the County show; not enough coins: the
// button says so. A save changed outside (an entry before its show opened, a bird that isn't there, rosettes she can't have
// won, a result with the wrong prize) is checked and flagged.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 402), H = +(process.env.H || 874), SHOTS = process.env.SHOTS;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: SHOTS ? 2 : 1, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);      // (a running farm's frames are slow in the test browser's software drawing, Storybook's the more)
const T0 = new Date('2026-10-26T10:00:00Z').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0`;
const run = (secs) => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (an endless one) */ } }); }, secs);
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await p.waitForTimeout(1500); await run(0.5);
};
const shot = async name => { if (SHOTS) { await p.evaluate(() => window.__farm.draw()); await p.screenshot({ path: `${SHOTS}/show_${fr ? 'fr' : 'en'}_${W}x${H}_${name}.png`, timeout: 180000 }); } };
const sheet = () => p.evaluate(() => document.querySelector('.gsheet').innerText);
const kind = () => p.evaluate(() => window.__farm.gameUI().kind);
const dot = () => p.evaluate(() => !document.querySelector('.gshows .gdot').hidden);
const later = h => p.evaluate(h => { window.__T += h * 3600e3; sessionStorage.setItem('__T', window.__T); }, h);
const T = { title: fr ? /Concours/ : /Shows/, village: fr ? /Concours d(e |’)[A-Z]/ : /[A-Z][a-z]+.* Village Show/, any: fr ? /Toutes les races/ : /Any breed can enter/,
  when: fr ? /Résultats à 7 h, dans/ : /Results at 7:00, in/, prizes: fr ? /Prix : 1er 40 · 2e 20 · 3e 10 pièces/ : /Prizes: 1st 40 · 2nd 20 · 3rd 10 coins/,
  chance: fr ? /🎀 \d+ ?%/ : /🎀 \d+%/, enter: fr ? /^Inscrire · 10$/ : /^Enter · 10$/, enter30: fr ? /^Inscrire · 30$/ : /^Enter · 30$/, vtier: /^Village [A-Z]/,
  how: fr ? /Ce que regarde le juge.*Jugé le lendemain matin.*championne/s : /What the judge looks at.*Judged next morning.*becomes a champion/s,      // (how shows work as four pictures since 8 Dec 2026)
  lock4: fr ? /À partir du niveau 5/ : /From level 5/, lock9: fr ? /À partir du niveau 11/ : /From level 11/, entered: fr ? /est inscrite? au Concours d(e |’)/ : /is entered in the .+ Village Show!/,
  isIn: fr ? /est inscrite? : résultats à 7 h/ : /is entered: results at 7:00/, cardIn: fr ? /Au Concours d(e |’).+ : résultats à 7 h/ : /In the .+ Village Show: results at 7:00/,
  results: fr ? /Résultats des concours/ : /Show results/, placed: fr ? /prend la 1re place au Concours d(e |’)/ : /came 1st in the .+ Village Show!/, ros: fr ? /Cocardes/i : /Rosettes/i, tab: fr ? /Concours/ : /Shows/,      // (her card's Shows tab since 29 Nov 2026)
  county: fr ? /Le concours régional : inscription 30/ : /The County show: entry 30/, broke: fr ? /Pas assez de pièces : l’inscription coûte 30/ : /Not enough coins: the entry is 30/ };
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.tap('.gsheet .gbtn');
await load();
// a fresh farm: the rosette with its dot
ok('a fresh farm: the rosette up top with a red dot (a show is open today)', await dot() && (await p.evaluate(() => !!document.querySelector('.gbar .gshows'))), await dot());
await p.tap('.gshows'); await run(0.3);
let t = await sheet();
// (3 Dec 2026, Audrey: "the popup less wordy", her "Yes, put it in"): the three shows side by side, a tile each; the rules behind "?"
const btn = await p.evaluate(() => { const x = document.querySelector('.gshow .gbtn'); const r = x.getBoundingClientRect(); return { t: x.textContent, top: Math.round(r.top), bottom: Math.round(r.bottom), w: Math.round(r.width) }; });
const tiles = await p.evaluate(() => [...document.querySelectorAll('.gsheet .gsh')].map(c => { const r = c.getBoundingClientRect(); return { k: c.dataset.show[0], t: c.innerText.replace(/\s+/g, ' '), top: Math.round(r.top), bottom: Math.round(r.bottom) }; }));
const vt = (tiles.find(x => x.k === 'v') || {}).t || '';
ok('Shows: three tiles side by side, whole on screen; the Village (its town, ⏰, 🥇 40 🥈 20 🥉 10, the best bird and 🎀 her chance, "Enter · 10"); the County and National locked',
  (await kind()) === 'shows' && tiles.length === 3 && tiles.every(x => x.top === tiles[0].top && x.bottom <= H) && T.vtier.test(vt) && /⏰/.test(vt) && /🥇 40 🥈 20 🥉 10/.test(vt) && T.chance.test(vt) && T.enter.test(btn.t) && btn.bottom <= H && btn.top > 0 && T.lock4.test(t) && T.lock9.test(t), { tiles, btn, lk: [T.lock4.test(t), T.lock9.test(t)], vt: [T.vtier.test(vt), /🥇 40 🥈 20 🥉 10/.test(vt), T.chance.test(vt)] });
ok('looked at: the dot gone', !(await dot()));
await p.tap('.gsheet [data-showhow]'); await run(0.3);
let how = await sheet();
ok('"?": how shows work (the judge, the results at 7:00, champions); "?" again: the shows', T.how.test(how) && !(await p.evaluate(() => !!document.querySelector('.gsheet .gsh'))), how.slice(0, 200));
await p.tap('.gsheet [data-showhow]'); await run(0.3);
ok('…back to the three shows', (await p.evaluate(() => document.querySelectorAll('.gsheet .gsh').length)) === 3);
await shot('1_sheet');
// entering the best bird
const best = await p.evaluate(() => { const g = window.__farm.game(), s = g.openShows()[0], x = g.showBirds(s)[0]; return { id: x.b.id, name: x.b.name, s: s.id }; });
const c0 = await p.evaluate(() => window.__farm.game().data.coins);
await p.tap('.gshow .gbtn'); await run(0.3);
await p.tap('.groom [data-groom=skip]'); await run(0.3);      // (17 Nov 2026: "Enter" opens the grooming game (groomtest.mjs); here she goes as she is)
t = await sheet();
let st = await p.evaluate(() => { const g = window.__farm.game(); return { coins: g.data.coins, in: g.data.shows.in, hint: document.getElementById('hint').textContent }; });
ok('entered: the fee paid, a word, her tile says she\'s in (✓ her name)', st.coins === c0 - 10 && st.in.length === 1 && st.in[0].bird === best.id && T.entered.test(st.hint) && t.includes('✓ ' + best.name) && !(await p.evaluate(() => !!document.querySelector('.gshow[data-show^="v"] .gbtn'))), { st, t: t.slice(0, 300) });
await shot('2_entered');
const second = await p.evaluate(s => { const g = window.__farm.game(), o = g.data.birds.find(b => !g.showOf(b.id)); return { why: g.canEnter(o, g.openShows().find(x => x.id === s)), r: !!g.enterShow(s, o.id) }; }, best.s);
ok('no second bird in the same show', second.why === 'done' && !second.r, second);
t = await p.evaluate(id => { const f = window.__farm; f.gameUI().close(); f.openBirdCard(f.allBirds.find(x => x.gid === id)); return f.gameUI().cardText(); }, best.id);
ok('her card: the show she\'s in, no rosettes yet', T.cardIn.test(t) && T.tab.test(t), t.slice(-400));
await shot('3_card');
await p.evaluate(() => window.__farm.gameUI().close());
// a reload keeps it
await p.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }); await load();
st = await p.evaluate(() => { const g = window.__farm.game(); return { in: g.data.shows.in.length, edited: g.edited }; });
ok('a reload: still entered, not flagged', st.in === 1 && !st.edited, st);
// the next morning at 7: a strong bird wins (her stars and trust raised in the game), the results card
await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); b.exp = 350; b.trust = 15; g.save(); }, best.id);
const before = await p.evaluate(() => { const g = window.__farm.game(); return { coins: g.data.coins, xp: g.data.xp }; });
await later(21.2); await run(2);
const sd = await p.evaluate(() => ({ kind: window.__farm.gameUI().kind, btns: [...document.querySelectorAll('.gsheet .gbtn')].map(b => b.textContent) }));
ok('the next morning: "Show day!", watch the judging or just the results', sd.kind === 'showday' && sd.btns.length === 2 && (fr ? /Regarder le jugement/ : /Watch the judging/).test(sd.btns[0]) && (fr ? /Juste les résultats/ : /Just the results/).test(sd.btns[1]), sd);
await shot('4a_showday');
await p.tap('.gsheet .gbtn:nth-child(3)'); await run(0.5);
t = await sheet();
st = await p.evaluate(id => { const g = window.__farm.game(); return { kind: window.__farm.gameUI().kind, coins: g.data.coins, xp: g.data.xp, ros: g.bird(id).ros, res: g.data.shows.res, in: g.data.shows.in.length }; }, best.id);
ok('the next morning: the results card (1st, a rosette), the prize and XP in, a rosette for her', st.kind === 'showres' && T.results.test(t) && T.placed.test(t) && st.ros[0] === 1 && st.in === 0 && st.res.length === 1 && st.res[0].place === 1 && st.coins === before.coins + 40 && st.xp === before.xp + 7, { st, t });
await shot('4_results');
await p.tap('.gsheet .gbtn'); await run(0.5);
t = await p.evaluate(id => { const f = window.__farm; f.openBirdCard(f.allBirds.find(x => x.gid === id)); return f.gameUI().cardText(); }, best.id);
await run(0.3);
const rosRow = await p.evaluate(() => document.querySelectorAll('.gsheet .grosrow .gros').length);
ok('seen: no card again; her card shows her rosette', !(await p.evaluate(() => window.__farm.game().unseenShows().length)) && rosRow === 1 && T.tab.test(t), { rosRow, t: t.slice(-300) });
await shot('5_rosette');
await p.evaluate(() => window.__farm.gameUI().close()); await run(2);
ok('the results card doesn\'t come back', (await kind()) !== 'showres', await kind());
// level 4: the County show
await p.evaluate(() => { const g = window.__farm.game(); g.data.xp = 130; g.data.lvSeen = 3; g.save(); }); await run(1.6);      // (level 4)
t = await sheet();
ok('level 5: its card brings the County show', (await kind()) === 'levelup' && T.county.test(t), t.slice(0, 400));
await shot('6_level4');
await p.evaluate(() => window.__farm.gameUI().close()); await run(0.5);
await p.evaluate(() => { const g = window.__farm.game(); g.data.coins = 20; g.save(); window.__farm.showsSheet(); }); await run(0.3);
t = await sheet();
const county = await p.evaluate(() => { const g = window.__farm.game(), s = g.openShows().find(x => x.tier === 'c'); return { locked: s.locked, breed: s.breed, list: g.showBirds(s).length }; });
const cbtn = await p.evaluate(() => { const c = [...document.querySelectorAll('.gshow')].find(x => x.dataset.show[0] === 'c'); const b = c && c.querySelector('.gbtn'); return b ? { t: b.textContent, dis: b.disabled, short: b.classList.contains('gshort') } : null; });
ok('the County show open; not enough coins: its button quiet and grey ("Enter · 30")', !county.locked && (county.list === 0 || (cbtn && cbtn.dis && cbtn.short && T.enter30.test(cbtn.t))), { county, cbtn });
await shot('7_county');
await p.evaluate(() => window.__farm.gameUI().close());
// a save changed outside the game
await p.evaluate(() => { const raw = JSON.parse(localStorage.getItem('ff3d.farm')), d = raw.d, b0 = d.birds[0], b1 = d.birds[2];
  const day = id => id; const v = d.shows.res[0].id, tom = 'v' + (parseInt(v.slice(1)) + 9);
  d.shows.in = [{ id: tom, bird: b0.id, at: window.__T }, { id: 'v' + v.slice(1), bird: 'b999', at: window.__T }];
  b1.ros = [40, 0, 0, 0, 0, 0, 0, 0, 0];
  d.shows.res.push({ ...d.shows.res[0], coins: 5000 });
  localStorage.setItem('ff3d.farm', JSON.stringify(raw)); });
await p.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }); await load();
st = await p.evaluate(() => { const g = window.__farm.game(), d = g.data; return { edited: g.edited, in: d.shows.in.length, ros: d.birds[2].ros.reduce((a, n) => a + n, 0), coins: d.shows.res.map(r => r.coins) }; });
ok('a save changed outside (an entry before its show, a bird not there, 40 rosettes in a day, a prize of 5000): checked and flagged', st.edited && st.in === 0 && st.ros === 0 && st.coins.every(c => c === 40), st);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
await b.close();

// The game, release 1 step 5b (coops where you like): node movetest.mjs   (LANG=fr; W, H: the screen, e.g. W=874 H=402)
// A fresh farm on a fake clock: the first coop on its home spot; a tap on it: its card (who lives there, "Move this
// coop"); moving it: the bar, a finger on the coop carries it, spots that are no good say why (the wild meadow, a lane,
// the farmhouse) and can't be chosen; Cancel: back where it was. Not while the farmer's busy in a pen. Level 2 and the next
// field bought: moved there, turned, put down: saved, the bushes in its way cleared for good, no grass through its pen,
// the farmer can get to its gate, its old spot open; a reload keeps it all; a save changed outside the game (a coop on
// the wild meadow) is checked and put right; a farm from before coops could be moved keeps its coop where it was.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 402), H = +(process.env.H || 874);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);      // (a running farm's frames are slow in the test browser's software drawing, Storybook's the more)
const T0 = new Date('2026-10-24T11:00:00+01:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`;
const run = (secs) => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T += 1000 / 30; f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, secs);      // (the clock carries on over a reload)
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await p.waitForTimeout(1700); await run(0.5);
};
const st = () => p.evaluate(() => window.__farm.move.state());
const at = () => p.evaluate(() => window.__farm.coopAt(0));
const saved = () => p.evaluate(() => { const g = window.__farm.game(), c = g.data.coops[0]; return { x: c.x, z: c.z, deg: c.deg, plot: c.plot, cleared: g.data.cleared.join(), edited: g.edited }; });
const T = { bad: fr ? /Seulement sur votre terrain/ : /Only on your own land/, lane: fr ? /Pas sur un chemin/ : /Not on a lane/, room: fr ? /Pas assez de place/ : /Not enough room/,
  good: fr ? /Bel emplacement/ : /A good spot/, small: fr ? /Il tient pour l’instant/ : /It fits for now/, hint: fr ? /Faites glisser le poulailler/ : /Drag the coop/, moved: fr ? /nouvelle place/ : /new place/, busy: fr ? /Pas tout de suite/ : /Not just now/ };
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.tap('.gsheet .gbtn');
await load();
let s = await saved(), a = await at();
ok('a new farm: the first coop on its home spot (no more than a bush cleared), not flagged', s.x === -30 && s.z === -13.75 && s.deg === 90 && a.join() === '-30,-13.75,90' && /^([btr]\d+,?)*$/.test(s.cleared) && !s.edited, { s, a });
const cleared0 = s.cleared ? s.cleared.split(',') : [];      // (a bush where today's home spot is: cleared as the farm begins)
// a tap on the coop's house: its card
const house = await p.evaluate(() => { const f = window.__farm, [x, z] = f.coopAt(0); f.lookAt(x, z); f.draw(); return f.screenOf(x - 0.6, z + 0.3, 1.0); });
await p.touchscreen.tap(house.x, house.y); await run(0.3);
const card = await p.evaluate(() => ({ kind: window.__farm.gameUI().kind, text: document.querySelector('.gsheet').innerText }));
ok('a tap on the coop: its card (who lives there, move it)', card.kind === 'coop' && /🐓/.test(card.text) && (fr ? /Déplacer/ : /Move/).test(card.text), card);
await p.tap('.gsheet [data-move]'); await run(1);          // ("Move this coop": not the upgrade's button above it, release 4)
let m = await st();
const bar = await p.evaluate(() => { const B = document.querySelector('.gmove'); return B && !B.hidden && B.getBoundingClientRect().top; });
ok('moving: the bar (Turn, Cancel, Put it here), what to do, the coop out of its batch', m.on && bar > H * 0.5 && T.hint.test(m.text) && m.ok && m.batch === 0, { m, bar });
// a finger on the coop carries it
const from = await p.evaluate(() => { const f = window.__farm, [x, z] = f.coopAt(0); return f.screenOf(x, z); });
const to = await p.evaluate(() => { const f = window.__farm, [x, z] = f.coopAt(0); return f.screenOf(x + 2, z - 2); });
await p.mouse.move(from.x, from.y); await p.mouse.down();
for (let i = 1; i <= 10; i++) { await p.mouse.move(from.x + (to.x - from.x) * i / 10, from.y + (to.y - from.y) * i / 10); await run(0.03); }
await p.mouse.up(); await run(0.2);
a = await at(); m = await st();
ok('a finger on the coop carries it along (on the quarter-metre)', Math.hypot(a[0] - -28, a[1] - -15.75) < 3 && (a[0] !== -30 || a[1] !== -13.75) && a[0] * 4 === Math.round(a[0] * 4) && m.at.x === a[0], { a, m });      // (16 Nov 2026: let go where its Deluxe garden doesn't fit, it's nudged to the nearest place where it does)
const wild = await p.evaluate(() => window.__farm.fields().fields[5].mid);
for (const [what, x, z, re] of [['the wild meadow', wild[0], wild[1], T.bad], ['a lane', -21.1, -21.5, T.lane], ['the farmhouse', -26, -26, T.room]]) {
  await p.evaluate(([x, z]) => window.__farm.move.to(x, z), [x, z]); await run(0.1);
  m = await st(); const dis = await p.evaluate(() => document.querySelector('.gmove-go').disabled);
  ok('no good on ' + what + ': it says why, and it can\'t be put there', !m.ok && re.test(m.text) && dis, m);
}
// cancel: back where it was
await p.tap('.gmove-row .gbtn:nth-child(2)'); await run(0.3);
a = await at(); m = await st(); s = await saved();
const reach0 = await p.evaluate(() => { const o = window.__farm.penOut(0); return o && window.__farm.farmerCanReach(o[0], o[1]); });
ok('Cancel: back where it was, in its batch again, its gate open', !m.on && a.join() === '-30,-13.75,90' && m.batch > 0 && s.x === -30 && reach0, { a, m, s });
// not while the farmer's busy in its pen
await p.evaluate(() => { window.__T = Math.round(window.__T); const g = window.__farm.game(); g.data.coins = 500; g.data.coops[0].feed = 0; g.data.coops[0].fedAt = window.__T; g.save(); window.__farm.fillFeeder(0); });
await run(0.1);
const visiting = await p.evaluate(() => { const L = window.__farm.farmer(); return !!(L && ((L.task && L.task.name === 'pen') || (L.pending && L.pending.name === 'pen'))); });
await p.evaluate(() => window.__farm.move.start(0)); await run(0.1);
m = await st(); const hintT = await p.evaluate(() => document.getElementById('hint').textContent);
ok('while the farmer\'s busy in its pen: a word that the move will start by itself, no moving yet (11 Nov 2026: never refused)', visiting && !m.on && (fr ? /commencera tout seul/ : /start by itself/).test(hintT), { visiting, m, hintT });
let auto = false; for (let i = 0; i < 80 && !auto; i++) { await run(1); auto = await p.evaluate(() => { const f = window.__farm; if (f.gameUI().isOpen) f.gameUI().close(); return f.move.state().on; }); }
ok('…and it starts by itself once he\'s out', auto);
await p.evaluate(() => window.__farm.move.cancel()); await run(0.5);
// level 2, the next field bought: moved there, turned, put down
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(3) + 1; g.data.coins = 1000; g.save(); }); await run(1.5);      // (level 3: 16 Nov 2026, a coop only goes where its Deluxe garden fits, and the home field and the first to restore have one such place, where it stands)
await p.evaluate(() => window.__farm.gameUI().close()); await run(0.2);
await p.evaluate(() => window.__farm.buyLand()); await run(1.5); await p.evaluate(() => window.__farm.gameUI().close()); await p.evaluate(() => window.__farm.buyLand()); await run(1.5); await p.evaluate(() => window.__farm.gameUI().close());
await p.evaluate(() => window.__farm.move.start(0)); await run(0.5);
// (a spot in the new field where its bigger pen fits too, a bush in its way: 10 Nov 2026, a coop is only put where it can grow)
const spot = await p.evaluate(() => { const f = window.__farm, c0 = f.coopAt(0); let best = null, any = null; for (let z = -40; z <= 0 && !best; z += 0.5) for (let x = -45; x <= -5 && !best; x += 0.5) { if (Math.hypot(x - c0[0], z - c0[1]) < 6) continue; for (const deg of [90, 0, 45, 315, 180, 270, 135, 225]) { const r = f.move.room(0, { x, z, deg }); if (!r.now || !r.grow) continue; f.move.to(x, z, deg); const s = f.move.state(); if (!s.ok || s.at.x !== x || s.at.z !== z) continue; if (s.clear.length) { best = [x, z, s.clear.join(), deg]; break; } if (!any) any = [x, z, '', deg]; } } return best || any; });      // (17 Nov 2026: looked for over the land's grid, at every eighth of a turn: a coop only goes where its Deluxe garden fits)
await p.evaluate(sp => window.__farm.move.to(sp[0], sp[1], sp[3]), spot); await run(0.1);
m = await st();
ok('in the new field: a spot where it and its bigger pen fit, something in its way to clear', m.ok && !m.small && m.clear.join() === spot[2], { m, spot });          // (a new farm's barn is Rustic, its pen small: release 4)
await p.tap('.gmove-row .gbtn:first-child'); await run(0.1);
m = await st();
const turned = m.at.deg, ids = m.clear.slice(); let tries = 0; while (!m.ok && tries++ < 7) { await p.tap('.gmove-row .gbtn:first-child'); await run(0.1); m = await st(); }      // (round again if its bigger pen doesn't fit that way)
ok('Turn: an eighth of a turn (on round till it fits), good', m.ok && m.at.deg % 45 === 0 && turned !== undefined, m);
const put = [m.at.x, m.at.z, m.at.deg], gone1 = m.clear.slice();
await p.tap('.gmove-go'); await run(1.6);
a = await at(); m = await st(); s = await saved();
const after = await p.evaluate(G => { const f = window.__farm, o = f.penOut(0); return { gone: G.every(id => !f.nature().has(id)), reach: !!o && f.farmerCanReach(o[0], o[1]), old: f.navFree(-30, -13.75), grass: f.grassIn(0), hint: document.getElementById('hint').textContent, birds: f.coopPlots()[0].birds.length }; }, gone1);
ok('put down: saved where it is, the bush cleared for good (the one beside it kept), no grass through its pen, the farmer can get to its gate, its old spot open',
  !m.on && a.join() === put.join() && s.x === put[0] && s.z === put[1] && s.deg === put[2] && s.plot === undefined && s.cleared === [...cleared0, ...gone1].join() && after.gone && after.reach && after.old && after.grass === 0 && T.moved.test(after.hint) && after.birds === 3, { a, s, after });
// a reload keeps it all
await p.reload({ waitUntil: 'domcontentloaded' }); await load();
a = await at(); s = await saved();
const back = await p.evaluate(G => { const f = window.__farm; return { gone: G.every(id => !f.nature().has(id)), grass: f.grassIn(0), birds: f.coopPlots()[0].birds.length }; }, gone1);
ok('a reload: the coop where it was put, the bush still gone, not flagged', a.join() === put.join() && s.cleared === [...cleared0, ...gone1].join() && !s.edited && back.gone && back.grass === 0 && back.birds === 3, { a, s, back });
// a save changed outside the game: the coop out on the wild meadow
await p.evaluate(() => { const raw = JSON.parse(localStorage.getItem('ff3d.farm')); raw.d.coops[0].x = -20; raw.d.coops[0].z = -20; localStorage.setItem('ff3d.farm', JSON.stringify(raw)); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load();
s = await saved(); a = await at();
const good = await p.evaluate(([x, z, d]) => window.__farm.coopSpot(x, z, d).ok, [s.x, s.z, s.deg]);
ok('a save changed outside (a coop on the wild meadow): flagged, and the coop put back on the farm\'s own land', s.edited && good && !(s.x === -20 && s.z === -20) && a[0] === s.x && a[1] === s.z, { s, a, good });
// a farm from before coops could be moved (its coop on the village's first plot)
await p.evaluate(() => { const g = window.__farm.game(), d = JSON.parse(JSON.stringify(g.data)); const c = d.coops[0]; delete c.x; delete c.z; delete c.deg; c.plot = 0; delete d.cleared;      // (its level and land kept: at level 1 the orders and the rest of level 3 would be taken out, and flagged)
  const body = JSON.stringify(d); let h = 0x811c9dc5; for (let i = 0; i < body.length; i++) { h ^= body.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  localStorage.setItem('ff3d.farm', JSON.stringify({ d, s: ('0000000' + h.toString(16)).slice(-8) })); });
await p.reload({ waitUntil: 'domcontentloaded' }); await load();
s = await saved(); a = await at();
ok('a farm from before coops could be moved: its coop on the home spot, not flagged', s.x === -30 && s.z === -13.75 && s.deg === 90 && a.join() === '-30,-13.75,90' && !s.edited, { s, a });
// the foxes' meadow and den (29 Nov 2026, Audrey: "You should not allow a coop to be put on the fox area please"): no coop there, even on land that's yours
const fx = await p.evaluate(() => { const f = window.__farm, g = f.game(), was = g.data.land.slice(); g.data.land = [...Array(40).keys()]; f.land && f.land(); const at = [[-8, -33, 0], [-8, -33, 90], [-6.5, -31.5, 45], [-7.5, -36, 0], [-11, -34, 0]].map(([x, z, d]) => f.coopSpot(x, z, d)); g.data.land = was; return at; });
ok('the foxes\' meadow and den: no coop there', fx.every(r => !r.ok) && fx.slice(0, 3).every(r => r.why === 'move_room'), fx);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? fails + ' FAILED' : 'ALL PASS');
await b.close();

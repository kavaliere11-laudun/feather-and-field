// A coop's play things to tap (8 Dec 2026, Audrey: "Clicking the coop house should give me the current popup. Clicking the
// chickens should give me … info on the chicken … no need to click on the door during the day. It should be just at night to
// close it. Each toy should be clickable and provide a little side popup about what it is and you can ask the farmer to
// encourage a chicken to play it, that should trigger an animation but the chicken would only do it if it likes the farmer
// enough"): node toytest.mjs (LANG=fr; W, H: sideways by default). A Deluxe Red Barn at 11:00. A real tap on each of its play
// things opens that thing's card: its name and what they do with it, who'll have a go (each grown bird, her hearts; one not
// Trusting yet greyed with 🔒), "Trusting ♥♥ or more". A tap on a bird who trusts the farmer: the card closes, he comes to the
// fence by it, waves and calls, and she goes and plays it ("{name} has a go"). One who doesn't: she stays ("isn't sure yet"),
// he shrugs. At night: "They're asleep", nobody to pick. By day a tap on the house or its door: the coop's card; at dusk the
// door: shut for the night. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, new Date('2026-12-08T11:00:00Z').getTime());
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0; const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 400) : '')); if (!c) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const card = () => p.evaluate(() => { const u = window.__farm.gameUI(), e = document.querySelector('.gsheet:not([hidden])'); return u.isOpen && e ? { kind: u.kind, title: e.querySelector('.gsheet-t, h2, .gtitle') ? e.querySelector('.gsheet-t, h2, .gtitle').textContent : '', t: e.innerText.replace(/\s+/g, ' '), tiles: [...e.querySelectorAll('[data-cheer]')].map(x => ({ id: x.dataset.cheer, lock: x.classList.contains('glock'), t: x.textContent })) } : null; });
const tapW = async (w, y) => { const s = await p.evaluate(([x, y, z]) => window.__farm.toScreen(x, y, z), [w[0], y ?? w[1], w[2]]); await p.touchscreen.tap(s[0], s[1]); await run(0.3); };
const T = fr ? { swing: 'Balançoire', xylo: 'Xylophone', dust: 'Bain de poussière', who: 'Qui veut essayer ?', need: /En confiance ♥♥ ou plus/, ok: /essaie : Balançoire/, no: /hésite encore/, night: /Ils dorment/, door: /porte|nuit/i }
  : { swing: 'Swing', xylo: 'Xylophone', dust: 'Dust bath', who: 'Who’ll have a go?', need: /Trusting ♥♥ or more/, ok: /has a go: Swing/, no: /isn’t sure yet/, night: /They’re asleep/, door: /door|night/i };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00${fr ? '&lang=fr' : ''}`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])'); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(15) + 5; g.data.lvSeen = g.level; g.data.coins = 1e6;
  g.data.coops[0].tier = 4; const B = g.data.birds.filter(x => x.coop === g.data.coops[0].id); B[0].trust = 99; B[1].trust = 0; if (B[2]) B[2].trust = 99; g.save(); });
for (let i = 0; i < 4; i++) { await run(0.6); await close(); }
await p.evaluate(() => { const f = window.__farm; f.retier(0); }); await run(1);
const spots = await p.evaluate(() => window.__farm.toyx.spots(0));
ok('a Deluxe garden\'s play things: the swing, the dust bath, the treat on a string, the xylophone', ['swing', 'dust', 'cabbage', 'xylo'].every(k => spots.some(s => s.k === k)), spots.map(s => s.k));
const S = k => spots.find(s => s.k === k);
await p.evaluate(w => window.__farm.focus(w[0], w[2], 2.8), S('swing').w); await run(0.6);
// a real tap on each
const ids = await p.evaluate(() => { const g = window.__farm.game(), B = g.data.birds.filter(x => x.coop === g.data.coops[0].id); return { trusting: B[0].id, shy: B[1].id, n: B.length }; });
for (const k of ['swing', 'xylo', 'dust']) {
  await close(); await p.evaluate(w => window.__farm.focus(w[0], w[2], 2.8), S(k).w); await run(0.4);
  // (a spot on it with no bird standing in front: a few tries round it)
  let c = null; for (const [dx, dz] of [[0, 0], [0.12, 0], [-0.12, 0], [0, 0.12], [0, -0.12]]) { await tapW([S(k).w[0] + dx, 0, S(k).w[2] + dz], Math.min(0.25, S(k).h * 0.6)); c = await card(); if (c && c.kind === 'toy') break; await close(); }
  ok(`a tap on the ${k}: its card, what it is, who'll have a go`, c && c.kind === 'toy' && c.t.includes(T[k]) && c.t.includes(T.who) && T.need.test(c.t) && c.tiles.length === ids.n, c && { kind: c.kind, t: c.t.slice(0, 200), tiles: c.tiles.length });
  if (k === 'swing') ok('a bird who trusts the farmer: her tile; one who doesn\'t yet: greyed with 🔒', c && c.tiles.find(x => x.id === ids.trusting && !x.lock) && c.tiles.find(x => x.id === ids.shy && x.lock && /🔒/.test(x.t)), c && c.tiles);
}
// cheered on: she plays it
await close(); await p.evaluate(() => window.__farm.toyx.card(0, 'swing')); await run(0.2);
await p.click(`.gsheet:not([hidden]) [data-cheer="${ids.trusting}"]`); await run(0.3);
const job0 = await p.evaluate(() => { const L = window.__farm.farmer(); return { open: window.__farm.gameUI().isOpen, job: L.task && L.task.job ? L.task.job.kind : L.pending && L.pending.job ? L.pending.job.kind : null }; });
ok('a tap on her: the card closes, the farmer on his way to cheer her on', !job0.open && job0.job === 'toy', job0);
let got = null; for (let i = 0; i < 60; i++) { await run(1); got = await p.evaluate(() => window.__farm.toyx.last().cheer); if (got && got.res !== null && got.res !== undefined) break; }
const playing = await p.evaluate(() => window.__farm.toyx.playing(0)), said = await p.evaluate(() => document.getElementById('hint').textContent);
ok('he gets there, waves and calls; she goes and plays on the swing', got && got.res === true && got.farmer && playing.some(x => x.id === ids.trusting && x.k === 'swing') && T.ok.test(said), { got, playing, said });
await run(6);
// one who doesn't trust him yet
await close(); await p.evaluate(() => window.__farm.toyx.card(0, 'xylo')); await run(0.2);
await p.click(`.gsheet:not([hidden]) [data-cheer="${ids.shy}"]`);
got = null; for (let i = 0; i < 60; i++) { await run(1); got = await p.evaluate(() => window.__farm.toyx.last().cheer); if (got && got.id === ids.shy && got.res !== null && got.res !== undefined) break; }
const pl2 = await p.evaluate(() => window.__farm.toyx.playing(0)), said2 = await p.evaluate(() => document.getElementById('hint').textContent);
ok('one not Trusting yet: she won\'t ("isn\'t sure yet"), nobody sent to the xylophone', got && got.id === ids.shy && got.res === false && !pl2.some(x => x.id === ids.shy) && T.no.test(said2), { got, pl2, said2 });
await run(6);
// the house and its door by day: the coop's card
await close(); const house = await p.evaluate(() => window.__farm.toyx.house(0)); await p.evaluate(w => window.__farm.focus(w[0], w[2], 3), house); await run(0.5);
await tapW(house, 1.1); let c2 = await card();
ok('by day a tap on the house: the coop\'s card', c2 && c2.kind === 'coop', c2 && c2.kind);
await close(); const door = await p.evaluate(() => window.__farm.toyx.door(0)); await tapW(door, door[1]); c2 = await card();
const tag = await p.evaluate(() => document.getElementById('tag').classList.contains('on') ? document.getElementById('tag').textContent : '');
ok('by day a tap on its door: the coop\'s card, not a word about the door', c2 && c2.kind === 'coop' && !tag, { kind: c2 && c2.kind, tag });
// at night: asleep, nobody to pick
await close(); await p.evaluate(() => window.__farm.setHour(23.2)); await run(1);
await p.evaluate(() => window.__farm.toyx.card(0, 'swing')); await run(0.2); const cn = await card();
ok('at night: the swing\'s card says they\'re asleep, nobody to pick', cn && cn.kind === 'toy' && T.night.test(cn.t) && !cn.tiles.length, cn && cn.t.slice(0, 160));
ok('no page errors', !errs.length, errs.slice(0, 3));
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);

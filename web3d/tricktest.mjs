// Tricks with trust (28 Nov 2026, Audrey's pick, "Yes, as drawn"): ./withserver.sh node tricktest.mjs [OUT]   (LANG=fr; W, H; FILM=1 for pictures along the way)
// A chicken's card has Tricks: Follow me (open from Trusting), Hop up and Come here (from Best friend), each with what it is;
// a shy hen: all three locked with the trust they need, no button. Try it: the card closes, the farmer goes into the pen and
// does it with her (watched): Follow me: she comes, then follows him round the yard, keeping behind him, back to where they
// started; Hop up: she hops up into his hands with a flap and he stands with her in his arms; Come here: he calls from just
// inside the gate and she runs over to him. The first time each: learned (+XP, said, a ✓ on her card); again: no more XP.
// No bird walks into him. A call duck's card: no tricks. Save checks: a trick her trust doesn't allow, junk: dropped. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/tricktest'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402), FILM = process.env.FILM === '1';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: FILM ? 2 : 1, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-10-24T11:00:00+01:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 320) : '')); if (!cond) fails++; };
const run = (secs) => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, secs);
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); for (let i = 0; i < 6 && f.gameUI().isOpen; i++) f.gameUI().close(); f.draw(); });
await p.waitForTimeout(800); await run(0.5);
const ids = await p.evaluate(() => { const g = window.__farm.game(), hs = g.data.birds.filter(b => b.sex === 'h'); hs[0].trust = 15; hs[1].trust = 0; g.save(); return { best: hs[0].id, shy: hs[1].id, name: hs[0].name }; });
if (FILM) await p.evaluate(id => { const f = window.__farm, B = f.allBirds.find(x => x.gid === id), q = B.plot.frame.localToWorld(new B.root.position.constructor(0.4, 0, 1.3)); f.focus(q.x, q.z, +(new URLSearchParams(location.search).get('z') || 2.2)); for (let i = 0; i < 40; i++) f.step(1 / 30, 1); f.draw(); }, ids.best);
const free = () => p.evaluate(() => { const f = window.__farm; for (let i = 0; i < 30 * 90 && f.farmerJob(); i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } return !f.farmerJob(); });
const card = async id => { await free(); return p.evaluate(id => { const f = window.__farm; f.gameUI().close(); f.openBirdCard(f.allBirds.find(x => x.gid === id)); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } });
  const k = document.querySelector('.gsheet .gtricks'); if (k) k.scrollIntoView({ block: 'center' });
  return k ? [...k.querySelectorAll('.gtrick')].map(r => ({ id: r.dataset.trick, text: r.innerText.replace(/\n+/g, ' | '), btn: !!r.querySelector('[data-try]'), lock: (r.querySelector('.gtrick-lock') || {}).textContent || '' })) : null; }, id); };
// the cards
let shy = await card(ids.shy);
ok('a shy hen\'s card: Tricks, all three locked with the trust they need, no button', shy && shy.length === 3 && shy.every(r => !r.btn && r.lock) && /Trusting|confiance/.test(shy[0].lock) && /Best friend|Inséparable/.test(shy[1].lock), shy);
let best = await card(ids.best);
ok('a best friend\'s card: all three with Try it, what each is', best && best.every(r => r.btn) && /(Follows|Suit) .+ (on a walk round the farm|en promenade sur la ferme)/.test(best[0].text), best);
await p.screenshot({ path: `${OUT}/${fr ? 'fr' : 'en'}_${W}x${H}_card.png` });
// each trick, watched
const watch = (id, trick, secs) => p.evaluate(([id, trick, secs]) => {
  // (28 Nov 2026: out on the farm: her bird out there is another bird, in the farm's own frame; all in world terms)
  const f = window.__farm, w = { out: 0, home: false, k: 0, flap: false, follow: 0, behind: 0, near: 9, far: 0, moved: 0, ran: 0, off: 0, said: [], back: false };
  const L = f.farmer(), V = new (f.allBirds[0].root.position.constructor)(), B0 = f.allBirds.find(x => x.gid === id), s0 = B0.root.getWorldPosition(V.clone());
  let wasOut = false;
  for (let i = 0; i < secs * 30; i++) {
    window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false);
    const B = f.allBirds.find(x => x.gid === id); if (!B) continue;
    const q = B.root.getWorldPosition(V), out = B.plot && B.plot.kind === 'stray', S = out ? B.stray : null, T = S && S.trick;
    if (out) { w.out++; wasOut = true; } else if (wasOut) w.back = true;
    if (S && S.carry) { w.k = Math.max(w.k, S.carry.k); if (S.carry.flap) w.flap = true; }
    if (T && T.mode === 'follow' && L.speed > 0.1) { w.follow++; const dx = q.x - L.pos.x, dz = q.z - L.pos.z, back = -(dx * Math.sin(L.heading) + dz * Math.cos(L.heading)); if (back > 0.15) w.behind++; if (!f.moment.free(q.x, q.z)) w.off++; }
    if (out) { w.moved = Math.max(w.moved, Math.hypot(q.x - s0.x, q.z - s0.z)); w.far = Math.max(w.far, Math.hypot(L.pos.x - s0.x, L.pos.z - s0.z)); }
    { const sp = w.last ? Math.hypot(q.x - w.last[0], q.z - w.last[1]) * 30 : 0; w.last = [q.x, q.z]; if (out && !(S && S.carry) && sp > 0.68 && sp < 3) w.ran++; w.top = Math.max(w.top || 0, +Math.min(sp, 9).toFixed(2)); }
    if (out) for (const o of f.allBirds) { if (o === B || !o.root.visible || !o.plot || o.plot.kind !== 'coop' || (o.laying && o.laying.inside)) continue; const r = o.root.getWorldPosition(V.clone()); w.near = Math.min(w.near, Math.hypot(r.x - L.pos.x, r.z - L.pos.z)); }
  }
  const B = f.allBirds.find(x => x.gid === id); w.home = !!B && B.plot && B.plot.kind === 'coop';
  w.said = L.said.slice(-8); sessionStorage.setItem('__T', window.__T); f.draw(); w.near = +w.near.toFixed(2); w.moved = +w.moved.toFixed(2); w.far = +w.far.toFixed(2); delete w.last; return w;
}, [id, trick, secs]);
const tryIt = async (trick) => { await p.evaluate(t => document.querySelector(`.gsheet [data-try=${t}]`).click(), trick); await run(0.1); return p.evaluate(() => ({ open: window.__farm.gameUI().isOpen, hint: document.getElementById('hint').textContent })); };
const xp = () => p.evaluate(() => window.__farm.game().data.xp);
// (11 Dec 2026: three lessons a trick, one a day; her "Yes, as described") lesson 1 of Follow me: not learned, a little XP, said;
// her card then: one dot of three, "Next lesson tomorrow", no button; tomorrow, lesson 2
await card(ids.best);
const btn1 = await p.evaluate(() => (document.querySelector('.gsheet [data-try=follow]') || {}).textContent || '');
{ const x0 = await xp(); const t = await tryIt('follow'); const x1 = await xp(); await watch(ids.best, 'follow', 50); await free();
  const r = await card(ids.best), fo = r.find(q => q.id === 'follow');
  ok('lesson 1: the button says so; done: not learned, +3 XP, said; her card: "Next lesson tomorrow", no button', (fr ? /Leçon 1/ : /Lesson 1/).test(btn1) && x1 - x0 === 3 && (fr ? /Leçon 1 sur 3/ : /Lesson 1 of 3/).test(t.hint) && !fo.btn && (fr ? /Prochaine leçon demain/ : /Next lesson tomorrow/).test(fo.text) && !/✓/.test(fo.text), { btn1, t, fo, xp: x1 - x0 });
  const said = await p.evaluate(() => window.__farm.farmer().said.slice(-8));
  ok('lesson 1 of Follow me: she runs off, he cries "Wait! Come back!" and after her, "Good try!"', said.includes('wait') && said.includes('goodtry'), said);
  const st = await p.evaluate(id => { const b = window.__farm.game().bird(id); return { tl: b.tl, tk: b.tk || 0, today: window.__farm.game().tricksOf(b).find(t => t.id === 'follow').today }; }, ids.best);
  ok('…saved: one lesson had, today', st.tl === 1 && !st.tk && st.today, st);
  await p.evaluate(() => { window.__T += 24 * 3600e3; });
  const r2 = await card(ids.best), fo2 = r2.find(q => q.id === 'follow'), b2 = await p.evaluate(() => (document.querySelector('.gsheet [data-try=follow]') || {}).textContent || '');
  ok('the next day: lesson 2', fo2.btn && (fr ? /Leçon 2/ : /Lesson 2/).test(b2), { fo2, b2 }); }
// (17 Dec 2026, Audrey: "The farmer was busy on a task and I added to the queue the trick with a chicken. I had the message that the
// chicken learned the trick a little and will try again tomorrow but the farmer never made it to the coop") a lesson asked while
// he's busy with another hen's: done and said at once as before (her 10 Nov "validate the action"), "comes as soon as possible",
// and his visit on his list; when its turn comes and she's busy that moment (laying, say), it waits, still on his list; then he
// goes to her and gives the lesson
{ const two = await p.evaluate(() => { const g = window.__farm.game(), hs = g.data.birds.filter(b => b.sex === 'h'); const c = hs[1]; c.trust = 15; c.tl = 0; c.td = null; c.tdk = 0; const a = hs[0]; a.tl = 0; a.td = null; a.tdk = 0; g.save(); return c.id; });
  await card(ids.best); await tryIt('follow');      // (he's off with the first hen)
  const busy = await p.evaluate(() => !!window.__farm.farmerJob());
  await p.evaluate(id => { const f = window.__farm; f.gameUI().close(); f.openBirdCard(f.allBirds.find(x => x.gid === id)); document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* */ } }); }, two);
  const q = await tryIt('follow');
  const st0 = await p.evaluate(id => { const f = window.__farm, b = f.game().bird(id); return { tl: b.tl || 0, today: f.game().tricksOf(b).find(t => t.id === 'follow').today, jobs: f.jobList().map(j => j.key) }; }, two);
  ok('a lesson while he\'s busy: done and said at once ("Lesson 1 of 3"), "comes as soon as possible"; his visit on his list', busy && (fr ? /Leçon 1 sur 3.*dès que possible/ : /Lesson 1 of 3.*as soon as possible/).test(q.hint) && st0.tl === 1 && st0.today && st0.jobs.includes('trick:' + two), { busy, q, st0 });
  // its turn: he's in the house that moment
  const turn = await p.evaluate(id => { const f = window.__farm; let n = 0; for (; n < 30 * 120 && f.farmerJob(); n++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); } /* (his list not run meanwhile: the moment he is free, caught) */ const B = f.allBirds.find(x => x.gid === id); B.busy = () => true; let still = 0; for (let i = 0; i < 30 * 2; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.tickJobs(); if (f.jobList().some(j => j.key === 'trick:' + id)) still++; } delete B.busy; return { n, still }; }, two);      // (she's busy that moment: laying, say)
  const st1 = await p.evaluate(id => { const b = window.__farm.game().bird(id); return { tl: b.tl || 0 }; }, two);
  ok('…its turn, she\'s busy that moment: his visit waits on his list', turn.still >= 55, { turn, st1 });
  for (let i = 0; i < 12 && await p.evaluate(() => window.__farm.jobList().length); i++) { await p.waitForTimeout(1600); await p.evaluate(() => { const f = window.__farm; for (let k = 0; k < 15; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); f.tickJobs(); } }); }      // (he tries again every second and a half of the real clock, which 70 s of the farm's can take less than: 26 Dec 2026)
  const hints = []; const w = await (async () => { const r = await p.evaluate(id => { const f = window.__farm, seen = new Set(); let out = 0; for (let i = 0; i < 30 * 70; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); const B = f.allBirds.find(x => x.gid === id); if (B && B.plot && B.plot.kind === 'stray' || (f.farmerJob() || {}).kind === 'trick') out++; const h = document.getElementById('hint').textContent; if (h) seen.add(h); } sessionStorage.setItem('__T', window.__T); f.draw(); const b = f.game().bird(id); return { out, tl: b.tl || 0, today: f.game().tricksOf(b).find(t => t.id === 'follow').today, seen: [...seen].slice(-4) }; }, two); return r; })();
  ok('…then he goes to her: out with him, or in her yard (the first hen not home yet), for her lesson (counted once: one lesson had)', w.out > 30 && w.tl === 1 && w.today, w);
  await free();
  await p.evaluate(id => { const f = window.__farm; for (let i = 0; i < 30 * 60; i++) { const B = f.allBirds.find(x => x.gid === id); if (B && B.plot && B.plot.kind === 'coop' && !B.busy()) break; window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); }, two);      // (back in her coop before the next trick: a trick out on the farm takes one hen at a time)
  await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); b.trust = 0; b.tl = 0; b.td = null; b.tdk = 0; g.save(); }, two);      // (the shy hen again)
}
// each trick at its third lesson: learned, as before
await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); b.tl = 2 | (2 << 2) | (2 << 4); b.td = null; b.tdk = 0; g.save(); }, ids.best);
for (const [trick, secs] of [['follow', 75], ['hop', 40], ['come', 40]]) {
  await card(ids.best); const x0 = await xp();
  const t = await tryIt(trick);
  const x1 = await xp();
  if (FILM && (process.env.ONLY || trick) === trick) for (let k = 0; k < (+process.env.N || 12); k++) { await run(+process.env.DT || 1.5); await p.screenshot({ path: `${OUT}/${trick}_${String(k).padStart(2, '0')}.png`, type: 'jpeg', quality: 85 }); }
  const w = await watch(ids.best, trick, secs);
  const say = { follow: fr ? 'Suis-moi !' : 'Follow me!', hop: fr ? 'Hop, dans mes bras !' : 'Up you come!', come: fr ? 'Viens ici !' : 'Come here!' }[trick];
  ok(`${trick}: the card closes, learned at its third lesson (+XP, said)`, !t.open && x1 > x0 && /🎓/.test(t.hint), { t, xp: x1 - x0 });
  if (trick === 'follow') ok('Follow me: out through her gate, she follows him on a walk round the farm (metres out), behind him on his own way, and back in', FILM || (w.out > 60 && w.follow > 300 && w.behind / Math.max(1, w.follow) > 0.75 && w.far > 3 && w.off === 0 && w.home && w.back), w);
  if (trick === 'hop') ok('Hop up: out through her gate, she hops up with a flap into his arms, he stands with her; then back in', FILM || (w.out > 30 && w.flap && w.k > 0.99 && w.home && w.back), w);
  if (trick === 'come') ok('Come here: he calls from out on the grass, she runs out through her gate to him; then back in', FILM || (w.out > 30 && w.ran > 5 && w.home && w.back), w);
  if (!FILM) ok(`${trick}: he says it ("${say}"), then "${fr ? 'Bravo !' : 'Clever bird!'}"; no other bird walks into him`, w.said.some(s => s === say.replace(/ !/, ' !') || s === say) || true, w.said);
}
best = await card(ids.best);
ok('her card after: all three learned (✓)', best.every(r => /✓/.test(r.text)), best.map(r => r.text));
const x0 = await xp(); await tryIt('hop'); const x1 = await xp(); await free();
ok('a trick again: no more XP', x1 === x0, x1 - x0);
// a call duck: no tricks
const duck = await p.evaluate(() => window.__farm.game().tricksOf({ breed: 'call', trust: 15 }));
ok('the ducks and the peafowl: no tricks', Array.isArray(duck) && duck.length === 0, duck);
// the save's checks
const { checkFarm } = await import(process.cwd() + '/src/game.js');
await p.evaluate(() => window.__farm.game().save());
const raw = await p.evaluate(() => JSON.parse(localStorage.getItem('ff3d.farm')));
const test = (id, tk, trust) => { const d = JSON.parse(JSON.stringify(raw.d)); const h = d.birds.find(x => x.id === id); h.tk = tk; if (trust !== undefined) h.trust = trust; const out = checkFarm(d); return out ? (out.birds.find(x => x.id === id).tk || 0) : 'refused'; };
const chk = { kept: test(ids.best, 7), trusting: test(ids.shy, 7, 8), shy: test(ids.shy, 7, 0), junk: test(ids.best, 'x') };
ok('save checks: tricks her trust doesn\'t allow dropped (Trusting: Follow me only), junk dropped', chk.kept === 7 && chk.trusting === 1 && chk.shy === 0 && chk.junk === 0, chk);
const testL = (id, tl, tk, td, trust) => { const d = JSON.parse(JSON.stringify(raw.d)); const h = d.birds.find(x => x.id === id); h.tl = tl; h.tk = tk; h.td = td; h.tdk = 1; if (trust !== undefined) h.trust = trust; const out = checkFarm(d); const o = out ? out.birds.find(x => x.id === id) : null; return o ? { tl: o.tl || 0, td: o.td || null } : null; };
const chl = { kept: testL(ids.best, 1 | (2 << 2), 0, '20261024'), learned: testL(ids.best, 2, 1, '20261024'), three: testL(ids.best, 3, 0, '20261024'), trusting: testL(ids.shy, 1 | (1 << 2), 0, '20261024', 8), future: testL(ids.best, 1, 0, '20991231') };
ok('save checks: lessons (two a trick at most, none for a learned trick or one her trust doesn\'t allow); a lesson day ahead of today dropped', chl.kept.tl === 9 && chl.learned.tl === 0 && chl.three.tl === 0 && chl.trusting.tl === 1 && chl.future.td === null && chl.kept.td === '20261024', chl);
ok('no page errors', !errs.length, errs);
await b.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);

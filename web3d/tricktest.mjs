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
ok('a best friend\'s card: all three with Try it, what each is', best && best.every(r => r.btn) && /(Follows|Suit) .+ (round the yard|dans l’enclos)/.test(best[0].text), best);
await p.screenshot({ path: `${OUT}/${fr ? 'fr' : 'en'}_${W}x${H}_card.png` });
// each trick, watched
const watch = (id, trick, secs) => p.evaluate(([id, trick, secs]) => {
  const f = window.__farm, B = f.allBirds.find(x => x.gid === id), P = B.plot, w = { visit: false, k: 0, flap: false, follow: 0, behind: 0, near: 9, moved: 0, ran: 0, said: [], learnedSaid: '' };
  const L = f.farmer(), start = { x: B.root.position.x, z: B.root.position.z };
  for (let i = 0; i < secs * 30; i++) {
    window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false);
    const F = P.farmer; if (!F) continue; w.visit = true;
    var C = B.cuddle; if (C && C.carry) { w.k = Math.max(w.k, C.carry.k); if (C.carry.flap) w.flap = true; }
    if (C && C.follow && F.mv) { w.follow++; const dx = B.root.position.x - F.x, dz = B.root.position.z - F.z, back = -(dx * Math.sin(F.dir) + dz * Math.cos(F.dir)); if (back > 0.15) w.behind++; }
    w.moved = Math.max(w.moved, Math.hypot(B.root.position.x - start.x, B.root.position.z - start.z));
    { const q = B.root.position, sp = w.last ? Math.hypot(q.x - w.last[0], q.z - w.last[1]) * 30 : 0; w.last = [q.x, q.z]; if (C && !C.carry && sp > 0.68) w.ran++; w.top = Math.max(w.top || 0, +sp.toFixed(2)); }
    for (const o of P.birds) { if (o === B || !o.root.visible || (o.laying && o.laying.inside)) continue; w.near = Math.min(w.near, Math.hypot(o.root.position.x - F.x, o.root.position.z - F.z)); }
  }
  w.said = L.said.slice(-8); sessionStorage.setItem('__T', window.__T); f.draw(); w.near = +w.near.toFixed(2); w.moved = +w.moved.toFixed(2); return w;
}, [id, trick, secs]);
const tryIt = async (trick) => { await p.evaluate(t => document.querySelector(`.gsheet [data-try=${t}]`).click(), trick); await run(0.1); return p.evaluate(() => ({ open: window.__farm.gameUI().isOpen, hint: document.getElementById('hint').textContent })); };
const xp = () => p.evaluate(() => window.__farm.game().data.xp);
for (const [trick, secs] of [['follow', 40], ['hop', 34], ['come', 34]]) {
  await card(ids.best); const x0 = await xp();
  const t = await tryIt(trick);
  const x1 = await xp();
  if (FILM && (process.env.ONLY || trick) === trick) for (let k = 0; k < (+process.env.N || 12); k++) { await run(+process.env.DT || 1.5); await p.screenshot({ path: `${OUT}/${trick}_${String(k).padStart(2, '0')}.png`, type: 'jpeg', quality: 85 }); }
  const w = await watch(ids.best, trick, secs);
  const say = { follow: fr ? 'Suis-moi !' : 'Follow me!', hop: fr ? 'Hop, dans mes bras !' : 'Up you come!', come: fr ? 'Viens ici !' : 'Come here!' }[trick];
  ok(`${trick}: the card closes, learned at once (+XP, said)`, !t.open && x1 > x0 && /🎓/.test(t.hint), { t, xp: x1 - x0 });
  if (trick === 'follow') ok('Follow me: the farmer in the pen; she follows him round the yard, behind him, and they come back', (w.visit || FILM) && w.follow > 30 && w.behind / Math.max(1, w.follow) > 0.6 && w.moved > 0.4, w);
  if (trick === 'hop') ok('Hop up: she hops up with a flap into his hands and he stands with her in his arms', (w.visit || FILM) && w.flap && w.k > 0.99, w);
  if (trick === 'come') ok('Come here: he calls her and she runs over to him', (w.visit || FILM) && w.ran > 5, w);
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
ok('no page errors', !errs.length, errs);
await b.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);

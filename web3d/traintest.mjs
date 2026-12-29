// The hen race's training ground (29 Nov 2026, Audrey: "make it harder. Chickens needs to train … They also need to love
// the farmer … a training playground … the gamer has to play the chicken to jump"; her choices: on the show field, tap as
// she reaches a hurdle, 3 laps a day each, Friendly to race; the picture "Yes, as drawn"): node traintest.mjs [OUT] (LANG=fr;
// W, H). A hen not Friendly yet: her card says so, no Train; not among the runners ("No hen is Friendly enough" when none
// is). (3 Dec 2026: her two levels and energy in place of fitness.) Friendly: her card's Race training (her levels, Train her); her first session: How
// training works, then the circuit on the show field ("Get ready…", "Tap as the ring turns green!"), a ring closing round
// each hurdle ahead, green at the right moment; taps on green: clean jumps (high), early: scrambled (lower); her three laps;
// the result (clean jumps of 12, fitness bolts before and after, the XP); back to the farm. Trained today: again tomorrow;
// the next day three laps again; a week and more untrained: fitness fades. Fitter: quicker in the race; more love: a
// bigger burst for each cheer. Save checks. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/traintest'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000);
const T0 = new Date('2026-12-02T11:00:00+00:00').getTime();      // (a Wednesday)
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 360) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const shot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/tr_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const sheet = () => p.evaluate(async () => { await new Promise(done => { const t0 = performance.now(), go = () => { const g = document.querySelector('.gsheet:not([hidden]) .gsk-grow .gsk-g'); if (!g || g.textContent === g.getAttribute('aria-label') || performance.now() - t0 > 8000) done(); else setTimeout(go, 100); }; go(); }); const S = document.querySelector('.gsheet:not([hidden])'); return S ? { kind: window.__farm.gameUI().kind, t: S.innerText.replace(/\s+/g, ' ') } : null; });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(6) + 3; g.data.lvSeen = 6; for (const b of g.data.birds) b.trust = 0; g.save(); f.gameUI().close(); });
for (let i = 0; i < 8; i++) { await run(2); await close(); }
const hen = await p.evaluate(() => { const g = window.__farm.game(), h = g.data.birds.find(b => b.sex === 'h'); return { id: h.id, name: h.name }; });
const card = async () => { await p.evaluate(id => window.__farm.gameUI().birdCard(window.__farm.game().bird(id)), hen.id); await run(0.1); return p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) .gtrain'); return c ? { t: c.innerText.replace(/\s+/g, ' '), btn: !!c.querySelector('[data-train]'), bolts: c.querySelectorAll('.gbolt.on').length } : null; }); };
let c = await card();
ok('a hen not Friendly yet: Race training on her card, "Friendly hens can train and race", no Train', c && !c.btn && (fr ? /amicales/ : /Friendly hens can train/).test(c.t), c);
await close();
await p.evaluate(() => window.__farm.runners()); await run(0.1);
let s = await sheet();
ok('none Friendly: the runner picker says so, no runners', s && s.kind === 'runner' && (fr ? /Aucune poule/ : /No hen is Friendly/).test(s.t) && !(await p.evaluate(() => document.querySelector('[data-runner]'))), s);
await close();
await p.evaluate(id => { const g = window.__farm.game(); g.bird(id).trust = 3; g.save(); }, hen.id);      // (Friendly)
c = await card();
ok('Friendly: her two levels (1 and 1), her energy 100%, "every run counts", Train her', c && c.btn && (fr ? /Niveau 1.*Niveau 1.*100\s?%/ : /Level 1.*Level 1.*100%/).test(c.t) && (fr ? /Chaque course compte/ : /Every run counts/).test(c.t), c);      // (3 Dec 2026; every run since 7 Dec 2026)
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) .gtrain').scrollIntoView({ block: 'center' })); await shot('1_card');
await p.evaluate(() => document.querySelector('[data-train]').click()); await run(0.2); await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) [data-run="course"]'); if (c) c.click(); }); await run(0.2); await p.evaluate(() => { const r = document.querySelector('.gsheet:not([hidden]) [data-level="1"]'); if (r) r.click(); }); await run(0.2);      // (3 Dec 2026: the obstacle course, its level 1: the hurdle dash)
s = await sheet();
ok('her first session: "How training works" first (three lines), then Let\'s train!', s && s.kind === 'trainhelp' && (fr ? /cercle se resserre/ : /ring closes round/).test(s.t), s);
await shot('2_help');
await p.evaluate(() => document.querySelector('[data-traingo]').click());
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.tap; }, null, { timeout: 60000 });
await run(0.6);
const tipT = () => p.evaluate(() => { const e = document.querySelector('.grace-tip'); return e && !e.hidden ? e.textContent : null; });
let t1 = await tipT();
ok('on the show field, the circuit: "Get ready…" at the top', /…/.test(t1 || '') && await p.evaluate(() => document.body.classList.contains('showday')), t1);
await run(1.4);
await p.evaluate(() => { const S = window.__farm.showDay(), t = S.tap.bind(S); window.__taps = []; S.tap = () => { const c = S.cue; window.__taps.push(c ? +c.k.toFixed(2) : null); return t(); }; });
// her laps (two at level 1 since 4 Dec 2026): six rings tapped on green, the last two tapped early
let seen = { ring: 0, green: 0 }, k = 0;
for (let i = 0; i < 2000; i++) {
  const st = await p.evaluate(() => { const S = window.__farm.showDay(), R = document.querySelector('.gtrain-ring'); return S && S.tap ? { ph: S.phase, cue: S.cue ? { k: S.cue.k, tapped: S.cue.tapped } : null, n: S.jumps.length, ring: !!(R && !R.hidden), green: !!(R && R.classList.contains('green')), y: +S.hen.root.position.y.toFixed(3) } : null; });
  if (!st || st.ph === 'end') break;
  if (st.cue && st.ring) seen.ring++;
  if (st.cue && st.green) seen.green++;
  if (st.cue && !st.cue.tapped) {
    const early = st.n >= 6;
    if ((early && st.cue.k > 0.3) || (!early && st.cue.k >= 0.8)) { if (k === 1 && !early) await shot('3_green'); k++; await p.touchscreen.tap(W / 2, H / 2); }
  }
  if (st.n === 1 && !seen.shotAir && st.y > 0.2) { seen.shotAir = true; await shot('4_jump'); }
  if (st.n === 2 && !seen.tip) seen.tip = await tipT();
  await run(st.cue ? 1 / 15 : 0.25);      // (in small steps only while a ring is up)
}
ok('a ring round each hurdle as she comes up to it, green at the right moment; "Tap as the ring turns green!"', seen.ring > 20 && seen.green > 0 && /👆/.test(seen.tip || ''), seen);
for (let i = 0; i < 20 && !(await p.evaluate(() => window.__farm.gameUI().kind === 'trainres')); i++) await run(0.5);
console.log('taps', JSON.stringify(await p.evaluate(() => window.__taps)), 'jumps', JSON.stringify(await p.evaluate(() => (window.__farm.showDay() || {}).jumps)));
s = await sheet();
const after = await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); return { pts: g.skillPts(b, 'c'), today: g.skillToday(b, 'c'), en: g.energy(b), best: g.courseBest(b, 1) }; }, hen.id);
ok('her two laps: 6 clean jumps of 8 (the last two early: scrambled), 81 / 100, her Course level up (counted today), her energy 100 → 60', s && s.kind === 'trainres' && (fr ? /6 sauts nets sur 8/ : /6 clean jumps of 8/).test(s.t) && /81\s*\/\s*100/.test(s.t) && after.pts > 0 && new RegExp('\\+' + after.pts).test(s.t) && after.today && after.en === 60 && after.best === 81, { s, after });
await shot('5_result');
await close(); await run(1);
ok('closed: back to the farm', !(await p.evaluate(() => !!window.__farm.showDay())) && !(await p.evaluate(() => document.body.classList.contains('showday'))));
c = await card();
ok('her card: her levels (no tick: every run counts), her energy 60%, Train her still', c && c.btn && /Level 1|Niveau 1/.test(c.t) && !/✓/.test(c.t) && /60\s?%/.test(c.t), c);
await close();
// the next day: her laps again; ten days on, untrained: her fitness fades (2 a day past a week)
const days = await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id), d = 86400e3, now = window.__T; return { today: g.skillToday(b, 'c', now + d), en: g.energy(b, now + d), pts: g.skillPts(b, 'c') }; }, hen.id);
ok('the next day: her first run counts again, her energy full again; her level kept (never fades)', !days.today && days.en === 100 && days.pts === after.pts, days);
// the race: fitter is quicker; more love, a bigger burst
const rc = await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id), s0 = g.raceSpeed(b), sk = b.sk; b.sk = { d: g.skillPtsAt(9), c: g.skillPtsAt(9) }; const s1 = g.raceSpeed(b); b.sk = sk; const c1 = g.raceCheer(b); const t = b.trust; b.trust = 15; const c3 = g.raceCheer(b); b.trust = t; return { s0, s1, c1, c3 }; }, hen.id);
ok('the race: higher levels, quicker; a Best friend\'s cheers burst bigger than a Friendly hen\'s', rc.s1 > rc.s0 + 0.15 && rc.c3.spurt > rc.c1.spurt && rc.c3.cap > rc.c1.cap, rc);
// save checks
const chk = await p.evaluate(id => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), now = window.__T;
  const t = ch => { const x = JSON.parse(JSON.stringify(d)); const bb = x.birds.find(q => q.id === id); Object.assign(bb, ch); const o = f.check(x); const ob = o.birds.find(q => q.id === id); return { sk: ob.sk, skd: ob.skd, en: ob.en, end: ob.end, crs: ob.crs }; };
  const roo = d.birds.find(q => q.sex === 'r'); const r2 = (() => { const x = JSON.parse(JSON.stringify(d)); const rb = x.birds.find(q => q.id === roo.id); rb.sk = { c: 50 }; rb.en = 40; rb.end = '20261202'; const o = f.check(x); const ob = o.birds.find(q => q.id === roo.id); return ob.sk || ob.en; })();
  return { good: t({}), big: t({ sk: { c: 9999, d: 'x' } }), ahead: t({ end: '20991231', skd: { c: '20991231' } }), en: t({ en: 777 }), rooster: r2, old: t({ sk: undefined, fit: 50, fitAt: now - 1000 }) }; }, hen.id);
ok('save checks: kept as it is; a level too high: capped (no more than she could have earned); dated ahead: dropped; energy no more than 100; a rooster\'s: dropped; her old fitness into both levels (50, no more than 40 a day since she came: 40 × 1.2 = 48 old points, level 2 and 60% through it: 31 on the new levels (its need 22 since 29 Dec 2026))',
  chk.good.sk.c === 8 && chk.good.skd.c && chk.good.en === 60 && chk.good.crs[0] === 81 && chk.big.sk.c < 9999 && chk.big.sk.c <= 1110 && !('d' in chk.big.sk) && chk.ahead.end === undefined && chk.ahead.skd === undefined && chk.en.en === 100 && chk.rooster === undefined && chk.old.sk && chk.old.sk.c === 31 && chk.old.sk.d === 31, chk);
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

// (3 Dec 2026: the course's ten levels, opened by her Course level; her first run of the day adds to it; energy; tired: a shorter green)
// The training runs (30 Nov 2026, Audrey: "we need different training runs as this is a very entertaining part of the game … different
// levels on difficulty … fun and entertaining"; her picks the cone slalom, the stepping stones, the agility course, "Opened by her ⚡,
// pay more", "Make some of them longer"): node runstest.mjs [OUT] (LANG=fr; W, H). On a farm with the training ground: which run, the
// four as tiles, those her ⚡ doesn't open locked; each new run's How it works the first time; each run played spot on through real
// taps (a cone's ring on its side, the tunnel held, the poles tap-tap-tap-tap): every move spot on, a gold medal, her fitness up by
// the run's own amount; the stones with no tap at all: splashes and wading, nothing for her; the training ground back to its hurdles
// after; save checks (medals, the runs seen); no page errors. (Slow: about 20 minutes; run it alone, with a long timeout.)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/runstest'; fs.mkdirSync(OUT, { recursive: true });
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: W < 1000, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const T0 = new Date('2026-12-01T10:00:00+00:00').getTime();
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; window.__noRare = true; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 360) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const load = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 }); await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); }); await p.waitForTimeout(800); await run(0.3); };
const shot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/tg_${n}${fr ? '_fr' : ''}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const close = () => p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
const sheet = () => p.evaluate(async () => { await new Promise(done => { const t0 = performance.now(), go = () => { const g = document.querySelector('.gsheet:not([hidden]) .gsk-grow .gsk-g'); if (!g || g.textContent === g.getAttribute('aria-label') || performance.now() - t0 > 8000) done(); else setTimeout(go, 100); }; go(); }); const u = window.__farm.gameUI(), e = document.querySelector('.gsheet:not([hidden])'); return e ? { kind: u.kind, t: e.innerText.replace(/\s+/g, ' ') } : null; });
const shelf = () => p.evaluate(() => { const c = document.querySelector('.gdec[data-decor="training_ground"]'); return c ? c.innerText.replace(/\s+/g, ' ') : null; });
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:00&nbsp`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(2) + 3; g.data.lvSeen = 2; g.save(); f.gameUI().close(); });
await close(); await p.evaluate(() => window.__farm.deco.shop('decor')); await run(0.3);
ok('level 2: no training ground on the Decorations shelf', (await shelf()) === null);
await close();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(4) + 3; g.data.lvSeen = g.level; for (const x of g.data.birds) x.trust = 3; g.save(); });
await close(); await p.evaluate(() => window.__farm.deco.shop('decor')); await run(0.3);
const sh = await shelf();
ok('from level 3: on the shelf, free, "Put it down"', sh && (fr ? /Terrain d’entraînement.*Gratuit.*L’installer/ : /Training ground.*Free.*Put it down/).test(sh), sh);
await shot('1_shelf'); await close();
// put down on her land
await p.evaluate(() => { const f = window.__farm; f.lookAt(-22, -14, 8); f.step(1 / 30, 4); f.deco.start('training_ground'); });
await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(0.5); await close();
const placed = await p.evaluate(() => { const f = window.__farm, it = f.deco.items().find(q => q.id === 'training_ground'), g = f.game(); return { it, saved: (g.data.decor || []).some(d => d.id === 'training_ground'), coins: g.data.coins }; });
ok('put down on her land, free', placed.it && placed.it.shown && placed.saved, placed);
const at = placed.it.at;

const S0 = () => p.evaluate(() => window.__farm.showDay());
const hen = await p.evaluate(() => { const g = window.__farm.game(), b = g.raceHens()[0]; b.trust = 3; g.save(); return b.id; });
// (3 Dec 2026, "Yes, as drawn": her Course level opens the course's ten levels; her first run of the day adds to it; every run uses energy)
const AT = await p.evaluate(() => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(L => L ? window.__farm.game().skillPtsAt(L) : 0));      // (where each level starts: the new levels, 7 Dec 2026)
const setLv = (L, more = {}) => p.evaluate(([id, P, more]) => { const g = window.__farm.game(), b = g.bird(id); b.sk = { c: P }; delete b.skd; delete b.en; delete b.end; Object.assign(b, more); g.save(); }, [hen, AT[L], more]);
const tp = await p.evaluate(at => window.__farm.toScreen(at[0], 0.3, at[1]), at);
const openRuns = async () => { await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3); await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
  await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="course"]').click()); await run(0.2);      // (the Dash and the Obstacle course first; the course's ten levels)
  return p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: s.innerText.replace(/\s+/g, ' '), tiles: [...s.querySelectorAll('[data-level]')].map(t => [+t.dataset.level, t.matches('button')]), scroll: [s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) }; }); };
await setLv(1);
let rp = await openRuns();
ok('her Course level 1: the course\'s ten levels, level 1 open, the others locked "at her level n"', rp.kind === 'crslv' && rp.tiles.length === 10 && rp.tiles.every(([n, o]) => o === (n === 1)) && (fr ? /à son niveau 2/ : /at her level 2/).test(rp.t), rp);
await shot('1_runs_locked');
await setLv(10);
rp = await openRuns();
ok('her Course level 10: all ten open, each its run\'s name, no scrolling', rp.tiles.every(([, o]) => o) && (fr ? /Course de haies.*Slalom.*Agility/i : /Hurdle dash.*Cone slalom.*Stepping stones.*Agility course/).test(rp.t) && !rp.scroll, rp);
await shot('2_runs');
const LEVEL = { slalom: 2, stones: 4, agility: 9 }, MOVES = { slalom: 12, stones: 24, agility: 15 };      // (each level its own mix since 4 Dec 2026: 2 its first cones among jumps, two laps; 4 two streams and two jumps; 9 the jump, tunnel, a cone, seesaw and poles)
async function play(n, act = true) {
  await p.evaluate(n => document.querySelector(`.gsheet:not([hidden]) [data-level="${n}"]`).click(), n); await run(0.3);
  let c = await sheet();
  if (c && c.kind === 'trainhelp') { const run0 = Object.keys(LEVEL).find(x => LEVEL[x] === n) || 'x'; if (!seenHelp[run0]) seenHelp[run0] = c.t; await p.evaluate(() => document.querySelector('[data-traingo]').click()); }
  await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.tap; }, null, { timeout: 60000 });
  { const w = await p.evaluate(() => { const S = window.__farm.showDay(), L = S.K.LEN; let near = 9, on = 9; for (const H of S.st) for (const c of [H.s, H.s - L]) { const d = Math.abs(S.s0 - c); if (H.k === 'stone') near = Math.min(near, d); else on = Math.min(on, d); } return { near: +near.toFixed(2), on: +on.toFixed(2), s0: +S.s0.toFixed(2) }; });
    ok(`level ${n}: she lines up out of the water and clear of every obstacle (17 Dec 2026, Audrey: "the starting position of the hen is in the water")`, w.near > 0.27 && w.on > 0.2, w); }
  const green = await p.evaluate(() => window.__farm.showDay().green);
  await run(2);
  const seen = { modes: {}, drops: 0, wade: 0, hid: 0, shot: false, lapTip: '', green }; let holding = false;
  for (let i = 0; i < 6000; i++) {
    const st = await p.evaluate(() => { const S = window.__farm.showDay(), R = document.querySelector('.gtrain-ring'), T = document.querySelector('.grace-tip'); if (!S || !S.tap) return null;
      return { ph: S.phase, cue: S.cue ? { mode: S.cue.mode, k: S.cue.k, tapped: S.cue.tapped, n: S.cue.n } : null, ring: R && !R.hidden ? [parseFloat(R.style.left), parseFloat(R.style.top)] : null, drops: S.drops.length, wade: S.wade > 0, hid: !S.hen.root.visible, fx: S.fx ? S.fx.mode : null, tip: T && !T.hidden ? T.textContent : '' }; });
    if (st && st.ph === 'end') seen.marks = await p.evaluate(() => { const S = window.__farm.showDay(); return S.jumps.join('') + ' ' + S.st.map(H => H.mode).join(','); });      // (each move: c spot on, s near, m missed)
    if (!st || st.ph === 'end') break;
    if (st.drops) seen.drops++; if (st.wade) seen.wade++; if (st.hid) seen.hid++;
    if (st.cue) { seen.modes[st.cue.mode] = (seen.modes[st.cue.mode] || 0) + 1; if (!seen.lapTip && st.tip) seen.lapTip = st.tip; }
    if (act && st.cue) {
      const c = st.cue, ctr = [W / 2, H / 2];
      if ((c.mode === 'jump' || c.mode === 'hop' || c.mode === 'tip') && !c.tapped && c.k >= 0.86) await p.touchscreen.tap(...ctr);
      else if (c.mode === 'side' && !c.tapped && c.k >= 0.5 && st.ring) { if (!seen.shot) { seen.shot = true; await shot('3_' + n); } await p.touchscreen.tap(st.ring[0], st.ring[1]); }
      else if (c.mode === 'hold' && !c.tapped && c.k >= 0.86) { await p.mouse.move(...ctr); await p.mouse.down(); holding = true; }
      else if (c.mode === 'weave' && c.k >= 0.66 && c.n < 4) { if (!seen.shot) { seen.shot = true; await shot('3_' + n); } await p.touchscreen.tap(...ctr); }
    }
    if (holding && (!st.cue || st.cue.mode !== 'hold')) { await p.mouse.up(); holding = false; }
    if (!seen.shot && act && st.cue && st.cue.k > 0.75 && n === 6) { seen.shot = true; await shot('3_' + n); }
    if (!act && !seen.shot && st.drops > 3) { seen.shot = true; await shot('4_splash'); }
    await run(!act ? 0.12 : st.cue && st.cue.k < 0.55 && st.cue.mode !== 'weave' ? 0.1 : st.cue || st.fx ? 1 / 15 : 0.2);      // (finer only near a move)
  }
  if (holding) await p.mouse.up();
  for (let i = 0; i < 20 && !(await p.evaluate(() => window.__farm.gameUI().kind === 'trainres')); i++) await run(0.5);
  for (let i = 0, a = '', same = 0; i < 40 && same < 3; i++) { const t = await p.evaluate(() => (document.querySelector('.gsheet:not([hidden])') || document.body).textContent); same = t === a && !/\+0(?!\d)/.test(t) ? same + 1 : 0; a = t; await p.waitForTimeout(250); }      // (her points counting up: till they stop, 24 Dec 2026)
  const res = await sheet(), b = await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); return { pts: g.skillPts(b, 'c'), lv: g.skillLv(b, 'c'), today: g.skillToday(b, 'c'), crs: b.crs || [], en: g.energy(b) }; }, hen);
  return { res, b, seen };
}
const seenHelp = {}; let last = 0;
for (const k of ['slalom', 'stones', 'agility']) {
  const L = LEVEL[k]; await setLv(L); rp = await openRuns();
  const r = await play(L);
  const n = MOVES[k], want = fr ? new RegExp(`${n} sur ${n} parfaits`) : new RegExp(`${n} of ${n} spot on`), cost = Math.round(40 - (L - 1) * 29 / 9);
  ok(`level ${L} (${k}): How it works first (its own lines)`, !!seenHelp[k] && (fr ? /par tour|à chaque tour/ : /a lap|each lap/).test(seenHelp[k]), seenHelp[k]);
  ok(`level ${L} (${k}): played through real taps: ${n} of ${n} spot on, 100 / 100, gold, the farm's XP (3 to 12 by the level, +6 her first today); her Course level +${10 + 2 * (L - 1)} (100 at level ${L}), her energy 100 → ${100 - cost}; "▶ Level ${L + 1}" not yet (her level ${L})`, r.res && r.res.kind === 'trainres' && want.test(r.res.t) && (fr ? /Or/ : /Gold/).test(r.res.t) && /100\s*\/\s*100/.test(r.res.t) && r.b.pts === AT[L] + 10 + 2 * (L - 1) && r.b.today && r.b.crs[L - 1] === 100 && r.b.en === 100 - cost && new RegExp('\\+' + (10 + 2 * (L - 1)) + '\\b').test(r.res.t) && /↻/.test(r.res.t), { res: r.res, b: r.b, marks: r.seen.marks });
  last = r.b.pts;
  if (k === 'agility') ok('agility: each obstacle its way (a jump, the tunnel held: out of sight in it, the seesaw, the poles)', r.seen.modes.jump && r.seen.modes.hold && r.seen.modes.tip && r.seen.modes.weave && r.seen.hid > 0, r.seen);
  await shot('5_res_' + k);
  await close(); await run(1);
  ok(`level ${L}: back on the farm, the training ground back to its hurdles`, (await p.evaluate(() => window.__farm.tgRun())) === 0 && !(await S0()), null);
}
// the stones again, no tap, the same day, her energy low: tired (the green moment shorter), a splash at each, nothing for her level, her best kept
await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); b.en = 20; g.save(); }, hen);
rp = await openRuns();
const nr = await play(4, false);
ok('level 4 again, no tap, tired (energy 20): the green moment shorter; 0 of 24, counted (every run, 7 Dec 2026) for nothing: +0, her level and best kept, energy 20 → less', nr.res && (fr ? /0 sur 24/ : /0 of 24/).test(nr.res.t) && !/(Déjà compté|Counted already)/.test(nr.res.t) && /\+0\b/.test(nr.res.t) && nr.seen.drops > 10 && nr.seen.green[0] > 0.74 && nr.b.pts === last && nr.b.crs[3] === 100 && nr.b.en < 20, { res: nr.res, b: nr.b, green: nr.seen.green, last });
await close(); await run(1);
// save checks
const chk = await p.evaluate(id => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), b = d.birds.find(x => x.id === id);
  b.sk = { c: 9999, d: -5, x: 3 }; b.crs = [100, 120, 'x', 50, 0, 70, 0, 0, 90, 0]; b.en = 150; b.end = '20991231'; b.skd = { c: '20991231', d: 'nope' }; d.runSeen = ['slalom', 'nope', 'agility', 'slalom'];
  const o = f.check(d), ob = o.birds.find(x => x.id === id); return { sk: ob.sk, crs: ob.crs, en: ob.en, end: ob.end, skd: ob.skd, seen: o.runSeen, lv: g.skillLv(ob, 'c') }; }, hen);
ok('save checks: her levels capped (no more than she could have earned), only levels open to her keep a best, no energy dated ahead, the runs seen (known, once each)', chk.sk && chk.sk.c <= AT[10] && !('d' in chk.sk) && !('x' in chk.sk) && chk.en === undefined && chk.skd === undefined && JSON.stringify(chk.seen) === JSON.stringify(['slalom', 'agility']) && (!chk.crs || chk.crs.every((v, i) => Number.isInteger(v) && v <= 100 && (i < chk.lv || v === 0))), chk);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? 'FAILS ' + fails : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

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
const sheet = () => p.evaluate(() => { const u = window.__farm.gameUI(), e = document.querySelector('.gsheet:not([hidden])'); return e ? { kind: u.kind, t: e.innerText.replace(/\s+/g, ' ') } : null; });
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
const setFit = (f) => p.evaluate(([id, f]) => { const g = window.__farm.game(), b = g.bird(id); delete b.trd; delete b.trl; b.fit = f; b.fitAt = Date.now(); g.save(); }, [hen, f]);
const tp = await p.evaluate(at => window.__farm.toScreen(at[0], 0.3, at[1]), at);
const openRuns = async () => { await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3); await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
  await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="course"]').click()); await run(0.2);      // (30 Nov 2026: two entries first; the obstacle course's four runs)
  return p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: s.innerText.replace(/\s+/g, ' '), tiles: [...s.querySelectorAll('[data-run]')].map(t => [t.dataset.run, t.matches('button')]), scroll: [s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) }; }); };
await setFit(30);
let rp = await openRuns();
ok('her fitness ⚡ (30): the obstacle course\'s runs, four tiles; the hurdle dash open, the other three locked (⚡⚡, ⚡⚡⚡⚡)', rp.kind === 'runpick' && rp.tiles.length === 4 && rp.tiles.every(([k, o]) => o === (k === 'hurdles')) && (fr ? /🔒 S’ouvre quand sa forme physique atteint ⚡⚡\s?:/ : /🔒 Opens when her fitness is ⚡⚡: train her/).test(rp.t) && (fr ? /atteint ⚡⚡⚡⚡/ : /fitness is ⚡⚡⚡⚡/).test(rp.t) && !rp.scroll, rp);
await shot('1_runs_locked');
await setFit(100);
rp = await openRuns();
ok('⚡⚡⚡⚡⚡: all four open, how hard each (easy, medium, medium, hard), their laps, no scrolling', rp.tiles.every(([, o]) => o) && (fr ? /Facile.*Moyen.*Moyen.*Difficile/ : /Easy.*Medium.*Medium.*Hard/).test(rp.t) && !rp.scroll, rp);
await shot('2_runs');
const FULL = { slalom: 32, stones: 32, agility: 40 }, MOVES = { slalom: 24, stones: 24, agility: 16 }, NEED = { slalom: 40, stones: 40, agility: 80 };
async function play(k, act = true) {
  await p.evaluate(k => document.querySelector(`.gsheet:not([hidden]) [data-run="${k}"]`).click(), k); await run(0.3);
  let c = await sheet();
  if (c && c.kind === 'trainhelp') { if (!seenHelp[k]) seenHelp[k] = c.t; await p.evaluate(() => document.querySelector('[data-traingo]').click()); }
  await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.tap; }, null, { timeout: 60000 });
  await run(2);
  const seen = { modes: {}, drops: 0, wade: 0, hid: 0, shot: false, lapTip: '' }; let holding = false;
  for (let i = 0; i < 6000; i++) {
    const st = await p.evaluate(() => { const S = window.__farm.showDay(), R = document.querySelector('.gtrain-ring'), T = document.querySelector('.grace-tip'); if (!S || !S.tap) return null;
      return { ph: S.phase, cue: S.cue ? { mode: S.cue.mode, k: S.cue.k, tapped: S.cue.tapped, n: S.cue.n } : null, ring: R && !R.hidden ? [parseFloat(R.style.left), parseFloat(R.style.top)] : null, drops: S.drops.length, wade: S.wade > 0, hid: !S.hen.root.visible, fx: S.fx ? S.fx.mode : null, tip: T && !T.hidden ? T.textContent : '' }; });
    if (!st || st.ph === 'end') break;
    if (st.drops) seen.drops++; if (st.wade) seen.wade++; if (st.hid) seen.hid++;
    if (st.cue) { seen.modes[st.cue.mode] = (seen.modes[st.cue.mode] || 0) + 1; if (!seen.lapTip && st.tip) seen.lapTip = st.tip; }
    if (act && st.cue) {
      const c = st.cue, ctr = [W / 2, H / 2];
      if ((c.mode === 'jump' || c.mode === 'hop' || c.mode === 'tip') && !c.tapped && c.k >= 0.86) await p.touchscreen.tap(...ctr);
      else if (c.mode === 'side' && !c.tapped && c.k >= 0.5 && st.ring) { if (!seen.shot) { seen.shot = true; await shot('3_' + k); } await p.touchscreen.tap(st.ring[0], st.ring[1]); }
      else if (c.mode === 'hold' && !c.tapped && c.k >= 0.86) { await p.mouse.move(...ctr); await p.mouse.down(); holding = true; }
      else if (c.mode === 'weave' && c.k >= 0.66 && c.n < 4) { if (!seen.shot) { seen.shot = true; await shot('3_' + k); } await p.touchscreen.tap(...ctr); }
    }
    if (holding && (!st.cue || st.cue.mode !== 'hold')) { await p.mouse.up(); holding = false; }
    if (!seen.shot && act && st.cue && st.cue.k > 0.75 && (k === 'stones')) { seen.shot = true; await shot('3_' + k); }
    if (!act && !seen.shot && st.drops > 3) { seen.shot = true; await shot('4_splash'); }
    await run(!act ? 0.12 : st.cue && st.cue.k < 0.55 && st.cue.mode !== 'weave' ? 0.1 : st.cue || st.fx ? 1 / 15 : 0.2);      // (finer only near a move)
  }
  if (holding) await p.mouse.up();
  for (let i = 0; i < 20 && !(await p.evaluate(() => window.__farm.gameUI().kind === 'trainres')); i++) await run(0.5);
  const res = await sheet(), b = await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); return { fit: b.fit, trm: b.trm || {}, left: g.trainLeft(b) }; }, hen);
  return { res, b, seen };
}
const seenHelp = {};
for (const k of ['slalom', 'stones', 'agility']) {
  await setFit(NEED[k]); rp = await openRuns();
  const r = await play(k);
  const n = MOVES[k], want = fr ? new RegExp(`${n} sur ${n} parfaits`) : new RegExp(`${n} of ${n} spot on`);
  ok(`${k}: How it works first (its own name and lines)`, !!seenHelp[k] && (fr ? /Quatre tours/ : /Four laps/).test(seenHelp[k]), seenHelp[k]);
  ok(`${k}: played through real taps: ${n} of ${n} spot on, a gold medal (new), her fitness ${NEED[k]} → ${Math.min(100, NEED[k] + FULL[k])}, no more today; the line at the top says the lap`, r.res && r.res.kind === 'trainres' && want.test(r.res.t) && (fr ? /Or/ : /Gold/).test(r.res.t) && r.b.trm[k] === 3 && Math.abs(r.b.fit - Math.min(100, NEED[k] + FULL[k])) < 0.2 && r.b.left === 0 && (fr ? /Tour 1 sur 4/ : /Lap 1 of 4/).test(r.seen.lapTip), { res: r.res, b: r.b, seen: r.seen });
  if (k === 'agility') ok('agility: each obstacle its way (a jump, the tunnel held: out of sight in it, the seesaw, the poles)', r.seen.modes.jump && r.seen.modes.hold && r.seen.modes.tip && r.seen.modes.weave && r.seen.hid > 0, r.seen);
  await shot('5_res_' + k);
  await close(); await run(1);
  ok(`${k}: back on the farm, the training ground back to its hurdles`, (await p.evaluate(() => window.__farm.tgRun())) === 0 && !(await S0()), null);
}
// the stones with no tap at all: a splash at each, she wades, nothing for her
await setFit(50); rp = await openRuns();
const nr = await play('stones', false);
ok('the stones, no tap: a splash and wading at every one, 0 of 24, no medal this time (her gold kept), no fitness', nr.res && (fr ? /0 sur 24/ : /0 of 24/).test(nr.res.t) && nr.seen.drops > 10 && nr.seen.wade > 10 && nr.b.trm.stones === 3 && Math.abs(nr.b.fit - 50) < 0.2, { res: nr.res, b: nr.b, seen: nr.seen });
await close(); await run(1);
// save checks
const chk = await p.evaluate(id => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), b = d.birds.find(x => x.id === id);
  b.trm = { hurdles: 2, slalom: 3, nope: 3, agility: 9 }; d.runSeen = ['slalom', 'nope', 'agility', 'slalom'];
  const o = f.check(d), ob = o.birds.find(x => x.id === id); return { trm: ob.trm, seen: o.runSeen }; }, hen);
ok('save checks: her medals kept (1 to 3, known runs only), the runs seen (known, once each)', JSON.stringify(chk.trm) === JSON.stringify({ hurdles: 2, slalom: 3 }) && JSON.stringify(chk.seen) === JSON.stringify(['slalom', 'agility']), chk);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? 'FAILS ' + fails : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

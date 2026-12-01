// The arcade run (30 Nov 2026, Audrey: "a proper one almost like arcade game that would last like 30sec to 1 min with variété of
// obstacles and maybe couple of commands"; her choices "Side-on hop and duck", "Any Friendly hen, score → ⚡ and medal", the look
// "Yes, as drawn"): node arctest.mjs [OUT] (LANG=fr; W, H). On a farm with the training ground: the run picker with the arcade run
// first (open to a Friendly hen with no ⚡ yet, "Arcade", 45 seconds), no scrolling; its How it works the first time; the view
// side-on, low; the controls through real fingers (a tap: a hop; held: higher; a swipe down: a duck, not a hop); a whole run played
// by an autopilot through real fingers: most cleared, corn, a medal, her fitness up by its share of 36, the farm's best score kept;
// a run with no finger at all: bumps, stumbles, never hurt, little for her; Skip: nothing; back to the farm as it was; save checks;
// no page errors. (Slowish: about 12 minutes.)
// (30 Nov 2026, evening: the ten levels: the arcade tile "10 levels · 1 open", its How it works, then the level picker (ten tiles, 1 open,
// the rest locked with the target on the one before, no scrolling); the line at the top "Lv 1 · … / target"; level 1 played to its
// target: stars, level 2 unlocked, kept; the duck fair (a tap that turns into a swipe down never hops; low while the finger stays
// down); the same hen again that day: practice (no ⚡), the other runs ✓ today; save checks for the levels' bests.)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/arctest'; fs.mkdirSync(OUT, { recursive: true });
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

const hen = await p.evaluate(() => { const g = window.__farm.game(), b = g.raceHens()[0]; b.trust = 3; delete b.fit; g.save(); return b.id; });
const tp = await p.evaluate(at => window.__farm.toScreen(at[0], 0.3, at[1]), at);
const fresh = () => p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); delete b.trd; delete b.trl; g.save(); }, hen);
const openRuns = async () => { await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3); await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
  return p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: s.innerText.replace(/\s+/g, ' '), tiles: [...s.querySelectorAll('[data-run]')].map(t => [t.dataset.run, t.matches('button')]), scroll: [s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) }; }); };
let rp = await openRuns();
ok('which run: two entries, the arcade run first, open to her with no ⚡ yet ("Arcade", 10 levels, 1 open), then the obstacle course; a back button; no scrolling', rp.kind === 'runpick' && rp.tiles[0][0] === 'arcade' && rp.tiles[0][1] && rp.tiles.length === 2 && rp.tiles[1][0] === 'course' && (await p.evaluate(() => !document.querySelector('.gsheet:not([hidden]) .gbackbtn').hidden)) && (fr ? /Facile → Difficile.*Sprint du chemin.*10 niveaux · 1 ouverts/ : /Easy → Hard.*Farm track dash.*10 levels · 1 open/).test(rp.t) && !rp.scroll, rp);
await shot('1_runs');
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
let c = await sheet();
ok('its How it works the first time (tap, hold, swipe down; 10 levels out of 100; bumps never hurt)', c && c.kind === 'trainhelp' && (fr ? /Toucher.*Garder.*Glisser vers le bas.*10 niveaux.*ne lui fait jamais mal/ : /Tap: hop.*Hold: a big jump.*Swipe down.*duck.*10 levels, each scored out of 100.*never hurt/).test(c.t), c);
await shot('2_help');
await p.evaluate(() => document.querySelector('[data-traingo]').click()); await run(0.3);
const lv = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: s.innerText.replace(/\s+/g, ' '), tiles: [...s.querySelectorAll('[data-level]')].map(t => [+t.dataset.level, t.matches('button'), t.innerText.replace(/\s+/g, ' ')]), scroll: [s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) }; });
let L1 = await lv();
ok('then which level: ten tiles, level 1 open with its target, the rest locked (the target on the one before), no scrolling', L1.kind === 'arclv' && L1.tiles.length === 10 && L1.tiles[0][1] && /🎯 \d+/.test(L1.tiles[0][2]) && L1.tiles.slice(1).every(t => !t[1] && /🔒/.test(t[2])) && !L1.scroll, L1);
await shot('2b_levels');
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-level="1"]').click());
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
await run(0.5);
const v0 = await p.evaluate(() => ({ az: window.__farm.viewAt(), body: document.body.classList.contains('showday') }));
const S = () => p.evaluate(() => { const S = window.__farm.showDay(); if (!S) return null; return { ph: S.phase, t: S.t0 !== undefined ? S.t - S.t0 : -1, air: S.air, y: S.y, duck: S.duck, met: S.met, clean: S.clean, corn: S.corn, eggs: S.eggs, bump: S.bump, v: S.v, tip: (document.querySelector('.grace-tip') || {}).textContent || '' }; });
await run(2.2);
let st = await S();
ok('under way: the controls at the top, then the time, corn and score', st.ph === 'run' && (fr ? /Toucher.*Garder.*Glisser/ : /Tap: hop.*Hold: big jump.*Swipe down: duck/).test(st.tip), st);
// (the controls, through real fingers: keep the things away meanwhile)
const clear = () => p.evaluate(() => { const S = window.__farm.showDay(); for (const T of S.things) T.g.removeFromParent(); S.things = []; S.nextAt = S.d + 6; });
await clear();
await p.touchscreen.tap(W / 2, H / 2); let apex = 0; for (let i = 0; i < 30; i++) { await run(1 / 30); const s = await S(); apex = Math.max(apex, s.y); }
await clear();
await p.mouse.move(W / 2, H / 2); await p.mouse.down(); let apex2 = 0; for (let i = 0; i < 40; i++) { await run(1 / 30); if (i === 12) await p.mouse.up(); const s = await S(); apex2 = Math.max(apex2, s.y); }
ok('a tap: a hop; held: a bigger jump', apex > 0.25 && apex < 0.5 && apex2 > apex + 0.15, { apex, apex2 });
await clear(); await run(0.5);
await p.mouse.move(W / 2, H / 2 - 40); await p.mouse.down(); await p.mouse.move(W / 2, H / 2 + 10, { steps: 4 }); await p.mouse.up(); await run(1 / 30);
st = await S();
ok('a swipe down: she ducks (not a hop)', st.duck > 0.3 && !st.air && st.y === 0, st);
await clear(); await run(1);
// (a short swipe, the finger kept down: low, never up in the air, and still low after the duck's own time; up: she runs on)
await p.mouse.move(W / 2, H / 2); await p.mouse.down(); await p.mouse.move(W / 2, H / 2 + 18, { steps: 2 }); let maxY = 0; for (let i = 0; i < 40; i++) { await run(1 / 30); const s = await S(); maxY = Math.max(maxY, s.y); }
const held = await S(); await p.mouse.up(); await run(0.5); const up = await S();
ok('a short swipe (18 px) is a duck, never a hop; held down she stays low (past the duck\'s own time); finger up, she runs on', maxY === 0 && held.duck > 0 && up.duck <= 0, { maxY, held, up });
await shot('3_duck');
await run(1);
// the rest played by an autopilot through real fingers: a tap for a hop, held for a big jump, a swipe for a duck
let holdN = 0, shots = 0;
for (let i = 0; i < 2400; i++) {
  const s = await p.evaluate(() => { const S = window.__farm.showDay(); if (!S) return null; const x0 = -1.6, T = S.things.filter(T => !T.done && !T.hit && T.x - T.w > x0 - 0.1).sort((a, b) => a.x - b.x)[0];
    return { ph: S.phase, air: S.air, duck: S.duck, v: S.v, T: T ? { ask: T.ask, gap: T.x - T.w - (x0 + 0.1), roll: T.roll || 0 } : null }; });
  if (!s || s.ph === 'end') break;
  if (holdN > 0 && --holdN === 0) await p.mouse.up();
  if (s.T && !s.air && holdN === 0) { const vv = Math.max(0.5, s.v) + s.T.roll;
    if (s.T.ask === 'hop' && s.T.gap < vv * 0.19 + 0.02) await p.touchscreen.tap(W / 2, H / 2);      // (the hop comes 80 ms after the tap)
    else if (s.T.ask === 'big' && s.T.gap < vv * 0.24 + 0.02) { await p.mouse.move(W / 2, H / 2); await p.mouse.down(); holdN = 9; }
    else if (s.T.ask === 'duck' && s.T.gap < vv * 0.2 && s.duck <= 0) { await p.mouse.move(W / 2, H / 2 - 40); await p.mouse.down(); await p.mouse.move(W / 2, H / 2 + 10, { steps: 4 }); await p.mouse.up(); } }
  if (shots < 3 && i > 0 && i % 300 === 0) { await shot('4_run' + shots); shots++; }
  await run(1 / 30);
}
for (let i = 0; i < 40 && !(await p.evaluate(() => window.__farm.gameUI().kind === 'trainres')); i++) await run(0.5);
const res = await sheet(), bd = await p.evaluate(id => { const f = window.__farm, g = f.game(), b = g.bird(id); return { fit: b.fit, trm: b.trm || {}, left: g.trainLeft(b), best: g.arcBest(1), open: g.arcOpen(), target: f.FETE ? 0 : 0 }; }, hen);
const m = res && /(\d+) (?:of|sur) (\d+)/.exec(res.t), cl = m ? +m[1] : 0, met = m ? +m[2] : 0;
ok('level 1 played through: most cleared, corn, a score out of 100, level 2 unlocked, a medal, her fitness up by her share of 36, her best kept, no more today', res && res.kind === 'trainres' && met >= 8 && cl >= met * 0.75 && (fr ? /Niveau 1 · 🌽 \d+.*\d+ \/ 100.*Niveau 2 débloqué/ : /Level 1 · 🌽 \d+.*\d+ \/ 100.*Level 2 unlocked!/).test(res.t) && bd.trm.arcade >= 2 && Math.abs(bd.fit - 36 * cl / met) < 0.2 && bd.best > 0 && bd.open === 2 && bd.left === 0, { res, bd, cl, met });
await shot('5_result');
await close(); await run(1);
const back = await p.evaluate(() => ({ sd: !!window.__farm.showDay(), body: document.body.classList.contains('showday'), y: window.__farm.viewAt() }));
ok('closed: back on the farm', !back.sd && !back.body, back);
// the same hen again that day: practice (no ⚡); the other runs ✓ today; level 2, no finger at all: bumps, stumbles, never hurt
const fit0 = await p.evaluate(id => window.__farm.game().bird(id).fit, hen);
await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
const pr = await p.evaluate(id => { const e = document.querySelector(`.gsheet:not([hidden]) [data-trainee="${id}"]`); return { btn: e && e.matches('button'), practice: !!(e && e.dataset.practice) }; }, hen);
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-practice="${id}"]`).click(), hen); await run(0.3);
rp = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: s.innerText.replace(/\s+/g, ' '), tiles: [...s.querySelectorAll('[data-run]')].map(t => [t.dataset.run, t.matches('button')]) }; });
ok('trained today: still tapped, the arcade run open (practice), the other runs ✓ today', pr.btn && pr.practice && rp.kind === 'runpick' && rp.tiles[0][0] === 'arcade' && rp.tiles[0][1] && rp.tiles.slice(1).every(t => !t[1]) && (fr ? /✓/ : /✓/).test(rp.t), { pr, rp });
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
L1 = await lv();
ok('which level: 1 and 2 open now (1 with her best out of 100), the practice note, the rest locked', L1.kind === 'arclv' && L1.tiles[0][1] && L1.tiles[1][1] && /^1 \d+ (best|record)$/.test(L1.tiles[0][2]) && L1.tiles.slice(2).every(t => !t[1]) && (fr ? /pas de ⚡/ : /no ⚡ this time/).test(L1.t) && !L1.scroll, L1);
await shot('6_levels2');
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-level="2"]').click());
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
const lv2 = await p.evaluate(() => window.__farm.showDay().L.n);
await run(8); const tip2 = await S();
ok('level 2 under way: "Lv 2 · ⏱ … · 0/100 · 🎯 55" at the top', lv2 === 2 && (fr ? /Niv\. 2 · ⏱ \d+.*\d+\/100 · 🎯 55/ : /Lv 2 · ⏱ \d+.*\d+\/100 · 🎯 55/).test(tip2.tip), { lv2, tip2 });
let bumps = 0, sawBump = false;
for (let i = 0; i < 400; i++) { const s = await S(); if (!s || s.ph === 'end') break; if (s.bump > 0 && !sawBump) { sawBump = true; bumps++; if (bumps === 2) await shot('6_bump'); } else if (s.bump <= 0) sawBump = false; await run(0.15); }
for (let i = 0; i < 40 && !(await p.evaluate(() => window.__farm.gameUI().kind === 'trainres')); i++) await run(0.5);
const res2 = await sheet(), fit2 = await p.evaluate(id => window.__farm.game().bird(id).fit, hen), m2 = res2 && /(\d+) (?:of|sur) (\d+)/.exec(res2.t), o2 = await p.evaluate(() => window.__farm.game().arcOpen());
ok('no finger at all: she bumps (stumbles, slows, never hurt), few cleared; practice: her fitness the same, "… more to unlock level 3", level 3 still shut', res2 && res2.kind === 'trainres' && bumps >= 4 && m2 && +m2[1] < +m2[2] * 0.5 && fit2 === fit0 && (fr ? /Encore \d+ pour débloquer le niveau 3.*pas de ⚡/ : /\d+ more to unlock level 3.*no ⚡ this time/).test(res2.t) && o2 === 2, { res2, bumps, fit0, fit2, o2 });
await shot('7_practice');
await close(); await run(1);
// her ⚡ opens the higher levels: the farm past level 6, she at ⚡⚡ (45): 1 to 6 hers, 7 and 8 "needs ⚡⚡⚡", 9 and 10 "needs ⚡⚡⚡⚡"; asked for 7, she runs 6
await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); g.data.arcLv = { 1: 180, 2: 230, 3: 200, 4: 250, 5: 300, 6: 340 }; b.fit = 45; g.save(); }, hen);
await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-practice="${id}"], .gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
L1 = await lv();
const lt = L1.tiles;
ok('her ⚡ opens the levels: ⚡⚡ hen, 1 to 6 open (her best out of 100), 7 and 8 need ⚡⚡⚡, 9 and 10 ⚡⚡⚡⚡, no scrolling', L1.kind === 'arclv' && lt.slice(0, 6).every(t => t[1]) && lt.slice(6).every(t => !t[1]) && (fr ? /entraînez-la à ⚡⚡⚡$/ : /train her to ⚡⚡⚡$/).test(lt[6][2]) && (fr ? /entraînez-la à ⚡⚡⚡⚡$/ : /train her to ⚡⚡⚡⚡$/).test(lt[9][2]) && /^6 \d+ /.test(lt[5][2]) && !L1.scroll, lt);
await shot('8_levels_fit');
const fb = await p.evaluate(id => { window.__farm.gameUI().close(); return window.__farm.game().arcFor(window.__farm.game().bird(id), 7); }, hen);
ok('a level her ⚡ doesn\'t open is not hers', fb === false, fb);
await close();
// Skip: nothing
await fresh(); const fit3 = await p.evaluate(id => window.__farm.game().bird(id).fit, hen);
rp = await openRuns(); await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-level="1"]').click());
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 }); await run(5);
await p.evaluate(() => document.querySelector('.gskip').click()); await run(2);
const sk = await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); return { fit: b.fit, left: g.trainLeft(b), sd: !!window.__farm.showDay() }; }, hen);
ok('Skip: back on the farm, nothing counted, her day kept', !sk.sd && sk.fit === fit3 && sk.left > 0, { sk, fit3 });
// save checks
const chk = await p.evaluate(() => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), c = x => f.check({ ...d, arcLv: x }).arcLv;
  return [c({ 1: 150, 2: 40 }), c({ 1: 99999 }), c({ 1: 30, 2: 100 }), c({ 1: 'x' }), c([150]), c({ 1: 150, 2: 140.5 })]; });
ok('save checks: the levels\' bests kept (whole numbers up to each level\'s most; a level only once the one before is passed), else dropped', JSON.stringify(chk[0]) === '{"1":150,"2":40}' && chk[1] === undefined && JSON.stringify(chk[2]) === '{"1":30}' && chk[3] === undefined && chk[4] === undefined && JSON.stringify(chk[5]) === '{"1":150}', chk);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? 'FAILS ' + fails : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

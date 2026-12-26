// The arcade run (30 Nov 2026, Audrey: "a proper one almost like arcade game that would last like 30sec to 1 min with variété of
// obstacles and maybe couple of commands"; her choices "Side-on hop and duck", "Any Friendly hen, score → ⚡ and medal", the look
// "Yes, as drawn"): node arctest.mjs [OUT] (LANG=fr; W, H). On a farm with the training ground: the run picker with the arcade run
// first (open to a Friendly hen with no ⚡ yet, "Arcade", 45 seconds), no scrolling; its How it works the first time; the view
// side-on, low; the controls through real fingers (a tap: a hop; held: higher; a swipe down: a duck, not a hop); a whole run played
// by an autopilot through real fingers: most cleared, a medal, her fitness up by its share of 36, the farm's best score kept;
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

const hen = await p.evaluate(() => { const g = window.__farm.game(), b = g.raceHens()[0]; b.trust = 3; delete b.fit; b.sk = { d: g.skillPtsAt(2) - 5 }; g.save(); return b.id; });      // (her Dash level 1, five points from 2: 3 Dec 2026; the new levels, 7 Dec 2026)
const tp = await p.evaluate(at => window.__farm.toScreen(at[0], 0.3, at[1]), at);
const fresh = () => p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); delete b.skd; delete b.en; delete b.end; g.save(); }, hen);
const openRuns = async () => { await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3); await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
  return p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: s.innerText.replace(/\s+/g, ' '), tiles: [...s.querySelectorAll('[data-run]')].map(t => [t.dataset.run, t.matches('button')]), scroll: [s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) }; }); };
let rp = await openRuns();
ok('which run: two entries, the arcade run first (her Dash level 1, "🔋 40% a run"), then the obstacle course; both open; a back button; no scrolling', rp.kind === 'runpick' && rp.tiles[0][0] === 'arcade' && rp.tiles.every(t => t[1]) && rp.tiles.length === 2 && rp.tiles[1][0] === 'course' && (await p.evaluate(() => !document.querySelector('.gsheet:not([hidden]) .gbackbtn').hidden)) && (fr ? /Niveau 1.*🔋 40\s?% par course/ : /Level 1.*🔋 40% a run/).test(rp.t) && !rp.scroll, rp);
await shot('1_runs');
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
let c = await sheet();
ok('its How it works the first time (tap, hold, swipe down; 10 levels out of 100; bumps never hurt)', c && c.kind === 'trainhelp' && (fr ? /Toucher.*Garder.*Glisser vers le bas.*10 niveaux.*ne lui fait jamais mal/ : /Tap: hop.*Hold: a big jump.*Swipe down.*duck.*10 levels, each scored out of 100.*never hurt/).test(c.t), c);
await shot('2_help');
await p.evaluate(() => document.querySelector('[data-traingo]').click()); await run(0.3);
const lv = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: s.innerText.replace(/\s+/g, ' '), tiles: [...s.querySelectorAll('[data-level]')].map(t => [+t.dataset.level, t.matches('button'), t.innerText.replace(/\s+/g, ' ')]), scroll: [s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }) }; });
let L1 = await lv();
ok('then which level: ten tiles, level 1 open, the rest locked "at her level n", no scrolling', L1.kind === 'arclv' && L1.tiles.length === 10 && L1.tiles[0][1] && L1.tiles.slice(1).every(t => !t[1] && /🔒/.test(t[2])) && (fr ? /à son niveau 2/ : /at her level 2/).test(L1.tiles[1][2]) && !L1.scroll, L1);
await shot('2b_levels');
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-level="1"]').click());
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
await run(0.5);
const v0 = await p.evaluate(() => ({ az: window.__farm.viewAt(), body: document.body.classList.contains('showday') }));
const S = () => p.evaluate(() => { const S = window.__farm.showDay(); if (!S) return null; return { ph: S.phase, t: S.t0 !== undefined ? S.t - S.t0 : -1, air: S.air, y: S.y, duck: S.duck, met: S.met, clean: S.clean, total: S.total, bump: S.bump, v: S.v, tip: (document.querySelector('.grace-tip') || {}).textContent || '' }; });
await run(2.2);
let st = await S();
ok('under way: the controls at the top, then the time and score', st.ph === 'run' && (fr ? /Toucher.*Garder.*Glisser/ : /Tap: hop.*Hold: big jump.*Swipe down: duck/).test(st.tip), st);
// (the controls, through real fingers: keep the things away meanwhile)
const clear = () => p.evaluate(() => { const S = window.__farm.showDay(); for (const T of S.things) T.g.removeFromParent(); S.things = []; S.nextAt = S.d + 6; });
await clear();
await p.touchscreen.tap(W / 2, H / 2); let apex = 0; for (let i = 0; i < 30; i++) { await run(1 / 30); const s = await S(); apex = Math.max(apex, s.y); }
await clear();
await p.mouse.move(W / 2, H / 2); await p.mouse.down(); let apex2 = 0; for (let i = 0; i < 40; i++) { await run(1 / 30); if (i === 12) await p.mouse.up(); const s = await S(); apex2 = Math.max(apex2, s.y); }
ok('a tap: a hop; held: a bigger jump', apex > 0.25 && apex < 0.5 && apex2 > apex + 0.15, { apex, apex2 });
await clear(); await run(0.5);
// (a swipe's moves sent in one go in the page, as a finger's come: sent one by one from outside they can reach a busy test browser
// more than the swipe's 450 ms apart, and then it isn't a swipe: GitHub's test machines, 4 Dec 2026)
const finger = (pts, up) => p.evaluate(([pts, up]) => { const c = document.getElementById('farm'), ev = (k, [x, y]) => c.dispatchEvent(new PointerEvent(k, { pointerId: 7, isPrimary: true, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }));
  ev('pointerdown', pts[0]); for (const q of pts.slice(1)) ev('pointermove', q); if (up) ev('pointerup', pts[pts.length - 1]); }, [pts, up]);
const lift = y => p.evaluate(y => document.getElementById('farm').dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, isPrimary: true, pointerType: 'touch', clientX: 0, clientY: y, bubbles: true })), y);
await finger([[W / 2, H / 2 - 40], [W / 2, H / 2 - 27], [W / 2, H / 2 - 15], [W / 2, H / 2 - 2], [W / 2, H / 2 + 10]], true); await run(1 / 30);
st = await S();
ok('a swipe down: she ducks (not a hop)', st.duck > 0.3 && !st.air && st.y === 0, st);
await clear(); await run(1);
// (a short swipe, the finger kept down: low, never up in the air, and still low after the duck's own time; up: she runs on)
await finger([[W / 2, H / 2], [W / 2, H / 2 + 9], [W / 2, H / 2 + 18]], false); let maxY = 0; for (let i = 0; i < 40; i++) { await run(1 / 30); const s = await S(); maxY = Math.max(maxY, s.y); }
const held = await S(); await lift(H / 2 + 18); await run(0.5); const up = await S();
ok('a short swipe (18 px) is a duck, never a hop; held down she stays low (past the duck\'s own time); finger up, she runs on', maxY === 0 && held.duck > 0 && up.duck <= 0, { maxY, held, up });
await shot('3_duck');
await run(1);
// the rest played by an autopilot through real fingers: a tap for a hop, held for a big jump, a swipe for a duck
let holdN = 0, shots = 0, lastMet = 0;
for (let i = 0; i < 2400; i++) {
  const s = await p.evaluate(() => { const S = window.__farm.showDay(); if (!S) return null; const x0 = -1.6, T = S.things.filter(T => !T.done && !T.hit && T.x - T.w > x0 - 0.1).sort((a, b) => a.x - b.x)[0];
    return { ph: S.phase, air: S.air, duck: S.duck, v: S.v, met: S.met, T: T ? { ask: T.ask, gap: T.x - T.w - (x0 + 0.1), roll: T.roll || 0 } : null }; });
  if (s) lastMet = s.met;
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
const res = await sheet(), bd = await p.evaluate(id => { const f = window.__farm, g = f.game(), b = g.bird(id); return { pts: g.skillPts(b, 'd'), at2: g.skillPtsAt(2), today: g.skillToday(b, 'd'), en: g.energy(b), best: g.arcBest(1, b), rate: g.arcRated(1, b), open: g.arcOpen(b) }; }, hen);
const m = res && /(?:Cleared|Réussis) (\d+)/.exec(res.t), cl = m ? +m[1] : 0, met = Math.max(lastMet, cl);      // (her jumps under her score since 3 Dec 2026; how many she met, from the run)
ok('level 1 played through: most cleared, a score out of 100 and what made it (🚧 cleared, out of the course\'s; no corn nor golden eggs: 26 Dec 2026), the farm\'s XP by her score (3 on level 1, +6 her first today); her Dash level up by her score (5 from 2: "Level 1 → 2!"), how far to level 3, her energy 100 → 60, her best kept', res && res.kind === 'trainres' && met >= 8 && cl >= met * 0.75 && (fr ? /Niveau 1.*\d+ \/ 100.*🚧 Réussis \d+ \/ 11.*Niveau 1 → 2\s?!.*Encore \d+ pour le niveau 3.*Votre ferme · niveau 4.*\+\d XP/ : /Level 1.*\d+ \/ 100.*🚧 Cleared \d+ \/ 11.*Level 1 → 2!.*\d+ to level 3.*Your farm · level 4.*\+\d XP/).test(res.t) && !/🌽|🥚/.test(res.t) && +(/\+(\d+) XP/.exec(res.t) || [])[1] === Math.round(9 * bd.rate / 100) && bd.pts === bd.at2 - 5 + Math.round(bd.rate / 10) && bd.open === 2 && bd.today && bd.en === 60 && bd.best > 0, { res, bd, cl, met });
await shot('5_result');
const fit5 = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'), k = s.querySelector('[data-trainok]'), a = s.getBoundingClientRect(), r = k.getBoundingClientRect(); return { scroll: [s, ...s.querySelectorAll('*')].some(e => { const o = getComputedStyle(e).overflowY; return (o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2; }), btn: r.bottom <= a.bottom + 1 && r.bottom <= innerHeight, rec: (s.querySelector('.garc-recl') || {}).textContent || '' }; });
ok('the result fits, nothing to scroll: her score and the farm\'s best beside it, her level and energy, the buttons in full', !fit5.scroll && fit5.btn && /🏆 /.test(fit5.rec), fit5);
// (2 Dec 2026, Audrey: "I should have an option for next level") beside Back to the farm, "▶ Level 2", side by side in full
const nb = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'), k = s.querySelector('[data-trainok]'), n = s.querySelector('[data-arcnext]'), a = k.getBoundingClientRect(), c = n && n.getBoundingClientRect(); return { ok: k.textContent, next: n && n.textContent, lv: n && n.dataset.arcnext, row: !!c && Math.abs(a.top - c.top) < 2 && c.left > a.right, inCard: !!c && c.right <= s.getBoundingClientRect().right + 1 && c.bottom <= s.getBoundingClientRect().bottom + 1, red: n && !n.classList.contains('galt'), alt: k.classList.contains('galt') }; });
ok('level 2 opened: "▶ Level 2" beside "Back to the farm", in full, the main colour', nb.lv === '2' && (fr ? /▶ Niveau 2/ : /▶ Level 2/).test(nb.next) && nb.row && nb.inCard && nb.red && nb.alt, nb);
const vRun = await p.evaluate(() => window.__farm.viewAt());
await close(); const vNow = await p.evaluate(() => window.__farm.viewAt()); await run(0.4); const vLater = await p.evaluate(() => window.__farm.viewAt()); await run(0.6);
ok('closed: the view straight back on the farm, no glide across from the track', Math.hypot(vNow[0] - vRun[0], vNow[1] - vRun[1]) > 50 && Math.hypot(vLater[0] - vNow[0], vLater[1] - vNow[1]) < 0.01, { vRun, vNow, vLater });      // (2 Dec 2026, Audrey: "the camera does something funny")
const back = await p.evaluate(() => ({ sd: !!window.__farm.showDay(), body: document.body.classList.contains('showday'), y: window.__farm.viewAt() }));
ok('closed: back on the farm', !back.sd && !back.body, back);
// the same hen again that day: practice (no ⚡); the other runs ✓ today; level 2, no finger at all: bumps, stumbles, never hurt
const fit0 = await p.evaluate(id => window.__farm.game().skillPts(window.__farm.game().bird(id), 'd'), hen);
await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
const pr = await p.evaluate(id => { const e = document.querySelector(`.gsheet:not([hidden]) [data-trainee="${id}"]`); return { btn: e && e.matches('button'), t: e && e.innerText.replace(/\s+/g, ' ') }; }, hen);
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
rp = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { kind: window.__farm.gameUI().kind, t: s.innerText.replace(/\s+/g, ' '), tiles: [...s.querySelectorAll('[data-run]')].map(t => [t.dataset.run, t.matches('button')]) }; });
ok('again the same day: every run counts (🏃 2 on her tile, no tick), both runs open, the Dash "🔋 37% a run" at her level 2', pr.btn && /🏃 2\b/.test(pr.t) && !/✓/.test(pr.t) && rp.kind === 'runpick' && rp.tiles.every(t => t[1]) && (fr ? /🔋 37\s?% par course/ : /🔋 37% a run/).test(rp.t), { pr, rp });
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
L1 = await lv();
ok('which level: 1 and 2 open now (1 with her best out of 100), her level and how far to the next said, the rest locked', L1.kind === 'arclv' && L1.tiles[0][1] && L1.tiles[1][1] && (fr ? /^1 \d+ son record 🏆 \d+ · \S+/ : /^1 \d+ her best 🏆 \d+ · \S+/).test(L1.tiles[0][2]) && L1.tiles.slice(2).every(t => !t[1]) && (fr ? /Niveau 2 · Encore \d+ pour le niveau 3/ : /Level 2 · \d+ to level 3/).test(L1.t) && !L1.scroll, L1);
await shot('6_levels2');
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-level="2"]').click());
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
const lv2 = await p.evaluate(() => window.__farm.showDay().L.n);
await run(8); const tip2 = await S();
ok('level 2 under way: "Lv 2 · ⏱ … · 0/100" at the top (no best on it yet to beat)', lv2 === 2 && (fr ? /Niv\. 2 · ⏱ \d+.*\d+\/100$/ : /Lv 2 · ⏱ \d+.*\d+\/100$/).test(tip2.tip), { lv2, tip2 });
let bumps = 0, sawBump = false;
for (let i = 0; i < 400; i++) { const s = await S(); if (!s || s.ph === 'end') break; if (s.bump > 0 && !sawBump) { sawBump = true; bumps++; if (bumps === 2) await shot('6_bump'); } else if (s.bump <= 0) sawBump = false; await run(0.15); }
for (let i = 0; i < 40 && !(await p.evaluate(() => window.__farm.gameUI().kind === 'trainres')); i++) await run(0.5);
const res2 = await sheet(), fit2 = await p.evaluate(id => window.__farm.game().skillPts(window.__farm.game().bird(id), 'd'), hen), m2 = res2 && /(?:Cleared|Réussis) (\d+)/.exec(res2.t), o2 = await p.evaluate(id => window.__farm.game().arcOpen(window.__farm.game().bird(id)), hen);
const g2 = res2 && /\+(\d+)\s*(?:Encore|\d+ to level)/.exec(res2.t);
ok('no finger at all: she bumps (stumbles, slows, never hurt), few cleared; still counted (7 Dec 2026: every run): her points up by what the card says, level 3 still shut', res2 && res2.kind === 'trainres' && bumps >= 4 && m2 && +m2[1] < bumps && g2 && fit2 === fit0 + +g2[1] && !/(Déjà compté|Counted already)/.test(res2.t) && o2 === 2, { res2, bumps, fit0, fit2, o2 });
await shot('7_practice');
// not passed: "↻ Level 2", straight into level 2 again (no stop on the farm between); Skip then: back on the farm where the view was
const ag = await p.evaluate(() => { const n = document.querySelector('.gsheet:not([hidden]) [data-arcnext]'); return n && [n.dataset.arcnext, n.textContent]; });
ok('level 3 still shut: "↻ Level 2" to try again', ag && ag[0] === '2' && /↻/.test(ag[1]), ag);
const vA = await p.evaluate(() => window.__farm.viewAt());
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-arcnext]').click()); await run(0.2);
const again = await p.evaluate(() => { const S = window.__farm.showDay(); return { on: !!(S && S.arcade), n: S && S.L && S.L.n, body: document.body.classList.contains('showday'), open: window.__farm.gameUI().isOpen }; });
ok('↻ Level 2: the card closed, level 2 again straight away, still on the track', again.on && again.n === 2 && again.body && !again.open, again);
await run(3); await p.evaluate(() => document.querySelector('.gskip').click()); await run(2);
const home = await p.evaluate(() => ({ sd: !!window.__farm.showDay(), body: document.body.classList.contains('showday'), v: window.__farm.viewAt() }));
ok('then Skip: back on the farm, the view where it was before the runs', !home.sd && !home.body && Math.hypot(home.v[0] - vA[0], home.v[1] - vA[1]) > 50, { home, vA });
await close(); await run(1);
// her Dash level opens the levels (3 Dec 2026): at level 6, 1 to 6 hers, 7 to 10 "at her level n"
await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); b.arc = { 1: 180, 2: 230, 3: 200, 4: 250, 5: 300, 6: 340 }; g.data.arcLv = { ...b.arc }; g.data.arcWho = { 1: b.id, 2: b.id, 3: b.id, 4: b.id, 5: b.id, 6: b.id }; b.sk = { ...(b.sk || {}), d: g.skillPtsAt(6) + 10 }; g.save(); }, hen);
await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen); await run(0.3);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
L1 = await lv();
const lt = L1.tiles;
ok('her Dash level 6: 1 to 6 open (her best out of 100), 7 to 10 locked "at her level n", no scrolling', L1.kind === 'arclv' && lt.slice(0, 6).every(t => t[1]) && lt.slice(6).every(t => !t[1]) && (fr ? /à son niveau 7/ : /at her level 7/).test(lt[6][2]) && (fr ? /à son niveau 10/ : /at her level 10/).test(lt[9][2]) && /^6 \d+ /.test(lt[5][2]) && !L1.scroll, lt);
await shot('8_levels_fit');
const fb = await p.evaluate(id => { window.__farm.gameUI().close(); return window.__farm.game().arcFor(window.__farm.game().bird(id), 7); }, hen);
ok('a level above her Dash level is not hers', fb === false, fb);
await close();
// (1 Dec 2026, Audrey: "Margot never trained yet. She should not be able to start level 3, each chicken has its own progression and score")
// another hen, never in the arcade: only level 1 hers ("—", 55 to pass), level 2 "pass 1 first"; each tile the farm's best and whose
const hen2 = await p.evaluate(id => { const g = window.__farm.game(), o = g.raceHens().find(x => x.id !== id) || g.data.birds.find(x => x.sex === 'h' && x.id !== id); o.trust = 3; delete o.sk; delete o.arc; delete o.skd; g.save(); return o.id; }, hen);
await close(); await p.touchscreen.tap(tp[0], tp[1]); await run(0.3);
await p.evaluate(id => document.querySelector(`.gsheet:not([hidden]) [data-train="${id}"]`).click(), hen2); await run(0.3);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
L1 = await lv();
const h1n = await p.evaluate(id => window.__farm.game().bird(id).name, hen), t2 = L1.tiles;
ok('another hen, never in the arcade: only level 1 hers (—), level 2 "at her level 2"; the farm\'s best and whose on 1 to 6; no scrolling', L1.kind === 'arclv' && t2[0][1] && t2.slice(1).every(t => !t[1]) && t2[0][2].startsWith('1 —') && (fr ? /à son niveau 2/ : /at her level 2/).test(t2[1][2]) && t2.slice(0, 6).every(t => t[2].includes('🏆 ') && t[2].includes(h1n)) && !t2[6][2].includes('🏆') && !L1.scroll, { t2, h1n });
await shot('8b_levels_other');
const fb2 = await p.evaluate(id => { window.__farm.gameUI().close(); const g = window.__farm.game(), o = g.bird(id); return [g.arcFor(o, 1), g.arcFor(o, 2), g.arcOpen(o)]; }, hen2);
ok('her own levels: 1 open, 2 not', fb2[0] === true && fb2[1] === false && fb2[2] === 1, fb2);
await close();
// Skip: nothing
await fresh(); const fit3 = await p.evaluate(id => window.__farm.game().skillPts(window.__farm.game().bird(id), 'd'), hen);
rp = await openRuns(); await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-run="arcade"]').click()); await run(0.3);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-level="1"]').click());
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 }); await run(5);
await p.evaluate(() => document.querySelector('.gskip').click()); await run(2);
const sk = await p.evaluate(id => { const g = window.__farm.game(), b = g.bird(id); return { fit: g.skillPts(b, 'd'), today: g.skillToday(b, 'd'), en: g.energy(b), sd: !!window.__farm.showDay() }; }, hen);
ok('Skip: back on the farm, nothing counted, no energy used, her day\'s run still to count', !sk.sd && sk.fit === fit3 && !sk.today && sk.en === 100, { sk, fit3 });
// (7 Dec 2026, Audrey: "If the chicken runs out of energy during the race, it will make mistake become clumsy and will loose some love
// to the farmer … if she runs out during a run she barely wins experience. And there is bonus experience won if the chicken loves
// the farmer"; "Clumsy, a little love lost"): a run with too little energy for it all: her energy going down at the top, gone
// part way: 😵, she stumbles on her own; the run picker says so first; none left: no run till tomorrow
const today = () => p.evaluate(() => { const d = new Date(Date.now()); return '' + d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0'); });
const setEn = async e => { const d = await today(); await p.evaluate(([id, e, d]) => { const g = window.__farm.game(), b = g.bird(id); b.en = e; b.end = d; g.save(); }, [hen, e, d]); };
await setEn(20); await close(); rp = await openRuns();
const low = await p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return { t: s.innerText.replace(/\s+/g, ' '), low: [...s.querySelectorAll('.grun-low')].map(t => t.dataset.run), open: [...s.querySelectorAll('[data-run]')].map(t => t.matches('button')) }; });
ok('20% left: both runs still open, each "Not enough energy for a whole run"', low.open.every(Boolean) && low.low.length === 2 && (fr ? /Pas assez d’énergie pour toute une course.*Pas assez d’énergie pour toute une course/ : /Not enough energy for a whole run.*Not enough energy for a whole run/).test(low.t), low);
await shot('9_low');
await close(); await setEn(10);
await p.evaluate(id => window.__farm.arcGo(id, 1), hen);
await p.waitForFunction(() => { const S = window.__farm.showDay(); return S && S.arcade; }, null, { timeout: 60000 });
const ens = []; let worn = null, stum = 0, was = 0;
for (let i = 0; i < 160 && stum < 2; i++) { await run(0.1); const w = await p.evaluate(() => { const S = window.__farm.showDay(); return S ? { en: S.en, worn: !!S.worn, bump: S.bump, met: S.met, ph: S.phase, top: (document.querySelector('.grace-tip') || {}).textContent || '' } : null; }); if (!w) break;
  if (typeof w.en === 'number') ens.push(w.en); if (w.worn && !worn) worn = w; if (w.worn && w.bump > 0 && !was && w.met === (worn ? worn.met : -1)) stum++; was = w.bump > 0 ? 1 : 0; }
const hud = await p.evaluate(() => (document.querySelector('.grace-tip') || {}).textContent || ''), coinsOn = await p.evaluate(() => getComputedStyle(document.querySelector('.gstat')).visibility === 'visible');
ok('the level and coins away while she runs (nothing under her line at the top: 9 Dec 2026)', !coinsOn, coinsOn);
ok('her energy going down as she runs (10 → 0), worn out part way: 😵 at the top, a stumble or two on her own', ens.length > 5 && ens[0] <= 10 && ens[ens.length - 1] === 0 && ens.every((e, i) => !i || e <= ens[i - 1]) && worn && /😵/.test(hud) && stum >= 1, { first: ens.slice(0, 3), last: ens.slice(-2), worn, stum, hud });
await shot('9_worn');
await p.evaluate(() => document.querySelector('.gskip').click()); await run(2);
// the farm's XP from a run (26 Dec 2026): by the run's level and her score; more for her first of the day; nothing for nothing; both games
const xpr = await p.evaluate(id => { const f = window.__farm, g = f.game(), b = g.bird(id), keep = JSON.stringify(b), x0 = g.data.xp, out = {}; const go = (k, L, r, first) => { b.sk = { d: 99999, c: 99999 }; b.en = 100; delete b.end; if (first) delete b.skd; const a = g.data.xp, R = g.skillRun(id, k, L, r); return R ? [R.xp, g.data.xp - a] : null; };
  out.one = go('d', 1, 100, true); out.again = go('d', 1, 100); out.nine = go('d', 9, 92); out.ten = go('d', 10, 100); out.half = go('c', 10, 50, true); out.zero = go('c', 5, 0, true); const B = JSON.parse(keep); for (const k of Object.keys(b)) delete b[k]; Object.assign(b, B); g.data.xp = x0; g.save(); return out; }, hen);
ok('a run\'s XP for the farm: level 1 all cleared 3 (9 her first today), level 9 at 92: 10, level 10 all cleared 12, half: half, nothing cleared: nothing; the course the same', JSON.stringify(xpr) === JSON.stringify({ one: [9, 9], again: [3, 3], nine: [10, 10], ten: [12, 12], half: [9, 9], zero: [0, 0] }), xpr);
// the rules themselves (game.js skillRun): run out on the way: a sliver of the points, a cuddle less, said; the love bonus; none left: no run
const rules = await p.evaluate(([id, d]) => { const g = window.__farm.game(), b = g.bird(id); b.trust = 3; b.en = 10; b.end = d;
  const p0 = g.skillPts(b, 'd'), out = g.skillRun(id, 'd', 1, 80), p1 = g.skillPts(b, 'd'), t1 = b.trust;
  b.en = 100; b.end = d; b.trust = 15; const love = g.skillRun(id, 'd', 2, 80);
  b.en = 0; b.end = d; const none = window.__farm.arcGo(id, 1), sd = !!window.__farm.showDay();
  b.en = 100; b.end = d; b.trust = 3; g.save(); return { out, p0, p1, t1, love, none, sd }; }, [hen, await today()]);
ok('run out on the way: barely any points (10 × 80% × 0.15 → 1), a cuddle less (3 → 2), said as "upset"', rules.out && rules.out.out && rules.out.gain === 1 && rules.p1 === rules.p0 + 1 && rules.t1 === 2 && rules.out.upset, rules);
ok('a best friend: more for her love (level 2 at 80: 12 × 0.8 × 1.3 → 12, of which 2 her love\'s)', rules.love && !rules.love.out && rules.love.gain === 12 && rules.love.bonus === 2, rules.love);
ok('no energy left: no run (she rests till tomorrow)', rules.none === false && !rules.sd, rules);
const said0 = await p.evaluate(() => document.getElementById('hint').textContent);
ok('said why: worn out, resting till tomorrow', (fr ? /épuisée.*demain/ : /worn out.*tomorrow/).test(said0), said0);
// an old save's points brought onto the new levels (7 Dec 2026): the same level, as far through it
const mig = await p.evaluate(id => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)); delete d.skv; const b = d.birds.find(x => x.id === id); b.sk = { d: 160, c: 45 }; const o = f.check(d), ob = o.birds.find(x => x.id === id); return { sk: ob.sk, d: g.skillLv(ob, 'd'), c: g.skillLv(ob, 'c'), skv: o.skv }; }, hen);
ok('a save from before: 160 old points (level 6, a third through) and 45 (level 2, half) on the new levels: still 6 and 2, as far through', mig.d === 6 && mig.c === 2 && mig.skv === 2 && mig.sk.d > 300 && mig.sk.d < 440 && mig.sk.c > 35 && mig.sk.c < 75, mig);
// save checks
const chk = await p.evaluate(() => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)); for (const x of d.birds) delete x.arc; d.arcWho = {}; const c = x => f.check({ ...d, arcLv: x }).arcLv;
  return [c({ 1: 150, 2: 40 }), c({ 1: 99999 }), c({ 1: 30, 2: 100 }), c({ 1: 'x' }), c([150]), c({ 1: 150, 2: 140.5 })]; });
ok('save checks: the levels\' bests kept (whole numbers up to each level\'s most), else dropped', JSON.stringify(chk[0]) === '{"1":150,"2":40}' && chk[1] === undefined && JSON.stringify(chk[2]) === '{"1":30,"2":100}' && chk[3] === undefined && chk[4] === undefined && JSON.stringify(chk[5]) === '{"1":150}', chk);
// each hen's own bests (b.arc): the same rules; a hen's only; the farm's best never below a hen's, and who got it a hen with that very score;
// a farm from before: its bests the hen's who ran the arcade, if only one did
const chk2 = await p.evaluate(([h1, h2]) => { const f = window.__farm, g = f.game(), d = JSON.parse(JSON.stringify(g.data)), B = (o, k) => o.birds.find(x => x.id === k);
  const w = (a1, a2, lv, who) => { const e = JSON.parse(JSON.stringify(d)); for (const x of e.birds) { delete x.arc; if (x.trm) delete x.trm.arcade; } B(e, h1).arc = a1; B(e, h2).arc = a2; e.arcLv = lv; e.arcWho = who; return f.check(e); };
  const r1 = w({ 1: 150, 2: 40 }, { 1: 30, 2: 100 }, { 1: 120 }, { 1: 'c999' }), r2 = w({ 1: 99999 }, 'x', undefined, undefined), r3 = w({ 1: 160, 2: 250 }, { 1: 170 }, { 1: 200, 2: 100 }, { 1: h2 });
  const roo = d.birds.find(x => x.sex === 'r'), e4 = JSON.parse(JSON.stringify(d)); for (const x of e4.birds) delete x.arc; if (roo) B(e4, roo.id).arc = { 1: 150 }; const r4 = roo ? B(f.check(e4), roo.id).arc : undefined;
  const e5 = JSON.parse(JSON.stringify(d)); for (const x of e5.birds) { delete x.arc; if (x.trm) delete x.trm.arcade; } delete e5.arcWho; e5.arcLv = { 1: 150, 2: 100 }; B(e5, h1).trm = { ...(B(e5, h1).trm || {}), arcade: 2 }; const r5 = f.check(e5);
  return { a: [B(r1, h1).arc, B(r1, h2).arc, r1.arcLv, r1.arcWho], b: [B(r2, h1).arc, B(r2, h2).arc, r2.arcLv], c: [r3.arcLv, r3.arcWho], roo: r4, mig: [B(r5, h1).arc, r5.arcWho, B(r5, h2).arc] }; }, [hen, hen2]);
const J = x => JSON.stringify(x);
ok('save checks: each hen\'s own bests kept by the same rules (a hen\'s only), the farm\'s best never below hers, who got it a hen with that very score; a farm from before: its bests the hen\'s who ran the arcade',
  J(chk2.a[0]) === '{"1":150,"2":40}' && J(chk2.a[1]) === '{"1":30}' && J(chk2.a[2]) === '{"1":150,"2":40}' && J(chk2.a[3]) === J({ 1: hen, 2: hen }) && chk2.b[0] === undefined && chk2.b[1] === undefined && chk2.b[2] === undefined
  && J(chk2.c[0]) === '{"1":200,"2":250}' && J(chk2.c[1]) === J({ 2: hen }) && chk2.roo === undefined && J(chk2.mig[0]) === '{"1":150,"2":100}' && J(chk2.mig[1]) === J({ 1: hen, 2: hen }) && chk2.mig[2] === undefined, chk2);
ok('no page errors', errs.length === 0, errs);
console.log(fails ? 'FAILS ' + fails : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

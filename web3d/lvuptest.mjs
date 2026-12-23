// A hen's level up on her run's card (9 Dec 2026, Audrey: "When a chicken goes a level up create a little animation for that";
// her "Yes, put it in"): ./withserver.sh node lvuptest.mjs [OUT] (LANG=fr; W, H). The card opened as a run ends: with a new
// level, the chip's animation (her bar from where she was to the end, then from nothing to where she is; a burst of stars;
// "→ 6!" popping in; a chime once, after it); without one, none of it. Sideways (874x402) and on a computer (1280x720):
// all of the card in sight, nothing to scroll, both buttons on the screen (her screenshot on her Mac).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/lvuptest', fr = process.env.LANG === 'fr'; fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info).slice(0, 400) : '')); if (!cond) fails++; };
const T0 = new Date('2026-12-09T11:00:00+00:00').getTime(), errs = [];
const S = { level: 4, rate: 82, gain: 34, bonus: 6, out: false, left: 58, lv0: 5, lv: 6, to: 0.22, to0: 0.7, e0: 60, e1: 45, xp: 15, medal: 2, best: 82, newBest: false };
for (const [W, H] of [[874, 402], [1280, 720]]) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: W < 1000, isMobile: W < 1000, deviceScaleFactor: 1, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
  ctx.setDefaultTimeout(120000);
  await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
  await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(6) + 5; g.data.lvSeen = 6; g.save(); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); });
  await p.waitForTimeout(500);
  const open = (arc, sk) => p.evaluate(([arc, sk]) => { const f = window.__farm, u = f.gameUI(), g = f.game(), h = g.data.birds.find(x => x.sex !== 'r') || g.data.birds[0]; window.__chimes = 0;
    for (let i = 0; i < 6 && u.isOpen; i++) u.close();
    u.trainResult(arc ? { name: h.name, run: 'arcade', clean: 9, corn: 14, eggs: 2, level: 4, arc: { level: 4, rate: 82, pass: 60, opened: 5, best: 82, rec: 90, recName: 'Peggy' }, sk, againLv: 5, again: () => {}, chime: () => window.__chimes++ }
      : { name: h.name, run: 'hurdles', clean: 7, jumps: 8, level: 4, sk, againLv: 4, again: () => {}, chime: () => window.__chimes++ }); }, [arc, sk]);
  const look = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'), all = s ? [s, ...s.querySelectorAll('*')] : [], c = s && s.querySelector('.gsk-chip:not(.gsk-en)');
    const scrolls = all.filter(e => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 2).map(e => e.className);
    const btns = [...(s ? s.querySelectorAll('.gtrain-btns .gbtn') : [])].map(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.height > 30; });
    const bar = c && c.querySelector('.gsk-bar i'), anims = c ? c.getAnimations({ subtree: true }).map(a => a.animationName) : [];
    return { lvup: !!(c && c.classList.contains('gsk-lvup')), pop: c && c.querySelector('.gsk-pop') ? c.querySelector('.gsk-pop').textContent : null, label: c ? c.querySelector('.gsk-l').textContent : '', stars: c ? c.querySelectorAll('.gsk-burst i').length : 0,
      anims: [...new Set(anims)].sort(), w0: bar && bar.style.getPropertyValue('--w0'), w: bar && bar.style.getPropertyValue('--w'), scrolls, btns, chimes: window.__chimes }; });
  for (const arc of [true, false]) {
    const tag = `${W}x${H} ${arc ? 'arcade dash' : 'obstacle course'}`;
    await open(arc, { ...S, k: arc ? 'd' : 'c' }); await p.waitForTimeout(150);
    const a = await look();
    ok(`${tag}, a level up: her bar from 70% to the end, then from nothing to 22%; a burst of 10 stars; "6" popping in after "${fr ? 'Niveau' : 'Level'} 5 →"`, a.lvup && a.w0 === '70%' && a.w === '22%' && a.stars === 10 && /^6\s?!$/.test(a.pop) && (fr ? /Niveau\s5\s→\s6\s?!/ : /Level 5 → 6!/).test(a.label)
      && ['gsk-fill', 'gsk-flash', 'gsk-pop', 'gsk-star'].every(n => a.anims.includes(n)), a);
    ok(`${tag}: all of the card in sight, nothing to scroll, both buttons on the screen`, !a.scrolls.length && a.btns.length === 2 && a.btns.every(Boolean), a);
    ok(`${tag}: no chime at once`, a.chimes === 0, a.chimes);
    await p.waitForTimeout(1300);
    const c = await look();
    ok(`${tag}: the chime once, as "6" pops in`, c.chimes === 1, c.chimes);
    if (arc) await p.screenshot({ path: `${OUT}/lvup_${W}x${H}${fr ? '_fr' : ''}.png` });
  }
  // no new level (23 Dec 2026, Audrey: "It would be good to see the progression bar going up at the end of a race"): from where she
  // was, the points just won grow on in bright green while they count up; the whole in the bar's own green at the end
  for (const arc of [true, false]) {
    await open(arc, { ...S, k: arc ? 'd' : 'c', lv0: 5, lv: 5, to: 0.93, to0: 0.7, gain: 23, left: 7, bonus: 5 }); const tag = `${W}x${H} ${arc ? 'arcade dash' : 'obstacle course'}, no new level`;
    const g = () => p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) .gsk-chip:not(.gsk-en)'), B = c.querySelector('.gsk-bar').getBoundingClientRect(), m = c.querySelector('.gsk-more'), r = m && m.getBoundingClientRect(), x = c.closest('.gsheet').getBoundingClientRect(), cr = c.getBoundingClientRect();
      return { end: r && Math.round((r.right - B.left) / B.width * 100), pts: c.querySelector('.gsk-g').textContent, say: c.querySelector('.gsk-g').getAttribute('aria-label'), col: m && getComputedStyle(m).backgroundColor, inCard: cr.left >= x.left && cr.right <= x.right, bar: Math.round(B.width) }; });
    const seek = t => p.evaluate(t => { for (const a of document.querySelector('.gsheet:not([hidden]) .gsk-chip:not(.gsk-en)').getAnimations({ subtree: true })) { a.pause(); a.currentTime = t; } }, t);
    await seek(300); const a0 = await g(); await seek(900); const a1 = await g(); await seek(2700); const a2 = await g(); await p.waitForTimeout(2600); const a3 = await g(), n = await look();
    ok(`${tag}: her bar starts where she was (70%), grows, ends where she is (93%) in the bar's own green`, Math.abs(a0.end - 70) <= 1 && a1.end > 74 && a1.end <= 93 && Math.abs(a2.end - 93) <= 1 && a2.col === 'rgb(63, 143, 78)' && a2.inCard, { a0, a1, a2 });
    ok(`${tag}: "+0" counts up to "+23"`, a0.pts !== '+23' && a3.pts === '+23' && a0.say === '+23', [a0.pts, a1.pts, a3.pts]);
    ok(`${tag}: her level said, no stars, no chime, nothing to scroll`, !n.lvup && !n.pop && !n.stars && n.chimes === 0 && (fr ? /Niveau 5/ : /Level 5/).test(n.label) && !n.scrolls.length && n.btns.every(Boolean), n);
    if (!arc) await p.screenshot({ path: `${OUT}/grow_${W}x${H}${fr ? '_fr' : ''}.png` });
  }
  await open(true, { ...S, k: 'd', lv0: 5, lv: 5, to: 0.7, to0: 0.7, gain: 0, left: 9, bonus: 0 }); await p.waitForTimeout(200);
  ok(`${W}x${H}, nothing won: her bar still, "+0"`, await p.evaluate(() => { const c = document.querySelector('.gsheet:not([hidden]) .gsk-chip:not(.gsk-en)'); return !c.querySelector('.gsk-more') && !c.getAnimations({ subtree: true }).length && c.querySelector('.gsk-g').textContent === '+0'; }));
  // a closed card's chime doesn't come (closed before it's due)
  await open(true, { ...S, k: 'd' }); await p.evaluate(() => window.__farm.gameUI().close()); await p.waitForTimeout(1300);
  ok(`${W}x${H}: closed straight away, no chime after`, (await p.evaluate(() => window.__chimes)) === 0);
  await ctx.close();
}
// the game's own numbers: where she was on her way before the run (to0), the bar's start
{ const ctx = await b.newContext({ viewport: { width: 874, height: 402 } }); await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 });
  await p.evaluate(() => document.querySelector('.gsheet .gbtn').click()); await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  const r = await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); g.data.xp = f.xpFor(6) + 5; const hens = g.data.birds.filter(x => x.sex === 'h'); for (const x of hens) x.trust = 3; const h = hens.find(x => g.canTrain(x));
    if (!h) return { none: true, lv: g.level, open: g.feteOpen() }; h.sk = { d: g.skillPtsAt(2) - 3 }; const up = g.skillRun(h.id, 'd', 1, 100);
    const h2 = hens.find(x => x !== h && g.canTrain(x)) || h; h2.sk = { d: g.skillPtsAt(2) + 1 }; const same = g.skillRun(h2.id, 'd', 1, 30);
    return { up: up && { lv0: up.lv0, lv: up.lv, to0: up.to0, to: up.to }, same: same && { lv0: same.lv0, lv: same.lv, to0: same.to0, to: same.to }, saved: JSON.stringify(g.data).includes('to0') }; });
  ok('the game: a run that takes her up a level says where she was before it (nearly at the end) and where she is now', r.up && r.up.lv === r.up.lv0 + 1 && r.up.to0 > 0.85 && r.up.to0 <= 1 && r.up.to < r.up.to0, r);
  ok('…one that doesn\'t: before it, less than after it, the same level; nothing new saved', r.same && r.same.lv === r.same.lv0 && r.same.to0 < r.same.to && !r.saved, r);
  await ctx.close(); }
ok('no page errors', !errs.length, errs);
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close(); process.exit(fails ? 1 : 0);

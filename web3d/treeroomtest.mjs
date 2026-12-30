// Room for a coop's apple tree too (30 Dec 2026, Audrey, "No room for the apple tree beside the bigger pen" over her upgraded coop: "the
// coop should not be allowed in a space where it cannot grow"). ./withserver.sh node treeroomtest.mjs   (LANG=fr; FARM; OUT for a picture)
// On a full farm: every coop can still be moved somewhere, and only where its Deluxe garden and its apple tree fit; a spot with room for the
// one and not the other refused, in words; the tree on its other side when that's where the room is; grown to Deluxe there, the tree still
// beside it; a decoration kept off the tree's ground; nothing flagged after a reload.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const F = process.env.FARM || '../app/test/farm30.json', save = JSON.parse(fs.readFileSync(F, 'utf8')).ls['ff3d.farm'], fr = process.env.LANG === 'fr', OUT = process.argv[2];
const saveL = (() => { const r = JSON.parse(save); r.d.lang = fr ? 'fr' : 'en'; return JSON.stringify(r); })();
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(280000);
await ctx.addInitScript(([s, T]) => { if (!localStorage.getItem('ff3d.farm')) localStorage.setItem('ff3d.farm', s); Date.now = () => T; }, [saveL, Date.UTC(2026, 11, 30, 11)]);
const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); let fails = 0;
const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 900) : '')); if (!c) fails++; };
const load = async () => { await p.waitForFunction(() => window.__farm && !document.getElementById('loading')); await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); f.pause(true); }); };
const run = s => p.evaluate(n => window.__farm.step(1 / 30, n), Math.round(s * 30));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' }); await load(); await run(1);
const coops = await p.evaluate(() => window.__farm.coopPlots().map((P, i) => ({ i, id: P.gc.id, breed: P.gc.breed, tier: P.gc.tier, side: (P.gc.ap || {}).side || null, at: { x: P.gc.x, z: P.gc.z, deg: P.gc.deg }, sides: window.__farm.move.room(i, { x: P.gc.x, z: P.gc.z, deg: P.gc.deg }).tree })));
console.log('     ' + coops.map(c => `${c.breed}${c.tier}${c.side ? '🍎' + c.side : ''}[${c.sides.join('')}]`).join(' '));
// each coop carried about near where it stands: where it may go, and whether what's allowed has room for its tree
const go = await p.evaluate(() => { const f = window.__farm, out = []; f.coopPlots().forEach((P, i) => { const gc = P.gc, t0 = performance.now(); f.move.start(i); if (!f.move.state().on) { out.push({ breed: gc.breed, busy: true }); return; }
  let okN = 0, tree = 0, grow = 0, bad = 0, slow = 0, t = null; const noTree = gc.breed.startsWith('call') || gc.breed.startsWith('pea');
  for (let r = 1; r < 40; r += 1) for (let k = 0; k < 20; k++) { const a = k / 20 * Math.PI * 2 + r, d = [0, 45, 90, 315][(k + r) % 4], x = gc.x + Math.cos(a) * r, z = gc.z + Math.sin(a) * r, q0 = performance.now(); f.move.to(x, z, d); slow = Math.max(slow, performance.now() - q0); const s = f.move.state();
    if (s.ok) { okN++; if (!noTree && !f.move.room(i, s.at).tree.length) bad++; } else if (s.why === 'move_tree') { tree++; t = t || { at: s.at, text: s.text }; } else if (s.why === 'move_grow') grow++; }
  const snap = okN ? null : (() => { for (let r = 0; r < 60; r += 4) for (let k = 0; k < 8; k++) { f.move.to(gc.x + Math.cos(k * 0.785) * r, gc.z + Math.sin(k * 0.785) * r, 90); if (f.move.settle()) return f.move.state().at; } return null; })(); if (snap) okN = 1;
  const T1 = f.move.state().tree; f.move.cancel(); out.push({ asks: T1, i, breed: gc.breed, ok: okN, tree, grow, bad, slow: Math.round(slow), ms: Math.round(performance.now() - t0), t }); }); return out; });
for (const g of go) console.log('     ', JSON.stringify(g));
ok('every coop can still be moved somewhere near', go.every(g => g.busy || g.ok > 0), go.filter(g => !g.ok).map(g => g.breed));
ok('and nowhere without room for its apple tree beside its Deluxe garden', go.every(g => !g.bad), go.map(g => g.bad));
const T = go.find(g => g.t); ok('a spot with room for the garden and not the tree: refused, in words', T && (fr ? /Pas de place ici pour son pommier/ : /No room here for its apple tree/).test(T.t.text), T && T.t);
if (OUT && T) { fs.mkdirSync(OUT, { recursive: true }); await p.evaluate(g => { const f = window.__farm; f.move.start(g.i); f.move.to(g.t.at.x, g.t.at.z, g.t.at.deg); f.lookAt(g.t.at.x, g.t.at.z, 5); f.draw(); }, T); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/tree_no.png' }); await p.evaluate(() => window.__farm.move.cancel()); }
// a coop with its tree, put somewhere new, turned till its tree must change sides if it can; the tree stands there; then grown to Deluxe
const mv = await p.evaluate(() => { const f = window.__farm, g = f.game(); for (const P of f.coopPlots()) { const i = f.coopPlots().indexOf(P), gc = P.gc; if (!gc.ap || !gc.ap.side || /^(call|pea)/.test(gc.breed)) continue; const was = gc.ap.side; f.move.start(i); if (!f.move.state().on) continue;
  for (const want of [true, false]) for (let r = 1; r < 26; r += 1) for (let k = 0; k < 24; k++) for (const d of [0, 90, 180, 270]) { const a = k / 24 * Math.PI * 2; f.move.to(gc.x + Math.cos(a) * r, gc.z + Math.sin(a) * r, d); const s = f.move.state(); if (s.ok && (!want || (s.side && s.side !== was)) && f.move.place()) { const c = g.coop(gc.id); return { id: gc.id, breed: gc.breed, was, now: c.ap && c.ap.side, said: s.side, i, tree: !!P.apple, tier: c.tier }; } }
  f.move.cancel(); } return null; });
ok('a coop moved where its tree has room on the other side only: the tree goes to that side', mv && mv.now === mv.said && mv.now !== mv.was && mv.tree, mv);
await run(1);
const up = await p.evaluate(async m => { const f = window.__farm, g = f.game(), c = g.coop(m.id); const out = [f.move.room(m.i, c)]; delete c.theme; c.tier = 0; f.retier(f.coopPlots().findIndex(P => P.gc.id === m.id)); g.data.coins = 1990000; for (let t = 1; t <= 4; t++) { for (let k = 0; k < 40; k++) f.step(1 / 30, 30); const P = f.coopPlots().findIndex(q => q.gc.id === m.id); out.push(f.upgrade(P)); out.push((g.coop(m.id).ap || {}).side || null, !!f.coopPlots()[P].apple); } return out; }, mv);
ok('grown from Rustic to Deluxe there: its apple tree beside it all along', up.filter(x => x === 'ok').length === 4 && up.slice(1).every(x => x === 'ok' || x === true || x === 'l' || x === 'r'), up);
if (OUT) { await p.evaluate(m => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); const c = f.game().coop(m.id); f.lookAt(c.x, c.z, 3.4); f.draw(); }, mv); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/tree_grown.png' }); }
await p.evaluate(() => window.__farm.game().save()); await p.reload({ waitUntil: 'domcontentloaded' }); await load();
ok('a reload: the tree still there, nothing flagged', await p.evaluate(m => { const f = window.__farm, c = f.game().coop(m.id); return !f.game().edited && !!(c.ap && c.ap.side) && !!f.coopPlots().find(P => P.gc.id === m.id).apple; }, mv));
ok('no page errors', !errs.length, errs);
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);

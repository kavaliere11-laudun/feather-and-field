// The bandstand (5 Dec 2026, Audrey: "This is weird playing music on its own with nothing around it", her pick "Arthur plays,
// hens listen"): ./withserver.sh node bandtest.mjs [OUT]   (LANG=fr for French)
// Never with its steps by the water (Audrey: "the stairs are literally in the water"): such a spot refused, saying why, and
// one in an older save moved to a good spot. Two places for it: where the game offers, and elsewhere. In each: "A tune,
// please" on its card; he walks there on dry ground and up to its bottom step, plays about half a minute (the notes only
// while he plays), the hens near by come to their fence, Biscuit comes and sits by the steps, then a bow, down, Biscuit
// over for his pat, and off he goes. The village band on a Sunday afternoon. Late at night, a word saying when instead. Of
// an evening he goes on his own.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/bandtest', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
const T0 = Date.UTC(2026, 11, 3, 18, 10);
await ctx.addInitScript(t0 => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); f.draw(); }, s);
const shoot = async n => { await p.waitForTimeout(300); await p.screenshot({ path: `${OUT}/band_${n}${fr ? '_fr' : ''}.png`, timeout: 90000 }).catch(e => console.log('(picture ' + n + ' skipped: ' + e.message.split('\n')[0] + ')')); };
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 240000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await run(0.5);
};
const close = () => p.evaluate(() => window.__farm.gameUI().close());
const hintT = () => p.evaluate(() => document.getElementById('hint').textContent);
const reload = async () => { await p.reload({ waitUntil: 'domcontentloaded' }); await load(); await close(); await run(1.2); };

await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=18:30`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 180000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await load();
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.data.xp = f.xpFor(25) + 5; g.data.lvSeen = 25; g.data.coins = 90000; g.data.land = Array.from({ length: 40 }, (_, i) => i); g.save(); });
await reload();
await p.evaluate(() => { const f = window.__farm; f.place('orp'); f.move.place(); }); await run(1); await close();

// the bandstand, put down where the game offers near the first coop, and Biscuit
const putBand = (x, z) => p.evaluate(([x, z]) => { const f = window.__farm, sp = f.deco.free('bandstand', x, z); if (!f.game().decorOwned('bandstand')) f.deco.buy('bandstand'); f.deco.start('bandstand'); if (sp) f.deco.to(sp.x, sp.z); return sp; }, [x, z]);
const c0 = await p.evaluate(() => { const c = window.__farm.gamePlots()[0].gc; return [c.x, c.z]; });
await putBand(c0[0] + 4, c0[1] + 4); await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(1); await close();
await p.evaluate(() => window.__farm.animal.buy('dog')); await run(0.5);
await p.evaluate(() => { const f = window.__farm, B = f.bandSpots(), sp = B && f.deco.free('kennel', B.centre[0] + 5, B.centre[1] - 3); if (sp) f.deco.to(sp.x, sp.z); }); await run(0.3);
await p.evaluate(() => { const b = document.querySelector('.gmove-go'); if (b) b.click(); }); await run(1.6);
await p.waitForFunction(() => { const d = document.getElementById('dogname'); return d && !d.hidden; }, null, { timeout: 8000 }).catch(() => {});
if (await p.evaluate(() => { const d = document.getElementById('dogname'); return d && !d.hidden; })) { await p.evaluate(() => document.getElementById('dogname-save').click()); await run(0.4); }
await close(); await run(2);

// its card: what it's for, and the button
const card = await p.evaluate(() => { const f = window.__farm; f.deco.card('bandstand'); const s = document.querySelector('.gsheet:not([hidden])'), bt = s && s.querySelector('[data-band="play"]'); return { text: s ? s.innerText : '', btn: bt ? bt.textContent : null, farmer: f.farmer() && f.farmLife().o.name }; });
ok('its card says he comes to play of an evening, with a button for a tune', card.btn && (fr ? /vient y jouer du violon le soir/.test(card.text) && /Un air, s’il vous plaît/.test(card.btn) : /comes to play the fiddle here of an evening/.test(card.text) && /A tune, please/.test(card.btn)), card);
await shoot('card');
await close();

const tune = async (name) => {
  const B = await p.evaluate(() => window.__farm.bandSpots());
  const way = await p.evaluate(() => window.__farm.bandAt(0, 0).way);
  // Biscuit near by (his kennel's this side), up and about
  await p.evaluate(() => { const f = window.__farm, B = f.bandSpots(), D = f.dog(); if (D && D.dog) { const v = B.dogVia || B.foot; D.dog.pos.set(v[0] - 0.4, 0, v[1] - 0.4); D.mealIn = 9999; D.dog.todo = []; D.dog.task = null; D.force = 'watch'; } });
  await p.evaluate(() => { const f = window.__farm; f.deco.card('bandstand'); document.querySelector('.gsheet:not([hidden]) [data-band="play"]').click(); });
  const log = []; let shot = false;
  for (let i = 0; i < 160; i++) {
    await run(0.5);
    const r = await p.evaluate(() => {
      const f = window.__farm, L = f.farmer(), FL = f.farmLife(), D = f.dog(), DL = f.decorLife(), B = f.bandSpots();
      const notes = DL && DL.notes ? DL.notes.pool.filter(q => q.life > 0).length : 0;
      return { x: L.pos.x, y: L.pos.y, z: L.pos.z, task: f.farmerTask(), fid: f.fiddling(), pose: FL.want.pose, notes, hens: f.listening().length,
        ok: f.navFree(L.pos.x, L.pos.z) || f.onBand(L.pos.x, L.pos.z) || f.bandDry(L.pos.x, L.pos.z),
        dog: D && D.dog ? { doing: D.doing, x: D.dog.pos.x, z: D.dog.pos.z, dry: f.navFree(D.dog.pos.x, D.dog.pos.z) || f.bandDry(D.dog.pos.x, D.dog.pos.z) } : null, spot: B.dog };
    });
    r.t = (i + 1) * 0.5; log.push(r);
    if (r.fid && !shot && log.filter(q => q.fid).length > 24) { await shoot(name + '_playing'); shot = true; }
    if (log.some(q => q.fid) && !r.fid && r.task !== 'band') break;
  }
  const playing = log.filter(q => q.fid), onBandTask = log.filter(q => q.task === 'band');
  const secs = playing.length * 0.5;
  ok(`${name}: he goes there and plays from its bottom step for about half a minute`, secs >= 26 && secs <= 34 && playing.every(q => q.y > 0.08 && q.y < 0.25), { secs, y: playing.length ? +playing[0].y.toFixed(3) : null, front: way.front });
  const wet = onBandTask.filter(q => !q.ok);
  ok(`${name}: his way there and back is on dry ground or up its steps`, wet.length === 0, wet.slice(0, 3).map(q => [+q.x.toFixed(2), +q.z.toFixed(2), q.t]));
  ok(`${name}: the notes float out only while he plays`, playing.filter(q => q.notes > 0).length >= playing.length * 0.6 && log.filter(q => !q.fid && q.t > 4 && q.notes > 0 && log.find(o => o.t === q.t - 3 && !o.fid)).length === 0, { while: playing.filter(q => q.notes > 0).length, of: playing.length });
  ok(`${name}: the hens near by come to their fence to listen`, Math.max(...playing.map(q => q.hens)) >= 1, { most: Math.max(...playing.map(q => q.hens)) });
  const sat = playing.filter(q => q.dog && q.dog.doing === 'listen' && Math.hypot(q.dog.x - q.spot[0], q.dog.z - q.spot[1]) < 0.3);
  ok(`${name}: Biscuit comes and sits by its steps while he plays, on dry ground`, sat.length >= 10 && log.every(q => !q.dog || q.dog.doing !== 'listen' || q.dog.dry), { sat: sat.length, spot: playing.length ? playing[playing.length - 1].spot.map(v => +v.toFixed(2)) : null });
  const after = log.filter(q => q.t > (playing.length ? playing[playing.length - 1].t : 0));
  ok(`${name}: a pat for Biscuit at the foot of its steps after, then off he goes`, after.some(q => q.pose === 'pet') && after.length && after[after.length - 1].task !== 'band', { pat: after.some(q => q.pose === 'pet'), last: after.length ? after[after.length - 1].task : null });
};

await tune('where the game offers');

// by the water: a spot with the stream or the pond just in front of its steps is refused, saying why (searched for round the
// first coop: one whose own ground is fine but whose steps would face the water)
const wet = await p.evaluate(([cx, cz]) => { const f = window.__farm; for (let dz = -12; dz <= 12; dz += 0.5) for (let dx = -12; dx <= 12; dx += 0.5) { const sp = f.deco.spot('bandstand', cx + dx, cz + dz, 45); if (sp.why === 'dec_bad_steps') return [cx + dx, cz + dz]; } return null; }, c0);
let wetSay = null;
if (wet) { wetSay = await p.evaluate(([x, z]) => { const f = window.__farm; f.deco.start('bandstand'); f.deco.to(x, z); const st = f.deco.state(); return st.text; }, wet); await p.evaluate(() => window.__farm.deco.cancel()); await run(0.5); await close(); }
ok('its steps by the water: the spot is refused, saying why', !!wet && (fr ? /Il faut un terrain dégagé devant ses marches, loin de l’eau/ : /Its steps need open ground in front, away from the water/).test(wetSay || ''), { wet, wetSay });
await shoot('water');
// an older save with it there: moved to a good spot when the farm opens
if (wet) {
  await p.evaluate(([x, z]) => { const g = window.__farm.game(), o = g.data.decor.find(q => q.id === 'bandstand'); o.x = x; o.z = z; g.save(); }, wet);
  await reload();
  const moved = await p.evaluate(() => { const f = window.__farm, o = f.game().data.decor.find(q => q.id === 'bandstand'); return { at: [o.x, o.z], ok: f.deco.spot('bandstand', o.x, o.z, 45).ok }; });
  ok('an older save with it by the water: moved to a good spot as the farm opens', moved.ok && Math.hypot(moved.at[0] - wet[0], moved.at[1] - wet[1]) > 0.1, { moved, wet });
}

// on open ground, away from the water (moved: the first spot the game offers whose steps have open ground in front)
let open = false;
for (const [dx, dz] of [[-7, -3], [-6, 5], [6, -6], [-9, 0], [0, -8], [8, 2]]) {
  await putBand(c0[0] + dx, c0[1] + dz); await run(0.3); await p.evaluate(() => window.__farm.deco.place()); await run(1); await close();
  if (await p.evaluate(() => window.__farm.bandAt(0, 0).way.front)) { open = true; break; }
}
ok('a spot on open ground found for it', open);
if (open) { await run(20); await tune('on open ground'); }

// a Sunday afternoon (Audrey: "Sunday afternoon, Arthur joins in"): the village band comes up the lane to its places by the
// steps, says hello, plays with the farmer, a bow, "See you next Sunday!", and goes; once that Sunday (saved); never on a
// Saturday, nor before 3 pm
const sat = await p.evaluate(() => { const g = window.__farm.game(); return [g.bandDue(Date.UTC(2026, 11, 5, 15, 30)), g.bandDue(Date.UTC(2026, 11, 6, 14, 50)), g.bandDue(Date.UTC(2026, 11, 6, 15, 30))]; });
ok('the band is due on a Sunday from 3 pm only', sat[0] === false && sat[1] === false && sat[2] === true, sat);
await p.evaluate(() => { window.__T = Date.UTC(2026, 11, 6, 15, 0, 30); window.__farm.setHour(15.0); });
const bl = []; let seenSay = new Set(), shotB = false;
for (let i = 0; i < 900; i++) {
  await run(0.5);
  const r = await p.evaluate(() => { const f = window.__farm, v = f.bandv(); return { ph: v.phase, pl: v.playing, say: v.say, fid: f.fiddling(), m: (v.m || []).map(q => ({ x: q.x, z: q.z, vis: q.vis, s: q.s, len: q.len, dry: !q.vis || f.navFree(q.x, q.z) || f.bandDry(q.x, q.z) })) }; });
  r.t = (i + 1) * 0.5; bl.push(r); if (r.say) seenSay.add(r.say);
  if (r.pl && r.fid && !shotB && bl.filter(q => q.pl && q.fid).length > 10) { await shoot('band_sunday'); shotB = true; }
  if (i > 20 && !r.ph) break;
}
const came = bl.some(q => q.ph === 'come' && q.m.some(m => m.vis)), placed = bl.some(q => q.m.length === 3 && q.m.every(m => Math.abs(m.s - m.len) < 0.05));
ok('a Sunday at 3: the village band comes up the lane to its places by the steps', came && placed, { came, placed });
const wetB = bl.flatMap(q => q.m.filter(m => !m.dry).map(m => [+m.x.toFixed(2), +m.z.toFixed(2), q.t]));
ok('the band keeps to dry ground and open ground', wetB.length === 0, wetB.slice(0, 3));
ok('the band plays with the farmer on his fiddle', bl.filter(q => q.pl && q.fid).length >= 40, { together: bl.filter(q => q.pl && q.fid).length });
const sayHi = fr ? /Bonjour, .+ !/ : /Afternoon, .+!/, sayBye = fr ? /À dimanche prochain !/ : /See you next Sunday!/;
ok('they say hello, and "See you next Sunday!" as they go', [...seenSay].some(t => sayHi.test(t)) && [...seenSay].some(t => sayBye.test(t)), [...seenSay]);
ok('then off they go, out of sight', !bl[bl.length - 1].ph && bl[bl.length - 1].m.every(m => !m.vis), { last: bl[bl.length - 1].ph, t: bl[bl.length - 1].t, phases: [...new Set(bl.map(q => q.ph))], m: bl[bl.length - 1].m.map(m => [+m.x.toFixed(2), +m.z.toFixed(2), +m.s.toFixed(2), m.vis]), farmer: await p.evaluate(() => { const L = window.__farm.farmer(); return [+L.pos.x.toFixed(2), +L.pos.z.toFixed(2), window.__farm.farmerTask()]; }) });
await reload();
const again = await p.evaluate(() => { const f = window.__farm; return { due: f.game().bandDue(), saved: f.game().data.band, ph: f.bandv().phase }; });
ok('once that Sunday: saved, not again after a reload', again.due === false && again.saved === '20261206' && !again.ph, again);
await p.evaluate(() => { const raw = JSON.parse(localStorage.getItem('ff3d.farm')); raw.d.band = '29991231'; localStorage.setItem('ff3d.farm', JSON.stringify(raw)); window.__T = Date.UTC(2026, 11, 7, 10, 0); sessionStorage.setItem('__T', window.__T); });      // (a Monday morning: no band due to set it again)
await p.reload({ waitUntil: 'domcontentloaded', timeout: 300000 }); await load(); await close();
const bad = await p.evaluate(() => window.__farm.game().data.band);
ok('the save check drops a band day ahead of today', bad === undefined || bad === null, bad);

// late at night: no tune, a word saying when instead
await p.evaluate(() => window.__farm.setHour(22.2)); await run(3);
const night = await p.evaluate(() => { const f = window.__farm; f.deco.card('bandstand'); document.querySelector('.gsheet:not([hidden]) [data-band="play"]').click(); return { task: f.farmerTask() }; });
await run(1);
const hint = await hintT();
ok('late at night: no tune, and a word saying when (in the morning)', night.task !== 'band' && (fr ? /C’est la nuit : demandez un air à .+ demain matin/ : /It’s night: ask .+ for a tune in the morning/).test(hint), { night, hint });

// of an evening he picks it on his own now and then (once a day): his choices tried as he makes them, from 18:30
await p.evaluate(() => { window.__T += 20 * 3600e3; window.__farm.setHour(18.5); }); await run(3);
const own = await p.evaluate(() => { const f = window.__farm, FL = f.farmLife(), h = 18.5; let n = 0;
  for (let i = 0; i < 24; i++) { FL.bandDay = null; const t = FL.next(h); if (t && t.name === 'band') { n++; FL.task = t; break; } }
  return { h, n, task: f.farmerTask() }; });
ok('of an evening he goes to play there on his own', own.n === 1 && own.task === 'band', own);
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

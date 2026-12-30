// The ducks at their house by day (30 Dec 2026, Audrey: "I never see the ducks interacting with theirs house"). ./withserver.sh node duckdecktest.mjs
// By themselves within minutes of the farm opening, and again later; Dot in at the door and looking out of it, Daisy and Rocco up on the deck; never
// through each other; all three back on the water; dusk while they're up there: all in for the night, and out in the morning.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 874, height: 402 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); let fails = 0;
const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i).slice(0, 600) : '')); if (!c) fails++; };
await p.goto(`http://localhost:${process.env.PORT || 8770}/index.html?q=0&time=14:00&ducks`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 120000 });
const r = await p.evaluate(() => { const f = window.__farm; f.pause(true); const D = f.ducks(), H = D.house, out = { visits: [], minGap: 9 }; let v = null, t = 0;
  const on = d => { const [x, z] = H.local(d.pos.x, d.pos.z); return Math.abs(x) < 0.5 && z > -0.45 && z < 0.45; };
  for (; t < 900; t += 0.5) { f.step(1 / 30, 15); if (D.plan === 'house' && !v) out.visits.push(v = { at: t, in: false, peek: 0, deck: 0, quack: 0 }); if (!v) continue;
    const [R, A, T] = D.ducks; if (T.inside && !T.root.visible) v.in = true; if (T.inside && T.root.visible) { v.peek += 0.5; if (T.act === 'quack') v.quack++; } if (on(R) && on(A)) { v.deck += 0.5; out.minGap = Math.min(out.minGap, Math.hypot(R.pos.x - A.pos.x, R.pos.z - A.pos.z)); }
    if (D.ducks.every(d => !d.task || d.task.name !== 'house')) { v.secs = t - v.at; v.wet = D.ducks.every(d => d.wet > 0.5 && d.root.visible && !d.inside); v = null; } }
  return out; });
ok('up to their house by themselves, soon after the farm opens and again later', r.visits.length >= 2 && r.visits[0].at < 120, r.visits.map(v => [v.at, v.secs]));
ok('each time Dot goes in and looks out of the door, Daisy and Rocco rest on the deck', r.visits.filter(v => v.secs).every(v => v.in && v.peek > 5 && v.deck > 12), r.visits);
ok('then all back on the water, in sight', r.visits.filter(v => v.secs).every(v => v.wet && v.secs < 200)); ok('the two on the deck never through each other', r.minGap > 0.2, r.minGap);
for (const stage of ['climbing', 'resting', 'leaving']) {
  const n = await p.evaluate(st => { const f = window.__farm, D = f.ducks(); f.setHour(14); for (let k = 0; k < 400 && D.ducks.some(d => d.inside || (d.task && /house|home|morning/.test(d.task.name))); k++) f.step(1 / 30, 15); D.ducks[0].task = D.nextLead(D.ducks[0], 14, 'house');
    const T = () => D.deckT; for (let k = 0; k < 400; k++) { f.step(1 / 30, 15); if (st === 'climbing' ? T().deck === 1 : st === 'resting' ? D.ducks[0].act === 'rest' : T().out === 1) break; }
    f.setHour(21.6); let k = 0; for (; k < 500 && !D.ducks.every(d => d.inside && d.asleep && !d.root.visible); k++) f.step(1 / 30, 15); const night = D.ducks.map(d => [d.inside, d.asleep, d.root.visible]);
    f.setHour(7.5); let m = 0; for (; m < 300 && !(D.plan === 'paddle' && D.ducks.every(d => d.root.visible && !d.inside && d.wet > 0.5)); m++) f.step(1 / 30, 15); return { in: k / 2, night, out: m / 2, plan: D.plan }; }, stage);
  ok('dusk while ' + stage + ': all in and asleep, out again in the morning', n.in < 240 && n.out < 140, n);
}
ok('no page errors', !errs.length, errs); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await b.close(); process.exit(fails ? 1 : 0);

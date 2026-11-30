// The arcade run's ten levels played perfectly, off screen (30 Nov 2026, Audrey: "from easy to difficult (but achievable)"; "Can you
// confirm all the obstacles currently in the game can be done successfully"): node arcsim.mjs [levels]. Each level's own fixed
// course (arcade.js), played by a planner that tries each take-off in turn (a tap, a hold, a swipe down, as a finger would, with
// the 80 ms wait before a hop) and keeps the one that clears the thing and picks up the most corn. Prints, per level: things met
// and cleared (all, or it fails), corn and eggs got of those there, the score, and the targets from it (FETE.arcade.levels).
import * as esbuild from 'esbuild';
import fs from 'fs';
const out = '/tmp/claude-0/arcsim.bundle.mjs';
await esbuild.build({ entryPoints: ['src/arcade.js'], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'warning',
  plugins: [{ name: 'farmer', setup(b) { b.onResolve({ filter: /farmer\.js$/ }, () => ({ path: 'farmer', namespace: 'stub' })); b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: "import * as THREE from 'three'; export class Farmer { constructor(G) { this.root = new THREE.Object3D(); this.pos = this.root.position; G.add(this.root); } ownShadow() {} update() {} }", resolveDir: process.cwd() })); } }] });
const { ArcadeRun, LEVELS, ARCADE } = await import(out + '?' + Date.now());
const THREE = await import('three');
const FPS = 30, dt = 1 / FPS;
const make = (n, onEnd) => { const S = mk0(n, onEnd), mk = S.make.bind(S); S._id = 0; S.make = (k, x) => { const T = mk(k, x); T.id = ++S._id; return T; }; return S; };
const mk0 = (n, onEnd) => new ArcadeRun({ scene: new THREE.Scene(), newBird: () => ({ root: new THREE.Object3D() }), plots: [], allBirds: [], r: () => 0.5, at: { x: 0, z: 0 }, look: {}, runner: { breed: 'x' }, level: n, onEnd });
// play a level with a list of moves [{ f, a: 'tap'|'big'|'duck', hold }] up to frame upto; returns the run
function play(n, moves, upto = 1e9) {
  let res = null; const S = make(n, r => { res = r; }), M = new Map(), seen = new Set(); for (const m of moves) M.set(m.f, m);
  const rel = new Map();
  for (let f = 0; f < upto && !res; f++) {
    const m = M.get(f);
    if (m) { if (m.a === 'tap') { S.press(); rel.set(f + 2, 1); } else if (m.a === 'big') { S.press(); rel.set(f + m.hold, 1); } else if (m.a === 'duck') { S.press(); S.down(); rel.set(f + (m.hold || 4), 1); } }
    if (rel.get(f)) S.release();
    const h0 = S.met - S.clean; S.update(dt); for (const C of S.corns) if (!seen.has(C)) { seen.add(C); if (C.egg) S._eg = (S._eg || 0) + 1; else S._cn = (S._cn || 0) + 1; }
    if (process.env.DBG && S.met - S.clean > h0) console.log('  hit at frame', f, S.things.filter(T => T.hit).map(T => T.k + '@' + T.x.toFixed(2)).join(','), 'y', S.y.toFixed(2), 'duck', S.duck.toFixed(2), 'air', S.air);
  }
  return { S, res };
}
const want = T => T.ask === 'duck' ? ['duck'] : T.ask === 'big' ? ['big'] : ['tap', 'big'];
function solve(n) {
  const moves = [], handled = new Set(); wins = [];
  for (let guard = 0; guard < 300; guard++) {
    // the run so far; the next thing not yet dealt with, and the frame it's first near
    const base = make(n, () => {}), M = new Map(); for (const m of moves) M.set(m.f, m); const rel = new Map();
    let f = 0, next = null, startF = 0; const doneSet = new Set();
    for (; f < 4000; f++) {
      const m = M.get(f); if (m) { if (m.a === 'tap') { base.press(); rel.set(f + 2, 1); } else if (m.a === 'big') { base.press(); rel.set(f + m.hold, 1); } else { base.press(); base.down(); rel.set(f + (m.hold || 4), 1); } }
      if (rel.get(f)) base.release();
      base.update(dt);
      if (base.phase === 'end') break;
      const lastF = moves.length ? moves[moves.length - 1].f : -1;
      const T = base.things.filter(T => !T.done && !T.hit && !handled.has(T.id) && T.x + T.w > ARCADE.x0 - ARCADE.w).sort((a, b) => a.x - b.x)[0];
      if (T && f > lastF + 1 && !base.air && base.pend === null && T.x - T.w - ARCADE.x0 < (base.v + (T.roll || 0)) * 0.9 + 0.5) { next = T; startF = f; break; }
    }
    if (!next) break;
    const id = next.id; handled.add(id);
    let best = null; const win = {};
    const tries = [['none', 0, 0]]; for (const a of want(next)) for (const hold of a === 'big' ? [9, 12] : a === 'duck' ? [4, 30] : [2]) for (let df = 0; df < 30; df++) tries.push([a, hold, df]);
    for (const [a, hold, df] of tries) {
      const mv = a === 'none' ? moves : [...moves, { f: startF + df, a, hold }];
      // play on until this thing is behind her (or hit), and a little more for the corn about it
      const S = make(n, () => {}), MM = new Map(); for (const m of mv) MM.set(m.f, m); const RR = new Map(); let th = null, endF = null;
      for (let g = 0; g < 4000; g++) {
        const m = MM.get(g); if (m) { if (m.a === 'tap') { S.press(); RR.set(g + 2, 1); } else if (m.a === 'big') { S.press(); RR.set(g + m.hold, 1); } else { S.press(); S.down(); RR.set(g + (m.hold || 4), 1); } }
        if (RR.get(g)) S.release();
        S.update(dt);
        if (!th) th = S.things.find(T => T.id === id);
        if (th && (th.hit || th.done) && endF === null) endF = g;
        if (endF !== null && (g > endF + 3 && !S.air && S.duck <= 0)) break;
        if (S.phase === 'end') break;
      }
      if (!th || th.hit) continue;
      if (a !== 'none') { const key = a + hold; win[key] = (win[key] || 0) + 1; }
      const sc = S.corn + S.eggs * 25 - (S.met - S.clean) * 100;
      if (!best || sc > best.sc) best = { sc, m: a === 'none' ? null : { f: startF + df, a, hold } };
    }
    if (!best) { console.log(`  level ${n}: no way over thing ${next.k} at frame ${startF}`, JSON.stringify({ v: base.v.toFixed(2), y: base.y.toFixed(2), duck: base.duck.toFixed(2), bump: base.bump, things: base.things.filter(T => T.x > -2.2).map(T => T.k + '@' + T.x.toFixed(2) + (T.done ? 'd' : T.hit ? 'H' : '')), moves: moves.slice(-3) })); continue; }
    if (best.m) moves.push(best.m);
    wins.push({ k: next.k, w: Math.max(0, ...Object.values(win)), none: !best.m });
  }
  return moves;
}
let wins = [];
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const rows = [];
for (const n of only) {
  const t0 = Date.now(), moves = solve(n), { S, res } = play(n, moves);
  const cn = S._cn || 0, eg = S._eg || 0;      // (what was on the course in all)
  if (process.env.DBG) { const { S: S2 } = play(n, moves); console.log(moves.map(m => m.f + m.a[0] + (m.hold || '')).join(' ')); }
  const L = LEVELS[n - 1], r = res || { clean: S.clean, met: S.met, corn: S.corn, eggs: S.eggs, score: S.score() };
  const ws = wins.filter(w => !w.none).map(w => w.w).sort((a, b) => a - b), byk = {}; for (const w of wins) if (!w.none) byk[w.k] = Math.min(byk[w.k] ?? 99, w.w);
  rows.push({ n, win: { min: ws[0], med: ws[ws.length >> 1], byk }, secs: L.secs, met: r.met, clean: r.clean, corn: r.corn, cornThere: cn, eggs: r.eggs, eggsThere: eg, score: r.score, max: r.met * 10 + cn + eg * 25, s: ((Date.now() - t0) / 1000).toFixed(1) });
  console.log(JSON.stringify(rows[rows.length - 1]));
  fs.writeFileSync(`/tmp/claude-0/arcmoves_${n}.json`, JSON.stringify(moves));
}
fs.writeFileSync('/tmp/claude-0/arcsim.json', JSON.stringify(rows, null, 1));

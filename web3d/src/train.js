// The hen race's training ground (29 Nov 2026, Audrey: "make it harder. Chickens needs to train to be good at it … We can
// create a training playground with them having to go around a circuit and the gamer has to play the chicken to jump";
// her choices: "On the show field", "Tap as she reaches one", "3 laps a day each", "Friendly to race, love helps"): on the
// show field, in front of the white tent where the race is run, an oval circuit chalked on the grass, little cones at its
// ends, a start line with a flag, and four hurdles on its straights: a straw bale, a little white fence, a tyre standing up
// to jump through and a puddle; the farmer in the middle with his stopwatch. Her hen trots round; as she comes up to each
// hurdle a ring closes round it (main.js draws it from cue): a tap while it's green and she jumps clean, high, a flap of
// joy; too early or too late and she scrambles over (never hurt: a kind game). Her laps for today, then main.js has her
// clean jumps (onEnd); game.js trainDone keeps them as her race fitness. Nothing here is saved.
// (30 Nov 2026, Audrey: "When I train the chicken jumps even when I don't tap this is not ok"; her choice "Runs round it, no ⚡":
// no tap, no jump: she slows, steps out round the end of the hurdle and back onto the line, and it counts for nothing; and "if the
// player decides to skip it the chicken doesn't get the experience": Skip ends it with nothing counted, her laps kept for later)
import * as THREE from 'three';
import { ShowGround } from './showground.js';
import { Farmer } from './farmer.js';
import { easyGreen } from './easy.js';

export const TRAIN = { cx: -0.3, cz: 4.05, a: 2.45, b: 1.0, tilt: 0.42, speed: 0.62, ready: 1.6, cue: 1.3, green: [0.7, 1.08], after: 2.2,
  hurdles: [{ k: 'bale', u: 0.19 }, { k: 'fence', u: 0.31 }, { k: 'tyre', u: 0.69 }, { k: 'puddle', u: 0.81 }] };
// (29 Nov 2026, Audrey: "the training ground should also be in the farm somewhere, and the farmer can click on it and choose
// which chicken to train"; her choices "Put it where you like, free", "Right there on the farm"): the same circuit, a little
// smaller, as a decoration on her land (main.js: 'training_ground', its course drawn with trainCourse in its own frame, its
// front towards +z); the hurdles further apart on its straights, so each ring has its own moment
// (18 Dec 2026, Audrey, her picture of level 5: "the chicken now starts before the pond and jumps the pond itself that’s confusing.
// Increase the size of the loop if you cannot fit everything in": the oval longer (a 1.65 → 2.05, the lap 7.8 → 9.3 m), every
// obstacle still the same distance from the start line as on the old oval (base: where the levels were laid out, uOn), so the
// extra 1.5 m is a clear run-up before the line: she lines up on it with nothing between her and the line, the first ring
// with its full time)
const FARM_BASE = { cx: 0, cz: 0, a: 1.65, b: 0.75, tilt: 0.35 };
export const FARM_TRAIN = { cx: 0, cz: 0, a: 2.05, b: 0.75, tilt: 0.35, base: FARM_BASE,      // (a=1.9, b=0.85 till the QA of 29 Nov 2026: at level 4 it had no room on the land)
  hurdles: [{ k: 'bale', u: 0.16 }, { k: 'fence', u: 0.34 }, { k: 'tyre', u: 0.66 }, { k: 'puddle', u: 0.84 }] };
const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// an obstacle's place round a circuit's lap: u as laid out (on its base oval, if it has one), the same distance from the start line
const uOn = (S, u) => S.base ? track(S).uAt(track(S.base).sOf(u)) : u;
// a circuit (spec: its middle, its half-lengths, its turn): at(u), a point of it (u: 0 to 1 round it, the start line at 0):
// where, and the way she faces (n: its outward normal); its length, and u for a distance along it (an even pace on the
// straights and round the ends)
const TRACKS = new Map();
export function track(T) {
  if (TRACKS.has(T)) return TRACKS.get(T);
  const at = u => { const a = u * Math.PI * 2, c = Math.cos(T.tilt), s = Math.sin(T.tilt), X = T.a * Math.cos(a), Z = T.b * Math.sin(a), dX = -T.a * Math.sin(a), dZ = T.b * Math.cos(a), nX = Math.cos(a) / T.a, nZ = Math.sin(a) / T.b, nl = Math.hypot(nX, nZ);
    return { x: T.cx + X * c - Z * s, z: T.cz + X * s + Z * c, yaw: Math.atan2(dX * c - dZ * s, dX * s + dZ * c), n: [(nX * c - nZ * s) / nl, (nX * s + nZ * c) / nl] }; };
  const LUT = (() => { const n = 400, d = [0]; let p = at(0); for (let i = 1; i <= n; i++) { const q = at(i / n); d.push(d[i - 1] + Math.hypot(q.x - p.x, q.z - p.z)); p = q; } return d; })();
  const LEN = LUT[LUT.length - 1];
  const uAt = s => { s = ((s % LEN) + LEN) % LEN; let lo = 0, hi = LUT.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (LUT[m] < s) lo = m; else hi = m; } return (lo + (s - LUT[lo]) / Math.max(1e-6, LUT[hi] - LUT[lo])) / (LUT.length - 1); };
  const sOf = u => { const i = u * (LUT.length - 1), k = Math.floor(i); return LUT[k] + (LUT[Math.min(LUT.length - 1, k + 1)] - LUT[k]) * (i - k); };
  const K = { at, LEN, uAt, sOf }; TRACKS.set(T, K); return K;
}
// the circuit on the grass (in the tent's own frame, or the training ground's on the farm): chalk dashes round the oval, cones at its ends, the start line and
// its flag, the four hurdles across the way on the straights
export const TRODDEN = new Set();      // (each circuit's trodden lane under snow: main.js tickSnow)
export function trainCourse(g, grade, S = TRAIN) {
const { at, sOf } = track(S), out = {};
  const mats = {}, M = c => { if (!mats[c]) { mats[c] = new THREE.MeshLambertMaterial({ color: c }); mats[c].userData.snowMax = 0.3; if (grade) grade(mats[c]); } return mats[c]; };      // (snowMax: only a dusting of snow on it, 1 Dec 2026)
  // under snow (1 Dec 2026, Audrey: "The field and the obstacle race are too invisible under the snow"): the lane trodden through it, a
  // band of darker trampled snow and earth under the chalk round the oval, seen only while snow lies (main.js tickSnow: TRODDEN)
  { const N = 96, pos = [], idx = []; for (let i = 0; i <= N; i++) { const p = at(i / N); for (const off of [-0.34, 0.34]) pos.push(p.x + p.n[0] * off, 0.004, p.z + p.n[1] * off); if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const tm = new THREE.MeshLambertMaterial({ color: '#8d7a62', transparent: true, opacity: 0, depthWrite: false }); tm.userData.noSnow = true; if (grade) grade(tm);
    const band = new THREE.Mesh(geo, tm); band.visible = false; band.receiveShadow = true; band.renderOrder = 1; g.add(band); TRODDEN.add(band); }
  const add = (geo, c, x, y, z, ry = 0, shadow = true) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
  for (let i = 0; i < 64; i++) { if (i % 2) continue; const p = at((i + 0.5) / 64); for (const off of [-0.27, 0.27]) add(new THREE.BoxGeometry(0.035, 0.008, 0.16), '#f6f3ea', p.x + p.n[0] * off, 0.006, p.z + p.n[1] * off, p.yaw, false); }
  for (const u of [0.25, 0.75]) { const p = at(u + 0.25), x = p.x + p.n[0] * 0.45, z = p.z + p.n[1] * 0.45; add(new THREE.ConeGeometry(0.07, 0.2, 12), '#f08a3a', x, 0.1, z); add(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 12), '#f7f3ea', x, 0.12, z); }
  { const p = at(0); add(new THREE.BoxGeometry(0.6, 0.009, 0.045), '#f6f3ea', p.x, 0.007, p.z, p.yaw + Math.PI / 2, false);      // (the start line across the way, and its flag on a pole outside it)
    const x = p.x + p.n[0] * 0.38, z = p.z + p.n[1] * 0.38; add(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 8), '#f4f0e6', x, 0.35, z);
    const fl = add(new THREE.BoxGeometry(0.2, 0.13, 0.008), '#d9473a', x + 0.1, 0.62, z); fl.rotation.y = 0.3; out.flag = fl; }
  out.hurdles = S.hurdles.map(H0 => {
    const H = { ...H0, u: uOn(S, H0.u) }, p = at(H.u), grp = new THREE.Group(); grp.position.set(p.x, 0, p.z); grp.rotation.y = p.yaw; g.add(grp);
    const put = (geo, c, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m; };
    if (H.k === 'bale') { put(new THREE.BoxGeometry(0.5, 0.17, 0.2), '#d8b55f', 0, 0.085, 0); for (const x of [-0.13, 0.13]) put(new THREE.BoxGeometry(0.012, 0.175, 0.205), '#b0843e', x, 0.085, 0);
      for (let i = 0; i < 7; i++) put(new THREE.BoxGeometry(0.06, 0.006, 0.012), '#f0d27a', -0.2 + i * 0.065, 0.172, -0.06 + (i % 3) * 0.05, 0, i * 0.5); }
    else if (H.k === 'fence') { for (const x of [-0.25, 0.25]) put(new THREE.BoxGeometry(0.035, 0.24, 0.035), '#f4f0e6', x, 0.12, 0); for (const y of [0.09, 0.18]) put(new THREE.BoxGeometry(0.52, 0.03, 0.02), '#f4f0e6', 0, y, 0);
      for (let i = 0; i < 5; i++) put(new THREE.BoxGeometry(0.03, 0.2, 0.012), '#f4f0e6', -0.18 + i * 0.09, 0.1, 0.012); }
    else if (H.k === 'tyre') { put(new THREE.TorusGeometry(0.16, 0.055, 10, 24), '#3b3b3e', 0, 0.22, 0);      // (across the way: she jumps through it) for (const x of [-0.23, 0.23]) put(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8), '#9b7348', x, 0.2, 0);
      put(new THREE.BoxGeometry(0.48, 0.025, 0.025), '#9b7348', 0, 0.39, 0); for (const x of [-0.1, 0.1]) put(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), '#cdbb98', x, 0.36, 0); }
    else { const pud = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshStandardMaterial({ color: '#7fb7d6', roughness: 0.15, metalness: 0.05 })); pud.material.userData.noSnow = true; if (grade) grade(pud.material);
      pud.rotation.x = -Math.PI / 2; pud.scale.set(1, 0.62, 1); pud.position.y = 0.008; pud.receiveShadow = true; grp.add(pud);
      const mud = new THREE.Mesh(new THREE.RingGeometry(0.29, 0.34, 28), M('#8a6a48')); mud.rotation.x = -Math.PI / 2; mud.scale.set(1, 0.64, 1); mud.position.y = 0.006; grp.add(mud); }
    return { ...H, s: sOf(H.u), at: [p.x, p.z], grp, h: H.k === 'puddle' ? 0.12 : H.k === 'tyre' ? 0.26 : 0.22 };
  });
  return out;
}

// ---- more runs (30 Nov 2026, Audrey: "we need different training runs as this is a very entertaining part of the game … different
// levels of difficulty … it needs to be fun and entertaining"; her picks: the cone slalom, the stepping stones, the agility course,
// "Opened by her ⚡, pay more"): each its own things on the same oval, put down over it for her run (the hurdles hidden meanwhile)
// and taken away after. Stations: where on the lap (u), what (k), each a moment to tap.
export const RUNS = {
  hurdles: { level: 0, need: 0, gain: 2, speed: 0.62, green: [0.7, 1.08] },
  slalom: { level: 1, need: 40, gain: 3, speed: 0.62, green: [0.55, 1.1], st: [0.13, 0.25, 0.37, 0.63, 0.75, 0.87].map(u => ({ k: 'cone', u })) },
  stones: { level: 1, need: 40, gain: 3, speed: 0.56, green: [0.74, 1.06], streams: [0.25, 0.75], st: null },
  agility: { level: 2, need: 80, gain: 4, speed: 0.7, green: [0.76, 1.05], st: [{ k: 'jump', u: 0.13 }, { k: 'tunnel', u: 0.33 }, { k: 'seesaw', u: 0.62 }, { k: 'poles', u: 0.84 }] },
};
const MODE = { bale: 'jump', fence: 'jump', tyre: 'jump', puddle: 'jump', jump: 'jump', stone: 'hop', cone: 'side', tunnel: 'hold', seesaw: 'tip', poles: 'weave' };
// layout (4 Dec 2026, Audrey: "The obstacle course should vary per level, I just did 1 and 2 and it's the exact same just a slight
// faster"): a level's own mix of things round the oval ([{ k, u }], k a cone, jump, tunnel, seesaw, poles, or a stream with its three
// stones), in place of its run's usual ones
export function runCourse(g, grade, S, kind, layout) {
  const R = RUNS[kind], { at, sOf, uAt } = track(S), grp = new THREE.Group(); g.add(grp);
  const mats = {}, M = (c, std) => { const k = c + (std ? 's' : ''); if (!mats[k]) { mats[k] = std ? new THREE.MeshStandardMaterial({ color: c, roughness: 0.15, metalness: 0.05 }) : new THREE.MeshLambertMaterial({ color: c }); mats[k].userData.snowMax = std ? 0 : 0.3; if (grade) grade(mats[k]); } return mats[k]; };
  const piece = (H) => { const p = at(H.u), q = new THREE.Group(); q.position.set(p.x, 0, p.z); q.rotation.y = p.yaw; grp.add(q); return q; };
  const put = (q, geo, c, x, y, z, rx = 0, ry = 0, rz = 0, shadow = true) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = shadow; m.receiveShadow = true; q.add(m); return m; };
  if (layout) layout = layout.map(H => ({ ...H, u: uOn(S, H.u) }));      // (as laid out, on the base oval: uOn)
  let st = layout ? [] : (R.st || []).map(H => ({ ...H, u: uOn(S, H.u) }));
  const streams = layout ? layout.filter(H => H.k === 'stream').map(H => H.u) : kind === 'stones' ? R.streams.map(u => uOn(S, u)) : [];
  if (streams.length) {      // (a little stream across the way, three stones over it, each a hop)
    if (!layout) st = [];
    for (const u0 of streams) {
      const s0 = sOf(u0), q = piece({ u: u0 });
      const w = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.95), M('#6fb0d8', true)); w.rotation.x = -Math.PI / 2; w.position.y = 0.01; w.receiveShadow = true; q.add(w);
      for (const z of [-0.5, 0.5]) put(q, new THREE.BoxGeometry(0.78, 0.025, 0.07), '#8a6a48', 0, 0.012, z, 0, 0, 0, false);      // (its muddy banks)
      for (const [x, z] of [[-0.34, -0.36], [-0.33, 0.3], [0.33, -0.3], [0.34, 0.34], [-0.36, 0.05], [0.34, 0.02]]) for (let k = 0; k < 3; k++) put(q, new THREE.CylinderGeometry(0.008, 0.01, 0.2 + k * 0.05, 5), '#4f8a3a', x + k * 0.03, 0.1 + k * 0.025, z + (k - 1) * 0.03, 0.1 * (k - 1), 0, 0.15 * (k - 1));      // (reeds at its ends)
      for (const [x, z] of [[-0.2, -0.22], [0.19, 0.24]]) { const lp = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), M('#5b9a45')); lp.rotation.x = -Math.PI / 2; lp.position.set(x, 0.014, z); q.add(lp); }      // (lily pads)
      for (const dz of [-0.3, 0, 0.3]) { const u = uAt(s0 + dz); st.push({ k: 'stone', u }); const p = at(u), sq = new THREE.Group(); sq.position.set(p.x, 0, p.z); sq.rotation.y = p.yaw; grp.add(sq);
        put(sq, new THREE.CylinderGeometry(0.085, 0.1, 0.05, 12), '#9c9a92', 0, 0.025, 0); put(sq, new THREE.CylinderGeometry(0.06, 0.08, 0.02, 10), '#b3b1a8', 0.01, 0.055, -0.01); }
    }
  }
  if (layout) st = [...st, ...layout.filter(H => H.k !== 'stream').map(H => ({ ...H }))].sort((a, b) => a.u - b.u);      // (in their order round the lap)
  const out = { group: grp, stations: st.map(H => ({ ...H, s: sOf(H.u), at: (({ x, z }) => [x, z])(at(H.u)) })) };
  for (const H of out.stations) {
    if (H.k === 'stone') { H.h = 0.06; continue; }
    const q = H.grp = piece(H);
    if (H.k === 'cone') {      // (an orange cone with white bands, on its square foot)
      put(q, new THREE.BoxGeometry(0.18, 0.018, 0.18), '#e8742c', 0, 0.009, 0); put(q, new THREE.ConeGeometry(0.075, 0.33, 16), '#f08a3a', 0, 0.18, 0);
      for (const [y, r] of [[0.12, 0.058], [0.21, 0.04]]) put(q, new THREE.CylinderGeometry(r, r + 0.007, 0.03, 16), '#f6f3ea', 0, y, 0);
      H.h = 0.33;
    } else if (H.k === 'jump') {      // (two striped wings and a yellow bar)
      for (const x of [-0.26, 0.26]) { for (let i = 0; i < 4; i++) put(q, new THREE.CylinderGeometry(0.018, 0.018, 0.08, 8), i % 2 ? '#f6f3ea' : '#3a78c9', x, 0.04 + i * 0.08, 0); put(q, new THREE.BoxGeometry(0.1, 0.012, 0.1), '#3a78c9', x, 0.006, 0); }
      put(q, new THREE.CylinderGeometry(0.014, 0.014, 0.52, 8), '#f2c230', 0, 0.2, 0, 0, 0, Math.PI / 2); H.h = 0.2;
    } else if (H.k === 'tunnel') {      // (a purple fabric tunnel along the way, its hoops showing)
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.7, 20, 1, true), M('#7a4fc4')); t.material.side = THREE.DoubleSide; t.rotation.x = Math.PI / 2; t.position.y = 0.15; t.castShadow = true; q.add(t);
      for (let i = 0; i < 5; i++) put(q, new THREE.TorusGeometry(0.172, 0.009, 6, 24), '#5a3698', 0, 0.15, -0.33 + i * 0.165);
      put(q, new THREE.BoxGeometry(0.36, 0.01, 0.7), '#5a3698', 0, 0.004, 0, 0, 0, 0, false); H.h = 0; H.len = 0.7;
    } else if (H.k === 'seesaw') {      // (a yellow plank with blue ends on a red pivot, tipping as she crosses its middle)
      put(q, new THREE.CylinderGeometry(0.07, 0.07, 0.14, 3), '#d9473a', 0, 0.07, 0, 0, 0, Math.PI / 2);
      const pl = new THREE.Group(); pl.position.y = 0.13; q.add(pl); H.plank = pl;
      put(pl, new THREE.BoxGeometry(0.16, 0.022, 1.0), '#f2c230', 0, 0, 0); for (const z of [-0.43, 0.43]) put(pl, new THREE.BoxGeometry(0.162, 0.024, 0.14), '#3a78c9', 0, 0, z);
      pl.rotation.x = -0.24; H.h = 0.13; H.len = 1.0;
    } else if (H.k === 'poles') {      // (five red and white weave poles along the way)
      put(q, new THREE.BoxGeometry(0.04, 0.012, 0.86), '#f6f3ea', 0, 0.006, 0);
      for (let i = 0; i < 5; i++) { const z = -0.36 + i * 0.18; put(q, new THREE.CylinderGeometry(0.013, 0.013, 0.34, 8), i % 2 ? '#d9473a' : '#f6f3ea', 0, 0.17, z); put(q, new THREE.SphereGeometry(0.018, 8, 6), '#d9473a', 0, 0.345, z); }
      H.h = 0.34; H.len = 0.86;
    }
  }
  return out;
}

export class TrainRun {
  // ctx: { scene, grade, newBird(plot, breed, kind, colour, pos, yaw, r), plots, allBirds, r, at: { x, z }, look, runner:
  //   { breed, kind, colour }, run ('hurdles', 'slalom', 'stones', 'agility'), laps, title, sub, say(key), hearts(world),
  //   onEnd({ clean, scrambled, missed, jumps } or { skipped }); ground: { group, course, run } on the farm }
  // Each obstacle has its way (MODE): jump (a ring: tap on the green, no tap: round it), hop (a stone: tap on the green, no tap: a
  // splash, she wades), side (a cone: tap the ring on the side she's to pass; the other side or none: the cone wobbles), hold (the
  // tunnel: tap on the green and keep holding till she's through; let go early: scrambled; none: round it), tip (the seesaw: she
  // walks up it, tap on the green as she's at the top and it tips down gently; off the green or none: it tips with a bump), weave
  // (the poles: tap-tap-tap-tap as she goes through, one tap a pole; fewer: she runs out beside them)
  constructor(ctx) {
    this.ctx = ctx; const r = this.r = ctx.r || Math.random;
    const S = this.S = ctx.ground ? FARM_TRAIN : TRAIN, K = this.K = track(S);
    const kind = this.kind = RUNS[ctx.run] ? ctx.run : 'hurdles', RUN = this.RUN = RUNS[kind];
    const G = this.G = ctx.ground ? { group: ctx.ground.group, world: (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(ctx.ground.group.matrixWorld), farm: true }
      : new ShowGround(ctx.scene, { x: ctx.at.x, z: ctx.at.z, deg: 45, grade: ctx.grade });
    if (!G.farm) G.sign(ctx.title, ctx.sub);
    this.plot = { kind: 'lineup', frame: G.group, birds: [], centre: G.world(S.cx, 0, S.cz) };
    { const C = ctx.ground ? ctx.ground.course : trainCourse(G.group, ctx.grade, S); this.flag = C.flag; this.hurdles = C.hurdles;
      let st = C.hurdles;
      if (kind !== 'hurdles') { const Rn = ctx.ground ? ctx.ground.run : runCourse(G.group, ctx.grade, S, kind, ctx.layout); for (const H of C.hurdles) if (H.grp) H.grp.visible = false; this.own = ctx.ground ? null : Rn; st = Rn.stations; }
      this.st = st.map(H => Object.assign(H, { mode: MODE[H.k] || 'jump' })); }
    this.st.filter(H => H.mode === 'side').forEach((H, i) => { H.side = i % 2 ? -1 : 1; });      // (round the cones turn about: out, in, out…)
    const p0 = K.at(0.02), R = ctx.runner;
    this.hen = ctx.newBird(this.plot, R.breed, R.kind || 'hen', R.colour || null, [p0.x, 0, p0.z], p0.yaw, r);
    this.hen.stay = true; this.hen.shadowY = 0.015; this.plot.birds.push(this.hen);
    this.hen.drive = (b, dt) => this.step(dt);
    ctx.plots.push(this.plot); ctx.allBirds.push(...this.plot.birds);
    this.farmer = new Farmer(G.group, ctx.look, ctx.grade, r); this.farmer.ownShadow();
    if (G.farm) {      // (on the farm: outside the oval on its far side as you look at it, turning to watch her go round. 6 Dec 2026, Audrey: "Look the farmer is on the way": in the middle of the oval he stood between you and her, and her rings, on the far side)
      let spot = null;
      if (ctx.eyeDir) {
        const g = G.group; g.updateMatrixWorld(true);
        const c = g.localToWorld(new THREE.Vector3(S.cx, 0, S.cz)), e = g.worldToLocal(c.clone().add(new THREE.Vector3(ctx.eyeDir[0], 0, ctx.eyeDir[1]))), ex = e.x - S.cx, ez = e.z - S.cz;
        const el = Math.hypot(ex, ez) || 1, away = p => -(p.n[0] * ex + p.n[1] * ez) / el;
        // (by the oval's far end from the start line, out of the way at the side of the picture, turned a little away from you;
        // the ground's sign, cones and bench stand behind its far side. That end facing you (the view turned round): the side
        // of the oval facing away from you, clear of them)
        const props = (x, z) => z < -0.8 && x > -1.85 && x < 2.15, out = (p, d) => [p.x + p.n[0] * d, p.z + p.n[1] * d];
        let best = -1e9;
        for (let u = 0.42; u <= 0.581; u += 0.02) { const p = K.at(u), q = out(p, 0.62); if (props(q[0], q[1])) continue; const sc = away(p); if (sc > best) { best = sc; spot = p; } }
        if (best < -0.3) { best = -1e9; for (let i = 0; i < 72; i++) { const p = K.at(i / 72), q = out(p, 0.62); if (props(q[0], q[1])) continue; const sc = away(p); if (sc > best) { best = sc; spot = p; } } }
      }
      if (spot) { this.farmer.pos.set(spot.x + spot.n[0] * 0.62, 0, spot.z + spot.n[1] * 0.62); this.farmer.root.rotation.y = Math.atan2(S.cx - this.farmer.pos.x, S.cz - this.farmer.pos.z); }
      else { this.farmer.pos.set(S.cx, 0, S.cz); this.farmer.root.rotation.y = 1.2; }
    }
    else { const p = K.at(0.02); this.farmer.pos.set(p.x + p.n[0] * 0.8, 0, p.z + p.n[1] * 0.8); this.farmer.root.rotation.y = -1.2; }      // (by the start line, outside the oval: clear of every hurdle)
    this.laps = Math.max(1, Math.min(6, ctx.laps || 1));
    // (6 Dec 2026, Audrey: "When it starts there is no time to tap for the first obstacle": on the farm's smaller oval the first
    // one came within the ring's time at "Go!", already green. She lines up behind the start line now, far enough back that the
    // ring comes up a moment after she sets off and grows the whole way)
    let s0 = this.st[0] ? Math.min(K.sOf(0.02), this.st[0].s - this.leadOf(this.st[0]) - (TRAIN.cue + 0.7) * this.speed) : K.sOf(0.02);
    // (17 Dec 2026, Audrey, her picture of level 5: "For this one the starting position of the hen is in the water": pulled back for
    // the first ring's time, her start could land in a stream near the end of the lap, or on its last cone or hurdle. Now she lines up
    // before it, on the grass, and as she sets off she takes whatever lies between her and the start line by herself (this.warm: no
    // tap, nothing counted: hops over the stones, a jump, round a cone, through the poles or the tunnel, over the seesaw), then the
    // run as before, the first ring with its full time)
    { const end = this.st.map(H => ({ H, c: H.s - K.LEN })), half = H => H.k === 'stone' ? 0.55 : /^(hold|weave|tip)$/.test(H.mode) ? (H.len || 0.8) / 2 + 0.15 : 0.25;
      for (let pass = 0; pass < 6; pass++) {
        const hit = end.find(o => Math.abs(s0 - o.c) < half(o.H)); if (!hit) break;
        s0 = hit.H.k === 'stone' ? Math.min(...end.filter(o => o.H.k === 'stone' && Math.abs(o.c - hit.c) < 0.65).map(o => o.c)) - 0.5 : hit.c - half(hit.H) - 0.05;
      }
      this.warm = end.filter(o => o.c > s0 && o.c < 0).sort((a, b) => a.c - b.c); }
    { const q = K.at(K.uAt(s0)); this.hen.root.position.set(q.x, 0, q.z); this.hen.root.rotation.y = q.yaw; }
    this.s = s0; this.s0 = s0; this.t = 0; this.phase = 'ready'; this.jumps = []; this.next = 0; this.lap = 0; this.cue = null; this.air = null; this.round = null; this.off = 0;
    this.fx = null; this.wade = 0; this.drops = []; this.held = false; this.said = {}; this.done = false;
    this.update(0);
  }
  get speed() { return this.ctx.speed || this.RUN.speed; }      // (its level's: 3 Dec 2026)
  leadOf(H) { return H.mode === 'hop' ? 0.12 : H.mode === 'side' ? 0.3 : H.mode === 'hold' ? (H.len || 0.7) / 2 + 0.08 : H.mode === 'tip' ? 0 : H.mode === 'weave' ? (H.len || 0.86) / 2 + 0.1 : 0.2; }
  get green() { const g = easyGreen(this.ctx.green || this.RUN.green), t = this.worn ? 1.4 : this.ctx.tired || 0; return t ? [g[0] + 0.12 * t, g[1] - 0.04 * t] : g; }      // (Easier timing: the green moment wider, easy.js)      // (tired: the green moment shorter, 3 Dec 2026; worn out, shorter still)
  // her own steps (main.js Bird, its drive): round the circuit at an even trot, over each obstacle in its way
  step(dt) {
    const b = this.hen, o = { walking: false, peck: 0, kick: 0, sit: 0, ruffle: 0, flap: 0, leg: 0 };
    const F = this.fx, R = this.round, slow = (R && this.s < R.sC + 0.3) || this.wade > 0 ? 0.5 : F && F.slow ? F.slow : 1;
    if (this.phase === 'run') this.s += this.speed * slow * dt;
    const u = this.K.uAt(this.s), p = this.K.at(u); let y = 0.015, turn = 0, want = 0, slew = 0.75;
    if (this.air) { const k = (this.s - this.air.s0) / this.air.len; if (k >= 1) this.air = null; else { y += Math.sin(Math.PI * k) * this.air.h + (this.air.land || 0) * Math.min(1, k * 1.4); o.flap = this.air.h > 0.1 ? 1 : 0.4; } }
    if (R) want = this.s < R.sC + 0.3 ? 0.42 : 0;
    if (F) {
      const z = this.s - F.sC;      // (where she is along the obstacle: 0 at its middle)
      if (F.mode === 'side') { const k = (z + 0.42) / 0.84; want = k > 0 && k < 1 ? F.go * 0.24 * Math.sin(Math.PI * k) : 0; slew = 2.2; }
      else if (F.mode === 'weave') { const k = (z + F.len / 2) / F.len; if (k > 0 && k < 1) { const can = F.n / 4 >= k - 0.1; want = can ? 0.085 * Math.cos(Math.PI * (k - 0.08) / 0.2093) : 0.13; slew = 3; } }      // (round each pole in turn, a tap a pole; short of taps: out beside them)
      else if (F.mode === 'tip' && F.plank && Math.abs(z) < F.len / 2 + 0.02) y = Math.max(0.015, 0.143 - z * Math.sin(F.plank.rotation.x));      // (on the plank: its height under her)
      else if (F.mode === 'hold' && F.inside && Math.abs(z) < F.len / 2) y = 0.012;
      if (F.mode === 'hold' && F.inside) b.root.visible = Math.abs(z) > F.len / 2 - 0.06;      // (out of sight in the tunnel)
    } else if (!b.root.visible) b.root.visible = true;
    if (this.wade > 0) { y = 0.0; o.flap = 0.2; }
    this.off = want > this.off ? Math.min(want, this.off + slew * dt) : Math.max(want, this.off - slew * dt);
    if (dt > 0) turn = Math.atan2(this.off - (this.offWas ?? this.off), Math.max(1e-4, this.speed * slow * dt)) * 0.8; this.offWas = this.off;
    if (R && !want && this.off <= 0) this.round = null;
    b.root.position.set(p.x + p.n[0] * this.off, y, p.z + p.n[1] * this.off); b.root.rotation.y = p.yaw - turn;
    o.walking = this.phase === 'run' && !this.air; o.v = this.phase === 'run' ? this.speed * slow : 0;      // (o.v: her steps quicken with her speed)
    return o;
  }
  // a tap on the screen (main.js, as the finger comes down; for a cone, which side of it: +1 out, -1 in): her move, if there's
  // one up; none else. release(): the finger up (the tunnel)
  press(side) {
    const c = this.cue; this.held = true; if (!c) return false;
    if (c.mode === 'weave') { if (c.on || c.k >= 0.6) { c.n++; c.tapped = true; return true; } return false; }
    if (c.tapped) return false;
    c.tapped = true; c.clean = c.k >= this.green[0] && c.k <= this.green[1];
    if (c.clean && this.worn && (this.ctx.r || Math.random)() < 0.45) c.clean = false;      // (worn out: clumsy, a good tap and still a scramble now and then: 7 Dec 2026)
    if (c.mode === 'side') { c.go = side || c.side; c.clean = c.go === c.side; }
    if (c.mode === 'hold') c.hold = c.clean;
    return true;
  }
  tap(side) { return this.press(side); }
  release() { this.held = false; const F = this.fx; if (F && F.mode === 'hold' && F.inside && F.hold) F.let = true; }
  update(dt) {
    if (this.done) return;
    this.t += dt;
    const T = TRAIN, ctx = this.ctx, say = k => { if (k && !this.said[k]) { this.said[k] = true; if (ctx.say) ctx.say(k); } };
    let fw = { pose: 'hips', face: 'happy', props: {} };
    if (this.phase === 'ready') { if (this.t > 0.2) say('ready'); if (this.t >= T.ready) { this.phase = 'run'; say('go'); } }
    else if (this.phase === 'run') {
      // her energy as she goes (7 Dec 2026): ctx.energy at the start, ctx.cost the whole run's; gone before the end: worn out, clumsy
      if (typeof ctx.energy === 'number' && ctx.cost) { const k = Math.max(0, Math.min(1, (this.s - this.s0) / (this.laps * this.K.LEN))), e = Math.max(0, ctx.energy - ctx.cost * k); this.en = Math.ceil(e); if (e <= 0 && !this.worn) { this.worn = true; say('worn'); } }
      const n = this.st.length, H = this.st[this.next % n], lapS = Math.floor(this.next / n) * this.K.LEN, hs = lapS + H.s, spd = this.speed;
      // (the moment she must have been told: just before a jump or a stone; as she reaches a cone's side; the tunnel's mouth; the
      // seesaw's middle; the poles as she comes up to them)
      const lead = this.leadOf(H);
      const to = hs - lead - this.s, win = T.cue * spd;
      if (H.mode === 'tip' && !this.fx && this.s >= hs - (H.len || 1) / 2 - 0.05) this.fx = { mode: 'tip', sC: hs, len: H.len || 1, plank: H.plank, y0: 0, H, slow: 0.7 };      // (onto the seesaw: up it she goes)
      if (to <= win && !this.cue && this.next < this.laps * n) this.cue = {      // (none after her last: 6 Dec 2026, Audrey: "The end is confusing it looks like it's going on")
         i: this.next % n, at: H.at, k: 0, tapped: false, clean: false, mode: H.mode, side: H.side || 1, n: 0, on: H.mode !== 'weave' };
      if (this.cue) {
        const c = this.cue; c.k = 1 - to / win;
        if (c.mode === 'weave') { if (!this.fx && to <= 0) { this.fx = { mode: 'weave', sC: hs, len: H.len || 0.86, n: 0 }; c.on = true; } if (this.fx) this.fx.n = c.n; }
        const decide = c.mode === 'weave' ? false : to <= 0 || (c.tapped && (c.mode === 'jump' || c.mode === 'hop') && c.k >= Math.max(this.green[0], (this.ctx.green || this.RUN.green)[0]) - 0.02);      // (an early good tap with Easier timing on: she still takes off at the usual moment)
        if (decide && !c.decided) { c.decided = true; this.over(H, hs, c); }
      }
      if (this.fx) this.fxStep(dt, hs);
      this.drops = this.drops.filter(d => { d.t += dt; d.m.position.x += d.v[0] * dt; d.m.position.z += d.v[2] * dt; d.v[1] -= 3.2 * dt; d.m.position.y += d.v[1] * dt; if (d.t > 0.7 || d.m.position.y < 0) { d.m.removeFromParent(); return false; } return true; });
      if (this.wade > 0) this.wade -= dt;
      { const W = this.warm[0];      // (what lies between her start and the start line, taken by herself: 17 Dec 2026)
        if (W && !this.air && !this.fx && this.s >= W.c - this.leadOf(W.H)) {
          this.warm.shift(); const H = W.H;
          if (H.mode === 'hop') this.air = { s0: this.s, len: 0.24, h: 0.12 };
          else if (H.mode === 'side') this.fx = { mode: 'side', sC: W.c, go: H.side || 1, H, free: true };
          else if (H.mode === 'weave') this.fx = { mode: 'weave', sC: W.c, len: H.len || 0.86, n: 4, free: true };
          else if (H.mode === 'tip') this.fx = { mode: 'tip', sC: W.c, len: H.len || 1, plank: H.plank, H, tip: 'gentle', tipT: 0, free: true };
          else if (H.mode === 'hold') this.fx = { mode: 'hold', sC: W.c, len: H.len || 0.7, inside: true, hold: true, let: false, H, free: true };
          else this.air = { s0: this.s, len: 0.66, h: (H.h || 0.2) + 0.26 };
        } }
      // (her last obstacle done: on to the start line, then over)
      if (this.next >= this.laps * n && !this.air && !this.round && !this.fx && this.s >= this.laps * this.K.LEN + this.K.sOf(0.02)) { this.phase = 'end'; this.endAt = this.t; this.cue = null; say(this.count().clean >= this.jumps.length * 0.75 ? 'great' : 'good'); }
      this.lap = Math.min(this.laps, Math.floor(this.next / n));
      fw = { pose: 'wave', face: 'happy', props: {}, anim: (Q, F, tt) => { Q.shR[0] += 6 * Math.sin(tt * 4); } };
    } else if (this.phase === 'end') {
      fw = { pose: 'clap', face: 'happy', props: {} };
      if (this.t - this.endAt > T.after && !this.ended) { this.ended = true; if (ctx.onEnd) ctx.onEnd(this.skipped ? { skipped: true } : { ...this.count(), jumps: this.jumps.length, run: this.kind }); }
    }
    for (const H of this.st) {
      if (H.wob) { H.wob = Math.max(0, H.wob - dt); if (H.grp) H.grp.rotation.z = Math.sin(H.wob * 24) * H.wob * 0.5; }
      if (H.plank && !(this.fx && this.fx.H === H)) H.plank.rotation.x += (-0.24 - H.plank.rotation.x) * Math.min(1, dt * 2);      // (a seesaw at rest: down at the end she comes to)
    }
    // the farmer turns to follow her round
    const hp = this.hen.root.position, fp = this.farmer.pos, want = Math.atan2(hp.x - fp.x, hp.z - fp.z);
    let d = want - this.farmer.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.farmer.root.rotation.y += d * Math.min(1, dt * 4);
    if (this.flag) this.flag.rotation.y = 0.3 + Math.sin(this.t * 3) * 0.15;
    this.farmer.want = fw; this.farmer.update(dt > 0 ? dt : 1);
  }
  // at an obstacle: what she does, as you told her or not
  over(H, hs, c) {
    const ctx = this.ctx, heart = () => { if (ctx.hearts) ctx.hearts(this.G.world(H.at[0], 0.55, H.at[1])); }, done = r => { this.jumps.push(r); this.cue = null; this.next++; };
    if (c.mode === 'jump') {
      if (c.tapped) { this.air = { s0: this.s, len: c.clean ? 0.66 : 0.46, h: c.clean ? H.h + 0.26 : H.h + 0.05 }; if (c.clean) heart(); } else this.round = { sC: hs };
      done(c.clean ? 'c' : c.tapped ? 's' : 'm');
    } else if (c.mode === 'hop') {
      if (c.tapped) { this.air = { s0: this.s, len: 0.24, h: c.clean ? 0.12 : 0.06 }; if (c.clean) heart(); }
      else { this.wade = 0.7; this.splash(H.at); }
      done(c.clean ? 'c' : c.tapped ? 's' : 'm');
    } else if (c.mode === 'side') {
      const go = c.tapped ? c.go : c.side; this.fx = { mode: 'side', sC: hs, go, H };
      if (!c.clean) H.wob = 0.9; else heart();
      done(c.clean ? 'c' : 'm');
    } else if (c.mode === 'hold') {
      if (c.tapped) { this.fx = { mode: 'hold', sC: hs, len: H.len || 0.7, inside: true, hold: c.hold && this.held, let: !this.held, H }; }
      else { this.round = { sC: hs }; done('m'); }
    } else if (c.mode === 'tip') {
      const F = this.fx || { mode: 'tip', sC: hs, len: H.len || 1, plank: H.plank, H }; this.fx = F;
      F.tip = c.tapped ? (c.clean ? 'gentle' : 'bump') : 'bump'; F.tipT = 0; if (c.clean) heart(); else if (H.grp) H.wob = 0.5;
      done(c.clean ? 'c' : c.tapped ? 's' : 'm');
    }
  }
  // what's under way at an obstacle (through the tunnel, over the seesaw, through the poles, past a cone), and its end
  fxStep(dt, hs) {
    const F = this.fx, z = this.s - F.sC;
    if (F.mode === 'tip' && F.plank) {      // (the plank: down at her end, then (tipped) down at the far end)
      const goal = F.tip ? 0.24 : -0.24; F.plank.rotation.x += (goal - F.plank.rotation.x) * Math.min(1, dt * (F.tip === 'bump' ? 14 : 4));
      if (F.tip === 'bump' && Math.abs(goal - F.plank.rotation.x) < 0.02 && !F.bumped) { F.bumped = true; if (F.H.grp) F.H.wob = 0.4; }
      if (z > F.len / 2 + 0.05) this.fx = null;
    } else if (F.mode === 'hold') {
      if (F.inside && z > F.len / 2 + 0.04 && F.free) { this.hen.root.visible = true; this.fx = null; }
      else if (F.inside && z > F.len / 2 + 0.04) { const c = this.cue; this.hen.root.visible = true; this.fx = null; this.jumps.push(F.hold && !F.let ? 'c' : 's'); if (F.hold && !F.let && this.ctx.hearts) this.ctx.hearts(this.G.world(F.H.at[0], 0.55, F.H.at[1])); this.cue = null; this.next++; void c; }
    } else if (F.mode === 'weave') {
      if (z > F.len / 2 + 0.05 && F.free) this.fx = null;
      else if (z > F.len / 2 + 0.05) { const n = F.n, r = n >= 4 ? 'c' : n >= 2 ? 's' : 'm'; this.fx = null; this.jumps.push(r); if (r === 'c' && this.ctx.hearts) { const H = this.st[this.next % this.st.length]; this.ctx.hearts(this.G.world(H.at[0], 0.55, H.at[1])); } this.cue = null; this.next++; }
    } else if (F.mode === 'side') { if (z > 0.45) this.fx = null; }
  }
  // water flicking up where she wades (a stone missed)
  splash(at) {
    const M = this.dropMat || (this.dropMat = new THREE.MeshBasicMaterial({ color: '#dff1fb', transparent: true, opacity: 0.85 }));
    for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.012, 5, 4), M); m.position.set(at[0], 0.03, at[1]); this.G.group.add(m); const a = this.r() * Math.PI * 2, v = 0.3 + this.r() * 0.4; this.drops.push({ m, t: 0, v: [Math.cos(a) * v, 0.9 + this.r() * 0.6, Math.sin(a) * v] }); }
  }
  // which lap she's on (1 to laps), from where she is: for the line at the top (30 Nov 2026, Audrey: "for how long is the training going on?")
  lapNow() { return Math.max(1, Math.min(this.laps, 1 + Math.floor((this.s - this.K.sOf(0.02)) / this.K.LEN))); }
  // her moves so far: clean, scrambled (off the green, let go early, a few poles), missed (no tap: round it, wading, a wobble)
  count() { const J = this.jumps; return { clean: J.filter(j => j === 'c').length, scrambled: J.filter(j => j === 's').length, missed: J.filter(j => j === 'm').length }; }
  // Skip: over at once, nothing counted (main.js: no fitness, no XP, her day kept)
  skip() { if (this.done || this.ended) return; this.skipped = true; this.cue = null; this.air = null; this.round = null; this.fx = null; this.off = 0; this.hen.root.visible = true; this.phase = 'end'; this.endAt = this.t - TRAIN.after; this.update(0.01); }
  // (the mock-up: her at a hurdle in the air, the ring on the next one)
  pose(i, k, air) { const H = this.st[i]; this.warm = []; this.phase = 'run'; this.s = air ? H.s + 0.06 : H.s - 0.2 - (1 - k) * TRAIN.cue * this.speed; this.next = i; this.cue = { i, at: H.at, k, tapped: false, clean: false, mode: H.mode, side: H.side || 1, n: 0, on: true }; if (air) { this.air = { s0: H.s - 0.27, len: 0.66, h: H.h + 0.26 }; this.cue = null; } this.update(0); }
  centre() { return this.G.world(this.S.cx, 0, this.S.cz); }
  cueWorld() { if (!this.cue) return null; const c = this.cue, H = this.st[c.i]; if (c.mode !== 'side' || !H) return this.G.world(c.at[0], 0.12, c.at[1]); const p = this.K.at(H.u); return this.G.world(c.at[0] + p.n[0] * 0.24 * c.side, 0.08, c.at[1] + p.n[1] * 0.24 * c.side); }
  // (a cone: where each of its two sides is on the screen, for main.js to tell which one a tap is nearer)
  sideWorld(sgn) { const c = this.cue; if (!c || c.mode !== 'side') return null; const H = this.st[c.i], p = this.K.at(H.u); return this.G.world(c.at[0] + p.n[0] * 0.24 * sgn, 0.08, c.at[1] + p.n[1] * 0.24 * sgn); }
  dispose() {
    this.done = true;
    const { plots, allBirds } = this.ctx, i = plots.indexOf(this.plot);
    if (i >= 0) plots.splice(i, 1);
    for (const b of this.plot.birds) { const k = allBirds.indexOf(b); if (k >= 0) allBirds.splice(k, 1); b.root.removeFromParent(); }
    for (const d of this.drops) d.m.removeFromParent();
    if (this.farmer && this.farmer.shadow) this.farmer.shadow.dispose();
    if (this.G.farm) { if (this.farmer) this.farmer.root.removeFromParent(); if (this.flag) this.flag.rotation.y = 0.3; for (const H of this.st) if (H.grp) H.grp.rotation.z = 0; }      // (the training ground stays on the farm)
    else this.G.group.removeFromParent();
  }
}

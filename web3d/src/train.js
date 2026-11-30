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

export const TRAIN = { cx: -0.3, cz: 4.05, a: 2.45, b: 1.0, tilt: 0.42, speed: 0.62, ready: 1.6, cue: 1.3, green: [0.7, 1.08], after: 2.2,
  hurdles: [{ k: 'bale', u: 0.19 }, { k: 'fence', u: 0.31 }, { k: 'tyre', u: 0.69 }, { k: 'puddle', u: 0.81 }] };
// (29 Nov 2026, Audrey: "the training ground should also be in the farm somewhere, and the farmer can click on it and choose
// which chicken to train"; her choices "Put it where you like, free", "Right there on the farm"): the same circuit, a little
// smaller, as a decoration on her land (main.js: 'training_ground', its course drawn with trainCourse in its own frame, its
// front towards +z); the hurdles further apart on its straights, so each ring has its own moment
export const FARM_TRAIN = { cx: 0, cz: 0, a: 1.65, b: 0.75, tilt: 0.35,      // (a=1.9, b=0.85 till the QA of 29 Nov 2026: at level 4 it had no room on the land)
  hurdles: [{ k: 'bale', u: 0.16 }, { k: 'fence', u: 0.34 }, { k: 'tyre', u: 0.66 }, { k: 'puddle', u: 0.84 }] };
const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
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
export function trainCourse(g, grade, S = TRAIN) {
const { at, sOf } = track(S), out = {};
  const mats = {}, M = c => { if (!mats[c]) { mats[c] = new THREE.MeshLambertMaterial({ color: c }); if (grade) grade(mats[c]); } return mats[c]; };
  const add = (geo, c, x, y, z, ry = 0, shadow = true) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
  for (let i = 0; i < 64; i++) { if (i % 2) continue; const p = at((i + 0.5) / 64); for (const off of [-0.27, 0.27]) add(new THREE.BoxGeometry(0.035, 0.008, 0.16), '#f6f3ea', p.x + p.n[0] * off, 0.006, p.z + p.n[1] * off, p.yaw, false); }
  for (const u of [0.25, 0.75]) { const p = at(u + 0.25), x = p.x + p.n[0] * 0.45, z = p.z + p.n[1] * 0.45; add(new THREE.ConeGeometry(0.07, 0.2, 12), '#f08a3a', x, 0.1, z); add(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 12), '#f7f3ea', x, 0.12, z); }
  { const p = at(0); add(new THREE.BoxGeometry(0.6, 0.009, 0.045), '#f6f3ea', p.x, 0.007, p.z, p.yaw + Math.PI / 2, false);      // (the start line across the way, and its flag on a pole outside it)
    const x = p.x + p.n[0] * 0.38, z = p.z + p.n[1] * 0.38; add(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 8), '#f4f0e6', x, 0.35, z);
    const fl = add(new THREE.BoxGeometry(0.2, 0.13, 0.008), '#d9473a', x + 0.1, 0.62, z); fl.rotation.y = 0.3; out.flag = fl; }
  out.hurdles = S.hurdles.map(H => {
    const p = at(H.u), grp = new THREE.Group(); grp.position.set(p.x, 0, p.z); grp.rotation.y = p.yaw; g.add(grp);
    const put = (geo, c, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m; };
    if (H.k === 'bale') { put(new THREE.BoxGeometry(0.5, 0.17, 0.2), '#d8b55f', 0, 0.085, 0); for (const x of [-0.13, 0.13]) put(new THREE.BoxGeometry(0.012, 0.175, 0.205), '#b0843e', x, 0.085, 0);
      for (let i = 0; i < 7; i++) put(new THREE.BoxGeometry(0.06, 0.006, 0.012), '#f0d27a', -0.2 + i * 0.065, 0.172, -0.06 + (i % 3) * 0.05, 0, i * 0.5); }
    else if (H.k === 'fence') { for (const x of [-0.25, 0.25]) put(new THREE.BoxGeometry(0.035, 0.24, 0.035), '#f4f0e6', x, 0.12, 0); for (const y of [0.09, 0.18]) put(new THREE.BoxGeometry(0.52, 0.03, 0.02), '#f4f0e6', 0, y, 0);
      for (let i = 0; i < 5; i++) put(new THREE.BoxGeometry(0.03, 0.2, 0.012), '#f4f0e6', -0.18 + i * 0.09, 0.1, 0.012); }
    else if (H.k === 'tyre') { put(new THREE.TorusGeometry(0.16, 0.055, 10, 24), '#3b3b3e', 0, 0.22, 0);      // (across the way: she jumps through it) for (const x of [-0.23, 0.23]) put(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 8), '#9b7348', x, 0.2, 0);
      put(new THREE.BoxGeometry(0.48, 0.025, 0.025), '#9b7348', 0, 0.39, 0); for (const x of [-0.1, 0.1]) put(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 6), '#cdbb98', x, 0.36, 0); }
    else { const pud = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshStandardMaterial({ color: '#7fb7d6', roughness: 0.15, metalness: 0.05 })); if (grade) grade(pud.material);
      pud.rotation.x = -Math.PI / 2; pud.scale.set(1, 0.62, 1); pud.position.y = 0.008; pud.receiveShadow = true; grp.add(pud);
      const mud = new THREE.Mesh(new THREE.RingGeometry(0.29, 0.34, 28), M('#8a6a48')); mud.rotation.x = -Math.PI / 2; mud.scale.set(1, 0.64, 1); mud.position.y = 0.006; grp.add(mud); }
    return { ...H, s: sOf(H.u), at: [p.x, p.z], grp, h: H.k === 'puddle' ? 0.12 : H.k === 'tyre' ? 0.26 : 0.22 };
  });
  return out;
}

export class TrainRun {
  // ctx: { scene, grade, newBird(plot, breed, kind, colour, pos, yaw, r), plots, allBirds, r, at: { x, z }, look, runner:
  //   { breed, kind, colour }, laps (1 to 3), title, sub, say(key), hearts(world), onEnd({ clean, jumps }) }
  constructor(ctx) {
    this.ctx = ctx; const r = this.r = ctx.r || Math.random;
    const S = this.S = ctx.ground ? FARM_TRAIN : TRAIN, K = this.K = track(S);
    // (on the show field: the tent's ground, the sign and the course drawn here; on the farm: the training ground's own frame and
    // its course, already there)
    const G = this.G = ctx.ground ? { group: ctx.ground.group, world: (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(ctx.ground.group.matrixWorld), farm: true }
      : new ShowGround(ctx.scene, { x: ctx.at.x, z: ctx.at.z, deg: 45, grade: ctx.grade });
    if (!G.farm) G.sign(ctx.title, ctx.sub);
    this.plot = { kind: 'lineup', frame: G.group, birds: [], centre: G.world(S.cx, 0, S.cz) };
    { const C = ctx.ground ? ctx.ground.course : trainCourse(G.group, ctx.grade, S); this.flag = C.flag; this.hurdles = C.hurdles; }
    const p0 = K.at(0.02), R = ctx.runner;
    this.hen = ctx.newBird(this.plot, R.breed, R.kind || 'hen', R.colour || null, [p0.x, 0, p0.z], p0.yaw, r);
    this.hen.stay = true; this.hen.shadowY = 0.015; this.plot.birds.push(this.hen);
    this.hen.drive = (b, dt) => this.step(dt);
    ctx.plots.push(this.plot); ctx.allBirds.push(...this.plot.birds);
    this.farmer = new Farmer(G.group, ctx.look, ctx.grade, r); this.farmer.ownShadow();
    if (G.farm) { this.farmer.pos.set(S.cx, 0, S.cz); this.farmer.root.rotation.y = 1.2; }      // (on the farm: in the middle of the oval, turning to watch her go round)
    else { const p = K.at(0.02); this.farmer.pos.set(p.x + p.n[0] * 0.8, 0, p.z + p.n[1] * 0.8); this.farmer.root.rotation.y = -1.2; }      // (by the start line, outside the oval: clear of every hurdle)
    this.laps = Math.max(1, Math.min(3, ctx.laps || 1));
    this.s = K.sOf(0.02); this.t = 0; this.phase = 'ready'; this.jumps = []; this.next = 0; this.lap = 0; this.cue = null; this.air = null; this.round = null; this.off = 0; this.said = {}; this.done = false;
    this.update(0);
  }
  // her own steps (main.js Bird, its drive): round the circuit at an even trot, over each hurdle in a jump (clean: high and
  // long, a flap; scrambled: lower, a flurry)
  step(dt) {
    const b = this.hen, o = { walking: false, peck: 0, kick: 0, sit: 0, ruffle: 0, flap: 0, leg: 0 };
    const R = this.round, slow = R && this.s < R.sC + 0.3 ? 0.5 : 1;      // (going round a hurdle: slower, out to its end and back)
    if (this.phase === 'run') this.s += TRAIN.speed * slow * dt;
    const u = this.K.uAt(this.s), p = this.K.at(u); let y = 0.015, turn = 0;
    if (this.air) { const k = (this.s - this.air.s0) / this.air.len; if (k >= 1) this.air = null; else { y += Math.sin(Math.PI * k) * this.air.h; o.flap = 1; } }
    if (R) {
      const want = this.s < R.sC + 0.3 ? 0.42 : 0, was = this.off, step = 0.75 * dt;
      this.off = want > was ? Math.min(want, was + step) : Math.max(want, was - step);
      turn = Math.atan2(this.off - was, Math.max(1e-4, TRAIN.speed * slow * dt)) * 0.8;
      if (!want && this.off <= 0) this.round = null;
    }
    b.root.position.set(p.x + p.n[0] * this.off, y, p.z + p.n[1] * this.off); b.root.rotation.y = p.yaw - turn;
    o.walking = this.phase === 'run' && !this.air;
    return o;
  }
  // a tap: her jump, if a ring is up for the hurdle ahead (green: clean; else scrambled); none else
  tap() {
    const c = this.cue; if (!c || c.tapped) return false;
    c.tapped = true; c.clean = c.k >= TRAIN.green[0] && c.k <= TRAIN.green[1];
    return true;
  }
  update(dt) {
    if (this.done) return;
    this.t += dt;
    const T = TRAIN, ctx = this.ctx, say = k => { if (k && !this.said[k]) { this.said[k] = true; if (ctx.say) ctx.say(k); } };
    let fw = { pose: 'hips', face: 'happy', props: {} };
    if (this.phase === 'ready') { if (this.t > 0.2) say('ready'); if (this.t >= T.ready) { this.phase = 'run'; say('go'); } }
    else if (this.phase === 'run') {
      // the hurdle ahead: its ring from cue seconds before she's there (k: 0 just shown, 1 she's at it); the jump at it
      const H = this.hurdles[this.next % 4], lapS = this.lap * this.K.LEN, hs = lapS + H.s, lead = 0.2, to = hs - lead - this.s;
      if (to <= T.cue * T.speed && !this.cue) this.cue = { i: this.next % 4, at: H.at, k: 0, tapped: false, clean: false };
      if (this.cue) {
        this.cue.k = 1 - to / (T.cue * T.speed);
        if (to <= 0 || (this.cue.tapped && this.cue.k >= T.green[0] - 0.02)) {      // (she's there: over it if you tapped, else round it)
          const clean = this.cue.tapped && this.cue.clean; this.jumps.push(clean ? 'c' : this.cue.tapped ? 's' : 'm');
          if (this.cue.tapped) this.air = { s0: this.s, len: clean ? 0.66 : 0.46, h: clean ? H.h + 0.26 : H.h + 0.05 };
          else this.round = { sC: hs };
          if (clean && ctx.hearts) ctx.hearts(this.G.world(H.at[0], 0.55, H.at[1]));
          say(clean ? null : null); this.cue = null; this.next++;
          if (this.next % 4 === 0) this.lap++;
        }
      }
      // (her last hurdle cleared: on to the start line, then done)
      if (this.lap >= this.laps && !this.air && !this.round && this.s >= this.laps * this.K.LEN + this.K.sOf(0.02)) { this.phase = 'end'; this.endAt = this.t; say(this.count().clean >= this.jumps.length * 0.75 ? 'great' : 'good'); }
      fw = { pose: 'wave', face: 'happy', props: {}, anim: (Q, F, tt) => { Q.shR[0] += 6 * Math.sin(tt * 4); } };
    } else if (this.phase === 'end') {
      fw = { pose: 'clap', face: 'happy', props: {} };
      if (this.t - this.endAt > T.after && !this.ended) { this.ended = true; if (ctx.onEnd) ctx.onEnd(this.skipped ? { skipped: true } : { ...this.count(), jumps: this.jumps.length }); }
    }
    // the farmer turns to follow her round
    const hp = this.hen.root.position, fp = this.farmer.pos, want = Math.atan2(hp.x - fp.x, hp.z - fp.z);
    let d = want - this.farmer.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); this.farmer.root.rotation.y += d * Math.min(1, dt * 4);
    if (this.flag) this.flag.rotation.y = 0.3 + Math.sin(this.t * 3) * 0.15;
    this.farmer.want = fw; this.farmer.update(dt > 0 ? dt : 1);
  }
  // which lap she's on (1 to laps), from where she is: for the line at the top (30 Nov 2026, Audrey: "for how long is the training going on?")
  lapNow() { return Math.max(1, Math.min(this.laps, 1 + Math.floor((this.s - this.K.sOf(0.02)) / this.K.LEN))); }
  // her jumps so far: clean, scrambled (tapped off the green), missed (no tap: round it)
  count() { const J = this.jumps; return { clean: J.filter(j => j === 'c').length, scrambled: J.filter(j => j === 's').length, missed: J.filter(j => j === 'm').length }; }
  // Skip: over at once, nothing counted (main.js: no fitness, no XP, her laps kept)
  skip() { if (this.done || this.ended) return; this.skipped = true; this.cue = null; this.air = null; this.round = null; this.off = 0; this.phase = 'end'; this.endAt = this.t - TRAIN.after; this.update(0.01); }
  // (the mock-up: her at a hurdle in the air, the ring on the next one)
  pose(i, k, air) { const H = this.hurdles[i]; this.phase = 'run'; this.s = air ? H.s + 0.06 : H.s - 0.2 - (1 - k) * TRAIN.cue * TRAIN.speed; this.next = i; this.cue = { i, at: H.at, k, tapped: false, clean: false }; if (air) { this.air = { s0: H.s - 0.27, len: 0.66, h: H.h + 0.26 }; this.cue = null; } }
  centre() { return this.G.world(this.S.cx, 0, this.S.cz); }
  cueWorld() { return this.cue ? this.G.world(this.cue.at[0], 0.12, this.cue.at[1]) : null; }
  dispose() {
    this.done = true;
    const { plots, allBirds } = this.ctx, i = plots.indexOf(this.plot);
    if (i >= 0) plots.splice(i, 1);
    for (const b of this.plot.birds) { const k = allBirds.indexOf(b); if (k >= 0) allBirds.splice(k, 1); b.root.removeFromParent(); }
    if (this.farmer && this.farmer.shadow) this.farmer.shadow.dispose();
    if (this.G.farm) { if (this.farmer) this.farmer.root.removeFromParent(); if (this.flag) this.flag.rotation.y = 0.3; }      // (the training ground stays on the farm)
    else this.G.group.removeFromParent();
  }
}

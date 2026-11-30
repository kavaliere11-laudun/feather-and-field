// The arcade run (30 Nov 2026, Audrey: "a proper one almost like arcade game that would last like 30sec to 1 min with variété of
// obstacles and maybe couple of commands"; her choices "Side-on hop and duck" and "Any Friendly hen, score → ⚡ and medal"):
// seen from the side, her hen runs along a country track on her own, the world going by (a treadmill: she stays put, the track,
// its things and the country behind slide past, the far things slower). Tap: a hop; hold: a big jump (higher the longer, up to a
// point); swipe down: duck (or, in the air, straight down). Logs, bales, puddles and a rolling ball to hop; a bucket and two bales
// stacked to jump high; a low branch and the washing line to duck under; corn to pick up on the way, a golden egg now and then up
// high. Faster as it goes, the obstacles closer; 45 seconds, then the finish ribbon and the farmer clapping. A bump never hurts
// her: she stumbles, a few feathers fly, she slows a moment, the thing she bumped is knocked aside. Nothing here is saved:
// main.js has what she cleared (onEnd) and game.js keeps her fitness and medal.
import * as THREE from 'three';
import { Farmer } from './farmer.js';

export const ARCADE = { secs: 45, v0: 1.45, v1: 2.75, g: 7.5, hop: 2.39, boost: 5, boostT: 0.26, duckT: 0.7, h: 0.3, hd: 0.15, w: 0.08, bumpT: 1.1, x0: -1.6,
  ready: 2.2, after: 2.6, el: 6, size: 1.3, lift: 0.72 };      // (lift: the view's height, the track low on the screen, the country above it)
// what's on the way: its half-width, height (or, over the track, how high its underside is), what it asks (hop, big, duck)
const KINDS = {
  log: { w: 0.07, h: 0.13, ask: 'hop' }, bale: { w: 0.14, h: 0.2, ask: 'hop' }, puddle: { w: 0.2, h: 0.02, ask: 'hop', flat: true }, ball: { w: 0.09, h: 0.18, ask: 'hop', roll: 0.6 },
  bucket: { w: 0.1, h: 0.29, ask: 'big' }, bales2: { w: 0.14, h: 0.39, ask: 'big' }, branch: { w: 0.24, y0: 0.2, ask: 'duck' }, line: { w: 0.3, y0: 0.21, ask: 'duck' },
};
// which come when (seconds in): hops first, then the puddle and the ball, the big jumps, the ducks, then everything
const POOL = [[0, ['log', 'bale']], [7, ['log', 'bale', 'puddle', 'ball']], [14, ['log', 'bale', 'puddle', 'bucket', 'branch']], [22, ['log', 'bale', 'puddle', 'ball', 'bucket', 'bales2', 'branch', 'line']]];

export class ArcadeRun {
  // ctx: { scene, grade, newBird, plots, allBirds, r, at: { x, z }, look, runner: { breed, kind, colour }, say(key), hearts(world),
  //   onEnd({ clean, met, corn, eggs, score } or { skipped }) }
  constructor(ctx) {
    this.ctx = ctx; this.arcade = true; const r = this.r = ctx.r || Math.random;
    const G = this.group = new THREE.Group(); G.position.set(ctx.at.x, 0, ctx.at.z); ctx.scene.add(G); G.updateMatrixWorld(true);
    this.mats = {};
    this.scenery(); this.slide(0);
    this.plot = { kind: 'lineup', frame: G, birds: [], centre: G.localToWorld(new THREE.Vector3(0, 0, 0)) };
    const R = ctx.runner, X = ARCADE.x0;
    this.hen = ctx.newBird(this.plot, R.breed, R.kind || 'hen', R.colour || null, [X, 0, 0], Math.PI / 2, r);
    this.hen.stay = true; this.hen.shadowY = 0.015; this.hen.pace = 2.2; this.plot.birds.push(this.hen);
    this.hen.drive = (b, dt) => this.step(dt);
    ctx.plots.push(this.plot); ctx.allBirds.push(...this.plot.birds);
    this.farmer = new Farmer(G, ctx.look, ctx.grade, r); this.farmer.ownShadow(); this.farmer.pos.set(X - 0.55, 0, -0.55); this.farmer.root.rotation.y = 0.6;
    this.t = 0; this.run = 0; this.d = 0; this.v = ARCADE.v0; this.phase = 'ready'; this.y = 0; this.vy = 0; this.air = false; this.boost = 0; this.held = false;
    this.duck = 0; this.bump = 0; this.things = []; this.corns = []; this.puffs = []; this.nextAt = 3.2; this.cornAt = 1.6; this.eggAt = 12;
    this.met = 0; this.clean = 0; this.corn = 0; this.eggs = 0; this.said = {}; this.done = false; this.tap = () => this.press();
    this.update(0);
  }
  M(c, basic) { const k = c + (basic ? 'b' : ''); if (!this.mats[k]) { this.mats[k] = basic ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c }); if (!basic && this.ctx.grade) this.ctx.grade(this.mats[k]); } return this.mats[k]; }
  mesh(geo, c, x, y, z, parent, shadow = true) { const m = new THREE.Mesh(geo, this.M(c)); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; (parent || this.group).add(m); return m; }
  // the country: the grass, the track, the fence and the hedge behind it, trees, hills, the sky; the near things in layers that
  // slide by (k: how fast, for the far ones to go slower)
  scenery() {
    const G = this.group, r = this.r, span = 14;
    { const g = new THREE.Mesh(new THREE.PlaneGeometry(80, 22), this.M('#86b452')); g.rotation.x = -Math.PI / 2; g.position.set(0, 0, 6); g.receiveShadow = true; G.add(g);      // (from just behind the trees to well in front: beyond it, the hills and the sky)
      const t = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.62), this.M('#cfa874')); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.004, 0); t.receiveShadow = true; G.add(t);
      for (const z of [-0.33, 0.33]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.06), this.M('#a9c46a')); e.rotation.x = -Math.PI / 2; e.position.set(0, 0.006, z); G.add(e); } }
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), this.M('#a9d6f2', true)); sky.position.set(0, 12, -9); G.add(sky);
    { const far = new THREE.Mesh(new THREE.PlaneGeometry(90, 6), this.M('#9cc565')); far.rotation.x = -Math.PI / 2; far.position.set(0, -0.01, -8); G.add(far); }
    this.layers = [];
    const layer = (k, wrap, fill) => { const L = { k, wrap, g: new THREE.Group(), x: 0 }; G.add(L.g); fill(L.g); L.g2 = L.g.clone(); G.add(L.g2); this.layers.push(L); return L; };      // (two of each, side by side: no gap as it slides)
    // the track's ruts, pebbles and tufts, and flowers on the verges
    layer(1, span, g => { for (let i = 0; i < 70; i++) { const x = -span / 2 + r() * span, z = -0.25 + r() * 0.5;
      if (i % 3 === 0) this.mesh(new THREE.BoxGeometry(0.22 + r() * 0.2, 0.004, 0.025), '#b48c5a', x, 0.007, z * 0.6, g, false);
      else if (i % 3 === 1) this.mesh(new THREE.DodecahedronGeometry(0.012 + r() * 0.012, 0), '#a8a39a', x, 0.01, z, g, false);
      else { const zz = (r() < 0.5 ? -1 : 1) * (0.38 + r() * 0.9); this.mesh(new THREE.ConeGeometry(0.02, 0.07 + r() * 0.05, 5), '#5f9a3a', x, 0.04, zz, g, false);
        if (r() < 0.5) this.mesh(new THREE.SphereGeometry(0.018, 6, 5), ['#f2d14b', '#ef8fb0', '#f6f3ea', '#9b8fe0'][(r() * 4) | 0], x + 0.03, 0.08, zz, g, false); } } });
    // the fence behind the track (its posts go by; its rails are long)
    layer(1, span, g => { for (let x = -span / 2; x < span / 2; x += 0.7) this.mesh(new THREE.BoxGeometry(0.05, 0.36, 0.05), '#8a6a48', x, 0.18, -0.62, g); });
    for (const y of [0.16, 0.3]) this.mesh(new THREE.BoxGeometry(80, 0.035, 0.025), '#9b7a55', 0, y, -0.62, G);
    // the hedge
    layer(0.85, span, g => { for (let x = -span / 2; x < span / 2; x += 0.5) { const s = 0.2 + r() * 0.09; for (let k = 0; k < 3; k++) this.mesh(new THREE.SphereGeometry(s * (0.7 + 0.3 * r()), 8, 6), r() < 0.5 ? '#4f8a35' : '#5b9a3e', x + (k - 1) * 0.18, s * 0.8 + k * 0.04, -1.25 - r() * 0.2, g); } });
    // trees
    layer(0.55, 24, g => { for (let x = -12; x < 12; x += 1.8 + r() * 1.6) { const h = 0.45 + r() * 0.3; this.mesh(new THREE.CylinderGeometry(0.045, 0.065, h, 7), '#7a5a3a', x, h / 2, -3.2, g);
      for (let k = 0; k < 4; k++) this.mesh(new THREE.SphereGeometry(0.2 + r() * 0.1, 9, 7), ['#4c8a34', '#5a9a3c', '#437c2e'][k % 3], x + (r() - 0.5) * 0.3, h + 0.12 + (r() - 0.3) * 0.2, -3.2 + (r() - 0.5) * 0.3, g); } });
    // hills, far off
    layer(0.18, 60, g => { for (let x = -30; x < 30; x += 5 + r() * 4) { const m = this.mesh(new THREE.SphereGeometry(1, 16, 10), r() < 0.5 ? '#9cc565' : '#8cbb5a', x, 0, -6.5 - r() * 1.2, g, false); m.scale.set(3 + r() * 2.5, 0.35 + r() * 0.3, 1.2); } });
    // clouds, drifting
    layer(0.05, 70, g => { for (let x = -35; x < 35; x += 7 + r() * 5) for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.32 + r() * 0.2, 10, 8), this.M('#ffffff', true)); m.position.set(x + k * 0.38, 1.05 + r() * 0.35 + (k % 2) * 0.12, -8.5); m.scale.y = 0.6; g.add(m); } });
    // tall grass and flowers in front, quicker (nearer)
    layer(1.25, span, g => { for (let i = 0; i < 26; i++) { const x = -span / 2 + r() * span, z = 0.7 + r() * 1.6; for (let k = 0; k < 4; k++) this.mesh(new THREE.ConeGeometry(0.025, 0.14 + r() * 0.12, 5), k % 2 ? '#6aa844' : '#5b9a3e', x + k * 0.03, 0.08, z, g, false);
      if (r() < 0.6) this.mesh(new THREE.SphereGeometry(0.03, 7, 5), ['#f2d14b', '#ef8fb0', '#f6f3ea', '#9b8fe0'][(r() * 4) | 0], x + 0.04, 0.2, z, g, false); } });
  }
  // a thing on the way, made at its place (x: along the track, ahead of her)
  make(k, x) {
    const g = new THREE.Group(), K = KINDS[k]; g.position.set(x, 0, 0); this.group.add(g);
    const m = (geo, c, x, y, z) => this.mesh(geo, c, x, y, z, g);
    if (k === 'log') { const l = m(new THREE.CylinderGeometry(0.065, 0.07, 0.5, 10), '#7a5638', 0, 0.07, 0); l.rotation.x = Math.PI / 2; for (const z of [-0.251, 0.251]) { const e = m(new THREE.CircleGeometry(0.058, 10), '#d7b98a', 0, 0.065, z); if (z < 0) e.rotation.y = Math.PI; } }
    else if (k === 'bale' || k === 'bales2') { for (let i = 0; i < (k === 'bales2' ? 2 : 1); i++) { m(new THREE.BoxGeometry(0.28, 0.19, 0.42), '#d8b55f', i * 0.02, 0.095 + i * 0.19, 0); for (const x of [-0.07, 0.07]) m(new THREE.BoxGeometry(0.015, 0.195, 0.425), '#b0843e', x + i * 0.02, 0.095 + i * 0.19, 0); } }
    else if (k === 'puddle') { const p = new THREE.Mesh(new THREE.CircleGeometry(0.22, 24), new THREE.MeshStandardMaterial({ color: '#7fb7d6', roughness: 0.15, metalness: 0.05 })); if (this.ctx.grade) this.ctx.grade(p.material); p.rotation.x = -Math.PI / 2; p.scale.set(1, 0.55, 1); p.position.y = 0.008; p.receiveShadow = true; g.add(p);
      const mud = m(new THREE.RingGeometry(0.21, 0.25, 24), '#8a6a48', 0, 0.006, 0); mud.rotation.x = -Math.PI / 2; mud.scale.set(1, 0.58, 1); }
    else if (k === 'ball') { m(new THREE.SphereGeometry(0.09, 16, 12), '#e0483a', 0, 0.09, 0); const b = m(new THREE.TorusGeometry(0.09, 0.018, 6, 20), '#f6f3ea', 0, 0.09, 0); b.rotation.y = Math.PI / 2; g.userData.spin = g.children.slice(-2); }
    else if (k === 'bucket') { m(new THREE.CylinderGeometry(0.1, 0.085, 0.28, 16, 1, true), '#a8aeb4', 0, 0.14, 0).material.side = THREE.DoubleSide; m(new THREE.CircleGeometry(0.085, 14), '#8f959b', 0, 0.002, 0).rotation.x = -Math.PI / 2;
      const h = m(new THREE.TorusGeometry(0.1, 0.006, 5, 16, Math.PI), '#6b7076', 0, 0.28, 0); h.rotation.y = Math.PI / 2; m(new THREE.CircleGeometry(0.095, 14), '#7fb0cf', 0, 0.25, 0).rotation.x = -Math.PI / 2; }
    else if (k === 'branch') {      // (an old tree just behind the fence, a leafy bough hanging low over the track)
      m(new THREE.CylinderGeometry(0.09, 0.12, 1.1, 8), '#6e5034', -0.05, 0.55, -0.85); m(new THREE.SphereGeometry(0.45, 10, 8), '#4c8a34', -0.05, 1.2, -0.85);
      const b = m(new THREE.CylinderGeometry(0.025, 0.04, 0.9, 7), '#6e5034', 0, 0.62, -0.42); b.rotation.x = Math.PI / 2 + 0.55;
      const bb = m(new THREE.CylinderGeometry(0.018, 0.025, 0.56, 6), '#6e5034', 0, 0.3, 0); bb.rotation.z = Math.PI / 2;
      for (let i = 0; i < 7; i++) m(new THREE.SphereGeometry(0.06 + (i % 3) * 0.012, 8, 6), i % 2 ? '#4f8a35' : '#5f9e40', -0.24 + i * 0.08, 0.285 + (i % 2) * 0.04, (i % 3 - 1) * 0.06); }
    else if (k === 'line') {      // (two posts behind the track, their arms over it, the washing line along it: shirts and socks pegged on)
      for (const x of [-0.42, 0.42]) { m(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 7), '#8a6a48', x, 0.31, -0.5); const a = m(new THREE.CylinderGeometry(0.014, 0.014, 0.52, 6), '#8a6a48', x, 0.6, -0.25); a.rotation.x = Math.PI / 2; }
      const rope = m(new THREE.CylinderGeometry(0.005, 0.005, 0.86, 5), '#f4f0e6', 0, 0.58, 0); rope.rotation.z = Math.PI / 2;
      const C = ['#e46b6b', '#6ba0e4', '#f2d14b', '#f6f3ea', '#9bd07a']; for (let i = 0; i < 5; i++) { const x = -0.3 + i * 0.15, tall = i % 2 ? 0.25 : 0.36; m(new THREE.BoxGeometry(0.12, tall, 0.012), C[i], x, 0.58 - tall / 2, 0); m(new THREE.BoxGeometry(0.012, 0.03, 0.015), '#c9a26b', x, 0.58, 0.01); } }
    const T = { k, x, g, ...K, done: false, hit: false, wob: 0, vx: 0 };
    this.things.push(T); return T;
  }
  // corn on the way: a row along the ground, or an arc over a hop (picked up as she goes through it)
  cornRow(x, n, arc, y0 = 0.1) {
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, y = y0 + (arc ? Math.sin(Math.PI * u) * arc : 0), m = new THREE.Mesh(this.cornGeo || (this.cornGeo = new THREE.SphereGeometry(0.03, 8, 6)), this.M('#f2c230'));
      m.scale.set(0.8, 1.15, 0.8); m.position.set(x + i * 0.17, y, 0); m.castShadow = true; this.group.add(m); this.corns.push({ m, x: x + i * 0.17, y, egg: false }); }
  }
  goldEgg(x) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), new THREE.MeshStandardMaterial({ color: '#f2c230', metalness: 0.6, roughness: 0.25, emissive: '#b98a10', emissiveIntensity: 0.7 })); m.scale.set(0.82, 1.1, 0.82); m.position.set(x, 0.5, 0); m.castShadow = true; this.group.add(m); this.corns.push({ m, x, y: 0.5, egg: true }); }
  // the finish: two posts, the red ribbon and bunting, ahead of her
  finish(x) { const g = new THREE.Group(); g.position.set(x, 0, 0); this.group.add(g); this.fin = { g, x };
    for (const z of [-0.45, 0.45]) this.mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), '#f6f3ea', 0, 0.35, z, g);
    const rb = this.mesh(new THREE.BoxGeometry(0.02, 0.03, 0.9), '#d9473a', 0, 0.3, 0, g); this.fin.ribbon = rb;
    const C = ['#e46b6b', '#f2c230', '#6ba0e4', '#9bd07a']; for (let i = 0; i < 6; i++) { const f = this.mesh(new THREE.ConeGeometry(0.035, 0.07, 3), C[i % 4], 0, 0.62, -0.38 + i * 0.152, g, false); f.rotation.x = Math.PI; } }
  // the layers slid by (each at its own speed; the far ones slower), two copies of each a wrap apart
  slide(dx) { for (const L of this.layers) { L.x = ((L.x - dx * L.k) % L.wrap - L.wrap) % L.wrap; L.g.position.x = L.x; L.g2.position.x = L.x + L.wrap; } }
  // her steps: the run on the spot (the world goes by), her jump, her duck
  step(dt) {
    const b = this.hen, o = { walking: this.phase === 'run' || (this.phase === 'end' && this.v > 0.2), peck: 0, kick: 0, sit: 0, ruffle: 0, flap: 0, leg: 0 };
    b.root.position.set(ARCADE.x0, 0.015 + this.y, 0); b.root.rotation.y = Math.PI / 2 + (this.bump > 0 ? Math.sin(this.bump * 30) * 0.15 : 0);
    if (this.air) { o.flap = this.vy > 0 ? 1 : 0.5; o.walking = false; }
    if (this.duck > 0 && !this.air) o.sit = 0.85;
    if (this.bump > 0) o.ruffle = 1;
    return o;
  }
  // a tap: a hop (and, held, higher); the finger up: no higher. A swipe down: duck, or down at once from the air
  press() { this.held = true; if (this.phase !== 'run' || this.air) return false; this.air = true; this.vy = ARCADE.hop; this.boost = ARCADE.boostT; this.duck = 0; this.pressT = this.t; return true; }
  release() { this.held = false; this.boost = 0; }
  // (a swipe starts with the finger coming down, which hops: a swipe begun just now is a duck, not a hop)
  down() { if (this.phase !== 'run') return false; this.held = false; this.boost = 0;
    if (this.air && this.t - (this.pressT ?? -9) < 0.2) { this.air = false; this.y = 0; this.vy = 0; this.duck = ARCADE.duckT; }
    else if (this.air) { this.vy = Math.min(this.vy, -3.2); this.duckNext = true; } else this.duck = ARCADE.duckT; return true; }
  get speed() { return this.v; }
  update(dt) {
    if (this.done) return;
    this.t += dt; const A = ARCADE, ctx = this.ctx, say = k => { if (k && !this.said[k]) { this.said[k] = true; if (ctx.say) ctx.say(k); } };
    let fw = { pose: 'wave', face: 'happy', props: {} };
    if (this.phase === 'ready') { if (this.t > 0.2) say('ready'); if (this.t >= A.ready) { this.phase = 'run'; this.t0 = this.t; say('go'); } this.v = 0; }
    else if (this.phase === 'run' || this.phase === 'end') {
      const T = this.t - this.t0;
      if (this.phase === 'run') { this.v = (A.v0 + (A.v1 - A.v0) * Math.min(1, T / A.secs)) * (this.bump > 0 ? 0.45 + 0.55 * (1 - this.bump / A.bumpT) : 1); }
      else { const left = this.fin ? this.fin.x - (ARCADE.x0 - 0.9) : 0; this.v = Math.max(0, Math.min(this.v, left * 2.2)); fw = { pose: 'clap', face: 'happy', props: {} }; }
      const dx = this.v * dt; this.d += dx;
      // her jump: up, a boost while held (higher, up to a point), down; landing (a duck asked for in the air: then)
      if (this.air) { const acc = -A.g + (this.held && this.boost > 0 ? A.boost : 0); this.boost = Math.max(0, this.boost - dt); this.vy += acc * dt; this.y += this.vy * dt;
        if (this.y <= 0) { this.y = 0; this.vy = 0; this.air = false; if (this.duckNext) { this.duck = A.duckT * 0.7; this.duckNext = false; } } }
      if (this.duck > 0) this.duck -= dt;
      if (this.bump > 0) this.bump = Math.max(0, this.bump - dt);
      // the world goes by
      this.slide(dx);
      for (const T of this.things) { T.x -= dx; if (T.roll && !T.hit) T.x -= T.roll * dt; T.x += T.vx * dt; T.vx *= Math.pow(0.2, dt); T.g.position.x = T.x;
        if (T.spin) for (const s of T.g.userData.spin || []) s.rotation.z += (this.v + T.roll) * dt / 0.09;
        if (T.wob > 0) { T.wob = Math.max(0, T.wob - dt); T.g.rotation.z = Math.sin(T.wob * 22) * T.wob * 0.35; } }
      for (const C of this.corns) { C.x -= dx; C.m.position.x = C.x; C.m.rotation.y += dt * 3; }
      if (this.fin) { this.fin.x -= dx; this.fin.g.position.x = this.fin.x; if (this.fin.x < A.x0 && !this.fin.broke) { this.fin.broke = true; this.fin.ribbon.scale.z = 0.01; if (ctx.hearts) ctx.hearts(this.group.localToWorld(new THREE.Vector3(A.x0, 0.6, 0))); } }
      const fx = this.farmer.pos; fx.x -= dx; if (this.phase === 'end' && this.fin && !this.farmerBack) { this.farmerBack = true; fx.set(this.fin.x + 0.55, 0, -0.55); this.farmer.root.rotation.y = -0.4; } if (this.phase === 'end') fx.x = this.fin.x + 0.55;
      // what comes next: the things at their spacing (closer as it goes), corn between, a golden egg now and then
      if (this.phase === 'run' && T < A.secs - 2.5) {
        if (this.d >= this.nextAt) { const pool = POOL.filter(p => T >= p[0]).pop()[1], k = pool[(this.r() * pool.length) | 0], x = 3.4; this.make(k, x);
          const K = KINDS[k]; if (K.ask === 'hop' && this.r() < 0.55) this.cornRow(x - 0.3, 4, 0.1, 0.38);      // (over a hop, above her head: only a jump gets it) else if (K.ask === 'duck' && this.r() < 0.45) this.cornRow(x - 0.3, 4, 0, 0.07);
          const gap = 2.6 - 1.2 * Math.min(1, T / A.secs) + this.r() * 0.7; this.nextAt = this.d + gap; this.cornAt = this.d + gap / 2; }
        if (this.d >= this.cornAt) { if (this.r() < 0.3) this.cornRow(3.4, 3, 0, 0.1); this.cornAt = Infinity; }
        if (T >= this.eggAt) { this.goldEgg(3.6); this.eggAt = T + 12 + this.r() * 6; }
      }
      // her box against theirs: a bump, or cleared once it's behind her
      const hx0 = A.x0 - A.w, hx1 = A.x0 + A.w, hy0 = this.y, hy1 = this.y + (this.duck > 0 && !this.air ? A.hd : A.h);
      for (const T of this.things) {
        if (!T.done && !T.hit && T.x + T.w > hx0 && T.x - T.w < hx1) {
          const hit = T.y0 !== undefined ? hy1 > T.y0 : T.flat ? hy0 < 0.03 : hy0 < T.h;
          if (hit) { T.hit = true; this.met++; this.knock(T); }
        }
        if (!T.done && !T.hit && T.x + T.w < hx0) { T.done = true; this.met++; this.clean++; if (ctx.hearts && this.clean % 5 === 0) ctx.hearts(this.group.localToWorld(new THREE.Vector3(A.x0, 0.55, 0))); }
      }
      for (const C of this.corns) if (!C.got && Math.abs(C.x - A.x0) < 0.12 && C.y > hy0 - 0.04 && C.y < hy1 + 0.05) { C.got = true; C.m.visible = false; if (C.egg) this.eggs++; else this.corn++; }
      // gone by on the left: away
      this.things = this.things.filter(T => { if (T.x < -4) { T.g.removeFromParent(); return false; } return true; });
      this.corns = this.corns.filter(C => { if (C.x < -4 || C.got) { C.m.removeFromParent(); return false; } return true; });
      this.puffs = this.puffs.filter(P => { P.t += dt; P.m.position.addScaledVector(P.v, dt); P.v.y -= 1.4 * dt; P.m.rotation.z += dt * 4; if (P.t > 1) { P.m.removeFromParent(); return false; } return true; });
      if (this.phase === 'run' && T >= A.secs) { this.phase = 'end'; this.finish(1.6); this.endAt = null; }
      if (this.phase === 'end' && this.v <= 0.02 && this.endAt === null) { this.endAt = this.t; say(this.met && this.clean / this.met >= 0.75 ? 'great' : 'good'); }
      if (this.phase === 'end' && this.endAt !== null && this.t - this.endAt > A.after && !this.ended) { this.ended = true; if (ctx.onEnd) ctx.onEnd(this.skipped ? { skipped: true } : { clean: this.clean, met: this.met, corn: this.corn, eggs: this.eggs, score: this.score(), run: 'arcade' }); }
    }
    this.farmer.want = fw; this.farmer.update(dt > 0 ? dt : 1);
  }
  // a bump: she stumbles (a few feathers), slows a moment; the thing knocked aside (rolled on, tipped, shaken, a splash)
  knock(T) {
    this.bump = ARCADE.bumpT; this.boost = 0;
    T.wob = 0.9; if (T.k === 'log' || T.k === 'ball' || T.k === 'bucket') T.vx = 1.2; if (T.k === 'bale' || T.k === 'bales2') T.vx = 0.5;
    const M = this.featherMat || (this.featherMat = new THREE.MeshBasicMaterial({ color: T.k === 'puddle' ? '#dff1fb' : '#fff8ec', transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.018), M); m.position.set(ARCADE.x0, 0.2 + this.y, 0.02); this.group.add(m); const a = this.r() * Math.PI; this.puffs.push({ m, t: 0, v: new THREE.Vector3(Math.cos(a) * 0.5, 0.5 + this.r() * 0.6, (this.r() - 0.5) * 0.3) }); }
  }
  score() { return this.clean * 10 + this.corn + this.eggs * 25; }
  // the line at the top: the time left, her corn, the score
  hud() { if (this.phase !== 'run') return ''; const left = Math.max(0, Math.ceil(ARCADE.secs - (this.t - this.t0))); return `⏱ ${left} · 🌽 ${this.corn}${this.eggs ? ' · 🥚 ' + this.eggs : ''} · ⭐ ${this.score()}`; }
  // Skip: over at once, nothing counted
  skip() { if (this.done || this.ended) return; this.skipped = true; this.ended = true; if (this.ctx.onEnd) this.ctx.onEnd({ skipped: true }); }
  centre() { return this.group.localToWorld(new THREE.Vector3(ARCADE.x0 + 1.55, 0, 0)); }
  dispose() {
    this.done = true;
    const { plots, allBirds } = this.ctx, i = plots.indexOf(this.plot);
    if (i >= 0) plots.splice(i, 1);
    for (const b of this.plot.birds) { const k = allBirds.indexOf(b); if (k >= 0) allBirds.splice(k, 1); b.root.removeFromParent(); }
    if (this.farmer && this.farmer.shadow) this.farmer.shadow.dispose();
    this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); }); this.group.removeFromParent();
  }
}

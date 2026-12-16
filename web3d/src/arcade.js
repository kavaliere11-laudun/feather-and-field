// The arcade run (30 Nov 2026, Audrey: "a proper one almost like arcade game that would last like 30sec to 1 min with variété of
// obstacles and maybe couple of commands"; her choices "Side-on hop and duck" and "Any Friendly hen, score → ⚡ and medal"):
// seen from the side, her hen runs along a country track on her own, the world going by (a treadmill: she stays put, the track,
// its things and the country behind slide past, the far things slower). Tap: a hop; hold: a big jump (higher the longer, up to a
// point); swipe down: duck (or, in the air, straight down). Logs, bales, puddles and a rolling ball to hop; a bucket and two bales
// stacked to jump high; a low branch and the washing line to duck under; corn to pick up on the way, a golden egg now and then up
// high. Faster as it goes, the obstacles closer; 45 seconds, then the finish ribbon and the farmer clapping. A bump never hurts
// her: she stumbles, a few feathers fly, she slows a moment, the thing she bumped is knocked aside. Nothing here is saved:
// main.js has what she cleared (onEnd) and game.js keeps her fitness and medal.
// (30 Nov 2026, evening, Audrey: "create score for the arcade to mesure improvements … about 10 different ones … from easy to difficult
// (but achievable) and you need to unlock them"; her choices "10 levels, a target each", "Any time; ⚡ once a day"; and "I played twice
// and failed in the tree and the clothe rack"): ten levels (LEVELS), each its own fixed course (the same each time: a score to
// beat), longer and quicker as they go, the obstacles coming in one kind at a time; never two too close to be cleared (FAIR: the
// room she needs after each, at her speed); the duck made fair: a tap waits a moment (80 ms) before it hops, so a swipe down is a
// duck from the start, and she stays low while the finger stays down.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Farmer } from './farmer.js';
import { easyDt } from './easy.js';

export const ARCADE = { pud: 'a', secs: 45, v0: 1.45, v1: 2.75, g: 7.5, hop: 2.39, boost: 5, boostT: 0.26, duckT: 0.85, wait: 0.08, h: 0.3, hd: 0.15, w: 0.08, bumpT: 1.1, x0: -1.6,
  ready: 2.2, after: 2.6, el: 6, size: 1.3, lift: 0.95 };      // (lift: the view's height, the track low on the screen, the country above it; 0.95 since 10 Dec 2026, was 0.72: Audrey, "The white band at the bottom is now a bit odd and empty. Can we just make the game full screen ?": the track near the bottom, the empty ground in front of it a thin strip under the words)
// what's on the way: its half-width, height (or, over the track, how high its underside is), what it asks (hop, big, duck)
const KINDS = {
  log: { w: 0.07, h: 0.13, ask: 'hop' }, bale: { w: 0.14, h: 0.2, ask: 'hop' }, puddle: { w: 0.2, h: 0.02, ask: 'hop', flat: true }, ball: { w: 0.09, h: 0.18, ask: 'hop', roll: 0.6 },
  bucket: { w: 0.1, h: 0.29, ask: 'big' }, bales2: { w: 0.14, h: 0.39, ask: 'big' }, branch: { w: 0.24, y0: 0.2, ask: 'duck' }, line: { w: 0.3, y0: 0.21, ask: 'duck' },
};
// which come when (seconds in): hops first, then the puddle and the ball, the big jumps, the ducks, then everything
const ALL = ['log', 'bale', 'puddle', 'ball', 'bucket', 'bales2', 'branch', 'line'];
// the ten levels: how long, how fast (from, to), how far apart (from, to: centre to centre, before FAIR), what comes (the newest
// a little more often), and each its own fixed course (seed)
export const LEVELS = [
  { secs: 30, v0: 1.2, v1: 1.55, gap: [3.0, 2.5], kinds: ['log', 'bale'] },
  { secs: 35, v0: 1.25, v1: 1.7, gap: [2.9, 2.3], kinds: ['log', 'bale', 'puddle'] },
  { secs: 35, v0: 1.3, v1: 1.85, gap: [2.8, 2.2], kinds: ['log', 'bale', 'puddle', 'ball'] },
  { secs: 40, v0: 1.35, v1: 2.0, gap: [2.8, 2.1], kinds: ['log', 'bale', 'puddle', 'ball', 'bucket'] },
  { secs: 40, v0: 1.4, v1: 2.1, gap: [2.7, 2.0], kinds: ['log', 'bale', 'puddle', 'bucket', 'branch'] },
  { secs: 45, v0: 1.45, v1: 2.25, gap: [2.6, 1.9], kinds: ['log', 'bale', 'puddle', 'ball', 'bucket', 'branch', 'line'] },
  { secs: 45, v0: 1.5, v1: 2.4, gap: [2.5, 1.8], kinds: ALL },
  { secs: 50, v0: 1.55, v1: 2.55, gap: [2.4, 1.7], kinds: ALL },
  { secs: 55, v0: 1.6, v1: 2.7, gap: [2.3, 1.6], kinds: ALL },
  { secs: 60, v0: 1.7, v1: 2.85, gap: [2.2, 1.5], kinds: ALL },
].map((L, i) => ({ ...L, n: i + 1, seed: 7919 * (i + 1) + 13, slack: +(0.65 - 0.035 * i * 10 / 9 * 0.9).toFixed(3) }));      // (slack: a moment to see the next and go, 0.65 s on level 1 to 0.33 s on 10)
// the room she needs after a thing A before the next B, at her speed v (centre to centre on the course): the time A takes her (a
// hop 0.64 s in the air, a big jump 0.94 s, both after the tap's 80 ms; under a duck about 0.3 s) and then time to see B and go
// again (the level's slack, more on the easy ones), their widths, and for a rolling ball the way it closes in as it comes
const TAKES = { hop: 0.72, big: 1.02, duck: 0.3 }, LEAD = { hop: 0.08, big: 0.22, duck: 0 };      // (LEAD: how early she goes for the next: a high one sooner)
const FAIR = (A, B, v, slack) => { const KA = KINDS[A], KB = KINDS[B]; return v * (TAKES[KA.ask] + slack + LEAD[KB.ask]) + KA.w + KB.w + 0.15 + (KB.roll ? 5 * KB.roll / (v + KB.roll) : 0); };
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const _warm = new THREE.Color();
// (15 Dec 2026, Audrey: "The arcade game is smooth but difficult for the eye to follow as things are moving too fast and blurry. I
// don't think we need to slow down the game but there must be a way to make it easier to look at"): the run as fast as ever, the
// country going by calmer (CALM): fewer, softer marks on the track; the fence's posts further apart and slower, with the hedge
// behind it, so the things on the track are the only sharp things at her speed; a lamp every 4.7 (was 2.8: three a stretch, not five), their posts softer; the hedge,
// trees and hills slower still and a little paler with distance. ?calm=0: as before (the before/after film)
// (16 Dec 2026, Audrey, 1.2 in TestFlight: "much better! Really nice to watch now. The only thing is please the shadows of the
// objects are not always relevant I mean not following the objects properly and some things on the race are no touching the
// floor properly": what goes by slower than her (the fence, hedge, trees, hills) no longer casts or takes shadows: a tree's
// shadow slid over the hedge at the tree's pace, the fence's over the ground at the fence's; only the things at her speed (she,
// the things on her way, the lamps) cast them, on the ground that keeps her speed. Their shadows now start at their feet
// (main.js aimShadows: the arcade's smaller offset). The old tree with the bough stands just in front of the fence now (it was
// behind it, yet went by faster than it). The hedge's bushes sit on the ground (some floated above it); the light on her run comes
// from high in front (main.js ARC_SUN), so each shadow falls just behind its thing.
const CALM = !(typeof location !== 'undefined' && /[?&]calm=0\b/.test(location.search));
const HAZE = (c, t) => CALM ? '#' + new THREE.Color(c).lerp(new THREE.Color('#d8eaf2'), t).getHexString() : c;
export class ArcadeRun {
  static get A() { return ARCADE; }      // (its settings, for the pictures' scripts)
  // ctx: { scene, grade, newBird, plots, allBirds, r, at: { x, z }, look, runner: { breed, kind, colour }, say(key), hearts(world),
  //   onEnd({ clean, met, corn, eggs, score } or { skipped }) }
  constructor(ctx) {
    this.ctx = ctx; this.arcade = true; const r = this.r = ctx.r || Math.random;
    this.L = LEVELS[Math.max(1, Math.min(10, ctx.level | 0 || 1)) - 1]; this.rr = mulberry(this.L.seed); this.last = null;      // (her level; its course from its own seed)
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
    this.duck = 0; this.bump = 0; this.things = []; this.corns = []; this.puffs = []; this.nextAt = 3.2; this.cornAt = 1.6; this.eggAt = 4; this.span = this.at(this.L.secs) - 5.8; this.pend = null; this.swiped = false;
    this.met = 0; this.clean = 0; this.corn = 0; this.eggs = 0; this.said = {}; this.done = false; this.tap = () => this.press();
    // (one of each of the level's things, a golden egg and corn, out of sight, made ready for drawing now, not as each first comes: no
    // hitch then; the course the same: they take nothing from its dice)
    if (ctx.compile) { for (const k of new Set(this.L.kinds)) this.make(k, 40); this.goldEgg(40); this.cornRow(40, 1, 0); ctx.compile(this.group); for (const T of this.things.splice(0)) T.g.removeFromParent(); for (const C of this.corns.splice(0)) C.m.removeFromParent(); }
    this.update(0);
  }
  M(c, basic) { const k = c + (basic ? 'b' : ''); if (!this.mats[k]) { this.mats[k] = basic ? new THREE.MeshBasicMaterial({ color: c }) : new THREE.MeshLambertMaterial({ color: c }); if (!basic && this.ctx.grade) this.ctx.grade(this.mats[k]); } return this.mats[k]; }
  // (1 Dec 2026, Audrey: "level 2 of the arcade has things on the floor to jump over that are not very obvious with the snow"): her
  // things and corn keep their colours in the snow (sm 0), the track only dusted (sm 0.35): main.js snowMax
  M2(c, sm) { const k = c + '~' + sm; if (!this.mats[k]) { const m = this.mats[k] = new THREE.MeshLambertMaterial({ color: c }); m.userData.snowMax = sm; if (this.ctx.grade) this.ctx.grade(m); } return this.mats[k]; }
  // (the things' shapes made once and shared: no new ones as the run goes on, 1 Dec 2026)
  geo(kind, ...a) { const k = kind + a.join(','), G = this.geos || (this.geos = {}); return G[k] || (G[k] = new THREE[kind + 'Geometry'](...a)); }
  mesh(geo, c, x, y, z, parent, shadow = true) { const m = new THREE.Mesh(geo, this.M(c)); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; (parent || this.group).add(m); return m; }
  // the country: the grass, the track, the fence and the hedge behind it, trees, hills, the sky; the near things in layers that
  // slide by (k: how fast, for the far ones to go slower; 10 Dec 2026, Audrey: "the background is a bit blurry as the camera goes very
  // fast": the hedge, the trees and the hills slower (0.6, 0.35, 0.1; were 0.85, 0.55, 0.18), calmer and sharper behind her; the
  // track, its verge, the fence and the lamps keep her speed)
  scenery() {
    const G = this.group, r = this.r, span = 14;
    // (1 Dec 2026, Audrey: "level 3 the video is not super smooth when the race accelerates": the country was some 750 little
    // things, each drawn on its own (and again for its shadow); now each layer's are drawn together, one for each colour)
    const merged = g => { const by = new Map();
      for (const m of [...g.children]) { if (!m.isMesh) continue; m.updateMatrix(); const k = m.material.uuid + (m.castShadow ? '+s' : ''), geo = m.geometry.clone().applyMatrix4(m.matrix);
        if (!by.has(k)) by.set(k, { mat: m.material, cast: m.castShadow, recv: m.receiveShadow, geos: [] }); by.get(k).geos.push(geo.index ? geo.toNonIndexed() : geo); g.remove(m); m.geometry.dispose(); }
      for (const B of by.values()) { const o = new THREE.Mesh(mergeGeometries(B.geos.map(x => { for (const n of Object.keys(x.attributes)) if (!['position', 'normal', 'uv'].includes(n)) x.deleteAttribute(n); return x; }), false), B.mat); o.castShadow = B.cast; o.receiveShadow = B.recv; g.add(o); } };
    { const g = new THREE.Mesh(new THREE.PlaneGeometry(80, 22), this.M('#86b452')); g.rotation.x = -Math.PI / 2; g.position.set(0, 0, 6); g.receiveShadow = true; G.add(g);      // (from just behind the trees to well in front: beyond it, the hills and the sky)
      const t = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.62), this.M2('#cfa874', 0.35)); t.rotation.x = -Math.PI / 2; t.position.set(0, 0.004, 0); t.receiveShadow = true; G.add(t);
      for (const z of [-0.33, 0.33]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(80, 0.06), this.M('#a9c46a')); e.rotation.x = -Math.PI / 2; e.position.set(0, 0.006, z); G.add(e); } }
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(90, 30), this.M('#a9d6f2', true)); sky.position.set(0, 12, -9); G.add(sky);
    { const far = new THREE.Mesh(new THREE.PlaneGeometry(90, 6), this.M('#9cc565')); far.rotation.x = -Math.PI / 2; far.position.set(0, -0.01, -8); G.add(far); }
    this.layers = [];
    const layer = (k, wrap, fill) => { const L = { k, wrap, g: new THREE.Group(), x: 0 }; G.add(L.g); fill(L.g); if (CALM && k !== 1) for (const m of L.g.children) if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } merged(L.g); L.g2 = L.g.clone(); G.add(L.g2); this.layers.push(L); return L; };      // (two of each, side by side: no gap as it slides)
    // the track's ruts, pebbles and tufts, and flowers on the verges
    layer(1, span, g => { for (let i = 0; i < (CALM ? 33 : 70); i++) { const x = -span / 2 + r() * span, z = -0.25 + r() * 0.5;
      if (i % 3 === 0) this.mesh(new THREE.BoxGeometry(0.22 + r() * 0.2, 0.004, 0.025), '#b48c5a', x, 0.007, z * 0.6, g, false).material = this.M2(CALM ? '#c39d6b' : '#b48c5a', 0.35);
      else if (i % 3 === 1) this.mesh(new THREE.DodecahedronGeometry(0.012 + r() * 0.012, 0), CALM ? '#bcb4a6' : '#a8a39a', x, 0.01, z, g, false);
      else { const zz = -(0.38 + r() * 0.9); this.mesh(new THREE.ConeGeometry(0.02, 0.07 + r() * 0.05, 5), CALM ? '#78ad4f' : '#5f9a3a', x, 0.04, zz, g, false); } } });      // (10 Dec 2026, Audrey: no flowers, nothing in front of the track: tufts behind it only)
    // the fence behind the track (its posts go by; its rails are long)
    layer(CALM ? 0.6 : 1, span, g => { for (let x = -span / 2; x < span / 2; x += CALM ? 1.0 : 0.7) this.mesh(new THREE.BoxGeometry(0.05, 0.36, 0.05), CALM ? '#9a7b59' : '#8a6a48', x, 0.18, -0.62, g); });
    // street lamps along the track (3 Dec 2026, Audrey: "I prefer it to follow real time of the day but you can defo add public
    // light"): an iron post behind the fence's line, its arm over the track and a lantern; by night the lanterns glow and warm
    // pools of light lie on the track under them (lit(): their glow with the farm's night)
    { const glass = this.glassMat = new THREE.MeshBasicMaterial({ color: '#e9e2cf' }); glass.userData.noGrade = true;
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
      const pool = this.poolMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: '#ffb25a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); pool.userData.noGrade = true;
      layer(1, span, g => { for (let x = -span / 2 + 1.2; x < span / 2; x += CALM ? 14 / 3 : 2.8) { const P = CALM ? '#4d5a52' : '#2e3a33';
        this.mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.86, 8), P, x, 0.43, -0.5, g);
        this.mesh(new THREE.CylinderGeometry(0.03, 0.036, 0.06, 8), P, x, 0.03, -0.5, g);
        const arm = this.mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 6), P, x, 0.84, -0.33, g); arm.rotation.x = Math.PI / 2;
        this.mesh(new THREE.ConeGeometry(0.07, 0.06, 8), P, x, 0.82, -0.16, g);
        const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.07, 8), glass); gl.position.set(x, 0.765, -0.16); g.add(gl);
        const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.0).rotateX(-Math.PI / 2), pool); pl.position.set(x, 0.012, -0.05); pl.renderOrder = 2; g.add(pl); } }); }
    for (const y of [0.16, 0.3]) this.mesh(new THREE.BoxGeometry(80, 0.035, 0.025), '#9b7a55', 0, y, -0.62, G);
    // the hedge
    layer(CALM ? 0.45 : 0.6, span, g => { for (let x = -span / 2; x < span / 2; x += 0.5) { const s = 0.2 + r() * 0.09; for (let k = 0; k < 3; k++) { const rad = s * (0.7 + 0.3 * r()); this.mesh(new THREE.SphereGeometry(rad, 8, 6), HAZE(r() < 0.5 ? '#4f8a35' : '#5b9a3e', 0.12), x + (k - 1) * 0.18, s * 0.8 + k * 0.04, -1.25 - r() * 0.2, g); } }
      if (CALM) this.mesh(new THREE.BoxGeometry(span, 0.16, 0.34), HAZE('#4a8532', 0.12), 0, 0.08, -1.36, g, false); });      // (calm: a low, dense foot along the hedge, so it stands on the ground: some bushes floated a hand above it)
    // trees
    layer(CALM ? 0.25 : 0.35, 24, g => { for (let x = -12; x < 12; x += 1.8 + r() * 1.6) { const h = 0.45 + r() * 0.3; this.mesh(new THREE.CylinderGeometry(0.045, 0.065, h, 7), HAZE('#7a5a3a', 0.2), x, h / 2, -3.2, g);
      for (let k = 0; k < 4; k++) this.mesh(new THREE.SphereGeometry(0.2 + r() * 0.1, 9, 7), HAZE(['#4c8a34', '#5a9a3c', '#437c2e'][k % 3], 0.2), x + (r() - 0.5) * 0.3, h + 0.12 + (r() - 0.3) * 0.2, -3.2 + (r() - 0.5) * 0.3, g); } });
    // hills, far off
    layer(CALM ? 0.07 : 0.1, 60, g => { for (let x = -30; x < 30; x += 5 + r() * 4) { const m = this.mesh(new THREE.SphereGeometry(1, 16, 10), r() < 0.5 ? '#9cc565' : '#8cbb5a', x, 0, -6.5 - r() * 1.2, g, false); m.scale.set(3 + r() * 2.5, 0.35 + r() * 0.3, 1.2); } });
    // clouds, drifting
    layer(CALM ? 0.04 : 0.05, 70, g => { for (let x = -35; x < 35; x += 7 + r() * 5) for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.32 + r() * 0.2, 10, 8), this.M('#ffffff', true)); m.position.set(x + k * 0.38, 1.05 + r() * 0.35 + (k % 2) * 0.12, -8.5); m.scale.y = 0.6; g.add(m); } });
    // (10 Dec 2026, Audrey: "On the arcade can you remove the flowers on the 1st plan because it hides the view for the obstacles
    // plus it's confusing with the gold eggs you collect during the race": the tall grass and flowers in front of the track gone,
    // and the little flowers on its verges; the only round gold things by the track are the corn and her golden eggs)
  }
  // an arrow bobbing over a thing as it comes, with the line at the top saying what to do: down for a duck (under it), up for a
  // big jump (3 Dec 2026)
  arrow(T, ask) {
    const key = 'arrow_' + ask; let mat = this.mats[key];
    if (!mat) {
      const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), up = ask === 'big';
      x.translate(64, 64); if (up) x.rotate(Math.PI);
      x.beginPath(); x.arc(0, 0, 58, 0, Math.PI * 2); x.fillStyle = '#ffffff'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#e0893a'; x.stroke();
      x.fillStyle = '#e0893a';
      if (up) { x.strokeStyle = '#e0893a'; x.lineWidth = 13; x.lineCap = 'round'; x.lineJoin = 'round'; for (const y0 of [-26, 2]) { x.beginPath(); x.moveTo(-25, y0); x.lineTo(0, y0 + 22); x.lineTo(25, y0); x.stroke(); } }      // (rotated: two chevrons up, "high")
      else { x.beginPath(); x.moveTo(-12, -34); x.lineTo(12, -34); x.lineTo(12, 4); x.lineTo(30, 4); x.lineTo(0, 38); x.lineTo(-30, 4); x.lineTo(-12, 4); x.closePath(); x.fill(); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      mat = this.mats[key] = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }); mat.userData.noGrade = true;
    }
    const sp = new THREE.Sprite(mat); sp.scale.setScalar(0.24); sp.renderOrder = 5; T.arrowY = ask === 'big' ? (T.h || 0.3) + 0.2 : 0.62; sp.position.set(0, T.arrowY, 0.05); T.g.add(sp); T.arrow = sp;
  }
  // a thing on the way, made at its place (x: along the track, ahead of her)
  make(k, x) {
    const g = new THREE.Group(), K = KINDS[k]; g.position.set(x, 0, 0); this.group.add(g);
    const m = (geo, c, x, y, z, par) => { const o = this.mesh(geo, c, x, y, z, par || g); o.material = this.M2(c, 0); return o; };      // (no snow on her things)
    if (k === 'log') { const l = m(this.geo('Cylinder', 0.065, 0.07, 0.5, 10), '#7a5638', 0, 0.07, 0); l.rotation.x = Math.PI / 2; for (const z of [-0.251, 0.251]) { const e = m(this.geo('Circle', 0.058, 10), '#d7b98a', 0, 0.065, z); if (z < 0) e.rotation.y = Math.PI; } }
    else if (k === 'bale' || k === 'bales2') { for (let i = 0; i < (k === 'bales2' ? 2 : 1); i++) { m(this.geo('Box', 0.28, 0.19, 0.42), '#d8b55f', i * 0.02, 0.095 + i * 0.19, 0); for (const x of [-0.07, 0.07]) m(this.geo('Box', 0.015, 0.195, 0.425), '#b0843e', x + i * 0.02, 0.095 + i * 0.19, 0); } }
    else if (k === 'puddle' && !ARCADE.pud) { const p = new THREE.Mesh(this.geo('Circle', 0.22, 24), new THREE.MeshStandardMaterial({ color: '#7fb7d6', roughness: 0.15, metalness: 0.05 })); if (this.ctx.grade) this.ctx.grade(p.material); p.rotation.x = -Math.PI / 2; p.scale.set(1, 0.55, 1); p.position.y = 0.008; p.receiveShadow = true; g.add(p);
      const mud = m(this.geo('Ring', 0.21, 0.25, 24), '#8a6a48', 0, 0.006, 0); mud.rotation.x = -Math.PI / 2; mud.scale.set(1, 0.58, 1); }
    else if (k === 'puddle') {      // (30 Nov 2026, Audrey: "the little water pond as an obstacle is not super visible": seen side-on a flat puddle was a line. Now tipped a little towards us (as drawn games do) so it reads as a pool: a mud bank, bright water, ripples and a glint (her pick of the picture: 30 Nov, 21:15); look 'b', not used: reeds and pebbles too)
      const pg = new THREE.Group(); pg.rotation.x = 0.42; pg.position.y = 0.004; g.add(pg);
      const bank = m(this.geo('Cylinder', 0.27, 0.3, 0.035, 28), '#7a5536', 0, 0.0175, 0, pg); bank.scale.z = 0.62;
      let wm = this.waterMat; if (!wm) { wm = this.waterMat = new THREE.MeshStandardMaterial({ color: '#4aa8e8', roughness: 0.08, metalness: 0.05, emissive: '#1b6aa6', emissiveIntensity: 0.3 }); wm.userData.noSnow = true; if (this.ctx.grade) this.ctx.grade(wm); }
      const w = new THREE.Mesh(this.geo('Circle', 0.235, 28), wm); w.rotation.x = -Math.PI / 2; w.scale.set(1, 0.6, 1); w.position.y = 0.037; pg.add(w);
      const rm = this.rippleMat || (this.rippleMat = new THREE.MeshBasicMaterial({ color: '#eaf7ff', transparent: true, opacity: 0.75 }));
      for (const [r0, r1, x] of [[0.06, 0.075, -0.05], [0.12, 0.133, -0.05], [0.04, 0.052, 0.12]]) { const r = new THREE.Mesh(this.geo('Ring', r0, r1, 24), rm); r.rotation.x = -Math.PI / 2; r.scale.set(1, 0.6, 1); r.position.set(x, 0.039, 0.01); pg.add(r); }
      const gl = new THREE.Mesh(this.geo('Circle', 0.03, 12), rm); gl.rotation.x = -Math.PI / 2; gl.scale.set(1.8, 0.5, 1); gl.position.set(0.1, 0.04, -0.06); pg.add(gl);
      if (ARCADE.pud === 'b') {
        for (const [x, z, r] of [[-0.24, 0.1, 0.025], [-0.19, 0.15, 0.018], [0.23, 0.12, 0.022], [0.27, 0.04, 0.016]]) { const st = m(this.geo('Sphere', r, 8, 6), '#b9b2a6', x, 0.035, z, pg); st.scale.y = 0.7; }
        for (let i = 0; i < 6; i++) { const rd = m(this.geo('Cone', 0.008, 0.13 + (i % 3) * 0.03, 5), i % 2 ? '#5e9b3a' : '#7bb24a', 0.1 + i * 0.022, 0.07 + (i % 3) * 0.015, -0.13 - (i % 2) * 0.02, pg); rd.rotation.z = (i - 2.5) * 0.08; }
        const cat = m(this.geo('Cylinder', 0.011, 0.011, 0.05, 6), '#7a4a26', 0.144, 0.17, -0.13, pg); cat.rotation.z = -0.08; } }
    else if (k === 'ball') { m(this.geo('Sphere', 0.09, 16, 12), '#e0483a', 0, 0.09, 0); const b = m(this.geo('Torus', 0.09, 0.018, 6, 20), '#f6f3ea', 0, 0.09, 0); b.rotation.y = Math.PI / 2; g.userData.spin = g.children.slice(-2); }
    else if (k === 'bucket') { m(this.geo('Cylinder', 0.1, 0.085, 0.28, 16, 1, true), '#a8aeb4', 0, 0.14, 0).material.side = THREE.DoubleSide; m(this.geo('Circle', 0.085, 14), '#8f959b', 0, 0.002, 0).rotation.x = -Math.PI / 2;
      const h = m(this.geo('Torus', 0.1, 0.006, 5, 16, Math.PI), '#6b7076', 0, 0.28, 0); h.rotation.y = Math.PI / 2; m(this.geo('Circle', 0.095, 14), '#7fb0cf', 0, 0.25, 0).rotation.x = -Math.PI / 2; }
    else if (k === 'branch') {      // (an old tree just behind the fence, a leafy bough hanging low over the track)
      const tz = CALM ? -0.55 : -0.85; m(this.geo('Cylinder', 0.09, 0.12, 1.1, 8), '#6e5034', -0.05, 0.55, tz); m(this.geo('Sphere', 0.45, 10, 8), '#4c8a34', -0.05, 1.2, tz);
      const b = CALM ? m(this.geo('Cylinder', 0.025, 0.04, 0.73, 7), '#6e5034', 0, 0.55, -0.285) : m(this.geo('Cylinder', 0.025, 0.04, 0.9, 7), '#6e5034', 0, 0.62, -0.42); b.rotation.x = Math.PI / 2 + (CALM ? 0.756 : 0.55);
      const bb = m(this.geo('Cylinder', 0.018, 0.025, 0.56, 6), '#6e5034', 0, 0.3, 0); bb.rotation.z = Math.PI / 2;
      for (let i = 0; i < 7; i++) m(this.geo('Sphere', 0.06 + (i % 3) * 0.012, 8, 6), i % 2 ? '#4f8a35' : '#5f9e40', -0.24 + i * 0.08, 0.285 + (i % 2) * 0.04, (i % 3 - 1) * 0.06); }
    else if (k === 'line') {      // (two posts behind the track, their arms over it, the washing line along it: shirts and socks pegged on)
      for (const x of [-0.42, 0.42]) { m(this.geo('Cylinder', 0.022, 0.022, 0.62, 7), '#8a6a48', x, 0.31, -0.5); const a = m(this.geo('Cylinder', 0.014, 0.014, 0.52, 6), '#8a6a48', x, 0.6, -0.25); a.rotation.x = Math.PI / 2; }
      const rope = m(this.geo('Cylinder', 0.005, 0.005, 0.86, 5), '#f4f0e6', 0, 0.58, 0); rope.rotation.z = Math.PI / 2;
      const C = ['#e46b6b', '#6ba0e4', '#f2d14b', '#f6f3ea', '#9bd07a']; for (let i = 0; i < 5; i++) { const x = -0.3 + i * 0.15, tall = i % 2 ? 0.25 : 0.36; m(this.geo('Box', 0.12, tall, 0.012), C[i], x, 0.58 - tall / 2, 0); m(this.geo('Box', 0.012, 0.03, 0.015), '#c9a26b', x, 0.58, 0.01); } }
    const T = { k, x, g, ...K, done: false, hit: false, wob: 0, vx: 0 };
    this.things.push(T); return T;
  }
  // corn on the way: a row along the ground, or an arc over a hop (picked up as she goes through it)
  cornRow(x, n, arc, y0 = 0.1) {
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, y = y0 + (arc ? Math.sin(Math.PI * u) * arc : 0), m = new THREE.Mesh(this.cornGeo || (this.cornGeo = new THREE.SphereGeometry(0.03, 8, 6)), this.M2('#f2c230', 0));
      m.scale.set(0.8, 1.15, 0.8); m.position.set(x + i * 0.17, y, 0); m.castShadow = true; this.group.add(m); this.corns.push({ m, x: x + i * 0.17, y, egg: false }); }
  }
  goldEgg(x, y = 0.52) { const m = new THREE.Mesh(this.geo('Sphere', 0.045, 12, 10), this.eggMat || (this.eggMat = new THREE.MeshStandardMaterial({ color: '#f2c230', metalness: 0.6, roughness: 0.25, emissive: '#b98a10', emissiveIntensity: 0.7 }))); m.scale.set(0.82, 1.1, 0.82); m.position.set(x, y, 0); m.castShadow = true; this.group.add(m); this.corns.push({ m, x, y, egg: true }); }
  // the finish: two posts, the red ribbon and bunting, ahead of her
  finish(x) { const g = new THREE.Group(); g.position.set(x, 0, 0); this.group.add(g); this.fin = { g, x };
    for (const z of [-0.45, 0.45]) this.mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.7, 8), '#f6f3ea', 0, 0.35, z, g);
    const rb = this.mesh(new THREE.BoxGeometry(0.02, 0.03, 0.9), '#d9473a', 0, 0.3, 0, g); this.fin.ribbon = rb;
    const C = ['#e46b6b', '#f2c230', '#6ba0e4', '#9bd07a']; for (let i = 0; i < 6; i++) { const f = this.mesh(new THREE.ConeGeometry(0.035, 0.07, 3), C[i % 4], 0, 0.62, -0.38 + i * 0.152, g, false); f.rotation.x = Math.PI; } }
  // the layers slid by (each at its own speed; the far ones slower), two copies of each a wrap apart
  slide(dx) { for (const L of this.layers) { L.x = ((L.x - dx * L.k) % L.wrap - L.wrap) % L.wrap; L.g.position.x = L.x; L.g2.position.x = L.x + L.wrap; } }
  // her steps: the run on the spot (the world goes by), her jump, her duck
  step(dt) {
    const b = this.hen, o = { walking: this.phase === 'run' || (this.phase === 'end' && this.v > 0.2), peck: 0, kick: 0, sit: 0, ruffle: 0, flap: 0, leg: 0, v: this.v, ground: this.v };      // (her speed, and the ground's under her: her strides to match)
    b.root.position.set(ARCADE.x0, 0.015 + this.y, 0); b.root.rotation.y = Math.PI / 2 + (this.bump > 0 ? Math.sin(this.bump * 30) * 0.15 : 0);
    if (this.air) { o.flap = this.vy > 0 ? 1 : 0.5; o.walking = false; }
    if (this.duck > 0 && !this.air) o.sit = 0.85;
    // (4 Dec 2026, Audrey: "when the player swipe down so the chicken goes under the tree, make it more obvious the chicken is
    // down": she flattens right down, long and low, and a little dust flies from her feet as she drops)
    const dn = this.duck > 0 && !this.air ? 1 : 0; this.dk = (this.dk || 0) + (dn - (this.dk || 0)) * Math.min(1, dt * 20);
    if (b.visual) b.visual.scale.set(1 + 0.16 * this.dk, 1 - 0.38 * this.dk, 1 + 0.08 * this.dk);
    if (dn && !this.wasDn) this.dust(); this.wasDn = dn;
    if (this.bump > 0) o.ruffle = 1;
    return o;
  }
  // a tap: a hop (and, held, higher); the finger up: no higher. A swipe down: duck, or down at once from the air
  press() { this.held = true; this.swiped = false; if (!(this.phase === 'run' || (this.phase === 'end' && this.endAt === null)) || this.air || this.pend !== null) return false; this.pend = this.t; return true; }      // (the hop a moment later: hop())
  hop() { this.pend = null; this.air = true; this.vy = ARCADE.hop * (this.worn ? 0.9 : 1); this.boost = this.worn ? ARCADE.boostT * 0.6 : ARCADE.boostT; this.duck = 0; this.pressT = this.t; }      // (worn out: lower, a shorter boost)
  // (7 Dec 2026, Audrey: "If the chicken runs out of energy during the race, it will make mistake become clumsy"): a trip over her own
  // feet now and then, a puff of dust, slowed a moment (never hurt)
  stumble() { this.bump = ARCADE.bumpT * 0.8; this.boost = 0; this.dust(); }
  release() { this.held = false; this.boost = 0; this.swiped = false; }
  // (a swipe starts with the finger coming down, which hops: a swipe begun just now is a duck, not a hop)
  down() { if (!(this.phase === 'run' || (this.phase === 'end' && this.endAt === null))) return false; this.boost = 0;      // (the finger still down: she stays low till it's up)
    this.swiped = true;
    if (this.pend !== null) { this.pend = null; this.duck = ARCADE.duckT; }      // (the tap that began it: no hop)
    else if (this.air && this.t - (this.pressT ?? -9) < 0.25) { this.air = false; this.y = 0; this.vy = 0; this.duck = ARCADE.duckT; }
    else if (this.air) { this.vy = Math.min(this.vy, -3.2); this.duckNext = true; } else this.duck = ARCADE.duckT; return true; }
  get speed() { return this.v; }
  // the lamps by the farm's night (0 day, 1 night): the lanterns glow, their pools on the track, the track a little lighter, the
  // sky and clouds darker (colours only, no new light: nothing to build again)
  lit() {
    const k = this.ctx.night ? Math.max(0, Math.min(1, this.ctx.night())) : 0; if (this.litK !== undefined && Math.abs(k - this.litK) < 0.01) return; this.litK = k;
    if (this.glassMat) this.glassMat.color.set('#e9e2cf').lerp(_warm.set('#ffd27a'), k).multiplyScalar(1 + 0.5 * k);
    if (this.poolMat) this.poolMat.opacity = 0.8 * k;
    const track = this.mats['#cfa874~0.35']; if (track) track.emissive.set('#ffa64d').multiplyScalar(0.1 * k);      // (the track a little lighter: her things dark against it)
    const sky = this.mats['#a9d6f2b'], cl = this.mats['#ffffffb']; if (sky) sky.color.set('#a9d6f2').lerp(_warm.set('#1d2b4f'), k); if (cl) cl.color.set('#ffffff').lerp(_warm.set('#4b5878'), k);      // (the sky by night)
  }
  update(dt) {
    if (this.done) return;
    if (this.phase !== 'ready') dt = easyDt(dt);      // (Easier timing: the run in slow motion, the same course: easy.js)
    this.lit();
    this.t += dt; const A = ARCADE, ctx = this.ctx, say = k => { if (k && !this.said[k]) { this.said[k] = true; if (ctx.say) ctx.say(k); } };
    let fw = { pose: 'wave', face: 'happy', props: {} };
    if (this.phase === 'ready') { if (this.t > 0.2) say('ready'); if (this.t >= A.ready) { this.phase = 'run'; this.t0 = this.t; say('go'); } this.v = 0; }
    else if (this.phase === 'run' || this.phase === 'end') {
      const T = this.t - this.t0;
      const Lv = this.L;
      // her energy as she goes (7 Dec 2026): ctx.energy at the start, ctx.cost the whole run's; gone before the end: worn out, clumsy
      if (this.phase === 'run' && typeof ctx.energy === 'number' && ctx.cost) { const e = Math.max(0, ctx.energy - ctx.cost * Math.min(1, T / Lv.secs)); this.en = Math.ceil(e); if (e <= 0 && !this.worn) { this.worn = true; this.stumbleAt = this.t + 0.5; say('worn'); } }
      if (this.worn && this.phase === 'run' && !this.air && this.bump <= 0 && this.t >= this.stumbleAt) { this.stumble(); this.stumbleAt = this.t + 2.2 + this.r() * 1.6; }
      if (this.pend !== null && this.t - this.pend >= A.wait + 0.09 * (this.worn ? 2 : this.ctx.tired || 0)) this.hop();      // (tired: she's a beat slower off the ground, 3 Dec 2026; worn out, slower still)
      if (this.swiped && this.held && !this.air) this.duck = Math.max(this.duck, 0.12);      // (low while the finger stays down)
      if (this.phase === 'run') { this.v = (Lv.v0 + (Lv.v1 - Lv.v0) * Math.min(1, T / Lv.secs)) * (this.bump > 0 ? 0.45 + 0.55 * (1 - this.bump / A.bumpT) : 1); }
      else { const left = this.fin ? this.fin.x - (ARCADE.x0 - 0.9) : 0; this.v = Math.max(0, Math.min(this.v, left * 2.2)); fw = { pose: 'clap', face: 'happy', props: {} }; }
      const dx = this.v * dt; this.d += dx;
      // her jump: up, a boost while held (higher, up to a point), down; landing (a duck asked for in the air: then)
      if (this.air) { const acc = -A.g + (this.held && this.boost > 0 ? A.boost : 0); this.boost = Math.max(0, this.boost - dt); this.vy += acc * dt; this.y += this.vy * dt;
        if (this.y <= 0) { this.y = 0; this.vy = 0; this.air = false; if (this.duckNext) { this.duck = A.duckT * 0.7; this.duckNext = false; } } }
      if (this.duck > 0) this.duck -= dt;
      if (this.bump > 0) this.bump = Math.max(0, this.bump - dt);
      // the world goes by
      this.slide(dx);
      for (const T of this.things) { if (T.arrow) T.arrow.position.y = T.arrowY + 0.025 * Math.sin(this.t * 9); T.x -= dx; if (T.roll && !T.hit) T.x -= T.roll * dt; T.x += T.vx * dt; T.vx *= Math.pow(0.2, dt); T.g.position.x = T.x;
        if (T.spin) for (const s of T.g.userData.spin || []) s.rotation.z += (this.v + T.roll) * dt / 0.09;
        if (T.wob > 0) { T.wob = Math.max(0, T.wob - dt); T.g.rotation.z = Math.sin(T.wob * 22) * T.wob * 0.35; } }
      for (const C of this.corns) { C.x -= dx; C.m.position.x = C.x; C.m.rotation.y += dt * 3; }
      if (this.fin) { this.fin.x -= dx; this.fin.g.position.x = this.fin.x; if (this.fin.x < A.x0 && !this.fin.broke) { this.fin.broke = true; this.fin.ribbon.scale.z = 0.01; if (ctx.hearts) ctx.hearts(this.group.localToWorld(new THREE.Vector3(A.x0, 0.6, 0))); } }
      const fx = this.farmer.pos; fx.x -= dx; if (this.phase === 'end' && this.fin && !this.farmerBack) { this.farmerBack = true; fx.set(this.fin.x + 0.55, 0, -0.55); this.farmer.root.rotation.y = -0.4; } if (this.phase === 'end') fx.x = this.fin.x + 0.55;
      // what comes next: the things at their spacing (closer as it goes), corn between, a golden egg now and then
      if (this.phase === 'run' && this.d < this.span) {      // (things up to a fixed point on the course: the same course each time)
        if (this.d >= this.nextAt) { const rr = this.rr, pool = Lv.kinds, newest = pool[pool.length - 1], k = this.queued || (rr() < 0.25 ? newest : pool[(rr() * pool.length) | 0]), x = 3.4 - (this.d - this.nextAt); this.make(k, x);
          const K = KINDS[k], c = rr(); this.n = (this.n || 0) + 1;
          if (K.ask === 'hop' && !K.roll && this.n >= this.eggAt) { this.goldEgg(x); this.eggAt = this.n + 5 + ((rr() * 3) | 0); }      // (a golden egg now and then, up over a hop: a hop gets it)
          else if (K.ask === 'hop' && !K.roll && c < 0.55) this.cornRow(x - 0.3, 4, 0.1, 0.38);      // (not over a rolling ball: it comes on faster than the corn) else if (K.ask === 'duck' && c < 0.5) this.cornRow(x - 0.3, 4, 0, 0.07);      // (over a hop, above her head: only a jump gets it; under a duck, low)
          // (the next one: the level's spacing, never closer than she needs at the speed she'll be going: FAIR, the next kind picked now)
          const Tn = this.when(this.d), u = Math.min(1, Tn / Lv.secs), vNext = Lv.v0 + (Lv.v1 - Lv.v0) * Math.min(1, (Tn + 2) / Lv.secs), nk = rr() < 0.25 ? newest : pool[(rr() * pool.length) | 0];
          const gap = Math.max(Lv.gap[0] + (Lv.gap[1] - Lv.gap[0]) * u + rr() * 0.5, FAIR(k, nk, vNext, Lv.slack)); this.queued = nk; this.nextAt = this.d + gap; this.cornAt = this.d + gap / 2; }
        if (this.d >= this.cornAt) { if (this.rr() < 0.3) this.cornRow(3.4 - (this.d - this.cornAt), 3, 0, 0.1); this.cornAt = Infinity; }
      }
      // her box against theirs: a bump, or cleared once it's behind her
      const hx0 = A.x0 - A.w, hx1 = A.x0 + A.w, hy0 = this.y, hy1 = this.y + (this.duck > 0 && !this.air ? A.hd : A.h);
      for (const T of this.things) {
        if (!T.done && !T.hit && T.x + T.w > hx0 && T.x - T.w < hx1) {
          const hit = T.y0 !== undefined ? hy1 > T.y0 : T.flat ? hy0 < 0.03 : hy0 < T.h;
          if (hit) { T.hit = true; this.met++; this.knock(T); }
        }
        if (!T.done && !T.hit && T.x + T.w < hx0) { T.done = true; this.met++; this.clean++; if (ctx.hearts && this.clean % 5 === 0) ctx.hearts(this.group.localToWorld(new THREE.Vector3(A.x0, 0.55, 0))); }
        // (what to do, said big at the top as one comes: the first two big jumps and the first three ducks of a run; 3 Dec 2026,
        // Audrey on level 5: "not sure how to pass these trees")
        const ask = T.y0 !== undefined ? 'duck' : T.h > 0.25 ? 'big' : null;
        if (ask && !T.cued && this.phase === 'run' && T.x > A.x0 && T.x - A.x0 < Math.max(1.4, this.v * 1.25)) { T.cued = true; const C = this.cues || (this.cues = { duck: 0, big: 0 }); if (C[ask] < (ask === 'duck' ? 3 : 2)) { C[ask]++; this.askCue = { ask, t: this.t }; this.arrow(T, ask); } }
      }
      for (const C of this.corns) if (!C.got && Math.abs(C.x - A.x0) < 0.12 && C.y > hy0 - 0.04 && C.y < hy1 + 0.05) { C.got = true; C.m.visible = false; if (C.egg) this.eggs++; else this.corn++; }
      // gone by on the left: away
      this.things = this.things.filter(T => { if (T.x < -4) { T.g.removeFromParent(); return false; } return true; });
      this.corns = this.corns.filter(C => { if (C.x < -4 || C.got) { C.m.removeFromParent(); return false; } return true; });
      this.puffs = this.puffs.filter(P => { P.t += dt; P.m.position.addScaledVector(P.v, dt); P.v.y -= 1.4 * dt; P.m.rotation.z += dt * 4; if (P.t > 1) { P.m.removeFromParent(); return false; } return true; });
      if (this.phase === 'run' && T >= Lv.secs) { this.phase = 'end'; this.finish(Math.max(1.6, ...this.things.filter(T => !T.done && !T.hit).map(T => T.x + T.w + 0.6))); this.endAt = null; }      // (the ribbon past anything still to come: she can still hop it)
      if (this.phase === 'end' && this.v <= 0.02 && this.endAt === null) { this.endAt = this.t; say(this.met && this.clean / this.met >= 0.75 ? 'great' : 'good'); }
      if (this.phase === 'end' && this.endAt !== null && this.t - this.endAt > A.after && !this.ended) { this.ended = true; if (ctx.onEnd) ctx.onEnd(this.skipped ? { skipped: true } : { clean: this.clean, met: this.met, corn: this.corn, eggs: this.eggs, score: this.score(), run: 'arcade', level: this.L.n }); }
    }
    this.farmer.want = fw; this.farmer.update(dt > 0 ? dt : 1);
  }
  // a bump: she stumbles (a few feathers), slows a moment; the thing knocked aside (rolled on, tipped, shaken, a splash)
  dust() {
    const M = this.dustMat || (this.dustMat = new THREE.MeshBasicMaterial({ color: '#d9c49a', transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(this.geo('Sphere', 0.028, 6, 4), M); m.scale.setScalar(0.75 + this.r() * 0.5); m.position.set(ARCADE.x0 - 0.04 + this.r() * 0.1, 0.03, (this.r() - 0.5) * 0.12); this.group.add(m); this.puffs.push({ m, t: 0.35, v: new THREE.Vector3(-0.6 - this.r() * 0.5, 0.25 + this.r() * 0.35, (this.r() - 0.5) * 0.4) }); }
  }
  knock(T) {
    this.bump = ARCADE.bumpT; this.boost = 0;
    T.wob = 0.9; if (T.k === 'log' || T.k === 'ball' || T.k === 'bucket') T.vx = 1.2; if (T.k === 'bale' || T.k === 'bales2') T.vx = 0.5;
    const M = this.featherMat || (this.featherMat = new THREE.MeshBasicMaterial({ color: T.k === 'puddle' ? '#dff1fb' : '#fff8ec', transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.035, 0.018), M); m.position.set(ARCADE.x0, 0.2 + this.y, 0.02); this.group.add(m); const a = this.r() * Math.PI; this.puffs.push({ m, t: 0, v: new THREE.Vector3(Math.cos(a) * 0.5, 0.5 + this.r() * 0.6, (this.r() - 0.5) * 0.3) }); }
  }
  // the course without bumps: how far by time T, and when she'd be at d
  at(T) { const L = this.L; T = Math.min(T, L.secs); return L.v0 * T + (L.v1 - L.v0) * T * T / (2 * L.secs); }
  when(d) { const L = this.L, a = (L.v1 - L.v0) / (2 * L.secs), b = L.v0; return a > 0 ? (-b + Math.sqrt(b * b + 4 * a * d)) / (2 * a) : d / b; }
  score() { return this.clean * 10 + this.corn + this.eggs * 25; }
  // the line at the top: the time left, her corn, the score
  // (3 Dec 2026, Audrey: "is it what I win at the top? The corn and the egg? Needs to be more clear": the corn and eggs are part of
  // her score, so the line has the level, the time left and her score; main.js draws it with her energy beside it)
  hud() { if (this.phase !== 'run') return null; const left = Math.max(0, Math.ceil(this.L.secs - (this.t - this.t0))), P = this.ctx.perfect, sc = P ? Math.min(100, Math.round(100 * this.score() / P)) : this.score(); return { lv: this.L.n, left, sc, of: P ? 100 : 0, best: this.ctx.target || 0, cue: this.askCue && this.t - this.askCue.t < 1.6 ? this.askCue.ask : null }; }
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
    for (const k in this.geos || {}) this.geos[k].dispose();
  }
}

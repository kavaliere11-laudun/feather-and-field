// Fishing (release 5; game-plan-v2.md §8; Audrey, 28 Oct: the fish "Perfect, carry on"; a legendary fish: "Photo, then let
// go", "and on top of that each time the farmer fishes a new breed of fish he is happy and does a little celebration").
// The farmer out at the end of the pond's dock (or, from level 8, on the river's footbridge), where his old cane rod lies
// (farmer.js makeRod) and his bucket of water stands: he crouches and picks the rod up (and lays it down again when he's
// done: never just there or gone). On the river the float drifts off downstream with the current (o.drift).
//  1. Tap the water to cast: the rod drawn back over the shoulder and swung, the float flying out on its line to where you
//     tapped (as near as the rod reaches), a little ring where it lands.
//  2. Watch the float: it bobs; then it's pulled under with a splash and a "!": the bar comes up (see FIGHT below).
//     Tapping before: "Too soon!", the fish wary a moment more. Too slow: it's off with the worm.
//  3. Reel in by holding: the line's pull on a gauge, keep it in the green while the fish pulls (it comes in while the pull's
//     in the green, quicker while you're reeling; rare fish pull harder, a legendary one hardest). Too hard for too long and the line snaps; too slack and it slips the hook. Its shadow comes in
//     under the water as you reel, now and then a rare one leaps.
//  4. Out it comes on the line, up in front of him; he takes it in his left hand, crouches to lay the rod down, and holds it
//     cradled on both palms, turned round to show you; a fish new to you: held out on his left palm, a hop and a fist
//     punched in the air, hooray ("A new fish!"). Its card (main.js gameUI.fishCard); then he turns to the bucket, crouches
//     and lowers it into the water there for the village aquarium shop (a legendary one: at the dock's edge, back into the
//     pond), and picks his rod up again (or leaves it lying there and goes).
// The game's side (the worms, which fish, the coins and XP, the save) is game.js; the farmer's walk out and back,
// farmlife.js fishAt; main.js puts it on the dock, its gate and the taps.
import * as THREE from 'three';
import { Fish } from './fish.js';
import { makeRod } from './farmer.js';
import { easyFight } from './easy.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sm = u => u * u * (3 - 2 * u);
// (10 Nov 2026, Audrey: "let's review how it works. I liked the progression bar with a green part. We can make it that the
// player needs to click when the cursor is in the green. The green section is more or less big depending on the fish, it
// has to be always reasonably achievable, the player has up to 3 tries"): cast, wait for the bite; the float dives and a
// bar comes up, a marker going to and fro along it, a green part somewhere on it: a tap while the marker's in the green
// and the fish is hooked and comes in by itself; a tap outside it: a try gone, the green somewhere else; three tries. Left
// alone 15 s: off with the worm.
// by how rare the fish is: the green's share of the bar, the seconds the marker takes to cross it; the first catch the easiest
// Harder fish by fish (8 Dec 2026, Audrey: "can it become harder each time you fish a fish, it resets at every session. So for
// example I start fishing, fish 1 super easy, fish 2 a little less, and so forth … If I stop fishing, and start again, it
// resets"): the trip's first fish a wide green and a slow marker; each one landed, the green a little smaller (×0.88) and the
// marker a touch quicker (×0.95), never past a floor where it stays in the green a fifth of a second a pass; a rarer fish
// still harder than a common one at the same point. A new trip (back out on the dock): easy again
const FIGHT = [{ green: 0.5, sweep: 1.9, gMin: 0.2, sMin: 1.15 }, { green: 0.38, sweep: 1.75, gMin: 0.17, sMin: 1.2 }, { green: 0.3, sweep: 1.65, gMin: 0.16, sMin: 1.25 }];
const RAMP = { green: 0.82, sweep: 0.92 };      // (9 Dec 2026, Audrey: "make fishing harder a little bit faster": ×0.82 and ×0.92 a fish, were ×0.88 and ×0.95: the floor reached by about the sixth fish, not the ninth)
const fightAt = (rare, k) => { const F = FIGHT[rare] || FIGHT[0]; return { green: Math.max(F.gMin, F.green * RAMP.green ** k), sweep: Math.max(F.sMin, F.sweep * RAMP.sweep ** k) }; };
const TRIES = 3, BITE_T = 15, IN_T = 1.5;      // (tries; the bite's longest wait; the seconds a hooked fish takes to come in)

// ---- the little things on the water: rings spreading, the float, the line, a fish's shadow, a "!"
function ringPool(scene, n, y) {
  const geo = new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), list = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false }));
    m.visible = false; m.renderOrder = 3; m.material.userData.noGrade = true; scene.add(m); list.push({ m, t: 1, T: 1, r: 0.1 });
  }
  return {
    add(x, z, r = 0.25, T = 1.1) { const R = list.reduce((a, b) => (b.t / b.T > a.t / a.T ? b : a)); R.t = 0; R.T = T; R.r = r; R.m.position.set(x, y, z); R.m.visible = true; },
    update(dt) { for (const R of list) { if (!R.m.visible) continue; R.t += dt; const u = R.t / R.T; if (u >= 1) { R.m.visible = false; continue; } R.m.scale.setScalar(0.03 + R.r * sm(u)); R.m.material.opacity = 0.55 * (1 - u); } },
    hide() { for (const R of list) R.m.visible = false; },
  };
}
function makeFloat(grade) {
  const g = new THREE.Group(), mat = c => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.45 }); if (grade) grade(m); return m; };
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e2412b'));
  const bot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#f6f1e4'));
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.04, 6).translate(0, 0.035, 0), mat('#e2412b'));
  g.add(top, bot, stick); g.visible = false;
  return g;
}
// the line: a thin ribbon turned to the camera (a plain line would be a hair's width on a phone), from the rod's tip to the
// float (or the fish). (9 Dec 2026, Audrey: "can you improve a bit the movement of the fishing line please"): its hang
// (sag: + down, - a hump up) eases from one moment to the next instead of jumping; where it's slack it lies on the water
// rather than dipping under it; a breeze sways it gently, most in the middle (sway); a hooked fish makes it hum, taut
// (buzz); on the cast it trails up behind the flying float
class Line {
  constructor(scene, n = 30) {
    this.n = n; this.pos = new Float32Array(n * 2 * 3); this.pts = Array.from({ length: n }, () => new THREE.Vector3());
    const g = new THREE.BufferGeometry(), idx = [];
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#f3eedf', transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false }));
    this.mesh.material.userData.noGrade = true; this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; this.mesh.visible = false; scene.add(this.mesh);
    this._s = new THREE.Vector3(); this._d = new THREE.Vector3(); this._side = new THREE.Vector3();
  }
  // o: { sway (m, sideways at the middle), buzz (m, a quick hum), t (s, for both), water (the surface it lies on), w (width) }
  set(from, to, sag, camDir, o = {}) {
    const P = this.pos, n = this.n, pts = this.pts, w = o.w || 0.0048, t = o.t || 0;
    const side = this._side.set(to.z - from.z, 0, -(to.x - from.x)); if (side.lengthSq() > 1e-8) side.normalize(); else side.set(1, 0, 0);
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), bell = 4 * u * (1 - u), p = pts[i].copy(from).lerp(to, u);
      p.y -= sag * bell;
      if (o.sway) { p.addScaledVector(side, o.sway * bell * Math.sin(t * 1.7 - u * 3.2)); p.y += o.sway * 0.35 * bell * Math.sin(t * 2.3 - u * 4.6 + 1); }
      if (o.buzz) p.y += o.buzz * bell * Math.sin(t * 52 - u * 11);
      if (o.water != null && u > 0.04) p.y = Math.max(p.y, o.water + 0.004);      // (slack: lying on the water, not under it)
    }
    for (let i = 0; i < n; i++) {
      const a = pts[i], d = this._d.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]);
      this._s.copy(d).cross(camDir).normalize().multiplyScalar(w / 2);
      P.set([a.x + this._s.x, a.y + this._s.y, a.z + this._s.z, a.x - this._s.x, a.y - this._s.y, a.z - this._s.z], i * 6);
    }
    this.mesh.geometry.attributes.position.needsUpdate = true; this.mesh.visible = true;
  }
}
function bangSprite() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d');
  c.fillStyle = 'rgba(255,253,247,0.97)'; c.beginPath(); c.arc(48, 48, 40, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#e2512a'; c.font = '900 62px Nunito, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 48, 52);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false }); m.userData.noGrade = true;
  const s = new THREE.Sprite(m); s.renderOrder = 13; s.visible = false; s.scale.setScalar(0.22);
  return s;
}
// the bucket by his feet: zinc, a water line inside
function makeBucket(grade) {
  const g = new THREE.Group(), mat = (c, r = 0.4, me = 0.5) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: me }); if (grade) grade(m); return m; };
  const side = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.2, 18, 1, true).translate(0, 0.1, 0), mat('#a9b2b6')); side.material.side = THREE.DoubleSide;
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.1, 18).rotateX(-Math.PI / 2).translate(0, 0.004, 0), mat('#8a9397'));
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.118, 18).rotateX(-Math.PI / 2).translate(0, 0.16, 0), mat('#5aa6c8', 0.15, 0));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.008, 6, 22).rotateX(Math.PI / 2).translate(0, 0.2, 0), mat('#c2c9cc'));
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.004, 4, 16, Math.PI).translate(0, 0.2, 0), mat('#7d8589'));
  for (const o of [side, bottom, water, rim, handle]) { o.castShadow = true; g.add(o); }
  g.visible = false;
  return g;
}

// his torch, laid down on the dock at night while he fishes by its lantern (9 Dec 2026, Audrey: "When fishing by night the
// farmer should leave his torch and use only the public light"): dark green, its lens off, on its side behind the bucket
function makeTorch(grade) {
  const g = new THREE.Group(), mat = (c, r = 0.55, me = 0.2) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: me }); if (grade) grade(m); return m; };
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.16, 12).rotateZ(Math.PI / 2), mat('#2f4a3a'));
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.022, 0.05, 14).rotateZ(Math.PI / 2).translate(0.105, 0, 0), mat('#3c5848'));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.004, 6, 16).rotateY(Math.PI / 2).translate(0.13, 0, 0), mat('#b9bfc2', 0.35, 0.7));
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.027, 16).rotateY(Math.PI / 2).translate(0.131, 0, 0), mat('#d8d6c4', 0.2, 0));
  const sw = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, 0.014).translate(0.02, 0.021, 0), mat('#b23a2c', 0.5, 0));
  for (const o of [body, head, rim, lens, sw]) { o.castShadow = true; g.add(o); }
  g.visible = false;
  return g;
}

// the rod's places: lying on the dock by his right foot (its grip by his foot, pointing back along the dock), or in his
// right fist; moving between them as he crouches to lay it down or pick it up (never just there or gone)
const _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3();
function lerpMatrix(A, B, k, out) { A.decompose(_p1, _q1, _s1); B.decompose(_p2, _q2, _s2); return out.compose(_p1.lerp(_p2, k), _q1.slerp(_q2, k), _s1.lerp(_s2, k)); }

export class Fishing {
  // o: { scene, grade, water ('pond' or 'river'), waterY, spot: { stand: [x, z], face (heading out over the water), deck
  // (its height) }, inWater(x, z), reach: [nearest, farthest] a cast can land, game, t(key, vars), hint(text), say(key) (the
  // farmer's lines), card(result, then(keep)), wake(ms); and where it's not a dock's end: bucketAt (Vector3), rodRest
  // (Matrix4: the rod lying there, along its +z), castTo(x, z) ([x, z] the float goes to for a tap there, or null),
  // drift(target, dt) (the float carried along) }
  constructor(o) {
    this.o = o; this.state = 'off'; this.t = 0; this.hold = false; this.T = 0; this.p = 0; this.rodIn = false;
    this.float = makeFloat(o.grade); o.scene.add(this.float);
    this.line = new Line(o.scene); this.rings = ringPool(o.scene, 8, o.waterY + 0.003);
    this.bang = bangSprite(); o.scene.add(this.bang);
    const S = o.spot, h = S.face, f = new THREE.Vector3(Math.sin(h), 0, Math.cos(h)), left = new THREE.Vector3(Math.cos(h), 0, -Math.sin(h));
    this.fwd = f; this.left = left;
    // the bucket on his left, the rod lying on his right: both stay on the dock (they're his, kept there)
    this.bucket = makeBucket(o.grade); o.scene.add(this.bucket);
    const B = o.bucketAt ? o.bucketAt.clone() : new THREE.Vector3(S.stand[0], S.deck, S.stand[1]).addScaledVector(left, 0.36).addScaledVector(f, -0.04); this.bucket.position.copy(B);
    this.bucketAt = B;
    this.torchDown = makeTorch(o.grade); o.scene.add(this.torchDown);      // (behind the bucket, across the dock)
    this.torchDown.position.copy(B).addScaledVector(f, -0.24).addScaledVector(left, 0.02); this.torchDown.position.y += 0.021; this.torchDown.rotation.y = Math.atan2(left.x, left.z) - Math.PI / 2 + 0.35;
    this.deckRod = new THREE.Group(); this.deckRod.matrixAutoUpdate = false; const inner = makeRod(o.grade); inner.position.set(0, 0, 0); inner.rotation.set(0, 0, 0); this.deckRod.add(inner); o.scene.add(this.deckRod);
    const rp = new THREE.Vector3(S.stand[0], S.deck + 0.02, S.stand[1]).addScaledVector(left, -0.3).addScaledVector(f, 0.12);
    const z = f.clone().negate(), y = left.clone().negate(), x = new THREE.Vector3().crossVectors(y, z);          // (along the dock towards the bank, its reel to the side)
    this.rodRest = o.rodRest ? o.rodRest.clone() : new THREE.Matrix4().makeBasis(x, y, z).setPosition(rp);
    this.deckRod.matrix.copy(this.rodRest); this.deckRod.updateMatrixWorld(true);
    const sh = new THREE.Mesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#203747', transparent: true, opacity: 0, depthWrite: false }));
    sh.material.userData.noGrade = true; sh.renderOrder = 2; sh.visible = false; o.scene.add(sh); this.shadow = sh;
    this.fish = null; this.ui(); this.props(true);
  }
  get on() { return this.state !== 'off'; }
  props(on) { this.bucket.visible = on; this.deckRod.visible = on && !this.rodIn; }
  // ---- the screen's part, one panel at the bottom (9 Nov 2026, Audrey: the worms and Stop sat on the words saying what to
  // do, "there is no instruction as of how it works"): what to do now, in words (the tip: coloured for the moment to tap,
  // for a warning, for going well), the gauge while reeling (the fish's way in to the bucket over it), then the worms, "?"
  // (how to fish: its card) and Stop. A sheet of glass over the farm from the cast to the catch (a tap or a hold anywhere
  // is the player's; the view stays put); the panel's words and gauge let a hold through to it
  ui() {
    const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
    this.bar = el('div', 'fishbar'); this.tipEl = el('div', 'fishtip'); const row = el('div', 'fishrow');
    this.wormsEl = el('span', 'fishworms'); this.stopBtn = el('button', 'fishstop'); this.stopBtn.type = 'button';
    this.stopBtn.addEventListener('click', () => this.stop());
    this.helpBtn = el('button', 'fishhelp', '?'); this.helpBtn.type = 'button'; this.helpBtn.addEventListener('click', () => this.help());
    row.append(this.wormsEl, this.helpBtn, this.stopBtn);
    this.gauge = el('div', 'fishgauge'); const track = el('div', 'fishtrack'); this.green = el('div', 'fishgreen'); this.needle = el('div', 'fishneedle');
    this.prog = el('div', 'fishprog'); this.progFill = el('div', 'fishprogfill'); this.prog.append(this.progFill);
    const way = el('div', 'fishway'); way.append(el('span', 'fishway-e', '🐟'), this.prog, el('span', 'fishway-e', '🪣'));
    track.append(this.green, this.needle); this.way = way; this.track = track; this.gauge.append(track, way); this.gauge.hidden = true;      // (the bar with its green and its marker for the bite; then the way in, 🐟 to 🪣)
    this.row = row; this.bar.append(this.tipEl, this.gauge); this.showBar(false);      // (the worms, ? and Stop on their own at the top, out of the way of the taps on the water: 12 Nov 2026, Audrey: "easy to click on them by mistake while fishing")
    this.glass = el('div', 'fishglass'); this.glass.hidden = true;
    const down = e => { e.preventDefault(); this.press(true); }, up = e => { e.preventDefault(); this.press(false); };
    this.glass.addEventListener('pointerdown', down); this.glass.addEventListener('pointerup', up); this.glass.addEventListener('pointercancel', up); this.glass.addEventListener('pointerleave', up);
    document.body.append(this.glass, this.bar, this.row);
  }
  showBar(on) { this.bar.hidden = !on; if (this.row) this.row.hidden = !on; document.body.classList.toggle('fishing', on); if (on) this.helpBtn.setAttribute('aria-label', this.o.t('fhelp_title')); }
  // the panel's words: what to do now (kind: 'bite', 'warn' or 'good' colours them); flash: something that happened, for a
  // couple of seconds, then back to what to do
  words(key, kind = '') { this.tipUntil = 0; if (this.tipKey === key) return; this.tipKey = key; this.tipEl.textContent = key ? this.o.t(key) : ''; this.tipEl.className = 'fishtip' + (kind ? ' ' + kind : ''); }
  flash(key) { this.words(key, 'warn'); this.tipUntil = performance.now() + 2600; }
  nowTip() {
    const s = this.state;
    if (s === 'ready') this.words(this.o.game.worms() ? 'fish_cast' : 'fish_worms0');
    else if (s === 'wait' || s === 'cast') this.words('fish_watch');
    else if (s === 'bite') this.words(this.second ? 'fish_pull' : 'fish_bite', 'bite');
  }
  // how to fish (its card: main.js); by itself the first time he's ready to cast, while no fish is in yet
  anyCaught() { const g = this.o.game.data && this.o.game.data.fish && this.o.game.data.fish.got; return !!g && Object.keys(g).length > 0; }
  help() { if (this.o.help) this.o.help(!this.anyCaught()); }
  fight() { return easyFight(this.easy ? fightAt(0, 0) : fightAt(this.bite.rare, this.trip || 0)); }      // (Easier timing: a bigger green, a slower marker: easy.js)      // (the very first catch ever: the easiest there is)
  refreshBar() {
    const n = this.o.game.worms(), t = this.o.t;
    this.wormsEl.textContent = '🪱 ' + (n === 1 ? t('fish_worms1') : n ? t('fish_worms', { n }) : t('fish_worms0'));
    this.stopBtn.textContent = t('fish_stop');
  }
  // ---- out at the dock's end (main.js, once the farmer's there): he crouches and picks his rod up, then he's ready
  start() { this.state = 'pickup'; this.t = 0; this.then = 'ready'; this.trip = 0; this.o.wake(1500); }      // (trip: the fish landed since he came out: each a little harder)
  ready() {
    this.state = 'ready'; this.t = 0; this.showBar(true); this.refreshBar(); this.tipKey = null; this.nowTip();
    if (!this.helped && !this.anyCaught()) { this.helped = true; this.help(); }
  }
  stop() {                                         // (Stop, or night falling: the line wound in, the rod laid down, off he goes)
    if (['off', 'laydown', 'leaving'].includes(this.state)) return;
    if (['reel', 'bite', 'wait', 'nibble', 'cast'].includes(this.state)) this.o.game.loseFish();
    this.clearWater(); this.showBar(false); this.gauge.hidden = true; this.glass.hidden = true;
    if (this.fish) { this.keep = false; return; }   // (a fish in his hands: into the bucket first; he stops after)
    if (this.rodIn) { this.state = 'laydown'; this.t = 0; this.then = 'leaving'; } else this.state = 'leaving';
    this.o.wake(1000);
  }
  end() { this.clearWater(); if (this.fish) { this.fish.root.removeFromParent(); this.fish = null; } this.result = null; this.state = 'off'; this.rodIn = false; this.showBar(false); this.gauge.hidden = true; this.glass.hidden = true; this.deckRod.matrix.copy(this.rodRest); this.deckRod.updateMatrixWorld(true); this.props(true); }
  clearWater() {
    this.float.visible = false; this.line.mesh.visible = false; this.shadow.visible = false; this.bang.visible = false; this.rings.hide();
    if (this.fish && !['lift', 'unhook', 'show', 'trophy', 'card', 'away'].includes(this.state)) { this.fish.root.removeFromParent(); this.fish = null; }
  }
  // ---- a tap on the farm while ready: the water where it hit (x, z) cast to (as near as the rod reaches); true if taken
  tapWater(x, z) {
    if (this.state !== 'ready') return false;
    const S = this.o.spot, h = S.face, fx = Math.sin(h), fz = Math.cos(h);
    let tx, tz;
    if (this.o.castTo) { const c = this.o.castTo(x, z); if (!c) return false; [tx, tz] = c; }      // (the river: on the stream, downstream)
    else {
      let dx = x - S.stand[0], dz = z - S.stand[1], d = Math.hypot(dx, dz);
      if (d < 1e-3) { dx = fx; dz = fz; d = 1; }
      let a = Math.atan2(dx, dz) - h; a = Math.atan2(Math.sin(a), Math.cos(a)); a = clamp(a, -1.0, 1.0);      // (out in front, not behind him)
      const [r0, r1] = this.o.reach; d = clamp(d, r0, r1);
      tx = S.stand[0] + Math.sin(h + a) * d; tz = S.stand[1] + Math.cos(h + a) * d;
      for (let k = 0; k < 12 && !this.o.inWater(tx, tz); k++) { d = Math.max(r0, d - 0.25); a *= 0.8; tx = S.stand[0] + Math.sin(h + a) * d; tz = S.stand[1] + Math.cos(h + a) * d; }
      if (!this.o.inWater(tx, tz)) return false;
    }
    const bite = this.o.game.castWorm(this.o.water, undefined, undefined, this.o.hour ? this.o.hour() : undefined);      // (the game's own clock: who bites at this hour)
    if (!bite) { this.flash('fish_noworms'); return true; }
    this.bite = bite; this.easy = !this.anyCaught(); this.pull = !!bite.strong && !this.easy; this.second = false; this.refreshBar(); this.words('fish_casting');
    this.target = new THREE.Vector3(tx, this.o.waterY, tz); this.state = 'cast'; this.t = 0; this.glass.hidden = false;
    this.o.wake(3000);
    return true;
  }
  // ---- a tap or a hold on the glass
  press(on) {
    this.hold = false;
    if (!on) return;
    if (this.state === 'bite') {
      const F = this.fight(), x = this.cursor();
      if (x >= this.g0 && x <= this.g0 + F.green) { this.strike(); return; }
      this.tries--; this.needle.classList.add('hot'); this.missT = 0.35;
      if (this.tries <= 0) { this.bang.visible = false; this.lose('fish_missed'); return; }
      this.flash(this.tries === 1 ? 'fish_try1' : 'fish_try2'); this.placeGreen();
      return;
    }
    if (this.state === 'wait') this.flash('fish_soon');      // (too soon: no harm done)
  }
  // the marker's place along the bar (0..1), to and fro; the green put somewhere new (never under the marker)
  cursor() { const F = this.fight(), u = (this.bt / F.sweep) % 2; return u < 1 ? u : 2 - u; }
  placeGreen() { const F = this.fight(), x = this.cursor(); let g = 0; for (let k = 0; k < 8; k++) { g = 0.04 + Math.random() * (0.92 - F.green); if (x < g - 0.12 || x > g + F.green + 0.12) break; } this.g0 = g; this.green.style.left = (g * 100) + '%'; this.green.style.width = (F.green * 100) + '%'; }
  strike() {
    this.state = 'reel'; this.t = 0; this.T = 0.6; this.p = 0;
    this.bang.visible = false; this.track.hidden = true; this.way.hidden = false; this.progFill.style.width = '0%';
    this.words('fish_r_good', 'good'); this.o.wake(3000);
    this.fishAt = this.target.clone(); this.shadow.visible = true; this.shadow.material.opacity = 0;
    const L = Math.max(0.1, (this.bite.cm / 100) * 0.9); this.shadow.scale.set(L * 0.16, 1, L * 0.5);
    this.rings.add(this.target.x, this.target.z, 0.35, 0.9);
  }
  lose(key) {
    this.o.game.loseFish(); this.clearWater(); this.gauge.hidden = true; this.glass.hidden = true;
    this.state = 'ready'; this.t = 0; this.flash(key); this.refreshBar(); this.o.wake(1500);
  }
  // the line drawn this frame: its hang eased towards what this moment wants (rate: how quickly), its sway and hum
  lineTo(tip, to, sag, camDir, dt, o = {}) {
    this.lineT = (this.lineT || 0) + dt;
    this.sagNow = this.sagNow == null ? sag : this.sagNow + (sag - this.sagNow) * Math.min(1, dt * (o.rate || 4));
    this.line.set(tip, to, this.sagNow, camDir, { sway: o.sway ?? 0, buzz: o.buzz || 0, t: this.lineT, water: this.o.waterY });
  }
  // ---- each frame (the water's part; the farmer's own, and the fish in his hands, in drive)
  update(dt, camDir) {
    if (this.state === 'off') return;
    if (this.tipUntil && performance.now() > this.tipUntil) { this.tipUntil = 0; this.tipKey = null; if (this.state !== 'reel') this.nowTip(); }
    if (this.o.reading && this.o.reading() && /^(wait|nibble|bite|reel)$/.test(this.state)) { this.hold = false; return; }      // (the how-to card open: the fish waits)
    this.t += dt; this.rings.update(dt);
    const S = this.o.spot, tip = this.tip, W = this.o.waterY;
    if (this.state === 'cast') {
      // (drawn back, swung: the float leaves the tip at 0.45 s and lands 0.6 s later)
      if (this.t > 0.45 && tip) {
        const u = clamp((this.t - 0.45) / 0.6, 0, 1), p = tip.clone().lerp(this.target, u); p.y = tip.y + (this.target.y - tip.y) * u + 0.9 * 4 * u * (1 - u) * 0.6;
        this.float.position.copy(p); this.float.visible = true;
        if (u < 0.05) this.sagNow = 0;
        this.lineTo(tip, p, -0.16 * (1 - u) * Math.min(1, tip.distanceTo(p) / 2), camDir, dt, { rate: 9, sway: 0.006 });      // (paid out behind the float: a little hump up, laid down as it lands)
        if (u >= 1) { this.state = 'wait'; this.t = 0; this.waitFor = 2 + Math.random() * 3; this.rings.add(this.target.x, this.target.z, 0.22); if (!this.tipUntil) this.nowTip(); }
      }
    } else if (this.state === 'wait' || this.state === 'nibble' || this.state === 'bite') {
      let dip = 0;
      if (this.o.drift) this.o.drift(this.target, dt);          // (the river: carried off downstream, as far as the line lets it)
      if (this.state === 'wait' && this.t > this.waitFor) {      // (the bite: the bar up, three tries)
        this.state = 'bite'; this.t = 0; this.bt = Math.random() * 2; this.tries = TRIES; this.missT = 0;
        this.rings.add(this.target.x, this.target.z, 0.4, 1.0); this.rings.add(this.target.x, this.target.z, 0.25, 0.8);
        this.gauge.hidden = false; this.track.hidden = false; this.way.hidden = true; this.needle.classList.remove('hot'); this.placeGreen(); this.nowTip();
      }
      if (this.state === 'bite') {
        this.bt += dt; dip = Math.min(0.06, this.t * 0.4);
        if (this.second && this.pullFrom) {      // (its shadow off back out, weaving there)
          const u = sm(clamp(this.t / 0.7, 0, 1)), a = this.pullFrom.clone().lerp(this.target, u), w = 0.12 * Math.sin(this.t * 4); this.shadow.visible = true; this.shadow.position.set(a.x + w, W + 0.002, a.z);
          this.shadow.rotation.y = u < 1 ? Math.atan2(this.target.x - this.pullFrom.x, this.target.z - this.pullFrom.z) : this.t * 1.6; if (Math.random() < dt * 3) this.rings.add(a.x, a.z, 0.2, 0.7); this.fishAt = a;
        }
        this.bang.visible = true; this.bang.position.set(this.target.x, W + 0.25 + 0.03 * Math.sin(this.t * 18), this.target.z);
        const x = this.cursor(), F = this.fight(); this.needle.style.left = (x * 100) + '%'; this.needle.classList.toggle('ok', x >= this.g0 && x <= this.g0 + F.green);
        if (this.missT > 0 && (this.missT -= dt) <= 0) this.needle.classList.remove('hot');
        if (this.t > BITE_T) { this.bang.visible = false; this.lose('fish_missed'); return; }
      }
      const fp = this.target.clone(); fp.y = W + 0.006 * Math.sin(this.t * 2.6) - dip;
      this.float.position.copy(fp); this.float.visible = fp.y > W - 0.04;
      if (tip) this.lineTo(tip, fp, this.state === 'bite' ? 0.03 : 0.16, camDir, dt, this.state === 'bite' ? { rate: 6, sway: 0.004, buzz: 0.004 } : { rate: 2.2, sway: 0.022 });      // (waiting: slack, settling onto the water and swaying in the breeze; a bite: drawn tight, trembling)
      this.o.wake(200);
    } else if (this.state === 'reel') {
      // hooked: in it comes by itself
      this.p = clamp(this.p + dt / IN_T, 0, 1); this.T += (0.75 - this.T) * Math.min(1, dt * 6);
      this.progFill.style.width = (this.p * 100) + '%';
      // its shadow coming in under the water, weaving; a ring now and then
      const end = new THREE.Vector3(S.stand[0] + Math.sin(S.face) * 0.6, W, S.stand[1] + Math.cos(S.face) * 0.6);
      const at = this.target.clone().lerp(end, sm(this.p)), side = new THREE.Vector3(Math.cos(S.face), 0, -Math.sin(S.face));
      at.addScaledVector(side, 0.25 * (1 - this.p) * Math.sin(this.t * 1.7));
      const dir = at.clone().sub(this.fishAt); this.fishAt.copy(at);
      this.shadow.position.set(at.x, W + 0.002, at.z); if (dir.lengthSq() > 1e-8) this.shadow.rotation.y = Math.atan2(dir.x, dir.z);
      this.shadow.material.opacity = Math.min(0.32, this.t * 0.6);
      if (Math.random() < dt * 2) this.rings.add(at.x, at.z, 0.14, 0.7);
      this.float.visible = false;
      if (tip) this.lineTo(tip, new THREE.Vector3(at.x, W, at.z), 0.035 * (1.2 - this.T), camDir, dt, { rate: 5, buzz: 0.002 + 0.005 * this.T });      // (hooked: taut, humming harder as it pulls)
      // (29 Dec 2026, Audrey's sister: "Je rendrais aussi la pêche un poil plus compliqué"; her pick "Only big and rare fish fight back": halfway
      // in it pulls away, back to where it was hooked, and the bar asks once more, three tries again; the small ones as ever)
      if (this.pull && !this.second && this.p >= 0.5) {
        this.second = true; this.state = 'bite'; this.t = 0; this.bt = Math.random() * 2; this.tries = TRIES; this.missT = 0; this.pullFrom = at.clone();
        this.rings.add(at.x, at.z, 0.45, 1.0); this.track.hidden = false; this.way.hidden = true; this.needle.classList.remove('hot'); this.placeGreen(); this.nowTip(); this.o.wake(1500); return;
      }
      if (this.p >= 1) this.landed();
      this.o.wake(200);
    } else if (this.state === 'lift' || this.state === 'unhook') {
      // (the line from the rod's tip to its mouth, till he takes it off the hook)
      if (this.fish) { this.fish.amp = this.state === 'lift' ? 0.2 : 0.12; this.fish.rate = 15; this.fish.update(dt); }
      if (tip && this.mouth && (this.state === 'lift' || this.t < 0.75)) this.lineTo(tip, this.mouth, 0, camDir, dt, { rate: 8, buzz: this.state === 'lift' ? 0.003 : 0 }); else this.line.mesh.visible = false;
      this.o.wake(200);
    } else {
      if (this.fish) { this.fish.amp = 0.06; this.fish.rate = 9; this.fish.update(dt); }
      this.o.wake(200);
    }
  }
  landed() {
    this.result = this.o.game.landFish();
    this.gauge.hidden = true; this.shadow.visible = false; this.hold = false; this.showBar(false);
    if (!this.result) { this.lose('fish_slip'); return; }
    this.trip = (this.trip || 0) + 1;
    const f = new Fish(this.result.id, this.o.grade); this.fish = f;
    const L = f.spec.L, show = Math.max(0.3, Math.min(0.72, L * 1.7)) * (0.9 + 0.2 * (this.result.cm - f.spec.cm[0]) / Math.max(1, f.spec.cm[1] - f.spec.cm[0]));      // (larger than life in his hands, so it reads on a phone; a bigger one a little bigger)
    f.root.scale.setScalar(show / L); this.fishLen = show;
    f.mesh.geometry.computeBoundingBox(); const bb = f.mesh.geometry.boundingBox; this.fishHalfH = (bb.max.y - bb.min.y) / 2 * show / L * 0.8; this.fishMid = (bb.max.y + bb.min.y) / 2 * show / L;
    this.o.scene.add(f.root);
    this.state = 'lift'; this.t = 0; this.rings.add(this.fishAt.x, this.fishAt.z, 0.35, 1.0); this.splashed = false;
    this.o.wake(2000);
  }
  showCard() {
    this.state = 'card'; this.t = 0; this.glass.hidden = true; this.showBar(false);
    this.o.card(this.result, keep => { this.keep = keep; this.state = 'away'; this.t = 0; this.splashed = false; this.o.wake(2000); });
  }
  // ---- the fish in his hands: cradled on both palms (along his shoulders, belly down, a little out from him), or on his
  // left palm (the same way, its side to you); dangling from the hook (head up)
  hands(rig, Lf, how) {
    const B = rig.B, f = new THREE.Vector3(Math.sin(Lf.heading), 0, Math.cos(Lf.heading)), up = new THREE.Vector3(0, 1, 0), left = new THREE.Vector3(Math.cos(Lf.heading), 0, -Math.sin(Lf.heading));
    const lift = up.clone().multiplyScalar(this.fishHalfH + 0.025 - this.fishMid);
    if (how === 'left') {
      const pos = B.handL.getWorldPosition(new THREE.Vector3()).addScaledVector(f, 0.06).addScaledVector(left, -0.04).add(lift);
      return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.clone().negate(), up, left)) };
    }
    const a = B.handL.getWorldPosition(new THREE.Vector3()), b = B.handR.getWorldPosition(new THREE.Vector3());
    const pos = a.add(b).multiplyScalar(0.5).addScaledVector(f, 0.04).add(lift);
    return { pos, quat: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.clone().negate(), up, left)) };
  }
  hung(mouth, Lf) {                                // (head up under the hook, its back to him)
    const up = new THREE.Vector3(0, 1, 0), left = new THREE.Vector3(Math.cos(Lf.heading), 0, -Math.sin(Lf.heading)), back = new THREE.Vector3(-Math.sin(Lf.heading), 0, -Math.cos(Lf.heading));
    return { pos: mouth.clone().addScaledVector(up, -this.fishLen * 0.5), quat: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(left, back, up)) };
  }
  place(P, Q, k = 1) {
    const r = this.fish.root;
    if (k >= 1) { r.position.copy(P); r.quaternion.copy(Q); } else { r.position.lerp(P, k); r.quaternion.slerp(Q, k); }
  }
  // the rod: in his hand or on the dock, or on its way between (k: 0 lying there .. 1 in his hand)
  rodBetween(rig, k) {
    const R = rig.ensureRod(); R.updateWorldMatrix(true, false);
    if (k >= 1) { this.rodIn = true; this.deckRod.visible = false; return; }
    this.rodIn = false; this.deckRod.visible = true;
    lerpMatrix(this.rodRest, R.matrixWorld, sm(k), this.deckRod.matrix); this.deckRod.matrixWorldNeedsUpdate = true; this.deckRod.updateMatrixWorld(true);
  }
  // ---- the farmer, each frame while he's out on the dock (farmlife.js fishAt): his pose for where things are, the rod
  // laid down and picked up, the fish in his hands; true once he's done
  drive(Lf, dt) {
    const W = Lf.want, rig = Lf.f.rig, st = this.state, t = this.t;
    W.face = 'neutral'; W.pose = this.rodIn ? 'rod' : 'turn'; W.props.rod = this.rodIn; W.props.rodBend = 0;
    // (at night his torch: laid down on the dock as he crouches for the rod, picked up again as he lays the rod down; he
    // fishes by the dock's lantern)
    const night = !!Lf.torchOn, inHand = st === 'off' || st === 'leaving' || (st === 'pickup' && t < 0.3) || (st === 'laydown' && t >= 0.55);
    this.torchDown.visible = night && !inHand; if (!inHand) W.props.noTorch = true; else if (night && st !== 'off' && st !== 'leaving') W.props.torch = true;      // (in his hand while he crouches, its light back on once he's up)
    if (st === 'off' || st === 'leaving') { W.props.rod = false; return true; }
    const faceTo = (h, rate = 2.5) => Lf.turnTo(h, dt, rate), water = this.o.spot.face, toCam = Lf.o.toCamera ? Lf.o.toCamera(Lf.pos.x, Lf.pos.z) : water + Math.PI;
    const toBucket = Math.atan2(this.bucketAt.x - Lf.pos.x, this.bucketAt.z - Lf.pos.z);
    // (the rod: picked up from the dock, or laid down on it: a crouch, the right hand down to it)
    const rodMove = (up, then) => {
      faceTo(water); W.pose = t > 0.25 && t < 1.25 ? 'kneel' : up && t >= 1.25 ? 'rod' : 'turn'; W.face = 'neutral'; W.look = [0, -0.4];
      const k = clamp((t - 0.55) / 0.45, 0, 1), m = up ? k : 1 - k;
      W.props.rod = m >= 1; this.rodBetween(rig, m >= 1 ? 1 : m);
      if (t >= 1.7) { this.state = then; this.t = 0; if (then === 'ready') this.ready(); }
    };
    if (st === 'pickup') { rodMove(true, this.then || 'ready'); this.tip = rig.rodTip(); return false; }
    if (st === 'laydown') { rodMove(false, this.then || 'leaving'); this.tip = null; return false; }
    if (['ready', 'cast', 'wait', 'nibble', 'bite', 'reel'].includes(st)) {
      faceTo(water); this.rodIn = true; W.props.rod = true;
      if (st === 'cast') { W.pose = t < 0.4 ? 'cast' : 'rod'; W.face = 'happy'; }
      else if (st === 'wait' || st === 'nibble') W.look = [0, -0.25];
      else if (st === 'bite') { W.face = 'happy'; W.look = [0, -0.25]; }
      else if (st === 'reel') {
        W.pose = 'reel'; W.face = this.T > 0.95 ? 'worried' : 'happy'; W.props.rodBend = 0.25 + 0.7 * this.T; W.look = [0, -0.3];
        const crank = this.hold ? Math.sin(t * 14) : 0;
        W.anim = (P) => { P.elL[1] += 14 * crank; P.shL[0] += 6 * crank; };
      }
      this.tip = rig.rodTip();
      return false;
    }
    // ---- the catch: out of the water on the line, up in front of him; he takes it in his left hand, lays the rod down, holds it
    // in both; turns round to show it; hooray for a new one (on his left palm, a fist in the air); its card; into the bucket
    // (or back into the water), the rod picked up again
    if (st === 'lift') {
      faceTo(water); W.pose = 'rod'; W.props.rod = true; W.props.rodBend = 0.35; W.face = 'happy'; W.look = [0, -0.2];
      this.tip = rig.rodTip();
      const u = clamp(t / 0.9, 0, 1), hang = this.tip.clone().add(new THREE.Vector3(0, -0.55 - this.fishLen * 0.1, 0)).addScaledVector(this.fwd, -0.15);
      const from = new THREE.Vector3(this.fishAt.x, this.o.waterY, this.fishAt.z), m = from.clone().lerp(hang, sm(u)); m.y += 0.12 * Math.sin(u * Math.PI);
      m.addScaledVector(this.left, 0.05 * Math.sin(t * 6) * (1 - u * 0.5));          // (swinging a little)
      this.mouth = m; const H = this.hung(m, Lf); this.place(H.pos, H.quat);
      if (u >= 1) { this.state = 'unhook'; this.t = 0; this.o.say(this.result.legend ? 'fishbig' : this.result.first ? 'fishnew' : 'fishgot'); }
      return false;
    }
    if (st === 'unhook') {
      faceTo(water);
      this.tip = rig.rodTip();
      if (t < 0.75) {                                // (his left hand to it; off the hook)
        W.pose = 'take'; W.props.rod = true; W.props.rodBend = 0.2; W.face = 'happy';
        const H = this.hung(this.mouth, Lf), L = this.hands(rig, Lf, 'left'), k = sm(clamp(t / 0.7, 0, 1));
        this.place(H.pos.clone().lerp(L.pos, k), H.quat.clone().slerp(L.quat, k));
        this.mouth.copy(this.fish.root.position).addScaledVector(new THREE.Vector3(0, 1, 0), this.fishLen * 0.5 * (1 - k));
      } else if (t < 1.75) {                         // (crouched, the rod laid down on the dock with his right hand)
        W.pose = 'kneel'; W.look = [0, -0.4];
        const k = clamp((t - 1.05) / 0.45, 0, 1); W.props.rod = k <= 0; this.rodBetween(rig, 1 - k);
        const L = this.hands(rig, Lf, 'left'); this.place(L.pos, L.quat);
      } else {                                       // (up again, both hands to it)
        W.pose = 'showfish'; W.face = 'happy'; W.look = [0, -0.35];
        const a = this.hands(rig, Lf, 'left'), b = this.hands(rig, Lf, 'two'), k = sm(clamp((t - 1.75) / 0.45, 0, 1));
        this.place(a.pos.lerp(b.pos, k), a.quat.slerp(b.quat, k));
        if (t >= 2.25) { this.state = 'show'; this.t = 0; }
      }
      return false;
    }
    if (st === 'show' || st === 'card' || st === 'trophy') {
      faceTo(toCam, 3);                              // (turned round to show it to you)
      W.face = 'happy'; W.pose = st === 'trophy' && t < 2.1 ? 'trophy' : 'showfish';
      const two = this.hands(rig, Lf, 'two'), one = this.hands(rig, Lf, 'left');
      // (a new fish: slid onto his left palm while both hands are still under it; then up goes the right fist, pumped, with a
      // hop; the arm down again before the fish is back on both palms: it never follows the fist up)
      if (st === 'trophy') {
        if (t < 2.1) W.anim = (P) => { const k = Math.sin(t * 8) * sm(clamp(t / 0.4, 0, 1)) * sm(clamp((2.0 - t) / 0.3, 0, 1)); P.rootZ += 0.04 * Math.max(0, k); P.shR[1] += 20 * k; P.elR[1] -= 14 * k; };      // (hooray)
        const k = sm(clamp((t - 2.45) / 0.35, 0, 1)); this.place(one.pos.lerp(two.pos, k), one.quat.slerp(two.quat, k));
        if (t > 2.85) this.showCard();
      } else if (st === 'show' && this.result.first) {
        const k = sm(clamp((t - 0.55) / 0.45, 0, 1)); this.place(two.pos.lerp(one.pos, k), two.quat.slerp(one.quat, k));
        if (t > 1.05) { this.state = 'trophy'; this.t = 0; }
      } else {
        this.place(two.pos, two.quat);
        if (st === 'show' && t > 1.6) this.showCard();
      }
      return false;
    }
    if (st === 'away') {
      const legend = this.result && this.result.legend;
      if (legend) {
        // (back to the water, crouched at the edge, lowered in; she slips out of his hands and away)
        faceTo(water, 3); W.face = 'happy';
        W.pose = t < 0.55 ? 'showfish' : t < 2.4 ? 'release' : 'turn';
        if (this.fish) {
          const two = this.hands(rig, Lf, 'two');
          if (t < 1.5) this.place(two.pos, two.quat);
          else {
            const k = clamp((t - 1.5) / 0.8, 0, 1), to = two.pos.clone().addScaledVector(this.fwd, 0.45); to.y = this.o.waterY - 0.05;
            this.place(two.pos.lerp(to, sm(k)), two.quat);
            if (k > 0.55 && !this.splashed) { this.splashed = true; this.rings.add(to.x, to.z, 0.45, 1.2); this.rings.add(to.x, to.z, 0.25, 0.9); }
            if (k >= 1) { this.fish.root.removeFromParent(); this.fish = null; }
          }
        }
      } else {
        // (turned to the bucket, crouched, the fish lowered into the water in it with a little splash)
        faceTo(toBucket, 3); W.face = 'happy';
        W.pose = t < 0.6 ? 'showfish' : t < 2.0 ? 'release' : 'turn';
        if (this.fish) {
          const two = this.hands(rig, Lf, 'two'), B = this.bucketAt, k = clamp((t - 1.05) / 0.5, 0, 1);
          const into = new THREE.Vector3(B.x, B.y + 0.12, B.z);
          // (slipping off his palms head first: turned nose forwards and down into the water, side on to you as he faces the
          // bucket, rather than end on; back to a size the bucket holds as it goes, from larger than life in his hands)
          const L = this.fish.spec.L, s0 = this.fishLen / L, s1 = Math.min(this.fishLen, 0.26) / L;
          this.fish.root.scale.setScalar(s0 + (s1 - s0) * sm(k));
          const f = new THREE.Vector3(Math.sin(Lf.heading), 0, Math.cos(Lf.heading)), up = new THREE.Vector3(0, 1, 0), lf = new THREE.Vector3(Math.cos(Lf.heading), 0, -Math.sin(Lf.heading)), a = 0.85;
          const dive = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(lf, up.clone().multiplyScalar(Math.cos(a)).addScaledVector(f, Math.sin(a)), f.clone().multiplyScalar(Math.cos(a)).addScaledVector(up, -Math.sin(a))));
          const turn = sm(clamp((t - 0.95) / 0.45, 0, 1));
          if (k <= 0) this.place(two.pos, two.quat.slerp(dive, turn * 0.35)); else this.place(two.pos.lerp(into, sm(k)), two.quat.slerp(dive, Math.max(turn * 0.35, sm(k))));
          if (k >= 1) { if (!this.splashed) { this.splashed = true; this.rings.add(B.x, B.z, 0.1, 0.5); } this.fish.root.removeFromParent(); this.fish = null; }
        }
      }
      if (t >= (legend ? 2.9 : 2.5)) { this.result = null; this.t = 0; if (this.keep) { this.state = 'pickup'; this.then = 'ready'; } else { this.state = 'leaving'; this.bar.hidden = true; } }      // (on fishing: the rod picked up again; or off he goes, the rod left lying on the dock)
      return false;
    }
    return false;
  }
}

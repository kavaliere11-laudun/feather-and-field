// The farmer on the farm (the look and the moves: farmer.js). By day the farmer lives out on the farm: out of the
// farmhouse door in the morning with a stretch and "Good morning, girls!", then round the farm along the paths (across the
// grass only where there's no path): to a coop to stand at its fence with hands on hips watching the hens, now and then a
// wave and "Hello, girls!"; to a corner of the farm (a bench, the well, the stall) for a look about; to the pond to watch the
// ducks; to Biscuit's kennel to crouch and give him a pat if he's at home ("Good boy, Biscuit!"); to the porch for a rest;
// and, when the player is looking, a wave. At dusk the torch comes out; at bedtime "Goodnight, girls!" and in through the
// door. At night, when the player sends the farmer after Rusty (nightvisit.js), out of the door comes the farmer with the
// torch, running; shines it on Rusty, "Shoo! Off you go, Rusty!", walks home and goes back in. Tap the farmer: a wave and
// "Hello!". The farmer walks round the geese, the ducks and Biscuit (and they step aside); everything said is in a bubble,
// in English or French.
import * as THREE from 'three';
import { register, tr } from './lang.js';
import { Farmer, FARMER_NAME, POSES, fullPose } from './farmer.js';
import { Torch } from './nightvisit.js';

export const FARMER_TEXT = register('say', {
  hi: ['Hello, girls!', 'Coucou, les filles !'],                       // (the 2D game's own line)
  morning: ['Good morning, girls!', 'Bonjour, les filles !'],
  night: ['Goodnight, girls!', 'Bonne nuit, les filles !'],
  hello: ['Hello!', 'Coucou !'],
  dog: ['Good boy, {dog}!', 'Brave chien, {dog} !'],
  fetch: ['Fetch, {dog}!', 'Va chercher, {dog} !'],                    // (a game of fetch with the dog, 29 Nov 2026)
  outfit: ['How do I look?', 'Ça me va bien ?'],                        // (a new outfit: showing it off)
  ducks: ['Hello, ducks!', 'Bonjour, les canards !'],
  tune: ['A little tune for you all!', 'Un petit air pour vous tous !'],    // (his fiddle at the bandstand: 5 Dec 2026)
  feed: ['Dinner time!', 'À table !'],                                 // (the 2D game's own lines; from 5 pm)
  feed_am: ['Breakfast time!', 'Le petit-déjeuner est servi !'],      // (feeding before 11: 3 Dec 2026, Audrey: "The farmer said dinner time at 8am")
  feed_noon: ['Lunch time!', 'À table !'],                              // (11 to 5)
  cuddle: ['There, there…', 'Là, là…'],
  chicks: ['Off to your new home, little ones!', 'En route pour votre nouvelle maison, mes petits !'],
  farewell: ['Off you go, and good luck!', 'Allez, bonne route !'],
  levelup: ['Hooray! Well done!', 'Youpi\u00a0! Bravo\u00a0!'],
  sow: ['Grow tall and golden!', 'Pousse bien, mon blé !'],
  harvest: ['What a harvest!', 'Quelle belle récolte !'],
  honey: ['Thank you, bees!', 'Merci, les abeilles !'],
  order: ['A basket for the village!', 'Un panier pour le village !'],
  geese: ['Hello, you two!', 'Coucou, vous deux !'],                     // (a visit to the geese: geese.js, main.js geeseVisit)
  whoa: ['Whoa!', 'Oh là là !'],
  tomorrow: ['Maybe tomorrow…', 'Demain, peut-être…'],
  corn: ['Some corn for you!', 'Du grain pour vous !'],
  treat: ['A treat for you!', 'Une friandise pour vous !'],              // (from the vegetable garden, 7 Nov 2026)
  there: ['There you are!', 'Vous voilà !'], nearly: ['Nearly friends!', 'Bientôt amis\u00a0!'],      // (nearly: the geese eating out of his hand, 28 Dec 2026)
  care: ['Nice and warm!', 'Bien au chaud\u00a0!'],      // (care: fresh straw for a hen on her eggs, 27 Dec 2026)
  wormsH: ['Thank you, my lovely!', 'Merci, ma belle !'], wormsR: ['Thanks, old chap!', 'Merci, mon brave !'],      // (worms from a hen or a rooster)
  found: ['There you are!', 'Te voilà, toi !'], homego: ['Home you go!', 'Allez, à la maison !'],      // (a hen out, brought home: main.js farm moments)
  caught: ['Caught you, little thief!', 'Je te tiens, petite voleuse !'], chase: ['Come back here!', 'Reviens ici !'],      // (the orchard's apple thief, chased and caught: 24 Nov 2026)
  visit: ['Here you are!', 'Et voilà !'],
  gotcha: ['I’m going to catch you!', 'Je vais vous attraper !'], uhoh: ['Uh-oh!', 'Oh oh…'], truce: ['Truce! Truce!', 'Pouce ! Pouce !'], friends: ['Friends again?', 'On fait la paix ?'],      // (playing chase with the geese, 2 Dec 2026)
  follow: ['Follow me!', 'Suis-moi !'], hop: ['Up you come!', 'Hop, dans mes bras !'], come: ['Come here!', 'Viens ici !'], clever: ['Clever bird!', 'Bravo !'],
  wait: ['Wait! Come back!', 'Attends ! Reviens !'], overhere: ['Over here!', 'Par ici !'], hatno: ['Not on my hat!', 'Pas sur mon chapeau !'], comeon: ['Come on, nearly there!', 'Allez, tu y es presque !'], goodtry: ['Good try! Again tomorrow.', 'Bien essayé ! On recommence demain.'],      // (the tricks' lessons, 11 Dec 2026)      // (tricks with trust, 28 Nov 2026)      // (a visitor at the stall, given what she'd like: main.js farm moments)
  encourage: ['Go on, have a go!', 'Vas-y, essaie\u00a0!'], later: ['Maybe another day…', 'Une autre fois, peut-être…'],      // (cheering a bird on to try a toy: 8 Dec 2026)
  fishgot: ['Got one!', 'Attrapé !'], fishnew: ['A new fish!', 'Un nouveau poisson !'], fishbig: ['What a beauty!', 'Quelle beauté !'],      // (fishing: fishing.js)
  role: { m: ['farmer', 'fermier'], f: ['farmer', 'fermière'] },
});
const OUT_AT = 6.4, IN_AT = 22.6, TORCH_AT = 21.2;       // (out of the house, in for the night, the torch lit: hours)
// what he's at that nothing else takes the place of: coming out, going in, a job (named 'pen'), or what he was asked himself (mine: the
// dog's game, a tune): what's asked meanwhile waits for it (26 Dec 2026: he used to leave Biscuit in the middle of the game)
const atJob = t => !!t && (/^(out|home|pen)$/.test(t.name) || !!t.mine);
const SPEED = { walk: 1.0, hurry: 1.45, run: 2.15, dash: 3.2, sprint: 4.6, lead: 0.36, stroll: 0.46 };      // (stroll: Follow me out on the farm, a hen on his heels, 28 Nov 2026)      // (lead: slowly round the yard, a hen following him: tricks, 28 Nov 2026)      // (dash: to a job he's been asked for)
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// a speech bubble: the words on a rounded card with a tail, drawn once for each line
const BUBBLES = {};
function bubbleTexture(text) {
  if (BUBBLES[text]) return BUBBLES[text];
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), font = '800 44px Nunito, system-ui, sans-serif';
  c.font = font; const w = Math.ceil(Math.min(900, c.measureText(text).width + 56));
  cv.width = w; cv.height = 112; c.font = font;
  c.fillStyle = 'rgba(255,253,247,0.97)'; c.beginPath(); c.roundRect(4, 6, w - 8, 76, 36); c.fill();
  c.beginPath(); c.moveTo(w / 2 - 12, 80); c.lineTo(w / 2 + 12, 80); c.lineTo(w / 2 - 4, 104); c.fill();
  c.fillStyle = '#3b2a1a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, 45);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.userData = { w: w / 112 };
  return (BUBBLES[text] = t);
}

// ------------------------------------------------------------------ the farmer's tasks: run(life, dt) true when done
const TK = {
  // along the paths to (x, z) (the village grid's way, the paths preferred)
  // (held up at a corner, or by someone in the way, for a second and a half: the way found again from where he is)
  path: (x, z, pace = 'walk', tmax = 120) => ({ name: 'path', t: 0, pts: null, i: 0, still: 0, again: 0, run(L, dt) {
    this.t += dt;
    // (4 Dec 2026, Audrey: "Farmer ended up fishing on the other side of the river": from the end of the river's jetty the nearest
    // open ground is the far bank, not the bank its boards come from; called away from there (night, Rusty, another job) his way
    // started over the water. Now from the jetty he first walks back along its boards to its own bank: main.js deckOff)
    if (!this.pts) { const o = L.o.deckOff ? L.o.deckOff(L.pos.x, L.pos.z) : null, f = L.o.nav.find(o ? o[0] : L.pos.x, o ? o[1] : L.pos.z, x, z, true); this.pts = f ? (o ? [o, ...f.slice(1)] : f.slice(1)) : []; this.i = 0; if (!this.pts.length) return true; }
    const p = this.pts[this.i], last = this.i >= this.pts.length - 1, x0 = L.pos.x, z0 = L.pos.z;
    // (hurrying to a job, a long way off: he runs, back to a hurry for the last few metres; 9 Nov 2026, Audrey: "the farmer
    // should run especially if he is far")
    // (9 Nov evening, Audrey: "The farmer is too slow to move around. Maybe if he is too far he can just teleport ? Or run
    // faster", her choice "Run, and skip ahead if far": to a job he always runs, faster (3 m/s), a hurry only for the last
    // two metres; and out of sight with a long way still to go, he's put on his way just off the screen, running in)
    this.ran = pace === 'hurry' && Math.hypot(x - L.pos.x, z - L.pos.z) > (this.ran ? 1.6 : 2.4);
    if (pace === 'hurry' && L.o.onScreen && (this.skipT = (this.skipT ?? 0) - dt) <= 0) { this.skipT = 0.4; const q = L.skipAhead(this.pts, this.i); if (q) { this.pts = q; this.i = 0; return false; } }
    // (10 Nov, of fishing: "it still takes too long for the farmer to reach the spot": more than 7 m still to go, a sprint)
    const far = this.ran && Math.hypot(x - L.pos.x, z - L.pos.z) > (this.far ? 5.5 : 7); this.far = far;
    if (L.moveTo(p[0], p[1], dt, far ? 'sprint' : this.ran ? 'dash' : pace, !last) || (!last && Math.hypot(p[0] - L.pos.x, p[1] - L.pos.z) < 0.18)) { if (last) return true; this.i++; }
    this.still = Math.hypot(L.pos.x - x0, L.pos.z - z0) < 0.002 ? this.still + dt : 0;
    if (this.still > 1.5 && this.again < 4) { this.pts = null; this.still = 0; this.again++; }
    L.want.face = 'neutral'; L.want.lookAbout = true;
    return this.t > tmax;
  } }),
  // turning to a heading (or to face the camera)
  face: (h) => ({ name: 'face', t: 0, run(L, dt) { this.t += dt; const want = h === 'camera' ? L.o.toCamera(L.pos.x, L.pos.z) : h; return L.turnTo(want, dt, 3) < 0.05 || this.t > 3; } }),
  // standing doing something for secs: set(want, u) sets the pose and face u seconds in
  act: (name, secs, set) => ({ name, t: 0, run(L, dt) { this.t += dt; set(L.want, this.t, L); return this.t >= secs; } }),
  say: (key) => ({ name: 'say', run(L) { L.say(key); return true; } }),
  // straight from point to point (into a pen and out: the village grid has the pen blocked), slowing for a hen in the way
  walk: (pts, pace = 'walk') => ({ name: 'walk', i: 0, t: 0, run(L, dt) {
    this.t += dt; const p = pts[this.i], last = this.i >= pts.length - 1;
    const h = Math.atan2(p[0] - L.pos.x, p[1] - L.pos.z);
    if (L.speed < 0.2 && Math.abs(wrap(h - L.heading)) > 0.5 && Math.hypot(p[0] - L.pos.x, p[1] - L.pos.z) > 0.1) { L.turnTo(h, dt, 4); L.want.face = 'neutral'; return false; }      // (round on the spot first: no swinging wide)
    if (L.moveTo(p[0], p[1], dt, pace, !last) || (!last && Math.hypot(p[0] - L.pos.x, p[1] - L.pos.z) < 0.1)) { if (last) return true; this.i++; }
    L.want.face = 'neutral';
    return this.t > 40;
  } }),
  // out of the farmhouse door (fading in), or in through it (fading out)
  fade: (to) => ({ name: 'fade', t: 0, run(L, dt) {
    this.t += dt; const u = Math.min(1, this.t / 0.6); L.f.fade(to ? u : 1 - u);
    if (u >= 1) L.home = !to;
    return u >= 1;
  } }),
  seq: (name, list) => ({ name, list, i: 0, run(L, dt) {
    while (this.i < this.list.length) {
      let c = this.list[this.i];
      if (typeof c === 'function') { c = this.list[this.i] = c(L); if (!c) { this.i++; continue; } }
      if (!c.run(L, dt)) return false;
      this.i++; return this.i >= this.list.length;
    }
    return true;
  } }),
};

// poses for standing about (want: the pose, the face, where to look; u: seconds into it)
const STAND = {
  hips: (W, u) => { W.pose = 'hips'; W.face = 'neutral'; W.look = [0.6 * Math.sin(u * 0.7), 0.05 * Math.sin(u * 1.3)]; W.head = [0, 4, 18 * Math.sin(u * 0.7)]; },
  about: (W, u) => { W.pose = 'turn'; W.face = 'neutral'; W.look = [0.7 * Math.sin(u * 0.6), 0]; W.head = [0, 0, 22 * Math.sin(u * 0.6)]; },
  wave: (W, u) => { W.pose = 'wave'; W.face = 'happy'; W.waving = true; },
  stretch: (W, u) => { W.pose = u < 2.2 ? 'stretch' : 'turn'; W.face = u < 2.2 ? 'cuddle' : 'happy'; },
  cheer: (W, u) => { const k = u % 3.0; W.pose = k < 1.1 ? 'stretch' : 'wave'; W.face = 'happy'; W.waving = k >= 1.1; },      // (both arms up: hooray! then a wave)
  pat: (W, u) => { W.pose = 'pet'; W.face = 'cuddle'; W.patting = true; },
  // (5 Dec 2026) the fiddle: the bow drawn to and fro (between the fiddle and fiddleOut poses: farmer.js), long and short
  // strokes in a lilting time, swaying with it, his eyes shut, now and then a smile out at his listeners
  fiddle: (W, u) => {
    W.pose = 'fiddle'; W.props.fiddle = true; W.bandU = u; W.face = (u % 9) > 7.2 ? 'happy' : 'cuddle';      // (bandU: the tune's time, for the choir's frogs: decorlife.js)
    W.anim = (P, F, t) => {
      const ph = u * 3.0 + 0.7 * Math.sin(u * 1.15), k = 0.5 - 0.5 * Math.cos(ph), I = FIDDLE_POSES.in, O = FIDDLE_POSES.out;
      for (const j of ['shR', 'elR', 'wrR']) for (let a = 0; a < 3; a++) P[j][a] += (O[j][a] - I[j][a]) * k;
      const sw = Math.sin(u * 1.5);
      P.chest[0] += 3 * sw; P.head[0] += 4 * Math.sin(u * 1.5 + 0.5); P.chest[1] += 2 * Math.sin(u * 3.0); P.hipL[0] += 1.5 * sw; P.hipR[0] += 1.5 * sw;
    };
  },
};
const FIDDLE_POSES = { in: fullPose(POSES.fiddle), out: fullPose(POSES.fiddleOut) };

// his hat picked up off the grass and put back on (2 Dec 2026, Audrey: "Clipping with … the hat at the end": it had gone
// straight from the grass to his head, through him): crouched, his hand to it and it into his hand; up, the hand raised
// beside his head, and from there onto it
const smo = u => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
function pickHat() {
  return [TK.act('pick', 1.0, (W, u, Lf) => { W.pose = 'pet'; W.face = 'neutral'; W.look = [0, -0.5]; Lf.hatGrab(smo((u - 0.3) / 0.5)); }),
    TK.act('puton', 1.5, (W, u, Lf) => { W.pose = u < 0.25 ? 'turn' : 'stretch'; W.face = 'happy'; W.look = [0, 0.3]; Lf.hatGrab(1, smo(u / 0.85)); if (u > 0.85) Lf.hatHome(smo((u - 0.85) / 0.5)); })];
}
// a few handfuls of corn thrown towards V.cornAt (V.scatter) (the geese's visit): the feed pose, a throw each time round
const HAT_REST = 0.02;                // (the hat lying on the grass: its bone's height above the ground)
function scatter(V, n) {
  let thrown = 0;
  return TK.act('scatter', 0.45 + n * 0.9, (W, u, Lf) => {
    W.pose = 'feed'; W.face = 'feeding'; W.scatter = u;
    const k = Math.floor(u * 1.1 + 0.45); if (k > thrown && thrown < n) { thrown = k; V.scatter(Lf.handTip()); }
  });
}

export class FarmLife {
  // o: { look, name, nav (with the paths' costs), door: [x, z, the heading out], groundY(x, z), spots(): { coops: [[x, z,
  // facing]], farm: [[x, z]] }, pond(): [[x, z, facing]] (on the bank), kennel: [x, z, facing] (in front of its door), dog():
  // Biscuit's FarmDog, visit(): the night visit, others(): the geese, the ducks, Biscuit (to walk round: each with pos),
  // grade, lang, toCamera(x, z), inView(x, z), dogName(), say(text) (the farmer's lines, for the tests) }
  constructor(scene, o, r) {
    this.o = o; this.r = r; this.lang = o.lang || 'en';
    this.group = new THREE.Group(); scene.add(this.group);
    this.f = new Farmer(this.group, o.look, o.grade, r);
    this.name = o.name || tr(this.lang, 'name.' + o.look);
    this.f.label = this.name + ' · ' + tr(this.lang, 'say.role.' + o.look); this.f.isFarmer = true; this.f.life = this;
    this.torch = new Torch(scene);
    this.torch.glowAt = () => this.torchTip();
    const bm = new THREE.SpriteMaterial({ map: bubbleTexture('…'), transparent: true, depthWrite: false, depthTest: false }); bm.userData.noGrade = true;
    this.bubble = new THREE.Sprite(bm); this.bubble.renderOrder = 12; this.bubble.visible = false; scene.add(this.bubble); this.bubbleT = 0;
    this.home = true; this.task = null; this.speed = 0; this.av = 0; this.heading = o.door[2]; this.phase = 0; this.time = 0; this.moved = 0;
    this.placed = false; this.recent = []; this.near = []; this.said = [];
    this.f.fade(0);
  }
  get pos() { return this.f.pos; }
  wear(id) { return this.f.wear(id); }          // a bought outfit (loaded first: farmer.js loadOutfit), or Classic (null)
  T(key) { return tr(this.lang, 'say.' + key).replace('{dog}', this.o.dogName ? this.o.dogName() : 'Biscuit'); }
  say(key, secs = 2.6) {
    const said = key;      // (kept as asked for, for the record)
    if (key === 'feed') { const h = new Date(Date.now()).getHours(); key = h < 11 ? 'feed_am' : h < 17 ? 'feed_noon' : 'feed'; }      // (his words for the time of day: 3 Dec 2026)
    const text = this.T(key), m = this.bubble.material; m.map = bubbleTexture(text); m.needsUpdate = true;
    this.bubbleT = secs; this.bubbleText = text; this.said.push(said); if (this.said.length > 40) this.said.shift();
    if (this.o.said) this.o.said(key, text);
  }
  // out of sight with a long way to go to a job (pts from i on: his way): put on that way just off the screen (or, the job
  // itself out of sight, 2 m short of it), already running. The rest of his way, or null (in sight, or not far)
  skipAhead(pts, i) {
    const on = this.o.onScreen, P = [[this.pos.x, this.pos.z], ...pts.slice(i)];
    if (this.pen || this.home || on(this.pos.x, this.pos.z, 1.5)) return null;
    const len = []; let total = 0; for (let k = 1; k < P.length; k++) { const d = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); len.push(d); total += d; }
    if (total < 9) return null;
    const at = s => { let k = 0; while (k < len.length - 1 && s > len[k]) { s -= len[k]; k++; } const u = len[k] > 1e-6 ? Math.min(1, s / len[k]) : 0; return { k, p: [P[k][0] + (P[k + 1][0] - P[k][0]) * u, P[k][1] + (P[k + 1][1] - P[k][1]) * u] }; };
    let back = 2; while (back < total - 4 && on(at(total - back).p[0], at(total - back).p[1], 1.5)) back += 0.5;
    if (back >= total - 4) return null;
    const q = at(total - back), nav = this.o.nav; if (nav && !nav.freeAt(q.p[0], q.p[1])) return null;
    const next = P[q.k + 1]; this.pos.x = q.p[0]; this.pos.z = q.p[1]; this.heading = Math.atan2(next[0] - q.p[0], next[1] - q.p[1]); this.av = 0; this.speed = SPEED.dash; this.skipped = (this.skipped || 0) + 1;
    return P.slice(q.k + 1);
  }
  torchTip() { return this.f.rig.B.torch.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(Math.sin(this.heading) * 0.165, -0.016, Math.cos(this.heading) * 0.165)); }
  // ---- moving: turning smoothly, a step towards (x, z) at a pace, round the animals (waiting a moment if one's right in front)
  turnTo(h, dt, rate = 3.5) {
    const d = wrap(h - this.heading), want = clamp(d * 5, -rate, rate);
    this.av += clamp(want - this.av, -16 * dt, 16 * dt);
    let step = this.av * dt; if (Math.abs(step) > Math.abs(d)) { step = d; this.av = 0; }
    this.heading += step; this.turned = true;
    return Math.abs(d);
  }
  moveTo(x, z, dt, pace = 'walk', through = false) {
    const p = this.pos, dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.05) return true;
    let ax = dx / d, az = dz / d, slow = 1;
    for (const o of this.near) {
      const rx = o.pos.x - p.x, rz = o.pos.z - p.z, rd = Math.hypot(rx, rz), R = o.R || (o.isDuck ? 0.42 : 0.6);
      if (rd > R + 0.7 || rd > d + R) continue;
      const ahead = (rx * ax + rz * az) / Math.max(1e-3, rd); if (ahead < 0.2) continue;
      const k = Math.min(1, (R + 0.7 - rd) / 0.8) * ahead, cross = ax * rz - az * rx, th = -(cross >= 0 ? 1 : -1) * 1.1 * k;
      const c = Math.cos(th), sn = Math.sin(th), bx = ax * c - az * sn, bz = ax * sn + az * c;
      if (!this.o.nav || this.o.nav.freeAt(p.x + bx * 0.35, p.z + bz * 0.35)) { ax = bx; az = bz; }      // (never bending into anything)
      if (rd < R * 1.1 && ahead > 0.7) slow = Math.min(slow, Math.max(0.15, (rd - R * 0.8) / (R * 0.3)));
    }
    const off = this.turnTo(Math.atan2(ax, az), dt, pace === 'run' || pace === 'dash' || pace === 'sprint' ? 7 : 4.5);
    let want = SPEED[pace] * (off > 1.2 ? 0.15 : off > 0.6 ? 0.5 : 1) * slow;
    if (!through) want = Math.min(want, Math.sqrt(2 * 2.5 * Math.max(0, d - 0.03)) + 0.05);
    this.speed += clamp(want - this.speed, -5 * dt, (pace === 'dash' || pace === 'sprint' ? 6 : 3) * dt); this.movedNow = true;
    const st = Math.min(d, Math.max(0, this.speed) * dt);
    let nx = p.x + Math.sin(this.heading) * st, nz = p.z + Math.cos(this.heading) * st;
    const nav = this.o.nav;
    if (nav && !nav.freeAt(nx, nz) && nav.freeAt(p.x, p.z)) {
      nx = p.x + dx / d * st; nz = p.z + dz / d * st;        // (stepping round someone: never into anything; straight on, the way is clear)
      if (!this.pen && !nav.freeAt(nx, nz) && !(this.o.onBridge && this.o.onBridge(nx, nz)) && !(this.onStage && this.o.onBand && this.o.onBand(nx, nz))) {      // (up the bandstand's steps when going to play there)      // (not even that, at a corner: sliding along it, or a moment's wait; onto a footbridge, into a pen only by its gate)
        if (nav.freeAt(nx, p.z)) nz = p.z; else if (nav.freeAt(p.x, nz)) nx = p.x; else { nx = p.x; nz = p.z; }
      }
    }
    this.moved += Math.hypot(nx - p.x, nz - p.z); p.x = nx; p.z = nz;
    return false;
  }
  // ---- where to be at the hour the page opens: by day out by the door with a wave, at night indoors
  place(hour) {
    this.placed = true;
    const D = this.o.door; this.pos.set(D[0], 0, D[1]); this.heading = D[2];
    if (this.night(hour)) { this.home = true; this.f.fade(0); this.task = null; return; }
    this.task = this.comeOut(hour, 'hi');
  }
  night(h) { return h >= IN_AT || h < OUT_AT; }
  comeOut(hour, line) {
    const D = this.o.door, out = [D[0] + Math.sin(D[2]) * 0.9, D[1] + Math.cos(D[2]) * 0.9];
    const L = [TK.fade(true), TK.path(out[0], out[1])];
    if (hour < 8.5 && line !== 'hi') L.push(TK.act('stretch', 3.4, STAND.stretch));
    L.push(TK.face('camera'), TK.say(line || (hour < 11 ? 'morning' : 'hi')), TK.act('wave', 2.4, STAND.wave));
    return TK.seq('out', L);
  }
  goHome() {
    const D = this.o.door, out = [D[0] + Math.sin(D[2]) * 0.9, D[1] + Math.cos(D[2]) * 0.9];
    return TK.seq('home', [TK.path(out[0], out[1]), TK.face('camera'), TK.say('night'), TK.act('wave', 2.2, STAND.wave), TK.path(D[0], D[1]), TK.face(D[2] + Math.PI), TK.fade(false)]);
  }
  // ---- what next, by day
  // (force: 'coop', 'corner', 'pond', 'pat', 'porch' or 'wave', for a film)
  next(hour, force) {
    const R = this.r, S = this.o.spots ? this.o.spots() : { coops: [], farm: [] }, pick = { coop: 0, corner: 0.5, pond: 0.65, pat: 0.75, porch: 0.85, wave: 0.95 }[force] ?? R();
    // (somewhere not just visited, and one of the nearer ones: a stroll, not a march across the farm)
    const fresh = list => { const l = list.filter(s => !this.recent.some(q => Math.hypot(q[0] - s[0], q[1] - s[1]) < 1.5)).sort((a, b) => Math.hypot(a[0] - this.pos.x, a[1] - this.pos.z) - Math.hypot(b[0] - this.pos.x, b[1] - this.pos.z)); return l.slice(0, Math.max(2, Math.ceil(l.length * 0.35))); };
    const go = (s, pace = 'walk') => { this.recent.push(s); if (this.recent.length > 4) this.recent.shift(); return TK.path(s[0], s[1], pace); };
    const dog = this.o.dog && this.o.dog(), K = this.o.kennel;
    // (friends with the geese: now and then over to their gate to say hello, and they come over to it: main.js geeseFence)
    const GF = !force && this.o.geeseFence ? this.o.geeseFence() : null;
    // (of an evening, once, with a bandstand on the farm: a tune on his fiddle there, 5 Dec 2026)
    if (!force && this.o.band && hour >= 17.6 && hour < 20.6 && this.bandDay !== Math.floor(Date.now() / 864e5) && R() < 0.5) { const B = this.o.band(); if (B) { const t = this.playBand(B, 60 + R() * 30); if (t) return t; } }
    if (force === 'band' && this.o.band) { const t = this.playBand(this.o.band(), 30); if (t) return t; }
    if (GF && R() < 0.14) return TK.seq('coop', [go(GF), TK.face(GF[2]), () => { if (this.o.greetGeese) this.o.greetGeese(GF); return null; }, TK.act('hips', 4, STAND.hips), TK.say('geese'), TK.act('wave', 2.2, STAND.wave), TK.act('about', 2 + R() * 2, STAND.about)]);
    if (pick < 0.4 && S.coops.length) {                       // a look at a coop's hens over the fence
      const c = fresh(S.coops), s = c[Math.floor(R() * c.length)] || S.coops[0];
      const L = [go(s), TK.face(s[2]), () => { if (this.o.greet) this.o.greet(s); return null; }, TK.act('hips', 4 + R() * 4, STAND.hips)];      // (its trusting birds come to say hello)
      if (R() < 0.4) L.push(TK.say('hi'), TK.act('wave', 2.2, STAND.wave));
      L.push(TK.act('about', 1.5 + R() * 2, STAND.about));
      return TK.seq('coop', L);
    }
    if (pick < 0.58 && S.farm.length) {                       // a corner of the farm: a bench, the well, the stall
      const c = fresh(S.farm), s = c[Math.floor(R() * c.length)] || S.farm[0];
      return TK.seq('corner', [go(s), TK.act('about', 4 + R() * 4, STAND.about)]);
    }
    const P = this.o.pond ? this.o.pond() : [];
    if (pick < 0.72 && P.length) {                            // watching the ducks on the pond
      const c = fresh(P), s = c[Math.floor(R() * c.length)] || P[0];
      const L = [go(s), TK.face(s[2]), TK.act('hips', 5 + R() * 4, STAND.hips)];
      if (R() < 0.35) L.push(TK.say('ducks'), TK.act('wave', 2, STAND.wave));
      return TK.seq('pond', L);
    }
    if ((force === 'fetch' || (!force && R() < 0.12)) && this.o.fetch) { const t = this.o.fetch(this); if (t) return t; }      // (now and then: a game of fetch with the dog, 29 Nov 2026)
    if (pick < 0.82 && K && dog && dog.dog && dog.dog.root.visible && Math.hypot(dog.dog.pos.x - K[0], dog.dog.pos.z - K[1]) < 1.6 && !(dog.guard && !dog.guard.done)) {
      // Biscuit at home: he trots over to sit in front of where the farmer stops (on the player's side, a little round, so
      // both show), waits wagging, and gets a crouch and a pat ("Good boy!"), his hello in answer
      // (when the farmer gets there: if Biscuit's gone off meanwhile, just a look about)
      const greet = L => {
        const d = dog.dog, nav = L.o.nav, cam = L.o.toCamera ? L.o.toCamera(K[0], K[1]) : 0, own = Math.atan2(d.pos.x - K[0], d.pos.z - K[1]);
        const side = [cam + 0.6, cam - 0.6, cam, own].map(a => [K[0] + Math.sin(a) * 0.62, K[1] + Math.cos(a) * 0.62]).find(q => !nav || (nav.freeAt(q[0], q[1]) && nav.clearLine(K[0], K[1], q[0], q[1])));
        const wait = side && d.root.visible && Math.hypot(d.pos.x - K[0], d.pos.z - K[1]) < 3.5 && dog.awaitPat ? dog.awaitPat(L, side[0], side[1]) : null;
        if (!wait) return TK.act('about', 2 + R() * 2, STAND.about);
        const meet = { name: 'meet', t: 0, run(L, dt) {             // (facing him as he comes and sits, a smile)
          this.t += dt; L.turnTo(Math.atan2(d.pos.x - L.pos.x, d.pos.z - L.pos.z), dt, 3); L.want.face = 'happy';
          return wait.ready && this.t > 0.4 || this.t > 6;
        } };
        return TK.seq('patting', [meet, TK.say('dog'), TK.act('pat', 3.2, STAND.pat), () => { if (dog.tapped) dog.tapped(d); return null; }, TK.act('about', 1.5, STAND.about)]);
      };
      return TK.seq('pat', [go(K), greet]);
    }
    if (pick < 0.92) {                                        // a rest on the porch, looking out over the farm
      const D = this.o.door, s = [D[0] + Math.sin(D[2]) * 0.9, D[1] + Math.cos(D[2]) * 0.9];
      return TK.seq('porch', [go(s), TK.face(D[2]), TK.act('about', 6 + R() * 6, STAND.about)]);
    }
    if (this.o.inView && this.o.inView(this.pos.x, this.pos.z)) return TK.seq('wave', [TK.face('camera'), TK.say('hello'), TK.act('wave', 2.4, STAND.wave)]);
    return TK.seq('about', [TK.act('about', 3 + R() * 3, STAND.about)]);
  }
  // ---- the fiddle at the bandstand (5 Dec 2026, Audrey, of its music: "This is weird playing music on its own with nothing
  // around it", her pick "Arthur plays, hens listen"): over to the foot of its steps, up them to the middle of its floor,
  // round to face out, a word, then the fiddle under his chin for a tune of secs (o.bandListen at its first note: Biscuit and
  // the hens near by come to listen); a bow as it ends, down the steps, and a pat for Biscuit if he came. B (main.js
  // bandSpots): foot, up, face (out), down, dogAt. now: asked for (the bandstand tapped), straight away
  playBand(B, secs = 70, now = false) {
    if (this.home || this.running || !B) return null;
    let wait = null;
    const stage = on => ({ name: 'stage', run: L => { L.onStage = on; if (on) seq.reached = true; return true; } });
    const L = [TK.path(B.foot[0], B.foot[1], now ? 'hurry' : 'walk'), stage(true), TK.walk(B.up), TK.face(B.face), TK.say('tune'), TK.act('ready', 0.8, W => { W.pose = 'fiddle'; W.props.fiddle = true; W.face = 'happy'; }),
      () => { wait = this.o.bandListen ? this.o.bandListen(this, B) : null; return null; },
      TK.act('fiddle', secs, STAND.fiddle), TK.act('bow', 1.4, W => { W.pose = 'fiddle'; W.props.fiddle = true; W.face = 'happy'; W.head = [0, 18, 0]; W.low = 0.8; }),
      TK.walk(B.down.slice(0, 1)),
      // Biscuit up from his spot beside the steps for the short hop over to him at their foot, for a pat (B.pat: where he
      // sits for it; none if there's no room there), then on down and away
      () => {
        const d = wait && wait.dog;
        if (!d || !wait.come || !wait.there || !B.pat) { if (wait && wait.end) wait.end(false); return null; }
        wait.come(B.pat[0], B.pat[1]);
        return { name: 'dogcomes', t: 0, run(L, dt) { this.t += dt; L.turnTo(Math.atan2(d.pos.x - L.pos.x, d.pos.z - L.pos.z), dt, 3); L.want.face = 'happy'; return wait.ready || this.t > 4; } };
      },
      () => {
        const d = wait && wait.dog;
        if (!d || !wait.ready) { if (wait && wait.end) wait.end(false); return null; }
        return TK.seq('patdog', [TK.face(Math.atan2(d.pos.x - this.pos.x, d.pos.z - this.pos.z)), TK.act('crouch', 0.6, W => { W.pose = 'pet'; W.face = 'happy'; }),
          TK.act('pat', 2.6, STAND.pat), () => { if (wait.end) wait.end(); return null; }, TK.say('dog'), TK.act('about', 1.2, STAND.about)]);
      },
      TK.walk(B.down.slice(1)), stage(false)];
    const seq = TK.seq('band', L);
    this.bandDay = Math.floor(Date.now() / 864e5);
    if (now) this.askOwn(seq, 'band');
    return seq;
  }
  // ---- into a pen (main.js penSpec: P): a cuddle for `hen`, her worms (n of them), or filling the feeder and scattering
  // corn. If he's in the middle of coming out, going in or another pen, straight after it. False when he can't (indoors, or
  // out after Rusty)
  visitPen(P, kind, hen, n) {
    if (!P || this.home || this.running) return false;
    const trick = kind === 'follow' || kind === 'hop' || kind === 'come';
    const t = this.penTask(P, kind, hen, n); t.job = { kind: trick ? 'trick' : kind, hen, plot: P.plot };
    if ((kind === 'cuddle' || kind === 'worms' || trick) && P.reserve) P.reserve(hen);
    if (atJob(this.task)) this.pending = t; else this.task = t; this.asked = t; t.reached = !!t.reached;      // (asked, reached: the last thing he was sent to, and that he got there: main.js tickSent, 26 Dec 2026)
   
    return true;
  }
  penTask(P, kind, hen, n) {
    const self = this, pen = on => () => { if (on) { self.pen = P; P.enter(); } else { P.leave(); self.pen = null; } return null; };
    // (never got to the gate after all: no visit)
    const there = { name: 'check', run(Lf) { if (Math.hypot(Lf.pos.x - P.out[0], Lf.pos.z - P.out[1]) > 0.7) { seq.aborted = true; if (P.letGo) P.letGo(hen); } else seq.reached = true; return true; } };
    const L = [TK.path(P.out[0], P.out[1], 'hurry'), there, TK.face(P.toGate), pen(true), TK.walk(P.in)];
    if (kind === 'fill') {
      // the pail into the feeder, then corn for everyone, four handfuls ("Dinner time!"), and a moment watching them peck
      let thrown = 0;
      L.push(() => TK.walk(P.around ? P.around([P.feederAt]) : [P.feederAt]), TK.face(P.toFeeder),      // (round the peacock's train, if it's in his way)
        TK.act('pour', 2.6, (W, u) => { W.pose = 'feed'; W.face = 'feeding'; W.pour = Math.min(1, u / 0.6) * Math.min(1, Math.max(0, (2.6 - u) / 0.5)); P.fill((u - 0.5) / 1.5); }),
        () => TK.walk(P.around ? P.around([P.throwAt]) : [P.throwAt]), TK.face(P.toCorn), TK.say('feed'),
        TK.act('scatter', 3.9, (W, u, Lf) => {
          W.pose = 'feed'; W.face = 'feeding'; W.scatter = u;
          const k = Math.floor(u * 1.1 + 0.45); if (k > thrown && thrown < 4) { thrown = k; P.scatter(Lf.handTip(), 12); }
        }),
        TK.act('watch', 4.5, (W, u) => { W.pose = 'turn'; W.face = 'happy'; W.look = [0.35 * Math.sin(u * 0.9), -0.35]; W.head = [0, 8, 14 * Math.sin(u * 0.9)]; }));
    } else if (kind === 'treat') {
      // a treat from the vegetable garden (7 Nov 2026; n: which): out of the pail over the yard, three handfuls ("A treat
      // for you!"), and a moment watching them rush over and peck it up, hearts over them
      let thrown = 0, hearted = 0;
      L.push(() => TK.walk(P.around ? P.around([P.throwAt]) : [P.throwAt]), TK.face(P.toCorn), TK.say('treat'),
        TK.act('scatter', 3.0, (W, u, Lf) => {
          W.pose = 'feed'; W.face = 'happy'; W.scatter = u;
          const k = Math.floor(u * 1.1 + 0.45); if (k > thrown && thrown < 3) { thrown = k; P.scatter(Lf.handTip(), 9, n); }
        }),
        TK.act('watch', 4.6, (W, u) => { W.pose = 'turn'; W.face = 'happy'; W.look = [0.35 * Math.sin(u * 0.9), -0.35]; W.head = [0, 8, 14 * Math.sin(u * 0.9)];
          if (u > 1.2 + hearted * 1.3 && hearted < 3) { hearted++; if (P.treatHearts) P.treatHearts(); } }));
    } else if (kind === 'care') {
      // a hen on her eggs looked after (27 Dec 2026, Audrey: "an action in place from the farmer to take care of the hen"): up to her
      // nest window, fresh straw in round her ("Nice and warm!"), a stroke, hearts, a last look at her
      // (his arms full of straw: P.strawAt, 0 in his arms .. 1 in at the window)
      let heart = 0.4;
      const sm = u => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
      L.push(() => TK.walk(P.around ? P.around([P.careAt]) : [P.careAt]), TK.face(P.toNest),
        TK.act('armful', 1.0, (W, u, Lf) => { W.pose = 'cuddle'; W.face = 'happy'; W.look = [0, -0.2]; P.strawAt(0, Lf, sm(u / 0.5)); }),
        TK.act('straw', 1.7, (W, u, Lf) => { W.pose = 'grab'; W.face = 'happy'; W.look = [0, -0.15]; P.strawAt(sm((u - 0.25) / 1.1), Lf, 1); }),
        () => { P.strawIn(); return null; }, TK.say('care'),
        TK.act('stroke', 3.6, (W, u) => { W.pose = 'grab'; W.face = 'cuddle'; W.look = [0, -0.1]; W.anim = P2 => { P2.shR = [P2.shR[0], P2.shR[1] + 7 * Math.sin(u * 4.2), P2.shR[2]]; P2.shL = [P2.shL[0], P2.shL[1] + 34, P2.shL[2]]; P2.head = [4 + 4 * Math.sin(u * 2.1), P2.head[1], 6 * Math.sin(u * 1.4)]; }; if (u > heart) { heart += 0.6; P.heart(hen); } }),
        TK.act('look', 1.4, (W, u) => { W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.1]; W.head = [0, 0, 8 * Math.sin(u * 2.2)]; }));
    } else if (kind === 'worms') {
      // worms from her (Audrey, 28 Oct: "that would be cute if the chickens get them to the farmer ... if the chicken loves the
      // farmer and the farmer goes and asks for it"): a crouch, she hurries over and he holds his hand out low, palm up; for
      // each worm she scratches, pecks it up out of the ground and drops it in his palm (P.dig); "Thank you, my lovely!", a
      // heart; his hand closed round them, up, and into the pocket on his bib
      let ready = null, hearted = false;
      const N = Math.max(1, n || 1), DIG = 2.4, all = DIG * N, rooster = hen && hen.kind === 'rooster';
      const L2 = () => P.henAt && P.henAt.hand === 'L', cup = () => L2() ? 'cupL' : 'cup', close = P2 => { P2[L2() ? 'handL' : 'handR'] = [105, 110, 40, 4]; };      // (the hand on her side)
      let near = null;      // (the peacock: he goes over to him, P.nearHim)
      L.push(() => { near = P.nearHim ? P.nearHim(hen) : null; return TK.seq('come', [TK.walk(near ? [...near.via, near.at] : P.around ? P.around([P.crouchAt]) : [P.crouchAt]), TK.face(near ? near.face : P.toHen)]); },
        TK.act('crouch', 0.8, W => { W.pose = near ? 'petTall' : 'pet'; W.face = 'happy'; }),
        () => { ready = P.callHen(hen, true, near); return null; },
        { name: 'wait', t: 0, run(Lf, dt) { this.t += dt; const W = Lf.want; W.pose = near ? 'petTall' : 'pet'; W.face = 'happy'; W.look = [0, -0.4]; return !ready || ready() || this.t > (P.waitMax || 20); } },      // (20 s: the rooster from the far side of the yard, round the others, 7 Nov 2026)
        // (she couldn't come after all, gone in to lay, say: he gets up again)
        () => ready && ready() ? TK.seq('worms', [
          TK.act('hand', 0.6, W => { W.pose = cup(); W.face = 'happy'; W.look = [0, -0.5]; }),
          TK.act('dig', all, (W, u, Lf) => { W.pose = cup(); W.face = 'happy'; W.look = [0, -0.5]; P.dig(hen, u, DIG, N, Lf); }),
          TK.say(rooster ? 'wormsR' : 'wormsH'),
          TK.act('thanks', 1.3, (W, u, Lf) => { W.pose = cup(); W.face = 'happy'; W.look = [0, -0.3]; P.dig(hen, all, DIG, N, Lf); if (u > 0.25 && !hearted) { hearted = true; P.heart(hen); } }),
          TK.act('close', 0.45, (W, u, Lf) => { W.pose = cup(); W.face = 'happy'; W.anim = close; P.dig(hen, all, DIG, N, Lf); if (u > 0.3) P.wormsClosed(); }),
          TK.act('pocket', 1.1, (W, u) => { W.pose = L2() ? 'pocketL' : 'pocket'; W.face = 'happy'; if (u > 0.85) W.anim = P2 => { P2[L2() ? 'handL' : 'handR'] = [5, 0, 20, 14]; }; }),
          () => { P.wormsDone(hen); return null; },
        ]) : null,
        () => { P.wormsDone(hen); P.letGo(hen); return null; },
        TK.act('up', 0.6, W => { W.pose = 'turn'; W.face = 'happy'; }));
    } else if (kind === 'follow' || kind === 'hop' || kind === 'come') {
      // tricks with trust (28 Nov 2026, Audrey's pick, drawn first): Follow me: she comes, then follows him round her yard
      // as he walks slowly, back to where they started, a stroke; Hop up: crouched, his hands held out low, she hops up into
      // them with a flap and he stands with her in his arms; Come here: at the back of the yard, facing you, he calls and waves,
      // she runs over to him, a stroke. "Clever bird!", hearts. (P.followLoop, follow: main.js penSpec)
      let ready = null, heart = 0.3;
      const sm = u => u * u * (3 - 2 * u), step = (a, b, u) => Math.max(0, Math.min(1, (u - a) / (b - a)));
      const stroke = secs => TK.act('stroke', secs, (W, u) => { W.pose = 'pet'; W.face = 'cuddle'; W.patting = true; W.look = [0, -0.4]; if (u > heart) { heart += 0.5; P.heart(hen); } });
      let call = null;      // (how she's called: asked again a moment later while she's busy, laying say, for up to 6 s)
      const wait = (pose, max) => ({ name: 'wait', t: 0, again: 0, run(Lf, dt) { this.t += dt; const W = Lf.want; W.pose = pose; W.face = 'happy'; W.look = [0, -0.4];
        if (!ready && call && this.t < 6) { if ((this.again -= dt) <= 0) { this.again = 0.5; ready = call(); } return false; }
        return !ready || ready() || this.t > max; } });
      const there = () => ready && ready();
      if (kind === 'come') {
        L.push(() => TK.seq('come', [TK.walk(P.around ? P.around([P.crouchAt]) : [P.crouchAt]), TK.face(P.toHen), TK.say('come'), TK.act('beckon', 1.3, STAND.wave), () => { call = () => { const r = P.callHen(hen, false); if (r) hen.pace = 2.5; return r; }; ready = call(); return null; }]),      // (from the back of the yard, facing you: she runs over)
          wait('turn', 15),
          () => there() ? TK.seq('praise', [TK.act('crouch', 0.7, W => { W.pose = 'pet'; W.face = 'happy'; }), stroke(2.4), TK.say('clever'), TK.act('happy', 0.8, W => { W.pose = 'pet'; W.face = 'happy'; })]) : null);
      } else if (kind === 'follow') {
        let loop = null;
        L.push(() => TK.seq('come', [TK.walk(P.around ? P.around([P.crouchAt]) : [P.crouchAt]), TK.face(P.toHen)]),
          () => { call = () => P.callHen(hen, false); ready = call(); return null; },
          wait('turn', 15),
          () => { if (!there()) return null; loop = P.followLoop ? P.followLoop(hen) : null; if (!loop) return null;
            return TK.seq('lead', [TK.say('follow'), TK.act('look', 0.6, W => { W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.3]; }), () => { P.follow(hen, true); return null; },
              TK.walk(loop, 'lead'), () => { P.follow(hen, false); return null; }, TK.face(P.toHen), wait('turn', 6),
              TK.act('crouch', 0.7, W => { W.pose = 'pet'; W.face = 'happy'; }), stroke(2.0), TK.say('clever'), TK.act('happy', 0.8, W => { W.pose = 'pet'; W.face = 'happy'; })]); },
          () => { if (P.follow) P.follow(hen, false); return null; });
      } else {
        L.push(() => TK.seq('come', [TK.walk(P.around ? P.around([P.crouchAt]) : [P.crouchAt]), TK.face(P.toHen)]),
          TK.act('crouch', 0.8, W => { W.pose = 'pet'; W.face = 'happy'; }),
          () => { call = () => P.callHen(hen, false); ready = call(); return null; },
          wait('pet', 15),
          () => there() ? TK.seq('hopup', [
            TK.act('hands', 0.5, W => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; }), TK.say('hop'),
            TK.act('hop', 0.75, (W, u, Lf) => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; if (P.lift) P.lift(hen, 0.32 * sm(step(0.1, 1, u)), Lf, true); }),
            TK.act('rise', 1.0, (W, u, Lf) => { W.pose = 'cuddle'; W.face = 'happy'; if (P.lift) P.lift(hen, 0.32 + 0.68 * sm(step(0, 0.85, u)), Lf); }),
            TK.act('hug', 3.0, (W, u, Lf) => { W.pose = 'cuddle'; W.face = 'cuddle'; W.hug = u; W.hugK = 0; if (P.lift) P.lift(hen, 1, Lf); if (u > heart) { heart += 0.55; P.heart(hen); } }),
            TK.say('clever'),
            TK.act('lower', 1.1, (W, u, Lf) => { W.pose = u < 0.35 ? 'cuddle' : 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; if (P.lift) P.lift(hen, 1 - sm(step(0.2, 0.95, u)), Lf); }),
            () => { if (P.lift) P.lift(hen, 0, null); return null; },
          ]) : null);
      }
      L.push(() => { P.letGo(hen); return null; }, TK.act('up', 0.8, W => { W.pose = 'turn'; W.face = 'happy'; }));
    } else {
      // a proper cuddle (Audrey, 25 Oct: "Could you do a proper cuddle?"): a crouch, she hurries over and settles in front of
      // him; he scoops her up in both hands and stands with her held against his chest, stroking her back and swaying a
      // little ("There, there…"), hearts floating up, her eyes shut happily; then he crouches and sets her down again
      // (P.lift: how far up she is, 0 on the ground .. 1 in his arms; where his arms are, from him)
      let ready = null, heart = 0.3;
      const sm = u => u * u * (3 - 2 * u), step = (a, b, u) => Math.max(0, Math.min(1, (u - a) / (b - a)));
      let near = null;      // (the peacock: he goes over to him, P.nearHim)
      L.push(() => { near = P.nearHim ? P.nearHim(hen) : null; return TK.seq('come', [TK.walk(near ? [...near.via, near.at] : P.around ? P.around([P.crouchAt]) : [P.crouchAt]), TK.face(near ? near.face : P.toHen)]); },
        TK.act('crouch', 0.8, W => { W.pose = near ? 'petTall' : 'pet'; W.face = 'happy'; }),
        () => { ready = P.callHen(hen, false, near); return null; },
        { name: 'wait', t: 0, again: 0, run(Lf, dt) { this.t += dt; const W = Lf.want; W.pose = near ? 'petTall' : 'pet'; W.face = 'happy'; W.look = [0, -0.4];
          if (!ready && near && this.t < 5) { if ((this.again -= dt) <= 0) { this.again = 0.5; ready = P.callHen(hen, false, near); } return false; }      // (the peacock busy a moment: asked again)
          return !ready || ready() || this.t > (P.waitMax || 12); } },
        // (she couldn't come after all, gone in to lay, say: he gets up again)
        () => ready && ready() && P.noLift && P.noLift(hen) ? TK.seq('cuddling', [      // (the peacock, 31 Oct: too long to pick up with his train: he strokes him, crouched by him)
          { name: 'room', t: 0, run(Lf, dt) { this.t += dt; Lf.want.pose = 'petTall'; Lf.want.face = 'happy'; return !P.crowded || !P.crowded(hen) || this.t > 3; } },      // (a peahen by him: she goes first)
          TK.face(P.headingTo ? P.headingTo(hen) : P.toHen),
          // (then a shuffle of a few centimetres, so that his hand rests right on his back: P.handSpot)
          { name: 'snug', t: 0, run(Lf, dt) { this.t += dt; Lf.want.pose = 'petTall'; Lf.want.face = 'happy';
            const q = P.handSpot && P.handSpot(hen, Lf.heading); if (!q) return true;
            const dx = q[0] - Lf.pos.x, dz = q[1] - Lf.pos.z, d = Math.hypot(dx, dz); if (d < 0.004 || d > 0.35) return true;
            const s = Math.min(d, dt * 0.3); Lf.pos.x += dx / d * s; Lf.pos.z += dz / d * s; return this.t > 1.5; } },
          TK.say('cuddle'),
          // (on his other side, where the stroke runs across his back rather than along it: a gentler, smaller one, the hand
          // kept on his back)
          TK.act('stroke', 4.8, (W, u) => { W.pose = 'petTall'; W.face = 'cuddle'; W.look = [0, -0.35]; W.hug = u; W.backK = -4; W.hugK = near && near.side < 0 ? 0.3 : 1; if (u > heart) { heart += 0.55; P.heart(hen); } }),
        ]) : ready && ready() && P.all && P.all() ? TK.seq('cuddling', [      // ("Cuddle everyone here", 12 Nov 2026, Audrey: "I had in mind the farmer in the coop with the 3 chickens around him and caressing them and sending love. Currently it holds 1 chicken": no one picked up: he stays crouched among them and strokes each in turn, the one in front of him first, hearts over them all the while)
          TK.say('cuddle'),
          TK.act('stroke', 2.4, (W, u) => { W.pose = 'pet'; W.face = 'cuddle'; W.patting = true; W.look = [0, -0.4]; if (u > heart) { heart += 0.3; P.heart(hen); } }),
          ...[0, 1, 2, 3, 4].flatMap(i => [
            { name: 'turn', t: 0, h: null, run(Lf, dt) { this.t += dt; const W = Lf.want; W.pose = 'pet'; W.face = 'cuddle'; if (this.h === null) { const R = P.round(); this.h = i < R.length ? R[i] : false; } return this.h === false || Lf.turnTo(this.h, dt, 3) < 0.06 || this.t > 2; } },
            { name: 'stroke', t: 0, n: 0.2, run(Lf, dt) { if (i >= P.round().length) return true; this.t += dt; const W = Lf.want; W.pose = 'pet'; W.face = 'cuddle'; W.patting = true; W.look = [0, -0.4]; if (this.t > this.n) { this.n += 0.7; P.heart(hen); } return this.t > 2.1; } }]),
          TK.face(P.toHen),
          TK.act('stroke', 1.6, (W, u) => { W.pose = 'pet'; W.face = 'cuddle'; W.patting = true; W.look = [0, -0.4]; if (u > 0.5 && heart < 9) { heart = 9; P.heart(hen); } }),
        ]) : ready && ready() ? TK.seq('cuddling', [
          TK.act('scoop', 1.0, (W, u, Lf) => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; if (P.lift) P.lift(hen, 0.32 * sm(step(0.45, 1.0, u)), Lf); }),
          // (20 Nov 2026, Audrey: "Clipping while holding the hen": cradled on both forearms, the cuddle pose, a gentle sway;
          // his stroking hand had gone through her)
          TK.act('rise', 1.0, (W, u, Lf) => { W.pose = 'cuddle'; W.face = 'happy'; if (P.lift) P.lift(hen, 0.32 + 0.68 * sm(step(0, 0.85, u)), Lf); }),
          TK.say('cuddle'),
          TK.act('hug', 4.8, (W, u, Lf) => { W.pose = 'cuddle'; W.face = 'cuddle'; W.hug = u; W.hugK = 0; if (P.lift) P.lift(hen, 1, Lf); if (u > heart) { heart += 0.55; P.heart(hen); } }),
          TK.act('lower', 1.1, (W, u, Lf) => { W.pose = u < 0.35 ? 'cuddle' : 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; if (P.lift) P.lift(hen, 1 - sm(step(0.2, 0.95, u)), Lf); }),
          () => { if (P.lift) P.lift(hen, 0, null); return null; },
        ]) : null,
        () => { P.letGo(hen); return null; },
        TK.act('up', 0.8, W => { W.pose = 'turn'; W.face = 'happy'; }));
    }
    L.push(() => { const pts = [...(kind === 'fill' && P.clear ? [P.clear] : []), ...P.back.slice(0, 3)]; return TK.walk(P.around ? P.around(pts) : pts); }, pen(false), TK.walk(P.back.slice(3)));      // (with the pail: round the feeder's far side of it)
    const seq = TK.seq('pen', L), run = seq.run.bind(seq);
    seq.run = (Lf, dt) => {
      if (seq.aborted) return true;
      if (kind !== 'fill' && kind !== 'treat') return run(Lf, dt);      // (the treat's in the pail too)
      const W = Lf.want; W.props.pail = true;
      const done = run(Lf, dt);
      if (W.pose === 'turn') { W.pose = 'carry'; W.keepArms = 'R'; }      // (carrying the pail, it steady in the left hand)
      return done;
    };
    return seq;
  }
  // ---- a farewell at a coop's gate (main.js chicksGo): he hurries to `at` ([x, z], outside the gate), turns to `face`
  // (the youngsters lined up inside it), ready(), "Off you go, and good luck!", and cheers them off (hooray, a wave),
  // turning to keep watching them as they go (watch(): where they are, [x, z]), till done() or half a minute. (Named
  // 'pen': he isn't called away meanwhile; a visit asked for waits till after.) Audrey: "The farmer is not looking at
  // the chickens anymore to say goodbye that's odd"
  // ---- a new level (7 Dec 2026, main.js levelCheer): where he stands, both arms up, "Hooray! Well done!", then a wave and a look
  // about; not while he's at a job, in the farmhouse or on his way out or in (false then)
  levelCheer() {
    if (this.home || this.running || (this.task && (this.task.job || /^(home|cheer)$/.test(this.task.name)))) return false;
    const seq = TK.seq('cheer', [TK.face('camera'), TK.say('levelup'), TK.act('cheer', 2.6, STAND.cheer), TK.act('wave', 1.2, STAND.wave), TK.act('about', 1.0, STAND.about)]);
    if (this.task && /^(out|pen)$/.test(this.task.name)) this.pending = seq; else this.task = seq;      // (coming out of the farmhouse, or at a gate: straight after)
    return true;
  }
  cheerAt(at, face, ready, done, watch) {
    if (this.home || this.running) return false;
    const there = { name: 'check', run(Lf) { if (Math.hypot(Lf.pos.x - at[0], Lf.pos.z - at[1]) > 0.7) seq.aborted = true; return true; } };
    const cheer = { name: 'cheer', t: 0, run(Lf, dt) {
      this.t += dt; STAND.cheer(Lf.want, this.t);
      const w = watch && watch(); if (w) Lf.turnTo(Math.atan2(w[0] - Lf.pos.x, w[1] - Lf.pos.z), dt, 2.4);
      return (this.t > 3 && done()) || this.t > 30;
    } };
    const seq = TK.seq('pen', [TK.path(at[0], at[1], 'hurry'), there, TK.face(face), () => { ready(); return null; }, TK.say('farewell'), cheer, TK.act('about', 1.5, STAND.about)]);
    const run = seq.run.bind(seq); seq.run = (Lf, dt) => seq.aborted || run(Lf, dt); seq.job = { kind: 'cheer' };
    if (atJob(this.task)) this.pending = seq; else this.task = seq;
    return true;
  }
  // ---- a hen out (main.js farm moments, 20 Nov 2026: "Find her and tap her", the farmer carries her home): he hurries over
  // to her (o.at, where he stops in front of her; o.face(): towards her), crouches and scoops her up ("There you are!"),
  // holds her a moment, carries her home in his arms (cradled: both forearms under her, the cuddle pose; she sits on them,
  // main.js strayLift) (walking: she's held) to her pen's gate (o.P: penSpec), in, sets her
  // down just inside ("Home you go!") and out again. o.lift(k, life): how far up she is (0 on the ground .. 1 in his arms);
  // o.down(): she's set down in her pen (also if he never gets there, or is called away: she's let go where she is). Named
  // 'pen': he isn't called away meanwhile; asked while he's coming out, going in or busy in a pen, straight after it
  bringHome(o) {
    if (this.home || this.running) return false;
    const P = o.P, self = this, sm = u => u * u * (3 - 2 * u), step = (a, b, u) => Math.max(0, Math.min(1, (u - a) / (b - a)));
    let held = false, down = false, heart = 0.4;
    const put = () => { if (!down) { down = true; held = false; o.down(); } return null; };
    const pen = on => () => { if (on) { self.pen = P; P.enter(); } else { P.leave(); self.pen = null; } return null; };
    const AT = () => (o.atNow ? o.atNow() : o.at);      // (where to pick her up: the apple thief's moves after her dodge)
    const there = { name: 'check', run(Lf) { const a = AT(); if (Math.hypot(Lf.pos.x - a[0], Lf.pos.z - a[1]) > 0.8) { seq.aborted = true; put(); } else seq.reached = true; return true; } };
    // (the apple thief: he runs up to her, she darts off with a squawk ("Come back here!", his grab at thin air), then he
    // runs after her and catches her)
    const chase = o.chase ? [TK.path(o.chase[0], o.chase[1], o.pace || 'hurry'), () => { if (o.dodge) o.dodge(); return null; }, TK.say('chase'),
      TK.act('lunge', 0.7, (W, t) => { W.pose = t < 0.5 ? 'scoop' : 'turn'; W.face = 'worried'; W.look = [0, -0.3]; })] : [];
    const atGate = { name: 'check', run(Lf) { if (Math.hypot(Lf.pos.x - P.out[0], Lf.pos.z - P.out[1]) > 0.8) { seq.aborted = true; put(); } return true; } };
    const L = [...chase, () => TK.path(AT()[0], AT()[1], o.pace || 'hurry'), there, () => TK.face(o.face()),
      TK.act('scoop', 1.0, (W, u, Lf) => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; o.lift(0.32 * sm(step(0.45, 1.0, u)), Lf); }),
      TK.act('rise', 1.0, (W, u, Lf) => { W.pose = 'cuddle'; W.face = 'happy'; o.lift(0.32 + 0.68 * sm(step(0, 0.85, u)), Lf); }),
      TK.say(o.say || 'found'),
      TK.act('hug', 2.2, (W, u, Lf) => { W.pose = 'cuddle'; W.face = 'cuddle'; W.hug = u; W.hugK = 0; o.lift(1, Lf); if (u > heart) { heart += 0.7; if (o.heart) o.heart(); } }),
      () => { held = true; return null; },
      TK.path(P.out[0], P.out[1], 'walk'), atGate, TK.face(P.toGate), pen(true), TK.walk(P.in),
      TK.act('lower', 1.1, (W, u, Lf) => { W.pose = u < 0.35 ? 'cuddle' : 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; held = false; o.lift(1 - sm(step(0.2, 0.95, u)), Lf); }),
      put, TK.say('homego'),
      TK.act('up', 0.8, W => { W.pose = 'turn'; W.face = 'happy'; }),
      () => TK.walk(P.back.slice(0, 3)), pen(false), TK.walk(P.back.slice(3))];
    const seq = TK.seq('pen', L), run = seq.run.bind(seq);
    seq.run = (Lf, dt) => {
      if (seq.aborted) return true;
      const r = run(Lf, dt);
      if (held && !down) { const W = Lf.want; if (W.pose === 'turn' || W.pose === 'hips') { W.pose = 'cuddle'; W.keepArms = true; W.face = 'happy'; } o.lift(1, Lf); }      // (carrying her: sitting on his forearms all the way, 20 Nov 2026, Audrey: "Clipping while holding the hen")
      return r;
    };
    seq.job = { kind: 'stray', hen: o.hen }; seq.drop = put;
    if (atJob(this.task)) this.pending = seq; else this.task = seq; this.asked = seq; seq.reached = false;
    return seq;
  }
  // ---- a trick out on the farm (main.js trickTask, 28 Nov 2026: "the tricks need to be done outside the coop for space
  // reasons"; "Just outside her gate", "Follow me = a walk"): he hurries to o.at on the grass outside her gate (Come here: a
  // few metres out, a wave and "Come here!" first), faces it and calls her out (o.callOut(run): she crosses her yard, steps
  // out through the gate and comes to him; asked again a moment later while she's busy); then Follow me: "Follow me!", a
  // stroll round o.loop with her on his heels (o.follow), back where he started, he turns to her; Hop up: crouched, his hands
  // held out low, "Up you come!", she hops up into them with a flap (o.lift(k, life, hop)), he stands with her in his arms,
  // sets her down. A stroke, "Clever bird!", hearts (o.heart); then she goes home through her gate (o.end, also if he never
  // gets there). Named 'pen': he isn't called away meanwhile
  trickOut(o) {
    if (this.home || this.running) return false;
    const K = o.kind, sm = u => u * u * (3 - 2 * u), step = (a, b, u) => Math.max(0, Math.min(1, (u - a) / (b - a)));
    let ready = null, call = null, heart = 0.3, ended = false;
    const end = () => { if (!ended) { ended = true; o.end(); } return null; };
    const pet = W => { W.pose = 'pet'; W.face = 'happy'; };
    const there = { name: 'check', run(Lf) { if (Math.hypot(Lf.pos.x - o.at[0], Lf.pos.z - o.at[1]) > 0.8) { seq.aborted = true; end(); } else seq.reached = true; return true; } };
    const wait = (pose, max) => ({ name: 'wait', t: 0, again: 0, run(Lf, dt) { this.t += dt; const W = Lf.want; W.pose = pose; W.face = 'happy'; W.look = [0, -0.4];
      if (!ready && call && this.t < 6) { if ((this.again -= dt) <= 0) { this.again = 0.5; ready = call(); } return false; }
      return !ready || ready() || this.t > max; } });
    const stroke = secs => TK.act('stroke', secs, (W, u) => { W.pose = 'pet'; W.face = 'cuddle'; W.patting = true; W.look = [0, -0.4]; if (u > heart) { heart += 0.5; o.heart(); } });
    const praise = (secs) => [() => TK.face(o.toHen()), TK.act('crouch', 0.7, pet), stroke(secs), TK.say('clever'), TK.act('happy', 0.8, pet)];
    // (11 Dec 2026, Audrey: "For the tricks. I thought there would be some teaching … we could do 3 levels. Needs to be funny so
    // the 1st time the chicken would run away for example and the farmer would panic"; her "Yes, as described": o.lesson 1 and
    // 2 go wrong, each its own way; 3, or a trick she's learned, as before)
    const LS = o.lesson || 0;
    const tryAgain = secs => [() => TK.face(o.toHen()), TK.act('crouch', 0.7, pet), stroke(secs), TK.say('goodtry'), TK.act('happy', 0.8, pet)];
    const panic = secs => TK.act('panic', secs, (W, t) => { W.pose = (t % 0.5) < 0.25 ? 'stretch' : 'worried'; W.face = 'panic'; W.look = [0, -0.2]; });
    const near = max => ({ name: 'near', t: 0, run(Lf, dt) { this.t += dt; const h = o.henAt(); if (h) Lf.turnTo(Math.atan2(h[0] - Lf.pos.x, h[1] - Lf.pos.z), dt, 3); W0(Lf); return o.near() || this.t > max; } });
    const W0 = Lf => { const W = Lf.want; W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.4]; };
    const toHer = (gap = 0.55) => () => { const h = o.henAt(); if (!h) return null; const dx = h[0] - this.pos.x, dz = h[1] - this.pos.z, d = Math.hypot(dx, dz) || 1, k = Math.max(0, d - gap) / d; return TK.path(this.pos.x + dx * k, this.pos.z + dz * k, 'hurry'); };
    const beckon = (key, secs = 1.2) => [TK.say(key), TK.act('beckon', secs, STAND.wave)];
    const L = [TK.path(o.at[0], o.at[1], 'hurry'), there, TK.face(o.face)];
    if (K === 'come' && LS && LS < 3) {      // (1: she runs to the wrong place, he calls her over; 2: she stops half way to peck, "Come on!")
      L.push(TK.say('come'), TK.act('beckon', 1.3, STAND.wave), () => { call = () => o.callOut(true); ready = call(); return null; }, wait('turn', 18),
        () => ready && ready() ? TK.seq('lesson', [() => TK.face(o.toHen()), ...(LS === 1 ? [TK.act('shrug', 1.1, (W, t) => { W.pose = 'worried'; W.face = 'worried'; W.look = [0, -0.2]; }), ...beckon('overhere')] : beckon('comeon')),
          () => { o.comeOver(); return null; }, near(7), ...tryAgain(1.4)]) : null);
    } else if (K === 'come') {
      L.push(TK.say('come'), TK.act('beckon', 1.3, STAND.wave), () => { call = () => o.callOut(true); ready = call(); return null; }, wait('turn', 18),
        () => ready && ready() ? TK.seq('praise', praise(2.4)) : null);
    } else {
      L.push(() => { call = () => o.callOut(false); ready = call(); return null; }, wait('turn', 16));
      // (1: off she runs, zig-zagging across the grass; he panics, arms flailing, and runs after her; twice she darts off just
      // as he grabs for her, his hat flying off the second time; then she gives in and trots back to him; his hat picked up.
      // 11 Dec 2026, Audrey on the film: "Follow me lesson 1 needs to be a bit more dramatic please")
      if (K === 'follow' && LS === 1) { let hatAt = null;
        const lunge = hat => TK.act('lunge', 0.75, (W, t, Lf) => { W.pose = t < 0.4 ? 'scoop' : 'worried'; W.face = 'panic'; W.look = [0, -0.3];
          if (hat && t > 0.25 && !hatAt) { const h = Lf.heading; hatAt = [Lf.pos.x + Math.sin(h) * 0.25 - Math.cos(h) * 1.0, Lf.pos.z + Math.cos(h) * 0.25 + Math.sin(h) * 1.0]; Lf.hatFly(hatAt); }      // (31 Dec 2026: it lands beside him: in front of him she came back through it, and he picked it up through her)
          });
        const pant = TK.act('pant', 0.6, (W, t) => { W.pose = 'hips'; W.face = 'worried'; W.look = [0, -0.1 + 0.05 * Math.sin(t * 12)]; });
        L.push(() => ready && ready() ? TK.seq('lesson', [TK.say('follow'), TK.act('look', 0.6, W => { W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.3]; }),
          () => { o.flee(); return null; }, panic(1.6), TK.say('wait'), toHer(0.75), () => { o.dodge(1); return null; }, TK.say('chase'), lunge(false), pant,
          toHer(0.75), () => { o.dodge(-1); return null; }, TK.say('whoa'), lunge(true), pant, () => TK.face(o.toHen()),
          TK.act('sigh', 1.0, (W) => { W.pose = 'worried'; W.face = 'worried'; W.look = [0, -0.3]; }), ...beckon('overhere'), () => { o.comeOver(); return null; }, near(7), ...tryAgain(1.4),
          () => hatAt ? TK.path(hatAt[0] - Math.sin(this.heading) * 0.45, hatAt[1] - Math.cos(this.heading) * 0.45, 'walk', 10) : null,
          () => hatAt ? TK.face(Math.atan2(hatAt[0] - this.pos.x, hatAt[1] - this.pos.z)) : null,
          () => hatAt ? TK.seq('hat', pickHat()) : null, () => { if (this.hat) this.hatOn(); return null; }]) : null); }
      else if (K === 'follow' && LS === 2) L.push(() => ready && ready() ? TK.seq('lesson', [TK.say('follow'), TK.act('look', 0.6, W => { W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.3]; }), () => { o.follow(true); return null; },
        TK.path(o.loop[0][0], o.loop[0][1], 'stroll', 60), () => { o.wander(); return null; }, TK.path(o.loop[1][0], o.loop[1][1], 'stroll', 60),
        () => TK.face(o.toHen()), TK.act('oh', 0.9, (W) => { W.pose = 'hips'; W.face = 'worried'; W.look = [0, -0.3]; }), ...beckon('overhere'), () => { o.follow(true); return null; }, near(7),
        TK.path(o.loop[2][0], o.loop[2][1], 'stroll', 60), () => { o.follow(false); return null; }, TK.act('stop', 0.7, W => { W.pose = 'turn'; W.face = 'happy'; }), ...tryAgain(1.6)]) : null);      // (2: she follows, then wanders off to peck; "Over here!", on they go)
      else if (K === 'hop' && LS === 1) L.push(() => ready && ready() ? TK.seq('lesson', [() => TK.face(o.toHen()),
        TK.act('hands', 0.5, W => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; }), TK.say('hop'),
        () => { this.yaw0 = this.heading; return null; },
        TK.act('hop', 0.9, (W, t, Lf) => { W.pose = 'scoop'; W.face = t > 0.5 ? 'panic' : 'happy'; W.look = [0, t > 0.5 ? 0.3 : -0.5]; o.hat(Math.min(1, t / 0.9), Lf); }),
        TK.act('wobble', 2.2, (W, t, Lf) => { W.pose = (t % 0.6) < 0.3 ? 'stretch' : 'worried'; W.face = 'panic'; W.look = [0, 0.3]; Lf.heading = Lf.yaw0 + 0.22 * Math.sin(t * 7) * Math.min(1, t * 3, (2.2 - t) * 3); o.hat(1, Lf); }),
        TK.say('hatno'),
        TK.act('down', 0.9, (W, t, Lf) => { W.pose = 'worried'; W.face = 'worried'; o.hat(1 + Math.min(1, t / 0.9), Lf); }),
        () => { o.hat(0, null); return null; }, ...tryAgain(1.4)]) : null);      // (1: up she goes onto his hat; he wobbles about, she flutters down)
      else if (K === 'hop' && LS === 2) L.push(() => ready && ready() ? TK.seq('lesson', [() => TK.face(o.toHen()),
        TK.act('hands', 0.5, W => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; }), TK.say('hop'),
        TK.act('hop', 0.8, (W, t, Lf) => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.6]; o.short(Math.min(1, t / 0.8), Lf); }),
        () => { o.short(0, null); return null; }, TK.act('oops', 1.0, W => { W.pose = 'hips'; W.face = 'happy'; W.look = [0, -0.6]; }), ...tryAgain(1.4)]) : null);      // (2: she hops, falls short and lands at his feet with a ruffle)
      else if (K === 'follow') L.push(() => ready && ready() ? TK.seq('lead', [TK.say('follow'), TK.act('look', 0.6, W => { W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.3]; }), () => { o.follow(true); return null; },
        ...o.loop.map(q => TK.path(q[0], q[1], 'stroll', 60)), () => { o.follow(false); return null; }, TK.act('stop', 0.7, W => { W.pose = 'turn'; W.face = 'happy'; }), ...praise(2.0)]) : null);
      else L.push(() => ready && ready() ? TK.seq('hopup', [
        () => TK.face(o.toHen()),
        TK.act('hands', 0.5, W => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; }), TK.say('hop'),
        TK.act('hop', 0.75, (W, u, Lf) => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; o.lift(0.32 * sm(step(0.1, 1, u)), Lf, true); }),
        TK.act('rise', 1.0, (W, u, Lf) => { W.pose = 'cuddle'; W.face = 'happy'; o.lift(0.32 + 0.68 * sm(step(0, 0.85, u)), Lf); }),
        TK.act('hug', 3.0, (W, u, Lf) => { W.pose = 'cuddle'; W.face = 'cuddle'; W.hug = u; W.hugK = 0; o.lift(1, Lf); if (u > heart) { heart += 0.55; o.heart(); } }),
        TK.say('clever'),
        TK.act('lower', 1.1, (W, u, Lf) => { W.pose = u < 0.35 ? 'cuddle' : 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; o.lift(1 - sm(step(0.2, 0.95, u)), Lf); }),
        () => { o.lift(0, null); return null; },
      ]) : null);
    }
    L.push(end, TK.act('up', 0.8, W => { W.pose = 'turn'; W.face = 'happy'; }), TK.act('watch', 1.8, W => { W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.3]; }));
    const seq = TK.seq('pen', L), run = seq.run.bind(seq), self = this;
    seq.run = (Lf, dt) => { const r = seq.aborted ? true : run(Lf, dt); if (r && self.hat) self.hatOn(); return r; };      // (never left without his hat)
    seq.job = { kind: 'trick', hen: o.hen }; seq.drop = () => { if (self.hat) self.hatOn(); return end(); };
    if (atJob(this.task)) this.pending = seq; else this.task = seq; this.asked = seq; seq.reached = false;
    return seq;
  }
  // ---- a pat for the dog wherever he is (his card's Pat him, 29 Nov 2026): over to a spot a metre from him on the player's
  // side; he trots over to sit in front of it, wagging (dog.js awaitPat), and gets a crouch and a pat, his hello in answer
  patDog(D, heart) {
    if (this.home || this.running || !D || !D.dog) return null;
    const d = D.dog, nav = this.o.nav, cam = this.o.toCamera ? this.o.toCamera(d.pos.x, d.pos.z) : 0;
    let at = null; for (const t of [0.5, -0.5, 0, 1, -1, 1.6, -1.6, Math.PI]) { const x = d.pos.x + Math.sin(cam + t) * 1.0, z = d.pos.z + Math.cos(cam + t) * 1.0; if (!nav || nav.freeAt(x, z)) { at = [x, z]; break; } }
    if (!at) return null;
    let h = 0.3;
    const greet = L => {
      const a = Math.atan2(d.pos.x - at[0], d.pos.z - at[1]), wait = D.awaitPat ? D.awaitPat(L, at[0] + Math.sin(a) * 0.62, at[1] + Math.cos(a) * 0.62) : null;
      if (!wait) return TK.act('about', 1.5, STAND.about);
      const meet = { name: 'meet', t: 0, run(L, dt) { this.t += dt; L.turnTo(Math.atan2(d.pos.x - L.pos.x, d.pos.z - L.pos.z), dt, 3); L.want.face = 'happy'; return wait.ready && this.t > 0.4 || this.t > 8; } };
      return TK.seq('patting', [meet, TK.say('dog'), TK.act('pat', 3.2, (W, u) => { STAND.pat(W, u); if (u > h && heart) { h += 1.1; heart(); } }), () => { if (D.tapped) D.tapped(d); return null; }, TK.act('about', 1.5, STAND.about)]);
    };
    const seq = TK.seq('pat', [TK.path(at[0], at[1], 'hurry'), () => { seq.reached = true; return null; }, greet]);
    this.askOwn(seq, 'dog');
    return seq;
  }
  // asked of him by the player (the dog's game, a pat, a tune): his job till it's done, as a visit is (26 Dec 2026)
  askOwn(seq, kind) { seq.mine = true; seq.job = { kind }; if (atJob(this.task)) this.pending = seq; else this.task = seq; this.asked = seq; seq.reached = false; }
  // ---- fetch with the dog (29 Nov 2026, Audrey: "Farmer and dog should interact"): he goes over near him (o.at), calls
  // "Fetch!", and the dog brings his ball (dog.js playWith); each time it's at his feet: down for it, up, and a throw out
  // over the grass (o.throwTo: a clear way); after the last, a crouch and a pat, his hello, hearts. o: { at, dog (FarmDog),
  // st, throws, throwTo(Lf) → heading, heart(), end() }. Returns the task (next() queues it; asked from his card: now)
  playDog(o, now = false) {
    if (this.home || this.running) return null;
    const D = o.dog, d = D.dog, st = o.st, B = D.ball; let ended = false;
    const end = () => { if (!ended) { ended = true; st.over = true; if (o.end) o.end(); } return null; };
    const toDog = Lf => Math.atan2(d.pos.x - Lf.pos.x, d.pos.z - Lf.pos.z);
    const waitBall = max => ({ name: 'waitball', t: 0, run(Lf, dt) { this.t += dt; Lf.turnTo(toDog(Lf), dt, 3); const W = Lf.want; W.pose = 'hips'; W.face = 'happy'; W.look = [0, -0.3];
      return (st.given && B.state === 'ground') || st.lost || B.state === 'hand' || this.t > max || st.over; } });
    // (30 Dec 2026: his own ball far off, or lost: the farmer has one in his hand; and the dog's waited for before the first throw)
    const inHand = () => { st.given = false; st.lost = false; D.holdBall(() => this.handTip()); return null; };
    const nearBall = () => B.state === 'mouth' ? Math.hypot(d.pos.x - this.pos.x, d.pos.z - this.pos.z) < 4 : B.state === 'ground' && !B.lost && Math.hypot(B.mesh.position.x - this.pos.x, B.mesh.position.z - this.pos.z) < 3.5 && (!this.o.nav || this.o.nav.clearLine(this.pos.x, this.pos.z, B.mesh.position.x, B.mesh.position.z, 0.1));
    const waitDog = { name: 'waitdog', t: 0, run(Lf, dt) { this.t += dt; Lf.turnTo(toDog(Lf), dt, 3); const W = Lf.want; W.pose = this.t < 1.2 ? 'wave' : 'hips'; W.face = 'happy'; W.look = [0, -0.2]; return st.over || this.t > 30 || Math.hypot(d.pos.x - Lf.pos.x, d.pos.z - Lf.pos.z) < 2.4; } };
    const pickUp = () => TK.act('pick', 0.8, (W, u, Lf) => { W.pose = 'pet'; W.face = 'happy'; W.look = [0, -0.5]; if (u > 0.45 && B.state === 'ground' && st.given) { st.given = false; D.holdBall(() => Lf.handTip()); } });
    const thrown = { k: 0 };
    // (o.throwTo: a heading, or since 7 Dec 2026 { h, fwd, up }: each throw its own, long, a high lob, a long low one)
    const toss = () => { let h = null, T = null; return [{ name: 'aim', t: 0, run(Lf, dt) { this.t += dt; if (T === null) { T = o.throwTo(Lf, thrown.k); h = typeof T === 'object' && T ? T.h : T; } return Lf.turnTo(h, dt, 5) < 0.1 || this.t > 1.2; } },
      TK.act('throw', 0.8, (W, u, Lf) => { W.pose = 'feed'; W.face = 'happy'; W.scatter = u; if (B.state === 'hand' && !B.aim && D.windUp) { if (T && typeof T === 'object') D.windUp(Lf.pos.x, Lf.pos.z, h ?? Lf.heading, T.fwd, T.up); else D.windUp(Lf.pos.x, Lf.pos.z, h ?? Lf.heading); }
        if (u > 0.42 && B.state === 'hand') { if (T && typeof T === 'object') D.throwBall(Lf.handTip(), h ?? Lf.heading, T.fwd, T.up); else D.throwBall(Lf.handTip(), h ?? Lf.heading); thrown.k++; } }),
      TK.act('watch', 1.0, W => { W.pose = 'hips'; W.face = 'happy'; W.look = [0, 0]; })]; };
    const L = [TK.path(o.at[0], o.at[1], 'hurry'), () => TK.face(toDog(this)), TK.say('fetch'), () => { if (!o.start || !o.start()) { st.fail = true; st.over = true; } else { seq.reached = true; if (!nearBall()) inHand(); } return null; }, TK.act('call', 1.0, STAND.wave), waitDog];
    for (let i = 0; i < (o.throws || 3); i++) L.push(waitBall(25), () => { if (st.over) return null; if (B.state === 'hand') return TK.seq('fetch1', toss()); if (st.given && B.state === 'ground' && Math.hypot(B.mesh.position.x - this.pos.x, B.mesh.position.z - this.pos.z) < 2) return TK.seq('fetch1', [pickUp(), ...toss()]); inHand(); return TK.seq('fetch1', [TK.act('call', 0.7, STAND.wave), ...toss()]); });      // (each round a throw, whatever's become of the ball)
    let heart = 0.2;
    L.push(waitBall(25), () => st.fail ? null : TK.seq('patdog', [() => TK.face(toDog(this)), TK.act('crouch', 0.6, W => { W.pose = 'pet'; W.face = 'happy'; }), end,
      TK.act('pat', 2.8, (W, u) => { W.pose = 'pet'; W.face = 'cuddle'; W.patting = true; if (u > heart) { heart += 0.9; if (o.heart) o.heart(); } }),
      () => { if (D.tapped) D.tapped(d); return null; }, TK.say('dog'), TK.act('about', 1.2, STAND.about)]));
    const seq = TK.seq('dogplay', L), run = seq.run.bind(seq);
    seq.run = (Lf, dt) => { const done = run(Lf, dt); if (done) end(); return done; };
    seq.drop = end;
    if (now) { this.askOwn(seq, 'dog'); if (D.awaitPlay) D.awaitPlay(this, o.at[0], o.at[1]); }
    return seq;
  }
  // ---- work about the farm (main.js: sowing and harvesting the wheat, the honey): he hurries to `at` ([x, z]), turns to
  // `face`, says `say`, then `acts` ([name, secs, set(want, u, life)], 'camera': turning to face the player, or 'done': done() there), then a moment's look
  // about. done() once ('done', or the end of the acts, or straight away if he never gets there); pail: carrying the pail all the while. Named 'pen': he isn't
  // called away meanwhile; asked while he's coming out, going in or busy in a pen, straight after it
  workAt(at, face, acts, done, o = {}) {
    if (this.home || this.running) return false;
    let fin = false; const finish = () => { if (!fin) { fin = true; if (done) done(); } return null; };
    const there = { name: 'check', run(Lf) { if (Math.hypot(Lf.pos.x - at[0], Lf.pos.z - at[1]) > 0.8) { seq.aborted = true; finish(); } else seq.reached = true; return true; } };
    const L = [TK.path(at[0], at[1], 'hurry'), there, TK.face(face), ...(o.say ? [TK.say(o.say)] : []), ...acts.map(a => a === 'done' ? finish : a === 'camera' ? TK.face('camera') : TK.act(a[0], a[1], a[2])), finish, TK.act('about', 1.4, STAND.about)];
    const seq = TK.seq('pen', L), run = seq.run.bind(seq);
    seq.run = (Lf, dt) => {
      if (seq.aborted) return true;
      if (!o.pail) return run(Lf, dt);
      const W = Lf.want; W.props.pail = true;
      const r = run(Lf, dt);
      if (W.pose === 'turn') { W.pose = 'carry'; W.keepArms = 'R'; }
      return r;
    };
    seq.finish = finish; seq.job = o.job || { kind: 'work' };
    if (atJob(this.task)) this.pending = seq; else this.task = seq; this.asked = seq; seq.reached = false;
    return seq;
  }
  // ---- a visit to the geese (main.js geeseVisit: V, with the geese's own part in geese.js): to their gate, in, and as far
  // as they trust the farmer (V.stage): 0 cross: "Hello, you two!", a wave; they come at him hissing, "Whoa!", and he runs
  // for the gate, his hat knocked off on the way out; it lands outside, he gets it back and puts it on ("Maybe
  // tomorrow…"). 1 wary: corn scattered towards them ("Some corn for you!"), then back by the gate watching them come for
  // it. 2 curious: a handful of corn at his feet and a crouch while they come and eat by him ("There you are!"), the last of it out of his hand. 3
  // friends: they come to meet him; a crouch, they come up to him and he strokes their necks ("There, there…"), hearts
  // floating up. Then out again, the gate shut behind him. Named 'pen' (he isn't called away meanwhile).
  visitGeese(V) {
    if (this.home || this.running) return false;
    const self = this, R = this.r;
    const there = { name: 'check', run(Lf) { if (Math.hypot(Lf.pos.x - V.out[0], Lf.pos.z - V.out[1]) > 0.8) { seq.aborted = true; V.done(false); } else seq.reached = true; return true; } };
    const gate = on => () => { if (on) { self.pen = V; V.enter(); } else if (self.pen === V) { V.leave(); self.pen = null; } return null; };
    const wait = (test, tmax, set) => ({ name: 'wait', t: 0, run(Lf, dt) { this.t += dt; set(Lf.want, this.t, Lf, dt); return test(Lf) || this.t > tmax; } });
    const watch = (W, u, Lf, dt) => { const g = V.lead(); if (g) Lf.turnTo(Math.atan2(g.x - Lf.pos.x, g.z - Lf.pos.z), dt, 2.5); };
    const react = k => () => { V.react(k); return null; };
    const L = [TK.path(V.out[0], V.out[1], 'hurry'), there, TK.face(V.toIn), gate(true), TK.act('open', 0.7, W => { W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.2]; })];
    if (V.stage === 3) L.unshift(react('friends'));      // (friends: they've seen him set off, and come out of the water to meet him: 29 Dec 2026)
    else L.push(react(['chase', 'wary', 'curious', 'friends'][V.stage]));      // (they've seen him: coming over, as far as they trust him)
    // (friends: a goose may be standing right where he's going: after a few seconds, where he is will do: 29 Dec 2026)
    { const w = TK.walk(V.noGate ? [V.meet] : [V.gin, V.meet]); if (V.stage !== 3) L.push(w); else { if (!V.noGate) L.push(TK.walk([V.gin])); const m = TK.walk([V.meet]); let u = 0; L.push({ name: 'walk', run(Lf, dt) { u += dt; return m.run(Lf, dt) || u > 3.5; } }); } }
    if (V.stage === 0) {
      let flew = false;
      L.push(wait(() => V.close() < 3.4, 20, (W, u, Lf, dt) => { W.pose = 'turn'; W.face = 'happy'; watch(W, u, Lf, dt); }),      // (here they come)
        TK.say('geese'), TK.act('wave', 1.8, STAND.wave), react('charge'),
        wait(() => V.close() < 2.0, 10, (W, u, Lf, dt) => { W.pose = 'worried'; W.face = 'worried'; watch(W, u, Lf, dt); }),
        TK.say('whoa'),
        // (off at a run for the gate: his hat knocked off as he goes through it, landing outside)
        { name: 'flee', i: 0, t: 0, run(Lf, dt) {
          this.t += dt; const pts = V.noGate ? [V.flee] : [V.gin, V.out, V.flee], p = pts[this.i], last = this.i >= pts.length - 1;
          const W = Lf.want; W.face = 'panic'; W.pose = 'panic';
          if (!flew && (this.i >= 1 || V.noGate) ) { flew = true; Lf.hatFly(V.hatAt); }
          if (this.i === 2 && self.pen === V) { V.leave(); self.pen = null; }       // (out: the gate shut behind him)
          if (Lf.moveTo(p[0], p[1], dt, 'run', !last) || (!last && Math.hypot(p[0] - Lf.pos.x, p[1] - Lf.pos.z) < 0.25)) { if (last) return true; this.i++; }
          return this.t > 15;
        } },
        gate(false),
        TK.act('phew', 1.2, W => { W.pose = 'worried'; W.face = 'worried'; }),
        () => TK.path(V.hatAt[0] + V.hatFrom[0] * 0.45, V.hatAt[1] + V.hatFrom[1] * 0.45),
        () => TK.face(Math.atan2(-V.hatFrom[0], -V.hatFrom[1])),
        ...pickHat(),
        () => { self.hatOn(); return null; },
        TK.face('camera'), TK.say('tomorrow'), TK.act('shrug', 2.2, W => { W.pose = 'worried'; W.face = 'happy'; }));
    } else if (V.stage === 1) {
      L.push(TK.say('corn'), scatter(V, 3), TK.walk([V.gin]), TK.face(V.toIn), react('back'),
        wait(() => V.ate(), 40, (W, u, Lf, dt) => { STAND.hips(W, u); watch(W, u, Lf, dt); }),
        TK.act('about', 1.5, STAND.about));
    } else if (V.stage === 2) {
      // (28 Dec 2026, Audrey: "the farmer acts like if the goose was coming for a hug but the goose just eats, doesn't hug": he
      // stroked the air here. Now down quietly, hands on his knees, while they eat; then the last of the corn on his palm, and
      // she eats out of his hand: the step before a cuddle. V.feed, V.hand, V.fed: main.js; geese.js phase 'hand')
      const kneel = (W, u, Lf, dt) => { W.pose = 'crouch'; W.face = 'happy'; W.look = [0, -0.3]; watch(W, u, Lf, dt); };
      let given = false, heart = false;
      L.push(TK.say('corn'), scatter(V, 1),
        TK.act('crouch', 0.8, W => { W.pose = 'crouch'; W.face = 'happy'; W.look = [0, -0.3]; }),
        wait(() => V.close() < 1.3, 20, kneel),
        TK.say('there'),
        wait(() => V.ate(), 24, kneel),
        { name: 'offer', t: 0, run(Lf, dt) {
          this.t += dt; const W = Lf.want; W.pose = 'offer'; W.face = 'happy'; W.look = [0, -0.3];
          if (this.t < 0.9) watch(W, this.t, Lf, dt);
          else if (!given) { given = true; V.feed(); V.react('hand'); }
          if (V.fed && !heart) { heart = true; V.heart(); Lf.say('nearly'); this.end = this.t + 2.2; }
          if (this.t > (this.end || 14)) { V.feed(false); return true; }
          return false;
        } },
        TK.act('up', 0.8, W => { W.pose = 'turn'; W.face = 'happy'; }));
    } else {
      let heart = 0.4;
      // (watching them come, across the water if they're on the far side; a crouch once they're near; the stroke once they're
      // up to him; if they never came after all, up again, a wave and off)
      const stroke = { name: 'stroke', t: 0, run(Lf, dt) {         // (turned to her, stroking her neck, hearts floating up)
        // (29 Dec 2026: a real hug, she a step nearer (geese.js), both arms round her neck, a gentle sway; it was one hand held out)
        this.t += dt; const W = Lf.want, k = Math.min(1, this.t / 0.6); W.pose = 'hugGoose'; W.face = 'cuddle'; W.head = [6 * Math.sin(this.t * 1.5) * k, 0, 0]; watch(W, this.t, Lf, dt);
        if (this.t > heart + 0.5) { heart += 0.6; V.heart(); }
        return this.t >= 5.8;
      } };
      const up = () => TK.act('up', 0.8, W => { W.pose = 'turn'; W.face = 'happy'; });
      // (12 Nov 2026, Audrey, the farmer on the lane and the geese still at the water's edge: "Visit to the geese is made from
      // too far"; then "My farmer bugged after visiting the geese and is not moving anymore": he waited up to a minute for
      // geese who weren't coming. Now a few seconds, then he walks over to them himself, to within his hand's reach)
      // (29 Dec 2026: she comes right up to him (geese.js); not in nine seconds, he goes to her and she waits for him; out on the
      // water still, a little longer; the crouch and the stroke only once she's within his hand's reach, never beside her)
      const come = s => wait(() => V.ready(), s, (W, u, Lf, dt) => { W.pose = 'turn'; W.face = 'happy'; watch(W, u, Lf, dt); });
      const closer = () => { if (V.ready() || !V.nearSpot) return null; const q = V.dry() ? V.nearSpot() : null;      // (out on the water still: he waits)
        if (!q) { V.hold = false; return null; } V.hold = true;
        return TK.seq('closer', [TK.path(q[0], q[1], 'walk', 20), { name: 'face', t: 0, run(Lf, dt) { this.t += dt; const g = V.lead(); return (Lf.turnTo(Math.atan2(g.x - Lf.pos.x, g.z - Lf.pos.z), dt, 3) < 0.08 && V.ready()) || this.t > 2.5; } }]); };
      L.push(() => { V.here = true; return null; }, come(9), closer, () => (V.ready() ? null : come(13)), closer, () => { if (!V.ready()) V.hold = false; return V.ready() ? null : come(6); },
        () => V.ready() ? TK.act('crouch', 0.8, W => { W.pose = 'pet'; W.face = 'happy'; W.look = [0, -0.3]; }) : null,
        () => V.ready() ? TK.seq('stroking', [react('stroke'), TK.say('cuddle'), stroke, up(), TK.face('camera'), TK.act('wave', 1.8, STAND.wave)])
          : TK.seq('nocuddle', [up(), TK.say('geese'), TK.act('wave', 1.8, STAND.wave)]));
    }
    if (V.stage > 0) L.push(V.noGate ? TK.path(V.out[0], V.out[1], 'walk', 20) : TK.walk([V.gin, V.out]), gate(false));      // (no fence: back by a way round whatever's between, and never for more than a few seconds)
    L.push(() => { V.done(true); return null; });
    const seq = TK.seq('pen', L), run = seq.run.bind(seq);
    seq.run = (Lf, dt) => { const r = seq.aborted || run(Lf, dt); if (r && self.hat) self.hatOn(); return r; };      // (never left without his hat)
    seq.visit = V; seq.job = { kind: 'geese' };
    if (atJob(this.task)) this.pending = seq; else this.task = seq; this.asked = seq; seq.reached = false;
    return true;
  }
  // ---- playing chase with the geese (2 Dec 2026, Audrey: "clicking on the farmer should offer to go and play with the dog
  // or the geese (this one needs to be funny)", her "Chase turned round": he chases them playfully round the pond, they turn
  // and chase him back honking, his hat flies off, and he hops onto the bench until they make up with hearts). Friends
  // only (main.js startGeesePlay: V as a visit's, with V.bench { front [x, z], seat [x, z], out (the way it faces), y (its
  // seat's height) } or none (then he stands his ground, arms up), V.hatSpot(Lf) where his hat lands, V.up() he's up on it).
  // In by their gate as a visit; they come to meet him; "I'm going to catch you!" and off they scamper, him after them
  // arms out, laughing; round they turn with a great honk, "Uh-oh!", and they come after him: off he runs for the bench,
  // his hat knocked off; up he hops ("Truce! Truce!") while they honk round it; "Friends again?": down he hops, a crouch,
  // necks stretched up to his hand, hearts; his hat back on, a wave, out by the gate. Named 'pen'; never left without his hat
  playGeese(V) {
    if (this.home || this.running) return false;
    const self = this, B = V.bench;
    const there = { name: 'check', run(Lf) { if (Math.hypot(Lf.pos.x - V.out[0], Lf.pos.z - V.out[1]) > 0.8) { seq.aborted = true; V.done(false); } else seq.reached = true; return true; } };
    const gate = on => () => { if (on) { self.pen = V; V.enter(); } else if (self.pen === V) { V.leave(); self.pen = null; } return null; };
    const wait = (test, tmax, set) => ({ name: 'wait', t: 0, run(Lf, dt) { this.t += dt; set(Lf.want, this.t, Lf, dt); return test(Lf) || this.t > tmax; } });
    const watch = (W, u, Lf, dt) => { const g = V.lead(); if (g) Lf.turnTo(Math.atan2(g.x - Lf.pos.x, g.z - Lf.pos.z), dt, 2.5); };
    const react = k => () => { V.react(k); return null; };
    const ease = u => u * u * (3 - 2 * u);
    // (after the lead goose, a metre behind her, arms out, grinning: as long as they run)
    const chase = { name: 'chase', t: 0, run(Lf, dt) {
      this.t += dt; const g = V.lead(), W = Lf.want; W.pose = 'grab'; W.face = 'happy';
      const dx = g.x - Lf.pos.x, dz = g.z - Lf.pos.z, d = Math.hypot(dx, dz) || 1;
      if (d > 1.15) Lf.moveTo(g.x - dx / d * 1.0, g.z - dz / d * 1.0, dt, d > 2.2 ? 'run' : 'hurry', true); else Lf.turnTo(Math.atan2(dx, dz), dt, 3);
      return this.t > 4.8;
    } };
    // (off at a run, arms flung up, his hat knocked off a moment in)
    const flee = to => { const P = TK.path(to[0], to[1], 'run', 14); let flew = false, t = 0;
      return { name: 'flee', run(Lf, dt) { t += dt; const r = P.run(Lf, dt), W = Lf.want; W.pose = 'panic'; W.face = 'panic'; W.lookAbout = false;
        if (!flew && (t > 1.7 || r)) { flew = true; Lf.hatFly(V.hatSpot(Lf)); } return r || t > 14; } }; };      // (his hat off near the end of his run, landing a little behind him)
    // (a hop up onto the bench's seat, or down off it to the grass in front: an arc, his heading round to face out)
    const hop = up => ({ name: up ? 'hopup' : 'hopdown', t: 0, run(Lf, dt) {
      this.t += dt; const u = Math.min(1, this.t / 0.6), e = ease(u), W = Lf.want;
      if (!this.p0) { this.p0 = [Lf.pos.x, Lf.pos.z]; this.h0 = Lf.heading; }
      const to = up ? B.seat : B.front;
      Lf.pos.x = this.p0[0] + (to[0] - this.p0[0]) * e; Lf.pos.z = this.p0[1] + (to[1] - this.p0[1]) * e;
      Lf.lift = (up ? B.y * e : B.y * (1 - e)) + 0.22 * 4 * u * (1 - u);
      Lf.heading = this.h0 + Math.atan2(Math.sin(B.out - this.h0), Math.cos(B.out - this.h0)) * e;
      W.pose = up ? 'stretch' : 'turn'; W.face = up ? 'panic' : 'happy';      // (2 Dec 2026, Audrey: "Clipping with the bench": no stride pose up there, a leg went into its back)
      if (u >= 1) { Lf.lift = up ? B.y : 0; return true; }
      return false;
    } });
    const L = [TK.path(V.out[0], V.out[1], 'hurry'), there, TK.face(V.toIn), gate(true), TK.act('open', 0.7, W => { W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.2]; })];
    L.push(react('friends'), TK.walk(V.noGate ? [V.meet] : [V.gin, V.meet]),
      // (they come out of the water to meet him; not up to him in a few seconds: over to them, to within a couple of metres)
      wait(() => V.close() < 2.2 && V.ashore(), 9, (W, u, Lf, dt) => { W.pose = 'turn'; W.face = 'happy'; watch(W, u, Lf, dt); }),
      () => { if (V.close() < 2.4 || !V.nearSpot) return null; const q = V.nearSpot(); return q ? TK.path(q[0], q[1], 'walk', 12) : null; },
      wait(() => V.ashore(), 8, (W, u, Lf, dt) => { W.pose = 'turn'; W.face = 'happy'; watch(W, u, Lf, dt); }),
      TK.say('gotcha'), TK.act('ready', 1.1, (W, u) => { W.pose = 'clap'; W.face = 'happy'; }),
      react('flee'), chase,
      react('turn'), TK.act('stop', 0.5, (W, u, Lf) => { W.pose = 'turn'; W.face = 'neutral'; watch(W, u, Lf, 1 / 30); }),
      TK.say('uhoh'), TK.act('uhoh', 1.3, (W, u, Lf) => { W.pose = 'worried'; W.face = 'worried'; watch(W, u, Lf, 1 / 30); }),
      react('chaseback'));
    if (B) {
      L.push(() => flee(B.front), hop(true), TK.say('truce'),
        TK.act('truce', 4.2, (W, u) => { const k = u % 1.4; W.pose = k < 0.8 ? 'stretch' : 'wave'; W.waving = k >= 0.8; W.face = u > 2.6 ? 'happy' : 'worried'; }));
    } else {
      L.push(() => { const g = V.lead(), a = Math.atan2(self.pos.x - g.x, self.pos.z - g.z), q = V.hatSpot(self, a, 3.0); return flee(q); },
        TK.say('truce'), TK.act('truce', 3.6, (W, u) => { const k = u % 1.4; W.pose = k < 0.8 ? 'panic' : 'stretch'; W.face = u > 2.2 ? 'happy' : 'worried'; }));
    }
    // (making up: they come to the front of him, necks up; he comes down to them, a crouch, a stroke, hearts)
    let heart = 0.4;
    const stroke = { name: 'stroke', t: 0, run(Lf, dt) { this.t += dt; const W = Lf.want; W.pose = 'pet'; W.face = 'cuddle'; W.patting = true; W.low = 0.5; watch(W, this.t, Lf, dt); if (this.t > heart) { heart += 0.6; V.heart(); } return this.t >= 4.8; } };
    L.push(() => { V.makeUp(self); return null; }, react('friends'), TK.say('friends'),
      wait(() => V.ready() || V.close() < 1.6, 5, (W, u, Lf, dt) => { W.pose = 'turn'; W.face = 'happy'; watch(W, u, Lf, dt); }),
      ...(B ? [hop(false)] : []),
      TK.act('crouch', 0.8, W => { W.pose = 'pet'; W.face = 'happy'; W.look = [0, -0.3]; }),
      wait(() => V.ready() || V.close() < 1.15, 6, (W, u, Lf, dt) => { W.pose = 'pet'; W.face = 'happy'; W.look = [0, -0.3]; watch(W, u, Lf, dt); }),
      react('stroke'), TK.say('cuddle'), stroke, TK.act('up', 0.8, W => { W.pose = 'turn'; W.face = 'happy'; }),
      // (31 Dec 2026: no room to run, his run over at once, his hat never flew: he went to fetch a hat that wasn't there and the
      // game stopped (farmjobstest, French). It flies however short his run; nothing to fetch, nothing to do)
      () => V.hatLand && self.hat ? TK.path(V.hatLand[0] + V.hatFrom[0] * 0.45, V.hatLand[1] + V.hatFrom[1] * 0.45, 'hurry', 14) : null,
      () => V.hatLand && self.hat ? TK.face(Math.atan2(V.hatLand[0] - self.pos.x, V.hatLand[1] - self.pos.z)) : null,
      () => V.hatLand && self.hat ? TK.seq('hat', pickHat()) : null,
      () => { if (self.hat) self.hatOn(); return null; },
      TK.face('camera'), TK.act('wave', 1.8, STAND.wave));
    L.push(V.noGate ? TK.path(V.out[0], V.out[1], 'walk', 20) : TK.walk([V.gin, V.out]), gate(false));
    L.push(() => { V.done(true); return null; });
    const seq = TK.seq('pen', L), run = seq.run.bind(seq);
    seq.run = (Lf, dt) => { const r = seq.aborted || run(Lf, dt); if (r) { self.lift = 0; if (self.hat) self.hatOn(); } return r; };      // (never left up there, nor without his hat)
    seq.visit = V; seq.job = { kind: 'geese' };
    if (atJob(this.task)) this.pending = seq; else this.task = seq; this.asked = seq; seq.reached = false;
    return true;
  }
  // ---- fishing (release 5; main.js startFishing, fishing.js): he hurries to F.start (outside the dock's gate while its
  // field is wild meadow, else the end of the dock on the bank), through the gate (F.gate: opened as he goes in, shut
  // behind him on his way out) and out along the dock (F.inPts: as into a pen, the water either side), turns to the water,
  // F.arrived(); then F.drive(life, dt) poses him each frame until he's done (true: his rod laid down on the dock, where
  // it's kept with his bucket); back along the dock and off (F.outPts), F.done(). Named 'pen': he isn't called away
  // meanwhile; never got there: F.done(false)
  fishAt(F) {
    if (this.home || this.running) return false;
    const self = this;
    const there = { name: 'check', run(Lf) { if (Math.hypot(Lf.pos.x - F.start[0], Lf.pos.z - F.start[1]) > 0.8) { seq.aborted = true; F.done(false); } else seq.reached = true; return true; } };
    const gate = on => () => { if (on) { self.pen = F; F.enter(); } else if (self.pen === F) { F.leave(); self.pen = null; } return null; };
    const L = [TK.path(F.start[0], F.start[1], 'hurry'), there, TK.face(F.toIn), gate(true)];
    if (F.gate) L.push(TK.act('open', 0.3, W => { W.pose = 'turn'; W.face = 'happy'; W.look = [0, -0.2]; }));
    // (20 Nov 2026, Audrey: "The action of fishing should end after the farmer leaves the fishing bridge, currently it ends
    // after a little while": his fishing over as he steps off the dock (F.offAt: that far along his way back), free for
    // the next job; through the meadow's gate and out after it all the same, a job asked for straight after)
    const off = Math.min(F.outPts.length, F.offAt || F.outPts.length);
    L.push(TK.walk(F.inPts, 'hurry'), TK.face(F.face), () => { F.arrived(); return null; },
      { name: 'fishing', run: (Lf, dt) => F.drive(Lf, dt) },
      TK.walk(F.outPts.slice(0, off)), () => { seq.free = true; F.done(true); return null; },
      ...(off < F.outPts.length ? [TK.walk(F.outPts.slice(off))] : []), gate(false));
    const seq = TK.seq('pen', L), run = seq.run.bind(seq);
    seq.run = (Lf, dt) => seq.aborted || run(Lf, dt);
    seq.fishing = F; seq.job = { kind: 'fish' };
    if (atJob(this.task)) this.pending = seq; else this.task = seq; this.asked = seq; seq.reached = false;
    return seq;
  }
  // what he's at that was asked of him (a job: a pen visit, the geese, fishing, work about the farm, seeing youngsters
  // off; or chasing Rusty), or is to do straight after: { kind, hen? }, or null (9 Nov 2026: one job at a time, main.js)
  busyWith() {
    if (this.running) return { kind: 'fox' };
    const t = this.task && (this.task.name === 'pen' || this.task.mine) && !this.task.free ? this.task : null, q = this.pending;      // (free: done, only on his way out of the pond's field)
    return (t && (t.job || { kind: 'work' })) || (q && (q.job || { kind: 'work' })) || null;
  }
  // his hat knocked off (the geese chasing him out): up off his head and down at `to` ([x, z]), tumbling; back on (hatHome
  // 0..1 as he picks it up and puts it on: farmer.js), on (hatOn)
  hatFly(to) {
    const M = this.f.rig.hatMatrix(), p = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); M.decompose(p, q, sc);
    const gy = this.o.groundY ? this.o.groundY(to[0], to[1]) : 0, yaw = new THREE.Euler().setFromQuaternion(q, 'YXZ').y;
    this.hat = { t: 0, T: 0.95, p0: p, q0: q, sc, to: new THREE.Vector3(to[0], gy + HAT_REST, to[1]), qEnd: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw + 1.3, 0)), spin: this.r() < 0.5 ? 1 : -1, home: 0 };
    this.f.rig.hatWorld = M; this.f.rig.hatHome = 0;
  }
  hatHome(k) { if (this.hat) this.hat.home = k; }
  hatGrab(k, raise = 0) { if (this.hat) { this.hat.grab = k; this.hat.raise = raise; } }      // (0 on the grass .. 1 picked up in front of him; raise 0 .. 1 up and over to above his head: hatStep)
  hatOn() { this.hat = null; this.f.rig.hatWorld = null; this.f.rig.hatHome = 0; }
  hatStep(dt) {
    const H = this.hat; if (!H) return;
    H.t += dt; const u = Math.min(1, H.t / H.T);
    const p = H.p0.clone().lerp(H.to, u); p.y += 0.75 * 4 * u * (1 - u);                     // (up and over)
    const tumble = new THREE.Quaternion().setFromEuler(new THREE.Euler(H.spin * u * Math.PI * 2.2, 0, 0.6 * Math.sin(u * Math.PI)));
    let q = H.q0.clone().multiply(tumble).slerp(H.qEnd, u * u);
    if (H.grab > 0) {      // (picked up: off the grass to just in front of him at arm's reach; raised up and over, clear of him, to above his head: hatHome from there)
      const fx = Math.sin(this.heading), fz = Math.cos(this.heading), r = H.raise || 0, out = 0.46 - 0.36 * r * r, up = 0.34 + 1.62 * (1 - (1 - r) * (1 - r));
      const held = new THREE.Vector3(this.pos.x + fx * out, this.pos.y + up, this.pos.z + fz * out);
      p.lerp(held, H.grab); q = q.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, this.heading, 0)), H.grab);
    }
    this.f.rig.hatWorld = new THREE.Matrix4().compose(p, q, H.sc); this.f.rig.hatHome = H.home;
  }
  // where his pail is (its middle, world), as he's posed now
  pailAt() { const b = this.f.rig.B.pail; b.updateWorldMatrix(true, false); return b.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.08, 0)); }
  // where a handful of corn leaves his hand (the right hand, a little ahead of it)
  handTip() { return this.f.rig.B.wristR.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(Math.sin(this.heading) * 0.08, 0, Math.cos(this.heading) * 0.08)); }
  // a new outfit on (29 Nov 2026, Audrey: "When I buy an outfit I should have a zoom in on the farmer celebrating"): to the
  // player, a twirl, arms up for joy, "How do I look?", a wave
  showOff() {
    if (this.home || this.running) return false;
    let h0 = null;
    const seq = TK.seq('showoff', [TK.face('camera'), TK.act('twirl', 1.3, (W, u, Lf) => { if (h0 === null) h0 = Lf.heading; const k = u / 1.3, e = k * k * (3 - 2 * k); Lf.heading = h0 + Math.PI * 2 * e; W.pose = 'turn'; W.face = 'happy'; }),
      TK.act('joy', 1.6, (W, u) => { W.pose = 'stretch'; W.face = 'happy'; }), TK.say('outfit'), TK.act('wave', 2.2, STAND.wave)]);
    seq.mine = true;
    if (this.task && (this.task.name === 'pen' || this.task.mine)) { if (!this.pending) this.pending = seq; } else this.task = seq;      // (at a job: his twirl after it; it used to take its place, 26 Dec 2026)
    return true;
  }
  // tapped: a wave and "Hello!" (not indoors, nor while chasing Rusty off)
  tapped() {
    if (this.home || this.running || this.pen || (atJob(this.task))) return false;
    this.task = TK.seq('tapped', [TK.face('camera'), TK.say('hello'), TK.act('wave', 2.4, STAND.wave)]);
    return true;
  }
  // ---- the night visit: the farmer sent after Rusty (nightvisit.js moves the torch; the farmer goes with it)
  torchRun(dt, V, F) {
    const T = V.torch, p = this.pos;
    if (!this.running) { this.running = true; this.task = null; V.torch.glowAt = () => this.torchTip(); }
    if (this.home) { this.home = false; p.set(T.pos.x, 0, T.pos.y); this.heading = T.aim; }
    if (this.f.opacity < 1) this.f.fade(Math.min(1, this.f.opacity + dt / 0.4));
    const dx = T.pos.x - p.x, dz = T.pos.y - p.z, d = Math.hypot(dx, dz);
    if (d > 1e-4) { if (d > 0.01) this.turnTo(Math.atan2(dx, dz), dt, 9); p.x = T.pos.x; p.z = T.pos.y; this.moved += Math.min(d, 0.5); }
    else this.turnTo(T.aim, dt, 5);
    this.speed += (Math.min(2.4, d / Math.max(1e-3, dt)) - this.speed) * Math.min(1, dt * 8);
    const W = this.want;
    W.props.torch = true; W.pose = 'torch'; W.keepArms = 'L';
    if (F.stage === 'shine') { W.face = 'stern'; W.talk = F.t < 2.4; W.pose = 'torch'; W.raise = 1; }
    else if (F.stage === 'coming') W.face = 'panic';
    else W.face = 'neutral';
  }
  // ---- each frame
  update(dt, hour) {
    this.time += dt; this.moved = 0; this.movedNow = false; this.turned = false;
    this.near = (this.o.others ? this.o.others() : []).filter(o => o && o.pos && (!o.root || o.root.visible));
    if (this.pen) this.near.push(...this.pen.hens());
    this.want = { pose: 'turn', face: 'neutral', look: [0, 0], head: null, props: {} };
    if (!this.placed) this.place(hour);
    const V = this.o.visit && this.o.visit(), F = V && V.farmer;
    if (F && F.stage !== 'gone') this.torchRun(dt, V, F);
    else {
      if (this.running) { this.running = false; this.task = null; if (V) V.torch.glowAt = null; }
      const night = this.night(hour);
      if (this.home) { if (!night && !this.task) this.task = this.comeOut(hour); }
      else if (night && !this.task && this.pending && this.pending.job) { this.task = this.pending; this.pending = null; }      // (asked before dark: done first, 26 Dec 2026)
      else if (night && !atJob(this.task)) { this.task = this.goHome(); this.pending = null; }
      else if (!this.task) { this.task = this.pending && !night ? this.pending : this.next(hour); this.pending = null; }
      if (this.task && this.task.run(this, dt)) this.task = null;
      this.torchOn = !this.home && (hour >= TORCH_AT || hour < OUT_AT + 0.3);
      this.fiddling = !!this.want.props.fiddle; this.bandU = this.want.bandU ?? null;
      // (9 Dec 2026, Audrey: "Review the torch at night it doesn't make sense for some actions", the fiddle at the bandstand and
      // fishing at the dock: "no torch needed here"): his torch is out only while his hands are free (walking about, standing,
      // watching the hens); put away, light and all, for anything his hands do (fishing by the dock's lantern, the fiddle, a
      // cuddle, the feeder, a hen or a chick carried, a trick, a game, a wave), and out again a moment after (no flicker
      // between two things he does)
      const W0 = this.want, P0 = W0.props, busy = P0.noTorch || !!W0.anim || !/^(turn|hips|torch)$/.test(W0.pose || 'turn') || Object.keys(P0).some(k => k !== 'torch' && k !== 'noTorch' && P0[k]);
      this.freeT = busy ? 0 : (this.freeT || 0) + dt;
      this.torchHeld = this.torchOn && this.freeT > 0.6;
      if (this.torchHeld) { P0.torch = true; if (W0.pose === 'turn' || W0.pose === 'hips') { W0.pose = 'torch'; W0.keepArms = 'L'; } }
    }
    if (!this.movedNow && !this.running) this.speed = Math.max(0, this.speed - 4 * dt);
    if (!this.turned) this.av *= Math.max(0, 1 - dt * 10);
    // ---- the body: walking (or running) as far as he really goes, the pose wanted, the face
    const W = this.want, sp = this.speed, run = sp > 1.7;
    this.phase += this.moved / (sp > 3.8 ? 2.1 : sp > 2.5 ? 1.7 : run ? 1.35 : 0.85) * Math.PI * 2;      // (longer strides at a dash)
    // (7 Nov 2026, the farmer's moves, second pass) how quickly he's speeding up or slowing down (leaning into it: farmer.js);
    // turning round where he stands, little steps round instead of his boots sliding round on the spot
    if (dt > 0) { const a = (sp - (this.sp0 ?? sp)) / dt; this.sp0 = sp; this.acc = (this.acc || 0) + (a - (this.acc || 0)) * Math.min(1, dt * 6); }
    let walk = clamp(sp / 0.9, 0, 1);
    const spin = Math.abs(this.av), standing = !(POSES[W.pose] && POSES[W.pose].root_z);
    if (sp < 0.25 && spin > 0.4 && standing && !this.running) { this.phase += spin * dt * 2; walk = Math.max(walk, 0.3 * Math.min(1, (spin - 0.4) / 1.8)); }
    const f = this.f, A = { pose: W.pose, face: W.face, walk, run: run ? 1 : 0, phase: this.phase, keepArms: W.keepArms, props: W.props, accel: this.running ? 0 : this.acc };
    const look = W.look || [0, 0], head = W.head, t = this.time;
    A.anim = (P, Fc) => {
      if (W.lookAbout && sp > 0.2) { Fc.look = [0.4 * Math.sin(t * 0.5), 0]; P.head[2] += 10 * Math.sin(t * 0.5); }
      else Fc.look = look;
      if (head) { P.head[0] += head[0]; P.head[1] += head[1]; P.head[2] += head[2]; }
      if (W.waving) { P.shR[0] += 10 * Math.sin(t * 7); P.wrR[0] += 18 * Math.sin(t * 7 + 0.6); }
      if (W.patting) { P.shR[1] += 8 * Math.sin(t * 3); P.elR[1] += 10 * Math.sin(t * 3 + 1); }
      if (W.hug !== undefined) {                              // her back stroked, a gentle sway from side to side
        const st = Math.sin(t * 2.4), sw = Math.sin(t * 1.25);
        const hk = W.hugK ?? 1; P.shR[0] += 7 * st * hk; P.elR[0] += 10 * st * hk; P.wrR[0] += 12 * st * hk; if (W.backK) P.shR[1] += W.backK * st * hk;      /* (the peacock's back: the hand kept down on it as it goes along) */ P.chest[0] += 4 * sw * (hk < 1 ? 0.4 : 1); P.head[0] += 7 * Math.sin(t * 1.25 + 0.6); P.head[1] += 4;
      }
      if (W.low) { P.chest[1] += 16 * W.low; P.head[1] -= 12 * W.low; P.shR[1] += 22 * W.low; P.elR[1] -= 6 * W.low; P.wrR[1] += 25 * W.low; }      // (down to a hen's back)
      if (W.raise) { P.shR[1] -= 18; P.elR[1] += 8; }
      if (W.pour) { P.shL[1] -= 45 * W.pour; P.elL[1] -= 25 * W.pour; P.wrL[1] += 70 * W.pour; P.chest[1] += 8 * W.pour; }      // the pail tipped
      // throwing seed or corn (7 Nov 2026: "the moves of the farmer"): a hand into the pail on his left, his body turning to
      // it and bending a little, then a wide sweep of the arm out to the right as he turns with it, the seed flying from the
      // end of the sweep, and back
      if (W.scatter !== undefined) {
        const u2 = (W.scatter * 1.1) % 1, sm = (a, b, x) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
        const reach = sm(0, 0.28, u2) * (1 - sm(0.3, 0.45, u2)), sweep = sm(0.3, 0.7, u2) * (1 - sm(0.8, 1, u2));
        P.shR[0] += 26 * reach - 50 * sweep; P.shR[1] += -18 * reach - 38 * sweep; P.elR[1] += -34 * reach + 24 * sweep; P.wrR[1] += 22 * reach - 26 * sweep;
        P.chest[2] += 13 * reach - 16 * sweep; P.head[2] += 8 * reach - 14 * sweep; P.chest[1] += 9 * reach + 2 * sweep; P.head[1] += 6 * reach;
      }
      // walking round a bend: leaning into it a little, looking the way he's turning (av: how fast he turns)
      if (sp > 0.15) { const tv = clamp(this.av, -4, 4), wk = clamp(sp / 0.9, 0, 1); P.head[2] += 5 * tv * wk; P.chest[2] += 2 * tv * wk; P.chest[0] += -1.6 * tv * wk; }
      if (W.talk) Fc.mouth = Math.sin(t * 13) > 0 ? 'talk' : 'o';
      if (W.anim) W.anim(P, Fc, t);                           // (a task's own movement: the fishing's reel wound, a hop and a fist pumped)
    };
    f.want = A;
    f.root.rotation.y = this.heading;
    if (this.o.groundY) this.pos.y = this.o.groundY(this.pos.x, this.pos.z);
    if (this.lift) this.pos.y += this.lift;            // (up on something: the bench, playing chase with the geese)
    this.hatStep(dt);
    f.update(dt);
    if (this.pen) this.pen.at(this.pos, W.props.pail ? this.pailAt() : null);
    // ---- the animals step aside if he's right on them (geese, ducks on the grass, Biscuit)
    const nav = this.o.nav;
    if (!this.home) for (const o of this.near) {
      if (o.wet > 0.3 || o.inKennel || o.noPush) continue;
      const dx = o.pos.x - this.pos.x, dz = o.pos.z - this.pos.z, d = Math.hypot(dx, dz), min = o.isDuck ? 0.36 : 0.5;
      if (d < min && d > 1e-4) {
        const nx = this.pos.x + dx / d * min, nz = this.pos.z + dz / d * min;
        if (!nav || nav.freeAt(nx, nz)) { o.pos.x = nx; o.pos.z = nz; }
        else { const bx = o.pos.x - dx / d * min, bz = o.pos.z - dz / d * min; if (!nav || nav.freeAt(bx, bz)) { this.pos.x = bx; this.pos.z = bz; } }      // (no room for it: he steps back)
      }
    }
    // ---- the torch's light on the ground at dusk (the night visit's own torch when he's out after Rusty), the bubble
    const T = this.torch;
    if (this.torchHeld && !this.running) { T.pos.set(this.pos.x, this.pos.z); T.aim = this.heading; T.walking = sp > 0.2; T.update(dt, true); }
    else T.update(dt, false);
    if (this.bubbleT > 0 && f.opacity > 0.5) {
      this.bubbleT -= dt; const u = Math.min(1, (2.6 - this.bubbleT) * 6), w = this.bubble.material.map.userData.w || 3, s = 0.2 * u;
      this.bubble.visible = this.bubbleT > 0 && this.group.visible && !this.o.ownBubble; this.bubble.scale.set(s * w, s, 1);      // (ownBubble: the page draws his words itself, sharp at any zoom)
      this.bubble.position.set(this.pos.x, this.pos.y + 1.78, this.pos.z); this.bubble.material.opacity = Math.min(1, this.bubbleT * 3);
    } else this.bubble.visible = false;
  }
}

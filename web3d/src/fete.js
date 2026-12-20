// The Sunday fête's hen race (29 Nov 2026, Audrey: the fête day drawn as a picture, "Yes, as drawn (Recommended)", and
// "Tap to cheer her on (Recommended)"): on the show field, the white tent with the village's birds in its pens, a track of
// four chalked lanes in front of it, the fête's bunting along its far side on ribboned posts, straw bales at the start and a
// red ribbon at the finish, the farmer at the finish. Her runner and three of the village's line up; "Ready, steady…",
// "Go!": they run for the finish, each at its own pace (hers from her stars and her nature), a little faster now and then;
// each tap the player gives makes hers put on a spurt, wings going. First past the ribbon wins. The farmer cheers her
// home, hearts over her; then main.js has her place (onEnd). Nothing here is saved: the place goes to game.js raceDone.
// (30 Nov 2026, the Sunday games: ctx.sun { form, rivals, vMin, vMax, spurt, fade }: the village's three run at a steady pace from
// their scores, hers from her form (40%) and the cheering (60%: each tap a burst, fading; tapped steadily she's at full stretch);
// so the order past the ribbon is the order of the scores; her play: how full her cheering was, on average, over her race)
import * as THREE from 'three';
import { SHOW, ShowGround } from './showground.js';
import { Farmer } from './farmer.js';

export const RACE = { x0: -3.0, x1: 2.4, z0: 2.55, lane: 0.6, ready: 2.6, spurt: 0.42, spurtMax: 1.1, fade: 0.45, after: 2.6 };
const VILLAGE = [['rir', 'hen'], ['orp', 'hen'], ['leg', 'hen'], ['bra', 'hen'], ['sil', 'hen', 'white'], ['sil', 'hen', 'buff'], ['pol', 'hen'], ['sus', 'hen'], ['mar', 'hen'], ['aya', 'hen'], ['rir', 'rooster'], ['orp', 'rooster']];
const FLAGS = ['#d9473a', '#f2c230', '#4f97d6', '#5fae58', '#ee8fb4', '#f7f3ea', '#f08a3a'];
const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

export class FeteRace {
  // ctx: { scene, grade, newBird(plot, breed, kind, colour, pos, yaw, r), plots, allBirds, r, at: { x, z }, look ('m'/'f'),
  //   runner: { breed, kind, colour, speed }, title, sub, say(key), hearts(world), onEnd(place) }
  constructor(ctx) {
    this.ctx = ctx; const r = this.r = ctx.r || Math.random, R = RACE;
    const G = this.G = new ShowGround(ctx.scene, { x: ctx.at.x, z: ctx.at.z, deg: 45, grade: ctx.grade });
    G.sign(ctx.title, ctx.sub);
    const plot = this.plot = { kind: 'lineup', frame: G.group, birds: [], centre: G.world(0, 0, R.z0 + R.lane * 2) };
    // the village's birds in the tent's pens (the fête's show)
    const pool = VILLAGE.slice().sort(() => r() - 0.5);
    SHOW.pens.forEach((p, i) => {
      const [breed, kind, colour] = pool[i % pool.length], b = ctx.newBird(plot, breed, kind, colour || null, [p.bird[0], 0, p.bird[2]], p.birdYaw, r);
      b.stay = true; b.root.position.y = p.bird[1]; plot.birds.push(b);
    });
    this.track(G.group, ctx.grade);
    // the runners: hers in the second lane, three of the village's hens (never of her own breed and colour) in the others
    const mine = 1, rivals = VILLAGE.filter(v => v[1] === 'hen' && !(v[0] === ctx.runner.breed && (v[2] || null) === (ctx.runner.colour || null))).sort(() => r() - 0.5).slice(0, 3);
    this.runners = [];
    for (let lane = 0, k = 0; lane < 4; lane++) {
      const me = lane === mine, B = me ? ctx.runner : { breed: rivals[k][0], kind: 'hen', colour: rivals[k++][2] || null };
      const z = R.z0 + R.lane * (lane + 0.5), b = ctx.newBird(plot, B.breed, B.kind || 'hen', B.colour || null, [R.x0 + 0.22, 0, z], Math.PI / 2, r);
      b.stay = true; plot.birds.push(b);
      const SU = ctx.sun, vOf = sc => SU.vMin + (SU.vMax - SU.vMin) * sc / 100;
      const run = { b, lane, z, x: R.x0 + 0.22, base: SU ? (me ? vOf((1 - 0.6) * SU.form) : vOf(SU.rivals[k - 1] || 50)) : me ? ctx.runner.speed : 0.64 + r() * 0.12,      // (the village's hens: quick ones since 29 Nov 2026, Audrey's "make it harder")
         boost: 0, mine: me, place: 0, wob: r() * 6.28, past: 0 };
      b.drive = (bird, dt) => this.step(run, dt);
      this.runners.push(run);
    }
    this.hers = this.runners.find(u => u.mine);
    ctx.plots.push(plot); ctx.allBirds.push(...plot.birds);
    this.farmer = new Farmer(G.group, ctx.look, ctx.grade, r); this.farmer.ownShadow();
    this.farmer.pos.set(R.x1 + 0.85, 0, R.z0 + R.lane * 2); this.farmer.root.rotation.y = -Math.PI / 2;
    this.t = 0; this.phase = 'ready'; this.places = 0; this.done = false; this.said = {}; this.cheers = 0;
    this.update(0);
  }
  // the track (in the tent's own frame): chalked lanes, start and finish lines, straw bales at the start, the bunting along
  // the far side on three ribboned posts, a post at the finish's near end with a red ribbon across
  track(g, grade) {
    const R = RACE, mats = {}, M = c => { if (!mats[c]) { mats[c] = new THREE.MeshLambertMaterial({ color: c }); if (grade) grade(mats[c]); } return mats[c]; };
    const add = (geo, c, x, y, z, rx = 0, ry = 0, rz = 0, shadow = true) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = shadow; m.receiveShadow = true; g.add(m); return m; };
    const box = (w, h, d, c, x, y, z, ry = 0) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z, 0, ry);
    const W = R.lane * 4, X0 = R.x0, X1 = R.x1, Z0 = R.z0;
    for (let i = 0; i <= 4; i++) add(new THREE.BoxGeometry(X1 - X0, 0.012, 0.035), '#f6f3ea', (X0 + X1) / 2, 0.01, Z0 + i * R.lane, 0, 0, 0, false);
    for (const x of [X0, X1]) add(new THREE.BoxGeometry(0.05, 0.012, W), '#f6f3ea', x, 0.01, Z0 + W / 2, 0, 0, 0, false);
    for (let i = 0; i < 4; i++) { const z = Z0 + R.lane * (i + 0.5); box(0.3, 0.26, 0.56, '#d8b55f', X0 - 0.28, 0.13, z); for (const dz of [-0.14, 0.14]) box(0.31, 0.27, 0.015, '#b0843e', X0 - 0.28, 0.13, z + dz); }      // (a bale behind each of the four lanes: 20 Dec 2026, Audrey, "4 lanes but only 3 with a starting point")
    const PH = 1.5, ZA = Z0 - 0.3;
    const post = (x, z) => {
      add(new THREE.CylinderGeometry(0.035, 0.035, PH, 12), '#f4f0e6', x, PH / 2, z);
      add(new THREE.SphereGeometry(0.055, 12, 8), '#e2b13c', x, PH + 0.04, z);
      for (let k = 0; k < 9; k++) box(0.075, 0.03, 0.075, k % 2 ? '#3f7fc4' : '#d9473a', x, 0.18 + k * 0.15, z, k * 0.7);
    };
    const XS = [X0 - 0.1, (X0 + X1) / 2, X1];
    for (const x of XS) post(x, ZA);
    post(X1, Z0 + W + 0.25);
    // the finish ribbon in two halves, each tied to its post: the winner breaks it and they swing aside past the line
    const za = ZA + 0.04, zb = Z0 + W + 0.21, L = (zb - za) / 2;
    this.ribbon = [[za, 1], [zb, -1]].map(([z, s]) => {
      const h = new THREE.Group(); h.position.set(X1, 0.78, z); g.add(h);
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.05, L), M('#d9473a')); m.position.z = s * L / 2; m.castShadow = true; h.add(m);
      h.userData.s = s; return h;
    });
    // the bunting: a cord sagging between the posts, its flags hanging from it (in their colours, turn about)
    const cord = M('#cdbb98'); let fk = 0;
    this.flags = new THREE.Group(); this.flags.position.set(0, PH - 0.05, ZA); g.add(this.flags);
    for (let s = 0; s < 2; s++) {
      const xa = XS[s], xb = XS[s + 1], sag = 0.28, at = u => [xa + (xb - xa) * u, -sag * 4 * u * (1 - u), 0];
      for (let k = 0; k < 24; k++) {
        const a = at(k / 24), c = at((k + 1) / 24), m = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(c[0] - a[0], c[1] - a[1]), 0.012, 0.012), cord);
        m.position.set((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0); m.rotation.z = Math.atan2(c[1] - a[1], c[0] - a[0]); this.flags.add(m);
      }
      const n = 11;
      for (let k = 0; k < n; k++) {
        const u0 = (k + 0.5) / n, A = at(u0 - 0.42 / n), B = at(u0 + 0.42 / n), tip = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 0.2, 0.01];
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([...A, ...B, ...tip], 3)); geo.computeVertexNormals();
        const mat = new THREE.MeshLambertMaterial({ color: FLAGS[(fk++) % FLAGS.length], side: THREE.DoubleSide }); if (grade) grade(mat);
        const f = new THREE.Mesh(geo, mat); f.castShadow = true; this.flags.add(f);
      }
    }
  }
  // a runner's own steps (main.js Bird, its drive): still at the start; then for the finish at her pace, quicker in a spurt
  // (wings going), slowing to a stop past the ribbon
  step(u, dt) {
    const R = RACE, b = u.b, p = b.root.position, o = { walking: false, peck: 0, kick: 0, sit: 0, ruffle: 0, flap: 0, leg: 0 };
    b.root.rotation.y += (Math.PI / 2 - b.root.rotation.y) * Math.min(1, dt * 8);
    if (this.phase === 'ready') { p.set(u.x, 0.015, u.z); return o; }
    let v;
    const SU = this.ctx.sun;
    if (!u.place && SU) {      // (the Sunday race: steady paces from the scores; hers: her form, and her cheering out of 100 at 60%)
      if (u.mine) { u.boost *= Math.exp(-dt / SU.fade); const ch = 100 * Math.min(1, u.boost); this.chT = (this.chT || 0) + dt; this.chS = (this.chS || 0) + ch * dt; v = u.base + (SU.vMax - SU.vMin) * 0.6 * ch / 100; }
      else v = u.base;
    } else if (!u.place) {
      if (!u.mine && this.r() < dt * 0.5) u.boost = Math.min(0.5, u.boost + 0.25);      // (the village's hens: a spurt of their own now and then)
      u.boost *= Math.exp(-dt / R.fade);
      v = Math.max(0.15, u.base + u.boost + 0.06 * Math.sin(this.t * 3 + u.wob));
    } else { u.past += dt; v = Math.max(0, 0.6 * (1 - u.past / 1.2)); }
    u.x = Math.min(R.x1 + 0.5, u.x + v * dt);
    if (!u.place && u.x >= R.x1) { u.place = ++this.places; if (u.mine) this.mineAt = this.t; }
    p.set(u.x, 0.015, u.z);
    o.walking = v > 0.05; o.v = v; o.flap = !u.place && u.boost > (SU && u.mine ? 0.5 : 0.15) ? 1 : 0;      // (o.v: her steps quicken with her speed)
    return o;
  }
  // a tap: her spurt (during the race only)
  cheer() {
    const u = this.hers; if (this.phase !== 'go' || !u || u.place) return false;
    const R = this.ctx.runner, SU = this.ctx.sun; u.boost = SU ? Math.min(1, u.boost + SU.spurt) : Math.min(R.cap || RACE.spurtMax, u.boost + (R.spurt || RACE.spurt)); this.cheers++;      // (her burst, and the most it adds up to: her love for the farmer, game.js raceCheer)
    if (this.cheers % 3 === 1 && this.ctx.hearts) this.ctx.hearts(this.G.world(u.x, 0.45, u.z));
    return true;
  }
  update(dt) {
    if (this.done) return;
    this.t += dt;
    const R = RACE, ctx = this.ctx, F = this.farmer, u = this.hers;
    const say = k => { if (k && !this.said[k]) { this.said[k] = true; if (ctx.say) ctx.say(k); } };
    let fw = { pose: 'hips', face: 'happy', props: {} };
    if (this.phase === 'ready') {
      if (this.t > 0.3) say('ready');
      if (this.t >= R.ready) { this.phase = 'go'; this.goAt = this.t; say('go'); }
      fw = { pose: 'hips', face: 'happy', props: {} };
    } else if (this.phase === 'go') {
      fw = { pose: 'wave', face: 'happy', props: {}, anim: (Q, Fa, tt) => { Q.shR[0] += 10 * Math.sin(tt * 7); Q.wrR[0] += 18 * Math.sin(tt * 7 + 0.6); } };
      if (u.place && this.t - this.mineAt > 0.4) { this.phase = 'end'; this.endAt = this.t; say(u.place === 1 ? 'won' : 'well'); }
    } else if (this.phase === 'end') {
      const k = (this.t - this.endAt) % 3;
      fw = u.place === 1 ? { pose: k < 1.2 ? 'stretch' : 'wave', face: 'happy', props: {} } : { pose: 'clap', face: 'happy', props: {}, anim: Q => { const s = Math.sin(this.t * 12); Q.shL[0] -= 7 * s; Q.shR[0] += 7 * s; } };
      if (u.place <= 3 && (this.heartT = (this.heartT || 0) - dt) <= 0) { this.heartT = 0.35; if (ctx.hearts) ctx.hearts(this.G.world(u.x, 0.45, u.z)); }
      if (this.t - this.endAt > R.after && !this.ended) { this.ended = true; if (ctx.onEnd) ctx.onEnd(u.place, this.play()); }
    }
    // the bunting in the breeze, the ribbon broken by the winner (swung aside)
    if (this.flags) this.flags.rotation.x = Math.sin(this.t * 1.3) * 0.04;
    if (this.ribbon && this.places > 0) for (const h of this.ribbon) { const s = h.userData.s, a = Math.min(1.25, Math.abs(h.rotation.y) + dt * 2.6); h.rotation.y = s * a; h.rotation.x = s * 0.22 * a / 1.25 + Math.sin(this.t * 5 + s) * 0.03 * a; }
    F.want = fw;
    if (dt > 0) F.update(dt); else F.update(1);
  }
  // her cheering out of 100, on average over her race (the Sunday race's play)
  play() { return this.chT ? Math.round(this.chS / this.chT) : 0; }
  // Skip: the race run on to its end as it was going (no more spurts of hers), her place; the Sunday race: not run (nothing counted)
  skip() {
    if (this.done || this.ended) return;
    if (this.ctx.sun) { this.ended = true; if (this.ctx.onEnd) this.ctx.onEnd('skip'); return; }
    if (this.phase === 'ready') { this.phase = 'go'; this.goAt = this.t; }
    for (let i = 0; i < 900 && !this.hers.place; i++) { this.t += 1 / 30; for (const u of this.runners) this.step(u, 1 / 30); }
    this.mineAt = this.t; this.phase = 'end'; this.endAt = this.t - RACE.after; this.update(0.01);
  }
  place() { return this.hers ? this.hers.place : 0; }
  centre() { return this.G.world(0.1, 0, RACE.z0 + RACE.lane * 1.6); }
  dispose() {
    this.done = true;
    const { plots, allBirds } = this.ctx, i = plots.indexOf(this.plot);
    if (i >= 0) plots.splice(i, 1);
    for (const b of this.plot.birds) { const k = allBirds.indexOf(b); if (k >= 0) allBirds.splice(k, 1); b.root.removeFromParent(); }
    if (this.farmer && this.farmer.shadow) this.farmer.shadow.dispose();
    this.G.group.removeFromParent();
  }
}

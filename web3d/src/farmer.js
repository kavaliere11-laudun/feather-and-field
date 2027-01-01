// The farmer in 3D (farmer.glb / farmer.json, made by stylized/export_farmer.py from the 2D game's own Blender model,
// character/farmer.py): both looks, 'm' (Arthur) and 'f' (Rosie): straw hat, checked shirt with rolled sleeves, denim
// dungarees, wellies. One skinned mesh each, every part rigid on its joint, so the farmer is one draw. Posed here from the
// same joint angles as the 2D game's sprites (farmer.py's POSES, in degrees), eased from one to the next; the face moves:
// eyelids (open, half shut, shut, blinking, slanted when cross or worried), eyes that look about, brows that rise and slant,
// one mouth shape at a time (smile, grin, talk, shout, worried, frown), cheeks that blush. The torch and the feed pail come
// out when wanted. The checked shirt is drawn per pixel (as the Blender material: bands both ways, darker where they cross).
import * as THREE from 'three';
import { register, tr, urlLang } from './lang.js';

let MODELS = {}, INFO = null;
export function initFarmer(gltf, json) {
  MODELS = {}; INFO = json;
  for (const child of gltf.scene.children) {
    let mesh = null; child.traverse(c => { if (c.isMesh && !mesh) mesh = c; });
    if (mesh) MODELS[child.name.replace('farmer_', '')] = mesh.geometry;
  }
  if (MODELS.f) noFringe(MODELS.f, INFO.joints.f);
  for (const k of ['m', 'f']) if (MODELS[k]) softBoots(MODELS[k], INFO.joints[k]);
}
// Rosie's fringe gone (7 Nov 2026, Audrey, of the fringe swept across her forehead under her new hair, hairCap: "Can we
// remove that bold part please"): the triangles of her hair, on her head, over the forehead (above her brows, from
// above her right eye to just past the middle, as seen from the front: up 25 degrees and more from the head's middle,
// between 70 degrees to her right and 30 to her left) folded away to nothing; the locks by her temples and the rest kept
function noFringe(g, joints) {
  const P = g.attributes.position, C = g.attributes.color, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight, I = g.index && g.index.array;
  const hc = joints.findIndex(j => j.name === 'headc'); if (!I || hc < 0 || !C || !SI) return;
  const c = new THREE.Vector3().fromArray(joints.find(j => j.name === 'head').pos).add(new THREE.Vector3().fromArray(joints[hc].pos));
  for (let a = joints.find(j => j.name === 'head').parent; a; ) { const j = joints.find(q => q.name === a); c.add(new THREE.Vector3().fromArray(j.pos)); a = j.parent; }
  const main = i => { let best = -1, bw = -1; for (let k = 0; k < 4; k++) { const w = SW.getComponent(i, k); if (w > bw) { bw = w; best = SI.getComponent(i, k); } } return best; };
  const hair = i => C.getX(i) < 0.05 && C.getY(i) < 0.03 && main(i) === hc;
  let n = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], d = I[t + 2]; if (!(hair(a) && hair(b) && hair(d))) continue;
    const x = (P.getX(a) + P.getX(b) + P.getX(d)) / 3 - c.x, y = (P.getY(a) + P.getY(b) + P.getY(d)) / 3 - c.y, z = (P.getZ(a) + P.getZ(b) + P.getZ(d)) / 3 - c.z;
    const az = Math.atan2(x, z) / DEG, el = Math.asin(y / Math.hypot(x, y, z)) / DEG;
    if (el >= 25 && az > -70 && az < 30) { I[t + 1] = a; I[t + 2] = a; n++; }
  }
  g.index.needsUpdate = true; g.userData.noFringe = n;
}
// four fingers and a thumb (1 Jan 2027, Audrey: "the hand of the farmer… it seems that he has 3 fingers"): the model's hand is a
// soft mitten for three fingers, one finger and a thumb. As it loads, the mitten goes and a middle, a ring and a little finger
// take its place on the same joint (so every pose and everything he holds stays), each a little curved and its own length
// (the first finger and the thumb made again the same way, to match, and the palm a little squarer where the fingers leave it)
// Each has two joints (1 Jan 2027, Audrey: "Make sure the fingers move the right way they are quite static"): one where it leaves
// the palm, one along it (idx2, mid2…), added to the model's own joints as it loads; FarmerRig.hand bends them
const FINGERS = [['idx', null, 0.0375, 0.0091, 0.004], ['mid', [0, -0.063, 0.0028], 0.0375, 0.009, 0.002], ['ring', [0, -0.064, -0.0132], 0.0345, 0.0087, 0.002], ['lit', [0, -0.056, -0.0278], 0.0325, 0.0078, 0.003], ['thumb', null, 0.0335, 0.0096, 0.006]];      // [name, where on the hand (null: the model's own joint), length, thickness, its root's depth in the palm]
const BEND_AT = 0.44;      // (how far along a finger its second joint is)
function fiveFingers(g, joints) {
  const A = g.attributes, SI = A.skinIndex, I = g.index; if (!SI || !I || g.userData.fingers) return;
  const at = n => joints.findIndex(j => j.name === n), mat = n => { const j = joints[at(n)], m = new THREE.Matrix4().compose(new THREE.Vector3(...j.pos), new THREE.Quaternion(...j.quat), new THREE.Vector3(...(j.scale || [1, 1, 1]))); return j.parent ? mat(j.parent).multiply(m) : m; };
  const pos = [], nor = [], src = [], skin = [], tri = [], gone = new Set(), n0 = SI.count, R = 10;
  for (const side of ['L', 'R']) {
    const h = at('hand' + side), kn = at('knuckle' + side), s = side === 'L' ? 1 : -1; if (h < 0 || kn < 0) continue;
    const Mh = mat('hand' + side), Mi = Mh.clone().invert(), P = A.position, v = new THREE.Vector3(); let v0 = -1;
    for (let i = 0; i < n0; i++) { const q = SI.getX(i);
      if (q === h) { v.fromBufferAttribute(P, i).applyMatrix4(Mi); v.z *= 1 + 0.36 * Math.max(0, Math.min(1, (-0.02 - v.y) / 0.04)); v.applyMatrix4(Mh); P.setXYZ(i, v.x, v.y, v.z); }
      else if (q === kn || q === at('idx' + side) || q === at('thumb' + side)) { gone.add(i); if (v0 < 0) v0 = i; } }
    if (v0 < 0) continue;
    for (const [name, where, len, rad, deep] of FINGERS) {
      if (at(name + side) < 0) joints.push({ name: name + side, parent: 'hand' + side, pos: where, quat: [0, 0, 0, 1], scale: [1, 1, 1] });
      if (at(name + '2' + side) < 0) joints.push({ name: name + '2' + side, parent: name + side, pos: [0, deep - len * BEND_AT, 0], quat: [0, 0, 0, 1], scale: [1, 1, 1] });
      const b1 = at(name + side), b2 = at(name + '2' + side), M = mat(name + side), Nm = new THREE.Matrix3().getNormalMatrix(M), base = n0 + src.length;
      // (rings along it, closer together where it bends, a round tip, a round root hidden in the palm)
      const ring = (a, rr, ny) => { const c = Math.sqrt(1 - ny * ny), u = Math.max(0, Math.min(1, (a - BEND_AT + 0.17) / 0.34)), w = u * u * (3 - 2 * u);
        for (let i = 0; i < R; i++) { const q = i / R * Math.PI * 2, x = Math.cos(q) * c, z = Math.sin(q) * c;
          v.set(x * rr, deep - a * len - ny * rr, z * rr).applyMatrix4(M); pos.push(v.x, v.y, v.z); v.set(x, -ny, z).applyMatrix3(Nm).normalize(); nor.push(v.x, v.y, v.z); src.push(v0); skin.push([b1, b2, w]); } };
      const L = [[0, 1, -0.99999], [0, 1, -0.6]]; for (const a of [0, 0.2, 0.3, 0.38, 0.44, 0.5, 0.58, 0.7, 0.86, 1]) L.push([a, 1 - 0.1 * a + 0.05 * Math.sin(Math.PI * Math.min(1, a * 1.6)), 0]); for (const ny of [0.5, 0.85, 0.99999]) L.push([1, 0.9, ny]);
      for (const [a, k2, ny] of L) ring(a, rad * k2, ny);
      for (let j = 0; j < L.length - 1; j++) for (let i = 0; i < R; i++) { const a = base + j * R + i, b = base + j * R + (i + 1) % R, c = a + R, d = b + R; tri.push(a, b, c, b, d, c); }
    }
  }
  if (!src.length) return;
  // (which way round the triangles go: as their normals say)
  const t0 = tri.slice(R * 6 * 3, R * 6 * 3 + 3).map(i => (i - n0) * 3), V = o => new THREE.Vector3(pos[o], pos[o + 1], pos[o + 2]), fl = V(t0[1]).sub(V(t0[0])).cross(V(t0[2]).sub(V(t0[0]))).dot(new THREE.Vector3(nor[t0[0]], nor[t0[0] + 1], nor[t0[0] + 2])) < 0;
  if (fl) for (let i = 0; i < tri.length; i += 3) { const q = tri[i]; tri[i] = tri[i + 1]; tri[i + 1] = q; }
  for (const [name, a] of Object.entries(A)) {
    const N = a.itemSize, arr = new a.array.constructor((n0 + src.length) * N), get = a.isInterleavedBufferAttribute ? (i, c) => a.data.array[i * a.data.stride + a.offset + c] : (i, c) => a.array[i * N + c];
    for (let i = 0; i < n0 + src.length; i++) for (let c = 0; c < N; c++) arr[i * N + c] = i < n0 ? get(i, c) : name === 'position' ? pos[(i - n0) * 3 + c] : name === 'normal' ? nor[(i - n0) * 3 + c] : name === 'skinIndex' ? (c < 2 ? skin[i - n0][c] : 0) : name === 'skinWeight' ? 0 : get(src[i - n0], c);
    const b = new THREE.BufferAttribute(arr, N, a.normalized); if (a.gpuType) b.gpuType = a.gpuType; if (name === 'skinWeight') for (let i = n0; i < n0 + src.length; i++) { const w = Math.round(skin[i - n0][2] * 255) / 255; b.setX(i, 1 - w); b.setY(i, w); }      // (kept in bytes: the two must make exactly one, or that ring's pulled out of place)
    g.setAttribute(name, b);
  }
  const keep = []; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i), b = I.getX(i + 1), c = I.getX(i + 2); if (!(gone.has(a) && gone.has(b) && gone.has(c))) keep.push(a, b, c); }
  g.setIndex(keep.concat(tri)); g.userData.fingers = src.length;
}
// the boots' tops go with the legs (1 Jan 2027, Audrey, of the friends video: "something a bit weird with the legs of the farmer
// and the boots it sort of clips"): each boot was one stiff piece on the foot, so crouching, the leg came out through its front.
// Now it bends at the ankle as a rubber boot does: the foot on the ground, its top on the shin. Standing, nothing changes
function softBoots(g, joints) {
  fiveFingers(g, joints);
  const P = g.attributes.position, SI = g.attributes.skinIndex, SW = g.attributes.skinWeight; if (!P || !SI || !SW || g.userData.softBoots) return;
  const at = n => joints.findIndex(j => j.name === n), yOf = n => { let y = 0; for (let j = joints[at(n)]; j; j = j.parent && joints[at(j.parent)]) y += j.pos[1]; return y; };
  let n = 0;
  for (const s of ['L', 'R']) {
    const a = at('ankle' + s), k = at('knee' + s); if (a < 0 || k < 0) continue; const y0 = yOf('ankle' + s);
    for (let i = 0; i < P.count; i++) { if (SI.getX(i) !== a || SW.getX(i) < 0.99) continue; const u = Math.max(0, Math.min(1, (P.getY(i) - y0 - 0.005) / 0.075)); if (!u) continue;
      const w = Math.round(u * u * (3 - 2 * u) * 255) / 255; SI.setY(i, k); SW.setX(i, 1 - w); SW.setY(i, w); n++; }
  }
  SI.needsUpdate = SW.needsUpdate = true; g.userData.softBoots = n;
}
// another look made the same way, in its own file (the show judge: judge.glb + judge.json, look 'j'), added after
// initFarmer; it then makes a FarmerRig or a Farmer like Arthur and Rosie, with the same poses and faces
export function addLook(gltf, json) {
  for (const child of gltf.scene.children) {
    let mesh = null; child.traverse(c => { if (c.isMesh && !mesh) mesh = c; });
    if (mesh) { const k = child.name.replace('farmer_', ''); MODELS[k] = mesh.geometry; if (json.joints && json.joints[k]) softBoots(mesh.geometry, json.joints[k]); }
  }
  for (const k of ['joints', 'info', 'plaid', 'colours', 'stats']) INFO[k] = Object.assign(INFO[k] || {}, json[k]);
}
export const hasLook = (look) => !!MODELS[look];

// ------------------------------------------------------------------ the outfits the player can buy (the 2D game's six: Classic is the
// farmer as made, then these five), for Arthur and Rosie (the judge keeps his tweeds). outfit_<id>.glb + outfit_<id>.json
// (export_farmer.py ... outfits) hold only what an outfit changes: its hat, and the show rosette or the rodeo neckerchief,
// on the farmers' own bones; the shirt's colours (a check, plain or a knit); Rosie's plait ribbon's colour where it
// matches the hat band. Loaded only when worn: await loadOutfit(id, loadGLB, loadJSON), then farmer.wear(id) (a Farmer or
// a FarmerRig), farmer.wear(null) for Classic again.
export const OUTFIT_IDS = ['market', 'garden', 'winter', 'rodeo', 'show'];
const OUTFITS = {}, LOADING = {}, DRESSED = {};
// how each hat sits in 3D: pushed back on the head (degrees, from how it's made) and moved up and back (m), so the face
// shows from the game's view above, as the straw hat (Classic)
// (the flat cap and the top hat less than the rest: the cap's back would dip into Rosie's hair, the top hat stands up)
const HAT_SIT = {
  classic: { tilt: -20, up: 0.01, back: -0.02 }, garden: { tilt: -20, up: 0.01, back: -0.02 }, rodeo: { tilt: -20, up: 0.01, back: -0.02 },
  market: { tilt: -11, up: 0.012, back: -0.012 }, winter: { tilt: -18, up: 0.01, back: -0.018 }, show: { tilt: -12, up: 0.008, back: -0.015 },
};
export function loadOutfit(id, loadGLB, loadJSON) {
  if (!OUTFIT_IDS.includes(id)) return Promise.reject(new Error('no outfit ' + id));
  if (!LOADING[id]) {
    LOADING[id] = Promise.all([loadGLB('outfit_' + id + '.glb'), loadJSON('outfit_' + id + '.json')]).then(([g, json]) => {
      const geo = {};
      for (const child of g.scene.children) { let mesh = null; child.traverse(c => { if (c.isMesh && !mesh) mesh = c; }); if (mesh) geo[child.name] = mesh.geometry; }
      OUTFITS[id] = { json, geo: { m: json.meshes.m.map(n => geo[n]), f: json.meshes.f.map(n => geo[n]) } };          // (each look's parts: a list)
      return OUTFITS[id];
    });
    LOADING[id].catch(() => { delete LOADING[id]; });          // (a failed load can be tried again)
  }
  return LOADING[id];
}
export const outfitLoaded = (id) => !!OUTFITS[id];
// a look in an outfit: the farmer's own mesh with the parts on the outfit's hidden bones left out (the straw hat), the
// outfit's parts added, Rosie's ribbon recoloured; made once for each look and outfit, shared by every farmer wearing it
function dressed(look, id) {
  const key = look + ':' + id;
  if (DRESSED[key]) return DRESSED[key];
  const base = MODELS[look], O = OUTFITS[id], adds = O.geo[look], names = INFO.joints[look].map(j => j.name);
  const g = new THREE.BufferGeometry(), nb = base.attributes.position.count, na = adds.reduce((n, a) => n + a.attributes.position.count, 0);
  for (const name in base.attributes) {
    const a = base.attributes[name], arr = new a.array.constructor((nb + na) * a.itemSize);
    let at = 0;
    for (const src of [base, ...adds]) { arr.set(src.attributes[name].array, at); at += src.attributes[name].array.length; }
    g.setAttribute(name, new THREE.BufferAttribute(arr, a.itemSize, a.normalized));
  }
  const si = g.attributes.skinIndex.array, col = g.attributes.color.array;
  const rb = O.json.ribbon && O.json.ribbon[look];
  if (rb) {
    const j = names.indexOf(rb.joint);
    for (let v = 0; v < nb; v++) if (si[v * 4] === j && col[v * 4] === rb.from[0] && col[v * 4 + 1] === rb.from[1] && col[v * 4 + 2] === rb.from[2]) { col[v * 4] = rb.to[0]; col[v * 4 + 1] = rb.to[1]; col[v * 4 + 2] = rb.to[2]; }
  }
  const hide = new Set(O.json.hide.map(n => names.indexOf(n))), bi = base.index.array;
  const keep = [];
  for (let t = 0; t < bi.length; t += 3) if (!hide.has(si[bi[t] * 4])) keep.push(bi[t], bi[t + 1], bi[t + 2]);
  const idx = new (nb + na > 65535 ? Uint32Array : Uint16Array)(keep.length + adds.reduce((n, a) => n + a.index.count, 0));
  idx.set(keep);
  let at = keep.length, off = nb;
  for (const a of adds) { const ai = a.index.array; for (let i = 0; i < ai.length; i++) idx[at + i] = ai[i] + off; at += ai.length; off += a.attributes.position.count; }
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  if (!base.boundingSphere) base.computeBoundingSphere();
  g.boundingSphere = base.boundingSphere.clone(); g.boundingSphere.radius += 0.15;
  g.userData.outfit = id; g.userData.baseCount = nb;          // (the farmer's own vertices first, then the outfit's)
  return (DRESSED[key] = g);
}
const LANG = urlLang();                 // (the test page's language: ?lang=; the game names its farmer itself)
export const FARMER_NAME = register('name', { m: ['Arthur', 'Arthur'], f: ['Rosie', 'Rose'], j: ['The judge', 'Le juge'], p: ['Mrs Potts', 'Mme Potts'] });
const DEG = Math.PI / 180;
const ease = (a, b, k) => a + (b - a) * k;

// ------------------------------------------------------------------ poses: farmer.py's POSES (degrees). shoulders (out to the side,
// - raise forwards, twist); elbow: bend forwards (negative); hips: (out, - leg forwards); knee: bend back (positive); chest and
// head: (roll, pitch forwards +, yaw); root_z: the hips lowered (m)
export const POSES = {
  stand: {},
  turn: { shL: [6, 0, 0], shR: [-6, 0, 0], elL: -8, elR: -8, hand: ['relax', 'relax'] },
  wave: { shL: [14, -4, 0], elL: -14, shR: [-128, -18, 0], elR: -28, wrR: [0, 0, 0], hand: ['relax', 'open'], chest: [-3, 0, 0], head: [-6, -2, 0] },
  telloff: { chest: [0, 10, 0], head: [0, 4, 0], shR: [-58, -28, 0], elR: [-108, 0, 0], wrR: [0, 0, 0], shL: [38, 18, 0], elL: [-70, -20, 0], hand: ['fist', 'point'], hipL: [0, -8, 0], hipR: [0, 10, 0], kneeR: 10 },
  worried: { head: [8, -4, 12], chest: [4, 4, 0], shL: [18, -55, 0], elL: -125, shR: [-18, -55, 0], elR: -125, hand: ['relax', 'relax'], wrL: [0, -20, 0], wrR: [0, -20, 0] },
  panic: { chest: [0, 18, -6], head: [0, -6, -4], shR: [-10, -75, 0], elR: -15, shL: [8, 40, 0], elL: -50, hand: ['fist', 'hold'], hipL: [0, -32, 0], kneeL: 14, hipR: [0, 26, 0], kneeR: 34, root_z: -0.01 },
  cuddle: { head: [-6, 10, 0], chest: [0, -4, 0], shL: [6, -50, 0], elL: [-45, -72, 0], shR: [-6, -50, 0], elR: [45, -72, 0], hand: ['relax', 'relax'], wrL: [0, 0, -20], wrR: [0, 0, 20] },
  pet: { root_z: -0.285, hipL: [10, -100, 0], hipR: [-10, -100, 0], kneeL: 150, kneeR: 150, ankleL: -50, ankleR: -50, chest: [0, 10, 0], head: [0, -4, 0], shR: [-10, -78, 0], elR: -14, wrR: [0, 6, 0], shL: [14, -30, 0], elL: -60, hand: ['relax', 'open'] },
  // (3D only) the peacock stroked (31 Oct, Audrey: "the farmer doesn't touch the peacock"): his back is higher than a hen's, so
  // a half crouch, the right hand out on it
  crouch: { root_z: -0.285, hipL: [10, -100, 0], hipR: [-10, -100, 0], kneeL: 150, kneeR: 150, ankleL: -50, ankleR: -50, chest: [0, 8, 0], head: [0, -2, 0], shR: [6, -42, 24], elR: [0, -62, 0], shL: [-6, -42, -24], elL: [0, -62, 0], hand: ['relax', 'relax'] },      // (28 Dec 2026: watching the geese eat by him, not reaching for a cuddle)
  offer: { root_z: -0.285, hipL: [10, -100, 0], hipR: [-10, -100, 0], kneeL: 150, kneeR: 150, ankleL: -50, ankleR: -50, chest: [0, 18, 0], head: [0, -8, 0], shR: [-6, -52, 0], elR: -10, wrR: [0, 0, 0], shL: [-6, -38, -24], elL: [0, -66, 0], hand: ['relax', 'open'] },      // (corn held out on his palm)
  hugGoose: { root_z: -0.22, hipL: [10, -84, 0], hipR: [-10, -84, 0], kneeL: 120, kneeR: 120, ankleL: -38, ankleR: -38, chest: [0, 10, 0], head: [0, 6, 8], shL: [6, -64, 0], elL: [-40, -34, 0], shR: [-6, -58, 0], elR: [40, -34, 0], wrL: [0, 0, -10], wrR: [0, 0, 10], hand: ['relax', 'relax'] },      // (29 Dec 2026, Audrey, of the geese at three hearts: a hug, both arms round her neck)
  petTall: { root_z: -0.22, hipL: [10, -84, 0], hipR: [-10, -84, 0], kneeL: 120, kneeR: 120, ankleL: -38, ankleR: -38, chest: [0, 10, 0], head: [0, -4, 0], shR: [-10, -78, 0], elR: -14, wrR: [0, 6, 0], shL: [14, -30, 0], elL: -60, hand: ['relax', 'open'] },
  // (3D only) worms from a hen (farmlife.js, Audrey's idea): crouched in front of her, his right hand held out low, palm up,
  // for her to drop them in; then up, his hand closed round them, to the pocket on his bib
  cup: { root_z: -0.285, hipL: [10, -100, 0], hipR: [-10, -100, 0], kneeL: 150, kneeR: 150, ankleL: -50, ankleR: -50, chest: [0, 14, 0], head: [0, -10, 0],
    shR: [-10, -40, 0], elR: [26, -30, 0], wrR: [0, 0, 20], shL: [14, -30, 0], elL: -60, hand: ['relax', 'cup'] },
  pocket: { chest: [0, 4, 0], head: [0, 6, 0], shR: [15, -15, 20], elR: [0, -100, 0], wrR: [0, 10, 0], shL: [6, 0, 0], elL: -10, hand: ['relax', 'fist'] },
  cupL: { root_z: -0.285, hipL: [10, -100, 0], hipR: [-10, -100, 0], kneeL: 150, kneeR: 150, ankleL: -50, ankleR: -50, chest: [0, 14, 0], head: [0, -10, 0],
    shL: [10, -40, 0], elL: [-26, -30, 0], wrL: [0, 0, -20], shR: [-14, -30, 0], elR: -60, hand: ['cup', 'relax'] },      // (the same with the left hand, when she's on his left)
  pocketL: { chest: [0, 4, 0], head: [0, 6, 0], shL: [-15, -15, -20], elL: [0, -100, 0], wrL: [0, 10, 0], shR: [-6, 0, 0], elR: -10, hand: ['fist', 'relax'] },
  feed: { chest: [0, 4, 12], head: [0, 8, 14], shR: [-62, -40, 0], elR: -25, shL: [10, -12, 0], elL: -20, hand: ['hold', 'hold'] },      // (3D: the left hand round the pail's handle)
  // (3D only) hands on hips, looking at the hens; the torch held out in front; a big stretch in the morning
  hips: { shL: [38, 18, 0], elL: [-70, -20, 0], shR: [-38, 18, 0], elR: [70, -20, 0], hand: ['fist', 'fist'], chest: [0, -3, 0] },
  torch: { shR: [-12, 14, 0], elR: -62, wrR: [0, 0, 0], hand: ['relax', 'hold'] },      // (31 Dec 2026, Audrey: "how he holds the torch is not natural and has clipping": held low, level, pointing where he goes (holdTorch), not up like a cup with its handle through his wrist)
  stretch: { shL: [30, -150, 0], elL: -10, shR: [-30, -150, 0], elR: -10, chest: [0, -8, 0], head: [0, -12, 0], hand: ['open', 'open'] },
  carry: { shL: [14, 2, 0], elL: -6, shR: [-6, 0, 0], elR: -8, hand: ['hold', 'relax'] },          // (3D only) the pail carried, hanging by his side (7 Nov 2026: it had been held out in front)
  // (3D only) a proper cuddle: crouched with both arms reaching down and forward to scoop a hen up; then standing with her
  // held against his chest, the left arm under her, the right hand on her back (farmlife.js: stroking, a gentle sway)
  scoop: { root_z: -0.27, hipL: [10, -96, 0], hipR: [-10, -96, 0], kneeL: 142, kneeR: 142, ankleL: -46, ankleR: -46, chest: [0, 24, 0], head: [0, -2, 0],
    shL: [10, -66, 0], elL: [-15, -22, 0], shR: [-10, -66, 0], elR: [15, -22, 0], hand: ['hold', 'hold'], wrL: [0, 10, 0], wrR: [0, 10, 0] },
  hold: { head: [-8, 14, 0], chest: [0, -5, 0], shL: [10, -42, 0], elL: [-55, -80, 0], wrL: [0, 0, -15], shR: [-4, -68, 0], elR: [40, -58, 0], wrR: [0, 18, 10], hand: ['relax', 'open'] },
  // (3D only) the show judge (showground.js; any look can take them): leaning in to peer into a show coop, hands clasped
  // behind his back; writing on his clipboard (held flat on his left forearm, the pencil in the right hand: props clipboard
  // and pencil); reaching out to pin a rosette on a coop's front (the rosette in his right hand: ShowGround.hold); clapping
  // the winners; his clipboard held up against his chest as he walks from coop to coop (props clipboard)
  judge_look: { chest: [0, 30, 0], head: [0, -22, 0], hipL: [0, -10, 0], hipR: [0, -10, 0], kneeL: 14, kneeR: 14, root_z: -0.015, shL: [16, 40, -70], elL: [0, -75, 0], shR: [-16, 40, 70], elR: [0, -75, 0], hand: ['relax', 'relax'] },
  judge_write: { head: [0, 14, 0], chest: [0, 6, 0], shL: [0, -15, -40], elL: [0, -100, 0], wrL: [0, 0, 90], shR: [-8, -35, 30], elR: [0, -90, 0], wrR: [0, 30, 0], hand: ['hold', 'hold'] },
  judge_pin: { chest: [0, 10, 0], head: [0, 4, 0], shR: [-6, -82, 0], elR: -10, wrR: [0, -8, 0], shL: [10, -4, 0], elL: -14, hand: ['relax', 'hold'], hipR: [0, -14, 0], kneeR: 8 },
  // (3D only) playing chase with the geese (2 Dec 2026): both arms out in front, hands open, leaning in after them
  grab: { chest: [0, 12, 0], head: [0, -10, 0], shL: [12, -78, 0], elL: -18, shR: [-12, -78, 0], elR: -18, wrL: [0, 10, 0], wrR: [0, 10, 0], hand: ['open', 'open'] },
  clap: { head: [0, -8, 0], chest: [0, -3, 0], shL: [-8, -44, -22], elL: [0, -80, 0], wrL: [20, 0, 0], shR: [8, -44, 22], elR: [0, -80, 0], wrR: [-20, 0, 0], hand: ['open', 'open'] },      // (1 Jan 2027: the palms meet, no longer through each other)
  judge_carry: { shL: [0, -15, -40], elL: [0, -100, 0], wrL: [-90, 0, 90], hand: ['hold', 'relax'] },
  // (3D only) a villager's basket over her left forearm, the elbow bent, the hand relaxed (farmer.py's 'basket'; Mrs Potts)
  basket: { shL: [16, -12, 0], elL: -92, wrL: [0, 0, 0], hand: ['relax', 'relax'] },
  basketWave: { shL: [16, -12, 0], elL: -92, wrL: [0, 0, 0], shR: [-128, -18, 0], elR: -28, wrR: [0, 0, 0], hand: ['relax', 'open'], chest: [-3, 0, 0], head: [-6, -2, 0] },      // (and a wave with the other hand)
  // (3D only) fishing (release 5): the rod held up and out in the right hand, the left by its reel; drawn back over the
  // shoulder to cast; leaning back reeling in, the left hand winding; a fish held out in both hands (cradled on the palms) to
  // look at; hooray, a new fish: held out on the left palm, the right fist punching the air; crouched at the edge, letting
  // one go; reaching with the left hand for the fish on the line; crouched to lay the rod down or pick it up (or a fish into
  // the bucket)
  rod: { shR: [-12, -50, 0], elR: -40, wrR: [0, 0, 0], shL: [16, -40, 0], elL: [-35, -58, 0], hand: ['hold', 'fist'] },
  cast: { shR: [-16, -150, 0], elR: -48, wrR: [0, 24, 0], shL: [12, -22, 0], elL: -40, chest: [0, -7, 0], hand: ['relax', 'fist'] },
  reel: { shR: [-12, -44, 0], elR: -46, wrR: [0, 8, 0], shL: [18, -46, 0], elL: [-42, -62, 0], chest: [0, -9, 0], hipL: [0, -14, 0], kneeL: 8, hand: ['hold', 'fist'] },
  showfish: { shL: [10, -70, 0], elL: [-26, -40, 0], shR: [-10, -70, 0], elR: [26, -40, 0], hand: ['open', 'open'], wrL: [0, 0, -20], wrR: [0, 0, 20], head: [0, 12, 0] },
  trophy: { shL: [8, -66, 0], elL: [-22, -46, 0], shR: [-34, -150, 0], elR: -26, hand: ['hold', 'fist'], chest: [0, -4, 0], head: [-6, -8, 0] },
  take: { shR: [-12, -58, 0], elR: -42, wrR: [0, 0, 0], shL: [12, -78, 0], elL: [-16, -24, 0], hand: ['hold', 'fist'] },
  kneel: { root_z: -0.22, hipL: [10, -84, 0], hipR: [-10, -84, 0], kneeL: 120, kneeR: 120, ankleL: -38, ankleR: -38, chest: [0, 24, 0], head: [0, 2, 0],
    shR: [-24, -34, 0], elR: -14, wrR: [0, 14, 0], shL: [12, -46, 0], elL: [-28, -52, 0], hand: ['hold', 'hold'] },
  // (3D only) playing the fiddle at the bandstand (5 Dec 2026): the fiddle under his chin, his left hand at its neck, the
  // right drawing the bow (fiddleIn: the bow's frog near the strings; fiddleOut: drawn out to the tip; farmlife.js goes
  // between them), his head tipped onto it
  fiddle: { head: [-10, 12, 8], chest: [0, -2, 0], shL: [-6, -100, 4], elL: [7, -20, 0], wrL: [0, 0, 0], shR: [11, -80, 16], elR: [22, -63, 0], wrR: [0, 0, 0], hand: ['hold', 'hold'] },
  // (the village band, 5 Dec 2026: Old Tom's tuba held in front of him, Lily's cornet to her lips, Marco's drum on his belly,
  // his left hand on its rim, the beater up and swung in: drum, drumHit)
  tuba: { head: [0, -4, 0], chest: [0, -4, 0], shL: [-38, -27, 9], elL: [0, -21, 0], wrL: [0, 0, 0], shR: [15, -46, -18], elR: [0, -18, 0], wrR: [0, 0, 0], hand: ['hold', 'hold'] },
  cornet: { head: [0, 6, 0], chest: [0, -3, 0], shL: [-21, -89, -10], elL: [0, -37, 0], wrL: [0, 0, 0], shR: [33, -114, -8], elR: [0, -20, 0], wrR: [0, 0, 0], hand: ['hold', 'hold'] },
  drum: { head: [0, 4, 0], chest: [0, -2, 0], shL: [-24, -29, 8], elL: [0, -34, 0], wrL: [0, 0, 0], shR: [85, -11, -18], elR: [0, -62, 0], wrR: [-94, 0, -39], hand: ['hold', 'hold'] },
  drumHit: { head: [0, 4, 0], chest: [0, -2, 0], shL: [-24, -29, 8], elL: [0, -34, 0], wrL: [0, 0, 0], shR: [29, 9, 11], elR: [0, -32, 0], wrR: [-38, 0, -15], hand: ['hold', 'hold'] },
  fiddleOut: { head: [-10, 12, 8], chest: [0, -2, 0], shL: [-6, -100, 4], elL: [7, -20, 0], wrL: [0, 0, 0], shR: [-19, -78, 0], elR: [10, -32, 0], wrR: [0, 0, 0], hand: ['hold', 'hold'] },
  release: { root_z: -0.27, hipL: [10, -96, 0], hipR: [-10, -96, 0], kneeL: 142, kneeR: 142, ankleL: -46, ankleR: -46, chest: [0, 30, 0], head: [0, 4, 0],
    shL: [10, -70, 0], elL: [-15, -18, 0], shR: [-10, -70, 0], elR: [15, -18, 0], hand: ['hold', 'hold'] },
};
// faces (farmer.py's FACE): the upper and lower lids' edges (-1..1 of the eye's height), the lids slanted (degrees), where the
// eyes look, the brows' slant (+ worried, - cross) and height, the mouth, the blush
export const FACES = {
  neutral: { up: 0.75, lo: -0.8, look: [0, 0], brow: 0, browH: 0.2, mouth: 'smile', blush: 0.35 },
  happy: { up: 0.95, lo: -0.4, look: [0, 0.05], brow: -0.05, browH: 0.5, mouth: 'grin', blush: 0.6 },
  stern: { up: 0.55, lo: -0.62, tilt: 18, brow: -0.75, browH: -0.1, mouth: 'talk', blush: 0.3 },
  worried: { up: 0.82, lo: -0.75, tilt: -14, look: [-0.55, 0], brow: 0.75, browH: 0.35, mouth: 'wavy', blush: 0.2 },
  panic: { up: 1.0, lo: -1.0, brow: 0.6, browH: 0.95, mouth: 'o', blush: 0 },
  cuddle: { up: -0.2, lo: -0.25, brow: 0.1, browH: 0.45, mouth: 'smile', blush: 1.0 },
  feeding: { up: 0.9, lo: -0.45, look: [0.35, -0.2], brow: 0, browH: 0.4, mouth: 'grin', blush: 0.5 },
  // (3D only) the judge weighing a bird up: eyes narrowed, brows down a little, lips pressed
  peer: { up: 0.5, lo: -0.55, look: [0, -0.15], brow: -0.3, browH: 0.05, mouth: 'smile', blush: 0.3 },
};
const HANDS = { relax: [25, 18, 20, 4], open: [5, 0, 20, 14], cup: [28, 22, 26, 8], point: [95, 0, 20, 4], fist: [105, 110, 40, 4], hold: [85, 85, 40, 4] };      // knuckles, index, thumb, spread
const MOUTHS = ['smile', 'grin', 'talk', 'o', 'wavy', 'frown'];

// what the fingers do as he moves (degrees on top of a pose's hand, one after another: first, middle, ring, little, thumb):
// beckoning her over, stroking, grabbing at the air, a flutter in a wave, tickling corn in the palm
const NO_FING = [0, 0, 0, 0, 0], up01 = a => 0.5 - 0.5 * Math.cos(a);
const DOES = {
  beckon: (t, i) => i === 4 ? 6 * up01(t * 6.5) : 62 * up01(t * 6.5 - i * 0.42), stroke: (t, i) => i === 4 ? 0 : 10 + 15 * Math.sin(t * 4.2 - i * 0.55), grasp: (t, i) => i === 4 ? 14 * up01(t * 7) : 48 * up01(t * 7 - i * 0.28),
  flutter: (t, i) => i === 4 ? 0 : 13 * Math.sin(t * 9 - i * 0.7), tickle: (t, i) => i === 4 ? 10 * Math.sin(t * 5) : 8 * Math.sin(t * 5 - i * 0.8), drum: (t, i) => i === 4 ? 0 : 26 * Math.pow(Math.max(0, Math.sin(t * 7 - i * 0.75)), 2), none: () => 0,
};
const FING = { pet: { R: 'stroke' }, petTall: { R: 'stroke' }, hold: { R: 'stroke' }, grab: { L: 'grasp', R: 'grasp' }, wave: { R: 'flutter' }, basketWave: { R: 'flutter' }, cup: { R: 'tickle' }, cupL: { L: 'tickle' } };
// a whole pose from one of POSES (every joint given; the elbows' and knees' single angles as farmer.py reads them; the ankles
// follow the legs unless given)
export function fullPose(p = {}) {
  const v3 = (v, d) => v === undefined ? d.slice() : typeof v === 'number' ? [0, v, 0] : v.slice();
  const o = {
    shL: v3(p.shL, [6, 0, 0]), shR: v3(p.shR, [-6, 0, 0]), elL: v3(p.elL, [0, -6, 0]), elR: v3(p.elR, [0, -6, 0]),
    wrL: v3(p.wrL, [0, 0, 0]), wrR: v3(p.wrR, [0, 0, 0]), hipL: v3(p.hipL, [0, 0, 0]), hipR: v3(p.hipR, [0, 0, 0]),
    kneeL: p.kneeL || 0, kneeR: p.kneeR || 0, chest: v3(p.chest, [0, 0, 0]), head: v3(p.head, [0, 0, 0]), rootZ: p.root_z || 0,
    handL: HANDS[(p.hand || ['relax', 'relax'])[0]].slice(), handR: HANDS[(p.hand || ['relax', 'relax'])[1]].slice(),
  };
  o.ankleL = p.ankleL !== undefined ? p.ankleL : -o.kneeL - o.hipL[1] * 0.6;
  o.ankleR = p.ankleR !== undefined ? p.ankleR : -o.kneeR - o.hipR[1] * 0.6;
  return o;
}
// the pose eased towards the one wanted like a weight on a spring, critically damped (7 Nov 2026, the farmer's moves, second
// pass: each change of pose had started at full speed, a jerk at the start of every crouch, reach and getting up; now
// each one starts gently, speeds up and settles). w: how quick (per second); v: how fast each angle's changing now (kept
// up while walking too, lerpPoseV, so nothing jumps between the two)
function springPose(a, v, b, dt, w) {
  const den = 1 + 2 * w * dt + w * w * dt * dt, k = w * w * dt;
  for (const key in b) {
    if (Array.isArray(b[key])) for (let i = 0; i < b[key].length; i++) { const u = (v[key][i] + k * (b[key][i] - a[key][i])) / den; v[key][i] = u; a[key][i] += u * dt; }
    else { const u = (v[key] + k * (b[key] - a[key])) / den; v[key] = u; a[key] += u * dt; }
  }
}
function lerpPoseV(a, v, b, k, dt) {
  for (const key in b) {
    if (Array.isArray(b[key])) for (let i = 0; i < b[key].length; i++) { const n = ease(a[key][i], b[key][i], k); v[key][i] = (n - a[key][i]) / dt; a[key][i] = n; }
    else { const n = ease(a[key], b[key], k); v[key] = (n - a[key]) / dt; a[key] = n; }
  }
}
const stillPose = () => { const o = fullPose(); for (const k in o) { if (Array.isArray(o[k])) o[k].fill(0); else o[k] = 0; } return o; };
export function fullFace(f = {}) {
  const o = Object.assign({ up: 0.75, lo: -0.8, tilt: 0, look: [0, 0], brow: 0, browH: 0.2, mouth: 'smile', blush: 0.35 }, f);
  o.look = o.look.slice(); return o;
}

// ------------------------------------------------------------------ the material: vertex colours, the checked shirt per pixel, the blush
// (the shirt's colours, how fine its check and whether it's a knit are the material's own: an outfit changes them, wear())
function farmerMaterial(look, grade) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.66, metalness: 0 });
  const P = INFO.plaid[look].map(h => new THREE.Color(h)), blush = { value: 0.35 };
  const cloth = { A: { value: P[0] }, B: { value: P[1] }, C: { value: P[2] }, F: { value: 135 }, knit: { value: 0 } };
  m.userData.blush = blush; m.userData.cloth = cloth;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.plaidA = cloth.A; sh.uniforms.plaidB = cloth.B; sh.uniforms.plaidC = cloth.C; sh.uniforms.plaidF = cloth.F; sh.uniforms.knit = cloth.knit;
    sh.uniforms.blushCol = { value: new THREE.Color(INFO.colours[look].blush) }; sh.uniforms.blushAmt = blush;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 _cloth; attribute float _cmode; attribute float _blush;\nvarying vec3 vCloth; varying float vCMode; varying float vBlush;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCloth = _cloth; vCMode = _cmode; vBlush = _blush;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 plaidA; uniform vec3 plaidB; uniform vec3 plaidC; uniform float plaidF; uniform float knit; uniform vec3 blushCol; uniform float blushAmt;\nvarying vec3 vCloth; varying float vCMode; varying float vBlush;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (vCMode > 0.5) {          // the checked shirt: coloured bands both ways (sin > 0.35), darker where they cross
          vec2 cl = vCMode < 1.5 ? vCloth.yz : vCloth.xz;
          vec2 q = cl * plaidF;
          vec2 s = sin(q), w = max(fwidth(s), vec2(1e-3));
          vec2 st = clamp((s - 0.35) / w + 0.5, 0.0, 1.0);
          float h = (st.x + st.y) * 0.5;
          vec3 c = mix(plaidA, plaidB, clamp(h * 2.0, 0.0, 1.0));
          diffuseColor.rgb = mix(c, plaidC, clamp(h * 2.0 - 1.0, 0.0, 1.0));
          if (knit > 0.5) {          // a jumper (the outfits' winter woollies): columns of little knitted Vs, fading out far off
            vec2 u = cl * vec2(72.0, 105.0);
            float d = abs(fract(u.x) - 0.5) * 2.0, r = fract(u.y + d * 0.55);
            float v = smoothstep(0.0, 0.4, r) * smoothstep(1.0, 0.6, r) * (1.0 - 0.55 * d * d);
            float far = clamp(max(fwidth(u.x), fwidth(u.y)) * 2.0 - 0.5, 0.0, 1.0);
            diffuseColor.rgb *= mix(mix(0.82, 1.12, v) * (1.0 - 0.2 * smoothstep(0.72, 1.0, d)), 0.96, far);
          }
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, blushCol, clamp(vBlush * blushAmt, 0.0, 1.0) * 0.75);`);
  };
  m.customProgramCacheKey = () => 'farmer';
  if (grade) grade(m);
  return m;
}

// ------------------------------------------------------------------ the fishing rod (release 5): an old cane rod held in the right fist
// (on the wrist's bone, pointing forward out of the fist when the arm hangs, so the raised arm holds it up and out): a cork
// grip, a little reel under it, the cane in three lengths with darker joints that bend (props.rodBend: 0 straight .. 1 a
// fish pulling hard), a ring at its tip (FarmerRig.rodTip)
export function makeRod(grade) {
  const root = new THREE.Group(); root.position.set(0, -0.074, 0.012); root.rotation.x = 0.8;
  const mat = c => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }); if (grade) grade(m); return m; };
  const cane = mat('#cfa95e'), joint = mat('#7a5a2c'), cork = mat('#b98c58'), metal = mat('#3d4248');
  const add = (g, m, x, y, z, par = root) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; par.add(o); return o; };
  add(new THREE.CylinderGeometry(0.018, 0.016, 0.27, 10).rotateX(Math.PI / 2), cork, 0, 0, -0.04);
  add(new THREE.CylinderGeometry(0.032, 0.032, 0.024, 14).rotateZ(Math.PI / 2), metal, 0, -0.04, 0.12);
  add(new THREE.BoxGeometry(0.008, 0.03, 0.03), metal, 0, -0.022, 0.12);
  const lens = [0.56, 0.5, 0.44], r = [0.012, 0.0092, 0.0066, 0.0036], segs = [];
  let par = root, z = 0.09;
  for (let i = 0; i < 3; i++) {
    const j = new THREE.Group(); j.position.z = z; par.add(j); segs.push(j);
    add(new THREE.CylinderGeometry(r[i + 1], r[i], lens[i], 7).rotateX(Math.PI / 2).translate(0, 0, lens[i] / 2), cane, 0, 0, 0, j);
    add(new THREE.CylinderGeometry(r[i] * 1.35, r[i] * 1.35, 0.022, 8).rotateX(Math.PI / 2), joint, 0, 0, 0.011, j);
    par = j; z = lens[i];
  }
  const tip = new THREE.Object3D(); tip.position.z = lens[2]; par.add(tip);
  add(new THREE.TorusGeometry(0.008, 0.002, 4, 8), metal, 0, 0, lens[2], par);
  root.userData = { segs, tip };
  return root;
}

// ------------------------------------------------------------------ the fiddle and its bow (5 Dec 2026, Audrey, of the bandstand: "This is
// weird playing music on its own with nothing around it"; her pick: the farmer plays it of an evening, the hens listening):
// an old varnished fiddle tucked under his chin on his left collarbone (on the chest's bone, so it stays put as he sways),
// its scroll out to his left; the bow rests across its strings by the bridge and slides along its own length (bowU 0 the
// frog at the strings .. 1 the tip), his right hand following it (farmlife.js). Built here like the rod: +z its length
// (tail 0 to scroll), +y out of its top, +x to its bass side
export function makeFiddle(grade) {
  const root = new THREE.Group();
  const mat = (c, r = 0.45, m = 0) => { const M = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }); if (grade) grade(M); return M; };
  const wood = mat('#b65a22', 0.32), back = mat('#8a3d14', 0.4), ebony = mat('#1f1814', 0.55), pale = mat('#ead9b4', 0.6), wire = mat('#d9d4c8', 0.3, 0.6), hole = mat('#2a1408', 0.8);
  const add = (g, m, x, y, z, par = root) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; par.add(o); return o; };
  // its body: the waisted outline (two bouts and the waist) round from the tail, a little rounded over its edges
  const R = [[0, 0], [0.05, 0.008], [0.08, 0.04], [0.083, 0.08], [0.062, 0.112], [0.052, 0.13], [0.06, 0.15], [0.073, 0.18], [0.07, 0.215], [0.048, 0.245], [0, 0.255]];
  const pts = [...R, ...R.slice(1, -1).reverse().map(([x, y]) => [-x, y])].map(([x, y]) => new THREE.Vector3(x, y, 0));
  const shape = new THREE.Shape(new THREE.CatmullRomCurve3(pts, true, 'centripetal').getPoints(90).map(v => new THREE.Vector2(v.x, v.y)));
  const D = 0.04, body = new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.005, bevelSegments: 2, curveSegments: 6 });
  body.rotateX(Math.PI / 2).translate(0, D, 0);                    // (length along +z, its top at y D)
  body.computeVertexNormals();
  const top = add(body, wood, 0, 0, 0); top.geometry.groups.length && (top.material = [wood, back]);
  add(new THREE.BoxGeometry(0.009, 0.002, 0.05), hole, 0.03, D + 0.0045, 0.11).rotation.y = 0.18;      // (its f-holes)
  add(new THREE.BoxGeometry(0.009, 0.002, 0.05), hole, -0.03, D + 0.0045, 0.11).rotation.y = -0.18;
  add(new THREE.BoxGeometry(0.03, 0.006, 0.07), ebony, 0, D + 0.008, 0.03);                            // (the tailpiece)
  add(new THREE.CylinderGeometry(0.03, 0.033, 0.012, 14), ebony, 0.035, D + 0.008, 0.012);             // (the chin rest)
  add(new THREE.BoxGeometry(0.042, 0.02, 0.004), pale, 0, D + 0.012, 0.088);                           // (the bridge)
  add(new THREE.BoxGeometry(0.03, 0.007, 0.25), ebony, 0, D + 0.017, 0.27).rotation.x = -0.05;         // (the fingerboard, over the body and the neck)
  add(new THREE.BoxGeometry(0.024, 0.024, 0.13), back, 0, D - 0.004, 0.32);                            // (the neck)
  add(new THREE.BoxGeometry(0.022, 0.03, 0.065), back, 0, D - 0.002, 0.415);                           // (the pegbox, its pegs)
  for (const [x, z] of [[1, 0.4], [-1, 0.41], [1, 0.428], [-1, 0.437]]) add(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 6).rotateZ(Math.PI / 2), ebony, x * 0.014, D, z);
  const scroll = add(new THREE.TorusGeometry(0.014, 0.008, 6, 12), back, 0, D + 0.008, 0.458); scroll.rotation.y = Math.PI / 2;
  for (const x of [-0.009, -0.003, 0.003, 0.009]) {                                                     // (four strings, tail to nut)
    const s = add(new THREE.CylinderGeometry(0.0009, 0.0009, 0.32, 3).rotateX(Math.PI / 2), wire, x, D + 0.023, 0.225); s.castShadow = false;
  }
  root.userData = { bow: new THREE.Vector3(0, D + 0.024, 0.115) };       // (where the bow crosses the strings: between the bridge and the fingerboard)
  return root;
}
export function makeBow(grade) {
  const root = new THREE.Group();
  const mat = (c, r = 0.5) => { const M = new THREE.MeshStandardMaterial({ color: c, roughness: r }); if (grade) grade(M); return M; };
  const stick = mat('#5b3118', 0.35), hair = mat('#f1e8d2', 0.7), frog = mat('#1f1814', 0.5), tip = mat('#f4efe4', 0.5);
  const add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; root.add(o); return o; };
  const L = 0.6;                                                    // (along +x from the frog's end; the hair underneath, -y)
  add(new THREE.CylinderGeometry(0.0035, 0.0045, L, 6).rotateZ(Math.PI / 2), stick, L / 2, 0.012, 0);
  add(new THREE.BoxGeometry(L - 0.06, 0.0015, 0.008), hair, L / 2 + 0.01, 0, 0).castShadow = false;
  add(new THREE.BoxGeometry(0.045, 0.016, 0.012), frog, 0.03, 0.005, 0);
  add(new THREE.BoxGeometry(0.012, 0.016, 0.009), tip, L - 0.006, 0.006, 0);
  root.userData = { len: L };
  return root;
}

// ------------------------------------------------------------------ the village band's instruments (5 Dec 2026, Audrey's pick "A village
// band on Sundays"): Old Tom's tuba, Lily's cornet, Marco's bass drum and its beater, made here like the fiddle. Each in its
// own frame (+y up, +z out in front of the player, +x the player's left): the tuba and the drum ride on the chest's bone,
// the cornet on the head's (its mouthpiece kept at the lips), the beater in the right hand
const bandMat = (grade, c, r = 0.35, m = 0, side) => { const M = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }); if (side) M.side = THREE.DoubleSide; if (grade) grade(M); return M; };
const BRASS = '#e7b54a';
function bellGeo(r0, r1, len, n = 14, flare = 2.6) {
  const pts = []; for (let i = 0; i <= n; i++) { const t = i / n; pts.push(new THREE.Vector2(r0 + (r1 - r0) * Math.pow(t, flare), len * t)); }
  return new THREE.LatheGeometry(pts, 28);
}
function tubeGeo(pts, r, segs = 28) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), segs, r, 10, false); }
export function makeTuba(grade, mouth = new THREE.Vector3(-0.01, 0.5, -0.195)) {
  const root = new THREE.Group(), brass = bandMat(grade, BRASS, 0.28, 0.85, true), dark = bandMat(grade, '#b98b2e', 0.35, 0.8), pearl = bandMat(grade, '#f4efe4', 0.3);
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; root.add(o); return o; };
  add(bellGeo(0.045, 0.17, 0.26), brass, 0.05, 0.38, 0.01);                                         // (the bell, up)
  add(new THREE.TorusGeometry(0.17, 0.009, 8, 40).rotateX(Math.PI / 2), brass, 0.05, 0.64, 0.01);   // (its rim)
  add(new THREE.CylinderGeometry(0.045, 0.04, 0.3, 16), brass, 0.05, 0.23, 0);                      // (the big branch, down to the bow)
  add(new THREE.TorusGeometry(0.06, 0.042, 10, 18, Math.PI).rotateZ(Math.PI), brass, -0.01, 0.08, 0);  // (the bow at the bottom)
  add(new THREE.CylinderGeometry(0.032, 0.036, 0.24, 14), brass, -0.07, 0.2, 0);                    // (back up the other side)
  add(new THREE.TorusGeometry(0.085, 0.016, 8, 28).rotateX(Math.PI / 2).scale(1, 1, 0.8), brass, -0.01, 0.27, 0.0);       // (a wrap of tubing round it)
  for (let i = 0; i < 3; i++) {                                                                     // (three valves in front, their pearl buttons)
    add(new THREE.CylinderGeometry(0.017, 0.017, 0.1, 12), dark, -0.055 + i * 0.034, 0.22, 0.07);
    add(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 8), brass, -0.055 + i * 0.034, 0.285, 0.07);
    add(new THREE.CylinderGeometry(0.013, 0.013, 0.008, 12), pearl, -0.055 + i * 0.034, 0.302, 0.07);
  }
  // (the leadpipe from the valves up and round to the mouthpiece at his lips: mouth, in this frame)
  const m = mouth, mp = m.clone().add(new THREE.Vector3(0, -0.012, 0.045));
  add(tubeGeo([[-0.07, 0.31, 0.02], [-0.07, 0.38, 0.0], [(-0.07 + mp.x) / 2, (0.38 + mp.y) / 2 + 0.03, (0 + mp.z) / 2], [mp.x, mp.y, mp.z]], 0.011), brass);
  const mpc = add(bellGeo(0.006, 0.018, 0.04, 6, 1.6), brass, m.x, m.y, m.z); mpc.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), mp.clone().sub(m).normalize().negate()); mpc.position.copy(mp);
  root.userData = { mouth: m.clone(), valves: new THREE.Vector3(-0.021, 0.3, 0.07), side: new THREE.Vector3(0.1, 0.24, 0.0) };
  return root;
}
export function makeCornet(grade) {
  const root = new THREE.Group(), brass = bandMat(grade, BRASS, 0.25, 0.85, true), dark = bandMat(grade, '#b98b2e', 0.35, 0.8), pearl = bandMat(grade, '#f4efe4', 0.3);
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; root.add(o); return o; };
  // (its length along +z from the mouthpiece at 0: out from the lips, the bell at the far end)
  add(bellGeo(0.012, 0.055, 0.12, 12).rotateX(Math.PI / 2), brass, 0, 0, 0.17);                     // (the bell, out in front)
  add(new THREE.TorusGeometry(0.055, 0.004, 6, 28), brass, 0, 0, 0.29);                              // (its rim)
  add(new THREE.CylinderGeometry(0.009, 0.009, 0.15, 10).rotateX(Math.PI / 2), brass, 0, 0, 0.1);    // (the tube from the valves)
  add(tubeGeo([[0, -0.0, 0.04], [0, -0.03, 0.06], [0, -0.045, 0.12], [0, -0.03, 0.2], [0, -0.008, 0.21]], 0.008), brass);      // (a loop under)
  for (let i = 0; i < 3; i++) {
    add(new THREE.CylinderGeometry(0.011, 0.011, 0.055, 10), dark, 0, 0.015, 0.07 + i * 0.024);
    add(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 10), pearl, 0, 0.046, 0.07 + i * 0.024);
  }
  add(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 8).rotateX(Math.PI / 2), brass, 0, 0, 0.03);
  add(bellGeo(0.005, 0.014, 0.03, 6, 1.6).rotateX(-Math.PI / 2), brass, 0, 0, 0.003);              // (the mouthpiece)
  root.userData = { valves: new THREE.Vector3(0, 0.05, 0.094), under: new THREE.Vector3(0, -0.03, 0.12) };
  return root;
}
export function makeDrum(grade) {
  const root = new THREE.Group(), shell = bandMat(grade, '#c33b32', 0.45), gold = bandMat(grade, '#e2b448', 0.3, 0.8), head = bandMat(grade, '#f6f1e4', 0.6), cord = bandMat(grade, '#f4efe4', 0.6);
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; root.add(o); return o; };
  const R = 0.2, W = 0.19;                                                                            // (its round faces to the player's left and right, along x)
  add(new THREE.CylinderGeometry(R, R, W, 32, 1, true).rotateZ(Math.PI / 2), shell);
  for (const s of [-1, 1]) {
    add(new THREE.CircleGeometry(R - 0.004, 32).rotateY(s * Math.PI / 2), head, s * (W / 2 - 0.002), 0, 0);
    add(new THREE.TorusGeometry(R + 0.004, 0.013, 8, 36).rotateY(Math.PI / 2), gold, s * W / 2, 0, 0);
  }
  for (let i = 0; i < 10; i++) {                                                                      // (its cords, zigzag round the shell)
    const a0 = i / 10 * Math.PI * 2, a1 = (i + 0.5) / 10 * Math.PI * 2;
    const p0 = new THREE.Vector3(-W / 2 + 0.01, Math.cos(a0) * (R + 0.003), Math.sin(a0) * (R + 0.003)), p1 = new THREE.Vector3(W / 2 - 0.01, Math.cos(a1) * (R + 0.003), Math.sin(a1) * (R + 0.003));
    const d = p1.clone().sub(p0), c = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, d.length(), 4), cord);
    c.position.copy(p0).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); root.add(c);
  }
  root.userData = { right: new THREE.Vector3(-W / 2 - 0.02, 0.03, 0.02), rim: new THREE.Vector3(W / 2 - 0.02, R + 0.01, 0.02) };
  return root;
}
export function makeBeater(grade) {
  const root = new THREE.Group(), stick = bandMat(grade, '#7a4a22', 0.45), fluff = bandMat(grade, '#f6f1e4', 0.85);
  const add = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; root.add(o); return o; };
  add(new THREE.CylinderGeometry(0.01, 0.008, 0.3, 8).rotateX(Math.PI / 2), stick, 0, 0, 0.11);       // (held in the fist at its end, out along +z)
  add(new THREE.SphereGeometry(0.035, 14, 10), fluff, 0, 0, 0.27);
  root.userData = { head: new THREE.Vector3(0, 0, 0.27) };
  return root;
}
// where each sits (fitted to the band's poses with the line-up's fit, as the fiddle was): at, the bone's own frame; dir, its
// +z; up, its +y
const BAND_AT = {
  tuba: { bone: 'chest', at: [-0.04, -0.44, 0.25], dir: [0.1, 0, 1], up: [-0.38, 1, 0], s: 1.3 },          // (its bell up beside his head, on his right)
  cornet: { bone: 'headc', at: 'mouth', dir: [0.0, -0.3, 1], up: [0, 1, 0.3], s: 1.15 },
  drum: { bone: 'chest', at: [0.0, -0.3, 0.26], dir: [0, 0, 1], up: [0, 1, 0], s: 1 },
  beater: { bone: 'wristR', at: [0, -0.074, 0.012], dir: [0, -0.35, 1], up: [0, 1, 0.35], s: 1 },          // (in the fist, as the rod)
};
const BAND_MAKE = { tuba: makeTuba, cornet: makeCornet, drum: makeDrum, beater: makeBeater };

// ------------------------------------------------------------------ the hair on top of the head (7 Nov 2026, Audrey, of Rosie seen
// close from low down: "The farmer has a hair problem"): the 2D game's model has hair only round the back and the sides and
// a fringe, as its hat always hid the top of the head; with the hat pushed back so the face shows from above (HAT_SIT), and
// the view tilted low and close, the top of the head showed bare, the fringe a stripe across it. A cap of hair over the top
// of the head, under the hat: from a hairline above the forehead (high in front, gently waved, down to the nape behind), its
// edge tucked into the head, in the hair's own colour, combed back in fine strands. Rigid on the head (headc: the head's
// middle, the model's own axes, +z the face). front, back: the hairline's height there (degrees up from the head's middle)
const _fv = new THREE.Vector3(), _fm = new THREE.Matrix4();
const _tq = new THREE.Quaternion(), _tw = new THREE.Quaternion(), _tw0 = new THREE.Quaternion(), _tr = new THREE.Quaternion(), _tv = new THREE.Vector3(), _tu = new THREE.Vector3(), _tv0 = new THREE.Vector3(), GRIP = typeof window !== 'undefined' && window.__GRIP || [0.022, -0.075, 0.03];
const FIDDLE_AT = { at: [0.06, 0.2, 0.09], dir: [0.45, 0.2, 0.87], up: [-0.25, 0.97, 0], s: 1, bowTilt: 0 };      // (the chest's bone: +x his left, +y up, +z ahead)
const HAIR_CAP = { f: { front: 43, back: -22, lift: 1.045 } };          // (Rosie; Arthur's hair as he was made, thinning on top)
const HEAD_R = [0.212, 0.212, 0.187, 0.196];          // (the head: across, up, to the face, to the back: farmer.glb)
function hairCap(look, grade, bone) {
  const H = HAIR_CAP[look], seg = 96, rings = 18, pos = [], col = [], idx = [];
  const hair = new THREE.Color(INFO.colours[look].hair), c = new THREE.Color();
  const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) {
    const az = (i / seg) * 2 * Math.PI - Math.PI, front = (1 + Math.cos(az)) / 2;       // (az 0: straight ahead)
    const line = H.back + (H.front - H.back) * front * front + 2.2 * Math.sin(az * 9) * front;       // (a gently waved hairline in front)
    const t = j / rings, el = (line + (90 - line) * (1 - (1 - t) * (1 - t))) * DEG;         // (rings closer together at the edge)
    const k = H.lift - (H.lift - 0.975) * (1 - sm(0, 0.16, t)) + 0.012 * Math.sin(Math.PI * Math.min(1, t * 1.3)); // (tucked in at its edge, a little fuller over the crown)
    const rz = Math.cos(az) > 0 ? HEAD_R[2] : HEAD_R[3];
    pos.push(HEAD_R[0] * Math.cos(el) * Math.sin(az) * k, HEAD_R[1] * Math.sin(el) * k, rz * Math.cos(el) * Math.cos(az) * k);
    // strands combed back from the hairline: fine light and dark lines round the head, a soft sheen across the crown
    const str = 0.5 + 0.5 * Math.sin(az * 70 + Math.sin(az * 13) * 2), str2 = 0.5 + 0.5 * Math.sin(az * 163 + 1.3);
    const v = 0.78 + 0.22 * str * str2 + 0.12 * sm(0.35, 0.8, t) * (1 - sm(0.8, 1, t)) * front;
    c.copy(hair).multiplyScalar(v); col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
    const a = j * (seg + 1) + i, b = a + 1, d = a + seg + 1, e = d + 1;
    idx.push(a, b, d, b, e, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0, transparent: true });
  if (grade) grade(m);
  const mesh = new THREE.Mesh(g, m); mesh.name = 'hairCap'; mesh.frustumCulled = false;
  bone.add(mesh);
  return mesh;
}

// ------------------------------------------------------------------ one farmer's body and face, posed from a pose and a face
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _hm = new THREE.Matrix4();
const _gi = new THREE.Matrix4(), _gm = new THREE.Matrix4(), _gv = new THREE.Vector3();
const SOLE = [new THREE.Vector3(0, -0.098, -0.06), new THREE.Vector3(0, -0.098, 0.14)], SOLE_MID = [new THREE.Vector3(0, -0.098, 0.03)];      // (a boot's heel and toe, from the ankle: farmer.glb)
const _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3(), _s1 = new THREE.Vector3(), _s2 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
export class FarmerRig {
  constructor(look, grade) {
    this.look = look;
    const J = INFO.joints[look], B = {}, list = [];
    this.rest = {};
    for (const j of J) {
      const b = new THREE.Bone(); b.name = j.name; b.position.fromArray(j.pos); b.quaternion.fromArray(j.quat); b.scale.fromArray(j.scale);
      B[j.name] = b; list.push(b); if (j.parent) B[j.parent].add(b);
      this.rest[j.name] = { p: b.position.clone(), q: b.quaternion.clone(), s: b.scale.clone() };
    }
    this.grade = grade; this.mesh = new THREE.SkinnedMesh(MODELS[look], farmerMaterial(look, grade));
    this.mesh.add(B.root); B.root.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(list));
    this.restW = { chest: B.chest.matrixWorld.clone(), headc: B.headc.matrixWorld.clone(), wristR: B.wristR.matrixWorld.clone() };          // (at rest, in the model's frame: the band's instruments)
    this.mesh.frustumCulled = false; this.mesh.castShadow = true;
    // (three.js refreshes a skin once a frame, but counts a shadow redraw as that frame's refresh, so the picture just after
    // a shadow redraw would show last frame's pose, a step behind his torch's glow: refreshed here right before each draw)
    this.mesh.onBeforeRender = () => this.mesh.skeleton.update();
    // the pail came out of the 2D model standing on the ground at the farmer's feet: hung from the left hand here instead, its
    // handle's top in the hand (the pail is built round its bottom's middle, the handle 0.21 m up; the hand reaches 0.08 m
    // below the wrist)
    if (B.pail) { B.pail.position.set(0.012, -0.3, 0); this.rest.pail.p.copy(B.pail.position); }
    this.B = B; this.blush = this.mesh.material.userData.blush;
    this.eyeR = INFO.info[look].eyes.L.r; this.gazeUp = 0.55;
    this.outfit = null; this.hatSit = HAT_SIT.classic;
    if (HAIR_CAP[look]) this.cap = hairCap(look, grade, B.headc);
  }
  // dressed in a bought outfit (its id, loaded first: loadOutfit), or back to Classic (null). Only Arthur and Rosie have
  // outfits; false if this look has none or the outfit isn't loaded yet (nothing changes then)
  wear(id) {
    id = id || null;
    if (id && !(OUTFITS[id] && OUTFITS[id].geo[this.look])) return false;
    if (id === this.outfit) return true;
    this.outfit = id;
    this.mesh.geometry = id ? dressed(this.look, id) : MODELS[this.look];
    const C = this.mesh.material.userData.cloth, S = id ? OUTFITS[id].json.shirt : null;
    const cols = !S ? INFO.plaid[this.look] : S.kind === 'check' ? S.cols : [S.col, S.col, S.col];
    C.A.value.set(cols[0]); C.B.value.set(cols[1]); C.C.value.set(cols[2]);
    C.F.value = S && S.f ? S.f : 135; C.knit.value = S && S.kind === 'knit' ? 1 : 0;
    this.hatSit = HAT_SIT[id || 'classic'] || HAT_SIT.classic;
    return true;
  }
  // a joint turned to farmer.py's angles (degrees: about the farmer's forward, left and up axes), from its rest
  turn(name, a) { _e.set(a[1] * DEG, a[2] * DEG, a[0] * DEG, 'YXZ'); this.B[name].quaternion.copy(this.rest[name].q).multiply(_q.setFromEuler(_e)); }
  // the torch gripped in his right fist (31 Dec 2026, Audrey, twice: "how he holds the torch is not natural"): it stays put in his
  // hand, across his palm with his fingers round it, and it's his wrist that turns to point it: where he faces, a touch down
  // (torchAim: another way, as he is). Its own axis is up its bone, from its end at -0.08 to its lens at 0.142
  holdTorch() {
    const B = this.B, w = B.wristR, T = B.torch; _tq.identity(); for (let b = w.parent; b && b !== this.mesh; b = b.parent) _tq.premultiply(b.quaternion);      // (his forearm, turned as it is on him)
    _tw.copy(_tq).multiply(w.quaternion); _tv.set(0, 0, 1).applyQuaternion(_tw); _tu.copy(this.torchAim || _tv0.set(0, -0.1, 1)).normalize();
    _tr.setFromUnitVectors(_tv, _tu); const a = 2 * Math.acos(Math.min(1, Math.abs(_tr.w))), M = 0.87; if (a > M) _tr.slerp(_tw0.identity(), 1 - M / a);      // (a wrist only bends so far)
    w.quaternion.copy(_tq.invert().multiply(_tr).multiply(_tw));
    T.quaternion.setFromUnitVectors(_tu.set(0, 1, 0), _tv.set(0, 0, 1)); T.position.set(...GRIP);
    if (!this.lens) { const m = new THREE.MeshBasicMaterial({ color: '#fff4d2' }); m.userData.noGrade = m.userData.noSnow = true; this.lens = new THREE.Mesh(new THREE.CircleGeometry(0.037, 20).rotateX(-Math.PI / 2), m); this.lens.position.y = 0.1435; this.lens.castShadow = false; T.add(this.lens); }      // (its glass, lit)
  }
  // h: how far the fingers are bent [the three, the first, the thumb, spread]; each finger at its two joints, a little more
  // from the first to the little one; `fing` (Farmer.update): what each is doing on top, as he moves
  hand(side, h) {
    const s = side === 'L' ? 1 : -1, B = this.B, X = this.fing && this.fing[side] || NO_FING;
    _e.set(0, 0, -s * h[0] * DEG, 'YXZ'); B['knuckle' + side].quaternion.setFromEuler(_e);
    for (let i = 0; i < 4; i++) {
      const n = FINGERS[i][0], c = (i === 0 ? h[1] : h[0] * (1 + 0.03 * (i - 1)) + 4 * (i - 1)) + X[i];
      _e.set(-h[3] * [1, 0.2, -0.45, -1][i] * DEG + [0, 0, 0.05, 0.12][i], 0, -s * Math.max(-12, c * (c < 0 ? 1 : 0.62)) * DEG, 'YXZ'); B[n + side].quaternion.setFromEuler(_e);
      _e.set(0, 0, -s * Math.max(0, c * 0.74 + 4) * DEG, 'YXZ'); B[n + '2' + side].quaternion.setFromEuler(_e);
    }
    const g = Math.max(0, Math.min(1, (h[0] - 60) / 30)) * Math.max(0, Math.min(1, (h[1] - 30) / 50));      // (a fist: the thumb across the fingers)
    _e.set((-50 + 34 * g) * DEG, 0, -s * (h[2] + 22 * g + 0.5 * X[4]) * DEG, 'YXZ'); B['thumb' + side].quaternion.setFromEuler(_e);
    _e.set((Math.max(0, h[2] - 15 + X[4]) * 0.9 + 20 * g) * DEG, 0, -s * (Math.max(0, h[2] * 0.5 + 0.5 * X[4]) + 12 * g) * DEG, 'YXZ'); B['thumb2' + side].quaternion.setFromEuler(_e);
  }
  // P: a whole pose (fullPose), F: a face (fullFace), with blink 0..1 and props { torch, pail }
  pose(P, F, blink = 0, props = {}) {
    const B = this.B, R = this.rest;
    for (const k of ['shL', 'shR', 'elL', 'elR', 'wrL', 'wrR', 'hipL', 'hipR', 'chest', 'head']) this.turn(this.jointOf(k), P[k]);
    this.turn('kneeL', [0, P.kneeL, 0]); this.turn('kneeR', [0, P.kneeR, 0]);
    this.turn('ankleL', [0, P.ankleL, 0]); this.turn('ankleR', [0, P.ankleR, 0]);
    B.pelvis.position.copy(R.pelvis.p); B.pelvis.position.y += P.rootZ;
    this.lift = this.noGround ? 0 : this.groundFeet();
    this.hand('L', P.handL); this.hand('R', P.handR);
    // ---- the face: lids turned open or shut about the eye's side axis (and slanted), the eyes turned to look, brows, mouth
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const up = Math.max(-1, Math.min(1, ease(F.up + (F.up > 0.3 ? 0.08 : 0), -1.05, blink))), lo = Math.max(-1, Math.min(1, F.lo));          // (a touch more open: they look up at us)
      const a = Math.asin(Math.max(-1, Math.min(1, up))) - (up < -1 ? 0.2 : 0);
      _e.set((F.tilt || 0) * s * DEG, 0, a, 'XYZ'); B['lid' + side].quaternion.copy(R['lid' + side].q).multiply(_q.setFromEuler(_e));
      _e.set(0, 0, Math.asin(lo), 'XYZ'); B['lidlo' + side].quaternion.copy(R['lidlo' + side].q).multiply(_q.setFromEuler(_e));
      _e.set(0, Math.atan(0.5 * F.look[0]) * s, Math.atan(0.5 * (F.look[1] + this.gazeUp)), 'YXZ');          // (+ a little up: the game looks down at them)
      B['eye' + side].quaternion.copy(R['eye' + side].q).multiply(_q.setFromEuler(_e));
      B['eye' + side].scale.setScalar(1 - 0.22 * Math.min(1, Math.max(0, (0.25 - up) / 0.5)));        // (shut: the shine and the iris sink behind the lid)
      const br = B['brow' + side];
      br.position.copy(R['brow' + side].p).add(new THREE.Vector3(0, this.eyeR * 0.5 * (F.browH - 0.2), 0).applyQuaternion(R['brow' + side].q));
      _e.set(-F.brow * 26 * s * DEG, 0, 0, 'XYZ'); br.quaternion.copy(R['brow' + side].q).multiply(_q.setFromEuler(_e));
    }
    for (const m of MOUTHS) { const b = B['mouth_' + m]; if (b) b.scale.setScalar(m === F.mouth ? 1 : 1e-4); }
    this.blush.value = F.blush;
    if (props.torch) this.holdTorch(); B.torch.scale.setScalar(props.torch ? 1 : 1e-4); B.pail.scale.setScalar(props.pail ? 1 : 1e-4);
    if (props.rod) this.ensureRod();                                  // (the fishing rod: made the first time it's wanted)
    if (this.rod) { this.rod.visible = !!props.rod; const k = props.rodBend || 0; this.rod.userData.segs.forEach((j, i) => { j.rotation.x = k * [0.1, 0.2, 0.32][i]; }); }
    if (B.clipboard) { B.clipboard.scale.setScalar(props.clipboard ? 1 : 1e-4); B.pencil.scale.setScalar(props.pencil ? 1 : 1e-4); }     // (the judge's)
    if (B.basket) B.basket.scale.setScalar(props.basket ? 1 : 1e-4);          // (a villager's)
    for (const k of ['tuba', 'cornet', 'drum', 'beater']) {          // (the village band's: made the first time they're wanted)
      if (props[k]) this.ensureBand(k);
      if (this.band && this.band[k]) this.band[k].visible = !!props[k];
    }
    if (props.fiddle) this.ensureFiddle();
    if (this.fiddle) {
      this.fiddle.visible = !!props.fiddle;
      if (props.fiddle) {
        // (the bow's frog where his right hand is, along the bow's line across the strings: the hand leads, the bow slides)
        const c = this.fiddle.userData.bow, L = this.bow.userData.len;
        B.handR.updateWorldMatrix(true, false); this.fiddle.updateWorldMatrix(false, false);
        const h = B.handR.getWorldPosition(_fv).applyMatrix4(_fm.copy(this.fiddle.matrixWorld).invert());
        const u = Math.max(0.06, Math.min(L - 0.1, c.x - h.x));
        this.bow.position.set(c.x - u, c.y, c.z);
      }
    }
    // the hat pushed back on the head, so the face shows from up where the game looks down (the 2D game's map does the same)
    const ht = (typeof window !== 'undefined' && window.__HAT) || {}, hs = this.hatSit;          // (each outfit's hat its own way: HAT_SIT)
    this.turn('hat', [0, ht.tilt ?? hs.tilt, 0]); B.hat.position.copy(R.hat.p).add(new THREE.Vector3(0, ht.up ?? hs.up, ht.back ?? hs.back));
    // the hat off his head (knocked off as he runs from the geese: farmlife.js): where it is in the world, as a matrix; with
    // hatHome (0..1) on its way back onto his head (1: on it)
    B.hat.scale.copy(R.hat.s);
    if (this.hatWorld) {
      const par = B.hat.parent; par.updateWorldMatrix(true, false);
      const k = this.hatHome || 0;
      _m.copy(this.hatWorld);
      if (k > 0) {
        _hm.compose(B.hat.position, B.hat.quaternion, B.hat.scale).premultiply(par.matrixWorld);       // (on his head, as posed now)
        _m.decompose(_p1, _q1, _s1); _hm.decompose(_p2, _q2, _s2);
        _m.compose(_p1.lerp(_p2, k), _q1.slerp(_q2, k), _s1.lerp(_s2, k));
      }
      _m.premultiply(_hm.copy(par.matrixWorld).invert()).decompose(B.hat.position, B.hat.quaternion, B.hat.scale);
    }
  }
  // the boots kept on the ground (7 Nov 2026, the farmer's moves): crouching or getting up, the legs fold faster than the
  // hips come down, so half way the boots went up to 6 cm into the ground; the body's lifted so the lowest point of
  // either sole (its heel and its toe, SOLE: in the ankle's own frame) is on the ground. Never pulled down (a hop stays a
  // hop). The lift (m), for tests
  groundFeet() {
    const B = this.B; this.mesh.updateMatrixWorld(true); _gi.copy(this.mesh.matrixWorld).invert();
    let lo = Infinity;
    const pts = this.walking ? SOLE_MID : SOLE;                     // (walking: the walk's own heel and toe roll and bob, as made)
    for (const a of [B.ankleL, B.ankleR]) { _gm.multiplyMatrices(_gi, a.matrixWorld); for (const s of pts) lo = Math.min(lo, _gv.copy(s).applyMatrix4(_gm).y); }
    if (!(lo < 0)) return 0;
    B.pelvis.position.y -= lo; return -lo;
  }
  // the fiddle on the chest's bone (FIDDLE_AT: its tail under his chin, its length out to his left and forward, its top turned
  // up to his right), the bow on the fiddle, crossing its strings by the bridge (fiddleBow: where along it, 0 frog .. 1 tip)
  ensureFiddle() {
    if (this.fiddle) return this.fiddle;
    const F = this.fiddle = makeFiddle(this.grade), A = (typeof window !== 'undefined' && window.__FIDDLE) || FIDDLE_AT, T = THREE;
    const z = new T.Vector3(...A.dir).normalize(), x = new T.Vector3(...A.up).cross(z).normalize(), y = z.clone().cross(x);
    F.matrix.makeBasis(x, y, z).setPosition(...A.at).scale(new T.Vector3(A.s, A.s, A.s)); F.matrixAutoUpdate = false;
    this.B.chest.add(F);
    const bow = this.bow = makeBow(this.grade); F.add(bow); bow.rotation.set(0, 0, A.bowTilt || 0);
    F.visible = false;
    if (this.noKeptShadow) F.traverse(o => { o.castShadow = false; });
    return F;
  }
  // one of the village band's instruments on its bone (BAND_AT; window.__BAND to fit them)
  ensureBand(k) {
    this.band = this.band || {};
    if (this.band[k]) return this.band[k];
    const A = Object.assign({}, BAND_AT[k], (typeof window !== 'undefined' && window.__BAND && window.__BAND[k]) || {}), T = THREE;
    const mouth = new T.Vector3(...INFO.info[this.look].mouth).applyMatrix4(new T.Matrix4().copy(this.restW[A.bone]).invert());          // (his lips, in the bone's frame)
    const at = A.at === 'mouth' ? mouth.clone().add(new T.Vector3(0, -0.004, 0.012)) : new T.Vector3(...A.at);
    const z = new T.Vector3(...A.dir).normalize(), x = new T.Vector3(...A.up).cross(z).normalize(), y = z.clone().cross(x);
    const M = new T.Matrix4().makeBasis(x, y, z).setPosition(at).scale(new T.Vector3(A.s, A.s, A.s));
    const F = this.band[k] = k === 'tuba' ? makeTuba(this.grade, mouth.clone().applyMatrix4(M.clone().invert())) : BAND_MAKE[k](this.grade);
    F.matrix.copy(M); F.matrixAutoUpdate = false;
    this.B[A.bone].add(F); F.visible = false;
    if (this.noKeptShadow) F.traverse(o => { o.castShadow = false; });
    return F;
  }
  // the bow's frog end in the world, as posed now (the right hand follows it: farmlife.js); null with no fiddle out
  bowFrog() { if (!this.fiddle || !this.fiddle.visible) return null; this.bow.updateWorldMatrix(true, false); return new THREE.Vector3(0.03, 0.005, 0).applyMatrix4(this.bow.matrixWorld); }
  ensureRod() { if (!this.rod) { this.rod = makeRod(this.grade); this.B.wristR.add(this.rod); this.rod.visible = false; if (this.noKeptShadow) this.rod.traverse(o => { o.castShadow = false; }); } return this.rod; }
  // the rod's tip in the world (the line hangs from it), as posed now; null with no rod
  rodTip() { if (!this.rod || !this.rod.visible) return null; const t = this.rod.userData.tip; t.updateWorldMatrix(true, false); return t.getWorldPosition(new THREE.Vector3()); }
  // where the hat is now, in the world (to knock it off from)
  hatMatrix() { this.B.hat.updateWorldMatrix(true, false); return this.B.hat.matrixWorld.clone(); }
  jointOf(k) { return { shL: 'shoulderL', shR: 'shoulderR', elL: 'elbowL', elR: 'elbowR', wrL: 'wristL', wrR: 'wristR', hipL: 'hipL', hipR: 'hipR', chest: 'chest', head: 'head' }[k]; }
}

// ------------------------------------------------------------------ one farmer standing about and doing things (for the line-up now;
// the farm's own farmer comes next): the pose eased towards what's wanted, a walk or a run on top, blinking, looking about,
// talking
export class Farmer {
  constructor(parent, look, grade, r = Math.random) {
    this.r = r; this.look = look;
    this.root = new THREE.Group(); parent.add(this.root);
    this.rig = new FarmerRig(look, grade); this.root.add(this.rig.mesh);
    this.P = fullPose(POSES.turn); this.V = stillPose(); this.F = fullFace(); this.t = r() * 10; this.blinkIn = 1 + r() * 3; this.blinkT = 0;
    this.want = { pose: 'turn', face: 'neutral', walk: 0, run: 0, talk: 0, props: {} };
    this.label = tr(LANG, 'name.' + look);
    this.hitR = 0.35; this.hitY = 0.7; this.tagY = 1.6;
    const m = this.rig.mesh.material; m.transparent = true; this.opacity = 1;          // (fading in and out at the farmhouse door)
  }
  fade(o) { this.opacity = o; this.rig.mesh.material.opacity = o; if (this.rig.cap) { this.rig.cap.material.opacity = o; this.rig.cap.visible = o > 0.01; } this.rig.mesh.visible = o > 0.01; if (this.rig.lens) this.rig.lens.visible = o > 0.6; this.rig.mesh.castShadow = o > 0.5 && !this.shadow; }
  // his own shadow, following him (FarmerShadow), in place of the farm's kept shadows
  ownShadow() { if (!this.shadow) { this.shadow = new FarmerShadow(this); this.rig.mesh.castShadow = false; } return this.shadow; }
  // a bought outfit on (its id, loaded first: loadOutfit), or Classic again (null): FarmerRig.wear
  wear(id) { return this.rig.wear(id); }
  get outfit() { return this.rig.outfit; }
  get pos() { return this.root.position; }
  // his fingers, never quite still: trailing a little behind the hand as it swings, easing open and shut on their own, livelier
  // when he talks, and what the pose calls for (FING, or want.fingers { L, R }: a name of DOES); each settles at its own pace.
  // Gripping something, they hold
  fingers(dt, t, W, target, face) {
    const G = this.rig.fing || (this.rig.fing = { L: [0, 0, 0, 0, 0], R: [0, 0, 0, 0, 0] }), V = this.V, by = FING[W.pose] || {}, talk = face.mouth === 'talk' ? 1 : 0; if (!(dt > 0)) return;
    this.talky = ease(this.talky || 0, talk, Math.min(1, dt * 3));
    for (const side of ['L', 'R']) { const s = side === 'L' ? 1 : -1, grip = target['hand' + side][0] > 70, does = W.fingers && W.fingers[side] || (grip ? 'none' : by[side]) || 'none', free = grip && does === 'none' ? 0 : 1;
      const swing = Math.max(-16, Math.min(16, 0.05 * s * (V['sh' + side][0] + V['el' + side][0] + V['wr' + side][0]) + 0.035 * (V['sh' + side][1] + V['el' + side][1] + V['wr' + side][1])));
      for (let i = 0; i < 5; i++) { const q = i === 4 ? 0.5 : 1, want = DOES[does](t, i) + free * q * (swing + 4.5 * Math.sin(t * 1.25 + s - i * 0.6) + 3 * Math.sin(t * 0.53 + i * 1.3) + this.talky * 9 * Math.sin(t * 5.1 + s * 0.8 - i * 0.55));
        G[side][i] = ease(G[side][i], want, Math.min(1, dt * (15 - 1.6 * (i % 4)))); } }
  }
  update(dt) {
    const W = this.want, t = (this.t += dt);
    const target = fullPose(POSES[W.pose] || {}), face = fullFace(FACES[W.face] || {});
    // a walk (or a run) (7 Nov 2026, Audrey: "Maybe we should review a little bit the moves of the farmer"): each leg swinging
    // through from the hip with its knee bending as it comes forward (not as it pushes back), the heel down first with the
    // toes up, rolling over to push off from the toes; the body lowest as each foot lands and rising over it; the hips
    // swaying over the foot on the ground and the shoulders turning against them, the head kept steady; the arms loose,
    // swinging a moment behind the legs, the elbows bending as they come forward. With the pail it hangs by his side,
    // swinging a little
    const g = W.walk || 0, rn = W.run || 0, ph = W.phase !== undefined ? W.phase : t * (W.run ? 11 : 6.6);      // (phase: from how far he's really gone)
    if (g > 0) {
      const sw = (22 + 16 * rn) * g, s = Math.sin(ph), c = Math.cos(ph);
      const was = [target.kneeL + target.hipL[1] * 0.6, target.kneeR + target.hipR[1] * 0.6];
      target.hipL[1] += -sw * s; target.hipR[1] += sw * s;
      const swingL = Math.max(0, c), swingR = Math.max(0, -c);                 // (each leg's swing forward: its knee bends then)
      target.kneeL += (6 + (40 + 34 * rn) * swingL * swingL * (1.4 - 0.4 * swingL)) * g;
      target.kneeR += (6 + (40 + 34 * rn) * swingR * swingR * (1.4 - 0.4 * swingR)) * g;
      const heel = 14 + 6 * rn;                                                    // (toes up as the heel lands, down as it pushes off)
      // (from the pose's own ankles: crouched, they're bent less than the walk's rule says, so a shuffle as he crouched threw him
      // back on his heels, toes up, at once: 1 Jan 2027, 22:03, Audrey, "Weird foot movement")
      target.ankleL += was[0] - target.kneeL - target.hipL[1] * 0.6 - heel * s * g; target.ankleR += was[1] - target.kneeR - target.hipR[1] * 0.6 + heel * s * g;
      const a = Math.sin(ph - 0.35), fwdL = Math.max(0, -a), fwdR = Math.max(0, a), arm = (22 + 25 * rn) * g, lit = W.pose === 'torch' && !!(W.props && W.props.torch), keep = lit ? 'R' : W.keepArms;      // (the torch: that arm steady, a little give with each step; the free one swings)
      if (!keep || keep === 'R') { target.shL[1] += arm * a * (keep === 'R' && !lit ? 0.25 : 1); target.elL[1] -= (keep === 'R' && !lit ? 2 : 8 + 22 * fwdL + 40 * rn) * g; }
      if (!keep || keep === 'L') { target.shR[1] += -arm * a; target.elR[1] -= (8 + 22 * fwdR + 40 * rn) * g; }
      if (lit) { target.shR[1] += (2.5 * Math.cos(2 * ph) - 3 * a) * g; target.elR[1] -= 14 * rn * g; }
      target.chest[2] += 7 * s * g; target.head[2] -= 5 * s * g;                // (shoulders against the hips, the head steady)
      target.chest[0] += 2.2 * c * g;                                             // (swaying over the foot on the ground)
      target.chest[1] += 6 * rn + 2 * g;
      target.rootZ += -(0.016 + 0.02 * rn) * g * (1 - Math.abs(c)) - 0.03 * rn;   // (lowest as each foot lands)
    } else {
      // standing: breathing, a slow shift of the weight
      const br = Math.sin(t * 1.7), sh = Math.sin(t * 0.37);
      target.chest[1] += 1.1 * br; target.rootZ += 0.0025 * br;
      target.chest[0] += 1.2 * sh; target.hipL[0] += 1.0 * sh; target.hipR[0] += 1.0 * sh;
    }
    // starting off and stopping (7 Nov 2026, the farmer's moves, second pass): leaning into his first steps as he speeds
    // up, and back a little, his weight on his heels, as he comes to a stop (accel: m/s per second, farmlife.js)
    if (W.accel) { const a2 = Math.max(-1, Math.min(1, W.accel / 3)); target.chest[1] += a2 > 0 ? 7 * a2 : 5 * a2; target.head[1] -= 3 * a2; }
    if (W.anim) W.anim(target, face, t, W.props || {});
    if (typeof target.handL === 'string') target.handL = HANDS[target.handL].slice(); if (typeof target.handR === 'string') target.handR = HANDS[target.handR].slice();      // (a hand by its name)
    if (W.props && W.props.pail && target.handL[0] < 70) target.handL = HANDS.hold.slice();      // (the pail held by its handle, not hung on his fingers)
    if (dt > 0) { if (g > 0) lerpPoseV(this.P, this.V, target, Math.min(1, dt * 14), dt); else springPose(this.P, this.V, target, dt, 10.5); }
    this.fingers(dt, t, W, target, face);
    for (const key of ['up', 'lo', 'tilt', 'brow', 'browH', 'blush']) this.F[key] = ease(this.F[key], face[key], Math.min(1, dt * 9));
    this.F.look[0] = ease(this.F.look[0], face.look[0], Math.min(1, dt * 6)); this.F.look[1] = ease(this.F.look[1], face.look[1], Math.min(1, dt * 6));
    this.F.mouth = face.mouth;
    if ((this.blinkIn -= dt) <= 0) { this.blinkT = typeof window !== 'undefined' && window.__noBlink ? 0 : 0.18; this.blinkIn = 2 + this.r() * 3.5; }
    const blink = this.blinkT > 0 ? Math.sin(Math.PI * (1 - (this.blinkT -= dt) / 0.18)) : 0;
    this.rig.walking = g > 0.05; this.rig.pose(this.P, this.F, W.face === 'cuddle' ? 0 : blink, W.props || {});
  }
}

// ------------------------------------------------------------------ ?lineup=farmer: Arthur and Rosie side by side, in the moods the 2D
// game shows. &set=1 (the default): looking about, waving hello, telling off, worried; &set=2: walking, the torch at night,
// feeding, a cuddle; &set=3: their faces close, going through every expression
const BAND_ROW = { t: { pose: 'tuba', face: 'happy', props: { tuba: true } }, l: { pose: 'cornet', face: 'happy', props: { cornet: true } },
  k: { pose: 'drum', face: 'happy', props: { drum: true, beater: true }, anim: (P, F, t) => { const k = Math.max(0, Math.sin(t * 5)), I = fullPose(POSES.drum), O = fullPose(POSES.drumHit); for (const j of ['shR', 'elR']) for (let a = 0; a < 3; a++) P[j][a] += (O[j][a] - I[j][a]) * k; } } };
const LINE = {
  look: { pose: 'turn', face: 'neutral', anim: (P, F, t) => { const u = t % 6; F.look = [u < 2 ? 0.8 : u < 4 ? -0.6 : 0, u > 4 ? 0.4 : 0]; P.head[2] += u < 2 ? 14 : u < 4 ? -12 : 0; } },
  wave: { pose: 'wave', face: 'happy', anim: (P, F, t) => { P.shR[0] += 10 * Math.sin(t * 7); P.wrR[0] += 18 * Math.sin(t * 7 + 0.6); P.head[0] += 4 * Math.sin(t * 2); } },
  telloff: { pose: 'telloff', face: 'stern', anim: (P, F, t) => { P.wrR[0] += 25 * Math.sin(t * 9); P.elR[0] += 10 * Math.sin(t * 9); F.mouth = Math.sin(t * 13) > 0 ? 'talk' : 'frown'; P.head[0] += 3 * Math.sin(t * 4.5); } },
  worried: { pose: 'worried', face: 'worried', anim: (P, F, t) => { P.head[2] += 10 * Math.sin(t * 2.2); P.chest[2] += 4 * Math.sin(t * 2.2); } },
  walk: { pose: 'turn', face: 'happy', walk: 1 },
  torch: { pose: 'panic', face: 'panic', walk: 1, run: 1, keepArms: true, props: { torch: true }, anim: (P, F, t) => { P.shL[1] += 30 * Math.sin(t * 11); } },
  feed: { pose: 'feed', face: 'feeding', props: { pail: true }, anim: (P, F, t) => { const u = (t * 1.1) % 1; P.shR[1] += -30 * Math.sin(u * Math.PI); P.elR[1] += 20 * Math.sin(u * Math.PI); P.wrR[1] += -30 * Math.sin(u * Math.PI); } },
  fiddle: { pose: 'fiddle', face: 'cuddle', props: { fiddle: true }, anim: (P, F, t) => { const k = 0.5 - 0.5 * Math.cos(t * 2.6), O = fullPose(POSES.fiddleOut), I = fullPose(POSES.fiddle); for (const j of ['shR', 'elR', 'wrR']) for (let a = 0; a < 3; a++) P[j][a] += (O[j][a] - I[j][a]) * k; P.chest[0] += 2 * Math.sin(t * 1.3); P.head[0] += 3 * Math.sin(t * 1.3 + 0.4); } },
  pet: { pose: 'pet', face: 'cuddle', anim: (P, F, t) => { P.shR[1] += 8 * Math.sin(t * 3); P.elR[1] += 10 * Math.sin(t * 3 + 1); P.head[0] += 5 * Math.sin(t * 1.5); } },
};
const FACE_CYCLE = ['neutral', 'happy', 'stern', 'worried', 'panic', 'cuddle', 'feeding'];
// &set=4 (or &outfits): the five outfits, one row each (market at the back, then garden, winter, rodeo, show), Arthur and
// Rosie side by side, all in the same mood, a new one every 4 s (or &mood=wave and so on, held; &pose=stretch holds any of
// POSES); &outfit=rodeo: just that one, in four moods at once (looking about, waving, walking, the torch); &wear=rodeo
// dresses sets 1 to 3 in it
const MOOD_CYCLE = ['look', 'wave', 'walk', 'torch', 'feed', 'pet', 'telloff', 'worried'];
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams();
export class FarmerLineup {
  constructor(scene, centre, yaw, grade, r, set = 1) {
    this.group = new THREE.Group(); this.group.position.copy(centre); this.group.rotation.y = yaw; scene.add(this.group);
    const one = OUTFIT_IDS.includes(Q.get('outfit')) ? Q.get('outfit') : null;
    if (Q.has('outfits') || one) set = 4;
    this.set = set; this.farmers = []; this.mood = MOOD_CYCLE.includes(Q.get('mood')) || Q.get('mood') === 'fiddle' ? Q.get('mood') : null;
    this.pose = set === 4 && POSES[Q.get('pose')] ? Q.get('pose') : null;
    const wear = OUTFIT_IDS.includes(Q.get('wear')) ? Q.get('wear') : null;
    const rows = Q.get('rows') ? Q.get('rows').split(',').filter(k => LINE[k]) : set === 4 ? (one ? ['look', 'wave', 'walk', 'torch'] : OUTFIT_IDS) : set === 2 ? ['walk', 'torch', 'feed', 'pet'] : set === 3 ? ['face'] : ['look', 'wave', 'telloff', 'worried'];
    const gap = set === 4 && !one ? 1.9 : 2.4;
    if (Q.has('band') && hasLook('t')) {          // (the village band: Old Tom, Lily and Marco, each playing; &still: standing)
      for (const [look, x] of [['t', -1.0], ['l', 0], ['k', 1.0]]) {
        const f = new Farmer(this.group, look, grade, r); f.pos.set(x, 0, 0); f.root.rotation.y = -0.3; f.row = Q.has('still') ? 'look' : 'band'; f.bandLook = look; this.farmers.push(f);
      }
      this.t = 0; return;
    }
    rows.forEach((row, i) => {
      for (const [look, x] of [['m', -0.62], ['f', 0.62]]) {
        const f = new Farmer(this.group, look, grade, r);
        f.pos.set(x * (set === 3 ? 0.36 : 1), 0, (set === 3 ? 0 : -gap * (rows.length - 1) / 2 + i * gap)); f.root.rotation.y = -0.3;
        f.row = set === 4 && !one ? 'mood' : row; f.dressIn = set === 4 ? (one || row) : wear;
        this.farmers.push(f);
      }
    });
    this.t = 0;
  }
  // the outfits the line-up wears, loaded (with main.js's own loaders) and put on
  async dress(loadGLB, loadJSON) {
    this.loaders = [loadGLB, loadJSON];
    const ids = [...new Set(this.farmers.map(f => f.dressIn).filter(Boolean))];
    await Promise.all(ids.map(id => loadOutfit(id, loadGLB, loadJSON).catch(e => console.warn('outfit', id, e))));          // (one that fails: Classic)
    for (const f of this.farmers) if (f.dressIn) f.wear(f.dressIn);
  }
  // the line-up's farmer i in an outfit (or Classic: null), for tests; and what the tests compare with (outfittest.mjs)
  async wear(i, id) { if (id) await loadOutfit(id, ...this.loaders); return this.farmers[i].wear(id); }
  tests() { return { poses: Object.keys(POSES), faces: Object.keys(FACES), plaid: INFO.plaid, model: look => MODELS[look] }; }
  update(dt) {
    this.t += dt;
    for (const f of this.farmers) {
      if (f.row === 'face') { const k = Math.floor(this.t / 3) % FACE_CYCLE.length; f.want = { pose: 'turn', face: FACE_CYCLE[k], props: {}, anim: (P, F, t) => { if (FACE_CYCLE[k] === 'stern') F.mouth = Math.sin(t * 13) > 0 ? 'talk' : 'frown'; } }; }
      else if (this.pose) f.want = { pose: this.pose, face: this.pose === 'trophy' ? 'happy' : 'neutral', props: { rod: ['rod', 'cast', 'reel'].includes(this.pose), rodBend: this.pose === 'reel' ? 0.8 : 0 } };
      else if (f.row === 'band') f.want = Object.assign({ props: {} }, BAND_ROW[f.bandLook]);
      else f.want = Object.assign({ props: {} }, LINE[f.row === 'mood' ? this.mood || MOOD_CYCLE[Math.floor(this.t / 4) % MOOD_CYCLE.length] : f.row]);
      f.update(dt);
    }
  }
  get geese() { return this.farmers; }
  // (working out a pose: farmer i posed at once in POSES[name] with over on top, with props; where his hands are, and where
  // the fiddle's neck and the bow's frog are, in the world)
  fit(i, name, over = {}, props = {}) {
    const f = this.farmers[i], rig = f.rig, P = fullPose(Object.assign({}, POSES[name] || {}, over));
    f.root.updateWorldMatrix(true, false); rig.pose(P, fullFace(FACES.happy), 0, props); f.root.updateMatrixWorld(true);
    const w = b => rig.B[b].getWorldPosition(new THREE.Vector3()).toArray();
    const out = { handL: w('handL'), handR: w('handR'), wristL: w('wristL'), wristR: w('wristR'), head: w('headc') };
    if (rig.band) for (const [k, F] of Object.entries(rig.band)) if (F.visible) { F.updateWorldMatrix(true, false); for (const [n, v] of Object.entries(F.userData)) if (v && v.isVector3) out[k + '_' + n] = v.clone().applyMatrix4(F.matrixWorld).toArray(); }
    if (rig.fiddle && rig.fiddle.visible) { const c = rig.fiddle.userData.bow, iv = new THREE.Matrix4().copy(rig.fiddle.matrixWorld).invert(), hl = rig.B.handR.getWorldPosition(new THREE.Vector3()).applyMatrix4(iv); out.hl = hl.toArray(); out.uRaw = c.x - hl.x; out.off = Math.hypot(hl.y - c.y, hl.z - c.z); out.u = c.x - rig.bow.position.x; out.neck = new THREE.Vector3(0, 0.03, 0.335).applyMatrix4(rig.fiddle.matrixWorld).toArray(); out.frog = rig.bowFrog().toArray(); out.chin = new THREE.Vector3(0.035, 0.05, 0.012).applyMatrix4(rig.fiddle.matrixWorld).toArray(); }
    return out;
  }
}

// ------------------------------------------------------------------ his own shadow (7 Nov 2026, Audrey: "The shadow of the farmer
// doesn't follow him"): the farm's shadows are drawn once and kept, only drawn again when the view moves on or the sun
// has moved (main.js: only still things should cast them), so his stayed where he'd last been. Now he has his own: his
// figure (the same skin, a second mesh) flattened onto the ground along the sun's light, drawn each frame white on black
// into a small picture seen from straight above, and that laid on the ground round him as a soft dark patch. SHADOW: the
// sun's way (dir, the way the light goes) and how dark a shadow is (dark, 0..1), kept up by main.js with the time of
// day; drawFarmerShadows(renderer) before each picture
export const SHADOW = { dir: new THREE.Vector3(0.55, -0.72, -0.62).normalize(), dark: 0.45, list: new Set() };
const SH_PX = 192, SH_UP = 1.8;                   // (the picture's size; how tall a farmer's shadow is reckoned, hat and all)
const _sc = new THREE.Color(), _sv = new THREE.Vector3();
class FarmerShadow {
  constructor(farmer) {
    this.f = farmer; const rig = farmer.rig; rig.noKeptShadow = true; if (rig.rod) rig.rod.traverse(o => { o.castShadow = false; });
    this.rt = new THREE.WebGLRenderTarget(SH_PX, SH_PX, { depthBuffer: false, stencilBuffer: false });
    this.plane = { value: 0 }; this.dirU = { value: SHADOW.dir };
    const flat = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide });
    flat.userData.noGrade = true;
    flat.onBeforeCompile = sh => {
      sh.uniforms.shPlane = this.plane; sh.uniforms.shDir = this.dirU;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float shPlane; uniform vec3 shDir;')
        .replace('#include <project_vertex>', `vec4 wp = modelMatrix * vec4(transformed, 1.0);
          wp.xyz += shDir * ((shPlane - wp.y) / min(shDir.y, -0.05));      // (along the light down onto the ground)
          vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;`);
    };
    flat.customProgramCacheKey = () => 'farmerFlat';
    this.flat = new THREE.SkinnedMesh(rig.mesh.geometry, flat); this.flat.bind(rig.mesh.skeleton, rig.mesh.bindMatrix);
    this.flat.matrixAutoUpdate = false; this.flat.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.flat);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 60); this.cam.up.set(0, 0, -1);
    const m = new THREE.MeshBasicMaterial({ color: '#0e1622', transparent: true, alphaMap: this.rt.texture, opacity: SHADOW.dark, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    m.userData.noGrade = true;
    this.decal = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m);
    this.decal.renderOrder = 1; this.decal.frustumCulled = false; this.decal.visible = false;
    SHADOW.list.add(this);
  }
  draw(renderer) {
    const f = this.f, rig = f.rig, D = SHADOW.dir, o = f.opacity === undefined ? 1 : f.opacity;
    let shown = rig.mesh.visible; for (let a = f.root; a && shown; a = a.parent) shown = a.visible;
    const on = shown && o > 0.01 && SHADOW.dark > 0.01 && D.y < -0.05;
    this.decal.visible = on; if (!on) return;
    let top = f.root; while (top.parent) top = top.parent;
    if (this.decal.parent !== top) top.add(this.decal);                  // (laid in the world itself: its place is worked out in the world's terms)
    rig.mesh.updateWorldMatrix(true, true); rig.mesh.skeleton.update();
    const p = _sv.setFromMatrixPosition(rig.mesh.matrixWorld), gy = p.y;
    // where the shadow lies: from his feet out to where his hat's falls (the light's way), and a margin
    const k = SH_UP / -D.y, hx = D.x * k, hz = D.z * k, cx = p.x + hx / 2, cz = p.z + hz / 2;
    const e = Math.min(5, Math.max(0.9, Math.hypot(hx, hz) / 2 + 0.75));
    this.plane.value = gy;
    this.flat.matrix.copy(rig.mesh.matrixWorld); this.flat.matrixWorld.copy(rig.mesh.matrixWorld); this.flat.bindMatrixInverse.copy(rig.mesh.bindMatrixInverse);
    const c = this.cam; c.left = -e; c.right = e; c.top = e; c.bottom = -e; c.position.set(cx, gy + 20, cz); c.lookAt(cx, gy, cz); c.updateProjectionMatrix(); c.updateMatrixWorld();
    const was = renderer.getRenderTarget(), cc = renderer.getClearColor(_sc).getHex(), ca = renderer.getClearAlpha(), auto = renderer.shadowMap.autoUpdate, need = renderer.shadowMap.needsUpdate;
    renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = false;          // (no shadows drawn for this little picture)
    this.r = renderer; renderer.setRenderTarget(this.rt); renderer.setClearColor(0x000000, 1); renderer.clear(true, false, false);
    this.scene.matrixWorldAutoUpdate = false; renderer.render(this.scene, c);
    renderer.setRenderTarget(was); renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = auto; renderer.shadowMap.needsUpdate = need;
    this.decal.position.set(cx, gy + 0.012, cz); this.decal.scale.set(2 * e, 1, 2 * e);
    this.decal.material.opacity = SHADOW.dark * Math.min(1, o * 1.4);
  }
  // (tests) how much of the little picture his figure covers, 0..1
  peek() { if (!this.r) return -1; const n = SH_PX * SH_PX, px = new Uint8Array(4 * n); this.r.readRenderTargetPixels(this.rt, 0, 0, SH_PX, SH_PX, px); let k = 0; for (let i = 0; i < n; i++) if (px[i * 4 + 1] > 127) k++; return k / n; }
  dispose() { SHADOW.list.delete(this); this.decal.removeFromParent(); this.rt.dispose(); }
}
export function drawFarmerShadows(renderer) { for (const s of SHADOW.list) s.draw(renderer); }


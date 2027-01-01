// Feather & Field: the flock in 3D. Every breed as hens, roosters and chicks, the 11 Silkie colours, and bones that move.
// The models (flock.glb, from stylized/export_birds.py) carry a paint region per vertex: plumage is painted here, so one
// Silkie model wears any colour, and one chick model is every breed's chick. Each bird is one draw (a skinned mesh).
import * as THREE from 'three';

export const BREEDS = ['rir', 'orp', 'leg', 'bra', 'sil'];
export const ALL_BREEDS = ['rir', 'orp', 'leg', 'bra', 'pol', 'aya', 'sus', 'mar', 'ara', 'coc', 'pea', 'sil'];      // (the Black Copper Marans, 21 Nov 2026)      // (the Speckled Sussex, 21 Nov 2026)      // (the peafowl, 31 Oct: in the line-up)      // (with the Polish and the Ayam Cemani, 29 Oct: in the line-up; BREEDS: those with coops in the test village)
export const SILKIE = ['white', 'black', 'blue', 'buff', 'partridge', 'grey', 'splash', 'cuckoo', 'red', 'paint', 'lavender'];
export const BREED_NAMES = { rir: 'Rhode Island Red', orp: 'Buff Orpington', leg: 'Cream Legbar', bra: 'Light Brahma', pol: 'Polish', aya: 'Ayam Cemani', sus: 'Speckled Sussex', mar: 'Black Copper Marans', ara: 'Lavender Araucana', coc: 'Partridge Cochin', pea: 'Indian blue peafowl', sil: 'Silkie' };
const R = { keep: 0, body: 1, wing: 2, prim: 3, tail: 4, crest: 5, legfeather: 6, down: 7, cwing: 8, cleg: 9, cbeak: 10, saddle: 11 };
const JOINTS = ['root', 'body', 'head', 'wingL', 'wingR', 'tail', 'legL', 'legR'];
const PARENT = { root: null, body: 'root', head: 'body', wingL: 'body', wingR: 'body', tail: 'body', legL: 'root', legR: 'root' };
// the peacock's train (Audrey, 31 Oct: "Tail gets weird turns"): bound to three bones along it, not one, so that swung round
// behind him it curves smoothly away from his rump instead of bending sharply where it leaves him. TRAIN_J: where the two
// joints along it are, behind the tail's pivot (m); TRAIN_SPLIT: how much of its swing each part takes, rump first (the
// game's train, main.js trainEach, lies the same way)
export const TRAIN_J = [0.3, 0.62], TRAIN_SPLIT = [0.3, 0.35, 0.35];
// the peafowl's legs (Audrey, 31 Oct: "The legs need to fold at each step", "the leg should move at the top and at the
// ankle"): each leg bends at the top, where it leaves the body, and at the ankle part way down (a bird's ankle, bending
// backwards: the shin bones `shinL`/`shinR`, ANKLE of the way down), and the toes have their own bones at the foot (FOOT_Y
// up: `footL`/`footR`), lying flat on the ground through a step and curling as the foot is lifted. Then the hens' and
// roosters' the same (Audrey, 1 Nov: "Same walk for hens and roosters"): every grown bird's but the Silkies' (theirs as
// they are, hidden in their fluff) and the chicks'; a hen's ankle just under her feathers, as a real hen's is
const FOOT_Y = 0.025, ANKLE = 0.46, ankleY = hip => hip - ANKLE * (hip - FOOT_Y);
export const bendsLegs = model => /^(rir|orp|leg|bra|pol|aya|sus|mar|ara|coc|pea)_[hr](_lo)?$/.test(model);
const isPea = model => /^pea_[hr]/.test(model);
// a rig's bones, in order: every bird's, then the peacock's train's two (on the peahens too, unused: the same for both), then
// the ankles and toes of the birds whose legs bend
const bonesOf = model => [...JOINTS, ...(isPea(model) ? ['tail2', 'tail3'] : []), ...(bendsLegs(model) ? ['shinL', 'shinR', 'footL', 'footR'] : [])];
// a geometry with its triangles that cross the height y (those keep(a, b, c) says, by their corners) cut in two there, a
// ring of new corners along the cut, every attribute (and the shape keys) carried across (whole numbers from the nearer end)
const legOnly = g => { const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, L = JOINTS.indexOf('legL'), R = JOINTS.indexOf('legR');
  const leg = i => { let w = 0; for (let k = 0; k < 4; k++) { const b = si.getComponent(i, k); if (b === L || b === R) w += sw.getComponent(i, k); } return w > 0.5; };
  return (a, b, c) => leg(a) && leg(b) && leg(c); };
function cutAt(g, y0, keep) {
  const P = g.attributes.position, idx = g.index.array, n = P.count, out = [], extra = [], seen = new Map();
  const mid = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; if (seen.has(k)) return seen.get(k); const ya = P.getY(a), yb = P.getY(b), t = (y0 - ya) / (yb - ya), v = n + extra.length; extra.push([a, b, t]); seen.set(k, v); return v; };
  for (let t = 0; t < idx.length; t += 3) {
    const v = [idx[t], idx[t + 1], idx[t + 2]], up = v.map(i => P.getY(i) >= y0), nu = up.filter(Boolean).length;
    if (nu === 0 || nu === 3 || !keep(v[0], v[1], v[2])) { out.push(...v); continue; }
    const k = up.findIndex(u => nu === 1 ? u : !u), A = v[k], B = v[(k + 1) % 3], C = v[(k + 2) % 3], ab = mid(A, B), ac = mid(A, C);      // (A alone on its side)
    out.push(A, ab, ac, ab, B, C, ab, C, ac);
  }
  if (!extra.length) return g;
  const grow = (att) => { const k = att.itemSize, A = att.array, N = new A.constructor((n + extra.length) * k), whole = !(A instanceof Float32Array || A instanceof Float64Array); N.set(A.subarray(0, n * k));
    extra.forEach(([a, b, t], j) => { for (let c = 0; c < k; c++) { const x = A[a * k + c], y = A[b * k + c]; N[(n + j) * k + c] = whole ? (t < 0.5 ? x : y) : x + (y - x) * t; } });
    const na = new THREE.BufferAttribute(N, k, att.normalized); return na; };
  const h = new THREE.BufferGeometry();
  for (const name of Object.keys(g.attributes)) h.setAttribute(name, grow(g.attributes[name]));
  if (g.morphAttributes.position) { h.morphAttributes.position = g.morphAttributes.position.map(grow); h.morphTargetsRelative = g.morphTargetsRelative; }
  h.setIndex(new THREE.BufferAttribute(new Uint32Array(out), 1));
  h.boundingBox = g.boundingBox; h.computeBoundingSphere();
  return h;
}
function bendLegs(g, n, P, hip, base) {      // (base: the left shin's bone)
  const si = g.attributes.skinIndex, sw = g.attributes.skinWeight, L = JOINTS.indexOf('legL'), R = JOINTS.indexOf('legR'), ky = ankleY(hip);
  const SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const inf = [], y = P[i * 3 + 1];
    for (let j = 0; j < 4; j++) { const w = sw.getComponent(i, j); if (w > 0) inf.push([si.getComponent(i, j), w]); }
    const ts = smooth(ky + 0.012, ky - 0.012, y), tf = smooth(FOOT_Y + 0.016, FOOT_Y - 0.004, y);      // (the light model the same: its legs cut at the ankle too)
    // (which leg by which side it's on: the models' legs are skinned to either leg's bone, the same at the hip but not now
    // they bend part way down)
    const wl = inf.reduce((a, q) => a + (q[0] === L || q[0] === R ? q[1] : 0), 0), r = P[i * 3] >= 0 ? 0 : 1;
    if (wl > 0) { for (let k = inf.length - 1; k >= 0; k--) if (inf[k][0] === L || inf[k][0] === R) inf.splice(k, 1); inf.push([r ? R : L, wl * (1 - ts)], [base + r, wl * ts * (1 - tf)], [base + 2 + r, wl * ts * tf]); }
    const top = inf.filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = top.reduce((a, q) => a + q[1], 0) || 1;
    for (let j = 0; j < 4; j++) { SI[i * 4 + j] = top[j] ? top[j][0] : 0; SW[i * 4 + j] = top[j] ? top[j][1] / tot : 0; }
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4));
}

function peacockTrain(g, src, tailZ) {
  const n = src.attributes.position.count, P = src.attributes.position.array, si0 = src.attributes.skinIndex, sw0 = src.attributes.skinWeight;
  const T = JOINTS.indexOf('tail'), T2 = JOINTS.length, T3 = JOINTS.length + 1, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const inf = [];
    for (let j = 0; j < 4; j++) { const w = sw0.getComponent(i, j); if (w > 0) inf.push([si0.getComponent(i, j), w]); }
    const t = inf.find(q => q[0] === T);
    if (t) {
      const d = tailZ - P[i * 3 + 2], s1 = smooth(TRAIN_J[0] - 0.09, TRAIN_J[0] + 0.09, d), s2 = smooth(TRAIN_J[1] - 0.09, TRAIN_J[1] + 0.09, d), w = t[1];
      t[1] = w * (1 - s1); inf.push([T2, w * s1 * (1 - s2)], [T3, w * s1 * s2]);
    }
    const top = inf.filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = top.reduce((a, q) => a + q[1], 0) || 1;
    for (let j = 0; j < 4; j++) { si[i * 4 + j] = top[j] ? top[j][0] : 0; sw[i * 4 + j] = top[j] ? top[j][1] / tot : 0; }
  }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
}

// ------------------------------------------------------------------ colours (sRGB, as a painter would mix them)
// body: main plumage; top: lighter back; hackle: neck feathers; head; saddle: a rooster's back by the tail; breast;
// wing, prim (flight feathers), tail, crest, legfeather. pattern: bars (barring), stripes (a Brahma's striped hackle),
// splash, paint, pencil (partridge), pencilled (a partridge hen's rings, drawn per feather: mode 10), cuckoo.
const ADULT = {
  rir_h: { body: '#8a3517', top: '#a3461f', hackle: '#b1552a', head: '#9a4220', wing: '#7a2c14', prim: '#3a180c', tail: '#2a1a13' },
  rir_r: { body: '#73230f', top: '#952f12', hackle: '#d06b2b', saddle: '#c55b24', head: '#b04d1f', wing: '#922f12', prim: '#211d18', tail: '#15120f' },
  orp_h: { body: '#dc9f48', top: '#e9b562', hackle: '#e8b25a', head: '#e1a84f', wing: '#d49744', prim: '#c9903f', tail: '#dba450' },
  orp_r: { body: '#d4923b', top: '#e3a850', hackle: '#ecb65c', saddle: '#e9b058', head: '#e4a64d', wing: '#cf8b36', prim: '#c08234', tail: '#c98637' },
  leg_h: { body: '#b1ab9e', bars: '#857f74', breast: '#c98f6c', hackle: '#e2d9c4', head: '#dad1bb', crest: '#d7cdb6', wing: '#a8a194', prim: '#888276', tail: '#c7c0b0', pattern: 'bars' },
  leg_r: { body: '#bab4a7', bars: '#8a857a', hackle: '#efe3c0', saddle: '#ebdfbb', head: '#eee2c3', crest: '#e9ddbb', wing: '#b2ac9e', prim: '#8e887c', tail: '#e1dccf', pattern: 'bars' },
  // the Light Brahma (Audrey's photos, 29 Oct): white, the cape of hackle feathers each black down its middle with a white
  // edge (capeW: how wide the black is; a hen's heavy, a rooster's finer), black flight feathers and tail
  bra_h: { body: '#f0ece3', top: '#f4f1ea', hackle: '#f2eee6', stripe: '#1f1f23', head: '#f4f0e8', wing: '#ece7dd', prim: '#1e1d21', tail: '#19181b', legfeather: '#ece8df', pattern: 'stripes', capeW: 0.44, capeTone: 0.55, overlap: 0.05, wingLine: true, soft: true },
  bra_r: { body: '#f0ece3', top: '#f4f1ea', hackle: '#f2eee6', stripe: '#1f1f23', saddle: '#f2eee6', head: '#f4f0e8', wing: '#ece7dd', prim: '#1c1b1f', tail: '#151417', legfeather: '#ece8df', pattern: 'stripes', capeW: 0.22, capeTone: 0.28, overlap: 0.05, wingLine: true, soft: true },
  // the Polish: White-crested Black (black with a green gloss, the great crest white); the Ayam Cemani: black all over with a
  // beetle-green and purple sheen (sheen: its body and wings catch it too, not only the long feathers)
  pol_h: { body: '#1d1c21', top: '#25242a', hackle: '#222127', head: '#1d1c21', crest: '#f4f1ea', crestFront: [0.62, -0.05], wing: '#201f25', prim: '#17161b', tail: '#121115' },
  pol_r: { body: '#1b1a1f', top: '#232228', hackle: '#242329', saddle: '#232228', head: '#1d1c21', crest: '#f6f3ec', crestFront: [-0.1, 0.6], wing: '#1f1e24', prim: '#151419', tail: '#100f13' },
  aya_h: { body: '#141318', top: '#18171d', hackle: '#17161b', head: '#18171d', wing: '#15141a', prim: '#101014', tail: '#0d0c10', sheen: '#3b5873', sheen2: '#4a4c88', tailSheen: '#36476e' },
  aya_r: { body: '#121116', top: '#17161c', hackle: '#19181e', saddle: '#18171d', head: '#18171d', wing: '#141319', prim: '#0f0e13', tail: '#0c0b0f', sheen: '#3b5873', sheen2: '#4a4c88', tailSheen: '#36476e' },
  // the Speckled Sussex (21 Nov 2026; Audrey's choice for level 12, "Speckled", from her photos): deep mahogany, every
  // feather tipped white with a black bar behind the tip (pattern 'speckle'); the rooster darker, his tail green-black
  sus_h: { body: '#7c3a1f', top: '#86411f', hackle: '#8c4522', head: '#8a4321', wing: '#743519', prim: '#2a1c16', tail: '#211815', spot: '#f4efe6', dark: '#1c1210', pattern: 'speckle' },
  // the Black Copper Marans (21 Nov 2026; Audrey's photos, the mock-up of 15 Nov): the hen black with a green gloss and a
  // dark copper neck; the rooster's neck and saddle blazing copper, red shoulders, a black breast, a green-black tail; dark
  // feathers on the outside of their legs
  mar_h: { body: '#17161b', top: '#1b1a1f', hackle: '#6a3a1c', head: '#3a251b', wing: '#19181d', prim: '#131217', tail: '#0f0e12', legfeather: '#2e2a29', sheen: '#2f5a4c', sheen2: '#3a4a6a', tailSheen: '#2f6d58' },
  mar_r: { body: '#141318', top: '#4e1d12', hackle: '#d47a2e', saddle: '#bd6227', head: '#c86e28', wing: '#3d1812', prim: '#131217', tail: '#0d0c10', legfeather: '#2a2625', sheen: '#2f5a4c', tailSheen: '#2f7d58' },      // (21 Nov: the back and shoulders a deep mahogany, nearly black, so only his neck and saddle blaze copper: the Rhode Island Red's rooster is copper all over)
  // the Lavender Araucana (21 Nov 2026; Audrey's photos, the mock-up of 15 Nov: "ok no need to change"): an even pale
  // lavender grey, soft; its muffs, beard and little tuft painted as its crest (long, wispy plumage: FUR.ara)
  ara_h: { body: '#a9a9b8', top: '#b1b1bf', hackle: '#b4b4c2', head: '#b0b0be', crest: '#aeaebc', wing: '#a3a3b3', prim: '#9a9aab', tail: '#a0a0b0', soft: true, overlap: 0.09 },
  ara_r: { body: '#a6a6b6', top: '#b0b0be', hackle: '#babac7', saddle: '#b7b7c4', head: '#b6b6c3', crest: '#b2b2c0', wing: '#a0a0b1', prim: '#9797a9', tail: '#a2a2b2', tailSheen: '#c9c9d6', soft: true, overlap: 0.09 },
  // the Partridge Cochin (21 Nov 2026; Audrey's choice on 15 Nov: "Partridge"): the hen rich brown, every feather finely
  // pencilled black (pattern 'bars': bands following each feather, drawn by the shader), her neck gold striped black; the
  // rooster black with a fiery neck and saddle and red shoulders; soft, loose plumage (FUR.coc) down to the toes
  coc_h: { body: '#8e5b33', top: '#986438', hackle: '#cf9a44', head: '#c08c3e', wing: '#855330', prim: '#4a2f1c', tail: '#2a1c14', legfeather: '#9a6538', dark: '#2a180d', pattern: 'pencilled', overlap: 0.12 },
  coc_r: { body: '#1b1715', top: '#7c2f16', hackle: '#d6802c', saddle: '#cc742a', head: '#cf7a2a', wing: '#8a3517', prim: '#17130f', tail: '#100e0d', legfeather: '#1d1917', tailSheen: '#2f7d58', soft: true },
  sus_r: { body: '#6a2e19', top: '#7a371c', hackle: '#96481f', saddle: '#8e431e', head: '#93461f', wing: '#65290f', prim: '#201612', tail: '#12100f', spot: '#f4efe6', dark: '#1c1210', pattern: 'speckle', tailSheen: '#2f7d58' },
  // the Indian blue peafowl (Audrey's photos, 31 Oct): the peacock's neck, head and breast shining cobalt blue, his back of
  // bronze-green scales, his wings barred buff and black, rusty flight feathers, a dark belly, his long green train with its
  // eyes (peacock: mode 9 on the train, birds' shader); the peahen grey-brown and scaled, her lower neck metallic green, her
  // breast and belly pale
  pea_h: { body: '#7d6d5d', top: '#86766a', hackle: '#2f6a58', head: '#8a7a68', breast: '#e6ddcc', wing: '#7a6a5a', prim: '#5d4f43', tail: '#8c7c6a', sheenNeck: '#3f7fb0' },
  pea_r: { body: '#1d2b3e', top: '#4f7a3c', hackle: '#1f4fbf', saddle: '#5a8a3e', head: '#2356c8', breast: '#1f4cb8', wing: '#d8c39a', wingBars: '#4a3b2c', prim: '#b4612b', tail: '#3a8438', peacock: true, sheenNeck: '#5aa0ff' },
};
const SIL = {
  white: { body: '#f5f2eb' },
  black: { body: '#2c2c36', top: '#3b3b47' },
  blue: { body: '#7e8aa0', top: '#8d98ad' },
  buff: { body: '#e3bb6f', top: '#ecc983', hackle: '#ebc77f' },
  partridge: { body: '#8c5b35', top: '#9a6a40', dark: '#5a3920', hackle: '#c99a56', head: '#b8874c', crest: '#a87a46', pattern: 'pencil',
               rooster: { body: '#2b2420', top: '#33291f', hackle: '#d08b3b', saddle: '#c87c32', head: '#cf8a3a', crest: '#b8742e', wing: '#a4592a', prim: '#2b2420', tail: '#2b2420', pattern: null } },
  grey: { body: '#a6a8a7', top: '#b3b5b4' },
  splash: { body: '#efede8', spot: '#7a879b', pattern: 'splash' },
  // (15 Nov 2026, Audrey: "The cuckoo silky looks a bit too grey can you make her proper cuckoo please", then of the mock-up
  // "I like your new cuckoo add and replace in the game please": near white with clear dark bars, a little wider apart)
  cuckoo: { body: '#eeeeef', bars: '#34363c', pattern: 'cuckoo', period: 0.04, edge: [-0.1, 0.5], barTone: 0.95 },
  red: { body: '#b1501f', top: '#c4622a', hackle: '#c8662b' },
  paint: { body: '#f5f2eb', spot: '#26252b', pattern: 'paint' },
  lavender: { body: '#b8b2c5', top: '#c3bdd0' },
};
const CHICK = {
  rir: { down: '#c7843d', top: '#b06d2d', face: '#e2aa5c', wing: '#b67535' },
  orp: { down: '#f1d06a', top: '#ebc65b', face: '#f6dc84', wing: '#e6c25a', leg: '#e8c2ad', beak: '#e8c49a' },
  leg: { down: '#b88f60', top: '#a37b4e', face: '#e3cd9e', wing: '#9f794f', stripe: '#5a3e25', pattern: 'chipmunk' },
  bra: { down: '#f0e8cc', top: '#e8e0c4', face: '#f5efd9', wing: '#d6d2c6' },
  pol: { down: '#2b2a30', top: '#2b2a30', face: '#ebe5d5', wing: '#25242a', leg: '#7a8090', beak: '#6a6670' },      // (dark down, a pale crest bump)
  aya: { down: '#1c1b21', face: '#232228', wing: '#18171d', leg: '#232228', beak: '#2c2a32' },
  coc: { down: '#e3c48a', top: '#a0703f', face: '#efd9a8', wing: '#c9a46a', stripe: '#6a4425', pattern: 'chipmunk', leg: '#e3b548', beak: '#d9b066' },      // (partridge chicks: buff with brown stripes)
  ara: { down: '#cfcbd6', top: '#c2bdcb', face: '#ded9e2', wing: '#bab5c4', leg: '#8b9384', beak: '#b9b3a8' },      // (pale lavender down)
  mar: { down: '#27231f', top: '#1d1a18', face: '#e0cc8c', wing: '#2b2621', leg: '#cdbdae', beak: '#9a8b7c' },      // (dark down, a cream face and front)
  sus: { down: '#a8693a', top: '#8f5530', face: '#dcae78', wing: '#8a522c', stripe: '#4f2e19', pattern: 'chipmunk', leg: '#efd9c4', beak: '#e0c3a3' },      // (brown, striped down)
  pea: { down: '#b48a5c', top: '#9c7448', face: '#e8d3a8', wing: '#8f6a43', stripe: '#6a4a2c', pattern: 'chipmunk', leg: '#b8a898', beak: '#9a8f82' },      // (the peachicks: buff, striped: her photo)
};
const SIL_CHICK = {
  white: { down: '#f6f3e6' }, black: { down: '#33333b', face: '#45454f' }, blue: { down: '#8792a5' }, buff: { down: '#efd38a' },
  partridge: { down: '#a8784a', stripe: '#5f4027', face: '#d0a874', pattern: 'chipmunk' }, grey: { down: '#b0b2b0' },
  splash: { down: '#ebe9e3', spot: '#8a96a8', pattern: 'splash' }, cuckoo: { down: '#8e9095', spot: '#d8d8d4', pattern: 'splash' },
  red: { down: '#c56a33' }, paint: { down: '#f4f1e8', spot: '#2a2a30', pattern: 'paint' }, lavender: { down: '#c1bbcb' },
};
// the Polish's laced colours on the collector's shelf (22 Nov 2026, Audrey: "Yes, all four"): its own model in each colour's paint,
// each feather edged all round (pattern 'laced', the shader's mode 11; the White-crested Blue's lacing a darker blue), hen h,
// rooster r, chick, legs (the lines pol_gold, pol_blue, pol_buff, pol_silver; the White-crested Black keeps 'pol')
const POL = {
  gold: {      // (Gold-laced)
    h: { body: '#c98a38', top: '#cf913f', hackle: '#c98a38', head: '#c08236', crest: '#cf9340', crestLace: 0.75, dark: '#1c1612', wing: '#c3863a', prim: '#2a211a', tail: '#2a1f17', pattern: 'laced', hackleLace: 0.7 },
    r: { body: '#c4843a', top: '#cc8e40', hackle: '#d6993f', saddle: '#d29540', head: '#c08236', crest: '#d29745', crestLace: 0.7, dark: '#1c1612', wing: '#bf8034', prim: '#241c16', tail: '#171310', pattern: 'laced', hackleLace: 0.55 },
    chick: { down: '#c99a52', top: '#a8743a', face: '#ead2a0', wing: '#b88a48', stripe: '#5e4026', pattern: 'chipmunk', leg: '#7a8090', beak: '#8a8478' }, leg: '#5f6878' },
  blue: {      // (White-crested Blue)
    h: { body: '#7d889e', top: '#8792a7', hackle: '#7f8aa0', head: '#76819a', crest: '#f4f1ea', crestFront: [0.62, -0.05], dark: '#47506a', wing: '#7a859b', prim: '#5d6880', tail: '#58627b', pattern: 'laced', lace: 0.85, hackleLace: 0.5 },
    r: { body: '#7a859b', top: '#8590a5', hackle: '#56607a', saddle: '#5b6680', head: '#76819a', crest: '#f6f3ec', crestFront: [-0.1, 0.6], dark: '#454e68', wing: '#77829a', prim: '#57627a', tail: '#4c566e', pattern: 'laced', lace: 0.85, hackleLace: 0.3 },
    chick: { down: '#8a93a6', top: '#7c859a', face: '#e9e5dc', wing: '#7a8398', leg: '#7a8090', beak: '#6a6670' }, leg: '#5f6878' },
  buff: {      // (Buff-laced)
    h: { body: '#dba658', top: '#e1ae62', hackle: '#dfab5e', head: '#d6a256', crest: '#e3b468', crestLace: 0.7, dark: '#f7eedb', wing: '#d6a052', prim: '#e6c488', tail: '#dcae62', pattern: 'laced', lace: 0.9, hackleLace: 0.6, tailSheen: '#ffd890' },
    r: { body: '#d6a052', top: '#ddaa5c', hackle: '#e6b468', saddle: '#e2b064', head: '#d6a256', crest: '#e6b86c', crestLace: 0.65, dark: '#f7eedb', wing: '#d19b4e', prim: '#e3bf80', tail: '#d8a85a', pattern: 'laced', lace: 0.9, hackleLace: 0.5, tailSheen: '#ffd890' },
    chick: { down: '#ecd08e', top: '#e0bd76', face: '#f6e6bf', wing: '#dfbe7c', leg: '#7a8090', beak: '#a89f90' }, leg: '#5f6878' },
  silver: {      // (Silver-laced)
    h: { body: '#eeebe4', top: '#f2efe9', hackle: '#efece6', head: '#e9e6df', crest: '#f1eee8', crestLace: 0.8, dark: '#1d1c22', wing: '#e9e6de', prim: '#26252b', tail: '#222127', pattern: 'laced', hackleLace: 0.7 },
    r: { body: '#ebe8e1', top: '#f0ede7', hackle: '#f3f0ea', saddle: '#f0ede7', head: '#e9e6df', crest: '#f3f0ea', crestLace: 0.7, dark: '#1d1c22', wing: '#e6e3db', prim: '#222127', tail: '#1a191e', pattern: 'laced', hackleLace: 0.45 },
    chick: { down: '#d9d7d2', top: '#a9a7a3', face: '#f1efe9', wing: '#c4c2bd', stripe: '#55534f', pattern: 'chipmunk', leg: '#7a8090', beak: '#8a8478' }, leg: '#5f6878' },
};
const LEG = { rir: '#efbd3c', orp: '#ecc6b2', leg: '#e9bd45', bra: '#efc24a', pol: '#6c7383', aya: '#1e1d23', sus: '#f0dccf', mar: '#dccbc3', ara: '#7f8878', coc: '#e3b548', pea: '#a99a8a', sil: '#5c5868' };

// ------------------------------------------------------------------ a little value noise for patterns (splashes, spots, mottling)
function hash(x, y, z) { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const s = t => t * t * (3 - 2 * t), u = s(xf), v = s(yf), w = s(zf);
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(hash(xi, yi, zi), hash(xi + 1, yi, zi), u), L(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), u), v),
           L(L(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), u), L(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), u), v), w);
}
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const colourCache = {};
function lin(hex) { return colourCache[hex] || (colourCache[hex] = new THREE.Color(hex)); }      // three.js turns sRGB into linear

// ------------------------------------------------------------------ models
let MODELS = null;
export function initFlock(gltf, json) {
  MODELS = {};
  for (const child of gltf.scene.children) {
    let mesh = null; child.traverse(c => { if (c.isMesh && !mesh) mesh = c; });
    if (!mesh) continue;
    const geo = mesh.geometry;
    geo.computeBoundingBox();
    let top = geo.boundingBox.max.y;
    if (geo.morphAttributes.position) { top = 0; const a = geo.attributes.position; for (let i = 0; i < a.count; i++) top = Math.max(top, a.getY(i)); }      // (the peacock: his height standing, not with his fan up)
    MODELS[child.name] = { geo, piv: json.models[child.name], top, painted: {} };
  }
}

// a pattern drawn on each feather (by the shader), chosen per vertex: 0 none, 1 bars across the feather, 2 a white spot at the tip
// with a black bar behind (a Speckled Sussex; once a dark centre with light edges, never used), 4 darker towards the feather's base, where the next feather overlaps it
const FEAT = { c: new THREE.Color(), mode: 0, amt: 0 };
// the colour of one vertex of a grown bird
function adultColour(S, rooster, reg, x, y, z, hw, top, out, nb, hc, tp) {
  const key = reg === R.wing ? 'wing' : reg === R.prim ? 'prim' : reg === R.tail ? 'tail' : reg === R.crest ? 'crest' : reg === R.legfeather ? 'legfeather' : reg === R.saddle ? 'saddle' : 'body';
  let c = key === 'saddle' ? S.saddle || S.hackle || S.body : S[key] || S.body;
  if (key === 'crest' && S.crestFront && hc) {          // (a White-crested Black Polish: black at its crest's front, by the beak)
    const dx = x - hc[0], dy = y - hc[1], dz = z - hc[2], dl = Math.hypot(dx, dy, dz) || 1;
    if (dz / dl > S.crestFront[0] && dy / dl < S.crestFront[1]) c = S.head || S.body;
  }
  const h = y / top;                                                      // 0 at the feet, 1 at the top of the head or tail
  if (key === 'body') {
    if (hw > 0.97) c = S.head || S.hackle || S.body;
    else if (hw > 0.04) c = S.hackle || S.body;
    else if (rooster && S.saddle && z < -0.06 * top / 0.5 && h > 0.5) c = S.saddle;
    else if (S.breast && z > 0.03 && h < 0.62 && h > 0.2) c = S.breast;
    else if (S.top && h > 0.55) c = S.top;
  }
  if (S.peacock && key === 'body' && hw <= 0.04) c = z > -0.012 && h > 0.3 ? S.breast : y > 0.3 ? S.top : S.body;      // (a peacock: blue right down his breast, his back green-bronze, his belly dark)
  out.copy(lin(c));
  const lum = 0.2126 * out.r + 0.7152 * out.g + 0.0722 * out.b;
  FEAT.mode = 4; FEAT.amt = S.overlap ?? (lum > 0.5 ? 0.14 : 0.3); FEAT.c.copy(out).multiplyScalar(0.55);      // light plumage: only a hint
  // (a Brahma, Audrey's photos: 8, its white plumage soft, not scales (as 4, the feathers' shading softened), with the black
  // line of its folded wing's flight feathers along its side. No new attribute for it: the birds' shader has as many as it may)
  if (S.soft && (key === 'body' || key === 'legfeather')) FEAT.mode = 8;
  if (key === 'wing' && S.soft) FEAT.mode = 8;
  const n = noise(x * 60, y * 60, z * 60);
  if (S.sheenNeck && key === 'body' && hw > 0.04) { FEAT.mode = 5; FEAT.c.copy(lin(S.sheenNeck)); FEAT.amt = 0.3; }      // (a peafowl's shining neck)
  else if (S.wingBars && key === 'wing') { FEAT.mode = 1; FEAT.c.copy(lin(S.wingBars)); FEAT.amt = 0.6; }      // (a peacock's barred wing coverts)
  else if (S.peacock && key === 'tail') { FEAT.mode = 9; FEAT.c.copy(lin('#ffd27a')); FEAT.amt = 0.2; }      // (his train: the eyes drawn by the shader, a golden gloss)
  else if (S.sheen && (key === 'body' || key === 'wing')) {      // (an Ayam Cemani: a blue-black sheen over its body and wings, not too green: Audrey, 29 Oct)
    FEAT.mode = 6; FEAT.c.copy(lin(S.sheen)).lerp(lin(S.sheen2 || S.sheen), smooth(0.45, 0.7, noise(x * 9 + 4, y * 9, z * 9))); FEAT.amt = key === 'wing' ? 0.32 : 0.27;      // (6: a softer gloss than the long feathers')
  } else if (key === 'tail' || key === 'saddle' || key === 'prim') {      // long glossy feathers: a sheen (green-black on dark tails, as in life)
    FEAT.mode = 5; FEAT.c.copy(S.tailSheen ? lin(S.tailSheen) : lum < 0.06 ? lin('#2f7d58') : lum < 0.35 ? lin('#ffcf7a') : lin('#ffffff')); FEAT.amt = S.tailSheen ? 0.24 : lum < 0.06 ? 0.3 : lum < 0.35 ? 0.16 : 0.1;
    if (S.pattern === 'stripes' && key === 'saddle') out.lerp(lin(S.stripe), smooth(0.3, 0.8, Math.sin(Math.atan2(x, -z) * 22)) * 0.75);
  }
  switch (S.pattern) {
    case 'bars': if (key !== 'crest' && !(key === 'body' && c === S.breast)) {          // barred feathers (a light trace on the vertices for far views)
      const hackle = key === 'body' && hw > 0.04;
      FEAT.mode = 1; FEAT.c.copy(lin(S.bars)); FEAT.amt = hackle ? 0.35 : 0.85;
      if (!hackle) { const b = Math.sin((y + 0.012 * Math.sin(x * 40 + z * 30)) * 2 * Math.PI / 0.03); out.lerp(lin(S.bars), smooth(0.2, 0.7, b) * 0.2); }
    } break;
    case 'cuckoo': { const b = Math.sin((y + 0.01 * Math.sin(x * 35 + z * 25)) * 2 * Math.PI / (S.period || 0.034)); out.lerp(lin(S.bars), smooth(S.edge ? S.edge[0] : 0.0, S.edge ? S.edge[1] : 0.8, b) * (S.barTone || 0.75)); } break;      // (period, edge, barTone: the Cuckoo Silkie's since 15 Nov 2026)
    case 'stripes': if (key === 'body') {
      // a Brahma's cape (Audrey's photos): from the nape down over the shoulders, its hackle feathers each black down the middle
      // with a white edge, the throat and breast white; a hen's tail coverts the same. Mode 3: long pointed hackle feathers
      // there, each wholly in the cape or not, so its edge is ragged feather by feather (featherMode 3 + how wide the black is)
      const k = top / 0.55, ax = hc[0] - nb[0], ay = hc[1] - nb[1], az = hc[2] - nb[2], al = Math.hypot(ax, ay, az) || 1;
      const px = x - nb[0], py = y - nb[1], pz = z - nb[2], u = (px * ax + py * ay + pz * az) / (al * al);
      const ox = px - ax * u, oy = py - ay * u, oz = pz - az * u, front = oz / (Math.hypot(ox, oy, oz) || 1);
      const cr = S.capeR ?? 1;      // (15 Nov 2026, a Sussex's: capeR, how far it comes down over the shoulders; capeFront, how far it wraps round to the throat: a Brahma's 1 and [0, 0.55])
      let cape = u > 0 ? 1 - smooth(0.7, 0.96, u) : 1 - smooth(0.075 * k * cr, 0.135 * k * cr, Math.hypot(px, py * 0.8, pz));      // (up to the nape)
      cape *= 1 - 0.95 * smooth(S.capeFront ? S.capeFront[0] : 0.0, S.capeFront ? S.capeFront[1] : 0.55, front);
      if (!rooster && S.coverts && tp) cape = Math.max(cape, S.coverts * (1 - smooth(0.035 * k, 0.08 * k, Math.hypot(x - tp[0], (y - tp[1]) * 1.2, z - tp[2]))) * smooth(-0.03 * k, 0.0, y - tp[1]));
      if (rooster && c === S.saddle) cape = Math.max(cape, 0.55);
      if (cape > 0.01) { out.lerp(lin(S.stripe), (S.capeTone || 0.3) * cape); FEAT.mode = 3 + (S.capeW || 0.3); FEAT.c.copy(lin(S.stripe)); FEAT.amt = Math.min(1, cape); }
    } break;
    case 'splash': { const m = noise(x * 22 + 3, y * 22, z * 22); out.lerp(lin(S.spot), smooth(0.56, 0.66, m) * 0.9); } break;
    case 'paint': { const m = noise(x * 14 + 7, y * 14, z * 14 + 2); out.lerp(lin(S.spot), smooth(0.58, 0.64, m)); } break;
    case 'speckle': if (key !== 'tail' && key !== 'prim' && key !== 'saddle') {      // (15 Nov 2026, a Speckled Sussex, Audrey's choice for level 12: each feather tipped white with a black bar behind the tip, drawn feather by feather by the shader: mode 2; a hackle's only a small tip)
      FEAT.mode = 2; FEAT.c.copy(lin(S.spot)); FEAT.amt = key === 'body' && hw > 0.04 ? 0.45 : 1; } break;
    case 'pencilled': if (key === 'body' || key === 'wing' || key === 'legfeather') { FEAT.mode = 10; FEAT.c.copy(lin(S.dark)); FEAT.amt = key === 'body' && hw > 0.04 ? 0.4 : 0.7; } break;      // (a partridge hen's, drawn by the shader: mode 10)
    case 'laced': if (key === 'body' || key === 'wing' || key === 'legfeather') {      // (22 Nov 2026, the Polish's laced colours: each feather edged all round in S.dark, drawn by the shader: mode 11; the face's tiny feathers only a hint)
      FEAT.mode = 11; FEAT.c.copy(lin(S.dark)); FEAT.amt = key === 'body' && hw > 0.97 ? 0.35 : key === 'body' && hw > 0.04 ? (S.hackleLace ?? 0.8) : (S.lace ?? 1);
    } else if (key === 'crest' && S.crestLace) out.lerp(lin(S.dark), smooth(0.46, 0.66, noise(x * 45 + 5, y * 45, z * 45 + 3)) * S.crestLace);      // (a laced crest: its feathers' edges seen as flecks)
    break;
    case 'pencil': if (!(key === 'body' && hw > 0.04)) { const m = noise(x * 90, y * 90, z * 90); out.lerp(lin(S.dark), smooth(0.45, 0.75, m) * 0.7); } break;
  }
  const shade = 0.84 + 0.16 * smooth(0.15, 0.6, h) + (n - 0.5) * 0.07;      // a touch darker underneath, soft feather texture
  return out.multiplyScalar(shade);
}

function chickColour(S, legHex, beakHex, reg, x, y, z, hw, top, out) {
  if (reg === R.cleg) return out.copy(lin(legHex));
  if (reg === R.cbeak) return out.copy(lin(beakHex));
  const h = y / top;
  let c = reg === R.cwing ? (S.wing || S.down) : (hw > 0.5 && z > 0.035 && S.face ? S.face : h > 0.6 && S.top ? S.top : S.down);
  out.copy(lin(c));
  if (S.pattern === 'chipmunk' && reg !== R.cwing) {           // dark stripes down the back and through the eye
    const back = smooth(0.45, 0.7, h) * smooth(0.02, -0.03, z);
    const st = Math.max(smooth(0.006, 0.0, Math.abs(x)), smooth(0.005, 0.0, Math.abs(Math.abs(x) - 0.022)));
    out.lerp(lin(S.stripe), back * st * 0.9);
    if (hw > 0.5) out.lerp(lin(S.stripe), smooth(0.006, 0.0, Math.abs(y - 0.13)) * smooth(0.01, 0.025, Math.abs(x)) * 0.7);
  }
  if (S.pattern === 'splash' || S.pattern === 'paint') { const m = noise(x * 50 + 3, y * 50, z * 50); out.lerp(lin(S.spot), smooth(0.58, 0.66, m) * 0.9); }
  const n = noise(x * 120, y * 120, z * 120);
  return out.multiplyScalar(0.86 + 0.14 * smooth(0.2, 0.7, h) + (n - 0.5) * 0.06);
}

// the eyes, for shutting them in sleep: each vertex of an eyeball, pupil or catch-light (unpainted, on the head, amber, black or
// white) gets its eye's centre (x, y, z) and 1 (an amber eye in a ring of lid) or 2 (a bead eye); the rest 0. Asleep, an amber
// eye becomes a small dome of red lid inside the ring, and a bead eye sinks into the head: shut eyes
function eyeSpots(src, base, k, paint, si, sw) {
  const n = src.attributes.position.count, pos = src.attributes.position.array, out = new Float32Array(n * 4);
  const kind = new Int8Array(n), sum = { 1: [0, 0, 0, 0], [-1]: [0, 0, 0, 0] }, dark = { 1: [0, 0, 0, 0], [-1]: [0, 0, 0, 0] };
  const cs = base.itemSize;
  for (let i = 0; i < n; i++) {
    if (paint && paint.array[i]) continue;
    let hw = 0;
    for (let j = 0; j < 4; j++) if (si.array[i * 4 + j] === 2) hw += sw.array[i * 4 + j] / (sw.normalized ? 255 : 1);
    if (hw < 0.8) continue;
    const r = base.array[i * cs] * k, gg = base.array[i * cs + 1] * k, b = base.array[i * cs + 2] * k;
    const hi = Math.max(r, gg, b), lo = Math.min(r, gg, b);
    const t = hi < 0.02 ? 2 : lo > 0.75 ? 3 : (r > 0.3 && gg / r > 0.2 && gg / r < 0.45 && b / r < 0.12) ? 1 : 0;     // pupil, glint, iris
    if (!t) continue;
    kind[i] = t;
    const sd = pos[i * 3] >= 0 ? 1 : -1, acc = t === 1 ? sum[sd] : dark[sd];
    acc[0] += pos[i * 3]; acc[1] += pos[i * 3 + 1]; acc[2] += pos[i * 3 + 2]; acc[3]++;
  }
  for (let i = 0; i < n; i++) {
    if (!kind[i]) continue;
    const sd = pos[i * 3] >= 0 ? 1 : -1, c = sum[sd][3] ? sum[sd] : dark[sd];        // the eyeball's middle (bead eyes: the bead's)
    if (!c[3]) continue;
    out[i * 4] = c[0] / c[3]; out[i * 4 + 1] = c[1] / c[3]; out[i * 4 + 2] = c[2] / c[3]; out[i * 4 + 3] = sum[sd][3] ? 1 : 2;
  }
  return out;
}

// the geometry of one model in one breed's (or Silkie colour's) paint; shared by every bird that looks the same
export function paintedGeometry(model, breed, colour) {
  const M = MODELS[model];
  const key = breed + '/' + (colour || '');
  if (M.painted[key]) return M.painted[key];
  const src = M.geo, n = src.attributes.position.count;
  const pos = src.attributes.position.array, base = src.attributes.color, paint = src.attributes._paint;
  const si = src.attributes.skinIndex, sw = src.attributes.skinWeight;
  const col = new Float32Array(n * 3), c = new THREE.Color();
  const base_ = model.replace(/_lo$/, ''), rooster = base_.endsWith('_r'), chick = base_ === 'chick';
  let S;
  const PC = breed === 'pol' && POL[colour];      // (a Polish in one of its shelf colours)
  if (chick) S = breed === 'sil' ? Object.assign({}, SIL_CHICK[colour] || SIL_CHICK.white) : PC ? PC.chick : CHICK[breed];
  else if (breed === 'sil') { const s = SIL[colour] || SIL.white; S = rooster && s.rooster ? Object.assign({}, s, s.rooster) : s; }
  else S = PC ? PC[rooster ? 'r' : 'h'] : ADULT[base_];
  // (15 Nov 2026, mock-ups of new breeds for Audrey to look at before any model is made: a test page may lend a model another
  // paint, globalThis.__FF_MOCK = { orp_h: {...}, leg: { orp: '#...' } }; never set in the game)
  const MK = typeof globalThis !== 'undefined' && globalThis.__FF_MOCK;
  if (MK && !chick && MK[base_]) S = MK[base_];
  const legHex = (MK && !chick && MK.leg && MK.leg[breed]) || (chick && S.leg) || (breed === 'sil' ? '#55505c' : chick ? '#f0be42' : PC ? PC.leg : LEG[breed]);
  const beakHex = (chick && S.beak) || (breed === 'sil' ? '#757688' : '#e9b24c');
  const k = base.normalized ? 1 / 255 : 1;
  const fpat = new Float32Array(n * 4), fmode = new Float32Array(n), feathered = !chick && breed !== 'sil';
  for (let i = 0; i < n; i++) {
    const reg = paint ? paint.array[i] : 0;
    FEAT.mode = 0;
    if (!reg) { c.setRGB(base.array[i * 4] * k, base.array[i * 4 + 1] * k, base.array[i * 4 + 2] * k); }
    else {
      let hw = 0;
      for (let j = 0; j < 4; j++) if (si.array[i * 4 + j] === 2) hw += sw.array[i * 4 + j] / (sw.normalized ? 255 : 1);
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      if (chick) chickColour(S, legHex, beakHex, reg, x, y, z, hw, M.top, c);
      else adultColour(S, rooster, reg, x, y, z, hw, M.top, c, M.piv.head, M.piv.headc || M.piv.head, M.piv.tail);
    }
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    if (feathered && FEAT.mode) { fpat[i * 4] = FEAT.c.r; fpat[i * 4 + 1] = FEAT.c.g; fpat[i * 4 + 2] = FEAT.c.b; fpat[i * 4 + 3] = FEAT.amt; fmode[i] = FEAT.mode; }
  }
  let g = new THREE.BufferGeometry();
  for (const a of ['position', 'normal', 'skinIndex', 'skinWeight']) g.setAttribute(a, src.attributes[a]);
  if (base_ === 'pea_r') peacockTrain(g, src, M.piv.tail[2]);
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  // feather size (cm) per vertex for the scalloped feather texture (0: comb, beak, eyes, legs), and how much it belongs to the head
  const fs = new Float32Array(n), fh = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const reg = paint ? paint.array[i] : 0;
    let hw = 0;
    for (let j = 0; j < 4; j++) if (si.array[i * 4 + j] === 2) hw += sw.array[i * 4 + j] / (sw.normalized ? 255 : 1);
    fs[i] = chick || breed === 'sil' || (breed === 'pol' && reg === R.crest) ? 0 : FEATHER[reg] || 0; fh[i] = hw;      // Silkies and chicks are all fluff (and a Polish's crest)
    if (reg === R.legfeather && src.attributes._feat && src.attributes._feat.getX(i) > 0.01) fs[i] = 0;      // (a Brahma's modelled leg feathers)
  }
  g.setAttribute('featherSize', new THREE.BufferAttribute(fs, 1)); g.setAttribute('featherHead', new THREE.BufferAttribute(fh, 1));

  g.setAttribute('featherPattern', new THREE.BufferAttribute(fpat, 4)); g.setAttribute('featherMode', new THREE.BufferAttribute(fmode, 1));
  // featherUV: across and along each modelled feather (tail, sickles, flight feathers, crest; 0 elsewhere), and for the folded
  // wing how far back along it (0.02 at the shoulder .. 1 at the back, 0 off the wing), for its rows of feathers
  const fuv = new Float32Array(n * 3), F = src.attributes._feat;
  if (F) for (let i = 0; i < n; i++) { fuv[i * 3] = F.getX(i); fuv[i * 3 + 1] = F.getY(i); }
  if (!chick && breed !== 'sil' && paint) {
    let z0 = Infinity, z1 = -Infinity;
    for (let i = 0; i < n; i++) if (paint.array[i] === R.wing) { z0 = Math.min(z0, pos[i * 3 + 2]); z1 = Math.max(z1, pos[i * 3 + 2]); }
    for (let i = 0; i < n; i++) if (paint.array[i] === R.wing) fuv[i * 3 + 2] = 0.02 + 0.98 * (z1 - pos[i * 3 + 2]) / Math.max(1e-4, z1 - z0);
    if (S.wingLine) {         // (a Brahma: the black line along its side, under the folded wing (sunk in its fluff): where each
      // feather is from that line, across and along it (both straight, so drawn crisply whatever the mesh), from the wing's pivot
      const P = M.piv.wingL, k = M.top / 0.55, z0 = P[2] - 0.02 * k;
      for (let i = 0; i < n; i++) {
        const r = paint.array[i], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
        if (r === R.body || r === R.wing) { fuv[i * 3] = (y - (P[1] - 0.03 * k + 0.12 * (z - z0))) / k; fuv[i * 3 + 1] = (z0 - z) / k; }
        else if (r === R.legfeather && fuv[i * 3] <= 0.01) fuv[i * 3 + 1] = -1;
      }
    }
  }
  g.setAttribute('featherUV', new THREE.BufferAttribute(fuv, 3));
  g.setAttribute('eyeAt', new THREE.BufferAttribute(eyeSpots(src, base, k, paint, si, sw), 4));
  if (src.morphAttributes.position) { g.morphAttributes = src.morphAttributes; g.morphTargetsRelative = src.morphTargetsRelative; }      // (the peacock's fan)
  g.setIndex(src.index);
  g.boundingBox = src.boundingBox; g.computeBoundingSphere();
  let furSrc = src;
  if (bendsLegs(model)) {      // (legs that bend: rings cut in at the ankle, then their bones; the fluff over the feathers grown on the cut model)
    if (paint) g.setAttribute('_paint', new THREE.BufferAttribute(Uint8Array.from(paint.array), 1));
    const ky = ankleY(M.piv.legL[1]);
    for (const y of [ky + 0.009, ky - 0.009]) g = cutAt(g, y, legOnly(g));
    bendLegs(g, g.attributes.position.count, g.attributes.position.array, M.piv.legL[1], bonesOf(model).indexOf('shinL'));
    if (paint) { furSrc = { attributes: { position: g.attributes.position, _paint: g.attributes._paint }, index: g.index }; g.deleteAttribute('_paint'); }
  }
  const fur = furOf(model, breed);
  if (fur) g = addFur(g, furSrc, fur, M.piv.headc);
  return (M.painted[key] = g);
}

// ------------------------------------------------------------------ fur and fluff: the bird drawn again as stacked shells that grow outwards,
// each keeping only tiny dots, so together they make fine strands (Silkies get long hair-like fluff, chicks soft down)
// hair length (metres) per paint region, and how many shells
const FUR = {
  // clump: strands gather into tufts towards their tips; fine: thinner, denser strands; wave: a gentle curl
  // Silkies: long hair standing out (shorter round the face, so it stays clear)
  sil: { len: { [R.body]: 0.062, [R.crest]: 0.06, [R.tail]: 0.066, [R.wing]: 0.05, [R.prim]: 0.05, [R.legfeather]: 0.032 }, shells: 26, droop: 0.35,
         clump: 0.6, fine: 1.0, wave: 1.2, comb: 0.5, locks: 0.12, face: 0.7, under: 0.35 },
  chick: { len: { [R.down]: 0.009, [R.cwing]: 0.006 }, shells: 8, droop: 0.1, clump: 0.25, fine: 1.1, wave: 0.4, locks: 0.035 },
  // the other breeds: a short soft layer combed back over the feathers, so they look feathery rather than smooth
  // (thinner than before, and less extra fluff underneath, so the feathers show clearly and the birds look less bulky)
  // (a slight fluff over the feathers, from the same painted hair as the Silkies but short and fine (fluff: the tile's size,
  // 6 cm): short over the body, longer underneath and round the thighs, wispy at the outline; Orpingtons fluffiest)
  hen: { len: { [R.body]: 0.016, [R.wing]: 0.009, [R.crest]: 0.008, [R.legfeather]: 0.016 }, shells: 5, comb: 0.9, fine: 1.25, under: 1.5, fluff: 0.06 },
  orp: { len: { [R.body]: 0.022, [R.wing]: 0.011, [R.legfeather]: 0.016 }, shells: 6, comb: 0.75, fine: 1.15, under: 1.8, fluff: 0.06 },
  // the Light Brahma (Audrey's photos): the fluffiest of the feathered breeds, above all underneath, round the trousers and legs
  bra: { len: { [R.body]: 0.024, [R.wing]: 0.011, [R.legfeather]: 0.02 }, shells: 6, comb: 0.75, fine: 1.15, under: 2.3, fluff: 0.06 },
  // the Polish (from Audrey's photos, 29 Oct): a hen's short fluff over the feathers, and on the crest fine soft plumage
  // standing straight out all round (a round powder puff, not a Silkie's falling hair: "it looks like the silkies too
  // much"); a rooster's longer and falling over like a mop. Fine and straight: wispier than a Silkie's locks
  pol: { len: { [R.body]: 0.016, [R.wing]: 0.009, [R.crest]: 0.046, [R.legfeather]: 0.016 }, shells: 18, baseShells: 5, comb: 0.9, fine: 1.25, under: 1.5, fluff: 0.06, face: 0.85, faceR: 1.15, beak: 0.9,
         regions: { [R.crest]: { shells: 18, clump: 0.35, fine: 1.5, wave: 0.5, locks: 0.085, comb: 0.0 } } },
  pol_r: { len: { [R.body]: 0.016, [R.wing]: 0.009, [R.crest]: 0.078, [R.legfeather]: 0.016 }, shells: 18, baseShells: 5, comb: 0.9, fine: 1.25, under: 1.5, fluff: 0.06, face: 0.9, faceR: 1.2, beak: 0.9,
           regions: { [R.crest]: { shells: 18, clump: 0.55, fine: 1.5, wave: 0.9, locks: 0.085, comb: 0.12 } } },
  // the Lavender Araucana (21 Nov 2026, as its mock-up of 15 Nov): a hen's short fluff, and on its muffs, beard and tuft
  // (painted as crest) longer, wispy plumage
  // the Partridge Cochin (21 Nov 2026, as its mock-up of 15 Nov): the deepest, loosest fluff of all, above all underneath
  coc: { len: { [R.body]: 0.026, [R.wing]: 0.012, [R.legfeather]: 0.022 }, shells: 7, comb: 0.65, fine: 1.15, under: 1.9, fluff: 0.06 },      // (less underneath than the mock-up's 2.6: dark fluff hanging to the ground looked heavy and hid the feet)
  ara: { len: { [R.body]: 0.016, [R.wing]: 0.009, [R.crest]: 0.02, [R.legfeather]: 0.016 }, shells: 10, baseShells: 5, comb: 0.9, fine: 1.25, under: 1.5, fluff: 0.06,
         regions: { [R.crest]: { shells: 10, clump: 0.5, fine: 1.4, wave: 0.6, locks: 0.07, comb: 0.0 } } },
};
// (the peafowl: sleek, glossy, no fluff over their feathers: Audrey, 31 Oct, "a weird blurry layer around his feathers")
const FEATHER = { [R.body]: 3.1, [R.wing]: 2.4, [R.crest]: 1.3, [R.legfeather]: 1.3 };     // feather widths, cm (flight and tail feathers are modelled)
const furOf = (model, breed) => (typeof globalThis !== 'undefined' && globalThis.__FF_MOCK && globalThis.__FF_MOCK.fur && !model.startsWith('chick') && globalThis.__FF_MOCK.fur[breed]) ? { ...FUR.hen, ...globalThis.__FF_MOCK.fur[breed], len: Object.fromEntries(Object.entries(globalThis.__FF_MOCK.fur[breed].len || {}).map(([k, v]) => [R[k], v])) } :      // (15 Nov 2026: a mock-up's fluff, by region name)
  breed === 'pea' && !model.startsWith('chick') ? null : model.startsWith('chick') ? FUR.chick : breed === 'sil' ? FUR.sil : breed === 'orp' || breed === 'sus' ? FUR.orp : breed === 'bra' ? FUR.bra : breed === 'ara' ? FUR.ara : breed === 'coc' ? FUR.coc : breed === 'pol' ? (/_r(_lo)?$/.test(model) ? FUR.pol_r : FUR.pol) : FUR.hen;

function addFur(g, src, spec, headc, eyes) {
  const n = src.attributes.position.count, paint = src.attributes._paint.array, idx = src.index.array;
  const len = new Float32Array(n);
  const top = g.boundingBox.max.y, Pp = src.attributes.position.array;
  for (let i = 0; i < n; i++) {
    len[i] = spec.len[paint[i]] || 0;
    if (spec.comb && paint[i] === R.body) len[i] *= 1 + (spec.under ?? 0.9) * (1 - smooth(0.2, 0.42, Pp[i * 3 + 1] / top));    // soft fluff underneath and round the thighs
    if (spec.face && headc && (paint[i] === R.body || paint[i] === R.crest)) {        // short hair round the face, so it stays clear
      const d = Math.hypot(Pp[i * 3] - headc[0], Pp[i * 3 + 1] - headc[1] + 0.004, Pp[i * 3 + 2] - headc[2] - 0.022);
      const fr = spec.faceR || 1;                   // (a bigger face: the dog's)
      len[i] *= 1 - spec.face * (1 - smooth(0.03 * fr, 0.075 * fr, d));
    }
    if (spec.beak && headc && (paint[i] === R.body || paint[i] === R.crest)) {        // (a Polish: the hair kept off its beak, so the beak peeps out)
      const fr = spec.faceR || 1, d = Math.hypot(Pp[i * 3] - headc[0], Pp[i * 3 + 1] - headc[1] - 0.002, Pp[i * 3 + 2] - headc[2] - 0.06 * fr);
      len[i] *= 1 - spec.beak * (1 - smooth(0.018 * fr, 0.05 * fr, d));
    }
    if (spec.eyeClear && eyes) for (const e of eyes) {        // the hair round the eyes kept short, so the eyes show clearly
      const d = Math.hypot(Pp[i * 3] - e[0], Pp[i * 3 + 1] - e[1], Pp[i * 3 + 2] - e[2]);
      len[i] *= 1 - spec.eyeClear * (1 - smooth(0.014, 0.034, d));
    }
  }
  const furTris = [];
  for (let t = 0; t < idx.length; t += 3) if (len[idx[t]] > 0 && len[idx[t + 1]] > 0 && len[idx[t + 2]] > 0) furTris.push(idx[t], idx[t + 1], idx[t + 2]);
  const map = new Int32Array(n).fill(-1), furVerts = [];
  for (const v of furTris) if (map[v] < 0) { map[v] = furVerts.length; furVerts.push(v); }
  const K = spec.shells, m = furVerts.length, total = n + K * m;
  // (a region may have more layers than the rest, spec.regions[r].shells, the rest spec.baseShells: a Polish's long crest
  // hair needs many, its body's short fluff few, and every layer over the feathers costs a lot to draw)
  const Kv = new Float32Array(m);
  for (let j = 0; j < m; j++) { const R_ = spec.regions && spec.regions[paint[furVerts[j]]]; Kv[j] = R_ && R_.shells ? R_.shells : spec.baseShells || K; }
  const A = name => g.attributes[name];
  const pos = new Float32Array(total * 3), nrm = new Float32Array(total * 3), col = new Float32Array(total * 3);
  const si = new Uint8Array(total * 4), sw = new Uint8Array(total * 4), furT = new Float32Array(total), furLen = new Float32Array(total);
  const fs = new Float32Array(total), fh = new Float32Array(total), comb = new Float32Array(total).fill(spec.comb || 0);
  const style = new Float32Array(total * 4);
  for (let i = 0; i < total; i++) { style[i * 4] = spec.locks && spec.crisp ? -spec.crisp : spec.clump || 0; style[i * 4 + 1] = spec.fine || 1; style[i * 4 + 2] = spec.fluff ? -spec.fluff : spec.wave || 0; style[i * 4 + 3] = len[i % n] > 0 ? spec.tex || 0 : 0; }
  const P = A('position').array, N = A('normal').array, Cc = A('color').array, SI = A('skinIndex').array, SW0 = A('skinWeight').array;
  const SW = SW0 instanceof Float32Array ? Uint8Array.from(SW0, v => Math.round(v * 255)) : SW0;      // (weights in whole 255ths: bending legs' bones set in fractions)
  const FS = A('featherSize').array, FH = A('featherHead').array, FP = A('featherPattern').array, FM = A('featherMode').array, FU = A('featherUV').array;
  const fp = new Float32Array(total * 4), fm = new Float32Array(total), fu = new Float32Array(total * 3);
  const EA = A('eyeAt').array, ea = new Float32Array(total * 4);
  const copy = (dst, from) => {
    pos.set(P.subarray(from * 3, from * 3 + 3), dst * 3); nrm.set(N.subarray(from * 3, from * 3 + 3), dst * 3); col.set(Cc.subarray(from * 3, from * 3 + 3), dst * 3);
    si.set(SI.subarray(from * 4, from * 4 + 4), dst * 4); sw.set(SW.subarray(from * 4, from * 4 + 4), dst * 4); furLen[dst] = len[from];
    fs[dst] = FS[from]; fh[dst] = FH[from]; fp.set(FP.subarray(from * 4, from * 4 + 4), dst * 4); fm[dst] = FM[from];
    fu.set(FU.subarray(from * 3, from * 3 + 3), dst * 3); ea.set(EA.subarray(from * 4, from * 4 + 4), dst * 4);
  };
  for (let i = 0; i < n; i++) copy(i, i);
  for (let k = 1; k <= K; k++) for (let j = 0; j < m; j++) { const d = n + (k - 1) * m + j; copy(d, furVerts[j]); furT[d] = Math.min(1, k / Kv[j]); }
  // painted hair: tex (chicks) only shades the down; locks (Silkies) also shapes the fluff layers (a negative size marks it)
  for (let i = 0; i < total; i++) style[i * 4 + 3] = furLen[i] > 0 ? (spec.locks ? -spec.locks : spec.tex || 0) : 0;
  // a region with its own style (a Polish's crest: Silkie hair on a feathered bird)
  if (spec.regions) for (let i = 0; i < total; i++) {
    const R_ = spec.regions[paint[i < n ? i : furVerts[(i - n) % m]]]; if (!R_) continue;
    style[i * 4] = R_.clump; style[i * 4 + 1] = R_.fine; style[i * 4 + 2] = R_.wave; style[i * 4 + 3] = furLen[i] > 0 ? -R_.locks : 0; comb[i] = R_.comb;
  }
  // each layer: the triangles that have that many (a triangle: the most of its corners'), layer after layer
  const triK = new Float32Array(furTris.length / 3), offsets = [0];
  for (let t = 0; t < furTris.length; t += 3) triK[t / 3] = Math.max(Kv[map[furTris[t]]], Kv[map[furTris[t + 1]]], Kv[map[furTris[t + 2]]]);
  let count = 0;
  for (let k = 1; k <= K; k++) { for (let t = 0; t < triK.length; t++) if (triK[t] >= k) count += 3; offsets.push(count); }
  const index = new (total > 65535 ? Uint32Array : Uint16Array)(idx.length + count);
  index.set(idx, 0);
  let w = idx.length;
  for (let k = 1; k <= K; k++) for (let t = 0; t < triK.length; t++) if (triK[t] >= k) for (let c = 0; c < 3; c++) index[w++] = n + (k - 1) * m + map[furTris[t * 3 + c]];
  const f = new THREE.BufferGeometry();
  f.setAttribute('position', new THREE.BufferAttribute(pos, 3)); f.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  f.setAttribute('color', new THREE.BufferAttribute(col, 3));
  f.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); f.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
  f.setAttribute('furT', new THREE.BufferAttribute(furT, 1)); f.setAttribute('furLen', new THREE.BufferAttribute(furLen, 1));
  f.setAttribute('featherSize', new THREE.BufferAttribute(fs, 1)); f.setAttribute('featherHead', new THREE.BufferAttribute(fh, 1));
  f.setAttribute('furComb', new THREE.BufferAttribute(comb, 1)); f.setAttribute('furStyle', new THREE.BufferAttribute(style, 4));
  f.setAttribute('featherPattern', new THREE.BufferAttribute(fp, 4)); f.setAttribute('featherMode', new THREE.BufferAttribute(fm, 1));
  f.setAttribute('featherUV', new THREE.BufferAttribute(fu, 3)); f.setAttribute('eyeAt', new THREE.BufferAttribute(ea, 4));
  for (const name of Object.keys(g.attributes)) {        // (any others: the geese's feather lattices)
    if (f.attributes[name]) continue;
    const a = g.attributes[name], k = a.itemSize, src = a.array, dst = new src.constructor(total * k);
    dst.set(src.subarray(0, n * k), 0);
    for (let s = 1; s <= K; s++) for (let j = 0; j < m; j++) dst.set(src.subarray(furVerts[j] * k, furVerts[j] * k + k), (n + (s - 1) * m + j) * k);
    f.setAttribute(name, new THREE.BufferAttribute(dst, k, a.normalized));
  }
  f.setIndex(new THREE.BufferAttribute(index, 1));
  if (g.morphAttributes.position) {        // (the peacock's fan: the shells follow their own vertices; they're never on the train)
    for (const key of ['position', 'normal']) {
      if (!g.morphAttributes[key]) continue;
      f.morphAttributes[key] = g.morphAttributes[key].map(a => { const src = a.array, dst = new Float32Array(total * 3); dst.set(src.subarray(0, n * 3), 0);
        for (let s = 1; s <= K; s++) for (let j = 0; j < m; j++) dst.set(src.subarray(furVerts[j] * 3, furVerts[j] * 3 + 3), (n + (s - 1) * m + j) * 3);
        return new THREE.BufferAttribute(dst, 3); });
    }
    f.morphTargetsRelative = g.morphTargetsRelative;
  }
  f.boundingBox = g.boundingBox; f.computeBoundingSphere(); f.boundingSphere.radius += 0.04;
  f.userData.fur = { base: idx.length, offsets, shells: K, droop: spec.droop };
  FURRY.push(f); showShells(f);
  return f;
}

// how fine the strands are and how many shells are drawn, from how big a bird is on screen (fewer when zoomed out)
const FURRY = [];
// soft strand edges: blended by the graphics chip's antialiasing (alpha to coverage) instead of cut hard. Only with antialiasing
// on (the best two quality levels); ?hard turns it off to compare
let soft = false;
export function setSoftFur(on) {
  soft = !!on && !(typeof location !== 'undefined' && /[?&]hard\b/.test(location.search));
  BIRD_MAT.alphaToCoverage = soft; BIRD_MAT.defines = soft ? { SOFT_FUR: '' } : {}; furLook.cut.value = soft ? 0.04 : 0.45;
  BIRD_MAT.needsUpdate = true;
  for (const m of INDOOR) syncIndoor(m);
  if (GOOSE_MAT) syncGoose(GOOSE_MAT);
  syncSleep();
}
// a bird inside a house (a hen going in to lay) wears her own copy of the material, which shades whatever part of her is
// inside the house's box darker the deeper in it is: she goes into the shadow of the pop door, sits in the half light of the
// nest with her face at the window
const INDOOR = new Set();
// the page's own change to every material (the night colours): applied to the birds' material and to any made later
let materialHook = null;
export function setMaterialHook(f) { materialHook = f; f(BIRD_MAT); for (const m of INDOOR) f(m); if (SLEEP_MAT) f(SLEEP_MAT); if (GOOSE_MAT) f(GOOSE_MAT); }
// asleep (inside a coop at night): the same, with the eyes shut
let SLEEP_MAT = null;
// the geese: the same feathers in their own lattices (geese.js)
let GOOSE_MAT = null;
function syncSleep() {
  if (!SLEEP_MAT) return;
  SLEEP_MAT.alphaToCoverage = BIRD_MAT.alphaToCoverage; SLEEP_MAT.defines = Object.assign({}, BIRD_MAT.defines, { EYES_SHUT: '' }); SLEEP_MAT.needsUpdate = true;
}
function syncIndoor(m) {
  m.alphaToCoverage = BIRD_MAT.alphaToCoverage; m.defines = Object.assign({}, BIRD_MAT.defines, { INDOOR: '' }, m.userData.goose ? { GOOSE: '' } : {}); m.needsUpdate = true;
}
function syncGoose(m) {
  m.alphaToCoverage = BIRD_MAT.alphaToCoverage; m.defines = Object.assign({}, BIRD_MAT.defines, { GOOSE: '' }); m.needsUpdate = true;
}
export const furLook = { density: { value: 150 }, cut: { value: 0.45 }, shown: 1, tex: { value: null }, span: { value: 1 } };
// real hair detail painted for Silkies and chicks (silkie_hair.jpg, a seamless tile from stylized/hair_paint.py)
export function setHairTexture(t) {
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.needsUpdate = true;
  furLook.tex.value = t;
}     // cut: how much of a strand's soft edge is kept
function showShells(f) { const u = f.userData.fur; f.setDrawRange(0, u.base + u.offsets[Math.max(Math.min(2, u.shells), Math.round(u.shells * furLook.shown))]); }
export function setFurDetail(pixelsPerMetre, most = 1) {          // most: the quality level's limit (a struggling phone draws fewer)
  // strands at least a few screen pixels wide (thinner ones break into dots and shimmer), in a few fixed sizes so they don't
  // change while zooming
  // (28 Nov 2026, the grooming game on an iPad: "the quality of the chicken is low": seen that big her strands showed as
  // coarse streaks, so very close up they're finer still)
  const d = pixelsPerMetre > 1600 ? 360 : pixelsPerMetre > 1000 ? 280 : pixelsPerMetre > 600 ? 210 : pixelsPerMetre > 330 ? 150 : pixelsPerMetre > 180 ? 105 : 70;
  if (d !== furLook.density.value) furLook.density.value = d;
  // zoomed far out: fewer layers (at least 2), spread over the hair's length; fewest when the light models are worn
  const shown = Math.min(most, pixelsPerMetre > 330 ? 1 : pixelsPerMetre > 180 ? 0.5 : far ? 0.2 : 0.27);
  if (shown !== furLook.shown) { furLook.shown = shown; furLook.span.value = 1 / shown; for (const f of FURRY) showShells(f); }
}

// the birds' material: lit as before, with the shells' strands cut out of each layer and shaded darker towards the roots
function birdMaterial(indoor, goose) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  const inU = indoor ? { inMat: { value: new THREE.Matrix4() }, inLo: { value: new THREE.Vector3() }, inHi: { value: new THREE.Vector3() } } : null;
  m.userData.inU = inU;
  m.onBeforeCompile = sh => {
    sh.uniforms.furDensity = furLook.density; sh.uniforms.furCut = furLook.cut; sh.uniforms.hairTex = furLook.tex; sh.uniforms.furSpan = furLook.span;
    if (inU) Object.assign(sh.uniforms, inU);
    sh.vertexShader = sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef EYES_SHUT\nif (eyeAt.w > 0.5 && dot(eyeAt.xyz, eyeAt.xyz) > 1e-8) transformed = mix(transformed, eyeAt.xyz, eyeAt.w > 1.5 ? 0.94 : 0.2);\n#endif')
      .replace('#include <color_vertex>', '#include <color_vertex>\n#ifdef EYES_SHUT\nif (eyeAt.w > 0.5 && eyeAt.w < 1.5 && dot(eyeAt.xyz, eyeAt.xyz) > 1e-8) vColor.rgb = vec3(0.42, 0.075, 0.055);\n#endif')
      .replace('#include <common>', '#include <common>\n#ifdef GOOSE\nattribute vec3 gooseN;\nvarying vec3 vGN;\n#endif\n#ifdef EYES_SHUT\nattribute vec4 eyeAt;\n#endif\nuniform float furSpan;\nattribute float furT;\nattribute float furLen;\nattribute float featherSize;\nattribute float featherHead;\nattribute float furComb;\nattribute vec4 furStyle;\nvarying vec4 vStyle;\nvarying vec3 vRestN;\nattribute vec4 featherPattern;\nattribute float featherMode;\nvarying vec4 vPat;\nflat varying float vMode;\nvarying float vFur;\nvarying float vFurLen;\nvarying vec3 vRest;\nvarying float vFeather;\nvarying float vHead;\nvarying float vComb;\nattribute vec3 featherUV;\nvarying vec3 vFUV;\n#ifdef INDOOR\nvarying vec3 vWorldIn;\n#endif')
      .replace('#include <project_vertex>', '#include <project_vertex>\n#ifdef INDOOR\nvWorldIn = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#endif')
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>
        // painted hair (Silkies, chicks): when zoomed out and fewer layers are drawn, they are spread over the hair's full
        // length, so the far birds keep their fluffy outline
        float fT = (furStyle.w < 0.0 || furStyle.z < 0.0) ? min(1.0, furT * furSpan) : furT;
        #ifdef GOOSE
        vGN = gooseN;
        #endif
        // (vMode flat: each triangle one kind of feather. Smoothed from one region's kind to the next it passed through the
        // kinds between: 7 Dec 2026, a Brahma's cape edged by a glowing white line at night, the call ducks' "never dark" in it)
        vFUV = featherUV; vFur = fT; vFurLen = furLen; vRest = position; vFeather = featherSize; vHead = featherHead; vComb = furComb; vStyle = furStyle; vRestN = normal; vPat = featherPattern; vMode = featherMode;
        if (fT > 0.0) {
          vec3 nn = normalize(objectNormal), back = mix(vec3(0.0, -0.45, -1.0), vec3(0.0, -1.0, -0.2), smoothstep(0.1, 0.6, featherHead));
          transformed += nn * fT * furLen * (1.0 - 0.55 * furComb) + normalize(back) * fT * fT * furLen * 1.4 * furComb;
          transformed.y -= fT * fT * furLen * 0.35 * (1.0 - furComb);
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float furDensity; uniform float furCut; varying float vFur; varying float vFurLen; varying vec3 vRest; varying float vFeather; varying float vHead; varying float vComb; varying vec4 vStyle; varying vec3 vRestN; uniform sampler2D hairTex; varying vec4 vPat; flat varying float vMode;
        float fh13(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
        vec3 fh33(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
        varying vec3 vFUV;
        #ifdef GOOSE
        varying vec3 vGN;
        #endif
        #ifdef INDOOR
        uniform mat4 inMat; uniform vec3 inLo; uniform vec3 inHi; varying vec3 vWorldIn;
        #endif
        // a feather's local coordinates from its centre in the lattice: x across, y along (its tip, the part that shows, at +y);
        // stretch < 1 makes it long for its width, point narrows it towards the tip
        vec2 featherLocal(vec2 pp, vec2 ce, float stretch, float point) {
          vec2 l = (pp - ce) * vec2(1.0, 1.2 * stretch) / 0.64;
          return vec2(l.x * (1.0 + point * max(l.y, 0.0)), l.y);
        }
        // a feather's barbs: the very thin hairs lying side by side that make up its vane. u runs across the barbs (one unit is
        // the whole feather); count is how many a real feather has over that. Each barb is a fine bright strand with a thin dark
        // gap to the next, a little lighter or darker than its neighbours. Barbs finer than about three screen pixels can't be
        // drawn, so the count drops by halves as the feather gets smaller on screen, blended like a picture's smaller copies:
        // the vane still reads as fine strands at the line-up zoom, and shows every barb close up. Returns -1 .. 1 (0 = none)
        float barbLine(float x, float seed) {
          float v = fract(x), n = floor(x);
          float strand = smoothstep(0.0, 0.3, v) * smoothstep(1.0, 0.62, v);
          return (strand - 0.5) * 2.0 * (0.75 + 0.5 * fract(sin(n * 12.9898 + seed * 78.233) * 43758.5453));
        }
        float barbs(float u, float count, float seed) {
          float px = 1.0 / max(fwidth(u), 1e-5);                  // screen pixels across one unit of u
          float want = clamp(px / 3.2, 1.0, count), lv = log2(want);
          float L = floor(lv), n1 = exp2(L), f = fract(lv);
          float b = mix(barbLine(u * n1, seed + L), barbLine(u * n1 * 2.0, seed + L + 1.0), smoothstep(0.2, 0.9, f));
          return b * smoothstep(3.0, 7.0, want);                   // too few to read as strands: none
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float furShade = 1.0, sheenMul = 1.0;
        if (vStyle.w != 0.0) {
          // painted hair: the tile wrapped round the body from three sides (strands falling down the sides, back over the top);
          // red: how light the hair is, green: how far it stands out, blue: green squared
          vec3 pt = vRest / abs(vStyle.w), nw = pow(abs(normalize(vRestN)), vec3(4.0)); nw /= (nw.x + nw.y + nw.z);
          vec3 hair = texture2D(hairTex, vec2(pt.z, -pt.y), -1.0).rgb * nw.x + texture2D(hairTex, vec2(pt.x, -pt.z), -1.0).rgb * nw.y + texture2D(hairTex, vec2(pt.x, -pt.y), -1.0).rgb * nw.z;
          // how many of the tile's pixels fall in one screen pixel (the further away, the more the strands blur together)
          float tpp = max(length(fwidth(pt)) * 512.0, 1.0);
          if (vStyle.w < 0.0) {
            // Silkie hair: each fluff layer keeps the hair that reaches out that far, darker deeper in
            if (vFur > 0.0) {
              // close up: keep the hair that reaches this far out, with a soft edge. Further away the strands blur together,
              // so use the share of strands reaching this far out, from the average length (green) and how much it varies
              // (from blue, the average of length squared): the longest strands still show, thinly, instead of the fluff
              // shrinking to its average length (smooth blobs, a fleece)
              float lt = log2(tpp), spread = sqrt(max(hair.b - hair.g * hair.g, 0.0)) * 3.46;
              // (crisp, the dog's: a sharper edge kept to further away, so his long coat reads as strands, not a haze; the
              // Silkies, foxes and chicks have none: x is their clump, never below 0)
              float crisp = max(0.0, -vStyle.x);
              float near = clamp((hair.g - vFur) / ((0.05 + 0.05 * min(lt, 5.0)) * (1.0 - 0.75 * crisp)) + 0.5, 0.0, 1.0);
              float far = clamp((hair.g - vFur) / max(spread, 0.07) + 0.5, 0.0, 1.0);
              float cov = mix(near, far, smoothstep(2.5 + 2.5 * crisp, 4.0 + 2.5 * crisp, lt));
              if (cov < furCut) discard;
              #ifdef SOFT_FUR
              diffuseColor.a = cov;
              #endif
            }
            // zoomed out, the locks' light and dark would only make blotches (a fleece): even them out with distance
            furShade = mix(mix(0.42, 1.28, hair.r), 0.93, 0.35 * smoothstep(3.0, 5.5, log2(tpp))) * mix(0.78, 1.06, vFur);
          } else {
            furShade *= mix(0.42, 1.38, hair.r);
            // the down's own strands stand out only round the outline (and short near the body): no speckle across the middle
            float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
            if (vFur > 0.28 && facing > 0.42 + 0.25 * (1.0 - vFur)) discard;
          }
        }
        if (vFurLen > 0.0 && vStyle.w >= 0.0 && vFeather <= 0.0) {
          // tufts: strands lean in towards their tuft's middle as they grow, with a gentle wave
          float td = furDensity * 0.16, tt = vFur;
          vec3 tq = vRest * td, tcell = floor(tq), tmid = (tcell + 0.25 + 0.5 * fh33(tcell + 11.0)) / td;
          float tid = fh13(tcell + 5.0);
          vec3 rp = mix(vRest, tmid, vStyle.x * tt * tt);
          rp += vec3(sin(tt * 7.0 + tid * 6.28), 0.0, cos(tt * 6.0 + tid * 4.0)) * 0.0025 * vStyle.z * tt;
          vec3 q = rp * furDensity * vStyle.y, cell = floor(q), fr = q - cell;
          float h = fh13(cell + 7.0), strand = mix(0.5 + 0.5 * h, 0.4 + 0.6 * h, step(0.001, vStyle.x));
          if (tt > 0.0) {
            if (tt > strand) discard;
            vec3 c = 0.3 + 0.4 * fh33(cell);
            float rad = mix(0.52, 0.58, step(0.001, vStyle.x)) * (1.0 - mix(0.82, 0.55, step(0.001, vStyle.x)) * tt / strand), d = length(fr - c), fw = max(fwidth(d), 0.02) * step(0.001, vStyle.x);
            float cov = 1.0 - smoothstep(rad - fw, rad + fw, d);
            if (cov < furCut) discard;
            #ifdef SOFT_FUR
            diffuseColor.a = cov;
            #endif
          }
          float sleek = 1.0 - step(0.001, vStyle.x);
          furShade = mix(mix(0.68, 0.86, sleek), mix(1.13, 1.04, sleek), tt / strand) * (0.9 + 0.2 * h) * (0.94 + 0.12 * tid * vStyle.x);
          // locks: each tuft lighter in its middle and darker where it parts from the next one
          float lock = length((vRest - tmid) * td) ;
          furShade *= mix(1.0, mix(1.06, 0.84, smoothstep(0.18, 0.62, lock)), vStyle.x);
        }
        if (vFeather > 0.0) {
          // overlapping feathers like roof tiles, in rows running back along the body: the front feather lies on top, so each
          // shows its tip. Body feathers are rounded with a slight point; down the neck the hackles are long, narrow and
          // pointed; the folded wing has small coverts over the shoulder and a band of long flight feathers behind
          // (mode 3, a Brahma's cape: long pointed hackle feathers over the shoulders too)
          float capeA = (vMode > 2.5 && vMode < 3.5) ? vPat.a : 0.0;
          float wingT = vFUV.z, neck = wingT > 0.0 ? 0.0 : max(smoothstep(0.15, 0.45, vHead), smoothstep(0.02, 0.12, capeA));
          float flight = wingT > 0.0 ? smoothstep(0.52, 0.56, wingT) : 0.0;
          #ifdef GOOSE
          float size = vFeather * mix(1.0, 0.17, neck) * 0.017 * mix(1.0, 0.72, step(0.001, wingT) * (1.0 - flight));
          #else
          float size = vFeather * mix(1.0, 0.42, vHead) * 0.017 * mix(1.0, 0.72, step(0.001, wingT) * (1.0 - flight));
          #endif
          // smaller feathers on the breast and underneath, larger over the back and sides
          if (wingT <= 0.0) size *= mix(1.0, mix(0.82, 1.22, smoothstep(0.08, -0.12, vRest.z)), 1.0 - neck);
          #ifdef GOOSE
          // a goose: broad rounded feathers in rows back along the body, and small ones in rows up the long curved neck
          // (round the body's middle, 28 cm up; round the neck's own line, from the model: across, forward of it, how far up)
          float stretch = mix(mix(1.0, 0.85, neck), 1.0, flight), point = mix(mix(0.12, 0.3, neck), 0.3, flight);
          vec2 pb = vec2(atan(vRest.x, vRest.y - 0.28) * 0.13, -vRest.z);
          vec2 pn = vec2(atan(vGN.x, vGN.y) * 0.035, -vGN.z * 0.8);
          #else
          float stretch = mix(mix(1.0, 0.5, neck), 1.0, flight), point = mix(mix(0.15, 1.2, neck), 0.3, flight);
          vec2 pb = vec2(atan(vRest.x, vRest.y - 0.2) * 0.11, -vRest.z);
          vec2 pn = vec2(atan(vRest.x, vRest.z - 0.1) * 0.05, -vRest.y * 0.55);
          // (a Brahma's cape: round the neck by distance, not angle, so its feathers keep their size out over the shoulders,
          // and parted at the throat (white) rather than down the back)
          // (round a line leaning forward up the neck, as a Brahma's neck does, so the pattern never gathers into a point at the nape)
          if (capeA > 0.0) { float zc = 0.1 + (vRest.y - 0.4) * 0.6; pn = vec2(atan(vRest.x, zc - vRest.z) * max(length(vec2(vRest.x, vRest.z - zc)), 0.045) * 1.5, -vRest.y * 0.34); }      // (long and narrow, hanging down)
          #endif
          vec2 pp = mix(pb, pn, neck) / size;
          pp *= mix(vec2(1.0), vec2(0.62, 0.3), flight);          // flight feathers: wider apart and three times as long
          float best = 1e9, id = 0.0, row0 = floor(pp.y / 0.5); vec2 lp = vec2(0.0, 1.0);
          for (int k = -1; k <= 1; k++) {
            float row = row0 + float(k), off = mod(row, 2.0) * 0.5, col0 = floor(pp.x - off);
            for (int c = 0; c <= 1; c++) {
              vec2 ce = vec2(col0 + float(c) + off + 0.5, row * 0.5);
              vec2 l = featherLocal(pp, ce, stretch, point);
              if (length(l) < 1.0 && row < best) { best = row; id = fh13(vec3(ce, 3.0)); lp = l; }
            }
          }
          // the feathers lying over this one (rows further forward) each cast a soft shadow just past their edge
          float over = 9.0;
          for (int k = -1; k <= 1; k++) {
            float row = row0 + float(k), off = mod(row, 2.0) * 0.5, col0 = floor(pp.x - off);
            if (row >= best) continue;
            for (int c = 0; c <= 1; c++) over = min(over, length(featherLocal(pp, vec2(col0 + float(c) + off + 0.5, row * 0.5), stretch, point)));
          }
          float across = lp.x, along = lp.y;
          // a softly ragged edge, where the barbs end
          float t = length(lp) + 0.025 * sin(atan(lp.y, lp.x) * 19.0 + id * 40.0) * smoothstep(0.6, 0.95, length(lp));
          float aa = max(fwidth(t), 0.02);
          // a slight fluff over the feathers (the outer layers): fine soft strands from the painted hair, short across the body
          // and wispier at the outline, so the feathers below still show (green: how far each strand reaches out, blue: that
          // squared, for its spread when the strands blur together further away)
          float fluff = 1.0;
          if (vFur > 0.0 && vStyle.z < 0.0) {
            vec3 hp = vRest / (-vStyle.z), hw = pow(abs(normalize(vRestN)), vec3(4.0)); hw /= (hw.x + hw.y + hw.z);
            vec3 hair = texture2D(hairTex, vec2(hp.z, -hp.y), -0.5).rgb * hw.x + texture2D(hairTex, vec2(hp.x, -hp.z), -0.5).rgb * hw.y + texture2D(hairTex, vec2(hp.x, -hp.y), -0.5).rgb * hw.z;
            float facing = abs(dot(normalize(vNormal), normalize(vViewPosition)));
            // (7 Dec 2026, Audrey, a Cochin seen close in the arcade at night: "This chicken has like a transparent layer of
            // feathers around her": round her outline the outer layers are seen edge on, their strands blurred together (the
            // far blend) into a half-there veil the snow showed through, widest under the fluffiest breeds. Now the outline's
            // fuzz is a little shorter than face-on's, and its strands solid, with a soft edge: a soft outline, no veil)
            float rim = 1.0 - smoothstep(0.12, 0.5, facing);
            float reach = mix(0.75, 0.6, rim);                                   // seen face-on, a shorter soft fuzz; edge on, shorter still
            float lt = log2(max(length(fwidth(hp)) * 512.0, 1.0)), spread = sqrt(max(hair.b - hair.g * hair.g, 0.0)) * 3.46;
            // (7 Dec 2026, Audrey, a Cochin seen close in the arcade at night: "This chicken has like a transparent layer of
            // feathers around her": close up, each strand faded out over a wide band of its length, so the fluff's outer layers
            // were mostly half-there, a veil the snow showed through. Now a strand is whole up to its tip, its edge softened
            // over about a pixel: the same reach, solid)
            float hx = hair.g * reach - vFur;
            float near = clamp(hx / max(fwidth(hx) * 1.2, 0.004 + 0.012 * min(lt, 5.0)) + 0.5, 0.0, 1.0);
            float far = clamp(hx / max(spread * reach, 0.07) + 0.5, 0.0, 1.0);
            float cov = mix(near, far, smoothstep(2.5, 4.0, lt));
            cov = mix(cov, smoothstep(0.3, 0.6, cov), rim);
            if (cov < furCut) discard;
            #ifdef SOFT_FUR
            diffuseColor.a = cov;
            #endif
            fluff = mix(0.76, 1.14, hair.r) * mix(0.92, 1.08, vFur);
          }
          // how big a feather is on screen: when small (the line-up and further), its light and shade are drawn stronger so
          // the feathers still show instead of blending into a flat colour
          float fpx = 1.0 / max(length(fwidth(pp)), 1e-4), boost = 1.0 - smoothstep(12.0, 40.0, fpx);
          float onTop = 1.0 + 0.8 * boost;
          if (vMode > 0.5 && vMode < 1.5) diffuseColor.rgb = mix(diffuseColor.rgb, vPat.rgb, onTop * vPat.a * smoothstep(-0.35, 0.35, sin(along * 11.0 + abs(across) * 2.0)));
          else if (vMode > 1.5 && vMode < 2.5) {     // (2, a Speckled Sussex, 15 Nov 2026; no bird used 2 before: most feathers with a white spot at the tip (vPat; a hackle's smaller), a black bar behind it, the overlap a little darker)
            float on = step(0.3, fract(id * 7.31)), wob = 0.05 * sin(across * 5.0 + id * 31.0), big = mix(0.12, 0.0, vPat.a);
            float tip = smoothstep(0.52 + big, 0.64 + big, along + wob) * smoothstep(1.02, 0.9, t) * smoothstep(0.8, 0.5, abs(across));
            float bar = smoothstep(0.3 + big, 0.42 + big, along + wob) * (1.0 - tip) * smoothstep(0.9, 0.6, abs(across));
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.55, min(1.0, onTop * 0.3) * smoothstep(0.2, -0.7, along));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.01, 0.009), on * 0.8 * bar);
            diffuseColor.rgb = mix(diffuseColor.rgb, vPat.rgb, on * tip);
          }
          else if (vMode > 9.5 && vMode < 10.5) {     // (10, a partridge hen's fine pencilling, 21 Nov 2026: two or three dark rings in each feather following its outline, the tip clear)
            float rings = smoothstep(0.3, 0.8, sin(t * 26.0 + 0.6 + id * 2.0)) * smoothstep(0.98, 0.86, t);
            diffuseColor.rgb = mix(diffuseColor.rgb, vPat.rgb, vPat.a * (1.0 - 0.5 * boost) * rings);      // (fainter when the feathers are small on screen: from the farm's usual distance the rings read as a fine texture, not a busy pattern)
          }
          else if (vMode > 10.5 && vMode < 11.5) {     // (11, laced, 22 Nov 2026: each feather edged all round in vPat, its ground colour inside, a little darker where the next feather lies over it)
            diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.62, 0.6 * smoothstep(0.2, -0.7, along));
            float pole = mix(smoothstep(0.015, 0.055, length(vec2(vRest.x, vRest.y - 0.2))), 1.0, max(neck, step(0.001, wingT)));      // (fading where the rows of feathers meet in a whorl: the breast's front and under the tail)
            diffuseColor.rgb = mix(diffuseColor.rgb, vPat.rgb, vPat.a * pole * smoothstep(0.63 - aa, 0.74 + aa, t));
          }
          else if (capeA > 0.0) {          // each cape feather black down its middle, edged white all round (its tip too)
            float w = clamp(vMode - 3.0, 0.1, 0.49), on = step(0.1 + 0.8 * fract(id * 5.37), capeA);
            diffuseColor.rgb = mix(diffuseColor.rgb, vPat.rgb, on * smoothstep(w + 0.09, w - 0.04, abs(across)) * smoothstep(0.9, 0.74, t) * smoothstep(-0.99, -0.7, along));
          }
          if (vMode > 7.5 && vMode < 8.5) {     // a Brahma: the black of its folded wing's flight feathers, a line along its side
            float band = smoothstep(0.017, 0.008, abs(vFUV.x)) * smoothstep(0.0, 0.03, vFUV.y) * smoothstep(0.16, 0.12, vFUV.y) * smoothstep(0.05, 0.08, abs(vRest.x));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012), band * smoothstep(0.74, 0.5, abs(across)) * smoothstep(0.97, 0.84, t));
          }
          else if (vMode > 3.5 && vMode < 10.5) diffuseColor.rgb = mix(diffuseColor.rgb, vMode > 5.5 ? diffuseColor.rgb * 0.55 : vPat.rgb, min(1.0, onTop * vPat.a) * smoothstep(0.2, -0.7, along));      // (6, a sheen over the body: the overlap darker, not the sheen's colour)
          // the vane's barbs: thin strands slanting from the quill towards the tip, lying side by side (the two halves of the
          // vane meet at the quill in a V); their ends make the feather's edge finely ragged
          float ph = (along * 0.85 - abs(across)) * 30.0;
          float barb = barbs(along * 0.42 - abs(across) * 0.5, 120.0, id * 17.0 + step(0.0, across));
          t += 0.035 * barb * smoothstep(0.7, 1.0, t);
          // the quill: a thin pale shaft down the middle, fading before the tip
          float qa = max(fwidth(across), 0.004);
          float qw = max(0.05, 0.8 * qa);
          float quill = (1.0 - smoothstep(qw, qw + 1.5 * qa, abs(across))) * smoothstep(0.85, 0.2, along) * smoothstep(-1.0, -0.6, along) * (0.05 / qw);
          // here and there the vane parts: a thin dark gap between barbs on one side
          float side = step(0.5, fract(id * 7.13)) * 2.0 - 1.0, sp = fract(ph / 6.2832 / 7.0 + id * 3.7);
          float split = step(0.55, fract(id * 13.7)) * step(0.0, across * side) * smoothstep(0.3, 0.6, abs(across))
                      * (1.0 - smoothstep(0.0, 0.06 + fwidth(sp), abs(sp - 0.5))) * (1.0 - smoothstep(0.6, 1.7, fwidth(ph)));
          // each feather: lit across its rounded middle and lighter towards its tip, a light rim just inside its edge, a crisp
          // dark edge line, and the shadow of the feathers lying over it, so every feather stands out from the next
          float edge = smoothstep(1.0 - 2.5 * aa - 0.05, 1.0 - 0.5 * aa, t);
          float rim = smoothstep(0.62, 0.86, t) * (1.0 - edge);
          float shadow = 1.0 - smoothstep(1.0, 1.5, over);
          // (soft, not outlined: the shadow and the light tip make the overlap, the edge line is only a hint, else they read as scales)
          furShade *= (0.86 + 0.2 * (1.0 - t * t)) * (0.9 + 0.16 * smoothstep(-0.3, 0.95, along)) * (1.0 + 0.1 * rim) * mix(1.0, 0.8 - 0.12 * boost, edge)
                    * mix(1.0, 0.6 - 0.2 * boost, shadow * shadow) * (0.88 - 0.06 * boost + (0.24 + 0.12 * boost) * id)
                    * (1.0 + 0.17 * barb * smoothstep(-0.6, 0.2, along)) * (1.0 + 0.2 * quill) * (1.0 - 0.3 * split);
          // (6, an Ayam Cemani: the sheen catches each feather across its middle towards the tip, not the edges or where
          // the next feather lies over it, so a black bird shows its feathers as in Audrey's photos rather than a smooth gloss)
          if (vMode > 5.5) sheenMul = (0.25 + 0.95 * (1.0 - t * t) * smoothstep(-0.75, 0.35, along)) * mix(1.0, 0.6, edge) * mix(1.0, 0.35, shadow * shadow) * (0.55 + 0.9 * id * id);
          // where the coverts end, a soft shadow over the flight feathers
          if (wingT > 0.0) furShade *= mix(0.72, 1.0, smoothstep(0.54, 0.62, wingT) + (1.0 - flight));
          #ifdef GOOSE
          furShade = mix(1.0, furShade, 0.5);            // a goose's feathers lie smooth and soft: their rows only a gentle texture
          // the neck's furrows: the small feathers lie in ridges running down it (not on the head)
          float furrow = neck * (1.0 - smoothstep(0.25, 0.31, vGN.z)) * smoothstep(0.0, 0.04, vGN.z);
          float ridge = sin(atan(vGN.x, vGN.y) * 15.0 + 0.6 * sin(vGN.z * 40.0));
          furShade *= 1.0 + furrow * (0.2 * ridge - 0.08 * smoothstep(0.7, 1.0, abs(ridge)));
          #endif
          furShade *= fluff;
          furShade = mix(furShade, 1.0, (vMode < 7.5 ? 0.85 : 0.7) * smoothstep(6.0, 7.0, vMode) * step(vMode, 10.5) * (1.0 - smoothstep(0.05, 0.3, capeA)));      // (11, laced: not softened)      // (8: a Brahma's soft white plumage; 7: the call ducks' smooth white)
        }
        if (vFUV.x > 0.01 && vFeather <= 0.0) {
          // a modelled feather (tail, sickles, saddle hackles, flight feathers, crest): a pale quill down the middle, barbs
          // slanting to the tip, darker towards its edges, a lighter edge line that parts it from the feather behind, and
          // a gap in the vane here and there
          float ac = (vFUV.x - 0.5) / 0.45, al = vFUV.y, qa = max(fwidth(ac), 0.01);
          float quill = (1.0 - smoothstep(0.06, 0.06 + 1.5 * qa, abs(ac))) * smoothstep(0.97, 0.55, al);
          float ph = (al * 48.0 - abs(ac) * 2.2) * 6.2832;
          float bamp = 1.0 - smoothstep(0.7, 1.7, fwidth(ph));
          float sp = abs(fract(al * 5.0 + floor(vRest.x * 400.0 + vRest.z * 300.0) * 0.37) - 0.5);
          float split = step(0.0, ac) * smoothstep(0.35, 0.7, abs(ac)) * (1.0 - smoothstep(0.0, 0.02 + fwidth(al) * 5.0, sp)) * bamp;
          float rimL = smoothstep(0.82, 0.95, abs(ac));
          // the barbs: hundreds of thin strands slanting from the quill towards the tip, side by side
          float barb = barbs(al - abs(ac) * 0.06, 260.0, step(0.0, ac) + floor(vRest.y * 300.0));
          furShade *= (1.0 + 0.2 * barb) * mix(1.0, 0.82, smoothstep(0.4, 0.9, abs(ac))) * (0.92 + 0.12 * al) * (1.0 - 0.35 * split);
          diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * 1.5 + 0.07, vec3(1.0)), 0.6 * quill + 0.35 * rimL);
          if (vMode > 8.5 && vMode < 9.5) {
            // a peacock's train feather (31 Oct): its eye at the broad tip (its v runs back from the tip, 0.75 m to 1, so every
            // eye is the same size): a blue heart in green-teal, in gold, in copper; below it the loose bronze-green barbs
            float dm = length(vec2(ac * 0.08, (al - 0.9067) * 0.75 * 0.86)), ea = max(fwidth(dm), 0.0006);      // (ac: across in metres of 8 cm, the feather's 'feat' u made so; the eye a little taller than wide)
            // the vane: bronze-green, golden towards the eye (31 Oct: "A fuller fan")
            vec3 eyeC = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.3, 1.15, 0.55), smoothstep(0.45, 0.85, al) * 0.5 * (1.0 - smoothstep(0.042, 0.06, dm)));
            // the eye, from outside in (her photos): a thin golden-green ring, bronze, turquoise, the deep blue heart
            eyeC = mix(eyeC, vec3(0.6, 0.56, 0.06), 1.0 - smoothstep(0.036 - ea, 0.036 + ea, dm));
            eyeC = mix(eyeC, vec3(0.34, 0.12, 0.012), 1.0 - smoothstep(0.0315 - ea, 0.0315 + ea, dm));
            eyeC = mix(eyeC, vec3(0.012, 0.45, 0.4), 1.0 - smoothstep(0.024 - ea, 0.024 + ea, dm));
            eyeC = mix(eyeC, vec3(0.008, 0.04, 0.42), 1.0 - smoothstep(0.0145 - ea, 0.0145 + ea, dm));
            diffuseColor.rgb = eyeC;
          }
        }
        diffuseColor.rgb *= furShade;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        if (vMode > 4.5 && vMode < 10.5) roughnessFactor = (vMode > 5.5 && vMode < 8.5) ? 0.64 : vMode > 8.5 ? 0.55 : 0.34;      // (9, a peacock's train: soft, not plastic)`)
      .replace('#include <opaque_fragment>', `if (vMode > 4.5 && vMode < 10.5) {        // glossy tail feathers: a coloured sheen at glancing angles
          float fr = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
          outgoingLight += vPat.rgb * vPat.a * ((vMode > 5.5 && vMode < 8.5) ? (0.05 + fr * fr * 0.5) * sheenMul : 0.04 + fr * fr * 0.6);
        }
        if (vMode > 8.5 && vMode < 9.5 && vFUV.x > 0.01) {      // (a peacock's train: a shimmer, green to gold, moving as he turns)
          float fr9 = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
          float sh9 = 0.5 + 0.5 * sin(fr9 * 7.0 + vFUV.y * 11.0 + vRest.x * 23.0);
          outgoingLight += mix(vec3(0.02, 0.13, 0.08), vec3(0.13, 0.12, 0.03), sh9) * (0.35 + 0.65 * fr9) * 0.8;
          outgoingLight = max(outgoingLight, diffuseColor.rgb * 0.55);      // (his fan stood up in the light: never dull)
        }
        if (vMode > 6.5 && vMode < 7.5) outgoingLight = max(outgoingLight, diffuseColor.rgb * 0.42);      // (7, the call ducks: white all over, never dark in a fold or under the tail)
        if (vFurLen > 0.0) {
          float rim = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
          outgoingLight += diffuseColor.rgb * rim * rim * (0.08 + 0.16 * vFur) * step(0.001, vStyle.x);
        }
        #ifdef INDOOR
        {   // inside the house: darker the deeper in (the shadow of the pop door's passage, the half light of the nest)
          vec3 lp = (inMat * vec4(vWorldIn, 1.0)).xyz, dd = min(lp - inLo, inHi - lp);
          float depth = min(min(dd.x, dd.y), dd.z);
          outgoingLight *= mix(1.0, 0.38, smoothstep(0.0, 0.24, depth));
        }
        #endif
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'bird-fur' + (goose ? '-goose' : '');
  m.userData.goose = !!goose;
  return m;
}
const BIRD_MAT = birdMaterial(false);
// for the farm's other furry animals (the foxes): the same fur material and drawing, and the fur builder
export { addFur, R };
export function furMaterial() { return BIRD_MAT; }
// a copy of the fur material that shades whatever is inside a box darker the deeper in (a fox in its den's tunnel)
export function indoorMaterial() { const m = birdMaterial(true); if (materialHook) materialHook(m); syncIndoor(m); INDOOR.add(m); return m; }
export function gooseMaterial() {
  if (!GOOSE_MAT) { GOOSE_MAT = birdMaterial(false, true); if (materialHook) materialHook(GOOSE_MAT); syncGoose(GOOSE_MAT); }
  return GOOSE_MAT;
}
export function gooseIndoorMaterial() { const m = birdMaterial(true, true); if (materialHook) materialHook(m); syncIndoor(m); INDOOR.add(m); return m; }
export function furHooks(mesh) { mesh.onBeforeRender = keepAlpha; mesh.onAfterRender = writeAlpha; }
export function modelFor(breed, kind) { return kind === 'chick' ? 'chick' : breed + (kind === 'rooster' ? '_r' : '_h'); }

const RIGS = [];
let far = false;
// zoomed far out, every bird wears its light version (a third of the triangles)
export function setFar(on) {
  if (on === far) return;
  far = on;
  for (const r of RIGS) if (r.lo) { r.mesh.visible = !far; r.lo.visible = far; }
}

// a hop, by its progress h (0..1; -1 not hopping): height y (0..1 of the jump), crouch before the push off, rise (taking
// off), legs tucked up in the air, reaching down before landing, and the squash as she lands
function hopCurve(h) {
  const H = { y: 0, crouch: 0, rise: 0, tuck: 0, reach: 0, squash: 0 };
  if (!(h >= 0)) return H;
  H.crouch = h < 0.2 ? Math.sin(h / 0.2 * Math.PI / 2) : h < 0.28 ? 1 - (h - 0.2) / 0.08 : 0;
  if (h > 0.24 && h < 0.86) {
    const a = (h - 0.24) / 0.62;
    H.y = Math.sin(a * Math.PI);
    H.rise = a < 0.4 ? Math.sin(a / 0.4 * Math.PI) : 0;
    H.tuck = a > 0.1 && a < 0.72 ? Math.sin((a - 0.1) / 0.62 * Math.PI) : 0;
    H.reach = a > 0.62 ? Math.sin((a - 0.62) / 0.38 * Math.PI / 2) : 0;
  }
  if (h >= 0.86) { const l = (h - 0.86) / 0.14; H.squash = Math.sin(l * Math.PI) * (1 - 0.3 * l); H.reach = Math.max(0, 1 - l * 2.5); }
  return H;
}

// with soft strand edges the fluff's see-through amount must only steer the antialiasing: it is kept out of the picture's own
// see-through channel, or the page behind would show through the birds
const keepAlpha = r => { if (soft) r.getContext().colorMask(true, true, true, false); }, writeAlpha = r => { if (soft) r.getContext().colorMask(true, true, true, true); };

export class Rig {
  constructor(breed, kind, colour) {
    this.model = modelFor(breed, kind); this.heavy = this.model === 'pea_r';      // (heavy: the peacock's long train, pose)
    const M = MODELS[this.model], P = M.piv;
    this.mesh = new THREE.SkinnedMesh(paintedGeometry(this.model, breed, colour), BIRD_MAT);
    this.mesh.receiveShadow = true;
    this.lo = MODELS[this.model + '_lo'] ? new THREE.SkinnedMesh(paintedGeometry(this.model + '_lo', breed, colour), BIRD_MAT) : null;
    for (const m of [this.mesh, this.lo]) if (m) { m.onBeforeRender = keepAlpha; m.onAfterRender = writeAlpha; }
    this.bones = {}; this.rest = {};
    this.peafowl = isPea(this.model);      // (their own walk: longer slower strides)
    this.bends = bendsLegs(this.model);      // (the legs folding at the top and the ankle, the feet planted, the toes curling)
    const names = bonesOf(this.model), par = { ...PARENT, tail2: 'tail', tail3: 'tail2', shinL: 'legL', shinR: 'legR', footL: 'shinL', footR: 'shinR' };      // (the peacock's train: two more bones along it; the ankles and feet)
    const side = name => P[/L$/.test(name) ? 'legL' : 'legR'];
    const at = name => name === 'tail2' || name === 'tail3' ? [0, 0.1, P.tail[2] - TRAIN_J[name === 'tail2' ? 0 : 1]] : /^shin/.test(name) ? [side(name)[0], ankleY(side(name)[1]), 0.005] : /^foot/.test(name) ? [side(name)[0], FOOT_Y, 0.01] : P[name] || P.root;
    const list = names.map(name => {
      const b = new THREE.Bone(); b.name = name;
      const p = at(name), q = par[name] ? at(par[name]) : [0, 0, 0];
      b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      this.bones[name] = b; this.rest[name] = b.position.clone();
      return b;
    });
    for (const name of names) if (par[name]) this.bones[par[name]].add(this.bones[name]);
    this.mesh.add(this.bones.root);
    this.mesh.updateMatrixWorld(true);
    const skeleton = new THREE.Skeleton(list);
    this.mesh.bind(skeleton);
    if (this.lo) {                         // the light version moves with the same bones
      this.lo.updateMatrixWorld(true); this.lo.bind(skeleton, this.lo.matrixWorld);
      this.lo.receiveShadow = true; this.lo.userData.moves = true;
      this.mesh.visible = !far; this.lo.visible = far;
    }
    RIGS.push(this);
    this.shank = (P.legL ? P.legL[1] : 0.1);
    this.scale = M.top; this.chick = kind === 'chick';
    for (const b of list) b.userData.moves = true;
    this.mesh.userData.moves = true;
  }
  // inside a house: box = { inv (world to the house's frame), lo, hi } shades her darker the deeper in she is; null: outside again
  indoor(box) {
    if (box && this.mesh.morphTargetInfluences) box = null;      // (nor the indoor shader: the peacock never goes in)
    if (box) {
      if (!this.inMat) { this.inMat = birdMaterial(true); if (materialHook) materialHook(this.inMat); syncIndoor(this.inMat); INDOOR.add(this.inMat); }
      const u = this.inMat.userData.inU; u.inMat.value.copy(box.inv); u.inLo.value.copy(box.lo); u.inHi.value.copy(box.hi);
    }
    const m = box ? this.inMat : BIRD_MAT;
    for (const me of [this.mesh, this.lo]) if (me) me.material = m;
    this.shut = false;
  }
  // eyes shut (asleep) or open again
  sleepy(on) {
    if (on && this.mesh.morphTargetInfluences) return;      // (not the peacock: the shut-eyed shader has no room for his train's shapes; he tucks his head away)
    if (!!on === !!this.shut) return;
    if (on && !SLEEP_MAT) { SLEEP_MAT = birdMaterial(false); if (materialHook) materialHook(SLEEP_MAT); syncSleep(); }
    this.shut = !!on;
    for (const me of [this.mesh, this.lo]) if (me) me.material = on ? SLEEP_MAT : BIRD_MAT;
  }
  // pose: walk (phase, amount), peck 0..1, look (yaw, tilt), flap 0..1 (+ beat), crow 0..1, sit 0..1, kick 0..1 (scratching, one
  // leg), hopT (0..1 through a hop, -1 when not hopping), turn (rad/s), ruffle 0..1 (a feather shake), dt
  pose(s) {
    const B = this.bones, Rr = this.rest, w = s.walk, ph = s.phase, sz = this.scale / 0.5, dt = Math.min(0.05, s.dt || 1 / 30);
    const body = B.body, head = B.head;
    body.position.copy(Rr.body); head.position.copy(Rr.head); B.root.position.copy(Rr.root);
    // the hop: a crouch, the push off, legs tucked up in the air, reaching down to land, a little squash and settle
    const H = hopCurve(s.hopT ?? -1), lift = 0.014 * sz;
    B.root.position.y += H.y * (this.chick ? 0.07 : 0.12) * Math.min(1.2, sz);
    // a real hen's waddle (1 Jan 2027, Audrey: "the way the chicken walk might need to be improved a touch it's quite robotic"):
    // her weight goes over the foot she stands on (the body slides and leans to it, and turns a little with the leg that
    // reaches), she rises over it and sinks between steps, smoothly, and no two steps are quite the same; her head stays level.
    // Hens' and roosters' whose legs bend: the Silkies, peafowl and chicks as they were. MID: the phase where she's over her left foot
    const nw = this.bends && !this.peafowl ? w : 0, MID = 0.6 * Math.PI, LS = Math.sign(Rr.legL.x) || 1, vary = 1 + 0.16 * Math.sin(ph * 0.37 + this.mesh.id) + 0.1 * Math.sin(ph * 0.83 + 2 * this.mesh.id);
    const over = LS * nw * vary * Math.cos(ph - MID), rise = 0.5 + 0.5 * Math.cos(2 * (ph - MID));
    const wx = 0.34 * Math.abs(Rr.legL.x) * over, wRoll = -0.075 * over, wYaw = -LS * 0.075 * nw * vary * Math.cos(ph), wPitch = nw * 0.035 * Math.sin(2 * ph + 0.5), wz = nw * 0.006 * sz * Math.sin(2 * ph - 0.6);
    const bob = nw ? nw * 0.013 * sz * vary * (rise - 0.4) : w * Math.abs(Math.sin(ph)) * 0.01;
    const rf = s.ruffle || 0, shake = rf * Math.sin(s.t * 46);
    // the egg song: standing tall, the head darting forward on each "buk" and thrown up for the "ba-KAWK"; on parade: chest out,
    // head high, tail up, high steps
    const sg = s.sing || 0, ck = s.cluck || 0, kw = s.kawk || 0, pr = s.proud || 0, bd = s.brood || 0;     // brood: settled low on a nest, neck drawn in
    const dk = s.duck || 0;                  // ducking through a little door: crouched and level, neck stretched forward, head low, tail down
    const st = s.stretch || 0;               // leaping through the nest window: long and flat, head out in front and low, tail pressed down
    const sl = s.sleep || 0;                 // asleep on the perch: fluffed up, breathing slowly, head turned back and tucked into her back feathers
    const up = s.up || 0;                    // looking up (the Glutton under her apple): chest up, neck stretched, beak to the sky
    body.position.y += bob - s.sit * this.shank * 0.85 - (H.crouch * 0.32 + H.squash * 0.22) * this.shank - 0.025 * sz * bd - 0.3 * this.shank * dk - 0.02 * sz * st + 0.004 * sz * sl * Math.sin(s.t * 1.7);
    body.rotation.set(0.38 * s.peck - 0.28 * s.crow + 0.12 * s.kick + 0.05 * s.sit + 0.22 * H.crouch - 0.14 * H.rise * (1 - st) + 0.12 * H.squash
                      - 0.2 * sg - 0.06 * kw + 0.04 * ck - 0.13 * pr + 0.12 * dk - 0.16 * up,
                      wYaw, (nw ? wRoll : w * Math.sin(ph) * 0.07) + 0.13 * shake);
    body.rotation.x += wPitch; body.position.x += wx; body.position.z += wz;
    head.rotation.set(0.95 * s.peck - 0.55 * s.crow + 0.1 * s.sit - 0.1 * H.crouch + 0.42 * ck - 0.62 * kw - 0.16 * pr - 0.1 * dk + 0.45 * sl - 0.38 * up,
                      s.lookYaw * (1 - s.peck) + 0.35 * rf * Math.sin(s.t * 38 + 1) + 2.5 * sl,
                      s.lookTilt * (1 - s.peck) + s.crow * 0.06 * Math.sin(s.t * 40));
    // walking, the head holds still in the air while the body passes under it, then darts forward: the chicken head-bob
    if (nw) { head.rotation.x -= wPitch; head.rotation.y -= wYaw; head.rotation.z -= 0.85 * wRoll; head.position.x -= 0.7 * wx; head.position.y -= 0.6 * bob; }
    const u = ((ph / Math.PI) % 1 + 1) % 1, hold = 0.68, amp = (nw ? 0.052 : 0.03) * sz;
    const hb = u < hold ? 0.5 - u / hold : -0.5 + smooth(0, 1, (u - hold) / (1 - hold));
    head.position.z += w * hb * amp + 0.016 * sz * ck + 0.075 * sz * dk + 0.08 * sz * st - 0.07 * sz * sl;
    head.position.y += 0.014 * sz * kw + 0.008 * sz * pr - 0.08 * sz * bd - 0.1 * sz * dk - 0.15 * sz * st - 0.03 * sz * sl + 0.03 * sz * up;
    head.position.y -= w * (u < hold ? 0 : Math.sin((u - hold) / (1 - hold) * Math.PI)) * 0.006 * sz;
    const f = s.flap * (0.55 + 0.45 * Math.sin(s.t * 28)) * 1.25 + s.crow * 0.15 + 0.3 * rf + 0.25 * H.rise + 0.16 * kw + 0.07 * pr;
    B.wingL.rotation.set(0, 0, f + s.sit * 0.05); B.wingR.rotation.set(0, 0, -f - s.sit * 0.05);
    // the tail on a spring: it sways with each step, swings out on turns, lifts to balance a peck, dips as she takes off and
    // flicks up on landing, then settles with a little wobble
    const T = this.tailSpring || (this.tailSpring = { p: 0, pv: 0, y: 0, yv: 0, lastY: 0 });
    const vy = (H.y - T.lastY) / dt; T.lastY = H.y;
    const goalP = 0.3 * s.peck + 0.12 * s.kick + w * 0.05 * Math.abs(Math.sin(ph)) - 0.05 * vy + 0.25 * H.squash + 0.15 * sg + 0.22 * pr - 0.7 * dk - 1.0 * st - 0.25 * up;
    const goalY = -0.09 * Math.max(-3, Math.min(3, s.turn || 0)) + w * 0.09 * Math.sin(ph) + 0.25 * shake;
    T.pv += ((goalP - T.p) * 160 - T.pv * 11) * dt; T.p += T.pv * dt;
    T.yv += ((goalY - T.y) * 160 - T.yv * 11) * dt; T.y += T.yv * dt;
    B.tail.rotation.set(0.25 * s.crow + 0.08 * Math.sin(s.t * 1.3) * (1 - w) + T.p, 0.12 * Math.sin(s.t * 9) * s.wag + T.y + (s.bend || 0), 0);      // (bend: a peacock's train trailing round behind him)
    const A = this.bends ? 0 : 0.5 * w * (1 + 0.5 * pr), lf = this.bends ? 0 : 1;      // (steps with bending legs their own, below)
    const kick = s.kick > 0 ? Math.max(0, Math.sin(s.kickT * 14)) : 0;
    // (a hop, on legs that bend: the legs fold at the top and the ankle instead, below: hop)
    const hop = this.bends && (s.hopT ?? -1) >= 0 ? 1 : 0, drop = (H.crouch * 0.32 + H.squash * 0.22) * this.shank;
    const legX = -1.25 * s.sit + (1 - hop) * (-0.55 * H.crouch + 0.85 * H.tuck - 0.4 * H.reach - 0.3 * H.squash) - 0.35 * dk;
    const kq = this.bends ? 0.95 : 1.0;      // (legs that bend: a scratch a rake along the ground, below)
    B.legL.rotation.set(A * Math.sin(ph) + (s.kickLeg === 0 ? kq * kick * s.kick : 0) + legX, 0, 0);
    B.legR.rotation.set(-A * Math.sin(ph) + (s.kickLeg === 1 ? kq * kick * s.kick : 0) + legX * 0.92, 0, 0);
    B.legL.position.copy(Rr.legL); B.legR.position.copy(Rr.legR);
    // resting: the legs fold right up under her, out of sight (they go down with the body and fold away into it)
    const legY = -s.sit * this.shank * 0.78 + (hop ? -drop : -(H.crouch * 0.25 + H.squash * 0.15) * this.shank + H.tuck * 0.3 * this.shank) - 0.22 * this.shank * dk;
    B.legL.position.y += lf * w * lift * (1 + 1.2 * pr) * Math.max(0, -Math.cos(ph)) + (s.kickLeg === 0 ? kick * s.kick * lift : 0) + legY;
    B.legR.position.y += lf * w * lift * (1 + 1.2 * pr) * Math.max(0, Math.cos(ph)) + (s.kickLeg === 1 ? kick * s.kick * lift : 0) + legY;
    if (this.bends) {
      // the steps (Audrey, 31 Oct, the peafowl: "the peacock is walking but not moving. The legs need to fold at each step",
      // "the leg should move at the top and at the ankle"; 1 Nov: the hens and roosters the same): walking a little crouched,
      // each foot planted flat while the body passes over it (never sliding: the stride as long as the ground covered, s.vpr),
      // then lifted, the leg bending at the top and at the ankle (bending backwards, as a bird's does), the toes curling,
      // swung forward and set down again; turning on the spot, steps on the spot; a rooster on parade stepping high. Each leg's
      // two parts found from where its foot is to be (two-bone IK, the ankle behind)
      const hip = Rr.legL.y, L = hip - FOOT_Y, l1 = ANKLE * L, l2 = L - l1, c = (this.peafowl ? 0.12 : 0.1) * L * w, beta = 0.6, S = Math.min(0.48 * L, (s.vpr || 0) * beta * Math.PI);
      const up = (this.peafowl ? 0.33 : 0.3) * L * (1 + 0.8 * pr);
      body.position.y -= c;
      for (const [leg, shin, foot, off, kl] of [[B.legL, B.shinL, B.footL, 0, 0], [B.legR, B.shinR, B.footR, 0.5, 1]]) {
        if (hop) {
          // a hop (Audrey, 6 Nov: "when the chicken jumps her legs need to fold and have a natural movement"): crouching,
          // her feet stay put as she sinks, the legs folding at the top and the ankle (behind); the push off, legs straight
          // (her toes last to leave); in the air, the legs drawn up and back under her, folded, the toes curled; then
          // reaching down and a little forward to land, toes spread, and folding again as she lands and settles
          let fz = 0.04 * L * H.crouch - 0.22 * L * H.tuck + 0.13 * L * H.reach + 0.03 * L * H.squash, fy = -(L - drop) + 0.5 * L * H.tuck - 0.03 * L * H.reach; if (s.tuckUp) { fz -= 0.1 * L * s.tuckUp; fy = fy * (1 - s.tuckUp) - 0.3 * L * s.tuckUp; }      // (tuckUp: a high leap's legs folded right up, the films' only)
         
          let d = Math.hypot(fz, fy); const dm = (l1 + l2) * 0.998; if (d > dm) { fz *= dm / d; fy *= dm / d; d = dm; }
          const phi = Math.atan2(fz, -fy), bk = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
          const t1 = phi - bk, kz = l1 * Math.sin(t1), ky = -l1 * Math.cos(t1), t2 = Math.atan2(fz - kz, -(fy - ky));
          leg.rotation.x -= t1; shin.rotation.set(-(t2 - t1), 0, 0); foot.rotation.set(t2 + 1.15 * H.tuck - 0.25 * H.reach + 0.35 * H.rise, 0, 0);
          continue;
        }
        const u = ((ph / (2 * Math.PI) + off) % 1 + 1) % 1;
        let fz, e = 0, set = 0;
        if (u < beta) fz = S * (1 - 2 * u / beta);
        else { const q = (u - beta) / (1 - beta); if (this.peafowl) { e = Math.sin(Math.PI * q); fz = -S + 2 * S * smooth(0.1, 0.95, q); } else { e = Math.sin(Math.PI * Math.pow(q, 0.78)); fz = -S + 2 * S * smooth(0.06, 0.88, q); set = smooth(0.55, 0.8, q) * (1 - smooth(0.9, 1, q)); } }      // (a hen's foot: picked up quickly, reached out, and set down with care, the toes spread first)
        let fy = -(L - c) + up * e;      // (where the foot is to be, from the top of the leg: on the ground, or lifted)
        let d = Math.hypot(fz, fy); const dm = (l1 + l2) * 0.998; if (d > dm) { fz *= dm / d; fy *= dm / d; d = dm; }
        const phi = Math.atan2(fz, -fy), bk = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
        const t1 = phi - bk, kz = l1 * Math.sin(t1), ky = -l1 * Math.cos(t1), t2 = Math.atan2(fz - kz, -(fy - ky));      // (the top part's lean, forward +, the ankle behind; the lower part's)
        const kk = s.kickLeg === kl ? kick * s.kick : 0, sp = 1 - Math.min(1, kk * 3), k = w * sp;      // (scratching: that leg's own kick)
        leg.rotation.x -= k * t1; leg.position.y -= w * c;
        // (a scratch: the leg swung back from the top, the ankle bent so the foot rakes back low along the ground, the toes
        // digging in)
        shin.rotation.set(-k * (t2 - t1) - 0.75 * kk, 0, 0);
        foot.rotation.set(k * (t2 + 1.1 * e * (1 - set) - 0.3 * set) + 0.45 * kk, 0, 0); if (nw) leg.rotation.z -= Math.sign(leg.position.x) * k * 0.3 * Math.abs(leg.position.x) / L;      // (its toes flat on the ground; lifted, curled down)
      }
    }
    const fold = 1 - 0.88 * smooth(0.15, 0.9, s.sit);
    B.legL.scale.setScalar(fold); B.legR.scale.setScalar(fold);
    if (this.mesh.morphTargetInfluences) {      // (a peacock showing off: his train raised in a fan, 0 trailing .. 1 fanned; a little shiver at full)
      const fan = Math.max(0, Math.min(1, s.fan || 0));
      const hang = Math.max(0, Math.min(1, s.hang || 0));      // (roosting on his perch: his train hanging straight down)
      for (const m of [this.mesh, this.lo]) if (m && m.morphTargetInfluences) { m.morphTargetInfluences[0] = fan * (1 - hang); if (m.morphTargetInfluences.length > 1) m.morphTargetInfluences[1] = hang; }
      if (fan > 0) B.tail.rotation.x -= 0.15 * fan * (1 - fan) + 0.02 * fan * Math.sin(s.t * 31) * smooth(0.9, 1, fan);
    }
    // the peacock's train (Audrey, 31 Oct: "The tail should not really move when the peacock is picking the floor. Imagine
    // it's long and heavy"; then "The tail doesn't move anymore that's not ok"): heavy, not stiff. Rooted where it lies
    // whatever his body does (a peck lifts it only a little, never down into the ground), it sways slowly with his steps and
    // swings out a little on his turns, on a slow heavy spring (it lags and settles); swung round behind him (bend), raised
    // in his fan with its shiver at full; hanging from his perch it goes with him as before
    if (this.heavy) {
      const k = 1 - Math.max(0, Math.min(1, s.hang || 0)), fan = Math.max(0, Math.min(1, s.fan || 0));
      const V = this.trainSpring || (this.trainSpring = { p: 0, pv: 0, y: 0, yv: 0 });
      const gp = 0.02 * w + 0.05 * rf, gy = -0.07 * Math.max(-3, Math.min(3, s.turn || 0)) + 0.06 * shake;      // (on the spring: his turns, a ruffle, setting off and stopping)
      V.pv += ((gp - V.p) * 26 - V.pv * 6.5) * dt; V.p += V.pv * dt;
      V.yv += ((gy - V.y) * 22 - V.yv * 5.5) * dt; V.y += V.yv * dt;
      // walking: a slow sway from side to side with his strides, a little behind them, and a soft lift at each step; at rest a
      // slow heavy drift and his breathing (not in his fan: raised, it shivers)
      const rest = (1 - w) * (1 - fan), sway = 0.055 * w * Math.sin(ph - 0.9) + rest * (0.016 * Math.sin(s.t * 1.05) + 0.01 * Math.sin(s.t * 0.43 + 1.3));
      const bob = 0.022 * w * (0.5 - 0.5 * Math.cos(2 * ph - 1.4)) + rest * 0.01 * (0.5 + 0.5 * Math.sin(s.t * 1.7));
      const bend = s.bend || 0, u = k * (1 - fan);
      // its root on his rump, going with his body as it bobs, sways, turns and pecks (Audrey, 31 Oct: "The tail doesn't look
      // like it's part of the peacock it's not following the movements")
      HQ.setFromEuler(HE.set(Math.max(0, V.p + bob) * (1 - fan) - 0.02 * fan * Math.sin(s.t * 31) * smooth(0.9, 1, fan), TRAIN_SPLIT[0] * bend + (0.5 * V.y + sway) * (1 - fan), 0));
      B.tail.quaternion.slerp(HQ, k); B.tail.position.copy(Rr.tail);
      // further along, heavy on the ground: its joints between where they'd be going with him and where they'd lie were he
      // standing still, the first a third of the way, the second nearly where it lies; the part between them laid from one
      // to the other; along it, the rest of its swing round behind him (a curve) and its sway running on down it, a little
      // behind (a slow wave)
      const wave = j => (0.25 * V.y + 0.032 * w * Math.sin(ph - 0.9 - 1.0 * j) + rest * 0.012 * Math.sin(s.t * 1.05 - 0.9 * j)) * (1 - fan);
      B.root.updateMatrix(); body.updateMatrix(); B.tail.updateMatrix();
      TM.A.multiplyMatrices(B.root.matrix, body.matrix).multiply(B.tail.matrix);
      TM.S.compose(HV.copy(Rr.root).add(Rr.body).add(Rr.tail), HQ, TM.one);
      TM.l2.compose(Rr.tail2, HQ2.setFromEuler(HE.set(0, TRAIN_SPLIT[1] * bend + wave(1), 0)), TM.one);
      TM.l3.compose(Rr.tail3, HQ2.setFromEuler(HE.set(0, TRAIN_SPLIT[2] * bend + wave(2), 0)), TM.one);
      TM.a2.multiplyMatrices(TM.A, TM.l2); TM.s2.multiplyMatrices(TM.S, TM.l2); TM.a3.multiplyMatrices(TM.a2, TM.l3); TM.s3.multiplyMatrices(TM.s2, TM.l3);
      TM.p1.setFromMatrixPosition(TM.a2).lerp(HV.setFromMatrixPosition(TM.s2), 0.65);
      TM.p2.setFromMatrixPosition(TM.a3).lerp(HV.setFromMatrixPosition(TM.s3), 0.92);
      TM.q2.setFromUnitVectors(TM.back, HV.subVectors(TM.p2, TM.p1).normalize());
      TM.d2.compose(TM.p1, TM.q2, TM.one); TM.s3.decompose(HV, TM.q3, TM.sc); TM.d3.compose(TM.p2, TM.q3, TM.one);
      TM.loc.copy(TM.A).invert().multiply(TM.d2).decompose(TM.p1, TM.q2, TM.sc);
      B.tail2.position.lerpVectors(Rr.tail2, TM.p1, u); B.tail2.quaternion.slerpQuaternions(TM.id, TM.q2, u);
      TM.loc.copy(TM.d2).invert().multiply(TM.d3).decompose(TM.p2, TM.q3, TM.sc);
      B.tail3.position.lerpVectors(Rr.tail3, TM.p2, u); B.tail3.quaternion.slerpQuaternions(TM.id, TM.q3, u);
    }
  }
}
const HQ = new THREE.Quaternion(), HQ2 = new THREE.Quaternion(), HE = new THREE.Euler(), HV = new THREE.Vector3();
const TM = { A: new THREE.Matrix4(), S: new THREE.Matrix4(), l2: new THREE.Matrix4(), l3: new THREE.Matrix4(), a2: new THREE.Matrix4(), s2: new THREE.Matrix4(), a3: new THREE.Matrix4(), s3: new THREE.Matrix4(),
  d2: new THREE.Matrix4(), d3: new THREE.Matrix4(), loc: new THREE.Matrix4(), p1: new THREE.Vector3(), p2: new THREE.Vector3(), q2: new THREE.Quaternion(), q3: new THREE.Quaternion(), sc: new THREE.Vector3(),
  one: new THREE.Vector3(1, 1, 1), back: new THREE.Vector3(0, 0, -1), id: new THREE.Quaternion() };

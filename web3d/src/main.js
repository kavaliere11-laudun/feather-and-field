// Feather & Field: the 3D village (steps 1 and 2 of the 3D conversion).
// The game's village in 3D, laid out like the 2D map: ten clusters of four plots round a green with a pond, lanes, two streams
// with footbridges, the farmhouse and fields at the top, the pasture at the bottom, woods all round.
// Step 2: every coop style (Red Barn, Thatched Cottage, Stone Cottage, Timber Lodge, Pagoda Coop) plain and Deluxe, and every
// breed as hens, roosters and chicks with the 11 Silkie colours (birds.js), moved by bones: walking, pecking, scratching,
// looking round, flapping, resting; roosters crow; chicks keep near their mum.
// Built to run smoothly on a phone:
// - light models, each drawn in a few calls; anything repeated (trees, bushes, flowers, grass, pebbles) is drawn in batches;
// - shadows come only from things that never move, drawn for the area round the view and redrawn only when the view moves on;
// - birds get soft round shadows, and only birds near the view walk about;
// - at most 2x pixel ratio; 30 frames a second when nobody is touching, 60 while dragging or zooming, nothing in the background;
// - if the phone struggles, the quality steps down by itself.
// Test page options: ?coops=N fills the first N plots (default 10: every coop style, plain and Deluxe), ?lineup shows every breed
// and Silkie colour in the pasture, ?q=0..3 fixes the quality, ?details shows the numbers.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { BREEDS, ALL_BREEDS, SILKIE, BREED_NAMES, initFlock, Rig, setFar, setFurDetail, setHairTexture, setSoftFur, setMaterialHook, TRAIN_J, TRAIN_SPLIT } from './birds.js';
import { FarmDog, nameBoard, KENNEL } from './dog.js';
import { initBeasts, DogLineup, FoxFamily, FoxLineup, PosterDog, setBeastLang, sitWatch } from './beasts.js';
import { initGeese, GeeseLineup, GeeseFlock, DuckLineup, Goose, LINE as GOOSE_POSE, setGooseLang } from './geese.js';
import { NavGrid, NightVisit } from './nightvisit.js';
import { Replay, REPLAY_TEXT } from './replay.js';
import { FrogLineup, FrogPond } from './pond.js';
import { FishLineup } from './fish.js';
import { Fishing } from './fishing.js';
import { DuckFlock } from './ducks.js';
import { CallPen } from './callpen.js';
import { initFarmer, FarmerLineup, FARMER_NAME, Farmer, loadOutfit, outfitLoaded, drawFarmerShadows, SHADOW as FARMER_SHADOW, addLook } from './farmer.js';
import { FarmLife } from './farmlife.js';
import { Corn } from './penvisit.js';
import { DecorLife, Butterflies, balloonSway } from './decorlife.js';
import { GROOM, SHOWS, FIXED, GARDEN, landLevel, CROPS, CROP_IDS, xpFor, Game, NEST_MAX, SIT_MS, GROW_MS, YOUNG_MS, HOME_COOP, DECOR, ANIMALS, WHEAT, GUIDE, gameText, baseBreed, silColour, lineColour, POL_COLOURS, KENNEL_DEG, foxAt, foxNight, nightKey, UPGRADES, FISHING as FISHING_RULE, FISH_RULES, FEATHERS, APPLES as APPLES_RULE } from './game.js';
import { GameUI } from './gameui.js';
import { Account } from './account.js';
import { Notes } from './notify.js';
import { Store, productOf, setOf, bagOf, trioOf, shelfOf, TRIO_ALL, SHELVES } from './store.js';
import { Ads } from './ads.js';
import { Age } from './age.js';
import { Sound, FARM } from './sound.js';
import { register, tr, urlLang, registered } from './lang.js';
import { TEXT, TEXT_F, PERS_INFO as PERS_WORDS, MILE_IDS, MOMENTS, EGG_LOOK } from './game.js';
import { loadShow, ShowLineup, SHOW } from './showground.js';
import { ShowDay } from './showday.js';
import { openGroom } from './groom.js';
import { buildIntro } from './intro.js';
import { initPlay, addToys, addWinter, removeWinter, winterGarden, snowPrints, tickSnowPrints, printsLive, tickToys, wantPlay, startPlay, endPlay, playStep, tickPlayFx, playFxLive } from './play.js';
import { LOOKS, lookChunks, lookGround, clumpGeo, lookPost } from './looks.js';

const MODELS = './models/';
// each published version asks for its own copies of the models (?v=...), so a phone never mixes an old model kept from an
// earlier visit with new code
const BUST = typeof __BUST__ !== 'undefined' ? '?v=' + __BUST__ : '';
const VERSION = typeof __BUILD__ !== 'undefined' ? __BUILD__ : 'test';      // when this version was published (shown with the details)
const params = new URLSearchParams(location.search);
// ---- the game (play.html, body.game): the farm comes from the player's save (game.js) and its screens (gameui.js); the
// test page (index.html) shows the whole village. In the game the geese, the dog and the decorations are bought, so a new
// farm has none of them yet; the fox doesn't visit before the geese can be bought.
const GAME_MODE = document.body.classList.contains('game');
// the farm's finish in the feel of the story pictures (7 Nov 2026, Audrey: "I would like the finish to look a bit more
// premium and natural"): thick soft grass on your land, earth paths with wheel tracks, deeper trees and bushes, warmer
// light. ?oldlook shows the farm as it was, to compare
const STORY_LOOK = !params.has('oldlook');
const LOOK = LOOKS[params.get('look') || 'painted'] || null;      // (Painted, the game's look from 9 Nov 2026, Audrey's choice; ?look=toon Storybook (8 Nov), ?look=today the look before that, ?look=clay, paint, pastel or breeze the other mocks; looks.js)
if (LOOK && params.has('norim')) LOOK.rim = 0;      // (to look into a look's edge light)
if (LOOK) lookChunks(THREE, LOOK);
const LOOK_POST = lookPost(LOOK);      // (the farm drawn into a picture first: a look's lines, glow, darker corners)
if (!STORY_LOOK) document.body.classList.add('oldlook');
const game = GAME_MODE ? new Game() : null;
let gameUI = null;
// My account (release 7: account.js): the farm saved online with a Google account (only once the game has its Firebase
// project, or ?account=fake for the tests); a farm brought from online opens the way a farm code does (the page again)
const farmLoaded = () => { try { sessionStorage.setItem('ff3d.loaded', '1'); } catch (e) { /* */ } location.reload(); };
const age = GAME_MODE && !params.has('poster') ? new Age() : null;      // (the player's age group, on this phone: age.js)
const account = GAME_MODE && !params.has('poster') ? new Account(game, { age, bust: BUST, say: t => hint(t), loaded: farmLoaded, ask: (here, online) => gameUI.twoFarms(here, online) }) : null;
const notes = GAME_MODE && !params.has('poster') ? new Notes(game) : null;      // (the store app's reminders: notify.js; nothing outside the app)
// the app's shop for real money (store.js): what Apple says is owned, asked now and whenever the app comes back; a coop
// in a building no longer owned is redrawn in its own look (once the farm is up)
function paidBack(ids) {
  if (document.getElementById('loading') !== null) { setTimeout(() => paidBack(ids), 1000); return; }
  for (const id of ids) { const p = plots.find(x => x.gc && x.gc.id === id && !x.draft); if (p && game.coop(id)) retier(p); }
}
const store = GAME_MODE && !params.has('poster') ? new Store(game, { onBack: ids => paidBack(ids), onAdopt: list => paidTrios(list), onCoins: () => { if (gameUI) { gameUI.refresh(); gameUI.bumpCoins(); } } }) : null;
// a rare trio bought has arrived (in its colour's coop, or the basket by the fire with its Pagoda to put down): said, and
// the birds of a coop already on the farm shown at once (the page again: the simplest way they all come in right)
function paidTrios(list) {
  if (document.getElementById('loading') !== null) { setTimeout(() => paidTrios(list), 1000); return; }
  const names = list.flatMap(x => x.names); if (!names.length) return;
  if (list.some(x => game.data.coops.some(c => c.breed === x.line))) { try { sessionStorage.setItem('ff3d.loaded', '1'); } catch (e) { /* */ } location.reload(); return; }
  if (gameUI) gameUI.refresh();
  if (arrivedNext(list.map(x => x.line), true)) return;      // (28 Nov 2026, Audrey: "After spending money for these I should be offered to immediately add them in the game": their card at once)
  hint(names.length > 3 ? game.t('pay_trios', { n: list.length }) : game.t('pay_trio', { names: game.andList(names) }));      // (15 Nov 2026: several trios at once: not all their names in one word)
}
// a bought rare trio waiting by the fire for its Pagoda (free): its card, to put it down there and then; the next one after
// each is put down; once as the farm opens too (showNews). lines: the ones just bought first
let ARRIVED_SHOWN = false;
function arrivedNext(lines = [], thanks = false) {
  const wait = game.rareCoops().filter(l => game.coopFree(l)), line = lines.find(l => wait.includes(l)) || wait[0];
  if (!line || !gameUI || MOVE.plot) return false;
  ARRIVED_SHOWN = true; holdBird(null); henOff();
  gameUI.arrivedCard(line, { thanks, place: b => startPlace(b) });
  return true;
}
// the shop's other things for real money (store.js; gameui.js o.pay): a bag of coins ('bag:purse'), a rare trio
// ('trio:sil_paint'), the four ('trios'), the Pantry's bigger shelves ('shelves'), a collector's shelf breed ('shelf:sil_buff')
const payId = k => k === 'trios' ? TRIO_ALL : k === 'shelves' ? SHELVES : k.startsWith('bag:') ? bagOf(k.slice(4)) : k.startsWith('trio:') ? trioOf(k.slice(5)) : k.startsWith('shelf:') ? shelfOf(k.slice(6)) : k.startsWith('theme:') ? productOf(k.slice(6)) : null;
const payUI = store && store.on ? {
  price: k => store.priceOf(payId(k)),
  buy: (k, done) => { if (store.busy) return; hint(game.t('pay_busy')); store.buy(payId(k)).then(st => { payEnd(); if (st === 'bought') { if (done) done(); gameUI.refresh(); } else if (st === 'pending') hint(game.t('pay_wait')); else if (st === 'failed') hint(game.t('pay_fail')); }); },
  restore: () => payRestore(), reload: () => store.load(), diag: () => store.diag || null,
} : null;
// free coins for a short video, in the app (ads.js, 24 Nov 2026): the coins said and flown to the purse once given
const ads = GAME_MODE && !params.has('poster') ? new Ads(game, { age, done: n => { if (!gameUI) return; gameUI.refresh(); gameUI.bumpCoins(); hint(game.t('free_done', { n })); gameUI.coinFly(); } }) : null;
const POSTER = params.has('poster');                     // (the welcome picture's stage: its own cast, nobody else about)
// the sound (sound.js): the music now and then, from the first tap; the tests' browser hears none unless it asks (?sound)
const sound = GAME_MODE && !POSTER && !(navigator.webdriver && !params.has('sound')) ? new Sound({ base: 'audio/', hour: () => clockHour(), music: () => game.musicOn(), sounds: () => game.soundsOn(), hens: () => henHeard(), pond: () => pondHeard(), spots: () => spotsHeard() }) : null;
const INTRO = GAME_MODE ? 0 : Math.max(0, Math.min(8, parseInt(params.get('intro') || '0', 10) || 0));      // (7: the breeds mingling, the App Store's second set, 27 Nov 2026)      // (6: the breeds, for the App Store's pictures, 24 Nov 2026)      // (the onboarding pictures' stages, 1-5: intro.js)
const HAS_GEESE = !GAME_MODE && !POSTER && !INTRO, HAS_DOG = !GAME_MODE && !POSTER && !INTRO, HAS_DECOR = !GAME_MODE && !POSTER && !INTRO;
// (the game: the geese and the dog once bought, release 3)
const geeseOwned = () => GAME_MODE ? !!(game.data && game.animalOwned('geese')) : HAS_GEESE;
const dogOwned = () => GAME_MODE ? !!(game.data && game.animalOwned('dog')) : HAS_DOG;
const DEG = Math.PI / 180, R2 = Math.SQRT1_2;

// ------------------------------------------------------------------ quality levels (the first one the device can manage)
const QUALITY = [
  { dpr: 2, shadow: 2048, grass: 1.0, aa: true, fur: 1 },
  { dpr: 2, shadow: 1024, grass: 0.65, aa: true, fur: 0.67 },      // (14 Nov 2026, Audrey, the pond from far off: "See it's still a little blurry": the first step down keeps the sharpness and thins the grass, the shadows and the fluff instead; the picture never goes under 1.25)
  { dpr: 2, shadow: 1024, grass: 0.4, aa: true, fur: 0.34 },       // (17 Nov 2026, Audrey: "Quality of the screen decreased as I was fishing": a second step that keeps the sharpness (less grass and fluff), and the last one no lower than 1.5, smoothed: it was 1.25, unsmoothed)
  { dpr: 2, shadow: 1024, grass: 0.28, aa: true, fur: 0.25 },     // (20 Nov 2026, Audrey: "The whole farm getting blurry please": the last step keeps the sharpness too (it was 1.5): a busy phone gets thinner grass and fluff, never a softer picture)
];
let q = Math.max(0, Math.min(QUALITY.length - 1, parseInt(params.get('q') || '0', 10) || 0));

// ------------------------------------------------------------------ renderer, scene, camera, light
const canvas = document.getElementById('farm');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: QUALITY[q].aa && !LOOK_POST, powerPreference: 'high-performance', stencil: false });      // (Storybook: its outline picture is the one smoothed, the screen only shows it)
setSoftFur(LOOK_POST ? QUALITY[q].aa : renderer.getContext().getContextAttributes().antialias);          // soft fluff edges where the phone antialiases
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;               // like the Unity farm: colours as they are, no film curve
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = LOOK && LOOK.shadow === 'crisp' ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;                    // redrawn only when the view moves on (only still things cast shadows)
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY[q].dpr));
// (a look's touches over the farm, under the game's buttons and cards: clay's tilt-shift blur along the top and bottom,
// paint's paper grain)
if (LOOK && (LOOK.tilt || LOOK.paper || LOOK.haze)) {
  const st = document.createElement('style');
  st.textContent = `.look-tilt { position: fixed; left: 0; right: 0; height: 24%; z-index: 1; pointer-events: none; -webkit-backdrop-filter: blur(2.4px); backdrop-filter: blur(2.4px); }
.look-tilt.top { top: 0; -webkit-mask-image: linear-gradient(#000 10%, transparent); mask-image: linear-gradient(#000 10%, transparent); }
.look-tilt.bot { bottom: 0; -webkit-mask-image: linear-gradient(transparent, #000 90%); mask-image: linear-gradient(transparent, #000 90%); }
.look-paper { position: fixed; inset: 0; z-index: 1; pointer-events: none; opacity: 0.6; mix-blend-mode: multiply; background-size: 384px 384px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.62 0 0 0 0 0.55 0 0 0 0 0.45 0 0 0 0.9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }`;
  document.head.append(st);
  if (LOOK.tilt) for (const k of ['top', 'bot']) { const d = document.createElement('div'); d.className = 'look-tilt ' + k; document.body.append(d); }
  if (LOOK.haze) { const d = document.createElement('div'); d.style.cssText = `position: fixed; left: 0; right: 0; top: 0; height: 42%; z-index: 1; pointer-events: none; background: linear-gradient(${LOOK.haze}, transparent)`; document.body.append(d); }      // (the far side of the farm in a light haze)
  if (LOOK.paper) {      // (watercolour paper: fine grain, a few fibres, soft blotches; drawn once)
    const N = 384, cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d'), im = cx.createImageData(N, N), r = rng(77);
    const blot = (x, y) => Math.sin(x * 0.045 + Math.sin(y * 0.031) * 2.2) * Math.sin(y * 0.039 + Math.sin(x * 0.027) * 1.8);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = (y * N + x) * 4, g = 255 - Math.pow(r(), 2.4) * 70 - (blot(x, y) * 0.5 + 0.5) * 22; im.data[k] = g; im.data[k + 1] = g * 0.985; im.data[k + 2] = g * 0.95; im.data[k + 3] = 255; }
    cx.putImageData(im, 0, 0); cx.strokeStyle = 'rgba(120, 100, 70, 0.12)'; cx.lineWidth = 0.6;
    for (let i = 0; i < 140; i++) { const x = r() * N, y = r() * N, a = r() * 6.28, l = 6 + r() * 18; cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.5, y + Math.sin(a + 0.6) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); cx.stroke(); }
    const d = document.createElement('div'); d.className = 'look-paper'; d.style.backgroundImage = 'url(' + cv.toDataURL() + ')'; document.body.append(d);
  }
}

const scene = new THREE.Scene();
initPlay({ scene, fxTexture64: (size, draw) => fxTexture64(size, draw) });
scene.background = new THREE.Color('#8cb85c');
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 300);
const view = { target: new THREE.Vector3(), size: 4.4, min: 1.4, max: 9 };
// the game's view: 42 degrees down, 45 degrees round (view.az: turned round by two fingers, release 6; VIEW_DIR, the way
// to the camera, follows it, and everything that faces the player with it)
const VIEW_AZ0 = 45 * DEG;
view.az = VIEW_AZ0;
// and tilted up or down by two fingers moving up or down together (6 Nov 2026, Audrey: "We can move the camera 360 but I
// would also allow it up and down to change the angle of the view"): from 26 degrees (looking across the farm) to 72
// (nearly straight down); the compass brings back the usual 42 too
const VIEW_EL0 = 42 * DEG, VIEW_EL_MIN = 26 * DEG, VIEW_EL_MAX = 72 * DEG;
view.el = VIEW_EL0;
const VIEW_DIR = new THREE.Vector3(Math.sin(45 * DEG) * Math.cos(42 * DEG), Math.sin(42 * DEG), Math.cos(45 * DEG) * Math.cos(42 * DEG)).normalize();
let PITCH_SIN = Math.sin(42 * DEG);
function setViewDir() { VIEW_DIR.set(Math.sin(view.az) * Math.cos(view.el), Math.sin(view.el), Math.cos(view.az) * Math.cos(view.el)).normalize(); PITCH_SIN = Math.sin(view.el); }
// the game played sideways first (Audrey, 24 Oct): held sideways the farm comes a little closer (its views, and how near
// and far a pinch goes), so it fills the shorter height as it fills the width upright; turning the phone swaps it over
const SIDE_K = 0.7, sideways = () => window.innerWidth > 1.25 * window.innerHeight;
let wasSide = null;
function sideScale(k) { view.size *= k; view.min *= k; view.max *= k; }

// light: the Unity farm's warm sun and sky-tinted ambient light (three.js lights are physical: about pi times Unity's numbers)
const hemi = new THREE.HemisphereLight(new THREE.Color().setRGB(0.64, 0.74, 0.86, THREE.SRGBColorSpace),
  new THREE.Color().setRGB(0.36, 0.42, 0.27, THREE.SRGBColorSpace), parseFloat(params.get('hemi') || '2.6'));
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc', parseFloat(params.get('sun') || '5.2'));
sun.castShadow = true;
scene.add(sun, sun.target);
const SUN_DIR = new THREE.Vector3(0.55, -0.72, -0.62).normalize();
const CLEAR = { at: -1e9, rects: [], sel: '.gbar button, .gacts button, #findfarmer, #compass, #farmerbtn, #dogbtn, #replaybtn, #foxbtn' };      // (the buttons the farm's bubbles keep clear of: bubAt)
const SHADOW_REACH = 15;                                  // metres round the view that get shadows
let shadowAt = null;

// the App Store's iPad pictures (27 Nov 2026, Audrey: "Prepare the game for tablet"): a picture framed for a phone held
// sideways (aspect a0) drawn on a taller screen keeps its width, the extra height above it (up: 1) or shared (0.5); set only by
// the picture tools (__farm.tall), never in the game
let TALL = null;
const tallBand = a => { const k = TALL.a0 / a, ex = 2 * k - 2; return { top: 1 + TALL.up * ex, bot: -1 - (1 - TALL.up) * ex }; };
function tallCam(cam, a) {
  if (!TALL) return;
  const { top, bot } = tallBand(a), Tf = Math.max(top, -bot), H = 10000, W = H * TALL.a0 / Tf;
  cam.aspect = TALL.a0 / Tf; cam.fov = 2 * Math.atan(Math.tan(cam.fov / 2 * DEG) * Tf) / DEG;
  cam.setViewOffset(W, H, 0, (Tf - top) / (2 * Tf) * H, W, (top - bot) / (2 * Tf) * H); cam.updateProjectionMatrix();
}
function placeCamera() {
  const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
  const a = w / Math.max(1, h);
  camera.top = view.size; camera.bottom = -view.size; camera.left = -view.size * a; camera.right = view.size * a;
  if (TALL) { const { top, bot } = tallBand(a); camera.top = view.size * top; camera.bottom = view.size * bot; camera.left = -view.size * TALL.a0; camera.right = view.size * TALL.a0; }
  camera.position.copy(view.target).addScaledVector(VIEW_DIR, 80);
  camera.lookAt(view.target);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  aimShadows(false);
}

// everything's shaders built behind the loading screen (8 Nov 2026, Audrey: "low frames when panning around the map"): a
// phone builds a material's shader the first time it's drawn, so panning onto a coop, the beehives or the geese for the
// first time stopped the farm for a moment (in the test browser up to thirteen frames' time, five times in one pan). Now
// every material in the farm, on screen or not (in Storybook the versions for its outline picture, which the farm is drawn
// into), and every shadow's: one pass of the sun's shadows over the whole farm. (Drawing the whole farm once as well was
// tried: the chicks' wandering came out differently after it; the pictures (textures) are sent to the chip instead, the
// other first-time stall it removed.)
function warmUp() {
  const t0 = performance.now();
  renderFarm();      // (Storybook: its outline picture made first; the farm is drawn into it, with shaders of its own)
  renderer.setRenderTarget(INK ? INK.rt : null); renderer.compile(scene, camera); renderer.setRenderTarget(null);      // (not compileAsync: its wait can stall on a material changed meanwhile)
  // every picture the materials use sent to the phone's graphics chip now, not the first time it's on screen
  const tex = new Set(), take = v => { if (v && v.isTexture && !v.isRenderTargetTexture) tex.add(v); };
  scene.traverse(o => { for (const m of [].concat(o.material || [])) { for (const k in m) take(m[k]); if (m.uniforms) for (const k in m.uniforms) take(m.uniforms[k] && m.uniforms[k].value); } });
  for (const t of tex) { try { renderer.initTexture(t); } catch (e) { /* (one that can't yet: when first drawn, as before) */ } }
  WARM.textures = tex.size;
  const t1 = performance.now();
  const s = sun.shadow, R = 90;      // (the shadows' pass over the whole farm on a small map: the same shaders, little to fill)
  sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, -160); sun.updateMatrixWorld();
  s.camera.left = -R; s.camera.right = R; s.camera.top = R; s.camera.bottom = -R; s.camera.near = 1; s.camera.far = 330; s.camera.updateProjectionMatrix();
  s.mapSize.set(256, 256); if (s.map) { s.map.dispose(); s.map = null; }
  renderer.shadowMap.needsUpdate = true; renderFarm();
  aimShadows(true);      // (back to the view's own, its map at full size again)
  const t2 = performance.now();
  Object.assign(WARM, { ms: Math.round(t2 - t0), build: Math.round(t1 - t0), shadows: Math.round(t2 - t1), programs: renderer.info.programs.length });
}
const WARM = { ms: 0, programs: 0 };

// shadows for the area round the view: redrawn when the view has moved a good way, or zoomed out past what they cover
function aimShadows(force) {
  const t = view.target;
  const reach = Math.max(SHADOW_REACH, view.size * 2.4 * Math.sin(VIEW_EL0) / PITCH_SIN);      // (tilted low, more ground in view)
  if (!force && shadowAt && shadowAt.p.distanceTo(t) < reach * 0.35 && shadowAt.reach >= reach * 0.99) return;
  shadowAt = { p: t.clone(), reach };
  sun.target.position.set(t.x, 0, t.z);
  sun.position.copy(sun.target.position).addScaledVector(SUN_DIR, -40);
  DAY.shadowDir.copy(SUN_DIR);                              // (only ever called once the page has loaded)
  const s = sun.shadow;
  s.mapSize.set(QUALITY[q].shadow, QUALITY[q].shadow);
  s.camera.left = -reach; s.camera.right = reach; s.camera.top = reach; s.camera.bottom = -reach; s.camera.near = 5; s.camera.far = 80;
  s.bias = -0.0005; s.normalBias = 0.03; s.radius = 3;
  s.camera.updateProjectionMatrix();
  if (s.map && s.map.width !== QUALITY[q].shadow) { s.map.dispose(); s.map = null; }
  sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
  renderer.shadowMap.needsUpdate = true;
}

// ------------------------------------------------------------------ day and night: the player's own clock, as in the game
// (day 7:00-18:00, dusk 18:00-21:00, night 21:00-7:00): a warm orange from about 17:30, deep blue from about 20:30, brightening
// again between 6:00 and 7:30. The sun rises on one side and sets on the other, low and long-shadowed; at night the moon
// gives a soft blue light, and the lamps, lanterns and the farmhouse's windows light up with warm pools on the ground.
// Midday is the look we had all along. ?time=21:30 fixes the hour (to see the night by day), ?daylapse=3 runs a whole day in
// 3 minutes, from ?time if given.
// Each key: hour, sun colour, sun strength, sun height and turn (degrees; turn 0 is the midday direction), sky light,
// ground light, their strength, the colour round the village, how lit the lamps are.
const STORY_SUN = { 7.5: '#ffe2bd', 12.5: '#ffecd2', 17.2: '#ffe6c6' };
const DAY_KEYS = [
  [0, '#8ea6ff', 1.6, 50, 15, '#31457f', '#151d20', 1.5, '#1c2b40', 1],
  [5.4, '#8ea6ff', 1.6, 50, 35, '#31457f', '#151d20', 1.5, '#1c2b40', 1],
  [6.3, '#ff9a72', 1.3, 3, -72, '#6e74ad', '#2b2f2c', 1.4, '#3a4a45', 0.8],
  [6.9, '#ffc49a', 3.2, 11, -64, '#a3a8c9', '#4a4b34', 2.0, '#6d8a4c', 0.25],
  [7.5, '#ffe9cf', 4.6, 22, -52, '#a8bcd8', '#5a6943', 2.45, '#86b159', 0],
  [12.5, '#fff1dc', 5.2, 46, 0, '#a3bddb', '#5c6b45', 2.6, '#8cb85c', 0],
  [17.2, '#fff1dc', 5.0, 30, 46, '#a3bddb', '#5c6b45', 2.55, '#8cb85c', 0],
  [18.2, '#ffd8aa', 4.5, 19, 56, '#bcbfcc', '#5e6343', 2.4, '#8aad57', 0],
  [19.2, '#ffb47c', 3.2, 9, 64, '#b9a6ac', '#56513c', 2.0, '#7a8e50', 0.15],
  [20.2, '#ff8a5e', 1.4, 2, 70, '#6c6596', '#2c2a2a', 1.85, '#3e4a40', 0.7],
  [21.0, '#8ea6ff', 1.5, 40, -10, '#384a84', '#181f22', 1.5, '#203046', 1],
  [24, '#8ea6ff', 1.6, 50, 15, '#31457f', '#151d20', 1.5, '#1c2b40', 1],
].map(k => STORY_LOOK && k[0] >= 7.5 && k[0] <= 17.2 ? [k[0], STORY_SUN[k[0]] || k[1], k[2] * 1.06, k[3], k[4], '#9db7e2', '#57603f', k[7] * 0.9, k[8], k[9]] : k)      // (the story look: a warmer sun, the shade cooler and a little deeper)
  .map(k => [k[0], new THREE.Color(k[1]), k[2], k[3], k[4], new THREE.Color(k[5]), new THREE.Color(k[6]), k[7], new THREE.Color(k[8]), k[9]]);
// (farm moments' rainy day, below: how much it's raining now, 0..1, for the light; the rest of it with tickRain)
const SNOWF = { on: false, k: 0, t: 0, pts: null, flakes: null, sky: new THREE.Color('#dfe6ec'), bg: new THREE.Color('#cdd6de') };      // (a snowy day's snowfall: tickSnow)
const RAIN = { on: false, k: 0, wet: 0, lines: null, drops: null, pud: [], worms: [], next: 0, t: 0, spawned: 0, sky: new THREE.Color('#b9c6cf'), bg: new THREE.Color('#93a6b4') };
const DAY = { hour: 12, glow: { value: 0 }, warm: { value: new THREE.Color('#ffc46e') }, shadowDir: SUN_DIR.clone(), shadowAt: 0 };
const NOON_FROM = new THREE.Vector3(-SUN_DIR.x, 0, -SUN_DIR.z).normalize();                // where the midday sun is, seen from above
const dayStart = (() => {                      // ?time=HH:MM and ?daylapse=minutes for a whole day
  const t = /^(\d{1,2})(?::(\d{2}))?$/.exec(params.get('time') || (params.has('visit') ? '23:30' : '')), lapse = parseFloat(params.get('daylapse') || '0');
  // automated tests (a browser driven by a script) see midday unless they ask for a time, so they don't depend on the clock
  const fixed = t ? Math.min(24, +t[1] + (+t[2] || 0) / 60) : navigator.webdriver ? 12.5 : null;
  return { fixed, lapse: lapse > 0 ? lapse : 0, at: performance.now() };
})();
function clockHour() {
  if (DAY.override !== undefined) return DAY.override;
  if (dayStart.lapse) {
    const from = dayStart.fixed ?? 6;
    return (from + (performance.now() - dayStart.at) / 60000 / dayStart.lapse * 24) % 24;
  }
  if (dayStart.fixed !== null) return dayStart.fixed;
  const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}
const _c = new THREE.Color(), _dir = new THREE.Vector3();
function applyDaylight(h) {
  DAY.hour = h;
  let i = 0; while (i < DAY_KEYS.length - 2 && h >= DAY_KEYS[i + 1][0]) i++;
  const A = DAY_KEYS[i], B = DAY_KEYS[i + 1], t = Math.min(1, Math.max(0, (h - A[0]) / (B[0] - A[0]))), u = t * t * (3 - 2 * t);
  const mix = (k) => A[k] + (B[k] - A[k]) * u;
  sun.color.copy(A[1]).lerp(B[1], u); sun.intensity = mix(2) * (LOOK ? LOOK.sun : 1);
  hemi.color.copy(A[5]).lerp(B[5], u); hemi.groundColor.copy(A[6]).lerp(B[6], u); hemi.intensity = mix(7) * (LOOK ? LOOK.hemi : 1);
  if (LOOK) {      // (a look's tinted sky light, the shade's colour, and sun)
    const tint = (c, k) => { if (k) { c.r *= k[0]; c.g *= k[1]; c.b *= k[2]; } };
    tint(hemi.color, LOOK.sky); tint(hemi.groundColor, LOOK.gnd); tint(sun.color, LOOK.sunTint);
  }
  scene.background.copy(A[8]).lerp(B[8], u);
  DAY.glow.value = mix(9); lampPools.update(); WATER_DAY.value = Math.max(0, 1 - DAY.glow.value * 1.4);
  if (METALS.length) { const k = metalK(); for (const m of METALS) m.envMapIntensity = k; }
  GRADE.value = DAY.glow.value * (inside.open ? 0.22 : 0.6);          // inside, by the lantern, colours keep more of themselves
  // where the light comes from: its height and how far round from midday
  const el = mix(3) * DEG, turn = mix(4) * DEG;
  _dir.copy(NOON_FROM).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn).multiplyScalar(Math.cos(el)); _dir.y = Math.sin(el);
  SUN_DIR.copy(_dir).negate().normalize();
  // (a rainy day: the sun half hidden, the sky light greyer, the sky behind the trees grey)
  if (RAIN.k > 0) { const k = RAIN.k; sun.intensity *= 1 - 0.62 * k; hemi.color.lerp(RAIN.sky, 0.4 * k); hemi.intensity *= 1 + 0.1 * k; scene.background.lerp(RAIN.bg, 0.6 * k); GRADE.value = Math.max(GRADE.value, 0.16 * k); }      // (and a cool grey over it all, the night's tint a little)
  // (snowing: the sun veiled, the sky light paler and whiter, the sky behind the trees a soft grey)
  if (SNOWF.k > 0) { const k = SNOWF.k; sun.intensity *= 1 - 0.42 * k; hemi.color.lerp(SNOWF.sky, 0.35 * k); hemi.intensity *= 1 + 0.15 * k; scene.background.lerp(SNOWF.bg, 0.55 * k); }
  // the farmer's own shadow (farmer.js FarmerShadow): the sun's way, and as dark as the light it takes away (the sun's
  // share of what lights the ground; a little less, as the farm's soft-edged shadows are)
  FARMER_SHADOW.dir.copy(SUN_DIR);
  { const lum = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, S = lum(sun.color) * sun.intensity * Math.max(0, -SUN_DIR.y), H = lum(hemi.color) * hemi.intensity;
    FARMER_SHADOW.dark = 0.9 * S / (S + H + 1e-6); }
  // the shadows are drawn again when the light has moved a little (not every frame: they're the costly part)
  const now = performance.now();
  if (SUN_DIR.angleTo(DAY.shadowDir) > 0.6 * DEG && now - DAY.shadowAt > 400) { DAY.shadowDir.copy(SUN_DIR); DAY.shadowAt = now; aimShadows(true); }
  else if (shadowAt) { sun.position.copy(sun.target.position).addScaledVector(DAY.shadowDir, -40); }
}
// lamps, lanterns and lit windows: their own materials (glow, window) gain a warm light of their own as night falls
function lightUp(mat) {
  if (mat.userData.lit || (mat.name !== 'glow' && mat.name !== 'glowc' && mat.name !== 'window')) return;
  const lamp = mat.name === 'glow', own = mat.name === 'glowc';             // (glowc: coloured bulbs that keep their colour)
  mat.userData.lit = true;
  mat.onBeforeCompile = sh => {
    sh.uniforms.dayGlow = DAY.glow; sh.uniforms.dayWarm = DAY.warm;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float dayGlow;\nuniform vec3 dayWarm;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + (own
        ? '#ifdef USE_COLOR\ntotalEmissiveRadiance += vColor.rgb * dayGlow * 1.5;\n#endif'
        : lamp
        ? '#ifdef USE_COLOR\ntotalEmissiveRadiance += mix(vColor.rgb, dayWarm, 0.35) * dayGlow * 2.4;\n#else\ntotalEmissiveRadiance += dayWarm * dayGlow * 2.4;\n#endif'
        : 'totalEmissiveRadiance += dayWarm * dayGlow * 1.25;'));
  };
  mat.customProgramCacheKey = () => 'lit-' + mat.name;
  mat.needsUpdate = true;
}
// night colours: by moonlight the eye sees little colour, so as night falls every material greys towards a moonlit blue
// (the lamps and lit windows keep their warm colour). One line added to each material's shader, after its own changes.
const NIGHT_TINT = { value: new THREE.Vector3(0.78, 0.92, 1.32) }, GRADE = { value: 0 };     // how far (0-1)
// metal (the feeders, bowls and pails, lanterns, the statue's bronze plaque): with nothing round it to reflect it showed
// nearly black (1 Nov, the play-through); a soft sky over green ground for it to shine with, dimmer as the light goes
let METAL_ENV = null; const METALS = [];
function metalShine(mat) {
  if (!mat || !mat.isMeshStandardMaterial || mat.metalness < 0.5 || mat.envMap) return;
  if (!METAL_ENV) {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const cx = cv.getContext('2d'), g = cx.createLinearGradient(0, 0, 0, 32);
    g.addColorStop(0, '#9cc4e4'); g.addColorStop(0.38, '#eef4f6'); g.addColorStop(0.47, '#ffffff'); g.addColorStop(0.53, '#8f9a70'); g.addColorStop(0.62, '#4c6232'); g.addColorStop(1, '#26331a');
    cx.fillStyle = g; cx.fillRect(0, 0, 64, 32);
    const t = new THREE.CanvasTexture(cv); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
    const pm = new THREE.PMREMGenerator(renderer); METAL_ENV = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose();
  }
  mat.envMap = METAL_ENV; mat.envMapIntensity = metalK(); METALS.push(mat); mat.needsUpdate = true;
}
const metalK = () => 0.75 * (1 - 0.85 * Math.min(1, DAY.glow.value));
// snow (23 Nov 2026, Audrey: "Can we add snow in the game for winter"; a snowy day, farm moments): as it settles, every face
// of the farm that looks up turns white, the more the flatter it lies (the ground, the lanes, roofs, the tops of fences and
// bushes and trees), the grass frosted all over; never the water, nor anything alive (the birds, the farmer, the geese and
// Biscuit are skinned: drawn as they are), nor inside a coop. One more line in each material's shader, with the night's
const SNOW_U = { value: 0 }, SNOW_COL = 'vec3(0.7, 0.74, 0.81)';      // (soft white in the sun, blue in the shade: not blinding)
const snowable = m => !m.userData.noSnow && !!(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial);
function nightGrade(mat) {
  if (!mat || mat.userData.graded || mat.userData.noGrade || mat.name === 'glow' || mat.name === 'glowc' || mat.name === 'window') return;
  mat.userData.graded = true;
  metalShine(mat);
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    sh.uniforms.dayNight = GRADE; sh.uniforms.nightTint = NIGHT_TINT;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float dayNight;\nuniform vec3 nightTint;')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n{ float nl = dot(gl_FragColor.rgb, vec3(0.2126, 0.7152, 0.0722)); gl_FragColor.rgb = mix(gl_FragColor.rgb, nl * nightTint, dayNight); }');
    if (snowable(mat) && sh.vertexShader.includes('#include <defaultnormal_vertex>') && sh.fragmentShader.includes('#include <color_fragment>')) {
      sh.uniforms.snowCover = SNOW_U; sh.uniforms.snowAll = { value: mat.userData.snowAll || 0 };
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying float vSnowUp;')
        .replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\n#ifdef USE_SKINNING\nvSnowUp = -1.0;\n#else\nvSnowUp = (vec4(transformedNormal, 0.0) * viewMatrix).y;\n#endif');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vSnowUp;\nuniform float snowCover;\nuniform float snowAll;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nif (snowCover > 0.0 && vSnowUp > -0.5) { float su = max(smoothstep(0.35, 0.8, vSnowUp), snowAll); diffuseColor.rgb = mix(diffuseColor.rgb, ' + SNOW_COL + ', snowCover * su); }');
    }
  };
  const base = prevKey && prevKey !== THREE.Material.prototype.customProgramCacheKey ? () => prevKey.call(mat) + '+night' : () => mat.onBeforeCompile.toString();
  mat.customProgramCacheKey = () => base() + (snowable(mat) ? '+snow' : '');
  mat.needsUpdate = true;
}
function gradeScene() { scene.traverse(o => { if (o.material) for (const m of [].concat(o.material)) nightGrade(m); }); }

// warm pools of light on the ground under the lamps and lanterns (soft discs, added on top, only at night)
const lampPools = {
  spots: [], mesh: null,
  add(x, z, r) { this.spots.push([x, z, r]); },
  build() {
    if (!this.spots.length) return;
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
    const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: '#ffb25a', transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    mat.userData.noGrade = true;
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), mat, this.spots.length);
    this.spots.forEach(([x, z, r], i) => this.mesh.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, 0.012, z), new THREE.Quaternion(), new THREE.Vector3(r, 1, r))));
    this.mesh.computeBoundingSphere(); this.mesh.renderOrder = 2; this.mesh.visible = false;
    still(this.mesh);
  },
  update() { if (!this.mesh) return; const g = DAY.glow.value; this.mesh.material.opacity = 0.42 * g; this.mesh.visible = g > 0.01; },
};

// (the canvas sized by its page, filling the whole screen; the picture drawn to the size it really is. It used to be given
// the window's inner size, which a phone can report short of the screen (a Home Screen app on an iPhone, just after
// turning it round), leaving a strip of the page's green showing: Audrey, 28 Oct, "no more green bar")
function resize() {
  const w = Math.round(canvas.clientWidth || window.innerWidth), h = Math.round(canvas.clientHeight || window.innerHeight);
  if (GAME_MODE && wasSide !== null && sideways() !== wasSide) { wasSide = !wasSide; sideScale(wasSide ? SIDE_K : 1 / SIDE_K); applyGrass(); }
  renderer.setSize(w, h, false);
  placeCamera();
  furDetail();
  if (inside.open) insideFrameCamera();
  wake(400);
  redrawNow = true;
}
let redrawNow = false;
window.addEventListener('resize', () => { resize(); if (typeof drawNow === 'function') drawNow(); });
window.addEventListener('orientationchange', () => { resize(); setTimeout(resize, 300); setTimeout(resize, 900); });
if (window.visualViewport) visualViewport.addEventListener('resize', resize);
if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(canvas);
// how much fur and fluff to draw: from how big birds are on screen, and the quality level
function furDetail() { setFurDetail(renderer.getPixelRatio() * (canvas.clientHeight || window.innerHeight) / (2 * view.size), QUALITY[q].fur); }

// ------------------------------------------------------------------ colours: a touch richer, like the Unity farm's grading
const SAT = 1.15;
function richer(geo, sat = SAT, lift = 1) {
  const c = geo.getAttribute('color');
  if (!c || geo.userData.richer) return;
  const n = c.normalized, arr = c.array, k = n ? 255 : 1;
  for (let i = 0; i < c.count; i++) {
    const o = i * c.itemSize;
    const r = arr[o] / k, g = arr[o + 1] / k, b = arr[o + 2] / k;
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    arr[o] = Math.min(1, Math.max(0, (l + (r - l) * sat) * lift)) * k;
    arr[o + 1] = Math.min(1, Math.max(0, (l + (g - l) * sat) * lift)) * k;
    arr[o + 2] = Math.min(1, Math.max(0, (l + (b - l) * sat) * lift)) * k;
  }
  c.needsUpdate = true;
  geo.userData.richer = true;
}
// soft shading in the corners (7 Nov, the finish: under the eaves, where a wall meets the ground, between the boards, in a
// barrel's rim): how hidden each corner of the buildings, coops and props is was baked once into its colour's alpha
// (bake_ao.py: 255 open, lower hidden); the colour's darkened by it here, in the new look (the old look: as it was), and
// the alpha put back to 1 either way (so done once only, even on a colour copied back from before: tintedPart)
const AO = STORY_LOOK ? Math.max(0, Math.min(1, parseFloat(params.get('ao') || '0.7'))) : 0;
function ambientShade(geo) {
  const c = geo.getAttribute('color');
  if (!c || c.itemSize !== 4) return;
  const arr = c.array, k = c.normalized ? 255 : 1;
  for (let o = 0; o < arr.length; o += 4) {
    const f = 1 - AO * (1 - arr[o + 3] / k);
    if (f < 1) { arr[o] = Math.round(arr[o] * f); arr[o + 1] = Math.round(arr[o + 1] * f); arr[o + 2] = Math.round(arr[o + 2] * f); }
    arr[o + 3] = k;
  }
  c.needsUpdate = true;
}

// ------------------------------------------------------------------ a little seeded randomness (the village looks the same every time)
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ------------------------------------------------------------------ loading
const loading = document.getElementById('loading');
// the store app opens on the painted picture (its launch screen, app/icons.py) and keeps it up (the SplashScreen plugin,
// launchAutoHide false: app/capacitor.config.json) until the loading screen's own picture, the same, is ready under it:
// no plain green between the two. At most 4 seconds, whatever happens
if (window.__ffApp === true && GAME_MODE && window.Capacitor && window.Capacitor.nativePromise) {
  let hidden = false;
  const hideSplash = () => { if (hidden) return; hidden = true; requestAnimationFrame(() => requestAnimationFrame(() => { try { window.Capacitor.nativePromise('SplashScreen', 'hide', { fadeOutDuration: 250 }).catch(() => {}); } catch (e) { /* */ } })); };
  const pic = new Image();
  pic.src = (matchMedia('(orientation: landscape)').matches ? 'welcome.jpg' : 'welcome-tall.jpg') + BUST;
  if (pic.decode) pic.decode().then(hideSplash, hideSplash); else pic.onload = pic.onerror = hideSplash;
  setTimeout(hideSplash, 4000);
}
const bar = loading.querySelector('.fill');
const progress = {};
function showProgress() {
  let got = 0, total = 0;
  for (const k in progress) { got += progress[k][0]; total += progress[k][1] || 1; }
  bar.style.width = Math.round(100 * got / Math.max(1, total)) + '%';
}
function loadGLB(name) {
  return new Promise((resolve, reject) => new GLTFLoader().load(MODELS + name + BUST, glb => { unslim(glb); resolve(glb); },
    e => { progress[name] = [e.loaded, e.total || 1]; showProgress(); }, reject));
}
// a slimmed model (slim.mjs, as build.sh copies it: a still mesh's corners as whole numbers on a grid its node scales and
// moves back, its normals as bytes) made ordinary numbers again as it loads, its node put back where it was: everything after
// sees the model just as it was made
function unslim(glb) {
  const nodes = new Set();
  glb.scene.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry, p = g.attributes.position;
    if (!p || (p.array instanceof Float32Array && !p.isInterleavedBufferAttribute)) return;
    const nd = (o.scale.x !== 1 || o.position.lengthSq() > 0) ? o : o.parent, s = nd.scale.x, t = nd.position;
    const P = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { P[i * 3] = p.getX(i) * s + t.x; P[i * 3 + 1] = p.getY(i) * s + t.y; P[i * 3 + 2] = p.getZ(i) * s + t.z; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const n = g.attributes.normal;
    if (n && !(n.array instanceof Float32Array && !n.isInterleavedBufferAttribute)) {
      const N = new Float32Array(n.count * 3);
      for (let i = 0; i < n.count; i++) { _un.set(n.getX(i), n.getY(i), n.getZ(i)).normalize(); N[i * 3] = _un.x; N[i * 3 + 1] = _un.y; N[i * 3 + 2] = _un.z; }
      g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    }
    g.boundingBox = null; g.boundingSphere = null; nodes.add(nd);
  });
  for (const nd of nodes) { nd.position.set(0, 0, 0); nd.scale.set(1, 1, 1); nd.updateMatrix(); }
  glb.scene.updateMatrixWorld(true);
}
const _un = new THREE.Vector3();
function loadJSON(name) { return fetch(MODELS + name + BUST).then(r => { if (!r.ok) throw new Error(name); return r.json(); }); }
function loadImage(name) {
  return new Promise((resolve, reject) => { const im = new Image(); im.onload = () => resolve(im); im.onerror = reject; im.src = MODELS + name + BUST; });
}

const parts = {};
// the Silkie colours' Pagoda Coops (release 2, game-plan-v2.md §4): the same pagoda in its colour: the roof (Audrey, 26 Oct:
// "Roof in its colour", so each shows from the farm's view), and its frames, door, round window, pop door and roof trim
// (the white Silkies' keeps its green roof and red). Made once from the model's own vertex colours: house_sil@black,
// rustic_sil@black (faded, as the rustic's own), popdoor_sil@black. Each: [frames, trim, roof]
const SIL_TINT = { black: ['#34343e', '#22222a', '#4b4b57'], buff: ['#d4a24a', '#9c7430', '#c9a05c'], blue: ['#5d7099', '#3e4d6e', '#61759b'], partridge: ['#8c5129', '#5c3418', '#8a5a36'], grey: ['#8f9395', '#5f6365', '#8d9296'],
  // the rare colours' own coops (release 2 step 3)
  paint: ['#2a2a30', '#1c1c22', '#e6e2d8'], lavender: ['#9b8fb5', '#6e6288', '#b0a5c6'], red: ['#a8431c', '#76300f', '#b4552b'], splash: ['#7a879b', '#566173', '#d3d8df'], cuckoo: ['#4d5058', '#33363c', '#5d646e'] };
// the Silkie coops in their colours (release 2; release 4: every look of the Pagoda): each model's own colours (its lacquer,
// its trim, its roof; the rustic ones faded) swapped for the colour's, made the first time a coop of that colour needs it,
// from the model's colours as they came (kept before they're richened)
const SIL_FROM = { house: [[['#b0322a'], 0, false], [['#1c5d55'], 1, false], [['#2e7c6e', '#2e7f71'], 2, false]],
  rustic: [[['#9d6962', '#93625c', '#98655f'], 0, true], [['#455851', '#4b5f58', '#495c55'], 1, true], [['#556e66', '#5c766d'], 2, true]],
  box: [[['#a0625b'], 0, true]], shed: [[['#b0322a'], 0, false]] };
const SIL_MODELS = { house_sil: 'house', cosy_sil: 'house', deluxe_sil: 'house', popdoor_sil: 'house', rustic_sil: 'rustic', box_sil: 'box', shed_sil: 'shed' };
// the Polish's shelf colours' Little Windmills (22 Nov 2026, Audrey: "In their colour"): the Rustic mill an old one like any
// other; the Mended its roof and new paint in the colour; the Snug its cap in the colour, its door and pop door in the trim; the Cosy
// its Dutch green; the Deluxe its copper roof and cap in the colour, its Delft blue in the trim. Each colour: [main, trim]
const POL_TINT = { gold: ['#a8782c', '#2b2420'], blue: ['#566890', '#2f3a58'], buff: ['#b39573', '#6e4624'], silver: ['#9aa0a8', '#25252b'] };
const POL_FROM = { shed: [[['#403d3d'], 0, false], [['#efeadf', '#f2ede2', '#f5f0e5'], 0, false]],
  house: [[['#353b45', '#494f5a', '#454b56', '#424953'], 0, false], [['#2e6a4f', '#326c51', '#2e684d'], 1, false]],
  cosy: [[['#609669', '#5d9266', '#5f9468'], 0, false], [['#2e6a4f'], 1, false]], deluxe: [[['#5c9a86', '#4d8575', '#589480', '#60a08b', '#77b29e'], 0, false], [['#2e5aa8', '#2e58a4'], 1, false]],
  popdoor: [[['#2e684d', '#326c51'], 1, false]] };
const POL_MODELS = { shed_pol: 'shed', house_pol: 'house', cosy_pol: 'cosy', deluxe_pol: 'deluxe', popdoor_pol: 'popdoor' };
function keepSilkieColours(glb) {
  for (const name in { ...SIL_MODELS, ...POL_MODELS }) { const src = glb.scene.getObjectByName(name); if (!src) continue; for (const m of meshesOf(src)) { const a = m.geometry.attributes.color; if (a) m.geometry.userData.raw = a.array.slice(); } }
}
function tintedPart(name, col) {
  const key = name + '@' + col; if (parts[key]) return key;
  const P = POL_MODELS[name], TINT = P ? POL_TINT : SIL_TINT, FROM = P ? POL_FROM : SIL_FROM;      // (a Polish's windmill, or a Silkie's Pagoda)
  const src = parts[name], kind = P || SIL_MODELS[name]; if (!src || !kind || !TINT[col]) return name;
  const lum = c => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, FADE = new THREE.Color('#8c8780');
  const refs = FROM[kind].map(([hexes, which, faded]) => { const to = new THREE.Color(TINT[col][which]); if (faded) to.lerp(FADE, 0.45); return { cols: hexes.map(h => new THREE.Color(h)), l: lum(new THREE.Color(hexes[0])), to }; });
  const near = (c, r) => Math.abs(c.r - r.r) < 0.012 && Math.abs(c.g - r.g) < 0.012 && Math.abs(c.b - r.b) < 0.012;      // (linear: about 3 steps in 255 round these dark reds and teals)
  const o = src.clone(true); o.name = key; const c = new THREE.Color();
  for (const m of meshesOf(o)) {
    const raw = m.geometry.userData.raw; if (!raw) continue;
    m.geometry = m.geometry.clone(); m.geometry.userData = {}; const a = m.geometry.attributes.color; a.array.set(raw);      // (its own userData: a clone shares the original's, which says it's richened)
    for (let i = 0; i < a.count; i++) {
      c.setRGB(a.getX(i), a.getY(i), a.getZ(i));
      const R = refs.find(R => R.cols.some(q => near(c, q)));
      if (R) { const t = R.to.clone().multiplyScalar(lum(c) / R.l), mx = Math.max(t.r, t.g, t.b); if (mx > 1) t.multiplyScalar(1 / mx); a.setXYZ(i, t.r, t.g, t.b); }      // (never past full: a stored colour past it wraps round to dark, 22 Nov 2026)
    }
    a.needsUpdate = true; richer(m.geometry, SAT, 1); ambientShade(m.geometry);
  }
  o.updateMatrixWorld(true); parts[key] = o;
  return key;
}
const tintOf = p => p.col && p.col !== 'white' && (p.breed === 'pol' ? POL_TINT : SIL_TINT)[p.col] ? '@' + p.col : '';      // (a coop's model names: its Silkie colour's)
const inColour = (name, p) => tintOf(p) ? tintedPart(name, p.col) : name;
function part(name) {
  const p = parts[name];
  if (!p) throw new Error('missing model ' + name);
  return p.clone();
}
function meshesOf(o) { const out = []; o.traverse(c => { if (c.isMesh) out.push(c); }); return out; }

// one geometry and one material for a model (birds: one draw instead of three)
const solids = {};
function solid(name) {
  if (solids[name]) return solids[name];
  const geos = meshesOf(parts[name]).map(m => m.geometry.clone().applyMatrix4(m.matrixWorld));
  for (const g of geos) for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k);
  const geo = mergeGeometries(geos, false);
  return (solids[name] = { geo, mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }) });
}

// ------------------------------------------------------------------ the village
let V = null, PEN = null, PEN0 = null, COOPS = null;     // the village plan, and the inside of a pen (from the single farm: yard, obstacles, nest, feeder)
const plots = [];
const allBirds = [];
const grassTiles = [];

// the switch (26 Oct 2026): the 3D game took the usual address from the first game, whose offline worker there is retired
// with its ff-... caches (the first game, now in classic/, has its own worker and ffc-... caches; the saves are in
// localStorage, never touched here)
function retireOldCache() {
  try {
    if (navigator.serviceWorker) navigator.serviceWorker.getRegistrations().then(rs => { const top = new URL('../', document.baseURI).href; for (const r of rs) if (r.scope === top) r.unregister(); }).catch(() => {});
    if (window.caches) caches.keys().then(ks => { for (const k of ks) if (/^ff-/.test(k)) caches.delete(k); }).catch(() => {});
  } catch (e) { /* */ }
}
// sideways only (Audrey, 6 Nov: "let's force the game to be sideway, it should not be player portrait"): held upright, the
// game's covered by "Turn your phone sideways to play" (index.html #sideways), in the game's language (again on each turn,
// it may have changed); where the browser can, it's asked to stay sideways. (Automated checks see the farm upright as
// before, unless they ask for this with ?sideways.)
function turnSideways() {
  const el = document.getElementById('sideways'); if (!el) return;
  if (navigator.webdriver && !params.has('sideways')) document.body.classList.add('gsideways-off');
  // (a tablet says "tablet"; one already sideways whose window is upright, an iPad's window made narrow, asks for a wider
  // window: 27 Nov 2026, the app on iPad, where Apple asks every app to turn any way round and fit any window)
  const say = () => { const tab = Math.min(screen.width, screen.height) >= 600, o = screen.orientation && screen.orientation.type,
      wide = o ? o.startsWith('landscape') : Math.abs(+window.orientation || 0) === 90;      // (iOS keeps screen.width upright: the turn from its own)
    el.querySelector('.msg').textContent = game.t(tab ? (wide ? 'sideways_wide' : 'sideways_tab') : 'sideways'); };
  say(); addEventListener('resize', say);
  try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* */ }
}
async function start() {
  let welcome = null;
  if (GAME_MODE) {
    retireOldCache();
    loading.querySelector('.msg').textContent = game.t('loading');
    turnSideways();
    gameUI = new GameUI(game, { version: VERSION, bust: BUST, notes, pay: payUI, ads, age, shelf: () => shelfSheet(), busy: () => farmerBusyText(), reload: () => location.reload(), say: t => hint(t), soundTest: () => sound ? sound.test() : 'none', soundDiag: () => sound ? sound.diag() : 'off', picDiag: () => `picture ${QUALITY.length - q} of ${QUALITY.length} · ${renderer.getPixelRatio().toFixed(2)}× of ${(window.devicePixelRatio || 1).toFixed(0)}× · ${Math.round(meter.fps || 0)} fps`, music: () => { if (sound) sound.musicChanged(); }, sounds: () => { if (sound) sound.soundsChanged(); }, loaded: farmLoaded, account, onClose: gameSheetClosed, coops: () => coopsSheet(), book: () => bookSheet(true), orders: () => ordersSheet(), shop: () => shopSheet(), pantry: () => pantrySheet(), outfit: () => dressFarmer(), shows: () => showsSheet(), jobs: () => jobsSheet(), cuddle: id => gameCuddle(id), askWorms: id => gameWorms(id), trick: (id, k) => gameTrick(id, k), treat: id => treatCard(id), cuddleState: () => farmerAsleep() ? 'night' : 'ok', rare: { keep: id => keepRare(id), sell: id => sellRare(id) }, showPond: () => { const D = dockInfo(); if (D) focusOn(D.end[0], D.end[1], Math.min(view.size, sideways() ? 2.4 : 3.2)); }, showRiver: () => { const R = riverInfo(); if (R) focusOn(R.mid[0], R.mid[1], Math.min(view.size, sideways() ? 2.4 : 3.2)); } });
    // (a new farm: grandma's story, then who's farming, while the farm loads; automated checks skip the story unless ?story)
    if (!game.data) welcome = (!navigator.webdriver || params.has('story') ? gameUI.story() : Promise.resolve()).then(() => gameUI.welcome());
  }
  const fieldsP = GAME_MODE ? loadJSON('fields.json') : null;          // (the game's fields: fields.py)
  const [farm, flock, village, plan, pen, meadow, flockInfo, coopsGlb, coopsInfo, , insideGlb, insideInfo, beastsGlb, beastsInfo, faunaGlb, geeseGlb, geeseInfo, farmerGlb, farmerInfo, decorGlb, decorInfo] = await Promise.all([loadGLB('plants.glb'), loadGLB('flock.glb'),
    loadGLB('village.glb'), loadJSON('village.json'), loadJSON('layout.json'), loadImage('meadow.jpg'), loadJSON('flock.json'), loadGLB('coops.glb'),
    loadJSON('coops.json'), new THREE.TextureLoader().loadAsync(MODELS + 'silkie_hair.jpg' + BUST).then(setHairTexture), loadGLB('interiors.glb'), loadJSON('interiors.json'),
    loadGLB('beasts.glb'), loadJSON('beasts.json'), loadGLB('fauna.glb'), loadGLB('geese.glb'), loadJSON('geese.json'), loadGLB('farmer.glb'), loadJSON('farmer.json'), loadGLB('decor.glb'), loadJSON('decor.json')]);
  if (welcome) game.newFarm(await welcome);
  if (GAME_MODE && game.data && game.gardenOpen()) await loadGarden().catch(() => null);      // (the vegetable garden's models, once it's open)
  if (GAME_MODE) { LANG = game.lang; FARMER_LOOK = game.data.farmer.look; document.documentElement.lang = LANG; dogName = game.dogName(); setBeastLang(LANG); }
  V = plan; PEN = PEN0 = pen; COOPS = coopsInfo;      // (PEN0: the Snug pen, under any name)
  tagNature();
  if (GAME_MODE) {                                         // the game: its fields; no set places for coops, so no little paths to them
    FIELDS = await fieldsP;
    V.paths = V.paths.filter(l => l.length > 3);
    VILLAGE_VEG = V.props.filter(p => p.model === 'veg_patch').map(p => [p.pos[0], p.pos[2]]);      // (where the vegetable garden goes first)
    V.props = V.props.filter(p => p.model !== 'wheat_field' && p.model !== 'veg_patch');      // (the village's wheat field and vegetable patch: the farm has its own, on its land)
    fillPlotGaps();
    edgeTufts();
    const near = (x, z) => V.paths.some(l => { for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], dx = b[0] - a[0], dz = b[2] - a[2], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / L)); if (Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t) < V.pathHalf + 0.6) return true; } return false; });
    V.pebbles = V.pebbles.filter(q => near(q[0], q[2]));
  }
  inside.rooms = Object.fromEntries(Object.entries(insideInfo.rooms).map(([k, v]) => [k.replace('inside_', ''), v]));
  // the straw nest in the yard has moved into the coop's nest box: its spot is free again
  PEN.obstacles = PEN.obstacles.filter(o => Math.hypot(o[0] - PEN.nest[0], o[2] - PEN.nest[2]) > 1e-3);
  initFlock(flock, flockInfo); initBeasts(beastsGlb, beastsInfo); initGeese(geeseGlb, geeseInfo); initFarmer(farmerGlb, farmerInfo);
  keepSilkieColours(coopsGlb);                              // (the Pagodas' own colours, before they're richened below: tintedPart)
  for (const g of [farm, village, coopsGlb, insideGlb, faunaGlb, decorGlb]) {
    for (const child of [...g.scene.children]) {
      child.updateMatrixWorld(true);
      for (const m of meshesOf(child)) {
        richer(m.geometry, g === village ? 1.22 : SAT, g === village ? 1.08 : 1);
        if (g === village || g === coopsGlb || g === decorGlb) ambientShade(m.geometry);
        if (m.material) { m.material.vertexColors = true; m.material.needsUpdate = true; lightUp(m.material); }
      }
      parts[child.name] = child;
    }
  }
  buildGround(meadow);
  buildWater();
  buildPaths();
  placeDecor(decorInfo);
  if (GAME_MODE && DECOR_INFO) DECOR_INFO.foot.wheat = DECOR_INFO.foot.wheat2 = [-2.25, -1.25, 2.25, 1.25];      // (the wheat field's footprint: its bed)
  if (GAME_MODE && DECOR_INFO) DECOR_INFO.foot.garden = GARDEN_FOOT;      // (the vegetable garden's: its three beds, the can and the trug)
  if (GAME_MODE && DECOR_INFO) DECOR_INFO.foot.kennel = [KENNEL.x0 - 0.06, -KENNEL.half - 0.06, 1.45, KENNEL.food[1] + KENNEL.r + 0.02];      // (the dog's kennel: it, his bowls, the grass in front of his door)
  if (GAME_MODE) { settleCoops(); settleDecor(); hidePebbles(); }        // (each coop and decoration where it can stand, what's under it cleared)
  buildProps(); if (GAME_MODE) syncDecor(); else buildDecor();
  buildNature();
  if (GAME_MODE) outerWoods();
  buildPlots(Math.max(0, Math.min(40, parseInt(params.get('coops') || '10', 10))));
  if (params.has('lineup') && !['foxes', 'geese', 'dog', 'frogs', 'ducks', 'farmer', 'show', 'fish'].includes(params.get('lineup'))) buildLineup();
  if (params.get('lineup') === 'geese') geeseLineup = new GeeseLineup(scene, villageCentre().add(new THREE.Vector3(32, 0, 32)), 45 * DEG, rng(41));
  if (params.get('lineup') === 'ducks') { geeseLineup = new DuckLineup(scene, villageCentre().add(new THREE.Vector3(32, 0, 32)), 45 * DEG, nightGrade, rng(42)); view.min = 0.5; }
  if (params.get('lineup') === 'farmer') { farmerLineup = new FarmerLineup(scene, villageCentre().add(new THREE.Vector3(32, 0, 32)), 45 * DEG, nightGrade, rng(44), parseInt(params.get('set') || '1', 10)); view.min = 0.4; }
  if (farmerLineup) await farmerLineup.dress(loadGLB, loadJSON);          // (its outfits: &set=4, &outfit=, &wear=)
  if (params.get('lineup') === 'fish') { fishLineup = new FishLineup(scene, villageCentre().add(new THREE.Vector3(32, 0, 32)), nightGrade, VIEW_DIR); view.min = 0.1; }
  if (params.get('lineup') === 'frogs') { frogLineup = new FrogLineup(scene, villageCentre().add(new THREE.Vector3(32, 0, 32)), 45 * DEG, nightGrade, rng(43)); view.min = 0.4; }
  if (params.get('lineup') === 'show') { await loadShow(loadGLB, loadJSON); new ShowLineup({ scene, centre: villageCentre().add(new THREE.Vector3(32, 0, 32)), grade: nightGrade, newBird: (...a) => new Bird(...a), plots, allBirds, r: rng(45), params }); view.min = 0.4; }
  if (POSTER) buildPoster(beastsInfo.joints);
  if (INTRO) intro = await buildIntro(INTRO, { scene, centre: villageCentre().add(new THREE.Vector3(32, 0, 32)), part, parts, batch,
    newBird: (...a) => new Bird(...a), plots, allBirds, grade: nightGrade, heart: spawnHeart, rng, fence: buildFence, longGrass: () => longGrass(), beastJoints: beastsInfo.joints, saleBoard: () => saleBoard(gameText(LANG, 'sale_sign')), saleStakes, honeyFrame, loadGLB, loadJSON });
  buildFoxes(beastsInfo.joints);
  buildGeese();
  buildDog(beastsInfo.joints);
  buildFarmer();
  if (GAME_MODE) await dressFarmer();                     // (in the outfit last worn)
  beastJoints = beastsInfo.joints; setupReplay();
  if (allBirds.length) makeBlobs();
  buildGrass();
  addLampPools();
  gradeScene(); setMaterialHook(nightGrade); for (const m of [WOOD, FENCE_WOOD, BOARD, STAKE, RIBBON]) nightGrade(m);      // (the fences, gates and signs made later too)           // the night colours, also for materials made later (a laying hen's own)
  for (const k in parts) if (k.startsWith('inside_')) parts[k].traverse(o => { if (o.material) for (const m of [].concat(o.material)) { m.userData.noSnow = true; nightGrade(m); } });      // (no snow inside a coop)
  applyDaylight(clockHour());
  const s = V.plots[0].pos;
  view.target.set(s[0], 0, s[2]).add(new THREE.Vector3(0.6, 0, -1.2));
  view.size = 4.4;
  if (GAME_MODE) {                                       // the game: your first coop, its house and pen
    const home = plots.find(p => p.kind === 'coop' && p.frame);
    if (home) { const c = home.frame.localToWorld(new THREE.Vector3(-0.1, 0, 0.85)); view.target.set(c.x, 0, c.z); view.size = 2.9; }
    wasSide = sideways(); if (wasSide) sideScale(SIDE_K);
  }
  if (lineup) { view.target.copy(lineup.centre); view.size = 2.2; }
  if (intro) { view.target.copy(intro.g.position); view.size = 2.6; }          // (its stage, if the page is looked at as it is)
  if (foxLineup) { foxLineup.group.updateMatrixWorld(true); view.target.copy(foxLineup.group.localToWorld(new THREE.Vector3(0, 0, -0.1))); view.size = 2.35; }
  if (geeseLineup && params.get('lineup') === 'ducks') { geeseLineup.group.updateMatrixWorld(true); view.target.copy(geeseLineup.group.localToWorld(new THREE.Vector3(0, 0, 0.5))); view.size = 1.58; }
  else if (geeseLineup) { geeseLineup.group.updateMatrixWorld(true); view.target.copy(geeseLineup.group.localToWorld(new THREE.Vector3(0, 0, -1.6))); view.size = 1.6; }
  if (farmerLineup) { farmerLineup.group.updateMatrixWorld(true); const s3 = farmerLineup.set === 3; view.target.copy(farmerLineup.group.localToWorld(new THREE.Vector3(0, 0, s3 ? 0.2 : -0.5))); if (s3) view.target.sub(new THREE.Vector3(1, 0, 1).normalize().multiplyScalar(1.12 / Math.tan(42 * DEG))); view.size = s3 ? 0.5 : 3.9; }      // (set 3: the ground point behind their faces, from the camera)
  if (fishLineup) { view.target.copy(fishLineup.at(3)); view.size = 0.4; }
  if (frogLineup) { frogLineup.group.updateMatrixWorld(true); view.target.copy(frogLineup.group.localToWorld(new THREE.Vector3(0, 0, -0.02))); view.size = 0.52; }
  if (ShowLineup.on) ShowLineup.on.frameView(view);
  if (geeseFlock && params.has('geese')) { const c = geeseFlock.centre(new THREE.Vector3()); view.target.set(c.x + 0.3, 0, c.z + 0.3); view.size = 2.6; }
  if (duckFlock && params.has('ducks')) { const c = duckFlock.centre(new THREE.Vector3()); view.target.set(c.x + 0.2, 0, c.z + 0.2); view.size = 1.9; }
  if (frogPond && params.has('frogs')) { const f = frogPond.frogs[0]; view.target.set(f.pos.x + 0.2, 0, f.pos.z + 0.2); view.size = 1.6; }
  if (farmLife && params.has('farmer')) { const p = farmLife.pos; view.target.set(p.x + 0.3, 0, p.z + 0.3); view.size = 2.6; }
  if (farmDog && params.has('dog')) { const c = farmDog.centre(new THREE.Vector3()); view.target.set(c.x + 0.3, 0, c.z + 0.3); view.size = 2.4; }
  resize();
  aimShadows(true);
  if (GAME_MODE) syncLand(true);
  if (!params.has('nowarm')) warmUp();      // (all at once: no pause in which the game could start ticking before the farm is open; ?nowarm without)
  loading.classList.add('done');
  setTimeout(() => loading.remove(), 600);
  if (GAME_MODE) {
    openedAt = Date.now(); newsFrom = performance.now() + 1500; gameUI.showBar(); if (!welcome) hint(game.t('hint_move'));
    STRAY.roll = !navigator.webdriver || params.has('moments');      // (farm moments: one may begin as the farm opens; the automated checks only with ?moments)
    startFirstDay(!!welcome);                              // (a new farm: the pictures, then the first day's guide)
    try { if (sessionStorage.getItem('ff3d.loaded')) { sessionStorage.removeItem('ff3d.loaded'); hint(game.t('code_loaded', { n: game.level })); } } catch (e) { /* */ }      // (a farm code just loaded, or the farm from online)
    if (account) account.start();                          // (signed in here before: the farm kept in step with the one online)
    if (age) age.atStart().then(() => {                    // (where the law asks for it, Apple's age range now: age.js)
      if (age.child() && account && account.user) account.signOut();      // (under 13: no account; the farm stays on this phone)
    });
    if (!welcome && game.data.lastSeen && openedAt - game.data.lastSeen >= AWAY_MIN) AWAY = { from: game.data.lastSeen };      // (away a while: the summary first)
    gameTick(Date.now(), true);                            // (the eggs laid while away, at once)
  }
  else hint('Drag to look round the village, pinch or scroll to zoom, tap a bird.');
  requestAnimationFrame(frame);
}

// where the night's pools of lamplight go: under each lamp post round the green, and each coop's lanterns (the lodge's post,
// the pagoda's paper lantern, a Deluxe arch's pair)
function addLampPools() {
  const v = new THREE.Vector3();
  for (const p of V.props) if (p.model === 'lamp_post') {
    v.set(0.24, 0, 0).applyMatrix4(place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1));
    lampPools.add(v.x, v.z, 1.25 * (p.s || 1));
  }
  for (const pl of plots) {
    if (pl.kind !== 'coop') continue;
    const lk = coopLook(pl), tree = dressTree(pl), L = [...(COOPS.lights[lk.house] || COOPS.lights['house_' + pl.breed] || []), ...(COOPS.lights[lk.fence] || []), ...(tree ? [[tree[0], 0.4, tree[1]]] : [])];
    pl.pools = { from: lampPools.spots.length, L };
    for (const l of L) { v.set(l[0], 0, l[2]); pl.frame.localToWorld(v); lampPools.add(v.x, v.z, 0.75); }
  }
  lampPools.build();
}
function rebuildPools() {                                  // (a coop more, or less)
  if (lampPools.mesh) { lampPools.mesh.removeFromParent(); lampPools.mesh.material.map.dispose(); lampPools.mesh.material.dispose(); lampPools.mesh.geometry.dispose(); lampPools.mesh = null; }
  lampPools.spots = []; addLampPools();
}
function placePools(pl) {                                    // (its coop moved)
  const P = pl.pools, M = lampPools.mesh; if (!P || !M) return;
  const v = new THREE.Vector3(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(0.75, 1, 0.75);
  P.L.forEach((l, k) => { v.set(l[0], 0, l[2]); pl.frame.localToWorld(v); lampPools.spots[P.from + k] = [v.x, v.z, 0.75]; M.setMatrixAt(P.from + k, m.compose(new THREE.Vector3(v.x, 0.012, v.z), q, sc)); });
  M.instanceMatrix.needsUpdate = true; M.computeBoundingSphere();
}

function buildGround(img) {
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, cv.width, cv.height), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const l = 0.2126 * a[i] + 0.7152 * a[i + 1] + 0.0722 * a[i + 2];
    a[i] = Math.min(255, Math.max(0, l + (a[i] - l) * 1.12)); a[i + 1] = Math.min(255, Math.max(0, l + (a[i + 1] - l) * 1.12)); a[i + 2] = Math.min(255, Math.max(0, l + (a[i + 2] - l) * 1.12));
  }
  cx.putImageData(d, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.MirroredRepeatWrapping;   // seamless however far it goes
  tex.repeat.set(6, 6);                                    // one picture every 20 m
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const c = villageCentre();
  const gm = new THREE.MeshLambertMaterial({ map: tex }), detail = grassDetail(), lanes = STORY_LOOK && GAME_MODE ? laneMap(c) : null;
  gm.onBeforeCompile = sh => {                 // (soft patches, lusher and sunnier: groundPatch; close up, the fine texture of short grass)
    sh.uniforms.grassDetail = { value: detail };
    if (lanes) { sh.uniforms.laneMap = { value: lanes.tex }; sh.uniforms.laneO = { value: lanes.o }; }
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGW;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vGW;\nuniform sampler2D grassDetail;').replace('#include <map_fragment>', `#include <map_fragment>
${LOOK ? lookGround(LOOK) : `{
  float gd = texture2D(grassDetail, vGW * 0.62).r * 0.6 + texture2D(grassDetail, vGW * 0.23 + 0.37).r * 0.4;
  diffuseColor.rgb *= 0.74 + 0.52 * gd;
  float n1 = sin(vGW.x * 0.21 + sin(vGW.y * 0.17) * 1.7) * sin(vGW.y * 0.19 + sin(vGW.x * 0.13) * 1.9);
  float n2 = sin(vGW.x * 0.63 + vGW.y * 0.41 + sin(vGW.y * 0.5) * 2.0) * sin(vGW.y * 0.57 - vGW.x * 0.29);
  float t = smoothstep(-0.6, 0.6, n1 * 0.7 + n2 * 0.3);
  diffuseColor.rgb *= mix(vec3(0.9, 0.98, 0.88), vec3(1.08, 1.05, 0.9), t);
}`}${lanes ? LANE_GLSL : ''}`);
    if (lanes) sh.fragmentShader = sh.fragmentShader.replace('uniform sampler2D grassDetail;', 'uniform sampler2D grassDetail;\nuniform sampler2D laneMap; uniform vec2 laneO;\n' + LANE_FNS);
  };
  gm.customProgramCacheKey = () => 'ground-patches' + (lanes ? '+lanes' : '') + (LOOK ? '+' + params.get('look') : '');
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), gm);
  ground.rotation.x = -Math.PI / 2; ground.position.set(c.x, 0, c.z);
  still(ground);
}

// (the story look) the lanes, drawn by the ground itself so where they join and cross it's all one: a map over the ground of
// how far each spot is from the middle of the nearest lane (each lane carried on out into the woods: outward), 1 px every
// 8 cm; the ground's shader turns it into packed earth in warm browns, two wheel tracks worn darker either side of the
// middle (no wheel tracks: footpaths), little round stones, and soft edges where the grass takes over
const LANE_SIZE = 120, LANE_N = 1536, LANE_FAR = 1.0;
function laneMap(c) {
  const N = LANE_N, data = new Uint8Array(N * N).fill(255), k = N / LANE_SIZE, o = new THREE.Vector2(c.x - LANE_SIZE / 2, c.z - LANE_SIZE / 2);
  for (const l of V.paths) {
    const L = outward(l);
    for (let i = 1; i < L.length; i++) {
      const a = L[i - 1], b = L[i];
      const i0 = Math.max(0, Math.floor((Math.min(a[0], b[0]) - LANE_FAR - o.x) * k)), i1 = Math.min(N - 1, Math.ceil((Math.max(a[0], b[0]) + LANE_FAR - o.x) * k));
      const j0 = Math.max(0, Math.floor((Math.min(a[2], b[2]) - LANE_FAR - o.y) * k)), j1 = Math.min(N - 1, Math.ceil((Math.max(a[2], b[2]) + LANE_FAR - o.y) * k));
      for (let j = j0; j <= j1; j++) for (let ii = i0; ii <= i1; ii++) {
        const d = segDist(o.x + (ii + 0.5) / k, o.y + (j + 0.5) / k, a, b); if (d >= LANE_FAR) continue;
        const v = Math.round(d / LANE_FAR * 255), at = j * N + ii; if (v < data[at]) data[at] = v;
      }
    }
  }
  const tex = new THREE.DataTexture(data, N, N, THREE.RedFormat, THREE.UnsignedByteType);
  tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
  return { tex, o };
}
const LANE_FNS = `float lh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float ln(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lh(i), lh(i + vec2(1.0, 0.0)), f.x), mix(lh(i + vec2(0.0, 1.0)), lh(i + vec2(1.0, 1.0)), f.x), f.y); }`;
const LANE_GLSL = `
{
  float ld = texture2D(laneMap, (vGW - laneO) / ${LANE_SIZE.toFixed(1)}).r * ${LANE_FAR.toFixed(2)};
  float n1 = ln(vGW * 3.1), n2 = ln(vGW * 11.0), n3 = ln(vGW * 0.7);
  float a = ld / 0.44;
  float lane = 1.0 - smoothstep(0.9, 1.06, a + (n2 - 0.5) * 0.1 + (n1 - 0.5) * 0.08);
  if (lane > 0.0) {
    // (linear colours) a footpath (7 Nov, Audrey: the wheel tracks looked "like cars are involved which is not the case"):
    // warm packed earth, trodden paler and smoother down the middle where feet go, a little darker and rougher towards the
    // sides, little round stones
    vec3 earth = mix(vec3(0.3, 0.15, 0.06), vec3(0.44, 0.24, 0.1), n1 * 0.7 + n3 * 0.3);
    earth *= 0.88 + 0.2 * n2 * smoothstep(0.15, 0.7, a);
    float worn = 1.0 - smoothstep(0.1, 0.62, a + (n1 - 0.5) * 0.14);
    earth = mix(earth, vec3(0.52, 0.32, 0.15) * (0.96 + 0.08 * n1), worn * 0.55);
    vec2 sc = vGW * 14.0, sf = fract(sc) - 0.5;
    float st = step(0.95, lh(floor(sc))) * (1.0 - smoothstep(0.18, 0.26, length(sf))) * step(0.25, a) * step(a, 0.85);
    earth = mix(earth, vec3(0.5, 0.46, 0.38) * (0.85 + 0.3 * lh(floor(sc) + 3.0)), st);
    float edge = smoothstep(0.78, 0.98, a + (n1 - 0.5) * 0.16 + (n2 - 0.5) * 0.06);
    earth = mix(earth, diffuseColor.rgb, edge * 0.7);
    diffuseColor.rgb = mix(diffuseColor.rgb, earth, lane);
  }
}`;
function villageCentre() { const c = V.bounds.corners; return new THREE.Vector3((c[0][0] + c[2][0]) / 2, 0, (c[0][2] + c[2][2]) / 2); }

function still(o, cast = false, receive = true) {          // a part of the village that never moves
  o.traverse(c => { if (c.isMesh) { c.castShadow = cast; c.receiveShadow = receive; } });
  o.updateMatrixWorld(true);
  o.traverse(c => { c.matrixAutoUpdate = false; });
  scene.add(o);
  return o;
}

// a ribbon along a line on the ground (paths, streams, their banks), with round ends so lanes join smoothly
function ribbon(points, half, y, flowing = false) {
  const pos = [], idx = [], flow = [];
  const P = points.map(p => new THREE.Vector2(p[0], p[2]));
  const n = P.length; let along = 0; const dirs = [], alongs = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
    const d = new THREE.Vector2().subVectors(b, a).normalize();
    const nx = -d.y, nz = d.x;
    if (i) along += P[i].distanceTo(P[i - 1]);
    dirs.push(d); alongs.push(along);
    pos.push(P[i].x + nx * half, y, P[i].y + nz * half, P[i].x - nx * half, y, P[i].y - nz * half);
    flow.push(along, 1, d.x, d.y, along, -1, d.x, d.y);            // (along it in metres, across it -1..1, its way)
    if (i < n - 1) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  for (const [end, d, al] of [[P[0], dirs[0], alongs[0]], [P[n - 1], dirs[n - 1], alongs[n - 1]]]) {        // round caps
    const c = pos.length / 3; pos.push(end.x, y, end.y); flow.push(al, 0, d.x, d.y);
    for (let s = 0; s <= 16; s++) {
      const t = s / 16 * Math.PI * 2, ox = Math.cos(t) * half, oz = Math.sin(t) * half;
      pos.push(end.x + ox, y, end.y + oz); flow.push(al + ox * d.x + oz * d.y, (ox * -d.y + oz * d.x) / half, d.x, d.y);
    }
    for (let s = 0; s < 16; s++) idx.push(c, c + 2 + s, c + 1 + s);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (flowing) g.setAttribute('flow', new THREE.Float32BufferAttribute(flow, 4));
  g.setIndex(idx);
  const nrm = new Float32Array(pos.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;      // flat on the ground
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  return g;
}

const DIRT = new THREE.MeshLambertMaterial({ color: '#c79a62', side: THREE.DoubleSide });
// soft banks: colours (and how much of each shows) from the water outwards, fading into the grass
const BANK_SOFT = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
const BANK_RINGS = [[0.97, '#4f3a27', 1], [1.015, '#6b4f33', 1], [1.05, '#9a7a50', 1], [1.09, '#b8996a', 0.95], [1.14, '#a99d66', 0.55], [1.21, '#93a05c', 0]];
const BANK_COLS = h => [[h - 0.06, '#4f3a27', 1], [h + 0.05, '#6b4f33', 1], [h + 0.13, '#9a7a50', 1], [h + 0.22, '#b8996a', 0.9], [h + 0.31, '#a99d66', 0.5], [h + 0.42, '#93a05c', 0]];
function rgbaOf(hex, a) { const c = new THREE.Color(hex); return [c.r, c.g, c.b, a]; }
function bankRing(c, au, av, rings, y) {         // round the pond: its wobbly ellipse, ring by ring
  const N = 96, pos = [], col = [], idx = [];
  for (const [sc, hex, a] of rings) for (let s = 0; s <= N; s++) {
    const t = s / N * Math.PI * 2, w = sc * (1 + 0.035 * Math.sin(t * 5 + 1) + 0.02 * Math.sin(t * 9));
    const x = c.x + (au.x * Math.cos(t) + av.x * Math.sin(t)) * w, z = c.z + (au.z * Math.cos(t) + av.z * Math.sin(t)) * w;
    pos.push(x, y, z);
    // (open where a stream runs into it or out of it: the stream's own banks carry on there)
    let gap = 1; for (const st of V.streams) for (let i = 1; i < st.length; i++) gap = Math.min(gap, Math.max(0, Math.min(1, (segDist(x, z, st[i - 1], st[i]) - V.streamHalf) / 0.25)));
    col.push(...rgbaOf(hex, a * gap));
  }
  for (let r = 0; r < rings.length - 1; r++) for (let s = 0; s < N; s++) { const a = r * (N + 1) + s, b = a + 1, cc = a + N + 1, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
  return flatGeo(pos, col, idx);
}
function flatGeo(pos, col, idx) {
  for (let i = 0; i < idx.length; i += 3) {       // (every triangle facing up, lit like the ground round it)
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    const ny = (pos[b + 2] - pos[a + 2]) * (pos[c] - pos[a]) - (pos[b] - pos[a]) * (pos[c + 2] - pos[a + 2]);
    if (ny < 0) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setIndex(idx);
  const nrm = new Float32Array(pos.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  return g;
}
function bandRibbon(points, cols, y) {           // along a stream: its banks either side, with rounded ends (cols: from the middle out)
  const P = points.map(p => new THREE.Vector2(p[0], p[2])), n = P.length, pos = [], col = [], idx = [], K = cols.length;
  const dirs = P.map((_, i) => new THREE.Vector2().subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize());
  const add = (x, z, k) => { pos.push(x, y, z); col.push(...rgbaOf(cols[k][1], cols[k][2])); };
  // the length: for each side, its columns from the inside out
  for (let i = 0; i < n; i++) for (const side of [1, -1]) for (let k = 0; k < K; k++) { const nx = -dirs[i].y * side, nz = dirs[i].x * side; add(P[i].x + nx * cols[k][0], P[i].y + nz * cols[k][0], k); }
  const row = 2 * K, at = (i, side, k) => i * row + (side > 0 ? 0 : K) + k;
  for (let i = 0; i < n - 1; i++) for (const side of [1, -1]) for (let k = 0; k < K - 1; k++) { const a = at(i, side, k), b = at(i + 1, side, k), c2 = at(i, side, k + 1), d = at(i + 1, side, k + 1); idx.push(a, c2, b, b, c2, d); }
  // the ends: half rings from one side round to the other
  for (const [i, out] of [[0, -1], [n - 1, 1]]) {
    const d = dirs[i].clone().multiplyScalar(out), nx = -dirs[i].y, nz = dirs[i].x, S = 12, base = pos.length / 3;
    for (let s = 0; s <= S; s++) { const th = -Math.PI / 2 + s / S * Math.PI, cx = Math.cos(th), sx = Math.sin(th);
      for (let k = 0; k < K; k++) add(P[i].x + (d.x * cx + nx * sx) * cols[k][0], P[i].y + (d.y * cx + nz * sx) * cols[k][0], k); }
    for (let s = 0; s < S; s++) for (let k = 0; k < K - 1; k++) { const a = base + s * K + k, b = a + K, c2 = a + 1, dd = b + 1; idx.push(a, c2, b, b, c2, dd); }
  }
  return flatGeo(pos, col, idx);
}
const BANK = new THREE.MeshLambertMaterial({ color: '#b48c5c', side: THREE.DoubleSide });
const WATER = new THREE.MeshStandardMaterial({ color: '#5fb3d6', roughness: 0.12, metalness: 0.0, side: THREE.DoubleSide });
// ------------------------------------------------------------------ moving water (Audrey, 23 Oct: "Perfect next": the pond's moving
// water, frogs and ducks). The pond: little wind ripples drifting across it (a few travelling waves of different lengths
// and ways, their strength coming and going in gusts), which the light catches: each wave's side facing you a shade
// lighter, the other darker, and the sun glinting off them; deeper blue in the middle, lighter in the shallows, a bright
// wet line at the bank. The streams: the water flowing along them, faster in the middle, with streaks and ripples carried
// downstream and a little white water round the edges. Worked out in the material's own shader, from where each point
// is (no textures); the night colours apply as before.
const WATER_T = { value: 0 }, WATER_DAY = { value: 1 };            // (the sparkles fade out at night)
function waterShader(mat, kind, extra = {}) {
  mat.userData.noSnow = true;      // (no snow on the water)
  mat.onBeforeCompile = sh => {
    sh.uniforms.wTime = WATER_T; sh.uniforms.wDay = WATER_DAY;
    for (const k in extra) sh.uniforms[k] = extra[k];
    const stream = kind === 'stream';
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;' + (stream ? '\nattribute vec4 flow;\nvarying vec4 vFlow;' : ''))
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;' + (stream ? '\nvFlow = flow;' : ''));
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
uniform float wTime; uniform float wDay;
varying vec3 vWPos;
${stream ? 'varying vec4 vFlow;' : ''}
uniform vec3 pondC; uniform vec3 pondU; uniform vec3 pondV;
float pondAt(vec2 w) { vec2 rel = w - pondC.xz; float pa = dot(rel, pondU.xz) / dot(pondU.xz, pondU.xz), pb = dot(rel, pondV.xz) / dot(pondV.xz, pondV.xz); float at = atan(pb, pa); return length(vec2(pa, pb)) / (1.0 + 0.035 * sin(at * 5.0 + 1.0) + 0.02 * sin(at * 9.0)); }
float wh, whf; vec2 wg; float wEdge;
void wave(vec2 p, vec2 d, float k, float sp, float a) { float ph = dot(p, d) * k - wTime * sp; float v = a * sin(ph); wh += v; if (k > 10.0) whf += v; wg += a * k * cos(ph) * d; }
// (the stream's ripples at one moment, in the water's own frame: they're carried downstream by moving this frame along)
vec3 ripples(vec2 p) {
  vec3 r = vec3(0.0);
  for (int i = 0; i < 5; i++) {
    float fi = float(i), k = 4.2 + fi * 3.3, a = 0.0062 / (1.0 + fi * 0.55);
    vec2 d = vec2(cos(fi * 2.39 + 0.4), sin(fi * 2.39 + 0.4));
    float ph = dot(p, d) * k + fi * 1.7 + sin(dot(p, d.yx) * 0.9 + fi) * 0.8 - wTime * (0.6 + fi * 0.25);
    r += vec3(a * sin(ph), a * k * cos(ph) * d);
  }
  return r;
}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  wh = 0.0; wg = vec2(0.0);
  ${stream ? `
  // (6 Nov 2026, Audrey: "Can you please improve what the water looks like": its streaks had looked stretched) the ripples
  // carried downstream, fastest in the middle, in two layers taking turns (each moved along for a few seconds, then
  // faded out as the other fades in), so they drift with the water and never stretch round a bend
  float ac = vFlow.y; vec2 dir = normalize(vFlow.zw);
  float sp = 0.45 * (0.5 + 0.5 * (1.0 - ac * ac)), t1 = fract(wTime * 0.16), t2 = fract(wTime * 0.16 + 0.5), w2 = abs(t1 * 2.0 - 1.0);
  vec3 r1 = ripples(vWPos.xz - dir * sp * t1 / 0.16), r2 = ripples(vWPos.xz - dir * sp * t2 / 0.16 + vec2(3.7, 1.3));
  vec3 rr = mix(r1, r2, w2);
  wh = rr.x; wg = rr.yz * (1.0 - 0.5 * smoothstep(0.75, 1.0, abs(ac)));
  whf = wh;
  wEdge = abs(ac);` : `
  // where in the pond: 0 in the middle, 1 at the bank (the ellipse with its wobble)
  vec2 rel = vWPos.xz - pondC.xz;
  float pa = dot(rel, pondU.xz) / dot(pondU.xz, pondU.xz), pb = dot(rel, pondV.xz) / dot(pondV.xz, pondV.xz);
  float at = atan(pb, pa), wob = 1.0 + 0.035 * sin(at * 5.0 + 1.0) + 0.02 * sin(at * 9.0);
  wEdge = length(vec2(pa, pb)) / wob;
  vec2 p = vWPos.xz;
  p += 0.32 * vec2(sin(p.y * 0.83 + wTime * 0.29), sin(p.x * 0.71 - wTime * 0.23));        // (so the ripples aren't in neat rows)
  // patches of the pond ruffled by the breeze and calmer patches between, drifting across it
  float gust = 0.35 + 0.65 * smoothstep(-0.6, 0.9, sin(p.x * 0.53 + wTime * 0.21) * sin(p.y * 0.61 - wTime * 0.16) + 0.35 * sin((p.x + p.y) * 0.9 + wTime * 0.4));
  whf = 0.0;
  wave(p, normalize(vec2(0.8, 0.6)), 1.9, 0.9, 0.006);
  wave(p, normalize(vec2(-0.45, 0.89)), 4.7, 1.7, 0.0045 * gust);
  wave(p, normalize(vec2(0.31, -0.95)), 7.3, 2.2, 0.0035 * gust);
  wave(p, normalize(vec2(-0.93, -0.36)), 11.0, 2.8, 0.0024 * gust);
  wave(p, normalize(vec2(0.97, -0.22)), 15.5, 3.4, 0.0016 * gust);
  wave(p, normalize(vec2(0.55, 0.83)), 21.0, 4.1, 0.0011 * gust);
  wg *= 1.0 - 0.6 * smoothstep(0.86, 1.0, wEdge);          // (calmer right at the bank)`}
  vec3 nW = normalize(vec3(-wg.x, 1.0, -wg.y));
  normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);
}`)
      .replace('#include <emissivemap_fragment>', `
{
  // (after the normal is worked out, before the light falls on it) the light on the ripples: the side of a wave facing the player lighter, the far side darker
  vec2 toCam = normalize(cameraPosition.xz - vWPos.xz);
  float face = dot(wg, toCam);
  ${stream ? `
  ${STORY_LOOK ? 'vec3 deep = vec3(0.015, 0.17, 0.36), shallow = vec3(0.13, 0.55, 0.62);' : 'vec3 deep = vec3(0.035, 0.24, 0.42), shallow = vec3(0.17, 0.53, 0.66);'}          // (the pond's own: the two waters one; the story look: a deep green-blue, clear and sandy at the edges)
  diffuseColor.rgb = mix(deep, shallow, smoothstep(0.15, 1.0, wEdge));
  float foam = smoothstep(0.8, 0.99, wEdge) * smoothstep(0.35, 1.0, 0.5 + 0.5 * sin(dot(vWPos.xz, normalize(vFlow.zw)) * 6.0 - wTime * 2.2 + vFlow.y * 3.0));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.94, 0.95), foam * 0.4 * smoothstep(1.02, 1.3, pondAt(vWPos.xz)));
  // (where it runs into the pond, or out of it: no end of it to see, the stream fades into the pond's water)
  float pe = pondAt(vWPos.xz);
  diffuseColor.rgb = mix(mix(deep, shallow, smoothstep(0.4, 0.98, pe)), diffuseColor.rgb, smoothstep(1.0, 1.5, pe));      // (its colour the pond's as it reaches it)
  diffuseColor.a *= smoothstep(0.9, 1.0, pe);
  diffuseColor.rgb *= 1.0 + 3.4 * face;
  diffuseColor.rgb += vec3(0.07, 0.09, 0.09) * smoothstep(0.04, 0.065, face) * (1.0 - smoothstep(0.8, 0.95, wEdge));` : `
  ${STORY_LOOK ? 'vec3 deep = vec3(0.015, 0.17, 0.36), shallow = vec3(0.13, 0.55, 0.62);' : 'vec3 deep = vec3(0.035, 0.24, 0.42), shallow = vec3(0.17, 0.53, 0.66);'}         // (linear colours: #3487ad and #72bfd4; the story look: #2273a1 and #64c3cf, deeper in the middle)
  diffuseColor.rgb = mix(deep, shallow, smoothstep(0.4, 0.98, wEdge));
  ${STORY_LOOK ? `// (the story look) the sandy bottom showing through at the edge, with a few stones
  { vec2 q = vWPos.xz * 2.3; float sn = fract(sin(dot(floor(q), vec2(12.9898, 78.233))) * 43758.5453);
    float shore = smoothstep(0.72, 0.95, wEdge);
    vec3 sand = mix(vec3(0.3, 0.27, 0.15), vec3(0.22, 0.2, 0.11), sn);
    diffuseColor.rgb = mix(diffuseColor.rgb, sand, shore * 0.1); }` : ''}
  diffuseColor.rgb *= 1.0 + 3.4 * face;
  diffuseColor.rgb += vec3(0.07, 0.09, 0.09) * smoothstep(0.04, 0.065, face) * (1.0 - smoothstep(0.88, 0.97, wEdge));     // (the brightest ripple faces, crisp)
  // little sparkles of light here and there, each twinkling on and off, more where the breeze ruffles the water, by day
  vec2 sp = vWPos.xz * 3.2, cell = floor(sp), fr = fract(sp) - 0.5;
  float rnd = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.55);
  vec2 off = (vec2(fract(rnd * 17.3), fract(rnd * 31.7)) - 0.5) * 0.55;
  float tw = smoothstep(0.6, 1.0, sin(wTime * (1.6 + rnd * 2.8) + rnd * 60.0));
  float spark = (1.0 - smoothstep(0.05, 0.11, length((fr - off) * vec2(1.0, 1.7)))) * tw * step(0.5, rnd) * smoothstep(0.0, 0.004, whf + 0.002);
  spark *= 1.0 - smoothstep(0.85, 0.97, wEdge);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.98, 1.0), spark * 0.8 * wDay);
  ${STORY_LOOK ? `// (the story look, 7 Nov: "pond had no difference") the bottom seen through the clear shallows: sand and pebbles, wavering
  // with the ripples; a darker drop-off where it gets deep; the sky's clouds drifting across the water, softly mirrored
  { vec2 bq = vWPos.xz * 3.4 + wg * 2.2, bc = floor(bq), bf = fract(bq) - 0.5;
    float r1 = fract(sin(dot(bc, vec2(41.3, 289.1))) * 43758.55), r2 = fract(sin(dot(bc, vec2(17.7, 113.9))) * 23131.7);
    float peb = (1.0 - smoothstep(0.16 + 0.12 * r1, 0.24 + 0.12 * r1, length(bf - (vec2(r1, r2) - 0.5) * 0.4))) * step(0.45, r2);
    vec3 bottom = mix(vec3(0.3, 0.3, 0.16), vec3(0.2, 0.22, 0.12), r1);
    bottom = mix(bottom, vec3(0.36, 0.34, 0.27) * (0.8 + 0.4 * r2), peb);
    bottom *= vec3(0.42, 1.0, 1.05);                                 // (seen through the water: tinted by it)
    float shallow2 = smoothstep(0.72, 0.95, wEdge);
    diffuseColor.rgb = mix(diffuseColor.rgb, bottom * (1.0 + 2.5 * face), shallow2 * 0.45);
    diffuseColor.rgb *= 1.0 - 0.22 * smoothstep(0.5, 0.64, wEdge) * (1.0 - smoothstep(0.64, 0.8, wEdge));
    vec2 cq = vWPos.xz * 0.11 + vec2(wTime * 0.012, wTime * 0.006) + wg * 0.6;
    float cl = sin(cq.x * 2.1 + sin(cq.y * 1.7) * 1.4) * sin(cq.y * 2.6 + sin(cq.x * 1.3) * 1.2);
    cl = smoothstep(0.15, 0.85, cl * 0.5 + 0.5);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.78, 0.86), cl * 0.12 * (1.0 - shallow2) * wDay); }` : ''}
  // a bright wet line where the water meets the bank, coming and going with the little waves
  float lap = smoothstep(0.93, 0.985, wEdge) * (1.0 - smoothstep(0.985, 1.0, wEdge));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.94, 0.95), lap * (0.45 + 0.25 * sin(wTime * 1.3 + atan(vWPos.z - pondC.z, vWPos.x - pondC.x) * 9.0)));`}
}
#include <emissivemap_fragment>`);
  };
  mat.customProgramCacheKey = () => 'water-' + kind;
  mat.needsUpdate = true;
  return mat;
}
// the Golden Egg Fountain's water (24 Nov 2026, Audrey: "Yes, put it in (Recommended)": "with the water moving"), two parts of
// decor.glb (grand.py fountain_dec): 'pool', the still water in the basin and the two bowls, rings running out from where
// the water falls in (a pale lacy line there), the light on them, the pond's little sparkles by day; 'fall', the bowls'
// curtains and the frogs' arcs, see-through, brighter streaks running down them. In the fountain's own frame (its glTF
// axes, y up), so it turns with it; its own clock (FOUNTAIN_T on the farm, moved on with the farm's frames; FOUNTAIN_PV_T on
// its 3D page in the shop, with the page's)
const FOUNTAIN_T = { value: 0 }, FOUNTAIN_PV_T = { value: 0 }, FOUNTAIN_MATS = {};
const FOUNTAIN_POOLS = 'vec3(0.28, 0.69, 0.94), vec3(1.07, 0.36, 0.55), vec3(1.47, 0.0, 0.29)';      // (each pool: its height, where water falls in, its edge)
function fountainMat(kind, clock = FOUNTAIN_T) {
  const key = kind + (clock === FOUNTAIN_T ? '' : '-pv');
  if (FOUNTAIN_MATS[key]) return FOUNTAIN_MATS[key];
  const fall = kind === 'fall';
  const mat = new THREE.MeshStandardMaterial(fall ? { color: 0xd6eefa, roughness: 0.12, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide }
    : { color: 0x5fa9d0, roughness: 0.14, metalness: 0 });
  mat.name = 'fountain_' + kind; mat.userData.noSnow = true;
  mat.onBeforeCompile = sh => {
    sh.uniforms.fTime = clock; sh.uniforms.wDay = WATER_DAY;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vLoc; varying vec3 vAx; varying vec3 vAy; varying vec3 vAz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLoc = position; vAx = normalize((modelViewMatrix * vec4(1.0, 0.0, 0.0, 0.0)).xyz); vAy = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); vAz = normalize((modelViewMatrix * vec4(0.0, 0.0, 1.0, 0.0)).xyz);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float fTime; uniform float wDay;\nvarying vec3 vLoc; varying vec3 vAx; varying vec3 vAy; varying vec3 vAz;\nvec2 fg; float fFoam;')
      .replace('#include <normal_fragment_maps>', fall ? '#include <normal_fragment_maps>' : `#include <normal_fragment_maps>
{
  // which pool: its height, the ring where the water falls in (the top bowl's: the egg's cup in the middle), its edge
  vec3 P[3] = vec3[3](${FOUNTAIN_POOLS});
  vec3 pl = P[0]; for (int i = 1; i < 3; i++) if (abs(vLoc.y - P[i].x) < abs(vLoc.y - pl.x)) pl = P[i];
  float r = length(vLoc.xz), d = abs(r - pl.y), sg = r > pl.y ? 1.0 : -1.0;
  vec2 dir = r > 1e-4 ? vLoc.xz / r : vec2(0.0);
  float amp = 0.05 * exp(-d * 6.0);
  fg = dir * sg * amp * cos(d * 46.0 - fTime * 3.4);                    // (the rings, running out from where it falls in)
  fg += 0.012 * vec2(sin(vLoc.x * 21.0 + vLoc.z * 7.0 + fTime * 2.3), cos(vLoc.z * 19.0 - vLoc.x * 5.0 - fTime * 1.9));
  fg *= 1.0 - smoothstep(pl.z - 0.06, pl.z, r) * 0.6;                    // (calmer at the edge)
  fFoam = (1.0 - smoothstep(0.0, 0.05, d)) * (0.55 + 0.45 * sin(atan(vLoc.z, vLoc.x) * 26.0 + fTime * 5.0 + sin(r * 30.0)));
  vec3 nL = normalize(vec3(-fg.x, 1.0, -fg.y));
  normal = normalize(vAx * nL.x + vAy * nL.y + vAz * nL.z);
}`)
      .replace('#include <emissivemap_fragment>', (fall ? `
{
  // the falling water: streaks running down, in strands round the curtain (and along each frog's arc), brighter where they run
  float r = length(vLoc.xz), a = atan(vLoc.z, vLoc.x);
  float strand = 0.5 + 0.5 * sin(a * 37.0 + sin(a * 9.0) * 2.0);
  float h = fract(sin(floor(a * 37.0 / 6.2832 * 2.0) * 12.9898) * 43758.55);
  float run = smoothstep(0.45, 1.0, sin((vLoc.y + r) * 9.0 + fTime * (5.5 + h * 2.0) + h * 20.0));
  float s = run * (0.45 + 0.55 * strand);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), s * 0.55);
  diffuseColor.a = 0.3 + 0.42 * s + 0.1 * strand;
}` : `
{
  vec3 P[3] = vec3[3](${FOUNTAIN_POOLS});
  vec3 pl = P[0]; for (int i = 1; i < 3; i++) if (abs(vLoc.y - P[i].x) < abs(vLoc.y - pl.x)) pl = P[i];
  float r = length(vLoc.xz);
  diffuseColor.rgb = mix(vec3(0.022, 0.19, 0.39), vec3(0.12, 0.45, 0.63), smoothstep(0.2, 1.0, r / pl.z));      // (a little deeper than the pond's: deeper in the middle)
  // the light on the rings: the side of each facing the player lighter (towards the camera, in the fountain's frame)
  vec3 vd = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition), toCam = normalize(vec3(dot(vd, vAx), 0.0, dot(vd, vAz)) + vec3(1e-4, 0.0, 0.0));
  float face = dot(fg, toCam.xz);
  diffuseColor.rgb *= 1.0 + 4.0 * face;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.94, 0.97), fFoam * 0.55);
  // little sparkles here and there, twinkling, by day
  vec2 sp = vLoc.xz * 14.0, cell = floor(sp), fr = fract(sp) - 0.5;
  float rnd = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.55);
  float tw = smoothstep(0.65, 1.0, sin(fTime * (1.8 + rnd * 3.0) + rnd * 60.0));
  float spark = (1.0 - smoothstep(0.06, 0.13, length(fr - (vec2(fract(rnd * 17.3), fract(rnd * 31.7)) - 0.5) * 0.5))) * tw * step(0.55, rnd);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.99, 1.0), spark * 0.85 * wDay * (1.0 - smoothstep(pl.z - 0.05, pl.z, r)));
}`) + '\n#include <emissivemap_fragment>');
  };
  mat.customProgramCacheKey = () => 'fountain-' + kind;
  nightGrade(mat);
  return (FOUNTAIN_MATS[key] = mat);
}
// the water put in a fountain's group (on the farm, or on its 3D page in the shop)
function fountainWater(g, clock = FOUNTAIN_T) {
  for (const kind of ['pool', 'fall']) {
    const p = parts['fountain_' + kind]; if (!p) continue;
    for (const m of meshesOf(p)) {
      const k = new THREE.Mesh(m.geometry, fountainMat(kind, clock)); k.matrixAutoUpdate = false; k.matrix.copy(m.matrixWorld);
      k.receiveShadow = kind === 'pool'; k.castShadow = false; k.renderOrder = kind === 'fall' ? 2 : 0; g.add(k);
    }
  }
}

function buildPaths() {
  if (!(STORY_LOOK && GAME_MODE)) {          // (the story look: the ground itself draws the lanes, laneMap)
    const geos = V.paths.map((p, i) => ribbon(GAME_MODE ? outward(p) : p, V.pathHalf, 0.004 + (i % 7) * 0.0003));
    still(new THREE.Mesh(mergeGeometries(geos, false), DIRT));
  }
  // pebbles along the edges, in one batch
  const peb = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.03, 0), new THREE.MeshLambertMaterial({ color: '#cfc8ba' }), V.pebbles.length);
  const r = rng(5), m = new THREE.Matrix4(), qn = new THREE.Quaternion(), e = new THREE.Euler();
  PEBBLES.mesh = peb; PEBBLES.at = [];
  V.pebbles.forEach((p, i) => {
    const s = 0.6 + r() * 0.8;
    m.compose(new THREE.Vector3(p[0], 0.008, p[2]), qn.setFromEuler(e.set(r() * 3, r() * 3, r() * 3)), new THREE.Vector3(s * 1.2, s * 0.6, s));
    peb.setMatrixAt(i, m); PEBBLES.at.push(m.clone());
  });
  peb.computeBoundingSphere();
  still(peb);
  hidePebbles();
}
const PEBBLES = { mesh: null, at: [] };
function hidePebbles() {                                    // (none showing through a coop)
  if (!PEBBLES.mesh || !GAME_MODE) return;
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  V.pebbles.forEach((p, i) => PEBBLES.mesh.setMatrixAt(i, underCoop(p[0], p[2], 0.1) ? zero : PEBBLES.at[i]));
  PEBBLES.mesh.instanceMatrix.needsUpdate = true;
}

function buildWater() {
  // the pond: an ellipse of water in a ring of bank
  const P = V.pond, c = new THREE.Vector3(...P.center), au = new THREE.Vector3(...P.axisU), av = new THREE.Vector3(...P.axisV);
  const ellipse = (scale, y) => {
    const pos = [c.x, y, c.z], idx = [];
    for (let s = 0; s <= 64; s++) {
      const t = s / 64 * Math.PI * 2, w = 1 + 0.035 * Math.sin(t * 5 + 1) + 0.02 * Math.sin(t * 9);
      pos.push(c.x + (au.x * Math.cos(t) + av.x * Math.sin(t)) * scale * w, y, c.z + (au.z * Math.cos(t) + av.z * Math.sin(t)) * scale * w);
    }
    for (let s = 0; s < 64; s++) idx.push(0, s + 1, s + 2);      // counter-clockwise seen from above: facing up
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const nrm = new Float32Array(pos.length); for (let i = 1; i < nrm.length; i += 3) nrm[i] = 1;
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    return g;
  };
  // (6 Nov 2026, Audrey: "Can you please improve what the water looks like") the banks: dark wet earth at the water's edge,
  // then sand, then fading into the grass (no hard line round the water); the streams run into the pond and out of it
  // with no end to see, in the pond's own colours
  still(new THREE.Mesh(bankRing(c, au, av, BANK_RINGS, 0.003), BANK_SOFT)).renderOrder = -1;      // (the banks drawn first, the streams' water over them)
  const shape = { pondC: { value: c }, pondU: { value: au }, pondV: { value: av } };
  const pond = waterShader(WATER.clone(), 'pond', shape);
  if (STORY_LOOK) pond.roughness = 0.3;      // (the story look: less of the sun's milky sheen over it, its own colours showing)
  still(new THREE.Mesh(ellipse(1.0, 0.007), pond));
  // the streams, each in its banks, flowing from its first point to its last (the west one into the pond, the other out of it)
  const flowing = waterShader(WATER.clone(), 'stream', shape); flowing.transparent = true; flowing.depthWrite = false;
  if (STORY_LOOK) flowing.roughness = 0.3;
  for (const st0 of V.streams) {
    const st = GAME_MODE ? outward(st0) : st0;
    still(new THREE.Mesh(bandRibbon(st, BANK_COLS(V.streamHalf), 0.0035), BANK_SOFT)).renderOrder = -1;
    still(new THREE.Mesh(ribbon(st, V.streamHalf, 0.0075, true), flowing)).renderOrder = 1;
  }
  waterside();
}
// reeds and bulrushes in clumps at the water's edge, and stones half in the water, round the pond and here and there along
// the streams (never on a path, a bridge, the dock, where a stream meets the pond, or where the farmer fishes)
function waterside() {
  const P = V.pond, c = new THREE.Vector3(...P.center), au = new THREE.Vector3(...P.axisU), av = new THREE.Vector3(...P.axisV), r = rng(83);
  const dock = V.props.find(p => p.model === 'dock'), jetty = V.props.find(p => p.model === 'fishing_spot'), mouths = [];
  for (const st of V.streams) for (const e of [st[0], st[st.length - 1]]) if (Math.hypot(e[0] - c.x, e[2] - c.z) < 8) mouths.push(e);
  const ok = (x, z, m = 0.35) => !nearLines(V.paths, x, z, V.pathHalf + m) && !(dock && Math.hypot(x - dock.pos[0], z - dock.pos[2]) < 1.7)
    && !mouths.some(e => Math.hypot(x - e[0], z - e[2]) < 1.3) && !(jetty && Math.hypot(x - jetty.pos[0], z - jetty.pos[2]) < 4.6);
  const blades = [], heads = [], stones = [], Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), e = new THREE.Euler();
  const clump = (x, z, n) => {
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 0.17, h = 0.26 + r() * 0.36;
      blades.push([x + Math.cos(a) * d, z + Math.sin(a) * d, h, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5, r() * 6.283, 0.82 + r() * 0.3]);
    }
    for (let i = Math.floor(r() * 3); i >= 0; i--) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 0.1, h = 0.48 + r() * 0.2, tx = (r() - 0.5) * 0.2, tz = (r() - 0.5) * 0.2;
      heads.push([x + Math.cos(a) * d, z + Math.sin(a) * d, h, tx, tz]);
    }
  };
  const rocks = (x, z, n) => { for (let i = 0; i < n; i++) { const a = r() * 6.283, d = r() * 0.14, s = 0.05 + r() * 0.08; stones.push([x + Math.cos(a) * d, z + Math.sin(a) * d, s, r() * 6.283, 0.82 + r() * 0.3]); } };
  // round the pond
  for (let k = 0; k < 40; k++) {
    const t = (k + r() * 0.6) / 40 * Math.PI * 2, w = 1 + 0.035 * Math.sin(t * 5 + 1) + 0.02 * Math.sin(t * 9), sc = (0.985 + r() * 0.06) * w;
    const x = c.x + (au.x * Math.cos(t) + av.x * Math.sin(t)) * sc, z = c.z + (au.z * Math.cos(t) + av.z * Math.sin(t)) * sc;
    if (!ok(x, z)) continue;
    const roll = r();
    if (roll < 0.34) clump(x, z, 11 + Math.floor(r() * 9)); else if (roll < 0.52) rocks(x, z, 2 + Math.floor(r() * 3));
  }
  // along the streams, now one bank, now the other
  for (const st of V.streams) {
    let along = 0;
    for (let i = 1; i < st.length; i++) {
      const a = st[i - 1], b = st[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (!L) continue;
      const nx = -(b[2] - a[2]) / L, nz = (b[0] - a[0]) / L;
      for (let u = 0; u < L; u += 0.5) {
        along += 0.5; if (r() > 0.11) continue;
        const side = r() < 0.5 ? 1 : -1, off = V.streamHalf + 0.02 + r() * 0.08, x = a[0] + (b[0] - a[0]) * u / L + nx * off * side, z = a[2] + (b[2] - a[2]) * u / L + nz * off * side;
        if (!ok(x, z, 0.6) || Math.hypot(x - c.x, z - c.z) < 5.6) continue;
        if (r() < 0.55) clump(x, z, 8 + Math.floor(r() * 8)); else rocks(x, z, 1 + Math.floor(r() * 3));
      }
    }
  }
  const col = new THREE.Color(), out = [];
  if (blades.length) {
    const g = new THREE.ConeGeometry(0.019, 1, 3, 1).translate(0, 0.5, 0), m = new THREE.MeshLambertMaterial({ color: '#ffffff' }); m.userData.snowAll = 0.75;      // (in snow: frosted all over)
    addWind(m, 0.5); nightGrade(m);
    const k = new THREE.InstancedMesh(g, m, blades.length);
    blades.forEach(([x, z, h, tx, tz, yaw, sh], i) => { k.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), q.setFromEuler(e.set(tx, yaw, tz)), new THREE.Vector3(1, h, 1))); k.setColorAt(i, col.set(i % 3 ? '#5f9a3c' : '#7aab47').multiplyScalar(sh)); });
    out.push(k);
  }
  if (heads.length) {       // the bulrushes: a stalk and its brown head
    const stalk = new THREE.CylinderGeometry(0.004, 0.006, 1, 4).translate(0, 0.5, 0), head = new THREE.CapsuleGeometry(0.019, 0.075, 2, 6);
    const ms = new THREE.MeshLambertMaterial({ color: '#6f9a43' }), mh = new THREE.MeshLambertMaterial({ color: '#6e4528' });
    addWind(ms, 0.5); addWind(mh, 0.5); nightGrade(ms); nightGrade(mh);
    const ks = new THREE.InstancedMesh(stalk, ms, heads.length), kh = new THREE.InstancedMesh(head, mh, heads.length);
    heads.forEach(([x, z, h, tx, tz], i) => {
      q.setFromEuler(e.set(tx, 0, tz));
      ks.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, h, 1)));
      const top = new THREE.Vector3(0, h - 0.05, 0).applyQuaternion(q);
      kh.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x + top.x, top.y, z + top.z), q, new THREE.Vector3(1, 1, 1)));
    });
    out.push(ks, kh);
  }
  if (stones.length) {
    const g = new THREE.IcosahedronGeometry(1, 1), m = new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true });
    nightGrade(m);
    const k = new THREE.InstancedMesh(g, m, stones.length);
    stones.forEach(([x, z, s, yaw, sh], i) => { k.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, s * 0.1, z), q.setFromEuler(e.set(0, yaw, 0)), new THREE.Vector3(s, s * 0.55, s * 0.8))); k.setColorAt(i, col.set(i % 3 === 0 ? '#a8a294' : i % 3 === 1 ? '#8f8a7e' : '#b9b2a2').multiplyScalar(sh)); });
    out.push(k);
  }
  // (the story look) water lilies: a few drifts of round leaves on the pond, each with its notch, some flowering pink or white
  if (STORY_LOOK) {
    const pads = [], flowers = [], dk = dock ? [dock.pos[0], dock.pos[2]] : null;
    for (let k = 0, tries = 0; k < 4 && tries < 60; tries++) {
      const t = r() * Math.PI * 2, sc = 0.55 + r() * 0.25, x = c.x + (au.x * Math.cos(t) + av.x * Math.sin(t)) * sc, z = c.z + (au.z * Math.cos(t) + av.z * Math.sin(t)) * sc;
      if (dk && Math.hypot(x - dk[0], z - dk[1]) < 2.2) continue;
      if (mouths.some(e => Math.hypot(x - e[0], z - e[2]) < 2.0)) continue;
      k++;
      const n = 6 + Math.floor(r() * 6);
      for (let i = 0; i < n; i++) {
        const a = r() * 6.283, d = Math.sqrt(r()) * 0.42, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, s = 0.06 + r() * 0.07;
        if (pads.some(q => Math.hypot(q[0] - px, q[1] - pz) < (q[2] + s) * 0.95)) continue;
        pads.push([px, pz, s, r() * 6.283, 0.85 + r() * 0.3]);
        if (r() < 0.32) flowers.push([px + (r() - 0.5) * s * 0.6, pz + (r() - 0.5) * s * 0.6, r() < 0.65 ? '#f4a9c2' : '#fbf6ec', 1.5 + r() * 0.5]);
      }
    }
    const padG = new THREE.CircleGeometry(1, 18, 0.35, Math.PI * 2 - 0.7).rotateX(-Math.PI / 2), pm = new THREE.MeshLambertMaterial({ color: '#ffffff' });
    nightGrade(pm);
    const kp = new THREE.InstancedMesh(padG, pm, pads.length);
    pads.forEach(([x, z, s, yaw, sh], i) => { kp.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, 0.0095, z), q.setFromEuler(e.set(0, yaw, 0)), new THREE.Vector3(s, 1, s))); kp.setColorAt(i, col.set(i % 3 ? '#5d8f3a' : '#4c7d30').multiplyScalar(sh)); });
    out.push(kp);
    if (flowers.length) {
      const parts = [];
      for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; parts.push(new THREE.SphereGeometry(1, 6, 4).scale(0.012, 0.007, 0.026).translate(0, 0.01, 0.018).rotateX(-0.5).rotateY(a)); }
      for (let k = 0; k < 5; k++) { const a = (k + 0.5) / 5 * Math.PI * 2; parts.push(new THREE.SphereGeometry(1, 6, 4).scale(0.01, 0.007, 0.02).translate(0, 0.016, 0.01).rotateX(-1.0).rotateY(a)); }
      const g = mergeGeometries(parts.map(x => { x.deleteAttribute('uv'); return x; }), false);
      const heart = new THREE.SphereGeometry(0.008, 6, 4).translate(0, 0.02, 0); heart.deleteAttribute('uv');
      const fm = new THREE.MeshLambertMaterial({ color: '#ffffff' }), hm = new THREE.MeshLambertMaterial({ color: '#f2c230' }); nightGrade(fm); nightGrade(hm);
      const kf = new THREE.InstancedMesh(g, fm, flowers.length), kh = new THREE.InstancedMesh(heart, hm, flowers.length);
      flowers.forEach(([x, z, cc, s2], i) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, 0.009, z), q.setFromEuler(e.set(0, i * 1.7, 0)), new THREE.Vector3(s2, s2, s2)); kf.setMatrixAt(i, m); kh.setMatrixAt(i, m); kf.setColorAt(i, col.set(cc)); });
      out.push(kf, kh);
    }
  }
  for (const k of out) { k.computeBoundingSphere(); still(k); }
  WATERSIDE.length = 0; WATERSIDE.push(...out);
}
const WATERSIDE = [];

// ---- the map round the farm (6 Nov 2026, Audrey: "I would also like to improve the map"): zoomed out at its edge, the
// farm had stopped at a row of trees with bare green beyond; now woods run all round it, thicker and a little bluer
// further off, the lanes and the streams carrying on out into them through a gap in the trees
const uvOf = (x, z) => [(x - z) * R2, (-z - x) * R2];
function edgeGap(x, z) {                         // how far (x, z) is outside the farm's edge (below 0: inside)
  const [u, v] = uvOf(x, z), B = V.bounds;
  return Math.max(B.u[0] - u, u - B.u[1], B.v[0] - v, v - B.v[1]);
}
function outward(line) {                         // a lane or stream that leaves the farm, carried on 20 m the way it was going
  const out = line.slice(), n = line.length; if (n < 2) return out;
  for (const [end, prev, front] of [[line[n - 1], line[n - 2], false], [line[0], line[1], true]]) {
    if (edgeGap(end[0], end[2]) < -3) continue;
    const dx = end[0] - prev[0], dz = end[2] - prev[2], L = Math.hypot(dx, dz) || 1, steps = 10;
    const more = []; for (let k = 1; k <= steps; k++) { const t = k * 2; more.push([end[0] + dx / L * t + Math.sin(k * 1.3) * 0.15, 0, end[2] + dz / L * t + Math.cos(k * 1.1) * 0.15]); }
    if (front) out.unshift(...more.reverse()); else out.push(...more);
  }
  return out;
}
const WOODS = [];
function outerWoods() {
  for (const m of WOODS) m.removeFromParent(); WOODS.length = 0;
  const r = rng(1201), B = V.bounds, ways = [...V.paths, ...V.streams].filter(l => l.length > 1).map(outward);
  const inWay = (x, z) => ways.some(l => { for (let i = 1; i < l.length; i++) if (segDist(x, z, l[i - 1], l[i]) < 2.0) return true; return false; });
  const spots = [], S = 2.5;
  for (let u = B.u[0] - 14; u < B.u[1] + 14; u += S) for (let v = B.v[0] - 14; v < B.v[1] + 14; v += S) {
    const uu = u + (r() - 0.5) * S * 0.8, vv = v + (r() - 0.5) * S * 0.8, x = (uu - vv) * R2, z = -(uu + vv) * R2, gap = edgeGap(x, z);
    if (gap < 1.2 || r() < 0.1 || inWay(x, z)) continue;
    spots.push([x, z, gap]);
  }
  // one tree: a trunk and a round crown of three blobs, in its own colours
  const crown = mergeGeometries([[0, 0.1, 0, 0.8], [0.5, -0.12, 0.25, 0.62], [-0.42, -0.18, -0.28, 0.66], [0.1, -0.2, -0.5, 0.58], [-0.2, 0.42, 0.3, 0.55]].map(([x, y, z, k]) => { const g = geoAt(new THREE.SphereGeometry(k, 9, 6), x, y, z); g.deleteAttribute('uv'); return g; }), false);      // (soft and lumpy, like the farm's own)
  const trunk = new THREE.CylinderGeometry(0.11, 0.16, 1, 6).translate(0, 0.5, 0);
  const cm = new THREE.MeshLambertMaterial({ color: '#ffffff' }), tm = new THREE.MeshLambertMaterial({ color: '#6e5038' });
  addWind(cm, 0.004); if (STORY_LOOK) crownShade(cm, [-0.75, 0.9, 0.55, 3.5]); nightGrade(cm); nightGrade(tm);
  const tiles = new Map();
  for (const sp of spots) { const k = Math.floor(sp[0] / 20) + ',' + Math.floor(sp[1] / 20); if (!tiles.has(k)) tiles.set(k, []); tiles.get(k).push(sp); }
  const c = new THREE.Color(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  for (const list of tiles.values()) {
    const kc = new THREE.InstancedMesh(crown, cm, list.length), kt = new THREE.InstancedMesh(trunk, tm, list.length);
    list.forEach(([x, z, gap], i) => {
      const h = 1.4 + r() * 1.1, cr = 0.95 + r() * 0.55, far = Math.min(1, gap / 12);
      kt.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), q.identity(), new THREE.Vector3(1, h + 0.3, 1)));
      kc.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, h + cr * 0.7, z), q.setFromAxisAngle(Y, r() * 6.28), new THREE.Vector3(cr, cr * (0.85 + r() * 0.2), cr)));
      const g = 0.66 + r() * 0.16;
      kc.setColorAt(i, c.setRGB(0.4 + r() * 0.12 - far * 0.06, g - far * 0.08, 0.2 + far * 0.08, THREE.SRGBColorSpace));
    });
    for (const k of [kc, kt]) { k.castShadow = true; k.receiveShadow = k === kt; k.computeBoundingSphere(); k.matrixAutoUpdate = false; scene.add(k); WOODS.push(k); }
  }
}
// many copies of one model, drawn together (one draw per material). A batch is drawn whole whenever any of it is in view, so
// copies spread over the village are split into tiles: the phone then only draws the tiles near the view.
function batch(name, matrices, opts = {}) {
  const TILE = opts.tile === undefined ? 12 : opts.tile;
  if (!TILE) return batchOne(name, matrices, opts);
  const tiles = new Map();
  for (const m of matrices) {
    const key = Math.floor(m.elements[12] / TILE) + ',' + Math.floor(m.elements[14] / TILE);
    if (!tiles.has(key)) tiles.set(key, []);
    tiles.get(key).push(m);
  }
  const out = [];
  for (const list of tiles.values()) out.push(...batchOne(name, list, opts));
  return out;
}
// wind: plants bend with their height above the ground (squared, so stems stay rooted and tops move most), in gusts that roll
// across the village, with a quicker flutter on top. One clock for everything (WIND.time)
const WIND = { time: { value: 0 } };
function addWind(mat, amp) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.windTime = WIND.time; sh.uniforms.windAmp = { value: amp };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float windTime;\nuniform float windAmp;')
      .replace('#include <project_vertex>', `
        vec4 wBase = vec4(0.0, 0.0, 0.0, 1.0), wPos = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
        wBase = instanceMatrix * wBase; wPos = instanceMatrix * wPos;
        #endif
        wBase = modelMatrix * wBase; wPos = modelMatrix * wPos;
        float wH = max(wPos.y, 0.0);
        // gusts: waves 3.5 m long rolling with the wind at about 1 m a second, now stronger, now calmer
        float gust = (0.5 + 0.5 * sin(windTime * 1.6 - (wBase.x * 0.8 + wBase.z * 0.6) * 1.8)) * (0.65 + 0.35 * sin(windTime * 0.31 + wBase.x * 0.02));
        float flutter = sin(windTime * 4.3 + wBase.x * 1.9 - wBase.z * 1.3 + wH * 2.0);
        wPos.xz += vec2(0.8, 0.6) * windAmp * wH * wH * (gust + 0.22 * flutter);
        vWindSheen = (gust - 0.45) * clamp(wH * 3.0, 0.0, 1.0);
        vec4 mvPosition = viewMatrix * wPos;
        gl_Position = projectionMatrix * mvPosition;`).replace('#include <common>', '#include <common>\nvarying float vWindSheen;');
    // (the story look) the wind seen rolling across the grass: the blades a little lighter as each gust bends them
    if (STORY_LOOK && amp >= 0.8) sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWindSheen;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 + 0.32 * vWindSheen;');
  };
  mat.customProgramCacheKey = () => 'wind' + amp;
  mat.needsUpdate = true;
  return mat;
}
function batchOne(name, matrices, opts) {
  const out = [];
  if (!matrices.length) return out;
  for (const m of meshesOf(parts[name])) {
    let mat = opts.lambert ? new THREE.MeshLambertMaterial({ vertexColors: true, side: opts.twoSided ? THREE.DoubleSide : THREE.FrontSide }) : m.material;
    if (opts.tint && opts.lambert) mat.color.setRGB(...opts.tint);      // (its colours warmed or cooled: the wild meadow's long grass)
    if (opts.wind) { mat = addWind(opts.lambert ? mat : mat.clone(), opts.wind); mat.userData.graded = false; }      // its own copy: other models may share the material
    if (opts.foot) { if (mat === m.material) { mat = mat.clone(); mat.userData.graded = false; } footShade(mat, opts.foot[0], opts.foot[1]); }      // (darker at its foot, in its own shade)
    if (opts.crown) { if (mat === m.material) { mat = mat.clone(); mat.userData.graded = false; } crownShade(mat, opts.crown); }      // (the story look: leaves deeper inside and underneath, sunlit on top)
    if (opts.straw) { if (mat === m.material) { mat = mat.clone(); mat.userData.graded = false; } strawShade(mat, opts.straw === 'round_bale'); }
    const dapple = opts.crown && name[0] === 't';      // (a tree's shadow dappled: sunlight through its leaves)
    if (opts.bothLit) { const before = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { if (before) before.call(mat, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); }; mat.customProgramCacheKey = () => 'bothLit'; }      // (both sides of a blade lit as its front: the long grass, not half its blades in the dark)
    nightGrade(mat);      // (its own copy dimmed at night too: 1 Nov, the bushes and trees in the wind stayed bright green all night)
    const inst = new THREE.InstancedMesh(m.geometry, mat, matrices.length);
    inst.userData.model = name; inst.userData.ownMat = mat !== m.material;
    matrices.forEach((mx, i) => inst.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(mx, m.matrixWorld)));
    if (opts.colorOf) { const c = new THREE.Color(); matrices.forEach((mx, i) => inst.setColorAt(i, opts.colorOf(mx, c))); }      // (each copy a shade of its own)
    inst.castShadow = !!opts.cast; inst.receiveShadow = true;
    if (dapple) inst.customDepthMaterial = dappleDepth();
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    inst.matrixAutoUpdate = false;
    scene.add(inst);
    out.push(inst);
  }
  return out;
}
function place(x, y, z, deg, s) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), deg * DEG), new THREE.Vector3(s, s, s));
}

// ------------------------------------------------------------------ the decorations the player buys (the 2D game's "Decorate your farm":
// the same eight, from its own Blender script, stylized/export_decor.py): each starts where the 2D game puts it, on open
// grass near it (never on a path, a plot, the pond, a stream, a tree or anything else), turned to face the player. They
// join the village's props: batched like them, and everyone walks round them. The windmill's sails turn; the duck house
// floats on the pond (the geese, the ducks and the frogs swim round it). Tap one: its name.
register('ui', { compass: ['Back to the usual view', 'Revenir à la vue habituelle'] });
const DECOR_NAMES = register('decor', {
  flowers: ['Cottage flower bed', 'Massif de fleurs'], birdbath: ['Bird bath', 'Bain d’oiseaux'], beehives: ['Beehives', 'Ruches'],
  duckhouse: ['Duck house', 'Maison des canards'], greenhouse: ['Greenhouse', 'Serre'], windmill: ['Windmill', 'Moulin à vent'],
  bandstand: ['Bandstand', 'Kiosque à musique'], statue: ['Golden cockerel', 'Coq d’or'], fountain: ['Golden Egg Fountain', 'Fontaine à l’œuf d’or'],
  rose_arbour: ['Rose Arbour', 'Tonnelle de roses'], dovecote: ['Dovecote', 'Pigeonnier'], tractor: ['Red Tractor', 'Tracteur rouge'], orchard: ['Little Orchard', 'Petit verger'],
  tree_house: ['Tree House', 'Cabane dans l’arbre'], hot_air_balloon: ['Hot-Air Balloon', 'Montgolfière'], clock_tower: ['Clock Tower', 'Tour de l’horloge'],
  topiary_garden: ['Topiary Garden', 'Jardin de topiaires'],
});
const DECOR_ROUND = { bandstand: 1.45, windmill: 1.45, flowers: 0.95, birdbath: 0.7, rose_arbour: 1.3, dovecote: 1.36, hot_air_balloon: 1.42 };     // (round ones: their circle)
let DECOR_INFO = null, decorFree = null, decorSpots = null;
const decorList = [];                                          // { model, pos, deg, box (its own frame), m (world matrix) }
function placeDecor(info) {
  DECOR_INFO = info;
  if (!info || params.has('nodecor') || !HAS_DECOR) return;
  const P = V.pond, house = V.props.find(p => p.model === 'farmhouse'), wheat = V.props.find(p => p.model === 'wheat_field'),
    sun = V.props.find(p => p.model === 'sunflowers'), veg = V.props.find(p => p.model === 'veg_patch'), dock = V.props.find(p => p.model === 'dock');
  const at = (p, dx, dz) => [p.pos[0] + dx, p.pos[2] + dz];
  // where the 2D game starts each one (south on its map is towards the player here)
  const WANT = [
    ['flowers', house ? at(house, 3.2, -1.2) : [0, 0]], ['birdbath', house && veg ? [(house.pos[0] + veg.pos[0]) / 2 + 0.5, (house.pos[2] + veg.pos[2]) / 2 + 0.5] : [0, 0]],
    ['beehives', wheat ? at(wheat, 3.2, 3.2) : [0, 0]], ['greenhouse', sun ? at(sun, 3.0, 3.0) : [0, 0]],
    // (the 2D game has the bandstand south of the pond and the cockerel north; seen from here the tall bandstand in front
    // would hide the pond, so they swap: the bandstand behind it, the cockerel in front)
    ['windmill', wheat ? at(wheat, -4.5, 1.5) : [0, 0]], ['statue', [P.center[0] + 4.6, P.center[2] + 4.6]], ['bandstand', [P.center[0] - 5.2, P.center[2] - 5.2]],
  ];
  // what's in the way: the paths, the plots, the pond and the streams, trees, bushes and rocks, the other props, the kennel
  const seg = (px, pz, a, b) => { const ax = a[0], az = a[2], dx = b[0] - ax, dz = b[2] - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L)); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  const nearLine = (lines, px, pz, r) => lines.some(l => { for (let i = 1; i < l.length; i++) if (seg(px, pz, l[i - 1], l[i]) < r) return true; return false; });
  const plotsAt = V.plots.map(p => { const a = p.deg * DEG; return [p.pos[0], p.pos[2], Math.cos(a), Math.sin(a)]; });
  const inPlot = (x, z) => plotsAt.some(([px, pz, c, s]) => { const dx = x - px, dz = z - pz, lx = dx * c - dz * s, lz = dx * s + dz * c; return lx > -2.35 && lx < 2.4 && lz > -2.3 && lz < 2.3; });
  const pu = new THREE.Vector2(P.axisU[0], P.axisU[2]), pv = new THREE.Vector2(P.axisV[0], P.axisV[2]), lu = pu.length(), lv = pv.length(); pu.normalize(); pv.normalize();
  const inPond = (x, z, m) => { const dx = x - P.center[0], dz = z - P.center[2]; return ((dx * pu.x + dz * pu.y) / (lu + m)) ** 2 + ((dx * pv.x + dz * pv.y) / (lv + m)) ** 2 <= 1; };
  const circles = [...V.trees.map(t => [t.pos[0], t.pos[2], 0.65]), ...V.bushes.map(b => [b.pos[0], b.pos[2], 0.42 * (b.s || 1) + 0.15]), ...V.rocks.map(k => [k.pos[0], k.pos[2], 0.25 * (k.s || 1) + 0.1]),
    [KENNEL_AT[0], KENNEL_AT[1], 2.2], [FOX_FIELD[0], FOX_FIELD[1], 9], [FOX_DEN[0], FOX_DEN[1], 3]];
  const boxes = [];
  for (const p of V.props) {
    if (p.model === 'wheat_field') {                             // (the field is made here, not a model: its own size)
      const b = new THREE.Box3(new THREE.Vector3(-2.2, 0, -1.2), new THREE.Vector3(2.2, 1, 1.2)).applyMatrix4(place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1)); b.expandByScalar(0.4); boxes.push(b);
    }
    if (!parts[p.model]) continue;
    const b = new THREE.Box3().setFromObject(parts[p.model]).applyMatrix4(place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1)); b.expandByScalar(0.3); boxes.push(b);
  }
  const mid = V.bounds.corners.reduce((s, c) => [s[0] + c[0] / 4, s[1] + c[2] / 4], [0, 0]);
  const pt = new THREE.Vector3();
  const free = (x, z) => !inPlot(x, z) && !inPond(x, z, 0.6) && !nearLine(V.paths, x, z, V.pathHalf + 0.2) && !nearLine(V.streams, x, z, V.streamHalf + 0.45)
    && !circles.some(c => Math.hypot(x - c[0], z - c[1]) < c[2]) && !boxes.some(b => b.containsPoint(pt.set(x, 0.5, z)))
    && !decorList.some(d => d.wb.containsPoint(pt.set(x, 0.5, z))) && Math.hypot(x - mid[0], z - mid[1]) < 40;
  decorFree = free;
  const ROUND = DECOR_ROUND;
  const fits = (name, x, z) => {                                 // every point of its footprint (and a margin) free
    const f = info.foot[name], m = place(x, 0, z, 45, 1), v = new THREE.Vector3(), M = 0.25;
    for (let fx = f[0] - M; fx <= f[2] + M + 1e-6; fx += 0.25) for (let fz = f[1] - M; fz <= f[3] + M + 1e-6; fz += 0.25) {
      if (ROUND[name] && Math.hypot(fx, fz) > ROUND[name] + M && !(name === 'bandstand' && Math.abs(fx) < 0.5 + M && fz > 0)) continue;     // (round ones: their circle, the bandstand's steps)
      v.set(Math.min(fx, f[2] + M), 0, Math.min(fz, f[3] + M)).applyMatrix4(m);
      if (!free(v.x, v.z)) return false;
    }
    return true;
  };
  const add = (name, x, z) => {
    const m = place(x, 0, z, 45, 1), box = new THREE.Box3().setFromObject(parts[name]), wb = box.clone().applyMatrix4(m).expandByScalar(0.6);
    decorList.push({ model: name, pos: [x, z], deg: 45, box, m, wb });
    V.props.push({ model: name, pos: [x, 0, z], deg: 45, s: 1, decor: true });
  };
  for (const [name, [ax, az]] of WANT) {
    if (!parts[name] || !info.foot[name]) continue;
    let spot = null;
    for (let r = 0; r <= (name === 'bandstand' || name === 'statue' ? 16 : 9) && !spot; r += 0.35) for (let k = 0, n = Math.max(1, Math.round(r * 6)); k < n && !spot; k++) {
      const a = k / n * Math.PI * 2 + r, x = ax + Math.cos(a) * r, z = az + Math.sin(a) * r;
      if (fits(name, x, z)) spot = [x, z];
    }
    if (spot) add(name, spot[0], spot[1]); else console.warn('no room for', name);
  }
  // the duck house floats on the pond: along its long axis, at the end away from the dock
  if (parts.duckhouse) {
    const c = P.center, e1 = [c[0] + P.axisU[0] * 0.42, c[2] + P.axisU[2] * 0.42], e2 = [c[0] - P.axisU[0] * 0.42, c[2] - P.axisU[2] * 0.42];
    const far = !dock || Math.hypot(e1[0] - dock.pos[0], e1[1] - dock.pos[2]) > Math.hypot(e2[0] - dock.pos[0], e2[1] - dock.pos[2]) ? e1 : e2;
    add('duckhouse', far[0], far[1]);
  }
}
// in the pond: circles round the duck house's raft (for whoever swims)
function decorAvoid() {
  const out = [];
  for (const d of decorList) if (d.model === 'duckhouse') { const c = new THREE.Vector3(); d.box.getCenter(c).applyMatrix4(d.m); out.push([c.x, c.z, 0.85]); }
  return out;
}
// the windmill's sails, turning slowly in the wind (one turn in about 14 s); the life round them (decorlife.js: bees,
// butterflies, birds at the bath, the cockerel's glints, the bandstand's music)
let sails = null, decorLife = null;
function buildDecor() {
  for (const d of decorList) for (const m of meshesOf(parts[d.model])) if (m.material && m.material.name === 'glass') { m.material.transparent = true; m.material.opacity = 0.34; m.material.depthWrite = false; m.material.needsUpdate = true; }
  const w = decorList.find(d => d.model === 'windmill');
  if (w && parts.sails && DECOR_INFO.hub) {
    sails = new THREE.Group(); const s = part('sails'); sails.add(s);
    sails.position.fromArray(DECOR_INFO.hub).applyMatrix4(w.m); sails.rotation.y = 45 * DEG;
    s.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    scene.add(sails);
  }
  if (decorList.length && !params.has('nolife')) decorLife = new DecorLife(scene, decorList, { grade: nightGrade, hour: () => DAY.hour, toCam: VIEW_DIR }, rng(91));
}
const SWING_AT = [1.45, 2.37, -0.563];      // (the Tree House's swing: where it hangs from, in its own frame: treeSwing)
let SWING_T = 0;
const BALLOON_AT = 0.32, BALLOON_FLAG = [0.3864, 1.17, 0.3864];
const CLOCK_FACE = 0.715, CLOCK_Z = 3.8, CLOCK_BELL = [0, 4.88, 0];      // (the Clock Tower: its hands out from its middle, their height; where its bell hangs: grand.py CLOCK, BELL_AT)      // (the Hot-Air Balloon: its basket's floor over the grass, its pennant's pole top: balloonParts)
const _jig = new THREE.Matrix4();
function tickDecor(dt) {
  if (sails) sails.children[0].rotation.z -= dt * (Math.PI * 2 / 14) * (0.8 + 0.4 * Math.sin(WIND.time.value * 0.31));
  if (decorLife) decorLife.update(dt);
  if (DEC.items.fountain) FOUNTAIN_T.value = (FOUNTAIN_T.value + dt) % 3600;      // (its water: fountainMat)
  if (DEC.items.tree_house) swingSway(DEC.items.tree_house.group.userData.swing, (SWING_T += dt));      // (the Tree House's swing in the breeze)
  if (DEC.items.clock_tower) clockMove(DEC.items.clock_tower.group.userData.clock, DAY.hour, dt);      // (the Clock Tower: its hands, its bell)
  if (DEC.items.hot_air_balloon && decorLife && decorLife.balloon) balloonMove(DEC.items.hot_air_balloon.group.userData.balloon, decorLife.balloon.s, decorLife.balloon.k);      // (the Hot-Air Balloon bobbing: decorlife.js)
  const tr = DEC.items.tractor;                              // (the Red Tractor: a little shake while its engine putters, decorlife.js)
  if (tr && decorLife && decorLife.tractor && DMOVE.id !== 'tractor') {
    const j = decorLife.tractor.jig;
    if (j.on || tr.shook) { tr.group.matrix.copy(tr.d.m); if (j.on) tr.group.matrix.multiply(_jig.makeRotationZ(j.roll).setPosition(j.x, j.y, 0)); tr.group.matrixWorldNeedsUpdate = true; tr.shook = j.on; }
  }
  if (GAME_MODE) { tickBits(dt); tickHoneyFrame(); }
  if (GAME_MODE && STORY_LOOK) tickMeadowLife(dt);
}
// ---- (the story look) small signs of life about the farm, by day (7 Nov 2026, Audrey's "premium and natural" finish):
// butterflies over the wildflower drifts near where you're looking (a few at a time, from the decorations' own), and now
// and then the shadows of a few birds flying over, gliding and flapping, crossing the ground and gone
const MEADOW = { groups: [], t: 0, birds: null, birdIn: 8 };
const dayNow = () => { const h = clockHour(), sm = (a, b, x) => { const v = Math.min(1, Math.max(0, (x - a) / (b - a))); return v * v * (3 - 2 * v); }; return sm(6.3, 7.2, h) * (1 - sm(19.6, 20.4, h)); };
function tickMeadowLife(dt) {
  const M = MEADOW; M.t += dt;
  const day = dayNow(), T = view.target;
  // butterflies: up to three drifts of wildflowers nearest the middle of the view, within 6 m, each with two butterflies
  if ((M.pick = (M.pick || 0) - dt) <= 0) {
    M.pick = 2;
    const near = V.flowers.map((f, i) => [i, Math.hypot(f.pos[0] - T.x, f.pos[2] - T.z)]).filter(([i, d]) => d < 6 && !underCoop(V.flowers[i].pos[0], V.flowers[i].pos[2], 0.3)).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([i]) => i);
    for (const G of M.groups) G.want = near.includes(G.i);
    for (const i of near) if (!M.groups.some(G => G.i === i)) {
      const f = V.flowers[i], g = new THREE.Group(); g.position.set(f.pos[0], 0, f.pos[2]); g.scale.setScalar(1.7); scene.add(g);      // (a little bigger than life: seen from the game's view)
      M.groups.push({ i, g, b: new Butterflies(g, nightGrade, rng(900 + i), 2), want: true });
    }
    for (let k = M.groups.length - 1; k >= 0; k--) { const G = M.groups[k]; if (!G.want && M.groups.length > 3) { G.g.removeFromParent(); M.groups.splice(k, 1); } }
  }
  for (const G of M.groups) { G.g.visible = G.want; if (G.want) G.b.update(dt, day, M.t); }
  // the birds' shadows
  if (!M.birds) {
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64; const c = cv.getContext('2d');
    c.filter = 'blur(2.5px)'; c.fillStyle = '#000';
    c.beginPath(); c.moveTo(64, 26); c.quadraticCurveTo(40, 6, 6, 18); c.quadraticCurveTo(36, 22, 56, 36); c.lineTo(60, 52); c.lineTo(68, 52); c.lineTo(72, 36);
    c.quadraticCurveTo(92, 22, 122, 18); c.quadraticCurveTo(88, 6, 64, 26); c.fill();
    const tex = new THREE.CanvasTexture(cv), mat = new THREE.MeshBasicMaterial({ map: tex, color: '#1d2a17', transparent: true, opacity: 0, depthWrite: false });
    M.birds = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55).rotateX(-Math.PI / 2), mat); m.visible = false; m.renderOrder = 2; scene.add(m); return m; });
    M.birdMat = mat;
  }
  if (M.fly) {
    const F = M.fly; F.t += dt;
    const fade = Math.min(1, F.t / 0.6, (F.dur - F.t) / 0.6);
    M.birdMat.opacity = 0.34 * Math.max(0, fade) * day;
    M.birds.forEach((m, k) => {
      const off = [[0, 0], [-0.9, 0.7], [-1.1, -0.8]][k], u = F.t * F.speed;
      m.position.set(F.from.x + F.dir.x * (u + off[0]) - F.dir.z * off[1], 0.02, F.from.z + F.dir.z * (u + off[0]) + F.dir.x * off[1]);
      m.rotation.y = Math.atan2(F.dir.x, F.dir.z);
      const flap = Math.sin(M.t * 11 + k * 1.3) > -0.2 && (Math.floor(M.t * 0.7 + k) % 2 === 0);      // (flapping, then a glide)
      m.scale.set(flap ? 0.65 + 0.35 * Math.abs(Math.sin(M.t * 11 + k)) : 1, 1, 1);
      m.visible = true;
    });
    if (F.t >= F.dur) { M.fly = null; for (const m of M.birds) m.visible = false; M.birdIn = 18 + Math.random() * 30; }
    wake(100);
  } else if (day > 0.6 && (M.birdIn -= dt) <= 0) {
    const a = Math.random() * Math.PI * 2, dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), R = Math.max(5, view.size * 2.2);
    M.fly = { t: 0, speed: 4.2, dur: 2 * R / 4.2, dir, from: new THREE.Vector3(T.x - dir.x * R, 0, T.z - dir.z * R) };
  }
}
// a tap on one: its name over it
function decorAt(ray) {
  const loc = new THREE.Ray(), inv = new THREE.Matrix4(), hit = new THREE.Vector3();
  let best = null, bestD = Infinity;
  for (const d of decorList) {
    loc.copy(ray).applyMatrix4(inv.copy(d.m).invert());
    if (loc.intersectBox(d.box, hit)) { const dd = hit.applyMatrix4(d.m).distanceTo(ray.origin); if (dd < bestD) { bestD = dd; best = d; } }
  }
  decorAt.dist = bestD;                                        // (how far along the ray: nearer than a coop behind it?)
  return best;
}

function buildProps() {
  // buildings, the pasture, fields, decorations, bridges and the dock: grouped by model, each group in one batch
  const byModel = {};
  for (const p of V.props) if (!p.own) (byModel[p.model] = byModel[p.model] || []).push(place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1));      // (not the game's decorations: their own copies)
  for (const name in byModel) {
    if (!parts[name]) { console.warn('no model for', name); continue; }
    batch(name, byModel[name], { cast: true, ...(CONTACT.includes(name) && name !== 'farmhouse' ? { foot: [0.16, 0.4] } : {}), ...(STORY_LOOK && (name === 'hay_stack' || name === 'round_bale') ? { straw: name } : {}) });      // (the ones standing on the ground: a touch darker where they meet it; the story look: straw on the hay)
  if (STORY_LOOK) looseStraw();
  }
  for (const mx of byModel.wheat_field || []) wheat(mx, 4.4, 2.4);
  contactShadows();
}
// (7 Nov 2026, Audrey, of the hay bales: "These look like they are not touching the ground") a soft dark patch on the
// ground right under each prop that stands on it, where the sun's shadow (kept a little off things, so it never speckles
// them) doesn't quite reach: they sit on the ground
const CONTACT = ['hay_stack', 'round_bale', 'barrels', 'wheelbarrow', 'bench', 'well', 'egg_stall', 'planter', 'flower_pots', 'scarecrow', 'mushrooms', 'farmhouse', 'pasture_shelter'];
let CONTACT_TEX = null;
function contactTex() {
  if (CONTACT_TEX) return CONTACT_TEX;
  const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d'); c.filter = 'blur(9px)'; c.fillStyle = '#000';
  c.beginPath(); c.roundRect ? c.roundRect(24, 24, N - 48, N - 48, 26) : c.rect(24, 24, N - 48, N - 48); c.fill();
  CONTACT_TEX = new THREE.CanvasTexture(cv);
  return CONTACT_TEX;
}
function contactShadows() {
  const list = [], box = new THREE.Box3(), size = new THREE.Vector3(), mid = new THREE.Vector3();
  for (const p of V.props) {
    if (!CONTACT.includes(p.model) || !parts[p.model]) continue;
    box.setFromObject(parts[p.model]); box.getSize(size); box.getCenter(mid);
    // (the patch's dark middle is about 60% of it: as big as the thing's footprint and a little more, fading out round it)
    const grow = F => p.model === 'farmhouse' ? F * 1.08 : Math.min((F + 0.14) / 0.6, F + 0.9);
    list.push(place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1).multiply(new THREE.Matrix4().compose(new THREE.Vector3(mid.x, 0.0068, mid.z), new THREE.Quaternion(), new THREE.Vector3(grow(size.x), 1, grow(size.z)))));
  }
  if (!list.length) return;
  const mat = new THREE.MeshBasicMaterial({ map: contactTex(), color: '#1d2a17', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  nightGrade(mat);
  const k = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, list.length);
  list.forEach((m, i) => k.setMatrixAt(i, m));
  k.computeBoundingSphere(); k.renderOrder = -1; k.matrixAutoUpdate = false; scene.add(k);
}

// the wheat field in the game's four stages (as in the 2D game): bare ploughed soil, the first green shoots (a fifth of the
// plants, short, the furrows still showing), growing tall and green, and ripe: golden stalks with ears. Everything sways
// in the wind. ?wheat=soil|sprouts|growing|ripe picks one; tapping the field shows the next (in the test page)
const WHEAT_STAGES = ['soil', 'sprouts', 'growing', 'ripe'];
// the game's field lies with the farm's lines, like the coops (0 or 90 degrees: across the screen it looks laid on the ground;
// square to the screen, 45 or 135, it had looked like a flat square stuck on it: Audrey, 6 Nov 2026)
const WHEAT_DEGS = [0, 90];
const WHEAT_NAMES = { soil: 'Ploughed, ready to sow', sprouts: 'The first green shoots', growing: 'Growing tall and green', ripe: 'Golden and ready' };
const wheatField = { stage: GAME_MODE ? 'soil' : WHEAT_STAGES.includes(params.get('wheat')) ? params.get('wheat') : 'ripe', parts: {}, inverse: null, half: [0, 0] };
// The game's field (6 Nov 2026, Audrey: "the field perspective is still not great": from the usual view and looking steeply
// down it had read as a flat dark slab): real ploughed ground, its ridges lit on top and its furrows in shade, its edge
// soft and uneven where the grass takes over (no straight box edge, and no verge of tufts round it: they read as weeds); the wheat
// in rows on the ridges, darker at its foot, a little shorter towards the edge and in gentle waves, so it stands up out of
// the ground from any angle, by day and at night
function fieldEdge(w, d) {                     // how far a spot is outside the field's soft, uneven edge (below 0: inside)
  const r = rng(57), ph = [r(), r(), r()].map(v => v * 6.283), R = 0.42;
  return (x, z) => {
    const a = Math.atan2(z / d, x / w);
    const wob = 0.045 * Math.sin(3 * a + ph[0]) + 0.03 * Math.sin(7 * a + ph[1]) + 0.018 * Math.sin(17 * a + ph[2]);
    const qx = Math.abs(x) - (w / 2 - 0.1 - R), qz = Math.abs(z) - (d / 2 - 0.1 - R);
    return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - R + wob;
  };
}
const smoothIn = (v, a, b) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
function fieldSoil(w, d, edge, ROW, z0) {      // the ploughed ground: ridges along the field, sinking under the grass at its edge
  const geo = new THREE.PlaneGeometry(w + 0.2, d + 0.2, 132, 96).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, n = pos.count, col = new Float32Array(n * 3), r = rng(58);
  const furrow = new THREE.Color('#4a2e1b'), ridge = new THREE.Color('#9b6d45'), verge = new THREE.Color('#7d8c46'), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), z = pos.getZ(i), sd = edge(x, z), inside = smoothIn(-sd, -0.02, 0.18);
    const t = 0.5 + 0.5 * Math.cos((z - z0) / ROW * Math.PI * 2), clod = r() - 0.5;      // (t: 1 on top of a ridge)
    pos.setY(i, -0.026 + inside * (0.04 + 0.04 * t * t + 0.008 * clod));
    c.copy(furrow).lerp(ridge, Math.max(0, Math.min(1, t * 0.9 + clod * 0.22))).lerp(verge, (1 - inside) * 0.75);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.matrixAutoUpdate = false; m.receiveShadow = true;
  return m;
}
// (the story look) hay that looks like straw (7 Nov 2026, Audrey: "Think about the hay finish"): its yellow parts in fine
// strands of golden, pale and a few greener and browner stalks, darker in the little gaps between them, running along a
// square bale and round a round one; the twine left as it is
function strawShade(mat, round) {
  const before = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, rr) => {
    if (before) before.call(mat, sh, rr);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vStrawP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvStrawP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vStrawP;
float sh1(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float sn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(sh1(i), sh1(i + vec3(1, 0, 0)), f.x), mix(sh1(i + vec3(0, 1, 0)), sh1(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(sh1(i + vec3(0, 0, 1)), sh1(i + vec3(1, 0, 1)), f.x), mix(sh1(i + vec3(0, 1, 1)), sh1(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float hay = smoothstep(0.12, 0.3, min(diffuseColor.r, diffuseColor.g) - diffuseColor.b) * step(diffuseColor.g * 0.55, diffuseColor.r * 0.9);
  ${round ? 'vec3 q = vec3(atan(vStrawP.z, vStrawP.y) * 0.35, vStrawP.x, length(vStrawP.yz));' : 'vec3 q = vStrawP;'}
  vec3 s1 = vec3(q.x * 3.0, q.y * 95.0, q.z * 95.0), s2 = vec3(q.x * 7.0, q.y * 190.0, q.z * 190.0);
  float a = sn(s1), b = sn(s2), c = sn(vec3(q.x * 1.5, q.y * 22.0, q.z * 22.0));
  vec3 straw = diffuseColor.rgb * mix(vec3(0.82, 0.72, 0.5), vec3(1.08, 1.02, 0.86), a);
  straw = mix(straw, straw * vec3(0.86, 0.98, 0.7), smoothstep(0.75, 0.95, c) * 0.5);          // (a few greener stalks)
  straw *= 0.8 + 0.28 * smoothstep(0.25, 0.7, b);                                                // (the little gaps)
  diffuseColor.rgb = mix(diffuseColor.rgb, straw, hay);
}`);
  };
  const key = mat.customProgramCacheKey, own = key !== THREE.Material.prototype.customProgramCacheKey;
  mat.customProgramCacheKey = () => (own ? key.call(mat) : '') + '+straw' + (round ? 'r' : 's');
  return mat;
}
// loose straw on the ground round the hay: little golden stalks lying about
function looseStraw() {
  const r = rng(733), list = [], col = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const p of V.props) {
    if (p.model !== 'hay_stack' && p.model !== 'round_bale') continue;
    const R = p.model === 'hay_stack' ? 0.75 : 0.6;
    for (let i = 0; i < 70; i++) {
      const a = r() * 6.283, d = R * (0.55 + Math.sqrt(r()) * 0.75), x = p.pos[0] + Math.cos(a) * d, z = p.pos[2] + Math.sin(a) * d;
      list.push([x, z, r() * 6.283, 0.05 + r() * 0.07, r()]);
    }
  }
  if (!list.length) return;
  const g = new THREE.BoxGeometry(1, 0.004, 0.007), m = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  nightGrade(m);
  const k = new THREE.InstancedMesh(g, m, list.length);
  list.forEach(([x, z, yaw, len, h], i) => { k.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(x, 0.006, z), q.setFromEuler(e.set(0, yaw, (h - 0.5) * 0.2)), new THREE.Vector3(len, 1, 1))); k.setColorAt(i, col.set(h < 0.6 ? '#e8c35a' : h < 0.85 ? '#f2db8c' : '#b9a24f')); });
  k.computeBoundingSphere(); k.receiveShadow = true; k.matrixAutoUpdate = false; scene.add(k);
}
// (the story look) a tree's shadow with sunlight coming through its leaves: its shadow drawn with little gaps, in clumps
let DAPPLE = null;
function dappleDepth() {
  if (DAPPLE) return DAPPLE;
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDW; varying float vDY;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 dw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
        dw = instanceMatrix * dw;
        #endif
        vDW = (modelMatrix * dw).xyz; vDY = position.y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vDW; varying float vDY;
float dh(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float dn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dh(i), dh(i + vec3(1, 0, 0)), f.x), mix(dh(i + vec3(0, 1, 0)), dh(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(dh(i + vec3(0, 0, 1)), dh(i + vec3(1, 0, 1)), f.x), mix(dh(i + vec3(0, 1, 1)), dh(i + vec3(1, 1, 1)), f.x), f.y), f.z); }`)
      .replace('void main() {', `void main() {
  if (vDY > 0.75) { float n = dn(vDW * 5.5) * 0.65 + dn(vDW * 13.0) * 0.35; if (n > 0.6) discard; }`);
  };
  m.customProgramCacheKey = () => 'dapple';
  return (DAPPLE = m);
}
// (the story look) a tree's or a bush's leaves: deeper and cooler low down and inside the crown, warm and sunlit on top, and
// the lime greens of the models a little deeper; c: [where the crown starts, its top, how deep the shade goes]
function crownShade(mat, c) {      // (c[3]: how many clumps of leaves a metre, in the model's own size)
  const before = mat.onBeforeCompile, [y0, y1, deep] = c;
  mat.onBeforeCompile = (sh, rr) => {
    if (before) before.call(mat, sh, rr);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vCrown; varying vec3 vCrownN; varying vec3 vCrownP;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvCrown = smoothstep(${y0.toFixed(3)}, ${y1.toFixed(3)}, position.y); vCrownN = normal; vCrownP = position;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCrown; varying vec3 vCrownN; varying vec3 vCrownP;')
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float g = diffuseColor.g - max(diffuseColor.r, diffuseColor.b);          // (how green: the leaves, not the trunk)
  float leaf = smoothstep(0.05, 0.2, g);
  float lit = clamp(vCrown * 0.75 + max(vCrownN.y, 0.0) * 0.35, 0.0, 1.0);
  vec3 shade = mix(vec3(${(1 - deep).toFixed(3)}, ${(1 - deep * 0.75).toFixed(3)}, ${(1 - deep * 0.55).toFixed(3)}), vec3(1.0, 0.98, 0.86), lit);
  // clumps of leaves: little rounded bunches, sunnier on their tops, darker in the gaps between
  vec3 lp = vCrownP * ${(c[3] || 9).toFixed(1)};
  vec3 li = floor(lp), lf = fract(lp) - 0.5;
  float lr = fract(sin(dot(li, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  float clump = 1.0 - smoothstep(0.25, 0.62, length(lf + (vec3(lr, fract(lr * 7.3), fract(lr * 13.1)) - 0.5) * 0.35));
  float tip = smoothstep(0.0, 0.5, lf.y + 0.15) * clump;
  vec3 leafC = diffuseColor.rgb * vec3(0.76, 0.86, 0.7) * shade * (0.8 + 0.28 * clump) + vec3(0.06, 0.07, 0.0) * tip * lit;
  diffuseColor.rgb = mix(diffuseColor.rgb, leafC, leaf);
  // the trunk: bark in long streaks, darker in its cracks
  float bark = (1.0 - leaf) * (1.0 - smoothstep(0.0, 0.05, vCrown));      // (below the crown only: not the apples)
  float streak = sin(atan(vCrownP.z, vCrownP.x) * 14.0 + sin(vCrownP.y * 9.0) * 1.5) * 0.5 + 0.5;
  diffuseColor.rgb *= 1.0 - bark * 0.28 * smoothstep(0.55, 0.95, streak);
}`);
  };
  const key = mat.customProgramCacheKey, own = key !== THREE.Material.prototype.customProgramCacheKey;
  mat.customProgramCacheKey = () => (own ? key.call(mat) : '') + '+crown' + c.join('/');
  return mat;
}
function footShade(mat, top, amount) {         // a plant darker at its foot (in the shade of the others), full colour at its top
  const before = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, rr) => {
    if (before) before.call(mat, sh, rr);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFoot;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvFoot = clamp(position.y / ${top.toFixed(4)}, 0.0, 1.0);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFoot;')
      .replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb *= mix(${(1 - amount).toFixed(3)}, 1.0, smoothstep(0.0, 0.85, vFoot));`);
  };
  const key = mat.customProgramCacheKey, own = key !== THREE.Material.prototype.customProgramCacheKey;      // (each shade its own shader)
  mat.customProgramCacheKey = () => (own ? key.call(mat) : '') + '+foot' + amount + '/' + top.toFixed(4);
  return mat;
}
function wheat(fieldMatrix, w, d, parent = null) {      // (parent: the game's own field, drawn in its frame: its parts back)
  const r = rng(31), spots = [], ROW = 0.2, z0 = -d / 2 + 0.2, nRows = Math.round((d - 0.4) / ROW) + 1, edge = fieldEdge(w, d);
  for (let k = 0; k < nRows; k++) for (let x0 = -w / 2 + 0.12; x0 < w / 2 - 0.1; x0 += 0.075) {
    const x = x0 + (r() - 0.5) * 0.03, z = z0 + k * ROW + (r() - 0.5) * 0.035, sd = edge(x, z);
    if (sd > -0.12) continue;
    const rim = smoothIn(-sd, 0.12, 0.6), wave = 1 + 0.07 * Math.sin(x * 1.7 + z * 2.3) + 0.05 * Math.sin(x * 4.1 - z * 3.3);
    spots.push({ x, z, h: (0.86 + r() * 0.24) * (0.74 + 0.26 * rim) * wave, turn: r() * 6.28, keep: r(), shade: (0.88 + r() * 0.2) * (0.93 + 0.07 * Math.sin(x * 2.2 - z * 1.4)),
      ears: (parent ? [0, 1, 2] : [0, 1]).map(() => [r() * 6.28, r() - 0.5, r() - 0.5]) });
  }
  const Y = new THREE.Vector3(0, 1, 0), stalkMesh = meshesOf(parts.grass_tuft_1)[0], stalkGeo = stalkMesh.geometry;
  if (!stalkGeo.boundingBox) stalkGeo.computeBoundingBox();
  const at = (m) => parent ? m : new THREE.Matrix4().multiplyMatrices(fieldMatrix, m);
  function stalks(list, height, width, colour, foot) {
    const mat = addWind(new THREE.MeshLambertMaterial({ color: colour, side: THREE.DoubleSide }), 0.3);
    if (parent) footShade(mat, stalkGeo.boundingBox.max.y, foot);
    const mesh = new THREE.InstancedMesh(stalkGeo, mat, list.length);
    const c = new THREE.Color();
    list.forEach((s, i) => {
      mesh.setMatrixAt(i, at(new THREE.Matrix4().compose(new THREE.Vector3(s.x, parent ? 0.04 : 0.02, s.z), new THREE.Quaternion().setFromAxisAngle(Y, s.turn), new THREE.Vector3(width, 7 * s.h * height, width))));
      mesh.setColorAt(i, c.setScalar(s.shade));
    });
    return mesh;
  }
  // the ground: ploughed ridges (the game's field: its own soft-edged soil; the village's: the bed in its model, ridges on it)
  let ground;
  if (parent) ground = fieldSoil(w, d, edge, ROW, z0);
  else {
    const ridgeGeo = new THREE.CapsuleGeometry(0.07, w - 0.45, 3, 8).rotateZ(Math.PI / 2).scale(1, 0.45, 1);
    ground = new THREE.InstancedMesh(ridgeGeo, new THREE.MeshLambertMaterial({ color: '#6e4b2c' }), 8);
    for (let i = 0; i < 8; i++) ground.setMatrixAt(i, at(new THREE.Matrix4().makeTranslation(0, 0.05, -1.05 + i * 0.3)));
  }
  // ripe ears, two on each stalk
  const ears = [];
  for (const s of spots) for (const [a, ex, ez] of s.ears)
    ears.push(at(new THREE.Matrix4().compose(new THREE.Vector3(s.x + Math.cos(a) * (parent ? 0.05 : 0.035), parent ? 0.04 + 0.41 * s.h : 0.02 + 0.36 * s.h, s.z + Math.sin(a) * (parent ? 0.05 : 0.035)),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(ex * 0.5, 0, ez * 0.5)), new THREE.Vector3(1, 1, 1))));
  const ea = new THREE.InstancedMesh(new THREE.ConeGeometry(parent ? 0.02 : 0.016, parent ? 0.1 : 0.09, 5, 1), addWind(new THREE.MeshLambertMaterial({ color: parent ? '#f8d670' : '#e7bf55' }), 0.3), ears.length);
  ears.forEach((m, i) => ea.setMatrixAt(i, m));
  const verge = [];      // (no verge of grass round it: 7 Nov, Audrey, "That's looks like weed is growing outside of the field")
  const P = parent ? {} : wheatField.parts;
  P.soil = [ground, ...verge];
  P.sprouts = [ground, ...verge, stalks(parent ? spots.filter(s => s.keep < 0.75) : spots.filter(s => s.keep < 0.4), 0.3, 2.0, parent ? '#8ccf4c' : '#86c24a', 0.35)];
  P.growing = [ground, ...verge, stalks(spots, 0.55, parent ? 2.9 : 2.2, parent ? '#65aa38' : '#5f9c36', 0.45)].slice(parent ? 0 : 2);
  P.ripe = [ground, ...verge, stalks(spots, parent ? 1.05 : 1, parent ? 3.4 : 2.4, parent ? '#e8c35c' : '#d9b24e', 0.42), ea].slice(parent ? 0 : 2);      // (the game's: thick enough to hide the ground, a sea of gold with its rows just showing)
  for (const list of Object.values(P)) for (const o of list) if (!o.parent) {
    if (o.isInstancedMesh) o.computeBoundingSphere(); o.receiveShadow = true;
    if (parent) { o.castShadow = o !== ground && o !== ea && !verge.includes(o); if (!verge.includes(o)) nightGrade(o.material); parent.add(o); } else still(o, o !== ground && o !== ea, true);
  }
  if (parent) return P;
  wheatField.inverse = fieldMatrix.clone().invert(); wheatField.half = [w / 2, d / 2];
  wheatField.centre = new THREE.Vector3().setFromMatrixPosition(fieldMatrix).add(new THREE.Vector3(0, 0.8, 0));
  setWheat(wheatField.stage);
}
function setWheat(stage) {
  wheatField.stage = stage;
  for (const o of new Set(Object.values(wheatField.parts).flat())) o.visible = wheatField.parts[stage].includes(o);
  aimShadows(true);
}

// whether a spot (and a couple of metres round it) is in full view from the game's camera, with no tree's crown or the
// farmhouse between: where the geese and Biscuit choose to have their victory parade, so the player sees it
function inView(x, z, m = 1.6) {
  const cx = VIEW_DIR.x, cz = VIEW_DIR.z, n = Math.hypot(cx, cz), ux = cx / n, uz = cz / n, rise = VIEW_DIR.y / n;
  const hides = (px, pz, r, h) => {
    const dx = px - x, dz = pz - z, along = dx * ux + dz * uz, perp = Math.abs(dx * uz - dz * ux);
    return perp < r + m && along > -(r + m) && along < (h - 0.3) / rise + r + m;
  };
  for (const t of V.trees) if (hides(t.pos[0], t.pos[2], t.r || 1.3, t.h)) return false;
  return !hides(V.house[0], V.house[2], 3.2, 6);
}
// each tree, bush and rock with its own id (t12, b40, r3: the game saves the ones cleared for a coop), model and turn, and
// each drift of wildflowers its flowers, all decided once so they stay the same as some are cleared
function tagNature() {
  const r = rng(21), names = ['flower_daisy', 'flower_butter', 'flower_clover'];
  // trees: three kinds of shady tree for the woods and the green, apple trees in the orchard
  V.trees.forEach((t, i) => { t.id = 't' + i; t.model = t.kind === 'apple' ? 'tree_apple' : 'tree_' + 'abc'[i % 3]; t.yaw = r() * 360; });
  V.bushes.forEach((b, i) => { b.id = 'b' + i; b.model = i % 2 ? 'bush_b' : 'bush_a'; });
  V.rocks.forEach((k, i) => { k.id = 'r' + i; k.model = i % 2 ? 'rock_b' : 'rock_a'; });
  BUSH0 = V.bushes.map(b => ({ ...b, pos: [...b.pos] }));      // (each bush's first place: replantBushes)
  for (const f of V.flowers) {
    const pick = [names[Math.floor(r() * 3)], names[Math.floor(r() * 3)]], n = 5 + Math.floor(r() * 5);
    f.pts = [];
    for (let k = 0; k < n; k++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * f.r; f.pts.push([pick[k % 2], f.pos[0] + Math.cos(a) * d, f.pos[2] + Math.sin(a) * d, r() * 360, 1.3 + r() * 0.6]); }
  }
}
// ---- a bush in the way moves, it isn't lost (16 Nov 2026, Audrey: "the bushes should not go, just if a coop wants to go
// where the bush is, the bush moves to the closest spot available"). The save still lists it as cleared from its first
// place (game.data.cleared: nothing new saved); each cleared bush then stands at the nearest free spot to that place on
// your land: clear of every coop's Deluxe garden and its gate, the decorations, the garden and the wheat fields, the
// buildings, the lanes, the water and the other trees, bushes and rocks. Worked out again whenever the farm changes (the
// same answer for the same farm), so a bush a coop is later put on moves once more. Trees and rocks are cleared as before.
let BUSH0 = null;
function replantBushes() {
  if (!GAME_MODE || !game.data || !FIELDS || !BUSH0 || !DECOR_INFO) return;
  V.bushes = V.bushes.filter(b => !b.moved);
  const gone = new Set(game.data.cleared), here = new Set(V.bushes.map(b => b.id)), todo = BUSH0.filter(b => gone.has(b.id) && !here.has(b.id));
  if (!todo.length) return;
  const B = blockers(), v = new THREE.Vector3(), coops = game.data.coops.map(c => { const G = grownOf(c, 4) || c; return [c, footOf(G), apronOf(G)]; });
  if (MOVE.plot && MOVE.at) { const G = grownOf(MOVE.plot.gc, 4) || MOVE.plot.gc; coops.push([MOVE.at, footOf(G), apronOf(G)]); }
  const taken = [...V.trees.map(t => [t.pos[0], t.pos[2], 1.1]), ...V.bushes.map(b => [b.pos[0], b.pos[2], 0.5 * (b.s || 1) + 0.45]), ...V.rocks.map(k => [k.pos[0], k.pos[2], 0.6])];
  const free = (x, z, r) => {
    for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (!owned(fieldAt(x + dx, z + dz))) return false;
    if (nearLines(V.paths, x, z, V.pathHalf + 0.5 + r) || nearLines(V.streams, x, z, V.streamHalf + 0.8 + r) || inPondAt(x, z, 0.8 + r)) return false;
    for (const [c, F, A] of coops) { const [lx, lz] = inSpot(c, x, z); if (rectGap(F, lx, lz) < r + 0.3 || rectGap(A, lx, lz) < r + 0.6) return false; }
    if (underDecor(x, z, r + 0.3)) return false;
    for (const b of B) {
      if (b.r) { if (Math.hypot(x - b.c[0], z - b.c[1]) < b.r + r + 0.3) return false; continue; }
      v.set(x, 0, z).applyMatrix4(b.inv); const m = r + 0.3; if (v.x > b.x0 - m && v.x < b.x1 + m && v.z > b.z0 - m && v.z < b.z1 + m) return false;
    }
    for (const t of taken) if (Math.hypot(x - t[0], z - t[1]) < t[2] + r) return false;
    return true;
  };
  for (const b of todo) {
    const r = 0.46 * (b.s || 1); let at = null;
    for (let d = 0.5; d <= 90 && !at; d += d < 16 ? 0.5 : 1) for (let k = 0, n = Math.max(6, Math.round(d * (d < 16 ? 6 : 3))); k < n && !at; k++) {      // (the whole farm if need be: a bush always has somewhere to go)
      const a = k / n * Math.PI * 2, x = b.pos[0] + Math.cos(a) * d, z = b.pos[2] + Math.sin(a) * d;
      if (free(x, z, r)) at = [x, z];
    }
    if (!at) continue;                                      // (nowhere near: it waits till there's room)
    V.bushes.push({ ...b, pos: [at[0], 0, at[1]], moved: true }); taken.push([at[0], at[1], r + 0.45]);
  }
}
const natureMatrix = o => o.id[0] === 't' ? place(o.pos[0], 0, o.pos[2], o.yaw, o.h / 2.1) : place(o.pos[0], 0, o.pos[2], o.rot, o.s * (o.id[0] === 'b' ? 1.1 : 1.2));
const NATURE = [];
function natureContact() {
  const list = [];
  for (const t of V.trees) list.push(place(t.pos[0], 0.0066, t.pos[2], 0, 1).multiply(new THREE.Matrix4().makeScale(1.25, 1, 1.25)));
  for (const b of V.bushes) { const k = 1.15 * (b.s || 1); list.push(place(b.pos[0], 0.0066, b.pos[2], 0, 1).multiply(new THREE.Matrix4().makeScale(k, 1, k))); }
  for (const r of V.rocks) { const k = 0.5 * (r.s || 1); list.push(place(r.pos[0], 0.0066, r.pos[2], 0, 1).multiply(new THREE.Matrix4().makeScale(k, 1, k))); }
  const mat = new THREE.MeshBasicMaterial({ map: contactTex(), color: '#1d2a17', transparent: true, opacity: 0.38, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  nightGrade(mat);
  const k = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat, list.length);
  list.forEach((m, i) => k.setMatrixAt(i, m));
  k.computeBoundingSphere(); k.renderOrder = -1; k.matrixAutoUpdate = false; k.userData.ownMat = true; scene.add(k);
  return [k];
}
function dropMeshes(list) { for (const m of list) { m.removeFromParent(); if (m.userData.ownMat) m.material.dispose(); } list.length = 0; }
function buildNature() {
  replantBushes(); aimHops();
  dropMeshes(NATURE);
  const lists = {};
  for (const o of [...V.trees, ...V.bushes, ...V.rocks]) { if (o.moved && LANDING.has(o.id)) continue; (lists[o.model] = lists[o.model] || []).push(natureMatrix(o)); }      // (a bush still hopping to its new place: drawn there when it lands)
  for (const name of ['tree_a', 'tree_b', 'tree_c', 'tree_apple', 'bush_a', 'bush_b', 'rock_a', 'rock_b']) {
    const crown = STORY_LOOK ? (name[0] === 't' ? { crown: [0.7, 1.95, 0.62, 7] } : name[0] === 'b' ? { crown: [0.0, 0.55, 0.5, 14] } : {}) : {};
    NATURE.push(...batch(name, lists[name] || [], name === 'tree_apple' ? { cast: true, wind: 0.007, foot: [1.98, 0.22], ...crown } : name[0] === 't' ? { cast: true, wind: 0.006, colorOf: natureShade, foot: [1.98, 0.22], ...crown } : name[0] === 'b' ? { cast: true, wind: 0.05, colorOf: natureShade, foot: [0.56, 0.38], ...crown } : {}));
  }
  if (STORY_LOOK) NATURE.push(...natureContact());      // (soft shade where trunks, bushes and rocks meet the ground)
  // wildflowers in little drifts (none through a coop)
  const fl = { flower_daisy: [], flower_butter: [], flower_clover: [] };
  for (const f of V.flowers) for (const [name, x, z, yaw, sc] of f.pts) if (!underCoop(x, z, 0.1)) fl[name].push(place(x, 0, z, yaw, sc));
  for (const n in fl) NATURE.push(...batch(n, fl[n], { lambert: true, twoSided: true, wind: 1.2 }));
}

// the fine texture of short grass on the ground, seen close up: little strokes, lighter and darker, on a tile that
// repeats seamlessly (its average a plain grey, so from far off it's the ground as it was)
function grassDetail() {
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d'), r = rng(611);
  c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0, 0, N, N); c.lineCap = 'round';
  for (let i = 0; i < 4200; i++) {
    const x = r() * N, y = r() * N, a = -Math.PI / 2 + (r() - 0.5) * 2.2, l = 3 + r() * 7, light = r() < 0.5, v = light ? 175 + r() * 60 : 50 + r() * 50;
    c.strokeStyle = `rgba(${v | 0},${v | 0},${v | 0},${0.5 + r() * 0.35})`; c.lineWidth = 1.2 + r() * 1.4;
    for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { if (x + ox < -12 || x + ox > N + 12 || y + oy < -12 || y + oy > N + 12) continue; c.beginPath(); c.moveTo(x + ox, y + oy); c.lineTo(x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l); c.stroke(); }
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
// (6 Nov 2026, Audrey: "improve ... the quality of the grass and the bushes") the meadow in soft patches, lusher and
// sunnier, drifting across the farm (the ground's colour and its grass alike: groundPatch, the same in the ground's shader)
function groundPatch(x, z) {
  const n1 = Math.sin(x * 0.21 + Math.sin(z * 0.17) * 1.7) * Math.sin(z * 0.19 + Math.sin(x * 0.13) * 1.9);
  const n2 = Math.sin(x * 0.63 + z * 0.41 + Math.sin(z * 0.5) * 2.0) * Math.sin(z * 0.57 - x * 0.29);
  const v = n1 * 0.7 + n2 * 0.3, t = Math.max(0, Math.min(1, (v + 0.6) / 1.2));
  return t * t * (3 - 2 * t);
}
const hash01 = (x, z) => { const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return v - Math.floor(v); };
function grassShade(mx, c) {
  const x = mx.elements[12], z = mx.elements[14], t = groundPatch(x, z), k = 0.92 + hash01(x, z) * 0.16;
  return c.setRGB((0.9 + 0.22 * t) * k, (1.0 + 0.06 * t) * k, (0.86 - 0.02 * t) * k);
}
function natureShade(mx, c) {                   // (bushes and trees: each its own green, a little yellower or bluer; the story look more so)
  const x = mx.elements[12], z = mx.elements[14], h = hash01(x, z), h2 = hash01(z, x);
  if (STORY_LOOK) return c.setRGB(0.78 + h * 0.34, 0.9 + h2 * 0.14, 0.7 + (1 - h) * 0.3);
  return c.setRGB(0.9 + h * 0.16, 0.95 + h2 * 0.08, 0.84 + (1 - h) * 0.16);
}
// more grass where it grows thickest: along the lanes' verges and round the trees, bushes and rocks (once, at the start)
function edgeTufts() {
  const r = rng(733), add = (x, z) => { if (fieldAt(x, z) >= 0) V.tufts.push([x, 0, z, Math.floor(r() * 3), r() * 6.283, 1.5 + r() * 0.8]); };
  for (const l of V.paths) for (let i = 1; i < l.length; i++) {
    const a = l[i - 1], b = l[i], L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (!L) continue;
    const nx = -(b[2] - a[2]) / L, nz = (b[0] - a[0]) / L;
    for (let u = 0; u < L; u += 0.22) for (const sd of [1, -1]) {
      if (r() > 0.75) continue;
      const off = V.pathHalf + 0.05 + r() * r() * 0.35, x = a[0] + (b[0] - a[0]) * u / L + nx * off * sd, z = a[2] + (b[2] - a[2]) * u / L + nz * off * sd;
      if (!nearLines(V.paths, x, z, V.pathHalf + 0.03)) add(x, z);
    }
  }
  const ring = (cx, cz, r0, r1, n) => { for (let i = 0; i < n; i++) { const a = r() * 6.283, d = r0 + r() * (r1 - r0); add(cx + Math.cos(a) * d, cz + Math.sin(a) * d); } };
  for (const t of V.trees) ring(t.pos[0], t.pos[2], 0.35, 1.0, 10);
  for (const b of V.bushes) ring(b.pos[0], b.pos[2], 0.3 * (b.s || 1), 0.62 * (b.s || 1), 6);
  for (const k of V.rocks) ring(k.pos[0], k.pos[2], 0.16 * (k.s || 1), 0.32 * (k.s || 1), 4);
}
// grass tufts in tiles of 6 m, so the phone only draws the tiles in view; fewer on slower phones, none when zoomed far out
const VGRASS = [];
function buildGrass() {
  for (const m of VGRASS) { const i = grassTiles.findIndex(g => g.mesh === m); if (i >= 0) grassTiles.splice(i, 1); }
  dropMeshes(VGRASS);
  const TILE = 6, tiles = new Map();
  const mine = STORY_LOOK && GAME_MODE && game.data ? game.data.land.length : 0;
  for (const t of V.tufts) {
    if (underCoop(t[0], t[2], 0.05)) continue;
    if (mine) { const f = fieldAt(t[0], t[2]); if (f >= 0 && f < mine) continue; }      // (your land: the carpet instead)
    const key = Math.floor(t[0] / TILE) + ',' + Math.floor(t[2] / TILE);
    if (!tiles.has(key)) tiles.set(key, [[], [], []]);
    tiles.get(key)[t[3]].push(place(t[0], 0, t[2], t[4] / DEG, t[5]));
  }
  for (const lists of tiles.values()) {
    lists.forEach((list, k) => {
      for (const inst of batch('grass_tuft_' + k, list, { lambert: true, tile: 0, twoSided: true, wind: 1.2, colorOf: grassShade })) { grassTiles.push({ mesh: inst, full: inst.count }); VGRASS.push(inst); }
    });
  }
  if (STORY_LOOK && GAME_MODE) for (const m of grassCarpet()) { grassTiles.push({ mesh: m, full: m.count, carpet: true }); VGRASS.push(m); }
  applyGrass();
}
// (the story look) your land's grass: a thick, soft carpet of short blades, darker at their roots and sunny at their tips,
// in the meadow's patches, longer along the lanes and round trees, fences and walls; never through a coop, a path, the
// water or anything standing there. In tiles of 6 m (only those in view drawn), thinner on slower phones and further out
let CARPET_GEO = null;
function carpetGeo() {
  if (CARPET_GEO) return CARPET_GEO;
  const r = rng(907), pos = [], col = [], nrm = [], c0 = new THREE.Color(), c1 = new THREE.Color(), c = new THREE.Color();
  for (let i = 0; i < 13; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.075, x = Math.cos(a) * d, z = Math.sin(a) * d;
    const h = 0.045 + r() * 0.05, w = 0.008 + r() * 0.006, face = r() * Math.PI, lean = 0.01 + r() * 0.03, la = r() * Math.PI * 2;
    const px = Math.cos(face) * w, pz = Math.sin(face) * w;
    pos.push(x - px, 0, z - pz, x + px, 0, z + pz, x + Math.cos(la) * lean, h, z + Math.sin(la) * lean);
    c0.setRGB(0.4 + r() * 0.05, 0.6 + r() * 0.05, 0.22, THREE.SRGBColorSpace);
    c1.setRGB(0.66 + r() * 0.1, 0.84 + r() * 0.06, 0.38 + r() * 0.1, THREE.SRGBColorSpace);
    for (const k of [0, 0, 1]) { c.copy(k ? c1 : c0); col.push(c.r, c.g, c.b); nrm.push(Math.cos(la) * 0.25, 1, Math.sin(la) * 0.25); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.normalizeNormals(); g.computeBoundingSphere();
  return (CARPET_GEO = g);
}
let CARPET_MAT = null, CARPET_CLUMP = null;
function carpetMat() {
  if (CARPET_MAT) return CARPET_MAT;
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  addWind(m, 0.9);
  const before = m.onBeforeCompile;          // (both sides of a blade lit as its front: never a dark underside showing)
  m.onBeforeCompile = (sh, rr) => { before.call(m, sh, rr); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  m.customProgramCacheKey = () => 'carpet';
  nightGrade(m);
  return (CARPET_MAT = m);
}
// how far (x, z) is from the middle of the nearest lane (quick: the lanes' pieces kept in 2 m squares, once)
let PATHB = null;
function pathDist(x, z) {
  if (!PATHB) {
    PATHB = new Map();
    for (const l of V.paths) for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i];
      for (let cx = Math.floor((Math.min(a[0], b[0]) - 1.2) / 2); cx <= Math.floor((Math.max(a[0], b[0]) + 1.2) / 2); cx++)
        for (let cz = Math.floor((Math.min(a[2], b[2]) - 1.2) / 2); cz <= Math.floor((Math.max(a[2], b[2]) + 1.2) / 2); cz++) {
          const k = cx + ',' + cz; if (!PATHB.has(k)) PATHB.set(k, []); PATHB.get(k).push([a, b]);
        }
    }
  }
  const list = PATHB.get(Math.floor(x / 2) + ',' + Math.floor(z / 2)); if (!list) return 9;
  let d = 9; for (const [a, b] of list) d = Math.min(d, segDist(x, z, a, b));
  return d;
}
function grassCarpet() {
  if (!FIELDS || !game.data) return [];
  const out = [], tiles = new Map(), nav = navGrid(), STEP = LOOK ? 0.42 : 0.15, n = game.data.land.length, FK = (STEP / 0.15) ** 2;      // (a look: chunky tufts here and there, FK: as many flowers)
  const bx0 = FIELDS.x0, bz0 = FIELDS.z0, bx1 = FIELDS.x0 + FIELDS.nx * FIELDS.cell, bz1 = FIELDS.z0 + FIELDS.nz * FIELDS.cell;
  const trees = V.trees.map(t => [t.pos[0], t.pos[2]]);
  for (let z = bz0, zi = 0; z < bz1; z += STEP, zi++) for (let x = bx0, xi = 0; x < bx1; x += STEP, xi++) {
    const h1 = hash01(xi * 0.731 + 3.1, zi * 1.379 + 7.7), h2 = hash01(zi * 0.913 + 1.7, xi * 1.117 + 4.3);
    const px = x + h1 * STEP, pz = z + h2 * STEP, f = fieldAt(px, pz);
    const pd = pathDist(px, pz);
    if (f < 0 || f >= n) continue;                                           // (your land only: the wild land has its long grass)
    if (pd < V.pathHalf - 0.05 || underCoop(px, pz, 0.03) || inPondAt(px, pz, 0.15)) continue;
    if (pd > V.pathHalf + 0.25 && !nav.freeAt(px, pz)) continue;          // (not through things standing there)
    // longer by the lanes' edges and round the trees (where a mower doesn't quite reach), and in gentle patches
    let tall = 0.85 + 0.35 * groundPatch(px * 1.7, pz * 1.7);
    if (pd < V.pathHalf + 0.18) tall += 0.45;
    for (const [tx, tz] of trees) { if (Math.abs(px - tx) > 1.4 || Math.abs(pz - tz) > 1.4) continue; const d = Math.hypot(px - tx, pz - tz); if (d < 1.4) { tall += 0.5 * (1 - d / 1.4); break; } }
    const key = Math.floor(px / 6) + ',' + Math.floor(pz / 6);
    if (!tiles.has(key)) tiles.set(key, []);
    tiles.get(key).push([px, pz, tall, h1 * 6.283]);
  }
  // (a few daisies and buttercups here and there, clover in the deeper patches)
  const fl = { flower_daisy: [], flower_butter: [], flower_clover: [] };
  for (const list of tiles.values()) for (const [x, z, tall] of list) {
    if (tall < 0.8) continue;
    const h = hash01(x * 5.3, z * 7.1), t = groundPatch(x, z);
    if (h < 0.006 * FK) fl.flower_daisy.push(place(x, 0, z, h * 60000, 1.1 + h * 50 / FK));
    else if (h < 0.009 * FK) fl.flower_butter.push(place(x, 0, z, h * 60000, 1.1));
    else if (t < 0.3 && h < Math.min(0.3, 0.04 * FK)) fl.flower_clover.push(place(x, 0, z, h * 9000, 1.2 + h * 8 / FK));
  }
  for (const n in fl) out.push(...batch(n, fl[n], { lambert: true, twoSided: true, wind: 1.2, tile: 6 }));
  if (LOOK && LOOK.grass === 'none') return out;      // (a smooth lawn: the flowers only)
  if (LOOK) for (const [k, list] of tiles) tiles.set(k, list.filter(([x, z, tall]) => tall > 1.12 || hash01(x * 2.9, z * 4.1) < 0.05));      // (the tufts where the grass grows long: by the lanes, round the trees, a very few here and there)
  const geo = LOOK ? (CARPET_CLUMP || (CARPET_CLUMP = clumpGeo(THREE, rng))) : carpetGeo(), mat = carpetMat(), c = new THREE.Color(), m = new THREE.Matrix4(), qn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3();
  for (const list of tiles.values()) {
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(hash01(i * 0.37, list.length * 0.11) * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }      // (shuffled: thinned evenly)
    const k = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, z, tall, yaw], i) => {
      k.setMatrixAt(i, m.compose(new THREE.Vector3(x, 0, z), qn.setFromAxisAngle(up, yaw), sc.set(1, tall, 1)));
      const t = groundPatch(x, z), v = 0.88 + hash01(z * 3.1, x * 2.3) * 0.2;      // (deeper green patches and sunnier ones)
      k.setColorAt(i, c.setRGB((0.7 + 0.32 * t) * v, (0.84 + 0.14 * t) * v, (0.66 + 0.06 * t) * v));
    });
    k.computeBoundingSphere(); k.receiveShadow = true; k.matrixAutoUpdate = false; k.userData.carpet = true;
    scene.add(k); out.push(k);
  }
  return out;
}
function applyGrass() {
  setFar(view.size > 5.5);
  furDetail();
  const far = view.size > 7.2;
  const thin = view.size < 3 ? 1 : view.size < 4.6 ? 0.7 : 0.45;      // (the story look's carpet: thinner as the farm gets smaller on the screen)
  for (const g of grassTiles) { g.mesh.count = Math.max(1, Math.round(g.full * QUALITY[q].grass * (g.carpet ? (LOOK ? 1 : thin) : LOOK ? LOOK.wild : 1))); g.mesh.visible = !far; }
  for (const m of LAND.wild) if (m.userData.small) m.visible = !far;      // (the land still to restore: its nettles and the like, with the grass)
}

// ------------------------------------------------------------------ plots: a coop with its birds, an empty plot ready to build, or a plot for sale
const COOP_SHIFT = new THREE.Vector3(-0.075, 0, -0.85);   // the coop model's pen, centred on its plot
function buildPlots(nCoops) {
  const r = rng(7);
  // (the game: its coops where the player put them; no set places, the land is fields: syncLand)
  if (GAME_MODE) game.data.coops.forEach((gc, i) => makePlot(i, [gc.x, 0, gc.z], gc.deg, gc, r, 'coop'));
  else V.plots.forEach((p, i) => makePlot(i, p.pos, p.deg, null, r, i < nCoops ? 'coop' : i < nCoops + 2 ? 'empty' : 'sale'));
  batchCoops();
  buildDoors();
}
const TEST_COOPS = (() => { const l = !GAME_MODE && params.get('coopbreeds') ? params.get('coopbreeds').split(',').filter(b => ALL_BREEDS.includes(baseBreed(b)) || b === 'call') : []; return l.length ? l : BREEDS; })();      // (?coopbreeds=call: the call ducks' Floating House)
function makePlot(i, pos, deg, gc, r, kind, trio = null) {
  const g = new THREE.Group();
  g.position.set(pos[0], 0, pos[2]); g.rotation.y = deg * DEG;
  scene.add(g);
  const plot = { index: i, group: g, birds: [], kind, centre: new THREE.Vector3(pos[0], 0, pos[2]) };
  plots.push(plot);
  if (plot.kind === 'coop') {
    const frame = new THREE.Group(); frame.position.copy(COOP_SHIFT); g.add(frame);
    plot.frame = frame;
    const TB = TEST_COOPS;          // (the test page's coops: ?coopbreeds=pol,aya for just those, the new breeds' coops)
    const look = params.has('looks') ? (params.get('looks') ? +params.get('looks') : Math.floor(i / TB.length)) % 5 : -1;      // (the test page's ?looks: rows of the five looks, Rustic to Deluxe; ?looks=N: all in look N)
    plot.breed = baseBreed(gc ? gc.breed : TB[i % TB.length]); plot.line = gc ? gc.breed : TB[i % TB.length]; plot.col = lineColour(plot.line);      // (the test page's ?coopbreeds=pol_gold too: a line's coop in its colour) plot.deluxe = gc ? gc.tier >= 4 : look >= 0 ? look === 4 : Math.floor(i / TB.length) % 2 === 1;
    plot.gc = gc; plot.rustic = gc ? gc.tier === 0 : look >= 0 && look <= 1;     // (a new breed's coop comes rustic)
    plot.tier = gc ? gc.tier : look >= 0 ? look : plot.deluxe ? 4 : 2;
    plot.theme = gc ? gc.theme || null : params.get('theme');      // (a themed building: the game's, or the test page's ?theme=winter)
    plot.dress = gc ? gc.dress || null : params.get('dress');       // (a seasonal dress: the game's, or the test page's ?dress=xmas)
    plot.pen = dressedPen(plot, coopLook(plot).penT >= 0 ? tierPen(plot.breed, coopLook(plot).penT) : PEN); plot.lanes = null;      // (its pen: the birds' yard, what's in it, its gate; the farmer's ways in it worked out again)
    addNest(frame, plot);
    appleTree(plot);                                      // (the Glutton's apple tree, if it has one)
    if (penOf(plot).play && parts.swing_seat) { const W = plot.theme === 'winter', G = W ? coopLook(plot).garden : null, tr = winterGarden(G).treat; addToys(plot, penOf(plot).play, part, tr && parts[tr] ? tr : 'cabbage'); if (W) addWinter(plot, G, part); }      // (the swing, the cabbage...: play.js)
    addSails(plot);                                       // (the Little Windmill's sails)
    g.updateMatrixWorld(true);                            // the coop itself stays put (till it's moved): it joins its style's batch
    const silk = plot.breed === 'sil' ? Math.floor(i / TB.length) : 0;
    let k = 0;
    const colour = () => plot.breed === 'sil' ? (gc ? 'white' : SILKIE[(silk * 7 + k++) % SILKIE.length]) : plot.breed === 'pol' ? plot.col : null;      // (the game's Silkies: the white trio)
    if (plot.breed === 'call') addCallDucks(plot, r, trio);      // (the call ducks: their own life in their pen, callpen.js; the game's own)
    else if (gc) {                                        // the game: this coop's forever birds, each with its own name and personality
      const henAt = penOf(plot).hens.filter(h => h.model === 'hen'), rooAt = penOf(plot).hens.find(h => h.model === 'rooster'); let k = 0;
      for (const gb of trio || game.birdsIn(gc.id)) {
        if (STRAY.gid === gb.id) continue;                // (out on the farm just now: farm moments)
        const h = gb.sex === 'r' ? rooAt : henAt[k++ % henAt.length];
        const b = new Bird(plot, plot.breed, gb.sex === 'r' ? 'rooster' : 'hen', plot.breed === 'sil' ? silColour(gb.breed) || 'white' : lineColour(gb.breed), h.pos, -h.yaw * DEG + Math.PI, r);      // (a Silkie in her own colour; a Polish in its shelf colour)
        b.name = gb.name; b.pers = gb.pers; b.gid = gb.id; plot.birds.push(b);
      }
    } else {
      for (const h of penOf(plot).hens) plot.birds.push(new Bird(plot, plot.breed, h.model, colour(), h.pos, -h.yaw * DEG + Math.PI, r));
      plot.birds.filter(b => b.kind === 'hen').forEach((h, k) => { h.pers = PERS_IDS[(i * 2 + k) % PERS_IDS.length]; h.layIn = 6 + r() * 70; });
      const mum = plot.birds.find(b => b.kind === 'hen');
      for (let c = 0; c < 2; c++) {
        const chick = new Bird(plot, plot.breed, 'chick', colour(), [mum.root.position.x + 0.3 - c * 0.5, 0, mum.root.position.z + 0.25], r() * 6, r);
        chick.mum = mum; plot.birds.push(chick);
      }
    }
    for (const b of plot.birds) if (!b.free(b.root.position.x, b.root.position.z)) { b.pickTarget(); b.root.position.copy(b.target); }
    allBirds.push(...plot.birds);
  } else if (plot.kind === 'empty' || plot.kind === 'sale') {
    const m = part(plot.kind === 'empty' ? 'plot_empty' : 'plot_sale');
    m.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
    g.add(m);
    if (plot.kind === 'empty') {                          // trodden earth, ready to build on
      const earth = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.5), new THREE.MeshLambertMaterial({ color: '#b98d5c' }));
      earth.rotation.x = -Math.PI / 2; earth.position.y = 0.003; earth.receiveShadow = true; g.add(earth);
    }
  }
  g.updateMatrixWorld(true);
  g.traverse(c => { if (c !== g && !c.userData.moves) c.matrixAutoUpdate = false; });
  g.matrixAutoUpdate = false;
  return plot;
}
// release 4 (Audrey: "Coops to work on", the Red Barn first): a coop's five looks by its tier, the pen growing with each
// (Audrey: "the size of the parc around the coop perhaps"): 0 Rustic (the old crate, a tiny pen), 1 Mended (a little
// lean-to shed, a small pen), 2 Snug (the barn and pen as they were), 3 Cosy (a porch, lanterns, flowers; a bigger pen),
// 4 Deluxe (a second floor, a cupola and the vane; the biggest pen, white pickets and roses): [house, fence, yard]. The
// game's Red Barns by their tier, and the test page's ?looks; the other coops keep their rustic, plain and Deluxe looks
const TIER_LOOK = { rir: [['box_rir', 'fence_t0', 'pen_t0'], ['shed_rir', 'fence_t1', 'pen_t1'], ['house_rir', 'fence', 'pen_base'], ['cosy_rir', 'fence_t3', 'pen_t3'], ['deluxe_rir', 'fence_t4', 'pen_t4']],
  orp: [['box_orp', 'fence_t0', 'pen_t0_orp'], ['shed_orp', 'fence_t1', 'pen_t1_orp'], ['house_orp', 'fence', 'pen_base'], ['cosy_orp', 'fence_t3', 'pen_t3_orp'], ['deluxe_orp', 'fence_t4', 'pen_t4_orp']],
  sil: [['box_sil', 'fence_t0', 'pen_t0_sil'], ['shed_sil', 'fence_t1', 'pen_t1_sil'], ['house_sil', 'fence', 'pen_base'], ['cosy_sil', 'fence_t3', 'pen_t3_sil'], ['deluxe_sil', 'fence_t4', 'pen_t4_sil']],      // (the Pagoda's: in each Silkie colour)
  leg: [['box_leg', 'fence_t0', 'pen_t0_leg'], ['shed_leg', 'fence_t1', 'pen_t1_leg'], ['house_leg', 'fence', 'pen_base'], ['cosy_leg', 'fence_t3', 'pen_t3_leg'], ['deluxe_leg', 'fence_t4', 'pen_t4_leg']],
  bra: [['box_bra', 'fence_t0', 'pen_t0_bra'], ['shed_bra', 'fence_t1', 'pen_t1_bra'], ['house_bra', 'fence', 'pen_base'], ['cosy_bra', 'fence_t3', 'pen_t3_bra'], ['deluxe_bra', 'fence_t4', 'pen_t4_bra']],
  pol: [['box_pol', 'fence_t0', 'pen_t0_pol'], ['shed_pol', 'fence_t1', 'pen_t1_pol'], ['house_pol', 'fence', 'pen_base'], ['cosy_pol', 'fence_t3', 'pen_t3_pol'], ['deluxe_pol', 'fence_t4', 'pen_t4_pol']],      // (release 7: the Little Windmill's)
  aya: [['box_aya', 'fence_t0', 'pen_t0_aya'], ['shed_aya', 'fence_t1', 'pen_t1_aya'], ['house_aya', 'fence', 'pen_base'], ['cosy_aya', 'fence_t3', 'pen_t3_aya'], ['deluxe_aya', 'fence_t4', 'pen_t4_aya']],
  sus: [['box_sus', 'fence_t0', 'pen_t0_sus'], ['shed_sus', 'fence_t1', 'pen_t1_sus'], ['house_sus', 'fence', 'pen_base'], ['cosy_sus', 'fence_t3', 'pen_t3_sus'], ['deluxe_sus', 'fence_t4', 'pen_t4_sus']],      // (the Speckled Sussex's Village Cottage, 21 Nov 2026)
  coc: [['box_coc', 'fence_t0', 'pen_t0_coc'], ['shed_coc', 'fence_t1', 'pen_t1_coc'], ['house_coc', 'fence', 'pen_base'], ['cosy_coc', 'fence_t3', 'pen_t3_coc'], ['deluxe_coc', 'fence_t4', 'pen_t4_coc']],      // (the Partridge Cochin's Round Yurt, 21 Nov 2026)
  ara: [['box_ara', 'fence_t0', 'pen_t0_ara'], ['shed_ara', 'fence_t1', 'pen_t1_ara'], ['house_ara', 'fence', 'pen_base'], ['cosy_ara', 'fence_t3', 'pen_t3_ara'], ['deluxe_ara', 'fence_t4', 'pen_t4_ara']],      // (the Lavender Araucana's Mountain Hut, 21 Nov 2026)
  mar: [['box_mar', 'fence_t0', 'pen_t0_mar'], ['shed_mar', 'fence_t1', 'pen_t1_mar'], ['house_mar', 'fence', 'pen_base'], ['cosy_mar', 'fence_t3', 'pen_t3_mar'], ['deluxe_mar', 'fence_t4', 'pen_t4_mar']],      // (the Black Copper Marans' French Farmhouse, 21 Nov 2026)
  // (the call ducks' Floating House, 30 Oct: its five looks from the start, its own Snug yard: the pond where the shared one has straw)
  call: [['box_call', 'fence_t0', 'pen_t0_call'], ['shed_call', 'fence_t1', 'pen_t1_call'], ['house_call', 'fence', 'pen_t2_call'], ['cosy_call', 'fence_t3', 'pen_t3_call'], ['deluxe_call', 'fence_t4', 'pen_t4_call']],      // (and the Javanese House's)      // (the Stone Cottage's)      // (the Thatched Cottage's: a straw-bale hut, a wattle hut, the cottage, roses and hollyhocks, a taller pink cottage)
  // (the peafowl's Garden Pavilion, 31 Oct: its five looks and its own gardens, half as big again as the hens' biggest, its own fences:
  // room for the peacock's train)
  pea: [['box_pea', 'fence_t0_pea', 'pen_t0_pea'], ['shed_pea', 'fence_t1_pea', 'pen_t1_pea'], ['house_pea', 'fence_t2_pea', 'pen_t2_pea'], ['cosy_pea', 'fence_t3_pea', 'pen_t3_pea'], ['deluxe_pea', 'fence_t4_pea', 'pen_t4_pea']] };
const LOOKS5 = !GAME_MODE && params.has('looks');
// (a breed's looks in the game once its upgrades are (game.js UPGRADES); on the test page's ?looks as soon as they're made)
const hasLooks = breed => !!(TIER_LOOK[breed] && parts[TIER_LOOK[breed][0][0]] && (breed === 'call' || (GAME_MODE ? UPGRADES.includes(breed) : LOOKS5)));      // (the call ducks': always)
function coopLook(plot) {
  const t = Math.max(0, Math.min(4, plot.tier || 0)), T = hasLooks(plot.breed) ? TIER_LOOK[plot.breed][t] : null;
  // (a themed building, 13 Nov 2026: in place of the house whatever the coop's look; its own pen and fence, the theme's way)
  const th = plot.theme && T && parts['theme_' + plot.theme + '_' + baseBreed(plot.breed)] ? 'theme_' + plot.theme + '_' + baseBreed(plot.breed) : null;
  if (th) {                                          // (winter: the garden's own winter things, Audrey 13 Nov: an igloo for the parasol, the fountain frozen, holly for the flowers, fairy lights for the bunting)
    const bb = baseBreed(plot.breed), own = k => plot.theme !== 'winter' || t !== 4 ? null : parts[k + '_' + bb + '_winter'] ? k + '_' + bb + '_winter' : parts[k + '_winter'] ? k + '_winter' : null;      // (each breed's own: pen_t4_winter, pen_t4_orp_winter...)
    return { house: th, fence: own(T[1]) || T[1], pen: own(T[2]) || T[2], vane: false, penT: t, theme: plot.theme, garden: own(T[2]) ? baseBreed(plot.breed) : null };
  }
  if (T) return { house: T[0], fence: T[1], pen: T[2], vane: t === 4 && plot.breed !== 'call' && plot.breed !== 'pea', penT: t };      // (no rooster on the ducks' roof: their lighthouse and pennant; nor on the Garden Pavilion's dome: its gold finial)
  return { house: (plot.rustic && parts['rustic_' + plot.breed] ? 'rustic_' : 'house_') + plot.breed, fence: plot.deluxe ? 'fence_dx' : plot.rustic && parts.fence_rustic ? 'fence_rustic' : 'fence', pen: 'pen_base', vane: plot.deluxe, penT: -1 };
}
// a coop's pen for its birds (where they may walk, what's in the way, the feeder, the gate, where they start): the Snug
// one is the farm's own (layout.json); the others from coops.json's pens (stylized/coops.py PENS), in the same shape
// (each breed's coop its own garden: coops.json pens[breed][t])
const TIER_PENS = {};
const penOf = plot => (plot && plot.pen) || PEN;
const pensOf = breed => (COOPS.pens && (COOPS.pens[breed] || COOPS.pens.rir)) || {};
function tierPen(breed, t) {
  const P = pensOf(breed)[t];
  if ((t === 2 && breed !== 'call' && breed !== 'pea') || !P) return PEN;      // (the call ducks' Snug yard its own; the peafowl's)
  if (TIER_PENS[breed + t]) return TIER_PENS[breed + t];
  const yard = { min: [P.min[0] + 0.2, 0, 0.6], max: [P.max[0] - 0.2, 0, P.max[1] - 0.15] }, Y0 = PEN.yard;
  const obstacles = [...P.hay.map(h => [h[0], 0, h[1], 0.38]), [P.feeder[0], 0, P.feeder[1], 0.22], [P.dish[0], 0, P.dish[1], P.dish_r || 0.22], [-0.31, 0, 0.75, 0.18], [-0.31, 0, 1.0, 0.16], ...(P.sack ? [[P.sack[0], 0, P.sack[1], 0.2]] : [])];
  const fit = (v, a0, a1, b0, b1) => b0 + (v - a0) / (a1 - a0) * (b1 - b0);      // (the Snug pen's start spots, fitted into this yard)
  const hens = PEN.hens.map(h => ({ ...h, pos: [fit(h.pos[0], Y0.min[0], Y0.max[0], yard.min[0], yard.max[0]), h.pos[1], fit(h.pos[2], Y0.min[2], Y0.max[2], yard.min[2], yard.max[2])] }));
  if (P.play) obstacles.push(...P.play.keep.map(k => [k[0], 0, k[1], k[2], P.play.xylo && k[0] === P.play.xylo.at[0] && k[1] === P.play.xylo.at[1] ? 1 : 0]));        // (the play things: release 4's Cosy and Deluxe; the xylophone marked: a fluffy bird keeps further off it)
  return (TIER_PENS[breed + t] = { ...PEN, pen: { min: [P.min[0] - 0.05, 0, P.min[1] - 0.05], max: [P.max[0] + 0.05, 0, P.max[1] + 0.05] }, yard, obstacles, feeder: [P.feeder[0], 0, P.feeder[1]], gate: [P.gate - 0.1, 0, P.max[1]], hens, play: P.play || null });
}
// release 7, the Little Windmill (the Polish's coop; Audrey: "A little windmill (Recommended)"): its sails are their own
// model (coops.glb sails_pol: stylized/coops.py mill_sails) on the coop's frame at its hub (coops.json mills), turning
// slowly counter-clockwise as real mills do, slower by night; each coop's a little out of step with the others. They cast
// no shadow (the shadows are drawn only when the view moves on: a still shadow under turning sails would be wrong)
function addSails(plot) {
  if (plot.sails) { plot.sails.mesh.removeFromParent(); plot.sails = null; }
  const M = COOPS.mills && COOPS.mills[coopLook(plot).house];
  if (!M || !parts[M.sails]) return;
  const m = part(M.sails); m.position.set(M.hub[0], M.hub[1], M.hub[2]);
  m.traverse(c => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = true; } c.userData.moves = true; });
  plot.frame.add(m); plot.sails = { mesh: m, a: (plot.index * 1.7) % (2 * Math.PI), speed: M.speed || 0.5 };
  m.rotation.z = plot.sails.a;
}
function tickSails(p, dt) {
  const S = p.sails, h = clockHour(), night = h < 6 || h >= 21.5;
  S.v = (S.v ?? S.speed) + ((night ? 0.12 : 1) * S.speed - (S.v ?? S.speed)) * Math.min(1, dt * 0.3);
  S.a = (S.a + S.v * dt) % (2 * Math.PI); S.mesh.rotation.z = S.a;
}
// a coop's parts drawn in its style's batch: [model, where in its frame]
// ---- winter on a pen and its toys (the winter theme; Audrey: "Make sure the toys are also updated"): snow has settled on
// everything there: a copy of the pen's (the fence's) model with every face that looks up, off the ground, turned to snow,
// the more the flatter it lies (the top of the rails and posts, the swing's bar, the parasol, the feeder's lid, the bales,
// the toys). Made once for each model
function snowedPart(name, warm = null, floor = null) {      /* (floor: a garden's own snow floor colour, bluer under white birds: Audrey's review, 14 Nov, "fix what is hard to see") */      // (warm: [x, z, r] round what the snow doesn't settle on: a mug of hot chocolate)
  const key = name + '#snow'; if (parts[key]) return key;      /* (a garden's own pen model: its floor colour goes with its name) */
  const src = parts[name]; if (!src) return name;
  src.updateMatrixWorld(true);
  const grp = new THREE.Group(), v = new THREE.Vector3(), nv = new THREE.Vector3(), nm = new THREE.Matrix3(), SN = new THREE.Color('#f4f8fd'), FL = new THREE.Color(floor || '#dde8f4');
  for (const m of meshesOf(src)) {
    const C0 = m.geometry.attributes.color, N = m.geometry.attributes.normal, P = m.geometry.attributes.position; let g = m.geometry;
    if (C0 && N && !/^(glow|glowc|window)$/.test(m.material.name)) { g = m.geometry.clone();      /* (not its lights) */ const C = C0.clone(); g.setAttribute('color', C); nm.getNormalMatrix(m.matrixWorld);
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); nv.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        if (nv.y < 0.55 || (warm && v.y > 0.03 && warm.some(w => Math.hypot(v.x - w[0], v.z - w[1]) < w[2]))) continue; const k = Math.min(1, (nv.y - 0.55) / 0.3), S1 = v.y < 0.06 ? FL : SN;      // (the ground too: snow on the floor, 13 Nov; a touch bluer than the snow on things, so they and the footprints show on it)
        C.setXYZ(i, C.getX(i) + (S1.r - C.getX(i)) * k, C.getY(i) + (S1.g - C.getY(i)) * k, C.getZ(i) + (S1.b - C.getZ(i)) * k); } }
    const mesh = new THREE.Mesh(g, m.material); mesh.applyMatrix4(m.matrixWorld); grp.add(mesh);
  }
  grp.updateMatrixWorld(true); parts[key] = grp; return key;
}
// (what the snow doesn't settle on in a winter garden: the garden's own warm things, and its xylophone's bars, so their colours show)
function winterWarm(plot, L) { const W = winterGarden(L.garden).warm || [], pl = penOf(plot).play, x = pl && pl.xylo; return x ? [...W, [x.at[0], x.at[1], 0.2]] : W.length ? W : null; }
function coopParts(plot) {
  const L = coopLook(plot), house = L.house, I = new THREE.Matrix4();
  const out = L.theme === 'winter' ? [[house, I], [snowedPart(L.pen, winterWarm(plot, L), winterGarden(L.garden).floor), I], [snowedPart(L.fence), I]] : [[L.theme ? house : inColour(house, plot), I], [L.pen, I], [L.fence, I]];
  if (L.vane) { const t = COOPS.tops[house]; out.push(['vane', new THREE.Matrix4().makeTranslation(t[0], t[1] - 0.02, t[2])]); }
  if (plot.dress === 'xmas' && parts.xmas_star) {                // (the Christmas dress: the garland on its fence, the tree, the star on its roof; on a vane's top)
    out.push(['xmas_fence_t' + Math.max(0, L.penT < 0 ? 2 : L.penT), I]);
    const tr = dressTree(plot); if (tr) out.push(['xmas_tree', new THREE.Matrix4().makeTranslation(tr[0], 0, tr[1]).multiply(new THREE.Matrix4().makeScale(tr[2] || 1, tr[2] || 1, tr[2] || 1))]);
    const t = COOPS.tops[house]; if (t) out.push(['xmas_star', new THREE.Matrix4().makeTranslation(t[0], t[1] - 0.03 + (L.vane ? 0.47 : 0), t[2])]);
    const fl = xmasLights(house); if (fl) out.push([fl, I]);
  }
  return out;
}
// the dress's fairy lights along a house's front eave (coops.json dress.xmas.lights: each bulb, from stylized's
// export_coops.py eave_of), made once for each house as a part of their own: little bulbs in turn red, gold, green, blue and
// white, lit at night like the lanterns
const XMAS_BULBS = ['#ff5a4f', '#ffd25c', '#5fd36b', '#5aa2ff', '#ffffff'].map(h => new THREE.Color(h));
function xmasLights(house) {
  const key = 'xmas_lights:' + house; if (key in parts) return parts[key] ? key : null;
  const P = ((COOPS.dress || {}).xmas || {}).lights?.[house]; if (!P || !P.length) { parts[key] = null; return null; }
  const base = new THREE.IcosahedronGeometry(0.014, 0).toNonIndexed(), bp = base.attributes.position.array, n = bp.length / 3;
  const pos = new Float32Array(P.length * n * 3), col = new Float32Array(P.length * n * 3);
  P.forEach((q, i) => { const c = XMAS_BULBS[i % XMAS_BULBS.length]; for (let k = 0; k < n; k++) { const o = (i * n + k) * 3; pos[o] = bp[3 * k] + q[0]; pos[o + 1] = bp[3 * k + 1] * 1.2 + q[1]; pos[o + 2] = bp[3 * k + 2] + q[2]; col[o] = c.r; col[o + 1] = c.g; col[o + 2] = c.b; } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 }); m.name = 'glowc'; lightUp(m);
  const grp = new THREE.Group(); grp.add(new THREE.Mesh(g, m)); grp.updateMatrixWorld(true); parts[key] = grp; return key;
}
// the Christmas dress's tree: where it stands in this coop's pen (coops.json dress), or none (no room, or not dressed)
function dressTree(plot) {
  if (plot.dress !== 'xmas' || !COOPS.dress || !parts.xmas_tree) return null;
  const L = coopLook(plot); return ((COOPS.dress.xmas.tree[plot.breed] || {})[L.penT < 0 ? 2 : L.penT]) || null;
}
// its pen with the tree in the way (the birds walk round it)
function dressedPen(plot, pen) {
  const tr = dressTree(plot); if (!tr) return pen;
  return { ...pen, obstacles: [...pen.obstacles, [tr[0], 0, tr[1], COOPS.dress.xmas.tree_r * (tr[2] || 1)]] };
}
// the coops in their styles' batches (made again when one's moved; the one being moved is drawn on its own meanwhile)
const COOP_BATCH = [];
// (a coop being shown in its new look: drawn on its own while it springs up, out of its style's batch: upgradeShow)
const UPG = { p: null, t: 0, ghost: null, swapped: false, cheered: false, puffIn: 0, n: null, before: [], cardIn: -1, card: null, puffs: [], mat: null };
function batchCoops() {
  dropMeshes(COOP_BATCH);
  const lists = {};
  for (const p of plots) if (p.kind === 'coop' && p.frame && p !== MOVE.plot && p !== UPG.p) for (const [name, M] of coopParts(p)) (lists[name] = lists[name] || []).push(p.frame.matrixWorld.clone().multiply(M));
  for (const name in lists) COOP_BATCH.push(...batch(name, lists[name], { cast: true }));
}

// the hens lay inside their coop, on a straw nest seen through a little window on the front (stylized/coops.py nest_window;
// coops.json nests, per house: floor height, window [x, bottom, top, width], seat, inside (where she comes in from, behind
// the wall), pop (the pop door's threshold), foot (the bottom of the ramp)). Egg slots round the seat.
// where the eggs lie, from her seat: under her breast, towards the window (further in, the window's top would hide them)
const NEST_SLOTS = [[0, 0.08], [0.06, 0.06], [-0.06, 0.07], [0.045, 0.12], [-0.045, 0.12], [0.0, 0.03]];
const nestOf = plot => COOPS.nests['house_' + plot.breed];
const eggColourOf = b => (EGG_LOOK[baseBreed(b)] || EGG_LOOK.sil).c;      // (each breed's own egg, game.js EGG_LOOK: one list for the farm and the Book's egg collection; a Silkie colour's or a Polish colour's, its breed's)
const EGG_MATS = {}, EGG_GEO = new THREE.SphereGeometry(0.5, 10, 8);
const GRAIN = new THREE.MeshLambertMaterial({ color: '#d9b45a' }), GRAIN_GEO = new THREE.CylinderGeometry(0.135, 0.135, 0.02, 20);
// the call ducks in their pen (callpen.js): their pond (coops.json ponds), the Deluxe's way over its bridge (paths), the
// yard (its fence's box), what's in the way, their ball (the Cosy's and the Deluxe's), the hour, the door, an egg laid.
// The game's: its forever trio (the drake first), each laying when the game says (gameTick), cuddled, saying hello
const gndV = new THREE.Vector3();
function addCallDucks(plot, r, trio = null) {
  const L = coopLook(plot), pen = penOf(plot), box = pen.pen || { min: [-1.5, 0, -0.7], max: [1.6, 0, 2.3] };
  plot.nestG = nestOf(plot); plot.callR = r;
  if (plot.callPen) { plot.callPen.group.removeFromParent(); if (heldBird && heldBird.pen === plot.callPen) heldBird = null; }      // (a new look: the pen made again)
  const gbs = plot.gc ? [...(trio || game.birdsIn(plot.gc.id))].sort((a, b) => (b.sex === 'r') - (a.sex === 'r')) : null;
  plot.callPen = new CallPen(plot, { house: L.house, birds: gbs ? gbs.map(b => ({ kind: b.sex === 'r' ? 'call_m' : 'call_f', name: b.name, gid: b.id, pers: b.pers })) : null, game: !!(GAME_MODE && plot.gc),
    toCam: () => Math.atan2(VIEW_DIR.x, VIEW_DIR.z) - plot.group.rotation.y, heart: d => heartsOver(d, 1), pond: (COOPS.ponds || {})[L.house] || [0, 0.17, 0.98, 0.7, 0.032], path: (COOPS.paths || {})[L.house] || null,
    yard: { min: [box.min[0] + 0.18, 0, box.min[2] + 0.18], max: [box.max[0] - 0.18, 0, box.max[2] - 0.2] }, obstacles: (pen.obstacles || []).filter(q => Math.abs(q[0] + 0.31) > 0.01), block: plot.block || [],      // (not the hens' ramp: theirs is the gangplank)
    feeder: [pen.feeder[0], pen.feeder[2]], winter: L.theme === 'winter', ball: (COOPS.balls || {})[L.house] || null, hour: clockHour, doorOpen: () => doorOpen(plot), ground: (x, z) => { plot.frame.localToWorld(gndV.set(x, 0, z)); return groundY(gndV.x, gndV.z); },
    laid: d => { if (!plot.nest) return; if (GAME_MODE) { if (plot.gc) gameLaid(d); } else plot.nest.count = Math.min(plot.nest.count + 1, NEST_SLOTS.length); plot.nest.pop = 1; showEggs(plot); },
    sound: (k, x, z) => { const v = plot.frame.localToWorld(new THREE.Vector3(x, 0, z)); farmSound(k, v.x, v.z, 1.4); } }, r);
  if (!GAME_MODE && params.get('brood')) {      // (the test page's ?brood=sit: Puddle on her eggs; ?brood=raise: her three ducklings out with her)
    const C = plot.callPen, mum = C.ducks.find(d => d.kind === 'call_f');
    if (mum) { C.startSit(mum); if (params.get('brood') === 'raise') C.hatch(mum, 3); }
  }
}
function addNest(frame, plot) {
  const m = EGG_MATS[plot.breed] || (EGG_MATS[plot.breed] = new THREE.MeshStandardMaterial({ color: eggColourOf(plot.breed), roughness: 0.45 }));
  const eggs = new THREE.InstancedMesh(EGG_GEO, m, NEST_SLOTS.length);
  eggs.userData.moves = true; eggs.receiveShadow = true; eggs.castShadow = false;
  frame.add(eggs);
  plot.nest = { eggs, count: 0, pop: 1, by: null };
  plot.block = plot.block0 = [...((nestOf(plot) || {}).block || []), ...((COOPS.blocks || {})[coopLook(plot).house] || []), ...winterGarden(coopLook(plot).garden).blocks];         // things in front of the house to walk round (a let-down door, a pot...)
  plot.nest.count = GAME_MODE ? (plot.gc ? plot.gc.eggs : 0) : 2;      // (the game: its save; on the test page a couple already laid this morning)
  showEggs(plot);
  const grain = new THREE.Mesh(GRAIN_GEO, GRAIN); grain.position.set(penOf(plot).feeder[0], 0.065, penOf(plot).feeder[2]);
  grain.receiveShadow = true; grain.userData.moves = true;
  frame.add(grain); plot.feedMesh = grain;
  if (GAME_MODE && plot.gc) setFeed(plot, game.feedLeft(plot.gc));
}
// the grain in the feeder, from empty (none) to full
function setFeed(plot, u) {
  if (!plot.feedMesh) return;
  u = Math.max(0, Math.min(1, u)); plot.feedMesh.visible = u > 0.01;
  plot.feedMesh.position.y = FEEDER_LOW + (FEEDER_FULL - FEEDER_LOW) * u;
}
const eggM = new THREE.Matrix4(), eggQ = new THREE.Quaternion(), eggE = new THREE.Euler(), eggP = new THREE.Vector3(), eggS = new THREE.Vector3();
function showEggs(plot) {
  const n = plot.nest, k = Math.min(n.count, NEST_SLOTS.length), G = nestOf(plot);
  for (let i = 0; i < k; i++) {
    const [dx, dz] = NEST_SLOTS[i], s = i === k - 1 ? n.pop : 1, sc = G.scale || 1;       // the newest egg pops in (sc: the call ducks' smaller house)
    eggP.set(G.seat[0] + dx * sc, (G.bed ?? G.floor + 0.05) + 0.004 + 0.012 * s * sc, G.seat[1] + dz * sc);      // nestled in the straw
    eggQ.setFromEuler(eggE.set(1.2 + 0.3 * Math.sin(i * 3.1), i * 1.7, 0.2 * Math.cos(i * 2.3)));
    n.eggs.setMatrixAt(i, eggM.compose(eggP, eggQ, eggS.set(0.05 * s * sc * 1.08, 0.064 * s * sc * 1.08, 0.05 * s * sc * 1.08)));
  }
  n.eggs.count = k; n.eggs.instanceMatrix.needsUpdate = true; n.eggs.computeBoundingSphere();
}

// a hen's song after laying: notes rising over her head, one for each "buk" and a big one for the "ba-KAWK"
const NOTES = [];
let noteMat = null;
function spawnNote(bird, big, loud) {
  if (!noteMat) {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
    const draw = (col, w) => {          // a quaver: an oval head, a stem and a flag
      c.save(); c.translate(24, 44); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, 11, 8, 0, 0, Math.PI * 2); c.restore();
      c.moveTo(33, 41); c.lineTo(33, 10); c.quadraticCurveTo(46, 18, 48, 30);
      c.lineWidth = w; c.strokeStyle = col; c.fillStyle = col;
    };
    draw('#2b3a24', 9); c.stroke(); c.fill();
    c.beginPath(); draw('#fffaf0', 4); c.stroke(); c.fill();
    noteMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false });
  }
  let n = NOTES.find(x => x.life <= 0);
  if (!n) { if (NOTES.length > 40) return; const sm = noteMat.clone(); nightGrade(sm); n = { sprite: new THREE.Sprite(sm), life: 0 }; n.sprite.renderOrder = 3; scene.add(n.sprite); NOTES.push(n); }
  const p = bird.root.getWorldPosition(new THREE.Vector3()), up = bird.rig.scale * 0.95;
  n.sprite.position.set(p.x + (Math.random() - 0.5) * 0.08, p.y + up, p.z + (Math.random() - 0.5) * 0.08);
  n.size = (big ? 0.17 : 0.115) * (0.75 + 0.25 * loud); n.life = n.full = big ? 1.4 : 1.0; n.sprite.scale.setScalar(1e-4);      // (grown in tickNotes)
  n.drift = [(Math.random() - 0.5) * 0.12, 0.2 + 0.1 * Math.random(), (Math.random() - 0.5) * 0.12];
  n.sprite.visible = true;
}
function tickNotes(dt) {
  for (const n of NOTES) {
    if (n.life <= 0) continue;
    n.life -= dt;
    if (n.life <= 0) { n.sprite.visible = false; continue; }
    const t = 1 - n.life / n.full;
    n.sprite.position.x += n.drift[0] * dt; n.sprite.position.y += n.drift[1] * dt; n.sprite.position.z += n.drift[2] * dt;
    const s = n.size * Math.min(1, t * 5); n.sprite.scale.set(s, s, s);
    n.sprite.material.opacity = Math.min(1, (1 - t) * 3);
  }
}

// ------------------------------------------------------------------ the fox family: a den at the edge of the woods, a meadow to play in
// (beasts.js). Now and then by day (every 10-20 minutes, for 5-7 minutes) Rusty, Fennel and their three cubs come out of the
// den to play; ?foxes brings them out at once and keeps them out. The "Foxes" button at the top takes the view there.
const FOX_FIELD = [-8.0, -33.0, 2.5], FOX_DEN = [-7.49, -35.94, Math.atan2(-0.17, 0.985)];    // a clear meadow; the den, at the edge of the wood, faces it
let fishLineup = null, foxes = null, foxLineup = null, geeseLineup = null, geeseFlock = null, frogLineup = null, frogPond = null, duckFlock = null, farmerLineup = null;
const foxBtn = document.getElementById('foxbtn');
const foxGroups = () => [foxes, foxLineup].filter(g => g && (g.visible() || (nightVisit && g === foxes && nightVisit.active())));
function buildFoxes(joints) {
  if (params.get('lineup') === 'foxes') foxLineup = new FoxLineup(scene, villageCentre().add(new THREE.Vector3(32, 0, 32)), 45 * DEG, joints, rng(31));
  if (params.get('lineup') === 'dog') foxLineup = new DogLineup(scene, villageCentre().add(new THREE.Vector3(32, 0, 32)), 45 * DEG, joints, rng(33), dogName);
  // round the meadow: the bushes and tree trunks they walk round
  const obstacles = [];
  for (const b of V.bushes) if (Math.hypot(b.pos[0] - FOX_FIELD[0], b.pos[2] - FOX_FIELD[1]) < 7) obstacles.push([b.pos[0], b.pos[2], 0.5 * (b.s || 1)]);
  for (const t of V.trees) if (Math.hypot(t.pos[0] - FOX_FIELD[0], t.pos[2] - FOX_FIELD[1]) < 8) obstacles.push([t.pos[0], t.pos[2], 0.3]);
  if (parts.den) {
    const den = part('den'); den.position.set(FOX_DEN[0], 0, FOX_DEN[1]); den.rotation.y = FOX_DEN[2] - Math.PI / 2;
    still(den, true, true);
    V.tufts = V.tufts.filter(t => Math.hypot(t[0] - FOX_DEN[0], t[2] - FOX_DEN[1]) > 1.3);     // no grass growing through it
  }
  foxes = new FoxFamily(scene, { den: FOX_DEN, field: FOX_FIELD, joints, obstacles, firstIn: params.has('foxes') ? 0.3 : 15 }, rng(23));
  FOX_OBSTACLES = obstacles;
  buildNightVisit();
  if (foxBtn) foxBtn.addEventListener('click', () => { const c = nightVisit && nightVisit.active() ? nightVisit.fox.pos.clone().sub(new THREE.Vector3(0.3, 0, 0.3)) : foxes.centre(new THREE.Vector3()); view.target.set(c.x, 0, c.z).add(new THREE.Vector3(0.3, 0, 0.3)); view.size = 2.8; clampView(); applyGrass(); placeCamera(); wake(800); });
}
let foxHinted = false;
// a tap on the den (or round it): whether the ray goes through the den's mound (a box round it, a little bigger)
function denAt(ray) {
  const m = new THREE.Matrix4().makeRotationY(FOX_DEN[2]).setPosition(FOX_DEN[0], 0, FOX_DEN[1]).invert(), r = ray.clone().applyMatrix4(m);
  return !!r.intersectBox(new THREE.Box3(new THREE.Vector3(-0.95, 0, -1.25), new THREE.Vector3(0.95, 0.85, 1.35)), new THREE.Vector3());
}
// the den tapped: by day the family comes out to play (out already: they hop and bow to you); at night they're asleep, and a
// cub peeks out of the den's mouth to see who's there, and pops back in. Not while Rusty's out on his night visit
const DEN_UI = { at: 0 };
register('foxden', { come: ['🦊 Rusty’s family comes out to play', '🦊 La famille de Rusty sort jouer'], hello: ['🦊 The foxes say hello!', '🦊 Les renards vous disent bonjour !'],
  night: ['🦊 Shh… the foxes are asleep. A cub peeks out to see who’s there.', '🦊 Chut… les renards dorment. Un renardeau passe le bout du nez pour voir qui est là.'],
  out: ['🦊 Rusty’s out on his rounds tonight: the den is quiet.', '🦊 Rusty fait sa tournée cette nuit : le terrier est calme.'] });
function foxDenTap() {
  const now = performance.now(); if (now - DEN_UI.at < 2500) return; DEN_UI.at = now;
  if (nightVisit && nightVisit.active()) { hint(tr(LANG, 'foxden.out')); return; }
  const h = DAY.hour, day = h >= 6 && h < 21.5;      // (the hour the farm's light shows)
  if (day) {
    if (foxes.visible()) { for (const f of foxes.foxes) if (f.root.visible && !f.home) foxes.tapped(f); hint(tr(LANG, 'foxden.hello')); }
    else if (!foxes.out) { foxes.comeOut(); hint(tr(LANG, 'foxden.come')); }
    wake(4000); return;
  }
  const cub = foxes.foxes.find(f => f.kind === 'cub' && f.home && !f.todo.length && !f.task);
  if (cub) { cub.home = false; cub.todo = [foxes.emergeTask(), sitWatch(2.6), foxes.inTask()]; }
  hint(tr(LANG, 'foxden.night')); wake(6000);
}

// ------------------------------------------------------------------ the farm dog's name: Biscuit, unless the player chooses another.
// Checked as the game checks every name (no control characters or < >, spaces tidied, at most 20 letters), kept in this
// browser only, and always shown as plain text. Tap the dog, then "Rename Biscuit".
const DOG_KEY = 'ff3d.dogName', DOG_DEFAULT = 'Biscuit';
function cleanName(s, fallback) {
  const v = Array.from(String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f<>]/g, '').replace(/\s+/g, ' ').trim()).slice(0, 20).join('').trim();
  return v || fallback;
}
function loadDogName() { try { return cleanName(localStorage.getItem(DOG_KEY), DOG_DEFAULT); } catch (e) { return DOG_DEFAULT; } }
let dogName = GAME_MODE ? DOG_DEFAULT : loadDogName();          // (the game: the save's, once it's open)
const DOG_TEXT = register('dog', { rename: ['Rename {n}', 'Renommer {n}'], label: ["Your dog's name", 'Le nom de votre chien'], save: ['Save', 'Enregistrer'], cancel: ['Cancel', 'Annuler'],
  named: ['Your dog is called {n}', 'Votre chien s’appelle {n}'] });
const dogT = (k, n) => tr(LANG, 'dog.' + k).replace('{n}', n || '');
const dogEls = { btn: document.getElementById('dogbtn'), form: document.getElementById('dogname'), input: document.getElementById('dogname-in'),
  label: document.getElementById('dogname-label'), save: document.getElementById('dogname-save'), cancel: document.getElementById('dogname-cancel') };
let dogBtnLeft = 0;
const dogs = () => [...foxGroups(), ...(farmDog ? [farmDog] : [])].flatMap(g => g.foxes.filter(f => f.role === 'dog'));
function setDogName(n) {
  if (GAME_MODE) dogName = game.renameDog(n) || DOG_DEFAULT;          // (the game: in the save, checked as any name)
  else {
    dogName = cleanName(n, DOG_DEFAULT);
    try { if (dogName === DOG_DEFAULT) localStorage.removeItem(DOG_KEY); else localStorage.setItem(DOG_KEY, dogName); } catch (e) { /* (private browsing: just for now) */ }
  }
  for (const G of [foxes, foxLineup, farmDog]) if (G) for (const f of G.foxes) if (f.role === 'dog') f.rename(dogName);
  if (kennelBoard) kennelBoard.draw(dogName);
}
function dogTapped() {                       // after tapping him: a button to rename him, for a few seconds
  if (!dogEls.btn || !dogEls.form.hidden || (farmerBtn && !farmerBtn.hidden)) return;
  dogEls.btn.textContent = dogT('rename', dogName); dogEls.btn.hidden = false; dogBtnLeft = 6;
}
function tickDogBtn(dt) { if (dogBtnLeft > 0 && (dogBtnLeft -= dt) <= 0 && dogEls.btn) dogEls.btn.hidden = true; }
function openDogName() {
  dogEls.btn.hidden = true; dogBtnLeft = 0;
  dogEls.label.textContent = dogT('label'); dogEls.save.textContent = dogT('save'); dogEls.cancel.textContent = dogT('cancel');
  dogEls.input.value = dogName; dogEls.input.placeholder = DOG_DEFAULT; dogEls.form.hidden = false;
  tag.classList.remove('on'); tagBird = null; fieldTag = 0;                    // (his label off, out of the card's way)
  dogEls.input.focus(); dogEls.input.select();
}
function closeDogName() { dogEls.form.hidden = true; dogEls.input.blur(); }
if (dogEls.btn) {
  dogEls.btn.addEventListener('click', openDogName);
  dogEls.cancel.addEventListener('click', closeDogName);
  dogEls.form.addEventListener('submit', e => {
    e.preventDefault(); setDogName(dogEls.input.value); closeDogName();
    const d = dogs()[0]; tag.textContent = dogT('named', dogName);
    if (d) { tagBird = d; tagLeft = 3.2; } else { tagBird = null; fieldTag = 0; }
    tag.classList.add('on'); wake(800);
  });
}

// ------------------------------------------------------------------ the geese (geese.js): Gertrude and Hector live round the pond in
// the middle of the village. ?geese starts the view on them.
function buildGeese() {
  if (params.get('lineup')) return;                  // (not on the line-up pages)
  const avoid = [...decorAvoid()];                   // (the duck house's raft)
  if (parts.dock) {                                  // the dock out over the water: circles along it to swim round
    const box = new THREE.Box3().setFromObject(parts.dock);
    for (const p of V.props) if (p.model === 'dock') {
      const m = place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1), long = box.max.x - box.min.x > box.max.z - box.min.z, half = (long ? box.max.z - box.min.z : box.max.x - box.min.x) / 2;
      for (let k = 0; k <= 4; k++) {
        const u = k / 4, c = long ? new THREE.Vector3(box.min.x + (box.max.x - box.min.x) * u, 0, (box.min.z + box.max.z) / 2) : new THREE.Vector3((box.min.x + box.max.x) / 2, 0, box.min.z + (box.max.z - box.min.z) * u);
        c.applyMatrix4(m); avoid.push([c.x, c.z, half + 0.3]);
      }
    }
  }
  const P = V.pond, mouths = [];
  for (const st of V.streams) for (const e of [st[0], st[st.length - 1]]) if (Math.hypot(e[0] - P.center[0], e[2] - P.center[2]) < 8) mouths.push([e[0], e[2]]);
  const across = () => [VIEW_DIR.z, -VIEW_DIR.x].map(v => v / Math.hypot(VIEW_DIR.x, VIEW_DIR.z));      // (the way across the screen)
  GEESE_OPTS = { pond: P, nav: navGrid(), avoid, mouths, groundY, inView, across };
  setGooseLang(LANG);                                  // (the game: the player's language for their names)
  geeseFlock = new GeeseFlock(scene, { pond: P, nav: navGrid(), avoid, mouths, groundY, inView, across, sound: (k, x, z) => farmSound(k, x, z, 1.6), heart: (x, y, z) => spawnHeart(new THREE.Vector3(x, y, z)), watch: () => params.has('noguard') || params.has('nogeese') ? null : nightVisit, dog: () => farmDog ? farmDog.dog : null,
    others: () => [...(duckFlock ? duckFlock.ducks : []), ...(farmLife && !farmLife.home ? [farmLife.f] : [])] }, rng(57));      // (?noguard: they sleep through it, for the fox's own tests)
  geeseFlock.pair = geeseFlock.geese;
  if (geeseOwned()) geeseFlock.update(1 / 60, clockHour());
  else { geeseFlock.group.visible = false; geeseFlock.geese = []; }        // (the game: not bought yet; the pond's ways stay for the others)
  // the pond's frogs (pond.js): they jump in when a goose, Biscuit or Rusty comes near
  frogPond = new FrogPond(scene, { pond: P, avoid, mouths, spots: V.frogs, grade: nightGrade, lang: LANG, kiss: (x, z) => {      // (the secret milestone: the kiss seen, the pond on the screen, the game in front, no card over it)
    // (12 Nov 2026, Audrey: "I witnessed the frog and the salmon in love bud got no reward": counted wherever the kiss is on the
    // screen, however far out the view; and said at once, with where its reward waits)
    if (!GAME_MODE || !game.data || document.visibilityState === 'hidden' || gameUI.isOpen || inside.open || SHOWDAY) return;
    const v = new THREE.Vector3(x, 0.05, z).project(camera); if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return;
    if (!game.tallyOf('love')) { game.tallyAdd('love'); MILES_NOTED = game.milesReady(); gameUI.refresh(); hint(game.t('mile_love_seen', { c: game.milePay('love', 0).coins.toLocaleString(game.locale()) })); wake(1500); }
  }, near: () => {
    const out = [];
    if (geeseFlock) for (const g of geeseFlock.geese) out.push([g.pos.x, g.pos.z]);
    if (duckFlock) for (const d of duckFlock.ducks) out.push([d.pos.x, d.pos.z]);
    if (farmDog && farmDog.group.visible) out.push([farmDog.dog.pos.x, farmDog.dog.pos.z]);
    if (nightVisit && nightVisit.fox.root.visible) out.push([nightVisit.fox.pos.x, nightVisit.fox.pos.z]);
    if (farmLife && !farmLife.home) out.push([farmLife.pos.x, farmLife.pos.z]);
    return out;
  }, heard: (x, z) => { if (duckFlock) duckFlock.heard(x, z); }, across,
    // (the pond's secret: only when it's on the screen and near enough to see, and nobody's fishing it)
    onScreen: (x, z) => { if (view.size > 7) return false; const v = new THREE.Vector3(x, 0.05, z).project(camera); return Math.abs(v.x) < 0.8 && v.y > -0.7 && v.y < 0.75; },
    busy: () => !!(FISHERS.pond && /^(cast|wait|nibble|bite|reel|lift)$/.test(FISHERS.pond.state || '')) }, rng(81));
  // the pond's mallards (ducks.js): Rocco, Daisy and Dot; they keep clear of the geese, Biscuit and Rusty
  // their house, if it's on the pond (a decoration): its own frame, to and from the world
  const dh = decorList.find(d => d.model === 'duckhouse'), hv = new THREE.Vector3(), hinv = dh ? dh.m.clone().invert() : null;
  const house = dh ? { local: (x, z) => { hv.set(x, 0, z).applyMatrix4(hinv); return [hv.x, hv.z]; }, world: (lx, lz) => { hv.set(lx, 0, lz).applyMatrix4(dh.m); return [hv.x, hv.z]; } } : null;
  duckFlock = new DuckFlock(scene, { pond: P, nav: navGrid(), avoid, mouths, groundY, lang: LANG, sound: (k, x, z) => farmSound(k, x, z, 1.4), geeseBed: geeseFlock.bed, fx: () => frogPond, house,
    light: () => 0.35 + 0.65 * WATER_DAY.value,
    others: () => [...geeseFlock.geese, ...(farmDog && farmDog.group.visible ? [farmDog.dog] : []), ...(nightVisit && nightVisit.fox.root.visible ? [nightVisit.fox] : []), ...(farmLife && !farmLife.home ? [farmLife.f] : [])] }, rng(91));
}

// ------------------------------------------------------------------ Biscuit the farm dog (dog.js): his kennel by the farmhouse, left of the
// path in front of it, its door turned to the path; his day on the farm. ?dog starts the view on him.
const KENNEL_AT = [-24.47, -21.64, 1.249];        // x, z, the way its door faces (the game: where the save has it)
let farmDog = null, kennelBoard = null, dogSpots = null, DOG_JOINTS = null;
// the game: his kennel placed like a decoration, turned KENNEL_DEG (its door the way the village's faces)
const kennelHeading = () => KENNEL_DEG * DEG + Math.PI / 2;
function kennelFromSave() {
  const k = game.data && game.kennel(); if (!k || k.x === null || k.z === null) return false;
  KENNEL_AT[0] = k.x; KENNEL_AT[1] = k.z; KENNEL_AT[2] = kennelHeading(); return true;
}
// where the walking grid has his kennel: the village's; the game's as saved, or where it's being put
function kennelNav() {
  if (!GAME_MODE) return HAS_DOG ? KENNEL_AT : null;
  if (DMOVE.id === 'kennel' && DMOVE.at) return [DMOVE.at.x, DMOVE.at.z, kennelHeading()];
  const k = game.data && game.kennel(); return k && k.x !== null ? [k.x, k.z, kennelHeading()] : null;
}
function buildDog(joints) {
  DOG_JOINTS = joints;
  if (GAME_MODE) { if (dogOwned() && kennelFromSave()) makeDog(); return; }
  if (!HAS_DOG) return;
  if (parts.kennel) {
    const k = part('kennel'); k.position.set(KENNEL_AT[0], 0, KENNEL_AT[1]); k.rotation.y = KENNEL_AT[2] - Math.PI / 2;
    still(k, true, true);
    V.tufts = V.tufts.filter(t => { const dx = t[0] - KENNEL_AT[0], dz = t[2] - KENNEL_AT[1]; return Math.hypot(dx, dz) > 1.15; });     // no grass through it
    kennelBoard = nameBoard(); const [bx, by] = KENNEL.board;
    kennelBoard.mesh.position.set(bx + 0.003, by, 0); kennelBoard.mesh.rotation.y = Math.PI / 2; k.add(kennelBoard.mesh);
    kennelBoard.draw(dogName);
    if (document.fonts && document.fonts.load) document.fonts.load('600 40px Fredoka').then(() => kennelBoard.draw(dogName)).catch(() => {});
  }
  makeDog();
}
function makeDog() {
  if (params.get('lineup') || farmDog || !DOG_JOINTS) return;      // (not on the line-up pages)
  const joints = DOG_JOINTS;
  farmDog = new FarmDog(scene, { joints, name: dogName, kennel: KENNEL_AT, nav: navGrid(), groundY, spots: farmSpots, geese: () => geeseFlock, sound: (k, x, z) => farmSound(k, x, z, 1.5),
    foxes: () => foxes, toCamera: (x, z) => Math.atan2(camera.position.x - x, camera.position.z - z),
    visit: () => params.has('noguard') || params.has('nodog') ? null : nightVisit, den: FOX_DEN }, rng(61));         // (?noguard: he sleeps through it too; ?nodog: just him, as if the farm had only the geese)
  if (nightVisit) nightVisit.dogName = () => dogName;
  farmDog.update(1 / 60, clockHour());
}
// where he goes on his rounds: outside each coop's front fence (facing the hens), and the farm's corners (benches, the well,
// the stall, the scarecrow, the bales...), not too far from home and well away from the foxes' meadow
// every cell one can walk to from the farmhouse door: the farm's spots are picked in it (a free cell can be shut in, between
// a pen's fence and a hedge, say, and a way there never found)
let REACH = null;
function farmReach() {
  if (REACH) return REACH;
  const D = farmDoor(); return (REACH = navGrid().reach(D[0] + Math.sin(D[2]) * 0.9, D[1] + Math.cos(D[2]) * 0.9));
}
// in front of a coop's pen at (x, its own frame), facing the coop: the nearest place there that can be got to, going out
// from the coop till it's outside the pen's fence (a bigger pen reaches further); if its front is shut in (coops facing
// each other round a shared yard), round to a side that's open
function coopFront(p, x) {
  const nav = navGrid(), v = new THREE.Vector3(), c = new THREE.Vector3();
  p.frame.updateWorldMatrix(true, false); p.frame.localToWorld(c.set(x, 0, 1.4));
  for (const a of [0, 0.5, -0.5, 1.0, -1.0, 1.57, -1.57, 2.2, -2.2, 3.14])
    for (let r = 2.0; r < 5.6; r += 0.3) {
      p.frame.localToWorld(v.set(x + Math.sin(a) * r, 0, 1.4 + Math.cos(a) * r));
      const f = nav.nearestIn(farmReach(), v.x, v.z, 0.45);
      if (f) return [f[0], f[1], Math.atan2(c.x - f[0], c.z - f[1])];
    }
  return null;
}
function farmSpots() {
  if (dogSpots) return dogSpots;
  const nav = navGrid(), coopsAt = [], farm = [];
  for (const p of plots) {
    if (p.kind !== 'coop' || !p.frame) continue;
    const f = coopFront(p, 0.3); if (f) coopsAt.push(f);
  }
  const KINDS = { bench: 1, well: 1, egg_stall: 1, scarecrow: 1, wheelbarrow: 1, hay_stack: 1, round_bale: 1, veg_patch: 1, veg_patch_sq: 1, sunflowers: 1, barrels: 1, log_pile: 1, planter: 1 };
  for (const p of V.props) {
    if (!KINDS[p.model]) continue;
    const d = Math.hypot(p.pos[0] - KENNEL_AT[0], p.pos[2] - KENNEL_AT[1]), df = Math.hypot(p.pos[0] - FOX_FIELD[0], p.pos[2] - FOX_FIELD[1]);
    if (d > 34 || df < 9) continue;
    const f = nav.nearestIn(farmReach(), p.pos[0] + 1.0, p.pos[2] + 1.0, 2.0); if (f) farm.push(f);
  }
  return (dogSpots = { coops: coopsAt, farm });
}

// ------------------------------------------------------------------ the fox's night visit (nightvisit.js): late at night Rusty goes to a
// coop (one left open, if there is one), pokes his nose in and gets pecked, or finds the door shut; "Send the farmer" brings
// the farmer's torch from the farmhouse and Rusty bolts home. ?visit starts one at once (at 23:30 unless ?time says), and
// another 25 s after each; ?visit=N sends him to coop N. Texts in English, or French with ?lang=fr.
const VISIT_TEXT = register('visit', {
  thefarmer: ['the farmer', 'le fermier'],
  out: ['Rusty the fox has slipped out of his den…', 'Rusty le renard est sorti de son terrier…'],
  btnFox: ['Fox!', 'Renard !'],
  send: ['Send {farmer}', 'Envoyer {farmer}'],
  squawk: ['Squawk! Squawk!', 'Cot cot codet !'],
  shut: ['The door is shut!', 'La porte est fermée !'],
  sent: ['{farmer} is on the way with the torch…', '{farmer} arrive avec sa lampe…'],
  shoo: ['Shoo! Off you go, Rusty!', 'Ouste ! File, Rusty !'],
  safe: ['Rusty ran home. The hens can go back to sleep.', 'Rusty est rentré chez lui. Les poules peuvent se rendormir.'],
  feather: ['Rusty went home with a feather on his nose.', 'Rusty est rentré avec une plume sur le nez.'],
  allShut: ['Rusty went home: the doors were shut.', 'Rusty est rentré : les portes étaient fermées.'],
  grabbed: ['Rusty has taken the eggs!', 'Rusty a pris les œufs !'], eggsGone: ['Rusty went home with the eggs.', 'Rusty est rentré avec les œufs.'],
  atDoor: ['Rusty the fox is at the door!', 'Rusty le renard est à la porte !'],
  inWay: ["Rusty's nose is in the way!", 'Le nez de Rusty est dans le passage !'],
  geeseHeard: ['The geese have heard Rusty! They\'re raising the alarm…', 'Les oies ont entendu Rusty ! Elles donnent l\'alerte…'],
  geeseSafe: ['The geese chased Rusty all the way home!', 'Les oies ont chassé Rusty jusque chez lui !'],
  geeseProud: ['Victory! The geese are so proud of themselves, they\'re parading round the farm.', 'Victoire ! Les oies sont si fières d\'elles qu\'elles paradent dans la ferme.'],
  // Biscuit out after Rusty too ({dog}: his name, as the player chose it; only ever shown as text)
  dogHeard: ['{dog} has heard Rusty! Woof! He\'s off after him…', '{dog} a entendu Rusty ! Ouaf ! Il file après lui…'],
  dogToo: ['{dog} is up too, barking! He\'s off after Rusty…', '{dog} est réveillé aussi, il aboie ! Il file après Rusty…'],
  dogSafe: ['{dog} chased Rusty all the way home!', '{dog} a chassé Rusty jusque chez lui !'],
  bothHeard: ['The geese and {dog} have heard Rusty! Honking and barking, they\'re off after him…', 'Les oies et {dog} ont entendu Rusty ! En cacardant et en aboyant, ils filent après lui…'],
  geeseToo: ['The geese have heard {dog} barking! They\'re coming too, honking…', 'Les oies ont entendu {dog} aboyer ! Elles arrivent aussi en cacardant…'],
  teamSafe: ['The geese and {dog} chased Rusty all the way home!', 'Les oies et {dog} ont chassé Rusty jusque chez lui !'],
  teamProud: ['Victory! The geese and {dog} are so proud of themselves, they\'re parading round the farm.', 'Victoire ! Les oies et {dog} sont si fiers d\'eux qu\'ils paradent dans la ferme.'],
});
const VISIT_PLOT = /^\d+$/.test(params.get('visit') || '') ? parseInt(params.get('visit'), 10) : undefined;
let LANG = GAME_MODE ? game.lang : urlLang();
const farmerBtn = document.getElementById('farmerbtn');
let nightVisit = null;
// the village as a grid for finding a way round: trees, bushes, rocks, buildings and props, pens and plots, the den, the
// pond and the streams (except where a path crosses them, on the bridges); grown by about a fox's half width
let NAV = null;
const navGrid = () => NAV || (NAV = buildNav());          // (one grid for everyone who finds a way round the village)
// (the game: the same without the wild meadow's fences, for Rusty, who leaps them on his way: nightvisit.js walk)
let NAVW = null;
const navWild = () => !GAME_MODE ? navGrid() : NAVW || (NAVW = buildNav(true));
const meadowFences = () => GAME_MODE && FIELDS && game.data && LAND_FENCE ? [...fenceLines(), ...fenceLines('edge')] : null;      // (no fence drawn: Rusty just runs through the long grass)
function buildNav(wild = false) {
  const c = V.bounds.corners, xs = c.map(p => p[0]), zs = c.map(p => p[2]);
  const nav = new NavGrid(Math.min(...xs) - 2, Math.min(...zs) - 2, Math.max(...xs) + 2, Math.max(...zs) + 2, 0.25);
  const GROW = 0.22, seg = (px, pz, a, b) => { const ax = a[0], az = a[2], dx = b[0] - ax, dz = b[2] - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L)); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  const nearLine = (lines, px, pz, r) => lines.some(l => { for (let i = 1; i < l.length; i++) if (seg(px, pz, l[i - 1], l[i]) < r) return true; return false; });
  replantBushes();
  for (const t of V.trees) nav.circle(t.pos[0], t.pos[2], 0.3 + GROW);
  for (const b of V.bushes) nav.circle(b.pos[0], b.pos[2], 0.42 * (b.s || 1) + GROW);
  for (const k of V.rocks) nav.circle(k.pos[0], k.pos[2], 0.17 * k.s * 1.2 + GROW);
  const WALK = { bridge: 1, dock: 1, wheat_field: 1, mushrooms: 1 };
  const box = new THREE.Box3(), wb = new THREE.Box3(), inv = new THREE.Matrix4();
  for (const p of V.props) {
    if (WALK[p.model] || p.model === 'kennel' || p.model === 'garden' || !parts[p.model]) continue;      // (the garden: below, its beds and its fence)      // (the game's kennel: below, with its bowls)
    const m = place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1);
    box.setFromObject(parts[p.model]); wb.copy(box).applyMatrix4(m);
    nav.box(inv.copy(m).invert(), box.min.clone().multiplyScalar(1), box.max, GROW / (p.s || 1), wb);
  }
  if (GAME_MODE && DEC.items.garden) {      // (the kitchen garden: its fence (the gate's gap open), its two rows of beds, its shed)
    const m = DEC.items.garden.d.m, Y = GARDEN_YARD, T = 0.06, rect = (x0, z0, x1, z1, g = 0.08) => { const lo = new THREE.Vector3(x0, 0, z0), hi = new THREE.Vector3(x1, 0.5, z1); wb.makeEmpty(); for (const x of [x0, x1]) for (const z of [z0, z1]) wb.expandByPoint(new THREE.Vector3(x, 0, z).applyMatrix4(m)); nav.box(inv.copy(m).invert(), lo, hi, g, wb); };
    rect(Y[0] - T, Y[1] - T, Y[2] + T, Y[1] + T); rect(Y[0] - T, Y[1], Y[0] + T, Y[3]); rect(Y[2] - T, Y[1], Y[2] + T, Y[3]); rect(Y[0], Y[3] - T, 2.62, Y[3] + T); rect(3.38, Y[3] - T, Y[2], Y[3] + T);
    rect(-2.4, -0.75, 2.4, 0.75, 0.03); rect(-2.4, GARDEN_ROW2 - 0.75, 2.4, GARDEN_ROW2 + 0.75, 0.03); rect(3.3, -3.15, 4.5, -2.1);
  }
  for (const pl of plots) {
    if (pl.kind === 'lineup' || pl.kind === 'none' || pl.kind === 'land' || (GAME_MODE && pl.kind === 'sale') || !pl.group) continue;
    const frame = pl.frame || pl.group; frame.updateWorldMatrix(true, false);
    const PP = pl.kind === 'coop' ? penOf(pl).pen : null;      // (its own pen: bigger with its look, release 4)
    const lo = PP ? new THREE.Vector3(PP.min[0] - 0.01, 0, PP.min[2] - 0.01) : new THREE.Vector3(-1.56, 0, -1.3);
    const hi = PP ? new THREE.Vector3(PP.max[0] + 0.01, 0, PP.max[2] + 0.05) : new THREE.Vector3(1.82, 0, 1.68);
    if (pl.apple) { const R = pl.apple.S.strip; lo.x = Math.min(lo.x, R[0]); hi.x = Math.max(hi.x, R[2]); }      // (the Glutton's apple tree's corner)
    wb.makeEmpty(); for (const x of [lo.x, hi.x]) for (const z of [lo.z, hi.z]) wb.expandByPoint(frame.localToWorld(new THREE.Vector3(x, 0, z)));
    // the plot and a margin round it (a fox's brush sweeps wide as he turns), but where a path runs through the margin, only
    // the plot itself: the paths between plots and to their gates stay open (plots corner to corner could shut them in)
    const g = pl.kind === 'coop' ? 0.4 : GROW, m = inv.copy(frame.matrixWorld).invert(), v = new THREE.Vector3();
    nav.mark(wb.min.x - g, wb.min.z - g, wb.max.x + g, wb.max.z + g, (x, z) => {
      v.set(x, 0, z).applyMatrix4(m);
      if (v.x < lo.x - g || v.x > hi.x + g || v.z < lo.z - g || v.z > hi.z + g) return false;
      if (v.x > lo.x - 0.1 && v.x < hi.x + 0.1 && v.z > lo.z - 0.1 && v.z < hi.z + 0.1) return true;
      return !nearLine(V.paths, x, z, V.pathHalf + 0.05);
    });
  }
  nav.circle(FOX_DEN[0] - Math.sin(FOX_DEN[2]) * 0.08, FOX_DEN[1] - Math.cos(FOX_DEN[2]) * 0.08, 0.68 + GROW);
  const KA = kennelNav();
  if (KA) {                                          // Biscuit's kennel and his bowls
    const th = KA[2] - Math.PI / 2, m = new THREE.Matrix4().makeRotationY(th).setPosition(KA[0], 0, KA[1]);
    const lo = new THREE.Vector3(KENNEL.x0 - 0.1, 0, -KENNEL.half - 0.1), hi = new THREE.Vector3(KENNEL.x1 + 0.06, 0, KENNEL.half + 0.1);
    wb.makeEmpty(); for (const x of [lo.x, hi.x]) for (const z of [lo.z, hi.z]) wb.expandByPoint(new THREE.Vector3(x, 0, z).applyMatrix4(m));
    nav.box(inv.copy(m).invert(), lo, hi, GROW, wb);
    for (const b of [KENNEL.food, KENNEL.water]) { const w = new THREE.Vector3(b[0], 0, b[1]).applyMatrix4(m); nav.circle(w.x, w.z, KENNEL.r + GROW); }
  }
  const P = V.pond, pu = new THREE.Vector2(P.axisU[0], P.axisU[2]), pv = new THREE.Vector2(P.axisV[0], P.axisV[2]), lu = pu.length() + 0.35, lv = pv.length() + 0.35;
  pu.normalize(); pv.normalize();
  nav.mark(P.center[0] - 6, P.center[2] - 6, P.center[0] + 6, P.center[2] + 6, (x, z) => { const dx = x - P.center[0], dz = z - P.center[2]; return ((dx * pu.x + dz * pu.y) / lu) ** 2 + ((dx * pv.x + dz * pv.y) / lv) ** 2 <= 1; });
  for (const st of V.streams) {
    const sx = st.map(p => p[0]), sz = st.map(p => p[2]), r = V.streamHalf + GROW;
    nav.mark(Math.min(...sx) - r, Math.min(...sz) - r, Math.max(...sx) + r, Math.max(...sz) + r, (x, z) => nearLine([st], x, z, r) && !nearLine(V.paths, x, z, V.pathHalf * 0.9));
  }
  // the game: the wild meadow's fence (the farmer keeps to your land and the lanes), and its edge with the woods round the
  // farm closed too (no way round into it from outside)
  if (GAME_MODE && FIELDS && game.data && !wild) for (const pts of [...fenceLines(), ...fenceLines('edge')]) for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1;
    nav.mark(Math.min(ax, bx) - 0.3, Math.min(az, bz) - 0.3, Math.max(ax, bx) + 0.3, Math.max(az, bz) + 0.3, (x, z) => { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)); return Math.hypot(x - ax - dx * t, z - az - dz * t) < 0.2; });
  }
  // the footbridges: rails and all are in the way, but a crossing links their two ends, walked straight along the middle
  if (parts.bridge) {
    box.setFromObject(parts.bridge);
    for (const p of V.props) if (p.model === 'bridge') {
      const m = place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1); wb.copy(box).applyMatrix4(m);
      nav.box(inv.copy(m).invert(), box.min, box.max, 0.05, wb);
      const a = new THREE.Vector3(box.min.x - 0.32, 0, 0).applyMatrix4(m), b = new THREE.Vector3(box.max.x + 0.32, 0, 0).applyMatrix4(m);
      const fa = nav.freeAt(a.x, a.z), fb = nav.freeAt(b.x, b.z);
      if (fa && fb) nav.link(a.x, a.z, b.x, b.z); else console.warn('bridge end not free', p.pos, fa, fb);
    }
  }
  return nav;
}
// the deck of the footbridges, arched: its height along the bridge, measured from the model (straight down at its middle)
let BRIDGES = null;
function bridgeDecks() {
  if (BRIDGES || !parts.bridge) return BRIDGES || [];
  parts.bridge.updateMatrixWorld(true);                  // (measured on the model as it is, however early this is first asked)
  const box = new THREE.Box3().setFromObject(parts.bridge), rc = new THREE.Raycaster(), prof = [], N = 24;
  const meshes = meshesOf(parts.bridge);
  for (let k = 0; k <= N; k++) {                          // (the highest of a few rays across the deck: one between two planks finds no deck)
    const x = box.min.x + (box.max.x - box.min.x) * k / N; let y = 0;
    for (const dz of [-0.16, -0.08, 0, 0.08, 0.16]) for (const dx of [-0.015, 0, 0.015]) {
      rc.set(new THREE.Vector3(x + dx, 3, dz), new THREE.Vector3(0, -1, 0));
      const hit = rc.intersectObjects(meshes, false)[0]; if (hit) y = Math.max(y, hit.point.y);
    }
    prof.push(y);
  }
  BRIDGES = V.props.filter(p => p.model === 'bridge').map(p => {
    const m = place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1);
    return { inv: m.clone().invert(), s: p.s || 1, x0: box.min.x, x1: box.max.x, half: box.max.z, prof, pos: p.pos };
  });
  return BRIDGES;
}
const deckV = new THREE.Vector3();
// on a footbridge or stepping on or off it (tests)
function onBridge(x, z) {
  if (onJetty(x, z)) return true;                          // (the river's jetty: walked onto from its lane, 27 Nov 2026)
  for (const B of bridgeDecks()) { deckV.set(x, 0, z).applyMatrix4(B.inv); if (deckV.x > B.x0 - 0.45 && deckV.x < B.x1 + 0.45 && Math.abs(deckV.z) < B.half + 0.1) return true; }
  return false;
}
function groundY(x, z) {
  const D = DOCK || null;
  if (D && Math.abs(x - D.mid[0]) < 2 && Math.abs(z - D.mid[1]) < 2) { deckV.set(x, 0, z).applyMatrix4(D.inv); if (deckV.x > D.box.min.x - 0.02 && deckV.x < D.box.max.x + 0.02 && deckV.z > D.box.min.z - 0.02 && deckV.z < D.box.max.z + 0.02) return D.deck; }
  if (RIVER && onJetty(x, z, -0.02)) return RIVER.deck;      // (the river's jetty: its boards)
  for (const B of bridgeDecks()) {
    if (Math.abs(x - B.pos[0]) > 1.5 || Math.abs(z - B.pos[2]) > 1.5) continue;
    deckV.set(x, 0, z).applyMatrix4(B.inv);
    if (deckV.x < B.x0 || deckV.x > B.x1 || Math.abs(deckV.z) > B.half) continue;
    const u = (deckV.x - B.x0) / (B.x1 - B.x0) * (B.prof.length - 1), i = Math.min(B.prof.length - 2, Math.floor(u)), t = u - i;
    return (B.prof[i] * (1 - t) + B.prof[i + 1] * t) * B.s;
  }
  return 0;
}
// ------------------------------------------------------------------ the farmer (farmer.js, farmlife.js): Arthur by default, Rosie with
// ?farmer=f (in the game, the player's own choice and name). The farmhouse door: in front of the porch, facing out over
// the farm. ?farmer starts the view on the farmer.
let FARMER_LOOK = GAME_MODE ? (game.data ? game.data.farmer.look : 'm') : params.get('farmer') === 'f' ? 'f' : 'm';
const farmerName = () => GAME_MODE ? game.farmerName() : tr(LANG, 'name.' + FARMER_LOOK);
let farmLife = null, DOOR = null;
function farmDoor() {
  if (DOOR) return DOOR;
  const fh = V.props.find(p => p.model === 'farmhouse'), c = fh ? fh.pos : V.house, h = (fh ? fh.deg : 45) * DEG;
  const out = [Math.sin(h), Math.cos(h)], nav = navGrid();
  let at = null;
  for (let d = 1.3; d < 3 && !at; d += 0.1) { const x = c[0] + out[0] * d, z = c[2] + out[1] * d; if (nav.freeAt(x, z)) at = [x, z]; }
  return (DOOR = [...(at || [c[0] + out[0] * 2, c[2] + out[1] * 2]), h]);
}
// the farmer keeps to the paths: walking a path costs 1, the grass 3.2 (the village grid's own costs)
function pathCosts(nav) {
  if (nav.cost) return;
  nav.costs(3.2);
  for (const l of V.paths) for (let i = 1; i < l.length; i++) nav.costLine(l[i - 1][0], l[i - 1][2], l[i][0], l[i][2], V.pathHalf * 0.85, 1);
}
function buildFarmer() {
  if (params.get('lineup') || POSTER || INTRO) return;
  const nav = navGrid(); pathCosts(nav);
  const door = farmDoor(), kh = KENNEL_AT[2], kd = nav.nearestIn(farmReach(), KENNEL_AT[0] + Math.sin(kh) * 1.7, KENNEL_AT[1] + Math.cos(kh) * 1.7, 0.8);
  // on the bank, a step back from where the geese go in and out, facing the water
  const R = farmReach(), pondSpots = geeseFlock ? geeseFlock.ways.filter((w, i) => i % 3 === 1).map(w => { const p = geeseFlock.at(w.t, 1.48), e = geeseFlock.at(w.t, 1.0); return [p[0], p[1], Math.atan2(e[0] - p[0], e[1] - p[1])]; }).filter(p => nav.freeAt(p[0], p[1]) && R[nav.iz(p[1]) * nav.nx + nav.ix(p[0])]) : [];
  const pond = () => pondSpots;
  const spots = () => {                                   // in front of each coop's fence (beside where Biscuit sits), the farm's corners
    const S = farmSpots(), coops = [];
    for (const p of plots) if (p.kind === 'coop' && p.frame) { const f = coopFront(p, -0.55); if (f) coops.push(f); }
    if (!decorSpots) decorSpots = decorList.filter(d => d.model !== 'duckhouse').map(d => { const c = new THREE.Vector3(); d.box.getCenter(c); c.applyMatrix4(d.m); return nav.nearestIn(farmReach(), c.x + 1.4, c.z + 1.4, 2.5); }).filter(Boolean);
    return { coops, farm: [...S.farm, ...decorSpots] };          // (the farmer stops by the decorations too)
  };
  farmLife = new FarmLife(scene, { ownBubble: true, onScreen: (x, z, m = 0) => { if (inside.open || (replay && replay.on) || SHOWDAY) return true; const v = new THREE.Vector3(x, 0.9, z).project(camera), mx = m / (view.size * (canvas.clientWidth / Math.max(1, canvas.clientHeight))), my = m / view.size; return Math.abs(v.x) < 1 + mx && Math.abs(v.y) < 1 + my * 1.6; }, look: FARMER_LOOK, name: farmerName(), nav, door, groundY, spots, pond, grade: nightGrade, lang: LANG, onBridge, greet: greetFarmer, geeseFence, greetGeese,
    kennel: kd && (HAS_DOG || (GAME_MODE && farmDog)) ? [kd[0], kd[1]] : null, dog: () => farmDog, visit: () => nightVisit, dogName: () => dogName,
    others: () => [...(geeseFlock ? geeseFlock.geese : []), ...(duckFlock ? duckFlock.ducks.filter(d => d.wet < 0.3) : []), ...(farmDog && farmDog.group.visible ? [farmDog.dog] : []),
      ...(VISIT.f && VISIT.f.root.visible && VISIT.phase ? [{ pos: VISIT.f.pos, root: VISIT.f.root, R: 0.5, noPush: true }] : [])],      // (a visitor: he goes round her)
    toCamera: (x, z) => Math.atan2(camera.position.x - x, camera.position.z - z), inView: (x, z) => inView(x, z, 2.2) }, rng(71));
  farmLife.f.ownShadow();                      // (his own shadow, following him: the farm's are kept, drawn only now and then)
}

// ------------------------------------------------------------------ the farmer in a pen: a cuddle, or filling the feeder
// Tap a hen by day: "♥ Cuddle" and "Fill the feeder" (the game's own words). The farmer comes to the pen, in through its open
// gate (round the water dish), and either crouches for her (she hurries over and settles in front of him; he strokes her,
// "There, there…", hearts float up) or tips the pail into the feeder and scatters corn ("Dinner time!"), the hens rushing
// over to peck it up grain by grain; then out by the gate again. The other birds keep out of his way. (In the game the
// effect is the game's; this is only the show.) Everything here is in the pen's own frame (plot.frame).
const HEN_TEXT = register('hentext', { cuddle: ['♥ Cuddle', '♥ Faire un câlin'], fill: ['Fill the feeder', 'Remplir la mangeoire'],
  coming: ['{farmer} is on the way…', '{farmer} arrive…'] });
const henT = k => tr(LANG, 'hentext.' + k).replace('{farmer}', farmerName());
const henEls = { box: document.getElementById('henbtns'), cuddle: document.getElementById('cuddlebtn'), fill: document.getElementById('feedbtn') };
let henBird = null, henBtnLeft = 0;
const FEEDER_LOW = 0.04, FEEDER_FULL = 0.065;
// a spot in the yard a grain can land on: inside the fence, off the feeder, the water and the hay
function yardFree(x, z, plot) {
  const P = penOf(plot), Y = P.yard;
  if (x < Y.min[0] + 0.06 || x > Y.max[0] - 0.06 || z < Y.min[2] + 0.06 || z > Y.max[2] - 0.06) return false;
  for (const o of P.obstacles) if (Math.hypot(x - o[0], z - o[2]) < o[3] + 0.03) return false;
  return true;
}
// the call ducks' pen (callpen.js; Audrey, 30 Oct: "Finish the ducks properly"): where the farmer goes in it, on dry land
// round their pond only, clear of the feeder, the water dish and the rest (as big as he is), every straight walk between
// his spots on dry land too: just inside the gate, a step on, where he pours the feed (round the feeder, at his reach R),
// where he throws the corn from and where it lands (on the dry yard), where he crouches for a cuddle (and she settles in
// front of him, or beside his hand for her worms); of each, the one facing the player most (off, H: penSpec's)
function duckPenSpots(C, gx, gz, FD, off, H, R, side) {
  const Y = C.o.yard, P = C.P, m = Math.min(P.a, P.b), obs = C.o.obstacles || [], blk = (C.o.block || []).filter(o => C.pondS(o[0], o[1]) > 1.05);
  const room = (q, r) => q[0] > Y.min[0] + r * 0.6 && q[0] < Y.max[0] - r * 0.6 && q[1] > Y.min[2] + r * 0.6 && q[1] < Y.max[2] + 0.08 && C.pondS(q[0], q[1]) > 1 + (r + 0.05) / m && !C.underPlank(q[0], q[1], r)
    && !obs.some(o => Math.hypot(q[0] - o[0], q[1] - o[2]) < o[3] + r) && !blk.some(o => Math.hypot(q[0] - o[0], q[1] - o[1]) < o[2] + r * 0.6);
  const way = (a, b) => { for (let k = 0; k <= 16; k++) { const u = k / 16, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u; if (C.pondS(x, z) < 1 + 0.25 / m || C.underPlank(x, z, 0.2) || obs.some(o => Math.hypot(x - o[0], z - o[2]) < o[3] + 0.1)) return false; } return true; };
  const first = (list, r, from) => list.find(q => room(q, r) && (!from || way(from, q))) || null;
  const IN = first([[gx + 0.15, gz - 0.24], [gx - 0.15, gz - 0.24], [gx, gz - 0.3], [gx, gz - 0.2]], 0.2) || [gx, gz - 0.24];
  const S = first([[gx + 0.47, gz - 0.42], [gx - 0.42, gz - 0.42], [gx + 0.1, gz - 0.55], [gx - 0.1, gz - 0.5], [gx + 0.25, gz - 0.42], [gx - 0.25, gz - 0.42], [gx, gz - 0.42]], 0.28, IN) || IN;
  const grid = [];
  for (let x = Y.min[0]; x <= Y.max[0] + 1e-6; x += 0.08) for (let z = Y.min[2]; z <= Y.max[2] + 0.05; z += 0.08) { const q = [x, z]; if (room(q, 0.28) && way(S, q)) grid.push(q); }
  if (!grid.length) grid.push(S);
  const dirs = Array.from({ length: 16 }, (_, k) => [Math.sin(k / 16 * Math.PI * 2), Math.cos(k / 16 * Math.PI * 2)]);
  let FS = null, fb = 9;
  for (let d = 0; d < 360; d += 10) { const a = d * DEG, q = [FD[0] - R * Math.sin(a), FD[1] - R * Math.cos(a)]; if (!room(q, 0.24) || !way(S, q)) continue; const o = off(H(q, FD) - side); if (o < fb) { fb = o; FS = q; } }
  if (!FS) FS = grid.reduce((a, q) => Math.abs(Math.hypot(q[0] - FD[0], q[1] - FD[1]) - R) < Math.abs(Math.hypot(a[0] - FD[0], a[1] - FD[1]) - R) ? q : a);
  // the corn: thrown 0.6 m ahead, where most of a handful lands on the dry yard
  const dryAt = q => { let n = 0; for (let k = 0; k < 9; k++) { const a = k * 2.4, r = k ? 0.12 + 0.3 * ((k % 3) / 2) : 0; if (C.free(q[0] + Math.sin(a) * r, q[1] + Math.cos(a) * r, 0.02)) n++; } return n / 9; };
  let thr = null;
  for (const b of grid) for (const [dx, dz] of dirs) { const sc = [b[0] + dx * 0.6, b[1] + dz * 0.6], dry = dryAt(sc); if (dry < 0.55) continue; const sco = off(H(b, sc)) + (1 - dry) * 2; if (!thr || sco < thr.s) thr = { s: sco, B: b, SC: sc }; }
  if (!thr) thr = { B: S, SC: [S[0], S[1] - 0.6] };
  // the cuddle: she settles 0.44 m in front of him; for her worms, beside his hand (callDuck, penSpec's wside)
  let cud = null;
  for (const b of grid) for (const [dx, dz] of dirs) {
    const at = [b[0] + dx * 0.44, b[1] + dz * 0.44]; if (!C.free(at[0], at[1], 0.1)) continue;
    const hand = [1, -1].filter(sd => C.free(b[0] + dx * 0.27 - sd * dz * 0.3, b[1] + dz * 0.27 + sd * dx * 0.3, 0.09)).length;
    const sco = off(H(b, at)) + (hand ? 0 : 0.6); if (!cud || sco < cud.s) cud = { s: sco, CB: b, ahead: [b[0] + dx * 0.9, b[1] + dz * 0.9] };
  }
  if (!cud) cud = { CB: S, ahead: [S[0], S[1] - 0.9] };
  return { IN, S, CLEAR: thr.B, FS, B: thr.B, SC: thr.SC, CB: cud.CB, ahead: cud.ahead };
}
// the peacock stroked (31 Oct, Audrey: "the farmer doesn't touch the peacock"): half crouched in 'petTall', the farmer's
// right hand is PEA_HAND ahead of him and to his right (m, the middle of its stroke); it strokes the peacock's back about
// PEA_BACK from where he stands (behind: the middle of his back, 48 cm up, his neck in front, his train behind)
const PEA_HAND = [0.43, 0.26], PEA_BACK = -0.1;
function penSpec(plot, spotsOnly = false) {      // (spotsOnly: just where he goes in it, the way to it from the farm not needed: farmerLanes)
  const f = plot.frame; f.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(f.matrixWorld).invert(), v = new THREE.Vector3();
  const W = (x, z) => { v.set(x, 0, z).applyMatrix4(f.matrixWorld); return [v.x, v.z]; };
  const H = (a, b) => { const A = W(a[0], a[1]), B = W(b[0], b[1]); return Math.atan2(B[0] - A[0], B[1] - A[1]); };
  const PEN = penOf(plot), gx = PEN.gate[0], gz = PEN.pen.max[2], o = W(gx, gz + 0.6), out = spotsOnly ? o : navGrid().nearestIn(farmReach(), o[0], o[1], 0.6);
  if (!out) return null;
  // (pen frame) just inside the gate, a step on (clear of the water dish), beside the feeder; then where he stands at the
  // back of the yard and where the corn goes (or where the hen settles), of three ways round the one that faces the player.
  // The pail hangs from his left hand, ahead of him and to his left (POUR, SCATTER: where it is then, in his own frame,
  // measured from the rig): he stands so that tipped it's just over the feeder's tray, clear of its tube and hat (Audrey:
  // "There is clipping with the farmer seed bucket"), and scatters the corn and walks with it clear of the feeder too
  const FD = [PEN.feeder[0], PEN.feeder[2]], POUR = [0.38, 0.27], over = 0.31, pr = Math.hypot(POUR[0], POUR[1]), side = Math.atan2(POUR[0], POUR[1]);
  // (the Snug pen's spots; in a pen of another look, release 4: the same spots or the same fitted into its yard, whichever
  // are clear of what's in it, and the way in by its own gate)
  const own = PEN !== PEN0, Y0 = PEN0.yard, Yp = PEN.yard, fit = (v, a0, a1, b0, b1) => b0 + (v - a0) / (a1 - a0) * (b1 - b0);
  const fitS = q => [fit(q[0], Y0.min[0], Y0.max[0], Yp.min[0], Yp.max[0]), fit(q[1], Y0.min[2], Y0.max[2], Yp.min[2], Yp.max[2])];
  const clearOf = (q, r) => q[0] > Yp.min[0] + 0.12 && q[0] < Yp.max[0] - 0.12 && q[1] > Yp.min[2] - 0.05 && q[1] < Yp.max[2] - 0.08 && !PEN.obstacles.some(o => Math.hypot(q[0] - o[0], q[1] - o[2]) < o[3] + r) && !(plot.block || []).some(o => Math.hypot(q[0] - o[0], q[1] - o[1]) < o[2] + r);
  const pairs = list => { if (!own) return list; const out = []; for (const m of [q => q, fitS]) for (const [a, b] of list) { const A = m(a), Bq = m(b); if (clearOf(A, 0.28) && clearOf(Bq, 0.12)) out.push([A, Bq]); } return out.length ? out : list.map(([a, b]) => [fitS(a), fitS(b)]); };
  const firstClear = (list, r) => list.find(q => clearOf(q, r)) || list[0];
  let IN = own ? firstClear([[gx + 0.15, gz - 0.24], [gx - 0.15, gz - 0.24], [gx, gz - 0.3]], 0.2) : [gx + 0.15, 2.26];
  let S = own ? firstClear([[gx + 0.47, gz - 0.42], [gx - 0.42, gz - 0.42], [gx + 0.1, gz - 0.6], [gx, gz - 0.8]], 0.3) : [gx + 0.47, 2.08];
  let CLEAR = own ? firstClear([[0.45, 1.5], fitS([0.45, 1.5]), fitS([0.0, 1.5])], 0.3) : [0.45, 1.5];
  const c = W(0.4, 1.3), camH = Math.atan2(camera.position.x - c[0], camera.position.z - c[1]), off = h => Math.abs(Math.atan2(Math.sin(h - camH), Math.cos(h - camH)));
  const best = list => list.reduce((a, b) => off(H(a[0], a[1])) <= off(H(b[0], b[1])) ? a : b);
  let [B, SC] = best(pairs([[[0.66, 0.98], [0.22, 1.6]], [[0.2, 0.95], [0.8, 1.55]], [[0.55, 0.95], [0.55, 1.75]]]));
  let [CB, ahead] = best(pairs([[[0.78, 1.05], [0.47, 1.36]], [[0.25, 1.0], [0.56, 1.31]], [[0.55, 1.0], [0.55, 1.44]]]));
  const DK = plot.callPen, dk = DK ? duckPenSpots(DK, gx, gz, [PEN.feeder[0], PEN.feeder[2]], off, H, pr + over, side) : null;      // (the call ducks' pen: dry land round their pond)
  if (dk) ({ IN, S, CLEAR, B, SC, CB, ahead } = dk);
  // where he pours from: round the feeder, in the yard and clear of what's in it, the one where he faces the player most
  const Y = PEN.yard, pours = dk ? [] : [131, 15, 60, 95].map(d => { const a = d * DEG; return [FD[0] - (pr + over) * Math.sin(a), FD[1] - (pr + over) * Math.cos(a)]; })
    .filter(([x, z]) => x > Y.min[0] + 0.2 && x < Y.max[0] - 0.2 && z > Y.min[2] + 0.12 && z < Y.max[2] - 0.15 && !PEN.obstacles.some(o => o !== PEN.obstacles.find(q => q[0] === FD[0] && q[2] === FD[1]) && Math.hypot(x - o[0], z - o[2]) < o[3] + 0.18));
  if (!pours.length && !dk) pours.push(...[131, 15, 60, 95, 180, 240, 300].map(d => { const a = d * DEG; return [FD[0] - (pr + over) * Math.sin(a), FD[1] - (pr + over) * Math.cos(a)]; }).filter(([x, z]) => clearOf([x, z], 0.15)).slice(0, 1), [FD[0] - (pr + over) * Math.sin(131 * DEG), FD[1] - (pr + over) * Math.cos(131 * DEG)]);      // (a small pen: wherever's clearest)
  const FS = dk ? dk.FS : pours.reduce((a, b) => off(H(a, FD) - side) <= off(H(b, FD) - side) ? a : b);
  // the hen settles a little in front of him and to his right, under his stroking hand
  const fl = Math.hypot(ahead[0] - CB[0], ahead[1] - CB[1]), fx = (ahead[0] - CB[0]) / fl, fz = (ahead[1] - CB[1]) / fl;
  const spot = [CB[0] + fx * 0.44 - fz * 0.04, CB[1] + fz * 0.44 + fx * 0.04];      // (clear of his knees as he crouches)
  // (for worms: beside his hand held out to his right (or his left, if that's where there's room), side on to him, her beak
  // to his palm, so you see her peck them up and drop them in; the cuddle's spot if neither is clear)
  const wside = s => ({ hand: s > 0 ? 'R' : 'L', at: [CB[0] + fx * 0.27 - s * fz * 0.3, CB[1] + fz * 0.27 + s * fx * 0.3], palm: [CB[0] + fx * 0.36 - s * fz * 0.17, CB[1] + fz * 0.36 + s * fx * 0.17] });      // (her a little behind his hand, so it's in front of her beak from where you look)
  const roomFor = q => DK ? DK.free(q[0], q[1], 0.09) : q[0] > Yp.min[0] + 0.1 && q[0] < Yp.max[0] - 0.1 && q[1] > Yp.min[2] - 0.05 && q[1] < Yp.max[2] - 0.08 && !PEN.obstacles.some(o => Math.hypot(q[0] - o[0], q[1] - o[2]) < o[3] + 0.1) && !base.some(o => Math.hypot(q[0] - o[0], q[1] - o[1]) < o[2] + 0.1);
  const base = plot.block0 || plot.block || [];      // (its own, never a visit's: 1 Nov, a visit asked for while the farmer was still in the pen kept the last one's spots blocked, a peahen couldn't get to him)
  // a call duck called over (callpen.js comeTo): to his side for her worms (the side she can get to round the pond), else in front of him
  const callDuck = (b, worms) => {
    if (!plot.farmer || !b || b.inHouse || b.broody || b.leaving || !b.root.visible) return null;
    const sides = worms ? [wside(1), wside(-1)].filter(o => roomFor(o.at)) : [];
    const w = sides.find(o => b.wet > 0.3 || DK.landWay([b.pos.x, b.pos.z], o.at)) || sides[0] || null, at = w ? w.at : spot;
    const face = w ? Math.atan2(w.palm[0] - at[0], w.palm[1] - at[1]) : Math.atan2(CB[0] - at[0], CB[1] - at[1]);
    plot.farmer.hen = b; P.henAt = { side: !!w, hand: w ? w.hand : 'R', at, sides: [wside(1), wside(-1)].map(o => o.at.map(v => +v.toFixed(2))), room: sides.length };
    plot.duckCall = { at, face, worms: !!worms };      // (where she was called to: the tests)
    if (!DK.comeTo(b, at, face)) return null;
    return () => !b.cuddle || (b.cuddle.ready && Math.hypot(b.pos.x - at[0], b.pos.z - at[1]) < 0.16);      // (there in front of him: only then is she picked up)
  };
  const P = {
    plot, out, waitMax: DK ? 30 : 20,      // (a call duck may be out on the pond, round the far side: longer to come)
    in: [W(gx, gz + 0.12), W(IN[0], IN[1]), W(S[0], S[1])], back: [W(S[0], S[1]), W(IN[0], IN[1]), W(gx, gz + 0.12), out],
    toGate: H([gx, gz + 0.6], [gx, gz]), feederAt: W(FS[0], FS[1]), toFeeder: H(FS, FD) - side, clear: W(CLEAR[0], CLEAR[1]),
    throwAt: W(B[0], B[1]), toCorn: H(B, SC), crouchAt: W(CB[0], CB[1]), toHen: H(CB, ahead),
    enter() { plot.fb = [S[0], S[1], 0.42]; plot.pb = [S[0], S[1], 0]; plot.block = [...base, plot.fb, plot.pb]; plot.farmer = { x: S[0], z: S[1], hen: null }; },      // (the hens keep clear of him: no one through his legs)
    // where he is (and his pail, when he has it: the hens keep out of it too)
    at(pos, pail) {
      if (!plot.farmer) return;
      v.copy(pos).applyMatrix4(inv); const F = plot.farmer, mx = v.x - F.x, mz = v.z - F.z; F.mv = Math.hypot(mx, mz) > 0.004; if (F.mv) F.dir = Math.atan2(mx, mz); F.x = plot.fb[0] = v.x; F.z = plot.fb[1] = v.z;      // (and which way he's going)
      if (pail) { v.copy(pail).applyMatrix4(inv); plot.farmer.px = plot.pb[0] = v.x; plot.farmer.pz = plot.pb[1] = v.z; plot.pb[2] = 0.2; }
      else { plot.farmer.px = undefined; plot.pb[2] = 0; }
      if (DK) for (const d of DK.all()) DK.keepFromFarmer(d);      // (the call ducks out of his way as he steps, not a moment after)
    },
    all() { return !!plot.hugAll; }, round() { const F = plot.farmer; return F ? (plot.roundAt || []).slice(0, 5).map(q => H([F.x, F.z], q)) : []; },      // ("Cuddle everyone here": the ways he turns to stroke each of those gathered round him)
    leave() { plot.hugAll = false; plot.roundAt = null; for (const o of plot.birds) if (o.act && o.act.type === 'rest' && o.wait > 1.5 && !o.asleep) o.wait = o.act.left = 0.6 + Math.random(); plot.block = base; plot.farmer = null; plot.fb = null; plot.pb = null; for (const b of plot.birds) b.called = false; if (DK) for (const d of DK.ducks) d.called = false; P.wormsDone(); },
    reserve(b) { if (b) b.called = true; },                  // (sent for: she doesn't go off to lay meanwhile)
    // the hens and the rooster, where he must mind them (world)
    hens() { return [...plot.birds.filter(b => b.root.visible && !(b.laying && b.laying.inside)), ...(DK ? DK.all().filter(d => DK.solid(d)) : [])].map(b => ({ pos: b.root.getWorldPosition(new THREE.Vector3()), R: b.isGoose ? 0.22 : 0.32, noPush: true })); },
    fill(u) { if (plot.feedMesh) plot.feedMesh.position.y = FEEDER_LOW + (FEEDER_FULL - FEEDER_LOW) * Math.max(0, Math.min(1, u)); },
    scatter(hand, n, kind) {      // (kind: a treat from the garden, else corn)
      const C = plot.corn || (plot.corn = new Corn(plot.frame, (x, z) => plot.callPen ? plot.callPen.free(x, z, 0.02) : yardFree(x, z, plot), rng(77 + plots.indexOf(plot)), nightGrade));      // (the call ducks': on the dry yard, not in their pond)
      const first = !C.left, F = plot.farmer;
      C.handful(v.copy(hand).applyMatrix4(inv), SC[0], SC[1], 0.42, n, F ? [F.x, F.z, 0.55] : null, kind);
      if (first) for (const b of plot.birds) if (!b.busy() && !b.cuddle) b.feedIn = b.pers === 'glutton' ? 0.45 : 0.6 + b.r() * 0.9;      // corn! off they go
      if (first && DK) DK.cornOut();
    },
    callHen(b, worms, near) {
      if (b && b.isGoose) return callDuck(b, worms);
      if (!plot.farmer || !b || b.busy()) return null;
      if (b.train && !near) {      // (the peacock, no way for the farmer to get to him: he flutters over to the farmer, landing beside him side on, his train clear)
        const F = [plot.farmer.x, plot.farmer.z], p0 = b.root.position, [HF, HR] = PEA_HAND; let best = null;
        for (let k = 0; k < 24; k++) for (const d of [0]) {      // (landing where the farmer's hand, crouched, rests on his back: HF ahead, HR to his right)
          const hh = k / 24 * 2 * Math.PI, q = [F[0] + HF * Math.sin(hh) - HR * Math.cos(hh), F[1] + HF * Math.cos(hh) + HR * Math.sin(hh)], a = Math.atan2(q[0] - F[0], q[1] - F[1]);
          const Yd = PEN.yard; if (q[0] < Yd.min[0] + 0.3 || q[0] > Yd.max[0] - 0.3 || q[1] < Yd.min[2] + 0.3 || q[1] > Yd.max[2] - 0.3 || PEN.obstacles.some(o => Math.hypot(q[0] - o[0], q[1] - o[2]) < o[3] + 0.15)) continue;
          for (const y of [a + Math.PI / 2, a - Math.PI / 2]) if (b.trainClear(q[0], q[1], y, true, y, false)) {      /* (by him, he's there now: off his ways' spots no matter) */ const L = Math.hypot(q[0] - p0.x, q[1] - p0.z); if (!best || L < best.L) best = { q, y, L, hh }; }
        }
        if (!best) return null;
        plot.farmer.hen = b; plot.block = [...plot.block, [best.q[0], best.q[1], 0.22, b]]; P.henAt = { side: false, hand: 'R', at: best.q, sides: [], room: 0, flew: true, h: H(F, [F[0] + Math.sin(best.hh), F[1] + Math.cos(best.hh)]) };
        if (!b.comeForCuddle(best.q, best.y)) return null;
        b.route = null; b.flyTo(best.q[0], best.q[1], best.y); b.then = { type: 'cuddle', left: 60 };      // (and settles there for it once down)
        return () => !b.cuddle || b.cuddle.ready;
      }
      if (near && b.train) {      // (the peacock, the farmer come over to him: he stays where he is, as he is)
        if (b.busy()) return null;      // (fluttering over somewhere just then, say: the farmer asks again in a moment)
        const at = [b.root.position.x, b.root.position.z], F = [plot.farmer.x, plot.farmer.z], mid = [(at[0] + F[0]) / 2, (at[1] + F[1]) / 2];
        plot.farmer.hen = b; plot.block = [...plot.block, [at[0], at[1], 0.22, b], [mid[0], mid[1], 0.32, b]]; P.henAt = { side: false, hand: 'R', at, sides: [], room: 0, near: true, h: near.face };
        for (const o of plot.birds) if (o !== b && o.root.visible && !o.busy() && Math.hypot(o.root.position.x - mid[0], o.root.position.z - mid[1]) < 0.75) {      // (nobody between them: off out of their way, straight out if need be)
          const a0 = Math.atan2(o.root.position.x - mid[0], o.root.position.z - mid[1]);
          for (const da of [0, 0.6, -0.6, 1.2, -1.2, 1.8, -1.8, 2.5, -2.5]) {
            const x = mid[0] + Math.sin(a0 + da) * 1.15, z = mid[1] + Math.cos(a0 + da) * 1.15;
            if (!o.free(x, z) || Math.hypot(x - F[0], z - F[1]) < 0.85) continue;
            const r = o.plan([[x, z]]); o.act = null; o.wait = 0; o.then = null; o.eatAt = null; o.route = r.length ? r : [[x, z]]; o.pace = 1.5; o.nextLeg(); o.shooT = 0.9;
            break;
          }
        }
        return b.comeForCuddle(at, b.root.rotation.y) ? () => !b.cuddle || b.cuddle.ready : null;      // (facing as he was: stroked along his side)
      }
      // (a side she can get to from where she is, round him if need be, as comeForCuddle goes: else in front of him)
      const reach = at => { const was = b.cuddle; b.cuddle = { spot: at }; let r = b.plan([at]), ok = r[r.length - 1] === at;
        const ux = at[0] - plot.farmer.x, uz = at[1] - plot.farmer.z, ul = Math.hypot(ux, uz) || 1, sideP = a => { const c = Math.cos(a), s = Math.sin(a); return [plot.farmer.x + (ux * c - uz * s) / ul * 0.66, plot.farmer.z + (ux * s + uz * c) / ul * 0.66]; };
        for (const via of [[sideP(1.15)], [sideP(-1.15)], [sideP(2.4), sideP(1.15)], [sideP(-2.4), sideP(-1.15)]]) { if (ok) break; if (!via.every(q => b.free(q[0], q[1]))) continue; r = b.plan([...via, at]); ok = r[r.length - 1] === at && r.length >= via.length + 1; }
        b.cuddle = was; return ok; };
      const sides = worms ? [wside(1), wside(-1)].filter(o => roomFor(o.at)) : [];
      // (no way on foot to either side: beside him all the same, she flutters over)
      const w = sides.find(o => reach(o.at)) || sides[0] || null, at = w ? w.at : spot, face = w ? Math.atan2(w.palm[0] - at[0], w.palm[1] - at[1]) : Math.atan2(CB[0] - at[0], CB[1] - at[1]);
      if (plot.hugAll && !worms) gatherRound(plot, b, at);      // ("Cuddle everyone here": the others hurry over round him too)
      plot.farmer.hen = b; plot.block = [...plot.block, [at[0], at[1], 0.22, b]]; P.henAt = { side: !!w, hand: w ? w.hand : 'R', at, sides: [wside(1), wside(-1)].map(o => o.at.map(v => +v.toFixed(2))), room: sides.length };      // (which hand he holds out; the tests)
      for (const o of plot.birds) if (o !== b && o.root.visible && !o.busy() && Math.hypot(o.root.position.x - at[0], o.root.position.z - at[1]) < 0.4) o.shooFrom(at[0], at[1]);      // (anyone sitting where she'll be: up and off)
      return b.comeForCuddle(at, face, [plot.farmer.x, plot.farmer.z])
        ? () => !b.cuddle || (b.cuddle.ready && Math.hypot(b.root.position.x - at[0], b.root.position.z - at[1]) < 0.16) : null;      // (there in front of him: only then is she picked up)
    },
    noLift(b) { return !!(b && b.train); },      // (the peacock: stroked where he stands, not picked up)
    // tricks with trust (28 Nov 2026; farmlife.js): Follow me: his way round the yard and back, and her following (behind him: Bird)
    followLoop(hen) {      // (round the open part of the yard, the far side first, away from her; then back to where he started by another way where there is one)
      if (DK || plot.callPen) return null;
      // (28 Nov 2026, Audrey's "Clipping", his boot through the coop's ramp in the film: the way found on a fine grid of the
      // yard clear of what's in it (the ramp, the feeder, the water, the nests' fronts, the toys) by a margin, step by step,
      // then straightened only where the straight line is clear too)
      const Yd = PEN.yard, mine = [plot.fb, plot.pb], M = 0.11, st = 0.09;
      const free = q => q[0] > Yd.min[0] + 0.2 && q[0] < Yd.max[0] - 0.2 && q[1] > Yd.min[2] + 0.05 && q[1] < Yd.max[2] - 0.18
        && !PEN.obstacles.some(o => Math.hypot(q[0] - o[0], q[1] - o[2]) < o[3] + M) && !(plot.block || []).some(o => !mine.includes(o) && Math.hypot(q[0] - o[0], q[1] - o[1]) < o[2] + M);
      const d = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1]);
      const line = (a, c) => { const n = Math.max(1, Math.ceil(d(a, c) / 0.04)); for (let k = 1; k < n; k++) if (!free([a[0] + (c[0] - a[0]) * k / n, a[1] + (c[1] - a[1]) * k / n])) return false; return true; };
      const N = []; for (let x = Yd.min[0] + 0.2; x < Yd.max[0] - 0.2; x += st) for (let z = Yd.min[2] + 0.05; z < Yd.max[2] - 0.18; z += st) if (free([x, z])) N.push([x, z]);
      if (N.length < 6) return null;
      const near = (q, R) => N.map((n, i) => i).filter(i => i !== q && d(N[i], N[q]) < R);
      const nb = N.map((n, i) => near(i, st * 1.5).filter(j => line(N[i], N[j])));
      let s0 = 0; for (let i = 1; i < N.length; i++) if (d(N[i], CB) < d(N[s0], CB)) s0 = i;      // (where he stands, tucked by the feeder: the nearest clear spot to it)
      if (d(N[s0], CB) > 0.45) return null;
      const walk = (from, cost) => { const D = N.map(() => Infinity), pv = N.map(() => -1), done = N.map(() => false); D[from] = 0;
        for (;;) { let u = -1; for (let i = 0; i < N.length; i++) if (!done[i] && D[i] < Infinity && (u < 0 || D[i] < D[u])) u = i; if (u < 0) break; done[u] = true;
          for (const w of nb[u]) { const c = D[u] + d(N[u], N[w]) * cost(w); if (c < D[w]) { D[w] = c; pv[w] = u; } } }
        return { D, pv }; };
      const path = (pv, to) => { const P2 = []; for (let i = to; i >= 0; i = pv[i]) P2.unshift(i); return P2; };
      const A = walk(s0, () => 1);
      const hl = hen && hen.root ? [hen.root.position.x, hen.root.position.z] : null;      // (the birds stand in the pen's own frame)
      const away = i => { const q = N[i]; if (!hl) return d(q, CB); const a = [q[0] - CB[0], q[1] - CB[1]], h = [hl[0] - CB[0], hl[1] - CB[1]], c = (a[0] * h[0] + a[1] * h[1]) / Math.max(1e-6, Math.hypot(...a) * Math.hypot(...h)); return d(q, CB) * (1.5 - 0.5 * c); };
      const R = 1.5;      // (a short walk round, a few metres even in the Deluxe's big garden)
      let p1 = -1; for (let i = 0; i < N.length; i++) if (A.D[i] < Infinity && d(N[i], CB) > 0.5 && d(N[i], CB) < R && (p1 < 0 || away(i) > away(p1))) p1 = i;
      if (p1 < 0) return null;
      // (then a second spot off to the side, as far as can be from the line out, so the way round is a loop, not there and back
      // the same way; each leg found step by step round what's in the yard, then straightened)
      const area = i => Math.abs((N[p1][0] - CB[0]) * (N[i][1] - CB[1]) - (N[p1][1] - CB[1]) * (N[i][0] - CB[0])) / 2;
      let p2 = -1; for (let i = 0; i < N.length; i++) if (A.D[i] < Infinity && d(N[i], CB) < R && (p2 < 0 || area(i) > area(p2))) p2 = i;
      const straight = idx => { const pts = idx.map(i => N[i]), S2 = [pts[0]]; for (let i = 0; i < pts.length - 1;) { let j = i + 1; while (j + 1 < pts.length && line(pts[i], pts[j + 1])) j++; S2.push(pts[j]); i = j; } return S2; };      // (straightened along the way, never across it)
      const legs = [s0, p1, ...(p2 >= 0 && area(p2) > 0.06 ? [p2] : []), s0], out = path(A.pv, p1);
      let simple = straight(out);
      for (let k = 1; k < legs.length - 1; k++) simple = [...simple, ...straight(path(walk(legs[k], () => 1).pv, legs[k + 1])).slice(1)];
      if (simple.length > 1 && d(simple[simple.length - 1], CB) > 0.05) simple.push(CB);
      return simple.map(q => W(q[0], q[1]));
    },
    follow(b, on) { const C = b && b.cuddle; if (!C) return; if (on) { C.home = { spot: C.spot, face: C.face }; C.follow = true; } else if (C.follow) { C.follow = false; if (C.home) { C.spot = C.home.spot; C.face = C.home.face; } } },
    // where the farmer crouches, facing h (world), for his right hand to rest on the peacock's back (his 'petTall' pose: the
    // hand HAND ahead of him and to his right; on the back BACK behind where he stands, a little to the farmer's side)
    handSpot(b, h) {
      if (!b || !b.train || !plot.farmer) return null;
      const p = b.root.position, y = b.root.rotation.y, F = [plot.farmer.x, plot.farmer.z], c = [p.x + Math.sin(y) * PEA_BACK, p.z + Math.cos(y) * PEA_BACK];
      const sd = Math.sign((F[0] - p.x) * Math.cos(y) - (F[1] - p.z) * Math.sin(y)) || 1, t = W(c[0] + Math.cos(y) * 0.025 * sd, c[1] - Math.sin(y) * 0.025 * sd);
      return [t[0] - (PEA_HAND[0] * Math.sin(h) - PEA_HAND[1] * Math.cos(h)), t[1] - (PEA_HAND[0] * Math.cos(h) + PEA_HAND[1] * Math.sin(h))];
    },
    crowded(b) { const F = plot.farmer; return !!F && plot.birds.some(o => o !== b && o.root.visible && !o.asleep && Math.hypot(o.root.position.x - F.x, o.root.position.z - F.z) < 0.62); },      // (one of the others by him: he waits for her to go before he strokes the peacock)
    headingTo(b) { const F = plot.farmer; return P.henAt && P.henAt.h !== undefined ? P.henAt.h : F && b ? H([F.x, F.z], [b.root.position.x, b.root.position.z]) : P.toHen; },      // (the peacock: so that his hand rests on his back)      // (the way from the farmer to her)
    // his way on from where he is to pts[0] (world), round the peacock's train if it lies across it: a spot in the yard to go
    // by first (never through it: it keeps off where he stands, farmerLanes)
    around(pts) {
      const pk = plot.birds.find(b => b.train && b.root.visible && !b.asleep);
      if (!pk || !plot.farmer || !pts.length) return pts;
      const p = pk.root.position, T = [], F = [plot.farmer.x, plot.farmer.z];
      pk.trainEach(p.x, p.z, pk.trainY, (x, z) => { T.push([x, z]); return false; }, pk.root.rotation.y);
      v.set(pts[0][0], 0, pts[0][1]).applyMatrix4(inv); const q = [v.x, v.z];
      const hit = (a, c, obst) => { for (let k = 1; k <= 14; k++) { const s = [a[0] + (c[0] - a[0]) * k / 14, a[1] + (c[1] - a[1]) * k / 14]; if (T.some(t => Math.hypot(s[0] - t[0], s[1] - t[1]) < 0.42) || Math.hypot(s[0] - p.x, s[1] - p.z) < 0.45 || (obst && PEN.obstacles.some(o => Math.hypot(s[0] - o[0], s[1] - o[2]) < o[3] + 0.15))) return true; } return false; };
      if (!hit(F, q, false)) return pts;
      let best = null, bl = Infinity;
      for (let gx = Yp.min[0] + 0.2; gx < Yp.max[0] - 0.15; gx += 0.2) for (let gz = Yp.min[2] + 0.15; gz < Yp.max[2] - 0.1; gz += 0.2) {
        const m = [gx, gz], L = Math.hypot(m[0] - F[0], m[1] - F[1]) + Math.hypot(q[0] - m[0], q[1] - m[1]);
        if (L < bl && !hit(F, m, true) && !hit(m, q, true)) { bl = L; best = m; }
      }
      return best ? [W(best[0], best[1]), ...pts] : pts;
    },
    // the peacock (31 Oct): his train too long for him to come round and settle in front of the farmer, so the farmer goes
    // over to him: beside him best, else in front (never on his train), with room to crouch there in the yard clear of
    // what's in it, by a straight way from his step inside the gate (or by way of his usual crouching spot) round what's in
    // the yard and off the train. He waits there for him meanwhile. { at, face, via } (world), or null: called over as a hen
    nearHim(b) {
      if (!b || !b.train || !b.root.visible || b.busy()) return null;
      const p = b.root.position, y = b.root.rotation.y, train = [], F = plot.farmer ? [plot.farmer.x, plot.farmer.z] : S;
      b.trainEach(p.x, p.z, b.trainY, (x, z) => { train.push([x, z]); return false; }, y);
      let TR = 0.5;      // (how far off the train he crouches: then, if there's nowhere, a little less)
      const room = q => q[0] > Yp.min[0] + 0.2 && q[0] < Yp.max[0] - 0.2 && q[1] > Yp.min[2] + 0.15 && q[1] < Yp.max[2] - 0.2 && !PEN.obstacles.some(o => Math.hypot(q[0] - o[0], q[1] - o[2]) < o[3] + 0.25) && !train.some(s => Math.hypot(q[0] - s[0], q[1] - s[1]) < TR);
      const way = (a, c) => { for (let k = 1; k <= 12; k++) { const q = [a[0] + (c[0] - a[0]) * k / 12, a[1] + (c[1] - a[1]) * k / 12]; if (PEN.obstacles.some(o => Math.hypot(q[0] - o[0], q[1] - o[2]) < o[3] + 0.18) || train.some(s => Math.hypot(q[0] - s[0], q[1] - s[1]) < 0.42) || (k < 12 && Math.hypot(q[0] - p.x, q[1] - p.z) < 0.45)) return false; } return true; };
      const rump = [p.x - Math.sin(y) * 0.3, p.z - Math.cos(y) * 0.3];      // (where his train leaves him: the farmer's knees well clear of it)
      // (crouched in his 'pet' pose, his right hand is HAND ahead of him and to his right: he's put so that it rests on the
      // peacock's back just behind his neck, Audrey: "the farmer doesn't touch the peacock")
      const [HF, HR] = PEA_HAND, back = [p.x + Math.sin(y) * PEA_BACK, p.z + Math.cos(y) * PEA_BACK], turn = Math.atan2(HR, HF);
      // (by his chest, a little in front, best: his head not in his face, well off his train. The side where his right hand
      // strokes along the back first: on the other his stroke ran across it, the hand slipping off the side; 9 Nov 2026)
      for (const [angles, R0, tr] of [[[0.9, 1.25, 0.55, 1.6], 0.6, 0.5], [[1.9, 0.25], 0.5, 0.44], [[-0.9, -1.25, -0.55, -1.6], 0.6, 0.5], [[-1.9, -0.25], 0.5, 0.44]]) {
        TR = tr;
        for (const a of angles) for (const d of [0]) {
          const u = [Math.sin(y + a), Math.cos(y + a)], h = Math.atan2(-u[0], -u[1]) + turn;      // (from the peacock out to him; the way he faces)
          const q = [back[0] - (HF * Math.sin(h) - HR * Math.cos(h)), back[1] - (HF * Math.cos(h) + HR * Math.sin(h))];
          if (!room(q) || Math.hypot(q[0] - rump[0], q[1] - rump[1]) < R0) continue;
          let via = way(F, q) ? [] : null;
          if (!via) {      // (else by way of one spot in the yard, the shortest)
            let best = Infinity;
            for (let gx = Yp.min[0] + 0.25; gx < Yp.max[0] - 0.2; gx += 0.25) for (let gz = Yp.min[2] + 0.2; gz < Yp.max[2] - 0.2; gz += 0.25) {
              const m = [gx, gz], L = Math.hypot(m[0] - F[0], m[1] - F[1]) + Math.hypot(q[0] - m[0], q[1] - m[1]);
              if (L < best && room(m) && way(F, m) && way(m, q)) { best = L; via = [m]; }
            }
          }
          if (!via) continue;
          b.route = null; b.target.copy(p); b.wait = Math.max(b.wait || 0, 20); if (b.act) b.act = null; b.fanGoal = 0;      // (he waits for him)
          return { at: W(q[0], q[1]), face: H(q, back) + turn, via: via.map(v => W(v[0], v[1])), side: Math.sign(a) };      // (side: which side of him, the stroke's)
        }
      }
      return null;
    },
    letGo(b) { if (b && b.isGoose) { b.pen.release(b); return; } if (b) { b.called = false; if (b.cuddle) { b.cuddle.carry = null; b.cuddle.done = true; } b.shadowY = undefined; b.root.position.y = 0.015; if (b.rig.shut) b.rig.sleepy(false); } },
    // lifted k of the way from where she settled (0) into his arms (1): in front of his chest, across his arms with her head
    // to his left, sitting, her eyes shut once she's up; her shadow stays on the ground
    lift(b, k, Lf, hop) {      // (hop: Hop up, she hops up into his hands, a flap and a higher arc: tricks)
      const C = b.cuddle; if (!C) return;
      if (!Lf || k <= 0) { C.carry = null; b.shadowY = undefined; if (!b.isGoose) { b.root.position.y = 0.015; if (b.rig.shut) b.rig.sleepy(false); } else if (C.from) { b.pos.x = C.from.x; b.pos.z = C.from.z; } return; }
      // (20 Nov 2026, Audrey: "Clipping while holding the hen": she sits on his forearms, both under her (the cuddle pose),
      // between his wrists and just above them, wherever they are; she had been held at a fixed spot, his arms through her)
      const h = Lf.heading, R = Lf.f.rig.B, wl = R.wristL.getWorldPosition(new THREE.Vector3()), wr = R.wristR.getWorldPosition(new THREE.Vector3());
      const hold = v.set((wl.x + wr.x) / 2 + Math.sin(h) * STRAY_SEAT[1], Math.max(wl.y, wr.y) + STRAY_SEAT[0], (wl.z + wr.z) / 2 + Math.cos(h) * STRAY_SEAT[1]).applyMatrix4(inv);
      const ground = C.from || (C.from = { x: b.root.position.x, z: b.root.position.z, yaw: b.root.rotation.y });
      const ry = (h + Math.PI / 2) - plot.group.rotation.y, dy = Math.atan2(Math.sin(ry - ground.yaw), Math.cos(ry - ground.yaw));
      const arc = hop ? Math.sin(Math.min(1, k / 0.32) * Math.PI) * 0.2 : Math.sin(k * Math.PI) * 0.06;
      C.carry = { k, x: ground.x + (hold.x - ground.x) * k, y: 0.015 + (hold.y - 0.015) * k + arc, z: ground.z + (hold.z - ground.z) * k, yaw: ground.yaw + dy * Math.min(1, k * 1.4), flap: hop && k < 0.31 ? 1 : 0 };
      b.shadowY = 0.015;
      if (!b.isGoose) b.rig.sleepy(k > 0.9); else C.carry.y -= 0.05;      // (a call duck: her eyes shut by her own pose; held a little lower, she's smaller)
    },
    heart(b) { const p = b.root.getWorldPosition(new THREE.Vector3()); p.y += b.isGoose ? 0.3 : b.rig.scale * 0.8; spawnHeart(p);
      if (plot.hugAll && plot.farmer) for (const o of plot.birds) if (o !== b && o.root.visible && Math.hypot(o.root.position.x - plot.farmer.x, o.root.position.z - plot.farmer.z) < 1.25) { const q = o.root.getWorldPosition(new THREE.Vector3()); q.y += o.isGoose ? 0.3 : o.rig.scale * 0.8; spawnHeart(q); }      // (everyone gathered round him: a heart each)
      if (plot.hugAll && DK) for (const d of DK.ducks) if (d !== b && d.root.visible) { const q = d.root.getWorldPosition(new THREE.Vector3()); q.y += 0.3; spawnHeart(q); } },
    treatHearts() { for (const b of [...plot.birds, ...(DK ? DK.all() : [])]) if (b.root && b.root.visible && !(b.laying && b.laying.inside) && Math.random() < 0.7) P.heart(b); },      // (a treat: happy birds, hearts over most of them)
    // worms from her (farmlife.js 'worms'; Audrey's idea): u the time since she started, each worm DIG of it, n of them. Each:
    // two kicks back, her beak down to the ground (the worm's there in it), up with it wriggling, then dropped into his palm
    // (his right hand held out, palm up), where it stays with the others; closed in his hand (wormsClosed); gone (wormsDone)
    dig(b, u, DIG, n, Lf) {
      const C = b.cuddle; if (!C || !Lf) return;
      const W = P.worms || (P.worms = []);
      while (W.length < n) { const m = new THREE.Mesh(wormGeo(), wormMat()); m.castShadow = true; m.visible = false; m.userData.moves = true; scene.add(m); W.push(m); }
      const done = u >= DIG * n, i = done ? n : Math.floor(u / DIG), t = done ? 9 : u - i * DIG, wig = DAY_T();
      C.dig = { t };
      const h = Lf.heading, fw = wv1.set(Math.sin(h), 0, Math.cos(h)), lf = wv2.set(Math.cos(h), 0, -Math.sin(h));
      const palm = Lf.f.rig.B[P.henAt && P.henAt.hand === 'L' ? 'handL' : 'handR'].getWorldPosition(new THREE.Vector3()).addScaledVector(fw, 0.045); palm.y += 0.022;
      C.palm = palm;      // (a call duck reaches up to it with her worm)
      const inPalm = k => palm.clone().addScaledVector(fw, (k - (n - 1) / 2) * 0.017).addScaledVector(lf, (k % 2) * 0.01);      // (side by side)
      W.forEach((m, k) => {
        if (k < i) { m.visible = true; m.position.copy(inPalm(k)); m.rotation.set(0, h + 0.35 * Math.sin(wig * 5 + k * 2), 0.15 * Math.sin(wig * 7 + k)); return; }      // (lying across his palm)
        if (k > i || t < 1.1) { m.visible = false; return; }
        const bill = billTip(b); m.visible = true;
        if (t < 1.75) { m.position.copy(bill); m.position.y -= 0.03 * Math.min(1, (t - 1.1) / 0.2); m.rotation.set(0, h, Math.PI / 2 + 0.35 * Math.sin(wig * 9)); return; }      // (hanging from her beak)
        const q = sm01(Math.min(1, (t - 1.75) / 0.45)), at = bill.clone(); at.y -= 0.03;
        m.position.copy(at.lerp(inPalm(k), q)); m.position.y += Math.sin(q * Math.PI) * 0.03;
        m.rotation.set(0, h, (Math.PI / 2) * (1 - q) + 0.3 * Math.sin(wig * 9));
      });
    },
    wormsClosed() { for (const m of P.worms || []) m.visible = false; },
    wormsDone(b) { for (const m of P.worms || []) m.removeFromParent(); P.worms = null; if (b && b.cuddle) b.cuddle.dig = null; },
  };
  return P;
}
// a worm (from a hen, for the farmer: penSpec dig): a little wriggly pink tube, along x
let WORM_GEO = null, WORM_MAT = null;
const wv1 = new THREE.Vector3(), wv2 = new THREE.Vector3(), sm01 = u => u * u * (3 - 2 * u), DAY_T = () => performance.now() / 1000;
function wormGeo() {
  if (!WORM_GEO) { const c = new THREE.CatmullRomCurve3([[-0.034, 0, 0], [-0.013, 0.006, 0.002], [0.01, -0.005, -0.002], [0.034, 0.002, 0]].map(q => new THREE.Vector3(...q)));
    WORM_GEO = new THREE.TubeGeometry(c, 14, 0.0058, 7, false); }
  return WORM_GEO;
}
function wormMat() { if (!WORM_MAT) { WORM_MAT = new THREE.MeshStandardMaterial({ color: '#cf7a72', roughness: 0.45 }); nightGrade(WORM_MAT); } return WORM_MAT; }
// hearts floating up (a cuddle): sprites from a little pool, as the song's notes
const HEARTS = []; let heartMat = null;
let heartsMade = 0;                                     // (how many so far: for the tests)
let starTex = null, heartTex = null;
function spawnHeart(at, star = false) {
  heartsMade++;
  if (!heartMat) {
    heartMat = new THREE.SpriteMaterial({ map: fxTexture64(64, c => { c.fillStyle = '#ff6b8a'; c.beginPath(); c.moveTo(32, 54); c.bezierCurveTo(4, 34, 10, 8, 32, 22); c.bezierCurveTo(54, 8, 60, 34, 32, 54); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff4f6'; c.stroke(); }), transparent: true, depthWrite: false });
    heartMat.userData.noGrade = true;
  }
  let n = HEARTS.find(x => x.life <= 0);
  if (!n) { if (HEARTS.length > 24) return; n = { sprite: new THREE.Sprite(heartMat.clone()), life: 0 }; n.sprite.renderOrder = 3; scene.add(n.sprite); HEARTS.push(n); }
  if (!heartTex) heartTex = heartMat.map;
  if (star && !starTex) starTex = fxTexture64(64, c => { c.fillStyle = '#ffc93c'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 12 : 28; c[i ? 'lineTo' : 'moveTo'](32 + Math.cos(a) * r, 33 + Math.sin(a) * r); } c.closePath(); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff6d6'; c.stroke(); });
  { const want = star ? starTex : heartTex; if (n.sprite.material.map !== want) { n.sprite.material.map = want; n.sprite.material.needsUpdate = true; } }
  n.sprite.position.set(at.x + (Math.random() - 0.5) * (star ? 0.34 : 0.1), at.y, at.z + (Math.random() - 0.5) * (star ? 0.34 : 0.1)); n.sprite.scale.setScalar(1e-4);
  n.size = 0.1 + Math.random() * 0.04; n.life = n.full = 1.5;
  n.drift = [(Math.random() - 0.5) * 0.08, 0.32 + 0.08 * Math.random(), (Math.random() - 0.5) * 0.08];
  n.sprite.visible = true;
  return n;                                                 // (the onboarding pictures place theirs just so: intro.js)
}
function tickPenFx(dt) {
  if (GAME_MODE) { tickFeathers(dt); tickApples(dt); }
  for (const n of HEARTS) {
    if (n.life <= 0) continue;
    n.life -= dt; if (n.life <= 0) { n.sprite.visible = false; continue; }
    const t = 1 - n.life / n.full;
    n.sprite.position.x += n.drift[0] * dt; n.sprite.position.y += n.drift[1] * dt; n.sprite.position.z += n.drift[2] * dt;
    const s = n.size * Math.min(1, t * 6); n.sprite.scale.set(s, s, s); n.sprite.material.opacity = Math.min(1, (1 - t) * 2.5);
  }
  for (const p of plots) { if (p.corn) p.corn.update(dt); if (p.toys) tickToys(p, dt); if (p.sails) tickSails(p, dt); }
  tickPlayFx(dt);
  tickDecor(dt);
}
// the buttons after tapping a hen (by day, the farmer out and about, she not laying or off to bed)
function henTapped(b) {
  if (!henEls.box || !farmLife || farmLife.home || farmLife.running || !b.plot || b.plot.kind !== 'coop' || b.busy() || b.nightNow(0.3)) { henOff(); return; }
  if (dogEls.btn) { dogEls.btn.hidden = true; dogBtnLeft = 0; }
  henBird = b; henEls.cuddle.textContent = henT('cuddle'); henEls.fill.textContent = henT('fill'); henEls.box.hidden = false; henBtnLeft = 6;
}
function henOff() { if (henEls.box) henEls.box.hidden = true; henBtnLeft = 0; }
function tickHenBtns(dt) { if (henBtnLeft > 0 && (henBtnLeft -= dt) <= 0) henOff(); }
function sendToPen(kind) {
  const b = henBird; henOff();
  if (!b || !farmLife) return null;
  const P = penSpec(b.plot); if (!P) return null;
  if (kind === 'fill') P.fill(0);                          // (the feeder was running low)
  const ok = farmLife.visitPen(P, kind, b);
  if (ok) hint(henT('coming'));
  return ok ? P : null;
}
if (henEls.box) { henEls.cuddle.addEventListener('click', () => sendToPen('cuddle')); henEls.fill.addEventListener('click', () => sendToPen('fill')); }

// the game: the farm's guards up and raising the alarm (the geese honking, the dog out barking), wherever they are: Rusty
// hears them and runs for home (the pond's fields are fenced off till they're yours, so the geese can't always reach him)
function guardAlarm(F, D) {
  if (!GAME_MODE) return null;
  const g = F && F.guarding && F.geese.length ? F.geese[0] : null, d = D && D.guard && !D.guard.done ? D.dog : null, o = d || g;
  return o ? { x: o.pos.x, z: o.pos.z, who: [...(d ? ['dog'] : []), ...(g ? ['geese'] : [])], quick: !!(g && F.brave) } : null;      // (quick: the geese friends with the farmer, braver guards)
}
function buildNightVisit() {
  const fh = V.props.find(p => p.model === 'farmhouse'), house = fh ? [fh.pos[0], fh.pos[2]] : [V.house[0], V.house[2]];
  nightVisit = new NightVisit({ door: farmDoor(), farmerName, sound: (k, x, z) => farmSound(k, x, z, 2),
    scene, fam: foxes, nav: navWild(), fences: meadowFences, alarm: () => guardAlarm(geeseFlock && geeseFlock.geese.length ? geeseFlock : null, farmDog), coops: () => plots.filter(p => p.kind === 'coop'), doorOpen, nestOf, D2, house,
    grade: nightGrade, text: VISIT_TEXT, lang: LANG, r: rng(41), penObstacles: PEN.obstacles, penOf, groundY,
    busyPlot: p => inside.open && inside.plot === p,
    // the game (release 3): tonight's visit played on the farm: the eggs in the nest he goes for; taken, gone from it
    eggsAt: p => GAME_MODE && FOXLIVE && p.gc && !geeseOwned() && !dogOwned() ? ((game.coop(p.gc.id) || {}).eggs || 0) : 0,      // (the guards: never, as the game has it)
    eggColour: p => eggColourOf(p.breed),
    tookEggs: p => { if (GAME_MODE && p.gc) { game.foxTakeNow(p.gc.id); p.gc = game.coop(p.gc.id) || p.gc; if (p.nest) { p.nest.count = 0; showEggs(p); } bubbleText(Date.now(), p); } },
    toCamera: (x, z) => Math.atan2(camera.position.x - x, camera.position.z - z),     // which way faces the player
    // a first visit 2-4 minutes into a night, then every 15-30 minutes (automated tests only get one with ?visit)
    firstIn: GAME_MODE ? Infinity : params.has('visit') ? 2.5 : navigator.webdriver ? Infinity : 120 + Math.random() * 120,
    again: () => GAME_MODE ? Infinity : params.has('visit') ? 25 : navigator.webdriver ? Infinity : 900 + Math.random() * 900,
    say(text, at, secs) { tag.textContent = text; tagBird = null; tagSpot.copy(at); tag.classList.add('on'); fieldTag = secs; },
    hint,
  });
  const go = nightVisit.start.bind(nightVisit);
  nightVisit.start = (i) => {               // ?visit: look at the coop he's going to
    const ok = go(i);
    if (ok) lastNight = { coop: nightVisit.target.index, open: doorOpen(nightVisit.target), hour: clockHour(), hen: heroHen(nightVisit.target) };     // (for the morning's replay)
    if (ok && params.has('visit') && !inside.open) { const c = nightVisit.target.frame.getWorldPosition(new THREE.Vector3()); view.target.set(c.x - 0.6, 0, c.z + 0.2); view.size = 4.6; clampView(); applyGrass(); placeCamera(); }
    return ok;
  };
  if (farmerBtn) { farmerBtn.textContent = nightVisit.T('send'); farmerBtn.addEventListener('click', () => { nightVisit.sendFarmer(); wake(800); }); }
}
function tickFoxes(dt) {
  if (farmDog) farmDog.update(dt, clockHour());
  if (geeseFlock && geeseFlock.geese.length) geeseFlock.update(dt, clockHour());
  if (frogPond) frogPond.update(dt, clockHour());
  if (duckFlock) duckFlock.update(dt, clockHour());
  for (const p of plots) if (p.callPen) p.callPen.update(dt, clockHour());      // (the call ducks in their pens)
  if (farmLife) farmLife.update(dt, clockHour());
  if (GAME_MODE) { tickGates(dt); tickCorn(dt); tickFishing(dt); }
  if (!foxes) return;
  foxes.update(dt, clockHour(), params.has('foxes'));
  if (foxLineup) foxLineup.update(dt);
  if (geeseLineup) { geeseLineup.update(dt); wake(100); }
  if (frogLineup) { frogLineup.update(dt); wake(100); }
  if (fishLineup) { fishLineup.update(dt); wake(100); }
  if (farmerLineup) { farmerLineup.update(dt); wake(100); }
  if (ShowLineup.on) { ShowLineup.on.update(dt); wake(100); }
  if (SHOWDAY) { SHOWDAY.update(dt); wake(100); }
  if (nightVisit) nightVisit.update(dt, clockHour(), { plot: VISIT_PLOT });
  if (FOXLIVE && nightVisit && nightVisit.state === 'idle' && nightVisit.ended) foxLiveDone();
  if (farmDog) farmDog.separate();                   // (Biscuit out of Rusty's way, after everyone has moved)
  const prowl = !!(nightVisit && nightVisit.active() && nightVisit.fox.root.visible), out = foxes.visible() || prowl;
  if (foxBtn && foxBtn.hidden === out) foxBtn.hidden = !out;
  if (foxBtn && foxBtn.classList.contains('alarm') !== prowl) { foxBtn.classList.toggle('alarm', prowl); foxBtn.textContent = prowl ? nightVisit.T('btnFox') : 'Foxes'; }
  const send = !!(nightVisit && nightVisit.canSend());
  if (farmerBtn && farmerBtn.hidden === send) farmerBtn.hidden = !send;
  if (foxes.visible() && !foxHinted && !GAME_MODE) { foxHinted = true; hint('The foxes are out playing in the meadow: tap "Foxes" at the top to watch them.'); }
}

// ------------------------------------------------------------------ the pop doors: shut at night once everyone's in, open in the morning
// Each coop's pop door has a sliding door (coops.glb popdoor_<style>, stylized/coops.py pop_slider: boards and a Z brace in
// the house's colours, the pagoda's a red lattice). By day it is up out of sight; at night, once every bird of the coop is in
// bed, a badge over the door asks for it to be shut: tap the door (or the badge) and it slides down. In the morning the
// birds wait inside until it's opened (a badge with a sun); if nobody does by 7:30 it opens by itself. The door is drawn
// cut off at the opening's top (as if it ran up inside the wall), with all of a style's doors in one batch.
const POP_H = 0.46, DOOR_RUN = POP_H + 0.02;
const doorEase = u => { u = Math.min(1, Math.max(0, u)); return u * u * u * (u * (u * 6 - 15) + 10); };
const DOORS = { styles: {} };                // per style: { meshes: [InstancedMesh], plots: [] }
function doorShader(mat) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float doorSlide;\nvarying float vDoorY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += doorSlide;\nvDoorY = transformed.y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vDoorY;')
      .replace('void main() {', 'void main() {\n  if (vDoorY > ' + POP_H.toFixed(3) + ') discard;');
  };
  mat.customProgramCacheKey = () => 'popdoor';
  mat.needsUpdate = true;
}
// (where a house's pop door sits: its front wall, the door drawn the house's size: the call ducks' Floating House's smaller)
const popAt = G => new THREE.Matrix4().makeTranslation(G.pop[0], G.house, G.wall ?? D2).multiply(new THREE.Matrix4().makeScale(G.scale || 1, G.scale || 1, G.scale || 1));
function buildDoors() {
  for (const p of plots) if (p.kind === 'coop') {
    const st = inColour('popdoor_' + p.breed, p).slice(8), S = DOORS.styles[st] = DOORS.styles[st] || { meshes: [], plots: [] };
    const h0 = clockHour(), auto = GAME_MODE && p.gc && game.autoDoor(p.gc);
    const o = p.door || (GAME_MODE && p.gc && game.doorShut(p.gc) && (auto ? h0 >= AUTO_SHUT || h0 < AUTO_OPEN : h0 >= AUTO_SHUT || h0 < 7.5) ? { shut: true, s: 0, goal: 0 } : {});      // (one shut for the night from dusk: open till they're all in)      // (made again, a new coop: each door as it was; the game: shut tonight as the save has it; an automatic one once they're all in)
    p.door = { shut: !!o.shut, s: o.s ?? 1, goal: o.goal ?? 1, i: S.plots.length, badge: o.badge || null, kind: o.kind || null };
    S.plots.push(p);
  }
  for (const style in DOORS.styles) {
    const S = DOORS.styles[style], name = 'popdoor_' + style;
    if (!parts[name]) continue;
    for (const m of meshesOf(parts[name])) {
      const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
      geo.setAttribute('doorSlide', new THREE.InstancedBufferAttribute(new Float32Array(S.plots.length).fill(DOOR_RUN), 1));
      const mat = m.material.clone(); doorShader(mat);
      const inst = new THREE.InstancedMesh(geo, mat, S.plots.length);
      S.plots.forEach((p, i) => {
        const G = nestOf(p);
        inst.setMatrixAt(i, p.frame.matrixWorld.clone().multiply(popAt(G)));
      });
      inst.instanceMatrix.needsUpdate = true; inst.computeBoundingSphere(); inst.boundingSphere.radius += DOOR_RUN;
      inst.castShadow = false; inst.receiveShadow = true; inst.matrixAutoUpdate = false; inst.visible = false;
      scene.add(inst); S.meshes.push(inst);
    }
  }
}
function rebuildDoors() {                                  // (a coop more, or less)
  for (const k in DOORS.styles) for (const m of DOORS.styles[k].meshes) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); }
  DOORS.styles = {};
  buildDoors();
}
function placeDoor(p) {                                    // (its coop moved)
  const S = DOORS.styles[inColour('popdoor_' + p.breed, p).slice(8)]; if (!S || !p.door) return;
  const G = nestOf(p), M = p.frame.matrixWorld.clone().multiply(popAt(G));
  for (const inst of S.meshes) { inst.setMatrixAt(p.door.i, M); inst.instanceMatrix.needsUpdate = true; inst.computeBoundingSphere(); inst.boundingSphere.radius += DOOR_RUN; }
}
const doorOpen = p => !p.door || p.door.s >= 1;
// (release 4: a Cosy or Deluxe coop's automatic door shuts itself once they're all in, from 22:00 (by 22:48 at the latest)
// and opens at 6:00; about once a month it sticks open: a hint says so, its moon to shut it by hand; that's Rusty's night)
const AUTO_SHUT = 22.8, AUTO_OPEN = 6;
// (8 Nov 2026, Audrey: "Yes" to doors shut from dusk: a door can be tapped from 18:00, the moon over it from then: with
// everyone in it shuts there and then; with some still out it's shut for the night in the save at once (Rusty finds it
// shut) and shuts itself once they're all in; tapped again, it stays open tonight)
const DUSK = 18;
const STUCK_SAID = new Set();
function setDoor(p, open) { if (p.door) { p.door.goal = open ? 1 : 0; p.door.shut = !open; wake(1200); if (GAME_MODE && p.gc && !(replay && replay.on)) game.setDoorShut(p.gc.id, !open); } }
let BADGE_TEX = null;
function badgeTextures() {
  const make = sun => fxTexture64(128, c => {
    c.beginPath(); c.arc(64, 64, 56, 0, Math.PI * 2); c.fillStyle = sun ? '#fff4d8' : '#e6ecfb'; c.fill();
    c.lineWidth = 7; c.strokeStyle = '#2b3a24'; c.stroke();
    // the little door: boards, a Z, a ring
    c.fillStyle = '#a8572f'; c.beginPath(); c.roundRect(38, 44, 40, 56, 5); c.fill();
    c.strokeStyle = 'rgba(60,25,10,0.55)'; c.lineWidth = 2.5;
    for (const x of [51.3, 64.6]) { c.beginPath(); c.moveTo(x, 46); c.lineTo(x, 98); c.stroke(); }
    c.strokeStyle = '#f6efe0'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(42, 54); c.lineTo(74, 54); c.lineTo(42, 90); c.lineTo(74, 90); c.stroke();
    if (sun) {                                   // a sun: open me, it's morning
      c.fillStyle = '#f2b632'; c.beginPath(); c.arc(86, 40, 10, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#f2b632'; c.lineWidth = 3.5;
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; c.beginPath(); c.moveTo(86 + Math.cos(a) * 13.5, 40 + Math.sin(a) * 13.5); c.lineTo(86 + Math.cos(a) * 18.5, 40 + Math.sin(a) * 18.5); c.stroke(); }
    } else {                                     // a crescent moon: shut me, they're all in bed
      c.fillStyle = '#f2cf5a'; c.beginPath(); c.arc(84, 41, 13, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#e6ecfb'; c.beginPath(); c.arc(90, 36, 11, 0, Math.PI * 2); c.fill();
    }
  });
  return { moon: make(false), sun: make(true) };
}
function fxTexture64(size, draw) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const c = cv.getContext('2d'); draw(c);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const doorV = new THREE.Vector3();
function evening() { return DAY.hour >= 20 || DAY.hour < 5.5; }
function tickDoors(dt, now = performance.now()) {
  const h = DAY.hour;
  for (const style in DOORS.styles) {
    const S = DOORS.styles[style]; let any = false, moved = false;
    const slide = S.meshes.length ? S.meshes[0].geometry.getAttribute('doorSlide') : null;
    for (const p of S.plots) {
      const d = p.door;
      if (d.goal === 0 && h >= 7.5 && h < 20) setDoor(p, true);                 // nobody opened it: it opens by itself at 7:30
      const auto = GAME_MODE && p.gc && !(replay && replay.on) && game.autoDoor(p.gc);
      if (auto) {
        const allIn = evening() && p.birds.length && p.birds.every(inForNight), rusty = nightVisit && nightVisit.active() && nightVisit.target === p;
        if (game.doorStuck(p.gc)) {
          const key = p.gc.id + '|' + nightKey(Date.now());
          if (allIn && d.goal === 1 && !STUCK_SAID.has(key)) { STUCK_SAID.add(key); hint(vt('door_stuck', { coop: game.coopName(p.gc) })); }
        } else if (d.goal === 1 && !rusty && (allIn || h >= AUTO_SHUT || h < AUTO_OPEN) && !(h >= AUTO_OPEN && h < 20)) setDoor(p, false);      // (shuts itself)
        if (d.goal === 0 && h >= AUTO_OPEN && h < 20) setDoor(p, true);                                              // (and opens itself in the morning)
      } else if (GAME_MODE && p.gc && !(replay && replay.on) && d.goal === 1 && h >= 20 && game.doorBooked(p.gc) && p.birds.length && p.birds.every(inForNight) && !(nightVisit && nightVisit.active() && nightVisit.target === p)) setDoor(p, false);      // (shut for the night from dusk: now they're all in)
      if (d.s !== d.goal) { d.s = d.goal > d.s ? Math.min(d.goal, d.s + dt / 0.9) : Math.max(d.goal, d.s - dt / 0.9); moved = true; wake(300); }
      const v = doorEase(d.s) * DOOR_RUN;
      if (slide && slide.array[d.i] !== v) { for (const m of S.meshes) { const a = m.geometry.getAttribute('doorSlide'); a.array[d.i] = v; a.needsUpdate = true; } }
      if (d.s < 1) any = true;
      // the badge: a moon when everyone's in bed and the door is still open; a sun when it's shut and they're waiting to get up
      let kind = null;
      if (nightVisit && nightVisit.active() && nightVisit.target === p) kind = null;           // Rusty's at this door: keep him in view
      else if (d.goal === 1 && d.s >= 1 && p.birds.length && (GAME_MODE && p.gc && !game.autoDoor(p.gc) ? (h >= DUSK || h < 5.5) && !game.doorBooked(p.gc) : evening() && p.birds.every(inForNight))) kind = 'moon';      // (a door shut by hand: from dusk, till it's tapped)
      else if (d.goal === 0 && d.s <= 0 && p.birds.some(b => b.asleep && !b.nightNow())) kind = 'sun';
      if (kind && !d.badge) {
        BADGE_TEX = BADGE_TEX || badgeTextures();
        d.badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: BADGE_TEX.moon, transparent: true, depthTest: false, depthWrite: false }));
        d.badge.renderOrder = 10; scene.add(d.badge);
      }
      if (d.badge) {
        d.badge.visible = !!kind;
        if (kind) {
          if (d.kind !== kind) { d.kind = kind; d.badge.material.map = BADGE_TEX[kind]; d.badge.material.needsUpdate = true; }
          const G = nestOf(p), sz = Math.min(1.2, Math.max(0.3, view.size * 0.13));          // about 40 points across on screen
          doorV.set(G.pop[0], G.house + POP_H * (G.scale || 1) + 0.1 + sz * 0.45 + 0.03 * Math.sin(now / 1000 * 2.4 + p.index), (G.wall ?? D2) + 0.3); p.frame.localToWorld(doorV);
          d.badge.position.copy(doorV); d.badge.scale.set(sz, sz, sz);
        }
      }
    }
    for (const m of S.meshes) m.visible = any;
  }
}
function doorWho(list) {
  const n = list.map(b => b.name);
  if (n.length === 1) return vt('out1', { a: n[0] });
  if (n.length === 2) return vt('out2', { a: n[0], b: n[1] });
  return vt('outn', { a: n[0], b: n[1], n: n.length - 2 });
}
// a tap on a coop's pop door (or its badge, or the door inside): shut it at night once everyone's in, open it again
function doorTap(p, at) {
  const d = p.door; if (!d) return;
  let msg;
  if (d.goal === 1 && nightVisit && nightVisit.active() && nightVisit.target === p && nightVisit.lz != null) msg = nightVisit.T('inWay');
  else if (d.goal === 0) {
    setDoor(p, true);
    msg = p.birds.some(b => b.asleep && !b.nightNow()) ? vt('door_morning') : vt('door_open');
  } else if (DAY.hour >= 5.5 && DAY.hour < DUSK) msg = vt('door_day');
  else {
    const out = p.birds.filter(b => !inForNight(b)), byHand = GAME_MODE && p.gc && !(replay && replay.on) && (!game.autoDoor(p.gc) || game.doorStuck(p.gc));
    if (!out.length && (evening() || !byHand)) { setDoor(p, false); msg = vt('door_shut'); }
    else if (!byHand) msg = vt('door_notyet', { who: doorWho(out) });
    else if (game.doorBooked(p.gc)) { game.setDoorShut(p.gc.id, false); msg = vt('door_stay'); }      // (tapped again: open tonight)
    else { game.setDoorShut(p.gc.id, true); msg = vt('door_later'); }                                // (shut for the night: by itself once they're in)
  }
  tag.textContent = msg; tagBird = null; tag.classList.add('on'); fieldTag = 2.6;
  if (at) tagSpot.copy(at);
  else { const G = nestOf(p); tagSpot.set(G.pop[0], G.house + POP_H * (G.scale || 1) + 0.12, (G.wall ?? D2) + 0.1); p.frame.localToWorld(tagSpot); }
}

// ------------------------------------------------------------------ birds: walk, stop, peck, waddle, and keep a little room round each other
const HEN_NAMES = ['Henrietta', 'Clover', 'Mabel', 'Peggy', 'Dotty', 'Hazel', 'Maple', 'Willow', 'Biscuit', 'Nutmeg', 'Poppy', 'Daisy', 'Pearl', 'Ginger',
  'Olive', 'Rosie', 'Marigold', 'Bramble', 'Truffle', 'Pippa', 'Dumpling', 'Ivy', 'Cosette', 'Margot', 'Brioche', 'Lulu', 'Fern', 'Juniper'];
const ROO_NAMES = ['Rupert', 'Albert', 'Barnaby', 'Chester', 'Percy', 'Reginald', 'Gus', 'Hamish', 'Basil', 'Monty', 'Fergus', 'Rocco'];
const CHICK_NAMES = ['Pip', 'Peanut', 'Button', 'Sprout', 'Nugget', 'Bean', 'Pebble', 'Tiny', 'Puff', 'Dot'];
const smooth01 = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
const ROOM = 0.5, PERSONAL = 0.34, BODY = 0.32, CHICK_BODY = 0.2;
// the game's five personalities: each hen celebrates her egg in her own way
const PERS_IDS = ['diva', 'brave', 'glutton', 'mum', 'rebel'];
const PERS_NAMES = { diva: 'Diva', brave: 'Brave', glutton: 'Glutton', mum: 'Good mum', rebel: 'Rebel' };
const SONG = { diva: [4.5, 1.2], brave: [3.6, 1.1], glutton: [2.2, 0.9], mum: [2.6, 0.65], rebel: [2.0, 1.0] };   // seconds, how loud
// each personality's song as recorded (audio/farm/egg_<personality>.mp3, from BigSoundBank's "Hen lays #1", farm.json): the
// moments of her clucks and her ba-KAWKs, seconds from the start (the song's bobs and notes follow them, sound or not)
const SONG_CLIP = {
  rebel: { clucks: [0.34, 0.6, 0.86, 1.13], kawks: [[1.38, 1.86]] },
  glutton: { clucks: [0.28, 0.52, 0.78, 1.05, 1.3], kawks: [[1.56, 2.07]] },
  mum: { clucks: [0.37, 0.65, 0.89, 1.13, 1.39, 1.68], kawks: [[1.94, 2.47]] },
  brave: { clucks: [0.14, 0.43, 1.68, 1.92, 2.18, 2.45, 2.7], kawks: [[0.69, 1.22], [2.96, 3.47]] },
  diva: { clucks: [0.39, 0.65, 0.91, 1.18, 2.27, 2.55, 2.79, 3.03, 3.29, 3.58], kawks: [[1.43, 1.91], [3.84, 4.37]] },
};
// going in to lay: the rebel and the brave jump straight in at the nest window (and jump out of it after); the others behave
// and go up the ramp and in at the pop door
const JUMPERS = { rebel: true, brave: true };
const D2 = 0.44;                                   // the front of every house (pen frame: the houses share the Red Barn's footprint)
const HOUSE_LO = new THREE.Vector3(-0.66, -0.3, -0.5), HOUSE_HI = new THREE.Vector3(0.66, 2.2, D2);     // inside a house
let blobGeo, blobMat, blobs = null, nameSeed = 0;
const tmpM = new THREE.Matrix4(), blobScale = new THREE.Matrix4();
// every bird's soft round shadow, drawn in one batch; a bird's shadow follows her when she moves
const freeBlobs = [];                       // (the game: room for chicks hatched later)
function makeBlobs() {
  scene.updateMatrixWorld(true);
  const room = allBirds.length + (GAME_MODE ? 40 : 0);
  blobs = new THREE.InstancedMesh(blobGeo, blobMat, Math.max(1, room));
  blobs.renderOrder = 1; blobs.frustumCulled = false;
  allBirds.forEach((b, i) => { b.blob = i; placeBlob(b); });
  for (let i = room - 1; i >= allBirds.length; i--) { blobs.setMatrixAt(i, NO_BLOB); freeBlobs.push(i); }
  blobs.count = room;
  scene.add(blobs);
}
const NO_BLOB = new THREE.Matrix4().makeScale(0, 0, 0);
function placeBlob(b) {
  if (b.blob === undefined || b.blob < 0) return;
  if (!b.root.visible) { blobs.setMatrixAt(b.blob, NO_BLOB); blobs.instanceMatrix.needsUpdate = true; return; }     // in bed
  const y = b.root.position.y;
  if (b.shadowY !== undefined) b.root.position.y = b.shadowY;          // leaping: the shadow stays on the ground (or the nest's floor)
  b.root.updateMatrix();
  tmpM.multiplyMatrices(b.plot.frame.matrixWorld, b.root.matrix).multiply(b.blobLocal);
  if (b.shadowY !== undefined) { b.root.position.y = y; b.root.updateMatrix(); }
  if (b.hopT > 0.24 && b.hopT < 0.86) { const k = 1 - 0.3 * Math.sin((b.hopT - 0.24) / 0.62 * Math.PI); tmpM.multiply(blobScale.makeScale(k, k, 1)); }   // smaller in the air
  blobs.setMatrixAt(b.blob, tmpM);
  blobs.instanceMatrix.needsUpdate = true;
}

// a bird: walks where there's room, pecks, scratches, looks round, stretches her wings, rests; roosters crow; chicks keep near mum
// the peacock (31 Oct): his perch beside the Garden Pavilion (stylized/coops.py pavilion: the same spot in every look; the
// pen's frame, glTF axes: x, its bar's top, z), the points down his train and out to its sides (how far along 0..1, how wide)
const PEA_PERCH = [1.04, 1.045, -0.12];
const TRAIN_BEND = 65 * DEG, TRAIN_ROOT = 0.28;      // (and where it's rooted, behind his feet)              // (how far round his train can lie from straight behind him)
const wrapA = a => ((a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
// the farmer's way in at the gate to his step inside, and the spots he stands at in a pen (penSpec: by the feeder, where he
// throws the corn, where he crouches, where he steps round the feeder), in the pen's frame: the peacock's train keeps off
// them, so the farmer never stands on it (between them he goes round it: penSpec around). Worked out once for the pen's
// look: plot.lanes, cleared when it's made again
const laneDist = (x, z, L) => { const dx = L[2] - L[0], dz = L[3] - L[1], l2 = dx * dx + dz * dz || 1e-9, u = Math.max(0, Math.min(1, ((x - L[0]) * dx + (z - L[1]) * dz) / l2)); return Math.hypot(x - L[0] - dx * u, z - L[1] - dz * u); };
function farmerLanes(plot) {
  if (plot.lanes) return plot.lanes;
  const now = performance.now(); if (plot.lanesTried && now - plot.lanesTried < 3000) return [];
  let P = null; try { P = penSpec(plot, true); } catch (e) { P = null; plot.lanesErr = String(e && e.message); }
  if (!P) { plot.lanesTried = now; return []; }      // (the farm's ways not ready yet: again in a while)
  const inv = new THREE.Matrix4().copy(plot.frame.matrixWorld).invert(), v = new THREE.Vector3(), L = q => { v.set(q[0], 0, q[1]).applyMatrix4(inv); return [v.x, v.z]; };
  const [g, i, s] = P.in.map(L), at = q => { const a = L(q); return [...a, ...a]; };
  return (plot.lanes = [[...g, ...i], [...i, ...s], at(P.feederAt), at(P.throwAt), at(P.crouchAt), ...(P.clear ? [at(P.clear)] : [])]);
}
// the middle of his train d along it from its root (behind his body, facing body), lying the way yaw: it curves from his
// rump round to the way it lies, in three straight parts as the bird is drawn (birds.js TRAIN_J, TRAIN_SPLIT; Audrey 31 Oct,
// "Tail gets weird turns"). [x, z, sin, cos of the way that part of it goes]
function trainCurve(x, z, yaw, body) {
  const b = wrapA(yaw - body), [j1, j2] = TRAIN_J, A = [body + TRAIN_SPLIT[0] * b, body + (TRAIN_SPLIT[0] + TRAIN_SPLIT[1]) * b, body + b];
  const S = A.map(Math.sin), C = A.map(Math.cos), r0 = [x - Math.sin(body) * TRAIN_ROOT, z - Math.cos(body) * TRAIN_ROOT];
  const r1 = [r0[0] - S[0] * j1, r0[1] - C[0] * j1], r2 = [r1[0] - S[1] * (j2 - j1), r1[1] - C[1] * (j2 - j1)];
  return d => { const k = d < j1 ? 0 : d < j2 ? 1 : 2, o = k === 0 ? r0 : k === 1 ? r1 : r2, e = d - (k === 0 ? 0 : k === 1 ? j1 : j2); return [o[0] - S[k] * e, o[1] - C[k] * e, S[k], C[k]]; };
}
const TRAIN_SAMPLES = [0, 0.14, 0.28, 0.42, 0.56, 0.7, 0.85, 1].map(t => [t, t < 0.1 ? 0 : 0.05 + 0.1 * t]);
function trainBack(rig) {                // how far behind his feet his train reaches, lying (his model's, without the fan)
  const a = rig.mesh.geometry.attributes.position; let z = 0;
  for (let i = 0; i < a.count; i++) z = Math.min(z, a.getZ(i));
  return -z;
}
class Bird {
  constructor(plot, breed, kind, colour, pos, yaw, r) {
    this.plot = plot; this.breed = breed; this.kind = kind; this.colour = colour; this.r = r;
    // (how far a bird's feathers stand out past where she stands, for keeping off the xylophone: 28 Nov 2026, Audrey: "The
    // silkie is clipping on the xylophone"; a Silkie and a Cochin are balls of fluff)
    this.fluff = (breed === 'sil' || breed === 'coc' ? 0.09 : breed === 'bra' || breed === 'orp' ? 0.05 : 0.01) + (kind === 'rooster' ? 0.01 : 0);
    this.name = kind === 'chick' ? CHICK_NAMES[nameSeed++ % CHICK_NAMES.length] : kind === 'rooster' ? ROO_NAMES[nameSeed++ % ROO_NAMES.length] : HEN_NAMES[(nameSeed++ * 7) % HEN_NAMES.length];
    if (!blobGeo) makeBlob();
    this.root = new THREE.Group(); this.visual = new THREE.Group(); this.root.add(this.visual);
    this.rig = new Rig(breed, kind, colour);
    this.visual.add(this.rig.mesh); if (this.rig.lo) this.visual.add(this.rig.lo);
    const small = kind === 'chick', size = this.rig.scale / 0.5;
    this.blobLocal = new THREE.Matrix4().compose(new THREE.Vector3(0, -0.011, 0), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2),
      new THREE.Vector3(small ? 0.55 : size * (breed === 'pea' ? 0.7 : 1), small ? 0.55 : size * (breed === 'pea' ? 0.7 : 1), 1));      // (the peafowl: tall, not as wide as they're tall)
    if (breed === 'pea' && kind === 'rooster') {        // (a peacock's train lying on the grass behind him: its own soft shadow under it, gone as he raises his fan)
      const t = this.trainShadow = new THREE.Mesh(blobGeo, blobMat.clone());
      t.rotation.x = -Math.PI / 2; t.position.set(0, -0.011, -0.66); t.scale.set(1.25, 3.1, 1); t.renderOrder = 1; this.root.add(t);      // (he faces +z)
    }
    if (breed === 'pea' && kind === 'rooster') this.train = { back: trainBack(this.rig) };      // (31 Oct: how far behind him his train lies)
    this.root.position.set(pos[0], 0.015, pos[2]); this.root.rotation.y = yaw;
    for (const o of [this.root, this.visual]) o.userData.moves = true;
    this.speed = small ? 0.26 : 0.32; this.turn = 260 * DEG; this.stepRate = small ? 26 : this.rig.bends ? 13 : 17;      // (the hens and roosters whose legs bend, 1 Nov: a little longer strides, the feet planted)
    if (this.rig.peafowl) { this.speed = 0.36; this.stepRate = 9; }      // (the peafowl, 31 Oct: long slow strides, each step carrying them on, Audrey: "walking but not moving")
    this.hitR = small ? 0.12 : 0.17 * size; this.hitY = small ? 0.08 : 0.17 * size;
    this.target = this.root.position.clone(); this.wait = 0.2 + r() * 2.3; this.phase = r() * 10; this.hopT = -1;
    this.act = null;                       // what she's doing while standing: peck, scratch, flap, crow, rest, ruffle
    this.A = { walk: 0, phase: r() * 6, peck: 0, lookYaw: 0, lookTilt: 0, flap: 0, crow: 0, sit: 0, kick: 0, kickT: 0, kickLeg: 0, wag: 0, t: r() * 10,
               hopT: -1, turn: 0, ruffle: 0, dt: 1 / 30 };
    this.lastYaw = yaw;
    this.look = { yaw: 0, tilt: 0, next: r() * 2 };
    this.stay = false;                     // line-up birds stand in their place
    plot.frame.add(this.root);
  }
  get flock() { return this.plot.birds; }
  get label() {
    if (GAME_MODE) return this.name;
    const what = this.breed === 'sil' ? 'Silkie, ' + this.colour : BREED_NAMES[this.breed];
    const pers = this.pers ? ' · ' + PERS_NAMES[this.pers] : '';
    const doing = this.laying && this.laying.inside ? ' · laying' : '';
    return this.name + ' · ' + what + (this.kind === 'chick' ? ' chick' : this.kind === 'rooster' ? ' rooster' : '') + pers + doing;
  }
  free(x, z, notFarmer = false) {
    if (this.plot.kind === 'lineup') return true;
    const P = penOf(this.plot), Y = P.yard, e = this.train ? 0.3 : 0;      // (the peacock keeps off the fence: room for his tail end as he turns round)
    if (x < Y.min[0] + e || x > Y.max[0] - e || z < Y.min[2] + e || z > Y.max[2] - e) return false;
    for (const o of P.obstacles) { const dx = x - o[0], dz = z - o[2], r = o[3] + e * 0.4 + (o[4] ? this.fluff || 0 : 0); if (dx * dx + dz * dz < r * r) return false; }
    if (!this.train) { for (const b of this.flock) if (b.train && b !== this && b.onTrain(x, z)) return false; }      // (nobody walks over the peacock's train)
    else if (farmerLanes(this.plot).some(L => laneDist(x, z, L) < 0.35)) return false;      // (and he keeps off the farmer's way in and his spots)
    return !this.inBlock(x, z, notFarmer);
  }
  // ---- a peacock's train (31 Oct, the peafowl): it lies a long way behind him, so he never turns or steps where it would go
  // through the fence, the house, what stands in the yard or one of the others; nor walks where it would; they keep off it.
  // (x, z) facing yaw: the points down its middle and out to its sides
  trainEach(x, z, yaw, fn, body = yaw) {   // (yaw: the train's way, from its root behind his body facing body)
    const L = this.train.back, P = TRAIN_ROOT, T = trainCurve(x, z, yaw, body);
    for (const [t, w] of TRAIN_SAMPLES) {
      const [cx, cz, s, c] = T(0.42 - P + (L - 0.42) * t);       // (from where it comes down low behind him: nearer, it's up over a bowl or a sand pit's edge)
      for (const sd of w ? [-1, 0, 1] : [0]) if (fn(cx + c * sd * w, cz - s * sd * w)) return true;
    }
    return false;
  }
  // his train trails behind him: it swings round into line as he walks on, and stays where it lies while he turns on the
  // spot, till he's turned so far it's pulled round with him (TRAIN_BEND); its way (the way he'd face, were it straight
  // behind him) after a body facing y has gone ds further
  trainNext(t0, y, ds) {
    let t = t0 + wrapA(y - t0) * Math.min(1, ds / 0.45);
    const b = wrapA(y - t);
    if (Math.abs(b) > TRAIN_BEND) t = y - Math.sign(b) * TRAIN_BEND;
    return t;
  }
  get trainY() { return this.trainYaw ?? this.root.rotation.y; }
  trainClear(x, z, yaw, birds = true, body = yaw, ways = true) {     // (yaw: the train's way; birds: nor over one of the others' feet; body: the way he faces; ways: nor across the farmer's)
    if (!this.train || this.plot.kind !== 'coop' || this.stay) return true;
    const P = penOf(this.plot), Y = P.yard, m = 0.1, lanes = ways ? farmerLanes(this.plot) : [];
    return !this.trainEach(x, z, yaw, (px, pz) => {
      if (px < Y.min[0] - m || px > Y.max[0] + m || pz < Y.min[2] - m || pz > Y.max[2] + m) return true;
      for (const o of P.obstacles) { const dx = px - o[0], dz = pz - o[2]; if (dx * dx + dz * dz < o[3] * o[3]) return true; }
      if (this.inBlock(px, pz, true)) return true;
      for (const L of lanes) if (laneDist(px, pz, L) < 0.42) return true;      // (nor across the farmer's ways in the pen, with room for him)
      if (birds) for (const b of this.flock) if (b !== this && b.root.visible && !b.asleep && Math.hypot(b.root.position.x - px, b.root.position.z - pz) < 0.08) return true;
      return false;
    }, body);
  }
  // which way to face to show off his fan: nearest to the way he's facing, with room for it, turning round to it without his
  // train going through anything (null: nowhere)
  displayYaw() {
    const p = this.root.position, y0 = this.root.rotation.y;
    for (const da of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2.1, -2.1, 2.6, -2.6]) {
      if (!this.fanClear(y0 + da) || !this.trainClear(p.x, p.z, this.trainNext(this.trainY, y0 + da, 0), false, y0 + da) || !this.trainClear(p.x, p.z, y0 + da, false)) continue;
      return y0 + da;
    }
    return null;
  }
  // boxed in for good (wayOut: nowhere to go, twice): a flutter up and over to somewhere roomier, his train streaming
  // behind him (peafowl fly up onto roofs and branches: a hop like that); false: nowhere
  flyOut() {
    const p = this.root.position, Y = penOf(this.plot).yard;
    let best = null, bd = 0;
    for (let k = 0; k < 80; k++) {
      const x = Y.min[0] + this.r() * (Y.max[0] - Y.min[0]), z = Y.min[2] + this.r() * (Y.max[2] - Y.min[2]), d = Math.hypot(x - p.x, z - p.z);
      if (d < 0.6 || d > 2.4 || !this.free(x, z)) continue;
      const y = Math.atan2(x - p.x, z - p.z);
      if (!this.trainClear(x, z, y, true)) continue;
      const room = this.trainRoom(x, z); if (room > bd) { bd = room; best = [x, z, y]; if (room >= 6) break; }
    }
    if (!best) return false;
    this.flyTo(best[0], best[1], best[2]); return true;
  }
  flyTo(x, z, y) {      // (a flutter over to (x, z), landing facing y)
    const p = this.root.position;
    this.flight = { from: [p.x, p.z, this.root.rotation.y], to: [x, z, y], t: 0, dur: 0.7 + 0.25 * Math.hypot(x - p.x, z - p.z) };
    this.route = null; this.act = null; this.fanGoal = 0; this.target.set(x, p.y, z);
  }
  // can he turn round on the spot to face a, his train swung round with him where it must be, without it going through anything
  canTurn(a) {
    const p = this.root.position, y0 = this.root.rotation.y, t0 = this.trainY, turn = wrapA(a - y0), n = Math.ceil(Math.abs(turn) / 0.2);
    for (let k = 1; k <= n; k++) { const yk = y0 + turn * k / n; if (!this.trainClear(p.x, p.z, this.trainNext(t0, yk, 0), k === n, yk)) return false; }
    return true;
  }
  // and walk on from there straight to (x, z), his train trailing after, clear all the way
  walkClear(x, z) {
    const p = this.root.position, a = Math.atan2(x - p.x, z - p.z), d = Math.hypot(x - p.x, z - p.z);
    if (!this.canTurn(a)) return false;
    let t = this.trainNext(this.trainY, a, 0);
    for (let s = 0.1; s < d + 0.099; s += 0.1) { const u = Math.min(s, d); t = this.trainNext(t, a, 0.1); if (!this.trainClear(p.x + Math.sin(a) * u, p.z + Math.cos(a) * u, t, false, a)) return false; }
    return true;
  }
  // how many ways (of 12) his train could lie at (x, z): a few, he's boxed in there
  trainRoom(x, z) { let n = 0; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; if (this.trainClear(x, z, a, false)) n++; } return n; }
  settleTrain() {                          // (just put in his yard: turned so his train lies clear, or moved over to where it does, where there's room to turn)
    const p = this.root.position, Y = penOf(this.plot).yard;
    for (let k = 0; k < 400; k++) {
      const near = k < 16, x = near ? p.x : Y.min[0] + this.r() * (Y.max[0] - Y.min[0]), z = near ? p.z : Y.min[2] + this.r() * (Y.max[2] - Y.min[2]);
      const y = near ? this.root.rotation.y + k * Math.PI / 8 : this.r() * 2 * Math.PI;
      if (this.free(x, z) && this.trainClear(x, z, y) && (k >= 300 || this.trainRoom(x, z) >= 4)) { p.x = x; p.z = z; this.root.rotation.y = y; this.lastYaw = y; this.trainOk = y; this.trainYaw = y; this.trainAt = [x, z]; this.target.copy(p); return true; }
    }
    return false;
  }
  onTrain(x, z, m = 0.1) {                 // (x, z) on his train, lying where it is now? (m: with room to spare)
    if (this.asleep || this.roost) return false;
    const p = this.root.position, by = this.root.rotation.y, y = this.A.fan > 0.3 ? by : this.trainY, s = Math.sin(y), c = Math.cos(y);
    const dx = x - (p.x - Math.sin(by) * TRAIN_ROOT), dz = z - (p.z - Math.cos(by) * TRAIN_ROOT), back = -(dx * s + dz * c) + TRAIN_ROOT, side = Math.abs(dx * c - dz * s);
    if (this.A.fan > 0.3) return back > 0.05 && back < 0.55 && side < 1.15;      // (his fan up: not under it)
    // (lying: along its curve, as it's drawn; 10 cm to spare, so that a peahen's peck stays off it too, Audrey 31 Oct)
    const L = this.train.back, T = trainCurve(p.x, p.z, y, by);
    for (let bk = 0.2; bk < L + 0.08; bk += 0.05) { const [cx, cz] = T(bk - TRAIN_ROOT); if (Math.hypot(x - cx, z - cz) < 0.07 + m + 0.13 * Math.min(1, bk / L)) return true; }
    return false;
  }
  // his fan up: room for it all round, a great half circle across behind him (facing y)
  // wedged where his train lies only the one way (by the fence, say): a few steps on along the way it lies, so that he
  // can turn after (null: nowhere to go)
  wayOut() {      // (tried as he'd go: round on the spot to it, his train staying put, then step by step with it trailing after)
    const p = this.root.position, t0 = this.trainY, y0 = this.root.rotation.y, on = [];
    for (const a of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.1, -1.1]) {
      const y = t0 + a, turn = wrapA(y - y0), n = Math.ceil(Math.abs(turn) / 0.15);
      let ok = true;
      for (let k = 1; k <= n && ok; k++) { const yk = y0 + turn * k / n; ok = this.trainClear(p.x, p.z, this.trainNext(t0, yk, 0), false, yk); }      // (the hens get out of the way)
      if (!ok) continue;
      let t = this.trainNext(t0, y, 0), q = null;
      for (let s = 0.05; s <= 0.6001; s += 0.05) {
        const nx = p.x + Math.sin(y) * s, nz = p.z + Math.cos(y) * s, nt = this.trainNext(t, y, 0.05);
        if (!this.free(nx, nz) || !this.trainClear(nx, nz, nt, false, y)) break;
        t = nt; if (s >= 0.25) q = [nx, nz];
      }
      if (q) { if (this.trainRoom(q[0], q[1]) >= 4) return q; on.push(q); }      // (somewhere he can turn round: not on into a corner)
    }
    // (else, facing the fence say, a few small steps back along his train, shifted straight back with him: room to turn there)
    const by = t0 + Math.PI; let back = null;
    for (let s = 0.05; s <= 0.4001; s += 0.05) {
      const nx = p.x + Math.sin(by) * s, nz = p.z + Math.cos(by) * s;
      if (!this.free(nx, nz) || !this.trainClear(nx, nz, t0, false, y0)) break;
      if (s >= 0.15) back = [nx, nz];
    }
    return back ? { back } : on[0] || null;
  }
  fanClear(y = this.root.rotation.y, at = null) {      // (at: [x, z] somewhere else he'd stand)
    if (!this.train || this.plot.kind !== 'coop') return true;
    const P = penOf(this.plot), Y = P.yard, p = at ? { x: at[0], z: at[1] } : this.root.position, s = Math.sin(y), c = Math.cos(y), m = 0;      // (its edges reach 10 cm past these)
    for (const w of [-1.05, -0.75, -0.4, 0, 0.4, 0.75, 1.05]) {
      const px = p.x - s * 0.3 + c * w, pz = p.z - c * 0.3 - s * w;
      if (px < Y.min[0] - m || px > Y.max[0] + m || pz < Y.min[2] - m || pz > Y.max[2] + m) return false;
      for (const o of P.obstacles) { const dx = px - o[0], dz = pz - o[2]; if (dx * dx + dz * dz < o[3] * o[3]) return false; }
      if (this.inBlock(px, pz, true)) return false;
    }
    return true;
  }
  inBlock(x, z, notFarmer = false) {
    for (const o of this.plot.block || []) { if (o[3] === this || (notFarmer && o === this.plot.pb) || (notFarmer === true && o === this.plot.fb)) continue; const dx = x - o[0], dz = z - o[1], r = o === this.plot.fb && this.cuddle && !this.cuddle.greet ? 0.3 : o[2]; if (dx * dx + dz * dz < r * r) return true; }      // (notFarmer: him and his pail, or 'pail': just that; the hen he's called may come up close in front of him)
    return false;
  }
  // stepping to (x, z) facing yaw: her breast and beak, ahead of her feet, mustn't go into the house's walls, through the fence
  // or into what stands in front of the house
  clearAhead(x, z, yaw) {
    if (this.plot.kind === 'lineup') return true;
    const reach = 0.22 * this.rig.scale / 0.5, Y = penOf(this.plot).yard, m = 0.12;
    const px = x + Math.sin(yaw) * reach, pz = z + Math.cos(yaw) * reach;
    if (px < Y.min[0] - m || px > Y.max[0] + m || pz < Y.min[2] - m || pz > Y.max[2] + m) return false;
    if (this.train) { const p = this.root.position, t0 = this.trainY, t1 = this.trainNext(t0, yaw, Math.hypot(x - p.x, z - p.z)); if (this.trainClear(p.x, p.z, t0, false, this.root.rotation.y) && !this.trainClear(x, z, t1, false, yaw)) return false; }      // (the peacock: nor a step that takes his train into something)
    return !this.inBlock(px, pz, this.cuddle && !this.cuddle.greet ? true : false);      // (the hen he's called: her beak may come up to him, he's reaching for her)
  }
  roomAt(x, z) {
    let d = 99;
    for (const b of this.flock) if (b !== this) d = Math.min(d, Math.hypot(b.root.position.x - x, b.root.position.z - z), Math.hypot(b.target.x - x, b.target.z - z));
    return d;
  }
  clearPath(ax, az, bx, bz) {
    const len = Math.hypot(bx - ax, bz - az);
    for (let k = 0.1; k < len; k += 0.1) if (!this.free(ax + (bx - ax) * k / len, az + (bz - az) * k / len)) return false;
    return true;
  }
  pickTarget() {
    const p = this.root.position, startFree = this.free(p.x, p.z), Y = penOf(this.plot).yard;
    if (this.stay) { this.target.copy(p); return; }
    const mum = this.mum && this.mum.root.position;
    let best = null, bestRoom = -1;
    for (let i = 0; i < 30; i++) {
      let x, z;
      if (mum && i < 20) { const a = this.r() * 6.28, d = 0.28 + this.r() * 0.3; x = mum.x + Math.cos(a) * d; z = mum.z + Math.sin(a) * d; }     // chicks keep near mum
      else { x = Y.min[0] + this.r() * (Y.max[0] - Y.min[0]); z = Y.min[2] + this.r() * (Y.max[2] - Y.min[2]); }
      if (!this.free(x, z) || (startFree && !this.clearPath(p.x, p.z, x, z))) continue;
      if (this.train && i < 26) { const a = Math.atan2(x - p.x, z - p.z); if (!this.walkClear(x, z) || (i < 20 && !this.free(x + Math.sin(a) * 0.45, z + Math.cos(a) * 0.45) && this.trainRoom(x, z) < 4)) continue; }      // (the peacock: his train clear as he turns to set off and where he stops, and room there to go on or turn round: not boxed in by the fence)
      const room = this.roomAt(x, z), need = this.kind === 'chick' ? 0.3 : ROOM;
      if (room >= need) { this.target.set(x, p.y, z); return; }
      if (room > bestRoom) { bestRoom = room; best = [x, z]; }
    }
    if (best) this.target.set(best[0], p.y, best[1]); else this.target.copy(p);
  }
  someoneAhead() {
    const p = this.root.position, fx = Math.sin(this.root.rotation.y), fz = Math.cos(this.root.rotation.y);
    const reach = this.kind === 'chick' ? 0.22 : PERSONAL;
    for (const b of this.flock) if (b !== this) {
      const dx = b.root.position.x - p.x, dz = b.root.position.z - p.z, d = Math.hypot(dx, dz);
      if (d < reach && dx * fx + dz * fz > 0.2 * d) return true;
    }
    return false;
  }
  tooClose() {
    const near = this.kind === 'chick' ? 0.2 : 0.3;
    for (const b of this.flock) if (b !== this && Math.hypot(b.root.position.x - this.root.position.x, b.root.position.z - this.root.position.z) < near) return true;
    return false;
  }
  // something to do while standing still
  chooseAct() {
    if ((RAIN.k > 0.5 || SNOWF.k > 0.5) && this.plot.kind === 'coop' && this.r() < 0.22) return { type: 'ruffle', left: 0.75 };      // (and the snow, on a snowy day)      // (in the rain: a shake of the wet off, now and then)
    const x = this.r(), rooster = this.kind === 'rooster', chick = this.kind === 'chick';
    if (x < 0.36) return { type: 'peck', left: 1.2 + this.r() * 1.8 };
    if (x < 0.5 && !chick) return { type: 'scratch', left: 1.9, leg: this.r() < 0.5 ? 0 : 1 };
    if (x < 0.55) return { type: 'flap', left: 0.9 };
    if (this.train) {
      const f = x < 0.74 && !this.plot.farmer && !this.called && !this.cuddle ? this.displayYaw() : null; if (f !== null) return { type: 'display', left: 8 + this.r() * 6, face: f };      // (a peacock doesn't crow: he raises his fan and shows it off)
      if (x >= 0.74 && x < 0.8 && this.mayCall()) return { type: 'call', left: 2.6 };      // (and now and then by day, his call: Audrey, 1 Nov, "special noise for the peacock")
    }
    else if (rooster && x < 0.66) return { type: 'crow', left: 2.0 };
    if (x < (rooster ? 0.69 : 0.59) && !this.mum) return { type: 'rest', left: 3 + this.r() * 4 };
    if (x < (rooster ? 0.74 : 0.65)) return { type: 'ruffle', left: 0.75 };             // a quick shake of the feathers
    return null;
  }
  // bedtime: at dusk the birds go in for the night, up the ramp and in at the pop door, one by one (the rooster last), and in
  // the morning they come out again (the rooster first, with a crow). Each has her own times, by the player's clock: hens go
  // in between 22:00 and 22:40, the rooster at 22:45 (Audrey: "Bedtime between 22:00 and 22:45", so the evening is for
  // playing); out between 6:05 and 6:40, the rooster at 6:00; chicks with their mum
  bedHours() {
    if (!this.bed) {
      if (this.kind === 'rooster') this.bed = { in: 22.75, out: 6.0 };
      else if (this.kind === 'chick' && this.mum) { const m = this.mum.bedHours(); this.bed = { in: m.in + 0.02 + this.r() * 0.03, out: m.out + 0.02 + this.r() * 0.03 }; }
      else this.bed = { in: 22.0 + this.r() * 0.65, out: 6.08 + this.r() * 0.58 };
    }
    return this.bed;
  }
  nightNow(early = 0) { const h = DAY.hour, b = this.bedHours(); return h >= b.in - early || h < b.out; }
  houseBox() { const f = this.plot.frame; f.updateMatrixWorld(true); return { inv: new THREE.Matrix4().copy(f.matrixWorld).invert(), lo: HOUSE_LO, hi: HOUSE_HI }; }
  goToBed() {
    this.act = null; this.route = null; this.then = null; this.wait = 0; this.proudGoal = 0;
    this.roost = { phase: 'go', t: 0, perch: !!this.train };
  }
  sleepNow() {                             // inside for the night: out of sight, just inside the pop door
    if (this.train) return this.perchSleep();
    const G = nestOf(this.plot);
    this.roost = null; this.asleep = true; this.act = null; this.route = null; this.then = null;
    this.root.position.set(G.pop[0], G.house, D2 - 0.3); this.root.rotation.y = 0; this.root.visible = false;
    this.rig.indoor(null);
    if (inside.open && !inside.busy && inside.plot === this.plot) insideArrive(this);      // (you're inside: she comes in where you see her)
  }
  wakeUp() {                               // out again: from just inside the pop door, down the ramp into the yard
    if (this.perched) { this.asleep = false; this.perched = false; this.roost = { phase: 'stand', t: 0, perch: true }; return; }
    const G = nestOf(this.plot), ground = 0.015, Y = penOf(this.plot).yard;
    this.asleep = false; this.root.visible = true; this.rig.indoor(this.houseBox());
    let spot = null;
    for (let k = 0; k < 20 && !spot; k++) {
      const x = G.foot[0] + (this.r() - 0.3) * 1.2, z = G.foot[1] + 0.25 + this.r() * 0.5;
      if (x > Y.min[0] + 0.1 && x < Y.max[0] - 0.1 && z < Y.max[2] - 0.1 && this.free(x, z)) spot = [x, z];
    }
    spot = spot || [G.foot[0], G.foot[1] + 0.3];
    this.roost = { phase: 'out', t: 0, path: [[G.pop[0], G.pop[1] + 0.02, G.house], [G.foot[0], G.foot[1], ground], [spot[0], spot[1], ground]] };
  }
  // the peacock's night (31 Oct; Audrey: "On his perch (Recommended)"): at bedtime over to the foot of his perch by the house,
  // up onto it with a beat of his wings, round to face the yard and settled down on it, his train hanging straight down; in
  // the morning up on his feet, down into the yard with a flutter, and his fan up
  perchSleep() {
    this.roost = null; this.asleep = true; this.perched = true; this.act = null; this.route = null; this.then = null;
    this.root.position.set(PEA_PERCH[0], PEA_PERCH[1], PEA_PERCH[2]); this.root.rotation.y = 0; this.root.visible = true; this.shadowY = 0.015;
    const A = this.A; this.hangGoal = 1; this.fanGoal = 0;
    Object.assign(A, { hang: 1, fan: 0, sit: 1, sleep: 0, brood: 1, walk: 0, flap: 0, peck: 0, crow: 0, ruffle: 0, kick: 0, lookYaw: 0, lookTilt: 0, turn: 0, hopT: -1 });
    if (this.trainShadow) this.trainShadow.visible = false;
    this.rig.pose(A);      // (dozing, settled down on it, his neck drawn in: not the shut-eyed look, the shader for it has no room for his train's shapes)
  }
  perchStep(dt) {
    const R = this.roost, p = this.root.position, o = { walking: false, sit: 0, flap: 0, ruffle: 0, sing: 0, cluck: 0, kawk: 0 };
    const Y = penOf(this.plot).yard, foot = [Math.min(Math.max(PEA_PERCH[0], Y.min[0] + 0.1), Y.max[0] - 0.1), Y.min[2] + 0.12];
    R.t += dt;
    if (R.phase === 'go') {                  // over to the foot of his perch
      const r = this.stepToward(foot[0], foot[1], dt); o.walking = r.walking;
      if (r.arrived || R.t > 20 || (r.blocked && R.t > 4)) { R.phase = 'up'; R.t = 0; R.from = p.clone(); R.to = PEA_PERCH; }
    } else if (R.phase === 'up' || R.phase === 'down') {      // a flutter up onto it, or down off it
      const u = Math.min(1, R.t / 1.1), e = u * u * (3 - 2 * u), to = R.to;
      p.x = R.from.x + (to[0] - R.from.x) * e; p.z = R.from.z + (to[2] - R.from.z) * e;
      p.y = R.from.y + (to[1] - R.from.y) * e + Math.sin(u * Math.PI) * 0.3;
      this.root.rotation.y = Math.atan2(to[0] - R.from.x, to[2] - R.from.z);
      o.flap = u < 0.9 ? 1 : 0; this.shadowY = 0.015;
      this.hangGoal = R.phase === 'up' ? (u > 0.3 ? 1 : 0) : (u > 0.45 ? 0 : 1);
      if (u >= 1) {
        if (R.phase === 'up') { R.phase = 'turn'; R.t = 0; }
        else {
          p.y = 0.015; this.shadowY = undefined; this.roost = null; this.wait = 0.4; this.trainOk = this.trainYaw = this.root.rotation.y; this.trainAt = [p.x, p.z];
          const fy = this.plot.farmer ? null : this.displayYaw(); if (fy !== null) { this.act = { type: 'display', left: 6 + this.r() * 2, face: fy }; this.wait = 6; }      // good morning: his fan
          if (this.mayCall(true)) { this.act = { type: 'call', left: 2.6, next: this.act }; this.wait = Math.max(this.wait, 2.6) + (this.act.next ? 6 : 0); }      // (after his call)
        }
      }
    } else if (R.phase === 'turn') {         // round on his perch to face the yard
      const t = this.turnTo(0, dt * 0.6); o.walking = t.walking;
      if (t.diff < 0.05 || R.t > 3) this.perchSleep();
    } else if (R.phase === 'stand') {        // the morning: up on his feet
      o.sit = Math.max(0, 1 - R.t / 0.8); o.brood = R.t < 0.5; this.hangGoal = 1; this.shadowY = 0.015;
      if (R.t > 1.0) {
        let sp = [foot[0], foot[1] + 0.5];
        for (let k = 0; k < 12; k++) { const x = foot[0] + (this.r() - 0.5) * 0.6, z = foot[1] + 0.35 + this.r() * 0.4; if (this.free(x, z) && this.trainClear(x, z, Math.atan2(x - p.x, z - p.z))) { sp = [x, z]; break; } }
        R.phase = 'down'; R.t = 0; R.from = p.clone(); R.to = [sp[0], 0.015, sp[1]];
      }
    }
    return o;
  }
  roostStep(dt) {
    if (this.roost.perch) return this.perchStep(dt);
    const R = this.roost, p = this.root.position, o = { walking: false, sit: 0, flap: 0, ruffle: 0, sing: 0, cluck: 0, kawk: 0 };
    const G = nestOf(this.plot), FL = G.house, ground = 0.015;
    const atPop = p.y > FL - 0.12 && p.z > D2 - 0.36 && p.z < D2 + 0.34;
    R.t += dt;
    if (R.phase === 'go') {                  // across the yard to the foot of the ramp
      const r = this.stepToward(G.foot[0], G.foot[1] + 0.1, dt); o.walking = r.walking;
      if (r.arrived || R.t > 20 || (r.blocked && R.t > 3)) {
        R.phase = 'up'; R.path = [[G.foot[0], G.foot[1], ground], [G.pop[0], G.pop[1], FL], [G.pop[0], D2 - 0.3, FL]];
        this.rig.indoor(this.houseBox());
      }
    } else {                                 // up the ramp and in for the night, or out in the morning
      const r = this.walkPath(dt, R.phase === 'up' ? 0.7 : 0.8, R); o.walking = r.walking;
      if (atPop) o.duck = 1;
      if (r.done) {
        if (R.phase === 'up') this.sleepNow();
        else {
          this.roost = null; this.rig.indoor(null); this.wait = 0.3 + this.r();
          if (this.kind === 'rooster') { this.act = { type: 'crow', left: 2.0 }; this.wait = 2.2; }      // good morning!
        }
      }
    }
    return o;
  }
  tapped() {                               // a hop and a flap (a rooster may crow)
    if (this.laying || this.roost || this.asleep) return;      // a laying hen isn't disturbed, nor one going to bed
    this.hopT = 0;
    const fy = this.train && this.r() < 0.6 && !this.plot.farmer && !this.called && !this.cuddle ? this.displayYaw() : null;
    if (fy !== null) { this.hopT = -1; this.act = { type: 'display', left: 6, face: fy }; this.wait = Math.max(this.wait, 6); }      // (the peacock: his fan)
    else if (this.kind === 'rooster' && !this.train && this.r() < 0.5) { this.act = { type: 'crow', left: 2.0 }; this.wait = Math.max(this.wait, 2.0); }
    else if (this.train && this.r() < 0.6 && this.mayCall(true)) { this.act = { type: 'call', left: 2.6 }; this.wait = Math.max(this.wait, 2.6); }      // (or he calls)
    else { this.act = { type: 'flap', left: 0.8 }; this.wait = Math.max(this.wait, 0.8); }
  }
  // ---- the farmer in the pen (farmlife.js visitPen, penvisit.js): plot.farmer is where he is in the pen's frame
  busy() { return this.laying || this.roost || this.asleep || this.leaving || this.play || this.flight || this.stray; }      // (a hen out on the farm: farm moments)      // (the peacock: or fluttering over, flyOut)
  // grown and off to a new farm (main.js chicksGo, tickFarewell): to her place in the line just inside the gate ('gather'),
  // turning to face out, hopping for joy there ('party': tickFarewell's hops; the flaps here), then out of the gate along
  // the way out ('exit'), and gone down the lane ('fade')
  leaveStep(dt) {
    const L = this.leaving, p = this.root.position;
    L.t = (L.t || 0) + dt;
    if (L.phase === 'fade') {                                               // (past the farm's edge: still trotting on as they go)
      const s = Math.max(0, 1 - L.t / 0.7); this.root.scale.setScalar((this.size || 1) * s); if (L.t >= 0.7) L.gone = true;
      if (L.on) { const y = this.root.rotation.y; p.x += Math.sin(y) * L.on * dt; p.z += Math.cos(y) * L.on * dt; this.pace = 1.9; return true; }
      return false;
    }
    if (L.phase === 'gather' || L.phase === 'party') {
      let walking = false, flap = 0;
      if (L.route && L.route.length) {
        const q = L.route[0], r = this.stepToward(q[0], q[1], dt, 1.3, !(L.stuck > 0.6));
        walking = r.walking; L.stuck = r.blocked ? (L.stuck || 0) + dt : 0;
        if (r.arrived || L.t > 12) L.route.shift();
      } else if (L.face !== undefined) walking = this.turnTo(L.face, dt).walking;
      if (L.flapT !== undefined && L.flapT < 0.8) { L.flapT += dt; flap = Math.sin(Math.min(1, L.flapT / 0.8) * Math.PI); }
      return { walking, flap };
    }
    const q = L.path && L.path[0];                                          // 'exit': out of the gate and off the farm, a trot
    if (!q || L.t > 120) { L.phase = 'fade'; L.t = 0; return false; }
    const dx = q[0] - p.x, dz = q[1] - p.z, dist = Math.hypot(dx, dz);
    if (dist < 0.06) { L.path.shift(); if (!L.path.length) { L.phase = 'fade'; L.t = 0; L.on = 0.7; } return true; }
    const want = Math.atan2(dx, dz); let diff = ((want - this.root.rotation.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    this.root.rotation.y += Math.max(-dt * 6, Math.min(dt * 6, diff));
    const A = L.ahead && L.ahead.leaving && !L.ahead.leaving.gone && L.ahead.plot.birds.includes(L.ahead) ? L.ahead.root.position : null;
    const close = A && Math.hypot(A.x - p.x, A.z - p.z) < 0.42 && (A.x - p.x) * dx + (A.z - p.z) * dz > 0;     // (the one ahead: never into her)
    if (Math.abs(diff) < 0.6 && !close) { const st = Math.min(dist, 0.7 * dt); p.x += dx / dist * st; p.z += dz / dist * st; }
    this.plot.frame.localToWorld(bubV.set(p.x, 0, p.z)); p.y = 0.015 + groundY(bubV.x, bubV.z);      // (over a footbridge: its deck)
    this.pace = 2.1;
    return !close || Math.abs(diff) > 0.1;
  }
  penStep(dt) {
    const F = this.plot.farmer;
    if (this.shooT > 0) this.shooT -= dt;
    const onGround = !this.roost && !this.asleep && (!this.laying || this.laying.phase === 'go' || this.laying.phase === 'sing');
    if (F && onGround) {                                   // never inside his boots: out to the edge of where he stands
      const p = this.root.position, dx = p.x - F.x, dz = p.z - F.z, d = Math.hypot(dx, dz), min = this.kind === 'chick' ? 0.27 : 0.33;
      if (d < min) {
        const a0 = d > 1e-4 ? Math.atan2(dx, dz) : this.r() * 6.28;
        for (const da of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.4, -2.4]) {        // (squeezed against the feeder, say: round him)
          const tx = F.x + Math.sin(a0 + da) * min, tz = F.z + Math.cos(a0 + da) * min;
          if (!this.free(tx, tz, true) || !this.trainClear(tx, tz, this.trainY, false, this.root.rotation.y)) continue;
          const k = Math.min(1, dt * 20); p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; break;
        }
      }
    }
    if (F && onGround && F.px !== undefined) {           // nor in his pail: out to its edge
      const p = this.root.position, dx = p.x - F.px, dz = p.z - F.pz, d = Math.hypot(dx, dz), min = this.kind === 'chick' ? 0.2 : this.kind === 'rooster' ? 0.34 : 0.27;      // (his tail too)
      if (d < min) {
        const a0 = d > 1e-4 ? Math.atan2(dx, dz) : this.r() * 6.28;
        for (const da of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.4, -2.4]) {
          const tx = F.px + Math.sin(a0 + da) * min, tz = F.pz + Math.cos(a0 + da) * min;
          if (!this.free(tx, tz, 'pail') || !this.trainClear(tx, tz, this.trainY, false, this.root.rotation.y) || Math.hypot(tx - F.x, tz - F.z) < (this.kind === 'chick' ? 0.27 : 0.33)) continue;      // (never into his boots instead)
          const k = Math.min(1, dt * 30); p.x += (tx - p.x) * k; p.z += (tz - p.z) * k; break;
        }
      }
    }
    if (F && !this.busy() && this !== F.hen && !(this.shooT > 0)) {        // right by him: a few quick steps out of his way
      const p = this.root.position, dx = p.x - F.x, dz = p.z - F.z, d = Math.hypot(dx, dz), wide = F.hen && F.hen.train && F.hen.cuddle;      // (him with the peacock: the others give them room)
      if (d < (wide ? 0.85 : 0.42) && !(wide && this.route && Math.hypot(this.target.x - F.x, this.target.z - F.z) > 0.85)) {      // (already on her way off: not sent again, her steps begun anew each time)
        let a0 = d > 1e-3 ? Math.atan2(dx, dz) : this.r() * 6.28, das = [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.2, -2.2];
        if (F.mv && F.dir !== undefined) {         // (he's walking her way: aside, off his line, not on ahead of him to be herded along)
          const rel = Math.atan2(Math.sin(a0 - F.dir), Math.cos(a0 - F.dir));
          if (Math.abs(rel) < 1.9) { const s = rel >= 0 ? 1 : -1, d0 = a0 - F.dir; a0 = F.dir; das = [s * 1.57, s * 1.15, s * 2.0, s * 0.8, s * 2.5, -s * 1.57, -s * 2.0, -s * 1.15, ...das.map(x => x + d0)]; }      // (or, hemmed in, any way out)
        }
        for (const da of das) {
          const x = F.x + Math.sin(a0 + da) * (wide ? 1.1 : 0.75), z = F.z + Math.cos(a0 + da) * (wide ? 1.1 : 0.75);
          if (!this.free(x, z)) continue;
          const r = this.plan([[x, z]]);
          this.act = null; this.wait = 0; this.then = null; this.eatAt = null; this.route = r.length || !wide ? r : [[x, z]]; this.pace = 1.5; this.nextLeg();      // (squeezed in by him and the peacock: straight out)
          this.shooT = 0.9; if (this.plot.corn && this.plot.corn.left) this.feedIn = 1.0 + this.r() * 0.5;
          break;
        }
      }
    }
    if (this.feedIn > 0 && !this.busy() && !this.cuddle) { this.feedIn -= dt; if (this.feedIn <= 0) this.goEat(); }
  }
  // a worm come up in the rain in her pen (farm moments): off to it in a hurry, a peck there; q: where it is (pen frame)
  goWorm(W, q) {
    if (this.busy() || this.cuddle || this.called || this.held) return false;
    const p = this.root.position, dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz), reach = 0.13 * this.rig.scale / 0.5;
    this.eatAt = null; this.act = null; this.wait = 0; this.then = { type: 'peck', left: 0.9, worm: W };
    if (d > reach + 0.05) {
      let sx = q[0] - dx / d * reach, sz = q[1] - dz / d * reach;
      if (!this.free(sx, sz)) { sx = q[0]; sz = q[1]; }
      this.route = this.plan([[sx, sz]]); if (!this.route.length) this.route = [[sx, sz]]; this.pace = this.pers === 'glutton' ? 2.0 : 1.7; this.nextLeg();
    } else { this.root.rotation.y = Math.atan2(dx, dz); this.route = null; this.act = this.then; this.then = null; this.wait = this.act.left + 0.1; }
    return true;
  }
  // corn on the ground: off to the nearest grains (hurrying; the glutton fastest), a good peck there, then the next
  goEat() {
    const C = this.plot.corn; if (!C || this.busy() || this.cuddle) return false;
    const p = this.root.position, g = C.pick(p.x, p.z, this, this.flock);
    if (!g) { this.eatAt = null; if (C.flying) this.feedIn = 0.3; return false; }
    // (a grain gone for again and again, where nobody can stand close enough to peck it: a sparrow has it. 9 Nov 2026: one
    // grain lay on in a corner of a pen for good, the hens going back to it)
    const q = C.g.find(x => x.to === g); if (q && (q.tries = (q.tries || 0) + 1) > 4) { q.eaten = true; return this.goEat(); }
    const dx = g[0] - p.x, dz = g[1] - p.z, d = Math.hypot(dx, dz), reach = 0.13 * this.rig.scale / 0.5;
    this.eatAt = g; this.act = null; this.wait = 0; this.then = { type: 'peck', left: 1.2 + this.r() * 1.2, eat: true };
    if (d > reach + 0.05) {
      let sx = g[0] - dx / d * reach, sz = g[1] - dz / d * reach;
      if (!this.free(sx, sz)) { sx = g[0]; sz = g[1]; }
      this.route = this.plan([[sx, sz]]); this.pace = this.pers === 'glutton' ? 1.9 : this.kind === 'chick' ? 1.3 : 1.55; this.nextLeg();
    } else { this.root.rotation.y = Math.atan2(dx, dz); this.route = null; this.act = this.then; this.then = null; this.wait = this.act.left + 0.1; }
    return true;
  }
  ate() {                                  // the end of a peck: the grains under her beak gone, then on to the next
    const C = this.plot.corn; if (!C) return;
    const p = this.root.position, y = this.root.rotation.y, reach = 0.13 * this.rig.scale / 0.5;
    C.eat(p.x + Math.sin(y) * reach, p.z + Math.cos(y) * reach, 0.1, 4);
    const q = this.eatAt && C.g.find(x => x.to === this.eatAt);      // (the grain she went for, right by her though not quite under her beak: hers too)
    if (q && !q.eaten && Math.hypot(q.to[0] - p.x, q.to[1] - p.z) < 0.32) q.eaten = true;
    this.eatAt = null; if (C.left > 0) this.feedIn = 0.12 + this.r() * 0.35;
  }
  // the farmer crouched in the pen for a cuddle: she hurries over to `spot` and settles there facing him (face: her heading)
  // up and a few steps away from (cx, cz)
  shooFrom(cx, cz) {
    const p = this.root.position, a0 = Math.atan2(p.x - cx, p.z - cz);
    for (const da of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.2, -2.2]) {
      const x = cx + Math.sin(a0 + da) * 0.7, z = cz + Math.cos(a0 + da) * 0.7;
      if (!this.free(x, z)) continue;
      this.act = null; this.wait = 0; this.then = null; this.eatAt = null; this.route = this.plan([[x, z]]); this.pace = 1.5; this.nextLeg(); this.shooT = 0.9;
      return true;
    }
    return false;
  }
  comeForCuddle(spot, face, around) {
    if (this.busy()) return false;
    this.cuddle = { spot, face, ready: false, done: false }; this.eatAt = null; this.feedIn = 0;
    this.act = null; this.wait = 0; this.then = { type: 'cuddle', left: 60 };
    // (from behind him: round him, wide of his feet, never through him)
    let route = this.plan([spot]);
    if (around && route[route.length - 1] !== spot) {
      const ux = spot[0] - around[0], uz = spot[1] - around[1], ul = Math.hypot(ux, uz) || 1, side = a => { const c = Math.cos(a), s = Math.sin(a); return [around[0] + (ux * c - uz * s) / ul * 0.66, around[1] + (ux * s + uz * c) / ul * 0.66]; };
      for (const via of [[side(1.15)], [side(-1.15)], [side(2.4), side(1.15)], [side(-2.4), side(-1.15)]]) {
        if (!via.every(q => this.free(q[0], q[1]))) continue;
        const r = this.plan([...via, spot]); if (r[r.length - 1] === spot && r.length >= via.length + 1) { route = r; break; }
      }
    }
    this.route = route; this.pace = 1.9; this.cuddle.reach = route[route.length - 1] === spot; this.nextLeg();
    return true;
  }
  // walk towards (tx, tz): turn first, then step; obey: keep to the yard and round obstacles
  stepToward(tx, tz, dt, pace = 1, obey = true) {
    const p = this.root.position, dx = tx - p.x, dz = tz - p.z, dist = Math.hypot(dx, dz);
    if (dist < 0.04) return { arrived: true, walking: false };
    const turning = this.turnTo(Math.atan2(dx, dz), dt);
    if (turning.diff < 25 * DEG) {
      const fx = Math.sin(this.root.rotation.y), fz = Math.cos(this.root.rotation.y), s = Math.min(this.speed * pace * dt, dist);
      const nx = p.x + fx * s, nz = p.z + fz * s;
      if (!obey || (this.free(nx, nz) && (this.laying || this.clearAhead(nx, nz, this.root.rotation.y))) || !this.free(p.x, p.z)) { p.x = nx; p.z = nz; return { arrived: false, walking: true }; }
      return { arrived: false, walking: false, blocked: true };
    }
    return { arrived: false, walking: turning.walking };
  }
  turnTo(yaw, dt) {
    let diff = ((yaw - this.root.rotation.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    const step = this.turn * dt;
    this.root.rotation.y += Math.abs(diff) < step ? diff : Math.sign(diff) * step;
    diff = Math.abs(diff) < step ? 0 : Math.abs(diff) - step;
    return { diff, done: diff < 0.02, walking: diff > 2 * DEG };         // little steps on the spot while turning
  }
  // laying: up the ramp and in at the little door, along inside to the nest behind the window, turn to face out and settle on
  // the straw, sit until the egg comes, get up (the egg is in the straw), back out the way she came and down the ramp, sing
  // the egg song, then celebrate in her own way
  startLaying(sit) {
    this.plot.nest.by = this;
    this.laying = { phase: 'go', t: 0, sit: sit ?? 30 + this.r() * 15, shuffle: 4 + this.r() * 4, beat: -1, jump: !!JUMPERS[this.pers] };
    this.act = null; this.route = null; this.wait = 0;
    const f = this.plot.frame; f.updateMatrixWorld(true);                   // inside the house she is in its shade
    this.rig.indoor({ inv: new THREE.Matrix4().copy(f.matrixWorld).invert(), lo: HOUSE_LO, hi: HOUSE_HI });
  }
  // a leap from L.from to L.to over `dur` seconds: crouch, spring (wings beating, legs tucked, neck out), land and settle.
  // The arc is high enough for her feet to clear the window's sill where she crosses the wall. Returns true when done.
  leap(dt, o, G, dur) {
    const L = this.laying, p = this.root.position, u = Math.min(1, L.t / dur), a = smooth01((u - 0.24) / 0.62);
    const F = L.from, T = L.to, sz = Math.min(1.2, this.rig.scale / 0.5);
    if (L.hh === undefined) {                                  // how much higher than the hop's own lift the arc must go
      const aw = Math.min(0.95, Math.max(0.05, (F.z - D2) / (F.z - T.z))), sill = G.win[1] - 0.06;   // her body through the middle of the opening
      let lo = 0, hi = 1;                                       // the hop's own lift runs on straight time: when is she at aw?
      for (let k = 0; k < 20; k++) { const m = (lo + hi) / 2; if (smooth01(m) < aw) lo = m; else hi = m; }
      const base = F.y + (T.y - F.y) * aw + 0.12 * sz * Math.sin(lo * Math.PI);
      L.hh = Math.max(-0.12 * sz * Math.sin(lo * Math.PI), (sill - base) / Math.sin(aw * Math.PI));     // lower for a low window
    }
    p.x = F.x + (T.x - F.x) * a; p.z = F.z + (T.z - F.z) * a;
    p.y = F.y + (T.y - F.y) * a + L.hh * Math.sin(a * Math.PI);
    this.hopT = u < 1 ? u : -1;
    const air = u > 0.2 && u < 0.9;
    o.flap = air && p.z > D2 + 0.06 ? 1 : 0; o.stretch = u < 0.9 ? 1 : 0;       // long and flat from the crouch; wings folded through the window
    this.shadowY = air ? (p.z > D2 ? 0.0 : G.floor + 0.02) : undefined;
    return u >= 1;
  }
  // a scripted walk along points [x, z, y]: she turns to each and walks there (height from point to point: up the ramp)
  walkPath(dt, pace = 0.8, L = this.laying) {
    const p = this.root.position, P = L.path;
    if (!P.length) return { done: true, walking: false };
    const [tx, tz, ty] = P[0], dx = tx - p.x, dz = tz - p.z, dist = Math.hypot(dx, dz);
    if (L.seg === undefined) L.seg = { from: p.clone(), len: Math.max(dist, 1e-3) };
    const t = this.turnTo(Math.atan2(dx, dz), dt * 1.4);
    let walking = t.walking;
    if (t.diff < 30 * DEG || dist < 0.05) {
      const st = Math.min(this.speed * pace * dt, dist); p.x += dx / (dist || 1) * st; p.z += dz / (dist || 1) * st; walking = true;
      const u = 1 - Math.hypot(tx - p.x, tz - p.z) / L.seg.len; p.y = L.seg.from.y + (ty - L.seg.from.y) * Math.min(1, Math.max(0, u));
    }
    if (Math.hypot(tx - p.x, tz - p.z) < 0.02) { p.y = ty; P.shift(); L.seg = undefined; }
    return { done: !P.length, walking };
  }
  layStep(dt) {
    const L = this.laying, p = this.root.position, o = { walking: false, sit: 0, flap: 0, ruffle: 0, sing: 0, cluck: 0, kawk: 0 };
    const next = ph => { L.phase = ph; L.t = 0; L.from = p.clone(); L.yaw0 = undefined; };
    // turning in step with a move (k 0..1), the shorter way round (or dir +1 / -1): in the nest there's no room to turn first
    const swing = (to, k, dir) => {
      if (L.yaw0 === undefined) {
        L.yaw0 = this.root.rotation.y; let d = ((to - L.yaw0 + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        if (dir && Math.sign(d) !== dir && Math.abs(d) > 1e-3) d += dir * 2 * Math.PI;
        L.dyaw = d;
      }
      this.root.rotation.y = L.yaw0 + L.dyaw * k;
    };
    L.t += dt;
    const G = nestOf(this.plot), FL = G.house, NF = G.floor, ground = 0.015;      // the house's floor, the nest's
    const front = [G.pop[0], Math.max(G.foot[1] + 0.16, 1.2)];             // in the yard, in front of the ramp
    const launch = [G.seat[0], D2 + 0.51];                                  // in the yard, in front of the nest window (and its door)
    const inDoor = [G.pop[0], D2 - 0.3], seatY = NF + 0.005;               // inside the pop door, where the passage has room to turn round;
                                                                            // on the nest she sinks into the straw
    // inside, the nest is too small for a hen to turn round just anywhere without her head or tail going through a wall: she
    // comes along the passage (hall) to beside the nest (pre), turns to the window while stepping over behind the seat (stand:
    // standing there her head is still inside), and only moves forward onto the seat as she sits down (her face at the
    // window); getting up she backs off it again
    const hall = [G.seat[0] - 0.3, D2 - 0.24], pre = [G.seat[0] - 0.2, D2 - 0.26], stand = [G.seat[0], D2 - 0.3];
    // the farmer in the pen near where a jumper takes off or lands: she waits for him to move on before she leaps
    const farmerBy = () => { const F = this.plot.farmer; return F && Math.hypot(F.x - launch[0], F.z - launch[1]) < 0.6; };
    const onNest = () => {                                 // forward onto the seat only once she's most of the way down
      const s = this.A.sit, k = smooth01((s - 0.35) / 0.65);
      p.x = G.seat[0]; p.z = stand[1] + (G.seat[1] - stand[1]) * k; p.y = NF + 0.02 + (seatY - NF - 0.02) * s;
    };
    // going through the pop door she stretches her neck out and ducks, from when her head reaches it until she's through
    const atPop = () => p.x < G.inside[0] - 0.05 && p.y > FL - 0.12 && p.z > D2 - 0.36 && p.z < D2 + 0.34;
    switch (L.phase) {
      case 'go': {                                           // across the yard to the foot of the ramp (or below the window)
        if (L.jump && !L.route) L.route = this.plan([launch]);          // a jumper goes round the feeder and the rest to her take-off spot
        const to = L.jump ? (L.route.length > 1 ? L.route[0] : launch) : front, r = this.stepToward(to[0], to[1], dt);
        o.walking = r.walking;
        if (L.jump && r.arrived && L.route.length > 1) { L.route.shift(); break; }
        if (r.arrived || L.t > 25 || (r.blocked && L.t > 4)) {
          if (L.jump && r.blocked && !r.arrived && Math.hypot(p.x - launch[0], p.z - launch[1]) > 0.08) { L.jump = false; L.t = 5; break; }   // can't get there: the ramp
          if (L.jump) { next('aim'); break; }
          next('in'); L.inside = true;
          L.path = [[G.foot[0], G.foot[1], ground], [G.pop[0], G.pop[1], FL], [inDoor[0], inDoor[1], FL], [hall[0], hall[1], FL], [pre[0], pre[1], NF + 0.02]];
        }
        break;
      }
      case 'aim': {                                          // a jumper: faces the window, sizes it up...
        const t = this.turnTo(Math.PI, dt * 1.2); o.walking = t.walking;
        if (t.done && L.t > 0.5 && !farmerBy()) { next('leapin'); L.inside = true; L.to = new THREE.Vector3(G.seat[0], NF + 0.025, D2 - 0.4); }
        break;
      }
      case 'leapin':                                         // ...and jumps straight in at the window, wings beating
        if (this.leap(dt, o, G, 1.0)) { next('turnin'); L.step = 0; }
        break;
      case 'turnin': {                                       // inside: turns round by her left, stepping over that way (where there's
        if (!L.step) {                                       // room) as she turns, then round to face out
          const k = smooth01(L.t / 0.9);
          swing(-Math.PI / 2, k, 1); p.x = L.from.x + (G.seat[0] - 0.2 - L.from.x) * k; p.z = L.from.z + (D2 - 0.34 - L.from.z) * k; o.walking = true;
          if (L.t > 0.9) { L.step = 1; L.t = 0; }
        } else {
          const t = this.turnTo(0, dt * 0.9); o.walking = t.walking;
          if (t.done) next('turn');
        }
        break;
      }
      case 'in': {                                           // up the ramp, in at the pop door (ducking), along inside to the nest
        const r = this.walkPath(dt, L.jump ? 0.5 : 0.75); o.walking = r.walking;
        if (atPop()) o.duck = 1;
        if (r.done) next('turn');
        break;
      }
      case 'turn': {                                         // turn to face out of the window, stepping over behind the seat
        const k = smooth01(L.t / 1.0);
        swing(0, k); p.x = L.from.x + (stand[0] - L.from.x) * k; p.z = L.from.z + (stand[1] - L.from.z) * k;
        p.y = L.from.y + (NF + 0.02 - L.from.y) * k; o.walking = k < 1;
        if (L.t > 1.0) next('settle');
        break;
      }
      case 'unseat': {                                       // getting off the nest: stepping over beside it as she turns to go in
        const k = smooth01(L.t / 1.0);
        swing(-Math.PI / 2, k, -1); p.x = L.from.x + (pre[0] - L.from.x) * k; p.z = L.from.z + (pre[1] - L.from.z) * k;
        p.y = L.from.y + (NF + 0.02 - L.from.y) * k; o.walking = true;
        if (L.t > 1.0) {
          next('out');
          L.path = [[hall[0], hall[1], FL], [inDoor[0] + 0.11, inDoor[1], FL], [G.pop[0], G.pop[1] + 0.02, FL], [G.foot[0], G.foot[1], ground], [front[0], front[1], ground]];
        }
        break;
      }
      case 'settle':                                         // down onto the straw with a wriggle, settling in low (and forward, her
        o.sit = 1; o.brood = 1; o.ruffle = L.t < 1.0 ? 0.45 * Math.sin(L.t / 1.0 * Math.PI) : 0;     // face to the window)
        onNest();
        if (L.t > 1.4) next('sit');
        break;
      case 'sit':                                            // sitting on the nest: now and then a little shuffle and a look out
        o.sit = 1; o.brood = 1; onNest();
        L.shuffle -= dt;
        if (L.shuffle < 0.5 && L.shuffle > 0) o.ruffle = 0.3 * Math.sin(L.shuffle / 0.5 * Math.PI);
        if (L.shuffle <= 0) L.shuffle = 5 + this.r() * 6;
        if (L.broody && L.t > L.sit && this.nightNow(0.1)) L.sit = L.t + 20;          // (hatched in the night: she stays put till morning)
        if (L.t > L.sit) { next('rise'); if (!L.broody) { const n = this.plot.nest; n.count++; n.pop = 0; if (GAME_MODE) gameLaid(this); showEggs(this.plot); } }
        break;
      case 'rise': {                                         // she stands, backing off the seat: the new egg is in the straw
        const n = this.plot.nest; n.pop = Math.min(1, L.t / 0.35); showEggs(this.plot); onNest();
        if (L.t > 1.0) {
          if (L.jump && farmerBy()) break;
          if (L.jump) { next('leapout'); L.to = new THREE.Vector3(G.seat[0], ground, D2 + 0.51); L.hh = undefined; break; }
          next('unseat');
        }
        break;
      }
      case 'leapout':                                        // a jumper leaves the way she came: out of the window and down
        if (this.leap(dt, o, G, 1.0)) { L.inside = false; next('sing'); this.plot.nest.by = null; this.answer(); this.rig.indoor(null); }
        break;
      case 'out': {                                          // back inside, out at the pop door and down the ramp
        const r = this.walkPath(dt, 0.8); o.walking = r.walking;
        if (atPop()) o.duck = 1;
        if (p.z > G.foot[1] - 0.05) L.inside = false;
        if (r.done) { L.inside = false; next('sing'); this.plot.nest.by = null; this.answer(); this.rig.indoor(null); if (L.broody) hatchOut(this); }
        break;
      }
      case 'sing': {                                         // "buk buk buk buk ba-KAWK", her head bobbing, notes rising
        // her song as the recording sings it (sound.js 'egg_<personality>', SONG_CLIP): a bob of the head on each cluck,
        // the beak wide on each ba-KAWK, a note for each (every other one for the quieter ones), a big one for the KAWK
        const [dur, loud] = SONG[this.pers] || SONG.mum, C = SONG_CLIP[this.pers] || SONG_CLIP.mum;
        if (!L.sang) { L.sang = true; this.root.getWorldPosition(_cv); farmSound('egg_' + (SONG_CLIP[this.pers] ? this.pers : 'mum'), _cv.x, _cv.z, 1.3, FARM.level.egg * Math.min(1, loud)); }
        o.sing = Math.min(1, L.t / 0.3) * Math.min(1, (dur - L.t) / 0.3);
        for (const c of C.clucks) { const u = (L.t - c) / 0.13; if (u >= 0 && u < 1) o.cluck = Math.sin(u * Math.PI) * Math.min(1, loud); }
        for (const [a, b] of C.kawks) if (L.t >= a && L.t < b) o.kawk = Math.sin((L.t - a) / (b - a) * Math.PI) * Math.min(1, loud);
        const ev = C.ev || (C.ev = [...C.clucks.map(c => [c, false]), ...C.kawks.map(k => [k[0], true])].sort((a, b) => a[0] - b[0]));
        const beat = ev.filter(e => L.t >= e[0]).length - 1;
        if (beat >= 0 && beat !== L.beat && L.t < dur - 0.2) { L.beat = beat; if (ev[beat][1] || loud > 0.8 || beat % 2 === 0) spawnNote(this, ev[beat][1], loud); }
        if (this.pers === 'diva' && L.t > dur - 0.8) o.flap = Math.sin((L.t - dur + 0.8) / 0.8 * Math.PI);
        if (L.t > dur) this.celebrate();
        break;
      }
    }
    return o;
  }
  // his cock-a-doodle-doo (sound.js 'crow'), heard from further off than the hens; not more than one every 15 seconds
  crowSound() {
    if (!sound || this.kind !== 'rooster') return; const now = performance.now();
    if (now - (this.crowAt ?? -1e9) < 15000) return; this.crowAt = now;
    this.root.getWorldPosition(_cv); farmSound('crow', _cv.x, _cv.z, 1.8);
  }
  // the peacock's call (sound.js 'peacall'): by day only, not more than one every 50 seconds (a tap or the morning: 12);
  // heard from far off, as a real one is
  mayCall(soon) {
    const h = DAY.hour; if (!this.train || h < 6 || h > 20.5 || this.plot.farmer || this.cuddle) return false;
    return (this.A ? this.A.t : 0) - (this.callAt ?? -1e9) > (soon ? 12 : 50);      // (on the farm's own clock)
  }
  callSound() {
    this.callAt = this.A ? this.A.t : 0; this.calls = (this.calls || 0) + 1; if (!sound) return;
    this.root.getWorldPosition(_cv); farmSound('peacall', _cv.x, _cv.z, 2.4);
  }
  answer() {                                                 // the rooster sometimes joins in with a crow
    const roo = this.flock.find(b => b.kind === 'rooster');
    if (roo && !roo.laying && this.r() < 0.55) roo.answerIn = 1.0 + this.r() * 1.2;
  }
  // after the song: each personality has her own way of being pleased with herself
  celebrate() {
    this.laying = null; this.layIn = GAME_MODE ? undefined : 240 + this.r() * 240; this.rig.indoor(null); this.shadowY = undefined;
    const PEN = penOf(this.plot), Y = PEN.yard, p = this.root.position, cx = (Y.min[0] + Y.max[0]) / 2, cz = (Y.min[2] + Y.max[2]) / 2;
    // the nearest free spot in the yard to (x, z)
    const ok = (x, z) => {
      x = Math.max(Y.min[0] + 0.15, Math.min(Y.max[0] - 0.15, x)); z = Math.max(Y.min[2] + 0.15, Math.min(Y.max[2] - 0.15, z));
      for (let r = 0; r < 1.2; r += 0.08) for (let a = 0; a < 6.28; a += r ? 0.5 / r * 0.08 + 0.3 : 7) {
        const qx = x + Math.cos(a) * r, qz = z + Math.sin(a) * r;
        if (this.free(qx, qz)) return [qx, qz];
      }
      return [cx, cz];
    };
    this.route = null; this.pace = 1; this.proudGoal = 0; this.then = null;
    if (this.pers === 'diva') {            // a slow, proud strut round the yard, chest out and head high, then a shake: ta-da
      this.route = [ok(p.x - 0.45, p.z + 0.35), ok(cx - 0.2, cz + 0.35), ok(cx + 0.35, cz + 0.1), ok(p.x, p.z + 0.25)];
      this.pace = 0.55; this.proudGoal = 1; this.then = { type: 'ruffle', left: 0.75 };
    } else if (this.pers === 'brave') {    // marches round the yard on patrol, stopping to look about
      this.route = [ok(Y.max[0], cz), ok(Y.max[0], Y.max[2], 0), ok(cx, Y.max[2]).concat(0.8), ok(Y.min[0], Y.max[2]).concat(0.8), ok(PEN.gate[0], Y.max[2]).concat(1.0)];
      this.pace = 1.15; this.proudGoal = 0.6; this.then = { type: 'flap', left: 0.9 };
    } else if (this.pers === 'glutton') {  // straight to the feeder for a well-earned snack
      const f = PEN.feeder, a = Math.atan2(cx - f[0], cz - f[2]), at = ok(f[0] + Math.sin(a) * 0.36, f[2] + Math.cos(a) * 0.36);
      this.route = [at, [at[0] - Math.sin(a) * 0.07, at[1] - Math.cos(a) * 0.07]];
      this.pace = 1.3; this.then = { type: 'peck', left: 4.5 };
    } else if (this.pers === 'rebel') {    // a hop and a flap, then a dash to the far corner
      this.hopT = 0; this.act = { type: 'flap', left: 0.8 };
      const far = [[Y.min[0], Y.max[2]], [Y.max[0], Y.max[2]], [Y.min[0], Y.min[2]], [Y.max[0], Y.min[2]]].map(c => ok(c[0], c[1]))
        .sort((a, b) => Math.hypot(b[0] - p.x, b[1] - p.z) - Math.hypot(a[0] - p.x, a[1] - p.z))[0];
      this.route = [far, ok(far[0] * 0.7 + cx * 0.3, far[1] * 0.7 + cz * 0.3)];
      this.pace = 1.9; this.then = { type: 'flap', left: 0.8 };
    } else {                               // a good mum: a contented shake, then back to her chicks
      this.act = { type: 'ruffle', left: 0.75 };
      const chick = this.flock.find(b => b.mum === this);
      if (chick) this.route = [ok(chick.root.position.x + 0.25, chick.root.position.z)];
    }
    if (this.route) { this.route = this.plan(this.route); this.nextLeg(); }
    if (this.act) this.wait = this.act.left;
  }
  // a route that goes round the feeder, the water and the hay: where a leg is blocked, a detour point beside it
  plan(points) {
    const out = []; let a = [this.root.position.x, this.root.position.z];
    for (const b of points) {
      if (!this.clearPath(a[0], a[1], b[0], b[1])) {
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
        let m = null;
        for (const d of [0.3, -0.3, 0.5, -0.5, 0.75, -0.75]) {
          const q = [mx + nx * d, mz + nz * d];
          if (this.free(q[0], q[1]) && this.clearPath(a[0], a[1], q[0], q[1]) && this.clearPath(q[0], q[1], b[0], b[1])) { m = q; break; }
        }
        if (!m) continue;                    // no way round: leave that point out
        out.push(m);
      }
      out.push(b); a = b;
    }
    return out;
  }
  nextLeg() {
    const p = this.root.position;
    this.legTime = 0;
    if (this.route && this.route.length) { const n = this.route.shift(); this.target.set(n[0], p.y, n[1]); this.wait = Math.max(this.wait || 0, n[2] || 0); return; }
    this.route = null; this.pace = 1; this.proudGoal = 0;
    if (this.then) { this.act = this.then; this.then = null; this.wait = this.act.left + 0.2; } else this.wait = 0.5 + this.r() * 1.5;
  }
  update(dt) {
    this.phase += dt;
    const A = this.A, k = Math.min(1, dt * 14);
    A.t += dt;
    if (this.hopT >= 0) { this.hopT += dt / 0.8; if (this.hopT >= 1) this.hopT = -1; }        // a hop lasts 0.8 s
    let walking = false, peckGoal = 0, sitGoal = 0, kick = 0, flap = 0, crow = 0, wag = 0, ruffle = 0, song = null, up = 0;
    // bedtime and getting up (coop birds): already night when the page opens, she's in bed; asleep, nothing to do but wake
    if (this.plot.kind === 'coop' && !this.stay) {
      const night = this.nightNow();
      if (!this.looked) { this.looked = true; if (night && !this.laying) this.sleepNow(); }
      if (this.asleep) { if (night || (!this.perched && !doorOpen(this.plot))) return; this.wakeUp(); }          // the door shut: they wait (not the peacock up on his perch)
      else if (night && !this.roost && !this.laying && !this.leaving) { if (this.play) endPlay(this, true); this.goToBed(); }
    }
    if (this.plot.kind === 'coop' && !this.stay) this.penStep(dt);          // the farmer in the pen: keeping clear, corn, a cuddle
    // time to lay? (hens in a coop, one in the nest box at a time; not just before bedtime)
    if (this.layIn !== undefined && !this.laying && !this.roost && !this.stay && !this.play && this.plot.nest && !this.cuddle && !this.called && !this.plot.farmer) {
      this.layIn -= dt;
      if (this.layIn <= 0) { if (!this.plot.nest.by && !this.route && !this.nightNow(0.25)) this.startLaying(); else this.layIn = 8 + this.r() * 12; }
    }
    if (this.route) { this.legTime = (this.legTime || 0) + dt; if (this.legTime > 8) this.nextLeg(); }       // never stuck on a leg
    if (this.answerIn > 0) { this.answerIn -= dt; if (this.answerIn <= 0 && !this.act) { this.act = { type: 'crow', left: 2.0 }; this.wait = Math.max(this.wait, 2.0); } }
    const act = this.act;
    if (this.stray) {                                // (out of her pen, somewhere on the farm: farm moments, strayStep)
      const o = strayStep(this, dt);
      walking = o.walking; peckGoal = o.peck; kick = o.kick; sitGoal = o.sit; ruffle = o.ruffle; flap = o.flap;
      if (kick) { A.kickLeg = o.leg; A.kickT += dt; }
    } else if (this.laying) {
      song = this.layStep(dt);
      walking = song.walking; sitGoal = song.sit; flap = song.flap; ruffle = song.ruffle;
    } else if (this.roost) {
      song = this.roostStep(dt); walking = song.walking; sitGoal = song.sit || 0; flap = song.flap || 0;
    } else if (this.leaving) {
      const o = this.leaveStep(dt);
      if (o && typeof o === 'object') { walking = o.walking; flap = o.flap; } else walking = !!o;
    } else if (this.play) {                          // on the swing, in the dust bath... (play.js)
      const o = playStep(this, dt);
      walking = !!o.walking; sitGoal = o.sit || 0; flap = o.flap || 0; peckGoal = o.peck || 0; ruffle = o.ruffle || 0; kick = o.kick || 0; crow = o.crow || 0; up = o.up || 0;
      if (kick) { A.kickLeg = (A.t % 1.2) < 0.6 ? 0 : 1; A.kickT += dt; }
    } else if (this.worry && !this.cuddle && !this.called && !this.held) {      // (one of her chicks lost out on the farm: worryStep)
      const o = worryStep(this, dt);
      walking = o.walking; up = o.up; flap = o.flap; this.pace = o.walking ? 1.3 : 1;
    } else if (this.flight) {                        // (the peacock boxed in: a flutter up and over to somewhere roomier, flyOut)
      const F = this.flight, p = this.root.position, u = Math.min(1, (F.t += dt) / F.dur), e = u * u * (3 - 2 * u);
      p.x = F.from[0] + (F.to[0] - F.from[0]) * e; p.z = F.from[1] + (F.to[1] - F.from[1]) * e; p.y = 0.015 + Math.sin(u * Math.PI) * 0.38;
      const k = Math.max(0, Math.min(1, (u - 0.12) / 0.3)); this.root.rotation.y = F.from[2] + wrapA(F.to[2] - F.from[2]) * k * k * (3 - 2 * k); this.trainYaw = this.root.rotation.y;      // (round once he's up, his train streaming behind)
      flap = u < 0.9 ? 1 : 0; this.shadowY = 0.015;
      if (u >= 1) {
        p.y = 0.015; this.shadowY = undefined; this.flight = null; this.wait = 0.6; this.trainOk = this.trainYaw = F.to[2]; this.trainAt = [p.x, p.z]; this.target.copy(p);
        if (this.then && this.then.type === 'display') { this.act = this.then; this.then = null; this.wait = this.act.left + 0.2; }      // (down in front of his ice mirror: his fan, for his reflection)
        if (this.cuddle && !this.cuddle.ready && this.then) { this.route = this.plan([this.cuddle.spot]); this.wait = 0.2; this.nextLeg(); }      // (on his way to the farmer: on again from here)
      }
    } else if (this.backing) {                       // (the peacock wedged, facing the fence say: a few small steps backwards first, wayOut)
      const B = this.backing, p = this.root.position, dx = B.to[0] - p.x, dz = B.to[1] - p.z, d = Math.hypot(dx, dz);
      if (d < 0.02 || (B.t += dt) > 4) { this.backing = null; this.wait = Math.min(this.wait, 0.3); }
      else { const s = Math.min(d, this.speed * 0.4 * dt); p.x += dx / d * s; p.z += dz / d * s; walking = true; }
    } else if (act) {
      act.left -= dt;
      if (act.type !== 'crow' && act.type !== 'call' && act.type !== 'flap' && act.type !== 'cuddle' && act.type !== 'display' && this.tooClose()) act.left = Math.min(act.left, 0.05);
      if (act.type === 'cuddle') {                 // settled in front of the farmer, facing him, till he's done (greeting him at the fence: standing)
        const C = this.cuddle, G = C && C.greet; sitGoal = G || (C && C.dig) || this.train ? 0 : 1;      // (the peacock stands to be stroked)
        if (C && !C.done) {
          if (C.follow && this.plot.farmer) { const F = this.plot.farmer, d = F.dir || 0; C.spot = [F.x - Math.sin(d) * 0.45, F.z - Math.cos(d) * 0.45]; C.face = Math.atan2(F.x - C.spot[0], F.z - C.spot[1]); }      // (Follow me: half a metre behind him, wherever he goes: tricks)
          const p = this.root.position, off = G || C.carry ? 0 : Math.hypot(C.spot[0] - p.x, C.spot[1] - p.z);
          if (C.carry) { const K = C.carry; p.set(K.x, K.y, K.z); this.root.rotation.y = K.yaw; if (K.flap) { flap = 1; sitGoal = 0; } }      // (in his arms, or on the way up or down; hopping up: wings going)
          else if (C.hop) {                        // (no way through on foot: a flutter over to him, wings going)
            const H = C.hop, u = Math.min(1, (H.t += dt) / 0.75), e = u * u * (3 - 2 * u);
            p.x = H.from[0] + (C.spot[0] - H.from[0]) * e; p.z = H.from[1] + (C.spot[1] - H.from[1]) * e; p.y = 0.015 + Math.sin(u * Math.PI) * 0.26;
            this.root.rotation.y = Math.atan2(C.spot[0] - H.from[0], C.spot[1] - H.from[1]); flap = 1; sitGoal = 0; this.shadowY = 0.015;
            if (u >= 1) { C.hop = null; p.y = 0.015; this.shadowY = undefined; }
          } else if (off > 0.06) {                 // (not quite there yet: the last little steps up to him; following him: keeping up)
            const r = this.stepToward(C.spot[0], C.spot[1], dt, C.follow ? 1.8 : 0.8, !(C.stuck > 1.2)); walking = r.walking; C.stuck = r.blocked || C.stuck > 1.2 ? (C.stuck || 0) + dt : 0; sitGoal = 0;
            if (C.stuck > 2.2 && !G) { C.hop = { t: 0, from: [p.x, p.z] }; C.stuck = 0; C.hopped = (C.hopped || 0) + 1; }      // (stuck behind him or something: hop it)
          } else this.turnTo(C.face, dt);
          if (C.follow) sitGoal = 0;                  // (following him: on her feet)
          C.ready = off < 0.12; if (G) { if (!G.t) heartOver(this); G.t += dt; if (G.t > 2.6) C.done = true; }
          if (C.dig && !C.carry) {                 // (worms for him, penSpec dig: two kicks back, head down to peck one up, head up with it)
            const t = C.dig.t;
            if (t < 0.9) { kick = 1; A.kickLeg = t < 0.45 ? 0 : 1; A.kickT += dt; } else if (t < 1.3) peckGoal = 1;
          }
        } else act.left = 0;
      }
      if (act.type === 'peck') peckGoal = (act.left % 0.55) > 0.24 ? 1 : 0.3;
      if (act.type === 'scratch') {                // two kicks back, a step back, then a look at what turned up
        if (act.left > 0.9) { kick = 1; A.kickLeg = act.leg; A.kickT += dt; } else peckGoal = (act.left % 0.45) > 0.2 ? 1 : 0.4;
      }
      if (!act.dur) act.dur = act.left + dt;
      if (act.type === 'flap') flap = Math.sin(Math.max(0, Math.min(1, (act.dur - act.left) / act.dur)) * Math.PI);
      if (act.type === 'crow') { const t = act.dur - act.left; flap = t < 0.45 ? Math.sin(t / 0.45 * Math.PI) : 0; crow = t < 0.45 ? 0 : Math.min(1, (t - 0.45) / 0.25) * Math.min(1, act.left / 0.3); if (t >= 0.3 && !act.heard) { act.heard = true; this.crowSound(); } }
      if (act.type === 'call') {                   // his call: neck up, head back, beak wide (the crow's pose, without a flap)
        const t = act.dur - act.left; crow = Math.min(1, t / 0.3) * Math.min(1, act.left / 0.35);
        if (t >= 0.25 && !act.heard) { act.heard = true; this.callSound(); }
      }
      if (act.type === 'rest') { sitGoal = this.train ? 0 : 1; wag = 0; }      // (the peacock rests standing: his heavy train lies as it is)
      if (act.type === 'display' && !act.ready) {         // (round to face the way he'll show it off, first)
        const t = act.face === undefined ? { diff: 0, walking: false } : this.turnTo(act.face, dt * 0.6); walking = t.walking; act.left += dt;
        if (t.diff < 0.03 || (act.turning = (act.turning || 0) + dt) > 4) act.ready = true;
      } else if (act.type === 'display' && this.A.fan > 0.85 && act.left > 2.2) {      // (on parade with his fan open, Audrey 31 Oct: round slowly to show it off one way and the other, a few proud steps)
        const M = act.move || (act.move = { t: 0.8 + this.r() * 1.2 }), p = this.root.position, y0 = this.root.rotation.y;
        if (M.yaw === undefined && !M.to && (M.t -= dt) <= 0) {
          M.t = 1.0 + this.r() * 1.6;
          if (this.r() < 0.55) {      // (round, slowly, as far as there's room for his fan all the way)
            const da = (this.r() < 0.5 ? -1 : 1) * (0.6 + this.r() * 0.9);
            let ok = this.trainClear(p.x, p.z, y0 + da, false); for (let k = 1; k <= 6 && ok; k++) ok = this.fanClear(y0 + da * k / 6);      // (and room for his train to come down there after)
            if (ok) M.yaw = y0 + da;
          } else {      // (a few slow steps on)
            const d = 0.25 + this.r() * 0.25, q = [p.x + Math.sin(y0) * d, p.z + Math.cos(y0) * d];
            if (this.free(q[0], q[1]) && this.fanClear(y0, q) && this.fanClear(y0, [(p.x + q[0]) / 2, (p.z + q[1]) / 2]) && this.trainClear(q[0], q[1], y0, false)) M.to = q;
          }
        }
        if (M.yaw !== undefined) { const t = this.turnTo(M.yaw, dt * 0.18); walking = t.walking; if (t.done) M.yaw = undefined; }
        else if (M.to) {
          const dx = M.to[0] - p.x, dz = M.to[1] - p.z, d = Math.hypot(dx, dz), s = Math.min(d, this.speed * 0.35 * dt);
          if (d < 0.02) M.to = null; else { p.x += dx / d * s; p.z += dz / d * s; walking = true; this.proudGoal = 1; }
        }
        if (!M.to) this.proudGoal = 0.6;
      }
      if (act.type === 'ruffle') ruffle = Math.sin(Math.max(0, Math.min(1, (act.dur - act.left) / act.dur)) * Math.PI);
      if (act.left <= 0) {
        this.act = null; this.wait = Math.min(this.wait, 0.2 + this.r() * 0.6); this.acted = true;
        if (act.eat) this.ate();
        if (act.worm) wormEaten(act.worm, this);      // (a worm up in the rain, in her pen: hers, if it's still there)
        if (act.type === 'cuddle') { this.cuddle = null; this.act = { type: 'ruffle', left: 0.75 }; this.wait = 0.9; }      // a happy shake
        if (act.next) { this.act = act.next; this.wait = Math.max(this.wait, act.next.left); }      // (what comes after: the morning's fan after his call)
      }
    } else if (this.wait > 0) {
      if (this.held) { this.wait = Math.max(this.wait, 0.6); const t = this.turnTo(Math.atan2(VIEW_DIR.x, VIEW_DIR.z) - this.plot.group.rotation.y, dt * 0.8); walking = t.walking; }     // (her card's open: she stays and faces you)
      if (this.wait > 0.3 && this.tooClose()) this.wait = 0.3;
      this.wait -= dt;
      const toy = this.wait <= 0 && !this.route && !this.acted && !this.held ? wantPlay(this) : null;
      if (toy && startPlay(this, toy)) this.wait = 0;                // off to play (play.js)
      else if (this.wait <= 0 && !this.route) {
        const next = this.acted ? null : this.chooseAct();          // after doing something, she walks on
        this.acted = false;
        if (next && !(next.type !== 'flap' && next.type !== 'crow' && this.tooClose())) { this.act = next; this.wait = 0.4 + this.r() * 1.0; }
        else this.pickTarget();
      }
    } else {
      const p = this.root.position, dx = this.target.x - p.x, dz = this.target.z - p.z, dist = Math.hypot(dx, dz);
      if (dist < 0.04) { if (this.route) this.nextLeg(); else { this.wait = 0.5 + this.r() * 2.0; wag = 1; } }
      else {
        const want = Math.atan2(dx, dz);
        let diff = ((want - this.root.rotation.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
        const step = this.turn * dt;
        this.root.rotation.y += Math.abs(diff) < step ? diff : Math.sign(diff) * step;
        diff = Math.abs(diff) < step ? 0 : diff - Math.sign(diff) * step;
        const facing = Math.abs(diff) < 25 * DEG;
        if (facing && this.someoneAhead() && !(this.route && this.legTime > 1.2)) this.wait = this.route ? 0.15 : 0.3 + this.r() * 0.6;      // on parade she doesn't wait long
        else if (facing) {
          const fx = Math.sin(this.root.rotation.y), fz = Math.cos(this.root.rotation.y), s = Math.min(this.speed * (this.pace || 1) * dt, dist);
          const nx = p.x + fx * s, nz = p.z + fz * s;
          if ((this.free(nx, nz) && this.clearAhead(nx, nz, this.root.rotation.y)) || !this.free(p.x, p.z)) { p.x = nx; p.z = nz; walking = true; }
          else if (this.route) {                       // on parade: step round whatever is in the way
            for (const da of [0.6, -0.6, 1.1, -1.1, 1.6, -1.6]) {
              const a = this.root.rotation.y + da, sx = p.x + Math.sin(a) * s, sz = p.z + Math.cos(a) * s;
              if (this.free(sx, sz) && this.clearAhead(sx, sz, this.root.rotation.y)) { p.x = sx; p.z = sz; walking = true; break; }
            }
            if (!walking) { this.wait = 0.3; if (this.train && this.legTime > 2) this.nextLeg(); }      // (the peacock: on to the next leg sooner, his train in the way)
          } else { this.wait = 0.5; if (this.train && (this.blockedN = (this.blockedN || 0) + 1) > 2) { this.blockedN = 0; this.target.copy(p); } }      // (the peacock, his train in the way of getting there: somewhere else)
        } else walking = Math.abs(diff) > 2 * DEG;      // little steps on the spot while turning
      }
    }
    // looking round while standing: a new glance now and then, and a curious head tilt
    this.look.next -= dt;
    if (this.look.next <= 0) {
      this.look.next = 0.6 + this.r() * 1.8;
      const busy = walking || peckGoal > 0;
      this.look.yaw = busy ? 0 : (this.r() - 0.5) * 1.3; this.look.tilt = busy ? 0 : (this.r() < 0.35 ? (this.r() - 0.5) * 0.7 : 0);
    }
    A.lookYaw += (this.look.yaw - A.lookYaw) * Math.min(1, dt * 8); A.lookTilt += (this.look.tilt - A.lookTilt) * Math.min(1, dt * 6);
    if (this.trainBlocked > 0) {      // (the peacock held up by his train a moment: he stands, he doesn't step on the spot; on his way again, his legs at once, Audrey 1 Nov: "he walks for a second and then just slides")
      const q = this.root.position, at = this.blockedAt;
      if (at && Math.hypot(q.x - at[0], q.z - at[1]) > 0.008) this.trainBlocked = 0; else { this.trainBlocked -= dt; walking = false; }
    }
    A.walk += ((walking ? 1 : 0) - A.walk) * Math.min(1, dt * 10);
    const pace = this.pace || 1;
    const dph = walking ? dt * this.stepRate * (pace > 1 ? pace : 0.6 + 0.4 * pace) : 0;
    A.phase += dph;
    { const q = this.root.position, L = this.lastStepAt || (this.lastStepAt = [q.x, q.z]), mv = Math.hypot(q.x - L[0], q.z - L[1]); L[0] = q.x; L[1] = q.z;      // (how far he goes per step: the peafowl's strides as long, birds.js)
      A.vpr = (A.vpr || 0) + ((dph > 0 ? Math.min(0.1, mv / dph / (this.root.scale.x || 1)) : 0) - (A.vpr || 0)) * Math.min(1, dt * 8); }      // (a young bird's: by her own size)
    A.peck += (peckGoal - A.peck) * Math.min(1, dt * (peckGoal > A.peck ? 22 : 12));
    A.sit += (sitGoal - A.sit) * Math.min(1, dt * 3.5);
    A.kick += (kick - A.kick) * k; if (!kick) A.kickT = 0;
    A.flap += (flap - A.flap) * Math.min(1, dt * 20); A.crow += (crow - A.crow) * Math.min(1, dt * 10);
    A.wag += (wag - A.wag) * Math.min(1, dt * 3); if (!wag) A.wag *= 0.98;
    A.ruffle += (ruffle - A.ruffle) * Math.min(1, dt * 18);
    A.up = (A.up || 0) + (up - (A.up || 0)) * Math.min(1, dt * 9);      // (looking up: the Glutton at her apple tree)
    // how fast she is turning (the tail swings out the other way)
    let dy = this.root.rotation.y - this.lastYaw; this.lastYaw = this.root.rotation.y;
    dy = ((dy + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    A.turn += ((dt > 0 ? dy / dt : 0) - A.turn) * Math.min(1, dt * 12);
    A.hopT = this.hopT; A.dt = dt;
    A.sing = song ? song.sing : 0; A.cluck = song ? song.cluck : 0; A.kawk = song ? song.kawk : 0;
    A.brood = (A.brood || 0) + ((song && song.brood ? 1 : 0) - (A.brood || 0)) * Math.min(1, dt * 3);
    A.duck = (A.duck || 0) + ((song && song.duck ? 1 : 0) - (A.duck || 0)) * Math.min(1, dt * 7);
    A.stretch = (A.stretch || 0) + ((song && song.stretch ? 1 : 0) - (A.stretch || 0)) * Math.min(1, dt * 14);
    if (A.sing > 0) { A.lookYaw *= 0.8; A.lookTilt *= 0.8; }
    A.proud = (A.proud || 0) + ((this.proudGoal || 0) - (A.proud || 0)) * Math.min(1, dt * 3);
    if (this.train && this.plot.kind === 'coop') {
      this.fanGoal = this.act && this.act.type === 'display' && this.act.ready && this.act.left > 1.0 && !this.roost && !this.plot.farmer && !this.called && !this.cuddle && this.fanClear() ? 1 : 0;      // (down again when the farmer comes into the pen)      // (his fan up while he shows off, down again a second before the end)
      if (!this.trainSettled && !this.roost && !this.asleep && !this.stay) { this.trainSettled = true; this.settleTrain(); }
      const p = this.root.position, y = this.root.rotation.y;
      if (!this.roost && !this.asleep && !this.stay && !this.flight) {      // (he never swings his train through the fence, the house, a hen...: if he would, he doesn't turn)
        const y0 = this.trainOk, q0 = this.trainAt, t0 = this.trainY;      // (where he was and faced a moment ago, and his train lay)
        const an = this.anchor || (this.anchor = [p.x, p.z, y]);      // (where he last got to: stillSince, how long he's been stuck there)
        if (this.stillSince === undefined || Math.hypot(p.x - an[0], p.z - an[1]) > 0.1 || Math.abs(wrapA(y - an[2])) > 0.35) { an[0] = p.x; an[1] = p.z; an[2] = y; this.stillSince = A.t; }
        const t1 = A.fan > 0.3 ? y : this.backing ? t0 : q0 ? this.trainNext(t0, y, Math.hypot(p.x - q0[0], p.z - q0[1])) : y;      // (stepping back: his train shifted straight back)
        let clamp = false;
        if (A.fan <= 0.3 && y0 !== undefined && (t1 !== t0 || y !== y0 || q0[0] !== p.x || q0[1] !== p.z)) {
          const st = this.trainClear(p.x, p.z, t1, false, y), full = st && this.trainClear(p.x, p.z, t1, true, y);
          if (!full) { const s0 = this.trainClear(q0[0], q0[1], t0, false, y0), f0 = s0 && this.trainClear(q0[0], q0[1], t0, true, y0); clamp = (!st && s0) || (st && f0); }      // (through the fence, the house, the swing...; or over one of the others: not if it wasn't a moment ago)
        }
        if (clamp) {
          this.root.rotation.y = y0; this.lastYaw = y0; p.x = q0[0]; p.z = q0[1]; this.trainBlocked = 0.3; this.blockedAt = [q0[0], q0[1]];
          if ((this.trainStuck = (this.trainStuck || 0) + dt) > 0.6 && !this.act && !this.laying) {
            const q = this.wayOut();      // (wedged, his train only lying the one way: a few steps on first, then on where he was going: called over by the farmer, say)
            if (!q && A.t - (this.stillSince ?? A.t) > 6 && this.flyOut()) this.trainStuck = 0;      // (boxed in for good, stuck there a while: a flutter over to somewhere roomier)
            // (then on where he was going if the farmer's called him; else somewhere else: back to the same place, he'd only be
            // wedged again, to and fro on the spot, Audrey 31 Oct: "Tail gets weird turns")
            else if (q && q.back) { this.trainStuck = 0; this.backing = { to: q.back, t: 0 }; if (!this.cuddle && !this.called) { this.route = null; this.target.set(q.back[0], p.y, q.back[1]); } }
            else if (q) { this.trainStuck = 0; if (Math.hypot(this.target.x - p.x, this.target.z - p.z) > 0.1 && (this.cuddle || this.called)) this.route = [[this.target.x, this.target.z], ...(this.route || [])]; else if (!this.cuddle && !this.called) this.route = null; this.target.set(q[0], p.y, q[1]); }
            else if (!this.cuddle && !this.called) { this.trainStuck = 0; this.route = null; this.target.copy(p); this.wait = 0.2; }
          }
        } else { this.trainStuck = 0; this.trainYaw = t1; }
        // (his train somewhere it shouldn't be all the same, a while (put down there, the farmer's spots worked out after): a flutter over)
        if (!this.trainClear(p.x, p.z, this.trainY, false, this.root.rotation.y)) { if ((this.unclearT = (this.unclearT || 0) + dt) > 3 && !this.cuddle && !this.called && !this.laying && this.flyOut()) this.unclearT = 0; }
        else this.unclearT = 0;
        this.trainOk = this.root.rotation.y; this.trainAt = [p.x, p.z];
      }
    }
    A.fan = (A.fan || 0) + ((this.fanGoal || 0) - (A.fan || 0)) * Math.min(1, dt * 2.2);      // (a peacock showing off: his train raised in a fan)
    A.hang = (A.hang || 0) + ((this.hangGoal || 0) - (A.hang || 0)) * Math.min(1, dt * 3);      // (roosting: his train hanging from his perch)
    if (this.train) { if (this.roost || this.asleep || A.fan > 0.3) this.trainYaw = this.root.rotation.y; A.bend = wrapA(this.trainY - this.root.rotation.y); }      // (his train swung round behind him)
    if (this.trainShadow) {
      const T = this.trainShadow, b = A.bend || 0; T.material.opacity = 0.85 * (1 - A.fan) * (1 - A.hang); T.visible = A.fan < 0.98 && A.hang < 0.9;
      const a0 = TRAIN_SPLIT[0] * b, a1 = (TRAIN_SPLIT[0] + TRAIN_SPLIT[1]) * b, j = TRAIN_J[0], e = 0.38 - j;      // (swung round with it, along its curve)
      T.position.set(-Math.sin(a0) * j - Math.sin(a1) * e, -0.011, -TRAIN_ROOT - Math.cos(a0) * j - Math.cos(a1) * e); T.rotation.set(-Math.PI / 2, 0, a1);
    }
    if (this.posterPose) this.posterPose(A, dt);            // (the welcome picture: a pose held just so)
    this.rig.pose(A);
  }
}

// every breed and Silkie colour standing in rows on open grass beside the village, for a close look (?lineup)
let lineup = null;
function buildLineup() {
  const c = villageCentre().add(new THREE.Vector3(32, 0, 32));
  const frame = new THREE.Group(); frame.position.copy(c); frame.rotation.y = 45 * DEG; scene.add(frame);      // rows run across the screen
  lineup = { kind: 'lineup', frame, birds: [], centre: c };
  plots.push(lineup);
  const r = rng(99), yaw = 0;
  const row = (z, list, step) => list.forEach(([breed, kind, colour], i) => {
    const b = new Bird(lineup, breed, kind, colour, [(i - (list.length - 1) / 2) * step, 0, z], yaw + (r() - 0.5) * 0.6, r);
    b.stay = true; lineup.birds.push(b);
  });
  const only = params.get('breeds'), breeds = ALL_BREEDS.filter(b => b !== 'sil' && (!only || only.split(',').includes(b)));      // (?breeds=pol,aya: just those)
  row(1.2, breeds.flatMap(b => [[b, 'hen'], [b, 'rooster'], [b, 'chick']]), only ? 0.75 : 0.45);
  if (params.has('fan')) for (const b of lineup.birds) if (b.breed === 'pea' && b.kind === 'rooster') b.fanGoal = 1;      // (?lineup&breeds=pea&fan: the peacock showing off)
  if (params.has('hang')) for (const b of lineup.birds) if (b.breed === 'pea' && b.kind === 'rooster') b.hangGoal = 1;      // (&hang: his train as it hangs from his perch)
  if (!only) {
    row(0.45, SILKIE.map(c => ['sil', 'chick', c]), 0.45);
    row(-0.1, SILKIE.map(c => ['sil', 'hen', c]), 0.45);
    row(-0.75, SILKIE.map(c => ['sil', 'rooster', c]), 0.45);
    row(-1.4, POL_COLOURS.flatMap(c => [['pol', 'hen', c], ['pol', 'rooster', c], ['pol', 'chick', c]]), 0.45);      // (the Polish's shelf colours, 22 Nov 2026)
  }
  allBirds.push(...lineup.birds);
  frame.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ ?poster: the stage for the game's welcome picture (Audrey, 24 Oct:
// "an image that would represent the game with a farmer, few chickens from different breeds, the geese, the dog. All of them
// together and interacting needs to be funny"). Breakfast at the Red Barn: the farmer throws the corn and the hens of every
// breed rush in to peck it up; the Rhode Island Red rooster crows from the top of a round bale; Gertrude hisses, wings out,
// at Biscuit, who answers with a delighted play bow, a chick riding on his back; Hector honks his support from behind her.
// Out on the grass past the village (as the line-ups), its own little set round it. gamefilm-style scripts pose and shoot it.
let poster = null, intro = null;             // (intro: the onboarding pictures' stage, ?intro=1..4: intro.js)
function buildPoster(joints) {
  const O = villageCentre().add(new THREE.Vector3(32, 0, 32)), r = rng(123);
  const g = new THREE.Group(); g.position.copy(O); g.rotation.y = 45 * DEG; scene.add(g); g.updateMatrixWorld(true);     // (its +z towards the camera)
  const set = [];
  const prop = (name, x, z, deg = 0, s = 1) => { if (!parts[name]) return null; const m = part(name); m.position.set(x, 0, z); m.rotation.y = deg * DEG; m.scale.setScalar(s); still(m, true, true); g.add(m); set.push(m); return m; };
  prop('house_rir', -0.35, -2.75, 0); prop('round_bale', 0.6, -1.25, 75); prop('wheelbarrow', 1.75, -1.45, -35); prop('flower_pots', 0.75, -2.35, 0);
  prop('tree_apple', 2.4, -3.6, 0); prop('tree_a', -2.9, -3.8, 40); prop('bush_a', 1.7, -2.6, 0, 0.8); prop('bush_b', -2.1, -2.2, 0, 0.7);
  prop('bush_b', 3.5, 0.5, 30, 0.75); prop('bush_a', -3.4, 0.9, 0, 0.7); prop('flower_pots', 3.0, -0.9, 20, 0.9);     // (the sides, for the wide picture)
  for (let i = 0; i < 110; i++) { const a = r() * 6.28, d = 0.8 + r() * 4.2, x = Math.cos(a) * d * 1.3, z = Math.sin(a) * d - 0.4; if (Math.abs(x) < 1.6 && z > -0.9 && z < 1.6) continue; prop(['grass_tuft_0', 'grass_tuft_1', 'grass_tuft_2', 'flower_daisy', 'flower_butter'][i % 5], x, z, r() * 360, 0.8 + r() * 0.5); }
  const plot = { kind: 'lineup', frame: g, birds: [], centre: O, poster: true };
  plots.push(plot);
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const bird = (breed, kind, colour, x, z, tx, tz, act) => { const b = new Bird(plot, breed, kind, colour, [x, 0, z], face(x, z, tx, tz), r); b.stay = true; b.posterAct = act; plot.birds.push(b); return b; };
  const rooster = bird('rir', 'rooster', null, 0.6, -1.25, 0.2, 2, 'crow');
  // (the hens, each busy in her own space: the Orpington and the Brahma in a tug of war over a worm, the Cream Legbar
  // leaping in, wings wide, the black Silkie scratching the corn heap so the grains fly, the white Silkie running in late)
  const C = [-0.2, 0.85];
  const orp = bird('orp', 'hen', null, -0.7, 1.28, 1, 1.28, null), bra = bird('bra', 'hen', null, 0.02, 1.28, -1.5, 1.28, null);
  const leg = bird('leg', 'hen', null, 1.62, 1.92, 0.6, 2.75, null), blk = bird('sil', 'hen', 'black', 0.92, 1.02, 2.2, 1.1, null);
  const wht = bird('sil', 'hen', 'white', -0.42, 0.62, -1.4, 0.75, null);
  const hens = [orp, bra, leg, blk, wht];
  const hold = (b, f) => { b.posterPose = f; };
  // the tug of war: the worm in the bill, leaning back hard, wings half out for balance
  for (const b of [orp, bra]) hold(b, A => { A.peck = 0.32; A.walk = 0; A.flap = 0.35; A.wag = 0.5; A.lookYaw = 0; A.lookTilt = 0.12; });
  // the Legbar in mid-leap: legs tucked, wings wide (A.t: the moment in the beat they're fully open)
  hold(leg, (A, dt) => { A.hopT = 0.52; A.flap = 1; A.t = 2.3; A.peck = 0; A.lookYaw = 0; A.lookTilt = 0; A.walk = 0; });
  // the black Silkie scratching: a kick back, head down at the heap
  hold(blk, A => { A.kick = 1; A.kickT = 0.18; A.kickLeg = 1; A.peck = 0.35; A.walk = 0; A.flap = 0; });
  // the white Silkie jumping up to catch a grain out of the air, beak up
  hold(wht, A => { A.hopT = 0.5; A.crow = 0.75; A.flap = 0.6; A.t = 2.3; A.peck = 0; A.walk = 0; A.lookYaw = 0; A.lookTilt = 0.1; });
  const chick = bird('sil', 'chick', 'buff', 1.2, 0.9, 1.5, 2, null);
  const hatHen = bird('sil', 'hen', 'buff', -1.0, 0.1, 0.5, 2, 'rest');          // (a Silkie sitting on his hat, quite at home)
  allBirds.push(...plot.birds);
  const farmer = new Farmer(g, 'm', nightGrade, r); farmer.pos.set(-1.15, 0, -0.05); farmer.root.rotation.y = 0.85;
  const gert = new Goose(g, 'embden', r), hector = new Goose(g, 'toulouse', r);
  gert.pos.set(2.2, 0, 0.16); gert.heading = -1.5;      // (a good beak's length between her and his nose: Audrey, "should not be almost touching the dog")
  gert.task = GOOSE_POSE.hiss;
  hector.pos.set(1.62, 0, -1.08); hector.heading = -2.2; hector.task = GOOSE_POSE.honk;
  for (const m of [gert, hector]) m.root.traverse(o => { if (o.material) for (const x of [].concat(o.material)) nightGrade(x); });
  const dog = new PosterDog(g, 0.86, 0.1, 1.58, joints, r);
  // the corn: a handful in the air, from his hand towards the hens, and some already down
  const grain = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshLambertMaterial({ color: '#e8b84e' }), 60);
  grain.castShadow = true; grain.frustumCulled = false; g.add(grain); nightGrade(grain.material);
  // the worm the two of them are tugging at (pink, stretched between their bills, a little sag)
  const worm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(), new THREE.Vector3(1, 0, 0)), 8, 0.012, 6), new THREE.MeshStandardMaterial({ color: '#d9776f', roughness: 0.5 }));
  worm.castShadow = true; g.add(worm); nightGrade(worm.material);
  poster = { g, set, birds: plot.birds, rooster, hens, orp, bra, leg, blk, wht, worm, chick, hatHen, farmer, gert, hector, dog, grain, t: 0, toss: 0.62, r };
  tickPoster(0);
}
// the tip of a bird's bill, world (the frontmost point of what the head bone carries, found once); back: that far behind it
function billTip(b, back = 0) {
  if (b.isGoose) { b.root.updateMatrixWorld(true); return b.rig.bones.head.localToWorld(b.rig.bill.clone()); }      // (a call duck: her rig knows its bill's tip)
  if (!b.billAt) {
    const m = b.rig.mesh, g = m.geometry, sk = m.skeleton, hi = sk.bones.indexOf(b.rig.bones.head);
    const pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, best = new THREE.Vector3(0, 0, -1e9);
    for (let i = 0; i < pos.count; i++) {
      let w = 0; for (let k = 0; k < 4; k++) if (si.getComponent(i, k) === hi) w += sw.getComponent(i, k);
      if (w > 0.6 && pos.getZ(i) > best.z) best.fromBufferAttribute(pos, i);
    }
    b.billAt = best.applyMatrix4(m.bindMatrix).applyMatrix4(sk.boneInverses[hi]);
  }
  const h = b.rig.bones.head; b.root.updateMatrixWorld(true);
  const v = h.localToWorld(b.billAt.clone());
  if (back) { const w = h.localToWorld(b.billAt.clone().add(new THREE.Vector3(0, 0, -1))); v.add(w.sub(v).normalize().multiplyScalar(back)); }
  return v;
}
function placeGrain(hand) {           // hand: his throwing hand (the stage's frame); the corn: out of his hand in an arc, one grain just over
  const P = poster, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), r = rng(7), to = [1.16, 1.04];   // the white Silkie's beak; a heap the black Silkie is scratching, the grains she kicks flying behind her
  const bill = P.whtBill || new THREE.Vector3(-0.42, 0.6, 0.62);
  for (let i = 0; i < 60; i++) {
    let x, y, z;
    if (i === 0) { x = bill.x + 0.02; y = bill.y + 0.07; z = bill.z + 0.01; }
    else if (i < 16) { const u = 0.12 + 0.75 * r(), spread = (r() - 0.5) * 0.2 * u;                // in the air: an arc from his hand towards her
      x = hand.x + (bill.x - hand.x) * u * 1.3 + spread; z = hand.z + (bill.z - hand.z) * u * 1.3 - spread * 0.5; y = hand.y + Math.sin(u * Math.PI) * 0.18 - u * u * (hand.y - bill.y) * 0.9 + (r() - 0.5) * 0.04; }
    else if (i < 28) { const u = 0.2 + 0.8 * r(), sp = (r() - 0.5) * 0.18;                             // kicked up behind the black Silkie
      x = 0.86 - 0.36 * u; z = 1.0 + sp - 0.03 * u; y = 0.04 + Math.sin(u * Math.PI) * 0.17 + r() * 0.03; }
    else { const a = r() * 6.28, d = Math.sqrt(r()) * 0.16; x = to[0] + Math.cos(a) * d; z = to[1] + Math.sin(a) * d * 0.7; y = 0.012; }      // the heap
    m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(r() * 3, r() * 3, r() * 3)), new THREE.Vector3(0.011, 0.008, 0.009));
    P.grain.setMatrixAt(i, m);
  }
  P.grain.instanceMatrix.needsUpdate = true;
}
function tickPoster(dt) {
  const P = poster; P.t += dt;
  for (const b of P.birds) if (b.posterAct && (!b.act || b.act.type !== b.posterAct)) b.act = { type: b.posterAct, left: b.posterAct === 'flap' ? 1.1 : 40 + b.r() * 0.55 };          // (pecking out of step)
  P.rooster.root.position.y = (P.baleTop ?? 0.62);
  P.g.updateMatrixWorld(true);
  const hat = P.farmer.rig.B.hat.getWorldPosition(new THREE.Vector3()); P.g.worldToLocal(hat); P.hatHen.root.position.set(hat.x, hat.y + (P.hatUp ?? 0.16), hat.z);
  if (!P.grained || dt === 0) { const h = P.farmer.rig.B.wristR.getWorldPosition(new THREE.Vector3()); P.g.worldToLocal(h); placeGrain(h); P.grained = P.t > 2; }
  // the farmer throwing: his arm out at the moment of letting go (toss: how far through the throw), grinning, an eye on the goose
  P.farmer.want = { pose: 'feed', face: 'happy', props: { pail: true }, anim: (Q, F) => { const u = P.toss; Q.shR[1] += -30 * Math.sin(u * Math.PI); Q.elR[1] += 20 * Math.sin(u * Math.PI); Q.wrR[1] += -30 * Math.sin(u * Math.PI); F.look = P.look || [0.15, 0.8]; Q.head[2] += 6; Q.head[1] -= 6; } };
  if (dt > 0) { P.farmer.update(dt); P.gert.update(dt); P.hector.update(dt); P.dog.update(dt); }
  // the Legbar up in the air; the tug of war's worm from bill to bill
  P.leg.root.position.y = P.legUp ?? 0.24; P.wht.root.position.y = P.whtUp ?? 0.1;
  P.g.updateMatrixWorld(true); P.whtBill = P.g.worldToLocal(billTip(P.wht));
  for (const b of [P.orp, P.bra]) { b.root.rotation.x = 0; b.visual.rotation.x = -(P.lean ?? 0.3); }
  {
    const tip = b => P.g.worldToLocal(billTip(b, 0.012));
    P.g.updateMatrixWorld(true); for (const b of [P.orp, P.bra]) b.root.updateMatrixWorld(true);
    const a = tip(P.orp), c = tip(P.bra), mid = a.clone().add(c).multiplyScalar(0.5); mid.y -= 0.035;
    P.worm.geometry.dispose(); P.worm.geometry = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, c), 16, 0.014, 8);
  }
  // the chick riding on Biscuit's back
  const d = P.dog.foxes[0], bone = d.q.bones.chest || d.q.bones.spine || d.q.bones.hips;
  if (bone) { P.g.updateMatrixWorld(true); const w = bone.getWorldPosition(new THREE.Vector3()); P.g.worldToLocal(w); P.chick.root.position.set(w.x, w.y + (P.chickUp ?? 0.11), w.z); }
}

function makeBlob() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const cx = cv.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
  blobGeo = new THREE.CircleGeometry(0.16, 20);
  blobMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, color: '#20301a' });
}

// birds in the same pen never overlap: two that end up too close gently step apart, each at up to SEP_SPEED (quicker than
// they walk, so whatever the frame rate they never end up in each other; 1 Nov, the iPhone simulator's film: at 60 frames
// a second the old share of the gap, dt * 8, was too gentle, and the Red Barn's three stood in a heap by the fence)
const SEP_SPEED = 0.8;
function separate(flock, dt) {
  for (let i = 0; i < flock.length; i++) for (let j = i + 1; j < flock.length; j++) {
    const off = b => (b.laying && b.laying.inside) || b.roost || b.asleep || (b.cuddle && b.cuddle.carry) || (b.leaving && (b.leaving.phase === 'exit' || b.leaving.phase === 'fade'));      // on a scripted walk, in bed, in his arms, or out of the gate
    if (off(flock[i]) || off(flock[j])) continue;
    const a = flock[i].root.position, b = flock[j].root.position;
    const min = flock[i].kind === 'chick' || flock[j].kind === 'chick' ? CHICK_BODY : BODY;
    let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
    if (d >= min) continue;
    if (d < 1e-4) { dx = 1; dz = 0; d = 1; } else { dx /= d; dz /= d; }
    const push = Math.min((min - Math.min(d, min)) * 0.5, SEP_SPEED * dt);
    const ax = a.x - dx * push, az = a.z - dz * push, bx = b.x + dx * push, bz = b.z + dz * push;
    const lead = q => q.cuddle && !q.cuddle.greet && !q.cuddle.done;      // (the hen on her way up to him for a cuddle: the others make way)
    if (lead(flock[i]) !== lead(flock[j])) { const o = lead(flock[i]) ? b : a, sg = lead(flock[i]) ? 1 : -1; o.x += dx * push * 2 * sg; o.z += dz * push * 2 * sg; continue; }
    const aFree = flock[i].free(ax, az) && flock[i].trainClear(ax, az, flock[i].trainY, false, flock[i].root.rotation.y), bFree = flock[j].free(bx, bz) && flock[j].trainClear(bx, bz, flock[j].trainY, false, flock[j].root.rotation.y);      // (the peacock: not where his train would go through something)
    if (aFree) { a.x = ax; a.z = az; } else if (bFree) { b.x += dx * push; b.z += dz * push; }
    if (bFree) { b.x = bx; b.z = bz; } else if (aFree) { a.x -= dx * push; a.z -= dz * push; }
  }
}

// only pens near the view are brought to life (the others wait where they are)
const frustum = new THREE.Frustum(), projView = new THREE.Matrix4(), sphere = new THREE.Sphere();
function livePlots() {
  projView.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(projView);
  const out = [];
  for (const p of plots) {
    if (p.kind !== 'coop' && p.kind !== 'lineup') continue;
    sphere.center.copy(p.centre); sphere.radius = p.kind === 'lineup' ? 4 : 3.2;
    if (frustum.intersectsSphere(sphere)) out.push(p);
  }
  return out;
}

// ------------------------------------------------------------------ touch, mouse and trackpad: drag to move, pinch or scroll to zoom, tap a hen
const pointers = new Map();
let drag = null, pinch = 0, twist = null, tilt = null;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
// (a finger the page never heard lifted, 9 Nov 2026, Audrey fishing: "when I tap the water nothing happens and the zoom
// functionality becomes funny": with one finger still counted as down, a tap isn't a tap and one finger's drag is a pinch
// and a turn. A phone can lose a lift: the finger came up over something that had just appeared or gone (fishing's sheet
// of glass, a card), or the app was left mid-touch. So: a first finger down means none were down; a touch the phone says
// is over, lost or cancelled is forgotten; and so are all of them when no finger is on the screen or the game is put away)
function dropPointers() { if (!pointers.size) return; pointers.clear(); drag = null; pinch = 0; twist = null; tilt = null; MOVE.drag = null; DMOVE.drag = null; }
canvas.addEventListener('pointerdown', e => {
  if (replay && replay.on) return;                       // (the morning replay films itself)
  if (e.isPrimary !== false && pointers.size && !pointers.has(e.pointerId)) dropPointers();
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* (a pointer the page made itself, in a test) */ }
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now() });
  if (pointers.size === 1) drag = { moved: false };
  if (pointers.size === 2) { drag = null; pinch = spread(); twist = { a: fingersAngle(), sum: 0, on: false }; tilt = { y: fingersMidY(), sum: 0, s0: pinch, on: false }; for (const q of pointers.values()) { q.gx = q.x; q.gy = q.y; } MOVE.drag = null; DMOVE.drag = null; viewTurn = null; }
  if (MOVE.plot && pointers.size === 1 && moveGrab(e)) drag = { moved: false, coop: true };      // (moving a coop: a finger on it carries it)
  if (DMOVE.id && pointers.size === 1 && decGrab(e)) drag = { moved: false, coop: true };       // (and a decoration)
  wake(1000);
});
canvas.addEventListener('pointermove', e => {
  const p = pointers.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (inside.open) {                                    // inside: a sideways drag looks along the room
    if (drag && Math.hypot(p.x - p.x0, p.y - p.y0) > 8) drag.moved = true;
    if (drag && drag.moved && pointers.size === 1 && inside.panMax > 0) { inside.pan -= dx * inside.mPerPx; insideFrameCamera(); }
    wake(1000); return;
  }
  if (pointers.size >= 2) {
    const s = spread(); if (pinch > 0 && s > 0) zoomBy(pinch / s); pinch = s;
    // (two fingers turning: the farm turns with them, round the middle of the screen, once they've turned a little way:
    // a pinch alone doesn't turn it)
    if (twist && !inside.open && !SHOWDAY && !(replay && replay.on)) {
      const a = fingersAngle(), da = Math.atan2(Math.sin(a - twist.a), Math.cos(a - twist.a)); twist.a = a; twist.sum += da;
      if (!twist.on && !(tilt && tilt.on) && Math.abs(twist.sum) > 0.14 && fingersMoved(6)) { twist.on = true; turnView(twist.sum); } else if (twist.on) turnView(da);      // (both fingers moving: not one finger ahead of the other in a slide)
    }
    // (two fingers sliding up or down together, not turning and not pinching much: the view tilts; up looks across the
    // farm, down looks down on it)
    if (tilt && !inside.open && !SHOWDAY && !(replay && replay.on) && !(twist && twist.on)) {
      const y = fingersMidY(), dy = y - tilt.y; tilt.y = y; tilt.sum += dy;
      if (!tilt.on && Math.abs(tilt.sum) > 22 && fingersSlid(10) && Math.abs(spread() - tilt.s0) < Math.abs(tilt.sum) * 0.8) { tilt.on = true; tiltView(tilt.sum); } else if (tilt.on) tiltView(dy);
    }
  } else if (MOVE.drag && MOVE.drag.id === e.pointerId) {
    if (Math.hypot(p.x - p.x0, p.y - p.y0) > 6 && drag) drag.moved = true;
    if (!drag || drag.moved) moveDrag(p.x, p.y);
  } else if (DMOVE.drag && DMOVE.drag.id === e.pointerId) {
    if (Math.hypot(p.x - p.x0, p.y - p.y0) > 6 && drag) drag.moved = true;
    if (!drag || drag.moved) decDrag(p.x, p.y);
  } else if (drag) {
    if (Math.hypot(p.x - p.x0, p.y - p.y0) > 8) drag.moved = true;
    if (drag.moved) pan(dx, dy);
  }
  wake(1000);
});
function endPointer(e) {
  const p = pointers.get(e.pointerId); if (!p) return;
  pointers.delete(e.pointerId);
  if (MOVE.drag && MOVE.drag.id === e.pointerId) { MOVE.drag = null; moveSettle(); }
  if (DMOVE.drag && DMOVE.drag.id === e.pointerId) DMOVE.drag = null;
  if (drag && !drag.moved && pointers.size === 0 && performance.now() - p.t0 < 500) (inside.open ? insideTap : MOVE.plot ? moveTap : DMOVE.id ? decTap : tapAt)(e.clientX, e.clientY);
  if (pointers.size < 2) { pinch = 0; twist = null; tilt = null; }
  if (pointers.size === 0) drag = null;
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('lostpointercapture', e => { if (pointers.has(e.pointerId)) setTimeout(() => { if (pointers.has(e.pointerId)) { pointers.delete(e.pointerId); if (pointers.size < 2) { pinch = 0; twist = null; tilt = null; } if (!pointers.size) drag = null; } }, 0); });      // (its lift comes first when there is one)
for (const ev of ['touchend', 'touchcancel']) window.addEventListener(ev, e => { if (e.touches && e.touches.length === 0) setTimeout(dropPointers, 0); }, { passive: true, capture: true });      // (no finger on the screen: none down; after the lift's own tap)
window.addEventListener('blur', dropPointers);
document.addEventListener('visibilitychange', () => { if (document.hidden) dropPointers(); });
canvas.addEventListener('wheel', e => { e.preventDefault(); if (replay && replay.on) return; if (inside.open) { inside.pan += (e.deltaX || e.deltaY) * inside.mPerPx * 0.5; insideFrameCamera(); wake(1000); return; } zoomBy(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0016))); wake(1000); }, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());

function spread() { const a = [...pointers.values()]; return a.length < 2 ? 0 : Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); }
function fingersAngle() { const a = [...pointers.values()]; return a.length < 2 ? 0 : Math.atan2(a[1].y - a[0].y, a[1].x - a[0].x); }
function fingersMidY() { const a = [...pointers.values()]; return a.length < 2 ? 0 : (a[0].y + a[1].y) / 2; }
// since the second finger came down: both fingers moved m px or more; both slid up (or both down) m px or more, more up and down than across
function fingersMoved(m) { const a = [...pointers.values()].slice(0, 2); return a.length === 2 && a.every(q => Math.hypot(q.x - (q.gx ?? q.x), q.y - (q.gy ?? q.y)) >= m); }
function fingersSlid(m) { const a = [...pointers.values()].slice(0, 2); if (a.length < 2) return false; const d = a.map(q => [q.x - (q.gx ?? q.x), q.y - (q.gy ?? q.y)]); return Math.sign(d[0][1]) === Math.sign(d[1][1]) && d.every(([x, y]) => Math.abs(y) >= m && Math.abs(y) > Math.abs(x)); }
// the view tilted by dy pixels of the fingers' slide (up: lower, looking across; down: higher, looking down), round the
// middle of the screen, kept between VIEW_EL_MIN and VIEW_EL_MAX
function tiltView(dy) {
  view.el = Math.max(VIEW_EL_MIN, Math.min(VIEW_EL_MAX, view.el + dy * 0.003));
  setViewDir(); placeCamera(); compassShow(); wake(800);
}
// ---- the view turned (release 6, Audrey: "Release 6: turn the farm"; the plan: "Two fingers turn the view 360°, and a
// compass button brings back the usual view"): turned by da (radians, the way the fingers turn on the screen), round the
// middle of the screen; only ever by the player's fingers (or the compass, or keys Q and E on a computer), never by itself
let viewTurn = null;
function turnView(da) {
  view.az = Math.atan2(Math.sin(view.az + da), Math.cos(view.az + da));
  setViewDir(); placeCamera(); compassShow(); wake(800);
}
function setViewAz(az, el = view.el) { view.az = az; view.el = el; setViewDir(); placeCamera(); compassShow(); }
const viewOff = () => Math.atan2(Math.sin(view.az - VIEW_AZ0), Math.cos(view.az - VIEW_AZ0));
// the compass (top right, once the view's turned): its needle points the usual way up; a tap turns the view back to it
const compassEl = document.getElementById('compass'), needleEl = compassEl && compassEl.querySelector('.needle');
function compassShow() {
  if (!compassEl) return;
  const on = GAME_MODE && (Math.abs(viewOff()) > 3 * DEG || Math.abs(view.el - VIEW_EL0) > 2 * DEG) && !inside.open;
  if (compassEl.hidden !== !on) CLEAR.at = -1e9;      // (the bubbles see it at once)
  compassEl.hidden = !on; compassEl.setAttribute('aria-label', tr(LANG, 'ui.compass'));
  if (on && needleEl) {
    const t = view.target, p0 = t.clone().project(camera), p1 = t.clone().add(new THREE.Vector3(-Math.sin(VIEW_AZ0), 0, -Math.cos(VIEW_AZ0))).project(camera);
    needleEl.style.transform = 'rotate(' + Math.atan2(p1.x - p0.x, (p1.y - p0.y) * (canvas.clientHeight / Math.max(1, canvas.clientWidth))) + 'rad)';
  }
}
if (compassEl) compassEl.addEventListener('click', () => { const off = viewOff(); viewTurn = { from: view.az, by: -off, fromEl: view.el, t: 0, T: 0.35 + 0.35 * Math.max(Math.abs(off) / Math.PI, Math.abs(view.el - VIEW_EL0) / (30 * DEG)) }; wake(1200); });      // (turned and tilted back)
let compassInside = false;
function tickViewTurn(dt) {
  if (inside.open !== compassInside) { compassInside = inside.open; compassShow(); }      // (no compass inside a coop)
  if (!viewTurn) return;
  if (pointers.size >= 2) { viewTurn = null; return; }          // (fingers turning it again: theirs)
  const V = viewTurn; V.t += dt; const u = Math.min(1, V.t / V.T), e = u * u * (3 - 2 * u);
  setViewAz(V.from + V.by * e, V.fromEl + (VIEW_EL0 - V.fromEl) * e);
  if (u >= 1) { viewTurn = null; setViewAz(VIEW_AZ0, VIEW_EL0); }
  wake(300);
}
window.addEventListener('keydown', e => {                       // (on a computer: Q and E turn it, as two fingers would)
  if (!GAME_MODE || e.target && /INPUT|TEXTAREA/.test(e.target.tagName) || inside.open || SHOWDAY || (replay && replay.on)) return;
  if (e.key === 'q' || e.key === 'Q') turnView(-12 * DEG); else if (e.key === 'e' || e.key === 'E') turnView(12 * DEG);
  else if (e.key === 'r' || e.key === 'R') tiltView(-20); else if (e.key === 'f' || e.key === 'F') tiltView(20);      // (and R and F tilt it)
});
function zoomBy(f) {
  const before = view.size;
  view.size = Math.min(view.max, Math.max(view.min, view.size * f));
  const crossed = t => (before > t) !== (view.size > t);
  if (crossed(7.2) || crossed(5.5) || crossed(3) || crossed(4.6)) applyGrass(); else furDetail();
  placeCamera();
}
// the view stays over the village: its centre is kept inside the map (in the map's own across/up directions)
function clampView() {
  if (lineup || foxLineup || geeseLineup || frogLineup || fishLineup || farmerLineup || ShowLineup.on || SHOWDAY) return;
  const t = view.target, by = -t.z;
  let u = (t.x + by) * R2, v = (by - t.x) * R2;
  u = Math.max(V.bounds.u[0] + 2, Math.min(V.bounds.u[1] - 2, u));
  v = Math.max(V.bounds.v[0] + 2, Math.min(V.bounds.v[1] - 1, v));
  t.x = (u - v) * R2; t.z = -(u + v) * R2;
}
function pan(dx, dy) {
  const upp = 2 * view.size / Math.max(1, canvas.clientHeight);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion); right.y = 0; right.normalize();
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); up.y = 0; up.normalize();
  view.target.addScaledVector(right, -dx * upp).addScaledVector(up, dy * upp / PITCH_SIN);
  clampView();
  placeCamera();
}

const tag = document.getElementById('tag');
let tagBird = null, tagLeft = 0;
// the garden bed under a tap's ray (the nearest of the ten), or -1 (not on the garden)
function bedUnder(r) {
  const it = GAME_MODE && DEC.items.garden; if (!it || decorAt(r) !== it.d) return -1;
  const gp = r.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.15), new THREE.Vector3()); if (!gp) return -1;
  gp.applyMatrix4(new THREE.Matrix4().copy(it.d.m).invert()); let bi = -1, bd = Infinity;
  GARDEN_BEDX.forEach((x, i) => { const d = Math.hypot(gp.x - x, (gp.z - GARDEN_BEDZ[i]) * 0.6); if (d < bd) { bd = d; bi = i; } });
  return bi;
}
function tapAt(x, y) {
  if (SHOWDAY) return;                                   // (the show day: watch, or Skip)
  if (huntTap(x, y)) return;                             // (today's golden egg: a tap on it, or near it)
  ndc.set(x / canvas.clientWidth * 2 - 1, -(y / canvas.clientHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (GAME_MODE && strayHit(ray.ray, x, y)) return;      // (a hen out on the farm: found)
  if (GAME_MODE && visitHit(ray.ray, x, y)) return;      // (a visitor at the stall: her card)
  if (GAME_MODE && rainTap(x, y)) return;                // (a worm up in the rain: into the bag)
  if (FISHING && FISHING.state === 'ready') {            // (fishing: a tap on the pond, or the river, casts there)
    const gp = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -FISHING.o.waterY), new THREE.Vector3());
    if (gp && (FISHING.o.water === 'river' ? riverWater(gp.x, gp.z, -1.2) : fishWater(gp.x, gp.z, -1.2)) && FISHING.tapWater(gp.x, gp.z)) return;
  }
  let best = null, bestD = Infinity;
  const s = new THREE.Sphere(), w = new THREE.Vector3();
  for (const G of [...foxGroups(), ...(farmDog ? [farmDog] : [])]) for (const f of G.foxes) {
    if (!f.root.visible) continue;
    f.root.getWorldPosition(w); s.center.set(w.x, w.y + f.hitY, w.z); s.radius = f.hitR;
    const hit = ray.ray.intersectSphere(s, new THREE.Vector3());
    if (hit) { const d = hit.distanceTo(ray.ray.origin); if (d < bestD) { bestD = d; best = f; } }
  }
  for (const g of [...(geeseLineup ? geeseLineup.geese : []), ...(geeseFlock ? geeseFlock.geese : []), ...(duckFlock ? duckFlock.ducks : []), ...plots.flatMap(p => p.callPen ? p.callPen.all() : []), ...(farmLife && !farmLife.home ? [farmLife.f] : [])]) {
    if (!g.root.visible) continue;
    g.root.getWorldPosition(w); s.center.set(w.x, w.y + g.hitY, w.z); s.radius = g.hitR;
    const hit = ray.ray.intersectSphere(s, new THREE.Vector3());
    if (hit) { const d = hit.distanceTo(ray.ray.origin); if (d < bestD) { bestD = d; best = g; } }
  }
  if (frogPond) for (const f of frogPond.frogs) {
    if (!f.root.visible) continue;
    s.center.set(f.pos.x, f.pos.y + f.hitY, f.pos.z); s.radius = f.hitR;
    const hit = ray.ray.intersectSphere(s, new THREE.Vector3());
    if (hit) { const d = hit.distanceTo(ray.ray.origin); if (d < bestD) { bestD = d; best = f; } }
  }
  for (const p of livePlots()) for (const b of p.birds) {
    if (!b.root.visible) continue;                       // in bed
    b.root.getWorldPosition(w);
    s.center.set(w.x, w.y + b.hitY, w.z); s.radius = b.hitR;
    const hit = ray.ray.intersectSphere(s, new THREE.Vector3());
    if (hit) { const d = hit.distanceTo(ray.ray.origin); if (d < bestD) { bestD = d; best = b; } }
  }
  // (19 Nov 2026, Audrey: "I had 2 of them ready. I clicked on 1 it worked… The second one when I clicked nothing happened":
  // the farmer, at work at the first bed, stood in the way of the next one's tap: a bed with something to do under the
  // finger comes before him)
  if (GAME_MODE && best && farmLife && best === farmLife.f && game.data && game.gardenOpen()) { const bi = bedUnder(ray.ray), st = bi >= 0 && game.data.garden.beds[bi] ? game.bedStage(bi) : ''; if (st === 'ripe' || st === 'empty') best = null; }
  // the game: a peacock feather lying in his yard: picked up (sold)
  if (GAME_MODE) {      // (on it rather than on a bird standing over it: whichever the tap is nearer the middle of)
    const k0 = best && best.root ? (best.root.getWorldPosition(w), w.y += best.hitY || 0, ray.ray.distanceToPoint(w) / (best.hitR || 0.2)) : Infinity;
    let kf = k0;
    for (const p of livePlots()) for (const [i, F] of (p.feathers || []).entries()) {
      if (!F.mesh.visible || F.fly) continue;
      F.mesh.getWorldPosition(w); w.y += 0.03; const k = ray.ray.distanceToPoint(w) / 0.16;
      if (k < 1 && k < kf) { kf = k; best = { feather: i, plot: p }; }
    }
    for (const p of livePlots()) {      // (the Glutton's apple egg)
      const A = p.apple; if (!A || !A.egg.visible || A.eggFly) continue;
      A.egg.getWorldPosition(w); const k = ray.ray.distanceToPoint(w) / 0.13;
      if (k < 1 && k < kf) { kf = k; best = { appleEgg: true, plot: p }; }
    }
  }
  if (best && best.appleEgg) { appleEggTap(best.plot); return; }
  if (best && best.feather !== undefined) { featherTap(best.plot, best.feather); return; }
  if (!best) {
    const loc = new THREE.Ray(), inv = new THREE.Matrix4(), hitP = new THREE.Vector3(), nb = new THREE.Box3();
    // a coop's pop door (or the badge over it): shut it for the night, open it in the morning
    for (const p of livePlots()) {
      if (!p.door) continue;
      const bd = p.door.badge;
      if (bd && bd.visible && ray.ray.intersectSphere(new THREE.Sphere(bd.position, bd.scale.x * 0.62), hitP)) { doorTap(p); return; }
      const G = nestOf(p);
      nb.min.set(G.pop[0] - 0.22, G.house - 0.06, (G.wall ?? D2) - 0.12); nb.max.set(G.pop[0] + 0.22, G.house + POP_H * (G.scale || 1) + 0.08, (G.wall ?? D2) + 0.3);
      loc.copy(ray.ray).applyMatrix4(inv.copy(p.frame.matrixWorld).invert());
      if (loc.intersectBox(nb, hitP)) { doorTap(p); return; }
    }
    // a coop whose birds are in bed: go inside and see them asleep
    for (const p of livePlots()) {
      if (!anyAsleep(p)) continue;
      nb.min.set(-0.72, 0, -0.52); nb.max.set(0.72, 1.6, 0.6);
      loc.copy(ray.ray).applyMatrix4(inv.copy(p.frame.matrixWorld).invert());
      if (loc.intersectBox(nb, hitP)) { if (GAME_MODE && p.gc) coopCard(p); else openInside(p); return; }      // (the game: its card, with "Look inside"; Audrey 10 Nov 2026 22:27: "I tried to click to know the price to improve the coop but each time it takes me inside the coop as the chickens are asleep")
    }
    // a coop's nest box: collect the eggs (the game: sold)
    for (const p of livePlots()) {
      if (!p.nest) continue;
      const G = nestOf(p), w = G.win;                       // the nest window (and a little round it)
      nb.min.set(w[0] - w[3] / 2 - 0.06, w[1] - 0.06, 0.3); nb.max.set(w[0] + w[3] / 2 + 0.06, w[2] + 0.06, 0.56);
      loc.copy(ray.ray).applyMatrix4(inv.copy(p.frame.matrixWorld).invert());
      if (!loc.intersectBox(nb, hitP)) continue;
      const n = p.nest, sitting = n.by && n.by.laying && n.by.laying.inside;
      if (GAME_MODE && p.gc) {
        if (!p.gc.eggs) { tag.textContent = sitting ? game.t('laying', { name: n.by.name }) : game.t('no_eggs'); }
        else { collectAt(p); return; }
      }
      else if (sitting) tag.textContent = n.by.name + ' is laying…';
      else if (n.count) { tag.textContent = n.count === 1 ? 'Collected 1 egg' : 'Collected ' + n.count + ' eggs'; n.count = 0; showEggs(p); }
      else tag.textContent = 'No eggs yet';
      tagBird = null; tagSpot.set(G.seat[0], G.win[2] + 0.12, 0.44); p.frame.localToWorld(tagSpot); tag.classList.add('on'); fieldTag = 2.8;
      return;
    }
    // the game: a coop's feeder (its card: how full, fill it)
    if (GAME_MODE) for (const p of livePlots()) {
      if (!p.gc) continue;
      const f = penOf(p).feeder;
      nb.min.set(f[0] - 0.2, 0, f[2] - 0.2); nb.max.set(f[0] + 0.2, 0.55, f[2] + 0.2);
      loc.copy(ray.ray).applyMatrix4(inv.copy(p.frame.matrixWorld).invert());
      if (loc.intersectBox(nb, hitP)) { feederCard(p); return; }
    }
    // the game: the Glutton's apple tree (how many apples on it, or when the next is ripe)
    if (GAME_MODE) for (const p of livePlots()) {
      const A = p.apple; if (!A) continue;
      const q = A.S.at, r = 0.33 * A.S.s; nb.min.set(q[0] - r, 0, q[1] - r); nb.max.set(q[0] + r, 1.22, q[1] + r);
      loc.copy(ray.ray).applyMatrix4(inv.copy(p.frame.matrixWorld).invert());
      if (loc.intersectBox(nb, hitP)) { appleTreeTap(p); return; }
    }
    // the game: a coop (its house or its pen): its card (who lives there; move it); a decoration in front of it: its own
    let gdc = GAME_MODE ? decorAt(ray.ray) : null, gdd = gdc ? decorAt.dist : Infinity;
    // (the wheat field: a tap on the ground inside it, unless a decoration stands in front)
    for (const WF of GAME_MODE ? [DEC.items.wheat, DEC.items.wheat2].filter(Boolean) : []) {      // (either field)
      const gw = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
      if (gw && (!gdc || gw.distanceTo(ray.ray.origin) < gdd)) { const [lx, lz] = inSpot(decSp(WF.d.pos[0], WF.d.pos[1], WF.d.deg), gw.x, gw.z); if (decGap('wheat', lx, lz) < 0.05) { gdc = WF.d; gdd = gw.distanceTo(ray.ray.origin); } }
    }
    if (GAME_MODE) for (const p of livePlots()) {
      if (!p.gc) continue;
      const PP = penOf(p).pen; nb.min.set(PP.min[0] - 0.01, 0, PP.min[2] - 0.01); nb.max.set(PP.max[0] + 0.01, p.tier >= 4 ? 2.6 : 2.1, PP.max[2] + 0.05);
      loc.copy(ray.ray).applyMatrix4(inv.copy(p.frame.matrixWorld).invert());
      if (!loc.intersectBox(nb, hitP)) continue;
      if (!gdc) { coopCard(p); return; }
      nb.min.set(-0.8, 0, -0.6); nb.max.set(0.8, 1.9, 0.7);         // (a decoration hit too: the coop only if its house is in front of it)
      if (loc.intersectBox(nb, hitP) && hitP.applyMatrix4(p.frame.matrixWorld).distanceTo(ray.ray.origin) < gdd) { coopCard(p); return; }
    }
    // the game: the pond's dock (fishing: its card)
    if (GAME_MODE && game.data && dockInfo()) { loc.copy(ray.ray).applyMatrix4(inv.copy(DOCK.inv)); nb.copy(DOCK.box); nb.max.y += 0.4; if (loc.intersectBox(nb, hitP)) { dockCard(); return; } }
    // (the river's jetty, its sign and its rack: its card)
    if (GAME_MODE && game.data && riverInfo()) { const R = riverInfo(); loc.copy(ray.ray).applyMatrix4(R.inv); nb.min.set(-0.75, -0.05, -1.45); nb.max.set(JETTY.x1 + 0.05, 1.7, 1.5); if (loc.intersectBox(nb, hitP)) { riverCard(); return; } }
    // the game: the farmhouse, the Breed Book on its shelf (after the birds and the coops, before the land behind it); a
    // decoration or the wheat field in front of it: theirs (the field's card, or the harvest; the hives' honey)
    const hd = GAME_MODE && game.data && farmhouseAt(ray.ray) ? farmhouseAt.dist : Infinity;
    if (GAME_MODE && game.data && game.ordersOpen() && stallAt(ray.ray) && stallAt.dist < hd && !(gdc && gdd < stallAt.dist)) { ordersSheet(); return; }      // (the farm stall: the village orders)
    if (GAME_MODE && game.data && !game.data.wheat2 && !(gdc && gdd < hd)) { const gp = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()); if (gp && Math.abs(gp.x - FIXED.wheat2.x) < 2.3 && Math.abs(gp.z - FIXED.wheat2.z) < 1.3) { holdBird(null); henOff(); gameUI.wheat2Sheet({ buy: () => buyWheat() }); return; } }      // (the second wheat field, still wild: the first one's card offers it)
    if (gdc && gdd < hd) {
      if (gdc.model === 'wheat' || gdc.model === 'wheat2') { wheatTap(gdc.model === 'wheat2' ? 1 : 0); return; }
      if (gdc.model === 'garden') {      // (the bed under the finger: its own card; between them or beside: the garden's)
        const it = DEC.items.garden, gp = it && ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.15), new THREE.Vector3());
        let bi = -1; if (gp) { gp.applyMatrix4(new THREE.Matrix4().copy(it.d.m).invert()); let bd = Infinity; GARDEN_BEDX.forEach((x, i) => { const d = Math.hypot(gp.x - x, (gp.z - GARDEN_BEDZ[i]) * 0.6); if (d < bd) { bd = d; bi = i; } }); }      // (the nearest bed, always: one bed's own card, never the whole garden's, 16 Nov 2026)
        if (!game.gardenOpen()) { hint(game.t('garden_wild', { n: GARDEN.level })); return; }
        if (bi >= 0 && game.data.garden && game.data.garden.beds[bi]) { if (game.bedStage(bi) === 'ripe' && pickBed(bi)) return; holdBird(null); henOff(); gardenCard(bi); return; }
        if (bi >= 0) { holdBird(null); henOff(); gardenCard(bi); return; }      // (a bed not yours yet: its own card)
        gardenTap(); return;
      }
      if (gdc.model === 'bandstand' && decorLife) decorLife.play();
      if (gdc.model === 'beehives' && game.honeyAt() > 0) { honeyTap(); return; }
      decorCard(gdc.model); return;
    }
    if (hd < Infinity) { bookSheet(); return; }
    // the fox den (7 Nov 2026, Audrey: "When I tap the fox house it should not give me the price of the land, it should make the fox do something")
    if (GAME_MODE && foxes && parts.den && denAt(ray.ray)) { foxDenTap(); return; }
    // the game: the field for sale (its card), or the wild meadow (when it comes up for sale)
    if (GAME_MODE && FIELDS && game.data) {
      const gp = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitP), f = gp ? fieldAt(gp.x, gp.z) : -1;
      if (f >= 0 && f === SALE.field) { landCard(); return; }
      if (f >= game.data.land.length) { tagBird = null; tag.textContent = game.t('land_wild', { n: landLevel(f) }); tagSpot.set(gp.x, 0.6, gp.z); tag.classList.add('on'); fieldTag = 2.4; return; }
    }
    // a decoration: its name over it
    const dc = decorAt(ray.ray);
    if (dc && GAME_MODE) { decorCard(dc.model); return; }
    if (dc) {
      tagBird = null; tag.textContent = tr(LANG, 'decor.' + dc.model); tag.classList.add('on'); fieldTag = 2.8;
      if (dc.model === 'bandstand' && decorLife) decorLife.play();          // (and a little tune)
      dc.box.getCenter(tagSpot); tagSpot.y = dc.box.max.y + 0.1; tagSpot.applyMatrix4(dc.m);
      return;
    }
    // the wheat field: show its next growing stage
    const g = new THREE.Vector3();
    if (!GAME_MODE && wheatField.inverse && ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), g)) {
      g.applyMatrix4(wheatField.inverse);
      if (Math.abs(g.x) < wheatField.half[0] && Math.abs(g.z) < wheatField.half[1]) {
        const next = WHEAT_STAGES[(WHEAT_STAGES.indexOf(wheatField.stage) + 1) % 4];
        setWheat(next);
        tagBird = null; tag.textContent = 'Wheat field · ' + WHEAT_NAMES[next]; tag.classList.add('on'); fieldTag = 2.8; tagSpot.copy(wheatField.centre);
      }
    }
    if (GAME_MODE && gameUI && gameUI.kind === 'bird') gameUI.close();      // (a tap on nothing: the card goes)
    return;
  }
  if (best.isFarmer) best.life.tapped(); else if (best.fam) best.fam.tapped(best); else if (best.isGoose) best.tapped(VIEW_DIR); else if (best.pond) best.pond.tapped(best); else best.tapped();
  if (GAME_MODE) { henOff(); if (best.gid) openBirdCard(best); else if (best.gameChick && best.plot.gc) chickCard(best); else if (geeseFlock && geeseFlock.geese.includes(best) && geeseOwned()) geeseCard(); else if (gameUI.kind === 'bird') gameUI.close(); }
  else if (best.role === 'dog') { dogTapped(); henOff(); }
  if (GAME_MODE && best.role === 'dog') dogTapped();          // (the game's dog: a button to rename him too)
  else if (best.plot && best.rig && !best.isGoose) henTapped(best); else henOff();
  tagBird = best; tagLeft = 2.8;
  tag.textContent = best.label;
  tag.classList.add('on');
}
// the game: a bird's card, the view gliding over to her so she shows above the card
let heldBird = null;
// a game bird on the farm by her id: a chicken, or a call duck in her pen
const callDucks = () => plots.flatMap(p => p.callPen ? p.callPen.ducks : []);
const birdOf = id => allBirds.find(x => x.gid === id) || callDucks().find(d => d.gid === id);
// hearts floating up over a bird (a cuddle, a star, a hello)
function heartsOver(b, n = 3) {
  if (!b || !b.root.visible) return;
  const w = b.root.getWorldPosition(new THREE.Vector3()); w.y += b.isGoose ? 0.34 : b.rig.scale * 0.95;
  for (let k = 0; k < n; k++) setTimeout(() => spawnHeart(w.clone().add(new THREE.Vector3((k - (n - 1) / 2) * 0.08, k * 0.05, 0))), k * 180);
}
function holdBird(b) {                       // a bird whose card is open stays where she is, facing you
  if (heldBird && heldBird !== b) { if (heldBird.isGoose) heldBird.pen.hold(heldBird, false); else { heldBird.held = false; heldBird.wait = Math.min(heldBird.wait, 0.4 + heldBird.r()); } }
  heldBird = b;
  if (b && b.isGoose) { if (b.pen && b.pen.hold) b.pen.hold(b, true); return; }      // (a call duck: her pen's)
  if (b && !b.laying && !b.roost && !b.asleep) { b.held = true; b.target.copy(b.root.position); b.route = null; b.wait = Math.max(b.wait, 0.6); }
}
// ---- cuddles, trust and stars (release 1 step 7; game.js cuddle, stars). "♥ Cuddle" on a bird's card: the cuddle counts
// at once (happy for 6 hours, trust and a little experience); the farmer comes into the pen, crouches and strokes her,
// hearts floating up (by day, out and about: at night "Cuddles in the morning"). A new trust level or star: a word.
// Trusting birds come to the front fence to greet the farmer when he stops to look at their coop.
// a sound from where it happens (sound.js): as loud as the view is near it (reach: how far it carries; zoomed out, softer)
// and from its side of the screen
const _hv = new THREE.Vector3(), _cv = new THREE.Vector3();
function heardAt(x, z, reach = 1) {
  const d = Math.hypot(x - view.target.x, z - view.target.z), R = (view.size * 1.3 + 1.5) * reach, k = Math.min(1, Math.max(0, (7.5 - view.size) / 5.5));
  const near = Math.pow(Math.max(0, 1 - d / R), 1.4) * (0.3 + 0.7 * k * k * (3 - 2 * k));
  _hv.set(x, 0.2, z).project(camera); return { near, pan: Math.max(-0.7, Math.min(0.7, _hv.x * 0.7)) };
}
function farmSound(kind, x, z, reach = 1, level) { if (sound && game && game.data) sound.play(kind, heardAt(x, z, reach), level); }
// the hens chatting: the coop nearest the middle of the view with birds up (and whether it has a brood: a mummy hen sitting,
// or her chicks out)
function henHeard() {
  let best = null;
  for (const p of plots) {
    if (p.kind !== 'coop' || !p.birds.some(b => !b.asleep && b.root.visible)) continue;
    p.frame.getWorldPosition(_cv); const h = heardAt(_cv.x, _cv.z);
    // (12 Nov 2026, Audrey: "Ideally, you would hear the chickens only when you zoom in a coop … And from far when unzoomed":
    // close in on a coop: clear; zoomed out: faint, as from far; by how near the middle of the view the coop is, as before)
    { const d = Math.hypot(_cv.x - view.target.x, _cv.z - view.target.z), R = view.size * 1.1 + 1.2, u = Math.min(1, Math.max(0, (5.2 - view.size) / 2.6)); h.near = Math.pow(Math.max(0, 1 - d / R), 1.4) * (0.1 + 0.9 * u * u * (3 - 2 * u)); }
    if (best && h.near <= best.near) continue;
    h.brood = p.birds.some(b => b.kind === 'chick' && !b.asleep) ? 'chicks' : p.birds.some(b => b.laying && b.laying.broody) ? 'sitting' : null;
    best = h;
  }
  return best;
}
// the pond's frogs and water: how near the pond is
function pondHeard() { return V && V.pond ? heardAt(V.pond.center[0], V.pond.center[2], 1.4) : null; }
// sounds of places, now and then: a bee buzzing past the hives while the bees are out (by day)
function spotsHeard() {
  const out = [];
  if (decorLife && decorLife.bees && decorLife.bees.out > 0) for (const d of decorList) if (d.model === 'beehives') { const h = heardAt(d.pos[0], d.pos[1], 0.9); h.kind = 'buzz'; out.push(h); }
  return out;
}
function farmerAsleep() { return !farmLife || farmLife.home || DAY.hour >= 21.8 || DAY.hour < 6.3; }
// ---- worms from the chickens (Audrey, 28 Oct; game.js askWorms): "Ask for worms" on a bird's card: her worms for the day
// at once (Friendly 1, Trusting 2, Best friend 3), into the bag; the farmer comes into the pen and crouches with his hand out,
// she scratches, pecks them up and drops them in his palm (by day, out and about: at night, in the morning)
// ---- one job at a time (9 Nov 2026, Audrey: "the farmer takes too long to come. It was busy with a previous task so perhaps
// we can only allow one task at the time"; her choice "One job at a time"): while he's at a job (one you asked for: a cuddle,
// worms, a feeder, a treat, fishing, the geese, the wheat, the honey, the garden, a basket to the stall; or one of the
// farm's: seeing youngsters off, chasing Rusty), the buttons for another wait, saying what he's doing; a bubble tapped for
// one says so. Once he's free an open card's buttons come back (tickBusy). What he's doing: farmlife.js busyWith()
function farmerJob() {
  if (!GAME_MODE || !farmLife || !game.data || farmLife.home) return null;
  if (FSEQ || (FISHING && FISHING.on)) return { kind: 'fish' };
  return farmLife.busyWith();
}
function farmerBusyText(j = farmerJob()) {
  if (!j) return '';
  const gb = j.hen && j.hen.gid ? game.bird(j.hen.gid) : null, kind = (j.kind === 'cuddle' || j.kind === 'worms') && !gb ? 'work' : j.kind;
  const f = !!(game.data.farmer && game.data.farmer.look === 'f');
  return game.t('busy_' + (BUSY.kinds.includes(kind) ? kind : 'work'), { farmer: farmerName(), name: gb ? gb.name : '' }, f) + ' ' + (JOBQ.length ? game.t('next_list', { list: JOBQ.map(q => q.label).join(', ') }) : game.t(kind === 'fish' ? 'busy_wait_fish' : 'busy_wait'));
}
// ---- the jobs to do next (9 Nov 2026 evening, Audrey: "it's frustrating that the farmer can only do 1 thing at the time
// and you cannot schedule the next action", her choice "Line up to 3 jobs"; then, 10 Nov, of the wheat's card saying
// "Next: the garden, sowing the wheat": "Instead of this message it should just accept the action"):
// - the farm's chores are simply accepted, whatever he's doing: sowing and harvesting the wheat, the honey, the garden's
//   beds, a feeder, a treat, a basket for the stall: done at once in the save, the card closed with its own words; he
//   comes and does it after the job he's at if nothing else is waiting for him, else it's simply done;
// - the jobs that are his visit itself wait their turn on his list (three at most, each once): a cuddle, a hen's worms,
//   the geese, fishing; he does them in order as he's free (tickBusy). Asked while he's fishing and only waiting to cast:
//   he puts his rod down for it. At night: forgotten. Never saved (a list for this visit).
// jobGate: true if the job was put on the list (or couldn't be): not to do now
const JOBQ = [];
function jobLabel(kind, name) { return game.t('next_' + kind, { name: name || '' }); }
function jobGate(kind, key, name, run) {
  if (JOBQ.running) return false;                        // (his list's own next job: now)
  const j = farmerJob(); if (!j && !JOBQ.length) return false;
  if (!kind) { hint(farmerBusyText(j) || game.t('busy_work', { farmer: farmerName() })); return true; }
  if (JOBQ.some(q => q.key === key)) { hint(game.t('next_already', { farmer: farmerName() })); return true; }
  if (JOBQ.length >= 3) { hint(game.t('next_full', { farmer: farmerName() })); return true; }
  const label = jobLabel(kind, name); JOBQ.push({ key, kind, label, run });
  hint(game.t('next_added', { farmer: farmerName(), n: JOBQ.length, job: label })); wake(500);
  return true;
}
function tickJobs() {
  if (CATCH_DUE || (game.data && game.data.fish && game.data.fish.net && !FSEQ && !(FISHING && FISHING.on))) { CATCH_DUE = false; stowCatch(); }      // (a trip over: the catch to the pantry, said; no card, 12 Nov 2026)
  if (!JOBQ.length) return;
  if (farmerAsleep()) { JOBQ.length = 0; return; }
  const j = farmerJob();
  if (j && j.kind === 'fish' && FISHING && FISHING.on && FISHING.state === 'ready' && !gameUI.isOpen) { FISHING.stop(); return; }      // (his rod down for it)
  if (j || performance.now() < (JOBQ.after || 0)) return;
  const q = JOBQ.shift(); JOBQ.running = true; JOBQ.after = performance.now() + 400;
  try { q.run(); } catch (e) { console.error(e); } finally { JOBQ.running = false; }
}
const BUSY = { text: '', kinds: ['trick', 'cuddle', 'worms', 'fill', 'treat', 'fish', 'geese', 'sow', 'harvest', 'honey', 'garden', 'order', 'cheer', 'fox', 'work', 'stray'] };
// the cards with a job's buttons, opened again when he's busy or free (their buttons waiting, or back)
function tickBusy() {
  tickJobs();
  const t = farmerBusyText(); if (t === BUSY.text) return;
  BUSY.text = t;
  if (!gameUI.isOpen) return;
  const k = gameUI.kind;
  if (k === 'bird' && gameUI.bird) { const b = game.bird(gameUI.bird); if (b) gameUI.birdCard(b); }
  else if (k === 'dock') dockCard(DOCK_WATER);
  else if (k === 'geese') geeseCard();
  else if (k === 'wheat') wheatCard();
  else if (k === 'garden') gardenCard();
  else if (k === 'orders') ordersSheet();
  else if (k === 'feeder' && FEEDER_PLOT) feederCard(FEEDER_PLOT);
  else if (k === 'treat' && TREAT_COOP) treatCard(TREAT_COOP);
}
let DOCK_WATER = 'pond', FEEDER_PLOT = null, TREAT_COOP = null;
let CATCH_DUE = false;      // (a trip over with fish in the keep net: its card as soon as no other is open)
// tricks with trust (28 Nov 2026): from her card; the farmer comes and does it with her (busy: on his list); the first time
// each, learned (its XP, said)
function gameTrick(id, trick) {
  if (farmerAsleep()) return null;
  const gb = game.bird(id), T = gb && game.tricksOf(gb).find(t => t.id === trick); if (!T || !T.open) return null;
  gameUI.close(); holdBird(null);
  const go = () => {
    const b = birdOf(id);
    if (!b || !farmLife || farmLife.home || farmLife.running || b.busy() || b.nightNow(0.3)) { if (b) heartsOver(b, 1); return; }
    const P = penSpec(b.plot);
    if (P && farmLife.visitPen(P, trick, b)) wake(1500); else heartsOver(b, 1);
  };
  const later = jobGate('trick', 'trick:' + id, gb.name, go);
  if (!later) go();
  const r = game.trickDone(id, trick);
  if (r && r.learned) { (later ? hintNext : hint)(game.t('trick_new', { name: gb.name, trick: game.t('trick_' + trick), xp: r.xp })); gameUI.refresh(); gameUI.bumpCoins(); }
  return r;
}
function gameWorms(id) {
  if (farmerAsleep()) return null;
  const busyNow = !!farmerJob() || JOBQ.length > 0;      // (10 Nov 2026, Audrey: "It should let me validate the action cuddle instead of just saying it's on the list that's confusing. Same for all CTa": accepted at once; the farmer busy: counted now, hearts over the bird, no visit)
  const r = game.askWorms(id); if (!r) return null;
  const b = birdOf(id), gb = game.bird(id);
  gameUI.close(); holdBird(null);
  if (b && b.isGoose) {      // (a call duck: the farmer comes for them as for a hen's, if he can; else a happy bob and a quack where she is)
    const P = !busyNow && duckVisitOk(b) ? penSpec(b.plot) : null;
    if (P && farmLife.visitPen(P, 'worms', b, r.n)) wake(1500); else { b.pen.cuddled(b); wake(1500); }
  }
  else if (b && busyNow) { heartsOver(b, 1); wake(1500); }
  else if (b && farmLife && !farmLife.home && !farmLife.running && !b.busy() && !b.nightNow(0.3)) {
    const P = penSpec(b.plot);
    if (P && farmLife.visitPen(P, 'worms', b, r.n)) wake(1500);
  }
  hint(game.t(r.n === 1 ? 'worms_done1' : 'worms_done', { name: gb.name, farmer: farmerName(), n: r.n }));
  return r;
}
// the farmer can go to a call duck in her pen: he's out and about, it's day, she's up and about (not on her eggs, not off to
// a new farm, not in the nest), nobody else is having a visit there
function duckVisitOk(b) {
  const C = b.pen; return !!(farmLife && !farmLife.home && !farmLife.running && !b.plot.farmer && !b.plot.fw && C && !C.bedtime(clockHour()) && !b.inHouse && !b.broody && !b.leaving && !b.laying && b.root.visible && !(C.brood && C.brood.mum === b) && !(b.task && /^(lay|sit|lead|bed|morning)/.test(b.task.name)));
}
// ---- "Cuddle everyone here" (10 Nov 2026, a coop's card). First each bird in turn; then (11 Nov 2026, Audrey: "The
// cuddle them all is a bit long and boring. Can we imagine the farmer actually cuddling them all at the same time ? That
// would be cute"): one visit: every bird of the coop not cuddled lately has her cuddle counted at once; the farmer goes
// in and crouches, one hen comes into his arms and the others hurry over and gather round his feet (gatherRound), a
// heart over each of them while he hugs (penSpec heart). He can't come (busy, in bed, no way in): hearts over them all
const CUDDLE_ALL = [];      // (kept empty: the tests' cuddleQueue)
function cuddleAll(coopId) {
  if (DAY.hour >= 21.8 || DAY.hour < 6.3) { hint(game.t('cuddle_night', { farmer: farmerName() })); return 0; }      // (by day with the farmer indoors a moment: hearts where they are)
  const due = game.birdsIn(coopId).filter(b => !(game.happyLeft(b) > 0));
  gameUI.close();
  if (!due.length) { hint(game.t('cuddle_all_none')); return 0; }
  const busyNow = !!farmerJob() || JOBQ.length > 0, done = []; let xp = 0, ups = [];
  for (const gb of due) { const r = game.cuddle(gb.id); if (!r || r.happy) continue; xp += r.xp || 0; if (r.up) ups.push([gb, r]); if (r.done) done.push(...[].concat(r.done)); }
  const plot = gamePlots().find(q => q.gc && q.gc.id === coopId), birds = due.map(gb => birdOf(gb.id)).filter(Boolean);
  let went = false;
  if (plot && !busyNow && farmLife && !farmLife.home && !farmLife.running) {
    const first = birds.find(b => b.isGoose ? duckVisitOk(b) : !b.train && !b.busy() && !b.nightNow(0.3)) || birds.find(b => b.isGoose ? duckVisitOk(b) : !b.busy() && !b.nightNow(0.3));
    const P = first ? penSpec(plot) : null;
    if (P) { plot.hugAll = true; went = farmLife.visitPen(P, 'cuddle', first); if (!went) plot.hugAll = false; }
  }
  if (!went) for (const b of birds) { if (b.isGoose && b.pen) b.pen.cuddled(b); heartsOver(b); }
  const upT = ups.length ? ' · ' + game.t('trust_up' + ups[0][1].up, { name: ups[0][0].name, farmer: farmerName(), xp: ups[0][1].xp }) : '';
  hint(game.t(went ? 'cuddle_all_go' : 'cuddle_all_done', { farmer: farmerName(), xp }) + upT); wake(1500);
  if (xp) { gameUI.refresh(); gameUI.bumpCoins(); }
  if (done.length) jobsDone(done);
  return due.length;
}
// the others of the coop hurry over to the farmer, crouched for a cuddle: each to a place of her own round him (not where
// the hen in his arms comes to, at), as near as there's room
function gatherRound(plot, held, at) {
  const F = plot.farmer; if (!F) return; const taken = [at], d0 = Math.max(0.5, Math.min(0.62, Math.hypot(at[0] - F.x, at[1] - F.z))); plot.roundAt = [];      // (as near him as the one in front of him: within his hand's reach)
  for (const o of plot.birds) {
    if (o === held || !o.root.visible || o.busy() || o.train || o.cuddle) continue;
    const a0 = Math.atan2(o.root.position.x - F.x, o.root.position.z - F.z); let best = null;
    for (const rad of [d0, d0 + 0.13, d0 + 0.28]) { for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5, 2.1, -2.1, 2.8]) {
      const x = F.x + Math.sin(a0 + da) * rad, z = F.z + Math.cos(a0 + da) * rad;
      if (!o.free(x, z) || taken.some(q => Math.hypot(q[0] - x, q[1] - z) < 0.36)) continue;
      best = [x, z]; break; } if (best) break; }
    if (!best) continue;
    taken.push(best); plot.roundAt.push(best);
    const r = o.plan([best]); o.act = null; o.wait = 0; o.then = { type: 'rest', left: 12 };      // (there, she settles down by him for her turn)
    o.eatAt = null; o.route = r.length ? r : [best]; o.pace = 1.6; o.nextLeg();
  }
}
function gameCuddle(id) {
  const busyNow = !!farmerJob() || JOBQ.length > 0;      // (10 Nov 2026, Audrey: "It should let me validate the action cuddle instead of just saying it's on the list that's confusing. Same for all CTa": accepted at once; the farmer busy: counted now, hearts over the bird, no visit)
  const r = game.cuddle(id); if (!r || r.happy) return r;
  const b = birdOf(id), gb = game.bird(id), farmer = farmerName();
  gameUI.close(); holdBird(null);
  if (b && b.isGoose) {      // (a call duck: the farmer comes and picks her up for a cuddle, as a hen; if he can't, she turns to you, hearts, a bob and a quack)
    const P = !busyNow && duckVisitOk(b) ? penSpec(b.plot) : null;
    if (P && farmLife.visitPen(P, 'cuddle', b)) wake(1500); else if (b.pen.cuddled(b)) { heartsOver(b); wake(1500); }
  }
  else if (b && busyNow) { heartsOver(b); wake(1500); }
  else if (b && farmLife && !farmLife.home && !farmLife.running && !b.busy() && !b.nightNow(0.3)) {
    const P = penSpec(b.plot);
    if (P && farmLife.visitPen(P, 'cuddle', b)) wake(1500);
  }
  hint(r.up ? game.t('trust_up' + r.up, { name: gb.name, farmer, xp: r.xp }) : game.t('cuddle_done', { name: gb.name, farmer, xp: r.xp }));
  if (r.xp) { gameUI.refresh(); gameUI.bumpCoins(); }
  starsSeen.set(id, game.stars(gb));                      // (a star from the cuddle: said with it)
  if (r.star) setTimeout(() => starParty(gb), 900);
  jobsDone(r.done); guideDid('cuddle');
  return r;
}
// A star earned (13 Nov 2026, Audrey: "We need an animation when she passes level"): gold stars burst up over her, she hops
// and flaps, a chime, and a banner in the middle of the screen for a few seconds: her stars, her name, and what the new star
// brings (her eggs' new price; a rooster: better chicks). Nothing to tap; it doesn't cover a card's buttons for long
let STAR_TOAST = null;
function starParty(gb) {
  const b = birdOf(gb.id), n = game.stars(gb), hen = gb.sex === 'h';
  if (b && b.root.visible) {
    const w = b.root.getWorldPosition(new THREE.Vector3()); w.y += b.isGoose ? 0.3 : b.rig.scale * 0.9;
    for (let k = 0; k < 9; k++) setTimeout(() => spawnHeart(w.clone().add(new THREE.Vector3(0, 0.04 * (k % 3), 0)), true), k * 110);
    if (!b.isGoose && !b.asleep && !b.busy()) { b.act = { type: 'flap', left: 0.8 }; b.hopT = 0; b.wait = Math.max(b.wait || 0, 1.1); b.route = null; }
  }
  if (sound && sound.chime) sound.chime();
  if (!STAR_TOAST) { STAR_TOAST = document.createElement('div'); STAR_TOAST.className = 'gstarup'; STAR_TOAST.hidden = true; STAR_TOAST.setAttribute('role', 'status'); document.body.append(STAR_TOAST); }
  const T = STAR_TOAST, row = document.createElement('div'), nm = document.createElement('div'), sub = document.createElement('div');
  row.className = 'gstarup-s'; for (let i = 0; i < 5; i++) { const sp = document.createElement('span'); sp.textContent = i < n ? '★' : '☆'; if (i < n) sp.className = i === n - 1 ? 'on new' : 'on'; row.append(sp); }
  nm.className = 'gstarup-n'; nm.textContent = game.t(n === 1 ? 'star_toast1' : 'star_toast', { name: gb.name, n });
  sub.className = 'gstarup-t'; sub.textContent = hen ? '🥚 ' + game.t('star_eggs', { p: game.henEggPrice(gb) }) : '🐣 ' + game.t('star_kids');
  T.replaceChildren(row, nm, sub); T.hidden = false; T.classList.remove('go'); void T.offsetWidth; T.classList.add('go');
  clearTimeout(T._t); T._t = setTimeout(() => { T.hidden = true; }, 4200);
  wake(4500);
}
// a bird gaining a star while you watch (time on the farm, a brood, a cuddle): a word and a little burst of stars over her
const starsSeen = new Map();
function watchStars() {
  for (const gb of game.data.birds) {
    const s = game.stars(gb), was = starsSeen.get(gb.id);
    starsSeen.set(gb.id, s);
    if (was === undefined || s <= was) continue;
    starParty(gb);
  }
}
// the farmer stops at a coop's fence: its trusting birds trot over to the front fence to say hello, a heart over each
function greetFarmer(at) {
  if (!GAME_MODE || !game.data) return;
  let plot = null, best = 6;
  for (const p of gamePlots()) { const d = Math.hypot(p.centre.x - at[0], p.centre.z - at[1]); if (d < best) { best = d; plot = p; } }
  if (!plot) return;
  const f = plot.frame, v = new THREE.Vector3(at[0], 0, at[1]); f.updateMatrixWorld(true); f.worldToLocal(v);
  const Y = penOf(plot).yard, fx = Math.max(Y.min[0] + 0.25, Math.min(Y.max[0] - 0.25, v.x)), fz = Y.max[2] - 0.2;
  let k = 0;
  for (const b of plot.birds) {
    const gb = b.gid && game.bird(b.gid);
    if (!gb || game.trustLevel(gb) < 2 || b.busy() || b.asleep || b.cuddle || b.nightNow(0.3)) continue;
    const off = [0, 0.32, -0.32, 0.6][k++] || 0, x = Math.max(Y.min[0] + 0.15, Math.min(Y.max[0] - 0.15, fx + off)), z = fz - (k > 2 ? 0.25 : 0);
    if (!yardFree(x, z, plot)) continue;
    if (b.comeForCuddle([x, z], Math.atan2(v.x - x, v.z - z))) b.cuddle.greet = { t: 0 };      // (a heart when she's there, then off she goes)
  }
  if (plot.callPen) for (const d of plot.callPen.ducks) {       // (the call ducks: to the front of their yard, if the pond's not in the way)
    const gb = d.gid && game.bird(d.gid);
    if (!gb || game.trustLevel(gb) < 2) continue;
    const off = [0, 0.32, -0.32, 0.6][k++] || 0, x = Math.max(Y.min[0] + 0.15, Math.min(Y.max[0] - 0.15, fx + off));
    plot.callPen.greet(d, x, fz, Math.atan2(v.x - x, v.z - fz));
  }
}
let BIRD_BACK = null;
function openBirdCard(b) {
  const gb = game.data.birds.find(x => x.id === b.gid); if (!gb) return;
  gameUI.birdCard(gb); holdBird(b);
  const w = b.root.getWorldPosition(new THREE.Vector3()), hz = Math.hypot(VIEW_DIR.x, VIEW_DIR.z);
  if (!BIRD_BACK) BIRD_BACK = { x: view.target.x, z: view.target.z, size: view.size };      // (the view as it was: back to it when her card shuts)
  if (sideways()) {                 // (sideways: the card on the right half, she close up in the middle of the left half)
    const size = Math.min(view.size, 0.95), up = -0.2 * size / PITCH_SIN, upp = 2 * size / Math.max(1, canvas.clientHeight);
    const side = (gameUI.sheet.offsetWidth + 24) / 2 * upp, right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion); right.y = 0; right.normalize();
    focusOn(w.x + VIEW_DIR.x / hz * up + right.x * side, w.z + VIEW_DIR.z / hz * up + right.z * side, size);
    return;
  }
  const size = Math.min(view.size, 1.35), up = 0.32 * size / PITCH_SIN;      // (upright: her feet a third of the way up the screen, her head under the top bar)
  focusOn(w.x + VIEW_DIR.x / hz * up, w.z + VIEW_DIR.z / hz * up, size);
}
function gameSheetClosed(k) { holdBird(null); if (k === 'bird' && BIRD_BACK) setTimeout(() => { if (gameUI.kind === 'bird') return; const B = BIRD_BACK; BIRD_BACK = null; if (B && !gameUI.isOpen && !pointers.size) focusOn(B.x, B.z, B.size); }, 0); if (k === 'showres') endShowDay(); if (k === 'intro') { GUIDE_UI.intro = false; GUIDE_UI.on = true; } wake(300); }

// ---- the game's eggs and feed (game.js has the rules; here they're seen). Once a second: the lays that are due. A hen
// whose time has just come walks in and lays (the egg counts when it's in the straw, gameLaid); one that can't go yet
// (busy, the nest taken, the page not in view) has a couple of minutes, then her egg is simply there, as for a lay while
// the game was shut. The feeders' grain goes down with the save's level; bubbles over a nest with eggs and a feeder low.
const LIVE_LAY = 150e3;
let MILES_NOTED = -1, WAIT_NOTED = 0, gameTickAt = 0, fullNoted = 0, jobsDay = '';
const gamePlots = () => plots.filter(p => p.gc && !p.draft);          // (not a new coop still being placed)
function syncNest(plot) { const c = plot.gc && game.coop(plot.gc.id); if (!c) return; plot.gc = c; if (plot.nest.count !== c.eggs) { plot.nest.count = c.eggs; plot.nest.pop = 1; showEggs(plot); } }
function canLayNow(b) {
  return b.root.visible && !b.laying && !b.roost && !b.asleep && !b.cuddle && !b.called && !b.held && !b.plot.farmer && !b.plot.fw && !b.plot.nest.by && !b.nightNow(0.25) && !(inside.open && inside.plot === b.plot);
}
// ---- Rusty's visits in the game (release 3; game.js foxTonight, foxTick): tonight's played on the farm when it's open at
// his time (the farm's own visit, nightvisit.js: the guards, the farmer's torch, the eggs taken at an open door); its end
// kept as the night's story, already seen. The nights the farm was shut: worked out by the game, a card in the morning
let FOXLIVE = null;
// (returns the night being played, or about to be, which the game leaves to the farm)
function foxLiveTick(now, live) {
  if (FOXLIVE) return FOXLIVE.key;
  if (!nightVisit || !live || (replay && replay.on)) return null;
  const tn = game.foxTonight(now); if (!tn || now < tn.t || now > tn.t + 20 * 60e3) return null;
  const p = gamePlots().find(q => q.gc && q.gc.id === tn.coop); if (!p) return null;
  FOXLIVE = { key: tn.key, coop: tn.coop };
  if (!nightVisit.start(p.index)) FOXLIVE = null;                       // (not out yet: in a moment; past his time, the game's)
  return tn.key;
}
function foxLiveDone() {
  const V = nightVisit, e = V.ended, p = V.target, by = ['geese', 'dog', 'team'].includes(e) ? e : e === 'shooed' ? 'farmer' : e !== 'shut' && (geeseOwned() || dogOwned()) ? (geeseOwned() && dogOwned() ? 'team' : geeseOwned() ? 'geese' : 'dog') : null;
  game.foxResolve(FOXLIVE.key, { coop: p && p.gc ? p.gc.id : FOXLIVE.coop, open: e === 'shut' ? false : e === 'eggs' || e === 'pecked' ? true : !!(p && doorOpen(p)), by, took: V.took || 0 });
  game.foxWatched();                                                      // (seen as it happened)
  FOXLIVE = null; V.ended = null;
}
// the morning's film of last night, from the game's story
function foxRec() {
  const l = game.foxLast(); if (!l) return null;
  const p = gamePlots().find(q => q.gc && q.gc.id === l.coop); if (!p) return null;
  const d = new Date(l.t);
  return { coop: p.index, open: l.open, hour: d.getHours() + d.getMinutes() / 60, hen: l.hen, eggs: l.eggs, by: l.by };
}
function gameTick(now = Date.now(), force = false) {
  if (!GAME_MODE || !game.data || (!force && now - gameTickAt < 1000)) return;
  gameTickAt = now;
  const live = document.visibilityState !== 'hidden';
  const tonight = foxLiveTick(now, live);                               // (tonight's visit, if it's time and the farm is open)
  if (game.foxTick(now, tonight)) { for (const p of gamePlots()) { p.gc = game.coop(p.gc.id) || p.gc; syncNest(p); } gameUI.refresh(); }      // (the nights gone by: what Rusty took)
  // (a milestone reached: said, with where to collect it: 12 Nov 2026, Audrey, of the secret one won silently: "receive no
  // notification nothing had to look for it"; the secret one has its own word, at the kiss)
  { const mr = game.milesReady(); if (mr > MILES_NOTED && !gameUI.isOpen && !MOVE.plot && document.getElementById('loading') === null) { const first = MILES_NOTED < 0; MILES_NOTED = mr; if (!first || mr) { const id = MILE_IDS.find(k => game.mileReached(k) > game.mileClaimed(k)), P = id ? game.milePay(id, game.mileClaimed(id)) : null; hintNext(mr > 1 || !P ? game.t('mile_ready_n', { n: mr }) : game.t('mile_ready', { name: game.t('mile_' + id), c: P.coins.toLocaleString(game.locale()) })); } } else if (mr < MILES_NOTED) MILES_NOTED = mr; }
  if (BIRD_BACK && gameUI.isOpen && gameUI.kind !== 'bird') BIRD_BACK = null;      // (on to another card from hers: the view stays)
  { const wn = game.waitingCoops().length; if (wn > WAIT_NOTED && !gameUI.isOpen && !MOVE.plot && document.getElementById('loading') === null) { WAIT_NOTED = wn; hintNext(game.t('coop_waits'), () => game.waitingCoops().length > 0 && !MOVE.plot); } else if (wn < WAIT_NOTED) WAIT_NOTED = wn; }      // (a coop waiting in the Book: said when the farm opens and whenever another comes)
  if (live) { const dw = game.dawnWorms(now); if (dw) hint(game.t('dawn_worms', { n: dw })); }      // (the morning's worms; said before the day's other news, which stays on top)
  const news = game.broodTick(now);
  if (news.length) broodNews(news, now);
  if (game.showTick(now).length) gameUI.refresh();                    // (a show judged: its results card once the farm's free)
  const jd = game.jobs(now).day; if (jd !== jobsDay) { jobsDay = jd; gameUI.refresh(); }      // (midnight: new jobs, the clipboard's dot)
  for (const p of gamePlots()) syncBrood(p, now, live, news);
  for (const e of game.dueLays(now)) {
    const b = birdOf(e.hen);
    if (b && b.layEvt && !b.laying) b.layEvt = null;                     // (a lay cut short: she'll go again, or it's simply there)
    if (b && b.layEvt) continue;                                          // on her way to lay it
    const c = game.coop(e.coop);
    if (b && c && now - e.t < LIVE_LAY && game.feedAt(c, e.t) > 0 && c.eggs < NEST_MAX) {
      if (live && (b.isGoose ? b.pen.canLay(b) : canLayNow(b))) { b.layEvt = e; if (b.isGoose) b.pen.layNow(b); else b.startLaying(); wake(1500); }      // (a call duck: up her gangplank to the nest)
      continue;                                                            // (or a little later)
    }
    const res = game.layEgg(e.hen, e.t, now);
    if (res === 'full' && now - fullNoted > 600e3) { fullNoted = now; hint(game.t('nest_full')); }
    if (res === 'laid' && e.first && b) hint(game.t('first_egg', { name: b.name }));
  }
  for (const p of gamePlots()) { syncNest(p); if (!(p.pourUntil > performance.now())) setFeed(p, game.feedLeft(p.gc, now)); }
  bubbleText(now);
  tickWheat();
  if (now - (game.data.lastSeen || 0) > 60e3) game.seenNow(now);      // (while open: when the farm was last seen, for the welcome-back summary)
  syncLand();
  watchStars();
  showNews();
}
function gameLaid(b) {                       // her egg is in the straw: into the save
  const e = b.layEvt; b.layEvt = null;
  if (!e) return;
  const res = game.layEgg(e.hen, e.t);
  if (res === 'laid' && e.first) hint(game.t('first_egg', { name: b.name }));
  b.plot.gc = game.coop(b.plot.gc.id) || b.plot.gc;
  b.plot.nest.count = b.plot.gc.eggs;                                     // (the save's count, the new egg popping in)
  bubbleText(Date.now(), b.plot);
}
// the bubbles: built once for each coop, their words now and then, placed over the nest and the feeder every frame
function bubbleFor(plot) {
  if (plot.bub) return plot.bub;
  const mk = (cls, onTap) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'gbub ' + cls; e.hidden = true; e.addEventListener('click', ev => { ev.stopPropagation(); onTap(); }); document.body.append(e); return e; };
  const eggs = mk('geggs', () => collectAt(plot)), feed = mk('gfeed', () => feederCard(plot));
  const brood = mk('gbrood', () => { const c = game.coop(plot.gc.id), m = c && c.brood && plot.birds.find(b => b.gid === c.brood.hen); if (m) openBirdCard(m); });
  eggs.style.setProperty('--egg', eggColourOf(plot.breed));
  return (plot.bub = { eggs, feed, brood, n: -1, f: '', b: '' });
}
function bubbleText(now = Date.now(), only = null) {
  for (const p of only ? [only] : gamePlots()) {
    const B = bubbleFor(p), c = p.gc, n = c.eggs;
    if (n !== B.n) {
      B.eggs.replaceChildren(Object.assign(document.createElement('span'), { className: 'gegg-i' }), document.createTextNode(String(n)), Object.assign(document.createElement('span'), { className: 'gfresh', textContent: '✨' }));
      B.eggs.classList.toggle('full', n >= NEST_MAX); B.eggs.setAttribute('aria-label', game.t('eggs') + ' ' + n);
      if (n > B.n && B.n >= 0) { B.eggs.classList.remove('pop'); void B.eggs.offsetWidth; B.eggs.classList.add('pop'); }
      B.n = n; if (!n) B.eggs.hidden = true;
    }
    const fresh = n > 0 && game.freshIn(c, now) > 0;          // (fresh eggs waiting, laid within 3 hours: a sparkle, worth more XP)
    if (fresh !== B.fresh) { B.fresh = fresh; B.eggs.classList.toggle('fresh', fresh); }
    // sitting on her eggs: how long till they hatch
    const br = c.brood && !c.brood.hatched ? c.brood : null, ms = br ? game.hatchAt(c) - now : 0;
    // (12 Nov 2026, Audrey, eight bubbles on the screen: "That's too busy too many messages"; her choice "Only when there's something to do": no bubble for what's only a wait: a brood's hours, a crop's or the wheat's time left; those are on the card of the thing when it's tapped)
    const bt = '';
    if (bt !== B.b) { B.b = bt; B.brood.textContent = bt; }
    const left = game.feedLeft(c, now), f = left <= 0 ? 'empty' : left < 0.25 ? 'low' : '';
    if (f !== B.f) { B.f = f; B.feed.className = 'gbub gfeed ' + f; B.feed.textContent = f ? '🌾 ' + game.t(f === 'empty' ? 'bub_empty' : 'bub_low') : ''; }
  }
}
const bubV = new THREE.Vector3();
// the farm's bubbles kept clear of the buttons (8 Nov 2026, Audrey: "Yes" to it, after a wheat field's "🌱 4 h" slipped
// under the basket in the corner column): one over a button moves the least way off it (left of the column, below the
// top bar...), its tail still pointing at what it's about; with no room near (moved over 140 px, or off the screen) it
// hides till the farm's moved on. The buttons' places read a couple of times a second, a bubble's size when its words change
function clearRects() {
  const now = performance.now();
  if (now - CLEAR.at < 400) return CLEAR.rects;
  CLEAR.at = now; CLEAR.rects = [];
  for (const b of document.querySelectorAll(CLEAR.sel)) { const r = b.getBoundingClientRect(); if (r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden') CLEAR.rects.push(r); }
  return CLEAR.rects;
}
function bubAt(e, sx, sy) {
  e.hidden = false;
  if (e._t !== e.textContent || !e._w) { e._t = e.textContent; e._w = e.offsetWidth; e._h = e.offsetHeight + 7; }      // (+ its tail)
  const w = e._w, h = e._h, M = 6, W = canvas.clientWidth, H = canvas.clientHeight, R = clearRects();
  const L = sx - w / 2, Rt = sx + w / 2, T = sy - h, B = sy;
  const clear = (dx, dy) => L + dx >= 4 && Rt + dx <= W - 4 && T + dy >= 0 && B + dy <= H && !R.some(r => Rt + dx + M > r.left && L + dx - M < r.right && B + dy + M > r.top && T + dy - M < r.bottom);
  let x = sx, y = sy;
  if (!clear(0, 0)) {      // (every way off every button, sideways, up or down or both: the shortest that clears them all)
    const DX = [0], DY = [0];
    for (const r of R) { DX.push(r.left - M - Rt, r.right + M - L); DY.push(r.top - M - B, r.bottom + M - T); }
    let best = null;
    for (const dx of DX) for (const dy of DY) { const d = Math.hypot(dx, dy); if (d <= 140 && (!best || d < best[2]) && clear(dx, dy)) best = [dx, dy, d]; }
    if (!best) { e.hidden = true; return; }
    x += best[0]; y += best[1];
  }
  e.style.left = x.toFixed(1) + 'px'; e.style.top = y.toFixed(1) + 'px'; e.dataset.at = sx.toFixed(1) + ',' + sy.toFixed(1);      // (where it points: for the tests)
  const tail = Math.max(-(w / 2 - 14), Math.min(w / 2 - 14, sx - x));      // (the tail towards what it's about)
  e.style.setProperty('--tail', tail.toFixed(1) + 'px');
}
function placeBubbles() {
  if (!GAME_MODE) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (game.data) { fieldBubbles(w, h); tickGuide(); }
  { // the patch for sale: "🪧 For sale · 100" over its sign
    const B = saleBubble(), n = SALE.field >= 0 && SALE.at && game.landForSale();
    if (!n || inside.open) B.hidden = true;
    else {
      const txt = '🪧 ' + game.t('bub_sale') + ' · ' + n.price; if (B.textContent !== txt) B.textContent = txt;
      bubV.copy(SALE.at); bubV.project(camera);
      const sx = (bubV.x + 1) / 2 * w, sy = (1 - bubV.y) / 2 * h;
      if (bubV.z > 1 || sx < -40 || sx > w + 40 || sy < 20 || sy > h + 40) B.hidden = true;
      else bubAt(B, sx, sy);
    }
  }
  { // the farmhouse at dusk: "🌙 Goodnight" over it, till the round is done
    if (!HOUSE_HIT && game.data && game.nightOpen(Date.now(), clockHour())) try { farmhouseAt(new THREE.Ray()); } catch (e) { /* */ }
    const B = nightBubble(), on = game.data && HOUSE_HIT && !inside.open && !SHOWDAY && game.nightOpen(Date.now(), clockHour());
    if (!on) B.hidden = true;
    else {
      const txt = '🌙 ' + game.t('gn_btn'); if (B.textContent !== txt) B.textContent = txt;
      HOUSE_HIT.box.getCenter(bubV); bubV.y = HOUSE_HIT.box.max.y + 0.1; bubV.applyMatrix4(HOUSE_HIT.m); bubV.project(camera);
      const sx = (bubV.x + 1) / 2 * w, sy = (1 - bubV.y) / 2 * h;
      if (bubV.z > 1 || sx < -40 || sx > w + 40 || sy < 20 || sy > h + 40) B.hidden = true;
      else bubAt(B, sx, sy);
    }
  }
  { // the farm stall: "🧺 Ready!" over it while a basket's ready to deliver (village orders)
    const B = orderBubble(), S = stallSpot(), n = game.data && game.ordersOpen() ? game.ordersReady() : 0;
    if (!n || !S || inside.open || ORDER_RUN) B.hidden = true;
    else {
      const txt = '🧺 ' + game.t('ord_readyb') + (n > 1 ? ' · ' + n : ''); if (B.textContent !== txt) B.textContent = txt;
      bubV.set(S.top[0], S.top[1], S.top[2]); bubV.project(camera);
      const sx = (bubV.x + 1) / 2 * w, sy = (1 - bubV.y) / 2 * h;
      if (bubV.z > 1 || sx < -40 || sx > w + 40 || sy < 20 || sy > h + 40) B.hidden = true;
      else bubAt(B, sx, sy);
    }
  }
  for (const p of gamePlots()) {
    const B = p.bub; if (!B) continue;
    const put = (e, show, x, y, z) => {
      if (!show || inside.open) { e.hidden = true; return; }
      bubV.set(x, y, z); p.frame.localToWorld(bubV); bubV.project(camera);
      const sx = (bubV.x + 1) / 2 * w, sy = (1 - bubV.y) / 2 * h;
      if (bubV.z > 1 || sx < -40 || sx > w + 40 || sy < 20 || sy > h + 40) { e.hidden = true; return; }
      bubAt(e, sx, sy);
    };
    const G = nestOf(p), f = penOf(p).feeder;
    put(B.eggs, B.n > 0, G.win[0], G.win[2] - 0.05, 0.52);            // (its tail on the nest window)
    put(B.feed, !!B.f, f[0], 0.46, f[2]);
    put(B.brood, !!B.b, G.win[0] - 0.55, G.win[2] - 0.05, 0.52);
  }
}
// the egg collection (28 Nov 2026): a breed's first egg collected, a rare find: said after the sale
function eggNews(r) {
  if (!r) return;
  if (r.rare) hintNext(game.t(r.rare.first ? 'rare_found_new' : 'rare_found', { hen: r.rare.hen, what: game.t('rare_' + r.rare.k + '_a'), c: r.rare.coins.toLocaleString(game.locale()) }));
  if (r.newEgg) hintNext(game.t('egg_new', { breed: game.kindName(r.newEgg), egg: game.t('egg_' + r.newEgg) }));
}
// the welcome-back card's "Collect all eggs": every nest's eggs fly to the coins at once, sold
function collectAll() {
  gameUI.close();
  let n = 0, coins = 0, kept = 0, xp = 0; const done = [], news = [];
  for (const plot of gamePlots()) {
    if (!plot.gc.eggs) continue;
    const B = bubbleFor(plot), at = B.eggs.hidden ? null : B.eggs.getBoundingClientRect();
    const r = game.collect(plot.gc.id); if (!r) continue;
    n += r.n; coins += r.coins; kept += r.kept; xp += r.xp; if (r.done) done.push(...[].concat(r.done)); news.push(r);
    plot.gc = game.coop(plot.gc.id); plot.nest.count = 0; showEggs(plot); bubbleText(Date.now(), plot);
    gameUI.flyEggs(at ? { x: at.left + at.width / 2, y: at.top + at.height / 2 } : { x: canvas.clientWidth / 2, y: canvas.clientHeight * 0.6 }, r.n, eggColourOf(plot.breed));
  }
  if (n) { hint(game.soldText({ kept, sold: n - kept, coins, xp })); guideDid('eggs'); }
  news.forEach(eggNews);
  jobsDone(done);
  return { n, coins };
}
// ---- the peacock's feathers (Audrey, 1 Nov: "His dropped feathers (Recommended)"): those lying in his yard
// (game.feathersAt), one to three, each a train feather flat on the ground, its eye at one end, at spots of their own in
// the yard (clear of what's in it, of the farmer's ways and of each other); a tap on one: it lifts, turns over and flies
// to the coins (sold: game.pickFeather)
let FEATHER_MAT = null; const FEATHER_Y = 0.035;
function featherMat() {
  if (FEATHER_MAT) return FEATHER_MAT;
  // (drawn as a real one is, Audrey 1 Nov: "Make it lifelike": long loose strands, bronze-green, along the shaft, finer and
  // wispier low down; at the tip the eye, heart-shaped and dark blue in the middle (the notch where the shaft comes in),
  // ringed with turquoise, copper and golden green, a fringe of loose strands round it; the shaft a soft cream)
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d'), R = rng(7), X = 64, E = 110, H = 1.4;
  x.lineCap = 'round';
  const strand = (x0, y0, len, ang, bend, col, a, wdt) => { x.strokeStyle = col; x.globalAlpha = a; x.lineWidth = wdt;
    const ex = x0 + Math.sin(ang) * len, ey = y0 - Math.cos(ang) * len; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo((x0 + ex) / 2 + Math.cos(ang) * bend, (y0 + ey) / 2 + Math.sin(ang) * bend, ex, ey); x.stroke(); };
  const BARB = ['#6f9a3c', '#8aa443', '#a5923f', '#5b8536', '#b49a48', '#4f7a33'];
  for (let y = 506; y > E + 30; y -= 1.6) {      // (the barbs, both sides: short and downy at the foot, long and loose up to the eye)
    const u = (506 - y) / (506 - E - 30), len = 6 + 52 * Math.pow(u, 0.8), down = u < 0.12;
    for (const sd of [-1, 1]) {
      if (R() < (down ? 0.5 : 0.15)) continue;      // (gaps between them)
      const ang = sd * (0.55 + 0.35 * R() - 0.15 * u), col = down ? '#d8cfa8' : BARB[Math.floor(R() * BARB.length)];
      strand(X + sd * 1.2, y, len * (0.75 + 0.35 * R()), ang, sd * (3 + 4 * R()), col, down ? 0.45 : 0.55 + 0.35 * R(), down ? 1 : 1.1 + 0.6 * R());
    }
  }
  for (let k = 0; k < 260; k++) {      // (the fringe round the eye: loose golden-green strands)
    const t = R() * Math.PI * 2, r0 = (26 + 4 * R()) * H, len = 10 + 12 * R(), x0 = X + Math.cos(t) * r0 * 0.8, y0 = E + Math.sin(t) * r0;
    strand(x0, y0, len, Math.atan2(Math.cos(t), -Math.sin(t)) + (R() - 0.5) * 0.4, (R() - 0.5) * 6, ['#9db63e', '#7fa63a', '#c2ad4a', '#6a9a38'][Math.floor(R() * 4)], 0.5 + 0.4 * R(), 1.2);
  }
  x.globalAlpha = 1;
  // (the eye, a heart, its notch at the foot where the shaft comes in; drawn from the outside in)
  const heart = (sx, sy, col, dy = 0) => { x.fillStyle = col; x.beginPath(); const cy = E + dy * H; sx *= H; sy *= H;
    x.moveTo(X, cy + 30 * sy); x.bezierCurveTo(X - 10 * sx, cy + 36 * sy, X - 30 * sx, cy + 18 * sy, X - 29 * sx, cy - 4 * sy);
    x.bezierCurveTo(X - 28 * sx, cy - 30 * sy, X + 28 * sx, cy - 30 * sy, X + 29 * sx, cy - 4 * sy);
    x.bezierCurveTo(X + 30 * sx, cy + 18 * sy, X + 10 * sx, cy + 36 * sy, X, cy + 30 * sy); x.closePath(); x.fill(); };
  heart(1.0, 1.0, '#7fa83c'); heart(0.86, 0.88, '#b88a3e', 1); heart(0.74, 0.76, '#c7783a', 2); heart(0.62, 0.64, '#27b3ad', 3); heart(0.5, 0.52, '#1f8f9a', 4);
  heart(0.4, 0.4, '#1b2378', 6); heart(0.3, 0.3, '#28195e', 7);
  x.fillStyle = 'rgba(140, 170, 255, 0.35)'; x.beginPath(); x.ellipse(X - 4, E + 4, 4, 5, 0, 0, Math.PI * 2); x.fill();      // (a glint)
  // (the shaft: a soft cream, thinning towards the eye)
  for (let y = 510; y > E + 30; y -= 2) { const u = (510 - y) / (510 - E - 30); x.strokeStyle = '#d9c99c'; x.globalAlpha = 0.85; x.lineWidth = 3.2 - 2 * u; x.beginPath(); x.moveTo(X, y); x.lineTo(X, y - 2.5); x.stroke(); }
  x.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  FEATHER_MAT = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.2, transparent: true, alphaTest: 0.12, roughness: 0.45, metalness: 0.1, side: THREE.DoubleSide });      // (a slow shimmer, so it's seen: tickFeathers)
  return FEATHER_MAT;
}
function featherSpots(plot) {
  const key = plot.tier + '/' + plot.gc.id;
  if (plot.fSpots && plot.fSpots.key === key) return plot.fSpots.at;
  const P = penOf(plot), Y = P.yard, r = rng(1 + (parseInt(plot.gc.id.slice(1), 10) || 0) * 7919), lanes = farmerLanes(plot), C = [];
  for (let x = Y.min[0] + 0.35; x <= Y.max[0] - 0.35; x += 0.22) for (let z = Y.min[2] + 0.45; z <= Y.max[2] - 0.3; z += 0.22)
    if (!P.obstacles.some(o => Math.hypot(x - o[0], z - o[2]) < o[3] + 0.22) && !lanes.some(L => laneDist(x, z, L) < 0.4)) C.push([x, z]);
  for (let i = C.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [C[i], C[j]] = [C[j], C[i]]; }
  const at = [];
  for (const q of C) { if (at.length >= FEATHERS.max) break; if (at.every(a => Math.hypot(a[0] - q[0], a[1] - q[1]) > 0.75)) at.push([q[0], q[1], r() * Math.PI * 2]); }
  plot.fSpots = { key: lanes.length ? key : null, at };      // (the farmer's ways not known yet: again later)
  return at;
}
function tickFeathers(dt) {
  if (!game.data) return;
  if (FEATHER_MAT) { const t = performance.now() / 1000; FEATHER_MAT.emissiveIntensity = 0.18 + 0.22 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2), 3); }      // (its eye catching the light now and then)
  for (const p of plots) {
    if (p.breed !== 'pea' || !p.gc || p.kind !== 'coop') { if (p.feathers) for (const F of p.feathers) F.mesh.visible = false; continue; }
    const n = game.feathersAt(p.gc), S = featherSpots(p), F = p.feathers || (p.feathers = []);
    for (let i = 0; i < FEATHERS.max; i++) {
      if (!S[i]) continue;
      let f = F[i];
      if (!f) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.52), featherMat()); m.rotation.order = 'YXZ'; m.receiveShadow = true; m.renderOrder = 1; p.frame.add(m); f = F[i] = { mesh: m, fly: 0 }; }
      const m = f.mesh;
      if (f.fly) {      // (picked up: it lifts, turning over, and is gone; the coins fly from it)
        f.fly += dt; const u = Math.min(1, f.fly / 0.6);
        m.position.set(S[i][0], FEATHER_Y + 0.32 * Math.sin(u * Math.PI / 2), S[i][1]); m.rotation.set(-Math.PI / 2 + 1.2 * u, S[i][2] + 3 * u, 0);
        if (u >= 1) { f.fly = 0; m.visible = false; if (f.done) { const d = f.done; f.done = null; d(); } }
        continue;
      }
      m.visible = i < n; m.position.set(S[i][0], FEATHER_Y, S[i][1]); m.rotation.set(-Math.PI / 2, S[i][2], 0);
    }
  }
}
function featherTap(plot, i) {
  const n = game.feathersAt(plot.gc), r = game.pickFeather(plot.gc.id); if (!r) return;
  const F = plot.feathers, S = plot.fSpots.at, last = n - 1;
  if (i !== last && F[last] && S[last]) { [F[i], F[last]] = [F[last], F[i]]; [S[i], S[last]] = [S[last], S[i]]; }      // (the others stay where they lie)
  const f = F[last]; f.fly = 1e-4;
  f.done = () => { const v = f.mesh.getWorldPosition(new THREE.Vector3()); v.project(camera); gameUI.flyEggs({ x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight }, 1, null, null, 'gfeather'); };
  hint(game.t('feather_sold1', { c: r.coins }));
  wake(1500);
}
// ---- the Glutton's apples (6 Nov 2026, Audrey: "Do we still have the apple trees for the gloutons chickens?"; "Yes, with
// the apple egg"; then "I'd like the tree outside the coop as the gluton escape to eat"): her coop's little apple tree in
// its tub (village.glb apple_tub: stylized/village3d.py apple_tub_v), just outside the pen on one side (the coop's
// footprint takes in a strip there, APPLE_STRIP: nothing else stands on it, it moves with the coop), planted the first time
// a Glutton hen lives there, on the side the camera sees if there's room (appleSideFor; game.plantApple). Its apples
// (game.applesAt) hang under the crown's edge on the sides she can stand under; now and then while you watch she escapes:
// over the side fence with a flutter, round to an apple, a hop for it (play.js 'apple'); it falls in front of her and she
// eats it (game.eatApple); after two she settles under the tree and lays an apple egg there; then back over the fence. A
// tap on the egg: sold (game.sellAppleEgg); on the tree: how many apples it has, or when the next one's ripe
const APPLE_HANG = 0.8, APPLE_GOLD = '#f2c14e', APPLE_LIE = 0.032;
let APPLE_GEO = null, APPLE_MAT = null, AEGG_MAT = null;
function appleGeo() {
  if (APPLE_GEO) return APPLE_GEO;
  // (a round apple a little wider than tall, its top dimpled round a short stalk, a leaf by it; rosy red, a yellow-green
  // cheek on one side; its middle at the origin, the stalk up)
  const R = 0.036, body = new THREE.SphereGeometry(R, 16, 12).toNonIndexed(), P = body.attributes.position, col = [];
  const red = new THREE.Color('#c62f27'), rose = new THREE.Color('#e2553a'), cheek = new THREE.Color('#c9c04a'), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i) * 0.9, z = P.getZ(i);
    const t = y / (R * 0.9); if (t > 0.72) y -= (t - 0.72) / 0.28 * 0.007;      // (the dimple at its top)
    if (t < -0.85) y += (-0.85 - t) / 0.15 * 0.003;      // (a flatter bottom)
    P.setXYZ(i, x, y, z);
    c.copy(red).lerp(rose, 0.5 + 0.5 * Math.sin(x * 140 + z * 90)).lerp(cheek, Math.max(0, Math.min(1, (x / R - 0.15) * 1.1)) * 0.75);
    col.push(c.r, c.g, c.b);
  }
  body.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); body.computeVertexNormals();
  const tint = (g, hex) => { const k = new THREE.Color(hex), a = []; for (let i = 0; i < g.attributes.position.count; i++) a.push(k.r, k.g, k.b); g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); return g; };
  const top = R * 0.9 - 0.007, stalk = tint(new THREE.CylinderGeometry(0.0022, 0.003, 0.026, 5).translate(0, top + 0.011, 0).toNonIndexed(), '#5b4129');
  const leaf = new THREE.BufferGeometry(); leaf.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.016, 0, 0.012, 0.022, 0.006, 0.03, 0.026, 0.004, 0, 0.016, 0, 0.03, 0.026, 0.004, 0.012, 0.014, -0.004].map((v, i) => i % 3 === 1 ? v + top : v), 3));
  leaf.computeVertexNormals(); tint(leaf, '#5d9a38');
  for (const g of [body, stalk]) g.deleteAttribute('uv');
  APPLE_GEO = mergeGeometries([body, stalk, leaf], false);
  return APPLE_GEO;
}
function appleMat() { return APPLE_MAT || (APPLE_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, side: THREE.DoubleSide })); }
function appleEggMat() {
  if (AEGG_MAT) return AEGG_MAT;
  // (rosy gold: golden, warmer and rosier towards its foot, a soft glow now and then so it's seen in the grass: tickApples)
  const c = document.createElement('canvas'); c.width = 8; c.height = 64; const x = c.getContext('2d'), G = x.createLinearGradient(0, 0, 0, 64);
  G.addColorStop(0, '#ffe08a'); G.addColorStop(0.45, APPLE_GOLD); G.addColorStop(1, '#e8916a'); x.fillStyle = G; x.fillRect(0, 0, 8, 64);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return (AEGG_MAT = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffc35a, emissiveIntensity: 0.15, roughness: 0.28, metalness: 0.35 }));
}
// where a hen's beak is, for her size (rig.scale; measured on the drawn hens, the tip of the beak, 6 Nov evening): looking
// up (the apple pose: so far forward of her feet, so high), and bent down to eat from the ground (peck 1.45: so far
// forward, just above the ground)
const BEAK_UP = { sil: [0.31, 1.0], bra: [0.28, 1.11], pol: [0.28, 1.11] }, BEAK_EAT = 0.37;
const beakUp = b => { const k = BEAK_UP[baseBreed(b.breed)] || [0.21, 1.05], sc = b.rig.scale; return [k[0] * sc, k[1] * sc]; };
// the Glutton's corner beside a coop's pen on its side ('l' or 'r'), in its yard's own frame: [x0, z0, x1, z1]
const APPLE_STRIP = 0.95;
function appleStrip(gc, side) {
  const F = footBase(gc), sx = COOP_SHIFT.x, sz = COOP_SHIFT.z;
  return side === 'l' ? [F.x0 - APPLE_STRIP - sx, F.z0 - sz, F.x0 - sx, F.z1 - sz] : [F.x1 - sx, F.z0 - sz, F.x1 + APPLE_STRIP - sx, F.z1 - sz];
}
// where the tree stands in it (by the yard's back, half a metre out from the fence), where she goes over the fence (a
// clear spot inside by the side fence, a little in front of the tree, and where she lands outside), its apples (each where
// it hangs, and where she stands under it facing the trunk) and the nook where she lays (on the side the camera's on by
// default, so she and they are seen, not hidden behind its crown); null: no way over to it
function appleSpot(plot, side) {
  const R = appleStrip(plot.gc, side), pen = plot.pen, Y = pen.yard, obs = pen.obstacles, blk = plot.block0 || [], out = side === 'l' ? -1 : 1;
  const fence = side === 'l' ? R[2] : R[0], tx = fence + out * 0.55;
  const inStrip = (x, z, m = 0.1) => x > R[0] + m && x < R[2] - m && z > R[1] + m && z < R[3] - m;
  const roomy = (x, z) => inStrip(x, z, 0.14) && Math.abs(x - fence) > 0.28;      // (where she can stand: her body clear of the fence and the corner's edges)
  const inYard = (x, z) => x > Y.min[0] + 0.05 && x < Y.max[0] - 0.05 && z > Y.min[2] + 0.06 && z < Y.max[2] - 0.12 &&
    !obs.some(o => Math.hypot(x - o[0], z - o[2]) < o[3] + 0.14) && !blk.some(o => Math.hypot(x - o[0], z - o[1]) < o[2] + 0.14);
  const xin = side === 'l' ? Y.min[0] + 0.1 : Y.max[0] - 0.1, xout = fence + out * 0.27;
  // (where she goes over: a clear spot inside by the side fence, as near the yard's back as can be; the tree half a metre
  // or so along from it, towards the house if there's room, so she lands beside it, not on its tub)
  const zs = [];
  for (let z = Y.min[2] + 0.1; z <= Y.max[2] - 0.15; z += 0.05) if (inYard(xin, z) && inStrip(xout, z)) zs.push(+z.toFixed(3));
  zs.sort((a, b) => Math.abs(a - Y.min[2] - 0.35) - Math.abs(b - Y.min[2] - 0.35));
  const ST = 0.4, standAt = (tz) => { const out = []; for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; if (roomy(tx + Math.sin(a) * ST, tz + Math.cos(a) * ST)) out.push(a); } return out; };
  let zc = null, tz = null;
  for (const z of zs) {
    for (const dz of [-0.55, 0.55, -0.7, 0.7]) { const t = +(z + dz).toFixed(3); if (inStrip(tx, t, 0.3) && standAt(t).length >= 3) { zc = z; tz = t; break; } }
    if (zc !== null) break;
  }
  if (zc === null) return null;
  const yaw = plot.group.rotation.y, cx = Math.sin(VIEW_AZ0), cz = Math.cos(VIEW_AZ0);
  const camA = Math.atan2(cx * Math.cos(yaw) - cz * Math.sin(yaw), cx * Math.sin(yaw) + cz * Math.cos(yaw));      // (the camera's side, in the yard's own frame)
  // (she stands far enough out for her breast to clear the tub, her beak under the apple, her head clear of the crown
  // when she leaps: the apples just inside the crown's edge, under it)
  const stand = standAt(tz);
  const seen = stand.filter(a => Math.abs(wrapA(a - camA)) < 1.75), A = seen.length >= 3 ? seen : stand, slots = [], gap = a => Math.min(...slots.map(q => Math.abs(wrapA(a - q.a))), 9);
  while (slots.length < APPLES_RULE.max + 2) {      // (two more than a Rustic coop's tree holds: one more from Snug, one more at Deluxe)      // (the first nearest the camera, then spread round)
    let pick = null;
    for (const a of A) if (pick === null || (slots.length ? gap(a) > gap(pick) : Math.abs(wrapA(a - camA)) < Math.abs(wrapA(pick - camA)))) pick = a;
    if (pick === null || (slots.length && gap(pick) < 0.38)) break;
    const hr = 0.215, y = APPLE_HANG + (slots.length % 2 ? 0.008 : -0.006);
    slots.push({ a: pick, hang: [tx + Math.sin(pick) * hr, y, tz + Math.cos(pick) * hr], stand: [tx + Math.sin(pick) * ST, tz + Math.cos(pick) * ST], face: pick + Math.PI });
  }
  if (!slots.length) return null;
  let nook = null; for (const a of A) { const q = [tx + Math.sin(a) * (ST + 0.04), tz + Math.cos(a) * (ST + 0.04)]; if (roomy(q[0], q[1]) && (!nook || gap(a) > nook.g)) nook = { g: gap(a), at: q, a }; }
  return { side, at: [tx, tz], s: 1, strip: R, slots, nook: nook ? nook.at : slots[0].stand, nookA: nook ? nook.a : slots[0].a, camA,
    inAt: [xin, zc], outAt: [xout, zc], outA: Math.atan2(out, 0), inStrip, roomy };
}
// the side for a coop's tree: the one the camera sees first, where the coop with its corner there could stand as it is
// (clear of the lanes, other coops, the buildings, on the farm's own land) and there's a way over to it; null: neither
function appleSideFor(p, c) {
  const yaw = p.group.rotation.y, cx = Math.sin(VIEW_AZ0), cz = Math.cos(VIEW_AZ0), lx = cx * Math.cos(yaw) - cz * Math.sin(yaw);
  for (const side of lx < 0 ? ['l', 'r'] : ['r', 'l']) {
    if (!coopSpot(spotOf(c), { ...c, ap: { ...(c.ap || {}), side } }).ok) continue;
    if (appleSpot(p, side)) return side;
  }
  return null;
}
// the tree beside a coop that has one (in its corner beside the pen)
function dropApple(plot) { const A = plot.apple; if (A) { A.group.removeFromParent(); A.fall.removeFromParent(); plot.apple = null; } }
function appleTree(plot) {
  dropApple(plot);
  const gc = GAME_MODE && plot.gc && game.coop(plot.gc.id);
  if (!gc || !gc.ap || !gc.ap.side || !parts.apple_tub || plot.breed === 'call' || plot.breed === 'pea') return null;
  const S = appleSpot(plot, gc.ap.side); if (!S) return null;
  const g = new THREE.Group(); g.position.set(S.at[0], 0, S.at[1]); plot.frame.add(g);
  const gk = Math.max(0, Math.min(4, gc.tier || 0)), gx = 1 + 0.05 * gk, gy = 1 + 0.02 * gk;      // (11 Nov 2026: it grows with the coop, a little wider and taller at each look; its apples hang where they did, so she still reaches them)
  const tree = part('apple_tub'); tree.scale.set(S.s * gx, gy, S.s * gx); tree.rotation.y = (parseInt(gc.id.slice(1), 10) || 0) * 1.3;
  tree.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  g.add(tree);
  const apples = S.slots.map(sl => { const m = new THREE.Mesh(appleGeo(), appleMat()); m.castShadow = true; m.position.set(sl.hang[0] - S.at[0], sl.hang[1], sl.hang[2] - S.at[1]); m.rotation.y = sl.a * 2.7; m.visible = false; g.add(m); return m; });
  const egg = new THREE.Mesh(EGG_GEO, appleEggMat()); egg.castShadow = true; egg.receiveShadow = true; egg.visible = false; egg.userData.moves = true;
  egg.position.set(S.nook[0] - S.at[0], 0.038, S.nook[1] - S.at[1]); egg.rotation.set(1.35, S.nookA, 0.15); egg.scale.set(0.068, 0.088, 0.068); g.add(egg);
  const fall = new THREE.Mesh(appleGeo(), appleMat()); fall.castShadow = true; fall.visible = false; fall.userData.moves = true; plot.frame.add(fall);      // (the one knocked down: in the yard's own frame)
  g.updateMatrixWorld(true);
  const A = plot.apple = { group: g, tree, S, slots: S.slots, apples, egg, fall, drop: null, by: null, clock: 0, next: 6 + Math.random() * 10, laying: false, popT: 0, eggFly: 0 };
  const n = () => game.applesAt(game.coop(plot.gc.id));
  // play.js asks: is there an apple for her now (and no egg waiting, nothing falling); which one (the nearest hanging, put
  // last so the others stay where they hang); knocked down (game.eatApple: false if the game says no); the fallen one
  // landed yet; bitten; eaten; her song as she lays; the egg there; the cool-down after
  A.want = b => !A.by && !A.drop && !A.laying && A.next <= A.clock && !!b.gid && !(game.coop(plot.gc.id).ap || {}).egg && n() > 0;
  A.pick = b => {
    const k = Math.min(n(), A.slots.length); if (!k) return null;
    const p = { x: S.outAt[0], z: S.outAt[1] }; let j = 0;      // (the nearest to where she comes over the fence)
    for (let i = 1; i < k; i++) if (Math.hypot(A.slots[i].stand[0] - p.x, A.slots[i].stand[1] - p.z) < Math.hypot(A.slots[j].stand[0] - p.x, A.slots[j].stand[1] - p.z)) j = i;
    if (j !== k - 1) { [A.slots[j], A.slots[k - 1]] = [A.slots[k - 1], A.slots[j]]; [A.apples[j], A.apples[k - 1]] = [A.apples[k - 1], A.apples[j]]; }
    return A.slots[k - 1];
  };
  // (where she stands for an apple: her beak, looking up, just under it; never closer than her breast clears the tub)
  A.standFor = (b, sl) => { const r = Math.max(0.37, 0.215 + beakUp(b)[0]), q = [S.at[0] + Math.sin(sl.a) * r, S.at[1] + Math.cos(sl.a) * r]; return S.roomy(q[0], q[1]) ? q : sl.stand; };
  // (knocked off: it pops out past her shoulder and lands beside her, away from the tub, just where her beak comes down
  // when she turns to it and bends to eat; face: which way she turns)
  A.knock = (b, sl) => {
    const i = A.slots.indexOf(sl), r = i >= 0 ? game.eatApple(plot.gc.id, b.gid) : null; if (!r) return null;
    const p = b.root.position, aOut = Math.atan2(p.x - S.at[0], p.z - S.at[1]), reach = BEAK_EAT * b.rig.scale;
    let face = aOut + 1.3, to = null;
    const side = q => Math.abs(Math.abs(wrapA(q - S.camA)) - 1.2);      // (best: turned side-on to the camera, a little towards it, so she's seen bending to it)
    for (const da of [1.3, -1.3, 0.9, -0.9, 1.7, -1.7, 0.5, -0.5, 0].sort((x, y) => side(aOut + x) - side(aOut + y))) { const a = aOut + da, q = [p.x + Math.sin(a) * reach, p.z + Math.cos(a) * reach]; if (S.inStrip(q[0], q[1], 0.06) && Math.hypot(q[0] - S.at[0], q[1] - S.at[1]) > 0.26) { face = a; to = q; break; } }
    if (!to) to = [p.x + Math.sin(face) * reach, p.z + Math.cos(face) * reach];
    A.apples[i].visible = false;
    A.fall.position.set(sl.hang[0], sl.hang[1], sl.hang[2]); A.fall.scale.setScalar(1); A.fall.rotation.set(0, sl.a * 2.7, 0); A.fall.visible = true;
    A.drop = { from: [sl.hang[0], sl.hang[1], sl.hang[2]], to, face, t: 0, landed: false, bite: 0, spin: (b.r() - 0.5) * 9 };
    if (r.egg) A.laying = true;      // (the egg's hers to lay once she's eaten it: not shown till then)
    plot.gc = game.coop(plot.gc.id); wake(4000);
    return { ...r, face };
  };
  // (outside: where she may walk, and her way from a to b round the tub, not through it)
  A.free = (x, z) => S.roomy(x, z) && Math.hypot(x - S.at[0], z - S.at[1]) > 0.34;
  A.way = (a, b) => {
    const [cx, cz] = S.at, R = 0.42, ang = q => Math.atan2(q[0] - cx, q[1] - cz);
    const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1e-9, u = Math.max(0, Math.min(1, ((cx - a[0]) * dx + (cz - a[1]) * dz) / L2));
    if (Math.hypot(a[0] + dx * u - cx, a[1] + dz * u - cz) > 0.38) return [b];
    const a0 = ang(a), d = wrapA(ang(b) - a0), out = [];
    const tryDir = sg => { const pts = [], D = sg * (sg === Math.sign(d) ? Math.abs(d) : 2 * Math.PI - Math.abs(d)), k = Math.max(1, Math.ceil(Math.abs(D) / 0.5));
      for (let i = 1; i < k; i++) { const t = a0 + D * i / k, q = [cx + Math.sin(t) * R, cz + Math.cos(t) * R]; if (!S.roomy(q[0], q[1])) return null; pts.push(q); } return pts; };
    const pts = tryDir(Math.sign(d) || 1) || tryDir(-(Math.sign(d) || 1)) || [];
    return [...pts, b];
  };
  // (how much higher than her own hop she leaps for it: just enough for her beak, looking up, to reach under the apple, so
  // her head stays out of the crown; a bigger hen hardly needs to, a Silkie leaps higher)
  A.lift = (b, sl) => { const sz = Math.min(1.2, b.rig.scale / 0.5), own = 0.12 * sz; return Math.max(0.03, Math.min(0.34, sl.hang[1] - 0.033 + 0.02 - beakUp(b)[1] - own)); };
  A.down = () => !!(A.drop && A.drop.landed);
  A.bite = k => { if (A.drop) A.drop.bite = k; };
  A.eaten = () => { A.drop = null; A.fall.visible = false; };
  A.song = b => { const v = b.root.getWorldPosition(new THREE.Vector3()); farmSound('egg_glutton', v.x, v.z, 1.3); };
  A.laid = b => { A.laying = false; A.popT = 1e-4; heartOver(b); hint(game.t('apple_laid', { name: b.name })); wake(2500); };
  A.done = b => { if (A.by === b) A.by = null; A.next = A.clock + 25 + b.r() * 35; A.laying = false; if (A.drop) { A.drop = null; A.fall.visible = false; } };      // (called away, the farmer in the pen or bedtime: the apple's gone, her egg's there)
  return A;
}
// each frame: the apples ripe on its tree shown; the one knocked down falling, spinning, bouncing, then bitten away; the
// egg (shown once she's laid it, popping up), its glow; picked up: it lifts and turns, and the coins fly from it. Every few
// seconds, a tree planted for a Glutton hen new to her coop (the hint says so)
let applePlantCheck = 0;
function tickApples(dt) {
  if (!game.data) return;
  if ((applePlantCheck -= dt) <= 0 && !MOVE.plot && !DMOVE.id) {
    applePlantCheck = 3;
    const now = performance.now();
    for (const c of game.appleWants()) {
      const p = gamePlots().find(q => q.gc && q.gc.id === c.id); if (!p || (p.appleTried && now - p.appleTried < 60e3)) continue;
      p.appleTried = now;
      const side = appleSideFor(p, c); if (!side) continue;      // (no room on either side: tried again in a while)
      const first = !c.ap; game.plantApple(c.id, side); p.gc = game.coop(c.id);
      const S = coopSpot(spotOf(p.gc), p.gc), ids = new Set(S.clear.map(o => o.id));      // (the trees, bushes and rocks in its corner cleared, for good)
      for (const o of S.clear) { clearAway(o); if (!game.data.cleared.includes(o.id)) game.data.cleared.push(o.id); }
      if (ids.size) { V.trees = V.trees.filter(o => !ids.has(o.id)); V.bushes = V.bushes.filter(o => !ids.has(o.id)); V.rocks = V.rocks.filter(o => !ids.has(o.id)); game.save(); }
      if (appleTree(p)) { if (first) { const gl = game.gluttons(p.gc)[0]; hintNext(game.t('apple_planted', { name: gl ? gl.name : '' })); } }
      rebuildNav(); buildNature(); buildGrass(); hidePebbles(); renderer.shadowMap.needsUpdate = true; wake(1500);
    }
  }
  if (AEGG_MAT) { const t = performance.now() / 1000; AEGG_MAT.emissiveIntensity = 0.12 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.4), 3); }
  for (const p of plots) {
    const A = p.apple; if (!A) continue;
    A.clock += dt;
    const c = game.coop(p.gc.id); if (!c || !c.ap) continue;
    const n = game.applesAt(c);
    for (let i = 0; i < A.apples.length; i++) A.apples[i].visible = i < n;
    const D = A.drop;
    if (D) {      // (knocked out in an arc, spinning; a little bounce where it lands, beside her; then bitten away a bite at a time)
      const m = A.fall;
      if (!D.landed) {
        D.t += dt; const u = Math.min(1, D.t / 0.5);      // (knocked out in an arc, up a little, then down beside her)
        m.position.set(D.from[0] + (D.to[0] - D.from[0]) * u, D.from[1] + (APPLE_LIE - D.from[1]) * u * u + 0.16 * Math.sin(u * Math.PI) * (1 - u * 0.4), D.from[2] + (D.to[1] - D.from[2]) * u);
        m.rotation.x += D.spin * dt; m.rotation.z += D.spin * 0.6 * dt;
        if (u >= 1) { D.landed = true; D.bt = 0; }
      } else {
        D.bt += dt; m.position.y = APPLE_LIE * (m.scale.y) + (D.bt < 0.25 ? 0.035 * Math.sin(D.bt / 0.25 * Math.PI) : 0);      // (it lies as it fell)
        const k = Math.max(0.2, 1 - D.bite * 0.27); m.scale.set(k, k, k);
      }
    }
    const egg = A.egg;
    if (A.eggFly) {      // (picked up: it lifts, turning, and is gone; the coins fly from it)
      A.eggFly += dt; const u = Math.min(1, A.eggFly / 0.55);
      egg.position.y = 0.038 + 0.3 * Math.sin(u * Math.PI / 2); egg.rotation.y += dt * 9;
      if (u >= 1) { A.eggFly = 0; egg.visible = false; egg.position.y = 0.038; if (A.eggDone) { const d = A.eggDone; A.eggDone = null; d(); } }
      continue;
    }
    egg.visible = !!c.ap.egg && !A.laying;
    if (A.popT) { A.popT = Math.min(1, A.popT + dt / 0.45); const k = A.popT < 1 ? 1 + 0.35 * Math.sin(A.popT * Math.PI) : 1; egg.scale.set(0.068 * k, 0.088 * k, 0.068 * k); if (A.popT >= 1) A.popT = 0; }
  }
}
function appleEggTap(plot) {
  const A = plot.apple, r = A && game.sellAppleEgg(plot.gc.id); if (!r) return;
  plot.gc = game.coop(plot.gc.id); A.eggFly = 1e-4; A.popT = 0;
  A.eggDone = () => { const v = A.egg.getWorldPosition(new THREE.Vector3()); v.project(camera); gameUI.flyEggs({ x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight }, 3, APPLE_GOLD); };
  hint(game.t('apple_egg_sold', { c: r.coins, xp: r.xp }));
  wake(1500);
}
function appleTreeTap(plot) {
  const c = game.coop(plot.gc.id), gl = game.gluttons(c)[0], name = gl ? gl.name : game.coopName(c), n = game.applesAt(c);
  tag.textContent = c.ap.egg ? game.t('apple_egg_wait', { name }) : n > 1 ? game.t('apple_tree', { n, name }) : n === 1 ? game.t('apple_tree1', { name }) : game.t('apple_tree0', { name, t: gameUI.dur(game.appleNext(c)) });
  tagBird = null; tagSpot.set(plot.apple.S.at[0], 1.26, plot.apple.S.at[1]); plot.frame.localToWorld(tagSpot); tag.classList.add('on'); fieldTag = 2.8;
}
// tap a nest (or its bubble): the eggs fly to the coins, sold
function collectAt(plot) {
  const r = game.collect(plot.gc.id);
  if (!r) { tagBird = null; tag.textContent = game.t('no_eggs'); const G = nestOf(plot); tagSpot.set(G.seat[0], G.win[2] + 0.12, 0.44); plot.frame.localToWorld(tagSpot); tag.classList.add('on'); fieldTag = 2.4; return; }
  const B = bubbleFor(plot), at = B.eggs.hidden ? null : B.eggs.getBoundingClientRect();
  let from;
  if (at) from = { x: at.left + at.width / 2, y: at.top + at.height / 2 };
  else { const G = nestOf(plot); bubV.set(G.seat[0], G.win[1] + 0.1, 0.5); plot.frame.localToWorld(bubV); bubV.project(camera); from = { x: (bubV.x + 1) / 2 * canvas.clientWidth, y: (1 - bubV.y) / 2 * canvas.clientHeight }; }
  plot.gc = game.coop(plot.gc.id); plot.nest.count = 0; showEggs(plot); bubbleText(Date.now(), plot);
  gameUI.flyEggs(from, r.n, eggColourOf(plot.breed));
  hint(game.soldText(r)); eggNews(r);
  jobsDone(r.done); guideDid('eggs');
}
// ---- broody hens and chicks (game.js broodTick): the farm follows the save. A hen whose brood has just begun walks in
// and settles on the nest; otherwise she's simply there, sitting (sitNow). Hatched: she comes out with her chicks, or
// they're there round her. A day on they're young hens and roosters (a pop, in view), growing. Grown and gone: a farewell
// at the gate (by day, in view), or they're simply gone; then the congratulations card (showNews)
const sayName = id => { const b = game.bird(id); return b ? b.name : ''; };
function broodNews(news, now) {
  const pick = t => [...news].reverse().find(e => e.type === t);
  const e = pick('hatch') || pick('broody');                            // (grown and gone: the card says it, showNews)
  if (!e) return;
  gameUI.refresh();
  const c = e.type === 'hatch' && game.coop(e.coop), rare = c && c.brood && (c.brood.kids || []).find(k => k.rare);
  const duck = game.kindOf((game.coop(e.coop) || {}).breed);      // (the call ducks: ducklings; the peafowl: peachicks)
  hint(rare ? game.t('hatched_rare', { n: e.n, line: game.breedName(rare.rare) }) : game.t(e.type === 'hatch' ? game.dk('hatched', duck) : 'broody', { name: sayName(e.hen), n: e.n }));
  if (gameUI.kind === 'bird' && gameUI.bird) { const b = game.bird(gameUI.bird); if (b) gameUI.birdCard(b); }
}
function sitNow(b, secs) {                   // on the nest, sitting on her eggs, as if she'd been there all along
  if (b.asleep) { b.asleep = false; b.root.visible = true; b.rig.sleepy(false); }
  b.roost = null; b.act = null; b.route = null; b.layEvt = null;
  b.startLaying(secs); const L = b.laying; L.broody = true; L.jump = false; L.phase = 'sit'; L.t = 0; L.inside = true;
  const G = nestOf(b.plot); b.root.position.set(G.seat[0], G.floor + 0.005, G.seat[1]); b.root.rotation.y = 0; b.A.sit = 1; b.A.brood = 1;
}
// a brood's youngsters on the farm (chicks, then young hens and roosters), not yet on their way
function gameChicks(plot) { const out = plot.birds.filter(b => b.gameChick && !b.leaving && !b.pendingId), s = STRAY.bird; if (s && s.lostFrom === plot) out.push(s); return out; }      // (a chick lost out on the farm still hers: farm moments)
const kidRng = (plot) => rng(9001 + plots.indexOf(plot) * 31 + plot.birds.length * 7 + (Date.now() % 997));
function addChick(plot, mum, x, z, asleep, i, kid) {
  const r = kidRng(plot), rare = kid && kid.rare;
  const c = new Bird(plot, plot.breed, 'chick', rare ? silColour(rare) : plot.breed === 'sil' ? mum.colour : plot.breed === 'pol' ? plot.col : null, [x, 0, z], r() * 6.28, r);      // (a rare one in her own colour)
  c.mum = mum; c.gameChick = true; c.kidI = i; c.rare = rare || null; c.blob = freeBlobs.length ? freeBlobs.pop() : -1; c.size = 1; c.appear = asleep ? 1 : 0; c.root.scale.setScalar(asleep ? 1 : 0.05);
  plot.birds.push(c); allBirds.push(c);
  if (asleep) c.sleepNow();
  return c;
}
// a young hen (sex 'h') or rooster ('r'): her own bird, smaller than the grown ones and growing, her mum's for the card
function addYoung(plot, mum, sex, x, z, yaw, asleep, i, name, rare) {
  const r = kidRng(plot);
  const y = new Bird(plot, plot.breed, sex === 'r' && plot.breed !== 'pea' ? 'rooster' : 'hen', rare ? silColour(rare) : plot.breed === 'sil' && mum ? mum.colour : plot.breed === 'pol' ? plot.col : null, [x, 0, z], yaw ?? r() * 6.28, r);      // (a young peacock looks like a peahen: his train comes later)
  if (name) y.name = name;
  y.gameChick = true; y.young = sex === 'r' ? 'r' : 'h'; y.kidOf = mum; y.kidI = i; y.rare = rare || null; y.blob = freeBlobs.length ? freeBlobs.pop() : -1;
  y.size = 0.62; y.appear = 1; y.root.scale.setScalar(0.62); y.stepRate = 22;
  plot.birds.push(y); allBirds.push(y);
  if (asleep) y.sleepNow();
  return y;
}
// a chick turning into a young hen or rooster where she stands (pop: in view, a little burst and a heart)
function turnYoung(ch, sex, pop) {
  const p = ch.root.position, plot = ch.plot, at = [p.x, p.z], yaw = ch.root.rotation.y, asleep = ch.asleep;
  removeBird(ch);
  const y = addYoung(plot, ch.mum, sex, at[0], at[1], yaw, asleep, ch.kidI, ch.name, ch.rare);
  if (pop) { y.appear = 0.45; y.hopT = 0; heartOver(y); }
  return y;
}
function heartOver(b) { const w = b.root.getWorldPosition(new THREE.Vector3()); w.y += b.rig.scale * (b.size || 1) * 0.95; spawnHeart(w); }
function removeBird(b) {
  b.root.removeFromParent();
  const i = b.plot.birds.indexOf(b); if (i >= 0) b.plot.birds.splice(i, 1);
  const j = allBirds.indexOf(b); if (j >= 0) allBirds.splice(j, 1);
  if (b.blob >= 0) { blobs.setMatrixAt(b.blob, NO_BLOB); blobs.instanceMatrix.needsUpdate = true; freeBlobs.push(b.blob); b.blob = -1; }
  if (tagBird === b) { tagBird = null; tag.classList.remove('on'); }
  if (heldBird === b) heldBird = null;
}
// out of the coop with her new chicks: they tumble down the ramp behind her
function hatchOut(mum) {
  const c = mum.plot.gc && game.coop(mum.plot.gc.id), br = c && c.brood;
  if (!br || br.hen !== mum.gid) return;
  const G = nestOf(mum.plot), have = new Set(gameChicks(mum.plot).map(ch => ch.kidI)), kids = br.kids || [];
  for (let i = 0; i < br.n; i++) if (!have.has(i)) addChick(mum.plot, mum, G.foot[0] + (i - 1) * 0.12, G.foot[1] + 0.05 + (i % 2) * 0.08, false, i, kids[i]);
  wake(2000);
}
function syncBrood(plot, now, live, news) {
  if (plot.callPen) return syncDuckBrood(plot, now, live, news);         // (the call ducks: in their pen, callpen.js)
  if (inside.open && inside.plot === plot) return;                        // (not while you're looking inside: when you come out)
  const c = game.coop(plot.gc.id), br = c && c.brood, mum = br && plot.birds.find(b => b.gid === br.hen);
  const chicks = gameChicks(plot);
  if (br && !br.hatched && mum) {                                         // sitting on her eggs
    const left = (game.hatchAt(c) - now) / 1000, L = mum.laying;
    if (L && L.broody) { if (L.phase === 'sit') L.sit = L.t + Math.max(1, left); }
    else if (!L && !mum.roost) {
      if (plot.synced && now - br.start < LIVE_LAY && !mum.asleep) {         // (just now, with the farm in view: she walks in)
        if (live && canLayNow(mum)) { mum.startLaying(Math.max(5, left)); mum.laying.broody = true; mum.laying.jump = false; wake(1500); }
      }
      else sitNow(mum, Math.max(5, left));
    }
  } else if (br && br.hatched && mum) {                                   // raising her chicks, then her young hens and roosters
    plot.lastMum = br.hen;
    const L = mum.laying, youngAt = game.youngAt(c), young = now >= youngAt, kids = br.kids && br.kids.length === br.n ? br.kids : game.kidsOf(c, br);
    const sexOf = i => (kids[i] && kids[i].sex) || 'h';
    if (L && L.broody) { if (L.phase === 'sit' && !mum.nightNow(0.1)) L.sit = Math.min(L.sit, L.t); }      // (out she comes)
    else if (!L && chicks.length < br.n) {                                // (the page opened: they're there)
      const at = mum.root.position, G = nestOf(plot), have = new Set(chicks.map(ch => ch.kidI));
      for (let i = 0; i < br.n; i++) {
        if (have.has(i)) continue;
        const a = i * 2.1, d = young ? 0.55 : 0.3, x = mum.asleep ? G.foot[0] : at.x + Math.sin(a) * d, z = mum.asleep ? G.foot[1] : at.z + Math.cos(a) * d;
        const ch = young ? addYoung(plot, mum, sexOf(i), x, z, null, mum.asleep, i, null, kids[i] && kids[i].rare) : addChick(plot, mum, x, z, mum.asleep, i, kids[i]);
        if (!mum.asleep && !ch.free(x, z)) { ch.pickTarget(); ch.root.position.copy(ch.target); }
      }
    }
    if (young) {                                                          // a day old: young hens and roosters
      const pop = live && plot.synced && now - youngAt < LIVE_LAY;
      let turned = 0;
      for (const ch of gameChicks(plot)) if (!ch.young) { turnYoung(ch, sexOf(ch.kidI), pop && !ch.asleep); turned++; }
      if (turned && pop) { hint(game.t(game.dk('turned', game.kindOf(plot.breed)), { name: mum.name })); wake(1500); }
    }
    const gc = Math.max(0, Math.min(1, (now - game.hatchAt(c)) / YOUNG_MS)), gy = Math.max(0, Math.min(1, (now - youngAt) / Math.max(1, game.grownAt(c) - youngAt)));
    for (const ch of gameChicks(plot)) ch.size = ch.young ? 0.62 + 0.23 * gy : 1 + 0.4 * gc;
  } else if (!br && chicks.length && MOVE.plot !== plot) {              // (not while their coop's being moved: once it's down)
    const e = news.find(x => x.type === 'sold' && x.coop === plot.gc.id);
    for (const w of game.rareWaiting().filter(w => w.coop === plot.gc.id && !plot.birds.some(b => b.pendingId === w.id))) {      // (a rare one for your choice stays)
      const ch = chicks.find(k => k.kidI === w.i && k.rare === w.line && !k.pendingId); if (ch) { ch.pendingId = w.id; if (!ch.young) turnYoung(ch, w.sex, false).pendingId = w.id; }
    }
    chicksGo(plot, live && !!e && now - e.t < LIVE_LAY, e);
  }
  syncRare(plot);
  plot.synced = true;
}
// the call ducks' brood (30 Oct; Audrey: the ducklings, "carry on"): the game's (game.js broodTick: as the hens'), seen
// in their pen (callpen.js). A duck gone broody walks up into the nest (just now, in view) or is simply sitting there;
// hatched: out she comes with her ducklings after her (just now, in view), or they're out with her already (or in bed
// with her); a day on, young ducks and drakes (a heart over each, in view), growing; grown and gone: a heart over each
// and away they fade (their coins and the news card: the game's)
const DUCKLING_NAMES = ['Pipkin', 'Dot', 'Bean', 'Sunny', 'Button', 'Fluff'];
function syncDuckBrood(plot, now, live, news) {
  const C = plot.callPen, c = game.coop(plot.gc.id), br = c && c.brood, mum = br && C.ducks.find(d => d.gid === br.hen);
  if (br && !br.hatched && mum) {                                         // sitting on her eggs
    if (!mum.broody) {
      if (plot.synced && now - br.start < LIVE_LAY) { if (live && C.canSit(mum)) { C.startSit(mum); wake(1500); } }      // (just now: up she goes, if she can; else in a moment)
      else C.sitNow(mum);
    }
  } else if (br && br.hatched && mum) {                                   // raising her ducklings, then her young ducks and drakes
    const kids = br.kids && br.kids.length === br.n ? br.kids : game.kidsOf(c, br), youngAt = game.youngAt(c), young = now >= youngAt;
    const names = Array.from({ length: br.n }, (_, i) => DUCKLING_NAMES[(hash01s(br.hen + '|' + br.start) * 97 + i) % DUCKLING_NAMES.length | 0]);
    if (C.kids.length < br.n || C.brood?.mum !== mum) {
      if (mum.broody && live && plot.synced && now - game.hatchAt(c) < LIVE_LAY) { C.hatch(mum, br.n, names); wake(2000); }      // (just now: out she comes, they after her)
      else C.placeKids(mum, br.n, names);
    }
    if (young) {
      const pop = live && plot.synced && now - youngAt < LIVE_LAY; let turned = 0;
      for (const k of [...C.kids]) if (!k.young && !k.leaving) { C.makeYoung(k, (kids[k.kidI] && kids[k.kidI].sex) || 'h', pop); turned++; }
      if (turned && pop) { hint(game.t(game.dk('turned', true), { name: mum.name })); wake(1500); }
    }
    const gc = Math.max(0, Math.min(1, (now - game.hatchAt(c)) / YOUNG_MS)), gy = Math.max(0, Math.min(1, (now - youngAt) / Math.max(1, game.grownAt(c) - youngAt)));
    for (const k of C.kids) k.size = k.young ? 0.62 + 0.23 * gy : 1 + 0.4 * gc;
  } else if (!br && C.kids.length && !C.kids.some(k => k.leaving) && MOVE.plot !== plot) {      // grown and off to a new farm
    const e = news.find(x => x.type === 'sold' && x.coop === plot.gc.id);
    ducksGo(plot, live && !!e && now - e.t < LIVE_LAY, e);
  }
  if (!br && C.ducks.some(d => d.broody)) { for (const d of C.ducks) if (d.broody) { d.broody = false; d.task = null; } if (!C.bedtime(clockHour())) C.getUp(); }      // (a brood ended some other way: she's up again)
  plot.synced = true;
}
const hash01s = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
// rare babies grown and waiting for your choice (release 2 step 2): each in her mum's pen in her own colour, a young bird
// with a sparkle, till you keep her (off to the basket by the farmhouse fire: a heart) or sell her; tap her for her card
function syncRare(plot) {
  const W = game.rareWaiting().filter(w => w.coop === plot.gc.id);
  for (const b of plot.birds.filter(b => b.pendingId && !W.some(w => w.id === b.pendingId))) { heartOver(b); removeBird(b); }      // (decided)
  for (const w of W) {
    if (plot.birds.some(b => b.pendingId === w.id)) continue;
    const mum = plot.birds.find(b => b.gid === w.mum), at = penOf(plot).feeder, x = at[0] + 0.5 - w.i * 0.25, z = at[2] - 0.6;
    const y = addYoung(plot, mum || null, w.sex, x, z, null, !!(mum && mum.asleep), w.i, null, w.line);
    y.pendingId = w.id; if (!y.free(x, z)) { y.pickTarget(); y.root.position.copy(y.target); }
  }
  for (const b of plot.birds) if (b.pendingId) b.size = 0.85;
}
// the call ducks' young ducks and drakes grown and off to a new farm (Audrey, 30 Oct: "Finish the ducks properly"): as the
// hens' (chicksGo), seen by day in view with the farmer out and about: lined up inside the gate, the farmer outside it
// cheering, a hop for joy each and their parents flapping and quacking, then out of the gate one after another and off
// down the way off the farm (callpen.js sendOff, goOut; tickDuckFarewell). Otherwise a heart over each and they fade away
function ducksGo(plot, live, e) {
  const C = plot.callPen, kids = [...C.kids];
  if (!live || !kids.length || !farmLife || farmLife.home || farmLife.running || inside.open || C.bedtime(clockHour()) || kids.some(k => k.inHouse || !k.root.visible)) { C.farewell(); return; }
  const G = gateOf(plot, { free: (x, z) => C.free(x, z, 0.1) }); if (!G) { C.farewell(); return; }
  C.sendOff(G);
  const fw = plot.fw = { duck: true, phase: 'wait', t: 0, all: 0, kids, G, hen: e && e.hen, ready: false };
  fw.order = [...kids].sort((a, b) => Math.abs(a.leaving.spot[0] - G.gx) - Math.abs(b.leaving.spot[0] - G.gx));      // (nearest the gate first)
  // (the view stays where the player has it: Audrey, 25 Oct: "the camera doesn't move by itself")
  const watch = () => { const k = kids.filter(c => C.kids.includes(c) && c.leaving.phase !== 'fade'); if (!k.length) return null; fwV.set(0, 0, 0); for (const c of k) fwV.add(c.root.getWorldPosition(tmpV3)); fwV.divideScalar(k.length); return [fwV.x, fwV.z]; };
  fw.watch = watch;
  if (!farmLife.cheerAt(G.stand, G.face, () => { fw.ready = true; }, () => plot.fw !== fw || fw.cheered, watch)) fw.ready = true;
  hint(game.t('young_going', { name: sayName(fw.hen) }));
  wake(2000);
}
function tickDuckFarewell(p, F, dt) {
  const C = p.callPen, kids = F.kids.filter(k => C && C.kids.includes(k));
  if (!kids.length) { p.fw = null; return; }
  if (F.all > 150) { for (const k of kids) if (k.leaving.phase !== 'fade') { k.leaving.phase = 'fade'; k.leaving.t = 0; k.task = null; } return; }
  const at = t0 => F.t >= t0 && F.t - dt < t0;
  if (F.phase === 'wait') {
    if ((F.ready && F.t > 1 && kids.every(k => k.leaving.there)) || F.t > 30) { F.phase = 'party'; F.t = 0; }
  } else if (F.phase === 'party') {
    kids.forEach((k, i) => { for (const t0 of [0.15, 1.45, 2.75]) if (at(t0 + i * 0.17)) { C.joy(k); heartsOver(k, 1); } });
    for (const d of C.ducks) {
      const mum = d.gid && d.gid === F.hen;
      if (d.kind === 'call_m' ? at(0.5) || at(3.0) : at(mum ? 0.3 : 0.65) || at(mum ? 2.4 : 2.8)) C.cheer(d);
    }
    if (F.t > 4.6) { F.phase = 'exit'; F.t = 0; }
  } else if (F.phase === 'exit') {
    F.order.forEach((k, i) => { if (C.kids.includes(k) && k.leaving.phase === 'gather' && F.t >= i * 0.85) C.goOut(k, F.G.path, F.order[i - 1]); });
    if (F.t > F.order.length * 0.85 + 3.5) F.cheered = true;            // (all on their way: he can go about his day)
    for (const k of kids) { k.root.getWorldPosition(tmpV3); const u = (tmpV3.x - tmpV3.z) * R2, v = (-tmpV3.z - tmpV3.x) * R2, B = V.bounds; F.past = Math.max(F.past || -99, Math.max(B.u[0] - u, u - B.u[1], B.v[0] - v, v - B.v[1])); }
    const w = F.watch(), fp = farmLife && farmLife.pos;
    if (w && fp && !F.cheered && F.t > 1 && Math.hypot(fp.x - F.G.stand[0], fp.z - F.G.stand[1]) < 0.4) { const d = Math.atan2(w[0] - fp.x, w[1] - fp.z) - farmLife.heading; F.look = Math.max(F.look || 0, Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) / DEG); }
    p.lastExit = { past: +(F.past || 0).toFixed(2), look: Math.round(F.look || 0), way: F.G.path.length };
  }
}
// grown and off to a new farm (their coins and the news: game.js broodTick). Seen (by day, in view, the farmer out and
// about): a farewell at the gate (tickFarewell). Otherwise they're simply gone. Then the congratulations card (showNews)
function chicksGo(plot, live, e) {
  const kids = gameChicks(plot);
  for (const k of kids) { k.act = null; k.route = null; k.then = null; k.eatAt = null; k.feedIn = 0; k.held = false; k.leaving = { phase: 'fade', t: 0 }; }
  if (!live || !kids.length || !farmLife || farmLife.home || farmLife.running || inside.open || kids.some(k => k.asleep || k.roost || !k.root.visible) || kids[0].nightNow(0.5)) return;
  const G = gateOf(plot, kids[0]); if (!G) return;
  const fw = plot.fw = { phase: 'wait', t: 0, all: 0, kids, G, hen: e && e.hen, ready: false };
  kids.forEach((k, i) => { k.leaving = { phase: 'gather', t: 0, i, spot: G.line[i], route: k.plan([G.line[i]]), face: G.faceIn[i] }; });
  fw.order = [...kids].sort((a, b) => Math.abs(a.leaving.spot[0] - G.gx) - Math.abs(b.leaving.spot[0] - G.gx));      // (nearest the gate first)
  // (the view stays where the player has it: Audrey, 25 Oct: "the camera doesn't move by itself")
  const watch = () => { const k = kids.filter(c => plot.birds.includes(c) && c.leaving.phase !== 'fade'); if (!k.length) return null; fwV.set(0, 0, 0); for (const c of k) fwV.add(c.root.getWorldPosition(tmpV3)); fwV.divideScalar(k.length); return [fwV.x, fwV.z]; };
  fw.watch = watch;
  if (!farmLife.cheerAt(G.stand, G.face, () => { fw.ready = true; }, () => plot.fw !== fw || fw.cheered, watch)) fw.ready = true;
  hint(game.t('young_going', { name: sayName(fw.hen) }));
  wake(2000);
}
// the gate (pen frame: gx, gz): the way off the farm from just outside it (farmExit); where the farmer stands outside the
// gate (beside the way out, clear of it: the far side from the player if he can, so his face shows as he watches them)
// and his heading (the youngsters lined up inside the gate); where they line up just inside it (clear of the water dish)
// facing out; their way out: through the gate, then along the way off the farm (pen frame)
function gateOf(plot, kid) {
  const f = plot.frame; f.updateMatrixWorld(true);
  const v = new THREE.Vector3(), inv = new THREE.Matrix4().copy(f.matrixWorld).invert();
  const W = (x, z) => { v.set(x, 0, z).applyMatrix4(f.matrixWorld); return [v.x, v.z]; }, L = (x, z) => { v.set(x, 0, z).applyMatrix4(inv); return [v.x, v.z]; };
  const gx = penOf(plot).gate[0], gz = penOf(plot).pen.max[2], nav = navGrid(), o = W(gx, gz + 0.95);
  const away = plot.exitWay || (plot.exitWay = farmExit(o[0], o[1]) || []);
  const route = away.map(q => L(q[0], q[1])), way = [[gx, gz + 0.3], ...(route.length > 1 ? route : [[gx, gz + 1.7]])];
  const clear = (x, z) => { let m = 9; for (let i = 1; i < way.length; i++) { const a = way[i - 1], c = way[i], dx = c[0] - a[0], dz = c[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)); m = Math.min(m, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return m; };
  // where he stands: beside the gate, on the far side from the player if their way leaves room there (his face shows as
  // he watches them), else on the near side; always clear of their way
  const cam = camera.position.clone().applyMatrix4(inv), pref = cam.x > gx ? -1 : 1, spots = [];
  for (const side of [pref, -pref]) for (const [dx, dz] of [[0.62, 0.5], [0.85, 0.45], [1.1, 0.4], [0.85, 0.85], [1.35, 0.6]]) spots.push([gx + side * dx, gz + dz, side]);
  let stand = null, s = pref, first = null;
  for (const [x, z, side] of spots) {
    const w = W(x, z), q = nav.nearestIn(farmReach(), w[0], w[1], 0.2); if (!q) continue;
    if (!first) first = [q, side];
    if (clear(x, z) >= 0.5) { stand = q; s = side; break; }
  }
  if (!stand && first) [stand, s] = first;
  if (!stand) return null;
  const g = W(gx, gz - 0.3), face = Math.atan2(g[0] - stand[0], g[1] - stand[1]);         // (looking at them)
  const line = [], faceIn = [];
  for (let i = 0; i < 4; i++) {
    const x0 = gx + (i - 1.5) * 0.32 + (i < 2 ? -0.02 : 0.02);
    let q = [x0, gz - 0.3];
    find: for (const dz of [0, -0.12, -0.24, -0.36]) for (const dx of [0, 0.1, -0.1]) {
      const x = x0 + dx, z = gz - 0.3 + dz;
      if (kid.free(x, z) && line.every(o => Math.hypot(o[0] - x, o[1] - z) > 0.27)) { q = [x, z]; break find; }
    }
    line.push(q); faceIn.push(Math.atan2(gx - q[0], gz + 0.5 - q[1]));
  }
  const path = route.length > 1 ? [[gx, gz - 0.3], [gx, gz + 0.3], ...route] : [[gx, gz - 0.3], [gx, gz + 0.3], [gx - s * 0.18, gz + 0.95], [gx - s * 0.42, gz + 1.7]];
  return { stand, face, line, faceIn, path, s, gx, gz, W };
}
// the way off the farm from (x, z) (world): the cheapest (the paths preferred, as the farmer walks; over a footbridge if
// need be) to just past the farm's edge, beyond the trees along it (still in view as they go) (the village's bounds: u, v as clampView);
// [] if there's none
function farmExit(x, z) {
  const nav = navGrid(); pathCosts(nav);
  const s = nav.nearestFree(x, z); if (!s) return [];
  const B = V.bounds, M = 1.3, nx = nav.nx, N = nav.block.length, Wc = nav.cost;
  const outside = i => { const cx = nav.cx(i % nx), cz = nav.cz((i / nx) | 0), u = (cx - cz) * R2, v = (-cz - cx) * R2; return u < B.u[0] - M || u > B.u[1] + M || v < B.v[0] - M || v > B.v[1] + M; };
  const cost = new Float32Array(N).fill(Infinity), done = new Uint8Array(N), heap = [];
  const push = (i, c) => { heap.push([c, i]); let k = heap.length - 1; while (k > 0) { const q = (k - 1) >> 1; if (heap[q][0] <= heap[k][0]) break; [heap[q], heap[k]] = [heap[k], heap[q]]; k = q; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  const si = nav.iz(s[1]) * nx + nav.ix(s[0]); cost[si] = 0; push(si, 0);
  const D = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
  let goal = -1;
  while (heap.length) {
    const [, i] = pop(); if (done[i]) continue; done[i] = 1;
    if (outside(i)) { goal = i; break; }
    const X0 = i % nx, Z0 = (i / nx) | 0;
    for (const [dx, dz, c] of D) {
      const X = X0 + dx, Z = Z0 + dz; if (X < 0 || Z < 0 || X >= nx || Z >= nav.nz) continue;
      const j = Z * nx + X; if (nav.block[j] || done[j] || (dx && dz && (nav.block[Z0 * nx + X] || nav.block[Z * nx + X0]))) continue;
      const nc = cost[i] + c * Wc[j]; if (nc < cost[j]) { cost[j] = nc; push(j, nc); }
    }
    const Lk = nav.links.get(i); if (Lk) for (const [j, c] of Lk) if (!done[j] && cost[i] + c < cost[j]) { cost[j] = cost[i] + c; push(j, cost[j]); }
  }
  if (goal < 0) return [];
  return nav.find(s[0], s[1], nav.cx(goal % nx), nav.cz((goal / nx) | 0), true) || [];
}
// each frame: the farewell. They line up inside the gate and the farmer comes to stand outside it ('wait': for him half a
// minute at most); the party ('party', 4.6 s: the youngsters hop and flap, hearts over them; the hens flap and hop, the
// rooster crows, their mum sings); then out of the gate one by one, past him, and along the way off the farm till
// they're past its edge; he cheers them on their way, watching them go. Two and a half minutes for it all at most. The
// view never moves by itself: the player can follow them if they like
const fwV = new THREE.Vector3();
function tickFarewell(dt) {
  for (const p of gamePlots()) {
    const F = p.fw; if (!F) continue;
    F.t += dt; F.all += dt; wake(500);
    if (F.duck) { tickDuckFarewell(p, F, dt); continue; }      // (the call ducks')
    const kids = F.kids.filter(k => p.birds.includes(k));
    if (!kids.length) { p.fw = null; continue; }
    if (F.all > 150) { for (const k of kids) if (k.leaving.phase !== 'fade') { k.leaving.phase = 'fade'; k.leaving.t = 0; } continue; }
    const at = t0 => F.t >= t0 && F.t - dt < t0;                          // (the moment t0 is passed)
    if (F.phase === 'wait') {
      if ((F.ready && F.t > 1 && kids.every(k => !(k.leaving.route && k.leaving.route.length))) || F.t > 30) { F.phase = 'party'; F.t = 0; }
    } else if (F.phase === 'party') {
      kids.forEach((k, i) => { for (const t0 of [0.15, 1.45, 2.75]) if (at(t0 + i * 0.17)) { k.hopT = 0; k.leaving.flapT = 0; heartOver(k); } });
      for (const b of p.birds) {
        if (b.gameChick || b.busy() || b.cuddle || b.held || !b.root.visible) continue;
        const mum = b.gid && b.gid === F.hen;
        if (b.kind === 'rooster') { if (at(0.5) || at(3.0)) { b.act = { type: 'crow', left: 2.0 }; b.wait = Math.max(b.wait, 2.3); b.route = null; } }
        else if (at(mum ? 0.3 : 0.65) || at(mum ? 2.2 : 2.6)) { b.act = { type: 'flap', left: 0.8 }; b.hopT = 0; b.wait = Math.max(b.wait, 1.1); b.route = null; }
        if (mum && F.t > 0.8 && F.t < 4.2 && Math.floor(F.t / 0.3) !== Math.floor((F.t - dt) / 0.3)) spawnNote(b, Math.floor(F.t / 0.3) % 4 === 3, 0.8);
      }
      if (F.t > 4.6) { F.phase = 'exit'; F.t = 0; }
    } else if (F.phase === 'exit') {
      F.order.forEach((k, i) => {
        const L = k.leaving;
        if (p.birds.includes(k) && (L.phase === 'gather' || L.phase === 'party') && F.t >= i * 0.85) { L.phase = 'exit'; L.t = 0; L.path = F.G.path.map(q => [...q]); L.ahead = F.order[i - 1] || null; k.hopT = 0; }
      });
      if (F.t > F.order.length * 0.85 + 3.5) F.cheered = true;            // (all on their way: he can go about his day)
      // (for the tests: how far past the farm's edge they got; how far off from looking at them he was while cheering)
      for (const k of kids) { k.root.getWorldPosition(tmpV3); const u = (tmpV3.x - tmpV3.z) * R2, v = (-tmpV3.z - tmpV3.x) * R2, B = V.bounds; F.past = Math.max(F.past || -99, Math.max(B.u[0] - u, u - B.u[1], B.v[0] - v, v - B.v[1])); }
      const w = F.watch(), fp = farmLife && farmLife.pos;
      if (w && fp && !F.cheered && F.t > 1 && Math.hypot(fp.x - F.G.stand[0], fp.z - F.G.stand[1]) < 0.4) { const d = Math.atan2(w[0] - fp.x, w[1] - fp.z) - farmLife.heading; F.look = Math.max(F.look || 0, Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) / DEG); }
      p.lastExit = { past: +(F.past || 0).toFixed(2), look: Math.round(F.look || 0), way: F.G.path.length };
    }
  }
}
const tmpV3 = new THREE.Vector3();
// each frame: youngsters popping into being and growing, those gone taken away; the farewells
function tickChicks(dt) {
  for (const p of gamePlots()) {
    for (const b of [...p.birds]) {
      if (!b.gameChick) continue;
      if (b.leaving && b.leaving.gone) { removeBird(b); continue; }
      if (b.leaving && b.leaving.phase === 'fade') continue;
      if (b.rare && b.root.visible && !b.asleep && (b.sparkT = (b.sparkT || Math.random()) - dt) <= 0) {      // (a rare one: a little golden sparkle now and then)
        b.sparkT = 1.1 + Math.random() * 0.8; const w = b.root.getWorldPosition(new THREE.Vector3()); w.y += b.rig.scale * (b.size || 1) * 0.9;
        bitsAt(w, 2, '#ffe27a', { up: 0.5, speed: 0.25, size: 0.022, life: 0.9, g: 0.6, floor: -9 });
      }
      if (b.appear < 1) b.appear = Math.min(1, b.appear + dt / 0.45);
      const s = (b.size || 1) * (b.appear < 1 ? 0.05 + 0.95 * smooth01(b.appear) * (1 + 0.15 * Math.sin(b.appear * Math.PI)) : 1);
      if (Math.abs(b.root.scale.x - s) > 1e-3) b.root.scale.setScalar(s);
    }
  }
  tickFarewell(dt);
}
// a youngster's card: a chick (whose, when she's a young hen or rooster) or a young hen or rooster (when off to a new farm)
function chickCard(ch) {
  if (ch.pendingId) { const w = game.rareWaiting().find(x => x.id === ch.pendingId); if (w) { holdBird(null); gameUI.rareCard(w); } return; }
  const c = game.coop(ch.plot.gc.id), m = ch.young ? ch.kidOf : ch.mum, mum = m && m.gid ? game.bird(m.gid) : null;
  if (!c) return;
  if (ch.young) gameUI.youngCard(ch.name, ch.young, c, mum, c.brood ? game.grownAt(c) - Date.now() : 0, ch.rare);
  else gameUI.chickCard(ch.name, c, mum, c.brood ? game.youngAt(c) - Date.now() : 0, ch.rare);
}
// keeping or selling a rare baby (the card's buttons: gameUI's rareChoice)
function keepRare(id) {
  const b = game.keepRare(id); if (!b) return;
  for (const p of gamePlots()) syncRare(p);
  const home = b.home && gamePlots().find(p => p.gc.id === b.home.id);      // (her colour's coop on the farm: she joins it)
  if (home) addGameBird(home, game.bird(b.id));
  hint(b.home ? game.t('rare_kept_home', { name: b.name, coop: game.coopName(b.home) }) : game.t(b.sex === 'h' ? 'rare_kept' : 'rare_kept_r', { name: b.name })); gameUI.refresh(); wake(1500);
}
function sellRare(id) {
  const r = game.sellRare(id); if (!r) return;
  for (const p of gamePlots()) syncRare(p);
  hint(game.t('rare_sold', { c: r.coins })); gameUI.refresh(); gameUI.bumpCoins(); wake(1500);
}
// congratulations: a brood grown up and gone (game.js news), its card once the farewell's over, or (grown while the farm
// was shut) a moment after it opens; one at a time, never over another card. Back after an hour or more away (the farm
// opened, or the page shown again): the welcome-back summary first (release 1 step 9f)
let newsFrom = Infinity, openedAt = 0, AWAY = null, hiddenAt = 0;
const AWAY_MIN = 3600e3;
// Mrs Potts' basket (28 Nov 2026): taken, the card goes and the gift is said
let BASKET_SHOWN = !!navigator.webdriver && !params.has('basket');      // (the automated checks: none unless ?basket, as the farm moments)
function takeBasket() {
  const r = game.takeBasket(); gameUI.close();
  if (r) { hint(game.t('bk_got', { what: game.basketWords(r) })); gameUI.refresh(); if (FISHING && FISHING.on) FISHING.refreshBar(); }
}
function showNews() {
  if (!GAME_MODE || !game.data || gameUI.isOpen || inside.open || MOVE.plot || DMOVE.id || SHOWDAY || GUIDE_UI.intro || performance.now() < newsFrom) return;
  if (AWAY) {
    const sum = game.awaySummary(AWAY.from); AWAY = null;
    if (sum.items.length || sum.paused) { holdBird(null); henOff(); gameUI.awayCard(sum, { collectAll: () => collectAll() }); return; }
  }
  const fl = game.foxLast();                                                // (last night's visit: what happened, the film)
  if (fl && !fl.seen && !FOXLIVE && game.foxQuiet(fl)) game.foxSeen(false);      // (chased off again within the week: no card; its film still in Last night)
  else if (fl && !fl.seen && !FOXLIVE) { holdBird(null); henOff(); game.foxSeen(); gameUI.foxCard(fl, { watch: () => startReplay() }); return; }
  const n = game.unseenNews().find(n => !gamePlots().some(p => p.fw && p.gc.id === n.coop));
  if (n) { holdBird(null); gameUI.congratsCard(n, n.t < openedAt - 2000); return; }
  const sr = game.unseenShows();                                           // (the show results: the show day first, by day)
  if (sr.length) { holdBird(null); if (!offerShowDay(sr)) gameUI.showResults(sr); return; }
  const L = game.levelNews();                                               // (then a new level's card: what it brings)
  if (L && !gamePlots().some(p => p.fw)) {
    holdBird(null); syncLand(); gameUI.refresh();
    gameUI.levelUpCard(L, game.landForSale(), () => { if (SALE.at) focusOn(SALE.at.x, SALE.at.z, Math.min(view.size, sideways() ? 2.4 : 3.2)); }, game.newAt(L, game.data.lvSeen || 1), b => startPlace(b));
  }
  else if (game.fishOpen('pond') && !(game.data.fish && game.data.fish.gift)) { const w = game.fishGift(); if (w) hint('🎣 ' + game.t('fish_new') + ' · 🪱 ' + game.t('fish_gift', { n: w })); }      // (a farm the pond's opened for without a new level, 7 Nov 2026: its tin of worms)
  else if (!ARRIVED_SHOWN && game.rareCoops().some(l => game.coopFree(l))) arrivedNext();      // (a bought rare trio still waiting for its Pagoda: offered as the farm opens)
  else if (!BASKET_SHOWN && game.basketDue()) { BASKET_SHOWN = true; holdBird(null); henOff(); gameUI.basketCard({ take: takeBasket }); }      // (Mrs Potts' basket: once a day as the farm opens; closed, it waits for the next opening)
  else if (account && account.nudgeDue()) { holdBird(null); account.nudged(); gameUI.accountNudge(); }      // (a few days in: My account suggested, once)
  else if (notes && notes.askDue()) { holdBird(null); gameUI.notesAsk(); }      // (the store app, the first day's guide done: reminders? once)
}
// ---- levels and land (release 1 step 5; game.js landForSale, buyLand; the fields: fields.py, models/fields.json). The
// farm is split into fields along its lanes and the stream. Your land is the mown farm you know; the rest is wild meadow
// (a warmer, longer-grassed look: a tint over the ground, tall grass and wildflowers), fenced off along its edges with the
// lanes and your land. The next field, once your level allows it, has a FOR SALE sign at its edge nearest your land,
// stakes with red ribbons along its borders with the rest of the meadow, and a bubble. Tap it for its card; buy it and
// its long grass is cut (shrinking away), the fence moves out round your land, and the next sign goes up when the level
// allows (Audrey: "Fields with natural borders", "Wild meadow, fenced off", "One each level")
let FIELDS = null;
function fieldAt(x, z) {                                   // which field (x, z) is in, or -1 (a lane, the water, off the farm)
  if (!FIELDS) return -1;
  const k = Math.floor((z - FIELDS.z0) / FIELDS.cell), i = Math.floor((x - FIELDS.x0) / FIELDS.cell);
  if (k < 0 || k >= FIELDS.nz) return -1;
  const r = FIELDS.rows[k];
  for (let j = 0; j < r.length; j += 3) { if (i < r[j]) return -1; if (i < r[j] + r[j + 1]) return r[j + 2]; }
  return -1;
}
const owned = f => GAME_MODE && game.data && f >= 0 && f < game.data.land.length;
// the wild meadow's edges to fence: a wild field's borders with your land or a lane (not between two wild fields, the
// farm's edge or the water)
// (each smoothed: the fields' edges come from a grid, a little stepped)
function fenceLines(by) {
  const out = [], n = game.data.land.length;
  for (const F of FIELDS.fields) {
    if (F.id < n) continue;
    for (const L of F.lines) if (by ? L.by === by : L.by === 'lane' || (typeof L.by === 'number' && L.by < n)) out.push(smoothLine(L.pts));
  }
  return out;
}
function smoothLine(pts) {
  let p = pts.map(q => [q[0], q[1]]);
  for (let it = 0; it < 3 && p.length > 2; it++) {
    const o = [p[0]];
    for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; o.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
    o.push(p[p.length - 1]); p = o;
  }
  return p;
}
// ---- the geese's gates (release 3: the geese's trust; Audrey: "A gate in their fence"). While the pond's fields are wild
// meadow, a wooden gate in the fence of each (once the geese are on the farm), where it's nearest the bank they come and go
// by: the fence's rails stop at its two posts; it swings open into their field as the farmer goes through and shuts behind
// him. The grid keeps it shut for everyone else (the geese, Biscuit, Rusty): the farmer walks through it as into a pen.
// Each: p (on the fence), t (along it), n (into the field), the farmer's places: out (in front of it), gin (just inside),
// meet, front (where the geese meet him), flee (where he runs to), hatAt (where his hat lands); reg (the geese's part of
// the grass it opens on)
let GATES = [];
const GATE_HALF = 0.55;
function pondFields() { return geeseFlock ? [...new Set(geeseFlock.ways.map(w => fieldAt(w.out[0], w.out[1])).filter(f => f >= 0))] : []; }
function pondGates() {
  if (!GAME_MODE || !game.data || !FIELDS || !geeseOwned() || !geeseFlock) return [];
  const n = game.data.land.length, nav = navGrid(), R = farmReach(), F = geeseFlock, door = farmDoor(), out = [];
  const roomy = (q, r) => nav.freeAt(q[0], q[1]) && [0, 1, 2, 3, 4, 5].every(k => nav.freeAt(q[0] + Math.cos(k * 1.047) * r, q[1] + Math.sin(k * 1.047) * r));
  for (const id of pondFields()) {
    if (id < n) continue;                                  // (bought: no fence round it, no gate)
    let best = null;
    for (const L of FIELDS.fields[id].lines) {
      if (!(L.by === 'lane' || (typeof L.by === 'number' && L.by < n))) continue;
      const pts = smoothLine(L.pts), cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const total = cum[cum.length - 1];
      // (a place along the fence: where it is, the way along, the way into the field)
      const frame = sv => {
        let i = 1; while (i < pts.length - 1 && cum[i] < sv) i++;
        const a = pts[i - 1], b = pts[i], u = (sv - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        let nn = [-t[1], t[0]]; if (fieldAt(q[0] + nn[0] * 0.8, q[1] + nn[1] * 0.8) !== id) nn = [-nn[0], -nn[1]];
        return { q, t, nn, at: k => [q[0] + nn[0] * k, q[1] + nn[1] * k] };
      };
      for (let sAt = 1.3; sAt <= total - 1.3; sAt += 0.2) {
        const Fr = frame(sAt), p = Fr.q, t = Fr.t, nn = Fr.nn, at = Fr.at;
        if (fieldAt(p[0] + nn[0] * 0.8, p[1] + nn[1] * 0.8) !== id) continue;
        // (outside: the lane, often narrow, so he runs off along it, one way or the other, his hat landing on it)
        const o = at(-0.75), gin = at(0.7), meet = at(1.7), front = at(2.35), W = window.__gateWhy, no = k => { if (W) W[id + k] = (W[id + k] || 0) + 1; };
        const side = [1, -1].find(sd => { if (sAt + sd * 2.4 < 0.2 || sAt + sd * 2.4 > total - 0.2) return false; const f = frame(sAt + sd * 2.3).at(-0.8), h = frame(sAt + sd * 0.7).at(-0.85); return roomy(f, 0.2) && roomy(h, 0.18) && nav.clearLine(o[0], o[1], f[0], f[1], 0.12); });
        if (!roomy(o, 0.22) || !side) { no('out'); continue; }
        const flee = frame(sAt + side * 2.3).at(-0.8), hatAt = frame(sAt + side * 0.7).at(-0.85);
        if (!roomy(gin, 0.35) || !roomy(meet, 0.45) || !roomy(front, 0.4) || !roomy(at(0.55, 0.5), 0.3)) { no('in'); continue; }
        if (!nav.clearLine(gin[0], gin[1], front[0], front[1], 0.25)) { no('line'); continue; }
        if (!R[nav.iz(o[1]) * nav.nx + nav.ix(o[0])] || !R[nav.iz(flee[1]) * nav.nx + nav.ix(flee[0])]) { no('reach'); continue; }      // (the farmer can get there)
        if (V.trees.some(tr => Math.hypot(tr.pos[0] - p[0], tr.pos[2] - p[1]) < 1.3)) { no('tree'); continue; }
        const reg = F.regionAt(meet[0], meet[1]);
        let wd = Infinity; for (const w of F.ways) if (w.reg === reg) wd = Math.min(wd, Math.hypot(w.out[0] - meet[0], w.out[1] - meet[1]));
        if (wd === Infinity) { no('way'); continue; }
        const score = -wd - 0.05 * Math.hypot(o[0] - door[0], o[1] - door[1]);
        if (!best || score > best.score) best = { field: id, p, t, n: nn, out: o, gin, meet, front, flee, hatAt, hatFrom: [t[0] * side, t[1] * side], toIn: Math.atan2(nn[0], nn[1]), reg, score, open: 0, want: 0 };
      }
    }
    if (best) out.push(best);
  }
  return out;
}
// the fence's lines with a gap at each gate (its posts stand at the ends)
function cutGates(lines) {
  const ALL = allGates(); if (!ALL.length) return lines;
  const out = [];
  for (const pts of lines) {
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const cuts = [];
    for (const G of ALL) {
      let bs = -1, bd = 0.08;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((G.p[0] - a[0]) * dx + (G.p[1] - a[1]) * dz) / l2));
        const d = Math.hypot(a[0] + dx * u - G.p[0], a[1] + dz * u - G.p[1]); if (d < bd) { bd = d; bs = cum[i - 1] + u * Math.sqrt(l2); }
      }
      if (bs >= 0) cuts.push([bs - GATE_HALF, bs + GATE_HALF]);
    }
    if (!cuts.length) { out.push(pts); continue; }
    const pointAt = sv => { let i = 1; while (i < pts.length - 1 && cum[i] < sv) i++; const u = (sv - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; };
    const piece = (s0, s1) => { if (s1 - s0 < 0.05) return; const q = [pointAt(s0)]; for (let i = 0; i < pts.length; i++) if (cum[i] > s0 + 1e-3 && cum[i] < s1 - 1e-3) q.push(pts[i]); q.push(pointAt(s1)); out.push(q); };
    cuts.sort((a, b) => a[0] - b[0]);
    let from = 0; for (const [a, b] of cuts) { piece(from, a); from = b; }
    piece(from, cum[cum.length - 1]);
  }
  return out;
}
// the gate: two posts and a leaf (two rails, two stiles, a brace) hinged on the first post
function gateMesh(G) {
  const g = new THREE.Group(), post = postGeo(0.095, 0.86), W = 2 * GATE_HALF - 0.12;
  for (const sd of [-1, 1]) { const m = new THREE.Mesh(post, WOOD); m.position.set(G.p[0] + G.t[0] * sd * GATE_HALF, 0.43, G.p[1] + G.t[1] * sd * GATE_HALF); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  const pivot = new THREE.Group(); pivot.position.set(G.p[0] - G.t[0] * (GATE_HALF - 0.06), 0, G.p[1] - G.t[1] * (GATE_HALF - 0.06));
  const part = (geo, y, z, rx = 0) => { const m = new THREE.Mesh(geo, WOOD); m.position.set(0, y, z); m.rotation.x = rx; m.castShadow = true; pivot.add(m); };
  for (const y of [0.24, 0.6]) part(new THREE.BoxGeometry(0.04, 0.065, W), y, W / 2);
  for (const z of [0.03, W - 0.03]) part(new THREE.BoxGeometry(0.045, 0.48, 0.05), 0.42, z);
  const bl = Math.hypot(W - 0.08, 0.36); part(new THREE.BoxGeometry(0.035, 0.05, bl), 0.42, W / 2, Math.atan2(0.36, W - 0.08));
  g.add(pivot); G.pivot = pivot; setGate(G);
  scene.add(g); g.updateMatrixWorld(true);
  return g;
}
function setGate(G) { const th = G.open * 1.75, dx = G.t[0] * Math.cos(th) + G.n[0] * Math.sin(th), dz = G.t[1] * Math.cos(th) + G.n[1] * Math.sin(th); G.pivot.rotation.y = Math.atan2(dx, dz); }
function tickGates(dt) {
  for (const G of allGates()) {
    // (the geese out of its way as it swings: anyone in the reach of its leaf on the field's side steps clear of it)
    if (G.open > 0 && geeseFlock) for (const g of geeseFlock.geese) {
      const hx = G.p[0] - G.t[0] * (GATE_HALF - 0.06), hz = G.p[1] - G.t[1] * (GATE_HALF - 0.06), dx = g.pos.x - hx, dz = g.pos.z - hz, d = Math.hypot(dx, dz);
      if (d < 2 * GATE_HALF + 0.3 && d > 1e-3 && dx * G.n[0] + dz * G.n[1] > -0.1) { const k = (2 * GATE_HALF + 0.3) / d, nx = hx + dx * k, nz = hz + dz * k; if (navGrid().freeAt(nx, nz)) { g.pos.x += (nx - g.pos.x) * Math.min(1, dt * 4); g.pos.z += (nz - g.pos.z) * Math.min(1, dt * 4); } }
    }
    if (G.open === G.want) continue;
    G.open = G.want > G.open ? Math.min(G.want, G.open + dt / 0.6) : Math.max(G.want, G.open - dt / 0.8);
    setGate(G); G.mesh.updateMatrixWorld(true); renderer.shadowMap.needsUpdate = true; wake(200);
  }
}
// ---- corn for the geese (the farmer's visits): a handful thrown lands round a spot on the grass, and goes as a goose
// grazing there pecks it up (or after a while)
const CORN = { list: [], mesh: null };
function cornMesh() {
  if (!CORN.mesh) {
    const geo = new THREE.SphereGeometry(0.013, 6, 4); geo.scale(1, 0.7, 1.35);
    const mat = new THREE.MeshLambertMaterial({ color: '#e8b52f' }); nightGrade(mat);
    CORN.mesh = new THREE.InstancedMesh(geo, mat, 90); CORN.mesh.count = 0; CORN.mesh.frustumCulled = false; scene.add(CORN.mesh);
  }
  return CORN.mesh;
}
function cornThrow(from, to) {
  for (let k = 0; k < 15 && CORN.list.length < 90; k++) {
    const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 0.3, tx = to[0] + Math.cos(a) * r, tz = to[1] + Math.sin(a) * r, T = 0.5 + Math.random() * 0.25, gy = groundY(tx, tz) + 0.008;
    const p = from.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.06, 0, (Math.random() - 0.5) * 0.06));
    CORN.list.push({ p, v: new THREE.Vector3((tx - p.x) / T, (gy - p.y + 4.9 * T * T) / T, (tz - p.z) / T), t: 0, T, gy, landed: false, life: 45, spin: Math.random() * 6.28 });
  }
  wake(1200);
}
function cornLanded(at) { return CORN.list.some(c => c.landed && Math.hypot(c.p.x - at[0], c.p.z - at[1]) < 0.6); }
function tickCorn(dt) {
  if (!CORN.list.length && !(CORN.mesh && CORN.mesh.count)) return;
  for (const g of geeseFlock ? geeseFlock.geese : []) if (g.act === 'graze') {             // (pecked up: the bill just ahead of her)
    const bx = g.pos.x + Math.sin(g.heading) * 0.3, bz = g.pos.z + Math.cos(g.heading) * 0.3;
    for (const c of CORN.list) if (c.landed && Math.hypot(c.p.x - bx, c.p.z - bz) < 0.22 && Math.random() < dt * 2.2) c.life = 0;
  }
  CORN.list = CORN.list.filter(c => (c.life -= dt) > 0);
  const M = cornMesh(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
  let flying = false;
  CORN.list.forEach((c, i) => {
    if (!c.landed) { c.t += dt; c.p.addScaledVector(c.v, dt); c.v.y -= 9.8 * dt; if (c.t >= c.T || c.p.y <= c.gy) { c.landed = true; c.p.y = c.gy; } else flying = true; }
    M.setMatrixAt(i, m.compose(c.p, q.setFromAxisAngle(up, c.spin), one));
  });
  M.count = CORN.list.length; M.instanceMatrix.needsUpdate = true;
  if (flying) wake(200);
}
// ---- the geese's card and a visit (game.js geeseTrust, visitGeese): tap a goose
let GVISIT = null;
function geeseCard() {
  if (!geeseFlock || !geeseFlock.geese.length || !game.geeseTrust()) return;
  holdBird(null); henOff();
  gameUI.geeseCard(farmerAsleep() ? 'night' : 'ok', { visit: () => geeseVisit() });
}
function geeseVisit() {
  const busyNow = !!farmerJob() || JOBQ.length > 0;
  const r = game.visitGeese(); if (!r) return null;
  gameUI.close();
  const farmer = farmerName();
  if (r.cuddle) hint(r.happy ? game.t('geese_happy', { when: game.howLong(r.left) }) : game.t('geese_cuddled', { farmer, xp: r.xp }));
  else hint(r.up ? game.t('geese_up' + r.up, { farmer, xp: r.xp }) : game.t(r.counted ? 'geese_visited' : 'geese_again', { farmer, xp: r.xp }));
  if (r.xp) { gameUI.refresh(); gameUI.bumpCoins(); }
  if (r.done) jobsDone(r.done);
  braveGuards();
  if (!r.happy && !busyNow) startGeeseVisit(r.level);
  else if (!r.happy && geeseFlock) for (const g of geeseFlock.geese) spawnHeart(new THREE.Vector3(g.pos.x, 0.5, g.pos.z));
  return r;
}
// the friends' geese are braver guards (quicker after Rusty: nightvisit.js alarm, geese.js watchFor)
function braveGuards() { if (geeseFlock && GAME_MODE && game.data) { const T = game.geeseTrust(); geeseFlock.brave = !!(T && T.level === 3); } }
// the farmer's way in: by the gate on their side of the pond (or, the pond's fields bought, straight over to them)
function startGeeseVisit(stage) {
  const F = geeseFlock;
  if (!farmLife || farmLife.home || farmLife.running || farmerAsleep() || !F || !F.geese.length || F.guarding || GVISIT) return false;
  const G = F.geese[0], reg = F.regionAt(G.pos.x, G.pos.z);
  const gate = GATES.find(q => q.reg === reg) || GATES.slice().sort((a, b) => Math.hypot(a.meet[0] - G.pos.x, a.meet[1] - G.pos.z) - Math.hypot(b.meet[0] - G.pos.x, b.meet[1] - G.pos.z))[0];
  const sp = gate ? { out: gate.out, gin: gate.gin, meet: gate.meet, front: gate.front, flee: gate.flee, hatAt: gate.hatAt, hatFrom: gate.hatFrom, toIn: gate.toIn, dir: gate.n, noGate: false } : openSpots(G);
  if (!sp) return false;
  const dir = sp.dir, nav = navGrid(), along = k => [sp.meet[0] + dir[0] * k, sp.meet[1] + dir[1] * k];
  let cornAt = stage === 1 ? along(1.5) : along(0.72);
  if (!nav.freeAt(cornAt[0], cornAt[1])) cornAt = along(stage === 1 ? 1.0 : 0.9);
  const V = Object.assign(sp, { stage, phase: null, inside: false, gate, eaten: false, settled: false, cornAt,
    farmer: () => farmLife.pos, lead: () => G.pos,
    close: () => Math.min(...F.geese.map(g => Math.hypot(g.pos.x - farmLife.pos.x, g.pos.z - farmLife.pos.z))),
    ate: () => !!V.eaten, ready: () => !!V.settled,
    // (a place by the lead goose on the farmer's side, within his hand's reach, that he can stand on: not in the water)
    nearSpot() { const g = G.pos, f = farmLife.pos, l = Math.hypot(f.x - g.x, f.z - g.z) || 1, ux = (f.x - g.x) / l, uz = (f.z - g.z) / l, nv = navGrid();
      for (const r of [0.95, 1.15, 1.4]) for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) { const c = Math.cos(da), sn = Math.sin(da), x = g.x + (ux * c - uz * sn) * r, z = g.z + (ux * sn + uz * c) * r; if (nv.freeAt(x, z) && F.pondAt(x, z)[0] >= 0.5) return [x, z]; }
      return null; },
    enter() { V.inside = true; if (gate) gate.want = 1; wake(1000); }, leave() { V.inside = false; if (gate) gate.want = 0; wake(1000); },
    hens: () => [], at() {},
    react(k) { V.phase = k; if (F.visitV !== V) F.visit(V); wake(1500); },
    scatter(from) { cornThrow(from, V.cornAt); },
    corn: () => cornLanded(V.cornAt) ? V.cornAt : null,
    heart() { const a = G.pos, b = farmLife.pos; spawnHeart(new THREE.Vector3(a.x * 0.6 + b.x * 0.4, 0.78, a.z * 0.6 + b.z * 0.4)); },
    done() { if (F.visitV === V) F.endVisit(); if (gate) gate.want = 0; if (GVISIT === V) GVISIT = null; } });
  if (!farmLife.visitGeese(V)) return false;
  GVISIT = V; wake(1500);
  return true;
}
// (the pond's field bought: no fence, no gate; the farmer comes over the grass to them, from the farm's side)
function openSpots(G) {
  const nav = navGrid(), R = farmReach(), fp = farmLife.pos;
  let best = null;
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * Math.PI * 2, o = [G.pos.x + Math.sin(a) * 3.4, G.pos.z + Math.cos(a) * 3.4];
    if (!nav.freeAt(o[0], o[1]) || !R[nav.iz(o[1]) * nav.nx + nav.ix(o[0])] || geeseFlock.pondAt(o[0], o[1])[0] < 1.3) continue;
    const dir = [(G.pos.x - o[0]) / 3.4, (G.pos.z - o[1]) / 3.4], flee = [o[0] - dir[0] * 2.4, o[1] - dir[1] * 2.4], meet = [o[0] + dir[0] * 1.0, o[1] + dir[1] * 1.0], front = [o[0] + dir[0] * 1.65, o[1] + dir[1] * 1.65];
    if (!nav.freeAt(flee[0], flee[1]) || !nav.clearLine(o[0], o[1], front[0], front[1], 0.2) || !nav.clearLine(o[0], o[1], flee[0], flee[1], 0.2)) continue;
    const d = Math.hypot(o[0] - fp.x, o[1] - fp.z);
    if (!best || d < best.d) best = { d, out: o, gin: o, meet, front, flee, hatAt: [o[0] - dir[0] * 1.3 + dir[1] * 0.4, o[1] - dir[1] * 1.3 - dir[0] * 0.4], hatFrom: [-dir[0], -dir[1]], toIn: Math.atan2(dir[0], dir[1]), dir, noGate: true };
  }
  return best;
}
// friends: now and then the farmer stops by their gate (the one on their side) to say hello, and they come over to it
function geeseFence() {
  if (!GAME_MODE || !game.data || !geeseFlock || !geeseFlock.geese.length || GVISIT) return null;
  const T = game.geeseTrust(); if (!T || T.level < 3 || !GATES.length) return null;
  const G = geeseFlock.geese[0], gate = GATES.find(q => q.reg === geeseFlock.regionAt(G.pos.x, G.pos.z));
  return gate ? [gate.out[0], gate.out[1], gate.toIn, gate] : null;
}
function greetGeese(s) { if (geeseFlock && s[3]) geeseFlock.greetAt(s[3].gin[0], s[3].gin[1], s[3].toIn + Math.PI); }
// ------------------------------------------------------------------ fishing (release 5; fishing.js, game.js FISHING, farmlife.js
// fishAt): tap the pond's dock for its card (the pond's fish, the worms, Go fishing, a tin of worms); the farmer walks out
// to its end (by a gate in the fence while the field round it is wild meadow) and fishes there till you say Stop. From
// level 8 the same on the river, from the footbridge on the west stream (riverInfo). FISHERS: the two places' fishing,
// each with its rod and bucket; FISHING: the one he's at (or was last)
let DOCK = null, DGATE = null, FISHING = null, FSEQ = null;
const FISHERS = {};
const allGates = () => (DGATE && !DGATE.shared ? [...GATES, DGATE] : GATES);
const POND_Y = 0.008;
// the dock: its bank end and its far end, the way out along it, its deck's height, where the farmer stands to fish (at its
// end, facing the water) and his bucket
function dockInfo() {
  if (DOCK) return DOCK;
  const p = V && V.props.find(q => q.model === 'dock'); if (!p || !parts.dock) return null;
  const box = new THREE.Box3().setFromObject(parts.dock), sc = p.s || 1, m = place(p.pos[0], 0, p.pos[2], p.deg, sc), inv = m.clone().invert();
  const long = box.max.x - box.min.x > box.max.z - box.min.z, cx = (box.min.x + box.max.x) / 2, cz = (box.min.z + box.max.z) / 2;
  const e1 = (long ? new THREE.Vector3(box.min.x, 0, cz) : new THREE.Vector3(cx, 0, box.min.z)).applyMatrix4(m), e2 = (long ? new THREE.Vector3(box.max.x, 0, cz) : new THREE.Vector3(cx, 0, box.max.z)).applyMatrix4(m);
  const P = V.pond, far = q => Math.hypot(q.x - P.center[0], q.z - P.center[2]);
  const [land, end] = far(e1) > far(e2) ? [e1, e2] : [e2, e1];
  const dir = end.clone().sub(land).setY(0).normalize(), side = new THREE.Vector3(dir.z, 0, -dir.x);
  parts.dock.updateMatrixWorld(true);                      // (the deck's height: straight down onto the model at its middle)
  const hit = new THREE.Raycaster(new THREE.Vector3(cx, 5, cz), new THREE.Vector3(0, -1, 0)).intersectObjects(meshesOf(parts.dock), false)[0];
  const deck = (hit ? hit.point.y : box.max.y * 0.5) * sc;
  const stand = end.clone().addScaledVector(dir, -0.34), bucket = stand.clone().addScaledVector(side, 0.3).addScaledVector(dir, -0.2);
  return (DOCK = { m, inv, box, mid: [p.pos[0], p.pos[2]], land: [land.x, land.z], end: [end.x, end.z], dir, face: Math.atan2(dir.x, dir.z), deck, stand: [stand.x, stand.z], bucket: [bucket.x, bucket.z] });
}
// the pond's water at (x, z), at least m in from its bank, and not the dock
function fishWater(x, z, m = 0.35) {
  const P = V.pond, dx = x - P.center[0], dz = z - P.center[2], lu = Math.hypot(P.axisU[0], P.axisU[2]), lv = Math.hypot(P.axisV[0], P.axisV[2]);
  const u = (dx * P.axisU[0] + dz * P.axisU[2]) / lu, v = (dx * P.axisV[0] + dz * P.axisV[2]) / lv;
  if ((u / Math.max(0.1, lu - m)) ** 2 + (v / Math.max(0.1, lv - m)) ** 2 > 1) return false;
  const D = dockInfo(); if (!D || m < 0) return true;
  const ax = D.land[0], az = D.land[1], bx = D.end[0] - ax, bz = D.end[1] - az, L2 = bx * bx + bz * bz || 1, t = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / L2));
  return Math.hypot(x - ax - bx * t, z - az - bz * t) > 0.45;
}
// the dock's gate: while the field round its bank end is wild meadow, a gate in that field's fence where the way in to the
// dock is shortest, from a place the farmer can get to (one of the geese's gates on that field, if it has one)
function dockGate() {
  const D = dockInfo(); if (!GAME_MODE || !game.data || !FIELDS || !D || !game.fishOpen('pond')) return null;
  const n = game.data.land.length, inl = [D.land[0] - D.dir.x * 0.7, D.land[1] - D.dir.z * 0.7], id = fieldAt(inl[0], inl[1]);
  if (id < n) return null;                                  // (a lane, the water's edge, your own field: no fence in the way)
  const own = GATES.find(G => G.field === id); if (own) return Object.assign({}, own, { shared: true, gate: own });
  const nav = navGrid(), R = farmReach();
  const roomy = (q, r) => nav.freeAt(q[0], q[1]) && [0, 1, 2, 3, 4, 5].every(k => nav.freeAt(q[0] + Math.cos(k * 1.047) * r, q[1] + Math.sin(k * 1.047) * r));
  let best = null;
  for (const L of FIELDS.fields[id].lines) {
    if (!(L.by === 'lane' || (typeof L.by === 'number' && L.by < n))) continue;
    const pts = smoothLine(L.pts), cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1];
    for (let sAt = 1.0; sAt <= total - 1.0; sAt += 0.25) {
      let i = 1; while (i < pts.length - 1 && cum[i] < sAt) i++;
      const a = pts[i - 1], b = pts[i], u = (sAt - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]), q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      let nn = [-t[1], t[0]]; if (fieldAt(q[0] + nn[0] * 0.8, q[1] + nn[1] * 0.8) !== id) nn = [-nn[0], -nn[1]];
      if (fieldAt(q[0] + nn[0] * 0.8, q[1] + nn[1] * 0.8) !== id) continue;
      const o = [q[0] - nn[0] * 0.75, q[1] - nn[1] * 0.75], gin = [q[0] + nn[0] * 0.7, q[1] + nn[1] * 0.7];
      if (!roomy(o, 0.22) || !roomy(gin, 0.3) || !R[nav.iz(o[1]) * nav.nx + nav.ix(o[0])]) continue;
      if (V.trees.some(tr => Math.hypot(tr.pos[0] - q[0], tr.pos[2] - q[1]) < 1.2)) continue;
      const d = Math.hypot(gin[0] - inl[0], gin[1] - inl[1]) + 0.02 * Math.hypot(o[0] - farmDoor()[0], o[1] - farmDoor()[1]);
      if (!best || d < best.d) best = { d, field: id, p: q, t, n: nn, out: o, gin, toIn: Math.atan2(nn[0], nn[1]), open: 0, want: 0, dock: true };
    }
  }
  return best;
}
// the farmer's way out to the dock's end and back (by its gate, if it has one)
function fishRoute() {
  const D = dockInfo(); if (!D) return null;
  const nav = navGrid(), inl = [D.land[0] - D.dir.x * 0.7, D.land[1] - D.dir.z * 0.7], deckIn = [D.land[0] + D.dir.x * 0.3, D.land[1] + D.dir.z * 0.3];
  if (DGATE) {
    const way = nav.find(DGATE.gin[0], DGATE.gin[1], inl[0], inl[1]); if (!way) return null;
    const inPts = [DGATE.gin, ...way.slice(1).map(q => [q[0], q[1]]), deckIn, D.stand];
    return { start: DGATE.out, toIn: DGATE.toIn, gate: DGATE.shared ? DGATE.gate : DGATE, inPts, outPts: [...inPts.slice(0, -1).reverse(), DGATE.out], offAt: 2, face: D.face };      // (offAt: off the dock after the first two: his fishing over there)
  }
  const st = nav.nearestIn(farmReach(), inl[0], inl[1], 3); if (!st) return null;
  return { start: st, toIn: Math.atan2(D.dir.x, D.dir.z), gate: null, inPts: [deckIn, D.stand], outPts: [deckIn, st], face: D.face };
}
// the fishing's things on the dock (his rod lying there, his bucket) from the day the pond opens, and the fishing itself
const fishText = (k, v) => game.t(k, Object.assign({ farmer: farmerName() }, v || {}), game.data.farmer.look === 'f');
const fishCommon = () => ({ hour: () => clockHour(), scene, grade: nightGrade, game, t: fishText, hint: t => hint(t), say: k => farmLife.say(k), card: (r, then) => { holdBird(null); henOff(); gameUI.fishCard(r, then); }, wake,
  help: first => { holdBird(null); henOff(); gameUI.fishHelp(first); }, reading: () => gameUI.isOpen && gameUI.kind === 'fishhelp' });      // (how to fish: its card; the fish waits while it's open)
function fishingRig() {
  const D = dockInfo(); if (!D || FISHERS.pond) return FISHERS.pond;
  FISHERS.pond = new Fishing(Object.assign(fishCommon(), { water: 'pond', waterY: POND_Y, spot: { stand: D.stand, face: D.face, deck: D.deck }, inWater: (x, z) => fishWater(x, z), reach: [1.2, 4.2] }));
  if (!FISHING) FISHING = FISHERS.pond;
  renderer.shadowMap.needsUpdate = true;
  return FISHERS.pond;
}
// off to fish (water: 'pond' or 'river'): 'ok', or why not ('none', 'night', 'on': already fishing, 'busy', 'worms': none)
function startFishing(water = 'pond') {
  const D = water === 'river' ? riverInfo() : dockInfo();
  if (!D || !farmLife || !GAME_MODE || !game.fishOpen(water)) return 'none';
  if (farmerAsleep() || DAY.hour >= 21.6) return 'night';
  if (FSEQ || (FISHING && FISHING.on)) return 'on';
  if (!farmLife.home && game.worms() && jobGate('fish', 'fish', '', () => { const r = startFishing(water); if (r === 'ok') hint(game.t(water === 'river' ? 'fish_going_river' : 'fish_going', { farmer: farmerName() })); })) return 'next';      // (on his list)
  if (farmLife.running || farmLife.home || farmLife.pending || farmerJob()) return 'busy';          // (out of the door, or at another job: one job at a time)
  if (!game.worms()) return 'worms';
  const R = water === 'river' ? riverRoute() : fishRoute(); if (!R) return 'none';
  const Fz = water === 'river' ? riverRig() : fishingRig(); FISHING = Fz;
  const F = Object.assign({}, R, { enter() { if (R.gate) { R.gate.want = 1; wake(1000); } }, leave() { if (R.gate) { R.gate.want = 0; wake(1000); } }, hens: () => [], at() {},
    arrived: () => Fz.start(), drive: (Lf, dt) => Fz.drive(Lf, dt), done: () => { FSEQ = null; const shown = Fz.netShown; Fz.netShown = false; if (Fz.on) Fz.end(); if (!shown) CATCH_DUE = game.fishNet().length > 0; } });
  const seq = farmLife.fishAt(F); if (!seq) return 'busy';
  FSEQ = seq; wake(1500);
  return 'ok';
}
// the card of the pond's dock (or the river's footbridge): its fish, the worms, Go fishing, a tin of worms
function dockCard(water = 'pond') {
  holdBird(null); henOff();
  DOCK_WATER = water;
  const open = game.fishOpen(water), st = FSEQ || (FISHING && FISHING.on) ? 'on' : farmerAsleep() ? 'night' : 'ok';
  gameUI.dockCard({ water, open, worms: open ? game.worms() : 0, state: st }, {
    go: () => { const bt = farmerBusyText(), r = startFishing(water); gameUI.close(); if (r === 'next') return; if (r === 'busy' && bt) { hint(bt); return; } hint(game.t(r === 'ok' ? (water === 'river' ? 'fish_going_river' : 'fish_going') : r === 'night' ? 'fish_night' : r === 'worms' ? 'fish_noworms' : 'fish_busy', { farmer: farmerName() }, game.data.farmer.look === 'f')); },
    net: () => { stowCatch(); pantrySheet(); },
    buy: () => { const r = game.buyWorms(); if (r) { hint(game.t('fish_tin_bought', { n: r.n, c: r.price })); gameUI.refresh(); if (FISHING && FISHING.on) FISHING.refreshBar(); dockCard(water); } } });
}
const riverCard = () => dockCard('river');
// the keep net (9 Nov 2026, Audrey's choice "Keep net, sell at the end"): its card when a trip ends with fish in it, and
// from the dock's card; Sell: those not kept sold, the kept into the fish box (game.js sellCatch)
function stowCatch() {
  const r = game.stowCatch(); if (!r) return null;
  hint((r.kept ? game.t(r.kept === 1 ? 'catch_pantry1' : 'catch_pantry', { n: r.kept }) : '') + (r.sold ? (r.kept ? ' · ' : '') + game.t('pantry_over', { n: r.sold, c: r.coins }) : ''));
  gameUI.refresh(); if (r.sold) gameUI.bumpCoins(); wake(600);
  return r;
}
function catchCard() {
  holdBird(null); henOff();
  gameUI.catchSheet({
    sell: keep => { const r = game.sellCatch(keep); gameUI.close(); if (r) { hint(r.sold ? game.t(r.sold === 1 ? 'catch_sold1' : 'catch_sold', { n: r.sold, c: r.coins }) : game.t('catch_boxed', { n: r.kept })); gameUI.refresh(); gameUI.bumpCoins(); wake(600); } },
    sellBox: () => { const r = game.sellBox(); gameUI.close(); if (r) { hint(game.t(r.sold === 1 ? 'catch_sold1' : 'catch_sold', { n: r.sold, c: r.coins })); gameUI.refresh(); gameUI.bumpCoins(); wake(600); } } });
}
// ---- the river (release 5 step 2): fished from its own little jetty (27 Nov 2026, Audrey: "The fishing river stop is quite
// hidden please make it more visible, could involve moving it around", then "put it further from the bridge, perhaps where a
// path ends": village.json's fishing_spot, stylized/village3d.py fishing_spot_v, at the end of the lane that stops at the
// west stream; a big painted fish sign beside it, rods on a rack, a net, a creel; until then the middle of the footbridge).
// He stands near its end, facing a little down the stream, his rod lying along the boards on his right and his bucket by
// his left foot. A tap on the water downstream casts there (on the stream, 0.9 to 3.6 m down from the jetty); the float
// drifts down with the current. The jetty's own frame: x from the bank (0) out over the water (1.3), y up, z across it.
let RIVER = null;
const RIVER_Y = 0.0075, RIVER_DRIFT = 0.09, JETTY = { x0: -0.05, x1: 1.3, half: 0.4 };
function riverInfo() {
  if (RIVER) return RIVER;
  const p = V && V.props.find(q => q.model === 'fishing_spot'); if (!p || !parts.fishing_spot || !V.streams) return null;
  const m = place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1), inv = m.clone().invert(), W = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(m);
  parts.fishing_spot.updateMatrixWorld(true);              // (the boards' height: straight down onto the model, at the middle of the walk)
  const rc = new THREE.Raycaster(); let deck = 0;
  for (const x of [0.4, 0.95]) { rc.set(new THREE.Vector3(x, 3, 0.05), new THREE.Vector3(0, -1, 0)); const hit = rc.intersectObjects(meshesOf(parts.fishing_spot), false)[0]; if (hit) deck = Math.max(deck, hit.point.y); }
  deck = (deck || 0.14) * (p.s || 1);
  // the stream under its end: the nearest of the streams, its line measured along (metres), flowing from its first point to its last
  const tip = W(JETTY.x1, 0); let best = null;
  V.streams.forEach((st, k) => { for (let i = 1; i < st.length; i++) { const q = segNear(st[i - 1], st[i], tip.x, tip.z); if (!best || q.d < best.d) best = { k, i, ...q }; } });
  const pts = V.streams[best.k].map(q => [q[0], q[2]]), cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const S = { pts, cum, half: V.streamHalf };
  const s0 = cum[best.i - 1] + best.u * (cum[best.i] - cum[best.i - 1]);
  const standV = W(1.0, 0.04), aim = sAt(S, s0 + 2.0), face = Math.atan2(aim.x - standV.x, aim.z - standV.z), stand = [standV.x, standV.z];
  // his bucket on the boards by his left foot, his rod lying along them on his right, its tip out over the water
  const bk = W(0.62, -0.24); bk.y = deck;
  const g0 = W(0.12, 0.24); g0.y = deck + 0.02; const tipV = W(1.62, 0.3); tipV.y = deck + 0.05;
  const zA = tipV.clone().sub(g0).normalize(), yA = new THREE.Vector3().crossVectors(zA, new THREE.Vector3(0, 1, 0)).normalize(), xA = new THREE.Vector3().crossVectors(yA, zA);      // (its reel to the side, as on the dock)
  const rodRest = new THREE.Matrix4().makeBasis(xA, yA, zA).setPosition(g0);
  const land = W(JETTY.x0, 0), mid = W(0.55, 0);
  return (RIVER = { m, inv, pos: [p.pos[0], p.pos[2]], S, s0, stand, face, deck, bucket: bk, rodRest, land: [land.x, land.z], mid: [mid.x, mid.z], ends: [[land.x, land.z]] });
}
// on the river's jetty (its boards, or stepping onto them from the bank) at (x, z): the jetty's own (x, z), else null
function onJetty(x, z, out = 0.45) {
  const R = RIVER || (GAME_MODE || V ? riverInfo() : null); if (!R || Math.abs(x - R.pos[0]) > 2.5 || Math.abs(z - R.pos[1]) > 2.5) return null;
  deckV.set(x, 0, z).applyMatrix4(R.inv);
  return deckV.x > JETTY.x0 - out && deckV.x < JETTY.x1 + 0.02 && Math.abs(deckV.z) < JETTY.half ? deckV : null;
}
// a stream's line: the point s metres along it (and its way), the nearest point on it to (x, z) (s, and how far across)
function segNear(a, b, x, z) { const ax = a[0], az = a[2], bx = b[0] - ax, bz = b[2] - az, L2 = bx * bx + bz * bz || 1, u = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / L2)); return { u, d: Math.hypot(x - ax - bx * u, z - az - bz * u) }; }
function sAt(S, s) {
  const { pts, cum } = S; s = Math.max(0, Math.min(cum[cum.length - 1], s));
  let i = 1; while (i < pts.length - 1 && cum[i] < s) i++;
  const a = pts[i - 1], b = pts[i], L = cum[i] - cum[i - 1] || 1, u = (s - cum[i - 1]) / L;
  return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, dx: (b[0] - a[0]) / L, dz: (b[1] - a[1]) / L };
}
function streamNear(S, x, z) {
  const { pts, cum } = S; let best = null;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], bx = pts[i][0] - a[0], bz = pts[i][1] - a[1], L2 = bx * bx + bz * bz || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * bx + (z - a[1]) * bz) / L2));
    const px = a[0] + bx * u, pz = a[1] + bz * u, d = Math.hypot(x - px, z - pz);
    if (!best || d < best.d) { const L = Math.sqrt(L2); best = { d, s: cum[i - 1] + u * L, lat: ((x - px) * -bz + (z - pz) * bx) / L }; }      // (lat: + to its left)
  }
  return best;
}
const RIVER_CAST = [0.9, 3.6];
// the river's water near (x, z) (for a tap: within m of the stream's banks, downstream of the bridge a little way)
function riverWater(x, z, m = 0) {
  const R = riverInfo(); if (!R) return false;
  const q = streamNear(R.S, x, z), ds = q.s - R.s0;
  return q.d < R.S.half - m && ds > RIVER_CAST[0] - 0.6 + Math.min(0, m) && ds < RIVER_CAST[1] + 1.2;
}
// a tap's cast: on the stream, 0.9 to 3.6 m down from the bridge, a little to one side of its middle as tapped
function riverCast(x, z) {
  const R = riverInfo(); if (!R) return null;
  const q = streamNear(R.S, x, z), ds = q.s - R.s0; if (ds < RIVER_CAST[0] - 0.8 || q.d > R.S.half + 1.2) return null;
  const s = R.s0 + Math.max(RIVER_CAST[0], Math.min(RIVER_CAST[1], ds)), lat = Math.max(-1, Math.min(1, q.lat)) * (R.S.half - 0.17), p = sAt(R.S, s);
  return [p.x - p.dz * lat, p.z + p.dx * lat];
}
// the current: the float carried down the stream, as far as the line lets it (a little over 4 m from the bridge)
function riverDrift(t, dt) {
  const R = riverInfo(); if (!R) return;
  const q = streamNear(R.S, t.x, t.z), s = Math.min(R.s0 + RIVER_CAST[1] + 0.6, q.s + RIVER_DRIFT * dt), lat = Math.max(-(R.S.half - 0.15), Math.min(R.S.half - 0.15, q.lat)), p = sAt(R.S, s);
  t.x = p.x - p.dz * lat; t.z = p.z + p.dx * lat;
}
function riverRig() {
  const R = riverInfo(); if (!R || FISHERS.river) return FISHERS.river;
  FISHERS.river = new Fishing(Object.assign(fishCommon(), { water: 'river', waterY: RIVER_Y, spot: { stand: R.stand, face: R.face, deck: R.deck }, inWater: (x, z) => riverWater(x, z, 0.12),
    reach: [RIVER_CAST[0], RIVER_CAST[1] + 0.8], bucketAt: R.bucket, rodRest: R.rodRest, castTo: (x, z) => riverCast(x, z), drift: (t, dt) => riverDrift(t, dt) }));
  if (!FISHING) FISHING = FISHERS.river;
  renderer.shadowMap.needsUpdate = true;
  return FISHERS.river;
}
// the farmer's way onto the river's jetty (from the lane that ends at it) and out near its end, and back
function riverRoute() {
  const R = riverInfo(); if (!R) return null;
  const nav = navGrid(), reach = farmReach(), W = (x, z) => new THREE.Vector3(x, 0, z).applyMatrix4(R.m);
  let st = null;
  for (const x of [-0.75, -1.0, -1.3, -1.7]) { const o = W(x, 0); st = nav.nearestIn(reach, o.x, o.z, 1.2); if (st) break; }
  if (!st) return null;
  const onto = W(0.12, 0), mid = W(0.55, 0.02);
  return { start: st, toIn: Math.atan2(onto.x - st[0], onto.z - st[1]), gate: null, inPts: [[onto.x, onto.z], [mid.x, mid.z], R.stand], outPts: [[mid.x, mid.z], [onto.x, onto.z], st], face: R.face };
}
// each frame: the fishing (called away, by Rusty say: put away; night falling: wound in and home)
function tickFishing(dt) {
  if (!FSEQ && !(FISHING && FISHING.on)) return;
  if (FSEQ && farmLife && farmLife.task !== FSEQ && farmLife.pending !== FSEQ) { FSEQ = null; if (FISHING && FISHING.on) FISHING.end(); }
  if (!FISHING || !FISHING.on) return;
  // (the keep net's card as soon as he stops, not once he's back off the dock. 10 Nov 2026, Audrey: "It should come straight
  // after I select stop fishing")
  if (['laydown', 'leaving'].includes(FISHING.state)) { if (!FISHING.netShown) { FISHING.netShown = true; CATCH_DUE = game.fishNet().length > 0; } } else FISHING.netShown = false;
  if (DAY.hour >= 22.15 && !gameUI.isOpen && ['ready', 'wait', 'nibble'].includes(FISHING.state)) { FISHING.stop(); hint(game.t('fish_night', { farmer: farmerName() })); }
  FISHING.update(dt, VIEW_DIR);
}
const SALE = { sign: null, stakes: null, field: -1, at: null };
const LAND = { tint: null, tintCv: null, fence: [], grass: [], wild: [], mow: null };
// the land's fences no more (6 Nov 2026, Audrey: "I would actually get rid of the fences and for the lands not bought yet
// they should just be with high grass not cut and slightly different colour"; one had run through the well): the land not
// yours yet is its warmer colour and long, uncut grass; the farmer still keeps to your land and the lanes, and the geese's
// and the dock's gates still open for them, unseen
const LAND_FENCE = false;
const WOOD = new THREE.MeshLambertMaterial({ color: '#9c7b56' }), FENCE_WOOD = new THREE.MeshLambertMaterial({ color: '#ffffff' }), BOARD = new THREE.MeshLambertMaterial({ color: '#c9a77a' }), STAKE = new THREE.MeshLambertMaterial({ color: '#d8c39a' }), RIBBON = new THREE.MeshLambertMaterial({ color: '#d2402f', side: THREE.DoubleSide });
// the wild meadow's tint: a picture of the fields over the ground (soft-edged), warmer where it's wild
function landTint() {
  const nx = FIELDS.nx, nz = FIELDS.nz, n = game.data.land.length;
  if (!LAND.tintCv) {
    LAND.tintCv = document.createElement('canvas'); LAND.tintCv.width = nx; LAND.tintCv.height = nz;
    const tex = new THREE.CanvasTexture(LAND.tintCv); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
    const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    nightGrade(mat);
    const w = nx * FIELDS.cell, h = nz * FIELDS.cell, m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.rotation.x = -Math.PI / 2; m.position.set(FIELDS.x0 + w / 2, 0.0022, FIELDS.z0 + h / 2); m.receiveShadow = true; m.renderOrder = -1;
    scene.add(m); LAND.tint = m; m.updateMatrixWorld(true); m.matrixAutoUpdate = false;
  }
  const c = LAND.tintCv.getContext('2d'), img = c.createImageData(nx, nz), d = img.data;
  for (let k = 0; k < nz; k++) {
    const r = FIELDS.rows[k], row = k;                     // (the canvas's top row is the plane's top: the lowest z, laid flat)
    for (let j = 0; j < r.length; j += 3) {
      if (r[j + 2] < n) { if (STORY_LOOK) for (let i = r[j]; i < r[j] + r[j + 1]; i++) { const o = (row * nx + i) * 4; d[o] = 58; d[o + 1] = 110; d[o + 2] = 38; d[o + 3] = 64; } continue; }      // (the story look: your land a deeper, richer green)
      for (let i = r[j]; i < r[j] + r[j + 1]; i++) { const o = (row * nx + i) * 4; if (STORY_LOOK) { d[o] = 150; d[o + 1] = 158; d[o + 2] = 60; d[o + 3] = 70; } else { d[o] = 196; d[o + 1] = 186; d[o + 2] = 92; d[o + 3] = 92; } }
    }
  }
  c.putImageData(img, 0, 0);
  c.filter = 'blur(2px)'; c.drawImage(LAND.tintCv, 0, 0); c.filter = 'none';
  LAND.tint.material.map.needsUpdate = true;
}
// a clump of long meadow grass (6 Nov 2026, for the land not yours yet: "high grass not cut"): two dozen tapering blades
// in a little circle, leaning out a touch, dark green at the root to a pale, sunny green at the tip; made once, batched
function longGrass() {
  if (parts.long_grass) return;
  const r = rng(271), pos = [], col = [], c0 = new THREE.Color(), c1 = new THREE.Color(), c = new THREE.Color();
  for (let i = 0; i < 30; i++) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.24, x = Math.cos(a) * d, z = Math.sin(a) * d;
    const h = 0.2 + r() * 0.22, w = 0.015 + r() * 0.012, face = r() * Math.PI, lean = 0.05 + r() * 0.12, la = a + (r() - 0.5) * 1.2;
    const px = Math.cos(face) * w, pz = Math.sin(face) * w, tx = x + Math.cos(la) * lean, tz = z + Math.sin(la) * lean;
    pos.push(x - px, 0, z - pz, x + px, 0, z + pz, tx, h, tz);
    c0.setRGB(0.42 + r() * 0.06, 0.58 + r() * 0.06, 0.2, THREE.SRGBColorSpace);
    if (STORY_LOOK) c1.setRGB(0.72 + r() * 0.12, 0.78 + r() * 0.08, 0.36 + r() * 0.1, THREE.SRGBColorSpace);      // (the story look: tips golden green, a touch deeper)
    else c1.setRGB(0.78 + r() * 0.12, 0.84 + r() * 0.08, 0.44 + r() * 0.12, THREE.SRGBColorSpace);
    for (const k of [0, 0, 1]) { c.copy(k ? c1 : c0); col.push(c.r, c.g, c.b); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i) * 0.3, 1, n.getZ(i) * 0.3);      // (lit like the ground, not like flat cards)
  geo.normalizeNormals();
  const g = new THREE.Group(), m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true })); g.add(m); g.updateMatrixWorld(true);
  parts.long_grass = g;
}
// long grass and wildflowers over the wild fields (not under trees, bushes, rocks, props, the coops); `only`: just that
// field's (for its mowing)
function wildPlants(only = -1) {
  const nav = navGrid(), n = game.data.land.length, tufts = [[], [], []], flowers = { flower_daisy: [], flower_butter: [], flower_clover: [] }, fn = Object.keys(flowers);
  const step = 0.42;                                    // (thick, long grass: 6 Nov 2026, it had been a short tuft every 85 cm)
  for (let z = FIELDS.z0, zi = 0; z < FIELDS.z0 + FIELDS.nz * FIELDS.cell; z += step, zi++) for (let x = FIELDS.x0, xi = 0; x < FIELDS.x0 + FIELDS.nx * FIELDS.cell; x += step, xi++) {
    const r = rng(xi * 7919 + zi * 104729 + 13);         // (each spot its own: the meadow stays the same as fields are bought)
    const px = x + r() * step, pz = z + r() * step, f = fieldAt(px, pz);
    if (only >= 0 ? f !== only : f < n) continue;
    if (!nav.freeAt(px, pz)) continue;
    const sc = 0.85 + r() * 0.45; tufts[Math.floor(r() * 3)].push(new THREE.Matrix4().compose(new THREE.Vector3(px, 0, pz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28), new THREE.Vector3(sc, sc * (0.85 + r() * 0.4), sc)));
    if (r() < 0.09) { const k = fn[Math.floor((Math.sin(px * 0.31) + Math.cos(pz * 0.27) + 2) * 0.75) % 3]; for (let j = 0; j < 3; j++) flowers[k].push(place(px + (r() - 0.5) * 0.5, 0, pz + (r() - 0.5) * 0.5, r() * 360, 1.4 + r() * 0.6)); }
  }
  const made = [];
  longGrass();
  made.push(...batch('long_grass', tufts.flat(), { lambert: true, tile: 6, twoSided: true, wind: 1.2, bothLit: true }));      // (a clump of long grass at each spot)
  for (const k of fn) made.push(...batch(k, flowers[k], { lambert: true, twoSided: true, wind: 1.2 }));
  return made;
}
// the wild meadow's fence: posts every metre and a half or so, two rails between them
// a fence post: a square post with a little pyramid cap (the graphics pass, 1 Nov), w wide, h tall, centred on its middle
function postGeo(w, h) {
  const shaft = new THREE.BoxGeometry(w, h - w * 1.1, w).translate(0, -w * 0.55, 0);
  const cap = new THREE.ConeGeometry(w * 0.78, w * 1.1, 4, 1).rotateY(Math.PI / 4).translate(0, h / 2 - w * 0.55, 0);
  return mergeGeometries([shaft.toNonIndexed(), cap.toNonIndexed()], false);
}
const WOOD_TONES = ['#9c7b56', '#8f7050', '#a8875f', '#94744f', '#a07e58'];
function buildFence(lines) {
  const posts = [], rails = [], m = new THREE.Matrix4(), qn = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
  for (const pts of lines) {
    // posts evenly along it (about every metre and a half), rails straight between them
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const total = cum[cum.length - 1]; if (total < 0.3) continue;
    const n = Math.max(1, Math.round(total / 1.5)), at = d => { let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const u = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u]; };
    const P = Array.from({ length: n + 1 }, (_, k) => at(total * k / n));
    P.forEach(([x, z], k) => {
      const j = Math.sin(x * 12.9 + z * 78.2) * 0.04, nb = P[Math.min(n, k + 1)], pb = P[Math.max(0, k - 1)], yaw = Math.atan2(nb[0] - pb[0], nb[1] - pb[1]);
      posts.push(m.compose(new THREE.Vector3(x, 0.36, z), qn.setFromAxisAngle(up, yaw + j), new THREE.Vector3(1, 1 + j, 1)).clone());
      if (k < n) {
        const [bx, bz] = P[k + 1], l = Math.hypot(bx - x, bz - z), ry = Math.atan2(bx - x, bz - z);
        for (const y of [0.3, 0.58]) rails.push(m.compose(new THREE.Vector3((x + bx) / 2, y + j * 0.2, (z + bz) / 2), qn.setFromAxisAngle(up, ry), new THREE.Vector3(1, 1, l + 0.06)).clone());
      }
    });
  }
  const out = [], tone = new THREE.Color(), v = new THREE.Vector3();
  for (const [geo, list] of [[postGeo(0.075, 0.72), posts], [new THREE.BoxGeometry(0.045, 0.06, 1), rails]]) {
    if (!list.length) continue;
    const inst = new THREE.InstancedMesh(geo, FENCE_WOOD, list.length);
    list.forEach((mx, i) => { inst.setMatrixAt(i, mx); v.setFromMatrixPosition(mx); inst.setColorAt(i, tone.set(WOOD_TONES[Math.abs(Math.floor(v.x * 7.3 + v.z * 3.1 + v.y * 11)) % WOOD_TONES.length])); });      // (each post and rail its own weathered shade)
    inst.castShadow = true; inst.receiveShadow = true; inst.instanceMatrix.needsUpdate = true; inst.computeBoundingSphere(); inst.matrixAutoUpdate = false;
    scene.add(inst); out.push(inst);
  }
  return out;
}
// the sign for the field for sale, at its edge nearest your land (else a lane), facing out; stakes with red ribbons along
// its borders with the rest of the meadow
function saleSign(F) {
  const n = game.data.land.length;
  // (along its edges with your land, else a lane, the spot nearest the middle of the longest stretch that's clear ground)
  const nav = navGrid(), spots = [], c0 = gamePlots()[0], home = c0 ? [c0.centre.x, c0.centre.z] : FIELDS.fields[0].mid;      // (near your first coop, where you look most)
  for (const L of F.lines) {
    const mine = typeof L.by === 'number' && L.by < n, lane = L.by === 'lane';
    if (!mine && !lane) continue;
    for (let i = 1; i < L.pts.length; i++) {
      const [ax, az] = L.pts[i - 1], [bx, bz] = L.pts[i], len = Math.hypot(bx - ax, bz - az); if (len < 0.8) continue;
      let nx = -(bz - az) / len, nz = (bx - ax) / len;
      if (fieldAt((ax + bx) / 2 + nx * 0.6, (az + bz) / 2 + nz * 0.6) !== F.id) { nx = -nx; nz = -nz; }     // (into the field)
      for (let u = 0.15; u <= 0.851; u += 0.1) {
        const sx = ax + (bx - ax) * u + nx * 0.62, sz = az + (bz - az) * u + nz * 0.62;      // (just inside its fence)
        let room = fieldAt(sx, sz) === F.id && !V.trees.some(t => Math.hypot(t.pos[0] - sx, t.pos[2] - sz) < 2.3);     // (not under a tree)
        for (let a = 0; a < 8 && room; a++) room = nav.freeAt(sx + Math.cos(a * 0.785) * 0.3, sz + Math.sin(a * 0.785) * 0.3);
        // (19 Nov 2026, Audrey, a ripe bed that wouldn't be picked: the sign's "To restore" bubble lay over the beds from some views
        // and took the taps meant for them: the sign keeps well away from the kitchen garden and the wheat fields)
        const gd = Math.hypot(sx - FIXED.garden.x, sz - FIXED.garden.z), wd = Math.min(Math.hypot(sx - FIXED.wheat.x, sz - FIXED.wheat.z), Math.hypot(sx - FIXED.wheat2.x, sz - FIXED.wheat2.z));
        const away = Math.max(0, 9 - gd) * 4 + Math.max(0, 5 - wd) * 4;
        if (room) spots.push({ sx, sz, nx, nz, score: Math.min(len, 6) * (mine ? 3 : 1) * (1 - Math.abs(u - 0.5)) - 0.25 * Math.hypot(sx - home[0], sz - home[1]) - away });
      }
    }
  }
  const best = spots.sort((a, b) => b.score - a.score)[0];
  const g = new THREE.Group();
  if (best) {
    const { sx, sz, nx, nz } = best, face = Math.atan2(-nx, -nz);
    const sign = saleBoard(); sign.position.set(sx, 0, sz); sign.rotation.y = face;
    g.add(sign);
    SALE.at = new THREE.Vector3(sx, 1.15, sz);
  } else SALE.at = new THREE.Vector3(F.mid[0], 1.0, F.mid[1]);
  const stakes = [];
  for (const L of F.lines) {
    if (!(typeof L.by === 'number' && L.by >= n)) continue;
    for (let i = 1; i < L.pts.length; i++) {
      const [ax, az] = L.pts[i - 1], [bx, bz] = L.pts[i], len = Math.hypot(bx - ax, bz - az), k = Math.max(1, Math.round(len / 2.4));
      for (let j = 0; j <= k; j++) stakes.push([ax + (bx - ax) * j / k, az + (bz - az) * j / k]);
    }
  }
  if (stakes.length) saleStakes(stakes, g);
  scene.add(g); g.updateMatrixWorld(true);
  return g;
}
// the sign itself: a post, a board and its words, facing +z (also the onboarding pictures': intro.js)
function saleBoard(text) {                                  // (the graphics pass, 1 Nov: two capped posts, the board framed between them)
  const sign = new THREE.Group(), add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; sign.add(m); return m; };
  for (const x of [-0.36, 0.36]) add(postGeo(0.065, 1.08), WOOD, x, 0.54, 0.0);
  add(new THREE.BoxGeometry(0.64, 0.34, 0.03), BOARD, 0, 0.8, 0.02);
  for (const [w, h, x, y] of [[0.7, 0.045, 0, 0.99], [0.7, 0.045, 0, 0.61], [0.045, 0.38, -0.33, 0.8], [0.045, 0.38, 0.33, 0.8]]) add(new THREE.BoxGeometry(w, h, 0.045), WOOD, x, y, 0.03);
  add(new THREE.PlaneGeometry(0.58, 0.29), signLabel(text), 0, 0.8, 0.052).castShadow = false;
  return sign;
}
// stakes with red ribbons at each [x, z] (world), into g (else the scene)
function saleStakes(stakes, g = null) {
  const m = new THREE.Matrix4(), qn = new THREE.Quaternion();
  const st = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.5, 0.035), STAKE, stakes.length), rb = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.05, 0.16), RIBBON, stakes.length);
  stakes.forEach(([x, z], i) => {
    st.setMatrixAt(i, m.compose(new THREE.Vector3(x, 0.25, z), qn.identity(), new THREE.Vector3(1, 1, 1)));
    rb.setMatrixAt(i, m.compose(new THREE.Vector3(x + 0.03, 0.42, z), qn.setFromAxisAngle(new THREE.Vector3(0, 1, 0), (x * 7.1 + z * 3.3) % 6.28), new THREE.Vector3(1, 1, 1)));
  });
  for (const im of [st, rb]) { im.castShadow = true; im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); (g || scene).add(im); }
  return [st, rb];
}
let signMat = null;
function signLabel(text) {                                   // (text: the onboarding pictures' own, the test page having no game)
  if (signMat && signMat.userData.lang === LANG) return signMat;
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#f6efdc'; c.fillRect(0, 0, 256, 128); c.strokeStyle = '#b8332a'; c.lineWidth = 10; c.strokeRect(8, 8, 240, 112);
  c.fillStyle = '#b8332a'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 58; c.font = `800 ${f}px Nunito, system-ui, sans-serif`;
  const t = text || game.t('sale_sign'); while (c.measureText(t).width > 212 && f > 30) { f -= 2; c.font = `800 ${f}px Nunito, system-ui, sans-serif`; }
  c.fillText(t, 128, 68);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  signMat = new THREE.MeshLambertMaterial({ map: tex }); signMat.userData.lang = LANG; nightGrade(signMat);
  return signMat;
}
// the land as the save says: the tint, the wild plants, the fence, the nav (the farmer keeps out of the wild meadow), the
// sign; fresh: everything from scratch (the farm opening), else what's changed (a field bought: its plants mown)
let landOwned = -1;
function syncLand(fresh = false) {
  if (!GAME_MODE || !game.data || !FIELDS) return;
  const n = game.data.land.length, sale = game.landForSale(), saleF = sale ? sale.field : -1;
  const gk = (geeseOwned() ? 'geese' : '') + (game.fishOpen('pond') ? '+fish' : '') + (game.fishOpen('river') ? '+river' : '');      // (the geese's gates: once they're on the farm; the dock's, once fishing's open; the river's rod and bucket)
  if (fresh || n !== landOwned || gk !== LAND.gk) {
    const bought = !fresh && landOwned >= 0 && n > landOwned ? landOwned : -1;
    landOwned = n; LAND.gk = gk;
    landTint();
    for (const m of LAND.grass) { m.removeFromParent(); const i = grassTiles.findIndex(g => g.mesh === m); if (i >= 0) grassTiles.splice(i, 1); }
    for (const m of LAND.fence) { m.removeFromParent(); m.geometry.dispose(); }
    rebuildNav();
    for (const G of allGates()) if (G.mesh && !G.shared) G.mesh.removeFromParent();
    GATES = pondGates(); for (const G of GATES) { G.mesh = gateMesh(G); G.mesh.visible = LAND_FENCE; }
    DGATE = dockGate(); if (DGATE && !DGATE.shared) { DGATE.mesh = gateMesh(DGATE); DGATE.mesh.visible = LAND_FENCE; }
    if (game.fishOpen('pond')) fishingRig();
    if (game.fishOpen('river')) riverRig();
    LAND.fence = LAND_FENCE ? buildFence(cutGates(fenceLines())) : [];
    if (bought >= 0) { if (LAND.mow) for (const m of LAND.mow.meshes) m.removeFromParent(); LAND.mow = { meshes: wildPlants(bought), t: 0 }; for (const m of LAND.mow.meshes) m.matrixAutoUpdate = true; }
    for (const m of LAND.wild) m.removeFromParent();
    LAND.wild = overgrowth();
    if (bought >= 0) { const W = overgrowth(bought); LAND.mow.meshes.push(...W); for (const m of W) m.matrixAutoUpdate = true; restoreMoment(bought); }
    LAND.grass = wildPlants(); for (const m of LAND.grass) grassTiles.push({ mesh: m, full: m.count });
    if (bought >= 0) buildGrass(); else applyGrass();      // (a field just restored: your land's soft grass over it straight away, as after a reload; 7 Nov 2026, Audrey: "the grass is different. It looks like the old design")
    renderer.shadowMap.needsUpdate = true;
  }
  if (saleF !== SALE.field) {
    if (SALE.sign) { SALE.sign.removeFromParent(); SALE.sign = null; }
    SALE.field = saleF;
    if (saleF >= 0) { SALE.sign = saleSign(FIELDS.fields[saleF]); renderer.shadowMap.needsUpdate = true; wake(500); }
  }
  braveGuards();
}
// the farm's walking grid made again in place (everyone keeps the same one): the fence now somewhere else
function rebuildNav() {
  if (!NAV) return;
  const fresh = buildNav();
  NAV.block = fresh.block; NAV.links = fresh.links; NAV.linkAt = fresh.linkAt; NAV.cost = null; pathCosts(NAV);
  if (NAVW) { const w = buildNav(true); NAVW.block = w.block; NAVW.links = w.links; NAVW.linkAt = w.linkAt; NAVW.cost = null; }
  REACH = null; dogSpots = null; for (const p of plots) p.exitWay = null;
  if (geeseFlock) geeseFlock.renav();                // (their places where one can walk now, their bed marked again)
}
function landCard() {
  holdBird(null);
  const n = game.landForSale(); if (!n) return;
  gameUI.landCard(n, () => buyField());
}
function buyField() {
  const r = game.buyLand();
  if (!r || r.broke) return r;
  gameUI.close(); gameUI.refresh(); gameUI.bumpCoins();
  hint(game.t('land_bought'));
  syncLand(); wake(1500);
  return r;
}
// ---- the land still to restore (6 Nov 2026, Audrey: "they belong to the farm but the farm doesn't have enough money to
// renovate them"; her choice: "Overgrown, needing repair"): besides its long grass and wildflowers, each field gone wild
// has brambles with blackberries, clumps of nettles and a few thistles, and an old thing or two left lying there: a broken
// bit of fence, a fallen log with moss on it, a rusty old wheelbarrow on its side, a pile of stones. Kept clear of its
// edges with your land and the lanes (where its sign goes). Restored: all of it cleared in puffs with the long grass
function geoPaint(geo, hex, jit = 0, r = Math.random) {      // (one colour, a little varied, for merging with others)
  const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv');
  const c = new THREE.Color(hex), n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i += 3) { const k = 1 + (r() - 0.5) * jit; for (let j = 0; j < 3 && i + j < n; j++) { col[(i + j) * 3] = c.r * k; col[(i + j) * 3 + 1] = c.g * k; col[(i + j) * 3 + 2] = c.b * k; } }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
const geoAt = (g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
function arch(ax, az, bx, bz, h, rad) {          // a bramble's cane: arching up and over to the ground
  const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(ax, 0.02, az), new THREE.Vector3((ax + bx) / 2, h, (az + bz) / 2), new THREE.Vector3(bx, 0.03, bz));
  return new THREE.TubeGeometry(c, 8, rad, 4, false);
}
const WILD_GEO = {};
function wildGeos() {
  if (WILD_GEO.bramble) return WILD_GEO;
  const r = rng(907), M = list => { const g = mergeGeometries(list, false); g.computeBoundingSphere(); return g; };
  // brambles: a wide, low tangle of leaves (greens and a few reddish old ones) with green canes looping between them,
  // blackberries (a few still red) and pale pink flowers on top
  let L = [];
  const leaves = [];
  for (let i = 0; i < 18; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 0.44, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.85, y = 0.06 + (0.44 - d) * 0.45 + r() * 0.06, rr = 0.075 + r() * 0.065;
    leaves.push([x, y + rr * 0.5, z]);
    L.push(geoPaint(geoAt(new THREE.IcosahedronGeometry(1, 0), x, y, z, r(), r(), r(), rr, rr * 0.7, rr), ['#3b6a2e', '#4b7c36', '#33602a', '#58843a', '#6b5a36'][i % 5 === 4 && i > 10 ? 4 : i % 4], 0.22, r));
  }
  for (let i = 0; i < 5; i++) {
    const A = leaves[Math.floor(r() * leaves.length)], B = leaves[Math.floor(r() * leaves.length)];
    if (Math.hypot(A[0] - B[0], A[2] - B[2]) < 0.25) continue;
    L.push(geoPaint(arch(A[0], A[2], B[0], B[2], Math.max(A[1], B[1]) + 0.16 + r() * 0.1, 0.012), '#5d6f2f', 0.2, r));
  }
  for (let i = 0; i < 14; i++) { const [x, y, z] = leaves[i % leaves.length]; L.push(geoPaint(geoAt(new THREE.OctahedronGeometry(0.019, 0), x + (r() - 0.5) * 0.12, y + 0.02 + r() * 0.04, z + (r() - 0.5) * 0.12), i % 5 ? '#24122a' : '#b02a3c', 0.15, r)); }
  for (let i = 0; i < 5; i++) { const [x, y, z] = leaves[(i * 5) % leaves.length]; L.push(geoPaint(geoAt(new THREE.OctahedronGeometry(0.024, 0), x + (r() - 0.5) * 0.1, y + 0.05, z + (r() - 0.5) * 0.1, 0, 0, 0, 1, 0.45, 1), '#f3dce3', 0.05, r)); }
  WILD_GEO.bramble = M(L);
  // cow parsley: tall pale stalks with flat white heads of tiny flowers
  L = [];
  for (let i = 0; i < 3; i++) {
    const a = r() * 6.28, d = r() * 0.1, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.5 + r() * 0.25, tx = (r() - 0.5) * 0.2, tz = (r() - 0.5) * 0.2;
    L.push(geoPaint(geoAt(new THREE.CylinderGeometry(0.006, 0.009, h, 4).translate(0, h / 2, 0), x, 0, z, tx, 0, tz), '#7d9a52', 0.1, r));
    const top = new THREE.Vector3(0, h, 0).applyEuler(new THREE.Euler(tx, 0, tz));
    for (let k = 0; k < 7; k++) { const b = k / 7 * 6.28, e = k ? 0.05 : 0; L.push(geoPaint(geoAt(new THREE.OctahedronGeometry(0.026, 0), x + top.x + Math.cos(b) * e, top.y + 0.01, z + top.z + Math.sin(b) * e, 0, 0, 0, 1, 0.5, 1), '#f7f5ec', 0.06, r)); }
    for (let k = 0; k < 2; k++) L.push(geoPaint(geoAt(new THREE.OctahedronGeometry(1, 0), x + top.x * 0.4, h * (0.3 + k * 0.2), z + top.z * 0.4, 0, r() * 6.28, 0.3, 0.08, 0.006, 0.05), '#6f9447', 0.15, r));
  }
  WILD_GEO.parsley = M(L);
  // nettles: upright stalks with pairs of pointed leaves, drooping green tassels at the top
  L = [];
  for (let i = 0; i < 5; i++) {
    const a = r() * 6.28, d = r() * 0.12, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.32 + r() * 0.22, tilt = (r() - 0.5) * 0.25;
    L.push(geoPaint(geoAt(new THREE.CylinderGeometry(0.006, 0.009, h, 4).translate(0, h / 2, 0), x, 0, z, tilt, 0, tilt), '#4a7533', 0.1, r));
    for (let k = 0; k < 3; k++) { const y = h * (0.35 + k * 0.22), yaw = r() * 6.28 + k * 1.57; for (const sd of [1, -1]) L.push(geoPaint(geoAt(new THREE.OctahedronGeometry(1, 0), x + Math.cos(yaw) * 0.045 * sd, y, z + Math.sin(yaw) * 0.045 * sd, 0.35 * sd, -yaw, 0, 0.055 - k * 0.01, 0.007, 0.024 - k * 0.004), '#3b6a2c', 0.2, r)); }
    L.push(geoPaint(geoAt(new THREE.ConeGeometry(0.018, 0.08, 4), x, h + 0.02, z, Math.PI, 0, 0), '#7f9550', 0.1, r));
  }
  WILD_GEO.nettle = M(L);
  // thistles: a spiky rosette, a stalk, a purple flower head on a green cup
  L = [];
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + r() * 0.3; L.push(geoPaint(geoAt(new THREE.ConeGeometry(0.03, 0.2, 3), Math.cos(a) * 0.09, 0.03, Math.sin(a) * 0.09, 0, -a, Math.PI / 2 - 0.35, 1, 1, 0.35), '#5f7f4a', 0.15, r)); }
  L.push(geoPaint(new THREE.CylinderGeometry(0.008, 0.011, 0.5, 4).translate(0, 0.25, 0), '#5f7f4a', 0.1, r));
  L.push(geoPaint(geoAt(new THREE.IcosahedronGeometry(0.035, 0), 0, 0.5, 0, 0, 0, 0, 1, 0.9, 1), '#6a8a4c', 0.1, r));
  L.push(geoPaint(geoAt(new THREE.ConeGeometry(0.04, 0.06, 6), 0, 0.555, 0, Math.PI, 0, 0), '#9b4fb0', 0.1, r));
  WILD_GEO.thistle = M(L);
  // an old broken bit of fence: three weathered posts (one leaning, one snapped), a rail hanging, a rail in the grass
  L = [];
  const old = '#8c8170';
  L.push(geoPaint(geoAt(new THREE.BoxGeometry(0.07, 0.72, 0.07).translate(0, 0.36, 0), -0.7, 0, 0, 0, 0, 0.05), old, 0.15, r));
  L.push(geoPaint(geoAt(new THREE.BoxGeometry(0.07, 0.62, 0.07).translate(0, 0.31, 0), 0.05, 0, 0, 0, 0, -0.35), '#7d7262', 0.15, r));
  L.push(geoPaint(geoAt(new THREE.BoxGeometry(0.07, 0.3, 0.07).translate(0, 0.15, 0), 0.75, 0, 0), old, 0.15, r));
  L.push(geoPaint(geoAt(new THREE.BoxGeometry(0.85, 0.05, 0.04), -0.33, 0.42, 0.02, 0, 0, -0.6), '#968a77', 0.15, r));
  L.push(geoPaint(geoAt(new THREE.BoxGeometry(0.8, 0.05, 0.04), 0.42, 0.03, 0.18, 0, 0.35, Math.PI / 2 - 0.02), '#867b69', 0.15, r));
  L.push(geoPaint(geoAt(new THREE.BoxGeometry(0.75, 0.05, 0.04), -0.3, 0.6, 0.03, 0, 0, 0.12), '#968a77', 0.15, r));
  WILD_GEO.fence = M(L);
  // a fallen log: bark, paler cut ends, moss on top, a stub of a branch
  L = [];
  const bark = geoPaint(new THREE.CylinderGeometry(0.13, 0.15, 1.15, 9, 1, true), '#6b4b32', 0.25, r);
  L.push(geoAt(bark, 0, 0.13, 0, 0, 0, Math.PI / 2));
  for (const sd of [1, -1]) L.push(geoPaint(geoAt(new THREE.CircleGeometry(sd > 0 ? 0.13 : 0.15, 9), sd * 0.575, 0.13, 0, 0, sd * Math.PI / 2, 0), '#c49a6a', 0.08, r));
  for (let i = 0; i < 5; i++) L.push(geoPaint(geoAt(new THREE.IcosahedronGeometry(1, 0), -0.4 + i * 0.2 + r() * 0.08, 0.25, (r() - 0.5) * 0.06, 0, r(), 0, 0.09, 0.04, 0.08), i % 2 ? '#5d8b3b' : '#6f9a45', 0.2, r));
  L.push(geoPaint(geoAt(new THREE.CylinderGeometry(0.025, 0.04, 0.3, 5), 0.2, 0.3, 0.06, 0.5, 0, 0.6), '#6b4b32', 0.2, r));
  WILD_GEO.log = M(L);
  // a rusty old wheelbarrow on its side: the tub, its wheel, the handles
  L = [];
  const tub = new THREE.CylinderGeometry(0.34, 0.22, 0.24, 4, 1, true).rotateY(Math.PI / 4);
  L.push(geoPaint(geoAt(tub, 0, 0.3, 0, 0, 0, 1.25, 1, 1, 0.75), '#8b4a2b', 0.35, r));
  L.push(geoPaint(geoAt(new THREE.BoxGeometry(0.34, 0.02, 0.24), -0.1, 0.3, 0, 0, 0, 1.25), '#6e3a22', 0.3, r));
  L.push(geoPaint(geoAt(new THREE.TorusGeometry(0.13, 0.03, 5, 12), 0.35, 0.16, 0.0, 0.3, 0, 0), '#3b3532', 0.15, r));
  for (const sd of [1, -1]) L.push(geoPaint(geoAt(new THREE.BoxGeometry(0.9, 0.035, 0.035), -0.18, 0.12 + sd * 0.02, sd * 0.17, 0, sd * 0.12, 0.08), '#6e5a44', 0.15, r));
  WILD_GEO.barrow = M(L);
  // a pile of old stones
  L = [];
  for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = i ? 0.12 + r() * 0.16 : 0, s2 = 0.09 + r() * 0.07; L.push(geoPaint(geoAt(new THREE.IcosahedronGeometry(1, 0), Math.cos(a) * d, s2 * 0.45 + (i ? 0 : 0.08), Math.sin(a) * d, r(), r(), r(), s2, s2 * 0.7, s2 * 0.85), i % 3 ? '#9d978a' : '#b3ab9b', 0.2, r)); }
  WILD_GEO.stones = M(L);
  return WILD_GEO;
}
const WILD_MAT = {};
function wildMat(wind) {                         // (flat-shaded, its own colours, swaying a little if it's a plant; dimmed at night)
  const k = wind ? 'w' : 's';
  if (!WILD_MAT[k]) { const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }); if (wind) addWind(m, 0.35); nightGrade(m); WILD_MAT[k] = m; }
  return WILD_MAT[k];
}
// where each field gone wild has its brambles, nettles, thistles and old things (decided once for each field, so they're
// the same each time: the field's own random numbers); `only`: just that field's
function wildSpots(F) {
  const r = rng(4409 + F.id * 97), nav = navGrid(), out = [];
  const edges = F.lines;                         // (clear of all its edges: the same whichever fields are yours, so nothing moves as you restore them)
  const clear = (x, z, m) => !edges.some(L => { for (let i = 1; i < L.pts.length; i++) { const a = L.pts[i - 1], b = L.pts[i]; if (segDist(x, z, [a[0], 0, a[1]], [b[0], 0, b[1]]) < m) return true; } return false; });
  const xs = F.lines.flatMap(L => L.pts.map(p => p[0])), zs = F.lines.flatMap(L => L.pts.map(p => p[1]));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
  const want = { thing: F.area > 110 ? 2 : 1, bramble: Math.round(F.area / 16), scrub: Math.round(F.area / 75), nettle: Math.round(F.area / 13), parsley: Math.round(F.area / 18), thistle: Math.round(F.area / 22) };
  const things = ['fence', 'log', 'barrow', 'stones'];
  for (const kind of ['thing', 'bramble', 'scrub', 'nettle', 'parsley', 'thistle']) {
    for (let k = 0, tries = 0; k < want[kind] && tries < 300; tries++) {
      const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0), m = kind === 'thing' ? 1.4 : kind === 'bramble' || kind === 'scrub' ? 1.0 : 0.6;
      if (fieldAt(x, z) !== F.id || !nav.freeAt(x, z) || !clear(x, z, m)) continue;
      if (V.trees.some(t => Math.hypot(t.pos[0] - x, t.pos[2] - z) < 1.1)) continue;
      const big = kind === 'thing' || kind === 'bramble' || kind === 'scrub';
      if (out.some(o => Math.hypot(o.x - x, o.z - z) < (kind === 'thing' || o.kind === 'thing' ? 1.5 : big || o.big ? 0.95 : 0.5))) continue;
      out.push({ kind: kind === 'thing' ? things[(F.id + k * 3) % 4] : kind, x, z, yaw: r() * 6.28, s: (kind === 'bramble' ? 1.15 : kind === 'nettle' || kind === 'thistle' ? 1.3 : kind === 'scrub' ? 0.7 : 1.05) * (0.85 + r() * 0.35), big });
      k++;
    }
  }
  return out;
}
function overgrowth(only = -1) {
  if (!GAME_MODE || !game.data || !FIELDS) return [];
  const n = game.data.land.length, tiles = new Map(), out = [];
  for (const F of FIELDS.fields) {
    if (only >= 0 ? F.id !== only : F.id < n) continue;
    for (const o of wildSpots(F)) {
      const key = Math.floor(o.x / 20) + ',' + Math.floor(o.z / 20); if (!tiles.has(key)) tiles.set(key, {});
      const L = tiles.get(key); (L[o.kind] = L[o.kind] || []).push(place(o.x, 0, o.z, o.yaw / DEG, o.s));
    }
  }
  for (const lists of tiles.values()) out.push(...overgrowthTile(lists));      // (in tiles of 20 m: only the ones in view drawn)
  return out;
}
function overgrowthTile(lists) {
  const G = wildGeos(), out = [];
  if (lists.scrub) {                             // (young wild bushes: the farm's bushes, smaller and scruffier)
    for (const m of meshesOf(parts.bush_b || parts.bush_a)) {
      const mat = addWind(m.material.clone(), 0.05); mat.userData.graded = false; nightGrade(mat);
      const k = new THREE.InstancedMesh(m.geometry, mat, lists.scrub.length), c = new THREE.Color();
      lists.scrub.forEach((mx, i) => { k.setMatrixAt(i, new THREE.Matrix4().multiplyMatrices(mx, m.matrixWorld)); k.setColorAt(i, c.setRGB(0.86 + (i % 3) * 0.05, 0.9, 0.66)); });
      k.castShadow = true; k.receiveShadow = true; k.computeBoundingSphere(); k.userData.wild = 'scrub'; k.userData.ownMat = true; k.matrixAutoUpdate = false; scene.add(k); out.push(k);
    }
    delete lists.scrub;
  }
  for (const kind in lists) {
    const plant = kind === 'bramble' || kind === 'nettle' || kind === 'thistle' || kind === 'parsley';
    const k = new THREE.InstancedMesh(G[kind], wildMat(plant), lists[kind].length);
    lists[kind].forEach((m, i) => k.setMatrixAt(i, m));
    k.castShadow = kind === 'bramble' || G[kind] && !plant; k.receiveShadow = true; k.computeBoundingSphere(); k.userData.wild = kind; k.userData.small = kind === 'nettle' || kind === 'thistle' || kind === 'parsley';
    k.matrixAutoUpdate = false; scene.add(k); out.push(k);
  }
  return out;
}
// a field restored: puffs of leaves and dust where its brambles and old things were, as all of it is cleared
function restoreMoment(f) {
  const F = FIELDS.fields[f]; if (!F) return;
  const spots = wildSpots(F).filter(o => o.big).slice(0, 16);
  spots.forEach((o, i) => puffAt(o.x, o.z, o.kind === 'bramble' || o.kind === 'scrub' ? '#6fa548' : o.kind === 'stones' ? '#d8cfbf' : '#c2a27a', 0.4, i * 0.06));
}
function puffAt(x, z, colour, h, delay = 0) {
  if (!PUFF_TEX) PUFF_TEX = fxTexture64(64, c => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(32, 32, 30, 0, Math.PI * 2); c.fill(); });
  const mat = new THREE.SpriteMaterial({ map: PUFF_TEX, color: colour, transparent: true, depthWrite: false, opacity: 0 }), R = rng(x * 131 + z * 71), bits = [];
  for (let i = 0; i < 11; i++) {
    const sp = new THREE.Sprite(mat), a = R() * Math.PI * 2;
    sp.position.set(x, h * (0.3 + 0.7 * R()), z); sp.scale.setScalar(0.01);
    bits.push({ sp, v: new THREE.Vector3(Math.cos(a) * (0.5 + R()), 0.4 + R() * 0.8, Math.sin(a) * (0.5 + R())), s: 0.42 * (0.7 + R() * 0.6) });
    scene.add(sp);
  }
  const g = new THREE.Group(); scene.add(g);
  CLEARING.push({ g, base: new THREE.Vector3(1, 1, 1), t: -delay, bits, mat });
}
// each frame: a bought field's long grass shrinking away as it's cut
function tickLand(dt) {
  const M = LAND.mow; if (!M) return;
  M.t = Math.min(1, M.t + dt / 0.8); const k = 1 - M.t * M.t;
  for (const m of M.meshes) { m.scale.set(1, Math.max(0.001, k), 1); m.updateMatrix(); m.updateMatrixWorld(true); }
  if (M.t >= 1) { for (const m of M.meshes) m.removeFromParent(); LAND.mow = null; }
  wake(100);
}
// ---- coops where you like (release 1 step 5b; Audrey, 25 Oct: "people will have choice to put their coops where they
// want so no predefined places", "Drag anywhere, clears the way"). Each coop stands where the player put it on their own
// land, facing one of four ways (game.js: x, z, deg). Tap a coop by day: its card, "Move this coop"; then drag it about
// (or tap where it should go), turn it, and put it there. Anywhere on your own land: never on a lane, in the water or the
// wild meadow, over the farmhouse or anything else, or too near another coop, and its gate open to the farm. Trees,
// bushes and rocks where it goes are cleared (shrinking away in a puff), for good: the save lists them. Its birds come
// along in their pen; the walking grid, its lantern's pool of light at night and the grass round it all follow.
const FOOT = { x0: -1.74, z0: -1.67, x1: 1.74, z1: 1.67 };   // a coop and its pen, in its own place (its middle; its gate towards +z)
const APRON = { x0: -0.3, z0: 1.67, x1: 0.66, z1: 2.45 };    // the ground just outside its gate: kept open, to come and go
// (release 4: a coop's pen by its look, bigger with each: the Snug one is FOOT and APRON; c: a coop in the save, or
// { breed, tier } for one to come)
const FOOTS = {}, APRONS = {};
function penTierOf(c) { const t = c && hasLooks(baseBreed(c.breed)) ? Math.max(0, Math.min(4, c.tier || 0)) : 2; return (t !== 2 || (c && c.breed === 'pea')) && pensOf(baseBreed(c.breed))[t] ? t : 2; }      // (the peafowl's Snug yard its own size: bigger)
const penKey = c => { const t = penTierOf(c); return t === 2 ? 2 : baseBreed(c.breed) + t; };
// (with the Glutton's apple tree's corner beside the pen, on its side)
function footOf(c) {
  const F = footBase(c), side = c && c.ap && c.ap.side;
  if (side !== 'l' && side !== 'r') return F;
  const key = penKey(c) + side;
  return FOOTS[key] || (FOOTS[key] = side === 'l' ? { ...F, x0: F.x0 - APPLE_STRIP } : { ...F, x1: F.x1 + APPLE_STRIP });
}
function footBase(c) {
  const t = penTierOf(c); if (t === 2) return FOOT;
  const P = pensOf(baseBreed(c.breed))[t], key = penKey(c);
  return FOOTS[key] || (FOOTS[key] = { x0: P.min[0] - 0.065 + COOP_SHIFT.x, z0: P.min[1] - 0.07 + COOP_SHIFT.z, x1: P.max[0] + 0.065 + COOP_SHIFT.x, z1: P.max[1] + 0.07 + COOP_SHIFT.z });
}
function apronOf(c) {
  const t = penTierOf(c); if (t === 2) return APRON;
  const F = footBase(c), g = pensOf(baseBreed(c.breed))[t].gate + COOP_SHIFT.x, key = penKey(c);
  return APRONS[key] || (APRONS[key] = { x0: g - 0.58, z0: F.z1, x1: g + 0.38, z1: F.z1 + 0.78 });
}
const spotOf = c => ({ x: c.x, z: c.z, deg: c.deg });
function inSpot(sp, x, z) { const a = sp.deg * DEG, c = Math.cos(a), s = Math.sin(a), dx = x - sp.x, dz = z - sp.z; return [dx * c - dz * s, dx * s + dz * c]; }
const rectGap = (R, lx, lz) => Math.hypot(Math.max(R.x0 - lx, 0, lx - R.x1), Math.max(R.z0 - lz, 0, lz - R.z1));
function segDist(px, pz, a, b) { const ax = a[0], az = a[2], dx = b[0] - ax, dz = b[2] - az, L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / L)); return Math.hypot(px - ax - dx * t, pz - az - dz * t); }
const nearLines = (lines, px, pz, r) => lines.some(l => { for (let i = 1; i < l.length; i++) if (segDist(px, pz, l[i - 1], l[i]) < r) return true; return false; });
function inPondAt(x, z, m) { const P = V.pond, ux = P.axisU[0], uz = P.axisU[2], vx = P.axisV[0], vz = P.axisV[2], lu = Math.hypot(ux, uz), lv = Math.hypot(vx, vz), dx = x - P.center[0], dz = z - P.center[2]; return ((dx * ux + dz * uz) / lu / (lu + m)) ** 2 + ((dx * vx + dz * vz) / lv / (lv + m)) ** 2 <= 1; }
// whether (x, z) is under one of the farm's coops (where the save has them), or within m of one
function underCoop(x, z, m = 0) {
  if (!GAME_MODE || !game.data) return false;
  for (const c of game.data.coops) { const [lx, lz] = inSpot(c, x, z); if (rectGap(footOf(c), lx, lz) <= m) return true; }
  if (MOVE.plot && MOVE.at) { const [lx, lz] = inSpot(MOVE.at, x, z); if (rectGap(footOf(MOVE.plot.gc), lx, lz) <= m) return true; }     // (and where one's being moved to)
  return underDecor(x, z, m);                               // (and the decorations: no grass, flowers or pebbles through them)
}
// what a coop can't stand on: the buildings and props (a little round them), the way out of the farmhouse's front door,
// the den, the kennel
let BLOCKERS = null;
function blockers() {
  if (BLOCKERS) return BLOCKERS;
  const out = [];
  for (const p of V.props) {
    if (p.model === 'bridge' || p.model === 'dock') continue;                // (on the lanes and the water anyway)
    const box = p.model === 'wheat_field' ? new THREE.Box3(new THREE.Vector3(-2.2, 0, -1.2), new THREE.Vector3(2.2, 1, 1.2)) : parts[p.model] ? new THREE.Box3().setFromObject(parts[p.model]) : null;
    if (!box) continue;
    const pad = 0.15 / (p.s || 1);
    out.push({ p, inv: place(p.pos[0], 0, p.pos[2], p.deg, p.s || 1).invert(), x0: box.min.x - pad, x1: box.max.x + pad, z0: box.min.z - pad, z1: box.max.z + pad });
  }
  const fh = V.props.find(p => p.model === 'farmhouse');
  if (fh) { const h = fh.deg * DEG; out.push({ c: [fh.pos[0] + Math.sin(h) * 2.4, fh.pos[2] + Math.cos(h) * 2.4], r: 1.2 }); }
  out.push({ c: [FOX_DEN[0], FOX_DEN[1]], r: 1.6 });
  if (GAME_MODE) {      // (the kitchen garden's and the wheat fields' fixed places: nothing else stands there, whether they're open yet or not)
    const G = FIXED.garden; out.push({ fixed: 'garden', inv: place(G.x, 0, G.z, G.deg, 1).invert(), x0: GARDEN_FOOT[0], x1: GARDEN_FOOT[2], z0: GARDEN_FOOT[1], z1: GARDEN_FOOT[3] });
    for (const k of ['wheat', 'wheat2']) { const W = FIXED[k]; out.push({ fixed: k, inv: place(W.x, 0, W.z, W.deg, 1).invert(), x0: -2.35, x1: 2.35, z0: -1.35, z1: 1.35 }); }
  }
  if (HAS_DOG) out.push({ c: [KENNEL_AT[0], KENNEL_AT[1]], r: 1.4 });
  return (BLOCKERS = out);
}
// a coop at sp ({ x, z, deg }; self: the coop itself, in the save): whether it can stand there and if not why, and the
// trees, bushes and rocks to clear
function coopSpot(sp, self, quick = false) {      // (quick: only whether it's fine, stopping at the first thing wrong)
  const a = sp.deg * DEG, c = Math.cos(a), s = Math.sin(a), B = blockers(), v = new THREE.Vector3();
  const others = GAME_MODE ? game.data.coops.filter(o => o !== self && !(self && self.id && o.id === self.id)) : [], F = footOf(self), A = apronOf(self);
  let land = false, lane = false, room = false, near = false;
  // (off the fields: right up to a lane's edge is fine (the fields stop a little short of it), and the way out of the gate
  // can open onto a lane; never on a lane itself, in the water, or off the farm)
  const check = (R, m, gate) => {
    for (let lz = R.z0 - m; lz < R.z1 + m + 0.124; lz += 0.25) for (let lx = R.x0 - m; lx < R.x1 + m + 0.124; lx += 0.25) {
      const px = Math.min(lx, R.x1 + m), pz = Math.min(lz, R.z1 + m), x = sp.x + px * c + pz * s, z = sp.z - px * s + pz * c, f = fieldAt(x, z);
      if (f < 0) {
        if (nearLines(V.paths, x, z, gate ? V.pathHalf + 0.5 : V.pathHalf + 0.02)) { if (!gate) lane = true; }
        else if (nearLines(V.paths, x, z, V.pathHalf + 0.4)) { /* its verge */ }
        else if (nearLines(V.streams, x, z, V.streamHalf + 0.7) || inPondAt(x, z, 0.6)) lane = true; else land = true;
      } else if (!owned(f)) land = true;
      if (!room) for (const b of B) {
        if (b.r) { if (Math.hypot(x - b.c[0], z - b.c[1]) < b.r) { room = true; break; } continue; }
        v.set(x, 0, z).applyMatrix4(b.inv); if (v.x > b.x0 && v.x < b.x1 && v.z > b.z0 && v.z < b.z1) { room = true; break; }
      }
      if (!near) for (const o of others) { const [ox, oz] = inSpot(o, x, z); if (rectGap(footOf(o), ox, oz) < 0.35 || rectGap(apronOf(o), ox, oz) < 0.2) { near = true; break; } }
      if (quick && (lane || land || room || near)) return;
    }
  };
  check(F, 0, false); if (quick && (lane || land || room || near)) return { ok: false, why: 'move_room', clear: [] };
  check(A, 0, true); if (quick && (lane || land || room || near)) return { ok: false, why: 'move_room', clear: [] };
  if (quick) return { ok: true, why: null, clear: [] };
  const clear = [], hits = (o, r) => { const [lx, lz] = inSpot(sp, o.pos[0], o.pos[2]); return rectGap(F, lx, lz) < r || rectGap(A, lx, lz) < r * 0.7; };
  for (const t of V.trees) if (hits(t, 0.75 * (t.r || 1.3))) clear.push(t);
  for (const b of V.bushes) if (hits(b, 0.46 * (b.s || 1) + 0.05)) clear.push(b);
  for (const k of V.rocks) if (hits(k, 0.2 * (k.s || 1) + 0.05)) clear.push(k);
  const why = lane ? 'move_lane' : land ? 'move_land' : near ? 'move_coop' : room ? 'move_room' : null;
  return { ok: !why, why, clear };
}
// the farm opening: every coop where it can stand (a save from before, or a spot that's no good any more: the nearest
// good one to home), what's under them cleared, and the trees, bushes and rocks cleared for good taken away
function settleCoops() {
  let changed = false;
  // (13 Nov 2026, Audrey: "the 1st coop needs to be put in a place where the deluxe would fit from the start": a first coop
  // still where farms used to begin, too narrow for its Deluxe garden, goes to today's start two metres along, if that's free)
  const c0 = game.data.coops[0];
  if (c0 && c0.x === -28 && c0.z === -13.75 && c0.deg === 90 && (c0.tier || 0) < 4 && !coopSpot(spotOf(c0), { ...c0, tier: 4 }).ok) {
    const there = { ...c0, ...HOME_COOP, tier: 4 };
    if (coopSpot(HOME_COOP, there).ok && roomToGrow(HOME_COOP, c0.breed, c0.id, 4)) { Object.assign(c0, HOME_COOP); changed = true; }
  }
  for (const c of game.data.coops) {
    if (coopSpot(c, c).ok) continue;
    if (c.ap && c.ap.side && coopSpot(c, { ...c, ap: { ...c.ap, side: null } }).ok) { game.appleOff(c.id); continue; }      // (its apple tree's corner no good: the tree goes, planted again where there's room; the coop stays)
    const f = freeSpot(c); if (f) { Object.assign(c, f); changed = true; }
  }
  const gone = new Set(game.data.cleared);
  for (const c of game.data.coops) for (const o of coopSpot(c, c).clear) if (!gone.has(o.id)) { gone.add(o.id); game.data.cleared.push(o.id); changed = true; }
  V.trees = V.trees.filter(o => !gone.has(o.id)); V.bushes = V.bushes.filter(o => !gone.has(o.id)); V.rocks = V.rocks.filter(o => !gone.has(o.id));
  if (changed) game.save();
}
function freeSpot(self) {
  const h = HOME_COOP;
  for (let r = 0; r < 34; r += 0.5) for (let k = 0, n = Math.max(1, Math.round(r * 8)); k < n; k++) {
    const a = k / n * Math.PI * 2, x = Math.round((h.x + Math.cos(a) * r) * 4) / 4, z = Math.round((h.z + Math.sin(a) * r) * 4) / 4;
    if (!owned(fieldAt(x, z))) continue;
    for (const deg of [self.deg, 90, 0, 180, 270]) if (coopSpot({ x, z, deg }, self).ok) return { x, z, deg };
  }
  return null;
}
// the village's plots had no grass of their own: in the game there are none, so the grass grows there like round it (as
// thick as round each, in patches)
function fillPlotGaps() {
  V.plots.forEach((p, pi) => {
    const a = p.deg * DEG, c = Math.cos(a), s = Math.sin(a), W = (lx, lz) => [p.pos[0] + lx * c + lz * s, p.pos[2] - lx * s + lz * c];
    const ringAt = (lx, lz) => { const m = Math.max(Math.abs(lx - 0.25), Math.abs(lz - 0.25)); return m > 2.6 && m < 4.2; };
    const ring = V.tufts.filter(t => { const dx = t[0] - p.pos[0], dz = t[2] - p.pos[2]; return ringAt(dx * c - dz * s, dx * s + dz * c); });
    let area = 0;
    for (let lz = -3.95; lz < 4.45; lz += 0.25) for (let lx = -3.95; lx < 4.45; lx += 0.25) if (ringAt(lx, lz)) { const [x, z] = W(lx, lz); if (fieldAt(x, z) >= 0) area += 0.0625; }
    if (ring.length < 4 || area < 2) return;
    const per = ring.length / area * 0.25, r = rng(500 + pi);                 // (tufts in each half-metre square)
    for (let lz = -2.25; lz < 2.7; lz += 0.5) for (let lx = -2.25; lx < 2.7; lx += 0.5) {
      const patch = 0.35 + 1.3 * (0.5 + 0.5 * Math.sin(lx * 1.3 + pi) * Math.cos(lz * 1.1 - pi * 0.7));
      for (let n = Math.floor(per * patch + r()); n > 0; n--) {
        const [x, z] = W(lx + r() * 0.5, lz + r() * 0.5), t = ring[Math.floor(r() * ring.length)];
        if (fieldAt(x, z) >= 0) V.tufts.push([x, 0, z, t[3], r() * 6.283, t[5]]);
      }
    }
  });
}
// ---- moving one
const MOVE = { plot: null, from: null, at: null, spot: null, ghost: null, foot: null, drag: null, moved: false, nav: false, grassAt: 0, grass: false, grow: 0 };
const FOOT_OK = '#7be070', FOOT_NO = '#ff6a55', FOOT_SMALL = '#ffc14d';      // (small: it fits, but not its bigger looks later)
// (11 Nov 2026, Audrey, "Not just now: try again in a moment." on her screen: "I should always be able to move a coop
// please". Only what's going on at this very coop holds it up now: its grown chicks' farewell, the farmer in its pen or on
// his way to it, Rusty at it. The farmer busy anywhere else, his goodnight round, fishing, Rusty at another coop: no matter.
// And held up, it isn't refused: the move starts by itself the moment the coop is free (MOVE_WAIT, tickMove))
function moveBusy(p) {
  const mine = t => t && t.name === 'pen' && t.job && t.job.plot === p;
  return !!(p.fw || p.farmer || inside.open || (farmLife && ((farmLife.pen && farmLife.pen.plot === p) || mine(farmLife.task) || mine(farmLife.pending))) || (nightVisit && nightVisit.active() && nightVisit.target === p));
}
let MOVE_WAIT = null;
const nightAt = p => DAY.hour >= 21.8 || DAY.hour < 6.3 || (p.birds.length > 0 && p.birds.every(b => b.asleep));      // (no cuddles there now: the farmer in bed, or every bird of the coop asleep)
function coopCard(p) {
  holdBird(null); henOff();
  gameUI.coopCard(p.gc, () => startMove(p), { onUpgrade: () => tryUpgrade(p), onDress: id => dressCoop(p, id), onTheme: (t, buy) => themeCoop(p, t, buy), themeWhy: () => themeWhy, pay: store && store.on ? { on: true, price: k => store.price(k), all: t => store.priceAll(t), onPay: t => themeCoop(p, t, 'pay'), onAll: t => payAll(t), onRestore: () => payRestore() } : null, onCuddleAll: nightAt(p) ? null : () => cuddleAll(p.gc.id), asleep: nightAt(p), onInside: anyAsleep(p) ? () => { gameUI.close(); openInside(p); } : null });
}
// ---- a seasonal dress (release 4: the Christmas dress) put on a coop, or taken off (id null): at once, its card closed
// a themed building from a coop's card: bought (in its season: worn at once), moved into, or left for the coop's own look
let themeWhy = '';
function themeCoop(p, t, buy) {
  if (!p || !p.gc || MOVE.plot) return false;
  const gc = game.coop(p.gc.id); if (!gc) return false;
  const base = baseBreed(gc.breed), name = t ? game.themeName(t, base) : '';
  let clear = [], flip = null, off = false; themeWhy = '';
  if (t && !gc.theme && gc.tier < 4) {               // (it comes with the Deluxe garden: room for it here, as for an upgrade)
    if (p.farmer || DMOVE.id || (inside.open && inside.plot === p)) { hint(game.t('up_busy', { farmer: farmerName() })); return false; }
    if (buy === true && game.data.coins < ((game.themesFor(gc).find(x => x.id === t) || {}).price || 0)) { hint(game.t('dec_broke')); return false; }
    const room = () => {
      let S = coopSpot(spotOf(gc), { ...gc, tier: 4 }), fl = null, of = false;
      if (!S.ok && gc.ap && gc.ap.side) {
        const other = gc.ap.side === 'l' ? 'r' : 'l', S1 = coopSpot(spotOf(gc), { ...gc, tier: 4, ap: { ...gc.ap, side: other } });
        if (S1.ok) { S = S1; fl = other; }
        else { const S2 = coopSpot(spotOf(gc), { ...gc, tier: 4, ap: { ...gc.ap, side: null } }); if (S2.ok) { S = S2; of = true; } }
      }
      return { S, fl, of };
    };
    let R = room();
    if (!R.S.ok) { const hopped = hopDecorsFor(gc, 4, () => room().S.ok); if (hopped.length) { R = room(); hintNext(game.t('dec_hop', { name: hopped.map(id => game.decorName(id)).join(', ') })); } }      // (24 Nov 2026: a decoration in its way hops aside)
    const S = R.S; flip = R.fl; off = R.of;
    if (!S.ok) { themeWhy = 'room'; hint(game.t('theme_room')); return false; }      // (15 Nov 2026: its card then offers "Move this coop" there and then)
    clear = S.clear;
  }
  const ids = clear.map(o => o.id);
  let r;
  if (buy === 'pay') {                               // (for money: Apple's sheet, then, once Apple's record has it, moved in as if just bought; the room was looked at first, so nothing is paid for a building that can't go up here)
    if (!store || store.busy || game.themeOwned(t, base)) return false;
    hint(game.t('pay_busy'));
    store.buy(productOf(t + '_' + base)).then(st => { payEnd();
      if (st === 'bought') { if (themeCoop(p, t, false)) hint(game.t('pay_done', { name })); else { gameUI.close(); hint(game.t('pay_done', { name })); } }
      else if (st === 'pending') hint(game.t('pay_wait'));
      else if (st === 'failed') hint(game.t('pay_fail'));
    });
    return true;
  }
  if (buy) { r = game.buyTheme(gc.id, t, undefined, ids); if (!r) return false; if (r.broke) { hint(game.t('dec_broke')); return false; } }
  else if (!game.wearTheme(gc.id, t, ids)) return false;
  if (flip) game.plantApple(gc.id, flip);
  if (off) { game.appleOff(gc.id); p.appleTried = 0; hintNext(game.t('apple_wait')); }
  if (ids.length) { const set = new Set(ids); V.trees = V.trees.filter(o => !set.has(o.id)); V.bushes = V.bushes.filter(o => !set.has(o.id)); V.rocks = V.rocks.filter(o => !set.has(o.id)); for (const o of clear) clearAway(o); }
  gameUI.close(); retier(p);
  if (buy) { hint(game.t('theme_bought', { name, c: r.price.toLocaleString(game.locale()) })); gameUI.refresh(); gameUI.bumpCoins(); }
  else hint(t ? game.t('theme_done', { coop: game.coopName(gc), name }) : game.t('theme_gone', { coop: game.coopName(gc) }));
  return true;
}
// the nine together, and Apple's "Restore purchases" (store.js): from a coop's card
function payAll(t) {
  if (!store || store.busy) return;
  hint(game.t('pay_busy'));
  store.buy(setOf(t)).then(st => { payEnd(); if (st === 'bought') { gameUI.close(); hint(game.t('pay_all_done')); } else if (st === 'pending') hint(game.t('pay_wait')); else if (st === 'failed') hint(game.t('pay_fail')); });
}
function payRestore() {
  if (!store || store.busy) return;
  hint(game.t('pay_busy'));
  store.restore().then(n => { gameUI.close(); hint(game.t(n > 0 ? 'pay_back' : n === 0 ? 'pay_none' : 'pay_fail')); });
}
function dressCoop(p, id) {
  if (!p || !p.gc || MOVE.plot || !game.dressCoop(p.gc.id, id)) return false;
  gameUI.close(); retier(p);
  hint(id ? game.t('dress_done', { coop: game.coopName(p.gc), name: game.dressName(id) }) : game.t('dress_gone', { coop: game.coopName(p.gc) }));
  return true;
}
function buyDress(id) {
  const r = game.buyDress(id); if (!r) return false;
  gameUI.refresh(); gameUI.bumpCoins(); gameUI.close();
  hint(game.t('dress_bought', { name: game.dressName(id), xp: r.xp }));
  return true;
}
// ---- a coop's next look (release 4: Rustic, Mended, Snug, Cosy, Deluxe; game.js coopNext, upgradeCoop): its bigger pen
// where it stands, if there's room (else: move it first); what's in the way cleared (in a puff, for good), the price paid;
// then the coop in its new look there and then, its birds in their bigger pen
// (24 Nov 2026, the test players: a decoration put down where a coop's next look will grow kept it from growing: "move the
// coop first"; Audrey: "Decoration hops aside (Recommended)": as a bush does, it hops in sight to the nearest free spot
// (clear of every coop's room to grow, the way to every gate kept open), and the coop grows there and then)
function decorsInWay(gc, tier) {
  const sp = spotOf(gc), a = sp.deg * DEG, c = Math.cos(a), s = Math.sin(a), self = { ...gc, tier }, v = new THREE.Vector3(), mine = new Map(), hit = new Set();
  for (const id in DEC.items) { const it = DEC.items[id]; if (it && it.prop && DECOR[id] && !DECOR[id].pond && game.decorOwned(id)) mine.set(it.prop, id); }
  const B = blockers().filter(b => b.p && mine.has(b.p)); if (!B.length) return [];
  for (const R of [footOf(self), apronOf(self)]) for (let lz = R.z0; lz < R.z1 + 0.124; lz += 0.25) for (let lx = R.x0; lx < R.x1 + 0.124; lx += 0.25) {
    const px = Math.min(lx, R.x1), pz = Math.min(lz, R.z1), x = sp.x + px * c + pz * s, z = sp.z - px * s + pz * c;
    for (const b of B) { v.set(x, 0, z).applyMatrix4(b.inv); if (v.x > b.x0 && v.x < b.x1 && v.z > b.z0 && v.z < b.z1) hit.add(mine.get(b.p)); }
  }
  return [...hit];
}
// fits(): whether the coop's bigger look has its room, with what's in the way as it stands. The decorations in its way go
// only if then it would; each to a spot found with the coop already at its bigger look; none found: nothing moves
function hopDecorsFor(gc, tier, fits) {
  const ids = decorsInWay(gc, tier); if (!ids.length) return [];
  const props = new Set(ids.map(id => DEC.items[id].prop));
  BLOCKERS = blockers().filter(b => !props.has(b.p)); const could = fits(); BLOCKERS = null;
  if (!could) return [];
  const t0 = gc.tier, done = []; gc.tier = tier;
  for (const id of ids) {
    const it = DEC.items[id], from = [it.prop.pos[0], it.prop.pos[2]], deg = it.prop.deg || 45;
    const to = decorFreeNear(id, from[0], from[1], 40, true, [deg], true);
    if (!to) { for (const d of done) setDecorAt(d.it, d.from[0], d.from[1], d.deg); gc.tier = t0; return []; }
    setDecorAt(it, to.x, to.z, deg); done.push({ id, it, from, to: [to.x, to.z], deg });
  }
  gc.tier = t0;
  for (const d of done) {
    const S = decorSpot(d.id, d.to[0], d.to[1], d.deg), ids2 = new Set(S.clear.map(o => o.id));
    game.moveDecor(d.id, { x: d.to[0], z: d.to[1] }, [...ids2]);
    V.trees = V.trees.filter(o => !ids2.has(o.id)); V.bushes = V.bushes.filter(o => !ids2.has(o.id)); V.rocks = V.rocks.filter(o => !ids2.has(o.id));
    for (const o of S.clear) clearAway(o);
    DHOPS.push({ it: d.it, from: d.from, to: d.to, deg: d.deg, t: -0.35 - 0.25 * DHOPS.length });
  }
  BLOCKERS = null; decorSpots = null; rebuildNav(); buildNature(); buildGrass(); hidePebbles();
  for (const d of done) clearDecorWalkers(d.it);
  syncDecor(); renderer.shadowMap.needsUpdate = true; wake(1500);
  return done.map(d => d.id);
}
// a decoration hopping to its new spot (its place already the new one; only the picture travels)
const DHOPS = [];
function tickDecHops(dt) {
  if (!DHOPS.length) return;
  for (let i = DHOPS.length - 1; i >= 0; i--) {
    const H = DHOPS[i]; H.t += dt; if (H.t < 0) { H.it.group.matrix.copy(place(H.from[0], 0, H.from[1], H.deg, 1)); H.it.group.matrixWorldNeedsUpdate = true; continue; }
    const far = Math.hypot(H.to[0] - H.from[0], H.to[1] - H.from[1]), T = 0.7 + Math.min(0.8, far * 0.06), k = Math.min(1, H.t / T), e = k * k * (3 - 2 * k), up = Math.sin(Math.PI * k) * (0.5 + Math.min(1.2, far * 0.1));
    H.it.group.matrix.copy(place(H.from[0] + (H.to[0] - H.from[0]) * e, up, H.from[1] + (H.to[1] - H.from[1]) * e, H.deg, 1)); H.it.group.matrixWorldNeedsUpdate = true;
    if (k >= 1) { H.it.group.matrix.copy(H.it.d.m); DHOPS.splice(i, 1); bitsAt(new THREE.Vector3(H.to[0], 0.1, H.to[1]), 8, '#cdbb8e', { speed: 0.9, up: 1.0, life: 0.7, size: 0.06 }); renderer.shadowMap.needsUpdate = true; }
  }
  wake(200);
}
function tryUpgrade(p) {
  const gc = p && p.gc && game.coop(p.gc.id), n = gc && game.coopNext(gc);
  if (!n) return 'top';
  if (p.farmer || MOVE.plot || DMOVE.id || (inside.open && inside.plot === p)) { hint(game.t('up_busy', { farmer: farmerName() })); return 'busy'; }
  if (game.data.coins < n.price) return 'coins';
  const room = () => {
    let S = coopSpot(spotOf(gc), { ...gc, tier: n.tier }), off = false, flip = null;
    if (!S.ok && gc.ap && gc.ap.side) {      // (no room for its bigger pen with the apple tree's corner: the tree goes to the other side if there's room there (11 Nov 2026: "Always keep it"); only with no room on either side does it wait)
      const other = gc.ap.side === 'l' ? 'r' : 'l', S1 = coopSpot(spotOf(gc), { ...gc, tier: n.tier, ap: { ...gc.ap, side: other } });
      if (S1.ok) { S = S1; flip = other; }
      else { const S2 = coopSpot(spotOf(gc), { ...gc, tier: n.tier, ap: { ...gc.ap, side: null } }); if (S2.ok) { S = S2; off = true; } }
    }      // (no room for its bigger pen with the apple tree's corner: the tree moves, the coop grows)
    return { S, off, flip };
  };
  let { S, off, flip } = room(), hopped = [];
  if (!S.ok) { hopped = hopDecorsFor(gc, n.tier, () => room().S.ok); if (hopped.length) ({ S, off, flip } = room()); }      // (a decoration in its way: it hops aside)
  if (!S.ok) return 'room';
  const res = game.upgradeCoop(gc.id, S.clear.map(o => o.id));
  if (res !== 'ok') return res;
  if (flip) game.plantApple(gc.id, flip);
  if (off) { game.appleOff(gc.id); p.appleTried = 0; hintNext(game.t('apple_wait')); }
  const ids = new Set(S.clear.map(o => o.id));
  V.trees = V.trees.filter(o => !ids.has(o.id)); V.bushes = V.bushes.filter(o => !ids.has(o.id)); V.rocks = V.rocks.filter(o => !ids.has(o.id));
  for (const o of S.clear) clearAway(o);
  gameUI.close(); gameUI.refresh(); gameUI.bumpCoins();
  upgradeShow(p, n);                                        // (the view to it, the dust, its new look springing up, then its card)
  if (hopped.length) hintNext(game.t('dec_hop', { name: hopped.map(id => game.decorName(id)).join(', ') }));
  return 'ok';
}
// ---- a coop's new look, shown (24 Nov 2026, Audrey: "When you upgrade a coop, get a little animation for the update and
// some explanation about the toys (if any) and how the chicken will interact with them. With a camera focus on the coop"):
// after her tap on its button the view goes over to the coop; it shakes a little as dust puffs up round it; out of the dust
// it springs up in its new look (low and wide, a touch too tall, settling), stars and hearts over it, the word with its XP;
// then its card: the new look's picture and what it brings, and each new play thing with how the birds play with it, and
// "Watch them play" (by day, a bird free to: she goes to the newest one there and then). Paid for and saved at the tap.
const TOY_KINDS = ['swing', 'dust', 'cabbage', 'ladder', 'xylo'];
function toysOf(p) {
  if (game.isDuck(p.gc.breed)) return (COOPS.balls || {})[coopLook(p).house] ? ['ball'] : [];      // (the call ducks: their beach ball)
  const P = penOf(p).play; return P ? TOY_KINDS.filter(k => P[k]) : [];
}
function coopGhost(p) {
  const g = new THREE.Group();
  for (const [name, M] of coopParts(p)) for (const m of meshesOf(parts[name])) { const k = new THREE.Mesh(m.geometry, m.material); k.matrixAutoUpdate = false; k.matrix.copy(M).multiply(m.matrixWorld); k.castShadow = true; k.receiveShadow = true; g.add(k); }
  p.frame.add(g); return g;
}
function upgradeShow(p, n) {
  if (UPG.p) upgradeDone(true);
  Object.assign(UPG, { p, t: 0, swapped: false, cheered: false, puffIn: 0, n, before: toysOf(p), cardIn: -1 });
  UPG.ghost = coopGhost(p); batchCoops();
  const B = penOf(p).pen, c = p.frame.localToWorld(new THREE.Vector3(B ? (B.min[0] + B.max[0]) / 2 : 0, 0, B ? (B.min[2] + B.max[2]) / 2 : 0.4));
  focusOn(c.x, c.z, sideways() ? 2.9 : 3.7);
  renderer.shadowMap.needsUpdate = true; wake(3000);
}
// a puff of dust somewhere round the coop (its house and its pen's fence), rising and spreading
function upPuff(p, big) {
  if (!PUFF_TEX) PUFF_TEX = fxTexture64(64, c => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(32, 32, 30, 0, Math.PI * 2); c.fill(); });
  if (!UPG.mat) UPG.mat = new THREE.SpriteMaterial({ map: PUFF_TEX, color: '#e9dfc8', transparent: true, depthWrite: false });
  const B = penOf(p).pen || { min: [-1.2, 0, -0.8], max: [1.2, 0, 1.6] }, r = Math.random, sp = new THREE.Sprite(UPG.mat.clone());
  const onFence = r() < 0.55, x = onFence ? (r() < 0.5 ? B.min[0] : B.max[0]) : (r() - 0.5) * 1.3, z = onFence ? B.min[2] + r() * (B.max[2] - B.min[2]) : (r() - 0.3) * 1.1;
  const at = p.frame.localToWorld(new THREE.Vector3(onFence && r() < 0.5 ? B.min[0] + r() * (B.max[0] - B.min[0]) : x, 0.1 + r() * 0.5, onFence && r() < 0.5 ? B.max[2] : z));
  sp.position.copy(at); sp.scale.setScalar(0.01); sp.renderOrder = 5; scene.add(sp);
  const a = r() * Math.PI * 2;
  UPG.puffs.push({ sp, v: new THREE.Vector3(Math.cos(a) * (0.3 + r() * 0.5), 0.35 + r() * 0.6, Math.sin(a) * (0.3 + r() * 0.5)), s: (0.35 + r() * 0.35) * big, t: 0, life: 0.9 + r() * 0.5 });
}
function tickUpgrade(dt) {
  for (let i = UPG.puffs.length - 1; i >= 0; i--) {
    const P = UPG.puffs[i]; P.t += dt; const u = Math.min(1, P.t / P.life);
    P.sp.position.addScaledVector(P.v, dt); P.v.multiplyScalar(1 - dt * 1.8); P.sp.scale.setScalar(P.s * (0.35 + u));
    P.sp.material.opacity = 0.85 * (1 - u) * Math.min(1, P.t / 0.08);
    if (u >= 1) { P.sp.removeFromParent(); P.sp.material.dispose(); UPG.puffs.splice(i, 1); }
  }
  if (UPG.cardIn >= 0 && (UPG.cardIn -= dt) < 0 && UPG.card) {      // (another card open: a new level's, say: it waits for it, a little while)
    const c = UPG.card;
    if ((gameUI.isOpen || MOVE.plot || DMOVE.id) && (c.wait = (c.wait || 0) + 0.5) < 45) UPG.cardIn = 0.5;
    else { UPG.card = null; upgradedCard(c.p, c.fresh); }
  }
  const p = UPG.p; if (!p) { if (UPG.puffs.length) wake(200); return; }
  UPG.t += dt; renderer.shadowMap.needsUpdate = true; wake(300);
  const SHAKE = 0.6, SWAP = 1.15, END = 1.95, G = UPG.ghost;
  if (!UPG.swapped) {
    if (UPG.t > SHAKE) {                                    // (a little shake, the dust rising round it)
      const k = Math.min(1, (UPG.t - SHAKE) / (SWAP - SHAKE));
      G.position.set(Math.sin(UPG.t * 47) * 0.022 * k, Math.abs(Math.sin(UPG.t * 31)) * 0.02 * k, Math.cos(UPG.t * 41) * 0.018 * k);
      if ((UPG.puffIn -= dt) <= 0) { UPG.puffIn = 0.05; upPuff(p, 1 + k); }
    }
    if (UPG.t >= SWAP) {                                    // (its new look, out of the dust)
      G.removeFromParent(); retier(p); UPG.ghost = coopGhost(p); UPG.swapped = true;
      for (let i = 0; i < 12; i++) upPuff(p, 2);
    }
  } else {
    const u = Math.min(1, (UPG.t - SWAP) / (END - SWAP)), e = 1 - Math.pow(1 - u, 3), over = Math.sin(u * Math.PI) * 0.14 * (1 - u * 0.5);
    G.scale.set(1.06 - 0.06 * e - over * 0.3, 0.3 + 0.7 * e + over, 1.06 - 0.06 * e - over * 0.3); G.position.set(0, 0, 0);
    if (!UPG.cheered && u > 0.4) {                          // (stars and hearts over it)
      UPG.cheered = true;
      const top = p.frame.localToWorld(new THREE.Vector3(0, 1.3, 0));
      for (let k = 0; k < 7; k++) spawnHeart(top.clone().add(new THREE.Vector3((k - 3) * 0.17, (k % 3) * 0.08, 0)), k % 2 === 0);
    }
    if (u >= 1) upgradeDone();
  }
}
// the show over (or cut short: another one, the test's own): the coop back in its batch, the word, its card a moment later
function upgradeDone(now = false) {
  const p = UPG.p; if (!p) return;
  if (UPG.ghost) UPG.ghost.removeFromParent(); UPG.ghost = null;
  if (!UPG.swapped) retier(p);
  UPG.p = null; batchCoops(); renderer.shadowMap.needsUpdate = true; wake(1000);
  const gc = game.coop(p.gc.id), n = UPG.n;
  hint(game.t('up_done', { coop: game.coopName(gc), look: game.lookName(gc), xp: n.xp }));
  UPG.card = { p, fresh: toysOf(p).filter(k => !UPG.before.includes(k)) }; UPG.cardIn = now ? -1 : 0.7;
  if (now) UPG.card = null;
}
// its card: the new look and what it brings; each new play thing, how the birds play with it; "Watch them play"
function upgradedCard(p, fresh) {
  if (!p.gc || gameUI.isOpen || MOVE.plot || DMOVE.id) return;
  const kind = fresh.includes('swing') ? 'swing' : fresh.includes('xylo') ? 'xylo' : fresh.find(k => k !== 'ball') || null;
  const who = kind && !nightAt(p) ? playWho(p) : null;
  gameUI.upgradedCard(game.coop(p.gc.id), fresh, who ? () => watchPlay(p, fresh, kind) : null);
  if (sideways()) {                                         // (the card on the right half: the coop in the middle of the left half)
    const B = penOf(p).pen, c = p.frame.localToWorld(new THREE.Vector3(B ? (B.min[0] + B.max[0]) / 2 : 0, 0, B ? (B.min[2] + B.max[2]) / 2 : 0.4));
    const size = view.size, upp = 2 * size / Math.max(1, canvas.clientHeight), side = (gameUI.sheet.offsetWidth + 24) / 2 * upp;
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion); right.y = 0; right.normalize();
    focusOn(c.x + right.x * side, c.z + right.z * side, size);
  }
}
// "Watch them play" (27 Nov 2026, Audrey: "click on the CTA watch them playing but nothing happened. Maybe when someone
// click it does a focus on 1 chicken on the coop that immediately goes and play"): the bird was picked when the card
// opened and sent without a second look, so if she'd found something else to do meanwhile, or couldn't get there, nothing
// happened. Now, at the tap: a grown bird of the coop free there and then (one at play elsewhere is called over), sent to
// the new play thing (else another of the new ones, else any of the garden's), or one already at it; and the view goes in
// close on where she'll play (a move asked for by the tap). Nobody able to (rare): a word saying they'll play later.
const WATCH_TOYS = ['swing', 'xylo', 'dust', 'cabbage', 'ladder', 'ice', 'igloo', 'spin', 'bounce', 'chute', 'train', 'roll', 'soak', 'lift', 'striker'];
function watchPlay(p, fresh, kind) {
  gameUI.close();
  const T = p.toys, kinds = [...new Set([kind, ...fresh, ...WATCH_TOYS])].filter(k => k && k !== 'ball' && T && T[k]);
  const ok = b => b.kind !== 'chick' && !b.train && !b.asleep && !b.mum && !b.cuddle && !b.called && !b.laying && !b.stay && !b.flight && !b.leaving && b.root.visible && !b.nightNow(0.6);
  const birds = p.birds.filter(ok).sort((a, b) => !!a.play - !!b.play);      // (free ones first)
  let got = null;
  if (!nightAt(p) && !p.farmer) for (const k of kinds) {
    const by = T[k].by;
    if (by && by.play && by.play.kind === k) { got = by; break; }      // (one at it already: she's the one to watch)
    if (by) continue;
    for (const b of birds) {
      if (b.play) endPlay(b, true);
      if (startPlay(b, k)) { b.wait = 0; got = b; break; }
    }
    if (got) break;
  }
  WATCHED.last = got ? { kind: got.play.kind, gid: got.gid } : null;
  if (!got) { hint(game.t('up_watch_later')); return; }
  const at = got.root.parent.localToWorld(new THREE.Vector3(got.play.spot[0], 0, got.play.spot[1]));
  focusOn(at.x, at.z, Math.min(view.size, 1.6)); wake(4000);
}
const WATCHED = { last: null };
function playWho(p) {      // (a grown bird free to go and play now)
  return p.birds.find(b => b.kind !== 'chick' && !b.train && !b.play && !b.asleep && !b.mum && !b.cuddle && !b.called && !b.laying && !b.stay && !b.flight && !b.leaving && b.root.visible && !b.nightNow(0.6)) || null;
}
// a coop in its look (its tier) as the save has it now: the house, pen and fence (in their batches), its birds' yard and
// what's in it, its play things, its feeder's grain, its lanterns, the walking grid and the grass round it
function retier(p) {
  p.gc = game.coop(p.gc.id) || p.gc;
  p.tier = p.gc.tier; p.rustic = p.gc.tier === 0; p.deluxe = p.gc.tier >= 4; p.dress = p.gc.dress || null; p.theme = p.gc.theme || null;
  for (const b of p.birds) if (b.play) endPlay(b, true);
  if (p.toys) { removeWinter(p); p.toys.swing.mesh.removeFromParent(); p.toys.cabbage.mesh.removeFromParent(); p.toys = null; }
  const L = coopLook(p);
  dropApple(p);
  p.pen = dressedPen(p, L.penT >= 0 ? tierPen(p.breed, L.penT) : PEN);
  p.block = p.block0 = [...((nestOf(p) || {}).block || []), ...((COOPS.blocks || {})[L.house] || []), ...winterGarden(L.garden).blocks];
  appleTree(p);
  if (p.feedMesh) { const f = penOf(p).feeder; p.feedMesh.position.x = f[0]; p.feedMesh.position.z = f[2]; }
  if (penOf(p).play && parts.swing_seat) { const W = p.theme === 'winter', tr = winterGarden(W ? L.garden : null).treat; addToys(p, penOf(p).play, part, tr && parts[tr] ? tr : 'cabbage'); if (W) addWinter(p, L.garden, part); }
  addSails(p);
  if (p.callPen) addCallDucks(p, p.callR);                 // (the call ducks: their new pond, raft and ball)
  p.exitWay = null;
  for (const b of p.birds) if (b.root.visible && !b.busy() && !b.cuddle && !b.free(b.root.position.x, b.root.position.z)) { b.pickTarget(); b.root.position.copy(b.target); }
  batchCoops(); rebuildPools(); rebuildNav(); buildNature(); buildGrass(); hidePebbles(); clearWalkers(p);
  renderer.shadowMap.needsUpdate = true; wake(1000);
}
// (grow: the look it keeps room for wherever it goes, its outline dotted round it: Deluxe, or the biggest the farm has room
// for near there (a farm with few fields has room for no Deluxe pen yet); 8 Nov 2026, Audrey: "from the start when you add
// a coop to the game you need to anticipate how big it will become and block the zone around")
function startMove(p, grow) {
  if (!p || !p.gc || MOVE.plot || DMOVE.id) return;
  gameUI.close();
  if (!p.draft && moveBusy(p)) { MOVE_WAIT = { p, grow, until: performance.now() + 180e3 }; hint(game.t('move_busy')); wake(2000); return; }
  MOVE_WAIT = null;
  holdBird(null); henOff(); tagBird = null; tag.classList.remove('on');
  MOVE.plot = p; MOVE.from = p.draft ? null : spotOf(p.gc); MOVE.at = spotOf(p.gc); MOVE.moved = !!p.draft; MOVE.nav = false;
  const t0 = p.gc.tier || 0;
  // (the look it must have room for wherever it's put: for a new coop the roomiest there is, where it's offered or near;
  // for one of yours being moved, the roomiest of the other spots: where it stands may be the only one with room for more,
  // and a coop that may only go where its bigger pen fits, 10 Nov 2026, could then never be moved at all)
  MOVE.grow = grow ?? (!grownOf(p.gc) ? t0 : 4);      // (16 Nov 2026, Audrey: "I should not be able to put a coop on a place where there is not enough room for the deluxe from the start, even if the coop is currently smaller": a coop is put, or moved, only where its Deluxe garden fits (was: the roomiest look that fits round there); on since the fields are wider (widen.py) and a new coop is offered a spot with that room, looked for over the whole farm)
  // its own copy while it moves (out of its style's batch), and its outline on the ground: green where it can go, red not
  const ghost = new THREE.Group();
  for (const [name, M] of coopParts(p)) for (const m of meshesOf(parts[name])) {
    const k = new THREE.Mesh(m.geometry, m.material); k.matrixAutoUpdate = false; k.matrix.copy(M).multiply(m.matrixWorld); k.castShadow = true; k.receiveShadow = true; ghost.add(k);
  }
  p.frame.add(ghost); MOVE.ghost = ghost;
  MOVE.foot = footMark(p.gc, MOVE.grow); p.group.add(MOVE.foot);
  batchCoops();
  if (farmLife && farmLife.task && farmLife.task.name === 'coop') farmLife.task = null;      // (he was off to watch them: something else)
  gameUI.moveBar(true, { turn: () => { MOVE.moved = true; moveTo(MOVE.at.x, MOVE.at.z, (MOVE.at.deg + 45) % 360, true); }, cancel: () => endMove(false), place: () => placeCoop() });
  moveTo(MOVE.at.x, MOVE.at.z, MOVE.at.deg, true);
  const size = Math.max(view.size, sideways() ? 3.4 : 4.4), v = viewAbove(p.centre.x, p.centre.z, size);
  focusOn(v[0], v[1], size);                                // (the player's tap: room round it in view, above the bar)
}
// where the view's middle goes so that (x, z) is in the middle of the farm above the bar
function viewAbove(x, z, size) {
  const H = canvas.clientHeight, dy = (H - Math.min(H, gameUI.moveTop())) / 2, k = dy * 2 * size / Math.max(1, H) / PITCH_SIN;
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion); up.y = 0; up.normalize();
  return [x - up.x * k, z - up.z * k];
}
const FOOT_TEXS = {};
function footMark(gc, grow = 4) {
  const FOOT = footOf(gc), APRON = apronOf(gc), G = grownOf(gc, grow), GF = G ? footOf(G) : FOOT, GA = G ? apronOf(G) : APRON, key = penKey(gc) + ((gc.ap && gc.ap.side) || '') + (G ? '+' + grow : '');
  const X0 = Math.min(FOOT.x0, GF.x0) - 0.25, X1 = Math.max(FOOT.x1, GF.x1) + 0.25, Z0 = Math.min(FOOT.z0, GF.z0) - 0.25, Z1 = Math.max(APRON.z1, GA.z1) + 0.15, w = X1 - X0, h = Z1 - Z0;
  let FOOT_TEX = FOOT_TEXS[key];
  if (!FOOT_TEX) {
    const W = 256, H = Math.round(256 * h / w), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), px = x => (x - X0) / w * W, pz = z => (z - Z0) / h * H;
    c.lineJoin = 'round';
    if (G) { c.fillStyle = 'rgba(255,255,255,0.12)'; c.strokeStyle = '#fff'; c.lineWidth = 6; c.setLineDash([16, 12]); c.beginPath(); c.roundRect(px(GF.x0), pz(GF.z0), px(GF.x1) - px(GF.x0), pz(GF.z1) - pz(GF.z0), 22); c.fill(); c.stroke(); c.setLineDash([]); }      // (the room it will grow into: dotted)
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.strokeStyle = '#fff'; c.lineWidth = 9;
    c.beginPath(); c.roundRect(px(FOOT.x0), pz(FOOT.z0), px(FOOT.x1) - px(FOOT.x0), pz(FOOT.z1) - pz(FOOT.z0), 22); c.fill(); c.stroke();
    // the way out of its gate
    const gx = px((APRON.x0 + APRON.x1) / 2), y0 = pz(FOOT.z1) + 4, y1 = pz(APRON.z1) - 4;
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(gx - 9, y0); c.lineTo(gx + 9, y0); c.lineTo(gx + 9, y1 - 18); c.lineTo(gx + 20, y1 - 18); c.lineTo(gx, y1); c.lineTo(gx - 20, y1 - 18); c.lineTo(gx - 9, y1 - 18); c.closePath(); c.fill();
    FOOT_TEX = FOOT_TEXS[key] = new THREE.CanvasTexture(cv); FOOT_TEX.colorSpace = THREE.SRGBColorSpace;
  }
  const mat = new THREE.MeshBasicMaterial({ map: FOOT_TEX, color: FOOT_OK, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  mat.userData.noGrade = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), mat);
  m.position.set((X0 + X1) / 2, 0.025, (Z0 + Z1) / 2); m.renderOrder = 3; m.matrixAutoUpdate = false; m.updateMatrix();
  return m;
}
function moveTo(x, z, deg, force = false) {
  const p = MOVE.plot; if (!p) return;
  x = Math.round(x * 4) / 4; z = Math.round(z * 4) / 4;
  if (!force && x === MOVE.at.x && z === MOVE.at.z && deg === MOVE.at.deg) return;
  if (x !== MOVE.at.x || z !== MOVE.at.z) MOVE.moved = true;
  MOVE.at = { x, z, deg };
  const g = p.group; g.position.set(x, 0, z); g.rotation.y = deg * DEG; g.updateMatrix(); g.updateMatrixWorld(true);
  p.centre.set(x, 0, z); placeDoor(p); placePools(p);
  let S = coopSpot(MOVE.at, p.gc);
  const home = MOVE.from && x === MOVE.from.x && z === MOVE.from.z && deg === MOVE.from.deg;
  if (S.ok && !home && grownOf(p.gc, MOVE.grow) && !roomToGrow(MOVE.at, p.gc.breed, p.gc.id, MOVE.grow)) S = { ok: false, why: 'move_grow', clear: S.clear };      // (10 Nov 2026, Audrey, of a coop moved where only its pen of now fits: "That should not be allowed it needs to fit from the start": refused for a coop of yours moved too, not only a new one)
  // was: S = p.draft ? { ok: false, why: 'move_grow', clear: S.clear } : { ...S, small: true };      // (room kept for its bigger looks, the dotted outline: a new coop only where there's that room; one of yours moved, a word that its bigger pen won't fit there, so it's your choice; where it stood already: as before)
  MOVE.spot = S;
  MOVE.foot.material.color.set(S.ok ? (S.small ? FOOT_SMALL : FOOT_OK) : FOOT_NO);
  gameUI.moveStatus(game.t(!MOVE.moved ? 'move_hint' : S.small ? 'move_small' : S.ok ? (S.clear.length ? 'move_clear' : 'move_ok') : S.why), S.ok);
  MOVE.grassAt = performance.now() + 220;                   // (once it's still a moment: no grass through its pen)
  renderer.shadowMap.needsUpdate = true; wake(600);
}
// ---- a coop let go where it doesn't fit: nudged to the nearest place that does, turned if need be (10 Nov 2026, Audrey, of
// a wide stretch between two lanes where every try was refused: "Seems that there is no way to add a coop in that space of
// the game that is quite a big one fix that". A full-grown pen fits few places and only at some angles: Turn now goes by
// eighths of a turn, and a refused spot looks within 2.5 m, at each eighth, for one with room to grow)
function moveFits(x, z, deg) {
  const p = MOVE.plot, sp = { x, z, deg }; if (!coopSpot(sp, p.gc, true).ok) return false;
  return !(grownOf(p.gc, MOVE.grow) && !roomToGrow(sp, p.gc.breed, p.gc.id, MOVE.grow));
}
function moveSettle() {
  const p = MOVE.plot; if (!p || !MOVE.spot || MOVE.spot.ok || MOVE.drag) return false;
  const { x, z, deg } = MOVE.at;
  for (const r of [0, 0.5, 1, 1.5, 2, 2.5]) for (let k = 0; k < (r ? 8 : 1); k++) for (const dd of [0, 45, 315, 90, 270, 135, 225, 180]) {
    const X = Math.round((x + Math.cos(k * Math.PI / 4) * r) * 4) / 4, Z = Math.round((z + Math.sin(k * Math.PI / 4) * r) * 4) / 4, D = (deg + dd) % 360;
    if ((r || dd) && moveFits(X, Z, D)) { moveTo(X, Z, D, true); if (MOVE.spot.ok) { gameUI.moveStatus(game.t('move_snapped'), true); return true; } }
  }
  moveTo(x, z, deg, true); return false;
}
function groundAt(cx, cy, out = new THREE.Vector3()) {
  ndc.set(cx / canvas.clientWidth * 2 - 1, -(cy / canvas.clientHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), out);
}
// a finger down on the coop: it's carried along; a tap elsewhere: it goes there
function moveGrab(e) {
  const g = groundAt(e.clientX, e.clientY); if (!g) return false;
  const [lx, lz] = inSpot(MOVE.at, g.x, g.z);
  if (rectGap(footOf(MOVE.plot.gc), lx, lz) > 0.35) return false;
  MOVE.drag = { id: e.pointerId, dx: g.x - MOVE.at.x, dz: g.z - MOVE.at.z }; return true;
}
function moveDrag(cx, cy) { const g = groundAt(cx, cy); if (g) moveTo(g.x - MOVE.drag.dx, g.z - MOVE.drag.dz, MOVE.at.deg); }
function moveTap(cx, cy) {
  const g = groundAt(cx, cy); if (!g) return;
  const [lx, lz] = inSpot(MOVE.at, g.x, g.z); if (rectGap(footOf(MOVE.plot.gc), lx, lz) < 0.05) return;
  moveTo(g.x, g.z, MOVE.at.deg); moveSettle();
}
// each frame: carried to the edge of the screen, the view goes along
function tickMove(dt) {
  tickDecMove(dt);
  if (MOVE_WAIT) { const Wt = MOVE_WAIT; wake(500); if (performance.now() > Wt.until || !gamePlots().includes(Wt.p)) MOVE_WAIT = null; else if (!MOVE.plot && !DMOVE.id && !gameUI.isOpen && !SHOWDAY && !moveBusy(Wt.p)) { MOVE_WAIT = null; startMove(Wt.p, Wt.grow); } }
  if (MOVE.plot && MOVE.grassAt && !MOVE.drag && performance.now() > MOVE.grassAt) { MOVE.grassAt = 0; MOVE.grass = true; buildGrass(); wake(200); }
  const D = MOVE.drag; if (!D) return;
  const p = pointers.get(D.id); if (!p) return;
  const W = canvas.clientWidth, H = canvas.clientHeight, bar = gameUI.moveTop(), E = 44;
  const ex = p.x < E ? -1 : p.x > W - E ? 1 : 0, ey = p.y < 70 ? -1 : p.y > Math.min(H, bar) - E ? 1 : 0;
  if (!ex && !ey) return;
  pan(-ex * 320 * dt, -ey * 320 * dt); moveDrag(p.x, p.y); wake(300);
}
function placeCoop() {
  const p = MOVE.plot; if (!p || !MOVE.spot || !MOVE.spot.ok) return false;
  let rareDone = false;      // (a rare trio's Pagoda put down: the next bought trio's card after)
  const at = MOVE.at, from = MOVE.from;
  if (from && at.x === from.x && at.z === from.z && at.deg === from.deg) { endMove(false); return true; }
  // its gate must open onto the farm: the walking grid with it there, and what's in its way gone
  const clear = MOVE.spot.clear, ids = new Set(clear.map(o => o.id)), keep = [V.trees, V.bushes, V.rocks];
  V.trees = V.trees.filter(o => !ids.has(o.id)); V.bushes = V.bushes.filter(o => !ids.has(o.id)); V.rocks = V.rocks.filter(o => !ids.has(o.id));
  rebuildNav(); MOVE.nav = true;
  if (!penSpec(p)) {
    [V.trees, V.bushes, V.rocks] = keep;
    MOVE.spot = { ok: false, why: 'move_gate', clear: [] }; MOVE.foot.material.color.set(FOOT_NO); gameUI.moveStatus(game.t('move_gate'), false);
    return false;
  }
  let said = game.t('moved'), after = null;
  if (p.draft) {                                            // a new breed's coop: on the farm now, its trio with it
    const c = game.placeCoop(p.draft, at, [...ids]);
    if (!c) { [V.trees, V.bushes, V.rocks] = keep; endMove(false); return false; }
    const rare = !!p.draft.rare; p.gc = c; delete p.draft; rareDone = rare;
    const names = joinNames(game.birdsIn(c.id).sort((a, b) => (b.sex === 'r') - (a.sex === 'r')).map(b => b.name));
    said = game.t(rare ? 'rare_home' : 'welcome_trio', { names });      // (a rare colour's: its birds from the basket, home at last)
    gameUI.refresh(); if (rare) gameUI.bumpCoins();
    // (24 Nov 2026, Audrey: "Is it on purpose that some coop come without the apple tree?" → "Keep it as it is but make it
    // clear as of why when you receive the new coop": a hen coop with no Glutton hen says so; one with her, its tree's word)
    if (!game.gluttons(c).length && !game.kindOf(c.breed)) after = game.t('apple_none');
  } else game.moveCoop(p.gc.id, at.x, at.z, at.deg, [...ids]);
  for (const o of clear) clearAway(o);
  endMove(true);
  hint(said); if (after) hintNext(after);
  if (rareDone && game.rareCoops().some(l => game.coopFree(l))) setTimeout(() => { if (!gameUI.isOpen && !MOVE.plot) arrivedNext(); }, 2500);      // (more bought trios waiting: the next one's card)
  return true;
}
function endMove(placed) {
  const p = MOVE.plot; if (!p) return;
  if (!placed && p.draft) dropPlot(p);                      // (a new coop not placed after all: back to Your coops)
  else if (!placed) {
    const f = MOVE.from, g = p.group; g.position.set(f.x, 0, f.z); g.rotation.y = f.deg * DEG; g.updateMatrix(); g.updateMatrixWorld(true);
    p.centre.set(f.x, 0, f.z); placeDoor(p); placePools(p);
  }
  MOVE.ghost.removeFromParent(); MOVE.foot.removeFromParent(); MOVE.foot.geometry.dispose(); MOVE.foot.material.dispose();
  const nav = MOVE.nav, grass = MOVE.grass;
  MOVE.plot = MOVE.ghost = MOVE.foot = MOVE.drag = MOVE.spot = null; MOVE.nav = MOVE.grass = false; MOVE.grassAt = 0;
  batchCoops();
  if (placed) { buildNature(); buildGrass(); hidePebbles(); clearWalkers(p); }
  else { if (nav) rebuildNav(); if (grass) buildGrass(); }
  gameUI.moveBar(false);
  renderer.shadowMap.needsUpdate = true; wake(1000);
}
// ---- new breeds (release 1 step 6): Your coops (the little barn in the top bar, a red dot when one's waiting), and
// placing a waiting breed's coop: it appears at the nearest good spot to the view with its trio, and is moved like any
// other; put down, it's on the farm for good ("Welcome, Duke, Honey and Clover!"); Cancel, and it waits again
function coopsSheet() {
  holdBird(null); henOff();
  gameUI.coopsSheet({ place: b => { gameUI.close(); startPlace(b); }, move: id => { const p = gamePlots().find(q => q.gc.id === id); gameUI.close(); if (p) startMove(p); }, book: () => bookSheet() });
}
// ---- the Breed Book (release 1 step 8; gameui.js bookSheet, game.js bookPages): on the farmhouse shelf. A tap on the
// farmhouse (by day or night) opens it, or "📖 Breed Book" at the bottom of Your coops. A page for each breed: found or
// not yet, how it comes, its eggs (their colours as the farm's own) and its coop; a breed waiting can be placed from it
// ---- shows (release 1 step 9; game.js shows, gameui.js showsSheet): the rosette up top opens today's shows; entering a
// bird (the fee); the results the next morning at 7:00 (game.showTick), their card once the farm's free (showNews)
function showsSheet(more) {
  holdBird(null); henOff();
  game.lookedAtShows(); gameUI.refresh();
  gameUI.showsSheet({ enter: (id, bid) => groomFor(id, bid) }, more);
}
function enterShowNow(id, bid, groom = 0) {
  const s = game.enterShow(id, bid, Date.now(), groom), b = game.bird(bid);
  if (!s || !b) return false;
  hint(game.t('show_entered', { name: b.name, show: game.showName(id) }, b.sex === 'h'));
  gameUI.refresh(); gameUI.bumpCoins(); showsSheet(); jobsDone(s.done);
  return true;
}
// ---- getting her ready for the show (17 Nov 2026, groom.js): "Enter" opens the little game with her own picture; how well
// it goes raises her chance a little; "Enter without grooming" as before. No picture to be had: entered as before
let GROOMING = null;
function groomFor(id, bid) {
  const b = game.bird(bid), s = b && game.openShows().find(x => x.id === id);
  if (!b || !s || game.canEnter(b, s) !== 'ok' || GROOMING) return;
  let img = null; try { img = birdPortrait(b); } catch (e) { img = null; }
  if (!img) { enterShowNow(id, bid); return; }
  gameUI.close();
  let live = null; try { live = groomLive(b, img); } catch (e) { live = null; if (GROOM_LIVE.on) { GROOM_LIVE.on = false; applyDaylight(clockHour()); } }      // (her, alive: else her picture)
  const pct = g => Math.round(game.showChance(b, id, g).rosette * 100), end = () => { GROOMING = null; if (live) live.dispose(); document.body.classList.remove('grooming'); };
  document.body.classList.add('grooming');
  GROOMING = openGroom({ img, live, name: b.name, show: game.showName(id), fee: SHOWS[s.tier].fee, secs: (navigator.webdriver && window.__FF_GROOM_SECS) || GROOM.secs, t: (k, v) => game.t(k, v, b.sex === 'h'), chance: pct,
    onGo: g => { end(); enterShowNow(id, bid, g); }, onSkip: () => { end(); enterShowNow(id, bid, 0); }, onClose: () => { end(); showsSheet(); } });
}
// a bird's picture, her alone, as she is on the farm (her breed, hen or rooster, her colour), see-through round her: one of
// the game's own birds made for the moment, stood and posed, drawn at midday through a long lens with everything else
// hidden, on black and then on white (the cut-out, as the Breed Book's pictures: bookpics.mjs); all within one frame, the
// farm drawn again before the screen shows anything. A canvas (with .head: where her head is in it, 0..1), or null.
// (20 Nov 2026, Audrey: "the design of the chicken is a bit weird and not good enough": she was drawn at the screen's size
// with the feathers the farm uses from far off; now in a big square of her own, with her finest feathers, as the Book's)
function birdPortrait(gb, SIZE = 640) {
  const real = allBirds.find(x => x.gid === gb.id), hen = gb.sex === 'h';
  const G = new THREE.Group(), from = new THREE.Vector3(-SUN_DIR.x, 0, -SUN_DIR.z).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.5);
  G.position.set(view.target.x + 400, 0, view.target.z + 400); G.rotation.y = Math.atan2(from.x, from.z); scene.add(G);      // (far off the farm: out of reach of the farm's own shadows, which would fall across her)
  const plot = { kind: 'lineup', frame: G, birds: [], centre: G.position.clone() };
  const B = new Bird(plot, baseBreed(gb.breed), hen ? 'hen' : 'rooster', real ? real.colour : lineColour(gb.breed), [0, 0, 0], -1.0, rng(5));
  B.stay = true; plot.birds.push(B);
  B.posterPose = A => Object.assign(A, { walk: 0, peck: 0, sit: 0, kick: 0, flap: 0, crow: 0, ruffle: 0, hopT: -1, wag: 0, turn: 0, sing: 0, cluck: 0, kawk: 0, brood: 0, duck: 0, stretch: 0, sleep: 0, proud: hen ? 0.15 : 0.5, lookYaw: 0.32, lookTilt: 0.05 });
  const hour = DAY.hour, bg = scene.background.clone(), hidden = [], keep = new Set(), pr = renderer.getPixelRatio();
  let out = null;
  try {
    for (let i = 0; i < 3; i++) B.update(1 / 30);
    B.root.position.set(0, 0.015, 0); B.root.rotation.y = -1.0; G.updateMatrixWorld(true);
    B.root.traverse(o => keep.add(o));
    scene.traverse(o => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.visible && !keep.has(o)) { o.visible = false; hidden.push(o); } });
    applyDaylight(12.5);
    // a big square of its own to draw in (the canvas's own size and look put back below), the full model, the finest fur
    const N = Math.min(1280, renderer.capabilities.maxRenderbufferSize || 1280);
    renderer.setPixelRatio(1); renderer.setSize(N, N, false);
    // (framed by her own size: the box round her, as she stands, seen from the lens's side)
    const box = new THREE.Box3(); try { box.setFromObject(B.rig.mesh, true); } catch (e) { box.makeEmpty(); }
    if (box.isEmpty() || !isFinite(box.min.x)) box.setFromCenterAndSize(G.localToWorld(new THREE.Vector3(0, hen ? 0.2 : 0.25, 0)), new THREE.Vector3(0.5, hen ? 0.4 : 0.5, 0.5));
    const sz = box.getSize(new THREE.Vector3()), dist = 7, span = Math.max(sz.y, Math.hypot(sz.x, sz.z) * 0.85) * 1.22, fov = 2 * Math.atan(span / 2 / dist) / DEG;
    setFar(false); setFurDetail(N / span, 1);
    const cam = new THREE.PerspectiveCamera(fov, 1, 0.1, 200), at = box.getCenter(new THREE.Vector3()), el = 9 * DEG;
    const dir = new THREE.Vector3(0, Math.sin(el), Math.cos(el)).applyAxisAngle(new THREE.Vector3(0, 1, 0), G.rotation.y);
    cam.position.copy(at).addScaledVector(dir, dist); cam.lookAt(at); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    for (const m of [B.rig.mesh, B.rig.lo]) if (m) m.visible = m === B.rig.mesh;
    const cv = renderer.domElement, W = cv.width, H = cv.height, shots = [];
    for (const c of [0, 1]) {
      scene.background = new THREE.Color(c, c, c); renderer.setRenderTarget(null); renderer.render(scene, cam);
      const k = document.createElement('canvas'); k.width = W; k.height = H; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0); shots.push(g.getImageData(0, 0, W, H).data);
    }
    // where her head is: the head bone (where it meets her body) and a little above it, seen through the same lens
    const hb = B.rig.bones && B.rig.bones.head, hp = new THREE.Vector3(), up = new THREE.Vector3();
    if (hb) { hb.getWorldPosition(hp); up.copy(hp).add(new THREE.Vector3(0, 0.07, 0)); hp.project(cam); up.project(cam); }
    const [K, Wt] = shots, img = new ImageData(W, H), px = img.data; let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let i = 0, n = 0; i < K.length; i += 4, n++) {
      const a = Math.max(0, Math.min(1, 1 - ((Wt[i] - K[i]) + (Wt[i + 1] - K[i + 1]) + (Wt[i + 2] - K[i + 2])) / 765));
      if (a < 1 / 255) continue;
      px[i] = Math.min(255, K[i] / a); px[i + 1] = Math.min(255, K[i + 1] / a); px[i + 2] = Math.min(255, K[i + 2] / a); px[i + 3] = Math.round(a * 255);
      if (a > 0.04) { const x = n % W, y = (n / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 > x0 + 20 && y1 > y0 + 20) {
      const full = document.createElement('canvas'); full.width = W; full.height = H; full.getContext('2d').putImageData(img, 0, 0);
      let side = Math.min(Math.ceil(Math.max(x1 - x0, y1 - y0) * 1.08), Math.max(W, H)); const sx = Math.round((x0 + x1 - side) / 2), sy = Math.round((y0 + y1 - side) / 2);
      let src = full, rect = [sx, sy, side, side];
      while (rect[2] / 2 >= SIZE * 1.3) {      // (shrunk in halves: smooth edges, as the Book's)
        const h = document.createElement('canvas'); h.width = h.height = Math.round(rect[2] / 2);
        const g = h.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, ...rect, 0, 0, h.width, h.height); src = h; rect = [0, 0, h.width, h.height];
      }
      out = document.createElement('canvas'); out.width = out.height = Math.min(SIZE, rect[2]);
      const g = out.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, ...rect, 0, 0, out.width, out.height);
      if (hb) { const toUV = p => [((p.x + 1) / 2 * W - sx) / side, ((1 - p.y) / 2 * H - sy) / side]; const a = toUV(hp), b = toUV(up); out.head = { u: a[0], v: a[1], top: b[1] }; }
      out.view = { fov, dist, el, span, N, crop: [sx, sy, side], atL: G.worldToLocal(at.clone()).toArray(), rotY: G.rotation.y };      // (22 Nov 2026: the same lens and framing for her drawn live, groomLive)
    }
  } finally {
    scene.background = bg; for (const o of hidden) o.visible = true;
    B.root.removeFromParent(); G.removeFromParent(); if (B.rig && B.rig.dispose) B.rig.dispose();
    applyDaylight(hour);
    renderer.setPixelRatio(pr); resize(); applyGrass();
    try { drawFarmerShadows(renderer); renderFarm(); } catch (e) { /* (the next frame draws it) */ }
  }
  return out;
}
// ---- her, alive, in the grooming game (22 Nov 2026, Audrey: "can the move of the chicken be more natural, it currently is
// just an image moving"): the game's own bird drawn live in a little see-through canvas of its own over her picture, through
// the same lens and framing (birdPortrait's .view), so the places to see to stay where they are on her; lit as her picture
// is, at midday (the farm's light held there while she's groomed; the farm itself not drawn under the game). What she does
// (groom.js says what's going on: ev): breathes; looks about in little darts of the head, then at the tool in your hand,
// cocking her head when it's low on her; blinks (slowly when she's enjoying the sponge or the cloth); a little cluck now and
// then; a ruffle when brushed the wrong way; a good shake of the water once she's washed; her tail wagging as each place is
// done; and, all ready, a little hop and she stands proud. Her body stays where it is (her head, tail and wings move), so the
// marks stay on her. No second drawing context to be had: her picture, as before (null)
const GROOM_LIVE = { on: false };
function groomLive(gb, img) {
  const V = img && img.view; if (!V) return null;
  const hen = gb.sex === 'h', real = allBirds.find(x => x.gid === gb.id);
  let R2 = null;
  try { R2 = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', stencil: false }); if (!R2.getContext()) throw new Error('no context'); }
  catch (e) { if (R2) R2.dispose(); return null; }
  R2.outputColorSpace = renderer.outputColorSpace; R2.toneMapping = renderer.toneMapping;
  R2.shadowMap.enabled = true; R2.shadowMap.type = THREE.PCFSoftShadowMap;
  const cv = R2.domElement; cv.className = 'groom-live';
  const sc = new THREE.Scene(), G = new THREE.Group();
  // (drawn on the game's own warm background, the very gradient behind it, so her soft feathers' edges blend as on the farm:
  // the bird's shader leaves the picture's see-through-ness to the fur, so a see-through canvas showed her as a pale glow)
  const bgCv = document.createElement('canvas'); bgCv.width = bgCv.height = 4; const bgTex = new THREE.CanvasTexture(bgCv); bgTex.colorSpace = THREE.SRGBColorSpace; sc.background = bgTex;
  const paintBg = () => {
    const root = cv.closest('.groom'); if (!root) return; const rr = root.getBoundingClientRect(), pr = cv.getBoundingClientRect(), k = L.dpr || 1;
    const cx = rr.left + rr.width * 0.28, cy = rr.top + rr.height * 0.55, R = Math.max(...[[rr.left, rr.top], [rr.right, rr.top], [rr.left, rr.bottom], [rr.right, rr.bottom]].map(([x, y]) => Math.hypot(x - cx, y - cy)));      // (CSS: circle at 28% 55%, to the farthest corner)
    bgCv.width = Math.max(4, Math.round(pr.width * k)); bgCv.height = Math.max(4, Math.round(pr.height * k));
    const g = bgCv.getContext('2d'), gr = g.createRadialGradient((cx - pr.left) * k, (cy - pr.top) * k, 0, (cx - pr.left) * k, (cy - pr.top) * k, R * k);
    gr.addColorStop(0, '#fff3cf'); gr.addColorStop(0.38, '#f6dfa6'); gr.addColorStop(1, '#d9b86a'); g.fillStyle = gr; g.fillRect(0, 0, bgCv.width, bgCv.height); bgTex.needsUpdate = true;
  };
  G.position.set(view.target.x + 400, 0, view.target.z + 400); G.rotation.y = V.rotY; sc.add(G);      // (far off the farm, as her picture: a sound of hers never heard on it)
  const plot = { kind: 'lineup', frame: G, birds: [], centre: G.position.clone() };
  const B = new Bird(plot, baseBreed(gb.breed), hen ? 'hen' : 'rooster', real ? real.colour : lineColour(gb.breed), [0, 0, 0], -1.0, rng(5));
  B.stay = true; plot.birds.push(B);
  for (const m of [B.rig.mesh, B.rig.lo]) if (m) { m.visible = m === B.rig.mesh; m.castShadow = true; m.receiveShadow = false; }      // (her shadow on the ground, none on herself: lit as she is on the farm)
  // the light: the farm's at midday, the sun's shadow drawn close round her (her own wing on her side, her shadow on the ground)
  GROOM_LIVE.on = true; applyDaylight(12.5);
  const mid = G.localToWorld(new THREE.Vector3(...V.atL)), sunL = new THREE.DirectionalLight(sun.color.clone(), sun.intensity), sky = new THREE.HemisphereLight(hemi.color.clone(), hemi.groundColor.clone(), hemi.intensity);
  sunL.position.copy(mid).addScaledVector(SUN_DIR, -4); sunL.target.position.copy(mid);
  sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024); sunL.shadow.bias = sun.shadow.bias; sunL.shadow.normalBias = sun.shadow.normalBias;
  { const c = sunL.shadow.camera; c.left = c.bottom = -0.8; c.right = c.top = 0.8; c.near = 0.5; c.far = 9; c.updateProjectionMatrix(); }
  sc.add(sunL, sunL.target, sky);
  // the ground she stands on, unseen: her shadow on it, and a soft dark patch under her feet (the picture's drop shadow)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShadowMaterial({ opacity: 0.2 })); ground.rotation.x = -Math.PI / 2; ground.position.y = 0.001; ground.receiveShadow = true; G.add(ground);
  const bt = document.createElement('canvas'); bt.width = bt.height = 64; { const g = bt.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(90,60,10,0.42)'); gr.addColorStop(1, 'rgba(90,60,10,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const blobTex = new THREE.CanvasTexture(bt); blobTex.colorSpace = THREE.SRGBColorSpace;
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.002; { const k = B.rig.scale / 0.5; blob.scale.set(0.62 * k, 0.5 * k, 1); } blob.rotation.z = 1.0; G.add(blob);
  // the lens: as her picture's
  const cam = new THREE.PerspectiveCamera(V.fov, 1, 0.1, 200);
  cam.position.copy(G.localToWorld(new THREE.Vector3(...V.atL).add(new THREE.Vector3(0, Math.sin(V.el), Math.cos(V.el)).multiplyScalar(V.dist))));
  cam.lookAt(mid); cam.setViewOffset(V.N, V.N, V.crop[0], V.crop[1], V.crop[2], V.crop[2]); cam.updateProjectionMatrix();
  // what she does
  const R = rng(17), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), H = img.head || { u: 0.3, v: 0.3 };
  const D = { t: 0, yaw: 0.32, tilt: 0.05, gYaw: 0.32, gTilt: 0.05, lookIn: 1.4, tool: null, blinkIn: 1.6, blink: 0, cluckIn: 2.2, ck: [], rf: 0, rfT: 0, rfDur: 1, wagT: 0,
    proud: hen ? 0.12 : 0.45, gProud: hen ? 0.12 : 0.45, hopT: -1, content: 0 };
  B.posterPose = (A, dt) => {
    if (D.tool) { D.gYaw = clamp(0.22 + (D.tool.u - H.u) * 1.5, -0.25, 1.05); D.gTilt = clamp((D.tool.v - H.v) * 0.55, -0.15, 0.4); }      // (looking at the tool, her head cocked when it's low on her)
    else if ((D.lookIn -= dt) <= 0) { D.lookIn = 1.6 + R() * 3.2; const r = R(); D.gYaw = r < 0.3 ? 0.32 + (R() - 0.5) * 0.1 : r < 0.6 ? -0.3 + R() * 0.35 : 0.5 + R() * 0.45; D.gTilt = (R() - 0.45) * 0.4; }      // (at you, ahead, or round at her back; her head cocked one way or the other)
    const k = Math.min(1, dt * (D.tool ? 7 : 11)); D.yaw += (D.gYaw - D.yaw) * k; D.tilt += (D.gTilt - D.tilt) * k;      // (a chicken's head: quick little darts, then held still)
    if ((D.cluckIn -= dt) <= 0) { D.cluckIn = 6 + R() * 7; const n = 1 + Math.floor(R() * 2); D.ck = Array.from({ length: n }, (_, i) => D.t + i * 0.34); }
    let ck = 0; for (const t0 of D.ck) { const u = (D.t - t0) / 0.28; if (u > 0 && u < 1) ck = Math.max(ck, 0.35 * Math.sin(u * Math.PI)); }      // (23 Nov 2026, Audrey: "it looks like it's wiggling": a cluck a little nod, not a bob of the whole neck)
    if (D.blink > 0) { if ((D.blink -= dt) <= 0) B.rig.sleepy(false); }
    else if ((D.blinkIn -= dt) <= 0) { D.blinkIn = 1.8 + R() * 3.4; D.blink = D.content > 0.5 ? 0.5 : 0.12; B.rig.sleepy(true); }
    D.content = Math.max(0, D.content - dt * 0.25);
    let rf = 0; if (D.rfT > 0) { D.rfT -= dt; rf = D.rf * Math.sin(Math.PI * clamp(1 - D.rfT / D.rfDur, 0, 1)); }
    if (D.wagT > 0) D.wagT -= dt;
    D.proud += (D.gProud - D.proud) * Math.min(1, dt * 3);
    Object.assign(A, { walk: 0, peck: 0, sit: 0, kick: 0, flap: 0, crow: 0, turn: 0, sing: 0, kawk: 0, brood: 0, duck: 0, stretch: 0, sleep: 0, up: 0,
      hopT: D.hopT, lookYaw: D.yaw, lookTilt: D.tilt, cluck: ck, ruffle: rf, wag: D.wagT > 0 ? 1 : 0, proud: D.proud });
  };
  const step = dt => {
    D.t += dt; if (D.hopT >= 0 && (D.hopT += dt / 0.8) >= 1) D.hopT = -1;
    B.update(dt); B.root.position.set(0, 0.015, 0); B.root.rotation.y = -1.0;      // (her body where it is: the marks stay on her)
    G.updateMatrixWorld(true);
  };
  const L = { on: true, raf: 0, last: performance.now(), drawn: 0, frames: 0, manual: false, w: 0, h: 0, dpr: 0, first: null };
  const fit = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);      // (23 Nov 2026, Audrey: "improve a bit the quality of the chicken": the phone's full sharpness, 3x; it was kept to 2x and stretched)
    if (w !== L.w || h !== L.h || dpr !== L.dpr) { L.w = w; L.h = h; L.dpr = dpr; R2.setPixelRatio(dpr); R2.setSize(w, h, false); paintBg(); }
    setFar(false); setFurDetail(h * dpr * V.N / (V.crop[2] * V.span), 1);      // (her finest feathers, for her size here)
    return true;
  };
  const draw = () => { if (!L.on || !fit()) return; R2.render(sc, cam); L.frames++; if (L.frames === 1 && L.first) { const f = L.first; L.first = null; f(); } };
  const frame = now => {
    if (!L.on) return; L.raf = requestAnimationFrame(frame); if (L.manual) return;
    if (now - L.drawn < 1000 / 30 - 3) return;      // (30 pictures a second are plenty)
    const dt = Math.min(0.1, Math.max(0, (now - L.last) / 1000)); L.last = now; L.drawn = now; step(dt); draw();
  };
  // (her shut-eyed look and her own light made ready before the first picture: no stall at her first blink)
  try { step(1 / 30); B.rig.sleepy(true); R2.compile(sc, cam); B.rig.sleepy(false); R2.compile(sc, cam); } catch (e) { /* (drawn as it comes) */ }
  const ev = (type, d) => {
    if (!L.on) return;
    if (type === 'tool') D.tool = d || null;
    else if (type === 'rub') D.content = Math.min(1, D.content + 0.06);
    else if (type === 'against') { D.rf = Math.max(D.rfT > 0 ? D.rf : 0, 0.45); D.rfT = D.rfDur = 0.38; D.ck = [D.t]; }      // (ruffled: a cross little cluck)
    else if (type === 'spot') { D.wagT = 0.8; D.ck = [D.t + 0.05, D.t + 0.39]; }
    else if (type === 'step') { if (d === 'wash') { D.rf = 1; D.rfT = D.rfDur = 0.9; D.tool = null; } else { D.wagT = 1.2; D.gProud = Math.min(1, D.gProud + 0.1); } }      // (washed: she shakes the water off)
    else if (type === 'done') { D.tool = null; D.gProud = hen ? 0.6 : 1; D.hopT = 0; D.hopped = true; D.wagT = 1.6; D.ck = [D.t + 0.6, D.t + 0.94]; D.gYaw = 0.5; D.lookIn = 2.5; }      // (all ready: a little hop, and proud)
  };
  const dispose = () => {
    if (!L.on) return; L.on = false; cancelAnimationFrame(L.raf);
    try { B.rig.sleepy(false); } catch (e) { /* */ }
    B.root.removeFromParent(); G.removeFromParent(); blobTex.dispose(); bgTex.dispose(); blob.geometry.dispose(); blob.material.dispose(); ground.geometry.dispose(); ground.material.dispose(); sunL.shadow.dispose();
    R2.dispose(); try { R2.forceContextLoss(); } catch (e) { /* */ } cv.remove();
    GROOM_LIVE.on = false; applyDaylight(clockHour()); setFar(view.size > 5.5); furDetail(); wake(600);
  };
  return { el: cv, ev, dispose, start: onFirst => { L.first = onFirst || null; L.last = performance.now(); L.raf = requestAnimationFrame(frame); },
    // (tests and films: her clock stepped by hand)
    manual: on => { L.manual = !!on; }, step: dt => { step(dt); draw(); }, state: () => ({ on: L.on, frames: L.frames, yaw: +D.yaw.toFixed(3), tilt: +D.tilt.toFixed(3), blink: D.blink > 0, ruffle: D.rfT > 0, wag: D.wagT > 0, proud: +D.proud.toFixed(2), hop: D.hopT >= 0, hopped: !!D.hopped, tool: D.tool }) };
}
// ---- the shop's things in 3D (23 Nov 2026, Audrey of the shop's Coops shelf: "when you click on it you should have a bigger
// picture ideally 3D/ 360 and some copy"; then "This 360 view works very well. Offer it for all items ... For the chickens if
// you can try to make them alive in the 360 preview, moves needs to be subtle and natural please"): each thing made from the
// farm's own models and drawn in a little canvas of its own (its own drawing context, as the groomed hen), at midday whatever
// the farm's hour (the farm's own light left as it is), on a round of lawn. Dragged sideways it turns all the way round, up
// and down it tilts, pinched (or scrolled) it comes closer; the view never moves by itself. What's alive in it (a breed's
// trio, the geese, Biscuit, the farmer in an outfit, the windmill's sails) goes on quietly; else it's drawn only when moved.
// kind: theme (a seasonal building: id the breed, t the theme), dress (the Christmas dress on her first coop), decor,
// animal (geese, dog), outfit, trio (a breed's or a Silkie colour's rooster and two hens). No second drawing context to be
// had, or nothing to show: null (its picture instead)
const DRAG_TURN = 0.011, DRAG_TILT = 0.007;
// a bird of the shop's trios alive, quietly (Audrey: "moves needs to be subtle and natural"): she stays where she stands and
// looks about in little darts of the head, now and then pecks at the grass (once or a few times), scratches once (a hen),
// shakes her feathers, wags her tail, blinks; a rooster stands a little prouder. No flapping, no crowing, no sound
function quietBird(B, r) {
  B.chooseAct = () => null;      // (none of the farm's own: they'd flap and crow)
  const hen = B.kind !== 'rooster', D = { yaw: (r() - 0.5) * 0.6, tilt: 0, gYaw: 0, gTilt: 0, lookIn: 0.4 + r() * 1.8, peckIn: 2 + r() * 5, peckT: -1, n: 1,
    kickIn: hen ? 7 + r() * 9 : 1e9, kickT: -1, leg: 0, rfIn: 14 + r() * 16, rfT: -1, wagIn: 4 + r() * 7, wagT: -1, blinkIn: 1 + r() * 3, blink: 0 };
  B.posterPose = (A, dt) => {
    if ((D.lookIn -= dt) <= 0) { D.lookIn = 1.1 + r() * 2.6; const x = r(); D.gYaw = x < 0.4 ? (r() - 0.5) * 0.5 : (r() - 0.5) * 1.5; D.gTilt = (r() - 0.45) * 0.4; }
    const k = Math.min(1, dt * 10); D.yaw += (D.gYaw - D.yaw) * k; D.tilt += (D.gTilt - D.tilt) * k;      // (a hen's head: quick little darts, then held still)
    let peck = 0, kick = 0, ruffle = 0;
    if (D.peckT < 0 && D.kickT < 0 && (D.peckIn -= dt) <= 0) { D.peckT = 0; D.n = 1 + Math.floor(r() * 3); D.peckIn = 3 + r() * 6; }
    if (D.peckT >= 0) { D.peckT += dt; const u = D.peckT / 0.5; if (u >= D.n) D.peckT = -1; else peck = Math.pow(Math.sin(Math.PI * (u % 1)), 1.5); }
    if (D.kickT < 0 && D.peckT < 0 && (D.kickIn -= dt) <= 0) { D.kickT = 0; D.leg = r() < 0.5 ? 0 : 1; D.kickIn = 8 + r() * 10; }
    if (D.kickT >= 0) { D.kickT += dt; if (D.kickT > 1.5) D.kickT = -1; else if (D.kickT < 0.9) { kick = 1; A.kickLeg = D.kickT < 0.45 ? D.leg : 1 - D.leg; A.kickT = D.kickT % 0.45; } else peck = Math.sin(Math.PI * (D.kickT - 0.9) / 0.6); }
    if (D.rfT < 0 && (D.rfIn -= dt) <= 0) { D.rfT = 0; D.rfIn = 16 + r() * 18; }
    if (D.rfT >= 0) { D.rfT += dt; if (D.rfT > 0.7) D.rfT = -1; else ruffle = Math.sin(Math.PI * D.rfT / 0.7) * 0.8; }
    if (D.wagT < 0 && (D.wagIn -= dt) <= 0) { D.wagT = 0; D.wagIn = 5 + r() * 8; }
    if (D.wagT >= 0 && (D.wagT += dt) > 0.9) D.wagT = -1;
    if (D.blink > 0) { if ((D.blink -= dt) <= 0) B.rig.sleepy(false); }
    else if ((D.blinkIn -= dt) <= 0) { D.blinkIn = 2 + r() * 4; D.blink = 0.12; B.rig.sleepy(true); }
    Object.assign(A, { walk: 0, peck, sit: 0, kick, flap: 0, crow: 0, ruffle, hopT: -1, wag: D.wagT >= 0 ? 1 : 0, turn: 0, sing: 0, cluck: 0, kawk: 0, brood: 0, duck: 0, stretch: 0, sleep: 0, up: 0,
      proud: hen ? 0.1 : 0.45, lookYaw: peck > 0.1 ? D.yaw * 0.3 : D.yaw, lookTilt: peck > 0.1 ? 0 : D.tilt });
  };
}
// what each kind of thing is made of (put in G, the preview's own group, its front looking down +z); live: its clock
const SHOP_STAGES = {
  theme(G, base, t) { const st = stageCoop(G, { breed: base, line: base, tier: 4, theme: t || 'winter', dress: null }); return st && { ...st, zoom: 0.8, low: true }; },
  dress(G, id) {      // (the dress on her first coop as it is now: its breed, its look)
    const c = (GAME_MODE && game.data.coops && game.data.coops[0]) || { breed: 'rir', tier: 2 };
    const st = stageCoop(G, { breed: baseBreed(c.breed), line: c.breed, tier: c.tier || 0, theme: null, dress: id }); return st && { ...st, zoom: 0.8, low: true };
  },
  decor(G, id) {
    if (!parts[id]) return null;
    for (const m of meshesOf(parts[id])) { const k = new THREE.Mesh(m.geometry, m.material); k.matrixAutoUpdate = false; k.matrix.copy(m.matrixWorld); k.castShadow = k.receiveShadow = true; G.add(k); }
    if (id === 'windmill' && parts.sails && DECOR_INFO.hub) {      // (its sails turning slowly, as on the farm)
      const w = new THREE.Group(), s = part('sails'); w.add(s); w.position.fromArray(DECOR_INFO.hub); s.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); G.add(w);
      return { tick: dt => { w.rotation.z += dt * 0.45; } };
    }
    if (id === 'fountain') { fountainWater(G, FOUNTAIN_PV_T); return { tick: dt => { FOUNTAIN_PV_T.value = (FOUNTAIN_PV_T.value + dt) % 3600; } }; }      // (its water moving, as on the farm)
    if (id === 'tree_house') { const w = treeSwing(G), T = { t: 0 }; return { tick: dt => { T.t += dt; swingSway(w, T.t); } }; }      // (its swing swaying, as on the farm)
    if (id === 'hot_air_balloon') { const B = balloonParts(G), T = { t: 0 }; return { tick: dt => { T.t += dt; balloonMove(B, balloonSway(T.t)); } }; }      // (bobbing, its pennant fluttering, as on the farm)
    if (id === 'clock_tower') { const C = clockParts(G); return { tick: dt => clockMove(C, clockHour(), dt) }; }      // (the time now on its clocks, as on the farm)
    return {};
  },
  animal(G, id, t, r) {
    if (id === 'geese') {      // (Gertrude and Hector side by side, grazing, preening, looking about, a waggle of the tail now and then)
      const out = [];
      for (const [kind, x, z, h] of [['embden', -0.42, 0.12, 0.55], ['toulouse', 0.4, -0.18, -0.35]]) {
        const g = new Goose(G, kind, r); g.pos.set(x, 0, z); g.heading = h; g.root.rotation.y = h; out.push(g);
        const D = { t: 0, next: 1 + r() * 3, what: 'look', left: 2, yaw: 0 };
        g.task = (b, dt) => {
          const A = b.A; if ((D.left -= dt) <= 0) { const x2 = r(); D.what = x2 < 0.38 ? 'graze' : x2 < 0.55 ? 'preen' : x2 < 0.7 ? 'wag' : 'look'; D.left = D.what === 'wag' ? 0.9 : 2 + r() * 3; D.yaw = (r() - 0.5) * 1.2; }
          A.grazeGoal = D.what === 'graze' ? 1 : 0; A.preenGoal = D.what === 'preen' ? 1 : 0; A.wagGoal = D.what === 'wag' ? 1 : 0; A.lookYawGoal = D.what === 'look' ? D.yaw : 0; A.upGoal = D.what === 'look' ? 0.25 : 0;
          return false;
        };
      }
      return { tick: dt => { for (const g of out) { g.update(dt); g.root.rotation.y = g.heading; } }, fur: true, yaw: -0.4, el: 0.36, dispose: () => { for (const g of out) g.root.removeFromParent(); } };
    }
    if (id === 'dog') {      // (his kennel, his name over its door, and Biscuit sitting by it, tail going)
      const st = SHOP_STAGES.decor(G, 'kennel') || {}, board = nameBoard(), [bx, by] = KENNEL.board;
      board.mesh.position.set(bx + 0.003, by, 0); board.mesh.rotation.y = Math.PI / 2; G.add(board.mesh); board.draw(dogName);
      if (!DOG_JOINTS) return { yaw: 0.95, el: 0.4, dispose: () => board.mesh.removeFromParent() };      // (seen from its door's side: the door looks along +x)
      const dog = new PosterDog(G, 1.02, -0.28, 1.0, DOG_JOINTS, r, dogName); dog.pose = 'sit';
      return { tick: dt => dog.update(dt), fur: true, yaw: 0.95, el: 0.4, dispose: () => { board.mesh.removeFromParent(); dog.group.removeFromParent(); } };
    }
    return null;
  },
  outfit(G, id, t, r) {      // (the farmer, Arthur or Rosie as the player chose, in it, standing easy, looking about)
    const f = new Farmer(G, FARMER_LOOK === 'f' ? 'f' : 'm', nightGrade, r); f.root.rotation.y = 0;
    const L = { at: 0, look: 0, gl: 0 };
    f.want.anim = (P, F, tt) => { if ((L.at -= 1 / 30) <= 0) { L.at = 2 + r() * 3; L.gl = (r() - 0.5) * 1.2; } L.look += (L.gl - L.look) * 0.08; F.look = [L.look * 0.8, 0.05]; P.head[2] += L.look * 10; };
    const ready = id && id !== 'classic' ? loadOutfit(id, loadGLB, loadJSON).then(() => f.wear(id)).catch(() => null) : Promise.resolve(f.wear(null));
    f.rig.mesh.castShadow = true;
    return { tick: dt => f.update(dt), ready, yaw: -0.3, el: 0.14, dispose: () => f.root.removeFromParent() };
  },
  trio(G, line, t, r) {      // (a rooster at the back, his two hens in front, each in her own little patch)
    const base = baseBreed(line), col = base === 'sil' ? silColour(line) || 'white' : lineColour(line);
    const plot = { kind: 'lineup', frame: G, birds: [], centre: new THREE.Vector3() };
    // (close together, a little group, as a trio stands in its yard: 23 Nov 2026, Audrey, "Chickens are too far from each
    // others"; the room between them each one's own body wide, so a Silkie's trio stands as close as a Cochin's looks)
    for (const [kind, h] of [['rooster', -0.1], ['hen', 0.25], ['hen', -0.7]]) {
      const B = new Bird(plot, base, kind, col, [0, 0, 0], h, r); B.stay = true; plot.birds.push(B);
      for (const m of [B.rig.mesh, B.rig.lo]) if (m) { m.visible = m === B.rig.mesh; m.castShadow = true; }
      quietBird(B, r);
    }
    G.updateMatrixWorld(true);
    const u = 0.23 * Math.max(0.8, Math.min(1.4, Math.max(...plot.birds.map(B => (B.rig.scale || 0.5) / 0.5))));      // (a bird's body about this wide, as the breed's size goes)
    plot.birds.forEach((B, i) => { const [x, z] = [[0.1, -1.05], [-1.1, 0.2], [1.05, 0.45]][i]; B.root.position.set(x * u, B.root.position.y, z * u); B.target && B.target.copy(B.root.position); });
    for (const B of plot.birds) B.update(1 / 30);
    return { tick: dt => { for (const B of plot.birds) { const p = B.root.position.clone(), y = B.root.rotation.y; B.update(dt); B.root.position.copy(p); B.root.rotation.y = y; } }, fur: true, yaw: -0.35, el: 0.34, zoom: 0.82,
      dispose: () => { for (const B of plot.birds) { try { B.rig.sleepy(false); } catch (e) { /* */ } B.root.removeFromParent(); if (B.rig && B.rig.dispose) B.rig.dispose(); } } };
  },
};
// a coop as a preview shows it (a seasonal building with its Deluxe garden, snow and toys; or a coop in its Christmas dress)
function stageCoop(G, o) {
  const base = o.breed; if (!hasLooks(base)) return null;
  if (o.theme && !parts['theme_' + o.theme + '_' + base]) return null;
  const plot = { kind: 'preview', index: 0, breed: base, line: o.line, col: lineColour(o.line), tier: o.tier, deluxe: o.tier >= 4, rustic: o.tier === 0, theme: o.theme, dress: o.dress, frame: G, group: G, birds: [], centre: new THREE.Vector3() };
  const L0 = coopLook(plot); plot.pen = dressedPen(plot, L0.penT >= 0 ? tierPen(base, L0.penT) : PEN);
  for (const [name, M] of coopParts(plot)) for (const m of meshesOf(parts[name])) {
    const k = new THREE.Mesh(m.geometry, m.material); k.matrixAutoUpdate = false; k.matrix.copy(M).multiply(m.matrixWorld); k.castShadow = k.receiveShadow = true; G.add(k);
  }
  try { if (penOf(plot).play && parts.swing_seat) { const tr = winterGarden(o.theme === 'winter' ? L0.garden : null).treat; addToys(plot, penOf(plot).play, part, tr && parts[tr] ? tr : 'cabbage'); if (o.theme === 'winter') addWinter(plot, L0.garden, part); } } catch (e) { /* (the building alone) */ }
  return { dispose: () => { try { removeWinter(plot); } catch (e) { /* */ } } };
}
function shopPreview(kind, id, t) {
  const make = SHOP_STAGES[kind]; if (!make) return null;
  let R2 = null;
  try { R2 = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', stencil: false }); if (!R2.getContext()) throw new Error('no context'); }
  catch (e) { if (R2) R2.dispose(); return null; }
  const cv = R2.domElement, sc = new THREE.Scene(), G = new THREE.Group(); sc.add(G);
  let stage = null;
  try { stage = make(G, id, t, rng(29)); } catch (e) { console.warn('preview', kind, id, e); stage = null; }
  if (!stage) { R2.dispose(); try { R2.forceContextLoss(); } catch (e) { /* */ } return null; }
  R2.outputColorSpace = renderer.outputColorSpace; R2.toneMapping = renderer.toneMapping; R2.toneMappingExposure = renderer.toneMappingExposure;
  R2.shadowMap.enabled = true; R2.shadowMap.type = THREE.PCFSoftShadowMap;
  cv.style.touchAction = 'none';
  if (stage.tick) stage.tick(1 / 30);
  G.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(G), mid = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()), R = Math.max(0.35, Math.hypot(size.x, size.z) / 2);
  // a round of lawn under it, fading into the page's cream; the page's own soft background behind
  const lawnCv = document.createElement('canvas'); lawnCv.width = lawnCv.height = 256;
  { const g = lawnCv.getContext('2d'), gr = g.createRadialGradient(128, 128, 10, 128, 128, 127); gr.addColorStop(0, '#9cc35a'); gr.addColorStop(0.62, '#8fb851'); gr.addColorStop(0.86, 'rgba(143,184,81,0.55)'); gr.addColorStop(1, 'rgba(143,184,81,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const lawnTex = new THREE.CanvasTexture(lawnCv); lawnTex.colorSpace = THREE.SRGBColorSpace;
  const lawn = new THREE.Mesh(new THREE.CircleGeometry(R * 1.45, 64), new THREE.MeshLambertMaterial({ map: lawnTex, transparent: true, depthWrite: false }));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(mid.x, -0.004, mid.z); lawn.receiveShadow = true; lawn.renderOrder = -1; sc.add(lawn);
  const bgCv = document.createElement('canvas'); bgCv.width = bgCv.height = 256;
  { const g = bgCv.getContext('2d'), gr = g.createRadialGradient(128, 205, 8, 128, 205, 300); gr.addColorStop(0, '#fffbea'); gr.addColorStop(0.4, '#f6f1dc'); gr.addColorStop(1, '#dbe7c6'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  const bgTex = new THREE.CanvasTexture(bgCv); bgTex.colorSpace = THREE.SRGBColorSpace; sc.background = bgTex;
  // the light: the farm's at midday (its sun and sky taken, the farm's own hour put back at once)
  const h0 = DAY.hour; applyDaylight(12.5);
  const sunL = new THREE.DirectionalLight(sun.color.clone(), sun.intensity), sky = new THREE.HemisphereLight(hemi.color.clone(), hemi.groundColor.clone(), hemi.intensity), sunDir = SUN_DIR.clone();
  applyDaylight(h0);
  const span = Math.max(R, size.y);
  sunL.position.copy(mid).addScaledVector(sunDir, -span * 4); sunL.target.position.copy(mid);
  sunL.castShadow = true; sunL.shadow.mapSize.set(2048, 2048); sunL.shadow.bias = sun.shadow.bias; sunL.shadow.normalBias = R < 1 ? sun.shadow.normalBias * 0.4 : sun.shadow.normalBias;
  { const c = sunL.shadow.camera; c.left = c.bottom = -span * 1.5; c.right = c.top = span * 1.5; c.near = 0.05; c.far = span * 9; c.updateProjectionMatrix(); }
  sc.add(sunL, sunL.target, sky);
  // the lens: round its middle (a coop's a little low); from the front, a little to the side, as on the farm; far enough that
  // the whole of it is in sight from every side (its bounding sphere: 23 Nov 2026, Audrey, "Be careful some images are cut")
  const tall = size.y > R * 1.6;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.02, 200), at = new THREE.Vector3(mid.x, box.min.y + size.y * (stage.low ? 0.36 : 0.47), mid.z);
  const fit = (size.length() / 2 + Math.abs(mid.y - at.y) * 0.5) / Math.sin(15 * DEG);
  const V = { yaw: stage.yaw ?? -0.62, el: stage.el ?? (tall ? 0.26 : 0.5), zoom: stage.zoom || 0.92, frames: 0, turned: 0 };
  const aim = () => { const d = fit * V.zoom, c = Math.cos(V.el); cam.position.set(at.x + Math.sin(V.yaw) * c * d, at.y + Math.sin(V.el) * d, at.z + Math.cos(V.yaw) * c * d); cam.lookAt(at); cam.updateMatrixWorld(); };
  const S = { on: true, w: 0, h: 0, dpr: 0, want: 0, raf: 0, last: 0, first: null, touched: null };
  const sizeUp = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (w !== S.w || h !== S.h || dpr !== S.dpr) { S.w = w; S.h = h; S.dpr = dpr; R2.setPixelRatio(dpr); R2.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    return true;
  };
  // (drawn at midday: the farm's evening glow, its night grade and its metals' dimming held off while it's drawn, put back
  // after; the birds' feathers as fine as this close look needs, the farm's put back after)
  const draw = () => {
    S.want = 0; if (!S.on || !sizeUp()) return;
    const g0 = DAY.glow.value, gr0 = GRADE.value, w0 = WATER_DAY.value, mk = METALS.map(m => m.envMapIntensity);
    const sn0 = SNOW_U.value; SNOW_U.value = 0;
    DAY.glow.value = 0; GRADE.value = 0; WATER_DAY.value = 1; for (const m of METALS) m.envMapIntensity = 0.75;
    try {
      aim();
      if (stage.fur) setFurDetail(S.h * S.dpr / Math.max(0.05, 2 * fit * V.zoom * Math.tan(15 * DEG)), 1);
      R2.render(sc, cam); V.frames++;
    } finally { SNOW_U.value = sn0; DAY.glow.value = g0; GRADE.value = gr0; WATER_DAY.value = w0; METALS.forEach((m, i) => { m.envMapIntensity = mk[i]; }); if (stage.fur) furDetail(); }
    if (V.frames === 1 && S.first) { const f = S.first; S.first = null; f(); }
  };
  const ask = () => { if (S.on && !S.want && !stage.tick) S.want = requestAnimationFrame(draw); };
  // (alive: its own clock, 30 pictures a second)
  const loop = now => { if (!S.on) return; S.raf = requestAnimationFrame(loop); if (S.manual || now - S.last < 1000 / 30 - 3) return; const dt = Math.min(0.1, (now - (S.last || now)) / 1000) || 1 / 30; S.last = now; stage.tick(dt); draw(); };
  // turning it: a finger (or the mouse) dragged; two fingers pinched; the wheel
  const P = new Map(); let pinch0 = 0, zoom0 = 1;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), dist = () => { const [a, b] = [...P.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
  const touched = () => { if (S.touched) { const f = S.touched; S.touched = null; f(); } };
  const turn = (dx, dy) => { V.yaw -= dx * DRAG_TURN; V.el = clamp(V.el + dy * DRAG_TILT, 0.05, 1.15); V.turned += Math.abs(dx); touched(); ask(); };
  cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { /* */ } P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 2) { pinch0 = dist(); zoom0 = V.zoom; } e.preventDefault(); });
  cv.addEventListener('pointermove', e => {
    const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 1) turn(dx, dy); else if (P.size === 2 && pinch0 > 0) { V.zoom = clamp(zoom0 * pinch0 / Math.max(1, dist()), 0.4, 1.25); touched(); ask(); }
  });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(ev, e => { P.delete(e.pointerId); if (P.size < 2) pinch0 = 0; });
  cv.addEventListener('wheel', e => { e.preventDefault(); V.zoom = clamp(V.zoom * Math.exp(e.deltaY * 0.0015), 0.4, 1.25); touched(); ask(); }, { passive: false });
  const ro = window.ResizeObserver ? new ResizeObserver(() => ask()) : null; if (ro) ro.observe(cv);
  const dispose = () => {
    if (!S.on) return; S.on = false; if (S.want) cancelAnimationFrame(S.want); if (S.raf) cancelAnimationFrame(S.raf); if (ro) ro.disconnect();
    try { if (stage.dispose) stage.dispose(); } catch (e) { /* */ }
    G.removeFromParent(); lawn.geometry.dispose(); lawn.material.dispose(); lawnTex.dispose(); bgTex.dispose(); sunL.shadow.dispose();
    R2.dispose(); try { R2.forceContextLoss(); } catch (e) { /* */ } cv.remove();
    if (stage.fur) furDetail();
  };
  return { el: cv, dispose, live: !!stage.tick,
    start: (onFirst, onTouch) => { S.first = onFirst || null; S.touched = onTouch || null; const go = () => { if (!S.on) return; if (stage.tick) S.raf = requestAnimationFrame(loop); else ask(); }; if (stage.ready) stage.ready.then(go, go); else go(); },
    // (tests and films: turned by hand and drawn at once; its clock stepped by hand)
    turn: (dx, dy = 0) => { turn(dx, dy); draw(); }, draw, manual: on => { S.manual = !!on; }, step: dt => { if (stage.tick) stage.tick(dt); draw(); },
    state: () => ({ on: S.on, frames: V.frames, live: !!stage.tick, yaw: +V.yaw.toFixed(3), el: +V.el.toFixed(3), zoom: +V.zoom.toFixed(3), w: S.w, h: S.h, parts: G.children.length, R: +R.toFixed(2), size: size.toArray().map(x => +x.toFixed(2)) }) };
}
// ---- the show day (release 1 step 9b; showday.js): the results in and the farm free, by day: "🎀 Show day!" with "Watch
// the judging" (the view goes to the show tent on the green: the player's tap) or "Just the results". The scene, then the
// results card; the tent goes once it's closed. Meanwhile the farm's own farmer and her bird are away at the show (hidden)
let SHOWDAY = null, showDayOffered = '', SHOW_WHY = null, showFrom = null;
const SHOW_DAY_HOURS = [7, 21];
function offerShowDay(list) {
  const d = new Date(Date.now()), h = d.getHours() + d.getMinutes() / 60, key = list.map(r => r.id + r.bird).join();      // (the phone's own clock, as the shows')
  if (h < SHOW_DAY_HOURS[0] || h >= SHOW_DAY_HOURS[1] || showDayOffered === key || gamePlots().some(p => p.fw) || (farmLife && farmLife.pen)) return false;
  const r = pickShowDay(list); if (!r || !showSpot()) return false;
  showDayOffered = key;
  gameUI.showDayCard(game.showName(r.id), () => startShowDay(r, list), () => gameUI.showResults(list));
  return true;
}
const pickShowDay = list => list.slice().sort((a, b) => 'vcn'.indexOf(b.id[0]) - 'vcn'.indexOf(a.id[0]) || a.place - b.place)[0];
// where the show tent goes: the village's show field, on open grass just past the farm's edge beside the first coop (or past
// its front), clear of the lanes, the water, the buildings and the trees (the farm's own land is too full for it);
// the view goes there for the show (the player's tap) and back after; worked out once a visit
let SHOW_SPOT;
function showSpot() {
  if (SHOW_SPOT !== undefined) return SHOW_SPOT;
  const foot = [-3.55, -2.1, 3.22, 1.94], M = 0.4, a = 45 * DEG, c = Math.cos(a), s = Math.sin(a), B = blockers(), v = new THREE.Vector3();
  const trees = [...V.trees.map(t => [t.pos[0], t.pos[2], 0.75 * (t.r || 1.3)]), ...V.bushes.map(b => [b.pos[0], b.pos[2], 0.5 * (b.s || 1)]), ...V.rocks.map(k => [k.pos[0], k.pos[2], 0.3 * (k.s || 1)])];
  const why = SHOW_WHY = {}, no = k => { why[k] = (why[k] || 0) + 1; return false; };
  const fits = (X, Z) => {
    for (let lz = foot[1] - M; lz <= foot[3] + M + 1e-6; lz += 0.35) for (let lx = foot[0] - M; lx <= foot[2] + M + 1e-6; lx += 0.35) {
      const x = X + lx * c + lz * s, z = Z - lx * s + lz * c;
      if (fieldAt(x, z) >= 0) return no('field');
      if (nearLines(V.paths, x, z, V.pathHalf + 0.15) || nearLines(V.streams, x, z, V.streamHalf + 0.6) || inPondAt(x, z, 0.5)) return no('lane');
      if (B.some(b => b.r ? Math.hypot(x - b.c[0], z - b.c[1]) < b.r : (v.set(x, 0, z).applyMatrix4(b.inv), v.x > b.x0 && v.x < b.x1 && v.z > b.z0 && v.z < b.z1))) return no('prop');
      if (trees.some(t => Math.hypot(x - t[0], z - t[1]) < t[2])) return no('tree');
    }
    return true;
  };
  // (u across the screen, v up it): just past the farm's left or right edge, as far up as the first coop, the nearer side
  // first; else past its front edge
  const hc = game.data.coops[0] || HOME_COOP, hu = (hc.x - hc.z) * R2, hv = (-hc.z - hc.x) * R2, out = [];
  for (const side of hu < 0 ? [-1, 1] : [1, -1]) for (let du = 3; du < 12; du += 0.5) for (const dv of [0, -1, 1, -2, 2, -3, 3, -4, 4, -6, 6]) {
    const u = side < 0 ? V.bounds.u[0] - du : V.bounds.u[1] + du, vv = Math.max(V.bounds.v[0] + 3, Math.min(V.bounds.v[1] - 4, hv + dv));
    out.push([u, vv]);
  }
  for (let dv = 2.5; dv < 14; dv += 0.5) for (const du of [0, 2, -2, 4, -4, 6, -6]) out.push([Math.max(V.bounds.u[0] + 3, Math.min(V.bounds.u[1] - 3, hu + du)), V.bounds.v[0] - dv]);
  for (const [u, vv] of out) { const X = (u - vv) * R2, Z = -(u + vv) * R2; if (fits(X, Z)) return (SHOW_SPOT = { x: X, z: Z }); }
  return (SHOW_SPOT = null);
}
// the woods kept out of the show's way (9 Nov 2026, Audrey: "The show section is hidden in the trees"): the tent stands just
// past the farm's edge, where the woods grow, and their round crowns stood between it and the view. For the show the
// trees on the tent's ground and in front of it (nearer the view, up to 8 m: a tall crown in front covers a lot) step
// aside; back once it's over. In the usual view's terms: u across the screen, v up it (as showSpot)
const WOODS_ASIDE = [];
function woodsAside(at) {
  for (const h of WOODS_ASIDE.splice(0)) { h.mesh.setMatrixAt(h.i, h.m); h.mesh.instanceMatrix.needsUpdate = true; }
  if (at) {
    const u0 = (at.x - at.z) * R2, v0 = (-at.z - at.x) * R2, m = new THREE.Matrix4(), p = new THREE.Vector3(), none = new THREE.Matrix4().makeScale(0, 0, 0);
    for (const mesh of WOODS) {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, m); p.setFromMatrixPosition(m);
        const u = (p.x - p.z) * R2, v = (-p.z - p.x) * R2;
        if (Math.abs(u - u0) < 6.2 && v > v0 - 8 && v < v0 + 3.6) { WOODS_ASIDE.push({ mesh, i, m: m.clone() }); mesh.setMatrixAt(i, none); mesh.instanceMatrix.needsUpdate = true; }
      }
    }
  }
  renderer.shadowMap.needsUpdate = true;
}
async function startShowDay(r, list) {
  const at = showSpot(), gb = game.bird(r.bird), real = allBirds.find(x => x.gid === r.bird);
  if (!at || !gb) { gameUI.showResults(list); return; }
  holdBird(null); henOff();
  try { await loadShow(loadGLB, loadJSON); } catch (e) { gameUI.showResults(list); return; }
  const f = gb.sex === 'h';
  SHOWDAY = new ShowDay({ scene, grade: nightGrade, newBird: (...a) => new Bird(...a), plots, allBirds, r: rng([...(r.id + r.bird)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)), at, look: FARMER_LOOK,
    bird: { breed: baseBreed(gb.breed), kind: f ? 'hen' : 'rooster', colour: real ? real.colour : lineColour(gb.breed) }, place: r.place, champTier: r.id[0] !== 'v',
    title: game.t('show_sign_' + r.id[0]), sub: r.id[0] === 'n' ? '' : game.showName(r.id).replace(/ (Village|County) Show$/, '').replace(/^Concours (de |d’|régional du )/, ''),
    hearts: w => spawnHeart(w), say: k => hint(game.t('sd_' + k, { farmer: game.farmerName(), name: gb.name }, f)),
    onEnd: () => { if (SHOWDAY) gameUI.showResults(list); } });
  { const wo = game.outfitWorn(); if (wo !== 'classic' && outfitLoaded(wo)) SHOWDAY.farmer.wear(wo); }      // (in the outfit he wears on the farm)
  SHOWDAY.real = real; if (real) real.root.visible = false;
  woodsAside(at); document.body.classList.add('showday');      // (the trees in front of the tent aside; the corner's buttons put away while it plays)
  if (farmLife) farmLife.group.visible = false;
  showFrom = [view.target.x, view.target.z, view.size, view.az, view.el]; setViewAz(VIEW_AZ0, VIEW_EL0); viewTurn = null;      // (the tent from the usual view)
  const c = SHOWDAY.centre(), asp = innerWidth / Math.max(1, innerHeight); focusOn(c.x, c.z, Math.min(view.max, Math.max(2.25, 6.2 / (2 * asp))));      // (the whole tent across the screen, upright too)
  gameUI.skipBtn(true, () => { if (SHOWDAY) SHOWDAY.skip(); });
  wake(1000);
}
function endShowDay() {
  if (!SHOWDAY) return;
  if (SHOWDAY.real) SHOWDAY.real.root.visible = true;
  if (farmLife) farmLife.group.visible = true;
  SHOWDAY.dispose(); SHOWDAY = null; gameUI.skipBtn(false);
  woodsAside(null); document.body.classList.remove('showday');
  if (showFrom) { setViewAz(showFrom[3] ?? VIEW_AZ0, showFrom[4] ?? VIEW_EL0); focusOn(showFrom[0], showFrom[1], showFrom[2]); showFrom = null; }      // (back to the farm, where the view was, turned as it was)
  wake(300);
}
// ---- Today's jobs (release 1 step 9c; game.js jobs): the clipboard up top; a job done: Collect its reward
function jobsSheet() {
  holdBird(null); henOff(); guideDid('jobs');
  game.lookedAtJobs(); gameUI.refresh();
  gameUI.jobsSheet({ claim: i => {
    const r = game.claimJob(i); if (!r) return;
    hint(game.t('job_claimed', { c: r.coins, xp: r.xp }) + (r.worms ? ' · ' + game.t('jobs_bonus', { n: r.worms }) : '')); gameUI.refresh(); gameUI.bumpCoins(); jobsSheet();
  }, claimAll: () => {      // (all that are done, in one tap)
    const r = game.claimJobs(); if (!r) return;
    hint(game.t('job_claimed', { c: r.coins, xp: r.xp }) + (r.worms ? ' · ' + game.t('jobs_bonus', { n: r.worms }) : '')); gameUI.refresh(); gameUI.bumpCoins(); jobsSheet();
  } });
}
// ---- the pantry (10 Nov 2026; game.js pantry, gameui.js pantrySheet): a shelf sold: its coins, said; the card again
function pantrySheet(note) {
  holdBird(null); henOff();
  gameUI.pantrySheet({ note, sell: (k, all, n) => {
    const r = game.sellShelf(k, all, n); if (!r) return;
    hint(game.t('pantry_sold', { n: r.n.toLocaleString(game.locale()), c: r.coins.toLocaleString(game.locale()) })); gameUI.refresh(); gameUI.bumpCoins(); pantrySheet();
  } });
}
function bookSheet(fromButton = false) {
  holdBird(null); henOff();
  if (fromButton && (game.waitingCoops().length || game.rareWaiting().length)) gameUI.bookTab = 'birds';      // (something waiting there: the breeds first)
  gameUI.bookSheet({ egg: Object.fromEntries(Object.entries(EGG_LOOK).map(([k, v]) => [k, v.c])), place: b => { gameUI.close(); startPlace(b); }, coops: () => coopsSheet(), shelf: b => shelfBuy(b), got: b => shelfGot(b, null), mile: id => {      // (a milestone's step collected: its coins, XP, and at the last its keepsake)
    const r = game.claimMile(id); if (!r) return;
    hint(game.t(r.keepsake ? 'mile_keep' : 'mile_got', { name: game.t('mile_' + id), c: r.coins.toLocaleString(game.locale()), xp: r.xp }));
    gameUI.refresh(); gameUI.bumpCoins(); bookSheet();
  } });
}
// ---- the collector's shelf (21 Nov 2026; game.js SHELF, gameui.js shelfPages): a breed had with coins, or with money (Apple's
// record says so: store.js), said, and its coop straight to place (where its Deluxe garden fits; nowhere yet: it waits in
// the Book, said)
function shelfBuy(b) {
  const r = game.buyShelf(b); if (!r || r.broke) return;
  shelfGot(b, r.price); gameUI.bumpCoins();
}
function shelfGot(b, price) {
  gameUI.close(); gameUI.refresh();
  hint(price === null ? game.t('shelf_paid', { breed: game.bookName(b) }) : game.t('shelf_got', { breed: game.bookName(b), c: price.toLocaleString(game.locale()) }));
  setTimeout(() => startPlace(b), 300);
}
function shelfSheet() { gameUI.bookTab = 'shelf'; bookSheet(); }
// whether a ray meets the farmhouse (its model's box, where the village has it)
let HOUSE_HIT = null;
function farmhouseAt(r) {
  if (!HOUSE_HIT) {
    const fh = V.props.find(p => p.model === 'farmhouse'); if (!fh || !parts.farmhouse) return false;
    const m = place(fh.pos[0], 0, fh.pos[2], fh.deg, fh.s || 1);
    HOUSE_HIT = { m, inv: m.clone().invert(), box: new THREE.Box3().setFromObject(parts.farmhouse) };
  }
  const p = new THREE.Ray().copy(r).applyMatrix4(HOUSE_HIT.inv).intersectBox(HOUSE_HIT.box, new THREE.Vector3());
  farmhouseAt.dist = p ? p.applyMatrix4(HOUSE_HIT.m).distanceTo(r.origin) : Infinity;
  return !!p;
}
const joinNames = n => game.andList(n);
// a forever bird joining her coop on the farm (a rare one kept, her colour's coop there already): as makePlot draws them
function addGameBird(plot, gb) {
  const h = gb.sex === 'r' ? penOf(plot).hens.find(x => x.model === 'rooster') : penOf(plot).hens.filter(x => x.model === 'hen')[plot.birds.filter(b => b.gid && b.kind === 'hen').length % 2];
  const b = new Bird(plot, plot.breed, gb.sex === 'r' ? 'rooster' : 'hen', plot.breed === 'sil' ? silColour(gb.breed) || 'white' : lineColour(gb.breed), h.pos, -h.yaw * DEG + Math.PI, rng(311 + plots.indexOf(plot) * 17 + allBirds.length));
  b.name = gb.name; b.pers = gb.pers; b.gid = gb.id; b.blob = freeBlobs.length ? freeBlobs.pop() : -1;
  if (!b.free(b.root.position.x, b.root.position.z)) { b.pickTarget(); b.root.position.copy(b.target); }
  plot.birds.push(b); allBirds.push(b); heartOver(b);
  return b;
}
function startPlace(breed) {
  if (MOVE.plot || DMOVE.id || inside.open || !game.placeable(breed)) return false;
  const all = placeSpots(breed), spots = hasLooks(baseBreed(breed)) ? all.filter(o => o.w) : all, at = spots[0]; if (!at) { hint(game.t('no_room')); return false; }      // (16 Nov 2026: only where its Deluxe garden fits; nowhere yet: it waits in Your coops for the next field)
  const d = game.draftCoop(breed, at); if (!d) return false;
  const p = makePlot(Math.max(-1, ...plots.map(q => q.index)) + 1, [at.x, 0, at.z], at.deg, d.coop, rng(97 + plots.length), 'coop', d.birds);
  p.draft = d;
  for (const b of p.birds) b.blob = freeBlobs.length ? freeBlobs.pop() : -1;
  rebuildDoors(); rebuildPools();
  startMove(p);
  // (offered only where "Put it here" will take it: its gate opening onto the farm with it there, as placeCoop checks; else
  // the next nearest. 1 Nov: the peafowl's pavilion at level 30 was offered a spot with its gate shut in)
  if (MOVE.plot === p && !gateOpen(p)) {
    let found = false;
    for (const c of spots.slice(1)) { moveTo(c.x, c.z, c.deg, true); if (gateOpen(p)) { found = true; break; } }
    if (!found) moveTo(at.x, at.z, at.deg, true);
    const size = Math.max(view.size, sideways() ? 3.4 : 4.4), v = viewAbove(p.centre.x, p.centre.z, size); focusOn(v[0], v[1], size);
  }
  return true;
}
// room for a coop at sp to grow to its Deluxe look where it stands, and the coops already there to grow to theirs (1 Nov,
// the play-through: coops put where the game suggested were boxed in, and every new look said to move them first)
function roomToGrow(sp, breed, selfId = null, tier = 4) {
  if (!hasLooks(baseBreed(breed))) return true;
  if (!coopSpot(sp, { breed, tier, id: selfId }, true).ok) return false;
  const F = footOf({ breed, tier }), a = sp.deg * DEG, c = Math.cos(a), s = Math.sin(a);
  for (let lz = F.z0; lz < F.z1 + 0.249; lz += 0.5) for (let lx = F.x0; lx < F.x1 + 0.249; lx += 0.5) {
    const px = Math.min(lx, F.x1), pz = Math.min(lz, F.z1), x = sp.x + px * c + pz * s, z = sp.z - px * s + pz * c;
    for (const o of game.data.coops) { if (o.id === selfId || (o.tier || 0) >= 4 || !hasLooks(baseBreed(o.breed))) continue; const [ox, oz] = inSpot(o, x, z); if (rectGap(footOf({ ...o, tier: 4 }), ox, oz) < 0.35) return false; }
  }
  return true;
}
// the biggest look a coop at sp would have room for (its own look at least): 4 is Deluxe
function roomTier(sp, breed, selfId = null, from = 0) {
  if (!hasLooks(baseBreed(breed))) return from;
  for (let t = 4; t > from; t--) if (roomToGrow(sp, breed, selfId, t)) return t;
  return from;
}
// a coop with bigger looks to come, at the look it keeps room for (t, else Deluxe), else null
const grownOf = (gc, t = 4) => gc && hasLooks(baseBreed(gc.breed)) && (gc.tier || 0) < t ? { ...gc, tier: t } : null;
// clear of where the coops will grow to (a decoration offered a spot: not where a coop's next looks would need)
function clearOfGrowth(id, x, z) {
  const f = DECOR_INFO.foot[id], rad = f ? 0.75 * Math.max(-f[0], f[2], -f[1], f[3]) : 0.5;
  return !game.data.coops.some(o => { if ((o.tier || 0) >= 4 || !hasLooks(baseBreed(o.breed))) return false; const [ox, oz] = inSpot(o, x, z); return rectGap(footOf({ ...o, tier: 4 }), ox, oz) < 0.3 + rad; });
}
// whether the coop being placed has its gate open onto the farm where it is now: as placeCoop checks it (what's in its way
// gone, the walking grid made with it there), then the grid as it was
function gateOpen(p) {
  const S = MOVE.spot; if (!S || !S.ok) return false;
  const ids = new Set(S.clear.map(o => o.id)), keep = [V.trees, V.bushes, V.rocks];
  V.trees = V.trees.filter(o => !ids.has(o.id)); V.bushes = V.bushes.filter(o => !ids.has(o.id)); V.rocks = V.rocks.filter(o => !ids.has(o.id));
  rebuildNav(); const ok = !!penSpec(p);
  [V.trees, V.bushes, V.rocks] = keep; rebuildNav();
  return ok;
}
// where a new coop first appears: the nearest spots to the middle of the view where it can stand, facing you, best with
// nothing to clear and its gate onto open ground (a quick look: gateOpen makes sure)
function placeSpots(breed, n = 8, near = null) {
  const self = { breed }, c0 = near || view.target, cx = Math.round(c0.x * 4) / 4, cz = Math.round(c0.z * 4) / 4;
  const Fq = footOf({ breed, tier: 0 }), quick = (x, z) => [[0, 0], [Fq.x0 + 0.04, Fq.z0 + 0.07], [Fq.x1 - 0.04, Fq.z0 + 0.07], [Fq.x0 + 0.04, Fq.z1 - 0.07], [Fq.x1 - 0.04, Fq.z1 - 0.07]].every(([dx, dz]) => owned(fieldAt(x + dx, z + dz)));
  const PQ = hasLooks(breed) ? tierPen(breed, 0) : PEN, gl = [PQ.gate[0] + COOP_SHIFT.x, PQ.pen.max[2] + 0.6 + COOP_SHIFT.z], nav = navGrid(), R = farmReach();
  const gateOk = (x, z, deg) => { const c = Math.cos(deg * DEG), sn = Math.sin(deg * DEG); return !!nav.nearestIn(R, x + gl[0] * c + gl[1] * sn, z - gl[0] * sn + gl[1] * c, 0.6); };
  const found = []; let r0 = -1, open = 0, roomy = 0;      // (on till two spots with room for Deluxe, or well past the first good spot: the roomiest is wanted, 8 Nov 2026)
  // (16 Nov 2026: a coop only goes where its Deluxe garden fits, so the search goes on over the whole farm till there's such a
  // spot: past the first 24 m only spots with that room are looked at)
  let rw = -1;
  for (let r = 0; r < 130 && !(roomy >= 2 && r > r0 + 1) && !(rw >= 0 && r > rw + 10) && !(r0 >= 0 && r > r0 + 24 && roomy > 0); r += 1) for (let k = 0, m = Math.max(1, Math.round(r * 6)); k < m; k++) {
    const a = k / m * Math.PI * 2, x = Math.round((cx + Math.cos(a) * r) * 4) / 4, z = Math.round((cz + Math.sin(a) * r) * 4) / 4;
    if (!quick(x, z)) continue;
    for (const deg of [90, 0, 45, 315, 270, 180, 135, 225]) {      // (16 Nov 2026: every eighth of a turn, the two that face the usual view first: along the lanes there is far more room for a Deluxe garden)
      if (r0 >= 0 && r > r0 + 24 && !roomToGrow({ x, z, deg }, breed)) continue;
      if (!coopSpot({ x, z, deg }, self, true).ok) continue;      // (quickly first: the whole look, with what's to clear, only for the spots kept)
      const S = { clear: [] };
      if (r0 < 0) r0 = r;
      const g = gateOk(x, z, deg), t = g && roomToGrow({ x, z, deg }, breed) ? 4 : 0, w = t === 4; if (g) open++; if (w) { roomy++; if (rw < 0) rw = r; }      // (Deluxe or not: nothing between counts any more)
      found.push({ x, z, deg, r, n: S.clear.length, g, t, w });
    }
  }
  const far = o => o.r + (o.deg === 90 || o.deg === 0 ? 0 : o.deg === 45 || o.deg === 315 ? 3 : 6);
  found.sort((a, b) => (b.g - a.g) || (b.t - a.t) || (far(a) - far(b)) || (a.n - b.n));      // (the roomiest to grow first: Deluxe where the farm has room for it, 8 Nov 2026)
  return found.slice(0, n).map(o => ({ x: o.x, z: o.z, deg: o.deg, w: o.w, t: o.t, g: o.g }));
}
function dropPlot(p) {
  for (const b of [...p.birds]) removeBird(b);
  p.group.removeFromParent();
  const i = plots.indexOf(p); if (i >= 0) plots.splice(i, 1);
  rebuildDoors(); rebuildPools();
}
// a coop put down where the farmer was walking: he steps out of its way (to the nearest open ground, in its puff), and
// whatever he was off to do he thinks again about with the farm as it is now
function clearWalkers(p) {
  if (!farmLife || farmLife.home) return;
  const L = farmLife, at = L.pos, [lx, lz] = inSpot(spotOf(p.gc), at.x, at.z);
  if (rectGap(footOf(p.gc), lx, lz) < 0.5 || rectGap(apronOf(p.gc), lx, lz) < 0.2 || !navGrid().freeAt(at.x, at.z)) {
    const f = navGrid().nearestIn(farmReach(), at.x, at.z, 5);
    if (f) { at.x = f[0]; at.z = f[1]; }
  }
  if (L.task && !/^(out|home|pen)$/.test(L.task.name)) L.task = null;
}
// a tree, bush or rock cleared: it shrinks away in a puff of leaves (or dust)
const CLEARING = [];
const HOPS = [], LANDING = new Set();      // (bushes on their way to a new place; their ids, not drawn there till they land)
// (from buildNature, once the save has what was cleared: where each hopping bush is going)
function aimHops() {
  for (const H of HOPS) { if (H.to) continue; const b = V.bushes.find(x => x.moved && x.id === H.o.id);
    if (b) H.to = [b.pos[0], b.pos[2]]; else { H.dead = true; LANDING.delete(H.o.id); H.g.removeFromParent(); clearAway(H.o, true); } }
  for (let i = HOPS.length - 1; i >= 0; i--) if (HOPS[i].dead) HOPS.splice(i, 1);
}
function tickHops(dt) {
  if (!HOPS.length) return;
  let landed = false;
  for (let i = HOPS.length - 1; i >= 0; i--) {
    const H = HOPS[i]; if (!H.to) { H.wait = (H.wait || 0) + dt; if (H.wait > 2) { LANDING.delete(H.o.id); H.g.removeFromParent(); HOPS.splice(i, 1); landed = true; } continue; }      // (never aimed: put down where it is to be)
    const far = Math.hypot(H.to[0] - H.o.pos[0], H.to[1] - H.o.pos[2]), T = 0.55 + Math.min(0.6, far * 0.06);
    H.t += dt; const k = Math.min(1, H.t / T), e = k * k * (3 - 2 * k), up = Math.sin(Math.PI * k) * (0.7 + Math.min(1.1, far * 0.12));
    H.g.position.set(H.o.pos[0] + (H.to[0] - H.o.pos[0]) * e, up, H.o.pos[2] + (H.to[1] - H.o.pos[2]) * e);
    const sq = k < 0.12 ? 1 - k * 1.6 : k > 0.9 ? 1 - (1 - k) * 2 * 0.25 : 1.06; H.g.scale.set(H.base.x * (2 - sq > 1.25 ? 1.25 : 2 - sq), H.base.y * sq, H.base.z * (2 - sq > 1.25 ? 1.25 : 2 - sq));
    if (k >= 1) { H.g.removeFromParent(); LANDING.delete(H.o.id); HOPS.splice(i, 1); landed = true; bitsAt(new THREE.Vector3(H.to[0], 0.1, H.to[1]), 6, '#9fcf78', { speed: 0.9, up: 1.0, life: 0.7, size: 0.05 }); }
  }
  if (landed) { buildNature(); renderer.shadowMap.needsUpdate = true; }
  wake(200);
}
let PUFF_TEX = null;
function clearAway(o, puff = false) {
  const g = new THREE.Group(), base = new THREE.Vector3();
  for (const m of meshesOf(parts[o.model])) { const k = new THREE.Mesh(m.geometry, m.material); k.matrixAutoUpdate = false; k.matrix.copy(m.matrixWorld); k.castShadow = true; k.receiveShadow = true; g.add(k); }
  natureMatrix(o).decompose(g.position, g.quaternion, g.scale); base.copy(g.scale); scene.add(g);
  // (17 Nov 2026, Audrey: "I moved a coop and it killed a bush. Better if the bush just moves": a bush isn't puffed away any
  // more: it hops, in sight, to the place replantBushes gives it; only one with nowhere to go on the whole farm puffs)
  if (GAME_MODE && o.id[0] === 'b' && !puff) { HOPS.push({ o, g, base, t: 0, to: null }); LANDING.add(o.id); wake(1500); return; }
  if (!PUFF_TEX) PUFF_TEX = fxTexture64(64, c => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(32, 32, 30, 0, Math.PI * 2); c.fill(); });
  const mat = new THREE.SpriteMaterial({ map: PUFF_TEX, color: o.id[0] === 'r' ? '#d8cfbf' : o.id[0] === 't' ? '#8cc26a' : '#9fcf78', transparent: true, depthWrite: false });
  const R = rng(o.pos[0] * 131 + o.pos[2] * 71), H = o.id[0] === 't' ? (o.h || 3) * 0.55 : o.id[0] === 'b' ? 0.45 : 0.2, bits = [];
  for (let i = 0; i < (o.id[0] === 't' ? 16 : 9); i++) {
    const sp = new THREE.Sprite(mat), a = R() * Math.PI * 2, up = R();
    sp.position.set(o.pos[0], H * (0.3 + 0.7 * up), o.pos[2]); sp.scale.setScalar(0.01);
    bits.push({ sp, v: new THREE.Vector3(Math.cos(a) * (0.6 + R()), 0.4 + R() * 0.8, Math.sin(a) * (0.6 + R())), s: (o.id[0] === 't' ? 0.5 : 0.28) * (0.7 + R() * 0.6) });
    scene.add(sp);
  }
  CLEARING.push({ g, base, t: 0, bits, mat });
}
function tickClearing(dt) {
  tickHops(dt); tickDecHops(dt);
  for (let i = CLEARING.length - 1; i >= 0; i--) {
    const C = CLEARING[i]; C.t += dt;
    if (C.t < 0) continue;                             // (waiting its turn)
    const k = Math.max(0.001, 1 - Math.min(1, C.t / 0.55) ** 2); C.g.scale.copy(C.base).multiplyScalar(k);
    const u = Math.min(1, C.t / 1.1);
    for (const b of C.bits) { b.sp.position.addScaledVector(b.v, dt); b.v.multiplyScalar(1 - dt * 2.2); b.sp.scale.setScalar(b.s * (0.4 + u)); }
    C.mat.opacity = 0.9 * (1 - u) * Math.min(1, C.t / 0.08);
    if (C.t >= 1.1) { C.g.removeFromParent(); for (const b of C.bits) b.sp.removeFromParent(); C.mat.dispose(); CLEARING.splice(i, 1); }
  }
  if (CLEARING.length) wake(100);
}
// ---- decorations on the farm (release 1 step 9d; Audrey, 25 Oct: "Decorations and outfits (Recommended)"). The shop
// (tap your coins at the top: "Decorate your farm", game.js DECOR) has the 2D game's eight, each from its level. Bought, it
// appears at the nearest good spot to the view and is moved like a coop: dragged about, or a tap where it should go, then
// "Put it here" (paid for then: Cancel costs nothing). Anywhere on your own land: never on a lane or in the water, over a
// building, a coop or another decoration, and never shutting off the way to a coop's gate; trees, bushes and rocks in the
// way are cleared (in their puff, for good, like a coop's). The duck house goes straight onto the pond, where the village
// has it (the ducks sleep in it from that night). Tap one on the farm: its card, Move. Each stands as its own copy (not in
// a batch: they come and go and move), facing the player like the village's; everyone walks round them; the life round
// them is the village's (bees, butterflies, birds at the bath, the cockerel's glints, the music, the windmill's sails)
const DEC = { items: {}, lifeRoot: null };                   // items[id]: { group, prop (its V.props entry), d (its decorList entry) }
const DMOVE = { id: null, item: null, buy: false, from: null, at: null, spot: null, foot: null, drag: null, moved: false, nav: false, grassAt: 0, grass: false };
// how far (lx, lz: in its own frame) a point is outside its footprint (round ones: their circle; the bandstand's steps too)
function decGap(id, lx, lz) {
  const f = DECOR_INFO.foot[id], R = DECOR_ROUND[id];
  if (R && !(id === 'bandstand' && Math.abs(lx) < 0.5 && lz > 0)) return Math.max(0, Math.hypot(lx, lz) - R);
  return Math.hypot(Math.max(f[0] - lx, 0, lx - f[2]), Math.max(f[1] - lz, 0, lz - f[3]));
}
const decSp = (x, z, deg = 45) => ({ x, z, deg });
// whether (x, z) is under one of the farm's decorations (where the save has them, and where one's being moved to)
function underDecor(x, z, m = 0) {
  if (!GAME_MODE || !game.data || !DECOR_INFO) return false;
  for (const o of game.data.decor || []) { if (o.x === undefined || o.x === null) continue; const [lx, lz] = inSpot(decSp(o.x, o.z), x, z); if (decGap(o.id, lx, lz) <= m) return true; }
  const W = game.data.wheat;                                // (and the wheat field)
  if (W && W.x !== null && DECOR_INFO.foot.wheat) { const [lx, lz] = inSpot(decSp(W.x, W.z, W.deg), x, z); if (decGap('wheat', lx, lz) <= m) return true; }
  const W2 = game.data.wheat2;                              // (and the second one)
  if (W2 && W2.x !== null && DECOR_INFO.foot.wheat) { const [lx, lz] = inSpot(decSp(W2.x, W2.z, W2.deg), x, z); if (decGap('wheat', lx, lz) <= m) return true; }
  const K = game.kennel();                                  // (and the dog's kennel)
  if (K && K.x !== null && DECOR_INFO.foot.kennel) { const [lx, lz] = inSpot(decSp(K.x, K.z, KENNEL_DEG), x, z); if (decGap('kennel', lx, lz) <= m) return true; }
  const G = game.data.garden;                               // (and the vegetable garden)
  if (G && G.x !== null && DECOR_INFO.foot.garden) { const [lx, lz] = inSpot(decSp(G.x, G.z, G.deg), x, z); if (decGap('garden', lx, lz) <= m) return true; }
  if (DMOVE.id && DMOVE.at) { const [lx, lz] = inSpot(decSp(DMOVE.at.x, DMOVE.at.z, DMOVE.at.deg), x, z); if (decGap(DMOVE.id, lx, lz) <= m) return true; }
  return false;
}
// a decoration at (x, z): whether it can stand there and if not why, and the trees, bushes and rocks to clear
function decorSpot(id, x, z, deg = 45) {
  const f = DECOR_INFO.foot[id], sp = decSp(x, z, deg), a = deg * DEG, c = Math.cos(a), s = Math.sin(a), B = blockers(), v = new THREE.Vector3();
  const self = DEC.items[id] && DEC.items[id].prop;
  let land = false, lane = false, room = false;
  for (let lz = f[1]; lz < f[3] + 0.124; lz += 0.25) for (let lx = f[0]; lx < f[2] + 0.124; lx += 0.25) {
    const px = Math.min(lx, f[2]), pz = Math.min(lz, f[3]);
    if (decGap(id, px, pz) > 0.01) continue;
    const wx = x + px * c + pz * s, wz = z - px * s + pz * c, fi = fieldAt(wx, wz);
    if (fi < 0) {
      if (nearLines(V.paths, wx, wz, V.pathHalf + 0.02)) lane = true;
      else if (nearLines(V.paths, wx, wz, V.pathHalf + 0.4)) { /* its verge */ }
      else if (nearLines(V.streams, wx, wz, V.streamHalf + 0.5) || inPondAt(wx, wz, 0.5)) lane = true; else land = true;
    } else if (!owned(fi)) land = true;
    if (!room) for (const b of B) {
      if ((b.p && b.p === self) || b.fixed === id) continue;
      if (b.r) { if (Math.hypot(wx - b.c[0], wz - b.c[1]) < b.r) { room = true; break; } continue; }
      v.set(wx, 0, wz).applyMatrix4(b.inv); if (v.x > b.x0 && v.x < b.x1 && v.z > b.z0 && v.z < b.z1) { room = true; break; }
    }
    if (!room) for (const o of game.data.coops) { const [ox, oz] = inSpot(o, wx, wz); if (rectGap(footOf(o), ox, oz) < 0.3 || rectGap(apronOf(o), ox, oz) < 0.3) { room = true; break; } }
  }
  const clear = [], hits = (o, r) => { const [lx, lz] = inSpot(sp, o.pos[0], o.pos[2]); return decGap(id, lx, lz) < r; };
  for (const t of V.trees) if (hits(t, 0.75 * (t.r || 1.3))) clear.push(t);
  for (const b of V.bushes) if (hits(b, 0.46 * (b.s || 1) + 0.05)) clear.push(b);
  for (const k of V.rocks) if (hits(k, 0.2 * (k.s || 1) + 0.05)) clear.push(k);
  const why = lane ? 'dec_bad_lane' : land ? 'dec_bad_land' : room ? 'dec_bad_room' : null;
  return { ok: !why, why, clear };
}
// the nearest good spot to (cx, cz), best with nothing to clear, and (way: when it's offered to be put down) the way to
// every coop's gate still open with it there
function decorFreeNear(id, cx, cz, far = 40, way = false, degs = [45], grow = false) {
  // (grow: a spot offered for a new one: best clear of where the coops will grow, nearby; else the nearest as before)
  if (grow === true) return decorFreeNear(id, cx, cz, Math.min(far, 16), way, degs, 'only') || (far > 16 && decorFreeNear(id, cx, cz, far, way, degs, 'only')) || decorFreeNear(id, cx, cz, far, way, degs);
  cx = Math.round(cx * 4) / 4; cz = Math.round(cz * 4) / 4;
  const no = new Set();
  for (let tries = 0; tries < 6; tries++) {
    let best = null, until = far;
    for (let r = 0; r < Math.min(far, until) && !(best && !best.n); r += 1) for (let k = 0, n = Math.max(1, Math.round(r * 6)); k < n && !(best && !best.n); k++) {
      const a = k / n * Math.PI * 2, x = Math.round((cx + Math.cos(a) * r) * 4) / 4, z = Math.round((cz + Math.sin(a) * r) * 4) / 4;
      if (!owned(fieldAt(x, z)) || no.has(x + ',' + z)) continue;
      for (const deg of degs) {                             // (the wheat field: either way round)
        const S = decorSpot(id, x, z, deg);
        if (S.ok && (grow !== 'only' || clearOfGrowth(id, x, z)) && (!best || S.clear.length < best.n)) { if (!best) until = r + 3; best = { x, z, deg, n: S.clear.length }; if (!best.n) break; }      // (a few steps further for one with nothing to clear)
      }
    }
    if (!best) return null;
    if (!way || decorWayOk(id, best.x, best.z, best.deg)) return { x: best.x, z: best.z, deg: best.deg };
    for (let dx = -1; dx <= 1; dx += 0.25) for (let dz = -1; dz <= 1; dz += 0.25) no.add((best.x + dx) + ',' + (best.z + dz));      // (and not just beside it)
  }
  return null;
}
// whether with it at (x, z) the farmer can still get to every coop's gate (the walking grid made with it there, then as it was)
function decorWayOk(id, x, z, deg = 45) {
  if (id === 'wheat' || id === 'wheat2') return true;       // (the fields can be walked over)
  const it = DEC.items[id], tmp = it ? null : { model: id, pos: [x, 0, z], deg, s: 1, decor: true, own: true }, old = it && it.prop.pos;
  if (tmp) V.props.push(tmp); else it.prop.pos = [x, 0, z];
  rebuildNav();
  const ok = !gamePlots().some(p => !penSpec(p));
  if (tmp) V.props.splice(V.props.indexOf(tmp), 1); else it.prop.pos = old;
  rebuildNav();
  return ok;
}
// the duck house on the pond: along its long axis, at the end away from the dock (as in the village)
function duckHouseSpot() {
  const P = V.pond, c = P.center, dock = V.props.find(p => p.model === 'dock');
  const e1 = [c[0] + P.axisU[0] * 0.42, c[2] + P.axisU[2] * 0.42], e2 = [c[0] - P.axisU[0] * 0.42, c[2] - P.axisU[2] * 0.42];
  return !dock || Math.hypot(e1[0] - dock.pos[0], e1[1] - dock.pos[2]) > Math.hypot(e2[0] - dock.pos[0], e2[1] - dock.pos[2]) ? e1 : e2;
}
// the farm opening: every decoration where it can stand (a spot that's no good any more, or none: the nearest good one),
// what's under them cleared
function settleDecor() {
  if (!game.data.decor) game.data.decor = [];
  if (!DECOR_INFO) return;
  let changed = false;
  const gone = new Set(game.data.cleared);
  for (const o of game.data.decor) {
    if (DECOR[o.id].pond || !DECOR_INFO.foot[o.id] || !parts[o.id]) continue;
    if (o.x === null || o.z === null || !decorSpot(o.id, o.x, o.z).ok) {
      const hc = game.data.coops[0] || HOME_COOP, f = o.x !== null && o.z !== null ? decorFreeNear(o.id, o.x, o.z) : decorFreeNear(o.id, hc.x + 3, hc.z + 3);
      if (f) { o.x = f.x; o.z = f.z; } else { o.x = o.z = null; }
      changed = true;
    }
    if (o.x === null) continue;
    for (const t of decorSpot(o.id, o.x, o.z).clear) if (!gone.has(t.id)) { gone.add(t.id); game.data.cleared.push(t.id); changed = true; }
    V.trees = V.trees.filter(t => !gone.has(t.id)); V.bushes = V.bushes.filter(t => !gone.has(t.id)); V.rocks = V.rocks.filter(t => !gone.has(t.id));
    addDecor(o.id, o.x, o.z);                                 // (in V.props: the next one keeps clear of it)
  }
  // the wheat field: on your land from the start, a little way out from the farmhouse (Audrey: "On your land from
  // the start"), on the side of the farmhouse that faces you; a spot that's no good any more: the nearest good one
  const W = game.wheat();
  if (DECOR_INFO.foot.wheat) {
    if (W.x !== FIXED.wheat.x || W.z !== FIXED.wheat.z || W.deg !== FIXED.wheat.deg) { Object.assign(W, FIXED.wheat); changed = true; }      // (16 Nov 2026: its fixed place)
    if (W.x !== null) {
      for (const t of decorSpot('wheat', W.x, W.z, W.deg).clear) if (!gone.has(t.id)) { gone.add(t.id); game.data.cleared.push(t.id); changed = true; }
      V.trees = V.trees.filter(t => !gone.has(t.id)); V.bushes = V.bushes.filter(t => !gone.has(t.id)); V.rocks = V.rocks.filter(t => !gone.has(t.id));
      addDecor('wheat', W.x, W.z, W.deg);
    }
    // (the second field, bought: where the save has it, or the nearest good spot to it)
    { const F2 = FIXED.wheat2; for (const t of decorSpot('wheat2', F2.x, F2.z, F2.deg).clear) if (!gone.has(t.id)) { gone.add(t.id); game.data.cleared.push(t.id); changed = true; } V.trees = V.trees.filter(t => !gone.has(t.id)); V.bushes = V.bushes.filter(t => !gone.has(t.id)); V.rocks = V.rocks.filter(t => !gone.has(t.id)); }      // (the second field's place kept clear from the start)
    const W2 = game.wheat(1);
    if (W2) {
      if (W2.x !== FIXED.wheat2.x || W2.z !== FIXED.wheat2.z || W2.deg !== FIXED.wheat2.deg) { Object.assign(W2, FIXED.wheat2); changed = true; }
      if (W2.x !== null) {
        for (const t of decorSpot('wheat2', W2.x, W2.z, W2.deg).clear) if (!gone.has(t.id)) { gone.add(t.id); game.data.cleared.push(t.id); changed = true; }
        V.trees = V.trees.filter(t => !gone.has(t.id)); V.bushes = V.bushes.filter(t => !gone.has(t.id)); V.rocks = V.rocks.filter(t => !gone.has(t.id));
        addDecor('wheat2', W2.x, W2.z, W2.deg);
      }
    }
  }
  settleGarden(gone) && (changed = true);
  // the dog's kennel (release 3): where the save has it, or the nearest good spot to it (none: near the farmhouse)
  const K = game.data.animals && game.data.animals.dog;
  if (K && DECOR_INFO.foot.kennel && parts.kennel) {
    if (K.x === null || K.z === null || !decorSpot('kennel', K.x, K.z, KENNEL_DEG).ok) {
      const fh = V.props.find(p => p.model === 'farmhouse'), vl = Math.hypot(VIEW_DIR.x, VIEW_DIR.z), c = fh ? [fh.pos[0] + VIEW_DIR.x / vl * 4, fh.pos[2] + VIEW_DIR.z / vl * 4] : [HOME_COOP.x, HOME_COOP.z];
      const f = decorFreeNear('kennel', K.x !== null && K.z !== null ? K.x : c[0], K.x !== null && K.z !== null ? K.z : c[1], 40, false, [KENNEL_DEG]);
      if (f) { K.x = f.x; K.z = f.z; } else { K.x = K.z = null; }
      changed = true;
    }
    if (K.x !== null) {
      for (const t of decorSpot('kennel', K.x, K.z, KENNEL_DEG).clear) if (!gone.has(t.id)) { gone.add(t.id); game.data.cleared.push(t.id); changed = true; }
      V.trees = V.trees.filter(t => !gone.has(t.id)); V.bushes = V.bushes.filter(t => !gone.has(t.id)); V.rocks = V.rocks.filter(t => !gone.has(t.id));
      addDecor('kennel', K.x, K.z, KENNEL_DEG);
    }
  }
  if (changed) game.save();
}
// its own copy of the model (and the windmill's sails), not yet anywhere
function decorModel(id) {
  const g = new THREE.Group(); g.matrixAutoUpdate = false;
  if (id === 'wheat' || id === 'wheat2') {                  // (a wheat field: its bed, and its wheat in the four stages)
    g.userData.wheat = wheat(null, 4.4, 2.4, g);      // (its own soft-edged ploughed ground, not the village model's bed)
    return g;
  }
  if (id === 'garden') g.userData.beds = gardenBeds(g);      // (the vegetable garden: each bed's signs and crops, shown as they grow)
  if (id === 'kennel') {                                    // (the dog's kennel: his name on the board over the door)
    kennelBoard = kennelBoard || nameBoard(); const [bx, by] = KENNEL.board;
    kennelBoard.mesh.position.set(bx + 0.003, by, 0); kennelBoard.mesh.rotation.y = Math.PI / 2; g.add(kennelBoard.mesh);
    kennelBoard.draw(dogName);
    if (document.fonts && document.fonts.load) document.fonts.load('600 40px Fredoka').then(() => kennelBoard.draw(dogName)).catch(() => {});
  }
  for (const m of meshesOf(parts[id])) {
    if (m.material && m.material.name === 'glass') { m.material.transparent = true; m.material.opacity = 0.34; m.material.depthWrite = false; }
    nightGrade(m.material);
    const k = new THREE.Mesh(m.geometry, m.material); k.matrixAutoUpdate = false; k.matrix.copy(m.matrixWorld); k.castShadow = true; k.receiveShadow = true; g.add(k);
  }
  if (id === 'windmill' && parts.sails && DECOR_INFO.hub) {
    const w = new THREE.Group(), s = part('sails'); w.add(s); w.position.fromArray(DECOR_INFO.hub);
    s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; nightGrade(o.material); } });
    g.add(w); g.userData.sails = w;
  }
  if (id === 'fountain') fountainWater(g);                  // (its water, moving: fountainMat)
  if (id === 'tree_house') g.userData.swing = treeSwing(g, nightGrade);      // (its swing, swaying: tickDecor)
  if (id === 'hot_air_balloon') g.userData.balloon = balloonParts(g, nightGrade);      // (its balloon bobbing, its pennant: tickDecor)
  if (id === 'clock_tower') g.userData.clock = clockParts(g, nightGrade);      // (its hands at the farm's time, its bell on the hour: tickDecor)
  return g;
}
// the Tree House's swing (decor.glb tree_house_swing, about the point it hangs from: grand.py SWING_AT), put in its group;
// swayed in the breeze, a little more in the gusts (swingSway)
function treeSwing(g, grade) {
  if (!parts.tree_house_swing) return null;
  const w = new THREE.Group(), s = part('tree_house_swing'); w.add(s); w.position.fromArray(SWING_AT);
  s.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (grade) grade(o.material); } });
  g.add(w); return w;
}
// the Hot-Air Balloon's balloon and basket (decor.glb hot_air_balloon_float, about the middle of the basket's floor, BALLOON_AT
// up) and its pennant (hot_air_balloon_flag, about its pole's top, BALLOON_FLAG in the balloon's own frame), put in its group;
// bobbed and fluttered by balloonMove (on the farm from decorlife.js balloon: its burner's flame goes with it there)
function balloonParts(g, grade) {
  if (!parts.hot_air_balloon_float) return null;
  const up = new THREE.Group(), b = part('hot_air_balloon_float'); up.add(b); up.position.y = BALLOON_AT;
  const fl = new THREE.Group(); if (parts.hot_air_balloon_flag) fl.add(part('hot_air_balloon_flag')); fl.position.fromArray(BALLOON_FLAG); up.add(fl);
  let env = null;      // (its envelope's own material: it glows warm from inside while the burner's lit, seen from above as the flame isn't)
  up.traverse(o => { if (o.isMesh) { if (o.material && o.material.name === 'satin' && o.material.emissive) { o.material = env = o.material.clone(); } o.castShadow = true; o.receiveShadow = true; if (grade) grade(o.material); } });
  g.add(up); return { up, fl, env };
}
// the Clock Tower's hands, drawn here (black, on each of its four faces, CLOCK_FACE out from its middle, CLOCK_Z up), turned to
// the farm's own time; its bell (decor.glb clock_tower_bell, about where it hangs: CLOCK_BELL) swings for a few seconds on
// the hour (clockMove)
function clockParts(g, grade) {
  const mat = new THREE.MeshLambertMaterial({ color: '#1f2226' }); if (grade) grade(mat);
  const hand = (len, w) => { const geo = new THREE.BoxGeometry(w, len + 0.04, 0.012); geo.translate(0, len / 2 - 0.02, 0); const m = new THREE.Mesh(geo, mat); m.castShadow = false; return m; };
  const faces = [];
  for (let k = 0; k < 4; k++) {
    const a = k * Math.PI / 2, f = new THREE.Group(); f.position.set(Math.sin(a) * CLOCK_FACE, CLOCK_Z, Math.cos(a) * CLOCK_FACE); f.rotation.y = a;
    const hr = hand(0.2, 0.03), mn = hand(0.31, 0.02); mn.position.z = 0.012; f.add(hr, mn); g.add(f); faces.push({ hr, mn });
  }
  let bell = null;
  if (parts.clock_tower_bell) { bell = new THREE.Group(); const b = part('clock_tower_bell'); bell.add(b); bell.position.fromArray(CLOCK_BELL); b.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (grade) grade(o.material); } }); g.add(bell); }
  return { faces, bell, ring: 0, hour: null };
}
function clockMove(C, h, dt) {
  if (!C) return;
  const hr = -((h % 12) / 12) * Math.PI * 2, mn = -(h % 1) * Math.PI * 2;
  for (const f of C.faces) { f.hr.rotation.z = hr; f.mn.rotation.z = mn; }
  const H = Math.floor(h); if (C.hour !== null && H !== C.hour) C.ring = 4.5; C.hour = H;      // (on the hour: its bell)
  if (C.bell) { if (C.ring > 0) { C.ring = Math.max(0, C.ring - dt); const t = 4.5 - C.ring; C.bell.rotation.x = Math.sin(t * 5.2) * 0.55 * Math.exp(-t * 0.55) * Math.min(1, t * 3); } else C.bell.rotation.x = 0; }
}
function balloonMove(B, s, k = 0) {
  if (!B) return; B.up.position.y = BALLOON_AT + s.y; B.up.rotation.set(s.rx, 0, s.rz); B.fl.rotation.y = s.flag;
  if (B.env) { B.env.emissive.setRGB(1, 0.55, 0.22); B.env.emissiveIntensity = k * (0.22 + 1.25 * DAY.glow.value); }
}
function swingSway(w, t) { if (w) w.rotation.x = Math.sin(t * 1.7) * (0.07 + 0.05 * Math.max(0, Math.sin(t * 0.23))) + Math.sin(t * 0.61) * 0.025; }
// one on the farm: drawn, in everyone's way (V.props), and tappable (decorList); its life is made again with the rest's
function addDecor(id, x, z, deg = 45) {
  let it = DEC.items[id];
  if (!it) {
    const box = id === 'wheat' || id === 'wheat2' ? new THREE.Box3(new THREE.Vector3(-2.2, 0, -1.2), new THREE.Vector3(2.2, 0.6, 1.2)) : id === 'garden' ? new THREE.Box3(new THREE.Vector3(GARDEN_FOOT[0], 0, GARDEN_FOOT[1]), new THREE.Vector3(GARDEN_FOOT[2], 0.45, GARDEN_FOOT[3])) : new THREE.Box3().setFromObject(parts[id]);
    it = DEC.items[id] = { group: decorModel(id), prop: { model: id === 'wheat' || id === 'wheat2' ? 'wheat_field' : id, pos: [x, 0, z], deg, s: 1, decor: true, own: true }, d: { model: id, box } };
    scene.add(it.group); V.props.push(it.prop);
  }
  setDecorAt(it, x, z, deg);
  return it;
}
function setDecorAt(it, x, z, deg = 45) {
  const m = place(x, 0, z, deg, 1);
  it.group.matrix.copy(m); it.group.matrixWorldNeedsUpdate = true;
  it.prop.pos = [x, 0, z]; it.prop.deg = deg; Object.assign(it.d, { pos: [x, z], deg, m, wb: it.d.box.clone().applyMatrix4(m).expandByScalar(0.6) });
  BLOCKERS = null; decorSpots = null;
  renderer.shadowMap.needsUpdate = true; wake(500);
}
function dropDecor(id) {
  const it = DEC.items[id]; if (!it) return;
  it.group.removeFromParent();
  const i = V.props.indexOf(it.prop); if (i >= 0) V.props.splice(i, 1);
  const k = decorList.indexOf(it.d); if (k >= 0) decorList.splice(k, 1);
  delete DEC.items[id]; BLOCKERS = null; decorSpots = null;
}
// what's drawn as the save has it (the farm opening, and after each change): the duck house on the pond; the windmill's
// sails turning; the life round them all
function syncDecor() {
  if (!GAME_MODE || !game.data || !DECOR_INFO) return;
  for (const o of game.data.decor) {
    if (!parts[o.id]) continue;
    const at = DECOR[o.id].pond ? duckHouseSpot() : o.x === null ? null : [o.x, o.z];
    if (!at) continue;
    const it = addDecor(o.id, at[0], at[1]);
    if (!decorList.includes(it.d)) decorList.push(it.d);
  }
  const W = game.wheat();                                   // (the wheat field, as the save has it)
  if (W.x !== null && DECOR_INFO.foot.wheat && !(DMOVE.id === 'wheat')) { addDecor('wheat', W.x, W.z, W.deg); FIELD.f[0].shown = ''; }
  const W2 = game.wheat(1); if (W2 && W2.x !== null && DECOR_INFO.foot.wheat && DMOVE.id !== 'wheat2') { addDecor('wheat2', W2.x, W2.z, W2.deg); FIELD.f[1].shown = ''; }
  tickWheat();
  const G = FIXED.garden;           // (the kitchen garden, in its fixed place)
  if (parts.garden && DECOR_INFO.foot.garden) { const it = addDecor('garden', G.x, G.z, G.deg); if (!decorList.includes(it.d)) decorList.push(it.d); GARDEN_UI.shown = []; tickGarden(); }
  const K = game.kennel();                                  // (the dog's kennel, as the save has it)
  if (K && K.x !== null && parts.kennel && DECOR_INFO.foot.kennel && DMOVE.id !== 'kennel') { const it = addDecor('kennel', K.x, K.z, KENNEL_DEG); if (!decorList.includes(it.d)) decorList.push(it.d); }
  const w = DEC.items.windmill; sails = w ? w.group.userData.sails || null : null;
  decorLifeAgain();
}
// the bees, butterflies, bath birds, glints and music: made again for the decorations there are (skip: one being moved)
function decorLifeAgain(skip = null) {
  if (DEC.lifeRoot) {
    DEC.lifeRoot.removeFromParent();
    DEC.lifeRoot.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { if (m.map) m.map.dispose(); m.dispose(); } });
    DEC.lifeRoot = null; decorLife = null;
  }
  const list = decorList.filter(d => d.model !== skip);
  if (!list.length || params.has('nolife')) return;
  DEC.lifeRoot = new THREE.Group(); scene.add(DEC.lifeRoot);
  decorLife = new DecorLife(DEC.lifeRoot, list, { grade: nightGrade, hour: () => DAY.hour, toCam: VIEW_DIR }, rng(91));
}
// the duck house bought: the ducks' house from tonight, its raft for whoever swims to keep clear of
function duckHouseOn() {
  const dh = DEC.items.duckhouse; if (!dh || !duckFlock || duckFlock.house) return;
  const hv = new THREE.Vector3(), hinv = dh.d.m.clone().invert();
  duckFlock.setHouse({ local: (x, z) => { hv.set(x, 0, z).applyMatrix4(hinv); return [hv.x, hv.z]; }, world: (lx, lz) => { hv.set(lx, 0, lz).applyMatrix4(dh.d.m); return [hv.x, hv.z]; } });
  if (GEESE_OPTS && GEESE_OPTS.avoid) GEESE_OPTS.avoid.push(...decorAvoid());
  duckFlock.places();
}
// ---- the shop, and a decoration's card
function shopSheet(tab = 'decor') {
  if (DMOVE.id || MOVE.plot) return;
  holdBird(null); henOff(); guideDid('shop');
  gameUI.shopSheet(shopHands(), tab);
}
// (the shop's Coops shelf, 23 Nov 2026: a seasonal building bought, or moved into, from there, as from its coop's card; the view to it)
function shopCoop(id) { const p = gamePlots().find(x => x.gc && x.gc.id === id); return p || null; }
function shopTheme(id, t, how) {
  const p = shopCoop(id); if (!p) return;
  if (themeCoop(p, t, how) && how !== 'pay') { gameUI.close(); const w = p.frame.localToWorld(new THREE.Vector3()); focusOn(w.x, w.z, Math.min(view.size, sideways() ? 2.6 : 3.4)); }
  else if (themeWhy === 'room') { gameUI.close(); coopCard(p); }
}
function shopHands() { return { coops: true, theme: (id, t, how) => shopTheme(id, t, how), preview: (kind, id, t) => shopPreview(kind, id, t), buy: id => buyDecor(id), move: id => { gameUI.close(); startDecor(id); }, outfits: true, shelf: b => shelfBuy(b), got: b => shelfGot(b, null), place: b => { gameUI.close(); startPlace(b); }, buyOutfit: id => buyOutfit(id), wear: id => wearOutfit(id), buyAnimal: id => buyAnimal(id), see: id => seeAnimal(id), buyDress: id => buyDress(id),
  moveKennel: () => { gameUI.close(); startDecor('kennel'); }, rename: () => { gameUI.close(); if (farmDog) openDogName(); } }; }
// ---- the animals (the shop's Animals shelf, release 3: the guardians). The geese: bought, they come swimming over the pond
// to their side of it, come ashore with a shake and a honk, and live there (the view to where they come ashore: the
// player's tap). See them: the view to them
function buyAnimal(id) {
  if (id === 'dog') return startDecor('kennel');                   // (the dog: his kennel placed first, paid for once it's down)
  if (id !== 'geese' || !geeseFlock || !geeseFlock.pair) return false;
  const r = game.buyAnimal(id); if (!r) return false;
  gameUI.close(); gameUI.refresh(); gameUI.bumpCoins();
  geeseFlock.geese = geeseFlock.pair; geeseFlock.group.visible = true;
  const w = geeseFlock.arrive(clockHour()), G = geeseFlock.lead.pos;
  focusOn((G.x + w[0]) / 2, (G.z + w[1]) / 2, Math.min(view.max, sideways() ? 2.4 : 3.0));
  renderer.shadowMap.needsUpdate = true; wake(1000);
  hint(game.t('geese_came', { xp: r.xp })); hintNext(game.t('geese_hello'));
  syncLand();                                               // (their gates)
  return true;
}
function seeAnimal(id) {
  const c = id === 'dog' ? farmDog && farmDog.dog.pos : id === 'geese' && geeseFlock && geeseFlock.geese.length ? geeseFlock.centre(new THREE.Vector3()) : null;
  if (!c) return;
  gameUI.close(); focusOn(c.x, c.z, Math.min(view.max, sideways() ? 2.2 : 2.8));
}
// ---- the farmer's outfits (the shop's second shelf; farmer.js loadOutfit, wear): bought and put on at once, or another
// worn; the farm's farmer in it (each outfit's hat and bits loaded only when worn), and on show day too. Bought: the view
// to him (the player's tap), so it's seen
async function dressFarmer() {
  if (!GAME_MODE || !game.data) return;
  const id = game.outfitWorn();
  if (id !== 'classic') { try { await loadOutfit(id, loadGLB, loadJSON); } catch (e) { console.warn('outfit', id, e); return; } }
  if (game.outfitWorn() !== id) return;                    // (another chosen meanwhile)
  if (farmLife) farmLife.wear(id === 'classic' ? null : id);
  if (SHOWDAY && SHOWDAY.farmer) SHOWDAY.farmer.wear(id === 'classic' ? null : id);
  renderer.shadowMap.needsUpdate = true; wake(500);
}
async function buyOutfit(id) {
  const r = game.buyOutfit(id); if (!r) return false;
  gameUI.refresh(); gameUI.bumpCoins();
  await dressFarmer();
  gameUI.close();
  if (farmLife && !farmLife.home) { const p = farmLife.pos; focusOn(p.x + 0.2, p.z + 0.2, Math.min(view.size, sideways() ? 2.2 : 2.8)); }
  hint(game.t('out_bought', { farmer: game.farmerName(), name: game.outfitName(id), xp: r.xp }));
  return true;
}
async function wearOutfit(id) {
  if (!game.wearOutfit(id)) return false;
  await dressFarmer();
  gameUI.shopSheet(shopHands(), 'outfits');
  hint(game.t('out_worn', { farmer: game.farmerName(), name: game.outfitName(id) }));
  return true;
}
function decorCard(id) {
  if (id === 'kennel') { shopSheet('animals'); return; }         // (the dog's kennel: the Animals shelf, with his buttons)
  holdBird(null); henOff();
  gameUI.decorCard(id, () => startDecor(id));
}
function buyDecor(id) {
  if (!game.decorNext(id) || game.data.coins < DECOR[id].price) return false;
  if (!DECOR[id].pond) { gameUI.close(); return startDecor(id); }
  const r = game.buyDecor(id, null); if (!r) return false;           // (the duck house: straight onto the pond)
  gameUI.close(); syncDecor(); duckHouseOn(); BLOCKERS = null; rebuildNav();
  gameUI.refresh(); gameUI.bumpCoins();
  const [x, z] = duckHouseSpot(); focusOn(x, z, Math.min(view.max, Math.max(view.size, 2.6)));      // (the player's tap: the view to it)
  hint(game.t('dec_placed', { name: game.decorName(id), xp: r.xp })); hintNext(game.t('dec_pond_hint'));
  return true;
}
// ---- placing one (bought, not yet paid for) or moving one: it, and its outline on the ground (green where it can go, red not)
let DFOOT_TEX = {};
function decorFootMark(id) {
  const f = DECOR_INFO.foot[id], M = 0.2, X0 = f[0] - M, X1 = f[2] + M, Z0 = f[1] - M, Z1 = f[3] + M, w = X1 - X0, h = Z1 - Z0;
  if (!DFOOT_TEX[id]) {
    const W = 256, H = Math.round(256 * h / w), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), px = x => (x - X0) / w * W, pz = z => (z - Z0) / h * H, R = DECOR_ROUND[id];
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.strokeStyle = '#fff'; c.lineWidth = 9; c.lineJoin = 'round';
    c.beginPath();
    if (R) c.ellipse(px(0), pz(0), R / w * W, R / h * H, 0, 0, Math.PI * 2);
    else c.roundRect(px(f[0]), pz(f[1]), px(f[2]) - px(f[0]), pz(f[3]) - pz(f[1]), 22);
    c.fill(); c.stroke();
    DFOOT_TEX[id] = new THREE.CanvasTexture(cv); DFOOT_TEX[id].colorSpace = THREE.SRGBColorSpace;
  }
  const mat = new THREE.MeshBasicMaterial({ map: DFOOT_TEX[id], color: FOOT_OK, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  mat.userData.noGrade = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2), mat);
  m.position.set((X0 + X1) / 2, 0.025, (Z0 + Z1) / 2); m.renderOrder = 3; m.matrixAutoUpdate = false; m.updateMatrix();
  return m;
}
function startDecor(id) {
  const isG = id === 'garden', isW2 = id === 'wheat2', isW = id === 'wheat' || isW2 || isG, isK = id === 'kennel';       // (the wheat field and the vegetable garden: moved the same way, and turned; the dog's kennel (release 3): bought and moved the same way)
  if (DMOVE.id || MOVE.plot || inside.open || SHOWDAY || !DECOR_INFO || (isG ? !DECOR_INFO.foot.garden || !parts.garden || GARDEN_UI.work || !game.data.garden : isW ? !DECOR_INFO.foot.wheat || FIELD.work : isK ? !DECOR_INFO.foot.kennel || !parts.kennel : !DECOR[id] || DECOR[id].pond || !parts[id])) return false;
  const own = isG ? game.garden() : isW ? game.wheat(isW2 ? 1 : 0) : isK ? game.kennel() : game.decorOwned(id);
  if (isW2 && !own) return false;
  if (!own && (isK ? !game.animalNext('dog') || game.data.coins < ANIMALS.dog.price : !game.decorNext(id) || game.data.coins < DECOR[id].price)) return false;
  gameUI.close(); holdBird(null); henOff(); tagBird = null; tag.classList.remove('on');
  let at = own && own.x !== null ? { x: own.x, z: own.z, deg: own.deg || 45 } : null;
  if (!at) { at = decorFreeNear(id, view.target.x, view.target.z, 40, true, isW ? WHEAT_DEGS : isK ? [KENNEL_DEG] : [45], true); if (!at) { hint(game.t('dec_no_room')); return false; } }
  DMOVE.id = id; DMOVE.buy = !own; DMOVE.from = own && own.x !== null ? { ...at } : null; DMOVE.at = { ...at }; DMOVE.moved = false; DMOVE.nav = false;
  DMOVE.item = addDecor(id, at.x, at.z, at.deg);
  decorLifeAgain(id);                                       // (its bees and birds wait till it's down)
  DMOVE.foot = decorFootMark(id); DMOVE.item.group.add(DMOVE.foot);
  gameUI.moveBar(true, { turn: isW ? () => { DMOVE.moved = true; decMoveTo(DMOVE.at.x, DMOVE.at.z, true, DMOVE.at.deg === 0 ? 90 : 0); } : null, cancel: () => endDecor(false), place: () => putDecor() });
  decMoveTo(at.x, at.z, true, at.deg);
  const tall = DMOVE.item.d.box.max.y, size = Math.max(view.size, sideways() ? 3.4 : 4.4, Math.min(view.max, tall * 0.62)), v = viewAbove(at.x, at.z, size);
  focusOn(v[0], v[1], size);                                // (the player's tap: room round it in view, above the bar)
  return true;
}
function decMoveTo(x, z, force = false, deg = DMOVE.at ? DMOVE.at.deg || 45 : 45) {
  if (!DMOVE.id) return;
  x = Math.round(x * 4) / 4; z = Math.round(z * 4) / 4;
  if (!force && x === DMOVE.at.x && z === DMOVE.at.z && deg === DMOVE.at.deg) return;
  if (x !== DMOVE.at.x || z !== DMOVE.at.z) DMOVE.moved = true;
  DMOVE.at = { x, z, deg };
  setDecorAt(DMOVE.item, x, z, deg);
  let S = decorSpot(DMOVE.id, x, z, deg);
  if (S.ok && !(DMOVE.from && x === DMOVE.from.x && z === DMOVE.from.z) && !clearOfGrowth(DMOVE.id, x, z)) S = { ok: false, why: 'dec_bad_grow', clear: S.clear };      // (kept for a coop to grow into; where it stood already: as before)
  DMOVE.spot = S;
  DMOVE.foot.material.color.set(S.ok ? FOOT_OK : FOOT_NO);
  gameUI.moveStatus(game.t(!DMOVE.moved ? 'dec_place_hint' : S.ok ? (S.clear.length ? 'dec_ok_clear' : 'dec_ok') : S.why), S.ok);
  DMOVE.grassAt = performance.now() + 220;
  wake(600);
}
// a finger down on it (its model, or its outline on the ground): it's carried along; a tap elsewhere: it goes there
function decorHit(cx, cy) {
  const it = DMOVE.item; if (!it) return false;
  ndc.set(cx / canvas.clientWidth * 2 - 1, -(cy / canvas.clientHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  const loc = new THREE.Ray().copy(ray.ray).applyMatrix4(it.d.m.clone().invert());
  if (loc.intersectsBox(it.d.box)) return true;
  const g = groundAt(cx, cy); if (!g) return false;
  const [lx, lz] = inSpot(decSp(DMOVE.at.x, DMOVE.at.z, DMOVE.at.deg), g.x, g.z);
  return decGap(DMOVE.id, lx, lz) < 0.3;
}
function decGrab(e) {
  if (!decorHit(e.clientX, e.clientY)) return false;
  const g = groundAt(e.clientX, e.clientY); if (!g) return false;
  DMOVE.drag = { id: e.pointerId, dx: g.x - DMOVE.at.x, dz: g.z - DMOVE.at.z }; return true;
}
function decDrag(cx, cy) { const g = groundAt(cx, cy); if (g) decMoveTo(g.x - DMOVE.drag.dx, g.z - DMOVE.drag.dz); }
function decTap(cx, cy) {
  if (decorHit(cx, cy)) return;
  const g = groundAt(cx, cy); if (g) decMoveTo(g.x, g.z);
}
function tickDecMove(dt) {
  if (DMOVE.id && DMOVE.grassAt && !DMOVE.drag && performance.now() > DMOVE.grassAt) { DMOVE.grassAt = 0; DMOVE.grass = true; buildGrass(); wake(200); }
  const D = DMOVE.drag; if (!D) return;
  const p = pointers.get(D.id); if (!p) return;
  const W = canvas.clientWidth, H = canvas.clientHeight, bar = gameUI.moveTop(), E = 44;
  const ex = p.x < E ? -1 : p.x > W - E ? 1 : 0, ey = p.y < 70 ? -1 : p.y > Math.min(H, bar) - E ? 1 : 0;
  if (!ex && !ey) return;
  pan(-ex * 320 * dt, -ey * 320 * dt); decDrag(p.x, p.y); wake(300);
}
function putDecor() {
  const id = DMOVE.id; if (!id || !DMOVE.spot || !DMOVE.spot.ok) return false;
  const at = DMOVE.at, from = DMOVE.from;
  if (from && at.x === from.x && at.z === from.z && at.deg === from.deg) { endDecor(false); return true; }
  // the way to every coop's gate still open with it there, and what's in its way gone
  const clear = DMOVE.spot.clear, ids = new Set(clear.map(o => o.id)), keep = [V.trees, V.bushes, V.rocks];
  V.trees = V.trees.filter(o => !ids.has(o.id)); V.bushes = V.bushes.filter(o => !ids.has(o.id)); V.rocks = V.rocks.filter(o => !ids.has(o.id));
  rebuildNav(); DMOVE.nav = true;
  if (gamePlots().some(p => !penSpec(p))) {
    [V.trees, V.bushes, V.rocks] = keep;
    DMOVE.spot = { ok: false, why: 'dec_bad_way', clear: [] }; DMOVE.foot.material.color.set(FOOT_NO); gameUI.moveStatus(game.t('dec_bad_way'), false);
    return false;
  }
  let said, dogCame = false;
  if (DMOVE.buy) {
    const r = id === 'kennel' ? game.buyAnimal('dog', Date.now(), at, [...ids]) : game.buyDecor(id, at, [...ids]);
    if (!r) { [V.trees, V.bushes, V.rocks] = keep; endDecor(false); return false; }
    said = id === 'kennel' ? game.t('dog_came', { name: game.dogName(), xp: r.xp }) : game.t('dec_placed', { name: game.decorName(id), xp: r.xp });
    dogCame = id === 'kennel';
    gameUI.refresh(); gameUI.bumpCoins();
  } else if (id === 'wheat' || id === 'wheat2') { game.placeWheat(at, [...ids], id === 'wheat2' ? 1 : 0); said = game.t('dec_moved', { name: game.t(id === 'wheat2' ? 'wheat2_title' : 'wheat_title') }); }
  else if (id === 'garden') { game.placeGarden(at, [...ids]); said = game.t('dec_moved', { name: game.t('garden_title') }); }
  else if (id === 'kennel') { game.moveKennel(at, [...ids]); said = game.t('kennel_moved', { name: game.dogName() }); }
  else { game.moveDecor(id, at, [...ids]); said = game.t('dec_moved', { name: game.decorName(id) }); }
  for (const o of clear) clearAway(o);
  endDecor(true);
  hint(said);
  if (id === 'kennel') dogHome(dogCame);
  return true;
}
// the dog's kennel put down (release 3): bought, he comes to live in it (out in front of his door, a hop and a play bow at
// you) and the card for his name opens ("Choose his name, or keep Biscuit."); moved, he's back at it
function dogHome(came) {
  if (!kennelFromSave()) return;
  if (!farmDog) makeDog(); else farmDog.setKennel(KENNEL_AT);
  if (farmLife) { const nav = navGrid(), kh = KENNEL_AT[2], kd = nav.nearestIn(farmReach(), KENNEL_AT[0] + Math.sin(kh) * 1.7, KENNEL_AT[1] + Math.cos(kh) * 1.7, 0.8); farmLife.o.kennel = kd ? [kd[0], kd[1]] : null; }      // (the farmer's pat at his door)
  if (kennelBoard) kennelBoard.draw(dogName);
  renderer.shadowMap.needsUpdate = true; wake(1500);
  if (came && farmDog) {
    farmDog.tapped(farmDog.dog);                             // (a hop and a play bow at you)
    const d = farmDog.dog.pos; focusOn(d.x - 0.3, d.z - 0.3, Math.min(view.max, sideways() ? 2.0 : 2.6));      // (the player's tap: the view to him)
    setTimeout(() => { if (!DMOVE.id && !MOVE.plot && !(replay && replay.on)) openDogName(); }, 1600);
  }
}
function endDecor(placed) {
  const id = DMOVE.id; if (!id) return;
  const it = DMOVE.item;
  DMOVE.foot.removeFromParent(); DMOVE.foot.geometry.dispose(); DMOVE.foot.material.dispose();
  if (!placed && (DMOVE.buy || !DMOVE.from)) dropDecor(id);      // (not bought after all, or never placed: gone)
  else if (!placed) setDecorAt(it, DMOVE.from.x, DMOVE.from.z, DMOVE.from.deg);
  const nav = DMOVE.nav, grass = DMOVE.grass;
  Object.assign(DMOVE, { id: null, item: null, buy: false, from: null, at: null, spot: null, foot: null, drag: null, moved: false, nav: false, grassAt: 0, grass: false });
  BLOCKERS = null; decorSpots = null;
  if (placed) { if (!decorList.includes(it.d) && id !== 'wheat' && id !== 'wheat2') decorList.push(it.d); buildNature(); buildGrass(); hidePebbles(); clearDecorWalkers(it); }
  else { if (nav) rebuildNav(); if (grass) buildGrass(); }
  syncDecor();
  gameUI.moveBar(false);
  renderer.shadowMap.needsUpdate = true; wake(1000);
}
// one put down where the farmer was walking: he steps out of its way, and thinks again about where he was off to
function clearDecorWalkers(it) {
  if (!farmLife || farmLife.home) return;
  const L = farmLife, at = L.pos, [lx, lz] = inSpot(decSp(it.d.pos[0], it.d.pos[1], it.d.deg), at.x, at.z);
  if (decGap(it.d.model, lx, lz) < 0.4 || !navGrid().freeAt(at.x, at.z)) {
    const f = navGrid().nearestIn(farmReach(), at.x, at.z, 5);
    if (f) { at.x = f[0]; at.z = f[1]; }
  }
  if (L.task && !/^(out|home|pen)$/.test(L.task.name)) L.task = null;
}
// ---- the wheat field and the honey (release 1 step 9e; Audrey, 25 Oct: the wheat field "On your land from the start";
// then "Bees are great idea, let’s make sure the farmer can harvest the honey and sell it !"). The field (game.js WHEAT)
// lies on your land from the start, a little way out from the farmhouse (moved like a decoration, and turned); its sign
// says what to do ("Sow", how long till it's ripe, "Harvest"). Tap it: its card (Sow, Move the field); a ripe field is
// harvested at once. Sowing and harvesting count straight away (the save); by day the farmer hurries over with the pail
// and scatters the seed, or crouches and cuts the wheat (golden bits, then the grain into store for the feeders), and the
// field shows it once he's done; at night (or out after Rusty) it simply is. The beehives fill a jar every 8 hours
// (game.js HONEY): a honey pot over them with the number; tap it: the farmer goes to the hives, lifts out a frame of
// honey, and the jars fly to the coins, sold
const FIELD = { f: [{ shown: '', hold: null, bub: null }, { shown: '', hold: null, bub: null }], work: null, hbub: null, frame: null, frameOn: false, honey: false };      // (f: each field's own, the second once bought, 12 Nov 2026)
const WID = ['wheat', 'wheat2'];
// (16 Nov 2026, Audrey, a ripe bed at night: "Lettuces are ready but don't glow"): gold stars that shine by themselves
// (unlit, so by night too) and twinkle, floating over a ready bed or field; n of them over a patch w by d, at height y
const GLOWS = []; let GLOW_TEX = null;
function glowStars(n, w, d, y, size = 0.2) {
  if (!GLOW_TEX) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.25, 'rgba(255,225,110,0.75)'); g.addColorStop(1, 'rgba(255,210,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#fffbe0'; x.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, r = k % 2 ? 5 : 30; x.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.closePath(); x.fill();
    GLOW_TEX = new THREE.CanvasTexture(c); GLOW_TEX.colorSpace = THREE.SRGBColorSpace; }
  const g = new THREE.Group();
  for (let k = 0; k < n; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW_TEX, transparent: true, depthWrite: false, toneMapped: false, fog: false }));
    s.position.set((((k * 0.618) % 1) - 0.5) * w, y + ((k * 0.37) % 1) * 0.18, (((k * 0.414 + 0.2) % 1) - 0.5) * d); s.userData.g = [size * (0.75 + ((k * 0.53) % 1) * 0.5), k * 1.7]; s.renderOrder = 5; g.add(s); GLOWS.push(s); }
  return g;
}
function tickGlows() { const t = performance.now() / 1000; for (const s of GLOWS) { const [z, ph] = s.userData.g, u = 0.5 + 0.5 * Math.sin(t * 2.6 + ph); s.material.opacity = 0.35 + 0.65 * u; s.scale.setScalar(z * (0.7 + 0.5 * u)); } }
// a field's or a bed's little marker (garden3.glb): a model's meshes in a group
function markerOf(name) { const g = new THREE.Group(); if (parts[name]) for (const m of meshesOf(parts[name])) { nightGrade(m.material); const k = new THREE.Mesh(m.geometry, m.material); k.matrixAutoUpdate = false; k.matrix.copy(m.matrixWorld); k.castShadow = true; k.receiveShadow = true; g.add(k); } return g; }
// the wheat fields' markers (a basket when ripe, a seed packet when free) and the second field's place while it's still wild
function wheatMarks() {
  if (!parts.field_free) return;
  for (const k of [0, 1]) { const it = DEC.items[WID[k]]; if (!it) continue;
    if (!it.group.userData.marks) { const M = it.group.userData.marks = { ripe: markerOf('field_ready'), soil: markerOf('field_free') }; M.ripe.add(glowStars(9, 4.0, 2.0, 0.75, 0.3)); it.group.add(M.ripe, M.soil); }
    const M = it.group.userData.marks, st = FIELD.f[k].hold || game.wheatStage(undefined, k); for (const [s, g] of Object.entries(M)) if (g.visible !== (st === s)) { g.visible = st === s; wake(300); } }
  const wild = !game.wheat(1);
  if (wild && !FIELD.wild) { const F = FIXED.wheat2, g = FIELD.wild = markerOf('field_wild'); g.matrixAutoUpdate = false; g.matrix.copy(place(F.x, 0, F.z, F.deg, 1)); scene.add(g); renderer.shadowMap.needsUpdate = true; wake(300); }
  if (FIELD.wild && FIELD.wild.visible !== wild) { FIELD.wild.visible = wild; renderer.shadowMap.needsUpdate = true; wake(300); }
}
function showWheat(stage, k = 0) {
  const it = DEC.items[WID[k]]; if (!it) return;
  const P = it.group.userData.wheat, want = stage === 'sown' ? 'soil' : stage;
  if (FIELD.f[k].shown === want) return;
  FIELD.f[k].shown = want;
  for (const o of new Set(Object.values(P).flat())) o.visible = P[want].includes(o);
  renderer.shadowMap.needsUpdate = true; wake(300);
}
// each second (and after a change): the field as the save has it (or as it was, till the farmer's done)
function tickWheat() {
  if (!GAME_MODE || !game.data) return;
  tickOrders();
  tickGarden();
  for (const k of [0, 1]) if (game.wheat(k)) showWheat(FIELD.f[k].hold || game.wheatStage(undefined, k), k);
  wheatMarks();
  if (FIELD.work && performance.now() > FIELD.work.until) FIELD.work.seq.finish();      // (he never got there: it's done anyway)
}
// where the farmer stands to work at the field (the middle of its edge most towards the player, or near it, facing in)
// or at the hives (in front of them, facing them)
function workSpot(kind, k = 0) {
  const it = kind === 'honey' ? DEC.items.beehives : DEC.items[WID[k]]; if (!it) return null;
  const m = it.d.m, v = new THREE.Vector3(), c = new THREE.Vector3(), nav = navGrid(), R = farmReach();
  it.d.box.getCenter(c).applyMatrix4(m); c.y = 0;
  const pts = kind === 'honey' ? [[0, 1.55], [-0.6, 1.55], [0.6, 1.55], [0, 1.9]] : [[0, 1.6], [1.3, 1.6], [-1.3, 1.6], [0, -1.6], [2.6, 0], [-2.6, 0]];
  let best = null, bs = -Infinity;
  for (const [lx, lz] of pts) {
    v.set(lx, 0, lz).applyMatrix4(m);
    const f = nav.nearestIn(R, v.x, v.z, 0.7); if (!f) continue;
    const sc = (f[0] - c.x) * VIEW_DIR.x + (f[1] - c.z) * VIEW_DIR.z - 0.6 * Math.hypot(f[0] - v.x, f[1] - v.z);
    if (sc > bs) { bs = sc; best = f; }
    if (kind === 'honey') break;                            // (in front of the hives if he can be)
  }
  return best && { at: best, face: Math.atan2(c.x - best[0], c.z - best[1]) };
}
// sowing, harvesting, honey: the farmer's work there (false: he isn't about, it's simply done)
function farmerWork(kind, done, k = 0) {
  if (!farmLife || farmLife.home || farmLife.running || FIELD.work || farmLife.pending) return false;      // (busy with another: it's simply done)
  const S = workSpot(kind, k); if (!S) return false;
  let acts, o = {};
  if (kind === 'sow') {                                      // four handfuls of seed over the field
    let thrown = 0; o = { pail: true, say: 'sow' };
    acts = [['scatter', 3.9, (W, u, L) => { W.pose = 'feed'; W.face = 'feeding'; W.scatter = u; const k = Math.floor(u * 1.1 + 0.45); if (k > thrown && thrown < 4) { thrown = k; seedThrow(L.handTip(), L.heading, thrown); } }], 'done'];
  } else if (kind === 'harvest') {                           // crouched, cutting, the straw flying; then hooray
    let bit = 0.3;
    acts = [['cut', 3.0, (W, u, L) => { W.pose = 'pet'; W.face = 'happy'; W.patting = true; W.look = [0, -0.4]; if (u > bit) { bit += 0.35; strawBits(L.handTip(), 5); } }], 'done',
      ['hooray', 1.4, W => { W.pose = 'stretch'; W.face = 'happy'; }]];
    o = { say: 'harvest' };
  } else {                                                   // a frame of honey lifted out, held up to look at, the jars
    acts = [['bend', 1.1, (W, u) => { W.pose = 'scoop'; W.face = 'happy'; W.look = [0, -0.5]; FIELD.frameOn = u > 0.8; }],
      ['up', 0.5, W => { W.pose = 'hold'; W.face = 'happy'; FIELD.frameOn = true; }], 'camera',          // (turned round to show it)
      ['show', 2.2, W => { W.pose = 'hold'; W.face = 'happy'; W.look = [0, -0.3]; FIELD.frameOn = true; }],
      'done', ['away', 0.4, W => { W.pose = 'turn'; W.face = 'happy'; FIELD.frameOn = false; }]];
    o = { say: 'honey' };
  }
  o.job = { kind };
  const seq = farmLife.workAt(S.at, S.face, acts, () => { FIELD.frameOn = false; if (FIELD.work && FIELD.work.seq === seq) FIELD.work = null; done(); }, o);
  if (!seq) return false;
  FIELD.work = { kind, seq, k, until: performance.now() + 100e3 };
  return true;
}
// the field tapped (or its sign): ripe, harvested; otherwise its card
function wheatTap(k = 0) {
  if (FIELD.work && FIELD.work.kind !== 'honey' && FIELD.work.k === k) { hint(game.t(FIELD.work.kind === 'sow' ? 'wheat_sowing' : 'wheat_cutting', { farmer: farmerName(), c: WHEAT.sow })); return; }
  if (game.wheatStage(undefined, k) === 'ripe') { harvestWheat(k); return; }
  holdBird(null); henOff(); wheatCard(k);
}
function wheatCard(k = 0) { gameUI.wheatSheet({ sow: () => sowWheat(k), harvest: () => harvestWheat(k), buy: () => buyWheat(), move: () => { gameUI.close(); startDecor(WID[k]); } }, k); }
function sowWheat(k = 0) {
  if (FIELD.work && FIELD.work.kind !== 'honey') FIELD.work.seq.finish();      // (still at a field's last job: that one done now)
  const r = game.sowWheat(undefined, k); if (!r) return false;
  if (r.broke) { hint(game.t('wheat_broke')); return false; }
  gameUI.close(); gameUI.refresh(); gameUI.bumpCoins();
  // (27 Nov 2026, Audrey: "Harvesting wheat should be the same as for the beds, not waiting for the farmer": sown and
  // harvested at once, as the beds since 20 Nov; the seed and the straw fly from the field itself)
  const F = FIELD.f[k]; F.hold = null;
  seedsOver(k); hint(game.t('wheat_sowed', { c: r.cost }));
  guideDid('sow');
  tickWheat();
  return true;
}
function harvestWheat(k = 0) {
  if (FIELD.work && FIELD.work.kind !== 'honey') FIELD.work.seq.finish();
  const r = game.harvestWheat(undefined, k); if (!r) return false;
  gameUI.close(); gameUI.refresh();
  const F = FIELD.f[k]; F.hold = null;
  tickWheat(); harvestPuff(k); hint(game.t(r.grain ? 'wheat_done' : 'wheat_full', { g: r.grain, xp: r.xp })); gameUI.refresh();
  return true;
}
// the second field, bought from the first one's card (game.js WHEAT.second): put down at the nearest good spot to the first
// (none anywhere near: nothing bought, and said); it's moved from its own card like the first
function buyWheat() {
  const nx = game.wheatNext(); if (!nx || !nx.can || DMOVE.id) return false;
  const f = FIXED.wheat2;
  const r = game.buyWheat(f); if (!r) return false;
  const gone = new Set(game.data.cleared); for (const t of decorSpot('wheat2', f.x, f.z, f.deg).clear) if (!gone.has(t.id)) { gone.add(t.id); game.data.cleared.push(t.id); }
  V.trees = V.trees.filter(t => !gone.has(t.id)); V.bushes = V.bushes.filter(t => !gone.has(t.id)); V.rocks = V.rocks.filter(t => !gone.has(t.id));
  const it = addDecor('wheat2', f.x, f.z, f.deg); game.save();
  BLOCKERS = null; decorSpots = null; rebuildNav(); buildNature(); buildGrass(); hidePebbles(); clearDecorWalkers(it);
  FIELD.f[1].shown = ''; tickWheat(); renderer.shadowMap.needsUpdate = true;
  gameUI.close(); gameUI.refresh(); gameUI.bumpCoins(); focusOn(f.x, f.z, Math.min(view.size, sideways() ? 2.6 : 3.4));
  hint(game.t('wheat2_bought', { c: r.price.toLocaleString(game.locale()) })); wake(1500);
  return true;
}
// the honey pot (or the hives) tapped: the jars sold, flying to the coins once the farmer has them
function honeyTap() {
  if (FIELD.honey) return false;
  const r = game.collectHoney(); if (!r) { decorCard('beehives'); return false; }
  const fly = () => {
    FIELD.honey = false;
    const it = DEC.items.beehives, v = new THREE.Vector3(); it.d.box.getCenter(v); v.y = it.d.box.max.y; v.applyMatrix4(it.d.m); v.project(camera);
    gameUI.flyEggs({ x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight }, r.n, null, null, 'gjar');
    hint((r.kept ? game.t(r.kept === 1 ? 'honey_pantry1' : 'honey_pantry', { n: r.kept }) : '') + (r.sold ? (r.kept ? ' · ' : '') + game.t('pantry_over', { n: r.sold, c: r.coins }) : ''));
  };
  FIELD.honey = true;
  if (farmerWork('honey', fly)) hint(game.t('honey_going', { farmer: farmerName() }));
  else fly();
  return true;
}
// ---- the vegetable garden (7 Nov 2026, Audrey's choice: "Vegetable garden: grow carrots, strawberries and pumpkins, which
// grow at different speeds; treats the hens love"; game.js GARDEN): from level 4, three raised beds on your land by the
// farmhouse (garden.glb, loaded once it's open: the beds, and for each crop its sign and its three stages, stage/vegetables
// village3d.py); each bed as the save has it (or as it was, till the farmer's done there); a bubble over it (Pick when a bed's
// ripe, Sow when they're all empty, else how long till the next is ripe); tapped: its card (sow a bed, pick it, move the
// garden); by day the farmer sows (a handful of seed over the bed) or picks (crouched, the vegetables flying up into his
// trug), in front of the bed. A treat from the basket for a coop: he goes into its pen and scatters it, and they rush over
// to peck it up, hearts over them
const GARDEN_UI = { loading: null, shown: [], hold: [null, null, null, null, null, null, null, null, null, null], work: null, bub: null, opening: false };
let VILLAGE_VEG = null;
// (16 Nov 2026, the kitchen garden's fixed place: ten beds in two rows of five inside its picket fence, there from the
// start: the beds not yet yours gone to weeds with a padlock sign; garden3.glb: the yard, the shed, the weeds, the markers)
const GARDEN_BEDX = [-1.0, 0.0, 1.0, -2.0, 2.0, -2.0, -1.0, 0.0, 1.0, 2.0], GARDEN_ROW2 = -2.2, GARDEN_BEDZ = [0, 0, 0, 0, 0, GARDEN_ROW2, GARDEN_ROW2, GARDEN_ROW2, GARDEN_ROW2, GARDEN_ROW2], GARDEN_YARD = [-3.2, -3.5, 4.6, 1.55];      // (15 Nov 2026: a third row of four, the beds from level 22)
const GARDEN_DEGS = [0, 90], GARDEN_FOOT = [-3.3, -3.6, 4.7, 1.65];      // (the beds' middles across it, and back for the second row's (the beds bought, 12 Nov 2026); its footprint, x and z (its front +z))
// its footprint with n beds: with a second row, that much deeper at the back (the same array, so everything that has it follows)
function gardenFoot(n) { BLOCKERS = null; decorSpots = null; }      // (its footprint is the whole yard now, whatever its beds)
// one bed of the three alone (the middle one's boards, posts and soil out of the garden's model: no can, no trug), for the beds bought
function gardenBedAlone() {
  if (GARDEN_UI.alone) return GARDEN_UI.alone;
  const out = [], v = new THREE.Vector3();
  for (const m of meshesOf(parts.garden)) {
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(), P = g.attributes.position, keep = [];
    for (let t = 0; t < P.count; t += 3) { let cx = 0; for (let k = 0; k < 3; k++) { v.fromBufferAttribute(P, t + k).applyMatrix4(m.matrixWorld); cx += v.x / 3; } if (Math.abs(cx) < 0.47) keep.push(t, t + 1, t + 2); }
    if (!keep.length) continue;
    const ng = new THREE.BufferGeometry();
    for (const [name, A] of Object.entries(g.attributes)) { const arr = new A.array.constructor(keep.length * A.itemSize); keep.forEach((src, j) => { for (let c = 0; c < A.itemSize; c++) arr[j * A.itemSize + c] = A.array[src * A.itemSize + c]; }); ng.setAttribute(name, new THREE.BufferAttribute(arr, A.itemSize, A.normalized)); }
    out.push({ geometry: ng, material: m.material, matrix: m.matrixWorld.clone() });
  }
  return (GARDEN_UI.alone = out);
}
const CROP_COLOUR = { carrot: '#ef8a2c', straw: '#e0453a', pump: '#f0962e', lettuce: '#8fc65a', peas: '#7fbd4a', corn: '#f2c230', beet: '#9c2f5c', sunf: '#f6c221' };
function loadGarden() {
  if (parts.garden) return Promise.resolve(true);
  if (!GARDEN_UI.loading) GARDEN_UI.loading = Promise.all([loadGLB('garden.glb'), loadGLB('garden2.glb'), loadGLB('garden3.glb')]).then(glbs => {      // (garden2.glb: the five vegetables of 15 Nov 2026)
    for (const child of glbs.flatMap(glb => [...glb.scene.children])) {
      child.updateMatrixWorld(true);
      for (const m of meshesOf(child)) { richer(m.geometry, SAT, 1); ambientShade(m.geometry); if (m.material) { m.material.vertexColors = true; m.material.needsUpdate = true; lightUp(m.material); } }
      parts[child.name] = child;
    }
    return true;
  }).catch(e => { GARDEN_UI.loading = null; throw e; });
  return GARDEN_UI.loading;
}
// a model's meshes copied into a group of the garden's at bed i (hidden till it's that bed's)
function gardenPiece(name, i, parent) {
  const g = new THREE.Group(); g.position.set(GARDEN_BEDX[i], 0, GARDEN_BEDZ[i]); g.visible = false; parent.add(g);
  if (!parts[name]) return g;
  for (const m of meshesOf(parts[name])) {
    nightGrade(m.material);
    const k = new THREE.Mesh(m.geometry, m.material); k.matrixAutoUpdate = false; k.matrix.copy(m.matrixWorld); k.castShadow = !/_1$/.test(name); k.receiveShadow = true; g.add(k);
  }
  return g;
}
function gardenBeds(g) {
  return GARDEN_BEDX.map((_, i) => {
    const B = { sign: {}, crop: {} };
    if (i >= 3) {      // (the other seven: each its own frame and soil)
      B.frame = new THREE.Group(); B.frame.position.set(GARDEN_BEDX[i], 0, GARDEN_BEDZ[i]); B.frame.visible = true; g.add(B.frame);
      for (const o of gardenBedAlone()) { nightGrade(o.material); const k = new THREE.Mesh(o.geometry, o.material); k.matrixAutoUpdate = false; k.matrix.copy(o.matrix); k.castShadow = true; k.receiveShadow = true; B.frame.add(k); }
    }
    for (const k of CROP_IDS) { B.sign[k] = gardenPiece('garden_sign_' + k, i, g); B.crop[k] = [1, 2, 3].map(st => gardenPiece('garden_' + k + '_' + st, i, g)); }
    B.wild = gardenPiece('garden_wild', i, g); B.ready = gardenPiece('garden_ready', i, g); B.free = gardenPiece('garden_free', i, g); B.ready.add(glowStars(5, 0.6, 1.2, 0.42));
    // (16 Nov 2026, Audrey: the little signs "a bit bigger so you immediately know what's in there. Same way, make it obvious when the bed is available and empty")
    const big = (g, s, px, pz) => { g.scale.setScalar(s); g.position.set(GARDEN_BEDX[i] + px * (1 - s), 0.16 * (1 - s), GARDEN_BEDZ[i] + pz * (1 - s)); };
    for (const k of CROP_IDS) big(B.sign[k], 2.0, 0.22, 0.65); big(B.free, 2.6, 0, 0.63);      // (not yours yet; ready to pick; free to sow)
    if (i === 0) for (const nm of ['garden_yard', 'potting_shed']) { const y = gardenPiece(nm, 0, g); y.position.set(0, 0, 0); y.visible = true; }
    return B;
  });
}
// the farm opening (and the garden newly open): on your land, where the save has it or the nearest good spot to it (none:
// where the village's vegetable patch was, by the farmhouse, else in front of it); what's under it cleared
function settleGarden(gone, way = false) {      // (16 Nov 2026: its fixed place, from the start, whatever the level)
  if (!parts.garden || !DECOR_INFO.foot.garden) return false;
  let changed = false; const G = FIXED.garden;
  if (game.data.garden && (game.data.garden.x !== G.x || game.data.garden.z !== G.z || game.data.garden.deg !== G.deg)) { Object.assign(game.data.garden, G); changed = true; }
  for (const t of decorSpot('garden', G.x, G.z, G.deg).clear) if (!gone.has(t.id)) { gone.add(t.id); game.data.cleared.push(t.id); changed = true; }
  V.trees = V.trees.filter(t => !gone.has(t.id)); V.bushes = V.bushes.filter(t => !gone.has(t.id)); V.rocks = V.rocks.filter(t => !gone.has(t.id));
  const it = addDecor('garden', G.x, G.z, G.deg); if (!decorList.includes(it.d)) decorList.push(it.d);
  return changed;
}
// the garden newly open (a level up while playing): its models, then it on your land
function openGarden() {
  if (!GAME_MODE || DEC.items.garden || GARDEN_UI.opening) return;
  GARDEN_UI.opening = true;
  loadGarden().then(() => {
    GARDEN_UI.opening = false;
    if (settleGarden(new Set(game.data.cleared), true)) game.save();
    BLOCKERS = null; decorSpots = null; rebuildNav(); buildNature(); buildGrass(); hidePebbles();
    GARDEN_UI.shown = []; tickGarden(); renderer.shadowMap.needsUpdate = true; wake(1000);
  }).catch(() => { GARDEN_UI.opening = false; });
}
// each bed as the save has it (or held as it was while the farmer's at work there)
function tickGarden() {
  if (!GAME_MODE || !game.data) return;
  if (!DEC.items.garden) { openGarden(); return; }
  const it = DEC.items.garden; if (!it) return;
  const beds = it.group.userData.beds; let changed = false;
  const Gd = game.gardenOpen() ? game.data.garden : null, nb = Gd ? Gd.beds.length : 0;
  beds.forEach((B, i) => { const H = GARDEN_UI.hold[i], st = i < nb ? (H ? H.stage : game.bedStage(i)) : '', vis = [i >= nb, st === 'ripe', st === 'empty'];      // (weeds and a padlock; a basket; a seed packet)
    [B.wild, B.ready, B.free].forEach((g, k) => { if (g.visible !== vis[k]) { g.visible = vis[k]; changed = true; } }); });
  if (!Gd) { if (changed) { renderer.shadowMap.needsUpdate = true; wake(300); } return; }
  game.data.garden.beds.forEach((bed, i) => {
    const H = GARDEN_UI.hold[i], st = H ? H.stage : game.bedStage(i), crop = H ? H.crop : bed.crop, key = st + '|' + crop;
    if (GARDEN_UI.shown[i] === key) return;
    GARDEN_UI.shown[i] = key; changed = true;
    const B = beds[i], n = { shoots: 1, growing: 2, ripe: 3 }[st] || 0;
    for (const k of CROP_IDS) { B.sign[k].visible = st !== 'empty' && k === crop; B.crop[k].forEach((g, j) => { g.visible = k === crop && j + 1 === n; }); }
  });
  if (changed) { renderer.shadowMap.needsUpdate = true; wake(300); }
  if (GARDEN_UI.work && performance.now() > GARDEN_UI.work.until) GARDEN_UI.work.seq.finish();      // (he never got there: it's done anyway)
}
// the bubble over it: Pick (a bed ripe), Sow (all of them empty), or the next one ripe in
function gardenBubble() {
  const G = game.data.garden, ripe = game.bedsRipe();
  if (ripe) return { txt: '🧺 ' + game.t('bub_pick'), ripe: true };
  if (G.beds.some(b => !b.crop)) return { txt: '🌱 ' + game.t('bub_plant'), ripe: false };      // (a bed to sow)
  const left = Math.min(...G.beds.map((b, i) => b.crop ? game.bedLeft(i) : Infinity));
  return { txt: '🌱 ' + gameUI.dur(left), ripe: false, wait: true };      // (all growing: nothing to do, no bubble)
}
// the garden tapped (or its bubble: a ripe bed picked straight away)
function gardenTap(bubble = false) {
  if (bubble && game.bedsRipe()) { const i = game.data.garden.beds.findIndex((_, k) => game.bedStage(k) === 'ripe'); if (i >= 0 && pickBed(i)) return; }
  holdBird(null); henOff(); gardenCard();
}
const BED_BUB_Y = [0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55];      // (how high over its bed each bubble floats)
function bedTap(i) { if (GARDEN_UI.one) { gardenTap(true); return; } if (game.bedStage(i) === 'ripe' && pickBed(i)) return; holdBird(null); henOff(); gardenCard(i); }      // (a bed's own bubble)
function gardenCard(only) {
  gameUI.gardenSheet({ sow: (i, k) => sowBed(i, k), pick: i => pickBed(i), all: () => gardenCard(), buy: () => buyBed(), move: () => { gameUI.close(); startDecor('garden'); } },
    { only, busy: GARDEN_UI.work ? game.t(GARDEN_UI.work.kind === 'sow' ? 'garden_sowing' : 'garden_picking', { farmer: farmerName(), crop: game.t('crop_l_' + GARDEN_UI.work.crop) }) : farmerBusyText() });
}
// a bed more, bought from the garden's card (game.js GARDEN.more). The fourth starts a second row behind the first three:
// the garden is that much deeper, so it must have the room: where it is, else the nearest good spot (it moves there, said);
// none anywhere near: nothing bought, and said
function buyBed() {
  const nx = game.bedNext(); if (!nx || !nx.can || !DEC.items.garden || GARDEN_UI.work || DMOVE.id) return false;
  const grows = false, moved = false;
  const r = game.buyBed(); if (!r) return false;
  if (grows) { BLOCKERS = null; decorSpots = null; rebuildNav(); buildNature(); buildGrass(); hidePebbles(); clearDecorWalkers(DEC.items.garden); }
  GARDEN_UI.shown = []; tickGarden(); renderer.shadowMap.needsUpdate = true; wake(1000);
  gardenCard(game.data.garden.beds.length - 1); hint(game.t(moved ? 'bed_bought_moved' : 'bed_bought', { n: r.n, c: r.price.toLocaleString(game.locale()) })); gameUI.refresh();      // (17 Nov 2026, Audrey, of the whole garden's card after a bed bought: "Too busy can we have just the normal same message as for an existing bed": the new bed's own card, to sow it)
  return true;
}
// where the farmer stands to work at bed i: in front of it (or the nearest he can get to), facing it
function bedSpot(i) {
  const it = DEC.items.garden; if (!it) return null;
  const m = it.d.m, nav = navGrid(), R = farmReach(), v = new THREE.Vector3(), bz = GARDEN_BEDZ[i], c = new THREE.Vector3(GARDEN_BEDX[i], 0, bz).applyMatrix4(m), two = GARDEN_FOOT[1] < -1;
  // (a front bed from the front; one of the second row from behind it, or from the path between the rows)
  for (const [lx, lz] of i >= 5 ? [[GARDEN_BEDX[i], bz + 1.1], [GARDEN_BEDX[i] + 0.3, bz + 1.1], [GARDEN_BEDX[i] - 0.3, bz + 1.1], [GARDEN_BEDX[i], bz - 1.1]] : [[GARDEN_BEDX[i], 1.25], [GARDEN_BEDX[i] + 0.3, 1.3], [GARDEN_BEDX[i] - 0.3, 1.3], [GARDEN_BEDX[i], two ? -1.1 : -1.25]]) {
    v.set(lx, 0, lz).applyMatrix4(m); const f = nav.nearestIn(R, v.x, v.z, 0.5); if (!f) continue;
    return { at: f, face: Math.atan2(c.x - f[0], c.z - f[1]) };
  }
  return null;
}
// sowing or picking bed i: the farmer's work there (false: he isn't about, it's simply done)
function gardenWork(kind, i, crop, done) {
  if (!farmLife || farmLife.home || farmLife.running || GARDEN_UI.work || FIELD.work || farmLife.pending) return false;
  const S = bedSpot(i); if (!S) return false;
  let acts, o = {};
  if (kind === 'sow') {                                      // a couple of handfuls of seed along the bed
    let thrown = 0; o = { pail: true, say: 'sow' };
    acts = [['scatter', 2.4, (W, u, L) => { W.pose = 'feed'; W.face = 'feeding'; W.scatter = u; const k = Math.floor(u * 1.4 + 0.45); if (k > thrown && thrown < 2) { thrown = k; seedThrow(L.handTip(), L.heading, thrown + 1.5); } }], 'done'];
  } else {                                                   // crouched, picking, the vegetables up into his trug; then hooray
    let bit = 0.25;
    acts = [['pick', 2.6, (W, u, L) => { W.pose = 'pet'; W.face = 'happy'; W.patting = true; W.look = [0, -0.4]; if (u > bit) { bit += 0.4; vegBits(L.handTip(), crop); } }], 'done',
      ['hooray', 1.3, W => { W.pose = 'stretch'; W.face = 'happy'; }]];
    o = { say: 'harvest' };
  }
  o.job = { kind: 'garden' };
  const seq = farmLife.workAt(S.at, S.face, acts, () => { if (GARDEN_UI.work && GARDEN_UI.work.seq === seq) GARDEN_UI.work = null; done(); }, o);
  if (!seq) return false;
  GARDEN_UI.work = { kind, crop, seq, until: performance.now() + 100e3 };
  return true;
}
// a little burst over bed i: seeds as it's sown, its vegetables (and leaves) as it's picked
function bedBurst(i, colour, n, leaf) {
  const it = DEC.items.garden; if (!it) return;
  const v = new THREE.Vector3(GARDEN_BEDX[i], 0.32, GARDEN_BEDZ[i]).applyMatrix4(it.d.m);
  bitsAt(v, n, colour, { speed: 0.7, up: 1.8, life: 0.9, size: 0.045, g: 5 }); if (leaf) bitsAt(v, 5, leaf, { speed: 0.6, up: 1.5, life: 0.8, size: 0.035, g: 5 });
  wake(1200);
}
function vegBits(hand, crop) { bitsAt(hand, 4, CROP_COLOUR[crop] || '#ef8a2c', { speed: 0.5, up: 1.7, life: 0.8, size: 0.04, g: 5 }); bitsAt(hand, 3, '#5b9440', { speed: 0.5, up: 1.5, life: 0.7, size: 0.03, g: 5 }); }
function sowBed(i, crop) {
  if (GARDEN_UI.work) GARDEN_UI.work.seq.finish();      // (still at the garden's last job: that one done now)
  const r = game.sowBed(i, crop); if (!r) return false;
  if (r.broke) { hint(game.t('garden_broke')); return false; }
  gameUI.close(); gameUI.refresh(); gameUI.bumpCoins();
  // (20 Nov 2026, Audrey: "When I click on the 1st bed, it waits for the farmer… the other beds are not waiting so it seems
  // that the 1st one is slow. Let's do the same as the field, instant harvest": sown and picked at once, a little burst
  // from the bed itself; the farmer no longer walks over to do it)
  const C = CROPS[crop];
  GARDEN_UI.hold[i] = null; tickGarden(); bedBurst(i, '#d9c08a', 10);
  hint(game.t('garden_sowed', { e: C.e, crop: game.t('crop_' + crop), c: C.seed, t: gameUI.dur(C.grow) }));
  return true;
}
function pickBed(i) {
  if (GARDEN_UI.work) GARDEN_UI.work.seq.finish();
  const was = game.data.garden.beds[i].crop, r = game.pickBed(i); if (!r) return false;
  if (r.kept) { pantrySheet(game.t('garden_full', { crop: game.t('crop_l_' + r.crop) })); return true; }      // (no room on that shelf: the pantry, to sell some or keep them; Audrey 10 Nov 2026: "I should be offered to keep it sell")
  gameUI.close(); gameUI.refresh();
  const C = CROPS[r.crop];
  GARDEN_UI.hold[i] = null; tickGarden(); bedBurst(i, CROP_COLOUR[r.crop] || '#ef8a2c', 8, '#5b9440');      // (picked at once: 20 Nov 2026, as sowing)
  hint(game.t(r.full ? 'garden_part' : 'garden_picked', { e: C.e, n: r.n, crop: game.t('crop_l_' + r.crop), xp: r.xp })); gameUI.refresh();
  return true;
}
// ---- a treat from the garden for a coop (its card, from a bird's): given, the farmer goes into the pen and scatters it
// (by day, about the farm), else it's simply there on the ground for them
function treatCard(coopId) {
  holdBird(null); TREAT_COOP = coopId;
  gameUI.treatSheet(coopId, { give: k => giveTreat(coopId, k) });
}
function giveTreat(coopId, crop) {
  const plot = gamePlots().find(p => p.gc && p.gc.id === coopId), r = game.giveTreat(coopId, crop); if (!r) return null;
  gameUI.close(); gameUI.refresh();
  const said = game.t(r.exp ? 'treat_given_x' : 'treat_given', { farmer: farmerName() });
  const P = plot && farmLife && !farmLife.home && !farmLife.running && !farmLife.pending ? penSpec(plot) : null;
  if (P && farmLife.visitPen(P, 'treat', null, crop)) { hint(said); wake(1000); return r; }
  if (plot) { const P2 = penSpec(plot, true); if (P2) { const v = new THREE.Vector3(); P2.plot.frame.updateMatrixWorld(true); for (let k = 0; k < 3; k++) { v.set(P2.throwAt[0], 0.5, P2.throwAt[1]); P2.scatter(v, 8, crop); } } }
  hint(said); wake(1000);
  return r;
}
// little bits flying: seed from his hand onto the field, straw as he cuts, a golden puff over the field when it's done
const BITS = [];
let BIT_TEX = null;
function bitsAt(at, n, colour, o = {}) {
  if (!BIT_TEX) BIT_TEX = fxTexture64(64, c => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.beginPath(); c.arc(32, 32, 30, 0, Math.PI * 2); c.fill(); });
  const R = Math.random;
  for (let i = 0; i < n; i++) {
    const mat = new THREE.SpriteMaterial({ map: BIT_TEX, color: colour, transparent: true, depthWrite: false }); mat.userData.noGrade = true;
    const sp = new THREE.Sprite(mat), a = (o.dir ?? R() * Math.PI * 2) + (R() - 0.5) * (o.spread ?? 6.3), v = (o.speed || 1) * (0.5 + R() * 0.7);
    sp.position.copy(at); sp.scale.setScalar(o.size || 0.03); scene.add(sp);
    BITS.push({ sp, v: new THREE.Vector3(Math.sin(a) * v, (o.up ?? 1.2) * (0.6 + R() * 0.6), Math.cos(a) * v), t: 0, life: o.life || 1.1, g: o.g ?? 6, floor: o.floor ?? 0.02, size: o.size || 0.03, grow: o.grow || 0 });
  }
  wake(1500);
}
function tickBits(dt) {
  for (let i = BITS.length - 1; i >= 0; i--) {
    const B = BITS[i]; B.t += dt;
    B.v.y -= B.g * dt; B.sp.position.addScaledVector(B.v, dt);
    if (B.sp.position.y < B.floor) { B.sp.position.y = B.floor; B.v.set(0, 0, 0); }
    B.sp.scale.setScalar(B.size * (1 + B.grow * B.t));
    B.sp.material.opacity = Math.min(1, (B.life - B.t) * 3);
    if (B.t >= B.life) { B.sp.removeFromParent(); B.sp.material.dispose(); BITS.splice(i, 1); }
  }
  if (BITS.length) wake(100);
}
function seedThrow(hand, heading, k) { bitsAt(hand, 14, '#d9c08a', { dir: heading + (k - 2.5) * 0.35, spread: 0.9, speed: 1.6, up: 0.9, life: 1.3, size: 0.022 }); }
function seedsOver(k = 0) {                                       // (sown with nobody there to see: the seed just lands)
  const it = DEC.items[WID[k]]; if (!it) return;
  const v = new THREE.Vector3();
  for (let i = 0; i < 6; i++) { v.set((Math.random() - 0.5) * 3.6, 0.6, (Math.random() - 0.5) * 1.8).applyMatrix4(it.d.m); bitsAt(v, 6, '#d9c08a', { speed: 0.4, up: 0.3, life: 1, size: 0.022 }); }
}
function strawBits(hand, n) { bitsAt(hand, n, '#e7bf55', { speed: 0.7, up: 1.6, life: 0.9, size: 0.035, g: 5 }); }
function harvestPuff(k = 0) {
  const it = DEC.items[WID[k]]; if (!it) return;
  const v = new THREE.Vector3();
  for (let i = 0; i < 10; i++) { v.set((Math.random() - 0.5) * 4, 0.35, (Math.random() - 0.5) * 2).applyMatrix4(it.d.m); bitsAt(v, 3, '#f2d27a', { speed: 0.5, up: 1.4, life: 1.2, size: 0.12, g: 1.5, grow: 0.8 }); }
}
// the frame of honey in his hands (between them, as he holds it up)
function tickHoneyFrame() {
  if (!FIELD.frameOn || !farmLife || !farmLife.f.rig) { if (FIELD.frame) FIELD.frame.visible = false; return; }
  if (!FIELD.frame) { FIELD.frame = honeyFrame(); scene.add(FIELD.frame); }
  const B = farmLife.f.rig.B, a = B.wristL.getWorldPosition(new THREE.Vector3()), b = B.wristR.getWorldPosition(new THREE.Vector3()), h = farmLife.heading;
  FIELD.frame.position.copy(a).add(b).multiplyScalar(0.5).add(new THREE.Vector3(Math.sin(h) * 0.07, 0.07, Math.cos(h) * 0.07));
  FIELD.frame.rotation.set(-0.85, h, 0, 'YXZ'); FIELD.frame.visible = true;          // (tipped back: its comb shows)
}
// the frame of honey itself (also the onboarding pictures': intro.js)
function honeyFrame() {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96;                 // (the comb: golden cells, a few capped)
  const cx = cv.getContext('2d'); cx.fillStyle = '#e39a1c'; cx.fillRect(0, 0, 128, 96);
  for (let r = 0; r < 9; r++) for (let q = 0; q < 12; q++) {
    const x = q * 11 + (r % 2) * 5.5 + 3, y = r * 10.5 + 4; cx.beginPath();
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; cx.lineTo(x + Math.cos(a) * 5.4, y + Math.sin(a) * 5.4); }
    cx.closePath(); cx.fillStyle = (q * 7 + r * 3) % 5 === 0 ? '#f6d48a' : '#f2b13a'; cx.fill(); cx.strokeStyle = '#b8740f'; cx.lineWidth = 1.2; cx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(), wood = new THREE.MeshLambertMaterial({ color: '#c8a26a' }), comb = new THREE.MeshLambertMaterial({ map: tex, emissive: '#3a2000' });
  const add = (w, h, d, x, y, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, 0); m.castShadow = true; g.add(m); };
  add(0.25, 0.018, 0.03, 0, 0.09, wood); add(0.25, 0.012, 0.025, 0, -0.085, wood); add(0.014, 0.18, 0.025, -0.118, 0, wood); add(0.014, 0.18, 0.025, 0.118, 0, wood);
  add(0.222, 0.16, 0.016, 0, 0, comb);
  for (const m of [wood, comb]) nightGrade(m);
  return g;
}
// the field's sign and the honey pot: placed each frame (game bubbles), their words when they change
function fieldBubbles(w, h) {
  tickGlows();
  const mk = (cls, onTap) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'gbub ' + cls; e.hidden = true; e.addEventListener('click', ev => { ev.stopPropagation(); onTap(); }); document.body.append(e); return e; };
  for (const k of [0, 1]) if (!FIELD.f[k].bub) FIELD.f[k].bub = mk('gwheat gquiet', () => wheatTap(k));      // (16 Nov 2026, Audrey: "trop de notifications sur les parcelles": not shown any more; a basket or a seed packet stands at the field instead)
  if (!FIELD.hbub) FIELD.hbub = mk('ghoney', () => honeyTap());
  const put = (e, show, v, up = 0) => {
    if (!show || inside.open || SHOWDAY) { e.hidden = true; return; }
    v.project(camera);
    const sx = (v.x + 1) / 2 * w, sy = (1 - v.y) / 2 * h - up;
    if (v.z > 1 || sx < -40 || sx > w + 40 || sy < 20 || sy > h + 40) { e.hidden = true; return; }
    bubAt(e, sx, sy);
  };
  for (const k of [0, 1]) {      // (each field its own)
    const W = DEC.items[WID[k]], F = FIELD.f[k], st = game.wheatStage(undefined, k), busy = FIELD.work && FIELD.work.kind !== 'honey' && FIELD.work.k === k;
    if (W && game.wheat(k) && !busy && DMOVE.id !== WID[k]) {
      const txt = st === 'soil' ? '🌾 ' + game.t('bub_sow') : st === 'ripe' ? '🌾 ' + game.t('bub_harvest') : '';      // (growing: no bubble)
      if (F.bub.textContent !== txt) { F.bub.textContent = txt; F.bub.classList.toggle('ripe', st === 'ripe'); }
      put(F.bub, !!txt, bubV.set(0, 0.45, 0).applyMatrix4(W.d.m));      // (over the field's middle, Audrey 6 Nov: "This message should also be centred")
    } else F.bub.hidden = true;
  }
  // the kitchen garden: a bubble over each bed (11 Nov 2026, Audrey: "Can I nave 1 bubble per field please"): empty: "Sow" (its
  // card); growing: what's in it and how long; ripe: "Pick" (that bed picked straight away)
  const Gd = DEC.items.garden, gOn = Gd && DMOVE.id !== 'garden' && game.data.garden;      /* (14 Nov 2026, Audrey: "When I click on pick, all the other ones go and I need to wait until I can pick the next one. They should work independently": the other beds keep their bubbles while the farmer's at one; only the bed he's at has none) */
  if (!GARDEN_UI.bubs) GARDEN_UI.bubs = GARDEN_BEDX.map((_, i) => mk('gwheat ggarden gquiet', () => bedTap(i)));
  // (how much each says goes by the room there is on the screen: its words; if two would touch, its picture alone; if
  // those would touch too (zoomed far out): one bubble for the garden, as before. Widths measured once a wording)
  const bedTxt = (i, m) => { const bed = game.data.garden.beds[i], stg = game.bedStage(i), ico = (CROPS[bed.crop] || {}).e || '🌱'; return stg === 'ripe' ? '🧺' + (m === 2 ? ' ' + game.t('bub_pick') : '') : !bed.crop ? '🌱' + (m === 2 ? ' ' + game.t('bub_sow') : '') : ico + (m === 2 ? ' ' + gameUI.dur(game.bedLeft(i)) : ''); };
  const bubW = t => { const C = GARDEN_UI.wide || (GARDEN_UI.wide = new Map()); if (!C.has(t)) { const M = GARDEN_UI.meas || (GARDEN_UI.meas = (() => { const e = document.createElement('span'); e.className = 'gbub gwheat ggarden'; e.style.cssText = 'visibility:hidden;pointer-events:none;left:-999px;top:-999px;transform:none'; document.body.append(e); return e; })()); M.textContent = t; C.set(t, M.offsetWidth); if (C.size > 200) C.clear(); } return C.get(t); };
  // (11 Nov 2026, 21:36, Audrey, three bubbles with pictures only: "Bug in the display of the growing fruits": each bed
  // always says its words now (what's growing and how long, Sow, Pick); where two would touch, the one further up the
  // screen floats a little higher; only zoomed so far out that the beds are a finger apart is it one bubble for the garden)
  let mode = 0, lift = [0, 0, 0, 0, 0, 0];
  if (gOn) { const at = GARDEN_BEDX.map((x, i) => { bubV.set(x, BED_BUB_Y[i], GARDEN_BEDZ[i]).applyMatrix4(Gd.d.m).project(camera); return [(bubV.x + 1) / 2 * w, (1 - bubV.y) / 2 * h]; });
    if (Math.hypot(at[1][0] - at[0][0], at[1][1] - at[0][1]) >= 34) {
      mode = 2; const order = GARDEN_BEDX.map((_, i) => i).sort((i, j) => at[j][1] - at[i][1]), placed = [];      // (the lowest on the screen first: it stays; those above make room)
      for (const i of order) { const bd = game.data.garden.beds[i]; if (!bd || GARDEN_UI.hold[i] || (bd.crop && game.bedStage(i) !== 'ripe')) continue;      // (a growing bed has no bubble: no room kept for it)
        const bw = bubW(bedTxt(i, 2)); let up = 0;
        for (let n = 0; n < 6; n++) { const R = [at[i][0] - bw / 2 - 4, at[i][0] + bw / 2 + 4, at[i][1] - up - 45, at[i][1] - up + 4], hit = placed.find(Q => R[1] > Q[0] && R[0] < Q[1] && R[3] > Q[2] && R[2] < Q[3]); if (!hit) { placed.push(R); break; } up = at[i][1] + 4 - hit[2] + 2; if (n === 5) placed.push(R); }
        lift[i] = up; } } }
  GARDEN_UI.one = mode === 0;
  GARDEN_UI.bubs.forEach((B, i) => {
    const bed = gOn && !GARDEN_UI.hold[i] && game.data.garden.beds[i]; if (!bed) { B.hidden = true; return; }
    if (mode === 0) {
      if (i !== 1) { B.hidden = true; return; }
      const gt = gardenBubble(); if (B.textContent !== gt.txt) { B.textContent = gt.txt; B.classList.toggle('ripe', gt.ripe); }
      put(B, !gt.wait && !GARDEN_UI.work, bubV.set(0, 0.55, game.data.garden.beds.length > 6 ? GARDEN_ROW2 : game.data.garden.beds.length > 3 ? GARDEN_ROW2 / 2 : 0).applyMatrix4(Gd.d.m)); return;
    }
    const stg = game.bedStage(i), todo = stg === 'ripe' || !bed.crop, txt = bedTxt(i, mode);      // (growing: no bubble)
    if (B.textContent !== txt) { B.textContent = txt; B.classList.toggle('ripe', stg === 'ripe'); }
    put(B, todo, bubV.set(GARDEN_BEDX[i], BED_BUB_Y[i], GARDEN_BEDZ[i]).applyMatrix4(Gd.d.m), lift[i]);
  });
  GARDEN_UI.bub = GARDEN_UI.bubs.find(B => !B.hidden) || GARDEN_UI.bubs[0];      // (the tests': the first one showing)
  const Hv = DEC.items.beehives, n = Hv && !FIELD.honey && DMOVE.id !== 'beehives' ? game.honeyAt() : 0;
  if (n) {
    const txt = '🍯 ' + n; if (FIELD.hbub.textContent !== txt) FIELD.hbub.textContent = txt;
    Hv.d.box.getCenter(bubV); bubV.y = Hv.d.box.max.y + 0.05; put(FIELD.hbub, true, bubV.applyMatrix4(Hv.d.m));
  } else FIELD.hbub.hidden = true;
}
// ---- the first day (release 1 step 10; Audrey: "Scenes from the 3D farm"): on a new farm, four pictures first (gameui
// introCards: your forever flock, eggs and chicks, land and new breeds, shows and honey), then a guide: a little card
// under the top bar ("First day · 1 of 5") saying what to do, and a bouncing arrow over where to tap: collect the first egg,
// cuddle a hen (then ♥ Cuddle in her card), sow the wheat field (its sign, then Sow), Today's jobs, the shop. Each done:
// a few coins ("Well done! +10 coins"), the last a bonus. Something off screen: "Show me" brings the view there (the
// player's tap; the view never moves by itself). Skip: no more guide. Hidden while a card's open (unless the arrow points
// into it), while something's being moved, inside a coop, on show day
const GUIDE_UI = { card: null, n: null, text: null, show: null, arrow: null, on: false, intro: false, k: '' };
// ---- "Best played sideways" (Audrey, 28 Oct: "Sideway for phones and tablets"; a website can't turn the screen round
// itself, the stores' app will lock it): a phone or tablet held upright, the farm open with nothing else up, gets a gentle
// tip at the top, a little phone turning, once a visit; gone after a few seconds, at a tap, or once it's turned
const TURN = { el: null, shown: false, at: 0, hideAt: 0 };
function tickTurnTip(now) {
  if (TURN.shown && !TURN.el) return;
  if (now - TURN.at < 1000) return; TURN.at = now;
  const upright = innerHeight > innerWidth * 1.05;
  if (TURN.el) { if (!upright || now > TURN.hideAt || document.querySelector('.gsheet:not([hidden])')) hideTurnTip(); return; }      // (gone too when a card opens)
  if (!upright || !(window.matchMedia && matchMedia('(pointer: coarse)').matches) || (navigator.webdriver && !params.has('turntip'))) return;
  try { if (sessionStorage.getItem('ff3d.turntip')) { TURN.shown = true; return; } } catch (e) { /* */ }
  if (document.getElementById('loading') || !openedAt || now < newsFrom + 800) return;          // (the farm opened, and a moment to look at it first)
  if (document.querySelector('.gsheet:not([hidden])') || document.documentElement.classList.contains('gwelcoming') || inside.open || (replay && replay.on) || SHOWDAY || GUIDE_UI.intro) return;
  TURN.shown = true; try { sessionStorage.setItem('ff3d.turntip', '1'); } catch (e) { /* */ }
  const tablet = Math.min(innerWidth, innerHeight) >= 600, e = TURN.el = document.createElement('div'); e.className = 'gturn';
  e.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>';
  const t = document.createElement('span'); t.textContent = game.t(tablet ? 'turn_tip_tablet' : 'turn_tip_phone'); e.append(t);
  e.addEventListener('click', hideTurnTip); document.body.append(e); document.body.classList.add('gturning');
  TURN.hideAt = now + 7000;
}
function hideTurnTip() { if (!TURN.el) return; const e = TURN.el; TURN.el = null; document.body.classList.remove('gturning'); e.classList.add('gout'); setTimeout(() => e.remove(), 400); }
const GUIDE_OFF = params.has('q') && !params.has('firstday');      // (the automated tests' pages: none, unless asked for)
function guideEls() {
  if (GUIDE_UI.card) return GUIDE_UI;
  const G = GUIDE_UI, mk = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };
  G.card = mk('section', 'gguide'); G.card.hidden = true;
  G.n = mk('div', 'gguide-n'); G.text = mk('p', 'gguide-t');
  const row = mk('div', 'gguide-row'); G.show = mk('button', 'gguide-show'); G.show.type = 'button';
  const skip = mk('button', 'gguide-skip'); skip.type = 'button';
  G.show.addEventListener('click', () => { const T = guideTarget(game.guideStep()); if (T && T.world) focusOn(T.world.x, T.world.z, Math.min(view.size, sideways() ? 2.6 : 3.2)); });
  skip.addEventListener('click', () => { game.guideSkip(); G.on = false; G.card.hidden = true; G.arrow.hidden = true; });
  row.append(G.show, skip); G.card.append(G.n, G.text, row); document.body.append(G.card);
  G.arrow = mk('div', 'garrow'); G.arrow.hidden = true;
  G.arrow.innerHTML = '<svg viewBox="0 0 34 40"><path d="M10 2h14v18h8L17 38 2 20h8z" fill="#f2c94c" stroke="#7a5200" stroke-width="2.4" stroke-linejoin="round"/></svg>';
  document.body.append(G.arrow);
  G.skipEl = skip;
  return G;
}
// where to tap for a step: a thing on screen (el), or a place on the farm (world), and what the card says
function guideTarget(k) {
  if (!k) return null;
  const sheetEl = sel => gameUI.isOpen ? document.querySelector('.gsheet ' + sel) : null, plot = gamePlots()[0], v = new THREE.Vector3();
  if (k === 'eggs') {
    const B = plot && bubbleFor(plot);
    if (B && plot.gc.eggs > 0) { const G = nestOf(plot); v.set(G.win[0], G.win[2] + 0.1, 0.52); plot.frame.localToWorld(v); return { el: B.eggs.hidden ? null : B.eggs, world: v, say: 'guide_eggs' }; }
    if (plot) { const G = nestOf(plot); v.set(G.seat[0], G.win[2], 0.5); plot.frame.localToWorld(v); }
    return { world: plot ? v : null, say: 'guide_eggs_wait', none: true };
  }
  if (k === 'cuddle') {
    if (gameUI.kind === 'bird') { const e = sheetEl('.gcuddle'); return { el: e, say: 'guide_cuddle_card', inSheet: true }; }
    const hen = plot && plot.birds.find(b => b.kind === 'hen' && b.root.visible && !b.asleep);
    if (hen) { hen.root.getWorldPosition(v); v.y += hen.hitY + 0.35; }
    return { world: hen ? v : null, say: 'guide_cuddle' };
  }
  if (k === 'sow') {
    if (gameUI.kind === 'wheat') return { el: sheetEl('.gbtn'), say: 'guide_sow_card', inSheet: true };
    const W = DEC.items.wheat; if (W) v.set(0, 0.5, 1.0).applyMatrix4(W.d.m);
    return { el: FIELD.f[0].bub && !FIELD.f[0].bub.hidden ? FIELD.f[0].bub : null, world: W ? v : null, say: 'guide_sow' };
  }
  if (k === 'jobs') return { el: document.querySelector('.gbar .gjobs'), say: 'guide_jobs' };
  if (k === 'shop') return { el: document.querySelector('.gbar .gpill:not(.glvl)'), say: 'guide_shop' };
  return null;
}
// each frame: the card and the arrow
function tickGuide() {
  if (!GAME_MODE || !game.data) return;
  const G = guideEls(), k = game.guideStep();
  const off = () => { G.card.hidden = true; G.arrow.hidden = true; };
  if (!k || !G.on || inside.open || MOVE.plot || DMOVE.id || SHOWDAY || gameUI.kind === 'intro' || (replay && replay.on)) { off(); return; }
  const T = guideTarget(k);
  if (!T) { off(); return; }
  const sheetOpen = gameUI.isOpen;
  if (sheetOpen && !T.inSheet) { off(); return; }
  // the card: its words, Show me when the place is off screen
  let sx = 0, sy = 0, onScreen = false, up = false;
  if (T.el) { const r = T.el.getBoundingClientRect(); sx = r.left + r.width / 2; sy = r.top; onScreen = r.width > 0 && r.bottom > 0 && r.top < innerHeight; if (r.top < 70) { up = true; sy = r.bottom; } }      // (at the top: the arrow under it, pointing up)
  else if (T.world) { bubV.copy(T.world).project(camera); sx = (bubV.x + 1) / 2 * canvas.clientWidth; sy = (1 - bubV.y) / 2 * canvas.clientHeight; onScreen = bubV.z < 1 && sx > 20 && sx < canvas.clientWidth - 20 && sy > 60 && sy < canvas.clientHeight - 20; }
  const idx = GUIDE.indexOf(k) + 1, nTxt = game.t('guide_n', { n: idx, of: GUIDE.length }), txt = game.t(T.say);
  if (G.k !== k + T.say) { G.k = k + T.say; G.n.textContent = nTxt; G.text.textContent = txt; G.show.textContent = game.t('guide_show'); G.skipEl.textContent = game.t('guide_skip'); }
  G.card.hidden = sheetOpen;
  G.show.hidden = onScreen || !T.world;
  // the arrow: over the place to tap, bouncing
  if (onScreen && !T.none) { G.arrow.hidden = false; G.arrow.classList.toggle('up', up); G.arrow.style.left = sx.toFixed(1) + 'px'; G.arrow.style.top = (up ? sy + 2 : sy - 2).toFixed(1) + 'px'; }
  else G.arrow.hidden = true;
}
// a step done (k): its coins, the word after what was said; the last: the bonus
function guideDid(k) {
  if (GUIDE_OFF) return;
  const r = game.guideDid(k); if (!r) return;
  gameUI.refresh(); gameUI.bumpCoins();
  hintNext(game.t(r.done ? 'guide_done' : 'guide_did', { c: r.coins, x: r.xp }));
  GUIDE_UI.k = '';
}
// the first day starts: the pictures (a new farm), then the guide
function startFirstDay(isNew) {
  if (!GAME_MODE || !game.data || !game.guideStep() || GUIDE_OFF) return;
  if (isNew) { GUIDE_UI.intro = true; holdBird(null); gameUI.introCards(() => {}); }
  else GUIDE_UI.on = true;
}
// ---- the daily egg hunt (7 Nov 2026, Audrey's choice: "Daily egg hunt: each day a hen hides a golden egg somewhere on the
// farm for you to find"): today's golden egg, hidden on your land by one of your hens, tucked in by a bush, a tree or a
// rock still standing on a field that's yours, where there's room (the same spot all day: from the day's own number). It
// glints now and then. A tap on it (or close by): found, it hops up in a sparkle and is gone; paid ("You found Ginger's
// golden egg!"). Once a day, as the farm opens or the day turns, a word that it's hidden. game.js huntToday, huntFind
const HUNT_UI = { mesh: null, glint: null, day: '', at: null, said: '', pop: 0, t: 0 };
function huntSpot(T) {
  const own = new Set(game.data.land), gone = new Set(game.data.cleared), nav = navGrid(), pts = [];
  for (const o of [...V.bushes, ...V.trees, ...V.rocks]) {
    if (gone.has(o.id)) continue;
    const f = fieldAt(o.pos[0], o.pos[2]); if (f < 0 || !own.has(f)) continue;
    const R = o.id[0] === 't' ? 0.78 : o.id[0] === 'b' ? 0.58 : 0.42;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.3, x = o.pos[0] + Math.cos(a) * R, z = o.pos[2] + Math.sin(a) * R; if (fieldAt(x, z) === f && nav.freeAt(x, z) && nav.freeAt(x + 0.2, z) && nav.freeAt(x - 0.2, z)) pts.push([x, z]); }
  }
  if (!pts.length) {                                     // (no bush or tree on your land: somewhere free in front of the farmhouse)
    const fh = V.props.find(q => q.model === 'farmhouse'), c = fh ? fh.pos : V.house;
    for (let k = 0; k < 24; k++) { const a = k * 0.9, d = 3 + (k % 4); const x = c[0] + Math.cos(a) * d, z = c[2] + Math.sin(a) * d; if (nav.freeAt(x, z)) pts.push([x, z]); }
  }
  return pts.length ? pts[Math.floor(T.seed * pts.length) % pts.length] : null;
}
function huntGlintTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 30); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(0.25, 'rgba(255,230,140,0.7)'); g.addColorStop(1, 'rgba(255,220,120,0)');
  c.fillStyle = g; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 7 : 31; c.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } c.closePath(); c.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function huntMesh() {
  if (HUNT_UI.mesh) return HUNT_UI.mesh;
  const m = new THREE.MeshStandardMaterial({ color: '#f2bf3f', metalness: 0.55, roughness: 0.28, emissive: '#5a3a00', emissiveIntensity: 0.35 }); nightGrade(m);
  const egg = new THREE.Mesh(new THREE.SphereGeometry(0.058, 22, 16).scale(1, 1.32, 1).translate(0, 0.07, 0), m); egg.castShadow = true;      // (a storybook egg, a little bigger than life, so it can be found on a phone)
  const sm = new THREE.SpriteMaterial({ map: huntGlintTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); sm.userData.noGrade = true;
  const gl = new THREE.Sprite(sm); gl.position.set(0.025, 0.13, 0); gl.scale.setScalar(0.001); egg.add(gl);
  egg.visible = false; scene.add(egg); HUNT_UI.mesh = egg; HUNT_UI.glint = gl;
  return egg;
}
// each frame: today's egg where it is (or gone once found), its glint every few seconds, a found one hopping off
function tickHunt(dt) {
  if (!GAME_MODE || !game.data) return;
  const egg = huntMesh();
  if (HUNT_UI.pop > 0) {                                  // (found: up in a little hop, turning, and gone)
    HUNT_UI.pop = Math.max(0, HUNT_UI.pop - dt); const u = 1 - HUNT_UI.pop / 0.9;
    egg.position.y = HUNT_UI.at[2] + 0.5 * Math.sin(Math.min(1, u) * Math.PI) * 0.6; egg.rotation.y += dt * 9; egg.scale.setScalar(1 + 0.4 * Math.sin(u * Math.PI));
    HUNT_UI.glint.material.opacity = 1; HUNT_UI.glint.scale.setScalar(0.25 * (1 - u) + 0.05);
    if (!HUNT_UI.pop) { egg.visible = false; egg.scale.setScalar(1); }
    wake(100); return;
  }
  if (!game.huntOpen() || inside.open) { egg.visible = false; return; }
  const T = game.huntToday();
  if (T.found) { egg.visible = false; HUNT_UI.day = T.day; return; }
  if (HUNT_UI.day !== T.day + '|' + game.data.land.length) {      // (a new day, or more land: where it is today)
    HUNT_UI.day = T.day + '|' + game.data.land.length; const at = huntSpot(T);
    if (!at) { egg.visible = false; return; }
    HUNT_UI.at = [at[0], at[1], groundY(at[0], at[1])]; egg.position.set(at[0], HUNT_UI.at[2], at[1]); egg.rotation.set(0.25, T.seed * 6.28, 0.12);
  }
  egg.visible = true;
  HUNT_UI.t += dt; const k = (HUNT_UI.t % 3.6) / 3.6, tw = k < 0.18 ? Math.sin(k / 0.18 * Math.PI) : 0;      // (a twinkle every 3.6 seconds)
  HUNT_UI.glint.scale.setScalar(0.001 + 0.3 * tw); HUNT_UI.glint.material.opacity = tw; HUNT_UI.glint.material.rotation = HUNT_UI.t * 0.8;
  if (HUNT_UI.said !== T.day && !gameUI.isOpen && !GUIDE_UI.on && !GUIDE_UI.intro && hintLeft <= 0 && performance.now() > newsFrom + 2500) { HUNT_UI.said = T.day; hint(game.t('hunt_hint', { hen: T.hen })); }      // (never over another word: after it)
}
// a tap on the screen near today's egg (within a thumb's width of it): found
function huntTap(x, y) {
  const egg = HUNT_UI.mesh; if (!GAME_MODE || !game.data || !egg || !egg.visible || HUNT_UI.pop > 0 || inside.open) return false;
  bubV.set(egg.position.x, egg.position.y + 0.06, egg.position.z).project(camera);
  const sx = (bubV.x + 1) / 2 * canvas.clientWidth, sy = (1 - bubV.y) / 2 * canvas.clientHeight;
  if (bubV.z > 1 || Math.hypot(sx - x, sy - y) > 30) return false;
  const r = game.huntFind(); if (!r) return false;
  HUNT_UI.pop = 0.9;
  hint(game.t('hunt_found', { hen: r.hen, c: r.coins, x: r.xp }) + (r.streak > 1 ? ' · ' + game.t('hunt_streak', { n: r.streak }) : '') + ' · ' + game.t('hunt_total', { n: r.n }));
  gameUI.refresh(); gameUI.bumpCoins(); farmSound('egg_mum', egg.position.x, egg.position.z, 1.3);      // (a hen's egg song)
  wake(1500); return true;
}
// ---- farm moments (17 Nov 2026, Audrey's pick: "Farm moments"; 20 Nov, the first, a hen out: "Find her and tap her", the
// farmer carries her home; game.js MOMENTS, moment, momentDue, henOut, henFound, henBack). As the farm opens, or the game
// comes back after half an hour or more, by day: now and then one of your hens (a Rebel first) has slipped out of her pen
// and is somewhere on your land, by a bush, a tree or a rock: "🐔 A hen is out!" beside the coins (a tap: the word again),
// and over her, when she's on the screen, her name. She potters about there (pecking, scratching, a few steps, a shake).
// A tap on her (or her name): found (a few coins, a cuddle's worth of love); she stops and waits, the farmer hurries over,
// scoops her up ("There you are!"), carries her home in his arms, in through her gate, sets her down ("Home you go!").
// While she's out she isn't in her pen (STRAY.gid: the coop's build leaves her out): a bird of her own here, in the farm's
// own frame. Not found by 20:30: she goes home by herself. The farmer busy: on his list; can't come at all: home by herself
const STRAY = { plot: null, bird: null, gid: null, seq: null, roll: false, bub: null, pillOn: null };
function strayPlot() {
  if (STRAY.plot) return STRAY.plot;
  const frame = new THREE.Group(); frame.name = 'stray'; scene.add(frame); frame.updateMatrixWorld(true);
  return (STRAY.plot = { kind: 'stray', frame, group: frame, birds: [], centre: new THREE.Vector3() });
}
const strayHome = gb => gb && gamePlots().find(q => q.gc && q.gc.id === gb.coop && q.kind === 'coop');
// where a hen out can be: by a bush, a tree or a rock still standing on your land, out in the open where the farmer can get
// to her, well away from her own coop (5 to 30 m) and from today's golden egg
function straySpot(home, r, near = 5, far = 30) {
  const own = new Set(game.data.land), gone = new Set(game.data.cleared), nav = navGrid(), reach = farmReach(), pts = [];
  const c = home.frame.localToWorld(new THREE.Vector3(0, 0, 1.2)), egg = HUNT_UI.mesh && HUNT_UI.mesh.visible ? HUNT_UI.at : null;
  const ok = (x, z) => { const f = fieldAt(x, z), d = Math.hypot(x - c.x, z - c.z); return f >= 0 && own.has(f) && d > near && d < far && nav.freeAt(x + 0.25, z) && nav.freeAt(x - 0.25, z) && nav.freeAt(x, z + 0.25) && nav.freeAt(x, z - 0.25) && !!nav.nearestIn(reach, x, z, 0) && !(egg && Math.hypot(x - egg[0], z - egg[1]) < 2.5); };
  for (const o of [...V.bushes, ...V.trees, ...V.rocks]) {
    if (gone.has(o.id)) continue;
    const R = o.id[0] === 't' ? 0.95 : o.id[0] === 'b' ? 0.75 : 0.6;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.2, x = o.pos[0] + Math.cos(a) * R, z = o.pos[2] + Math.sin(a) * R; if (ok(x, z)) pts.push([x, z]); }
  }
  for (let k = 0; pts.length < 3 && k < 300; k++) { const a = r() * 6.28, d = near + 1 + r() * Math.min(14, far - near - 1), x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (ok(x, z)) pts.push([x, z]); }      // (no bush or tree about: in the open)
  return pts.length ? pts[Math.floor(r() * pts.length) % pts.length] : null;
}
// her bird out there (a reload: back where she was); her bird in the pen gone meanwhile
function strayMake(gid, at) {
  const gb = game.bird(gid), home = strayHome(gb); if (!gb || !home) return null;
  const old = allBirds.find(x => x.gid === gid && x.plot && x.plot.kind === 'coop');
  if (old) { if (heldBird === old) holdBird(null); removeBird(old); }
  const SP = strayPlot(), r = rng(901 + allBirds.length);
  const b = new Bird(SP, home.breed, 'hen', home.breed === 'sil' ? silColour(gb.breed) || 'white' : lineColour(gb.breed), [at[0], 0, at[1]], r() * 6.28, r);
  b.name = gb.name; b.pers = gb.pers; b.gid = gb.id; b.blob = freeBlobs.length ? freeBlobs.pop() : -1;
  b.root.position.y = 0.015 + groundY(at[0], at[1]);
  b.stray = { at: [at[0], at[1]], t: 0.6, to: null, act: null, carry: null, called: false, fade: 0 };
  const mo = game.moment(); if (mo && mo.k === 'hen' && mo.o && mo.b === gid) { b.stray.orchard = true; const tr = orchardAt(...ORCH_TREE[orchSpotOf(at)]); if (tr) b.root.rotation.y = Math.atan2(tr[0] - at[0], tr[1] - at[1]); }      // (the orchard's apple thief: facing her tree)
  SP.birds.length = 0; SP.birds.push(b); allBirds.push(b);
  STRAY.bird = b; STRAY.gid = gid; STRAY.seq = null;
  return b;
}
// the third farm moment (20 Nov 2026, "Carry on"; the 17 Nov mock-up: "Follow the peeps and bring the chick back to its
// mum"): while a coop has chicks (their first day), one of them may wander off a few metres (3 to 12) to a bush, a tree or a
// rock on your land, peeping ("peep!" floats up from it, its chirps heard from where it is: louder, and from that side, as
// the view comes near it; "🐣 peep!" over it on the screen). Its own bird moves out here (the coop's count of its chicks
// still has it: gameChicks); found and tapped, the farmer carries it back the same way and sets it down in the pen, its
// mum hops and flaps for joy, hearts. Not found by 20:30: it finds its way back by itself
// (21 Nov 2026, Audrey: "The mum needs to be worried"): while one of her chicks is lost, its mum paces up and down her
// yard by the fence on its side, stops there and stretches up to look out towards it, calling (her clucks, heard from her
// pen; "❔" floats up over her on the screen), now and then a flap; once it's back, her hop and flap for joy (chickPut)
const WORRY_V = new THREE.Vector3();
function worryStep(b, dt) {
  const W = b.worry, p = b.root.position, o = { walking: false, up: 0, flap: 0 };
  const to = b.plot.frame.worldToLocal(WORRY_V.set(W.at[0], 0, W.at[1])), a = Math.atan2(to.x - p.x, to.z - p.z);
  W.t -= dt; if (W.fl > 0) { W.fl -= dt; o.flap = Math.sin(Math.max(0, Math.min(1, 1 - W.fl / 0.8)) * Math.PI); }
  const grown = b.plot.birds.filter(x => x !== b && x.kind !== 'chick' && x.root.visible);      // (the others of her coop: never into them; her own chicks at her heels don't hold her up)
  if (W.to) {      // (round what's in her yard)
    const q = W.way && W.way.length ? W.way[0] : W.to, x0 = p.x, z0 = p.z, r = b.stepToward(q[0], q[1], dt, 1.3, false); o.walking = r.walking;
    if (grown.some(x => { const d = Math.hypot(x.root.position.x - p.x, x.root.position.z - p.z); return d < 0.36 && d < Math.hypot(x.root.position.x - x0, x.root.position.z - z0); })) { p.x = x0; p.z = z0; W.to = null; W.way = null; W.t = 1.0 + b.r(); W.called = false; return o; }      // (someone in the way: she stops there)
    if (r.arrived && W.way && W.way.length) W.way.shift();
    else if (r.arrived || W.t < -5) { W.to = null; W.way = null; W.t = 1.4 + b.r() * 1.6; W.called = false; }
  } else if (W.t > 0) {      // (stopped by the fence: round to face her chick's way, up on her toes, a call)
    const t = b.turnTo(a, dt); o.walking = t.walking; o.up = t.done ? 0.85 : 0.3;
    if (t.done && !W.called) {
      W.called = true; W.calls = (W.calls || 0) + 1; const w = b.root.getWorldPosition(new THREE.Vector3()); farmSound('mum', w.x, w.z, 1.1);
      if (b.r() < 0.35) W.fl = 0.8;
      bubV.set(w.x, w.y + b.rig.scale * 1.05, w.z).project(camera); const sx = (bubV.x + 1) / 2 * canvas.clientWidth, sy = (1 - bubV.y) / 2 * canvas.clientHeight;
      if (bubV.z < 1 && sx > 0 && sx < canvas.clientWidth && sy > 30 && sy < canvas.clientHeight && !gameUI.isOpen && !inside.open) floatWord('❔', sx, sy - 18, 'gworry');
    }
  } else {      // (on to another spot by the fence on that side, a little along it)
    const Y = penOf(b.plot).yard, m = 0.3, cl = (v, lo, hi) => Math.max(lo + m, Math.min(hi - m, v));
    for (let k = 0; k < 8; k++) {
      const j = (b.r() - 0.5) * 1.4, q = [cl(to.x + Math.cos(a) * j, Y.min[0], Y.max[0]), cl(to.z - Math.sin(a) * j, Y.min[2], Y.max[2])];
      if (b.free(q[0], q[1]) && Math.hypot(q[0] - p.x, q[1] - p.z) > 0.25 && !grown.some(x => Math.hypot(x.root.position.x - q[0], x.root.position.z - q[1]) < 0.5)) { W.to = q; W.way = b.plan([q]); if (!W.way.length) W.way = [q]; break; }
    }
    if (!W.to) W.t = 0.8 + b.r();
  }
  return o;
}
// her worry on (where her chick is) or off; she leaves whatever she was playing at
function setWorry(mum, at) {
  if (!mum) return;
  if (!at) { if (mum.worry) { mum.worry = null; mum.target.copy(mum.root.position); mum.wait = 0.4; } return; }
  if (!mum.worry) { if (mum.play) endPlay(mum, true); mum.act = null; mum.route = null; mum.then = null; mum.eatAt = null; mum.worry = { t: 0.3, to: null, at: [at[0], at[1]] }; STRAY.worried = mum; }
  else { mum.worry.at[0] = at[0]; mum.worry.at[1] = at[1]; }
}
function chickMake(plot, ch, at) {
  if (heldBird === ch) holdBird(null);
  const i = plot.birds.indexOf(ch); if (i >= 0) plot.birds.splice(i, 1);
  const SP = strayPlot(); ch.lostFrom = plot; ch.plot = SP; SP.frame.add(ch.root);
  ch.act = null; ch.route = null; ch.then = null; ch.eatAt = null; ch.cuddle = null; if (ch.asleep) ch.wakeUp();
  ch.root.position.set(at[0], 0.015 + groundY(at[0], at[1]), at[1]); ch.root.rotation.y = Math.random() * 6.28;
  ch.stray = { at: [at[0], at[1]], t: 0.6, to: null, act: null, carry: null, called: false, fade: 0, chick: true, peep: 1.5 };
  SP.birds.length = 0; SP.birds.push(ch); STRAY.bird = ch; STRAY.gid = null; STRAY.seq = null;
  return ch;
}
function startChickOut(coopId = null) {
  if (STRAY.bird || game.moment()) return null;
  const r = rng(Math.floor(Date.now() / 1000) % 100000);
  const list = gamePlots().filter(p => p.kind === 'coop' && (!coopId || p.gc.id === coopId) && game.chicksIn(p.gc.id) && !p.farmer && !p.fw && !(inside.open && inside.plot === p));
  for (const plot of list) {
    const kids = gameChicks(plot).filter(ch => !ch.young && !ch.asleep && !ch.busy() && ch.root.visible && ch.appear >= 1); if (!kids.length) continue;
    const ch = kids[Math.floor(r() * kids.length) % kids.length], at = straySpot(plot, r, 3, 12); if (!at) continue;
    if (!game.chickOut(plot.gc.id, ch.kidI, at)) return null;
    chickMake(plot, ch, at);
    const mum = game.bird(game.coop(plot.gc.id).brood.hen);
    hintNext(game.t('mom_chick_hint', { name: mum ? mum.name : '' }));
    return game.moment();
  }
  return null;
}
const chickPlot = m => gamePlots().find(p => p.gc && p.gc.id === m.c && p.kind === 'coop');
// a new one: a hen of yours who's free just now (a Rebel first), somewhere out on your land
function startHenOut(id = null) {
  if (STRAY.bird || game.moment()) return null;
  const r = rng(Math.floor(Date.now() / 1000) % 100000), list = [];
  for (const b of allBirds) {
    if (!b.gid || b.kind !== 'hen' || !b.plot || b.plot.kind !== 'coop' || b.busy() || !b.root.visible || b.broody || b.mum || b.cuddle || b.called || b.plot.farmer || b.plot.fw) continue;
    const gb = game.bird(b.gid); if (!gb || gb.sex !== 'h' || (id && gb.id !== id)) continue;
    if (b.isGoose || b.rig.peafowl) continue;
    for (let k = gb.pers === 'rebel' ? 3 : 1; k > 0; k--) list.push(b);
  }
  for (let tries = 0; tries < 4 && list.length; tries++) {
    const b = list[Math.floor(r() * list.length) % list.length], at = straySpot(b.plot, r);
    if (!at) continue;
    if (!game.henOut(b.gid, at)) return null;
    const m = game.moment(); strayMake(m.b, m.at);
    hintNext(game.t('mom_hen_hint', { name: b.name }));      // (after the word showing, if there is one)
    return m;
  }
  return null;
}
// ---- the orchard's apple thief (24 Nov 2026, Audrey of the Little Orchard: "Yes put it on but the glouton chickens would
// go in and try to steal apples and the farmer can run after them"): a farm moment, once the orchard's on the farm and a
// Glutton hen lives here (the first for sure the next time; then one of the moments there can be, a little more often than
// the others): one of the Glutton hens has slipped into the orchard and is under one of its front apple trees, pecking at
// the fallen apples and leaping up at the low ones; "🍎 Apple thief!" beside the coins, "🍎 her name" over her. A tap on
// her: off she runs out of its gate, wings going, the farmer running after her; he catches her out on the grass ("Caught
// you, little thief!") and carries her home as for a hen out (game.js henOut(…, orchard), the moment's `o`)
const ORCH_SPOTS = [[-0.72, 1.12], [0.68, 0.6]], ORCH_TREE = [[-1.05, 0.8], [1.05, 0.75]];      // (in the orchard's own frame: where she stands, the tree she's after)
function orchardAt(lx, lz) { const it = DEC.items.orchard; if (!it) return null; const v = new THREE.Vector3(lx, 0, lz).applyMatrix4(it.d.m); return [v.x, v.z]; }
// the thief's way out, tapped: out of its gate if he can get to her out there; if not (its front shut in, against a hedge, a
// fence or a pen), a flutter over its fence where he can, the nearest such spot (in its own frame: fence x ±1.95, z -1.75..1.7)
function orchardFlee(from) {
  const it = DEC.items.orchard; if (!it) return null;
  const nav = navGrid(), reach = farmReach(), side = Math.random() < 0.5 ? -1 : 1;
  for (const s of [side, -side]) { const e = orchardAt(s * 0.75, 2.95), q = e && nav.nearestIn(reach, e[0], e[1], 0.35); if (q) return [orchardAt(s * 0.05, 1.25), orchardAt(0, 2.25), q]; }
  const X = 1.95, Z0 = -1.75, Z1 = 1.7, cand = [];
  for (let z = -1.5; z <= 1.45; z += 0.25) { cand.push([-X, z, -1, 0]); cand.push([X, z, 1, 0]); }
  for (let x = -1.7; x <= 1.7; x += 0.25) { cand.push([x, Z0, 0, -1]); if (Math.abs(x) > 0.6) cand.push([x, Z1, 0, 1]); }
  let best = null, bd = 1e9;
  for (const [fx, fz, nx, nz] of cand) {
    if (ORCH_TRUNKS.some(t => Math.hypot(t[0] - (fx - nx * 0.3), t[1] - (fz - nz * 0.3)) < 0.3)) continue;
    const i = orchardAt(fx - nx * 0.3, fz - nz * 0.3), o = orchardAt(fx + nx * 0.7, fz + nz * 0.7), q = nav.nearestIn(reach, o[0], o[1], 0.3); if (!q) continue;
    const d = Math.hypot(i[0] - from[0], i[1] - from[1]) + Math.hypot(q[0] - i[0], q[1] - i[1]);
    if (d < bd) { bd = d; const over = orchardAt(fx + nx * 0.4, fz + nz * 0.4); best = [i, [over[0], over[1], 1], q]; }      // (the middle leg: up and over)
  }
  return best || [orchardAt(side * 0.05, 1.25), orchardAt(0, 2.25), orchardAt(side * 0.75, 2.95)];
}
const ORCH_TRUNKS = [[-1.05, 0.8], [1.05, 0.75], [0, -0.3], [-1.05, -1.15], [1.05, -1.2]];
function orchSpotOf(at) { let best = 0, bd = 1e9; ORCH_SPOTS.forEach((s, i) => { const w = orchardAt(s[0], s[1]); const d = w ? Math.hypot(w[0] - at[0], w[1] - at[1]) : 1e9; if (d < bd) { bd = d; best = i; } }); return best; }
function startOrchardThief(id = null) {
  if (STRAY.bird || game.moment() || !DEC.items.orchard) return null;
  const r = rng(Math.floor(Date.now() / 1000) % 100000);
  const list = allBirds.filter(b => b.gid && b.kind === 'hen' && b.plot && b.plot.kind === 'coop' && !b.busy() && !b.play && b.root.visible && !b.broody && !b.mum && !b.cuddle && !b.called && !b.plot.farmer && !b.plot.fw && !b.isGoose && !b.rig.peafowl
    && (game.bird(b.gid) || {}).pers === 'glutton' && (!id || b.gid === id));
  if (!list.length) return null;
  const b = list[Math.floor(r() * list.length) % list.length], k = Math.floor(r() * ORCH_SPOTS.length) % ORCH_SPOTS.length, at = orchardAt(...ORCH_SPOTS[k]);
  if (!at || !game.henOut(b.gid, at, Date.now(), true)) return null;
  const m = game.moment(); strayMake(m.b, m.at);
  hintNext(game.t('mom_orch_hint', { name: b.name, farmer: farmerName() }));
  return m;
}
// what she does out there: a few steps about her spot, pecking, scratching, a shake; tapped, she stops and turns to the
// farmer coming, settling down as he gets near; in his arms (carry); going home by herself (fade: a few steps off, smaller)
function strayStep(b, dt) {
  const S = b.stray, p = b.root.position, o = { walking: false, peck: 0, kick: 0, sit: 0, ruffle: 0, flap: 0, leg: 0 };
  if (S.carry) { const K = S.carry; p.set(K.x, K.y, K.z); b.root.rotation.y = K.yaw; o.sit = 1; return o; }
  if (S.fade > 0) {
    S.fade = Math.max(0, S.fade - dt); const u = 1 - S.fade / 1.2; b.root.scale.setScalar(Math.max(0.01, (b.size || 1) * (1 - u * u)));
    const y = b.root.rotation.y, st = b.speed * 1.3 * dt; p.x += Math.sin(y) * st; p.z += Math.cos(y) * st; p.y = 0.015 + groundY(p.x, p.z); o.walking = true;
    if (!S.fade) strayPut(true);
    return o;
  }
  if (S.flee) {      // (the apple thief, tapped: off she runs out of the orchard's gate, wings going; then she waits for him)
    const q = S.flee[0], dx = q[0] - p.x, dz = q[1] - p.z, d = Math.hypot(dx, dz); S.ft = (S.ft || 0) + dt;
    if (q[2] && !S.hop) S.hop = Math.max(0.1, d);      // (over the fence: up and down again across this leg)
    if (d > 1e-4) { b.root.rotation.y = Math.atan2(dx, dz); const st = Math.min(d, b.speed * 2.6 * dt); p.x += dx / d * st; p.z += dz / d * st; }
    const hop = S.hop ? Math.sin(Math.PI * Math.min(1, Math.max(0, 1 - Math.hypot(q[0] - p.x, q[1] - p.z) / S.hop))) * 0.72 : 0;
    o.walking = !hop; o.flap = hop ? 1 : 0.5 + 0.5 * Math.sin(S.ft * 17); p.y = 0.015 + groundY(p.x, p.z) + (hop || Math.abs(Math.sin(S.ft * 9)) * 0.03);
    if (d < 0.06) { S.flee.shift(); S.hop = 0; if (!S.flee.length) { S.flee = null; S.called = true; S.lift = 0; if (!S.dodged) strayFetch(); else if (STRAY.seq) b.root.rotation.y = Math.atan2(farmLife.pos.x - p.x, farmLife.pos.z - p.z); } }      // (after her dodge: facing him, he's on his way)
    return o;
  }
  if (S.called) {
    const F = farmLife && !farmLife.home ? farmLife.pos : null;
    if (F) { const t = b.turnTo(Math.atan2(F.x - p.x, F.z - p.z), dt * 0.7); o.walking = t.walking; o.sit = Math.hypot(F.x - p.x, F.z - p.z) < 1.4 ? 1 : 0; }
    return o;
  }
  S.t -= dt;
  if (S.to) {
    const dx = S.to[0] - p.x, dz = S.to[1] - p.z, d = Math.hypot(dx, dz);
    if (d < 0.03) { S.to = null; S.t = 0.3 + b.r() * 1.0; }
    else {
      const diff = wrapA(Math.atan2(dx, dz) - b.root.rotation.y), st = b.turn * dt;
      b.root.rotation.y += Math.max(-st, Math.min(st, diff)); o.walking = true;
      if (Math.abs(diff) < 0.5) { const s = Math.min(d, b.speed * 0.7 * dt); p.x += dx / d * s; p.z += dz / d * s; }
      if (S.t < -6) S.to = null;
    }
  } else if (S.act) {
    const A = S.act; A.left -= dt;
    if (A.type === 'peck') o.peck = (A.left % 0.55) > 0.24 ? 1 : 0.3;
    else if (A.type === 'scratch') { if (A.left > 0.9) { o.kick = 1; o.leg = A.leg; } else o.peck = (A.left % 0.45) > 0.2 ? 1 : 0.4; }
    else if (A.type === 'ruffle') o.ruffle = Math.sin(Math.max(0, Math.min(1, 1 - A.left / 0.75)) * Math.PI);
    else if (A.type === 'leap') { const u = 1 - A.left / 0.9; o.flap = u > 0.1 && u < 0.85 ? 1 : 0; S.lift = Math.sin(Math.max(0, Math.min(1, (u - 0.12) / 0.7)) * Math.PI) * 0.32; }      // (the apple thief: up at an apple, wings going)
    if (A.left <= 0) { S.act = null; S.lift = 0; S.t = 0.3 + b.r() * 0.9; }
  } else if (S.t <= 0) {
    const x = b.r(), nav = navGrid();
    if (S.orchard) {      // (in the orchard: pecking at the fallen apples, leaping up at the low ones, a shake)
      S.n = (S.n || 0) + 1; S.act = S.n % 2 ? { type: 'leap', left: 0.9 } : x < 0.75 ? { type: 'peck', left: 1.2 + b.r() * 1.6 } : { type: 'ruffle', left: 0.75 };
    } else if (x < 0.4) { for (let k = 0; k < 6; k++) { const a = b.r() * 6.28, d = (0.2 + b.r() * 0.7) * (S.chick ? 0.55 : 1), q = [S.at[0] + Math.sin(a) * d, S.at[1] + Math.cos(a) * d]; if (nav.freeAt(q[0], q[1])) { S.to = q; S.t = 0; break; } } }
    else if (x < 0.75) S.act = { type: 'peck', left: 1.2 + b.r() * 1.8 };
    else if (x < 0.9) S.act = { type: 'scratch', left: 1.9, leg: b.r() < 0.5 ? 0 : 1 };
    else S.act = { type: 'ruffle', left: 0.75 };
    if (!S.to && !S.act) S.t = 0.5;
  }
  p.y = 0.015 + groundY(p.x, p.z) + (S.lift || 0);
  return o;
}
// in his arms k of the way (0 on the ground .. 1): in front of his chest, across his arms, her head to his left, her eyes shut
// once she's up; on the way down (at her gate), to the ground in front of him
const STRAY_SEAT = [0.02, 0.045];      // (how far above his wrists her feet are when she sits on his forearms, how far ahead of them)
function strayLift(k, Lf) {
  const b = STRAY.bird; if (!b) return; const S = b.stray;
  if (!Lf || k <= 0) { if (S.carry) { b.root.position.set(S.carry.x, 0.015 + groundY(S.carry.x, S.carry.z), S.carry.z); } S.carry = null; b.shadowY = undefined; b.rig.sleepy(false); return; }
  // (20 Nov 2026, Audrey: "Clipping while holding the hen": she had been held at a fixed spot in front of him, his forearms
  // through her; now she sits on them: between his wrists, just above the higher, a little ahead, wherever his arms are as
  // he walks)
  const h = Lf.heading, R = Lf.f.rig.B, wl = R.wristL.getWorldPosition(new THREE.Vector3()), wr = R.wristR.getWorldPosition(new THREE.Vector3());
  const hold = [(wl.x + wr.x) / 2 + Math.sin(h) * STRAY_SEAT[1], Math.max(wl.y, wr.y) + STRAY_SEAT[0], (wl.z + wr.z) / 2 + Math.cos(h) * STRAY_SEAT[1]], ry = h + Math.PI / 2;
  if (k >= 1) S.up = true;
  if (S.up && k < 1 && !S.lower) S.lower = { x: hold[0], z: hold[2], y: 0.015 + groundY(hold[0], hold[2]), yaw: ry };      // (set down in front of him)
  const G = S.lower || S.from || (S.from = { x: b.root.position.x, z: b.root.position.z, y: b.root.position.y, yaw: b.root.rotation.y });
  const dy = wrapA(ry - G.yaw), arc = Math.sin(k * Math.PI) * 0.06;
  S.carry = { k, x: G.x + (hold[0] - G.x) * k, y: G.y + (hold[1] - G.y) * k + arc, z: G.z + (hold[2] - G.z) * k, yaw: G.yaw + dy * Math.min(1, k * 1.4) };
  b.shadowY = 0.015 + groundY(S.carry.x, S.carry.z); b.rig.sleepy(k > 0.9);
}
// she's home: her bird out here gone, her own in her pen (where the farmer set her down, if that's in her yard; else her
// usual place there), a hop and a heart; alone: by herself (from wherever she was)
function strayPut(alone = false) {
  const b = STRAY.bird; if (!b) return;
  if (b.stray.chick) return chickPut(b, alone);
  const w = b.root.position.clone(), gb = game.bird(b.gid), home = strayHome(gb), near = STRAY.seq && farmLife && home && Math.hypot(farmLife.pos.x - w.x, farmLife.pos.z - w.z) < 1.2;
  removeBird(b); STRAY.bird = null; STRAY.gid = null; STRAY.seq = null; STRAY.plot.birds.length = 0; b.root.scale.setScalar(1);
  if (!home || !gb) return;
  const nb = addGameBird(home, gb);
  if (!alone && near) { const v = home.frame.worldToLocal(new THREE.Vector3(w.x, 0, w.z)); if (nb.free(v.x, v.z)) { nb.root.position.set(v.x, 0.015, v.z); nb.target.copy(nb.root.position); } }
  nb.hopT = 0; nb.wait = 0.8; placeBlob(nb); wake(1500);
}
// a lost chick home: its own bird back in its pen, where the farmer set it down (or by its mum, by itself), off to her;
// she hops and flaps for joy, hearts over them both
function chickPut(ch, alone) {
  const home = ch.lostFrom, w = ch.root.position.clone();
  STRAY.bird = null; STRAY.seq = null; STRAY.plot.birds.length = 0; ch.stray = null; ch.lostFrom = null; ch.shadowY = undefined; ch.rig.sleepy(false);
  if (!home || !plots.includes(home)) { removeBird(ch); return; }
  ch.plot = home; home.frame.add(ch.root); home.birds.push(ch); ch.root.scale.setScalar(ch.size || 1);
  const v = home.frame.worldToLocal(new THREE.Vector3(w.x, 0, w.z)), mum = ch.mum && home.birds.includes(ch.mum) ? ch.mum : null;
  if (alone || !ch.free(v.x, v.z)) { const m = mum ? mum.root.position : null; if (m && ch.free(m.x + 0.25, m.z)) v.set(m.x + 0.25, 0, m.z); else { ch.pickTarget(); v.copy(ch.target); } }
  ch.root.position.set(v.x, 0.015, v.z); ch.target.copy(ch.root.position); ch.wait = 0.2; ch.hopT = 0; ch.act = null; ch.route = null;
  setWorry(mum, null); if (STRAY.worried && STRAY.worried !== mum) setWorry(STRAY.worried, null); STRAY.worried = null;
  if (mum) { if (!mum.busy() && !mum.cuddle) { mum.act = { type: 'flap', left: 0.9 }; mum.wait = 1.2; mum.hopT = 0; } heartOver(mum); const r = ch.plan([[mum.root.position.x + 0.2, mum.root.position.z + 0.15]]); if (r.length) { ch.route = r; ch.pace = 1.4; ch.nextLeg(); } }
  heartOver(ch); placeBlob(ch); wake(1500);
}
// home by herself: a few steps off, smaller and gone, then in her pen
function strayFade() { const b = STRAY.bird; if (!b || b.stray.fade > 0) return; const S = b.stray; S.carry = null; S.called = true; b.shadowY = undefined; b.rig.sleepy(false); S.fade = 1.2; }
// found: paid, said; the farmer sent for her (or on his list; or, if he can't come, she goes home by herself)
function strayTap() {
  const b = STRAY.bird; if (!GAME_MODE || !b || b.stray.called || b.stray.fade) return false;
  if (b.stray.chick) {      // (a lost chick: back to its mum)
    const r = game.chickFound(); if (!r) return false;
    b.stray.called = true; heartOver(b); farmSound('chicks', b.root.position.x, b.root.position.z, 1.2);
    hint(game.t('mom_chick_found', { name: r.name, farmer: farmerName(), c: r.coins, x: r.xp }));
    gameUI.refresh(); gameUI.bumpCoins(); if (r.cuddle) { jobsDone(r.cuddle.done); if (r.cuddle.up) hintNext(game.t('trust_up' + r.cuddle.up, { name: r.name, farmer: farmerName(), xp: r.cuddle.xp })); }
    strayPill(); strayFetch(); wake(1500);
    return true;
  }
  const r = game.henFound(); if (!r) return false;
  if (b.stray.orchard) {      // (the apple thief: off she runs out of the gate; he comes once she's out: strayStep)
    b.stray.act = null; b.stray.lift = 0;
    b.stray.flee = (orchardFlee([b.root.position.x, b.root.position.z]) || []).filter(Boolean);
    farmSound('mum', b.root.position.x, b.root.position.z, 1.3);
    hint(game.t('mom_orch_found', { name: r.name, farmer: farmerName(), c: r.coins, x: r.xp }));
    gameUI.refresh(); gameUI.bumpCoins(); if (r.cuddle) { jobsDone(r.cuddle.done); if (r.cuddle.up) hintNext(game.t('trust_up' + r.cuddle.up, { name: r.name, farmer: farmerName(), xp: r.cuddle.xp })); }
    strayPill(); wake(1500);
    return true;
  }
  b.stray.called = true; heartOver(b); farmSound('mum', b.root.position.x, b.root.position.z, 1.2);
  hint(game.t('mom_hen_found', { name: r.name, farmer: farmerName(), c: r.coins, x: r.xp }));
  gameUI.refresh(); gameUI.bumpCoins(); if (r.cuddle) { jobsDone(r.cuddle.done); if (r.cuddle.up) hintNext(game.t('trust_up' + r.cuddle.up, { name: r.name, farmer: farmerName(), xp: r.cuddle.xp })); }
  strayPill(); strayFetch(); wake(1500);
  return true;
}
function strayFetch() {
  const b = STRAY.bird; if (!b || b.stray.fade) return;
  if (!JOBQ.running && (farmerJob() || JOBQ.length)) {      // (he's busy: on his list, next)
    if (JOBQ.length < 3 && !JOBQ.some(q => q.key === 'stray')) JOBQ.push({ key: 'stray', kind: 'stray', label: jobLabel('stray', b.name), run: () => strayFetch() }); else strayFade();
    return;
  }
  const home = b.stray.chick ? b.lostFrom : strayHome(game.bird(b.gid)), P = home && plots.includes(home) && farmLife && !farmLife.home && !farmLife.running ? penSpec(home) : null;
  if (!P) { STRAY.why = 'pen'; strayFade(); return; }
  const p = b.root.position, F = farmLife.pos, nav = navGrid(), reach = farmReach(), a0 = Math.atan2(F.x - p.x, F.z - p.z), off = b.stray.chick ? 0.36 : 0.42;
  let at = null;
  for (const da of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.4, -2.4, 3.14]) { const q = [p.x + Math.sin(a0 + da) * off, p.z + Math.cos(a0 + da) * off]; if (nav.nearestIn(reach, q[0], q[1], 0)) { at = q; break; } }
  if (!at) at = nav.nearestIn(reach, p.x, p.z, 1.0);
  // (the apple thief: he runs up to a step short of her first; she darts off, he after her: strayDodge)
  let chase = null;
  if (at && b.stray.orchard && !b.stray.dodged) for (const da of [0, 0.4, -0.4, 0.8, -0.8]) { const q = nav.nearestIn(reach, p.x + Math.sin(a0 + da) * 1.0, p.z + Math.cos(a0 + da) * 1.0, 0.2); if (q && Math.hypot(q[0] - p.x, q[1] - p.z) > 0.7) { chase = q; break; } }
  const seq = at && farmLife.bringHome({ P, at, atNow: () => at, hen: b, chase, dodge: () => { const d = strayDodge(); if (d) at = d; }, pace: b.stray.orchard ? 'dash' : undefined, say: b.stray.orchard ? 'caught' : undefined, face: () => Math.atan2(b.root.position.x - at[0], b.root.position.z - at[1]), lift: (k, Lf) => strayLift(k, Lf), down: () => strayPut(), heart: () => { if (STRAY.bird) heartOver(STRAY.bird); } });
  if (!seq) { STRAY.why = at ? 'seq' : 'at'; strayFade(); return; }
  STRAY.seq = seq; STRAY.why = 'ok'; wake(1500);
}
// the apple thief, the farmer a step from her: off she darts again, a squawk and her wings going, a metre and a half away
// from him (where he can still get to her); where he'll pick her up there, or null (nowhere to go: she stays put)
function strayDodge() {
  const b = STRAY.bird; if (!b || !farmLife) return null;
  const p = b.root.position, F = farmLife.pos, nav = navGrid(), reach = farmReach(), a0 = Math.atan2(p.x - F.x, p.z - F.z), side = Math.random() < 0.5 ? 1 : -1;
  for (const da of [0.7, -0.7, 0.35, -0.35, 1.2, -1.2, 0]) {
    const a = a0 + da * side, q = [p.x + Math.sin(a) * 1.5, p.z + Math.cos(a) * 1.5];
    if (!nav.nearestIn(reach, q[0], q[1], 0) || !nav.freeAt(q[0], q[1])) continue;
    const back = Math.atan2(F.x - q[0], F.z - q[1]), at = nav.nearestIn(reach, q[0] + Math.sin(back) * 0.42, q[1] + Math.cos(back) * 0.42, 0.3); if (!at) continue;
    b.stray.dodged = true; b.stray.flee = [q]; b.stray.act = null; b.stray.lift = 0;
    farmSound('mum', p.x, p.z, 1.3); wake(1500);
    return at;
  }
  return null;
}
// a tap on the farm: on her, or near her (a thumb's width)
function strayHit(rr, x, y) {
  const b = STRAY.bird; if (!b || b.stray.called || b.stray.fade || b.stray.flee) return false;
  const w = b.root.getWorldPosition(new THREE.Vector3()), sp = new THREE.Sphere(new THREE.Vector3(w.x, w.y + b.hitY, w.z), Math.max(b.stray.chick ? 0.24 : 0.3, b.hitR * 1.6));
  let hit = !!rr.intersectSphere(sp, new THREE.Vector3());
  if (!hit) { bubV.set(w.x, w.y + b.hitY, w.z).project(camera); const sx = (bubV.x + 1) / 2 * canvas.clientWidth, sy = (1 - bubV.y) / 2 * canvas.clientHeight; hit = bubV.z < 1 && Math.hypot(sx - x, sy - y) < 30; }
  return hit && strayTap();
}
// "🐔 A hen is out!" beside the coins while she's out and not found (a tap: the word again)
// (or "🌧️ It's raining!" while it rains: farm moments' rainy day)
function strayPill() {
  const m = game.moment(); let key = '', text = null, tap = null;
  if (m && m.k === 'hen' && STRAY.bird && !STRAY.bird.stray.called) { key = 'hen' + m.b + (m.o ? 'o' : '') + LANG; text = game.t(m.o ? 'mom_orch' : 'mom_hen'); tap = () => { const gb = game.bird(m.b); if (gb) hint(game.t(m.o ? 'mom_orch_hint' : 'mom_hen_hint', { name: gb.name, farmer: farmerName() })); }; }
  else if (m && m.k === 'rain' && RAIN.on) { key = 'rain' + LANG; text = game.t('mom_rain'); tap = () => hint(game.t('mom_rain_hint')); }
  else if (m && m.k === 'snow' && SNOWF.on) { key = 'snow' + LANG; text = game.t('mom_snow'); tap = () => hint(game.t('mom_snow_hint')); }
  else if (m && m.k === 'chick' && STRAY.bird && !STRAY.bird.stray.called) { key = 'chick' + m.c + m.i + LANG; text = game.t('mom_chick'); tap = () => { const c = game.coop(m.c), mum = c && c.brood && game.bird(c.brood.hen); hint(game.t('mom_chick_hint', { name: mum ? mum.name : '' })); }; }
  else if (m && m.k === 'visit') { key = 'visit' + m.who + m.t + LANG; text = game.t('mom_visit', { e: game.villagerEmoji(m.who), name: game.villagerName(m.who) }); tap = () => { if (!visitCard()) hint(game.t('mom_visit_hint', { name: game.villagerName(m.who) })); }; }      // (a visitor: her card)
  if (STRAY.pillOn === key) return; STRAY.pillOn = key;
  gameUI.momentPill(text, tap);
}
// each frame: a saved one back on the farm (or home, past its hour), her life out there, her name over her, a new one now
// and then, his job lost (she's put down where she is, or goes home by herself)
function tickStray(dt) {
  if (!GAME_MODE || !game.data || !gamePlots().length) return;
  const h = DAY.hour, m0 = game.moment(), m = m0 && m0.k === 'hen' ? m0 : null, mc = m0 && m0.k === 'chick' ? m0 : null;
  if (!m0 && game.data.moment && game.data.moment.k === 'chick') game.chickBack();      // (no longer a chick, or its brood gone: over)
  if (m && !STRAY.bird && !MOVE.plot) {
    if (h >= MOMENTS.home || h < 6) game.henBack();
    else strayMake(m.b, m.at);
  }
  if (mc && !STRAY.bird && !MOVE.plot) {      // (a lost chick: once its brood's chicks are on the farm)
    const P = chickPlot(mc), ch = P && P.birds.find(b => b.gameChick && b.kidI === mc.i && !b.young);
    if (h >= MOMENTS.home || h < 6 || !P) game.chickBack();
    else if (ch) chickMake(P, ch, mc.at);
  }
  const b = STRAY.bird;
  if (b) {
    if (!frozen) { b.update(dt); placeBlob(b); }
    const S = b.stray || { called: true, fade: 1 };      // (a chick just set down back home: nothing more here)
    if (b.stray && b.stray.chick && b.lostFrom) { const mum = b.mum && b.lostFrom.birds.includes(b.mum) ? b.mum : null; if (mum && !mum.asleep && !mum.roost) { const w = b.root.getWorldPosition(new THREE.Vector3()); setWorry(mum, [w.x, w.z]); } }      // (its mum worried till it's back)
    if (S.chick && !S.called && !S.fade && !mc) strayFade();      // (its moment over some other way: back by itself)
    else if (!S.called && !S.fade && (h >= MOMENTS.home || h < 6)) { const r = S.chick ? game.chickBack() : game.henBack(); if (r && !document.hidden) hintNext(game.t(S.chick ? 'mom_chick_back' : S.orchard ? 'mom_orch_back' : 'mom_hen_back', { name: r.name })); strayFade(); }
    else if (S.chick && !S.called && !S.fade && (S.peep -= dt) <= 0) {      // (its peeps: heard from where it is, and "peep!" floating up from it on the screen)
      S.peep = 2.2 + Math.random() * 1.8; S.peeps = (S.peeps || 0) + 1; const w = b.root.getWorldPosition(new THREE.Vector3()); farmSound('chicks', w.x, w.z, 1.4);
      bubV.set(w.x, w.y + 0.12, w.z).project(camera); const sx = (bubV.x + 1) / 2 * canvas.clientWidth, sy = (1 - bubV.y) / 2 * canvas.clientHeight;
      if (bubV.z < 1 && sx > 0 && sx < canvas.clientWidth && sy > 30 && sy < canvas.clientHeight && !gameUI.isOpen && !inside.open) floatWord(game.t('mom_peep'), sx + (Math.random() - 0.5) * 30, sy - 26, 'gpeep');
    }
    else if (S.called && !S.fade) {
      const mine = STRAY.seq && farmLife && (farmLife.task === STRAY.seq || farmLife.pending === STRAY.seq), queued = JOBQ.running || JOBQ.some(q => q.key === 'stray');
      if (!mine && !queued) { if (S.carry && STRAY.seq) STRAY.seq.drop(); else strayFade(); }
    }
    wake(200);
  }
  // her name over her, while she's on the screen and not found yet
  if (STRAY.worried && !(STRAY.bird && STRAY.bird.stray && STRAY.bird.stray.chick)) { setWorry(STRAY.worried, null); STRAY.worried = null; }      // (no chick of hers lost any more)
  const B = STRAY.bub || (STRAY.bub = (() => { const e = document.createElement('button'); e.type = 'button'; e.className = 'gbub gstraybub'; e.hidden = true; e.addEventListener('click', ev => { ev.stopPropagation(); strayTap(); }); document.body.append(e); return e; })());
  const bb = STRAY.bird;
  if (!bb || !bb.stray || bb.stray.called || bb.stray.fade || bb.stray.flee || inside.open || gameUI.isOpen) B.hidden = true;
  else {
    const t = bb.stray.chick ? '🐣 ' + game.t('mom_peep') : (bb.stray.orchard ? '🍎 ' : '❗ ') + bb.name; if (B.textContent !== t) B.textContent = t;
    const w = bb.root.getWorldPosition(new THREE.Vector3()); bubV.set(w.x, w.y + bb.rig.scale * (bb.size || 1) * 1.15 + (bb.stray.chick ? 0.06 : 0), w.z).project(camera);
    const sx = (bubV.x + 1) / 2 * canvas.clientWidth, sy = (1 - bubV.y) / 2 * canvas.clientHeight;
    if (bubV.z > 1 || sx < -40 || sx > canvas.clientWidth + 40 || sy < 20 || sy > canvas.clientHeight + 40) B.hidden = true; else bubAt(B, sx, sy);
  }
  strayPill();
  // a new one: as the farm opens or comes back after a while (a roll each time), by day, nothing else going on
  if (STRAY.roll && !m0 && !STRAY.bird && !RAIN.on && !SNOWF.on && !gameUI.isOpen && !inside.open && !MOVE.plot && !DMOVE.id && !SHOWDAY && !GUIDE_UI.on && !GUIDE_UI.intro && performance.now() > newsFrom + 2500 && farmLife && !farmLife.home && !farmLife.running) {
    STRAY.roll = false;
    const due = game.momentDue(h);
    // (which: the very first, a hen out; the first rainy day for sure the next time, once fishing's open; the first lost chick
    // for sure once there are chicks; else, one time in two, any of them there can be)
    // (21 Nov 2026: a visitor at the farm stall, once the village orders are open; her first visit straight after the first hen out)
    // (23 Nov 2026, a snowy day: from 1 December to 28 February, the winter's first for sure the next time; then in a rainy
    // day's place three times in four in December and January, one in two in February)
    const chicks = due && gamePlots().some(p => p.kind === 'coop' && game.chicksIn(p.gc.id)), visit = due && due.visit && !!stallSpot(), orch = due && due.orchard && !!DEC.items.orchard, kinds = ['hen', ...(due && (due.rain || due.snow) ? ['rain'] : []), ...(chicks ? ['chick'] : []), ...(visit ? ['visit'] : []), ...(orch ? ['orchard', 'orchard'] : [])];
    let kind = !due ? null : due.first ? 'hen' : due.firstOrchard && orch ? 'orchard' : due.firstVisit && visit ? 'visit' : due.firstSnow ? 'snow' : due.firstRain ? 'rain' : due.firstChick && chicks ? 'chick' : Math.random() < MOMENTS.chance ? kinds[Math.floor(Math.random() * kinds.length)] : null;
    if (kind === 'rain' && due.snow && (!due.rain || Math.random() < due.snowOdds)) kind = 'snow';
    if (kind === 'snow') { if (!snowStart()) startHenOut(); }
    else if (kind === 'rain') rainStart(); else if (kind === 'chick') { if (!startChickOut()) startHenOut(); } else if (kind === 'visit') { if (!visitStart()) startHenOut(); } else if (kind === 'orchard') { if (!startOrchardThief()) startHenOut(); } else if (kind === 'hen') startHenOut();
  }
}
// ---- farm moments, the rainy day (20 Nov 2026, "Carry on"; the 17 Nov mock-up: "Worms come up in the rain. Tap them";
// game.js MOMENTS.rain, rainOn, rainWorm, rainOver). A shower of two and a half minutes over the farm (saved: a reload goes
// on with it): the light greyer, rain falling round the view, puddles here and there on your land and its lanes, rings
// on them as it falls (they dry up after), the hens shaking the wet off now and then. Worms come up out of the grass where
// you're looking, wriggle a while and go back down; a tap on one (or near it): into your worm bag (+1 over it), or, the bag
// full, 3 coins. "🌧️ It's raining!" beside the coins while it lasts; a word when it stops
const RAIN_N = 900;
function rainLines() {
  if (RAIN.lines) return RAIN.lines;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(RAIN_N * 6), 3));
  const m = new THREE.LineBasicMaterial({ color: 0xeef4f9, transparent: true, opacity: 0, depthWrite: false }); m.userData.noGrade = true;
  const L = new THREE.LineSegments(g, m); L.frustumCulled = false; L.renderOrder = 8; L.visible = false; scene.add(L);
  RAIN.drops = Array.from({ length: RAIN_N }, () => [Math.random(), Math.random(), Math.random()]);
  return (RAIN.lines = L);
}
// the puddles: where (on your land or a lane beside it, open ground, apart), each an oval with a soft edge, and two rings
// that spread on it as the rain falls
let PUD_MAT = null, PUD_RING = null;
function puddleMat() {
  if (PUD_MAT) return PUD_MAT;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d'), G = c.createRadialGradient(64, 64, 20, 64, 64, 63);
  G.addColorStop(0, '#fff'); G.addColorStop(0.72, '#fff'); G.addColorStop(1, '#000'); c.fillStyle = '#000'; c.fillRect(0, 0, 128, 128); c.fillStyle = G;
  c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 54 + 8 * Math.sin(a * 3 + 1) + 5 * Math.sin(a * 5); c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.fill();
  const tex = new THREE.CanvasTexture(cv);
  PUD_MAT = new THREE.MeshStandardMaterial({ color: '#7a909f', roughness: 0.06, metalness: 0.3, transparent: true, opacity: 0, alphaMap: tex, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  PUD_RING = new THREE.MeshBasicMaterial({ color: '#e8f1f7', transparent: true, opacity: 0, depthWrite: false }); PUD_RING.userData.noGrade = true;
  return PUD_MAT;
}
const PUD_GEO = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), RING_GEO = new THREE.RingGeometry(0.8, 1, 24).rotateX(-Math.PI / 2);
function rainPuddles() {
  for (const P of RAIN.pud) P.g.removeFromParent(); RAIN.pud = [];
  const own = new Set(game.data.land), nav = navGrid(), c = view.target, r = rng(Math.floor(Date.now() / 60000) % 100000), mat = puddleMat();
  const ok = (x, z) => { const f = fieldAt(x, z); if (f >= 0) return own.has(f); for (const [dx, dz] of [[1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]]) { const g = fieldAt(x + dx, z + dz); if (g >= 0 && own.has(g)) return true; } return false; };
  for (let k = 0; RAIN.pud.length < 14 && k < 500; k++) {
    const a = r() * 6.28, d = 0.8 + r() * 17, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d, R = 0.28 + r() * 0.42;
    if (!ok(x, z) || !nav.freeAt(x, z) || !nav.freeAt(x + R + 0.2, z) || !nav.freeAt(x - R - 0.2, z) || !nav.freeAt(x, z + R + 0.2) || !nav.freeAt(x, z - R - 0.2) || RAIN.pud.some(q => Math.hypot(q.x - x, q.z - z) < 2.2)) continue;
    const g = new THREE.Group(); g.position.set(x, groundY(x, z) + 0.004, z); g.rotation.y = r() * 3.14;
    const m = new THREE.Mesh(PUD_GEO, mat); m.scale.set(R * (1.2 + r() * 0.5), 1, R); m.renderOrder = 1; m.receiveShadow = true; g.add(m);
    const rings = [0, 1].map(() => { const q = new THREE.Mesh(RING_GEO, PUD_RING.clone()); q.material.userData.noGrade = true; q.position.y = 0.002; q.visible = false; g.add(q); return { m: q, t: r() }; });
    scene.add(g); RAIN.pud.push({ g, m, rings, x, z, R, e: m.scale.x / R });
  }
}
// a worm: eight little round segments, pink, its head a little darker, wriggling as it crawls; it comes up head first and
// goes back down tail last
const RWORM_GEO = new THREE.SphereGeometry(0.011, 8, 6);
let RWORM_MAT = null;
function wormMats() { return RWORM_MAT || (RWORM_MAT = [new THREE.MeshStandardMaterial({ color: '#e08a8e', roughness: 0.38 }), new THREE.MeshStandardMaterial({ color: '#c46d77', roughness: 0.38 }), new THREE.MeshStandardMaterial({ color: '#efaaa5', roughness: 0.38 })]); }
function makeWorm(x, z, yaw) {
  const M = wormMats(), g = new THREE.Group(); g.position.set(x, groundY(x, z), z); g.rotation.y = yaw; g.scale.setScalar(2.1);
  const segs = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(RWORM_GEO, i === 7 ? M[1] : i === 5 ? M[2] : M[0]); const k = i === 0 ? 0.6 : i === 1 ? 0.8 : i === 7 ? 1.05 : 1; m.scale.setScalar(k); g.add(m); segs.push(m); }
  // (a little glint over it now and then, as the golden egg's, so it's seen from the usual distance)
  const gm = RAIN.glint || (RAIN.glint = (() => { const m = new THREE.SpriteMaterial({ map: huntGlintTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }); m.userData.noGrade = true; return m; })());
  const gl = new THREE.Sprite(gm.clone()); gl.material.userData.noGrade = true; gl.position.set(0.02, 0.05, 0); gl.scale.setScalar(0.001); g.add(gl);
  scene.add(g);
  return { g, segs, gl, t: 0, life: 16 + Math.random() * 8, phase: Math.random() * 6, turn: (Math.random() - 0.5) * 0.4, pop: 0 };
}
function wormPose(W) {
  const t = W.t, up = Math.min(1, t / 0.9), down = Math.max(0, Math.min(1, (t - W.life) / 1.1)), e = up * (1 - down);      // (how much of it is out)
  const k = ((t + W.phase) % 2.6) / 2.6, tw = k < 0.2 && e > 0.9 ? Math.sin(k / 0.2 * Math.PI) : 0; W.gl.scale.setScalar(0.001 + 0.13 * tw); W.gl.material.opacity = tw; W.gl.material.rotation = t * 0.8;      // (its glint every 2.6 seconds)
  for (let i = 0; i < 8; i++) { const s = i / 7, out = 1 - s < e * 1.02; W.segs[i].position.set((s - 0.5) * 0.15, out ? 0.009 : -0.03, 0.012 * Math.sin(s * 7 - t * 7 + W.phase) * (0.4 + 0.6 * s)); }
}
function rainVisuals(on) { RAIN.on = on; if (on) { rainLines(); RAIN.pudTry = 0; RAIN.next = 1.2; RAIN.spawned = 0; } }
function rainStart() {
  if (RAIN.on || game.moment()) return null;
  const m = game.rainOn(); if (!m) return null;
  rainVisuals(true); hintNext(game.t('mom_rain_hint'));
  return m;
}
// a new worm somewhere you're looking (on your land or a lane by it, open ground, not on another)
const WRAY = new THREE.Raycaster(), WPLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function wormSpot() {
  const own = new Set(game.data.land), nav = navGrid(), v = new THREE.Vector3(), n = new THREE.Vector2();
  for (let k = 0; k < 30; k++) {
    n.set((Math.random() * 2 - 1) * 0.72, -0.62 + Math.random() * 1.1); WRAY.setFromCamera(n, camera);
    if (!WRAY.ray.intersectPlane(WPLANE, v)) continue;
    const f = fieldAt(v.x, v.z); if (!(f >= 0 ? own.has(f) : [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].some(([dx, dz]) => { const g = fieldAt(v.x + dx, v.z + dz); return g >= 0 && own.has(g); }))) continue;
    if (!nav.freeAt(v.x, v.z) || !nav.freeAt(v.x + 0.2, v.z) || !nav.freeAt(v.x - 0.2, v.z) || RAIN.worms.some(W => Math.hypot(W.g.position.x - v.x, W.g.position.z - v.z) < 0.7)) continue;
    return [v.x, v.z];
  }
  return null;
}
// a tap on one (within a thumb's width of it): into the bag, "+1" over it; the bag full, 3 coins
function rainTap(x, y) {
  if (!RAIN.worms.length) return false;
  let best = null, bd = 40;
  for (const W of RAIN.worms) {
    if (W.pop || W.eaten || W.t > W.life + 0.6) continue;
    W.g.updateMatrixWorld(true); const w = W.segs[5].getWorldPosition(new THREE.Vector3()).project(camera);
    const d = Math.hypot((w.x + 1) / 2 * canvas.clientWidth - x, (1 - w.y) / 2 * canvas.clientHeight - y); if (w.z < 1 && d < bd) { bd = d; best = W; }
  }
  if (!best) return false;
  const r = game.rainWorm(); if (!r) { best.t = Math.max(best.t, best.life); return true; }
  best.pop = 0.001; floatWord(r.worm ? '🪱 +1' : '+' + r.coins + ' 🪙', x, y);
  if (r.coins) { hintNext(game.t('mom_rain_full', { c: r.coins })); gameUI.refresh(); gameUI.bumpCoins(); }
  wake(1200); return true;
}
// a few words that float up from (x, y) on the screen and fade
function floatWord(t, x, y, cls = '') {
  const e = document.createElement('div'); e.className = 'gfloat' + (cls ? ' ' + cls : ''); e.textContent = t; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.append(e);
  const a = e.animate ? e.animate([{ transform: 'translate(-50%, -50%) scale(0.7)', opacity: 0 }, { transform: 'translate(-50%, -120%) scale(1.1)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%, -260%) scale(1)', opacity: 0 }], { duration: 1100, easing: 'ease-out', fill: 'both' }) : null;
  if (a) a.onfinish = () => e.remove(); else setTimeout(() => e.remove(), 1100);
}
// a worm in a pen (in view, with its hens up and about, the farmer not in it): a clear spot in its yard
function penWormSpot() {
  const list = livePlots().filter(p => p.kind === 'coop' && p.gc && !p.farmer && !p.fw && p.birds.some(b => b.kind !== 'chick' && !b.busy()));
  if (!list.length) return null;
  const plot = list[Math.floor(Math.random() * list.length)], Y = penOf(plot).yard, h = plot.birds.find(b => b.kind !== 'chick'), v = new THREE.Vector3();
  for (let k = 0; k < 20; k++) {
    const x = Y.min[0] + 0.25 + Math.random() * (Y.max[0] - Y.min[0] - 0.5), z = Y.min[2] + 0.25 + Math.random() * (Y.max[2] - Y.min[2] - 0.5);
    if (!h.free(x, z) || plot.birds.some(b => Math.hypot(b.root.position.x - x, b.root.position.z - z) < 0.35)) continue;
    plot.frame.localToWorld(v.set(x, 0, z)); return { at: [v.x, v.z], plot, q: [x, z] };
  }
  return null;
}
// the hen (or rooster) nearest the worm, free just now, off to peck it up
function penWormHen(W) {
  const P = W.pen.plot; if (!plots.includes(P) || P.farmer) return null;
  const free = P.birds.filter(b => b.kind !== 'chick' && !b.busy() && !b.cuddle && !b.called && !b.held && !(b.then && b.then.worm)).sort((a, b) => Math.hypot(a.root.position.x - W.pen.q[0], a.root.position.z - W.pen.q[1]) - Math.hypot(b.root.position.x - W.pen.q[0], b.root.position.z - W.pen.q[1]));
  for (const b of free) if (b.goWorm(W, W.pen.q)) return b;
  return null;
}
// her peck done: the worm hers if it's still there and under her beak (it goes; not one of yours)
function wormEaten(W, b) {
  if (!RAIN.worms.includes(W) || W.pop || W.eaten || W.t >= W.life) return;
  const p = b.root.position, y = b.root.rotation.y, reach = 0.13 * b.rig.scale / 0.5;
  if (Math.hypot(p.x + Math.sin(y) * reach - W.pen.q[0], p.z + Math.cos(y) * reach - W.pen.q[1]) > 0.3) return;
  W.eaten = 0.001; RAIN.eaten = (RAIN.eaten || 0) + 1; wake(800);
}
// each frame: a saved shower back (or over, past its time), over when its time's up (a word), the rain fading in and out,
// the drops, the puddles filling and drying, their rings, the worms coming and going
// ---- farm moments, a snowy day (23 Nov 2026, Audrey: "Can we add snow in the game for winter. Please suggest from when to
// when"; her choices "1 Dec – 28 Feb (Recommended)", "Snowy days now and then (Recommended)"; game.js MOMENTS.snow, snowOn,
// snowOver, snowCover). Three minutes of snowfall round the view (the light veiled and whiter, the sky soft grey), the farm
// turning white as it settles (SNOW_U: every face looking up, the grass frosted; nightGrade), the hens shaking it off now
// and then and leaving their footprints in their yards; then white for three hours, melting away over the last forty
// minutes. "❄️ It's snowing!" beside the coins while it falls; a word when it stops
const FLAKES = 1400;
function snowFlakes() {
  if (SNOWF.pts) return SNOWF.pts;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(FLAKES * 3), 3));
  const cv = document.createElement('canvas'); cv.width = cv.height = 32; { const c = cv.getContext('2d'), G = c.createRadialGradient(16, 16, 1, 16, 16, 15); G.addColorStop(0, 'rgba(255,255,255,1)'); G.addColorStop(0.45, 'rgba(255,255,255,0.85)'); G.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = G; c.fillRect(0, 0, 32, 32); }
  const tex = new THREE.CanvasTexture(cv);
  const m = new THREE.PointsMaterial({ size: 0.075, map: tex, transparent: true, opacity: 0, depthWrite: false, sizeAttenuation: true, color: 0xffffff }); m.userData.noGrade = true;
  const P = new THREE.Points(g, m); P.frustumCulled = false; P.renderOrder = 8; P.visible = false; scene.add(P);
  SNOWF.flakes = Array.from({ length: FLAKES }, () => [Math.random(), Math.random(), Math.random(), 0.55 + Math.random() * 0.45, Math.random() * 6.28]);
  return (SNOWF.pts = P);
}
function snowStart() {
  if (SNOWF.on || RAIN.on || game.moment()) return null;
  const m = game.snowOn(); if (!m) return null;
  SNOWF.on = true; snowFlakes(); hintNext(game.t('mom_snow_hint'));
  return m;
}
function tickSnow(dt) {
  if (!GAME_MODE || !game.data) return;
  const m = game.moment(), snowing = !!(m && m.k === 'snow'), now = Date.now();
  if (snowing && !SNOWF.on) { if (now >= m.until) game.snowOver(now, true); else { SNOWF.on = true; snowFlakes(); } }
  else if (SNOWF.on && snowing && now >= m.until) { game.snowOver(now, true); SNOWF.on = false; if (!document.hidden) hintNext(game.t('mom_snow_end')); }
  else if (SNOWF.on && !snowing) SNOWF.on = false;
  const want = SNOWF.on ? 1 : 0; SNOWF.k += Math.sign(want - SNOWF.k) * Math.min(Math.abs(want - SNOWF.k), dt / 5);
  SNOW_U.value = game.snowCover(now);      // (how white the farm is: settling, lying, melting; by the clock, so a reload finds it as it was)
  // footprints in every coop's yard while the snow lies (a winter garden's own all winter)
  const white = SNOW_U.value > 0.3;
  for (const p of gamePlots()) if (p.kind === 'coop' && p.frame) { if (white !== !!p.snowP) snowPrints(p, white); if (p.snowP) tickSnowPrints(p, dt); }
  // the flakes: round the view, drifting down and swaying a little, each in a new place every time round
  if (!SNOWF.k) { if (SNOWF.pts) SNOWF.pts.visible = false; return; }
  const P = snowFlakes(); P.visible = !inside.open; P.material.opacity = 0.95 * SNOWF.k; SNOWF.t += dt;
  P.material.size = camera.isOrthographicCamera ? Math.max(2.5, Math.min(8, 24 / view.size)) * renderer.getPixelRatio() : 0.09;      // (the farm's lens is flat: a flake's size in dots, bigger as the view comes closer)
  if (P.visible) {
    const A = P.geometry.attributes.position.array, c = view.target, H = view.size * 2.4 + 2, top = 5;
    for (let i = 0; i < FLAKES; i++) {
      const f = SNOWF.flakes[i], h = f[2] * top + SNOWF.t * f[3], cyc = Math.floor(h / top), y = top - (h - cyc * top), sw = Math.sin(SNOWF.t * 0.9 + f[4]) * 0.18;
      const rx = (f[0] + cyc * 0.618) % 1, rz = (f[1] + cyc * 0.382) % 1, j = i * 3;
      A[j] = c.x + (rx - 0.5) * 2 * H + sw; A[j + 1] = y; A[j + 2] = c.z + (rz - 0.5) * 2 * H + Math.cos(SNOWF.t * 0.7 + f[4]) * 0.12;
    }
    P.geometry.attributes.position.needsUpdate = true;
  }
}
function tickRain(dt) {
  if (!GAME_MODE || !game.data) return;
  const m = game.moment(), raining = !!(m && m.k === 'rain'), now = Date.now(), late = DAY.hour >= MOMENTS.home || DAY.hour < 6;
  if (raining && !RAIN.on) { if (now >= m.until || late) game.rainOver(now, true); else rainVisuals(true); }
  else if (RAIN.on && raining && (now >= m.until || late)) { const r = game.rainOver(now, true); RAIN.on = false; if (r && !document.hidden) hintNext(r.got ? game.t('mom_rain_end', { n: r.got }) : game.t('mom_rain_end0')); }
  else if (RAIN.on && !raining) RAIN.on = false;
  const want = RAIN.on ? 1 : 0; RAIN.k += Math.sign(want - RAIN.k) * Math.min(Math.abs(want - RAIN.k), dt / 4);
  RAIN.wet = Math.max(0, Math.min(1, RAIN.wet + (RAIN.on ? dt / 25 : -dt / 45)));
  if (!RAIN.k && !RAIN.wet && !RAIN.worms.length) { if (RAIN.lines) RAIN.lines.visible = false; if (RAIN.pud.length) { for (const P of RAIN.pud) P.g.removeFromParent(); RAIN.pud = []; } return; }
  RAIN.t += dt;
  if (RAIN.on && !RAIN.pud.length && (RAIN.pudTry -= dt) <= 0) { RAIN.pudTry = 2; rainPuddles(); }      // (the puddles: round where you're looking as it starts; again till there are some)
  // the drops: round the view, falling, slanting a little in the wind, each in a new place every time round
  const L = rainLines(); L.visible = RAIN.k > 0.01 && !inside.open; L.material.opacity = 0.55 * RAIN.k;
  if (L.visible) {
    const P = L.geometry.attributes.position.array, c = view.target, H = view.size * 2.4 + 2, top = 5, fall = 9, len = 0.42, wx = 0.07;
    for (let i = 0; i < RAIN_N; i++) {
      const d = RAIN.drops[i], h = d[2] * top + RAIN.t * fall, cyc = Math.floor(h / top), y = top - (h - cyc * top);
      const rx = (d[0] + cyc * 0.618) % 1, rz = (d[1] + cyc * 0.382) % 1, x = c.x + (rx - 0.5) * 2 * H + wx * y, z = c.z + (rz - 0.5) * 2 * H, j = i * 6;
      P[j] = x; P[j + 1] = y; P[j + 2] = z; P[j + 3] = x + wx * len; P[j + 4] = y + len; P[j + 5] = z;
    }
    L.geometry.attributes.position.needsUpdate = true;
  }
  // the puddles: filling as it rains, drying after; a ring spreading on each now and then while it rains
  if (RAIN.pud.length) {
    puddleMat().opacity = 0.62 * RAIN.wet;
    for (const P of RAIN.pud) {
      const s = 0.45 + 0.55 * RAIN.wet; P.m.scale.set(P.R * P.e * s, 1, P.R * s); P.g.visible = RAIN.wet > 0.01;
      for (const Q of P.rings) {
        Q.t += dt / 0.9;
        if (Q.t >= 1) { Q.t = 0; const a = Math.random() * 6.28, rr = Math.random() * 0.6; Q.m.position.set(Math.cos(a) * rr * P.R * P.e * s, 0.002, Math.sin(a) * rr * P.R * s); Q.on = RAIN.k > 0.3 && Math.random() < 0.85; }
        Q.m.visible = !!Q.on && RAIN.wet > 0.2; Q.m.scale.setScalar(0.03 + Q.t * 0.16); Q.m.material.opacity = 0.55 * (1 - Q.t) * RAIN.k;
      }
    }
  }
  // the worms: a new one every second or three while it rains (six at most at a time, no more than there are to catch)
  const got = raining ? m.got : MOMENTS.rain.worms, alive = RAIN.worms.filter(W => !W.pop && W.t < W.life).length;
  if (RAIN.on && RAIN.k > 0.6 && (RAIN.next -= dt) <= 0) {
    RAIN.next = 1.0 + Math.random() * 2.2;
    if (alive < 6 && got + alive < MOMENTS.rain.worms && !inside.open) {
      const pen = Math.random() < 0.4 ? penWormSpot() : null, at = pen ? pen.at : wormSpot();      // (now and then in a pen in view: its hens go for it, 20 Nov 2026, Audrey: "Will the chicken go and try to catch the worms?", "Worms in pens")
      if (at) { const W = makeWorm(at[0], at[1], Math.random() * 6.28); if (pen) { W.pen = pen; W.turn = 0; W.still = true; W.henIn = 1.3 + Math.random() * 1.2; } RAIN.worms.push(W); RAIN.spawned++; }
    }
  }
  for (const W of [...RAIN.worms]) {
    W.t += dt;
    if (W.pop) { W.pop += dt; const u = Math.min(1, W.pop / 0.45); W.g.position.y = groundY(W.g.position.x, W.g.position.z) + Math.sin(u * Math.PI) * 0.12; W.g.scale.setScalar(2.1 * (1 - u * 0.9)); W.g.rotation.y += dt * 9; if (u >= 1) { W.g.removeFromParent(); RAIN.worms.splice(RAIN.worms.indexOf(W), 1); } continue; }
    if (W.t > W.life + 1.2 || (!RAIN.on && W.t < W.life)) { if (W.t > W.life + 1.2) { W.g.removeFromParent(); RAIN.worms.splice(RAIN.worms.indexOf(W), 1); continue; } W.life = W.t; }      // (the rain stopped: back down they go)
    if (W.eaten) { W.eaten += dt; const u = Math.min(1, W.eaten / 0.3); W.g.scale.setScalar(2.1 * (1 - u)); if (u >= 1) { W.g.removeFromParent(); RAIN.worms.splice(RAIN.worms.indexOf(W), 1); } continue; }      // (pecked up by a hen: gone into her beak)
    if (W.t > 0.9 && W.t < W.life && !W.still) { W.g.rotation.y += W.turn * dt; const y = W.g.rotation.y, st = 0.012 * dt; W.g.position.x += Math.cos(y) * st; W.g.position.z -= Math.sin(y) * st; }      // (crawling on, head first)
    if (W.pen && !W.hen && W.t < W.life && (W.henIn -= dt) <= 0) { W.henIn = 0.8; W.hen = penWormHen(W); }      // (a moment for you to be quicker, then the nearest hen there's off for it)
    wormPose(W);
  }
  wake(200);
}
// ---- farm moments, a visitor (21 Nov 2026, "Ok carry on"; the 17 Nov mock-up: "a villager at the gate with a quick order,
// double pay, ten minutes"; her look Audrey's pick, "2: with glasses"; game.js MOMENTS.visit, visitAsk, visitOn, visitGive,
// visitGone). Mrs Potts, the village baker, comes up the lane to the farm stall by the farmhouse, her basket on her arm, and
// waits beside it ("Yoo-hoo! Anyone home?"), now and then waving: "🧁 Mrs Potts is here!" beside the coins (a tap: her card),
// over her what she'd like ("🧁 3 🥚"). A tap on her: her card (gameui.js visitCard). Given her: paid at once (double); the
// farmer comes over with it in the pail ("Here you are!"), she puts it in her basket, "Thank you, dear!", hearts, and off
// she goes back down the lane. Not today, or her ten minutes up: "Never mind, dear. Another time!", and off she goes. A
// reload while she's here: back beside the stall. Her model (villager.glb) is loaded the first time she comes.
const VISIT = { f: null, load: null, ok: false, way: null, cum: null, s: 0, phase: null, t: 0, spot: null, face: 0, bub: null, say: null, sayT: 0, sayText: '', wave: 4, seq: null, handed: false, heart: 0 };
const VISIT_SPEED = 0.8;
function visitLoad() {
  if (!VISIT.load && performance.now() > (VISIT.retry || 0)) VISIT.load = Promise.all([loadGLB('villager.glb'), loadJSON('villager.json')]).then(([g, j]) => { addLook(g, j); VISIT.ok = true; return true; }).catch(() => { VISIT.load = null; VISIT.retry = performance.now() + 15e3; return false; });      // (no connection: again in a while; her card still opens from the pill)
  return VISIT.load;
}
// where she waits: beside the stall's front, out in the open where the farmer can get to her; her way there, along the farm's
// paths (from the end of one a good walk off, so she's seen coming up the path: not across a field)
function visitPlace() {
  if (VISIT.spot) return VISIT.spot;
  const S = stallSpot(); if (!S) return null;
  const nav = navGrid(), reach = farmReach(), hw = (S.box.max.x - S.box.min.x) / 2, cx = (S.box.max.x + S.box.min.x) / 2, z = S.box.max.z + 0.4;
  pathCosts(nav);
  const wayLen = w => { let l = 0; for (let i = 1; i < w.length; i++) l += Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); return l; };
  let best = null;
  for (const side of [1, -1]) {
    let q = null;
    for (const dx of [0.4, 0.65, 0.9]) { const v = new THREE.Vector3(cx + side * (hw + dx), 0, z).applyMatrix4(S.m); q = nav.nearestIn(reach, v.x, v.z, 0.25); if (q) break; }
    if (!q) continue;
    const ends = [];
    for (const l of V.paths) for (const e of [l[0], l[l.length - 1]]) { const d = Math.hypot(e[0] - q[0], e[2] - q[1]); if (d > 7 && d < 30 && nav.nearestIn(reach, e[0], e[2], 0.6)) ends.push([e[0], e[2]]); }
    for (const e of ends) {
      const way = nav.find(e[0], e[1], q[0], q[1], true); if (!way || way.length < 2) continue;
      const len = wayLen(way), score = Math.abs(len - 18);
      if (!best || score < best.score) best = { at: q, way: way.map(p => [p[0], p[1]]), len, score };
    }
    if (!ends.length && !best) { const way = farmExit(q[0], q[1]); if (way.length > 1) best = { at: q, way: way.map(p => [p[0], p[1]]).reverse(), len: wayLen(way), score: 99 }; }      // (no path about: in from off the farm)
  }
  if (!best) return null;
  best.way[best.way.length - 1] = best.at.slice();
  const cum = [0]; for (let i = 1; i < best.way.length; i++) cum.push(cum[i - 1] + Math.hypot(best.way[i][0] - best.way[i - 1][0], best.way[i][1] - best.way[i - 1][1]));
  VISIT.way = best.way; VISIT.cum = cum;
  return (VISIT.spot = best.at);
}
function visitAlong(s) {
  const W = VISIT.way, C = VISIT.cum; let i = 1; while (i < W.length - 1 && C[i] < s) i++;
  const a = W[i - 1], b = W[i], u = Math.max(0, Math.min(1, (s - C[i - 1]) / Math.max(1e-6, C[i] - C[i - 1])));
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[0] - a[0], b[1] - a[1])];
}
// her: made once (then kept, hidden between visits), on her way in (or, a reload, already at the stall)
function visitMake(m, now) {
  if (!VISIT.ok || !visitPlace()) return false;
  if (!VISIT.f) { VISIT.f = new Farmer(scene, 'p', nightGrade, rng(77)); VISIT.f.ownShadow(); VISIT.f.label = game.villagerName('potts'); }
  const f = VISIT.f, len = VISIT.cum[VISIT.cum.length - 1], gone = (now - m.t) / 1000 * VISIT_SPEED;
  f.root.visible = true; VISIT.s = Math.min(len, Math.max(0, gone)); VISIT.handed = false; VISIT.seq = null; VISIT.wave = 4;
  VISIT.phase = VISIT.s >= len ? 'wait' : 'come'; VISIT.t = 0;
  const p = visitAlong(VISIT.s); f.pos.set(p[0], groundY(p[0], p[1]), p[1]); f.root.rotation.y = VISIT.phase === 'wait' ? visitFaceOut() : p[2];
  f.fade(VISIT.phase === 'wait' ? 1 : 0);
  f.want = { pose: 'basket', face: 'happy', walk: 0, props: { basket: true } };
  return true;
}
const visitFaceOut = () => { const q = VISIT.spot; return Math.atan2(camera.position.x - q[0], camera.position.z - q[1]); };
function visitSay(key, secs = 2.8) { VISIT.sayText = game.t(key); VISIT.sayT = secs; }
// her card: what she'd like (gameui.js visitCard); given her, not today
function visitCard() {
  const m = game.moment(); if (!GAME_MODE || !m || m.k !== 'visit' || !(/^(come|wait)$/.test(VISIT.phase) || (!VISIT.phase && !VISIT.ok))) return false;      // (her model not loaded yet: the card all the same)
  holdBird(null); henOff();
  gameUI.visitCard(m, { give: () => visitGive(), no: () => visitNo() });
  return true;
}
function visitGive() {
  const r = game.visitGive(); if (!r) return false;
  gameUI.close();
  hint(game.t('vis_given', { e: game.villagerEmoji(r.who), name: game.villagerName(r.who), c: r.coins, x: r.xp }));
  gameUI.refresh(); gameUI.bumpCoins(); strayPill();
  if (!VISIT.f || !VISIT.phase) { wake(1500); return true; }      // (her model not loaded: paid, nothing to see)
  VISIT.phase = 'paid'; VISIT.t = 0; VISIT.handed = false;
  // (the farmer brings it over in the pail; he can't come: she takes it from the stall herself)
  const f = VISIT.f, nav = navGrid(), reach = farmReach(), a0 = visitFaceOut();
  let at = null; for (const da of [1.4, -1.4, 1.0, -1.0, 1.9, -1.9, 0.6, -0.6, 2.5, -2.5]) { const q = nav.nearestIn(reach, f.pos.x + Math.sin(a0 + da) * 0.85, f.pos.z + Math.cos(a0 + da) * 0.85, 0.15); if (q && Math.hypot(q[0] - f.pos.x, q[1] - f.pos.z) > 0.6) { at = q; break; } }      // (beside her, not between her and the player)
  const seq = at && farmLife && !farmLife.pending && !farmLife.home && !farmLife.running && farmLife.workAt(at, Math.atan2(f.pos.x - at[0], f.pos.z - at[1]), [
    ['give', 1.6, (W, u) => { W.pose = u < 0.6 ? 'feed' : 'turn'; W.face = 'happy'; W.look = [0, -0.1]; W.props.pail = u < 0.6; if (u > 0.55) VISIT.handed = true; }], 'done',
    ['wave', 1.4, W => { W.pose = 'wave'; W.face = 'happy'; W.waving = true; }]], () => { VISIT.handed = true; }, { pail: true, say: 'visit', job: { kind: 'order' } });      // (busy: "taking a basket to the stall")
  if (seq) VISIT.seq = seq; else VISIT.handed = true;
  wake(1500); return true;
}
function visitNo() {
  const r = game.visitGone(Date.now(), true); gameUI.close(); if (!r) return false;
  hint(game.t('vis_bye_no', { name: game.villagerName(r.who) })); strayPill();
  if (VISIT.f && VISIT.phase) { VISIT.phase = 'bye'; VISIT.t = 0; visitSay('vis_say_bye'); }
  wake(1500); return true;
}
// a tap on the farm: on her (or near her, a thumb's width)
function visitHit(rr, x, y) {
  const f = VISIT.f; if (!f || !f.root.visible || !/^(come|wait)$/.test(VISIT.phase)) return false;
  const p = f.pos, sp = new THREE.Sphere(new THREE.Vector3(p.x, p.y + 0.7, p.z), 0.42);
  let hit = !!rr.intersectSphere(sp, new THREE.Vector3());
  if (!hit) { bubV.set(p.x, p.y + 0.7, p.z).project(camera); const sx = (bubV.x + 1) / 2 * canvas.clientWidth, sy = (1 - bubV.y) / 2 * canvas.clientHeight; hit = bubV.z < 1 && Math.hypot(sx - x, sy - y) < 34; }
  return hit && visitCard();
}
// each frame: her come (or back after a reload), waiting, thanking, going; her words and what she'd like over her
function tickVisit(dt) {
  if (!GAME_MODE || !game.data) return;
  const m0 = game.moment(), m = m0 && m0.k === 'visit' ? m0 : null, now = Date.now();
  if (m && now >= m.until && (!VISIT.phase || /^(come|wait)$/.test(VISIT.phase))) {      // (her ten minutes up)
    const r = game.visitGone(now); if (r) { if (gameUI.kind === 'visit') gameUI.close(); hintNext(game.t('vis_bye', { name: game.villagerName(r.who) })); strayPill(); if (VISIT.f && VISIT.phase) { VISIT.phase = 'bye'; VISIT.t = 0; visitSay('vis_say_bye'); } }
  }
  if (m && !VISIT.phase && game.moment()) {
    if (!stallSpot() || (VISIT.ok && !visitPlace())) game.visitGone(now, true);      // (nowhere for her to come to: over)
    else if (!VISIT.ok) visitLoad();
    else visitMake(m, now);
  }
  const f = VISIT.f; if (!f || !VISIT.phase) { if (VISIT.bub) VISIT.bub.hidden = true; if (VISIT.say) VISIT.say.hidden = true; return; }
  const len = VISIT.cum[VISIT.cum.length - 1], W = f.want, ph = VISIT.phase; VISIT.t += dt;
  W.walk = 0; W.anim = null; W.keepArms = null; W.pose = 'basket'; W.face = 'happy'; W.props = { basket: true };
  const turnTo = (a, k = 6) => { const d = Math.atan2(Math.sin(a - f.root.rotation.y), Math.cos(a - f.root.rotation.y)); f.root.rotation.y += d * Math.min(1, dt * k); };
  const walk = dir => {
    const F = farmLife && !farmLife.home && farmLife.pos, q = visitAlong(Math.max(0, Math.min(len, VISIT.s + dir * 0.3)));
    if (F) { const rx = F.x - f.pos.x, rz = F.z - f.pos.z, rd = Math.hypot(rx, rz), ax = q[0] - f.pos.x, az = q[1] - f.pos.z, al = Math.hypot(ax, az) || 1;
      if (rd < 0.75 && (rx * ax + rz * az) / (rd * al || 1) > 0.25) { W.walk = 0; return; } }      // (the farmer in her way: she waits for him to pass)
    VISIT.s = Math.max(0, Math.min(len, VISIT.s + dir * VISIT_SPEED * dt));
    const p = visitAlong(VISIT.s); f.pos.set(p[0], groundY(p[0], p[1]), p[1]); turnTo(dir > 0 ? p[2] : p[2] + Math.PI, 8);
    W.walk = 1; W.phase = VISIT.s * 6.6; W.keepArms = 'L';
    f.fade(Math.min(1, (dir > 0 ? VISIT.s : VISIT.s) / 1.5));
  };
  if (ph === 'come') { walk(1); if (VISIT.s >= len) { VISIT.phase = 'wait'; VISIT.t = 0; visitSay('vis_say_hi'); } }
  else if (ph === 'wait') {
    turnTo(visitFaceOut(), 3);
    if ((VISIT.wave -= dt) <= 0) VISIT.wave = 7 + Math.random() * 3;
    if (VISIT.wave > 5.4 && VISIT.t > 0.5) { W.pose = 'basketWave'; W.anim = (P, F, t) => { P.shR[0] += 10 * Math.sin(t * 7); P.wrR[0] += 18 * Math.sin(t * 7 + 0.6); }; }      // (a wave now and then)
  }
  else if (ph === 'paid') {      // (the farmer on his way with it: she watches him come)
    const F = farmLife && farmLife.pos; if (F && VISIT.seq) turnTo(Math.atan2(F.x - f.pos.x, F.z - f.pos.z), 4); else turnTo(visitFaceOut(), 3);
    const mine = VISIT.seq && farmLife && (farmLife.task === VISIT.seq || farmLife.pending === VISIT.seq);
    if (VISIT.handed || !mine || VISIT.t > 40) { VISIT.phase = 'thanks'; VISIT.t = 0; visitSay('vis_say_thanks'); VISIT.heart = 0; }
  }
  else if (ph === 'thanks') {
    const F = farmLife && farmLife.pos; if (F && Math.hypot(F.x - f.pos.x, F.z - f.pos.z) < 2) turnTo(Math.atan2(F.x - f.pos.x, F.z - f.pos.z), 4); else turnTo(visitFaceOut(), 3);      // (to him, if he's brought it)
    W.face = 'cuddle'; if (VISIT.t > 1.2 && VISIT.t < 2.6) { W.pose = 'basketWave'; W.anim = (P, F, t) => { P.shR[0] += 10 * Math.sin(t * 7); }; }
    if (VISIT.t > VISIT.heart && VISIT.heart < 1.6) { VISIT.heart += 0.55; spawnHeart(new THREE.Vector3(f.pos.x, f.pos.y + 1.45, f.pos.z)); }
    if (VISIT.t > 3) { VISIT.phase = 'go'; VISIT.t = 0; }
  }
  else if (ph === 'bye') { W.face = 'neutral'; if (VISIT.t > 2.4) { VISIT.phase = 'go'; VISIT.t = 0; } }
  else if (ph === 'go') { walk(-1); if (VISIT.s <= 0) { VISIT.phase = null; f.root.visible = false; f.fade(0); } }
  if (VISIT.sayT > 0) { VISIT.sayT -= dt; W.anim = W.anim || null; const a0 = W.anim; W.anim = (P, F, t) => { if (a0) a0(P, F, t); F.mouth = Math.sin(t * 13) > 0 ? 'talk' : 'smile'; }; }
  if (!frozen) f.update(dt);
  // what she'd like over her (on her way and waiting), her words
  const B = VISIT.bub || (VISIT.bub = (() => { const e = document.createElement('button'); e.type = 'button'; e.className = 'gbub gstraybub gvisitbub'; e.hidden = true; e.addEventListener('click', ev => { ev.stopPropagation(); visitCard(); }); document.body.append(e); return e; })());
  const icon = m ? ({ eggs: '🥚', fish: '🐟', honey: '🍯', grain: '🌾', ...Object.fromEntries(CROP_IDS.map(k => [k, CROPS[k].e])) }[m.item] || '🧺') : '';
  const T = m ? game.villagerEmoji(m.who) + ' ' + m.n + ' ' + icon : '';
  bubV.set(f.pos.x, f.pos.y + 1.74, f.pos.z).project(camera);
  const sx = (bubV.x + 1) / 2 * canvas.clientWidth, sy = (1 - bubV.y) / 2 * canvas.clientHeight, off = bubV.z > 1 || sx < -40 || sx > canvas.clientWidth + 40 || sy < 20 || sy > canvas.clientHeight + 60;
  if (!m || !/^(come|wait)$/.test(VISIT.phase) || VISIT.sayT > 0 || inside.open || gameUI.isOpen || off || f.opacity < 0.5) B.hidden = true;
  else { if (B.textContent !== T) B.textContent = T; bubAt(B, sx, sy); }
  const SY = VISIT.say || (VISIT.say = (() => { const e = document.createElement('div'); e.className = 'fsay'; e.hidden = true; document.body.append(e); return e; })());
  if (VISIT.sayT > 0 && !inside.open && !off && f.opacity > 0.5) {
    if (SY.textContent !== VISIT.sayText) SY.textContent = VISIT.sayText;
    SY.hidden = false; SY.style.transform = `translate(${sx.toFixed(1)}px, ${(sy - 4).toFixed(1)}px) translate(-50%, -100%)`; SY.style.opacity = Math.min(1, VISIT.sayT * 3).toFixed(2);
  } else SY.hidden = true;
  wake(200);
}
// a visit begins (the moments' roll): what she'd like, saved; she's on her way (her model first, if it's not loaded yet)
function visitStart() {
  if (game.moment() || VISIT.phase || !stallSpot()) return null;
  const ask = game.visitAsk(); if (!ask) return null;
  const m = game.visitOn(ask); if (!m) return null;
  visitLoad(); strayPill(); wake(1500);
  return m;
}
// ---- village orders (7 Nov 2026, Audrey: "Just feeding the chickens is not enough"; "Village orders"): the farm stall by
// the farmhouse (the village's egg stall, the one nearest the farmhouse) is where they're kept: a tap on it (or the basket
// button) opens them; a basket ready, "🧺 Ready!" over it. Delivered: the farmer takes the basket to the stall (the pail
// in his hand), sets it down there, and it's paid (its coins and XP, and a surprise one time in four); if he's not about
// (indoors, asleep, busy), it's simply paid. New orders as they come: a word at the bottom (tickOrders, each second)
let STALL = null, ORDER_RUN = null, orderBub = null;
function stallSpot() {
  if (STALL !== null) return STALL || null;
  const fh = V.props.find(p => p.model === 'farmhouse'), at = fh ? fh.pos : V.house;
  const st = V.props.filter(p => p.model === 'egg_stall').sort((a, b) => Math.hypot(a.pos[0] - at[0], a.pos[2] - at[2]) - Math.hypot(b.pos[0] - at[0], b.pos[2] - at[2]))[0];
  if (!st || !parts.egg_stall) { STALL = false; return null; }
  const m = place(st.pos[0], 0, st.pos[2], st.deg, st.s || 1), box = new THREE.Box3().setFromObject(parts.egg_stall);
  const top = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y + 0.1, (box.min.z + box.max.z) / 2).applyMatrix4(m);
  const mid = new THREE.Vector3((box.min.x + box.max.x) / 2, 0, (box.min.z + box.max.z) / 2).applyMatrix4(m);
  STALL = { m, inv: m.clone().invert(), box, top: [top.x, top.y, top.z], mid: [mid.x, mid.z], front: new THREE.Vector3(0, 0, box.max.z + 0.55).applyMatrix4(m) };
  return STALL;
}
function stallAt(r) {
  const S = stallSpot(); if (!S) return false;
  const p = new THREE.Ray().copy(r).applyMatrix4(S.inv).intersectBox(S.box, new THREE.Vector3());
  stallAt.dist = p ? p.applyMatrix4(S.m).distanceTo(r.origin) : Infinity;
  return !!p;
}
function orderBubble() {
  if (orderBub) return orderBub;
  orderBub = document.createElement('button'); orderBub.type = 'button'; orderBub.className = 'gbub gorderbub'; orderBub.hidden = true;
  orderBub.addEventListener('click', ev => { ev.stopPropagation(); ordersSheet(); });
  document.body.append(orderBub); return orderBub;
}
function ordersSheet() {
  if (!GAME_MODE || !game.data || !game.ordersOpen()) return;
  holdBird(null); henOff();
  gameUI.ordersSheet({ deliver: id => deliverOrder(id), decline: id => { const r = game.declineOrder(id); if (!r) return; hint(r.coins ? game.t('ord_declined', { c: r.coins }) : game.t('ord_declined0')); gameUI.refresh(); if (r.coins) gameUI.bumpCoins(); ordersSheet(); } });
}
function deliverOrder(id) {
  // (12 Nov 2026, Audrey: "When I complete an order the popup should stay on as I probably can complete another one": paid at
  // once, the card stays with the orders left (it shuts with none left); the farmer still takes the basket to the stall, to see)
  const o = game.data.orders && game.data.orders.list.find(x => x.id === id); if (!o || !game.orderReady(o)) return;
  const r = game.deliverOrder(id); if (!r) return;
  const left = game.data.orders.list.length;
  if (left) ordersSheet(); else gameUI.close();
  hint(game.t('ord_done', { name: game.villagerIn(r.who), c: r.coins, x: r.xp }) + (r.surprise === 'worms' && r.worms ? ' · ' + game.t('ord_sp_worms', { n: r.worms }) : r.surprise === 'grain' && r.grain ? ' · ' + game.t('ord_sp_grain', { n: r.grain }) : r.surprise === 'coins' ? ' · ' + game.t('ord_sp_coins', { c: r.extra }) : ''));
  gameUI.refresh(); gameUI.bumpCoins(); wake(1500);
  if (ORDER_RUN) return;      // (already on his way with a basket: this one goes with it)
  const S = stallSpot(), nav = navGrid(), spot = S && nav.nearestIn(farmReach(), S.front.x, S.front.z, 1.2);
  const seq = spot && farmLife && !farmLife.pending && farmLife.workAt(spot, Math.atan2(S.mid[0] - spot[0], S.mid[1] - spot[1]), [
    ['give', 1.4, (W, u) => { W.pose = u < 0.6 ? 'feed' : 'turn'; W.face = 'happy'; W.look = [0, -0.25]; W.props.pail = u < 0.6; }], 'done',
    ['wave', 1.2, W => { W.pose = 'wave'; W.face = 'happy'; W.waving = true; }]], () => { ORDER_RUN = null; }, { pail: true, say: 'order', job: { kind: 'order' } });
  if (seq) ORDER_RUN = { id, until: performance.now() + 90e3 };
}
// each second: new orders as they come (a word for them), a delivery that never got there paid all the same
function tickOrders() {
  if (!GAME_MODE || !game.data || !game.ordersOpen()) return;
  const before = new Set((game.data.orders ? game.data.orders.list : []).map(o => o.id)), n = game.orderTick();
  if (n) { const fresh = game.data.orders.list.filter(o => !before.has(o.id)); if (fresh.length && !gameUI.isOpen) hintNext(fresh.length > 1 ? game.t('ord_new2', { n: fresh.length }) : game.t('ord_new', { name: game.villagerIn(fresh[0].who) })); gameUI.refresh(); }
  if (ORDER_RUN && performance.now() > ORDER_RUN.until) ORDER_RUN = null;
}
let saleBub = null;
function saleBubble() {
  if (saleBub) return saleBub;
  saleBub = document.createElement('button'); saleBub.type = 'button'; saleBub.className = 'gbub gsale'; saleBub.hidden = true;
  saleBub.addEventListener('click', ev => { ev.stopPropagation(); landCard(); });
  document.body.append(saleBub); return saleBub;
}
// a feeder's card, and filling it: the save at once, the farmer bringing the feed (by day, out and about) or straight in
function feederCard(plot) {
  if (!plot.gc) return;
  holdBird(null); FEEDER_PLOT = plot;
  gameUI.feederSheet(plot.gc, () => fillFeeder(plot), () => mixFav(plot));
}
// its breed's own feed mixed in (game.js FEEDS): said; the feeder filled as well if it isn't full (the farmer walks over with it)
function mixFav(plot) {
  const r = game.mixFav(plot.gc.id); if (!r) return null;
  const q = fillFeeder(plot);
  if (!q) { gameUI.close(); gameUI.refresh(); }
  hint(game.t('fav_done', { farmer: farmerName(), crop: game.t('crop_l_' + r.crop) })); bubbleText(Date.now(), plot); wake(1000);
  return r;
}
function fillFeeder(plot) {
  const c = plot.gc, before = game.feedLeft(c), q = game.fillFeeder(c.id);
  if (!q || q.full || q.broke) return null;
  gameUI.close(); gameUI.refresh(); jobsDone(q.done);
  const P = farmLife && !farmLife.home && !farmLife.running && !farmLife.pending ? penSpec(plot) : null;
  if (P) {
    P.fill = u => { plot.pourUntil = performance.now() + 4000; setFeed(plot, before + (q.level - before) * Math.max(0, Math.min(1, u))); };
    const leave = P.leave; P.leave = () => { leave(); plot.pourUntil = 0; };
    if (farmLife.visitPen(P, 'fill', null)) {
      plot.pourUntil = performance.now() + 90e3;                          // (the grain stays as it was until he pours)
      hint(game.t(q.scraps ? 'farmer_scraps' : q.cost ? 'farmer_feed' : 'farmer_feed_g', { farmer: farmerName(), c: q.cost }));      // (all from the wheat field's grain: no "−0 coins")
      bubbleText(Date.now(), plot); wake(1000);
      return q;
    }
  }
  setFeed(plot, q.level); bubbleText(Date.now(), plot);
  hint(game.t(q.scraps ? 'filled_scraps' : q.cost ? 'filled' : 'filled_g', { c: q.cost }));
  return q;
}
let focus = null;
function focusOn(x, z, size) { focus = { fx: view.target.x, fz: view.target.z, tx: x, tz: z, s0: view.size, s1: size, t: 0 }; wake(1000); }
function tickFocus(dt) {
  if (!focus) return;
  if (pointers.size) { focus = null; return; }                 // (a finger on the farm: it's theirs)
  focus.t = Math.min(1, focus.t + dt / 0.65); const u = focus.t * focus.t * (3 - 2 * focus.t);
  view.target.set(focus.fx + (focus.tx - focus.fx) * u, 0, focus.fz + (focus.tz - focus.fz) * u); view.size = focus.s0 + (focus.s1 - focus.s0) * u;
  clampView(); applyGrass(); placeCamera(); furDetail(); wake(200);
  if (focus.t >= 1) focus = null;
}
// a button in the bottom left corner: the view over to the farmer (10 Nov 2026, Audrey: "Add a button to focus the camera
// back on the farmer"): only ever by the player's tap; at home (asleep, or not out yet): over to his door, and a word
let FIND_BTN = null;
// ---- the goodnight round (10 Nov 2026; game.js goodnight). First a button by the farmer's ("it's just a random CTA rethink
// it too"); her choice then: "A bubble on the farmhouse": from dusk, till it's done, "🌙 Goodnight" over the farmhouse like
// the farm's other bubbles (placeBubbles). A tap: every door booked shut for the night, a few coins and XP, and the
// farmer, if he's out, goes round the coops (the nearest first, six at most), a wave at each gate ("Goodnight, girls!")
let NIGHT_BUB = null, NIGHT_RUN = false;
function nightBubble() {
  if (NIGHT_BUB) return NIGHT_BUB;
  const b = NIGHT_BUB = document.createElement('button'); b.type = 'button'; b.className = 'gbub gnightbub'; b.hidden = true;
  b.addEventListener('click', ev => { ev.stopPropagation(); goodnightRound(); });
  document.body.append(b); return b;
}
function goodnightRound() {
  const r = game.goodnight(Date.now(), clockHour()); if (!r) return null;
  for (const p of gamePlots()) p.gc = game.coop(p.gc.id) || p.gc;
  hint(game.t('gn_done', { c: r.coins, xp: r.xp })); gameUI.refresh(); gameUI.bumpCoins(); nightBubble().hidden = true; wake(1500);
  if (!farmLife || farmLife.home || farmLife.running || farmerJob()) return r;
  const stops = [], v = new THREE.Vector3();
  for (const p of gamePlots()) {
    if (!p.frame || !p.door) continue;
    const PEN = penOf(p); v.set(PEN.gate[0], 0, PEN.pen.max[2] + 0.6); p.frame.localToWorld(v);
    const at = navGrid().nearestIn(farmReach(), v.x, v.z, 0.6); if (!at) continue;
    stops.push({ at, face: Math.atan2(p.centre.x - at[0], p.centre.z - at[1]), d: Math.hypot(at[0] - farmLife.pos.x, at[1] - farmLife.pos.z) });
  }
  stops.sort((a, b) => a.d - b.d); stops.length = Math.min(stops.length, 6);
  let i = 0; NIGHT_RUN = true;
  const next = () => {
    if (i >= stops.length) { NIGHT_RUN = false; return; }
    const S = stops[i++], seq = farmLife.workAt(S.at, S.face, [['night', 1.3, W => { W.pose = 'wave'; W.face = 'happy'; W.waving = true; }], 'done'], next, { say: 'night', job: { kind: 'night' } });
    if (!seq) NIGHT_RUN = false;
  };
  next();
  return r;
}
function nightBtn() { /* (the bubble's: placeBubbles) */ }
function findFarmerBtn() {
  if (FIND_BTN || !GAME_MODE) return;
  const b = FIND_BTN = document.createElement('button'); b.type = 'button'; b.id = 'findfarmer'; b.className = 'gicon'; b.textContent = '🧑‍🌾';
  b.addEventListener('click', () => {
    if (!farmLife || SHOWDAY || inside.open) return;
    b.setAttribute('aria-label', game.t('find_farmer', { farmer: farmerName() }));
    const home = farmLife.home, at = home ? farmLife.o.door : [farmLife.pos.x, farmLife.pos.z];
    focusOn(at[0], at[1], Math.min(view.size, 5)); if (home) hint(game.t('find_home', { farmer: farmerName() }));
  });
  document.body.append(b);
}
let fieldTag = 0;
const tagSpot = new THREE.Vector3();          // where a label that isn't a bird's stands (the wheat field, a nest box)
function placeTag(dt) {
  if (!tagBird && fieldTag <= 0) return;
  const v = new THREE.Vector3();
  if (!tagBird) {                               // the wheat field's label, over the field
    fieldTag -= dt;
    if (fieldTag <= 0) { tag.classList.remove('on'); return; }
    v.copy(tagSpot).project(inside.open ? inside.camera : camera);
    moveTag(v);
    return;
  }
  fieldTag = 0;
  tagLeft -= dt;
  if (tagLeft <= 0) { tag.classList.remove('on'); tagBird = null; return; }
  tagBird.root.getWorldPosition(v); v.y += tagBird.tagY || (tagBird.kind === 'chick' ? 0.3 : 0.55); v.project(inside.open ? inside.camera : camera);
  moveTag(v);
}
function moveTag(v) {          // v: the spot on screen (-1..1) the label stands on; kept on screen, and inside never over the title
  const W = canvas.clientWidth, hw = tag.offsetWidth / 2 + 6;
  let y = (1 - v.y) / 2 * canvas.clientHeight, x = (v.x + 1) / 2 * W;
  if (inside.open) y = Math.max(y, insideEls.title.getBoundingClientRect().bottom + 8 + tag.offsetHeight);
  if (W > 2 * hw) x = Math.max(hw, Math.min(W - hw, x));
  tag.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
}

// the village's own words (the coop doors, inside a coop at night), in English and French
const VT = register('door', {
  door_open: ['Door open', 'Porte ouverte'], door_morning: ['Good morning! Door open', 'Bonjour ! Porte ouverte'],
  door_day: ['The door stays open in the daytime', 'La porte reste ouverte la journée'],
  door_later: ['🌙 The door will shut by itself tonight, once everyone’s in', '🌙 La porte se fermera toute seule ce soir, quand tout le monde sera rentré'],
  door_stay: ['The door stays open tonight', 'La porte reste ouverte cette nuit'],
  door_notyet: ['Not everyone’s in yet: {who}', 'Tout le monde n’est pas rentré : {who}'], door_shut: ['Door shut. Sleep well!', 'Porte fermée. Dormez bien !'],
  door_stuck: ['The automatic door of the {coop} has stuck open tonight! Tap the moon over it to shut it by hand.', 'La porte automatique du poulailler ({coop}) est restée coincée ouverte ce soir ! Touchez la lune au-dessus pour la fermer à la main.'],
  out1: ['{a} is still out', '{a} est encore dehors'], out2: ['{a} and {b} are still out', '{a} et {b} sont encore dehors'],
  outn: ['{a}, {b} and {n} more are still out', '{a}, {b} et {n} autres sont encore dehors'],
  inside1: ['Inside the {coop} · 1 asleep', '{coop} · 1 endormi'], insiden: ['Inside the {coop} · {n} asleep', '{coop} · {n} endormis'],
  inside_drag: ['Drag sideways to look around the coop', 'Glissez sur le côté pour regarder le poulailler'],
  inside_morning: ['Morning! Tap the pop door to let them out.', 'C’est le matin ! Touchez la trappe pour les faire sortir.'],
  inside_up: ['Good morning! Everyone is getting up.', 'Bonjour ! Tout le monde se lève.'],
  sleepy: ['sleepy', 'zzz'], no_eggs_here: ['No eggs here', 'Pas d’œufs ici'], eggs1: ['Collected 1 egg', '1 œuf ramassé'], eggsn: ['Collected {n} eggs', '{n} œufs ramassés'],
});
const vt = (k, v = {}) => tr(LANG, 'door.' + k, v);
const hintEl = document.getElementById('hint');
let hintLeft = 0;
const HINT_NEXT = [];                                    // (words to say once the one showing has had its time: a job done)
// (said while a card is open: shown over the card, at the top. 10 Nov 2026, Audrey, the garden's card: "I click on pick but it
// doesn't work": the answer ("Your basket is full of carrots…", or "Added to Arthur's list…") was hidden, sideways, under
// the card)
function hint(t) { hintEl.textContent = t; hintEl.classList.add('on'); hintEl.classList.toggle('gover', !!(gameUI && gameUI.isOpen)); hintLeft = 4.5;  fitOver(); }      // (a new one gets its full time; it goes with the farm's own time)
// (over a card: in the room between the coins (and a moment's tag beside them) and the gear, not on them. 28 Nov 2026, the
// tablet play-through: "2 new orders from the village" lay over "Mrs Potts is here!". Too little room beside the tag: the
// tag fades for the words' time and they take the room from the coins)
function fitOver() {
  const s = hintEl.style; s.removeProperty('--ox'); s.removeProperty('--ow'); hintEl.classList.remove('mom');
  if (!hintEl.classList.contains('gover') || !gameUI || !gameUI.stat || !gameUI.gear || !matchMedia('(orientation: landscape) and (min-aspect-ratio: 5/4)').matches) return;
  const R = gameUI.gear.getBoundingClientRect().left - 10;
  s.setProperty('--ox', '1000px'); const c = hintEl.getBoundingClientRect(), k = (c.left + c.right) / 2000 || 1; s.removeProperty('--ox');      // (its own px to the screen's as this browser measures them: a tablet's zoom 1.3)
  const fit = L => {
    const r = hintEl.getBoundingClientRect(); if (r.left >= L && r.right <= R) return true;
    if (R - L < 200 * k) return false;
    s.setProperty('--ow', ((R - L) / k) + 'px'); const w = hintEl.getBoundingClientRect().width;
    s.setProperty('--ox', ((Math.max(L, Math.min(R - w, (L + R - w) / 2)) + w / 2) / k) + 'px'); return true;
  };
  const st = gameUI.stat.getBoundingClientRect().right + 10, co = gameUI.coins.getBoundingClientRect().right + 10;
  if (fit(st)) { if (st <= co + 1) return; const h = hintEl.getBoundingClientRect().height; s.removeProperty('--ox'); s.removeProperty('--ow'); fit(co); if (hintEl.getBoundingClientRect().height < h - 2) { hintEl.classList.add('mom'); return; } s.removeProperty('--ox'); s.removeProperty('--ow'); fit(st); return; }      // (fewer lines without the tag: the tag fades)
  s.removeProperty('--ox'); s.removeProperty('--ow'); hintEl.classList.add('mom'); fit(co);
}
function payEnd() { if (hintEl.textContent === game.t('pay_busy')) { hintLeft = 0; hintEl.classList.remove('on'); } }      // (15 Nov 2026: "One moment…" goes as soon as Apple has answered, not seconds after)
// (ok: a word that's only still true while ok() says so: 22 Nov 2026, the play-through, "A new coop is waiting in your Book"
// said just after its coop had been placed from the level's card, the word queued as the level came)
function hintNext(t, ok) { if (hintLeft > 0) HINT_NEXT.push(ok ? { t, ok } : t); else if (!ok || ok()) hint(t); }
function tickHint(dt) {
  if (!(hintLeft > 0 && (hintLeft -= dt) <= 0)) return;
  while (HINT_NEXT.length) { const n = HINT_NEXT.shift(); if (typeof n === 'string') { hint(n); return; } if (n.ok()) { hint(n.t); return; } }
  hintEl.classList.remove('on');
}
// jobs just done (game.js job): said after what was done, the clipboard's number up
function jobsDone(done) { if (!done || !done.length) return; for (const j of done) hintNext(game.t('job_done', { job: game.jobText(j) })); gameUI.refresh(); }

// ------------------------------------------------------------------ inside a coop at night
// Tap a coop while its birds are in bed and you're inside (a little room in the coop's own style): the hens and the rooster
// asleep in a row on the perch, heads tucked in, the chicks curled up in the straw by the nest boxes, a lantern turned low,
// the night sky in the window, the odd "z" floating up. Tap a bird and she wakes for a cuddle (hearts), then dozes off
// again; tap the nest boxes to collect the eggs. "Back to the farm", or the time to get up, brings you out again.
const STYLE_NAMES = { rir: 'Red Barn', orp: 'Thatched Cottage', leg: 'Stone Cottage', bra: 'Timber Lodge', sil: 'Pagoda Coop', pol: 'Little Windmill', aya: 'Javanese House', call: 'Floating House', pea: 'Garden Pavilion', sus: 'Village Cottage', mar: 'French Farmhouse', ara: 'Mountain Hut', coc: 'Round Yurt' };
const inside = { open: false, busy: false, plot: null, scene: null, camera: null, rooms: null, rooms3d: {}, birds: [], saved: [], eggs: null, fx: [], zIn: 0.6, pan: 0, panMax: 0, mPerPx: 0.002, hinted: false };
const insideEls = { top: document.getElementById('inside-top'), title: document.getElementById('inside-title'), back: document.getElementById('inside-back'), fade: document.getElementById('fade') };
insideEls.back.addEventListener('click', () => closeInside());
function fxTexture(draw) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); draw(c);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function buildInside() {
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#121826');
  inside.hemi = new THREE.HemisphereLight(new THREE.Color('#566aa0'), new THREE.Color('#2e2418'), 1.25);
  inside.lamp = new THREE.PointLight('#ffb35e', 2.6, 3.4, 1.3);
  inside.moon = new THREE.DirectionalLight('#9fb6ff', 1.1);
  sc.add(inside.hemi, inside.lamp, inside.moon, inside.moon.target);
  inside.group = new THREE.Group(); sc.add(inside.group);
  inside.scene = sc;
  inside.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 30);
  inside.zTex = fxTexture(c => { c.font = 'bold 50px Fredoka, Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 6; c.strokeStyle = 'rgba(30,40,70,0.9)'; c.strokeText('z', 32, 34); c.fillStyle = '#e8eeff'; c.fillText('z', 32, 34); });
  inside.heartTex = fxTexture(c => { c.fillStyle = '#ff6b8a'; c.beginPath(); c.moveTo(32, 54); c.bezierCurveTo(4, 34, 10, 8, 32, 22); c.bezierCurveTo(54, 8, 60, 34, 32, 54); c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff4f6'; c.stroke(); });
}
// The camera: the room's full height; across, the whole room on a wide screen, about a metre of it on a phone held upright,
// where a sideways drag looks along it (from the perch to the nest boxes)
function insideFrameCamera() {
  const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight, a = w / Math.max(1, h);
  const cam = inside.camera, half = Math.tan(cam.fov / 2 * DEG);
  const whole = Math.max(0.81 / (half * a), 0.58 / half);
  const d = Math.min(whole, Math.max(0.52 / (half * a), 0.58 / half));
  inside.panMax = Math.max(0, 0.78 - (d - 0.45) * half * a);
  inside.pan = Math.max(-inside.panMax, Math.min(inside.panMax, inside.pan));
  const el = Math.min(13 * DEG, Math.asin(Math.min(1, 0.42 / d)));             // looking down a little, from under the ceiling
  // towards either end the view turns a little to that side wall (the pop door and window on the left, the nest boxes' side)
  const yaw = inside.panMax > 0.01 ? -(inside.pan / inside.panMax) * 34 * DEG : 0;
  const look = new THREE.Vector3(inside.pan, 0.5, -0.06), dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(el), Math.sin(el), Math.cos(yaw) * Math.cos(el));
  cam.aspect = a; cam.position.copy(look).addScaledVector(dir, d); cam.lookAt(look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  inside.dist = d; inside.mPerPx = 2 * d * half / h;
  // fur and fluff as fine as the birds are big on screen here
  setFar(false); setFurDetail(renderer.getPixelRatio() * h / (2 * d * half), QUALITY[q].fur);
}
function anyAsleep(p) { return p.kind === 'coop' && p.birds.some(b => b.asleep); }
const inForNight = b => b.asleep || !!(b.laying && b.laying.broody && b.laying.inside);       // (a hen sitting on her eggs is in)
// the room a coop's inside is drawn as at night: the five first styles have their own (interiors.glb); the later coops borrow
// the nearest in feel (21 Nov 2026: a Little Windmill, a Javanese House, the Floating House, the Garden Pavilion or a Village
// Cottage tapped at night looked for a room of their own that isn't there)
const ROOM_AS = { pol: 'orp', aya: 'sil', call: 'orp', pea: 'sil', sus: 'leg', mar: 'leg', ara: 'bra', coc: 'orp' };
const roomStyle = b => (inside.rooms && inside.rooms[b]) ? b : ROOM_AS[b] || 'rir';
function openInside(plot) {
  if (inside.open || inside.busy) return;
  if (nightVisit && nightVisit.active() && nightVisit.target === plot) {
    const G = nestOf(plot); tag.textContent = nightVisit.T('atDoor'); tagBird = null; tag.classList.add('on'); fieldTag = 2.4;
    tagSpot.set(G.pop[0], G.house + POP_H * (G.scale || 1) + 0.12, (G.wall ?? D2) + 0.1); plot.frame.localToWorld(tagSpot); return;
  }
  if (!inside.scene) buildInside();
  inside.busy = true; inside.morning = false; insideEls.fade.classList.add('on'); tag.classList.remove('on'); tagBird = null; fieldTag = 0;
  setTimeout(() => {
    const style = roomStyle(plot.breed), R = inside.rooms[style];
    let room = inside.rooms3d[style];
    if (!room) { room = part('inside_' + style); room.traverse(c => { if (c.isMesh) { c.castShadow = false; c.receiveShadow = false; } }); inside.rooms3d[style] = room; }
    inside.group.add(room);
    if (!inside.popDoor && parts.inside_pop) inside.popDoor = part('inside_pop');
    if (inside.popDoor) { inside.group.add(inside.popDoor); placeInsideDoor(plot, R); }
    inside.lamp.position.set(...R.lamp).add(new THREE.Vector3(0, -0.05, 0.06));
    inside.moon.position.set(R.window[0] - 1.5, R.window[1] + 0.9, R.window[2] + 0.4); inside.moon.target.position.set(0.1, 0.3, -0.1);
    // the sleepers: up to three hens along the lower bar; the rooster and the other hens on the top bar in the gaps between
    // them, so every one shows; anyone left over beds down in the straw in front; the chicks in their corner by the nest boxes
    const sleepers = plot.birds.filter(b => b.asleep && !b.perched), adults = sleepers.filter(b => b.kind !== 'chick'), chicks = sleepers.filter(b => b.kind === 'chick');
    const roo = adults.filter(b => b.kind === 'rooster'), hens = adults.filter(b => b.kind !== 'rooster');
    const low = R.perches[0], high = R.perches[1], mid = (low.x0 + low.x1) / 2, gap = 0.29;
    const lowBirds = hens.slice(0, 3), rest = [...roo, ...hens.slice(3)];
    const c = lowBirds.length, gaps = c === 2 ? [0, -1, 1] : c === 0 ? [0, -1, 1, -2, 2] : [0.5, -0.5, 1.5, -1.5];
    const highBirds = rest.slice(0, gaps.length - (c === 0 ? 2 : 0)), floor = rest.slice(highBirds.length);
    const spots = [];
    lowBirds.forEach((b, i) => spots.push([b, mid + (i - (c - 1) / 2) * gap, low.top, low.z]));
    highBirds.forEach((b, i) => spots.push([b, Math.max(high.x0, Math.min(high.x1, mid + gaps[i] * gap)), high.top, high.z]));
    floor.forEach((b, i) => spots.push([b, -0.24 + (i % 3) * 0.27, 0.03, 0.08 + Math.floor(i / 3) * 0.06]));
    chicks.forEach((b, i) => spots.push([b, R.chicks[0] + (i - (chicks.length - 1) / 2) * 0.12, R.chicks[1] + 0.02, R.chicks[2] + (i % 2) * 0.05]));
    inside.saved = []; inside.birds = [];
    const broody = plot.birds.find(b => b.laying && b.laying.broody && b.laying.inside);
    if (broody && R.nests && R.nests.length) { const nb = R.nests[0]; spots.push([broody, nb[0], nb[1] + 0.03, nb[2] - 0.02, true]); }
    for (const [b, x, y, z, awake] of spots) {
      inside.saved.push({ b, parent: b.root.parent, pos: b.root.position.clone(), rot: b.root.rotation.y });
      inside.group.add(b.root); b.root.position.set(x, y, z); b.root.rotation.y = (b.kind === 'chick' ? 0.4 * (b.r() - 0.5) : 0);
      b.root.visible = true; b.rig.indoor(null); b.rig.sleepy(true); b.woken = 0;
      const A = b.A; A.walk = 0; A.peck = 0; A.flap = 0; A.crow = 0; A.kick = 0; A.ruffle = 0; A.turn = 0; A.sing = 0; A.cluck = 0; A.kawk = 0;
      A.proud = 0; A.duck = 0; A.stretch = 0; A.hopT = -1; A.sit = 1; A.brood = 1; A.sleep = awake ? 0 : 1; A.lookYaw = 0; A.lookTilt = 0;
      if (awake) b.rig.sleepy(false);
      inside.birds.push(b);
    }
    // the eggs in the nest boxes, three to a box
    const n = Math.min(6, plot.nest.count);
    if (!inside.eggs || inside.eggs.material !== plot.nest.eggs.material) {
      if (inside.eggs) inside.eggs.removeFromParent();
      inside.eggs = new THREE.InstancedMesh(EGG_GEO, plot.nest.eggs.material, 6); inside.group.add(inside.eggs);
    }
    const m = new THREE.Matrix4(), qn = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) {
      const box = R.nests[i % 2], k = Math.floor(i / 2);
      m.compose(new THREE.Vector3(box[0] + (k - 1) * 0.055, box[1] + 0.035, box[2] + (k % 2 ? 0.03 : -0.02)), qn.setFromEuler(e.set(1.25, i * 1.7, 0.2)), new THREE.Vector3(0.05, 0.064, 0.05));
      inside.eggs.setMatrixAt(i, m);
    }
    inside.eggs.count = n; inside.eggs.instanceMatrix.needsUpdate = true; inside.eggs.computeBoundingSphere();
    inside.plot = plot; inside.open = true; inside.busy = false;
    inside.pan = -0.08; insideFrameCamera();
    insideEls.title.textContent = vt(sleepers.length === 1 ? 'inside1' : 'insiden', { coop: GAME_MODE && plot.gc ? game.coopName(plot.gc) : STYLE_NAMES[plot.breed] || STYLE_NAMES[style], n: sleepers.length });
    insideEls.top.hidden = false; insideEls.back.hidden = false; document.body.classList.add('inside');
    applyDaylight(clockHour());
    insideEls.fade.classList.remove('on'); wake(800);
    if (inside.panMax > 0.05 && !inside.hinted) { inside.hinted = true; hint(vt('inside_drag')); }
  }, 300);
}
// a bird of the coop you're looking inside comes in for the night while you watch: in at the pop door, across the straw,
// a hop up onto a free spot on a perch (the chicks to their corner, anyone else in the straw), then she settles and dozes
// off (Audrey's polish list, 27 Oct: she used to wait outside till you came out)
function insideArrive(b) {
  const R = inside.rooms[roomStyle(inside.plot.breed)]; if (!R || !R.pop) return false;
  const low = R.perches[0], high = R.perches[1], mid = (low.x0 + low.x1) / 2, gap = 0.29;
  const taken = (x, y) => inside.birds.some(o => { const q = o.arrive ? o.arrive.to : o.root.position; return Math.abs(q.x - x) < 0.14 && Math.abs(q.y - y) < 0.06; });      // (one still on her way: where she's going)
  let to;
  if (b.kind === 'chick') { const n = inside.birds.filter(o => o.kind === 'chick').length; to = [R.chicks[0] + ((n % 3) - 1) * 0.12, R.chicks[1] + 0.02, R.chicks[2] + (n % 2) * 0.05]; }
  else {
    const spots = [...[0, -1, 1].map(k => [mid + k * gap, low.top, low.z]), ...[0.5, -0.5, 1.5, -1.5].map(k => [Math.max(high.x0, Math.min(high.x1, mid + k * gap)), high.top, high.z])];
    to = spots.find(c => !taken(c[0], c[1])) || [-0.24 + (inside.birds.length % 3) * 0.27, 0.03, 0.08 + Math.floor(inside.birds.length / 3) * 0.06];
  }
  inside.saved.push({ b, parent: b.root.parent, pos: b.root.position.clone(), rot: b.root.rotation.y });
  inside.group.add(b.root); b.root.position.set(R.pop[0] + 0.1, 0.02, R.pop[2] - 0.04); b.root.rotation.y = -Math.PI / 2;
  b.root.visible = true; b.rig.indoor(null); b.rig.sleepy(false); b.woken = 99;
  const A = b.A; A.walk = 0; A.peck = 0; A.flap = 0; A.crow = 0; A.kick = 0; A.ruffle = 0; A.turn = 0; A.sing = 0; A.cluck = 0; A.kawk = 0;
  A.proud = 0; A.duck = 0; A.stretch = 0; A.hopT = -1; A.sit = 0; A.brood = 0; A.sleep = 0; A.lookYaw = 0; A.lookTilt = 0;
  b.arrive = { phase: 'walk', t: 0, to: new THREE.Vector3(...to) };
  inside.birds.push(b);
  insideEls.title.textContent = vt(inside.birds.length === 1 ? 'inside1' : 'insiden', { coop: GAME_MODE && inside.plot.gc ? game.coopName(inside.plot.gc) : STYLE_NAMES[inside.plot.breed], n: inside.birds.length });
  wake(4000);
  return true;
}
function arriveStep(b, dt) {
  const M = b.arrive, A = b.A, p = b.root.position, up = M.to.y > 0.1;
  M.t += dt;
  if (M.phase === 'walk') {                              // across the straw to just in front of her spot
    const gx = M.to.x, gz = M.to.z + (up ? 0.13 : 0), dx = gx - p.x, dz = gz - p.z, L = Math.hypot(dx, dz);
    if (L > 0.012 && M.t < 12) {
      const want = Math.atan2(dx, dz); let d = want - b.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      b.root.rotation.y += d * Math.min(1, dt * 6);
      const k = Math.min(L, dt * 0.3) / L; p.x += dx * k; p.z += dz * k; p.y = 0.02;
      A.walk += (1 - A.walk) * Math.min(1, dt * 10); A.phase = (A.phase || 0) + dt * (b.stepRate || 7); A.vpr = 0.3 / (b.stepRate || 7);      // (her strides as long as she goes)
    } else { M.phase = up ? 'hop' : 'settle'; M.t = 0; M.from = p.clone(); }
  } else if (M.phase === 'hop') {                        // a flap and a hop up onto the perch
    const k = Math.min(1, M.t / 0.55);
    A.walk *= 0.8; A.flap = Math.sin(k * Math.PI);
    p.x = M.from.x + (M.to.x - M.from.x) * k; p.z = M.from.z + (M.to.z - M.from.z) * k; p.y = M.from.y + (M.to.y - M.from.y) * k + Math.sin(k * Math.PI) * 0.12;
    if (k >= 1) { M.phase = 'settle'; M.t = 0; A.flap = 0; }
  } else {                                               // turned to the room, sits down, a ruffle, then dozes off
    let d = -b.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); b.root.rotation.y += d * Math.min(1, dt * 4);
    A.walk *= 0.8; A.sit += (1 - A.sit) * Math.min(1, dt * 3); A.brood = A.sit;
    if (M.t > 1.3) { b.arrive = null; b.woken = 0.8; A.sit = 1; A.brood = 1; b.root.rotation.y = 0; }
  }
}
function closeInside(note) {
  if (!inside.open || inside.busy) return;
  inside.busy = true; insideEls.fade.classList.add('on'); tag.classList.remove('on'); tagBird = null; fieldTag = 0;
  setTimeout(() => {
    for (const s of inside.saved) {
      s.parent.add(s.b.root); s.b.root.position.copy(s.pos); s.b.root.rotation.y = s.rot;
      s.b.root.visible = !s.b.asleep; s.b.A.sleep = 0; s.b.rig.sleepy(false); s.b.arrive = null;
    }
    for (const f of inside.fx) f.sprite.removeFromParent();
    inside.fx = []; inside.birds = []; inside.saved = [];
    inside.group.clear(); inside.eggs = null;
    showEggs(inside.plot);
    inside.open = false; inside.busy = false; inside.plot = null;
    insideEls.top.hidden = true; insideEls.back.hidden = true; document.body.classList.remove('inside');
    applyGrass(); placeCamera(); applyDaylight(clockHour());
    insideEls.fade.classList.remove('on'); wake(800);
    if (note) hint(note);
  }, 300);
}
function insideFx(tex, at, life, size, rise, drift) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.position.copy(at); sp.scale.setScalar(0.001); sp.renderOrder = 3; inside.scene.add(sp);
  inside.fx.push({ sprite: sp, t: 0, life, size, rise, drift });
}
function updateInside(dt) {
  // morning: out they go once the door is open (shut, a hint to open it, once)
  if (inside.birds.length && inside.birds.every(b => !b.nightNow())) {
    if (doorOpen(inside.plot)) { closeInside(vt('inside_up')); return; }
    if (!inside.morning) { inside.morning = true; hint(vt('inside_morning')); }
  }
  placeInsideDoor(inside.plot, inside.rooms[roomStyle(inside.plot.breed)]);
  const v = new THREE.Vector3();
  for (const b of inside.birds) {
    const A = b.A, awake = b.woken > 0;
    if (b.arrive) { A.t += dt; A.dt = dt; arriveStep(b, dt); b.rig.pose(A); continue; }      // (coming in for the night as you watch)
    b.woken -= dt;
    A.t += dt; A.dt = dt;
    A.sleep += ((awake ? 0 : 1) - A.sleep) * Math.min(1, dt * (awake ? 5 : 1.2));
    A.brood += ((awake ? 0.3 : 1) - A.brood) * Math.min(1, dt * 3);
    A.ruffle = awake && b.woken > 1.6 ? 0.35 * Math.sin((2.2 - b.woken) / 0.6 * Math.PI) : 0;
    A.lookYaw = awake ? 0.25 * Math.sin(A.t * 1.3) : 0;
    if (awake ? A.sleep < 0.6 : A.sleep > 0.75) b.rig.sleepy(!awake);           // eyes open as she wakes, shut as she dozes off
    b.rig.pose(A);
  }
  // now and then a "z" floats up from a sleeper
  inside.zIn -= dt;
  if (inside.zIn <= 0 && inside.birds.length) {
    inside.zIn = 0.7 + Math.random() * 0.9;
    const sleepers = inside.birds.filter(b => b.woken <= 0);
    if (sleepers.length) {
      const b = sleepers[Math.floor(Math.random() * sleepers.length)];
      b.root.getWorldPosition(v); v.y += b.rig.scale * (b.kind === 'chick' ? 0.7 : 0.62); v.x += 0.04;
      insideFx(inside.zTex, v, 2.4, b.kind === 'chick' ? 0.06 : 0.085, 0.16, 0.08);
    }
  }
  for (let i = inside.fx.length - 1; i >= 0; i--) {
    const f = inside.fx[i]; f.t += dt;
    const u = f.t / f.life;
    if (u >= 1) { f.sprite.removeFromParent(); inside.fx.splice(i, 1); continue; }
    f.sprite.position.y += f.rise * dt / f.life * 1.6; f.sprite.position.x += Math.sin(f.t * 2.2) * f.drift * dt;
    f.sprite.scale.setScalar(f.size * Math.min(1, u * 5) * (1 + 0.4 * u));
    f.sprite.material.opacity = Math.min(1, (1 - u) * 2.5, (0.97 - f.sprite.position.y) / 0.12);       // gone before the ceiling
  }
}
function placeInsideDoor(plot, R) {           // inside, the pop door's panel slides up in its guides to open
  if (!inside.popDoor || !R.pop) return;
  inside.popDoor.position.set(R.pop[0], R.pop[1] + doorEase(plot.door ? plot.door.s : 1) * (R.pop_h + 0.02), R.pop[2]);
}
function insideTap(x, y) {
  ndc.set(x / canvas.clientWidth * 2 - 1, -(y / canvas.clientHeight) * 2 + 1);
  ray.setFromCamera(ndc, inside.camera);
  let best = null, bestD = Infinity;
  const s = new THREE.Sphere(), w = new THREE.Vector3();
  for (const b of inside.birds) {
    b.root.getWorldPosition(w); s.center.set(w.x, w.y + b.hitY * 0.8, w.z); s.radius = b.hitR;
    const hit = ray.ray.intersectSphere(s, new THREE.Vector3());
    if (hit) { const d = hit.distanceTo(ray.ray.origin); if (d < bestD) { bestD = d; best = b; } }
  }
  if (best) {                                             // a sleepy cuddle: she wakes, shakes her feathers, hearts, dozes off again
    best.woken = 2.2;
    const v = best.root.getWorldPosition(new THREE.Vector3()); v.y += best.rig.scale * 0.7;
    for (let k = 0; k < 4; k++) setTimeout(() => inside.open && insideFx(inside.heartTex, v.clone().add(new THREE.Vector3((k - 1.5) * 0.05, 0, 0)), 1.6, 0.09, 0.28, 0.05), k * 180);
    tagBird = best; tagLeft = 2.6; tag.textContent = best.label + ' · ' + vt('sleepy'); tag.classList.add('on');
    return;
  }
  // the nest boxes: collect the eggs
  const R = inside.rooms[roomStyle(inside.plot.breed)], hitP = new THREE.Vector3(), box = new THREE.Box3();
  if (R.pop) {                                            // the pop door: shut it (everyone's in) or open it
    box.min.set(R.pop[0] - 0.1, R.pop[1] - 0.02, R.pop[2] - 0.2); box.max.set(R.pop[0] + 0.12, R.pop[1] + 2 * R.pop_h + 0.06, R.pop[2] + 0.2);      // the opening, and the door raised over it
    if (ray.ray.intersectBox(box, hitP)) { doorTap(inside.plot, new THREE.Vector3(R.pop[0] + 0.1, R.pop[1] + R.pop_h + 0.12, R.pop[2])); return; }
  }
  for (const nb of R.nests) {
    box.min.set(nb[0] - 0.12, nb[1] - 0.1, nb[2] - 0.2); box.max.set(nb[0] + 0.12, nb[1] + 0.22, nb[2] + 0.16);
    if (!ray.ray.intersectBox(box, hitP)) continue;
    const n = inside.plot.nest;
    if (GAME_MODE && inside.plot.gc) {
      const r = game.collect(inside.plot.gc.id);
      tag.textContent = r ? game.soldText(r) : game.t('no_eggs');
      if (r) { gameUI.refresh(); gameUI.bumpCoins(); eggNews(r); jobsDone(r.done); }
    } else tag.textContent = n.count ? (n.count === 1 ? vt('eggs1') : vt('eggsn', { n: n.count })) : vt('no_eggs_here');
    n.count = 0; if (inside.eggs) inside.eggs.count = 0;
    tagBird = null; tagSpot.set(nb[0], nb[1] + 0.3, nb[2]); tag.classList.add('on'); fieldTag = 2.4;
    return;
  }
}

// ------------------------------------------------------------------ the loop: 30 frames a second when idle, 60 while touched
// ------------------------------------------------------------------ the morning replay of last night's fox visit (replay.js)
// Audrey (23 Oct): an old silent film, from a "Last night" button in the morning. In the game it shows the morning after a
// night with a visit; this test page offers one every morning (6:00-12:00) until it's been watched that day: last night's
// visit if this page saw one, otherwise the one Rusty would have made (a coop left open if there is one, as he picks).
// ?replay shows the button at any hour (?replay=N: coop N; &shut: its door was shut). The cast (Rusty, the geese, Biscuit)
// is the farm's own kind, built the first time; ?nodog, ?nogeese or ?noguard leave them out as on the farm.
let replay = null, replayCast = null, beastJoints = null, FOX_OBSTACLES = [], GEESE_OPTS = null, lastNight = null, replaySaved = null;
const replayBtn = document.getElementById('replaybtn');
const REPLAY_KEY = 'ff3d.replaySeen';               // the day it was last watched, "YYYY-MM-DD" (checked when read)
function dayKey(d = new Date()) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
let seenCheck = { at: -1e9, v: false };
function replaySeenToday() {                       // (read again every few seconds at most)
  const now = performance.now(); if (now - seenCheck.at < 5000) return seenCheck.v;
  seenCheck = { at: now, v: readSeen() }; return seenCheck.v;
}
function readSeen() { try { const v = localStorage.getItem(REPLAY_KEY); return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && v === dayKey(); } catch (e) { return false; } }
function heroHen(p) {                              // the hen who sees him off: the Brave if the coop has her, else the Rebel, else the first
  const hens = p.birds.filter(b => b.kind === 'hen');
  const h = hens.find(b => b.pers === 'brave') || hens.find(b => b.pers === 'rebel') || hens[0] || p.birds[0];
  return h ? h.name : '';
}
function replayRecord() {
  if (GAME_MODE) return foxRec();
  const coops = plots.filter(p => p.kind === 'coop' && p.birds.length), want = params.get('replay');
  const forced = want && /^\d{1,2}$/.test(want) ? coops.find(p => p.index === +want) : null;
  if (lastNight && !forced) return lastNight;
  if (!coops.length) return null;
  const d = new Date(), r = rng(d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate());
  let p = forced;
  if (!p) {                                         // as Rusty picks: a coop left open first, the nearer the den the likelier
    const open = coops.filter(doorOpen), pool = open.length ? open : coops;
    const w = pool.map(c => 1 / Math.max(3, Math.hypot(c.centre.x - FOX_DEN[0], c.centre.z - FOX_DEN[1])) ** 2);
    let x = r() * w.reduce((a, b) => a + b, 0); p = pool[pool.length - 1];
    for (let i = 0; i < pool.length; i++) { x -= w[i]; if (x <= 0) { p = pool[i]; break; } }
  }
  return { coop: p.index, open: params.has('shut') ? false : doorOpen(p), hour: (23.1 + r() * 3.2) % 24, hen: heroHen(p) };
}
function buildReplayCast(rec) {
  const has = k => GAME_MODE ? !!(rec && (rec.by === 'team' || rec.by === (k === 'nogeese' ? 'geese' : 'dog'))) : !params.has('noguard') && !params.has(k);
  const fam = new FoxFamily(scene, { den: FOX_DEN, field: FOX_FIELD, joints: beastJoints, obstacles: FOX_OBSTACLES, only: 'dad', firstIn: 1e9 }, rng(71));
  const fh = V.props.find(p => p.model === 'farmhouse'), house = fh ? [fh.pos[0], fh.pos[2]] : [V.house[0], V.house[2]];
  const visit = new NightVisit({
    scene, fam, nav: navWild(), fences: meadowFences, alarm: () => replayCast ? guardAlarm(replayCast.geese, replayCast.dog) : null,
    coops: () => plots.filter(p => p.kind === 'coop'), doorOpen, nestOf, D2, house,
    grade: nightGrade, text: VISIT_TEXT, lang: LANG, r: rng(43), penObstacles: PEN.obstacles, penOf, groundY,
    toCamera: (x, z) => Math.atan2(camera.position.x - x, camera.position.z - z),
    firstIn: Infinity, again: () => Infinity,
    say(text, at, secs) { tag.textContent = text; tagBird = null; tagSpot.copy(at); tag.classList.add('on'); fieldTag = secs; },
    hint: () => {},                                 // (the film has its own cards)
    eggsAt: p => replay && replay.rec && replay.rec.eggs > 0 && p.index === replay.rec.coop ? replay.rec.eggs : 0, eggColour: p => eggColourOf(p.breed),
  });
  visit.dogName = () => dogName;
  const c = { fam, visit, geese: null, dog: null };
  if (geeseFlock && GEESE_OPTS && has('nogeese')) c.geese = new GeeseFlock(scene, Object.assign({}, GEESE_OPTS, { watch: () => visit, dog: () => c.dog ? c.dog.dog : null, wakeOn: () => replay.alarm }), rng(58));
  if (farmDog && has('nodog')) {
    c.dog = new FarmDog(scene, { joints: beastJoints, name: dogName, kennel: KENNEL_AT, nav: navGrid(), groundY, spots: farmSpots, geese: () => c.geese,
      foxes: () => fam, toCamera: (x, z) => Math.atan2(camera.position.x - x, camera.position.z - z), visit: () => visit, den: FOX_DEN, wakeOn: () => replay.dogAlarm }, rng(62));
  }
  for (const g of [fam.group, c.geese && c.geese.group, c.dog && c.dog.group]) if (g) { g.traverse(o => { if (o.material) for (const m of [].concat(o.material)) nightGrade(m); }); g.visible = false; }
  c.key = castKey(rec);
  return c;
}
// (the game: a cast for who chased him that night; made again when that changes)
const castKey = rec => GAME_MODE && rec ? String(rec.by) : '';
function castFor(rec) {
  if (replayCast && replayCast.key !== castKey(rec)) {
    for (const g of [replayCast.fam.group, replayCast.geese && replayCast.geese.group, replayCast.dog && replayCast.dog.group]) if (g) g.removeFromParent();
    replayCast = null;
  }
  return (replayCast = replayCast || buildReplayCast(rec));
}
// the farm's own hidden and paused for the film (the night's light, the visited coop's door as it was), or all put back
function replayLive(on, rec) {
  const castGroups = c => [c.fam.group, c.geese && c.geese.group, c.dog && c.dog.group].filter(Boolean);
  if (on) {
    replaySaved = { target: view.target.clone(), size: view.size, az: view.az, el: view.el, override: DAY.override, birds: [], doors: [] };
    setViewAz(VIEW_AZ0, VIEW_EL0); viewTurn = null;                     // (the film: from the usual view; the player's own turn and tilt back after)
    for (const p of plots) for (const b of p.birds) { replaySaved.birds.push([b, b.root.visible]); b.root.visible = false; placeBlob(b); }
    for (const p of plots) if (p.door) replaySaved.doors.push([p, p.door.s, p.door.goal, p.door.shut]);
    const t = plots.find(p => p.index === rec.coop);
    if (t && t.door) { t.door.s = t.door.goal = rec.open ? 1 : 0; t.door.shut = !rec.open; }
    replaySaved.groups = [foxes, geeseFlock, farmDog, frogPond, duckFlock, farmLife].filter(x => x && x.group).map(x => [x.group, x.group.visible]);
    for (const [g] of replaySaved.groups) g.visible = false;
    for (const g of castGroups(replayCast)) g.visible = true;
    if (nightVisit) nightVisit.fx.list.forEach(s => { s.sp.visible = false; });
    for (const n of NOTES) { n.life = 0; n.sprite.visible = false; }                 // (a song's notes from this morning)
    tag.classList.remove('on'); hintEl.classList.remove('on'); dogBtnLeft = 0; if (dogEls.btn) dogEls.btn.hidden = true; closeDogName();
    document.body.classList.add('replaying'); replayBtn.hidden = true;
    DAY.override = rec.hour; DAY.shadowAt = 0; applyDaylight(clockHour());
  } else {
    const S = replaySaved; if (!S) return;
    for (const [b, vis] of S.birds) { b.root.visible = vis; placeBlob(b); }
    for (const [p, s, goal, shut] of S.doors) { p.door.s = s; p.door.goal = goal; p.door.shut = shut; }
    for (const [g, vis] of S.groups) g.visible = vis;
    for (const g of castGroups(replayCast)) g.visible = false;
    tag.classList.remove('on');
    document.body.classList.remove('replaying');
    if (S.override === undefined) delete DAY.override; else DAY.override = S.override;
    DAY.shadowAt = 0; applyDaylight(clockHour()); tickDoors(0);
    view.target.copy(S.target); view.size = S.size; clampView(); applyGrass(); setViewAz(S.az ?? VIEW_AZ0, S.el ?? VIEW_EL0); furDetail();
    replaySaved = null; lastSim = 0; wake(800);
  }
}
function setupReplay() {
  if (params.get('lineup') || !foxes || !nightVisit) return;
  const el = id => document.getElementById(id);
  replay = new Replay({
    cast: rec => castFor(rec),
    live: replayLive,
    look: (x, z, size) => { view.target.set(x, 0, z); view.size = size; clampView(); applyGrass(); placeCamera(); furDetail(); },
    lang: LANG, dogName: () => dogName,
    els: { film: el('film'), grain: el('film-grain'), flick: el('film-flick'), scratches: [el('film-s1'), el('film-s2')], iris: el('film-iris'),
      card: el('film-card'), title: el('film-title'), sub: el('film-sub'), skip: el('film-skip'), canvas },
  });
  replay.onClose = () => { if (GAME_MODE) { game.foxWatched(); return; } try { localStorage.setItem(REPLAY_KEY, dayKey()); } catch (e) {} replayDone = true; seenCheck.at = -1e9; };
  if (replayBtn) { replayBtn.textContent = '🎞 ' + tr(LANG, 'replay.btn'); replayBtn.addEventListener('click', () => startReplay()); }
}
let replayDone = false;
function startReplay() {
  if (!replay || replay.on || inside.open) return false;
  const rec = replayRecord(); if (!rec) return false;
  return replay.start(rec);
}
// the button: in the morning until it's been watched (?replay: at any hour, once), not while inside a coop or while another
// button has the spot
const REPLAY_SHOWN = { key: null, at: 0 };
function tickReplayBtn() {
  if (!replay || !replayBtn) return;
  // (12 Nov 2026, Audrey: "I said skip last night but the button stays. Maybe it can go on the side and disappear after a
  // certain time": in the game it's a small button at the side now, there for a minute and a half from when it first
  // shows; then it goes and that night's film is put away)
  if (GAME_MODE && game.data && game.foxFilmable() && !replay.on) {
    const k = (game.foxLast() || {}).key;
    if (REPLAY_SHOWN.key !== k) { REPLAY_SHOWN.key = k; REPLAY_SHOWN.at = 0; }
    if (!replayBtn.hidden && !REPLAY_SHOWN.at) REPLAY_SHOWN.at = performance.now();
    if (REPLAY_SHOWN.at && performance.now() - REPLAY_SHOWN.at > 90e3) { game.foxWatched(); replayBtn.hidden = true; return; }
  }
  if (GAME_MODE && game.data) {      // ("If the fox was successful the last night message cta should say it or show something bad happened")
    const l = game.foxLast(), bad = !!(l && l.open && !l.by && l.eggs > 0), txt = bad ? '🦊 ' + game.t(l.eggs === 1 ? 'replay_bad1' : 'replay_bad', { n: l.eggs }) : '🎞 ' + tr(LANG, 'replay.btn');
    if (replayBtn.textContent !== txt) { replayBtn.textContent = txt; replayBtn.classList.toggle('bad', bad); }
  }
  const h = clockHour(), want = !replay.on && !inside.open && (GAME_MODE ? !!game.data && game.foxFilmable() && !gameUI.isOpen && !MOVE.plot && !DMOVE.id && !SHOWDAY : !replayDone && (params.has('replay') || (h >= 6 && h < 12 && !replaySeenToday())))
    && (!farmerBtn || farmerBtn.hidden) && (!dogEls.btn || dogEls.btn.hidden) && dogEls.form && dogEls.form.hidden;
  if (replayBtn.hidden === want) {
    replayBtn.hidden = !want;
    if (want && document.fonts && document.fonts.load) for (const f of ['italic 27px Fell', '44px Fell']) document.fonts.load(f).catch(() => {});      // (the cards' type, ready)
  }
}
function replayFrame(now) {
  if (now - lastFrame < 1000 / 16 - 2) return;            // a silent film: 16 pictures a second (and the quality left alone)
  const dt = Math.min(0.1, (now - (lastSim || now)) / 1000); lastSim = now; lastFrame = now;
  replay.update(dt); tickDoors(dt, now); placeTag(dt);
  WIND.time.value = now / 1000; WATER_T.value = (now / 1000) % 3600;
  if (now - (DAY.lastSet || 0) > 250) { DAY.lastSet = now; applyDaylight(clockHour()); }
  drawFarmerShadows(renderer); renderFarm();
  wake(300);
}

// the browser's bars the colour of the farm next to them (Audrey, 28 Oct: "no more green bar"): Safari and Chrome paint
// their bars in the page's theme colour (it was the welcome's dark green all the time). Every second and a half, just
// drawn, a few points along the picture's top edge: the theme colour and the page's own colour (so turning the farm,
// night falling, inside a coop, the bars follow). Not while the welcome's picture is up.
const barTint = { at: 0, top: '', bottom: '', px: new Uint8Array(4), meta: document.querySelector('meta[name="theme-color"]') };
function tintBars(now) {
  barTint.at = now;
  if (document.documentElement.classList.contains('gwelcoming')) {          // (the welcome's own colours back)
    if (barTint.top) { barTint.top = barTint.bottom = ''; if (barTint.meta) barTint.meta.setAttribute('content', document.documentElement.classList.contains('gtall') ? '#5d8fb6' : '#557230'); document.documentElement.style.backgroundColor = ''; document.body.style.backgroundColor = ''; }
    return;
  }
  const gl = renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, P = barTint.px;
  const avg = y => { let r = 0, g = 0, b = 0; for (const fx of [0.12, 0.5, 0.88]) { gl.readPixels(Math.floor(W * fx), y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, P); r += P[0]; g += P[1]; b += P[2]; }
    const h = v => Math.round(v / 3).toString(16).padStart(2, '0'); return '#' + h(r) + h(g) + h(b); };
  const top = avg(Math.max(0, H - 2));
  if (top !== barTint.top && barTint.meta) { barTint.top = top; barTint.meta.setAttribute('content', top); }
  if (top !== barTint.bottom) { barTint.bottom = top; document.documentElement.style.backgroundColor = top; document.body.style.backgroundColor = top; }      // (the page's colour the top's too: an iPhone's Home Screen app paints the strip under the clock in it)
}
let awakeUntil = 0, lastFrame = 0, lastSim = 0, frozen = false, paused = false;
function wake(ms) { awakeUntil = Math.max(awakeUntil, performance.now() + ms); }
const meter = { frames: 0, late: 0, since: 0, fps: 0, slow: 0 };
const readout = document.getElementById('readout');
let details = params.has('details');
if (params.has('fps') || details) document.body.classList.add('showfps');      // (?fps: the smoothness readout in the game too, to check it on a phone)
readout.addEventListener('click', () => { details = !details; showReadout(); });

// the farm drawn: straight onto the screen, or (a look with ink lines, ?look=toon or paint: the art style mocks) into a
// picture first, then onto the screen with a soft line wherever something stands out against what's behind it (where the
// depth bends sharply: flat ground and walls give none however they slope)
let INK = null;
function renderFarm(sc = scene, cam = camera) {
  if (!LOOK_POST) { renderer.render(sc, cam); return; }
  const sz = renderer.getDrawingBufferSize(new THREE.Vector2());
  if (!INK) {
    const rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { samples: QUALITY[q].aa ? 4 : 0, type: THREE.UnsignedByteType, colorSpace: THREE.SRGBColorSpace, depthTexture: new THREE.DepthTexture(sz.x, sz.y) });      // (8-bit sRGB: half a half-float picture's memory, as smooth to the eye)
    const mat = new THREE.ShaderMaterial({
      uniforms: { tColor: { value: rt.texture }, tDepth: { value: rt.depthTexture }, k: { value: 1 }, span: { value: 300 }, ink: { value: new THREE.Vector3(...(LOOK.ink || [0, 0.02, 0])) },
        inkC: { value: new THREE.Vector3(...(LOOK.inkC || [0.42, 0.34, 0.3])) }, glow: { value: new THREE.Vector3(...(LOOK.glow || [1, 0, 1])) }, vig: { value: LOOK.vig || 0 } },
      vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      // (each dot and its neighbours k whole dots away, read exactly: 8 Nov 2026, Audrey's iPhone showed lines across the
      // whole screen. Read 1.5 dots away, each sample fell on the border between two dots, which her phone's chip rounded
      // one way on some rows and the other way on the next, so flat ground looked bent every few rows)
      fragmentShader: `uniform sampler2D tColor; uniform sampler2D tDepth; uniform int k; uniform float span; uniform vec3 ink; uniform vec3 inkC; uniform vec3 glow; uniform float vig; varying vec2 vUv;
float D(ivec2 o) { return texelFetch(tDepth, clamp(ivec2(gl_FragCoord.xy) + o, ivec2(0), textureSize(tDepth, 0) - 1), 0).r * span; }
void main() {
  vec4 c = texelFetch(tColor, ivec2(gl_FragCoord.xy), 0);
  float d = D(ivec2(0)), l = D(ivec2(-k, 0)), r = D(ivec2(k, 0)), u = D(ivec2(0, k)), w = D(ivec2(0, -k));
  float lap = abs(l + r + u + w - 4.0 * d), jump = max(max(abs(l - d), abs(r - d)), max(abs(u - d), abs(w - d)));
  float e = smoothstep(ink.y, ink.y * 2.5, lap) * smoothstep(0.02, 0.06, jump) * (d < span * 0.999 ? 1.0 : 0.0);
  // (a look's glow: what's brighter than glow.x in a ring of dots glow.z away, and half that, added back softly)
  if (glow.y > 0.0) {
    ivec2 p = ivec2(gl_FragCoord.xy), hi = textureSize(tColor, 0) - 1; vec3 g = vec3(0.0);
    for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854 + 0.39; vec2 o = vec2(cos(a), sin(a)) * glow.z;
      g += max(texelFetch(tColor, clamp(p + ivec2(o), ivec2(0), hi), 0).rgb - glow.x, 0.0) + max(texelFetch(tColor, clamp(p + ivec2(o * 0.5), ivec2(0), hi), 0).rgb - glow.x, 0.0); }
    c.rgb += g * (glow.y / 16.0);
  }
  c.rgb = mix(c.rgb, c.rgb * inkC, e * ink.x);
  vec2 vq = vUv - 0.5; c.rgb *= 1.0 - vig * dot(vq, vq) * 1.6;      // (the corners a touch darker)
  gl_FragColor = vec4(c.rgb, 1.0);
  #include <colorspace_fragment>
}`, depthTest: false, depthWrite: false });
    const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)), mat);
    quad.frustumCulled = false;
    INK = { rt, mat, scene: new THREE.Scene().add(quad), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
  }
  if (INK.rt.width !== sz.x || INK.rt.height !== sz.y) INK.rt.setSize(sz.x, sz.y);
  INK.mat.uniforms.k.value = Math.max(1, Math.round(LOOK.inkW || 1)); INK.mat.uniforms.span.value = cam.far - cam.near;
  INK.mat.uniforms.ink.value.x = cam.isOrthographicCamera && LOOK.ink ? LOOK.ink[0] : 0;      // (the lines read the farm's even depth: none inside a coop, seen in perspective; still smoothed)
  renderer.setRenderTarget(INK.rt); renderer.render(sc, cam); renderer.setRenderTarget(null);
  renderer.render(INK.scene, INK.cam);
}
// the farmer's words: a bubble of the page's own over his hat, the same size and sharp at any zoom (9 Nov 2026, Audrey:
// "The text bubble when the farmer fishes is blurry": it was a little picture in the farm, tiny from far off and drawn
// through the look's soft finish)
const FSAY = { el: null, text: '' };
function tickFarmerSay() {
  const L = farmLife; if (!L || !L.o.ownBubble) return;
  const on = L.bubbleT > 0 && L.group.visible && !inside.open && !(replay && replay.on);
  if (!on) { if (FSAY.el && !FSAY.el.hidden) FSAY.el.hidden = true; return; }
  if (!FSAY.el) { FSAY.el = document.createElement('div'); FSAY.el.className = 'fsay'; FSAY.el.hidden = true; document.body.append(FSAY.el); }
  if (FSAY.text !== L.bubbleText) { FSAY.text = L.bubbleText; FSAY.el.textContent = L.bubbleText; }
  const v = new THREE.Vector3(L.pos.x, L.pos.y + 1.72, L.pos.z).project(camera), x = (v.x + 1) / 2 * canvas.clientWidth, y = (1 - v.y) / 2 * canvas.clientHeight;
  FSAY.el.hidden = false; FSAY.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`; FSAY.el.style.opacity = Math.min(1, L.bubbleT * 3).toFixed(2);
}
// (the screen's size changed outside a frame: the farm drawn at once, never a blank screen till the next frame)
function drawNow() { if (!redrawNow || paused || !INK_READY()) return; redrawNow = false; try { if (inside.open) renderFarm(inside.scene, inside.camera); else renderFarm(); } catch (e) { /* (not loaded yet) */ } }
function INK_READY() { return typeof scene !== 'undefined' && typeof camera !== 'undefined' && document.getElementById('loading') === null; }
function frame(now) {
  requestAnimationFrame(frame);
  if (paused) return;
  if (replay && replay.on) { replayFrame(now); return; }
  const busy = now < awakeUntil || pointers.size > 0;
  if (!busy && now - lastFrame < 1000 / 30 - 3) return;              // idle: every other screen refresh is enough
  const dt = Math.min(0.1, (now - (lastSim || now)) / 1000); lastSim = now;
  if (wantQ !== null) { const n = wantQ; wantQ = null; setQuality(n); }
  if (!frozen) { for (const p of livePlots()) { if (p === inside.plot) continue; for (const b of p.birds) b.update(dt); if (p.kind === 'coop') separate(p.birds, dt); for (const b of p.birds) placeBlob(b); } tickNotes(dt); tickPenFx(dt); tickDoors(dt, now); tickFoxes(dt); if (foxGroups().length) wake(100); }
  if (poster) { tickPoster(dt); wake(100); }
  if (intro) { intro.update(dt); wake(100); }
  findFarmerBtn(); tickFocus(dt); tickViewTurn(dt); placeTag(dt); tickDogBtn(dt); tickHenBtns(dt); tickReplayBtn(); tickHint(dt); tickFarmerSay();
  if (GAME_MODE) { gameTick(); tickBusy(); tickChicks(dt); tickLand(dt); tickMove(dt); tickClearing(dt); tickUpgrade(dt); tickHunt(dt); tickStray(dt); tickRain(dt); tickSnow(dt); tickVisit(dt); placeBubbles(); tickTurnTip(now); }
  if (!frozen) { WIND.time.value = now / 1000; WATER_T.value = (now / 1000) % 3600; }
  if (now - (DAY.lastSet || 0) > 250) { DAY.lastSet = now; applyDaylight(GROOM_LIVE.on ? 12.5 : clockHour()); }      // the light follows the clock (held at midday while a bird is groomed: groomLive)
  if (GROOM_LIVE.on) { /* (the grooming game over the farm: her drawn live, the farm not) */ }
  else if (inside.open) { updateInside(dt); renderFarm(inside.scene, inside.camera); }
  else { drawFarmerShadows(renderer); renderFarm(); }
  redrawNow = false;
  if (GAME_MODE && now - barTint.at > 1500) tintBars(now);
  const gap = now - lastFrame;
  // a frame counts as late below 25 a second (it used to be below 37 while touched, which lowered the quality on phones
  // that were still smooth)
  if (lastFrame && gap < 1000 && gap > 40) meter.late++;
  lastFrame = now;
  meter.frames++;
  if (!meter.since) meter.since = now;
  if (now - meter.since >= 2000) {
    meter.fps = meter.frames * 1000 / (now - meter.since);
    meter.slow = meter.late > meter.frames * 0.4 ? meter.slow + 1 : 0;      // two slow stretches in a row: step down
    // (13 Nov 2026, Audrey: "Things are more blurry than normal, what's happening ?": since the farm's sounds load in the
    // app (12 Nov), the phone is busy for a few seconds unpacking forty recordings and the music: those slow frames lowered
    // the sharpness, and it only came back by zooming well in. Now a stretch while sounds are being unpacked doesn't count,
    // and the sharpness comes back by itself after a smooth while (12 s, then twice as long each time it had to drop again))
    if (sound && sound.decoding && sound.decoding()) meter.slow = 0;
    if (meter.slow) meter.good = 0; else if (meter.frames >= 20 && meter.late <= meter.frames * 0.15) meter.good = (meter.good || 0) + 1;      // (a smooth stretch; one with hardly a frame drawn, the farm at rest, neither counts nor resets)
    meter.frames = 0; meter.late = 0; meter.since = now;
    if (meter.slow >= 2 && q < QUALITY.length - 1 && !params.has('q')) { stepDown(); meter.slow = 0; meter.good = 0; }
    else if (q > START_Q && !params.has('q') && meter.good * 2000 >= 12000 * Math.pow(2, Math.min(4, upTries))) { upTries++; meter.good = 0; slowAt = Infinity; wantQ = q - 1; }
    // back up again once the view is clearly lighter than where it got slow (zoomed in), a few times at most
    else if (q > START_Q && !meter.slow && view.size < slowAt * 0.7 && stepUps < 4 && !params.has('q')) stepUp();
    showReadout();
  }
}

// a slow stretch steps the quality down (fewer shadows, less grass and fur; the sharpness itself never drops); it used to stay down for the
// rest of the visit, so one heavy zoomed-out look left everything blurry afterwards
const START_Q = q;
let slowAt = Infinity, stepUps = 0, upTries = 0;
function setQuality(n) {
  q = n;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, QUALITY[q].dpr));
  applyGrass();
  aimShadows(true);
  resize();
}
// (a change of sharpness asked for at a frame's end is made at the start of the next, and drawn in that same frame: the
// picture's size changed after drawing left the screen black till the next frame was ready, a heavy one, the grass and
// the shadows made again. 9 Nov 2026, Audrey: "the screen sometimes turns black for half a second")
let wantQ = null;
function stepDown() { slowAt = view.size; wantQ = q + 1; }
function stepUp() { stepUps++; slowAt = q - 1 > START_Q ? slowAt * 0.7 : Infinity; wantQ = q - 1; }

function showReadout() {
  const fps = Math.round(meter.fps);
  const word = fps >= 26 ? 'Smooth' : fps >= 18 ? 'A bit slow' : 'Slow';
  const info = renderer.info.render;
  readout.textContent = details
    ? `${fps} fps · quality ${q + 1} of ${QUALITY.length} · ${renderer.getPixelRatio().toFixed(2)}× · ${Math.round(info.triangles / 1000)}k triangles · ${info.calls} draws · version ${VERSION}`
    : `${word} · ${fps} fps`;
  readout.classList.toggle('slow', fps < 18);
}

document.addEventListener('visibilitychange', () => {
  lastSim = 0; meter.since = 0; meter.frames = 0;
  if (!GAME_MODE || !game || !game.data) return;
  if (document.hidden) hiddenAt = Date.now();               // (put away: the save keeps when it was last seen, to the minute)
  else if (hiddenAt && Date.now() - hiddenAt >= AWAY_MIN) { AWAY = { from: hiddenAt }; newsFrom = performance.now() + 1500; }      // (back after a while: the summary)
  if (!document.hidden && hiddenAt && Date.now() - hiddenAt >= 1800e3 && (!navigator.webdriver || params.has('moments'))) STRAY.roll = true;      // (back after half an hour or more: a farm moment, maybe)
});

window.__separate = (dt) => { for (const p of plots) if (p.birds.length) separate(p.birds, dt); };
window.__farm = {
  decorModel: id => decorModel(id),      // (decorpics.mjs: a decoration the test village hasn't, made for its picture)
  // (the card audit: the label's longest words, and the label placed as the game places it, over a spot on the screen)
  labelWords: () => { const lots = [{ name: 'Marguerite' }, { name: 'Clementine' }, { name: 'Bartholomew' }, { name: 'Wilhelmina' }];
    return [vt('door_notyet', { who: doorWho(lots) }), vt('door_notyet', { who: doorWho(lots.slice(0, 2)) }), vt('door_shut'), game.t('land_wild', { n: 30 }), game.t('laying', { name: 'Wilhelmina' }), game.t('no_eggs'),
      dogT('named', 'Bartholomew'), ...Object.keys(DECOR).map(k => tr(LANG, 'decor.' + k))]; },
  labelAt: (sx, sy) => moveTag({ x: sx * 2 - 1, y: 1 - sy * 2 }),
  // (and the other pop-ups: the first day's guide card with given words, and the words on the buttons over a tapped hen, the dog, for the farmer)
  guideSay: (text, n) => { const G = guideEls(); G.text.textContent = text; G.n.textContent = n || ''; G.card.querySelector('.gguide-show').textContent = game.t('guide_show'); G.card.querySelector('.gguide-skip').textContent = game.t('guide_skip'); G.card.hidden = false; return G.card; },
  guideOff: () => { if (GUIDE_UI.card) GUIDE_UI.card.hidden = true; },
  bottomWords: () => ({ cuddle: henT('cuddle'), fill: henT('fill').replace('{c}', '120'), dog: dogT('rename', 'Bartholomew'), farmer: nightVisit ? nightVisit.T('send') : '' }),
  accountSync: why => account && (why === 'save' ? account.upNow() : account.sync(why)),
  accountMark: () => account && (account.mark = account.snap()),
  basketCard: () => gameUI.basketCard({ take: takeBasket }),
  eggNews: r => eggNews(r),
      // (tests: what's said for a breed's first egg or a rare find)      // (tests: Mrs Potts' basket)      // (tests: the game as it comes back on screen, before its own save)
  notes: () => notes,                                       // (the store app's reminders: notetest.mjs)
  ads: () => ads && { on: ads.on, left: ads.left(), privacy: ads.privacy, busy: ads.busy },
  age: () => age && { band: age.band(), st: age.st, api: age.api },
  account: () => account && { on: account.on, user: account.user, status: account.status, savedAt: account.savedAt, st: account.st, info: account.info, nudge: account.nudgeDue() },
  get birds() { return plots[0] ? plots[0].birds : []; }, allBirds, plots, view, renderer, scene, camera, quality: () => q, meter,
  watched: () => WATCHED.last,
  sharp: (n) => { renderer.setPixelRatio(n); aimShadows(true); resize(); },      // (the store's pictures: the phone's full 3x, the game itself keeps to 2x)
  setQuality: (n) => { n = Math.max(0, Math.min(QUALITY.length - 1, n)); if (n > q) slowAt = view.size; wantQ = null; setQuality(n); },      // (tests; it used to wait on stepDown, which only asks for the next frame: it never returned)
  groom: { start: (id, bid) => groomFor(id, bid), now: () => GROOMING, portrait: (bid, url) => { const c = birdPortrait(typeof bid === 'object' ? bid : game.bird(bid)); return c ? (url ? { url: c.toDataURL('image/png'), head: c.head || null } : [c.width, c.height]) : null; } },      // (tests: the grooming game)
  viewAt: () => [+view.target.x.toFixed(2), +view.target.z.toFixed(2), +view.size.toFixed(2)],
  focus: (x, z, size) => focusOn(x, z, size),      // (tests: the view to a place)
  say: t => hint(t),      // (tests: words said as the game says them: hintcheck.mjs)
  xpFor: L => xpFor(L),                            // (tests: the XP a level needs)
  garden: { bedCard: i => gardenCard(i), bedTap: i => bedTap(i), tap: b => gardenTap(b), sow: (i, k) => sowBed(i, k), pick: i => pickBed(i), work: () => GARDEN_UI.work && GARDEN_UI.work.kind, open: () => openGarden(), move: () => startDecor('garden'),
    state: () => { const it = DEC.items.garden; return { at: it ? it.d.pos : null, deg: it ? it.d.deg : null, shown: GARDEN_UI.shown.slice(), loaded: !!parts.garden, bub: GARDEN_UI.bub && !GARDEN_UI.bub.hidden ? GARDEN_UI.bub.textContent : null, bubs: (GARDEN_UI.bubs || []).map(B => B.hidden ? null : B.textContent), owned: it ? owned(fieldAt(it.d.pos[0], it.d.pos[1])) : null,
      visible: it ? it.group.userData.beds.map(B => CROP_IDS.flatMap(k => [B.sign[k].visible ? 'sign_' + k : null, ...B.crop[k].map((g, j) => g.visible ? k + '_' + (j + 1) : null)]).filter(Boolean)) : null }; },
    spot: i => { const S = bedSpot(i); return S && S.at; }, mid: i => { const it = DEC.items.garden; if (!it) return null; const v = new THREE.Vector3(GARDEN_BEDX[i], 0.2, GARDEN_BEDZ[i]).applyMatrix4(it.d.m); return [v.x, v.y, v.z]; }, buyBed: () => buyBed(), foot: () => GARDEN_FOOT.slice(), frames: () => { const it = DEC.items.garden; return it ? it.group.userData.beds.map(B => B.frame ? B.frame.visible : true) : null; } },
  treat: { card: id => treatCard(id), give: (id, k) => giveTreat(id, k), corn: i => { const C = gamePlots()[i].corn; return C ? C.g.filter(q => !q.eaten).map(q => q.kind) : []; } },
  visitor: { start: () => visitStart(), state: () => { const f = VISIT.f, m = game.moment(), p = f ? f.pos : null; let sc = null; if (p) { bubV.set(p.x, p.y + 0.7, p.z).project(camera); sc = { x: (bubV.x + 1) / 2 * canvas.clientWidth, y: (1 - bubV.y) / 2 * canvas.clientHeight }; }
    return { phase: VISIT.phase, ok: VISIT.ok, at: p ? [+p.x.toFixed(2), +p.z.toFixed(2)] : null, spot: VISIT.spot, s: +VISIT.s.toFixed(2), len: VISIT.cum ? +VISIT.cum[VISIT.cum.length - 1].toFixed(2) : 0, visible: !!(f && f.root.visible), opacity: f ? f.opacity : 0, screen: sc,
      bub: VISIT.bub && !VISIT.bub.hidden ? VISIT.bub.textContent : null, say: VISIT.say && !VISIT.say.hidden ? VISIT.say.textContent : null, words: VISIT.sayT > 0 ? VISIT.sayText : null, handed: VISIT.handed, basket: !!(f && f.rig.B.basket && f.rig.B.basket.scale.x > 0.5), pose: f ? f.want.pose : null, moment: m && m.k === 'visit' ? { ...m } : null }; },
    way: () => VISIT.way, card: () => visitCard(), give: () => visitGive(), no: () => visitNo(), tap: () => { const f = VISIT.f; if (!f) return null; bubV.set(f.pos.x, f.pos.y + 0.7, f.pos.z).project(camera); return { x: (bubV.x + 1) / 2 * canvas.clientWidth, y: (1 - bubV.y) / 2 * canvas.clientHeight }; } },
  snow: { start: () => snowStart(), state: () => ({ on: SNOWF.on, k: +SNOWF.k.toFixed(2), cover: +SNOW_U.value.toFixed(2), flakes: !!(SNOWF.pts && SNOWF.pts.visible), prints: gamePlots().filter(p => p.snowP).length, steps: gamePlots().reduce((a, p) => a + (p.snowP ? p.snowP.live : 0), 0) }) },
  rain: { start: () => rainStart(), penWorm: () => { const pen = penWormSpot(); if (!pen) return null; const W = makeWorm(pen.at[0], pen.at[1], 0); W.pen = pen; W.turn = 0; W.still = true; W.henIn = 1.3; RAIN.worms.push(W); RAIN.spawned++; return pen.q; }, state: () => ({ on: RAIN.on, k: +RAIN.k.toFixed(2), wet: +RAIN.wet.toFixed(2), pud: RAIN.pud.length, worms: RAIN.worms.filter(W => !W.pop && !W.eaten && W.t < W.life).map(W => { W.g.updateMatrixWorld(true); const w = W.segs[5].getWorldPosition(new THREE.Vector3()), q = w.clone().project(camera); return { at: [w.x, w.z], x: (q.x + 1) / 2 * canvas.clientWidth, y: (1 - q.y) / 2 * canvas.clientHeight, t: W.t, pen: !!W.pen, hen: W.hen ? W.hen.gid || W.hen.name : null }; }), spawned: RAIN.spawned, eaten: RAIN.eaten || 0, lines: !!(RAIN.lines && RAIN.lines.visible) }), fieldOf: (x, z) => fieldAt(x, z) },
  moment: { seat: STRAY_SEAT, start: id => startHenOut(id), orchard: id => startOrchardThief(id), orchAt: (lx, lz) => orchardAt(lx, lz), reach: (x, z, r) => navGrid().nearestIn(farmReach(), x, z, r), free: (x, z) => navGrid().freeAt(x, z), chick: coopId => startChickOut(coopId), roll: () => { STRAY.roll = true; }, why: () => ({ roll: STRAY.roll, open: gameUI.isOpen, kind: gameUI.kind, inside: inside.open, guide: GUIDE_UI.on, intro: GUIDE_UI.intro, hint: hintLeft, news: performance.now() - newsFrom, home: farmLife && farmLife.home, run: farmLife && farmLife.running, show: !!SHOWDAY }), bird: () => { const b = STRAY.bird; if (!b) return null; const w = b.root.getWorldPosition(new THREE.Vector3()); return { gid: b.gid, name: b.name, at: [w.x, w.z], y: w.y, why: STRAY.why || null, orchard: !!b.stray.orchard, flee: !!b.stray.flee, dodged: !!b.stray.dodged, called: b.stray.called, fade: b.stray.fade, carry: b.stray.carry ? b.stray.carry.k : 0, spot: b.stray.at, chick: !!b.stray.chick, kidI: b.kidI, peeps: b.stray.peeps || 0, mum: b.mum && b.mum.worry ? (() => { const q = b.mum.root.getWorldPosition(new THREE.Vector3()), c = b.mum.plot.frame.localToWorld(new THREE.Vector3((penOf(b.mum.plot).yard.min[0] + penOf(b.mum.plot).yard.max[0]) / 2, 0, (penOf(b.mum.plot).yard.min[2] + penOf(b.mum.plot).yard.max[2]) / 2)); return { calls: b.mum.worry.calls || 0, at: [q.x, q.z], mid: [c.x, c.z] }; })() : null }; },
    screen: () => { const b = STRAY.bird; if (!b) return null; const w = b.root.getWorldPosition(new THREE.Vector3()); bubV.set(w.x, w.y + b.hitY, w.z).project(camera); return { x: (bubV.x + 1) / 2 * canvas.clientWidth, y: (1 - bubV.y) / 2 * canvas.clientHeight, z: bubV.z }; },
    tap: () => strayTap(), seq: () => !!STRAY.seq, pill: () => { const e = document.querySelector('.gmom'); return e && !e.hidden ? e.textContent : null; }, bub: () => STRAY.bub && !STRAY.bub.hidden ? STRAY.bub.textContent : null, spot: id => { const b = allBirds.find(x => x.gid === id && x.plot && x.plot.kind === 'coop'); return b ? straySpot(b.plot, rng(5)) : null; } },
  hunt: { at: () => HUNT_UI.mesh && HUNT_UI.mesh.visible ? HUNT_UI.at : null, tap: () => { const e = HUNT_UI.mesh; if (!e || !e.visible) return false; bubV.set(e.position.x, e.position.y + 0.06, e.position.z).project(camera); return huntTap((bubV.x + 1) / 2 * canvas.clientWidth, (1 - bubV.y) / 2 * canvas.clientHeight); }, tick: dt => tickHunt(dt || 0.03) },      // (tests: the golden egg)
  orders: { stall: () => { const S = stallSpot(); return S && { top: S.top, mid: S.mid, front: [S.front.x, S.front.z] }; }, run: () => ORDER_RUN, sheet: () => ordersSheet(), deliver: id => deliverOrder(id), tick: () => tickOrders(), bubble: () => { const B = orderBub; return B && !B.hidden ? B.textContent : null; } },      // (tests: village orders)
  lookAt: (x, z, size) => { view.target.set(x, 0, z); if (size) view.size = size; clampView(); applyGrass(); placeCamera(); wake(500); },
  warm: () => ({ ...WARM, now: renderer.info.programs.length }),      // (the shaders built behind the loading screen: how long, how many; and how many now)
  costCats: () => {      // (the mocks: by kind, hidden a kind at a time)
    const measure = () => { renderer.render(scene, camera); return { tri: renderer.info.render.triangles, calls: renderer.info.render.calls }; };
    renderer.render(scene, camera); const all = measure(), out = { all };
    const kinds = { birds: allBirds.map(b => b.root).concat(plots.flatMap(p => p.birds.map(b => b.root))), grass: grassTiles.map(t => t.mesh).concat(LAND.grass || [], LAND.wild || []), nature: NATURE.map(n => n.mesh || n).filter(o => o && o.isObject3D), coops: COOP_BATCH.filter(o => o && o.isObject3D), decor: decorList.map(d => d.group || d.mesh).filter(o => o && o.isObject3D) };
    for (const [k, list] of Object.entries(kinds)) { const was = list.map(o => o.visible); list.forEach(o => { o.visible = false; }); const m = measure(); list.forEach((o, i) => { o.visible = was[i]; }); out[k] = { tri: all.tri - m.tri, calls: all.calls - m.calls, n: list.length }; }
    return out; },
  costBy: () => { const out = []; renderer.render(scene, camera); renderer.render(scene, camera); const shadowPass = renderer.shadowMap.needsUpdate; const all = renderer.info.render.triangles, calls = renderer.info.render.calls;      // (the art style mocks, 8 Nov 2026: what each of the scene's parts costs to draw, hidden one at a time)
    scene.children.forEach((o, i) => { if (!o.visible) return; o.visible = false; renderer.render(scene, camera); const t = all - renderer.info.render.triangles, c = calls - renderer.info.render.calls; o.visible = true;
      let name = o.name || o.type; if (!o.name) { const m = []; o.traverse(x => { if (x.isMesh && m.length < 3) m.push((x.name || x.geometry && x.geometry.name || '?') + (x.isInstancedMesh ? '×' + x.count : '')); }); name += ' ' + m.join(','); }
      if (t > 0) out.push({ i, name: name.slice(0, 80), tri: t, calls: c }); });
    renderer.render(scene, camera); const sum = out.reduce((a, x) => a + x.tri, 0); renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); const withShadows = renderer.info.render.triangles; return { all, calls, sum, withShadows, shadowPass, parts: out.sort((a, b) => b.tri - a.tri) }; },
  turnView: deg => turnView(deg * DEG), viewAz: () => view.az / DEG, setViewAz: deg => setViewAz(deg * DEG), viewEl: () => view.el / DEG, tiltView: px => tiltView(px), viewTurning: () => !!viewTurn, compass: () => compassEl && !compassEl.hidden,
  tintCoop: (i, col) => { plots.filter(p => p.kind === 'coop')[i].col = col; batchCoops(); },       // (pictures: a test page coop in a Silkie colour)
  lookFree: (x, z, size) => { view.target.set(x, 0, z); if (size) view.size = size; applyGrass(); placeCamera(); wake(500); },      // (pictures: past the map's edge too)
  plan: () => V, THREE, toScreen: (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * canvas.clientWidth, (1 - v.y) / 2 * canvas.clientHeight]; },      // (tests: where a place on the farm is on the screen)
  words: () => ({ text: { en: TEXT.en, fr: TEXT.fr }, textF: { en: TEXT_F.en, fr: TEXT_F.fr }, reg: registered(), pers: Object.fromEntries(Object.entries(PERS_WORDS).map(([k, v]) => [k, { name: v.name, line: v.line, ...(v.duck ? { duck: v.duck } : {}), ...(v.pea ? { pea: v.pea } : {}) }])) }),      // (the translation catalogue: lang/catalogue.mjs)
  sound: () => sound, henHeard: () => henHeard(),            // (the music and the hens: sound.info(), and tests may set its times)
  act: (type, left) => { for (const b of allBirds) { b.act = { type, left: left || 2, leg: 0 }; b.wait = Math.max(b.wait, left || 2); } },
  hop: () => { for (const b of allBirds) b.tapped(); },
  wheat: (stage) => setWheat(stage), field: () => wheatField, wind: (t) => { WIND.time.value = t; }, water: (t) => { WATER_T.value = t; },
  freeze: (on) => { frozen = on; },
  pause: (on) => { paused = on; },                         // tests: stop drawing (the test browser draws slowly) and draw once on demand
  draw: () => { for (const p of plots) for (const b of p.birds) placeBlob(b); placeTag(0); placeBubbles(); drawFarmerShadows(renderer); renderFarm(); },
  step: (dt, n) => { for (let i = 0; i < n; i++) { tickFocus(dt); tickViewTurn(dt); if (poster) tickPoster(dt); if (intro) intro.update(dt); for (const p of plots) if (p.birds.length) { for (const b of p.birds) b.update(dt); if (p.kind === 'coop') separate(p.birds, dt); for (const b of p.birds) placeBlob(b); } tickNotes(dt); tickPenFx(dt); tickDoors(dt); tickFoxes(dt); if (GAME_MODE) { tickChicks(dt); tickLand(dt); tickMove(dt); tickClearing(dt); tickUpgrade(dt); tickHunt(dt); tickStray(dt); tickRain(dt); tickSnow(dt); tickVisit(dt); } } placeTag(dt * n); tickHint(dt * n); wake(300); },
  decor: () => decorList, props: () => V.props.map(q => { const pt = parts[q.model], bx = pt ? new THREE.Box3().setFromObject(pt) : null; return { model: q.model, pos: q.pos, deg: q.deg, s: q.s || 1, h: bx ? (bx.max.y - bx.min.y) * (q.s || 1) : 1, w: bx ? Math.max(bx.max.x - bx.min.x, bx.max.z - bx.min.z) * (q.s || 1) : 1 }; }), sails: () => sails, decorLife: () => decorLife, decorFree: (x, z) => decorFree && decorFree(x, z), coopPlots: () => plots.filter(p => p.kind === 'coop'), penOf, penVisit: (i, kind, j = 0) => { const p = plots.filter(q => q.kind === 'coop')[i]; henBird = p && p.birds[j]; return sendToPen(kind); }, penSpec, henTap: b => henTapped(b),
  inkPass: () => INK,
  spotChar: (x, z) => { const f = fieldAt(x, z), v = new THREE.Vector3(); let bl = ''; for (const b of blockers()) { if (b.r) { if (Math.hypot(x - b.c[0], z - b.c[1]) < b.r) bl = 'o'; continue; } v.set(x, 0, z).applyMatrix4(b.inv); if (v.x > b.x0 && v.x < b.x1 && v.z > b.z0 && v.z < b.z1) bl = (b.p.model || '?')[0]; }
    return bl ? bl : f < 0 ? (nearLines(V.paths, x, z, V.pathHalf + 0.02) ? '=' : nearLines(V.paths, x, z, V.pathHalf + 0.4) ? '-' : (nearLines(V.streams, x, z, V.streamHalf + 0.7) || inPondAt(x, z, 0.6)) ? '~' : ' ') : owned(f) ? '.' : String(f % 10); },      // (the tests: what's at a point of the ground)
  winterOf: id => { const p = plots.find(x => x.gc && x.gc.id === id), T = p && p.toys; return T ? { lift: T.lift ? { by: !!T.lift.by, u: T.lift.u } : null, striker: T.striker ? { by: !!T.striker.by, h: T.striker.h, rung: T.striker.rung } : null, mirror: T.mirror ? { by: !!T.mirror.by } : null, roll: T.roll ? { by: !!T.roll.by, u: T.roll.u, hide: T.roll.hide } : null, soak: T.soak ? { by: !!T.soak.by } : null, globe: !!T.globe, steam: T.steam ? T.steam.length : 0, carousel: !!(T.spin && T.spin.carousel), train: T.train ? { by: !!T.train.by, a: T.train.a } : null, chute: T.chute ? { by: !!T.chute.by, sled: T.chute.mesh ? [T.chute.mesh.position.x, T.chute.mesh.position.y] : null, back: T.chute.back } : null, spin: T.spin ? { by: !!T.spin.by, w: T.spin.w } : null, bounce: T.bounce ? { by: !!T.bounce.by } : null, igloo: T.igloo ? { by: !!T.igloo.by } : null, treat: T.cabbage.model, ice: T.ice ? { at: T.ice.at, by: !!T.ice.by, in: !!T.ice.mesh.parent } : null, prints: printsLive(p), theme: p.theme, tier: p.tier } : null; },
  coopModels: () => COOP_BATCH.map(m => m.userData.model),      // (the tests: which models the coops are drawn with)
  starParty: id => starParty(game.bird(id)), starToast: () => STAR_TOAST && !STAR_TOAST.hidden ? STAR_TOAST.innerText : null,
  catchCard, stowCatch: () => stowCatch(), fishRules: () => FISH_RULES, pantrySheet: note => pantrySheet(note), bookOpen: tab => { if (tab) gameUI.bookTab = tab; bookSheet(); }, cuddleAll: i => cuddleAll(gamePlots()[i].gc.id), cuddleQueue: () => CUDDLE_ALL.slice(), nightBtn: () => nightBtn(), goodnight: () => goodnightRound(), nightBubble: () => { placeBubbles(); const b = nightBubble(); return b.hidden ? null : b.textContent; }, nightRun: () => NIGHT_RUN, frogPond: () => frogPond,
  jobList: () => JOBQ.map(q => ({ key: q.key, kind: q.kind, label: q.label })), tickJobs,
  pointersDown: () => pointers.size, wantQuality: n => { wantQ = n; },
  foxes: () => foxes, foxLineup: () => foxLineup, dog: () => farmDog, kennel: KENNEL_AT, kennelName: () => kennelBoard && kennelBoard.mesh.userData.name, dogName: () => dogName, setDogName, cleanName, geeseLineup: () => geeseLineup, frogLineup: () => frogLineup, fishLineup: () => fishLineup, fishing: () => FISHING, fishers: () => FISHERS, fishSeq: () => FSEQ, dock: () => dockInfo(), dockGate: () => DGATE, dockCard, startFishing, fishWater, river: () => { const R = riverInfo(); return R && { stand: R.stand, face: R.face, deck: R.deck, mid: R.mid, s0: R.s0, ends: R.ends, pos: R.pos, bucket: [R.bucket.x, R.bucket.y, R.bucket.z] }; }, riverCard, riverWater, riverCast, groundAt: (x, z) => groundY(x, z), streamAt: (x, z) => { const R = riverInfo(); return R && streamNear(R.S, x, z); }, farmerLineup: () => farmerLineup, frogs: () => frogPond, ducks: () => duckFlock, farmer: () => farmLife, geese: () => geeseFlock, nav: () => navGrid(), visit: () => nightVisit, onBridge, penObstacles: () => PEN.obstacles, toys: () => plots.filter(p => p.toys), startPlay, endPlay, playFxLive, upgrade: (i, show) => { const r = tryUpgrade(gamePlots()[i]); if (!show) upgradeDone(true); return r; }, upShow: () => ({ on: !!UPG.p, t: +UPG.t.toFixed(2), swapped: UPG.swapped, puffs: UPG.puffs.length, card: !!UPG.card, scale: UPG.ghost ? +UPG.ghost.scale.y.toFixed(2) : null }), retier: i => retier(gamePlots()[i]), greetAt: (x, z) => greetFarmer([x, z]), nearHim: i => { const P = penSpec(gamePlots()[i]), b = gamePlots()[i].birds.find(x => x.train); return P && b ? P.nearHim(b) : null; }, apples: { spot: (i, side) => appleSpot(gamePlots()[i], side || (gamePlots()[i].gc.ap || {}).side), sideFor: i => appleSideFor(gamePlots()[i], game.data.coops.find(c => c.id === gamePlots()[i].gc.id)), foot: i => footOf(game.coop(gamePlots()[i].gc.id)), why: (i, side) => { const c = game.coop(gamePlots()[i].gc.id); return coopSpot(spotOf(c), { ...c, ap: { ...(c.ap || {}), side } }).why; }, of: i => gamePlots()[i].apple, part: () => !!parts.apple_tub, plant: i => appleTree(gamePlots()[i]), eggTap: i => appleEggTap(gamePlots()[i]), treeTap: i => appleTreeTap(gamePlots()[i]) }, penSpecOf: i => { const P = penSpec(gamePlots()[i]), f = gamePlots()[i].frame, L = q => { const v = f.worldToLocal(new THREE.Vector3(q[0], 0, q[1])); return [+v.x.toFixed(2), +v.z.toFixed(2)]; }; return P && { feederAt: L(P.feederAt), clear: L(P.clear), throwAt: L(P.throwAt), crouchAt: L(P.crouchAt), in: P.in.map(L), yard: penOf(gamePlots()[i]).yard }; }, doorTapAt: i => doorTap(gamePlots()[i]), doorOf: i => { const d = gamePlots()[i].door; return d && { goal: d.goal, s: d.s, badge: !!(d.badge && d.badge.visible), kind: d.kind }; }, coopLook: i => coopLook(gamePlots()[i]), footOf: i => footOf(game.data.coops[i]), coopSpotAt: (sp, tier, i = 0) => coopSpot(sp, { ...game.data.coops[i], tier }), moveCoopTo: (i, sp) => { const p = gamePlots()[i]; startMove(p); moveTo(sp.x, sp.z, sp.deg, true); return placeCoop(); },
  doorTap, setDoor, doors: DOORS,
  game: () => game, gameUI: () => gameUI, openBirdCard, busyText: () => farmerBusyText(), farmerJob: () => farmerJob(), tickBusy: () => tickBusy(), billTip: b => billTip(b), bridges: () => bridgeDecks().map(B => ({ pos: B.pos, x0: B.x0, x1: B.x1, half: B.half, s: B.s, top: Math.max(...B.prof) * B.s, inv: B.inv.elements.slice() })),
  // tests (the game's eggs and feed): the upkeep at a given time, a coop's nest collected, its feeder's card, filled
  gameTick: (t, force = true) => { const r = gameTick(t ?? Date.now(), force); tickJobs(); return r; }, gamePlots, gameChicks: i => gameChicks(gamePlots()[i]).length, chickCard, showNews,
  youngs: i => gameChicks(gamePlots()[i]).map(b => b.young || 'chick'), farewell: i => { const F = gamePlots()[i].fw; return F ? { phase: F.phase, ready: F.ready, t: +F.t.toFixed(2), left: F.kids.filter(k => F.duck ? k.pen.kids.includes(k) : k.plot.birds.includes(k)).length, duck: !!F.duck } : null; },
  lastExit: i => gamePlots()[i].lastExit || null, farmExit,
  // tests (levels and land): the patches as drawn, a patch's card, buying the one for sale
  saleSign: () => { const o = []; if (SALE.sign) SALE.sign.traverse(c => { if (c.isMesh) { const w = c.getWorldPosition(new THREE.Vector3()); o.push([c.type, c.isInstancedMesh ? c.count : 1, +w.x.toFixed(2), +w.y.toFixed(2), +w.z.toFixed(2), c.visible]); } }); return o; },
  farmLife: () => farmLife,
  meadow: () => MEADOW,
  farmerCanReach: (x, z) => { const R = farmReach(), nav = navGrid(), i = nav.ix(x), k = nav.iz(z); return !!(R[k * nav.nx + i] || R[k * nav.nx + i + 1] || R[(k + 1) * nav.nx + i]); },
  overgrownIn: f => { const out = {}, m = new THREE.Matrix4(), v = new THREE.Vector3(); for (const im of LAND.wild) for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m); v.setFromMatrixPosition(m); if (fieldAt(v.x, v.z) === f) out[im.userData.wild] = (out[im.userData.wild] || 0) + 1; } return out; },
  restoring: () => !!LAND.mow, puffs: () => CLEARING.length,
  wildIn: f => { let c = 0; const m = new THREE.Matrix4(), v = new THREE.Vector3(); for (const im of LAND.grass) for (let i = 0; i < im.instanceMatrix.count; i++) { im.getMatrixAt(i, m); v.setFromMatrixPosition(m); if (fieldAt(v.x, v.z) === f) c++; } return c; },
  gateWant: (i, on) => { if (GATES[i]) GATES[i].want = on; },
  heartsLive: () => heartsMade,
  geeseTrust: { why: () => { window.__gateWhy = {}; pondGates(); return window.__gateWhy; }, card: () => geeseCard(), greet: () => { const GF = geeseFence(); if (GF) greetGeese(GF); return !!GF; },
    alarm: () => guardAlarm(geeseFlock, null), brave: () => !!(geeseFlock && geeseFlock.brave), visit: () => geeseVisit(), start: k => startGeeseVisit(k), V: () => GVISIT, corn: () => CORN.list.filter(c => c.landed).length,
    gates: () => GATES.map(G => ({ field: G.field, p: G.p.map(v => +v.toFixed(2)), out: G.out, gin: G.gin, meet: G.meet, front: G.front, flee: G.flee, hatAt: G.hatAt, n: G.n, open: +G.open.toFixed(2), reg: G.reg })) },
  land: () => ({ owned: landOwned, sale: SALE.field, fence: LAND.fence.reduce((a, m) => a + m.count, 0), grass: LAND.grass.reduce((a, m) => a + m.instanceMatrix.count, 0), at: SALE.at && [SALE.at.x, SALE.at.z].map(v => +v.toFixed(2)) }), fieldAt, fields: () => FIELDS, landCard: () => landCard(), buyLand: () => buyField(), coopCard: i => coopCard(gamePlots()[i]), dressCoop: (i, id) => dressCoop(gamePlots()[i], id), coopParts: i => coopParts(gamePlots()[i]).map(x => x[0]), shopSheet: tab => shopSheet(tab),
  move: { busy: i => moveBusy(gamePlots()[i]), waiting: () => !!MOVE_WAIT, settle: () => moveSettle(), fits: (x, z, deg) => moveFits(x, z, deg), start: i => startMove(gamePlots()[i]), to: (x, z, deg) => moveTo(x, z, deg === undefined ? MOVE.at.deg : deg), place: () => placeCoop(), cancel: () => endMove(false),
    state: () => ({ on: !!MOVE.plot, at: MOVE.at, ok: !!(MOVE.spot && MOVE.spot.ok), why: MOVE.spot && MOVE.spot.why, small: !!(MOVE.spot && MOVE.spot.small), clear: MOVE.spot ? MOVE.spot.clear.map(o => o.id) : [], text: document.querySelector('.gmove-t') && document.querySelector('.gmove-t').textContent, batch: COOP_BATCH.length, grow: MOVE.grow }),
    room: (i, sp) => { const gc = gamePlots()[i].gc; return { now: coopSpot(sp, gc).ok, grow: roomToGrow(sp, gc.breed, gc.id), tier: roomTier(sp, gc.breed, gc.id, gc.tier || 0) }; }, grown: (i, t = 4) => { const G = grownOf(gamePlots()[i].gc, t); return G && { foot: footOf(G), apron: apronOf(G) }; }, clearOfGrowth: (id, x, z) => clearOfGrowth(id, x, z) },
  // tests (decorations): the shop, buying one, placing and moving it, what's on the farm
  animal: { buy: id => buyAnimal(id), see: id => seeAnimal(id), owned: () => geeseOwned() },
  // tests (Rusty's visits in the game): the nights to come he visits (from a time), tonight's on the farm, the film's record
  foxGame: { nights: (from, n = 30) => { const out = []; for (let d = 0; d < n; d++) { const k = nightKey(from + d * 86400e3 + 12 * 3600e3); if (foxNight(k) && !out.some(o => o.key === k)) out.push({ key: k, t: foxAt(k) }); } return out; },
    live: () => FOXLIVE, rec: () => foxRec(), liveTick: now => foxLiveTick(now, true) },
  deco: { clock: () => { const it = DEC.items.clock_tower, C = it && it.group.userData.clock; return C ? { hour: DAY.hour, hr: +C.faces[0].hr.rotation.z.toFixed(4), mn: +C.faces[0].mn.rotation.z.toFixed(4), bell: +(C.bell ? C.bell.rotation.x : 0).toFixed(4), ring: C.ring } : null; }, ring: () => { const it = DEC.items.clock_tower, C = it && it.group.userData.clock; if (C) C.ring = 4.5; return !!C; }, balloon: () => { const it = DEC.items.hot_air_balloon, B = it && it.group.userData.balloon; return B ? { y: +B.up.position.y.toFixed(4), flag: +B.fl.rotation.y.toFixed(3), flame: !!(decorLife && decorLife.balloon && decorLife.balloon.flame.visible) } : null; }, swing: () => { const it = DEC.items.tree_house, w = it && it.group.userData.swing; return w ? +w.rotation.x.toFixed(4) : null; }, shop: () => shopSheet(), buy: id => buyDecor(id), start: id => startDecor(id), to: (x, z) => decMoveTo(x, z), place: () => putDecor(), cancel: () => endDecor(false), card: id => decorCard(id), said: () => [(document.getElementById('hint') || {}).textContent || '', ...HINT_NEXT.map(x => typeof x === 'string' ? x : x.t)], inWay: (i, tier = 4) => { const q = gamePlots()[i], gc = q && game.coop(q.gc.id); return gc ? decorsInWay(gc, tier) : null; },
    spot: (id, x, z, deg) => { const S = decorSpot(id, x, z, deg ?? (id === 'kennel' ? KENNEL_DEG : 45)); return { ok: S.ok, why: S.why, clear: S.clear.map(o => o.id) }; }, free: (id, x, z) => decorFreeNear(id, x, z, 40, true, id === 'kennel' ? [KENNEL_DEG] : [45], true), way: (id, x, z) => decorWayOk(id, x, z),
    state: () => ({ on: DMOVE.id, at: DMOVE.at, ok: !!(DMOVE.spot && DMOVE.spot.ok), why: DMOVE.spot && DMOVE.spot.why, clear: DMOVE.spot ? DMOVE.spot.clear.map(o => o.id) : [], text: document.querySelector('.gmove-t') && document.querySelector('.gmove-t').textContent }),
    items: () => Object.entries(DEC.items).filter(([id]) => id !== 'wheat' && id !== 'wheat2' && id !== 'garden').map(([id, it]) => ({ id, at: it.d.pos, shown: !!it.group.parent, prop: V.props.includes(it.prop), tap: decorList.includes(it.d) })), life: () => decorLife && decorLife.state(), fountainT: () => FOUNTAIN_T.value, fountainWater: () => { const it = DEC.items.fountain; const n = []; if (it) it.group.traverse(o => { if (o.isMesh && /^fountain_/.test(o.material.name)) n.push(o.material.name); }); return n; }, duckHouse: () => !!(duckFlock && duckFlock.house),
    blocked: (x, z) => !navGrid().freeAt(x, z), sails: () => sails && sails.children[0].rotation.z,
    wheat: { wild: () => gameUI.wheat2Sheet({ buy: () => buyWheat() }), tap: (k = 0) => wheatTap(k), sow: (k = 0) => sowWheat(k), harvest: (k = 0) => harvestWheat(k), move: (k = 0) => startDecor(WID[k]), buy: () => buyWheat(),
      state: (k = 0) => { const it = DEC.items[WID[k]], F = FIELD.f[k]; return { stage: game.wheatStage(undefined, k), shown: F.shown, hold: F.hold, work: FIELD.work && FIELD.work.kind, at: it && it.d.pos, deg: it && it.d.deg, grain: game.data.grain, bub: F.bub && !F.bub.hidden ? F.bub.textContent : null, under: it ? underCoop(it.d.pos[0], it.d.pos[1]) : null, owned: it ? owned(fieldAt(it.d.pos[0], it.d.pos[1])) : null }; } },
    away: { at: t => { AWAY = { from: t }; newsFrom = 0; }, pending: () => !!AWAY, collectAll: () => collectAll() },
    turnTip: () => TURN, barTint: () => barTint,
    guide: { state: () => ({ step: game.guideStep(), on: GUIDE_UI.on, intro: GUIDE_UI.intro, card: GUIDE_UI.card && !GUIDE_UI.card.hidden ? GUIDE_UI.text.textContent : null, n: GUIDE_UI.card ? GUIDE_UI.n.textContent : null, arrow: GUIDE_UI.arrow && !GUIDE_UI.arrow.hidden ? [parseFloat(GUIDE_UI.arrow.style.left), parseFloat(GUIDE_UI.arrow.style.top)] : null, show: GUIDE_UI.show && !GUIDE_UI.show.hidden }), target: () => { const T = guideTarget(game.guideStep()); return T && { el: T.el ? T.el.className : null, world: T.world ? [T.world.x, T.world.y, T.world.z] : null }; } },
    honey: { tap: () => honeyTap(), n: () => game.honeyAt(), state: () => ({ n: game.honeyAt(), going: FIELD.honey, work: FIELD.work && FIELD.work.kind, frame: FIELD.frameOn, bub: FIELD.hbub && !FIELD.hbub.hidden ? FIELD.hbub.textContent : null }) } },
  place: b => startPlace(b), coopsSheet: () => coopsSheet(), showsSheet: () => showsSheet(), jobsSheet: () => jobsSheet(), showSpot: () => showSpot(), showWhy: () => SHOW_WHY, showDay: () => SHOWDAY, showDayAt: (r) => startShowDay(r, game.unseenShows()), coopModels: () => [...new Set(COOP_BATCH.map(m => m.userData.model))].sort(),
  // tests (the Breed Book): open it; a point inside the farmhouse's box, up under its roof (x, y, z), to tap
  book: () => bookSheet(), farmhouseSpot: () => { farmhouseAt(new THREE.Ray()); const B = HOUSE_HIT.box, c = B.getCenter(new THREE.Vector3()); c.y = B.min.y + 0.72 * (B.max.y - B.min.y); c.applyMatrix4(HOUSE_HIT.m); return [c.x, c.y, c.z]; },
  upSpot: i => { const p = gamePlots()[i], gc = p && p.gc && game.coop(p.gc.id), n = gc && game.coopNext(gc); if (!n) return null; const S = coopSpot(spotOf(gc), { ...gc, tier: n.tier }); return { ok: S.ok, why: S.why, id: gc.id, breed: gc.breed, at: [+gc.x.toFixed(2), +gc.z.toFixed(2), gc.deg], tier: gc.tier, next: n.tier, ap: gc.ap || null, others: game.data.coops.filter(o => o.id !== gc.id).map(o => [o.breed, +o.x.toFixed(1), +o.z.toFixed(1), o.deg, o.tier]), decor: (game.data.decor || []).map(d => [d.id, +(+d.x).toFixed(1), +(+d.z).toFixed(1)]) }; },      // (why a coop's next look has no room: the play-through's note, 24 Nov 2026)
  coopSpot: (x, z, deg, i = 0) => { const S = coopSpot({ x, z, deg }, gamePlots()[i].gc); return { ok: S.ok, why: S.why, clear: S.clear.map(o => o.id) }; },
  nature: () => ({ trees: V.trees.length, bushes: V.bushes.length, rocks: V.rocks.length, has: id => [...V.trees, ...V.bushes, ...V.rocks].some(o => o.id === id && !o.moved), moved: () => V.bushes.filter(b => b.moved).map(b => [b.id, b.pos[0], b.pos[2]]), hops: () => HOPS.length }), underCoop: (x, z, m) => underCoop(x, z, m),
  screenOf: (x, z, y = 0) => { const v = new THREE.Vector3(x, y, z).project(camera); return { x: (v.x + 1) / 2 * canvas.clientWidth, y: (1 - v.y) / 2 * canvas.clientHeight }; },
  viewAbove: (x, z, size) => viewAbove(x, z, size),
  penOut: i => { const P = penSpec(gamePlots()[i]); return P && P.out; }, grassIn: i => { const c = game.data.coops[i], m = new THREE.Matrix4(), v = new THREE.Vector3(); let n = 0; for (const g of VGRASS) for (let k = 0; k < g.count; k++) { g.getMatrixAt(k, m); v.setFromMatrixPosition(m); const [lx, lz] = inSpot(c, v.x, v.z); if (rectGap(footOf(c), lx, lz) <= 0) n++; } return n; }, coopAt: i => { const g = gamePlots()[i].group; return [g.position.x, g.position.z, Math.round(g.rotation.y / DEG)]; }, navFree: (x, z) => navGrid().freeAt(x, z), collectAt: i => collectAt(gamePlots()[i]), feederCard: i => feederCard(gamePlots()[i]), fillFeeder: i => fillFeeder(gamePlots()[i]),
  // tests: a close look with a perspective camera at a world point (at), from azimuth az and elevation el (degrees)
  tall: o => { TALL = o && o.a0 ? { a0: o.a0, up: o.up ?? 1 } : null; placeCamera(); },
  closeShot: (o) => { const cam = new THREE.PerspectiveCamera(o.fov || 30, canvas.clientWidth / canvas.clientHeight, 0.05, 200), t = new THREE.Vector3(...o.at); tallCam(cam, canvas.clientWidth / canvas.clientHeight);
    const dir = new THREE.Vector3(0, Math.sin((o.el ?? 25) * DEG), Math.cos((o.el ?? 25) * DEG)).applyAxisAngle(new THREE.Vector3(0, 1, 0), 45 * DEG + (o.az || 0) * DEG);
    cam.position.copy(t).addScaledVector(dir, o.dist || 3); cam.lookAt(t); cam.updateMatrixWorld(); for (const p of plots) for (const b of p.birds) placeBlob(b); drawFarmerShadows(renderer); renderFarm(scene, cam); return true; },
  poster: () => poster, intro: () => intro, posterShot: (o) => {                // the welcome picture (and the onboarding pictures): a perspective camera on the stage
    const P = poster || intro, cam = new THREE.PerspectiveCamera(o.fov || 24, o.aspect || 0.93, 0.1, 200), t = new THREE.Vector3(...(o.at || [0.15, 0.4, 0.05]));
    P.g.updateMatrixWorld(true); const tw = P.g.localToWorld(t.clone()), dir = new THREE.Vector3(0, Math.sin((o.el || 26) * DEG), Math.cos((o.el || 26) * DEG)).applyAxisAngle(new THREE.Vector3(0, 1, 0), 45 * DEG + (o.az || 0) * DEG);
    cam.position.copy(tw).addScaledVector(dir, o.dist || 9); cam.lookAt(tw); cam.updateMatrixWorld(); cam.updateProjectionMatrix(); tallCam(cam, o.aspect || 0.93);
    view.target.set(tw.x, 0, tw.z); aimShadows(true); for (const p of plots) for (const b of p.birds) placeBlob(b);
    // (the best it can be: crisp shadows over just the stage, fur and fluff as fine as they come at this size)
    const sh = sun.shadow, R = o.shadowReach || 4.5; sh.mapSize.set(4096, 4096); if (sh.map) { sh.map.dispose(); sh.map = null; }
    sh.camera.left = -R; sh.camera.right = R; sh.camera.top = R; sh.camera.bottom = -R; sh.camera.updateProjectionMatrix(); sh.radius = 2.5; sh.needsUpdate = true;
    const h = (canvas.clientHeight || innerHeight) * renderer.getPixelRatio(); setFar(false); setFurDetail(h / (2 * (o.dist || 9) * Math.tan((o.fov || 24) / 2 * DEG)), 1);
    drawFarmerShadows(renderer); renderFarm(scene, cam); return true; },
  replay: () => replay, startReplay, replayRecord, replayBtn: () => replayBtn, replayShown: () => REPLAY_SHOWN,
  replayTick: (dt, n) => { for (let i = 0; i < n && replay && replay.on; i++) { replay.update(dt); tickDoors(dt); } placeTag(dt * n); if (replay && replay.on) applyDaylight(clockHour()); },
  // tests: the first free hen of a pen goes to lay now (sitting for `sit` seconds); every other hen waits
  layNow: (i, sit) => { const pl = plots[i]; for (const b of pl.birds) if (b.layIn !== undefined) b.layIn = 1e9; const h = pl.birds.find(b => b.kind === 'hen' && !b.laying); h.startLaying(sit); return h.name + ' (' + h.pers + ')'; },
  layAs: (i, pers, sit) => { const pl = plots[i]; for (const b of pl.birds) if (b.layIn !== undefined) b.layIn = 1e9; const h = pl.birds.find(b => b.kind === 'hen' && !b.laying); h.pers = pers; h.startLaying(sit); return h.name; },
  noLaying: () => { for (const b of allBirds) if (b.layIn !== undefined) b.layIn = 1e9; },
  nestOf, showEggs,
  // tests: set the hour (0-24) the light shows, or undefined for the clock again
  setHour: (h) => { DAY.override = h; DAY.shadowAt = 0; applyDaylight(clockHour()); }, day: DAY,
  inside, openInside, closeInside, insideTap, drawInside: () => { updateInside(1 / 30); placeTag(1 / 30); renderFarm(inside.scene, inside.camera); },
  stepInside: (dt, n) => { for (let k = 0; k < n && inside.open; k++) updateInside(dt); placeTag(dt * n); if (inside.open) renderFarm(inside.scene, inside.camera); },
};
start().catch(err => {
  console.error(err);
  loading.querySelector('.msg').textContent = 'The village could not load. Check your connection and try again.';
});

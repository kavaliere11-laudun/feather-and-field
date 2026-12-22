// The App Store's search results video (22 Dec 2026, Audrey: "Yea let's try"): iOS 27 shows a 3:2 video (5 to 30 s, muted,
// looping) in place of the first screenshots in search. ./withserver.sh node _searchfilm.mjs FARM.json OUT
//   W, H: css px (960 x 640); DSF (2: 1920 x 1280, Apple's smallest 3:2); WARM: seconds played before filming (8);
//   SECS: the film's length (12); LOOP: the loop's length (SECS), the rest blended into its start (_searchloop.py); PRE: seconds on after aiming; STILLS=t1,t2: only pictures at those seconds of the film, no frames; BREED (rir)
//   CAM: JSON { relF, dist, el, fov, az, sway }: the camera, as storescenes' closeShot, aimed at where the farmer stands when
//   filming starts, swaying sway degrees round and back once over the film (so its last frame meets its first)
// The farm at its Deluxe look in the morning, the farmer cuddling each hen in turn, the others at the swing, the dust bath,
// the xylophone and the cabbage. No words: the store shows the game's name above it. Key things kept in Apple's art safe
// area (the middle 1084 x 515 of 1920 x 1280).
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const [FARM, OUT = '/tmp/claude-0/searchfilm'] = process.argv.slice(2); fs.mkdirSync(OUT + '/f', { recursive: true });
const farm = JSON.parse(fs.readFileSync(FARM, 'utf8'));
const save = farm.save || farm.ls['ff3d.farm'], T0 = new Date(process.env.DATE || '2026-11-03T10:15:00Z').getTime();
const W = +(process.env.W || 960), H = +(process.env.H || 640), DSF = +(process.env.DSF || 2);
const WARM = +(process.env.WARM || 8), SECS = +(process.env.SECS || 12), BREED = process.env.BREED || 'rir';
const STILLS = process.env.STILLS ? process.env.STILLS.split(',').map(Number) : null;
const CAM = { relF: [-0.2, 0.4, 0.2], dist: 6.2, el: 19, fov: 30, az: 34, sway: 6, ...(process.env.CAM ? JSON.parse(process.env.CAM) : {}) };
const HIDE = '.gtrain-ring, .grace-tip, .gskip, .graceb, .gstraybub, #hint, #tag, #foxbtn, #replaybtn, #farmerbtn, #henbtns, #compass, #findfarmer, .gbar, .gacts, .gguide, .gbub, .vignette, .gpill, #moment, .fsay { display: none !important; }';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errs = [];
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DSF, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(300000);
await ctx.addInitScript(([save, T]) => { if (!sessionStorage.getItem('show')) { localStorage.setItem('ff3d.farm', save); localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); sessionStorage.setItem('show', '1'); } window.__T = T; Date.now = () => window.__T; window.__noRare = true; }, [save, T0]);
const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
const ready = async () => { await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 300000 }); await p.evaluate(() => { const f = window.__farm, u = f.gameUI(); while (u.isOpen) u.close(); f.pause(true); f.wind(3); }); };
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:15`, { waitUntil: 'domcontentloaded', timeout: 120000 });
await ready();
// her coop at its Deluxe look, every hen due a cuddle and fond of him; no news cards
await p.evaluate(br => { const g = window.__farm.game(), c = g.data.coops.find(x => x.breed === br); c.tier = 4; for (const x of g.data.birds) if (x.coop === c.id) { x.trust = 99; x.happy = 0; } g.data.acctAsk = 1; g.save(); }, BREED);
await p.reload({ waitUntil: 'domcontentloaded' }); await ready();
await p.addStyleTag({ content: HIDE });
if (process.env.ROOSTER) await p.evaluate(() => { window.__roosterToo = true; });
const info = await p.evaluate(br => {
  const f = window.__farm, P = f.gamePlots(), i = P.findIndex(q => q.gc && q.gc.breed === br), pl = P[i]; window.__i = i; window.__pl = pl;
  for (const x of pl.birds) x.layIn = 9999;
  const g = f.game(); for (const gb of g.birdsIn(pl.gc.id)) gb.happy = gb.sex === 'h' || window.__roosterToo ? 0 : Date.now();      // (the rooster just cuddled: he plays, the farmer picks up the hens)
  const w = pl.frame.getWorldPosition(new f.THREE.Vector3()); f.lookAt(w.x, w.z, 1.6);
  return { i, at: [+w.x.toFixed(2), +w.z.toFixed(2)], tier: pl.gc.tier, birds: pl.birds.length, toys: pl.toys ? Object.keys(pl.toys) : null };
}, BREED);
console.log('staged', JSON.stringify(info));
await p.evaluate(d => window.__farm.sharp(d), DSF);
if (process.env.TOYAT) await p.evaluate(v => { window.__TOYAT = v; }, JSON.parse(process.env.TOYAT));
// one frame of play: his cuddles once he's out, the play things one after another (as the store's first picture)
const step = n => p.evaluate(n => {
  const f = window.__farm, pl = window.__pl;
  for (let k = 0; k < n; k++) {
    const t = (window.__t = (window.__t || 0) + 1 / 30), L = f.farmLife(), T = pl.toys;
    { const u = f.gameUI(); if (u.isOpen) u.close(); }
    if (!window.__went && L && !L.home && !L.running) { window.__went = t; f.cuddleAll(window.__i); }
    if (T) for (const [kind, at] of (window.__TOYAT || [['swing', 2], ['dust', 3], ['xylo', 4.5], ['cabbage', 6]])) {
      if (!T[kind] || t < at || T[kind].sent) continue;
      const bd = pl.birds.find(x => !x.busy() && !x.cuddle);
      if (bd && !T[kind].by && f.startPlay(bd, kind)) T[kind].sent = true;
    }
    window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); if (Math.round(t * 30) % 15 === 0) f.gameTick(window.__T, false);
  }
}, n);
if (process.env.TRACE) for (let s = 0; s < +process.env.TRACE; s++) { await step(30); console.log('t', s + 1, JSON.stringify(await p.evaluate(() => { const f = window.__farm, L = f.farmLife(), pl = window.__pl; return { went: window.__went, home: L.home, run: L.running, pos: [+L.pos.x.toFixed(1), +L.pos.z.toFixed(1)], task: L.task ? L.task.name : null, job: !!(f.farmerJob && f.farmerJob()), birds: pl.birds.map(x => [x.kind, !!x.cuddle, x.busy() ? String(x.busy().kind || 'b') : '']) }; }))); }
else await step(Math.round(WARM * 30));
const aim = await p.evaluate(c => { const L = window.__farm.farmLife(); window.__aim = [L.pos.x + c.relF[0], c.relF[1], L.pos.z + c.relF[2]]; return window.__aim.map(v => +v.toFixed(2)); }, CAM);
console.log('aim', JSON.stringify(aim));
if (process.env.PRE) await step(Math.round(+process.env.PRE * 30));      // (on from where the camera was aimed)
const LOOP = +(process.env.LOOP || SECS) * 30;      // (the camera's sway repeats every LOOP seconds: a film one LOOP long plus a little more to blend into its start)
const shoot = (u, file) => p.evaluate(([c, u]) => { const f = window.__farm; f.closeShot({ at: window.__aim, dist: c.dist, el: c.el, fov: c.fov, az: c.az + c.sway * Math.sin(2 * Math.PI * u) }); }, [CAM, u]).then(() => p.screenshot({ path: file, type: 'jpeg', quality: 92, timeout: 180000 }));
const N = Math.round(SECS * 30);
if (STILLS) {
  let done = 0;
  for (const s of STILLS) { const n = Math.round(s * 30); await step(n - done); done = n; await shoot(n / LOOP, `${OUT}/still_${s}.jpg`); console.log('still', s); }
} else {
  const t0 = Date.now();
  for (let n = 0; n < N; n++) { await shoot(n / LOOP, `${OUT}/f/${String(n).padStart(5, '0')}.jpg`); await step(1); if (n % 30 === 0) console.log('frame', n, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
}
console.log('errors', JSON.stringify(errs));
await b.close();

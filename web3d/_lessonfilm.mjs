// The tricks' lessons on film (11 Dec 2026, Audrey: "For the tricks. I thought there would be some teaching … we could do 3 levels.
// Needs to be funny so the 1st time the chicken would run away for example and the farmer would panic"; her "Yes, as described"):
// ./withserver.sh node _lessonfilm.mjs [OUT] (LANG=fr; ONLY=follow1,hop1…; FPS). Lessons 1 and 2 of each trick, one after another
// (her lessons set in the save before each), the view on her gate; frames into OUT/f, then OUT/lessons.mp4 with a caption each.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
import { execSync } from 'child_process';
const OUT = process.argv[2] || '/tmp/claude-0/lessons', fr = process.env.LANG === 'fr', W = 874, H = 402, FPS = +(process.env.FPS || 15);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT + '/f', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London' });
ctx.setDefaultTimeout(180000);
const T0 = new Date('2026-10-24T11:00:00+01:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } }, T0);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); f.step(1 / 30, 20); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); for (let i = 0; i < 6 && f.gameUI().isOpen; i++) f.gameUI().close(); f.draw(); });
await p.waitForTimeout(800);
const hen = await p.evaluate(() => { const f = window.__farm, g = f.game(), h = g.data.birds.filter(b => b.sex === 'h')[0]; h.trust = 15; g.data.xp = f.xpFor(6) + 40; g.data.lvSeen = g.level; g.save(); for (let i = 0; i < 6 && f.gameUI().isOpen; i++) f.gameUI().close(); return h.id; });      // (mid-level: no level card over a lesson)
const step = (n, id) => p.evaluate(([n, FPS, id]) => { const f = window.__farm; for (let i = 0; i < n; i++) { window.__T = Math.round(window.__T + 1000 / FPS); f.step(1 / FPS, 1); f.gameTick(window.__T, false); }
  // the view: on the farmer and her, following them gently (a film: in the game the view never moves by itself)
  const L = f.farmer(), B = f.allBirds.find(x => x.gid === id), q = B ? B.root.getWorldPosition(new B.root.position.constructor()) : null, tx = q ? (L.pos.x + q.x) / 2 : L.pos.x, tz = q ? (L.pos.z + q.z) / 2 : L.pos.z;
  const C = window.__cam || (window.__cam = { x: tx, z: tz }); C.x += (tx - C.x) * 0.06; C.z += (tz - C.z) * 0.06; f.focus(C.x, C.z, 1.75); f.draw(); }, [n, FPS, id]);
let n = 0; const clips = [];
const ONLY = (process.env.ONLY || 'follow1,follow2,hop1,hop2,come1,come2').split(',');
for (const k of ONLY) {
  const trick = k.slice(0, -1), L = +k.slice(-1), i = ['follow', 'hop', 'come'].indexOf(trick);
  await p.evaluate(id => { const f = window.__farm, home = () => { const B = f.allBirds.find(x => x.gid === id); return B && B.plot && B.plot.kind === 'coop'; }; for (let i = 0; i < 30 * 90 && (f.farmerJob() || !home()); i++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } for (let i = 0; i < 60; i++) { window.__T += 33; f.step(1 / 30, 1); } }, hen);      // (the last lesson over, and her home again)
  await p.evaluate(([id, i, L]) => { const f = window.__farm, g = f.game(), h = g.bird(id); h.tk = 0; h.tl = (L - 1) << (2 * i); h.td = null; h.tdk = 0; g.save();
    const B = f.allBirds.find(x => x.gid === id), q = B.plot.frame.localToWorld(new B.root.position.constructor(0.3, 0, 2.6)); window.__cam = null; f.gameUI().close(); f.openBirdCard(B); }, [hen, i, L]);
  await p.waitForTimeout(300);
  await p.evaluate(t => { const tab = document.querySelector('.gsheet [data-btab=tricks]'); if (tab) tab.click(); }, trick); await p.waitForTimeout(200);
  const ok = await p.evaluate(t => { const x = document.querySelector(`.gsheet [data-try=${t}]`); if (!x) return null; const tx = x.textContent; x.click(); return tx; }, trick);
  console.log(k, 'button', ok);
  const n0 = n; let out = false, gone = 0;
  for (let s = 0; s < 45 * FPS; s++) {
    await step(1, hen);
    const st = await p.evaluate(id => { const f = window.__farm, B = f.allBirds.find(x => x.gid === id); return { out: !!(B && B.plot && B.plot.kind === 'stray'), job: !!f.farmerJob() }; }, hen);
    if (st.out) out = true;
    if (s > 2 * FPS) { await p.screenshot({ path: `${OUT}/f/${String(n++).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 90 }); }
    if (out && !st.out) gone++; if (gone > 1.5 * FPS || (!st.job && s > 6 * FPS)) break;
  }
  clips.push([k, n0, n]); console.log(k, 'frames', n - n0, 'said', JSON.stringify(await p.evaluate(() => window.__farm.farmer().said.slice(-6))));
}
console.log('errors', JSON.stringify(errs)); await b.close();
// one film: each clip with its caption
const CAP = { follow1: fr ? 'Suis-moi · leçon 1' : 'Follow me · lesson 1', follow2: fr ? 'Suis-moi · leçon 2' : 'Follow me · lesson 2', hop1: fr ? 'Hop, dans les bras · leçon 1' : 'Hop up · lesson 1', hop2: fr ? 'Hop, dans les bras · leçon 2' : 'Hop up · lesson 2', come1: fr ? 'Viens ici · leçon 1' : 'Come here · lesson 1', come2: fr ? 'Viens ici · leçon 2' : 'Come here · lesson 2' };
const FONT = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf', parts = [];
for (const [k, a, z] of clips) {
  if (z - a < 2) continue; const f = `${OUT}/${k}.mp4`;
  execSync(`ffmpeg -y -loglevel error -framerate ${FPS} -start_number ${a} -i ${OUT}/f/%05d.jpg -frames:v ${z - a} -vf "scale=1748:804,drawtext=fontfile=${FONT}:text='${CAP[k]}':x=28:y=h-70:fontsize=34:fontcolor=white:box=1:boxcolor=black@0.5:boxborderw=12,format=yuv420p" -c:v libx264 -crf 21 -preset veryfast ${f}.tmp.mp4 && mv ${f}.tmp.mp4 ${f}`);
  parts.push(f);
}
fs.writeFileSync(`${OUT}/list.txt`, parts.map(f => `file '${f}'`).join('\n'));
execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${OUT}/list.txt -c copy -movflags +faststart ${OUT}/lessons${fr ? '_fr' : ''}.mp4`);
console.log('film', `${OUT}/lessons${fr ? '_fr' : ''}.mp4`);

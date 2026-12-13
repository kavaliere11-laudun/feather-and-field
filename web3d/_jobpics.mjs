// (2 Dec 2026) The farmer's jobs' pictures (his card's Jobs tab: jobs/<k>.webp, 384x240): from the game itself, sideways.
// cuddle: from the first story picture (intro/1.webp: the farmer, his hens, hearts); feed: the farmer pouring the feed at a
// coop's feeder; dog: fetch with Biscuit, the ball in the air; geese: the farmer stroking Gertrude and Hector, friends.
// ./withserver.sh node _jobpics.mjs [OUT] [feed,dog,geese]
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
import { execSync } from 'child_process';
const OUT = process.argv[2] || 'jobs', ONLY = (process.argv[3] || 'feed,dog,geese').split(',');
fs.mkdirSync(OUT, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, locale: 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
const T0 = new Date('2026-06-05T10:30:00+01:00').getTime();      // (a summer's morning: no snow)
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message));
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
const close = () => p.evaluate(() => window.__farm.gameUI().close());
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:30`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
await run(0.5);
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(50) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 40; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.data.coins = 300000; g.save(); });
await run(2); await close();
// (the hint and the bubbles out of the pictures)
const tidy = () => p.evaluate(() => { const h = document.getElementById('hint'); if (h) h.hidden = true; for (const e of document.querySelectorAll('.bub, .gbub, .bubble, #topbar, .gside, .gbar')) e.style.visibility = 'hidden'; });
const snap = async (name, at, size) => {
  await p.evaluate(([x, z, s]) => window.__farm.focus(x, z, s), [at[0], at[1], size]); await run(0.9); await tidy(); await p.waitForTimeout(400);
  const raw = `${OUT}/${name}_raw.png`; await p.screenshot({ path: raw });
  // (a 1.6 frame round the middle, 384x240)
  execSync(`python3 -c "from PIL import Image; im=Image.open('${raw}').convert('RGB'); W,H=im.size; h=int(H*0.86); w=int(h*1.6); x=(W-w)//2; y=(H-h)//2; im.crop((x,y,x+w,y+h)).resize((384,240), Image.LANCZOS).save('${OUT}/${name}.webp', quality=88)"`);
  console.log('saved', name);
};
const F = () => p.evaluate(() => { const L = window.__farm.farmLife(); return L ? [L.pos.x, L.pos.z, L.task ? L.task.name : null, !!L.home] : null; });
// ---- feed: the farmer pouring at the Red Barn's feeder
if (ONLY.includes('feed')) {
  await p.evaluate(() => { const g = window.__farm.game(); for (const c of g.data.coops) { c.feed = 0; c.fedAt = Date.now(); } g.save(); });
  for (let i = 0; i < 40; i++) { const f = await F(); if (f && !f[3]) break; await run(1); }
  const ok = await p.evaluate(() => window.__farm.fillAll());
  let pour = false;
  for (let i = 0; i < 60 && !pour; i++) { await run(0.5); pour = await p.evaluate(() => { const L = window.__farm.farmLife(); const W = L && L.want; return !!(W && W.pose === 'feed'); }); }
  const f = await F(); console.log('feed', JSON.stringify(ok), pour, JSON.stringify(f));
  await snap('feed', [f[0], f[1]], 1.35);
}
// ---- dog: fetch with Biscuit, the ball in the air
if (ONLY.includes('dog')) {
  await p.evaluate(() => window.__farm.animal.buy('dog')); await run(1);
  let m = await p.evaluate(() => window.__farm.deco.state());
  if (!m.ok) { const sp = await p.evaluate(() => { const f = window.__farm; return f.deco.free('kennel', f.view.target.x, f.view.target.z); }); if (sp) { await p.evaluate(sp => window.__farm.deco.to(sp.x, sp.z), sp); await run(0.3); } }
  await p.tap('.gmove-go'); await run(1.6);
  await p.waitForFunction(() => !document.getElementById('dogname').hidden, null, { timeout: 8000 }).catch(() => {});
  if (await p.evaluate(() => !document.getElementById('dogname').hidden)) { await p.tap('#dogname-save'); await run(0.4); }
  await close(); await run(3);
  for (let i = 0; i < 60; i++) { const f = await F(); if (f && !f[3] && f[2] !== 'pen') break; await run(1); }
  await p.evaluate(() => window.__farm.fetch());
  let air = false, k = 0;
  for (let i = 0; i < 240 && !air; i++) { await run(0.25); air = await p.evaluate(() => { const D = window.__farm.dog(), L = window.__farm.farmLife(); return !!(D && L && (D.ball || {}).state === 'air' && Math.hypot(D.dog.pos.x - L.pos.x, D.dog.pos.z - L.pos.z) < 3.5); }); }
  await run(0.25);
  const at = await p.evaluate(() => { const D = window.__farm.dog(), L = window.__farm.farmLife(); return [(D.dog.pos.x + L.pos.x) / 2, (D.dog.pos.z + L.pos.z) / 2, Math.hypot(D.dog.pos.x - L.pos.x, D.dog.pos.z - L.pos.z)]; });
  console.log('dog', air, JSON.stringify(at));
  await snap('dog', at, Math.max(1.5, Math.min(2.6, at[2] * 0.7)));
}
// ---- geese: friends, the farmer stroking them
if (ONLY.includes('geese')) {
  await p.evaluate(() => { const f = window.__farm, g = f.game(); f.animal.buy('geese'); g.data.animals.geese.trust = 30; g.data.animals.geese.happy = 0; g.save(); }); await close(); await run(4);
  await p.evaluate(() => window.__farm.geeseTrust.visit());
  let stroke = false;
  for (let i = 0; i < 140 && !stroke; i++) { await run(0.5); stroke = await p.evaluate(() => { const L = window.__farm.farmLife(); return !!(L && L.want && L.want.patting); }); }
  await run(1.2);
  const at = await p.evaluate(() => { const G = window.__farm.geese(), L = window.__farm.farmLife(), g = G.geese[0]; return [(g.pos.x + L.pos.x) / 2, (g.pos.z + L.pos.z) / 2]; });
  console.log('geese', stroke, JSON.stringify(at));
  await snap('geese', at, 1.5);
}
// ---- treat (13 Dec 2026, the farmer's Treats for everyone): the farmer scattering carrots in a coop's yard, the hens rushing over
if (ONLY.includes('treat')) {
  for (let i = 0; i < 40; i++) { const f = await F(); if (f && !f[3]) break; await run(1); }
  await p.evaluate(() => { const g = window.__farm.game(); const B = g.vegBasket(); B.carrot = 30; B.straw = 12; for (const c of g.data.coops) c.treat = null; g.save(); });
  const ok = await p.evaluate(() => { const r = window.__farm.treat.all(); return r ? r.length : 0; });
  let sc = false;
  for (let i = 0; i < 80 && !sc; i++) { await run(0.4); sc = await p.evaluate(() => { const L = window.__farm.farmLife(); return !!(L && L.want && L.want.scatter > 0.45); }); }
  await run(0.3);
  const f = await F(); console.log('treat', ok, sc, JSON.stringify(f));
  await snap('treat', [f[0], f[1]], 1.35);
}
// ---- worms (13 Dec 2026, the farmer's Worms from everyone): a hen pecking worms into the farmer's hand, crouched in her yard
if (ONLY.includes('worms')) {
  for (let i = 0; i < 40; i++) { const f = await F(); if (f && !f[3] && f[2] !== 'pen') break; await run(1); }
  await p.evaluate(() => { const g = window.__farm.game(); for (const b of g.data.birds) { b.trust = 15; delete b.worm; } g.fishBag().worms = 0; g.save(); });
  const ok = await p.evaluate(() => { const r = window.__farm.worms.all(); return r ? r.length : 0; });
  let dig = false;
  for (let i = 0; i < 120 && !dig; i++) { await run(0.4); dig = await p.evaluate(() => { const L = window.__farm.farmLife(); return !!(L && L.want && /^cup/.test(L.want.pose || '')); }); }
  await run(1.6);
  const f = await F(); console.log('worms', ok, dig, JSON.stringify(f));
  await snap('worms', [f[0], f[1]], 1.2);
}
if (errs.length) console.log('page errors', errs.slice(0, 3));
await b.close();

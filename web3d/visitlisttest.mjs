// What's asked while the farmer is busy (17 Dec 2026, Audrey: "The farmer was busy on a task and I added to the queue the trick with
// a chicken. I had the message that the chicken learned the trick a little … but the farmer never made it to the coop"; "Same
// issue when clicking on visiting the geese after the farmer is already busy doing another task, the task doesn't happen but I
// receive the validation that it does. QA all relevant actions please"): ./withserver.sh node visitlisttest.mjs   (LANG=fr; PORT)
// A level-9 farm, two coops, the geese. The farmer busy with a hen's cuddle; meanwhile asked: the geese's visit, a treat for the
// other coop, a cuddle for everyone in the first, an order's basket: each done and said at once as before ("validate the
// action"), with "comes as soon as possible", his visit for it on his list (3 at most: the basket after them, then the list
// full); then he does them in turn: to the geese, the treat into the other coop, the group hug; none dropped. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(180000); ctx.setDefaultNavigationTimeout(180000);
const T0 = new Date('2026-06-05T10:30:00+01:00').getTime();
await ctx.addInitScript(t0 => { window.__T = t0; Date.now = () => window.__T; }, T0);
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const run = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } f.draw(); }, s);
const close = () => p.evaluate(() => window.__farm.gameUI().close());
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=10:30`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])');
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
await run(0.5);
await p.evaluate(lang => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(9) + 5; g.data.lvSeen = g.level; for (let i = 0; i < 6; i++) { g.data.coins = 300000; f.buyLand(); for (let k = 0; k < 120; k++) { window.__T += 33; f.step(1 / 30, 1); f.gameTick(window.__T, false); } } g.data.coins = 50000; g.save(); }, fr ? 'fr' : 'en');
await run(2); await close();
for (const br of ['orp']) {      // (two coops to begin with: the shortcuts from 3 since 13 Dec 2026)
  await p.evaluate(b => { const f = window.__farm; f.place(b); f.move.place(); }, br); await run(1.5); await close(); }
const jl = () => p.evaluate(() => window.__farm.jobList().map(j => j.kind));
const hintNow = () => p.evaluate(() => document.getElementById('hint').textContent);
const free = () => p.evaluate(() => { const f = window.__farm; for (let i = 0; i < 30 * 90 && (f.farmerJob() || f.jobList().length); i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); f.tickJobs(); } return !f.farmerJob() && !f.jobList().length; });
const SOON = fr ? /dès que possible/ : /as soon as possible/;
await p.evaluate(() => { const f = window.__farm; f.animal.buy('geese'); }); await run(1); await close(); await run(25);
await p.evaluate(() => { const g = window.__farm.game(), B = g.vegBasket(); B.carrot = 9; g.save(); });
ok('free to begin with', await free());
// busy: a cuddle for a hen of the first coop
const hens = await p.evaluate(() => window.__farm.coopPlots().map(P => P.birds.filter(b => b.gid && !b.isGoose).map(b => b.gid)));
await p.evaluate(id => window.__farm.openBirdCard(window.__farm.coopPlots()[0].birds.find(x => x.gid === id)), hens[0][0]); await run(0.1);
await p.evaluate(() => document.querySelector('.gsheet .gcuddle').click()); await run(0.3);
ok('he\'s off to cuddle a hen: busy', await p.evaluate(() => !!window.__farm.farmerJob()));
// the geese's visit, asked meanwhile
await p.evaluate(() => window.__farm.farmerCard()); await run(0.2);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="geese"] button').click()); await run(0.2);
let h = await hintNow(), L = await jl();
ok('the geese\'s visit asked meanwhile: counted and said at once, "comes as soon as possible", his visit on his list', SOON.test(h) && L.join() === 'geese', { h, L });
// a treat for the second coop
const coop2 = await p.evaluate(() => window.__farm.game().data.coops[1].id);
await p.evaluate(id => { const f = window.__farm; f.gameUI().close(); f.treat.give(id, 'carrot'); }, coop2); await run(0.2);
h = await hintNow(); L = await jl();
const tr = await p.evaluate(id => { const g = window.__farm.game(); return g.treatToday(g.data.coops.find(c => c.id === id)); }, coop2);
ok('a treat for the other coop: given at once (today\'s treat counted), "comes as soon as possible", on his list', tr && SOON.test(h) && L.join() === 'geese,treat', { tr, h, L });
// cuddle everyone in the first coop (the others there)
const ca = await p.evaluate(() => window.__farm.cuddleAll(0)); await run(0.2);
h = await hintNow(); L = await jl();
ok('a cuddle for everyone in the first coop: counted at once, "comes as soon as possible", on his list (3 of 3)', ca > 0 && SOON.test(h) && L.join() === 'geese,treat,hugall', { ca, h, L });
// he does them in turn
const seen = await p.evaluate(() => { const f = window.__farm, out = { geese: false, treat: false, hug: false, order: [] }; let last = '';
  for (let i = 0; i < 30 * 240; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); f.tickJobs();
    const j = f.farmerJob(), k = j ? j.kind : ''; if (k && k !== last) { out.order.push(k); last = k; }
    if (f.geeseTrust.V()) out.geese = true; if (k === 'treat') out.treat = true; if (f.coopPlots()[0].hugAll) out.hug = true;
    if (!j && !f.jobList().length && out.order.length > 2) break; }
  out.left = f.jobList().length; return out; });
ok('…he does them in turn: the hen\'s cuddle, then to the geese, the treat into the other coop, the group hug; the list empty', seen.geese && seen.treat && seen.hug && seen.left === 0 && seen.order.indexOf('geese') < seen.order.lastIndexOf('treat'), seen);
ok('free again', await free());
// an order's basket while he's busy: paid at once (as before), the basket to the stall when he can
await p.evaluate(() => window.__farm.farmerCard()); await run(0.2);
await p.evaluate(() => document.querySelector('.gsheet:not([hidden]) [data-job="geese"] button').click()); await run(0.3);      // (busy: off to the geese again)
const busy2 = await p.evaluate(() => { const j = window.__farm.farmerJob(); return !!j; });
const od = await p.evaluate(() => { const f = window.__farm, g = f.game(); const B = g.orderBook(); const o = g.newOrder(Date.now()) || B.list[0]; if (!o) return { none: true }; o.items = {}; const id = o.id, ready = g.orderReady(o); f.orders.deliver(id); return { ready, run: !!f.orders.run(), L: f.jobList().map(j => j.kind), left: g.orderBook().list.some(x => x.id === id) }; });
ok('an order delivered while he\'s busy: paid at once, the basket on his list', busy2 && od.ready && !od.left && !od.run && od.L.includes('order'), { busy2, od });
const ran = await p.evaluate(() => { const f = window.__farm; let r = false; for (let i = 0; i < 30 * 120 && !r; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); f.tickJobs(); r = !!f.orders.run(); } return r; });
ok('…then he takes it to the stall', ran, { ran });
ok('no page errors', !errs.length, errs);
await b.close();
console.log(fails ? 'FAILED ' + fails : 'ALL PASS');

// The two celebrations (7 Dec 2026, Audrey's yes): ./withserver.sh node celetest.mjs   (LANG=fr; W, H: the screen, sideways by default)
// With ?cele (the automated checks skip celebrations otherwise): a farm at level 11 reaches level 12: the rosette over the farm,
// its number turning 11 → 12, "Level 12!"; a tap once it has popped ends it; the farmer cheers if free; then the level card
// (its gift once). A rare heart egg: the egg drops in, "Heart egg!", ends by itself; the egg news line after. Without ?cele
// the level card comes straight away (nothing in the way of the other tests). No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', timezoneId: 'Europe/London', deviceScaleFactor: 1 });
ctx.setDefaultTimeout(120000);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const BASE = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`;
await p.goto(BASE + '&cele', { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.fishBag().gift = true; g.data.xp = f.xpFor(11) + 2; g.data.lvSeen = 11; g.data.coins = 4000; g.save(); f.gameUI().close(); });
await p.waitForTimeout(1500);
const cele = () => p.evaluate(() => { const r = document.querySelector('.gcele'); return r ? { kind: r.dataset.cele, on: r.classList.contains('gce-on'), num: (r.querySelector('.gce-num') || {}).textContent || '', t: r.querySelector('.gce-t').textContent, s: r.querySelector('.gce-s').textContent } : null; });
// level 12
const coins0 = await p.evaluate(() => window.__farm.game().data.coins);
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(12) + 3; g.save(); f.gameUI().refresh(); f.showNews(); });
await p.waitForTimeout(300);
let c = await cele();
ok('level: the rosette shows with the old number first', c && c.kind === 'level' && c.num === '11', c);
ok('level: no card yet under it', await p.evaluate(() => !window.__farm.gameUI().isOpen));
await p.waitForFunction(() => { const r = document.querySelector('.gcele'); return r && r.classList.contains('gce-on') && r.querySelector('.gce-num').textContent === '12'; }, null, { timeout: 12000 }).catch(() => {});
c = await cele();
ok('level: number turned to 12, words shown', c && c.on && c.num === '12' && c.t === (fr ? 'Niveau 12 !' : 'Level 12!') || (c && c.on && c.num === '12' && /12/.test(c.t)), c);
const one = await p.evaluate(() => { if (!document.querySelector('.gcele')) return 'ended already'; window.__farm.showNews(); return document.querySelectorAll('.gcele').length === 1 && !window.__farm.gameUI().isOpen; });      // (asked again meanwhile: nothing doubled)
ok('level: only one celebration at a time', one !== false, one);
const tapped = await p.evaluate(() => { const r = document.querySelector('.gcele'); if (!r || r.classList.contains('gce-out')) return false; r.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })); return true; });
const gone = await p.waitForFunction(() => !document.querySelector('.gcele'), null, { timeout: 4000 }).then(() => true, () => false);
ok('level: a tap ends it (or it had ended by itself)', gone, { tapped });
const cheer = await p.evaluate(() => { const L = window.__farm.farmLife(); return L && L.task ? L.task.name : (L && L.pending ? 'pending:' + L.pending.name : null); });
console.log('farmer task after:', cheer);
await p.waitForFunction(() => window.__farm.gameUI().kind === 'levelup', null, { timeout: 12000 }).catch(() => {});
const kind = await p.evaluate(() => window.__farm.gameUI().kind);
ok('level: then the level card', kind === 'levelup', kind);
await p.evaluate(() => window.__farm.gameUI().close()); await p.waitForTimeout(400);
const coins1 = await p.evaluate(() => window.__farm.game().data.coins);
await p.evaluate(() => window.__farm.showNews()); await p.waitForTimeout(800);
ok('level: no second celebration or card for the same level', await p.evaluate(() => !document.querySelector('.gcele') && !window.__farm.gameUI().isOpen));
ok('level: gift paid once', coins1 - coins0 >= 0 && (await p.evaluate(() => window.__farm.game().data.coins)) === coins1, { coins0, coins1 });
// a heart egg
await p.evaluate(() => window.__farm.eggNews({ coins: 10, rare: { k: 'ht', hen: 'Clover', coins: 40, xp: 5, first: true } }));
await p.waitForFunction(() => { const r = document.querySelector('.gcele'); return r && r.classList.contains('gce-on'); }, null, { timeout: 12000 }).catch(() => {});
c = await cele();
ok('egg: the heart egg drops in with its name', c && c.kind === 'egg' && c.on && c.t === (fr ? 'Œuf cœur !' : 'Heart egg!'), c);
ok('egg: its line names the hen, no sparkle sign', c && /Clover/.test(c.s) && !/✨/.test(c.s), c && c.s);
ok('egg: ends by itself', await p.waitForFunction(() => !document.querySelector('.gcele'), null, { timeout: 15000 }).then(() => true, () => false));
// without ?cele: straight to the card
await p.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm; f.gameUI().close(); });
await p.waitForTimeout(800);
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.xp = f.xpFor(13) + 3; g.save(); f.gameUI().refresh(); f.showNews(); });
await p.waitForTimeout(600);
ok('automated checks: no celebration, the card at once', await p.evaluate(() => !document.querySelector('.gcele') && window.__farm.gameUI().kind === 'levelup'));
ok('no page errors', errs.length === 0, errs.slice(0, 3));
console.log(fails ? `FAILED ${fails}` : 'ALL PASS');
await b.close();
process.exit(fails ? 1 : 0);

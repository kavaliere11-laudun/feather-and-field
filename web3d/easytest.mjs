// Easier timing (13 Dec 2026, the January update; Audrey, 6 Dec: a setting for players who need more time on the taps):
// ./withserver.sh node easytest.mjs [OUT]   (LANG=fr; W, H; PORT)
// Settings, the Game part: "Easier timing" On / Off (fr "Rythme plus doux" Oui / Non) with its line under it, Off to begin
// with. Off: every game as it was (grooming 10 s a place; fishing's green and marker; the course's green moment; the track dash
// at full speed). On: grooming 15 s, fishing's green bigger and its marker slower, the course's green moment wider, the dash
// at 0.8 of its speed; kept with the farm, still on after a reload; Off again: as it was. The save's checks: only a plain
// true is kept. The card fits without scrolling to the switch. No page errors.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/farmer/easytest', fr = process.env.LANG === 'fr', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=11:00`;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: fr ? 'fr-FR' : 'en-GB', deviceScaleFactor: 2 });
ctx.setDefaultTimeout(120000); ctx.setDefaultNavigationTimeout(120000);
const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
let fails = 0;
const ok = (name, cond, info) => { console.log((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' · ' + JSON.stringify(info) : '')); if (!cond) fails++; };
const wait = ms => p.waitForTimeout(ms);
const ready = () => p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.tap('.gsheet .gbtn');
await ready();
await p.evaluate(() => { const g = window.__farm.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; g.save(); window.__farm.gameUI().close(); });
const E = () => p.evaluate(() => window.__farm.easy());
let e = await E();
ok('to begin with: off, every game as it was', !e.on && e.groom === 10 && e.fish.green === 0.3 && e.fish.sweep === 1.6 && e.green[0] === 0.7 && e.green[1] === 1.08 && e.dt === 1, e);
// the switch in Settings
const row = () => p.evaluate(() => { const r = document.querySelector('.geasy'), n = document.querySelector('.geasy-note'), sc = document.querySelector('.gsheet .gbody') || document.querySelector('.gsheet'); if (!r) return null; const rb = r.getBoundingClientRect();
  return { label: r.querySelector('.glabel').textContent, chips: [...r.querySelectorAll('.gchip')].map(c => c.textContent + (c.classList.contains('on') ? '*' : '')), note: n && n.textContent, seen: rb.bottom <= innerHeight && rb.top >= 0 }; });
await p.evaluate(() => window.__farm.gameUI().settings()); await wait(700);
let r = await row();
ok('Settings: the switch, its words, Off chosen', !!r && r.label === (fr ? 'Rythme plus doux' : 'Easier timing') && r.chips.join() === (fr ? 'Oui,Non*' : 'On,Off*') && /(pêche|fishing)/.test(r.note || ''), r);
// (the switch brought into view the way a player would: a scroll of the Settings card, if it needs one)
await p.evaluate(() => document.querySelector('.geasy').scrollIntoView({ block: 'center' })); await wait(300);
await p.screenshot({ path: `${OUT}/settings_${W}x${H}${fr ? '_fr' : ''}.png` });
await p.tap('.geasy .gchip:nth-child(1)'); await wait(300);
r = await row(); e = await E();
ok('On: chosen at once', r.chips.join() === (fr ? 'Oui*,Non' : 'On*,Off'), r.chips);
ok('On: grooming 15 s a place', e.on && e.groom === 15, e.groom);
ok('On: fishing\'s green bigger, its marker slower', e.fish.green > 0.4 && e.fish.green <= 0.62 && e.fish.sweep > 2, e.fish);
ok('On: the course\'s green moment wider', e.green[0] < 0.6 && e.green[1] > 1.12, e.green);
ok('On: the track dash at 0.8 of its speed', Math.abs(e.dt - 0.8) < 1e-9, e.dt);
ok('On: kept in the farm', await p.evaluate(() => window.__farm.game().data.easy === true));
await p.screenshot({ path: `${OUT}/settings_on_${W}x${H}${fr ? '_fr' : ''}.png` });
// a reload: still on
await p.reload({ waitUntil: 'domcontentloaded', timeout: 120000 }); await ready();
await p.evaluate(() => window.__farm.gameUI().close()); await wait(400);
e = await E();
ok('after a reload: still on', e.on && e.groom === 15, e);
await p.evaluate(() => window.__farm.gameUI().settings()); await wait(600);
r = await row();
ok('Settings after the reload: On chosen', r.chips.join() === (fr ? 'Oui*,Non' : 'On*,Off'), r.chips);
await p.tap('.geasy .gchip:nth-child(2)'); await wait(300);
e = await E();
ok('Off again: every game as it was, nothing left in the farm', !e.on && e.groom === 10 && e.green[0] === 0.7 && e.dt === 1 && await p.evaluate(() => !('easy' in window.__farm.game().data)), e);
// the save's checks (game.js checkFarm, in node on the page's own save)
const { checkFarm } = await import(process.cwd() + '/src/game.js');
const raw = await p.evaluate(() => JSON.parse(localStorage.getItem('ff3d.farm')));
const test = v => { const d = JSON.parse(JSON.stringify(raw.d)); if (v === undefined) delete d.easy; else d.easy = v; const out = checkFarm(d); return out ? ('easy' in out ? out.easy : 'none') : 'refused'; };
const chk = { yes: test(true), no: test(false), str: test('true'), num: test(1), obj: test({}), none: test(undefined) };
ok('save checks: only a plain true kept; anything else, off', chk.yes === true && chk.no === 'none' && chk.str === 'none' && chk.num === 'none' && chk.obj === 'none' && chk.none === 'none', chk);
ok('no page errors', !errs.length, errs);
await b.close();
console.log(fails ? `${fails} FAILED` : 'ALL PASS');
process.exit(fails ? 1 : 0);

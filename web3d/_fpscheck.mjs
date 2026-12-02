// The smoothness readout, hidden in Settings (2 Dec 2026): three quick taps on the version line show it in the game; three more hide it
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: 874, height: 402 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: process.env.LANG === 'fr' ? 'fr-FR' : 'en-GB' });
ctx.setDefaultTimeout(120000);
const p = await ctx.newPage(); let fails = 0;
const ok = (n, c, i) => { console.log((c ? 'PASS ' : 'FAIL ') + n + (i !== undefined ? ' · ' + JSON.stringify(i) : '')); if (!c) fails++; };
await p.goto('http://localhost:' + (process.env.PORT || 8805) + '/play.html?q=0&time=11:30', { waitUntil: 'domcontentloaded', timeout: 120000 });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 120000 });
await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
const shown = () => p.evaluate(() => { const r = document.getElementById('readout'); return document.body.classList.contains('showfps') && getComputedStyle(r).display !== 'none'; });
await p.evaluate(() => { const f = window.__farm, g = f.game(); g.data.guide = { step: 5, done: true }; g.data.first = null; f.gameUI().close(); });
ok('at first: no readout in the game', !(await shown()));
await p.evaluate(() => window.__farm.gameUI().settings());
const v = p.locator('.gver'); await v.scrollIntoViewIfNeeded();
const t0 = Date.now(); const taps3 = () => p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden]) .gver'); for (let i = 0; i < 3; i++) e.click(); });      // (taps in one go: this test machine draws too slowly for real taps to come quickly)
await taps3(); const dt = Date.now() - t0;
const sync = await p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden]) .gver'); const n = document.querySelectorAll('.gver').length; return n; });
await p.waitForTimeout(400);
await p.waitForTimeout(2600); await p.screenshot({ path: '/tmp/claude-0/fps_settings' + (process.env.LANG === 'fr' ? '_fr' : '') + '.png' });      // (the readout over the card: top middle, clear of its tabs)
const over = await p.evaluate(() => { const r = document.getElementById('readout').getBoundingClientRect(), hits = [...document.querySelectorAll('.gsheet:not([hidden]) button, .gsheet:not([hidden]) [role=tab]')].filter(e => { const q = e.getBoundingClientRect(); return q.width && !(q.right < r.left || q.left > r.right || q.bottom < r.top || q.top > r.bottom); }); return hits.map(e => e.textContent.trim().slice(0, 20)); });
ok('the readout covers none of the card\'s buttons or tabs', over.length === 0, over);
ok('three quick taps on the version line: the readout shows', await shown(), await p.evaluate(() => [document.body.className, document.querySelector('.gver') && document.querySelector('.gver').textContent]).then(a => [...a, dt, sync]));
await p.evaluate(() => window.__farm.gameUI().close()); await p.waitForTimeout(1500);
await p.screenshot({ path: '/tmp/claude-0/fps_on.png' });
const txt = await p.evaluate(() => document.getElementById('readout').textContent);
ok('it reads the frame rate', /fps/i.test(txt), txt);
await p.waitForTimeout(4500); const rest = await p.evaluate(() => document.getElementById('readout').textContent);
ok('the farm left alone: it says it is resting (💤)', /💤/.test(rest), rest);
await p.evaluate(() => window.__farm.gameUI().settings()); await v.scrollIntoViewIfNeeded();
await taps3(); await p.waitForTimeout(300);
ok('three more: hidden again', !(await shown()));
await b.close(); process.exit(fails ? 1 : 0);

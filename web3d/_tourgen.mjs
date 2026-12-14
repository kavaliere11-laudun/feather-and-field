// The card audit in the iPhone's own Safari engine (14 Dec 2026: a first player's first-day card broke on an iPhone 18 Pro,
// fine in Chrome; Audrey: "make sure that's the only screen affected or that we fix the other ones too"):
//   node _tourgen.mjs   writes ../app/test/tour.js from cardaudit.mjs (its AUDIT and its list of cards, so the two stay one)
// The app's simulator check (make-www.mjs TOUR=1) puts tour.js in a test build: grandma's story skipped, the welcome, the
// five first-day cards, then every card cardaudit opens, each held 6 s with its name in a small yellow label at the top (the
// check's pictures are taken every 6 s), and what AUDIT finds written to the app's log: "FFTOUR {...}" lines.
import fs from 'fs';
const src = fs.readFileSync(new URL('./cardaudit.mjs', import.meta.url), 'utf8').split('\n');
const at = re => src.findIndex(l => re.test(l));
const a0 = at(/^const AUDIT = \(\) => \{/), a1 = src.findIndex((l, i) => i > a0 && l === '};');
const c0 = at(/^  const cards = \[/), c1 = src.findIndex((l, i) => i > c0 && l === '  ];');
const f0 = at(/^  await p\.evaluate\(\(\) => \{ const f = window\.__farm, g = f\.game\(\); f\.pause\(true\)/);
if (a0 < 0 || a1 < 0 || c0 < 0 || c1 < 0 || f0 < 0) throw new Error('cardaudit.mjs changed: AUDIT, the farm or the cards not found');
const AUDIT = src.slice(a0, a1 + 1).join('\n');
const G = 'window.__farm.game()', U = 'window.__farm.gameUI()';
const cards = eval(src.slice(c0, c1 + 1).join('\n').replace(/^  const cards = /, '(').replace(/\];\s*$/, '])'));      // (its template strings: G, U filled in)
let farm = src.slice(f0, f0 + 2).join('\n').trim().replace(/^await p\.evaluate\(/, '(').replace(/\);\s*$/, ')();');
farm = farm.replace('f.pause(true); ', '');      // (the farm left running: the pictures)
const out = `// Made by web3d/_tourgen.mjs from web3d/cardaudit.mjs: don't edit here. The simulator check only (make-www.mjs TOUR=1).
(function () {
  try { if (!localStorage.getItem('ff3d.age')) localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ }
  window.__T = Date.now();
  const HOLD = window.__tourHold || 6000, sleep = ms => new Promise(r => setTimeout(r, ms)), log = o => { try { console.log('FFTOUR ' + JSON.stringify(o)); } catch (e) { /* */ } };
  ${AUDIT.replace(/\n/g, '\n  ')}
  let tag = null;
  const label = t => { if (!tag) { tag = document.createElement('div'); tag.style.cssText = 'position:fixed;left:50%;top:1px;transform:translateX(-50%);z-index:2147483647;font:700 10px/1.2 -apple-system,sans-serif;background:#ffe600;color:#000;padding:1px 6px;border-radius:5px;pointer-events:none'; } tag.textContent = t; document.body.append(tag); };
  const settle = async () => { await sleep(150); document.getAnimations().forEach(a => { try { if (a.animationName !== 'gsken') a.finish(); } catch (e) { /* */ } }); await sleep(250); };
  const audit = (name) => { let a = null; try { a = AUDIT(); } catch (e) { log({ name, error: String(e && e.message || e) }); return true; } log({ name, W: innerWidth, H: innerHeight, kind: a && a.kind, centred: a && a.centred, R: a && a.R && a.R.map(Math.round), out: a ? a.out.filter(x => x[1] !== '🪙').slice(0, 8) : 'not open' }); return !a || a.out.some(x => x[1] !== '🪙'); };      // (🪙: the coin's hidden emoji, unseen on purpose)
  const until = async (fn, ms = 120000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = fn(); if (v) return v; } catch (e) { /* */ } await sleep(250); } return null; };
  (async () => {
    const sk = await until(() => document.querySelector('.gstory-skip'), 90000);
    if (sk) { label('story'); log({ name: 'story', W: innerWidth, H: innerHeight }); await sleep(HOLD); sk.click(); }
    const go = await until(() => document.querySelector('.gsheet.gwelcome .gsheet-body > .gbtn:not(.galt)'));
    if (!go) { log({ name: 'welcome', error: 'not seen' }); return; }
    await settle(); audit('welcome'); label('welcome'); await sleep(HOLD); go.click();
    await until(() => window.__farm && document.getElementById('loading') === null);
    for (let i = 1; i <= 5; i++) {
      await until(() => { const sh = document.querySelector('.gsheet:not([hidden])'); return sh && sh.classList.contains('gintro') && sh.querySelector('.gintro-pic img'); }, 15000);
      await until(() => { const im = document.querySelector('.gsheet.gintro .gintro-pic img'); return im && im.complete; }, 8000);
      { const sh = document.querySelector('.gsheet:not([hidden])'); if (!sh || !sh.classList.contains('gintro')) { log({ name: 'intro' + i, error: 'not open', open: sh ? sh.className : null, story: !!document.querySelector('.gstory') }); break; } }
      await settle(); audit('intro' + i); label('intro' + i); await sleep(HOLD);
      const n = [...document.querySelectorAll('.gsheet.gintro .gbtn')].find(x => !x.classList.contains('galt')); if (!n) break; n.click(); await sleep(400);
    }
    try { ${farm} } catch (e) { log({ name: 'farm', error: String(e.message || e) }); }
    const cards = ${JSON.stringify(cards)};
    for (const [name, js] of cards) {
      try { const u = window.__farm.gameUI(); if (u.isOpen || u.kind) u.close(); } catch (e) { /* */ }
      try { (0, eval)('void (' + js + ')'); } catch (e) { log({ name, error: String(e && e.message || e) }); continue; }
      await settle(); const bad = audit(name); label(name); await sleep(bad ? Math.max(HOLD, 8000) : HOLD);      // (a card with something found: long enough to be pictured)
    }
    try { window.__farm.gameUI().close(); } catch (e) { /* */ }
    label('done'); log({ name: 'done', n: cards.length });
  })();
})();
`;
fs.writeFileSync(new URL('../app/test/tour.js', import.meta.url), out);
console.log('app/test/tour.js: ' + cards.length + ' cards, ' + out.length + ' bytes');

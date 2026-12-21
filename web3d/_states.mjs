// (21 Dec 2026, Audrey: "Why do you still miss these things ?" — the dog's tile said "Play with the dog" before he was hers. The
// words of every card, as a player reads them, at five moments of a farm: level 1, 5, 8 and 10 with nothing bought, and 12 with
// the dog, the geese, the barn and the hives bought; each card's words and picture, for a read: does each line and button say
// what can be done now? Not a test.) node _states.mjs OUT   (LANG, W, H, ONLY=1,5,...)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/states', L = process.env.LANG || 'en', W = +(process.env.W || 874), H = +(process.env.H || 402);
fs.mkdirSync(OUT, { recursive: true });
const LOC = { en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', it: 'it-IT', pt: 'pt-BR' }[L];
const STATES = [[1, false], [5, false], [8, false], [10, false], [12, true]].filter(([lv]) => !process.env.ONLY || process.env.ONLY.split(',').includes(String(lv)));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const lines = [];
for (const [LV, OWN] of STATES) {
  const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: LOC, deviceScaleFactor: 1 });
  ctx.setDefaultTimeout(120000);
  await ctx.addInitScript(() => { window.__T = new Date('2026-12-22T11:00:00Z').getTime(); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&lang=${L}&nbsp`, { waitUntil: 'domcontentloaded' });
  await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
  await p.evaluate(([LV, OWN]) => {
    const f = window.__farm, g = f.game(), u = f.gameUI(); f.pause(true); for (let i = 0; i < 6 && u.isOpen; i++) u.close();
    g.data.guide = { step: 5, done: true }; g.data.xp = f.xpFor(LV) + 1; g.data.lvSeen = LV; g.data.coins = 20000;
    if (OWN) { const now = Date.now(); try { g.buyAnimal('dog', now); } catch (e) { /* */ } try { g.buyAnimal('geese', now); } catch (e) { /* */ } try { g.buyBarn(now); } catch (e) { /* */ } try { g.buyDecor('beehives'); } catch (e) { /* */ } g.data.coins = 20000; }
    g.save(); u.refresh();
  }, [LV, OWN]);
  const tag = `L${LV}${OWN ? '+owned' : ''}`;
  const grab = async (name, js, tabs) => {
    await p.evaluate(() => { const u = window.__farm.gameUI(); for (let i = 0; i < 4 && u.isOpen; i++) u.close(); });
    const err = await p.evaluate(js).then(() => null).catch(e => e.message.split('\n')[0]);
    await p.waitForTimeout(250);
    const read = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); if (!s) return null; const btns = [...s.querySelectorAll('button')].filter(x => x.offsetParent && !x.classList.contains('gx') && x.getAttribute('aria-label') !== 'Close').map(x => (x.disabled ? '[disabled] ' : '') + (x.innerText || x.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim()).filter(Boolean); return { text: s.innerText.replace(/\s*\n\s*/g, ' | '), btns }; });
    const one = async (sub) => { const r = await read(); lines.push(`${tag} · ${name}${sub ? ' / ' + sub : ''}${err ? ' (error ' + err + ')' : ''}: ${r ? r.text : '(no card)'}`); if (r) lines.push(`    buttons: ${r.btns.join(' ‖ ')}`); await p.screenshot({ path: `${OUT}/${L}_${tag}_${name}${sub ? '_' + sub : ''}.png` }); };
    await one('');
    if (tabs) for (const sel of await p.evaluate(t => [...document.querySelectorAll('.gsheet:not([hidden]) ' + t)].map((x, i) => i), tabs)) {
      const k = await p.evaluate(([t, i]) => { const x = [...document.querySelectorAll('.gsheet:not([hidden]) ' + t)][i]; if (!x) return null; x.click(); return (x.dataset.tab || x.dataset.btab || x.dataset.ftab || x.innerText || '').trim().slice(0, 14); }, [tabs, sel]);
      if (k === null) continue; await p.waitForTimeout(250); await one(k.replace(/[^\w]+/g, ''));
    }
  };
  const F = 'window.__farm', U = 'window.__farm.gameUI()', G = 'window.__farm.game()';
  await grab('farmer', `${F}.farmerCard()`, '.gchip[data-ftab], .gchip[data-tab]:not(.gfar-find)');
  await grab('shop', `${F}.shopSheet('decor')`, '.gchip[data-tab]');
  await grab('book', `${F}.bookOpen('')`, '.gchip[data-tab]');
  await grab('level', `${U}.levelSheet()`);
  await grab('coops', `${F}.coopsSheet()`);
  await grab('coop', `${F}.coopCard(0)`);
  await grab('bird', `${U}.birdCard(${G}.data.birds.find(x => x.sex === 'h'))`, '[data-btab]');
  await grab('shows', `${F}.showsSheet()`);
  await grab('jobs', `${F}.jobsSheet()`);
  await grab('pantry', `${F}.pantrySheet()`);
  await grab('land', `${F}.landCard()`);
  await grab('dock', `${U}.dockCard({ water: 'pond' }, {})`);
  await grab('fete', `${F}.fete()`);
  await grab('trainpick', `${F}.trainPick()`);
  await grab('barn', `${U}.barnSheet({})`);
  lines.push(`${tag} · page errors: ${JSON.stringify(errs.slice(0, 3))}`);
  await ctx.close();
}
fs.writeFileSync(`${OUT}/states_${L}.txt`, lines.join('\n') + '\n');
console.log(lines.length, 'lines');
await b.close();

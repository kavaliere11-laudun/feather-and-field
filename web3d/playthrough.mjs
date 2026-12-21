// A play-through of a new farm, the way a keen player would play it (7 Nov 2026, Audrey's choice after the vegetable
// garden: "Play-through"): ./withserver.sh node playthrough.mjs OUT   (LANG=fr; W, H: the screen (sideways 874 x 402);
// PORT; UNTIL: the level to stop at (10); DAYS: at most (16))
// From the story and the welcome, through the first day's guide, then a visit at 19:00 and two a day after (8:00, 19:00),
// the app opened afresh each time. At each visit, through the game's own buttons and cards: whatever card opens first
// (while you were away, a new level, a hatch...), the golden egg, the eggs, the village orders, a cuddle and the worms for
// each bird, the feeders, the wheat, the vegetable garden and a treat for each coop, the jobs, the next field, a new breed's
// coop, and a little fishing in the morning. Writes OUT/log.txt (every card's and every word's text, with the day, the
// time, the level and the coins) and a picture of each kind of card the first time it opens, each level's card, and the
// new things the first time they're seen (OUT/NNN_*.png). Ends with how far it got and any page errors. Since the second
// play-through (8 Nov 2026) it spends as a keen player would too (SHOP=0: not): the coops' next looks, the geese once the
// fox has called, the decorations, the farmer's outfits, the dog; the shows each day; the honey; the doors shut at night.
// (22 Nov 2026, Audrey: "try to play the game end to end with our 3 personas and come back with suggestions": brought up to
// date: the farm moments (a hen out, a rainy day's worms, a lost chick, Mrs Potts at the stall; RAINTAP: how many of the
// worms the player taps, 0 to 1), every bed and vegetable (the lowest in the basket sown), the beds and the second wheat field
// bought, each coop's favourite feed mixed in, the collector's shelf (SHELF=1: its breeds bought with coins, in level order),
// and a tally of every tap at each visit by kind, with how long the visit took on the farm's clock (END lines: taps {...})
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
import fs from 'fs';
const OUT = process.argv[2] || '/tmp/claude-0/farmer/playthrough', LANG = process.env.LANG || 'en', W = +(process.env.W || 874), H = +(process.env.H || 402);
const UNTIL = +(process.env.UNTIL || 10), DAYS = +(process.env.DAYS || 16);
// (10 Nov 2026, Audrey: "create 3 personas players that you will use to play the game": the same play-through as another
// kind of player. VISITS: the hours of the visits each day ("8,19"); CASTS: casts at most a visit (2), at any hour with
// ANYHOUR=1; HIT: how often a tap lands in the green (1); TIN=1: a tin of worms bought each day; KEEPFISH=1: fish kept for
// the orders; CARE=0: no cuddles; SEED: the dice)
const VISITS = (process.env.VISITS || '8,19').split(',').map(Number), CASTS = +(process.env.CASTS ?? 2), HIT = +(process.env.HIT ?? 1), TIN = process.env.TIN === '1', ANYHOUR = process.env.ANYHOUR === '1', KEEPFISH = process.env.KEEPFISH === '1';
let seed = +(process.env.SEED || 7); const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
// (15 Nov 2026, Audrey: "test the game end to end with our 3 persona again now that we have the money included": the app's
// shop stood in for (window.__fakeStore, as storetest does) when MONEY is given: what the player buys with money and
// when, "what@day[:how]" with commas: w (the first coop's winter building), wall (the nine), bag:purse|basket|sack|cart,
// trio:paint|lavender|splash|cuckoo, trios (the four), shelves; how: bought (default), cancelled, pending (a parent's yes
// awaited). Tried at each visit from that day until its button is there; each noted with its card, what was said, and the
// farm before and after. PEEK=1: once a day, where the money buttons are to be seen (no purchase).)
const MONEY = (process.env.MONEY || '').split(',').filter(Boolean).map(x => { const [what, r] = x.split('@'), [d, how] = (r || '0').split(':'); return { what, day: +d, how: how || 'bought', done: false, tries: 0 }; });
const STORE = MONEY.length > 0 || process.env.PEEK === '1', bought = [];
const RAINTAP = +(process.env.RAINTAP ?? 1), SHELFBUY = process.env.SHELF === '1';
// (13 Dec 2026, Audrey: "run our personas … mostly about fine tuning the existing": the play-through brought up to date. JOBS=0: not
// the farmer's shortcuts (Cuddle everyone, Fill every feeder, Treat everyone: his card's Jobs, as a player finds them); SUNPLAY:
// how many classes of each Sunday game a player goes in for (1: the best she can, 3: all she can; 0: none), the game itself
// stood in for by its score (PLAY: how well the player plays, 0 to 1; the course, the dash and the race are played by touch in
// their own tests); EASY=1: Easier timing switched on in Settings (its taps a little better: +0.12 on PLAY))
const JOBS = process.env.JOBS !== '0', SUNPLAY = +(process.env.SUNPLAY ?? 1), EASY = process.env.EASY === '1', PLAY = Math.min(1, +(process.env.PLAY ?? 0.75) + (EASY ? 0.12 : 0));
let taps = {}; const tally = (k, n = 1) => { taps[k] = (taps[k] || 0) + n; };
fs.mkdirSync(OUT, { recursive: true });
const LOC = { en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', it: 'it-IT', pt: 'pt-BR' }[LANG];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: LOC, timezoneId: 'Europe/London', deviceScaleFactor: 2 });
// (28 Nov 2026, the tablet QA: QA=1 puts qa-page.js in, which notes whatever's off the screen, cut, not ready or blurry as
// it comes into sight; each new problem written to the log with a picture, and all of them to OUT/qa.json at the end)
const QA = process.env.QA === '1';
if (QA) await ctx.addInitScript({ path: '/home/claude/ff-source/web3d/qa-page.js'.replace('/home/claude/ff-source/web3d', process.cwd()) });
// (29 Nov 2026: START, the first day (2026-11-09; from 2026-11-23 the fête's weeks, the winter buildings in season, snow in December))
const START = process.env.START || '2026-11-09', T0 = new Date(START + 'T10:00:00+00:00').getTime();
await ctx.addInitScript(([t0, start]) => { let t = null; try { t = sessionStorage.getItem('__T'); } catch (e) { /* */ } window.__T = +(t || t0); window.__START = start; Date.now = () => Math.floor(window.__T); { const D0 = Date; window.Date = class extends D0 { constructor(...a) { if (a.length) super(...a); else super(Math.floor(window.__T)); } static now() { return Math.floor(window.__T); } }; }      /* (13 Dec 2026: a new Date() with no time given is the farm's clock too, as on a phone: the sky, the night and which fish bite went by the computer's own clock before) */      /* (whole milliseconds, as a phone: 9 Dec 2026, a fractional clock dropped the lying snow on every reopening) */ }, [T0, START]);
if (STORE) await ctx.addInitScript(() => {
  const get = (k, d) => { try { const v = sessionStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }, set = (k, v) => sessionStorage.setItem(k, JSON.stringify(v));
  const price = id => /coins\.purse$/.test(id) ? '£0.99' : /coins\.basket$/.test(id) ? '£2.99' : /coins\.sack$/.test(id) ? '£4.99' : /coins\.cart$|winter\.all$/.test(id) ? '£9.99' : /silkie\.all$/.test(id) ? '£19.99' : /silkie\./.test(id) ? '£6.99' : '£1.99';
  window.__fakeStore = {
    products: async o => ({ products: o.ids.map(id => ({ id, price: price(id) })) }),
    owned: async () => ({ ids: get('__owned', []) }),
    buy: async o => { const how = get('__how', 'bought'), ids = get('__owned', []); if (how !== 'bought') return { state: how, ids };
      if (/\.coins\./.test(o.id)) { const n = get('__n', 1000) + 1; set('__n', n); const tx = { id: String(n), productId: o.id }; set('__open', [...get('__open', []), tx]); return { state: 'bought', ids, tx }; }
      ids.push(o.id); set('__owned', ids); return { state: 'bought', ids }; },
    restore: async () => ({ ids: get('__owned', []) }),
    pending: async () => ({ list: get('__open', []) }),
    finish: async o => { set('__open', get('__open', []).filter(t => t.id !== o.id)); return {}; },
  };
});
const p = await ctx.newPage();
const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(0, 2).join(' / ')));
const log = [], seen = new Set(); let pic = 0, lastHint = '';
const URL = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&lang=${LANG}&story&moments&basket&nbsp&clock${process.env.FIRSTDAY === '0' ? '' : '&firstday'}${process.env.TIPS === '0' ? '' : '&tips'}`;      // (firstday: the first-day pictures and the guide, as a new player has them; 20 Dec 2026, the QA of the journey: since the guide came in, the play-throughs had them off, as the tests do (main.js GUIDE_OFF))      // (clock: the farm's hour from its clock, as on a phone: the sky, the night, which fish bite; 13 Dec 2026, before it was always 12:30 under the script)      // (nbsp: French spaces as players see them, 28 Nov 2026)
let qaSeen = 0, qaAll = [], qaBusy = false;
const qaPoll = async () => {
  if (!QA) return;
  if (qaBusy) return; qaBusy = true;
  try {
    const L = await p.evaluate(() => { if (window.__qaLook) window.__qaLook(); return (window.__qa || []).slice(); }).catch(() => []); if (L.length <= qaSeen) return;
    const fresh = L.slice(qaSeen); qaSeen = L.length; qaAll = L;
    let n = '';
    if (fresh.some(q => q.how === 'now')) { n = String(++pic).padStart(3, '0'); await p.screenshot({ path: `${OUT}/${n}_qa.png`, timeout: 120000 }).catch(() => {}); }      // (a picture of it as it is now)
    for (const q of fresh) await note('QA ' + q.kind, `[${q.where}] ${q.what}` + (q.how === 'now' ? ` (picture ${n})` : ' (seen in passing)'));
  } finally { qaBusy = false; }
  fs.writeFileSync(`${OUT}/qa.json`, JSON.stringify(qaAll, null, 1));
};
const run0 = s => p.evaluate(s => { const f = window.__farm; for (let i = 0; i < s * 30; i++) { window.__T = Math.round(window.__T + 1000 / 30); f.step(1 / 30, 1); f.gameTick(window.__T, false); } sessionStorage.setItem('__T', window.__T); }, s);      // (no drawing: the test browser draws slowly; a frame is drawn just for each picture)
const run = async s => { await run0(s); await p.waitForTimeout(QA ? 200 : 0); await qaPoll(); };
const state = () => p.evaluate(() => { const f = window.__farm, g = f && f.game(), d = new Date(window.__T); if (!g || !g.data) return { day: 0, hm: '--:--', level: 0, coins: 0, xp: 0 }; return { day: Math.floor((window.__T - new Date(window.__START + 'T00:00:00Z').getTime()) / 86400e3), hm: String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0'), level: g.level, coins: g.data.coins, xp: g.data.xp }; });
const note = async (kind, text) => { const s = await state(); const line = `d${s.day} ${s.hm} L${s.level} ${s.coins}c ${s.xp}xp · ${kind}: ${String(text).replace(/\s*\n\s*/g, ' | ').slice(0, 900)}`; log.push(line); console.log(line); fs.writeFileSync(`${OUT}/log.txt`, log.join('\n') + '\n'); };
const shoot0 = async name => { await p.evaluate(() => { document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (an endless one) */ } }); window.__farm.draw(); }).catch(() => {}); await p.waitForTimeout(250); const n = String(++pic).padStart(3, '0'); await p.screenshot({ path: `${OUT}/${n}_${name}.png`, timeout: 120000 }).catch(e => console.log('(picture skipped: ' + e.message.split('\n')[0] + ')')); };
const shoot = async name => { await shoot0(name); await qaPoll(); };
const once = async (key, name) => { if (seen.has(key)) return; seen.add(key); await shoot(name); };
const hintNow = async () => { const h = await p.evaluate(() => { const e = document.getElementById('hint'); return e && e.classList.contains('on') ? e.textContent : ''; }); if (h && h !== lastHint) { lastHint = h; await note('word', h); } const gd = await p.evaluate(() => { const e = document.querySelector('.gguide:not([hidden])'); return e ? e.innerText.replace(/\s*\n\s*/g, ' | ') : ''; }); if (gd !== lastGuide) { lastGuide = gd; if (gd) await note('guide', gd); } return h; };      // (the first day's guide, each of its steps as it shows: 20 Dec 2026)
let lastGuide = '';
const cardNow = () => p.evaluate(() => { const s = document.querySelector('.gsheet:not([hidden])'); return s ? { kind: window.__farm.gameUI().kind, text: s.innerText } : null; });
const click = sel => p.evaluate(sel => { const e = document.querySelector(sel); if (!e || e.disabled) return false; e.click(); return true; }, sel);
const NEWS = /^(levelup|congrats|showres|showday|rare|fox|away|chick|notesask|acctask|basket|tip|advent|xmas)$/;      // (tip, advent, xmas: the first-time tips and Christmas' cards, 20 Dec 2026)
let inCards = false;
const act = async (secs = 1.5) => { await run(secs); await hintNow(); if (!inCards) { const c = await cardNow(); if (c && NEWS.test(c.kind)) await cards('popped up'); } };      // (a card that opens by itself mid-visit, a new level's: noted and dealt with, not closed unseen)
const safe = async (what, f) => {
  try { await f(); } catch (e) { await note('ERROR in ' + what, e.message.split('\n')[0]); }
  // (a step that left something being moved: said, and put back; the QA of 29 Nov 2026, the training ground found mid-move)
  const left = await p.evaluate(() => { const f = window.__farm, D = f && f.deco && f.deco.state(), M = f && f.move && f.move.state(); return D && D.on ? 'decoration ' + D.on : M && M.on ? 'a coop' : null; }).catch(() => null);
  if (left) { await note('QA left moving', left + ' after: ' + what); await p.evaluate(() => { const f = window.__farm; if (f.deco.state().on) f.deco.cancel(); else if (f.move.cancel) f.move.cancel(); }).catch(() => {}); await act(0.5); }
};
const load = async () => {
  await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 300000 });
  await p.evaluate(() => { const f = window.__farm; f.pause(true); f.step(1 / 30, 20); f.gameTick(window.__T); f.draw(); });
  await run(1.5);
};
// whatever cards are open: each noted (its first time pictured; each new level's), then dealt with as a player would
const cards = async (where) => { inCards = true; try { await cards1(where); } finally { inCards = false; } };
const cards1 = async (where) => {
  for (let k = 0; k < 12; k++) {
    await run(0.6);
    const c = await cardNow(); if (!c) return;
    await note('card ' + c.kind, c.text); await qaPoll();
    if (c.kind === 'levelup') { const s = await state(); await shoot('level' + s.level); }
    else await once('card:' + c.kind, 'card_' + c.kind);
    if (c.kind === 'away' && await click('.gsheet .gbtn:not(.galt)')) { await act(2); continue; }      // ("Collect all eggs")
    if (c.kind === 'levelup' && await p.evaluate(() => [...document.querySelectorAll('.gsheet .gbtn')].some(e => !e.classList.contains('galt') && e.offsetParent))) {
      const placed = await placeCoop(); if (placed) continue;
    }
    if (/^(congrats|news|showres|rare|grown)$/.test(c.kind) && await click('.gsheet .gbtn:not(.galt)')) { await act(1); continue; }
    if (c.kind === 'basket' && await click('.gsheet [data-basket=take]')) { await act(1); continue; }
    if (c.kind === 'tip' && await click('.gsheet [data-tip]')) { tally('tip'); await act(0.6); continue; }      // (a first-time tip: Got it)
    if (c.kind === 'advent' && await click('.gsheet [data-advent=take]')) { tally('stocking'); await act(1); continue; }
    if (c.kind === 'xmas' && (await click('.gsheet [data-xmas=open]') || await click('.gsheet [data-xmas=put]') || await click('.gsheet [data-xmas=ok]'))) { tally('present'); await act(1.5); if (await cardNow() && (await cardNow()).kind === 'xmas') continue; continue; }      // (the present: opened; the snowman put down if offered)      // (Mrs Potts' basket: taken)
    if (c.kind === 'showday' && await click('.gsheet .gbtn.galt')) { await act(1); continue; }      // ("Just the results")
    if (/^gintro|^intro|welcome|story/.test(c.kind)) { await click('.gsheet .gbtn:not(.galt)'); await act(0.4); continue; }
    await p.evaluate(() => window.__farm.gameUI().close()); await act(0.5);
  }
};
// a new breed's coop: "Place their coop now", then put it where the farm offers
const placeCoop = async () => {
  const has = await p.evaluate(() => { const b = [...document.querySelectorAll('.gsheet .gbtn')].find(e => !e.classList.contains('galt') && /coop|poulailler|Stall|gallinero|pollaio|galinheiro/i.test(e.textContent)); if (!b) return false; b.click(); return true; });
  if (!has) return false;
  await act(1.5);
  await once('move', 'placing_coop');
  for (let k = 0; k < 6 && !(await p.evaluate(() => window.__farm.move.state().ok)); k++) await p.evaluate(k => { const f = window.__farm, M = f.move.state(); f.move.to(M.at.x + (k % 2 ? -3 : 3), M.at.z + (k > 2 ? 3 : -3)); }, k).catch(() => {});
  await click('.gmove-go'); await act(2);
  await note('placed a coop', JSON.stringify(await p.evaluate(() => window.__farm.game().data.coops.map(c => c.breed))));
  return true;
};
const look = (x, z, size = 2.6) => p.evaluate(([x, z, s]) => { const f = window.__farm; f.lookAt(x, z, s); }, [x, z, size]);
const waitFarmer = async (max = 40) => { for (let i = 0; i < max; i++) { const busy = await p.evaluate(() => { const L = window.__farm.farmer(); return !!(L && (L.pending || (L.task && /^(pen|work|order|out)$/.test(L.task.name)))); }); if (!busy) return; await act(1); } };

// ---- spending (the second play-through, 8 Nov 2026, Audrey: "Yes" to one with the shop): what to buy, in order
const SHOP = process.env.SHOP !== '0', KEEP = 150;
const coins = () => p.evaluate(() => window.__farm.game().data.coins);
const placeIt = async (what) => {      // (a decoration or the kennel being placed: put down where the farm offers, or a step aside)
  await act(1);
  if (!(await p.evaluate(() => { const S = window.__farm.deco.state(); return !!(S && S.at); }))) { await note('could not start placing', what + ' · said: ' + await p.evaluate(() => document.getElementById('hint').textContent)); return false; }      // (no room on the land: said)
  for (let k = 0; k < 8 && !(await p.evaluate(() => window.__farm.deco.state().ok)); k++) await p.evaluate(k => { const f = window.__farm, M = f.deco.state(); f.deco.to(M.at.x + [3, -3, 0, 0, 4, -4, 4, -4][k], M.at.z + [0, 0, 3, -3, 4, 4, -4, -4][k]); }, k);
  const ok = await p.evaluate(() => window.__farm.deco.state().ok);
  await once('decplace:' + what, 'placing_' + what);
  if (!ok) { await note('could not place', what); await p.evaluate(() => window.__farm.deco.cancel()); await act(0.5); return false; }
  await click('.gmove-go'); await act(2);
  return true;
};
// (the decorations' tab clicked too since the QA of 29 Nov 2026: the shop opens on the tab it was last on)
const shopTab = async (tab) => { await p.evaluate(() => window.__farm.deco.shop()); await act(0.4); { await click(`.gsheet .gchip[data-tab="${tab}"]`); await act(0.3); } await once('shop:' + tab, 'shop_' + tab); };
const closeCard = () => p.evaluate(() => window.__farm.gameUI().close());
const farmNow = () => p.evaluate(() => { const f = window.__farm, g = f.game(), d = g.data; return { coins: d.coins, level: g.level, paid: d.paid || [], trios: d.trios || [], gift: d.gift || [], shelves: !!d.shelves, birds: d.birds.length, coops: d.coops.map(c => c.breed + (c.theme ? '(' + c.theme + ')' : '') + ':' + c.tier), basket: g.basket().length, edited: !!g.edited }; });
const moneyOpen = async (what) => {      // (the card its button is on, opened; the button's selector)
  await closeCard();
  if (what.startsWith('bag:')) { await p.evaluate(() => window.__farm.deco.shop()); await act(0.4); await click('.gsheet:not([hidden]) .gchip[data-tab="coins"]'); await act(0.3); return `.giap[data-bag="${what.slice(4)}"] .giap-buy`; }
  if (what === 'trios' || what.startsWith('trio:')) { await p.evaluate(() => window.__farm.book()); await act(0.4); return what === 'trios' ? '.giap-adopt-all' : `.giap-adopt[data-adopt="sil_${what.slice(5)}"]`; }
  if (what === 'shelves') { await p.evaluate(() => window.__farm.pantrySheet()); await act(0.3); return '[data-shelves]'; }
  await waitFarmer(25); await p.evaluate(() => window.__farm.coopCard(0)); await act(0.4); return `.gtheme button[data-themego="${what === 'wall' ? 'all' : 'pay'}"]`;
};
const btnText = sel => p.evaluate(sel => { const b = document.querySelector('.gsheet:not([hidden]) ' + sel); return b ? b.textContent : null; }, sel);
async function money() {
  const s = await state();
  for (const m of MONEY) { if (m.done || s.day < m.day) continue;
    await safe('money ' + m.what, async () => {
      await p.evaluate(h => sessionStorage.setItem('__how', JSON.stringify(h)), m.how);
      const sel = await moneyOpen(m.what), bt = await btnText(sel), c = await cardNow();
      if (bt === null) { if (!(m.tries++)) await note('money: no button yet for', `${m.what} (card ${c ? c.kind : 'none'})`); await closeCard(); return; }
      const A = await farmNow();
      await p.evaluate(sel => document.querySelector('.gsheet:not([hidden]) ' + sel).scrollIntoView({ block: 'center' }), sel); await p.waitForTimeout(300);
      await note('money card (' + m.what + ')', c ? c.text : ''); await shoot('money_' + m.what.replace(':', '_') + '_1card');
      await click('.gsheet:not([hidden]) ' + sel); await run(2);
      const said = await p.evaluate(() => document.getElementById('hint').textContent), c2 = await cardNow(), B = await farmNow();
      await note('money ' + m.how + ' (' + m.what + ')', `button "${bt}" · said "${said}" · card after: ${c2 ? c2.kind + ' "' + c2.text.replace(/\s*\n\s*/g, ' | ').slice(0, 260) + '"' : 'none'} · before ${JSON.stringify(A)} · after ${JSON.stringify(B)}`);
      await shoot('money_' + m.what.replace(':', '_') + '_2' + m.how);
      await closeCard(); await act(1);
      m.done = true; if (m.how === 'bought') bought.push(bt);
      if (m.how === 'bought' && (m.what === 'w' || m.what === 'wall')) await safe('money look', async () => { const P = await p.evaluate(() => { const q = window.__farm.gamePlots()[0].group.position; return [q.x, q.z]; }); await look(P[0], P[1], 2.4); await act(1.5); await shoot('money_' + m.what + '_3farm'); });
    });
  }
  // a trio adopted waits in the basket by the fire: its Pagoda put down (yours already)
  const rare = await p.evaluate(() => { const g = window.__farm.game(); return (g.data.gift || []).filter(b => g.rareCoops().includes(b)); });
  for (const line of rare) await safe('pagoda ' + line, async () => {
    await closeCard(); await p.evaluate(() => window.__farm.coopsSheet()); await act(0.4); const c = await cardNow(); if (c && !seen.has('coopsgift')) { seen.add('coopsgift'); await note('card coops (a trio waiting)', c.text); await shoot('money_trio_coops'); }
    await closeCard(); await p.evaluate(b => window.__farm.place(b), line); await act(1.5);
    for (let k = 0; k < 8 && !(await p.evaluate(() => window.__farm.move.state().ok)); k++) await p.evaluate(k => { const f = window.__farm, M = f.move.state(); f.move.to(M.at.x + [3, -3, 0, 0, 5, -5, 5, -5][k], M.at.z + [0, 0, 3, -3, 5, 5, -5, -5][k]); }, k).catch(() => {});
    const ok = await p.evaluate(() => window.__farm.move.state().ok);
    if (!ok) { await note('money: no room for the Pagoda', line + ' (the trio stays in the basket by the fire)'); await p.evaluate(() => window.__farm.move.cancel()); await act(0.5); return; }
    await click('.gmove-go'); await act(3); const B = await farmNow();
    await note('money: Pagoda put down', `${line} · ${JSON.stringify(B)}`);
    const P = await p.evaluate(b => { const q = window.__farm.gamePlots().find(q => q.gc.breed === b); return q ? [q.group.position.x, q.group.position.z] : null; }, line); if (P) { await look(P[0], P[1], 2.4); await act(1.5); await shoot('money_pagoda_' + line); }
  });
}
let peekDay = -1; const peeked = {};
async function peek() {      // (once a day: which money buttons a player can see, and from when)
  const s = await state(); if (s.day === peekDay) return; peekDay = s.day;
  for (const w of ['bag:purse', 'trios', 'shelves', 'w']) { if (peeked[w]) continue; await safe('peek ' + w, async () => { const sel = await moneyOpen(w), bt = await btnText(sel); if (bt !== null) { peeked[w] = s.day; await note('money button first seen', `${w}: "${bt}" on day ${s.day}, level ${s.level}`); } await closeCard(); }); }
}
async function spend() {
  // the coops' next looks, the cheapest first
  const ups = await p.evaluate(() => { const f = window.__farm, g = f.game(); return f.gamePlots().map((q, i) => { const n = g.coopNext(g.coop(q.gc.id)); return n ? { i, price: n.price, look: n.look } : null; }).filter(Boolean).sort((a, b) => a.price - b.price); });
  for (const u of ups) {
    if (await coins() < u.price + KEEP) break;
    await safe('upgrade', async () => {
      await waitFarmer(25);
      await p.evaluate(i => window.__farm.coopCard(i), u.i); await act(0.4); await once('card:coop', 'card_coop');
      const c = await cardNow(); if (c && !seen.has('uptext:' + u.look)) { seen.add('uptext:' + u.look); await note('card coop', c.text); }
      if (!(await click('.gsheet .gup .gbtn:not(.galt)'))) { await p.evaluate(() => window.__farm.gameUI().close()); return; }
      tally('coop look');
      await act(1.5);
      const why = await p.evaluate(() => { const w = document.querySelector('.gsheet .gup-why'); return w && !w.hidden ? w.textContent : ''; });
      if (why) { await note('upgrade refused', why + ' · ' + JSON.stringify(await p.evaluate(i => window.__farm.upSpot ? window.__farm.upSpot(i) : null, u.i))); await p.evaluate(() => window.__farm.gameUI().close()); return; }
      const P = await p.evaluate(i => { const q = window.__farm.gamePlots()[i].group.position; return [q.x, q.z]; }, u.i);
      await look(P[0], P[1], 2.4); await act(1); await once('look:' + u.look, 'coop_' + u.look);
    });
  }
  // (22 Nov 2026) the next bed and the second wheat field, then the collector's shelf (SHELF=1), level order
  const nb = await p.evaluate(() => { const n = window.__farm.game().bedNext(); return n && !n.locked ? n.price : null; });
  if (nb && await coins() >= nb + KEEP) await safe('bed', async () => { await p.evaluate(() => window.__farm.garden.open()); await act(0.4); if (await click('.gsheet [data-buybed]')) { tally('buy bed'); await note('bought a bed', nb); await act(1); } await p.evaluate(() => { const u = window.__farm.gameUI(); if (u.isOpen) u.close(); }); });
  const w2 = await p.evaluate(() => { const g = window.__farm.game(); return !g.data.wheat2 && g.level >= 12; });
  if (w2 && await coins() >= 1200 + KEEP) await safe('wheat2', async () => { await p.evaluate(() => window.__farm.deco.wheat.wild()); await act(0.4); await once('card:wheat2', 'card_wheat2'); if (await click('.gsheet .gbtn:not(.galt)')) { tally('buy wheat 2'); await note('bought the second wheat field', ''); await act(2); } await p.evaluate(() => { const u = window.__farm.gameUI(); if (u.isOpen) u.close(); }); });
  if (SHELFBUY) for (const sh of await p.evaluate(() => window.__farm.game().shelfList().filter(x => x.open && !x.had))) {
    if (await coins() < sh.price + 1000) break;
    await safe('shelf ' + sh.breed, async () => {
      await waitFarmer(20); await closeCard(); await p.evaluate(() => { const f = window.__farm; f.gameUI().bookTab = 'shelf'; f.book(); }); await act(0.4); await once('card:shelf', 'card_shelf');
      if (!(await click(`.gsheet .gshelf-t[data-shelf="${sh.breed}"] [data-shelfgo="coins"]`))) { await closeCard(); return; }
      tally('shelf buy'); await note('bought from the shelf', `${sh.breed} for ${sh.price}`); await act(1.5);
      for (let k = 0; k < 8 && !(await p.evaluate(() => window.__farm.move.state().ok)); k++) await p.evaluate(k => { const f = window.__farm, M = f.move.state(); f.move.to(M.at.x + [3, -3, 0, 0, 5, -5, 5, -5][k], M.at.z + [0, 0, 3, -3, 5, 5, -5, -5][k]); }, k).catch(() => {});
      if (await p.evaluate(() => window.__farm.move.state().on)) { if (await p.evaluate(() => window.__farm.move.state().ok)) { await click('.gmove-go'); await act(2); await note('placed a coop', sh.breed); } else { await note('no room for', sh.breed); await p.evaluate(() => window.__farm.move.cancel()); } }
    });
  }
  const g2 = () => p.evaluate(() => { const g = window.__farm.game(); return { level: g.level, fox: !!g.foxLast(), geese: g.animalNext('geese'), dog: g.animalNext('dog'), decor: ['flowers', 'birdbath', 'beehives', 'duckhouse', 'greenhouse'].filter(id => g.decorNext(id)), outfits: ['market', 'garden'].filter(id => g.outfitNext(id)) }; });
  let G = await g2();
  // the geese, once the fox has called
  if (G.geese && G.fox && await coins() >= 1200 + KEEP) await safe('geese', async () => { await shopTab('animals'); if (await click('.gsheet [data-animal="geese"] .gpage-go:not(.galt)')) { await act(3); await once('geese', 'geese_came'); } else await p.evaluate(() => window.__farm.gameUI().close()); });
  // the decorations, the cheapest first
  for (const id of (await g2()).decor) {
    const price = await p.evaluate(id => ({ flowers: 400, birdbath: 800, beehives: 1800, duckhouse: 3000, greenhouse: 6000 })[id], id);
    if (await coins() < price + KEEP) break;
    await safe('decor ' + id, async () => {
      await waitFarmer(20); await shopTab('decor');
      if (!(await click(`.gsheet [data-decor="${id}"] .gpage-go:not(.galt)`))) { await p.evaluate(() => window.__farm.gameUI().close()); return; }
      if (id === 'duckhouse') { await act(2); await once('duckhouse', 'duckhouse'); return; }      // (straight onto the pond)
      await placeIt(id);
    });
  }
  // the farmer's outfits
  for (const id of (await g2()).outfits) {
    const price = id === 'market' ? 1200 : 3500;
    if (await coins() < price + KEEP) break;
    await safe('outfit ' + id, async () => { await shopTab('outfits'); if (await click(`.gsheet [data-outfit="${id}"] .gpage-go:not(.galt)`)) { await p.waitForTimeout(2500); await act(3); const L = await p.evaluate(() => { const q = window.__farm.farmer().pos; return [q.x, q.z]; }); await look(L[0], L[1], 2.0); await act(0.5); await once('outfit:' + id, 'outfit_' + id); } else await p.evaluate(() => window.__farm.gameUI().close()); });
  }
  // the dog: his kennel placed, then his name (Biscuit, as it comes)
  G = await g2();
  if (G.dog && await coins() >= 4000 + KEEP) await safe('dog', async () => {
    await shopTab('animals');
    if (!(await click('.gsheet [data-animal="dog"] .gpage-go:not(.galt)'))) { await p.evaluate(() => window.__farm.gameUI().close()); return; }
    if (!(await placeIt('kennel'))) return;
    await p.waitForTimeout(2200); await act(0.5);
    if (await p.evaluate(() => !document.getElementById('dogname').hidden)) { await once('dogname', 'dog_name'); await note('dog name', await p.evaluate(() => document.getElementById('dogname').innerText)); await click('#dogname-save'); await act(1); }
    const D = await p.evaluate(() => { const d = window.__farm.dog(); return d && d.dog ? [d.dog.pos.x, d.dog.pos.z] : null; }); if (D) { await look(D[0], D[1], 2.2); await act(1); await once('dog', 'dog_came'); }
  });
}
const enterShows = async () => {
  await p.evaluate(() => window.__farm.showsSheet()); await act(0.4); await once('card:shows', 'card_shows');
  const c = await cardNow(); if (c && !seen.has('stext')) { seen.add('stext'); await note('card shows', c.text); }
  for (let k = 0; k < 3; k++) {
    const r = await p.evaluate(() => { for (const c of document.querySelectorAll('.gsheet .gshow')) { const b = [...c.children].find(x => x.matches('button.gbtn') && !x.disabled); if (b && (!b.classList.contains('galt') || c.dataset.show[0] === 'v')) { const t = b.textContent; b.click(); const G = window.__farm.groom.now(); if (G) { G.finish([0.8, 0.8, 0.7]); document.querySelector('.groom [data-groom=go]').click(); } return t; } } return null; });      // (17 Nov 2026: groomed fairly well each time)
    if (!r) break; await act(0.5);
  }
  if (await cardNow()) await p.evaluate(() => window.__farm.gameUI().close());
};

// ---- the farm moments (22 Nov 2026): a hen out, a rainy day, a lost chick, Mrs Potts at the stall; dealt with as the
// player would: the hen or chick found with a tap, the worms tapped as they come up (RAINTAP of them), Mrs Potts given
// what she asks for when there's enough (else "Not today")
const momentNow = () => p.evaluate(() => { const m = window.__farm.game().moment(); return m ? { ...m } : null; });
async function moments() {
  for (let k = 0; k < 4; k++) {
    await act(1); const m = await momentNow(); if (!m) return;
    const pill = await p.evaluate(() => window.__farm.moment.pill()); await note('moment ' + m.k, pill || '');
    if (m.k === 'hen' || m.k === 'chick') {
      const B = await p.evaluate(() => window.__farm.moment.bird()); if (B) { await look(B.at[0], B.at[1], 2.2); await run(0.4); await once('moment:' + m.k, 'moment_' + m.k); }
      await p.evaluate(() => window.__farm.moment.tap()); tally(m.k === 'hen' ? 'hen out' : 'lost chick'); await act(1);
      for (let i = 0; i < 60 && (await momentNow() || await p.evaluate(() => window.__farm.moment.seq())); i++) await act(1);
      await hintNow();
    } else if (m.k === 'rain') {
      let got = 0, seenW = new Set();
      for (let i = 0; i < 180 && (await momentNow()); i++) {
        await run(1);
        const W = await p.evaluate(() => window.__farm.rain.state().worms.filter(w => !w.pen && w.t > 0.8 && w.x > 60 && w.x < innerWidth - 60 && w.y > 60 && w.y < innerHeight - 60));
        for (const w of W) { const key = w.at.map(v => v.toFixed(1)).join(); if (seenW.has(key)) continue; seenW.add(key); if (rnd() > RAINTAP) continue;
          await p.evaluate(() => window.__farm.pause(false)); await p.touchscreen.tap(w.x, w.y); await p.waitForTimeout(120); await p.evaluate(() => window.__farm.pause(true)); got++; tally('rain worm'); }
        if (i === 6) await once('moment:rain', 'moment_rain');
      }
      await hintNow(); await note('rain over', `${got} worms tapped`);
    } else if (m.k === 'visit') {
      for (let i = 0; i < 90 && (await p.evaluate(() => window.__farm.visitor.state().phase)) !== 'wait'; i++) await act(1);
      await p.evaluate(() => window.__farm.visitor.card()); await act(0.4); const c = await cardNow(); if (c) await note('card visitor', c.text); await once('card:visit', 'card_visitor');
      if (await click('.gsheet [data-visit="give"]')) { tally('Mrs Potts'); await note('Mrs Potts', 'given'); } else { await click('.gsheet [data-visit="no"]'); tally('Mrs Potts (not today)'); await note('Mrs Potts', 'not today'); }
      for (let i = 0; i < 60 && (await momentNow()); i++) await act(1);
      await hintNow();
    } else { await act(5); }
  }
}

// ---- the latest (29 Nov 2026, Audrey: "Start an end to end QA on mobile and tablet that includes the latest update"): the
// training ground put down free from level 3 and a hen trained there by day (her laps tapped as HIT says); the fête day on
// Sundays (a bird entered for Best in show, the hen race cheered on); the greenhouse's tomatoes picked; each bird card's tabs
// looked at; once a day the dog's, the farmer's and a coop's cards (the dog's fetch played once)
const tapWorld = async (x, y, z) => { const s = await p.evaluate(([x, y, z]) => window.__farm.toScreen(x, y, z), [x, y, z]); await p.touchscreen.tap(s[0], s[1]); };
const showNow = () => p.evaluate(() => { const S = window.__farm.showDay(); return S ? { ph: S.phase, cue: S.cue ? { k: S.cue.k, tapped: S.cue.tapped, mode: S.cue.mode, n: S.cue.n } : null, cheer: !!S.cheer } : null; });
async function trainingGround() {
  const g = await p.evaluate(() => { const f = window.__farm, G = f.game(); return { open: G.feteOpen(), own: G.decorOwned('training_ground'), can: G.raceHens().some(b => G.canTrain(b)), it: (f.deco.items().find(q => q.id === 'training_ground') || {}).at || null }; });
  if (!g.open) return;
  if (!g.own) {
    await waitFarmer(20); await shopTab('decor');
    await p.evaluate(() => { const e = document.querySelector('.gsheet [data-decor="training_ground"]'); if (e) e.scrollIntoView({ block: 'center' }); }); await act(0.3); await once('shop:tg', 'shop_training_ground');
    if (!(await click('.gsheet [data-feteput="training_ground"]'))) { await note('training ground', 'no Put it down on the shelf'); await closeCard(); return; }
    if (await placeIt('training_ground')) { tally('training ground'); await note('training ground', 'put down'); }
    return;
  }
  const hr = +(await state()).hm.slice(0, 2);
  if (!g.can || !g.it || hr >= 20 || hr < 7) return;
  await waitFarmer(25); await look(g.it[0], g.it[1] + 0.3, 3.0); await act(0.5); await once('tg:farm', 'training_ground');
  await tapWorld(g.it[0], 0.3, g.it[1]); await act(0.4);
  let c = await cardNow();
  if (!c || c.kind !== 'trainpick') { await note('training ground: a tap opened', c ? c.kind : 'nothing'); await closeCard(); return; }
  await once('card:trainpick', 'card_trainpick'); if (!seen.has('tptext')) { seen.add('tptext'); await note('card trainpick', c.text); }
  if (!(await click('.gsheet [data-train]'))) { await closeCard(); return; }
  await act(0.4); c = await cardNow();
  // (30 Nov 2026: which run: the four, a different one open to her each day in turn, the harder ones as her ⚡ opens them)
  let kind = 'hurdles';
  if (c && c.kind === 'runpick') { await once('card:runpick', 'card_runpick'); if (!seen.has('rptext')) { seen.add('rptext'); await note('card runpick', c.text); }
    const open = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) button[data-run]')].map(b => b.dataset.run));
    kind = open[(await state()).day % open.length] || 'hurdles'; await click(`.gsheet [data-run="${kind}"]`); await act(0.4); c = await cardNow();
    if (kind === 'course' && c && c.kind === 'runpick') {      // (30 Nov 2026: the obstacle course's own runs, a second step)
      const sub = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) button[data-run]')].map(b => b.dataset.run));
      kind = sub[(await state()).day % Math.max(1, sub.length)] || 'hurdles'; await click(`.gsheet [data-run="${kind}"]`); await act(0.4); c = await cardNow(); } }
  if (c && c.kind === 'trainhelp') { await note('card trainhelp', c.text); await once('card:trainhelp:' + kind, 'card_trainhelp_' + kind); await click('[data-traingo]'); }
  if (kind === 'arcade') { await act(0.3); c = await cardNow();      // (30 Nov 2026: the arcade run's ten levels: the highest open one)
    if (c && c.kind === 'arclv') { await once('card:arclv', 'card_arclv'); if (!seen.has('arclvtext')) { seen.add('arclvtext'); await note('card arclv', c.text); }
      const lvs = await p.evaluate(() => [...document.querySelectorAll('.gsheet:not([hidden]) button[data-level]')].map(b => +b.dataset.level)); await click(`.gsheet [data-level="${Math.max(1, ...lvs)}"]`); } }
  for (let i = 0; i < 60 && !(await showNow()); i++) await run(0.5);
  await once('tg:run:' + kind, 'training_' + kind);
  if (kind === 'arcade') {      // (the arcade run: a tap to hop, held for a big jump, a swipe down to duck, as each thing comes; HIT: how often she's helped)
    let holdN = 0, planned = null;
    for (let i = 0; i < 3000; i++) {
      const s = await p.evaluate(() => { const S = window.__farm.showDay(); if (!S || !S.arcade) return null; const x0 = -1.6, T = S.things.filter(T => !T.done && !T.hit && T.x - T.w > x0 - 0.1).sort((a, b) => a.x - b.x)[0];
        return { ph: S.phase, air: S.air, duck: S.duck, v: S.v, T: T ? { id: T.x.toFixed(1) + T.k, ask: T.ask, gap: T.x - T.w - (x0 + 0.1), roll: T.roll || 0 } : null }; });
      if (!s || s.ph === 'end') break;
      if (holdN > 0 && --holdN === 0) await p.mouse.up();
      if (s.T && planned !== s.T.id) { planned = s.T.id; s.T.help = rnd() < HIT; }
      if (s.T && !s.air && holdN === 0 && rnd() < HIT) { const vv = Math.max(0.5, s.v) + s.T.roll;
        if (s.T.ask === 'hop' && s.T.gap < vv * 0.19 + 0.02) await p.touchscreen.tap(W / 2, H / 2);      // (the hop 80 ms after the tap)
        else if (s.T.ask === 'big' && s.T.gap < vv * 0.24 + 0.02) { await p.mouse.move(W / 2, H / 2); await p.mouse.down(); holdN = 9; }
        else if (s.T.ask === 'duck' && s.T.gap < vv * 0.2 && s.duck <= 0) { await p.mouse.move(W / 2, H / 2 - 40); await p.mouse.down(); await p.mouse.move(W / 2, H / 2 + 10, { steps: 4 }); await p.mouse.up(); } }
      await run0(1 / 30); if (i % 30 === 0) await qaPoll();
    }
    if (holdN > 0) await p.mouse.up();
  }
  let holding = false;
  for (let i = 0, plan = null; i < 6000 && kind !== 'arcade'; i++) {
    const st = await showNow(); if (!st || st.ph === 'end') break;
    const cu = st.cue;
    if (cu && cu.mode === 'weave') { if (cu.k >= 0.66 && cu.n < 4 && rnd() < HIT) await p.touchscreen.tap(W / 2, H / 2); }      // (the poles: tap-tap-tap-tap)
    else if (cu && !cu.tapped) {
      if (plan === null) plan = rnd() < HIT ? 0.88 : 0.35;
      if (cu.k >= plan) { plan = null;
        if (cu.mode === 'side') { const r = await p.evaluate(() => { const R = document.querySelector('.gtrain-ring'); return R && !R.hidden ? [parseFloat(R.style.left), parseFloat(R.style.top)] : null; }); if (r) await p.touchscreen.tap(r[0], r[1]); }      // (a cone: its ring, on the side to pass)
        else if (cu.mode === 'hold') { await p.mouse.move(W / 2, H / 2); await p.mouse.down(); holding = true; }      // (the tunnel: held)
        else await p.touchscreen.tap(W / 2, H / 2); }
    } else if (!cu) plan = null;
    if (holding && (!cu || cu.mode !== 'hold')) { await p.mouse.up(); holding = false; }
    await run0(cu ? 1 / 15 : 0.25); if (i % 20 === 0) await qaPoll();
  }
  if (holding) await p.mouse.up();
  for (let i = 0; i < 20 && (((await cardNow()) || {}).kind !== 'trainres'); i++) await run(0.5);
  c = await cardNow(); if (c) { await note('card ' + c.kind, c.text); await once('card:trainres', 'card_trainres'); }
  tally('training'); await closeCard(); await act(1);
}
// the Show barn (20 Dec 2026, for the QA of the journey: built 18 Dec): built from its own card once its level is reached and
// there are coins to spare (BARNBUY=0: never); then at each visit in its hours, the visitors' coins taken from its box and a
// bird put in each free pen from the barn's card, as a player does it (a tap on the barn, then on a free pen)
const BARNBUY = process.env.BARNBUY !== '0';
const tapBarn = async (x, y, h) => { const at = await p.evaluate(([x, y, h]) => window.__farm.barn.at(x, y, h), [x, y, h]); await look(at[0], at[2], 2.4); await run(0.8); const tp = await p.evaluate(a => window.__farm.toScreen(a[0], a[1], a[2]), at); await p.touchscreen.tap(tp[0], tp[1]); await act(0.5); };
async function showBarn() {
  const B = await p.evaluate(() => { const g = window.__farm.game(), d = new Date(Date.now()); return { open: g.barnOpen(), built: g.barnBuilt(), coins: g.data.coins, hr: d.getHours() + d.getMinutes() / 60 }; });
  if (!B.open) return;
  if (!B.built) {
    if (!BARNBUY || B.coins < 2500 + KEEP + 400) return;
    await waitFarmer(20); await closeCard(); await tapBarn(0.0, 0.0, 0.4);
    const c = await cardNow(); if (!c || c.kind !== 'barn') { await note('show barn', 'tapped the barn: no card (' + (c ? c.kind : 'none') + ')'); await closeCard(); return; }
    await once('card:barnbuy', 'card_barn_buy'); await note('card barn', c.text);
    if (!(await click('.gsheet [data-barn="buy"]'))) { await closeCard(); return; }
    tally('barn built'); await act(3); await cards('barn built'); await once('barnbuilt', 'barn_built'); return;
  }
  if (B.hr < 8.5 || B.hr > 17.5) return;
  await waitFarmer(20); await closeCard(); await tapBarn(1.4, -1.4, 0.6);
  let c = await cardNow(); if (!c || c.kind !== 'barn') { await note('show barn', 'tapped the barn: no card (' + (c ? c.kind : 'none') + ')'); await closeCard(); return; }
  await once('card:barn', 'card_barn'); if (!seen.has('barntext')) { seen.add('barntext'); await note('card barn', c.text); }
  if (await click('.gsheet [data-barn="take"]')) { tally('barn coins'); await act(0.8); }
  for (let k = 0; k < 6; k++) {
    if (!(await cardNow())) { await tapBarn(1.4, -1.4, 0.6); }
    if (!(await click('.gsheet button.gbarn-free'))) break;
    await act(0.4); await once('card:barnpick', 'card_barn_pick');
    const id = await p.evaluate(() => { const e = document.querySelector('.gsheet:not([hidden]) button[data-pick]:not(:disabled)'); return e ? e.dataset.pick : null; });
    if (!id || !(await click(`.gsheet button[data-pick="${id}"]`))) break;
    tally('barn show'); await act(1.2);
  }
  await closeCard();
}
async function feteDay() {
  const st = await p.evaluate(() => { const G = window.__farm.game(); if (!G.feteDayOn()) return null; const F = G.fd(); return { raced: !!F.race, entered: !!F.bis, bis: G.bisOpen(), runners: G.raceRunners().length }; });
  if (!st || (st.raced && (st.entered || !st.bis))) return;
  await waitFarmer(20); await closeCard(); await p.evaluate(() => window.__farm.feteDay()); await act(0.4);
  let c = await cardNow(); if (c) { await note('card ' + c.kind, c.text); await once('card:feteday', 'card_feteday'); }
  if (!st.entered && st.bis && await click('[data-fdbis]')) { tally('best in show'); await act(0.6); await hintNow(); await once('fd:bis', 'feteday_bis_entered'); }
  if (st.raced || !st.runners) { await closeCard(); return; }
  if (!(await cardNow())) { await p.evaluate(() => window.__farm.feteDay()); await act(0.3); }
  if (!(await click('[data-fdrace]'))) { await closeCard(); return; }
  await act(0.4); c = await cardNow(); if (c) { await note('card ' + c.kind, c.text); await once('card:runner', 'card_runner'); }
  if (!(await click('.gsheet [data-pick]'))) { await closeCard(); return; }
  await act(0.4); c = await cardNow();
  if (c && c.kind === 'racehelp') { await note('card racehelp', c.text); await once('card:racehelp', 'card_racehelp'); await click('[data-racego]'); }
  for (let i = 0; i < 60 && !(await showNow()); i++) await run(0.5);
  await once('fd:race', 'race');
  for (let i = 0; i < 400; i++) { const k = (await cardNow() || {}).kind; if (k === 'feterace' || !(await showNow())) break; if (rnd() < HIT) await p.touchscreen.tap(W / 2 + (i % 5) * 4, H / 2); await run0(0.2); if (i % 10 === 0) await qaPoll(); }
  for (let i = 0; i < 20 && (((await cardNow()) || {}).kind !== 'feterace'); i++) await run(0.5);
  c = await cardNow(); if (c) { await note('card ' + c.kind, c.text); await once('card:feterace', 'card_feterace'); }
  tally('race'); await closeCard(); await act(1);
}
async function tomatoes() {
  const n = await p.evaluate(() => window.__farm.deco.tomato.n()); if (!n) return;
  const at = await p.evaluate(() => (window.__farm.deco.items().find(q => q.id === 'greenhouse') || {}).at || null); if (!at) return;
  await waitFarmer(20); await look(at[0], at[1] + 0.3, 2.6); await act(0.4); await once('gh:ripe', 'greenhouse_ripe');
  await tapWorld(at[0], 0.4, at[1]); await act(0.6);
  const left = await p.evaluate(() => window.__farm.deco.tomato.n());
  if (left) { const c = await cardNow(); await note('greenhouse: a tap opened', c ? c.kind + ' ' + c.text : 'nothing'); if (c) { await once('card:greenhouse', 'card_greenhouse'); if (await click('.gsheet .gdec-pick .gbtn:not(.galt)')) await act(0.6); await closeCard(); } }
  tally('tomatoes', n); await hintNow();
}
let dailyDay = -1;
async function daily() {
  const s = await state(); if (s.day === dailyDay) return; dailyDay = s.day;
  await waitFarmer(20);
  if (await p.evaluate(() => { const d = window.__farm.dog(); return !!(d && d.dog); })) { await closeCard(); await p.evaluate(() => window.__farm.dogCard()); await act(0.4); const c = await cardNow(); if (c) { await once('card:dog', 'card_dog'); if (!seen.has('dogtext')) { seen.add('dogtext'); await note('card ' + c.kind, c.text); } if (!seen.has('fetch') && await click('.gsheet [data-dog="fetch"]')) { seen.add('fetch'); tally('fetch'); await act(10); await once('fetch', 'dog_fetch'); } } await closeCard(); }
  await closeCard(); await p.evaluate(() => window.__farm.farmerCard()); await act(0.4); { const c = await cardNow(); if (c) { await once('card:farmer', 'card_farmer'); if (!seen.has('farmertext')) { seen.add('farmertext'); await note('card ' + c.kind, c.text); } } } await closeCard();
  await p.evaluate(() => window.__farm.coopCard(0)); await act(0.4); { const c = await cardNow(); if (c) { await once('card:coop:' + s.day % 3, 'card_coop'); if (!seen.has('cooptext:' + s.level)) { seen.add('cooptext:' + s.level); await note('card ' + c.kind, c.text); } } } await closeCard();
}

let tabsSeen = false;
// ---- a visit
// the farmer's shortcuts (his card, Jobs): Cuddle everyone, Fill every feeder, Treat everyone, each when it's there
async function farmerJobs() {
  for (const k of ['cuddle', 'feed', 'treat']) {
    await waitFarmer(60); { const c = await cardNow(); if (c && c.kind !== 'farmer') await cards('before the farmer'); }
    if (((await cardNow()) || {}).kind !== 'farmer') { await p.evaluate(() => { window.__farm.gameUI().close(); window.__farm.farmerCard(); }); await act(0.4); }
    await once('card:farmer', 'card_farmer_jobs');
    const c = await cardNow(); if (c && !seen.has('fjtext:' + c.text.length)) { seen.add('fjtext:' + c.text.length); await note('card farmer', c.text); }
    if (await click(`.gsheet [data-job="${k}"] .gbtn:not(:disabled)`)) { tally('job ' + k); await act(2); await hintNow(); await waitFarmer(90); await act(1); }
  }
  if (await cardNow()) await closeCard();
}
// the Sunday games (30 Nov 2026; once a class each since 13 Dec): for each game, the best hen for the best class she can go in
// for, entered through its card (her card, the class, Enter); the game itself stood in for by its score (PLAY)
async function sundayGames() {
  if (!SUNPLAY || !(await p.evaluate(() => window.__farm.game().feteDayOn()))) return;
  for (const k of ['race', 'course', 'dash']) for (let n = 0; n < SUNPLAY; n++) {
    await waitFarmer(30); await closeCard(); await p.evaluate(() => window.__farm.feteDay()); await act(0.4);
    await once('card:feteday', 'card_feteday');
    if (!(await click(`[data-sgenter="${k}"]`))) { if (n === 0) await note('sunday ' + k, 'no Enter a hen: ' + ((await p.evaluate(k => { const t = document.querySelector(`[data-sg="${k}"]`); return t ? t.innerText.replace(/\s+/g, ' ') : ''; }, k)) || '?')); break; }
    tally('sunday enter'); await act(0.3); await once('card:sunenter:' + k, 'card_sunenter_' + k);
    const pick = await p.evaluate(k => { const G = window.__farm.game(), S = document.querySelector('.gsheet:not([hidden])'); if (!S) return null;
      const ids = [...S.querySelectorAll('button[data-sghen]')].map(t => t.dataset.sghen);
      for (const c of ['n', 'c', 'v']) for (const id of ids) if (!G.sunWhy(G.bird(id), k, c)) return { id, c };
      return null; }, k);
    if (!pick) { await note('sunday ' + k, 'no hen for a class left: ' + (await cardNow() || {}).text?.replace(/\s+/g, ' ').slice(0, 400)); await closeCard(); break; }
    await click(`[data-sghen="${pick.id}"]`); tally('sunday pick'); await run(0.1); await click(`[data-sgcls="${pick.c}"]`); await run(0.1);
    const play = Math.max(0, Math.min(100, Math.round(100 * (PLAY + (rnd() - 0.5) * 0.25))));
    const r = await p.evaluate(([id, k, c, play]) => { const G = window.__farm.game(); window.__farm.gameUI().close(); const c0 = G.data.coins; if (!G.sunGo(id, k, c)) return null; const r = G.sunDone(id, k, c, play); G.save(); return r && { ...r, name: G.bird(id).name, cost: c0 - G.data.coins + r.coins }; }, [pick.id, k, pick.c, play]);
    tally('sunday play', k === 'dash' ? 30 : k === 'course' ? 14 : 20);      // (the taps the game itself takes, about)
    await note('sunday ' + k, r ? `${r.name} in ${pick.c}: play ${play}, form ${r.form}, score ${r.score}, place ${r.place}, +${r.coins} coins (fee ${r.cost}), +${r.xp} XP${r.crown ? ', TRIPLE CROWN +' + r.crown.coins : ''}${r.sweep ? ', CLEAN SWEEP +' + r.sweep.coins : ''}` : 'not entered');
    await act(0.5);
  }
  await p.evaluate(() => window.__farm.feteDay()); await act(0.3); await once('card:feteday:after', 'card_feteday_after'); { const c = await cardNow(); if (c) await note('card feteday after', c.text); } await closeCard();
}
async function visit(first = false) {
  const s = await state(); await note('VISIT', `day ${s.day} ${s.hm}`); taps = {}; tabsSeen = false; const t0 = await p.evaluate(() => window.__T);
  await cards('opening');
  // (20 Dec 2026, the QA of the journey: the first day's guide followed as a new player does, its step done as it asks: the
  // clipboard for Today's jobs, the coins for the shop; the other steps come in the visit's own round)
  await safe('guide', async () => {
    const k = await p.evaluate(() => window.__farm.game().guideStep()); if (!k) return;
    if (k === 'jobs') { await p.evaluate(() => window.__farm.jobsSheet()); tally('guide'); await act(0.6); await closeCard(); await act(0.4); }
    else if (k === 'shop') { await p.evaluate(() => window.__farm.shopSheet()); tally('guide'); await act(0.6); await closeCard(); await act(0.4); }
  });
  // (20 Dec 2026: Christmas: the stocking on the porch, 1 to 24 December, and the present after: tapped from its tag by the coins)
  await safe('christmas', async () => {
    if (!(await p.evaluate(() => { const e = document.querySelector('.gmom'); return !!e && !e.hidden && /🧦|🎁/.test(e.textContent); }))) return;
    await click('.gmom'); tally('christmas'); await act(0.8); await cards('christmas');
  });
  await safe('moments', moments);
  const g = () => p.evaluate(() => { const f = window.__farm, G = f.game(); return { level: G.level, coins: G.data.coins, coops: G.data.coops.map(c => ({ id: c.id, eggs: c.eggs, feed: G.feedLeft(c) })), birds: G.data.birds.map(b => b.id), fish: G.fishOpen('pond'), worms: G.worms(), hunt: f.hunt.at(), ordersReady: G.ordersReady(), garden: G.data.garden ? [0, 1, 2].map(i => G.bedStage(i)) : null, veg: G.data.garden ? { ...G.data.garden.veg } : null, wheat: G.wheatStage(), sale: G.landForSale(), jobs: G.jobsReady() }; });
  let S = await g();
  // the golden egg
  if (S.hunt) await safe('golden egg', async () => { await look(S.hunt[0], S.hunt[1], 2.2); await run(0.3); await once('hunt', 'golden_egg'); await p.evaluate(() => window.__farm.hunt.tap()); tally('golden egg'); await act(1.5); });
  // the eggs
  for (let i = 0; i < S.coops.length; i++) if (S.coops[i].eggs) await safe('eggs', async () => { await p.evaluate(i => window.__farm.collectAt(i), i); tally('eggs'); await act(1.2); });
  // the pantry (10 Nov 2026): what the orders don't want, sold shelf by shelf (the grain kept for the feeders)
  await safe('pantry', async () => { await p.evaluate(() => window.__farm.pantrySheet()); await act(0.3); for (let k = 0; k < 8; k++) { const sold = await p.evaluate(() => { const q = [...document.querySelectorAll('.gpan-r [data-sell]:not([data-all])')].find(x => x.closest('.gpan-r').dataset.shelf !== 'grain'); if (q) q.click(); return !!q; }); if (!sold) break; tally('pantry sell'); await act(0.3); } await p.evaluate(() => { const u = window.__farm.gameUI(); if (u.isOpen && u.kind === 'pantry') u.close(); }); });
  // the apple eggs under the Gluttons' apple trees
  const apples = await p.evaluate(() => { const f = window.__farm; return f.gamePlots().map((q, i) => { const A = f.apples.of(i); return A && A.egg && A.egg.visible ? i : -1; }).filter(i => i >= 0); });
  for (const i of apples) await safe('apple egg', async () => { const P = await p.evaluate(i => { const e = window.__farm.apples.of(i).egg; e.updateWorldMatrix(true, false); const m = e.matrixWorld.elements; return [m[12], m[14]]; }, i); await look(P[0], P[1], 2.2); await once('apple', 'apple_egg'); await p.evaluate(i => window.__farm.apples.eggTap(i), i); tally('apple egg'); await act(1); });
  await cards('after eggs');
  // the village orders
  S = await g();
  if (S.ordersReady) await safe('orders', async () => {
    await click('.gordbtn'); await act(0.4); await once('orders', 'orders_card');
    const c = await cardNow(); if (c) await note('card orders', c.text);
    if (await click('.gsheet [data-ord=deliver]')) { tally('orders'); await act(2); for (let i = 0; i < 40 && await p.evaluate(() => !!window.__farm.orders.run()); i++) await act(1); }
    else await p.evaluate(() => window.__farm.gameUI().close());
  });
  if (JOBS) await safe('farmer jobs', farmerJobs);
  // a cuddle (and the worms) for each bird, the farmer's visits one after another
  for (const id of S.birds) await safe('cuddle', async () => {
    await waitFarmer(25);
    { const c = await cardNow(); if (c && c.kind !== 'bird') await cards('before a cuddle'); }
    const r = await p.evaluate(id => { const f = window.__farm, B = f.allBirds.find(x => x.gid === id); if (!B || !B.root.visible) return null; f.gameUI().close(); f.openBirdCard(B); return { cuddle: !!document.querySelector('.gsheet .gcuddle'), worms: !!document.querySelector('.gsheet button[data-worms=ask]'), treat: !!document.querySelector('.gsheet [data-treat]') }; }, id);
    if (!r) return;
    await once('card:bird', 'card_bird');
    if (!tabsSeen) { tabsSeen = true; for (const k of await p.evaluate(() => [...document.querySelectorAll('.gsheet [data-btab]')].map(t => t.dataset.btab))) { await click(`.gsheet [data-btab="${k}"]`); await run(0.3); await once('card:bird:' + k, 'card_bird_' + k); } await click('.gsheet [data-btab="about"]'); }      // (29 Nov 2026: her card's tabs, each looked at)
    if (r.cuddle) { await click('.gsheet .gcuddle'); tally('cuddle'); await act(1); }
    else if (r.worms) { await click('.gsheet button[data-worms=ask]'); tally('worms'); await act(1); }
    else await p.evaluate(() => window.__farm.gameUI().close());
  });
  await waitFarmer(30); await cards('after cuddles');
  // the feeders
  S = await g();
  for (let i = 0; i < S.coops.length; i++) if (S.coops[i].feed < 0.4) await safe('feeder', async () => { await waitFarmer(20); await p.evaluate(i => window.__farm.feederCard(i), i); await act(0.4); await once('card:feeder', 'card_feeder'); const c = await cardNow(); if (c) await note('card feeder', c.text); if (!(await click('.gsheet .gbtn:not(.galt):not([data-mix])'))) await p.evaluate(() => window.__farm.gameUI().close()); else tally('feeder'); await act(1.5); });
  // each coop's favourite feed (15 Nov 2026), mixed in whenever there are enough of its vegetable
  for (let i = 0; i < S.coops.length; i++) await safe('favourite', async () => {
    const can = await p.evaluate(id => { const G = window.__farm.game(), s = G.favState(G.coop(id)); return s && s.state === 'can'; }, S.coops[i].id); if (!can) return;
    await waitFarmer(20); await p.evaluate(i => window.__farm.feederCard(i), i); await act(0.4); await once('card:fav', 'card_feeder_fav');
    if (await click('.gsheet [data-mix]')) { tally('favourite feed'); await act(1.5); } else await p.evaluate(() => window.__farm.gameUI().close());
  });
  // the wheat
  for (const k of [0, 1]) for (let w = 0; w < 2; w++) { const st = await p.evaluate(k => { const G = window.__farm.game(); return G.wheat(k) ? G.wheatStage(Date.now(), k) : null; }, k); if (st !== 'ripe' && st !== 'soil') break;
    await safe('wheat', async () => { await waitFarmer(30); await p.evaluate(k => window.__farm.deco.wheat.tap(k), k); await act(0.6); const c = await cardNow(); if (c) { await note('card ' + c.kind, c.text); await once('card:wheat', 'card_wheat'); if (!(await click('.gsheet .gbtn:not(.galt)'))) await p.evaluate(() => window.__farm.gameUI().close()); else tally('wheat'); } else tally('wheat'); await act(2); }); }
  // the vegetable garden (22 Nov 2026: every bed, every vegetable its level has opened): what's ripe picked, each empty bed
  // sown with what the basket has least of (the longest of those at the last visit of the day), each from its own card;
  // then a treat for each coop
  if (S.garden) await safe('garden', async () => {
    const at = await p.evaluate(() => window.__farm.garden.mid(1)); await look(at[0], at[2], 3.2); await run(0.3);
    await once('garden', 'garden');
    const beds = await p.evaluate(() => window.__farm.game().garden().beds.length);
    const hr = +(await state()).hm.slice(0, 2), last = VISITS.every(h => h <= hr);
    for (let i = 0; i < beds; i++) {
      const st = await p.evaluate(i => window.__farm.game().bedStage(i), i);
      if (st !== 'ripe' && st !== 'empty') continue;
      await p.evaluate(i => window.__farm.garden.bedCard(i), i); await act(0.3); await once('card:bed:' + st, 'card_bed_' + st);
      if (st === 'ripe') { if (await click(`.gsheet [data-pick="${i}"]`)) tally('garden pick'); await act(0.6); }
      const st2 = await p.evaluate(i => window.__farm.game().bedStage(i), i);
      if (st2 === 'empty') {
        if (!(await cardNow())) { await p.evaluate(i => window.__farm.garden.bedCard(i), i); await act(0.3); }
        const k = await p.evaluate(last => { const G = window.__farm.game(), B = G.vegBasket(), ks = [...document.querySelectorAll('.gsheet [data-sow]:not(:disabled)')].map(e => e.dataset.sow);
          const grow = { carrot: 1, straw: 3, pump: 8, lettuce: 0.5, peas: 2, corn: 4, beet: 5, sunf: 6 }; ks.sort((a, b) => (B[a] || 0) - (B[b] || 0) || (last ? grow[b] - grow[a] : grow[a] - grow[b])); return ks[0] || null; }, last);
        if (k && await click(`.gsheet [data-sow="${k}"]`)) { tally('garden sow'); if (!seen.has('sowk:' + k)) { seen.add('sowk:' + k); await note('sowed', k); } }
        await act(0.6);
      }
      await p.evaluate(() => { const u = window.__farm.gameUI(); if (u.isOpen) u.close(); });
    }
    S = await g();
    for (const c of S.coops) {
      const best = await p.evaluate(id => { const G = window.__farm.game(), c = G.coop(id), B = G.vegBasket(); return Object.keys(B).sort((a, b) => (B[b] || 0) - (B[a] || 0)).find(k => G.treatCan(c, k)) || null; }, c.id);
      if (!best) continue;
      await waitFarmer(25);
      await p.evaluate(id => window.__farm.treat.card(id), c.id); await act(0.4); await once('card:treat', 'card_treat');
      const t = await cardNow(); if (t && !seen.has('ttext')) { seen.add('ttext'); await note('card treat', t.text); }
      if (await click(`.gsheet [data-give="${best}"]`)) { tally('treat'); await act(3); if (!seen.has('treatpen')) { const P = await p.evaluate(id => { const f = window.__farm, q = f.gamePlots().find(x => x.gc.id === id); return q ? [q.group.position.x, q.group.position.z] : null; }, c.id); if (P) { for (let k = 0; k < 20 && !(await p.evaluate(() => !!window.__farm.farmer().pen)); k++) await act(1); await act(4); await look(P[0], P[1], 2.2); await once('treatpen', 'treat_in_pen'); } } }
      else await p.evaluate(() => window.__farm.gameUI().close());
    }
  });
  // the jobs
  S = await g();
  if (S.jobs) await safe('jobs', async () => { await p.evaluate(() => window.__farm.jobsSheet()); await act(0.4); await once('card:jobs', 'card_jobs'); const c = await cardNow(); if (c) await note('card jobs', c.text); for (let k = 0; k < 3; k++) { if (!(await p.evaluate(() => { const e = [...document.querySelectorAll('.gsheet .gsmallbtn:not([data-fetesee]):not([data-feteput])')].find(x => !x.disabled); if (!e) return false; e.click(); return true; }))) break; tally('jobs'); await act(0.6); }
    // (the fête's keepsake won: seen from the jobs, put down as a player would, since the QA of 29 Nov 2026: it had been left mid-move)
    if (await click('.gsheet [data-fetesee]')) { await act(0.4); await once('card:fete', 'card_fete'); const ks = await p.evaluate(() => { const e = document.querySelector('.gsheet [data-feteput]'); return e ? e.dataset.feteput : null; });
      if (ks && await click('.gsheet [data-feteput]')) { if (await placeIt(ks)) { tally('keepsake'); await note('keepsake put down', ks); } } }
    await p.evaluate(() => window.__farm.gameUI().close()); });
  // the next field
  S = await g();
  if (S.sale && S.coins >= S.sale.price + 60) await safe('land', async () => { await p.evaluate(() => window.__farm.landCard()); await act(0.4); await once('card:land', 'card_land'); const c = await cardNow(); if (c) await note('card land', c.text); if (await click('.gsheet .gbtn:not(.galt)')) tally('land'); await act(2); });
  // spending, as a keen player would (SHOP=0: not): the coops' next looks first, then the geese (once the fox has called),
  // the decorations, the farmer's outfits, the dog; always keeping some coins back for feed and seed
  if (STORE) { await safe('peek', peek); await safe('money', money); }
  if (SHOP) await safe('show barn', showBarn);      // (before the rest of the spending: the new building a player goes for at level 8)
  if (SHOP) await spend();
  // the shows: the best bird in each show with a fair chance (the village show anyway: it's cheap)
  if (SHOP) await safe('shows', enterShows);
  // the honey
  if (SHOP && await p.evaluate(() => { const h = window.__farm.deco.honey.state(); return !!h.bub; })) await safe('honey', async () => { await waitFarmer(25); const at = await p.evaluate(() => { const it = window.__farm.deco.items().find(x => x.id === 'beehives'); return it && it.at; }); if (at) { await look(at[0], at[1], 2.6); await once('honeypot', 'honey_pot'); } await p.evaluate(() => { const b = document.querySelector('.gbub.ghoney'); if (b) b.click(); else window.__farm.deco.honey.tap(); }); await act(1); for (let i = 0; i < 20 && await p.evaluate(() => !!window.__farm.deco.honey.state().work); i++) await act(1); });
  // the latest (29 Nov 2026)
  await safe('fete day', feteDay); await safe('sunday games', sundayGames); await safe('training ground', trainingGround); await safe('tomatoes', tomatoes); await safe('daily cards', daily);
  // the doors shut at night, once the fox has called (as his card says)
  if (SHOP && (await state()).hm >= '17:00' && await p.evaluate(() => !!window.__farm.game().foxLast())) await safe('doors', async () => {
    await waitFarmer(20); await act(20);      // (everyone in for the night)
    const n = await p.evaluate(() => window.__farm.gamePlots().length);
    for (let i = 0; i < n; i++) { const d = await p.evaluate(i => window.__farm.doorOf(i), i); if (d && d.goal === 1) { await p.evaluate(i => window.__farm.doorTapAt(i), i); await act(0.5); const t = await p.evaluate(() => document.getElementById('tag').textContent); if (!seen.has('door:' + t)) { seen.add('door:' + t); await note('door', t); } } }
  });
  // a new breed waiting for its coop
  const wait = await p.evaluate(() => window.__farm.game().waitingCoops());
  if (wait.length) await safe('coop', async () => { await p.evaluate(b => window.__farm.place(b), wait[0]); await act(1.5); await once('move', 'placing_coop'); for (let k = 0; k < 6 && !(await p.evaluate(() => window.__farm.move.state().ok)); k++) await p.evaluate(k => { const f = window.__farm, M = f.move.state(); f.move.to(M.at.x + (k % 2 ? -3 : 3), M.at.z + (k > 2 ? 3 : -3)); }, k).catch(() => {}); await click('.gmove-go'); await act(2); await note('placed a coop', wait[0]); });
  // a little fishing in the morning (two casts)
  S = await g();
  if (TIN && S.fish && !(await p.evaluate(() => window.__farm.game().tinToday())) && S.coins >= 120) await safe('tin', async () => { await p.evaluate(() => window.__farm.dockCard()); await act(0.4); await click('.gsheet button[data-fish=tin]'); await act(0.4); await p.evaluate(() => { const u = window.__farm.gameUI(); if (u.isOpen) u.close(); }); });
  S = await g();
  if (CASTS > 0 && S.fish && S.worms > 0 && (first || ANYHOUR || (await state()).hm < '12:00')) await safe('fishing', async () => {
    await waitFarmer(25);
    const t0 = await p.evaluate(() => window.__T);
    await p.evaluate(() => { const f = window.__farm, D = f.dock(); if (D) f.focus(D.stand[0], D.stand[1], f.viewAt()[2]); }); await act(0.8);      // (a player turns the view to the dock and taps it: the view stays where they leave it)
    await p.evaluate(() => window.__farm.dockCard()); await act(0.4); await once('card:dock', 'card_dock');
    if (!(await click('.gsheet button[data-fish=go]'))) { await p.evaluate(() => window.__farm.gameUI().close()); return; }
    for (let i = 0; i < 90 && (await p.evaluate(() => (window.__farm.fishing() || {}).state)) !== 'ready'; i++) { await act(1); const c = await cardNow(); if (c && c.kind === 'fishhelp') { await note('card fishhelp', c.text); await once('card:fishhelp', 'card_fishhelp'); await click('.gsheet button[data-fhelp=ok]'); } }
    await note('fishing', 'on the dock ready after ' + Math.round(((await p.evaluate(() => window.__T)) - t0) / 1000) + ' s');
    await once('fishready', 'fishing_ready');
    let got = 0, lost = 0;
    for (let k = 0; k < CASTS; k++) {
      if ((await p.evaluate(() => window.__farm.game().worms())) < 1) break;
      await p.evaluate(() => { const f = window.__farm, D = f.dock(), F = f.fishing(); return F.tapWater(D.stand[0] + Math.sin(D.face + 0.3) * 2.6, D.stand[1] + Math.cos(D.face + 0.3) * 2.6); }); await act(0.5);
      for (let i = 0; i < 100 && (await p.evaluate(() => window.__farm.fishing().state)) !== 'bite'; i++) await run(0.25);
      await once('fishbite', 'fishing_bite');
      for (let t = 0; t < 3 && (await p.evaluate(() => window.__farm.fishing().state)) === 'bite'; t++) {      // (up to three taps: in the green, or not)
        const hit = rnd() < HIT;
        await p.evaluate(hit => { const F = window.__farm.fishing(), G = F.fight(); const x = hit ? F.g0 + G.green / 2 : (F.g0 > 0.5 ? F.g0 - 0.2 : F.g0 + G.green + 0.2); F.bt = x * G.sweep; F.press(true); }, hit); await run(0.4);
      }
      if ((await p.evaluate(() => window.__farm.fishing().state)) === 'ready') { lost++; await hintNow(); continue; }
      for (let i = 0; i < 40 && !(await cardNow()); i++) await act(0.5);
      const c = await cardNow(); if (c) { got++; await note('card ' + c.kind, c.text); await once('card:fish', 'card_fish'); if (!(await click('.gsheet button[data-fish=keep]'))) { await click('.gsheet button[data-fish=stop]') || await p.evaluate(() => window.__farm.gameUI().close()); break; } await act(0.6); for (let i = 0; i < 30 && (await p.evaluate(() => window.__farm.fishing().state)) !== 'ready'; i++) await act(0.5); }
    }
    if (await p.evaluate(() => !!window.__farm.fishing() && window.__farm.fishing().state !== 'off')) { await p.evaluate(() => { const F = window.__farm.fishing(); if (F.stop) F.stop(); }); }
    for (let i = 0; i < 12; i++) { await act(1); const c = await cardNow(); if (c && c.kind === 'catch') { await note('card catch', c.text); await once('card:catch', 'card_catch'); if (KEEPFISH) await click('.gsheet button[data-keep="0"]'); await click('.gsheet button[data-catch=sell]'); await act(0.5); break; } }
    await note('fishing done', `${got} caught, ${lost} got away; species so far ${await p.evaluate(() => Object.keys(window.__farm.game().fishBag().got).length)} of 20; worms left ${await p.evaluate(() => window.__farm.game().worms())}`);
    await act(2);
  });
  await safe('moments', moments);
  await cards('end of visit');
  const e = await state(), mins = Math.round(((await p.evaluate(() => window.__T)) - t0) / 60000), n = Object.values(taps).reduce((a, b) => a + b, 0);
  await note('END', `level ${e.level}, ${e.coins} coins, ${e.xp} XP · ${n} taps in ${mins} min on the farm's clock · taps ${JSON.stringify(taps)}`);
}

// ---- the start: the story, the welcome, the first day's pictures, the guide
await p.goto(URL, { waitUntil: 'domcontentloaded', timeout: 120000 });
for (let k = 0; k < 20; k++) {      // (grandma's story: its own pages, Next on each; then the welcome card)
  await p.waitForTimeout(1500);
  const st = await p.evaluate(() => { const g = document.querySelector('.gstory:not(.out)'); return g && !g.hidden && g.getClientRects().length && getComputedStyle(g).display !== 'none' ? g.querySelector('.gstory-text').textContent : null; }).catch(() => null);
  if (st) { await note('story', st); await shoot('story_' + k); await click('.gstory-next'); continue; }
  const c = await cardNow(); if (!c) { if (await p.evaluate(() => !!window.__farm && document.getElementById('loading') === null)) break; continue; }
  await note('start ' + c.kind, c.text); await once('start:' + c.kind + k, 'start_' + c.kind + '_' + k);
  if (c.kind === 'welcome') { await click('.gsheet .gbtn:not(.galt)'); break; }
  await click('.gsheet .gbtn:not(.galt)');
}
await load();
// the first day's pictures (the intro cards) and the guide's steps, as the arrow says
for (let k = 0; k < 8; k++) { const c = await cardNow(); if (!c) break; await note('intro ' + c.kind, c.text); await once('intro' + k, 'intro_' + k); await p.evaluate(() => { const n = [...document.querySelectorAll('.gsheet .gbtn')].find(x => !x.classList.contains('galt')); if (n) n.click(); }); await act(0.6); }
await note('guide', await p.evaluate(() => { const e = document.querySelector('.gguide'); return e ? e.innerText : '(no guide card)'; }));
await shoot('guide_1');
if (EASY) { await p.evaluate(() => window.__farm.gameUI().settings()); await run(0.4); await p.evaluate(() => { const e = document.querySelector('.geasy'); if (e) e.scrollIntoView({ block: 'center' }); }); if (await click('.geasy .gchip:nth-child(1)')) { tally('settings easy'); await note('settings', 'Easier timing on'); await once('settings:easy', 'settings_easy'); } await closeCard(); }
await visit(true);
await note('guide after the first visit', await p.evaluate(() => { const e = document.querySelector('.gguide'); return e ? e.innerText : '(no guide card)'; }));
// then 19:00 the first day, and 8:00 and 19:00 after: the app opened afresh each time
const day0 = new Date(START + 'T00:00:00Z').getTime();
const times = VISITS.filter(h => h > 12).map(h => day0 + h * 3600e3); for (let d = 1; d <= DAYS; d++) for (const h of VISITS) times.push(day0 + d * 86400e3 + h * 3600e3);
for (const t of times) {
  if ((await state()).level >= UNTIL) break;
  await p.evaluate(t => { window.__T = Math.max(window.__T, t); sessionStorage.setItem('__T', window.__T); }, t);
  await p.reload({ waitUntil: 'domcontentloaded', timeout: 300000 }); await load(); lastHint = '';
  await visit(false);
}
const s = await state();
if (STORE) await note('MONEY', `bought: ${JSON.stringify(bought)} · never done: ${JSON.stringify(MONEY.filter(m => !m.done).map(m => m.what))} · first seen: ${JSON.stringify(peeked)} · farm ${JSON.stringify(await farmNow())}`);
await qaPoll();
await note('DONE', `day ${s.day}, level ${s.level}, ${s.coins} coins; page errors: ${JSON.stringify(errs)}${QA ? '; QA problems: ' + qaAll.length : ''}`);
await b.close();

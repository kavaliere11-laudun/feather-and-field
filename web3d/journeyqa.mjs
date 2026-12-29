// The messages a player meets as the farm opens, in farm time (29 Dec 2026, Audrey: "Make sure the messages are here at the right time,
// showing the right way, that everything is clear, not overloaded"): ./withserver.sh node journeyqa.mjs OUT  (LANG, W, H, FARM: a save's
// file, or none: the big test farm; AWAYH: hours away; SECS: how long he watches; TIPS=1). Each card that opens by itself (closed by its
// main button after 3 s), each word: when, how long, how long it takes to read (15 letters a second and one second more), whether it was
// over a card, or cut short by another. Writes OUT/timeline.json; prints the count of cards before the farm is free, and the words too short.
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs'; import fs from 'fs';
const L = /^(fr|de|es|it|pt)$/.test(process.env.LANG || '') ? process.env.LANG : 'en', W = +(process.env.W || 874), H = +(process.env.H || 402), OUT = process.argv[2] || '/tmp/journey', SECS = +(process.env.SECS || 90), AWAYH = +(process.env.AWAYH || 11); fs.mkdirSync(OUT, { recursive: true });
const S = JSON.stringify(JSON.parse(fs.readFileSync(process.env.FARM || '../app/test/farm30.json')).ls);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: { en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', it: 'it-IT', pt: 'pt-BR' }[L], timezoneId: 'Europe/London' }); ctx.setDefaultTimeout(200000);
await ctx.addInitScript(s => { if (!localStorage.getItem('ff3d.farm')) { const j = JSON.parse(s); for (const k in j) localStorage.setItem(k, typeof j[k] === 'string' ? j[k] : JSON.stringify(j[k])); } }, S);
const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
const url = `http://localhost:${process.env.PORT || 8770}/play.html?q=0&time=09:00&moments${process.env.TIPS === '0' ? '' : '&tips'}`;
await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__farm && !document.getElementById('loading'));
// everything a morning can hold: a night away, the shows judged, hens on their eggs, chicks born and grown, a level just reached, a basket
await p.evaluate(h => { const f = window.__farm, g = f.game(); f.pause(true); while (f.gameUI().isOpen) f.gameUI().close(); const now = Date.now(), hens = c => g.data.birds.filter(x => x.coop === c.id && x.sex === 'h'), C = g.data.coops.filter(c => hens(c).length); for (const c of C) c.brood = null;
  if (C[0]) C[0].brood = { hen: hens(C[0])[0].id, start: now - 2 * 3600e3, n: 3, hatched: false }; if (C[1]) C[1].brood = { hen: hens(C[1])[0].id, start: now - 3 * 3600e3, n: 2, hatched: false }; g.save(); if (f.deco && f.deco.away) f.deco.away.at(now - h * 3600e3); }, AWAYH);
const log = await p.evaluate(async secs => {
  const f = window.__farm, ui = f.gameUI(), out = { cards: [], words: [], free: null }, hint = document.getElementById('hint'); let t = 0, card = null, word = null; const wait = ms => new Promise(r => setTimeout(r, ms));
  const sheet = () => document.querySelector('.gsheet:not([hidden])');
  while (t < secs) {
    f.step(1 / 15, 2); t += 2 / 15; if (Math.round(t * 7.5) % 8 === 0) { f.gameTick(Date.now(), false); if (!ui.isOpen) f.showNews(); }
    const open = ui.isOpen, k = open ? ui.kind : null, s = sheet();
    if (open && (!card || card.kind !== k || card.title !== (s.querySelector('h2,.gtitle') || {}).textContent)) { if (card) card.end = t; card = { t, kind: k, title: (s.querySelector('h2,.gtitle') || {}).textContent, text: s.innerText.replace(/\s*\n\s*/g, ' | '), n: s.innerText.length, buttons: s.querySelectorAll('button').length, scroll: [s, ...s.querySelectorAll('*')].some(e => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 3) }; out.cards.push(card); window.__shot = k + '_' + out.cards.length; }
    if (!open && card) { card.end = t; card = null; } if (open && card && t - card.t > 3) { ui.close(); }
    const on = hint.classList.contains('on'), txt = on ? hint.textContent : null;
    if (word && word.text !== txt) { word.end = t; word.cut = !!txt; word = null; } if (txt && !word) { word = { t, text: txt, n: txt.length, over: open, need: +(1 + txt.length / 15).toFixed(1) }; out.words.push(word); }
    if (!open && out.free === null && t > 3 && !ui.celebrating) out.free = null;
    await wait(window.__shot ? 350 : 110); window.__shot = null;
  } return out; }, SECS);
fs.writeFileSync(`${OUT}/timeline.json`, JSON.stringify(log, null, 1));
console.log(`CARDS ${log.cards.length}:`); for (const c of log.cards) console.log(`  ${c.t.toFixed(1)}s ${c.kind} · ${c.title} · ${c.n} letters · ${c.buttons} buttons${c.scroll ? ' · SCROLLS' : ''} · ${c.text.slice(0, 260)}`);
console.log(`WORDS ${log.words.length}:`); for (const w of log.words) { const d = (w.end || SECS) - w.t; console.log(`  ${w.t.toFixed(1)}s ${d.toFixed(1)}s (needs ${w.need})${d < w.need ? ' SHORT' : ''}${w.cut ? ' CUT' : ''}${w.over ? ' OVER A CARD' : ''} · ${w.text}`); }
if (errs.length) console.log('ERRORS', errs); await b.close();

// Made by web3d/_tourgen.mjs from web3d/cardaudit.mjs: don't edit here. The simulator check only (make-www.mjs TOUR=1).
(function () {
  try { if (!localStorage.getItem('ff3d.age')) localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ }
  window.__T = Date.now();
  const HOLD = window.__tourHold || 6000, sleep = ms => new Promise(r => setTimeout(r, ms)), log = o => { try { console.log('FFTOUR ' + JSON.stringify(o)); } catch (e) { /* */ } };
  const AUDIT = () => {
    const s = document.querySelector('.gsheet:not([hidden])'); if (!s) return null;
    document.getAnimations().forEach(a => { try { a.finish(); } catch (e) { /* (an endless one) */ } });
    const W = innerWidth, H = innerHeight, R = s.getBoundingClientRect(), body = s.querySelector('.gsheet-body'), out = [];
    const vis = e => { if (!e.getClientRects().length) return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
    if (R.left < -1 || R.top < -1 || R.right > W + 1 || R.bottom > H + 1) out.push(['off the screen', [R.left, R.top, R.right, R.bottom].map(Math.round)]);
    const words = e => (e.innerText || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40);
    const leaves = [...s.querySelectorAll('*')].filter(e => vis(e) && !e.closest('svg') && !e.classList.contains('gcoin-t') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
    const stick = s.querySelector('.gstick, .gsheet-body > .gbtn:last-child');
    let scrolling = false;
    const look = (where) => {
      const BR = body.getBoundingClientRect(), S = stick && vis(stick) && getComputedStyle(stick).position === 'sticky' ? stick.getBoundingClientRect() : null;
      for (const e of leaves) {
        const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
        // (cut at a side of the card, or its words wider than their box)
        if (r.left < R.left - 1 || r.right > R.right + 1) out.push(['cut at the side', words(e), where]);
        const cs = getComputedStyle(e);
        if (e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== 'visible' && e.clientWidth > 0) out.push(['words cut in their box', words(e), where]);
        // (squashed: its box shorter than its words)
        // (an emoji's glyph a little taller than its line is fine; words spilling out of a box that hides them, or over the next thing, aren't)
        if (e.scrollHeight > e.clientHeight + 3 && e.clientHeight > 0 && cs.display !== 'inline' && cs.overflowY !== 'auto' && cs.overflowY !== 'scroll' && words(e).length > 3) {
          const rg = document.createRange(); rg.selectNodeContents(e); const tr = rg.getBoundingClientRect();
          if (cs.overflowY !== 'visible' || tr.bottom > r.bottom + 4) out.push(['squashed', words(e), e.className, Math.round(tr.bottom - r.bottom), where]);
        }
        // (in sight in the card's scrolling part: under the buttons kept at the bottom, or under anything else)
        const inBody = body.contains(e) && !(stick && stick.contains(e));
        if (inBody && r.top >= BR.top - 1 && r.bottom <= BR.bottom + 1) {
          // (at the top, what goes on below the buttons is simply further down, faded to say so; scrolled to the bottom, nothing's left under them)
          if (S && r.bottom > S.top + 1 && r.top < S.bottom && (where === 'bottom' || !scrolling)) out.push(['under the buttons', words(e), where]);
          for (const fy of [0.3, 0.7]) {
            const x = Math.min(r.right - 3, r.left + Math.min(40, r.width / 2)), y = r.top + r.height * fy, hit = document.elementFromPoint(x, y);
            if (hit && hit !== e && !e.contains(hit) && !hit.contains(e) && !(S && stick.contains(hit) && r.bottom > S.top)) { out.push(['covered', words(e), (hit.className || hit.tagName) + '', where]); break; }
          }
        }
      }
      for (const btn of s.querySelectorAll('button')) { if (!vis(btn)) continue; const bd = btn.querySelector('.gbed-have'); if (bd) bd.style.display = 'none'; const cut = btn.scrollWidth > btn.clientWidth + 2; if (bd) bd.style.display = ''; if (cut) out.push(['button words cut', words(btn), where]); }      // (a bed's seed button: its "🧺 n" sits over its corner on purpose, 18 Nov 2026)
    };
    scrolling = body.scrollHeight > body.clientHeight + 2;
    body.scrollTop = 0; look('top');
    const scrolls = scrolling;
    // (more below: the fade says so)
    if (body.scrollHeight > body.clientHeight + 4 && !s.classList.contains('gmore') && !/gcongrats|gwelcome/.test(s.className)) out.push(['more below, but no fade to say so', body.scrollHeight - body.clientHeight]);
    if (scrolls) { body.scrollTop = body.scrollHeight; look('bottom'); body.scrollTop = 0; }
    const mid = (R.left + R.right) / 2;
    return { kind: [...s.classList].join(' '), title: (s.querySelector('h2') || {}).textContent, out, scrolls, centred: Math.abs(mid - W / 2) < 24, right: R.right > W - 40, R: [R.left, R.top, R.right, R.bottom], rad: parseFloat(getComputedStyle(s).borderBottomLeftRadius) || 0 };
  };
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
    try { (() => { const f = window.__farm, g = f.game(); if (f.gameUI().isOpen) f.gameUI().close();
    g.data.guide = { step: 5, done: true }; g.data.xp = window.__farm.xpFor(12) + 5; g.data.coins = 12345; const h = g.data.birds.find(x => x.sex === 'h' && x.pers === 'rebel'); if (h) h.pers = 'glutton'; g.save(); f.gameUI().refresh(); })(); } catch (e) { log({ name: 'farm', error: String(e.message || e) }); }
    const cards = [["hen","(() => { const g = window.__farm.game(), b = g.data.birds.find(x => x.pers === 'glutton') || g.data.birds[1]; window.__farm.gameUI().birdCard(b); })()"],["rooster","window.__farm.gameUI().birdCard(window.__farm.game().data.birds.find(x => x.sex === 'r'))"],["henbest","(() => { const g = window.__farm.game(), b = g.data.birds.find(x => x.sex === 'h'); const was = b.trust; b.trust = 15; b.tk = 1; window.__farm.gameUI().birdCard(b); b.trust = was; delete b.tk; })()"],["chick","(() => { const g = window.__farm.game(), c = g.data.coops[0], m = g.data.birds.find(x => x.sex === 'h'); window.__farm.gameUI().chickCard('Nutmeg', c, m, 5400e3, null); })()"],["young","(() => { const g = window.__farm.game(), c = g.data.coops[0], m = g.data.birds.find(x => x.sex === 'h'); window.__farm.gameUI().youngCard('Nutmeg', 'h', c, m, 5400e3, null); })()"],["coop","window.__farm.gameUI().coopCard(window.__farm.game().data.coops[0], () => {}, () => {})"],["feeder","window.__farm.gameUI().feederSheet(window.__farm.game().data.coops[0], () => {})"],["land","window.__farm.gameUI().landCard(window.__farm.game().landForSale() || { price: 120 }, () => {})"],["level","window.__farm.gameUI().levelSheet()"],["levelup","window.__farm.gameUI().levelUpCard(12, null, () => {}, [], null)"],["basket","window.__farm.basketCard()"],["fete","(() => { const g = window.__farm.game(); g.fete(); g.data.wk.p = [3, 1, 0, 0, 0]; window.__farm.fete(); })()"],["feteday","window.__farm.gameUI().feteDayCard({ race() {} })"],["runner","window.__farm.gameUI().runnerSheet({ pick() {} })"],["feterace","window.__farm.gameUI().raceResult({ place: 2, name: 'Hazel', coins: 55, xp: 15 })"],["racehelp","window.__farm.gameUI().raceHelpCard({ go() {} })"],["trainhelp","window.__farm.gameUI().trainHelpCard({ go() {} })"],["trainres","window.__farm.gameUI().trainResult({ name: 'Hazel', clean: 9, jumps: 12, was: 18, fit: 41, xp: 6 })"],["bisres","(() => { const g = window.__farm.game(), b = g.data.birds[0]; window.__farm.gameUI().bisResult({ d: '20261206', b: b.id, p: 1, c: 140, xp: 40 }); })()"],["coops","window.__farm.gameUI().coopsSheet({})"],["book","window.__farm.gameUI().bookSheet({})"],["bookeggs","(() => { const g = window.__farm.game(); g.data.eg = { b: ['rir', 'orp', 'sil', 'mar'], r: { sp: 2, dy: 1, fy: 1, ht: 1 } }; g.data.hunt = g.data.hunt || { last: '', streak: 0, n: 3 }; window.__farm.gameUI().bookTab = 'eggs'; window.__farm.gameUI().bookSheet({}); window.__farm.gameUI().bookTab = 'birds'; })()"],["shows","window.__farm.gameUI().showsSheet({})"],["showday","window.__farm.gameUI().showDayCard('Harvest Fair', () => {}, () => {})"],["showres","(() => { const g = window.__farm.game(), h = g.data.birds.find(x => x.sex === 'h'), r = g.data.birds.find(x => x.sex === 'r'); window.__farm.gameUI().showResults([{ bird: h.id, place: 1, id: 'c20261106', coins: 120, xp: 30 }, { bird: r.id, place: 2, id: 'b20261106', coins: 60, xp: 20 }, { bird: h.id, place: 7, id: 'v20261106', coins: 0, xp: 5 }]); })()"],["jobs","window.__farm.gameUI().jobsSheet({})"],["orders","window.__farm.gameUI().ordersSheet({})"],["levelup2","(() => { window.__farm.game().data.lvSeen = 1; window.__farm.gameUI().levelUpCard(3, { price: 100 }, () => {}, ['orp'], null); })()"],["levelup4","(() => { window.__farm.game().data.lvSeen = 3; window.__farm.gameUI().levelUpCard(4, { price: 200 }, () => {}, [], null); })()"],["shop","window.__farm.gameUI().shopSheet({}, 'decor')"],["shop2","window.__farm.gameUI().shopSheet({}, 'animals')"],["shop3","window.__farm.gameUI().shopSheet({}, 'dress')"],["wheat","window.__farm.gameUI().wheatSheet({})"],["garden","(() => { const g = window.__farm.game(), G2 = g.garden(), now = window.__T; G2.beds[0] = { crop: 'carrot', ripe: now - 1000 }; G2.beds[1] = { crop: 'straw', ripe: now + 2 * 3600e3 }; G2.beds[2] = { crop: null, ripe: 0 }; G2.veg = { carrot: 12, straw: 4, pump: 2 }; window.__farm.gameUI().gardenSheet({}); })()"],["treat","window.__farm.gameUI().treatSheet(window.__farm.game().data.coops[0].id, {})"],["decor","window.__farm.gameUI().decorCard('beehives', () => {})"],["dock","window.__farm.gameUI().dockCard({ water: 'pond' }, {})"],["fish","window.__farm.gameUI().fishCard({ id: 'big_bertha', cm: 84, water: 'river', rare: 1, legend: false, first: true, best: false, coins: 160, xp: 40, n: 1 }, () => {})"],["fox","(() => { const g = window.__farm.game(); window.__farm.gameUI().foxCard({ key: '20261105', coop: g.data.coops[0].id, t: window.__T - 6e6, by: 'dog', open: true, eggs: 0 }, { watch() {} }); })()"],["rare","(() => { const g = window.__farm.game(); window.__farm.gameUI().rareCard({ id: 'r1', coop: g.data.coops[0].id, line: 'sil_blue', sex: 'h', stars: 4 }); })()"],["congrats","(() => { const g = window.__farm.game(), h = g.data.birds.find(x => x.sex === 'h'), r = g.data.birds.find(x => x.sex === 'r'); window.__farm.gameUI().congratsCard({ hen: h.id, dad: r.id, coop: g.data.coops[0].id, coins: 240, xp: 46, kids: [{ sex: 'h', stars: 3, coins: 80 }, { sex: 'r', stars: 2, coins: 70 }, { sex: 'h', stars: 5, coins: 90 }] }, true); })()"],["away","(() => { const g = window.__farm.game(), h = g.data.birds.find(x => x.sex === 'h'); window.__farm.gameUI().awayCard({ away: 2 * 86400e3 + 5 * 3600e3, paused: true, eggs: 14, items: [{ k: 'eggs', n: 14 }, { k: 'full', n: 2 }, { k: 'hatched', name: h.name, n: 3 }, { k: 'grown', name: h.name }, { k: 'honey', n: 4 }, { k: 'feathers', n: 2 }, { k: 'apple_egg', n: 1 }, { k: 'wheat_grow', ms: 4440e3 }, { k: 'feed', coop: g.coopName(g.data.coops[0]) }, { k: 'feed_low', coop: g.coopName(g.data.coops[0]) }, { k: 'show' }, { k: 'jobs_ready', n: 3 }] }, { collectAll() {} }); })()"],["away1","(() => { window.__farm.gameUI().awayCard({ away: 2 * 3600e3 + 46 * 60e3, eggs: 0, items: [{ k: 'wheat_grow', ms: 74 * 60e3 }] }, { collectAll() {} }); })()"],["coins","window.__farm.gameUI().coinSheet()"],["acctask","window.__farm.gameUI().accountNudge()"],["notesask","window.__farm.gameUI().notesAsk()"],["twofarms","window.__farm.gameUI().twoFarms({ name: 'Rosie', look: 'f', lv: 12, coins: 12345, seen: window.__T - 3600e3 }, { name: 'Arthur', look: 'm', lv: 9, coins: 4321, at: window.__T - 86400e3, seen: window.__T - 86400e3 })"],["paydemo","window.__farm.gameUI().payDemo({ what: 'Four Silkie colours', price: 19.99 })"],["thanksdemo","window.__farm.gameUI().thanksDemo('Four Silkie colours are yours')"],["settings","window.__farm.gameUI().settings()"]];
    for (const [name, js] of cards) {
      try { const u = window.__farm.gameUI(); if (u.isOpen || u.kind) u.close(); } catch (e) { /* */ }
      try { (0, eval)('void (' + js + ')'); } catch (e) { log({ name, error: String(e && e.message || e) }); continue; }
      await settle(); const bad = audit(name); label(name); await sleep(bad ? Math.max(HOLD, 8000) : HOLD);      // (a card with something found: long enough to be pictured)
    }
    try { window.__farm.gameUI().close(); } catch (e) { /* */ }
    label('done'); log({ name: 'done', n: cards.length });
  })();
})();

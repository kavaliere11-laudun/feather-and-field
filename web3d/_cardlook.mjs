// (one card on one screen, scrolled to a word: not a test) node _cardlook.mjs OUT 'js that opens it' 'words to scroll to'  (LANG, W, H)
import { chromium } from '/opt/npm-tools/node_modules/playwright/index.mjs';
const [OUT, JS, TO] = process.argv.slice(2), L = process.env.LANG || 'en', W = +(process.env.W || 667), H = +(process.env.H || 375);
const LOC = { en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', it: 'it-IT', pt: 'pt-BR' }[L];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, locale: LOC, deviceScaleFactor: 2 });
await ctx.addInitScript(() => { window.__T = new Date('2026-12-21T11:00:00Z').getTime(); Date.now = () => window.__T; try { localStorage.setItem('ff3d.age', '{"b":"adult","by":"asked"}'); } catch (e) { /* */ } });
const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto(`http://localhost:${process.env.PORT || 8770}/play.html?q=0&lang=${L}&nbsp`, { waitUntil: 'domcontentloaded' });
await p.waitForSelector('.gsheet:not([hidden])', { timeout: 60000 }); await p.evaluate(() => document.querySelector('.gsheet .gbtn').click());
await p.waitForFunction(() => window.__farm && document.getElementById('loading') === null, null, { timeout: 180000 });
await p.evaluate(() => { const f = window.__farm, g = f.game(); f.pause(true); const u = f.gameUI(); for (let i = 0; i < 6 && u.isOpen; i++) u.close(); g.data.guide = { step: 5, done: true }; g.data.xp = f.xpFor(12) + 5; g.data.coins = 12345; g.save(); u.refresh(); });
await p.evaluate(JS); await p.waitForTimeout(600);
if (TO) await p.evaluate(t => { const e = [...document.querySelectorAll('.gsheet:not([hidden]) *')].find(x => x.children.length === 0 && (x.textContent || '').includes(t)); if (e) e.scrollIntoView({ block: 'center' }); }, TO);
await p.waitForTimeout(300); await p.screenshot({ path: OUT });
await b.close();

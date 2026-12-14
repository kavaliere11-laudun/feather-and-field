// The app's web folder (www/), made from the built game: node make-www.mjs [<the built game: web3d/dist, or main's 3d/>]
// - every file of the game, as the site has them (models, pictures, sounds, fonts, the privacy page)
// - index.html: the game's page (play.html), told it runs inside the app (window.__ffApp: account.js and gameui.js),
//   without the Home Screen manifest (the app is the app); the test village's page is left out
// The app's own pictures (icon, launch screen) are in ios/ and android/, made by icons.py.
// For the simulator check only (.github/workflows/ios.yml): FARM=<a test farm, {"ls": {key: value}}> puts that farm on the
// phone at the first launch, so the check sees a farm and not only the welcome. Never for the stores.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const src = path.resolve(process.argv[2] || path.join(HERE, '../web3d/dist'));
const out = path.join(HERE, 'www');
if (!fs.existsSync(path.join(src, 'play.html')) || !fs.existsSync(path.join(src, 'app.js'))) { console.error('not the built game (no play.html / app.js): ' + src); process.exit(1); }
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
// (27 Nov 2026: cloud.js, My account's online side, had been left out since the app's first day, when the app had no
// account; so in the app Sign in with Apple and Google failed before Apple's sheet ever opened: Audrey's "Signing in
// didn't work". It goes in now, and its absence stops the build)
const SKIP = new Set(['index.html', 'play.html', 'play.webmanifest', 'icon-192.png', 'icon-512.png']);
for (const f of fs.readdirSync(src)) if (!SKIP.has(f)) fs.cpSync(path.join(src, f), path.join(out, f), { recursive: true });
if (!fs.existsSync(path.join(out, 'cloud.js'))) { console.error('no cloud.js in the built game: My account could not sign in in the app'); process.exit(1); }
let page = fs.readFileSync(path.join(src, 'play.html'), 'utf8');
const once = (a, b) => { if (page.split(a).length !== 2) throw new Error('not found once in play.html: ' + a); page = page.replace(a, b); };
once('<link rel="manifest" href="play.webmanifest">\n', '');
once('<head>\n', '<head>\n<script>window.__ffApp = true;</script>\n');
if (process.env.FARM) {
  const ls = JSON.parse(fs.readFileSync(process.env.FARM, 'utf8')).ls;
  if (!ls || typeof ls !== 'object') throw new Error('FARM: not a test farm ({"ls": {...}})');
  once('<script>window.__ffApp = true;</script>\n', `<script>window.__ffApp = true;\ntry { const ls = ${JSON.stringify(ls).replace(/</g, '\\u003c')}; if (!localStorage.getItem('ff3d.farm')) for (const k in ls) localStorage.setItem(k, ls[k]); } catch (e) {}</script>\n`);
  console.log('(a test farm put in: ' + process.env.FARM + ')');
}
if (process.env.INTRO) {      // (the simulator check only, 14 Dec 2026: a player's first-day pictures broke on an iPhone 18 Pro; the story's Skip and the welcome's Start tapped by themselves, then Next twice, ten seconds apart, so the pictures can be taken)
  once('<script>window.__ffApp = true;</script>\n', `<script>window.__ffApp = true;\n(function () { const nx = () => { const b = document.querySelector('.gsheet.gintro .gstick .gbtn:not(.galt)'); if (b) b.click(); }; let sk = 0; const t = setInterval(() => { const st = document.querySelector('.gstory-skip'); if (st && !sk) { sk = 1; setTimeout(() => st.click(), 4000); return; } const go = document.querySelector('.gsheet.gwelcome .gsheet-body > .gbtn:not(.galt)'); if (!go) return; clearInterval(t); setTimeout(() => go.click(), 3000); setTimeout(nx, 15000); setTimeout(nx, 25000); }, 500); })();</script>\n`);
  console.log('(the first-day pictures tapped through by themselves)');
}
if (process.env.TOUR) {      // (the simulator check only, 14 Dec 2026: the card audit in the iPhone's own Safari engine, test/tour.js made by web3d/_tourgen.mjs from cardaudit.mjs)
  fs.copyFileSync(path.join(HERE, 'test', 'tour.js'), path.join(out, 'tour.js'));
  once('<script>window.__ffApp = true;</script>\n', '<script>window.__ffApp = true;' + (process.env.TOUR_HOLD ? ' window.__tourHold = ' + (+process.env.TOUR_HOLD || 6000) + ';' : '') + '</script>\n<script src="tour.js"></script>\n');
  console.log('(the card tour put in: every card, each held 6 s, its findings in the app log as FFTOUR lines)');
}
fs.writeFileSync(path.join(out, 'index.html'), page);
let n = 0, bytes = 0;
(function walk(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walk(p); else { n++; bytes += fs.statSync(p).size; } } })(out);
console.log(`www: ${n} files, ${(bytes / 1048576).toFixed(1)} MB, from ${src}`);

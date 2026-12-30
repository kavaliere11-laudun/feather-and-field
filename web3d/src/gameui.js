// The game's own screens over the 3D farm (game.js holds the farm): the top bar (level, coins, settings), the welcome
// (language, your farmer), a bird's card, the level, the coins and the settings, as sheets that slide up from the bottom,
// in the 2D game's look. Every text goes through game.t() (English and French); names are set as text, never as HTML.
import { BAG_ART } from './bagart.js';
import { READY, LANG_NAME } from './lang.js';
import { BED_CROPS, SUNFIELD, GREENHOUSE, FETE, FORM, SUNDAY, TRICK_IDS, EGG_LOOK, EGG_IDS, RARE_IDS, BASKET, ADVENT, XMAS, ADS, BAGS, TRIO_LINES, SHELF, PERS_INFO, MAX_STARS, STAR_EGG, TRUST_AT, xpFor, TOP_LEVEL, cleanName, SHOWS, SHOW_TIERS, DECOR, decorXp, ANIMALS, animalXp, OUTFITS, outfitXp, WHEAT, HONEY, rarePrice, RARE, FOX, UPGRADES, DRESSES, dressXp, inSeason, THEMES, themeInSeason, BREED_LEVEL, FISHING, FISH_IDS, FISH_RULES, fishPrice, ORDERS, ORDER_ITEMS, HUNT, GARDEN, BARN as SHOWBARN, CROPS, CROP_IDS, MILES, MILE_IDS, JOBS_BONUS, PANTRY } from './game.js';

// the welcome picture (main.js ?poster, posterpic.mjs): its size, and the part of it that must always show, as fractions
// of it (left, top, right, bottom): from the farmer to the Legbar, from the Silkie on his hat to the hens' feet. It's wide
// with grass to spare on every side, so it can be fitted to any screen, upright or sideways.
// the first Feather & Field's save on this phone (since the switch, 26 Oct 2026, the first game lives in the site's classic/
// folder and the 3D game at the usual address): only whether it's there, to offer the way to it; never read or changed here
const FIRST_SAVE = 'feather-field-save-v1';
// ---- the shop's real-money preview (2 Nov 2026; Audrey: "what's the strategy for the content to buy, show me how it
// looks: the elements themselves, the journey to buy them"): only with ?shopdemo, for her to see; it never charges anything
// and never adds a coin or a bird (the real one comes with the stores' purchases, checked by a server). Its words here,
// English and French, until it's chosen.
// a turning-round sign (the 360° view of a seasonal building in the shop): an orbit with its arrow round a little house
const PREV_360_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 12.5V9.6L12 7l3.5 2.6v2.9"/><path d="M20 13.2c-.9 1.9-4.2 3.3-8 3.3-4.4 0-8-1.6-8-3.5 0-1.2 1.4-2.3 3.6-2.9"/><path d="M17.2 9.9c1.7.6 2.8 1.5 2.8 2.6"/><path d="M6 17.8l-2-.9 1-1.9"/></svg>';
const PAY_LEVEL = 3;      // (15 Nov 2026, the test players: the things for real money are offered from this level, once the first day's guide is behind; what's owned, and "Restore purchases" in Settings, always)
const IAP_DEMO = typeof location !== 'undefined' && new URLSearchParams(location.search).has('shopdemo');
const COIN_BAGS = [{ id: 'purse', coins: BAGS.purse, price: 0.99, pile: 2 }, { id: 'basket', coins: BAGS.basket, price: 2.99, pile: 5, tag: 'popular' }, { id: 'sack', coins: BAGS.sack, price: 4.99, pile: 8 }, { id: 'cart', coins: BAGS.cart, price: 9.99, pile: 12, tag: 'value' }];      // (the bags' sizes: game.js BAGS, 14 Nov 2026)
const RARE_PRICE = 6.99, RARE_ALL = 19.99;
const AD_COINS = 150, AD_DAY = 5;      // (Audrey, 2 Nov: "Free coins in the shop", "5 a day", "Contextual for everyone")
let adsLeft = AD_DAY;      // (the preview's count, this visit only)      // (Audrey, 2 Nov: "£6.99" a trio; "Yes, £19.99 for all five"; then, the Red no longer hatching: "Four colours, keep £19.99")
const DEMO_T = {
  en: { tab: 'Coins', note: 'Coins help you along. Everything in the game can also be earned by playing.', purse: 'A purse of coins', basket: 'A basket of coins', sack: 'A sack of coins', cart: 'A cart of coins', coins: '{n} coins', popular: 'Most popular', value: 'Best value',
    get: 'Get coins', pay_t: 'Your iPhone’s own payment', pay_how: 'Here the iPhone shows its own payment window: Face ID or your password. A child’s purchase waits for a parent’s OK (Ask to Buy).', pay_ok: 'Pay {p} (preview)', cancel: 'Cancel',
    thanks_t: 'Thank you!', thanks_coins: '{n} coins are in your purse.', thanks_rare: 'Welcome, {breed} trio! Their Pagoda is waiting in Your coops.', preview: 'Preview only: nothing was charged or added.',
    adopt: 'Adopt this trio · {p}', adopt_note: 'A rooster, two hens and their own Pagoda. Or hatch them for free by breeding.', all_t: 'All four rare colours', all_l: 'Paint, Lavender, Splash and Cuckoo: four trios and their four Pagodas.', all: 'Adopt all four · {p}', thanks_all: 'Welcome, all four rare trios! Their Pagodas are waiting in Your coops.', restore_t: 'Purchases', ad_t: 'Free coins', ad_l: 'Watch a short video: +{n} coins.', ad_left: '{n} left today', ad_none: 'Come back tomorrow for more', ad_btn: '🎬 Watch', ad_play_t: 'A short video', ad_play: 'Here the advert plays (15 to 30 seconds; child-safe adverts, nothing about you is used). The coins come once it has played to the end.', ad_done: '+{n} coins for watching!', restore: 'Restore purchases', restore_note: 'Bought on another phone, or after reinstalling: everything comes back (with My account).', restore_real: 'Bought on another iPhone, or after reinstalling: everything you bought comes back, except coins.' },
  fr: { tab: 'Pièces', note: 'Les pièces vous donnent un coup de pouce. Tout le jeu peut aussi se gagner en jouant.', purse: 'Une bourse de pièces', basket: 'Un panier de pièces', sack: 'Un sac de pièces', cart: 'Une charrette de pièces', coins: '{n} pièces', popular: 'Le plus choisi', value: 'Le meilleur prix',
    get: 'Obtenir des pièces', pay_t: 'Le paiement de votre iPhone', pay_how: 'Ici l’iPhone affiche sa propre fenêtre de paiement : Face ID ou votre mot de passe. L’achat d’un enfant attend l’accord d’un parent (Demander l’autorisation).', pay_ok: 'Payer {p} (aperçu)', cancel: 'Annuler',
    thanks_t: 'Merci !', thanks_coins: '{n} pièces sont dans votre bourse.', thanks_rare: 'Bienvenue au trio {breed} ! Leur Pagode vous attend dans Vos poulaillers.', preview: 'Aperçu seulement : rien n’a été payé ni ajouté.',
    adopt: 'Adopter ce trio · {p}', adopt_note: 'Un coq, deux poules et leur propre Pagode. Ou faites-les éclore gratuitement en élevant.', all_t: 'Les quatre couleurs rares', all_l: 'Paint, Lavande, Splash et Coucou : quatre trios et leurs quatre Pagodes.', all: 'Adopter les quatre · {p}', thanks_all: 'Bienvenue aux quatre trios rares ! Leurs Pagodes vous attendent dans Vos poulaillers.', restore_t: 'Achats', ad_t: 'Pièces gratuites', ad_l: 'Regardez une courte vidéo : +{n} pièces.', ad_left: 'Encore {n} aujourd’hui', ad_none: 'Revenez demain pour d’autres', ad_btn: '🎬 Regarder', ad_play_t: 'Une courte vidéo', ad_play: 'Ici passe la publicité (15 à 30 secondes ; des publicités adaptées aux enfants, rien sur vous n’est utilisé). Les pièces arrivent une fois qu’elle est allée jusqu’au bout.', ad_done: '+{n} pièces pour avoir regardé !', restore: 'Restaurer mes achats', restore_note: 'Achetés sur un autre téléphone, ou après réinstallation : tout revient (avec Mon compte).', restore_real: 'Acheté sur un autre iPhone, ou après réinstallation : tous vos achats reviennent, sauf les pièces.' },
  de: { tab: 'Münzen', note: 'Münzen helfen dir weiter. Alles im Spiel lässt sich auch erspielen.', purse: 'Ein Beutel Münzen', basket: 'Ein Korb Münzen', sack: 'Ein Sack Münzen', cart: 'Ein Karren Münzen', coins: '{n} Münzen', thanks_t: 'Danke!', thanks_coins: '{n} Münzen sind in deinem Beutel.', thanks_rare: 'Willkommen, {breed}-Trio! Ihre Pagode wartet unter „Deine Ställe“.', adopt: 'Dieses Trio adoptieren · {p}', adopt_note: 'Ein Hahn, zwei Hennen und ihre eigene Pagode. Oder züchte sie kostenlos selbst.', all_t: 'Alle vier seltenen Farben', all_l: 'Paint, Lavendel, Splash und Gesperbert: vier Trios und ihre vier Pagoden.', all: 'Alle vier adoptieren · {p}', thanks_all: 'Willkommen, alle vier seltenen Trios! Ihre Pagoden warten unter „Deine Ställe“.', restore_t: 'Käufe', restore: 'Käufe wiederherstellen', restore_real: 'Auf einem anderen iPhone gekauft oder neu installiert: Alle deine Käufe kommen zurück, außer Münzen.' },
  es: { tab: 'Monedas', note: 'Las monedas te dan un empujón. Todo en el juego también se gana jugando.', purse: 'Una bolsa de monedas', basket: 'Una cesta de monedas', sack: 'Un saco de monedas', cart: 'Un carro de monedas', coins: '{n} monedas', thanks_t: '¡Gracias!', thanks_coins: '{n} monedas están en tu bolsa.', thanks_rare: '¡Bienvenido, trío {breed}! Su Pagoda espera en Tus gallineros.', adopt: 'Adoptar este trío · {p}', adopt_note: 'Un gallo, dos gallinas y su propia Pagoda. O consíguelos gratis criando.', all_t: 'Los cuatro colores raros', all_l: 'Paint, Lavanda, Splash y Cuco: cuatro tríos y sus cuatro Pagodas.', all: 'Adoptar los cuatro · {p}', thanks_all: '¡Bienvenidos, los cuatro tríos raros! Sus Pagodas esperan en Tus gallineros.', restore_t: 'Compras', restore: 'Restaurar compras', restore_real: 'Comprado en otro iPhone o tras reinstalar: todas tus compras vuelven, salvo las monedas.' },
  it: { tab: 'Monete', note: 'Le monete ti danno una mano. Tutto nel gioco si può anche guadagnare giocando.', purse: 'Un borsellino di monete', basket: 'Un cestino di monete', sack: 'Un sacco di monete', cart: 'Un carretto di monete', coins: '{n} monete', thanks_t: 'Grazie!', thanks_coins: '{n} monete sono nel tuo borsellino.', thanks_rare: 'Benvenuto, trio {breed}! La loro Pagoda aspetta in I tuoi pollai.', adopt: 'Adotta questo trio · {p}', adopt_note: 'Un gallo, due galline e la loro Pagoda. Oppure falli nascere gratis allevando.', all_t: 'I quattro colori rari', all_l: 'Paint, Lavanda, Splash e Cuculo: quattro trii e le loro quattro Pagode.', all: 'Adotta tutti e quattro · {p}', thanks_all: 'Benvenuti, tutti e quattro i trii rari! Le loro Pagode aspettano in I tuoi pollai.', restore_t: 'Acquisti', restore: 'Ripristina acquisti', restore_real: 'Comprato su un altro iPhone o dopo aver reinstallato: tutti i tuoi acquisti ritornano, tranne le monete.' },
  pt: { tab: 'Moedas', note: 'As moedas dão uma ajuda. Tudo no jogo também se ganha jogando.', purse: 'Uma bolsa de moedas', basket: 'Uma cesta de moedas', sack: 'Um saco de moedas', cart: 'Uma carroça de moedas', coins: '{n} moedas', thanks_t: 'Obrigado!', thanks_coins: '{n} moedas estão na sua bolsa.', thanks_rare: 'Bem-vindo, trio {breed}! A Pagoda deles espera em Seus galinheiros.', adopt: 'Adotar este trio · {p}', adopt_note: 'Um galo, duas galinhas e a Pagoda deles. Ou consiga-os de graça criando.', all_t: 'As quatro cores raras', all_l: 'Paint, Lavanda, Splash e Carijó: quatro trios e suas quatro Pagodas.', all: 'Adotar os quatro · {p}', thanks_all: 'Bem-vindos, os quatro trios raros! As Pagodas deles esperam em Seus galinheiros.', restore_t: 'Compras', restore: 'Restaurar compras', restore_real: 'Comprado em outro iPhone ou após reinstalar: todas as suas compras voltam, menos as moedas.' },
};
const NOTE_KINDS = { eggs: '🥚', chicks: '🐣', crops: '🌾', shows: '🏆' };      // (the reminders one can choose: notify.js GROUPS)
const PRIVACY_ONLINE = 'https://kavaliere11-laudun.github.io/feather-and-field/privacy.html';
const LICENCES_ONLINE = 'https://kavaliere11-laudun.github.io/feather-and-field/licences.html';      // (the licences page, the same way: the launch review, 26 Nov 2026)      // (the privacy page at the usual address: the store app's link, and the stores')
function firstGameKept() { try { return !!localStorage.getItem(FIRST_SAVE); } catch (e) { return false; } }
const SIDEWAYS = '(orientation: landscape) and (min-aspect-ratio: 5/4)';      // (as index.html: the welcome as a card on the right)
// the welcome pictures (6 Nov 2026, painted, Audrey's choice): a wide one for a screen held sideways and a tall one held
// upright; each with its size and the part that must always show (key: the duck to the goose, the Silkie on the hat to
// the hens' feet), and the colour Safari's bars take over its top
export const HEROES = {
  wide: { src: 'welcome.jpg', w: 3548, h: 1774, key: [0.14, 0.15, 0.665, 0.97], bar: '#557230' },
  tall: { src: 'welcome-tall.jpg', w: 2048, h: 3072, key: [0.06, 0.235, 0.95, 0.785], bar: '#5d8fb6' },
};
// the little barn (as on Your coops' button): the Breed Book's coop lines
const BARN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5L12 4l9 7.5"/><path d="M5.5 9.8V20h13V9.8"/><path d="M9.5 20v-5.5h5V20"/><path d="M9.5 14.5l5 5.5M14.5 14.5l-5 5.5"/></svg>';

// a rosette (the shows): its colour by place (1st red, 2nd blue, 3rd yellow; a champion's red, white and blue), a fixed
// drawing (nothing of the save goes in it)
const ROS_COL = ['#d63c3c', '#2f6fd0', '#e7b521'];
function rosette(place, champ = false) {
  const c = ROS_COL[place - 1] || '#9aa59a', mid = champ ? '<circle cx="12" cy="10" r="5.6" fill="#fff"/><circle cx="12" cy="10" r="3.6" fill="#2f6fd0"/>' : '<circle cx="12" cy="10" r="4.2" fill="#fff8e6"/><circle cx="12" cy="10" r="4.2" fill="none" stroke="' + c + '" stroke-width="0.9"/>';
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.3 13.5L5.6 23l3.3-1.6 1.9 2.4 1.6-9.6z" fill="' + (champ ? '#2f6fd0' : c) + '"/><path d="M15.7 13.5l2.7 9.5-3.3-1.6-1.9 2.4-1.6-9.6z" fill="' + c + '"/>' +
    '<circle cx="12" cy="10" r="8.2" fill="' + c + '"/><circle cx="12" cy="10" r="7.4" fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="1.9 1.5"/>' + mid + '</svg>';
}
const JOB_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10.5l1.6 1.6 3-3M8.5 16.5l1.6 1.6 3-3M15 11h1.5M15 17h1.5"/></svg>';
// the story's pictures, in order (web3d/story)
// (foot: where its dots and Next go, clear of its hens; focus: the point it drifts closer to)
const STORY = [{ src: '1.webp' }, { src: '2.webp' }, { src: '3.webp' }, { src: '4.webp', foot: 'left', focus: '76% 86%' }];
const BOOK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5C10.3 5.2 7.8 4.6 4 4.8v13.4c3.8-.2 6.3.4 8 1.7 1.7-1.3 4.2-1.9 8-1.7V4.8c-3.8-.2-6.3.4-8 1.7z"/><path d="M12 6.5v13.4"/></svg>';
const BASKET_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10h17l-1.8 9.2a1.5 1.5 0 0 1-1.5 1.3H6.8a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M8 10l3-6M16 10l-3-6"/><path d="M9 13.5v4M12 13.5v4M15 13.5v4"/></svg>';
const ROS_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><circle cx="12" cy="9" r="2.4"/><path d="M8.9 14.1L7.4 21.5l2.9-1.4 1.7 2M15.1 14.1l1.5 7.4-2.9-1.4-1.7 2"/></svg>';

// the coin in words (13 Dec 2026, Audrey: "This one looks like a moon can we use the one from the header in gold?"): every
// 🪙 in a line shown is the game's own gold coin, the bar's; the emoji kept inside it, unseen, for screen readers and copying
const COIN = '🪙';
export function coinText(e, t) {
  const s = t == null ? '' : String(t);
  if (!s.includes(COIN)) { e.textContent = s; return e; }
  e.textContent = ''; const parts = s.split(COIN);
  parts.forEach((x, i) => { if (x) e.append(x); if (i < parts.length - 1) { const c = document.createElement('span'), h = document.createElement('span'); c.className = 'gcoin gcoin-i'; h.className = 'gcoin-t'; h.textContent = COIN; c.append(h); e.append(c); } });
  return e;
}
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) coinText(e, text); return e; };
// (the celebration's showpieces, 7 Dec 2026: a golden rosette with green ribbon tails, its number laid over it; an egg)
const ROSETTE_SVG = (() => {
  const ring = (R, r, n, rot = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * Math.PI * 2 + rot, q = i % 2 ? r : R; return (100 + Math.sin(a) * q).toFixed(1) + ',' + (100 - Math.cos(a) * q).toFixed(1); }).join(' ');
  return `<svg class="gce-ros" viewBox="0 0 200 250" aria-hidden="true"><defs><radialGradient id="gceG1" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fff0a8"/><stop offset="0.55" stop-color="#f5c542"/><stop offset="1" stop-color="#d99a12"/></radialGradient>
<radialGradient id="gceG2" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#ffe08a"/></radialGradient><linearGradient id="gceR" x1="0" x2="1"><stop offset="0" stop-color="#3d7a4b"/><stop offset="0.5" stop-color="#4f9460"/><stop offset="1" stop-color="#3d7a4b"/></linearGradient></defs>
<path d="M78 150 L52 240 L66 230 L76 246 L100 160 Z" fill="url(#gceR)"/><path d="M122 150 L148 240 L134 230 L124 246 L100 160 Z" fill="url(#gceR)"/>
<polygon points="${ring(94, 80, 18)}" fill="url(#gceG1)" stroke="#b9800c" stroke-width="2" stroke-linejoin="round"/>
<polygon points="${ring(78, 68, 18, Math.PI / 18)}" fill="#ffe59a" stroke="#d4a020" stroke-width="1.5" stroke-linejoin="round"/>
<circle cx="100" cy="100" r="58" fill="url(#gceG2)" stroke="#c99212" stroke-width="4"/><circle cx="100" cy="100" r="50" fill="none" stroke="#e8b93a" stroke-width="1.5" stroke-dasharray="3 4"/></svg>`;
})();
const EGG_SVG_LOOK = { sp: ['#e2c19a', '#c49668'], dy: ['#e6bd8f', '#c99a68'], fy: ['#f6eedd', '#dccbaa'], gold: ['#ffe58a', '#e2a92a'], apple: ['#ff8a7a', '#d23f2c'], ht: ['#fbefe2', '#e8d2bd'] };
function eggSvg(k) {
  const L = EGG_SVG_LOOK[k] || (EGG_LOOK[k] ? [EGG_LOOK[k].c || EGG_LOOK[k], EGG_LOOK[k].c || EGG_LOOK[k]] : ['#f3e6d6', '#ddc9b2']), c0 = typeof L[0] === 'string' ? L[0] : '#f3e6d6', c1 = typeof L[1] === 'string' ? L[1] : '#ddc9b2';
  const s = k === 'dy' ? 1.12 : k === 'fy' ? 0.72 : 1;
  let extra = '';
  if (k === 'sp') extra = [[40, 52, 4], [70, 44, 3], [58, 80, 5], [84, 92, 3.5], [36, 98, 3], [66, 116, 4], [48, 128, 2.5], [88, 120, 3], [76, 66, 2.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#7a4a2c" opacity="0.85"/>`).join('');
  if (k === 'ht') extra = `<path d="M60 116 C 28 94 26 70 44 64 C 53 61 59 67 60 72 C 61 67 67 61 76 64 C 94 70 92 94 60 116 Z" fill="#e46a86"/><path d="M45 72 C 49 68 54 69 56 72" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.7"/>`;
  if (k === 'apple') extra = `<path d="M60 8 C 66 0 78 0 82 4 C 76 10 68 12 60 10 Z" fill="#5c9a3c"/>`;
  if (k === 'gold' || k === 'fy') extra = `<path d="M90 34 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3 z" fill="#fff" opacity="0.9"/>`;
  return `<svg class="gce-eggsvg" viewBox="0 0 120 170" aria-hidden="true" style="--es:${s}"><defs><radialGradient id="gceE" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="0.22" stop-color="${c0}"/><stop offset="1" stop-color="${c1}"/></radialGradient></defs>
<ellipse cx="60" cy="158" rx="38" ry="7" fill="#000" opacity="0.18"/><path d="M60 8 C 92 8 112 62 112 96 C 112 130 90 150 60 150 C 30 150 8 130 8 96 C 8 62 28 8 60 8 Z" fill="url(#gceE)"/>${extra}
<ellipse cx="42" cy="44" rx="10" ry="16" fill="#fff" opacity="0.35" transform="rotate(-20 42 44)"/></svg>`;
}
// a garden swing, drawn (the upgrade card's "New in the garden"): a wooden A-frame, two ropes, a red seat
const SWING_ICON = '<svg viewBox="0 0 32 32" aria-hidden="true" class="gicon-swing"><g stroke="#8b5a2b" stroke-width="2.6" stroke-linecap="round"><path d="M6 6 2.8 29.5M6 6l3.2 23.5M26 6l-3.2 23.5M26 6l3.2 23.5"/></g><rect x="2.5" y="3.6" width="27" height="3.6" rx="1.6" fill="#a8703a"/><g stroke="#c9a46a" stroke-width="1.5" stroke-linecap="round"><path d="M12.2 7.2v14.6M19.8 7.2v14.6"/></g><rect x="9.6" y="21" width="12.8" height="3.6" rx="1.6" fill="#d9483b"/><rect x="9.6" y="21" width="12.8" height="1.4" rx="0.7" fill="#ef7a6c"/></svg>';
// Sign in with Apple's button (the app's My account): Apple's logo on it, as Apple asks of that button
const APPLE_LOGO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';

// the language picker (the welcome, Settings): the languages as chips while there are few, a list once there are more (a
// phone shows its own picker: six chips wouldn't fit a welcome held sideways)
function langPicker(cur, pick) {
  if (READY.length <= 3) {
    const chips = el('div', 'gchips');
    for (const l of READY) {
      const c = el('button', 'gchip' + (cur === l ? ' on' : ''), LANG_NAME[l]); c.type = 'button'; c.lang = l;
      c.addEventListener('click', () => { if (cur !== l) pick(l); });
      chips.append(c);
    }
    return chips;
  }
  const sel = el('select', 'gchip gselect'); sel.setAttribute('aria-label', 'Language');
  for (const l of READY) { const o = el('option', '', LANG_NAME[l]); o.value = l; o.lang = l; if (l === cur) o.selected = true; sel.append(o); }
  sel.addEventListener('change', () => { if (sel.value !== cur) pick(sel.value); });
  return sel;
}
// the third onboarding picture has words in it (the sale sign): its own picture in each language (intropics.mjs)
const INTRO_PIC = ['fr', 'de', 'es', 'pt', 'it'];

// the cards that are messages to the player (they come by themselves, or say how things went), shown in the middle of the
// screen sideways (Audrey, 6 Nov: "Also this should be centered", of "While you were away"); the others are about
// something on the farm or a menu, and stay on the right so the farm's in view beside them
const STAY_CARDS = ['orders', 'pantry', 'jobs'];
// (on a phone as low as an iPhone SE held sideways these were so narrow their button fell off the bottom: wider there. 29 Dec 2026)
const WIDE_SHORT = ['garden', 'bed', 'treat', 'racehelp', 'fishhelp', 'trainhelp', 'pantry', 'visit', 'bisres', 'twofarms', 'acctask', 'notesask', 'sunres', 'fete', 'fish', 'feeder', 'paydemo', 'runner', 'showday', 'coops'];
const CENTER_CARDS = ['away', 'advent', 'xmas', 'levelup', 'congrats', 'showres', 'fox', 'rare', 'acctask', 'notesask', 'twofarms', 'addemo', 'paydemo', 'thanksdemo', 'intro', 'wthanks'];
// "+0" counts up to "+n" (a run's points, as her bar grows): `wait` ms, then over `ms`. Read out loud: the whole number at once
function countUp(e, n, wait, ms) {
  e.setAttribute('aria-label', '+' + n); e.textContent = '+0'; const t0 = performance.now() + wait;
  const go = () => { const u = Math.max(0, Math.min(1, (performance.now() - t0) / ms)), k = 1 - (1 - u) ** 3; e.textContent = '+' + (u >= 1 ? n : Math.round(n * k)); if (u < 1 && (e.isConnected || performance.now() < t0)) requestAnimationFrame(go); else e.textContent = '+' + n; };
  requestAnimationFrame(go);
  setTimeout(() => { e.textContent = '+' + n; }, wait + ms + 400);      // (and there by then whatever the frames did: a busy device left it at "+0", 29 Dec 2026)
}

export class GameUI {
  constructor(game, o = {}) {
    this.g = game; this.o = o;                         // o: { onClose(), version, reload() }
    this.bar = el('header', 'gbar');
    this.lvl = el('button', 'gpill glvl'); this.lvl.type = 'button';
    this.ring = el('span', 'gring'); this.lvlNum = el('span', 'gnum');
    this.lvl.append(this.ring, this.lvlNum);
    this.coins = el('button', 'gpill'); this.coins.type = 'button';
    this.coinNum = el('span', 'gnum'); this.coins.append(el('span', 'gcoin'), this.coinNum);
    this.gear = el('button', 'gicon ggear'); this.gear.type = 'button';
    this.gear.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>';
    // Your coops: a little barn, with a red dot when a new breed's coop is waiting to be placed
    this.coopsBtn = el('button', 'gicon gcoops'); this.coopsBtn.type = 'button';
    this.coopsBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5L12 4l9 7.5"/><path d="M5.5 9.8V20h13V9.8"/><path d="M9.5 20v-5.5h5V20"/><path d="M9.5 14.5l5 5.5M14.5 14.5l-5 5.5"/></svg>';
    this.dot = el('span', 'gdot'); this.dot.hidden = true; this.coopsBtn.append(this.dot);
    // Shows: a rosette, with a red dot when a new show is open (and not looked at yet today) or results are waiting
    this.showsBtn = el('button', 'gicon gshows'); this.showsBtn.type = 'button'; this.showsBtn.innerHTML = ROS_ICON;
    this.sdot = el('span', 'gdot'); this.sdot.hidden = true; this.showsBtn.append(this.sdot);
    // Today's jobs: a clipboard, with the number of rewards to collect (or a dot: today's jobs not looked at yet)
    this.jobsBtn = el('button', 'gicon gjobs'); this.jobsBtn.type = 'button'; this.jobsBtn.innerHTML = JOB_ICON;
    this.jdot = el('span', 'gdot gcount'); this.jdot.hidden = true; this.jobsBtn.append(this.jdot);
    // the Breed Book: its own button (7 Nov 2026, Audrey: "I think we need the breed bible to be a button itself"; it had
    // been only on the farmhouse shelf and in Your coops)
    this.bookBtn = el('button', 'gicon gbookbtn'); this.bookBtn.type = 'button'; this.bookBtn.innerHTML = BOOK_ICON;
    // village orders (7 Nov 2026): a basket, with the number of baskets ready to deliver; from the level they open
    this.ordBtn = el('button', 'gicon gordbtn'); this.ordBtn.type = 'button'; this.ordBtn.innerHTML = BASKET_ICON; this.ordBtn.hidden = true;
    this.odot = el('span', 'gdot gcount'); this.odot.hidden = true; this.ordBtn.append(this.odot);
    // (no game name in the corner: 7 Nov, "No need to display the name of the game"; the level and coins together on the
    // left, the farm's buttons on the right, settings apart)
    // the farm shop's own button beside the coins (10 Nov 2026, Audrey: "Farm shop should have its own entry next to the coins to advertise it more")
    this.shopBtn = el('button', 'gicon gshopbtn'); this.shopBtn.type = 'button'; this.shopBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.6-5h14.8L21 9"/><path d="M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0"/><path d="M5 12.5V20h14v-7.5"/><path d="M10 20v-4.5h4V20"/></svg>'; this.shopLbl = el('span', 'gpan-l');
    this.shopBtn.addEventListener('click', () => { if (this.o.shop) this.o.shop(); else this.coinSheet(); });
    // the pantry's (10 Nov 2026): a dot when a shelf is full, or eggs wait there and it has never been opened
    this.panBtn = el('button', 'gicon gpanbtn'); this.panBtn.type = 'button'; this.panBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16"/><circle cx="8.500" cy="6.700" r="1.100"/><path d="M12.500 13v-2h3v2M8 19v-2.200h2.500V19"/></svg>'; this.panLbl = el('span', 'gpan-l'); this.pdot = el('span', 'gdot'); this.pdot.hidden = true; this.panBtn.append(this.pdot);      // (shelves with things on them, her choice of four 10 Nov 2026 22:14 ("B · Shelves"), at the top right beside the gear: "Pantry icon should not be next to shopping one")
    this.panBtn.addEventListener('click', () => { if (this.o.pantry) this.o.pantry(); else this.pantrySheet({}); });
    // a farm moment going on (20 Nov 2026: "🐔 A hen is out!"): beside the coins; a tap says it again (main.js strayPill)
    this.mom = el('button', 'gpill gmom'); this.mom.type = 'button'; this.mom.hidden = true; this.mom.addEventListener('click', () => { if (this.momTap) this.momTap(); });
    this.stat = el('div', 'gstat'); this.stat.append(this.lvl, this.coins, this.mom);
    this.bdot = el('span', 'gdot gcount'); this.bdot.hidden = true; this.bookBtn.append(this.bdot);      // (a milestone to collect)
    // (10 Nov 2026, Audrey: "Buttons are fine but messy come with a suggestion for them"; her choice "A · Two tidy sides": on the
    // left "my farm": Shop, Pantry, Book, Coops; on the right "today": Orders, Jobs, Shows; each with its name under it)
    this.acts = el('div', 'gacts'); this.acts.append(this.ordBtn, this.jobsBtn, this.showsBtn);
    this.mine = el('div', 'gacts gmine'); this.mine.append(this.shopBtn, this.panBtn, this.bookBtn);      // (no Coops button since 11 Nov 2026, Audrey: "Not sure the button coops is needed"; "Use the book and make sure to add a notification to flag that a coop is waiting in the book": what waited there is at the top of the Book's breeds)
    this.navs = [[this.shopBtn, 'shop_btn'], [this.panBtn, 'pantry_btn'], [this.bookBtn, 'nav_book'], [this.ordBtn, 'nav_orders'], [this.jobsBtn, 'nav_jobs'], [this.showsBtn, 'nav_shows']].map(([b, k]) => { const l = el('small', 'gnav-l'); b.append(l); return [l, k]; });
    this.bar.append(this.stat, this.acts, this.mine, this.gear);
    this.bar.hidden = true;
    document.body.append(this.bar);
    // the sheet
    this.sheet = el('section', 'gsheet'); this.sheet.hidden = true; this.sheet.setAttribute('role', 'dialog');
    const head = el('div', 'gsheet-head');
    this.title = el('h2'); this.x = el('button', 'gicon gx'); this.x.type = 'button';
    this.x.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    this.bk = el('button', 'gicon gx gbackbtn'); this.bk.type = 'button'; this.bk.hidden = true;      // (back to the card before: 30 Nov 2026, Audrey: "We need a return button here")
    this.bk.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>';
    this.bk.addEventListener('click', () => { const f = this.bkFn; if (f) f(); });
    this.pill = el('span', 'ghead-pill'); this.pill.hidden = true;      // (beside the title: a card's own little gauge, e.g. her energy left on the run picker: 18 Dec 2026)
    head.append(this.bk, this.title, this.pill, this.x);
    this.body = el('div', 'gsheet-body');
    this.sheet.append(head, this.body);
    // (more below to scroll to: a soft fade over the last words, gone once at the bottom)
    const more = () => { const m = this.body.querySelector(':scope > .gshop-wrap > .gshop-main'), b = m && m.scrollHeight > m.clientHeight + 4 && getComputedStyle(m).overflowY !== 'visible' ? m : this.body; this.sheet.classList.toggle('gmore', !this.sheet.hidden && b.scrollHeight > b.clientHeight + 4 && b.scrollTop + b.clientHeight < b.scrollHeight - 4); };
    this.body.addEventListener('scroll', more, { passive: true, capture: true });      // (and the shop's tiles, scrolling on their own)
    for (const ev of ['load', 'animationend', 'transitionend']) this.body.addEventListener(ev, more, true);      // (a picture arriving, or something growing in, makes it longer)
    if (window.ResizeObserver) new ResizeObserver(more).observe(this.body);
    if (window.MutationObserver) new MutationObserver(() => { requestAnimationFrame(more); setTimeout(more, 450); }).observe(this.body, { childList: true, subtree: true });
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', more);      // (the words' own font arriving makes them longer)
    this.dim = el('div', 'gdim'); this.dim.hidden = true;
    document.body.append(this.dim, this.sheet);
    // (24 Nov 2026, found while checking the buttons for Audrey: a tap on the farm opens its card as the finger lifts, and the
    // phone's click that follows landed on whatever the new card had under the finger: a tile's picture, a button. A click
    // whose finger went down before the card opened is dropped; a click from the keyboard (no finger) is kept)
    let downAt = -Infinity; this.openedAt = -Infinity;
    window.addEventListener('pointerdown', () => { downAt = performance.now(); }, { capture: true, passive: true });
    const ghost = e => { if (e.isTrusted && e.detail > 0 && downAt < this.openedAt) { e.stopPropagation(); e.preventDefault(); } };
    this.sheet.addEventListener('click', ghost, true); this.dim.addEventListener('click', ghost, true);
    this.x.addEventListener('click', () => this.close());
    this.lvl.addEventListener('click', () => this.levelSheet());
    this.coins.addEventListener('click', () => { if (this.o.shop) this.o.shop(); else this.coinSheet(); });
    this.gear.addEventListener('click', () => this.settings());
    this.coopsBtn.addEventListener('click', () => { if (this.o.coops) this.o.coops(); });
    this.showsBtn.addEventListener('click', () => { if (this.o.shows) this.o.shows(); });
    this.jobsBtn.addEventListener('click', () => { if (this.o.jobs) this.o.jobs(); });
    this.bookBtn.addEventListener('click', () => { if (this.o.book) this.o.book(); else this.bookSheet({}); });
    this.ordBtn.addEventListener('click', () => { if (this.o.orders) this.o.orders(); else this.ordersSheet({}); });
    this.kind = null;
    // opened from the Home Screen: the page runs under the clock (the picture's top only lightly shaded there)
    if (window.__ffApp === true || navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches)) document.documentElement.classList.add('standalone');      // (the store app too: app/make-www.mjs)
    const refit = () => this.fitHero();
    addEventListener('resize', refit); addEventListener('orientationchange', () => setTimeout(refit, 250));
    if (window.visualViewport) visualViewport.addEventListener('resize', refit);
    if (window.ResizeObserver) new ResizeObserver(refit).observe(this.sheet);
  }
  t(k, v, f) { return this.g.t(k, v, f); }
  // ---- the top bar
  refresh() {
    const d = this.g.data; if (!d) return;
    const L = this.g.level, lo = xpFor(L), hi = xpFor(L + 1);
    this.bookBtn.setAttribute('aria-label', this.t('book_title'));

    this.lvlNum.textContent = L; this.lvl.setAttribute('aria-label', this.t('level') + ' ' + L);
    this.ring.style.setProperty('--p', L >= TOP_LEVEL ? 100 : Math.round(100 * (d.xp - lo) / Math.max(1, hi - lo)));
    this.coinNum.textContent = d.coins.toLocaleString(this.g.locale());
    this.coins.setAttribute('aria-label', this.t('coins') + ' ' + d.coins);
    this.gear.setAttribute('aria-label', this.t('settings')); this.x.setAttribute('aria-label', this.t('close'));
    const waiting = this.g.waitingCoops().length > 0 || this.g.rareWaiting().length > 0;      // (a new breed's coop, or a rare baby for your choice)
    this.dot.hidden = !waiting; this.coopsBtn.setAttribute('aria-label', this.t('coops_aria') + (waiting ? ' · ' + this.t('coops_waiting') : ''));
    const jr = this.g.jobsReady(), jn = !this.g.jobs().seen;
    for (const [l, k] of this.navs) { const t = this.t(k); if (l.textContent !== t) l.textContent = t; }
    this.shopBtn.setAttribute('aria-label', this.t('shop_title')); this.panBtn.setAttribute('aria-label', this.t('pantry_title'));
    { const P = this.g.pantryBag(); this.pdot.hidden = !(this.g.pantryFull() || (!P.seen && P.eggs > 0)); }
    const mr = this.g.milesReady() + this.g.waitingCoops().length + this.g.rareWaiting().length + this.g.rareCoops().filter(l => this.g.coopFree(l)).length; this.bdot.hidden = !mr; this.bdot.textContent = mr ? String(mr) : ''; this.bdot.classList.toggle('gnum1', mr > 0);      // (milestones to collect, coops waiting to be placed, rare babies waiting for a choice; 28 Nov 2026: a bought rare trio waiting by the fire for its Pagoda too)
    this.jdot.hidden = !jr && !jn; this.jdot.textContent = jr ? String(jr) : ''; this.jdot.classList.toggle('gnum1', jr > 0);
    this.jobsBtn.setAttribute('aria-label', this.t('jobs_aria') + (jr ? ' · ' + this.t('jobs_ready', { n: jr }) : jn ? ' · ' + this.t('jobs_new') : ''));
    const sd = this.g.showsDot(); this.sdot.hidden = !sd; this.showsBtn.setAttribute('aria-label', this.t('shows_aria') + (sd ? ' · ' + this.t('shows_new') : ''));
    const oo = this.g.ordersOpen(), orr = oo ? this.g.ordersReady() : 0;
    this.ordBtn.hidden = !oo; this.odot.hidden = !orr; this.odot.textContent = orr ? String(orr) : ''; this.odot.classList.toggle('gnum1', orr > 0);
    this.ordBtn.setAttribute('aria-label', this.t('ord_aria') + (orr ? ' · ' + this.t('ord_readyb') : ''));
  }
  momentPill(text, onTap) { if (text) { this.mom.textContent = text; this.mom.hidden = false; this.momTap = onTap; } else { this.mom.hidden = true; this.momTap = null; } }
  showBar() { this.refresh(); this.bar.hidden = false; }
  // ---- sheets
  open(kind, title, modal = false) {
    this.dropPreview();
    // (22 Dec 2026, Audrey: "When I fill an order it brings me back to the top of the popup I think it should just stay where
    // it is": a card drawn again by its own buttons keeps its place and doesn't spring in again; one read top to bottom)
    const stay = !this.sheet.hidden && this.kind === kind && STAY_CARDS.includes(kind) ? this.body.scrollTop : null;
    if (this.twoResolve && kind !== 'twofarms') { const r = this.twoResolve; this.twoResolve = null; r(null); }      // (the two farms' choice not made: asked again later)
    this.kind = kind; this.title.textContent = title; this.body.replaceChildren(); this.pill.hidden = true; this.pill.replaceChildren(); this.openedAt = performance.now(); this.bk.hidden = true; this.bkFn = null;      // (a click begun before this card was drawn isn't for it)
    this.x.hidden = modal; this.dim.hidden = !modal; this.sheet.hidden = false; document.body.classList.add('gopen');
    this.sheet.classList.toggle('gbird', kind === 'bird'); document.body.classList.toggle('gbirdopen', kind === 'bird');      // (a bird's card: beside her, not over her: index.html, 13 Nov 2026)
    this.sheet.classList.toggle('modal', modal); this.sheet.classList.toggle('gcongrats', kind === 'congrats' || kind === 'showres'); document.body.classList.toggle('gcong', kind === 'congrats' || kind === 'showres'); if (stay == null) { this.sheet.classList.remove('in'); void this.sheet.offsetWidth; this.sheet.classList.add('in'); } else queueMicrotask(() => { if (this.kind === kind && !this.sheet.hidden) this.body.scrollTop = stay; });
    this.sheet.classList.toggle('gbook', kind === 'book');          // (the Breed Book: a taller sheet, upright)
    this.sheet.classList.toggle('gupd', kind === 'upgraded');
    this.sheet.classList.toggle('gwt', kind === 'wthanks');
    this.sheet.classList.toggle('gtres', kind === 'trainres');      // (a run's result, sideways: wider and from the top, all of it in sight, no scrolling: 9 Dec 2026, Audrey's screenshot on her Mac)      // (the whole winter collection bought: wide, every coop's tile in view)
    this.sheet.classList.toggle('gtgp', kind === 'barn' || kind === 'barnpick' || kind === 'trainpick' || kind === 'runpick' || kind === 'arclv' || kind === 'crslv' || kind === 'sunenter' || kind === 'feteday' || kind === 'farmer' || kind === 'shows' || kind === 'showpick' || kind === 'geese');      // (the training ground's picker: wider, five hens a row; 30 Nov 2026)
    this.sheet.classList.toggle('gwid', kind === 'away' || kind === 'orders' || kind === 'jobs'); this.sheet.classList.toggle('gwis', WIDE_SHORT.includes(kind));      // (sideways: wider, so all of it is in sight: 29 Dec 2026)
    this.sheet.classList.toggle('gbk', kind === 'basket'); this.sheet.classList.toggle('glvc', kind === 'levelup'); if (kind !== 'levelup') this.sheet.classList.remove('glv2');      // (Mrs Potts' basket: wider, its seven in a row)      // (a coop's new look: as tall as what it says, not the screen's height: index.html)
    this.sheet.classList.toggle('gintro', kind === 'intro'); this.sheet.classList.toggle('gcoop', kind === 'coop'); this.sheet.classList.toggle('gshop2', kind === 'shop' || kind === 'howto' || kind === 'settings');
    this.sheet.classList.toggle('gcenter', CENTER_CARDS.includes(kind));      // (sideways: a message in the middle of the screen; a card about something on the farm on the right, beside it)
    return this.body;
  }
  // a back button at the card's top left, to the card before (fn)
  backTo(fn) { if (!fn) return; this.bkFn = fn; this.bk.hidden = false; this.bk.setAttribute('aria-label', this.t('go_back')); }
  close() {
    if (this.sheet.hidden) return;
    this.dropPreview();
    if (this.twoResolve) { const r = this.twoResolve; this.twoResolve = null; r(null); }
    if (this.kind === 'congrats' && this.news) { for (const n of [].concat(this.news)) this.g.seenNews(n); this.news = null; this.refresh(); this.bumpCoins(); }      // (seen: it won't show again)
    if (this.kind === 'levelup' && this.levelShown) {
      const c = this.g.seenLevel(), w = this.g.fishGift(); this.levelShown = 0;      // (the level's gift of coins; the pond's tin of worms, once)
      if (c) { this.refresh(); this.bumpCoins(); }
      if (w && !this.giftSaid && this.o.say) this.o.say('🪱 ' + this.t('fish_gift', { n: w }));
    }
    if (this.kind === 'showres') { this.g.seenShows(); this.refresh(); this.bumpCoins(); }
    if (this.kind === 'fish' && this.fishThen) { const f = this.fishThen; this.fishThen = null; f(this.g.worms() > 0); }      // (closed: on fishing while there are worms)
    this.sheet.hidden = true; document.body.classList.remove('gcong'); this.dim.hidden = true; document.body.classList.remove('gopen'); document.body.classList.remove('gbirdopen'); const k = this.kind; this.kind = null; this.bird = null; if (this.o.onClose) this.o.onClose(k); }
  get isOpen() { return !this.sheet.hidden; }
  // ---- the story at the start (7 Nov 2026; Audrey: "let's add storytelling that you just inherited the farm but everything
  // is to do"; her choices: "Painted story cards", "Your grandmother"; the pictures hers, from Midjourney): grandma's farm in
  // a few painted pictures, each with its line, before the welcome on a new phone (and from Settings again). Each picture
  // drifts slowly closer; tap or swipe for the next (back with a swipe the other way), Skip in the corner, the last one's
  // "Let's go!". Resolves when it's over
  story() {
    const cards = STORY.map((c, i) => ({ ...c, src: 'story/' + c.src + (this.o.bust || ''), line: this.t('story_' + (i + 1)) }));
    return new Promise(resolve => {
      const box = el('div', 'gstory'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', this.t('settings_story').replace(/^\S+\s/, ''));
      const imgs = cards.map(c => { const im = el('img'); im.alt = ''; im.decoding = 'async'; im.draggable = false; im.src = c.src; if (c.focus) im.style.transformOrigin = c.focus; box.append(im); return im; });      // (not draggable: a swipe stays a swipe)
      const cap = el('div', 'gstory-cap'), text = el('p', 'gstory-text'); cap.append(text);
      const foot = el('div', 'gstory-foot'), dots = el('div', 'gdots'), next = el('button', 'gbtn gstory-next'); next.type = 'button';
      cards.forEach(() => dots.append(el('span')));
      foot.append(dots, next);
      const skip = el('button', 'gstory-skip', this.t('intro_skip')); skip.type = 'button';
      box.append(cap, foot, skip);
      document.body.append(box);
      let at = -1, done = false;
      const show = i => {
        if (i < 0 || i >= cards.length || i === at) return;
        at = i;
        imgs.forEach((im, k) => { im.classList.toggle('on', k === i); if (k === i) { im.style.animation = 'none'; void im.offsetWidth; im.style.animation = ''; } });
        text.classList.remove('in'); void text.offsetWidth; text.textContent = cards[i].line; text.classList.add('in');
        [...dots.children].forEach((d, k) => d.classList.toggle('on', k === i));
        box.classList.toggle('gstory-left', cards[i].foot === 'left');
        next.textContent = i === cards.length - 1 ? this.t('intro_go') : this.t('intro_next');
      };
      const finish = () => { if (done) return; done = true; box.classList.add('out'); setTimeout(() => box.remove(), 450); document.removeEventListener('keydown', key); resolve(); };
      const go = d => { if (at + d >= cards.length) finish(); else show(at + d); };
      next.addEventListener('click', e => { e.stopPropagation(); go(1); });
      skip.addEventListener('click', e => { e.stopPropagation(); finish(); });
      let sx = null, sy = 0, swiped = 0;
      box.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
      box.addEventListener('pointerup', e => {
        if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { swiped = Date.now(); go(dx < 0 ? 1 : -1); }
      });
      box.addEventListener('click', e => { if (e.target.closest('button') || Date.now() - swiped < 400) return; go(1); });      // (a tap on the picture: the next)
      const key = e => { if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') finish(); };
      document.addEventListener('keydown', key);
      show(0);
    });
  }
  // ---- the welcome: language, your farmer (him or her, a name), start
  // the welcome picture over the top of the screen (the farmer, hens of every breed, the geese and the dog: main.js ?poster),
  // with the game's name; the welcome sheet below it
  hero(on) {
    if (!this.heroEl) {
      this.heroEl = el('div', 'ghero');
      const img = this.heroImg = el('img'); img.alt = ''; img.decoding = 'async';
      img.addEventListener('load', () => { this.fitHero(); img.classList.add('on'); });      // (fading in once it's there; its src: fitHero, wide or tall)
      this.heroLogo = el('div', 'glogo'); this.heroTag = el('div', 'gtag');
      this.heroEl.append(img, this.heroLogo); this.heroLogo.after(this.heroTag);
      document.body.append(this.heroEl);
    }
    this.heroLogo.textContent = this.t('brand'); this.heroTag.textContent = this.t('tagline');
    if (firstGameKept()) this.heroTag.append(el('span', 'gtag-first', this.t('welcome_first')));      // (under the tagline: the picture fits below it)
    this.heroEl.hidden = !on;
    document.documentElement.classList.toggle('gwelcoming', on);      // (the page's colour then the picture's top: Safari paints its bars in it)
    if (on) this.fitHero();
  }
  // the picture as big as it can be with all of its main part (HERO.key) in the open space: under the game's name and above
  // the welcome sheet (upright), or beside the card (sideways); centred there, and always covering the screen behind
  fitHero() {
    const H = this.heroEl, img = this.heroImg;
    if (!H || H.hidden || !img) return;
    const W = H.clientWidth, Ht = H.clientHeight; if (!W || !Ht) return;
    const S = this.sheet, side = !S.hidden && !!window.matchMedia && matchMedia(SIDEWAYS).matches;     // (the card on the right)
    const top = this.heroTag.offsetTop + this.heroTag.offsetHeight + 6, left = parseFloat(getComputedStyle(H).paddingLeft) || 0;     // (clear of a notch, sideways)
    const bottom = side || S.hidden ? Ht - 8 : S.offsetTop - 8, right = side ? S.offsetLeft - 8 : W;
    // how far down the picture must reach: under the sheet's round corners, or to the bottom when the sheet doesn't fill the width
    const cover = side || S.hidden || S.offsetWidth < W - 2 ? Ht : Math.min(Ht, S.offsetTop + 32);
    // (the tall picture held upright, the wide one sideways: swapped when the phone turns)
    const kind = side || W > Ht ? 'wide' : 'tall', HERO = HEROES[kind];
    if (img.dataset.kind !== kind) {
      img.dataset.kind = kind; img.classList.remove('on'); img.src = HERO.src + (this.o.bust || '');
      document.documentElement.classList.toggle('gtall', kind === 'tall');
      const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.setAttribute('content', HERO.bar);
    }
    const [x0, y0, x1, y1] = HERO.key, kw = (x1 - x0) * HERO.w, kh = (y1 - y0) * HERO.h;
    let k = Math.min((right - left) / kw, Math.max(60, bottom - top) / kh, 1);    // (never bigger than it was drawn)
    k = Math.max(k, W / HERO.w, cover / HERO.h);
    // (sideways with room above the card, a tablet's or a computer's: the picture right to the screen's edge, moved over
    // rather than closer, so the farmer stays in sight: 28 Nov 2026, the tablet play-through, a band of plain green down the
    // right on 1280x800)
    const full = side && S.offsetTop > 24;
    const iw = HERO.w * k, ih = HERO.h * k;
    let x = (left + right) / 2 - (x0 + x1) / 2 * iw, y = (top + bottom) / 2 - (y0 + y1) / 2 * ih;
    // (sideways the picture need only reach under the card's edge: past it the card covers it, round it the grass colour)
    const reach = side && !full ? Math.min(W, S.offsetLeft + 40) : W;
    x = Math.min(0, Math.max(reach - iw, x)); y = Math.min(0, Math.max(cover - ih, y));
    Object.assign(img.style, { width: iw + 'px', height: ih + 'px', left: x + 'px', top: y + 'px' });
    this.heroFit = { kind, k: +k.toFixed(4), x: Math.round(x), y: Math.round(y), side, open: [0, Math.round(top), Math.round(right), Math.round(bottom)] };
  }
  welcome() {
    return new Promise(resolve => {
      let look = 'm', typed = '';
      const draw = () => {
        this.hero(true);
        const b = this.open('welcome', this.t('welcome_title'), true);
        try { document.documentElement.lang = this.g.lang; } catch (e) { /* */ }      // (the page's language from the start)
        this.dim.hidden = true; this.sheet.classList.add('gwelcome');
        b.append(el('p', 'gtext', this.t('welcome_body')));
        const langRow = el('div', 'grow');
        langRow.append(el('span', 'glabel', this.t('lang')));
        langRow.append(langPicker(this.g.lang, l => { this.g.lang = l; draw(); })); b.append(langRow);
        b.append(el('div', 'glabel gsec', this.t('your_farmer')));
        const who = el('div', 'gchips gwho');
        const lookBtns = [['m', '👨‍🌾', this.t('him')], ['f', '👩‍🌾', this.t('her')]].map(([k, icon, word]) => {
          const c = el('button', 'gchip gbig' + (look === k ? ' on' : '')); c.type = 'button';
          c.append(el('span', 'gemoji', icon), el('span', null, word));
          c.addEventListener('click', () => { look = k; lookBtns.forEach(x => x.classList.toggle('on', x === c)); input.placeholder = this.g.defaultFarmer(look); });
          who.append(c); return c;
        });
        b.append(who);
        const lab = el('label', 'glabel', this.t('name')); lab.htmlFor = 'gname';
        const input = el('input', 'ginput'); input.id = 'gname'; input.type = 'text'; input.maxLength = 20; input.autocomplete = 'off';
        input.setAttribute('autocapitalize', 'words'); input.spellcheck = false; input.placeholder = this.g.defaultFarmer(look); input.enterKeyHint = 'done'; input.value = typed;
        input.addEventListener('input', () => { typed = input.value; });
        b.append(lab, input);
        const go = el('button', 'gbtn', this.t('start')); go.type = 'button';
        go.addEventListener('click', () => { const name = cleanName(input.value); this.sheet.classList.remove('gwelcome'); this.hero(false); this.close(); resolve({ lang: this.g.lang, look, name }); });
        input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); input.blur(); } });
        b.append(go);
        const A = this.o.account;
        // a farm saved online: "Sign in" there brings it to this phone (account.js). Google's sign-in is got ready only
        // once that's tapped (privacy: a new phone's welcome doesn't reach Google by itself), then "Sign in with Google"
        if (A && A.on && !(this.o.age && this.o.age.noAccount())) {      // (not for a player under 13, under 14 in Canada: age.js)
          const si = el('button', 'glink gwelcome-signin', this.t('welcome_signin')); si.type = 'button';
          si.addEventListener('click', () => {
            const box = el('div', 'gwelcome-acct');
            box.append(...this.signInBtns(A, 'gbtn galt'), el('p', 'gnote gacct-privacy', this.t(A.native ? 'acct_privacy_app' : 'acct_privacy')), this.privacyLink());
            si.replaceWith(box);
            const stop = A.watch(st => { if (!box.isConnected) { stop(); return; } if (st === 'empty') { stop(); box.replaceWith(el('p', 'gnote gwelcome-empty', this.t('acct_empty'))); } });
          });
          b.append(si);
        }
        this.fitHero();
      };
      draw();
    });
  }
  // ---- a bird's card: who she is, her personality, experience and trust, where she lives
  // while the farmer's at a job, a note above a card's buttons for another says what he's doing and what's next on his list
  // (main.js farmerBusyText, jobGate: a job asked meanwhile goes on that list, three at most; the card's opened again as
  // the note changes)
  busyNote(btns) {
    const t = this.o.busy ? this.o.busy() : '', list = btns.filter(Boolean);
    if (!t || !list.length) return '';
    list[0].before(el('p', 'gnote gbusy', '🧑‍🌾 ' + t));
    return t;
  }
  // (the tests: an open card's words, its tabs' too, and its pills' whole sentences)
  cardText() { const e = document.querySelector('.gsheet:not([hidden])') || document.querySelector('.gsheet'); if (!e) return '';
    return [e.innerText, ...[...e.querySelectorAll('.gbird-pane[hidden]')].map(x => x.textContent), ...[...e.querySelectorAll('[aria-label]')].map(x => x.getAttribute('aria-label'))].join('\n'); }
  birdCard(b) {
    const g = this.g, f = b.sex === 'h', coop = g.coop(b.coop);
    const body = this.open('bird', b.name);
    this.bird = b.id;
    const champ = g.champion(b);
    const duck = g.kindOf(b.breed);      // (a call duck: a duck or the drake; a peahen or the peacock)
    body.append(el('p', 'gsub', g.breedName(b.breed) + ' · ' + this.t(duck === 'duck' ? (f ? 'duck' : 'drake') : duck === 'pea' ? (f ? 'peahen' : 'peacock') : f ? 'hen' : 'rooster') + (champ ? ' · 🏆 ' + this.t('champ_' + champ, {}, f) : '')));
    // (her stars and the way to the next, first thing on her card: 13 Nov 2026, Audrey: "the chicken 'level' and experience it's
    // quite hidden atm … a progression bar to know where she is at")
    { const s0 = g.stars(b), part0 = g.starPart(b), row = el('div', 'gbirdstars'), st0 = el('span', 'gstars gsmall'); for (let i = 0; i < MAX_STARS; i++) st0.append(el('span', i < s0 ? 'on' : '', i < s0 ? '★' : '☆'));
      row.append(st0);
      if (s0 < MAX_STARS) { const bar = el('div', 'gbar-xp gstarbar'), fill = el('div', 'gbar-fill'); fill.style.width = Math.round(Math.max(0.03, part0) * 100) + '%'; bar.append(fill); row.append(bar, el('span', 'gnote gstarnum', this.t('star_next', { n: Math.round(part0 * 100) }))); }
      else row.append(el('span', 'gnote gstarnum', this.t('exp_top')));
      body.append(row); }
    // (29 Nov 2026, Audrey: "Too much to scroll here"; her choice "Tabs, picture first"): her stars on top, then the farmer's
    // three jobs side by side (a cuddle, her worms, a treat: a button, or a little word on why not, the whole sentence on it
    // for a screen reader), then tabs: About · Tricks · Training · Shows, one at a time (the one picked kept while the game's open)
    const left = g.happyLeft(b), state = this.o.cuddleState ? this.o.cuddleState(b) : 'ok', farmer = g.farmerName();
    const acts = el('div', 'gbird-acts'), pill = (cls, text, full) => { const e = el('p', 'gbird-st ' + cls, text); if (full) { e.title = full; e.setAttribute('aria-label', full); } acts.append(e); return e; };
    let cb = null, wb = null, tb = null;      // (the farmer's jobs here: a cuddle, her worms, a treat)
    if (left > 0) pill('ghappy', '♥ ' + g.howLong(left), this.t('happy_left', { when: g.howLong(left) }, f));
    else if (state === 'night') pill('gcuddlenight', this.t('cuddle_sleep'), this.t('cuddle_night', { farmer }));
    else { cb = el('button', 'gbtn gsmallbtn gcuddle', this.t('cuddle_s')); cb.setAttribute('aria-label', this.t('cuddle_btn')); cb.type = 'button'; cb.addEventListener('click', () => { if (this.o.cuddle) this.o.cuddle(b.id); }); acts.append(cb); }
    // worms (once fishing's open; Audrey's idea): what she finds for the farmer each day, by how much she loves him; "Ask
    // for worms": all of today's at once (given today: more tomorrow; shy: cuddles help; at night: in the morning)
    if (g.fishOpen('pond')) {
      const wn = g.wormsOf(b);
      if (g.wormsGiven(b)) pill('gfound gwormsgot', '🪱 ✓', this.t('worms_given', { name: b.name, farmer }));
      else if (!wn) pill('gwormsshy', '🪱 ' + this.t('worms_none_s'), this.t('worms_shy', { name: b.name, farmer }));
      else if (state === 'night') pill('gwormsnight', '🪱 ' + this.t('bird_morning'), this.t('worms_night', { farmer }));
      else { wb = el('button', 'gbtn gsmallbtn galt gworms', '🪱 ' + this.t('worms_s', { n: wn })); wb.type = 'button'; wb.dataset.worms = 'ask'; wb.setAttribute('aria-label', this.t('worms_ask', { n: wn })); wb.addEventListener('click', () => { if (this.o.askWorms) this.o.askWorms(b.id); }); acts.append(wb); }
    }
    // a treat from the vegetable garden for her coop (7 Nov 2026): one a day for each coop, by day (its card: h.treat)
    if (g.gardenOpen() && coop) {
      if (g.treatToday(coop)) pill('gfound gtreatgot', '🍓 ✓', this.t('treat_had'));
      else if (state !== 'night') { tb = el('button', 'gbtn gsmallbtn galt gtreat', '🍓 ' + this.t('treat_s')); tb.type = 'button'; tb.dataset.treat = 'open'; tb.setAttribute('aria-label', this.t('treat_btn')); tb.addEventListener('click', () => { if (this.o.treat) this.o.treat(coop.id); }); acts.append(tb); }
    }
    // on her eggs (27 Dec 2026): looked after, in the place of a cuddle, or done; and when they hatch
    { const br = coop && coop.brood; if (br && br.hen === b.id && !br.hatched) {
      if (cb) { cb.remove(); cb = null; } else { const h0 = acts.querySelector('.ghappy, .gcuddlenight'); if (h0) h0.remove(); }
      const e = br.care ? el('p', 'gbird-st gfound gcared', '💛 ' + this.t('care_ok')) : el('button', 'gbtn gsmallbtn gcare', '💛 ' + this.t('care_short')); if (!br.care) { e.type = 'button'; e.dataset.care = coop.id; e.addEventListener('click', () => { if (this.o.care) this.o.care(coop.id); }); } acts.prepend(e); this.sitLine = '🪺 ' + this.t('sitting', { n: br.n, when: g.howLong(Math.max(60e3, g.hatchAt(coop) - Date.now())) }); } else this.sitLine = ''; }
    if (g.barnIn(b.id)) { acts.replaceChildren(); pill('gfound gbarnaway', this.t('barn_at')); cb = wb = tb = null; }      // (at the Show barn today: her cuddle and worms when she's home: 18 Dec 2026)
    // (no busy note here since 10 Nov 2026: a cuddle or worms asked while he works are simply done at once)
    const TK = g.tricksOf(b), lv = g.trustLevel(b), trainOn = f && !g.kindOf(b.breed) && g.feteOpen();
    const tabs = el('div', 'gbooktabs gbird-tabs'), panes = el('div', 'gbird-panes'), P = {};
    // (10 Dec 2026, Audrey: "Can you create tabs for this popup. It's better than before but just very busy": under her name
    // and stars only the tabs, one part at a time: ♥ Care first (a cuddle, her worms, a treat; her trust), then her tricks,
    // training, shows, and who she is; the trick buttons of 8 Dec on their own tab, no longer on the card's front)
    const T = [['care', '♥ ' + this.t('bird_tab_care')], ...(TK.length ? [['tricks', '🎓 ' + this.t('tricks_t')]] : []), ...(trainOn ? [['train', '🏁 ' + this.t('bird_tab_train')]] : []), ['shows', '🏆 ' + this.t('bird_tab_shows')], ['about', '🐔 ' + this.t('bird_tab_about')]];
    const cur = T.some(x => x[0] === this.birdTab) ? this.birdTab : 'care';
    for (const [k, label] of T) {
      const sp = label.indexOf(' '), t = el('button', 'gchip' + (k === cur ? ' on' : '')); t.append(el('span', 'gbt-i', label.slice(0, sp)), el('span', 'gbt-t', label.slice(sp))); t.setAttribute('aria-label', label.slice(sp + 1)); t.type = 'button'; t.dataset.btab = k; tabs.append(t);      // (narrow: the picked tab's words, the others their picture)
      const pn = el('div', 'gbird-pane'); pn.dataset.pane = k; pn.hidden = k !== cur; panes.append(pn); P[k] = pn;
      t.addEventListener('click', () => { this.birdTab = k; for (const x of tabs.children) x.classList.toggle('on', x === t); for (const x of panes.children) x.hidden = x !== pn; });
    }
    body.append(tabs, panes);
    const tight = () => { if (!tabs.isConnected || !tabs.clientWidth) return; tabs.classList.add('gmeasure'); const need = tabs.scrollWidth, have = tabs.clientWidth; tabs.classList.remove('gmeasure'); if (need > have - 8) tabs.classList.add('gtight'); };      // (8 px to spare: an iPhone's words come out a little wider than Chrome's, 14 Dec 2026)      // (each tab at its full width for a moment: do they all fit?)
    tight(); requestAnimationFrame(tight); try { document.fonts.ready.then(() => requestAnimationFrame(tight)); } catch (e) { /* */ }      // (and again once the fonts are in)      // (too long for one line, in German say: the picked tab's words, the others their picture)
    // the trust: the hearts, cuddles to the next level (on the Tricks tab, which it opens; About when there are none)
    const trust = el('div', 'gcard-h gbird-trust'), hearts = el('span', 'ghearts'); for (let i = 1; i <= 3; i++) hearts.append(el('span', i <= lv ? 'on' : '', i <= lv ? '♥' : '♡'));
    trust.append(hearts, el('span', 'gcard-t', this.t('trust_lv' + lv)));
    if (lv < 3) { const need = TRUST_AT[lv + 1] - b.trust; trust.append(el('span', 'gnote gbird-need', this.t(need === 1 ? 'trust_next1' : 'trust_next', { n: need, level: this.t('trust_lv' + (lv + 1)) }))); }
    P.care.append(acts, trust); if (this.sitLine) P.care.prepend(el('p', 'gtext gbird-sit', this.sitLine));
    if (g.fishOpen('pond')) { const w = el('p', 'gnote gbird-wormshow', '🪱 ' + [1, 2, 3].map(l => this.t('trust_lv' + l) + ' ' + l).join(' · ')); w.setAttribute('aria-label', this.t('worms_how')); P.care.append(w); }      // (how many worms each trust finds, a day)
    // About: her personality, her eggs (or her brood), where and since when
    { const A = P.about, ph = el('div', 'gcard-h');
      ph.append(el('span', 'gemoji', PERS_INFO[b.pers].icon), el('span', 'gcard-t', g.persName(b.pers, b.sex)));
      A.append(ph, el('p', 'gtext gbird-pers', g.persLine(b.pers, b.sex, g.kindOf(b.breed))));
      if (b.pers === 'glutton' && b.sex === 'h' && !g.kindOf(b.breed)) {      // (the Glutton's apples; her tree still to come: no room for it yet)
        const hc = g.coop(b.coop), tree = hc && hc.ap && hc.ap.side, ap = el('p', 'gnote ' + (tree ? 'gapples' : 'gapples0'), this.t(tree ? 'apple_line' : 'apple_line0'));      // (one line: her apples, or her tree to come)
        ap.setAttribute('aria-label', this.t('apple_line') + (tree ? '' : ' ' + this.t('apple_line0'))); A.append(ap);
      }
      if (f && coop) {
        const br = coop.brood && coop.brood.hen === b.id ? coop.brood : null, now = Date.now(); let line;
        if (br && !br.hatched) { const ms = g.hatchAt(coop) - now; line = ms < 1800e3 ? this.t('hatch_soon', { n: br.n }) : this.t('sitting', { n: br.n, when: g.howLong(ms) }); }
        else if (br && now < g.youngAt(coop)) line = this.t(g.dk('raising', duck), { n: br.n, when: g.howLong(Math.max(60e3, g.youngAt(coop) - now)) });
        else if (br) { const ms = g.grownAt(coop) - now; line = ms < 1800e3 ? this.t('grow_soon', { n: br.n }) : this.t(g.dk('raising_y', duck), { n: br.n, when: g.howLong(ms) }); }
        else line = this.t(g.baseOf(b.breed) === 'sil' ? 'lays_sil' : 'lays', { p: g.henEggPrice(b) });
        A.append(el('p', 'gtext gbird-eggs', '🥚 ' + line));
      }
      const where = coop ? (coop.tier === 0 && !coop.name ? this.t('coop_rustic', { coop: g.coopName(coop) }) : g.coopName(coop)) : '';
      const date = new Date(b.since).toLocaleDateString(g.locale(), { day: 'numeric', month: 'long', year: 'numeric' });
      const forever = el('p', 'gforever gnote'); forever.append(el('span', 'gheart', '♥'), document.createTextNode(' ' + this.t(f ? 'forever_h' : 'forever_r') + ' · ' + this.t('lives_in', { coop: where }))); forever.title = this.t('since', { date });      // (since when: on it, for a screen reader)
      forever.setAttribute('aria-label', forever.textContent + ' · ' + this.t('since', { date }));
      A.append(forever); }
    // tricks with trust (28 Nov 2026, "Yes, as drawn"): each with what it is; Try it once her trust allows (by day: h.trick,
    // main.js), else the trust it needs; a tick once learned
    if (TK.length) {
      const kc = el('div', 'gtricks'); kc.append(trust.cloneNode(true));      // (her trust here too: what the tricks need)
      for (const T2 of TK) {
        // (11 Dec 2026, her "Yes, as described": three lessons a trick, one a day: its three dots, filled as they're had; the
        // next lesson's button; "Next lesson tomorrow" once today's is done; learned: ✓ and Try it, as often as you like)
        const row = el('div', 'gtrick'), t = el('div', 'gtrick-t'), nm = el('p', 'gtrick-n', T2.e + ' ' + this.t('trick_' + T2.id) + (T2.learned ? ' ✓' : ''));
        if (T2.open && !T2.learned) { const dots = el('span', 'gtrick-dots'); dots.setAttribute('aria-label', this.t('trick_lesson_of', { n: T2.lessons })); for (let k = 0; k < 3; k++) dots.append(el('i', k < T2.lessons ? 'on' : '')); nm.append(dots); }
        t.append(nm, el('p', 'gnote', T2.open && T2.today ? '📅 ' + this.t('trick_tomorrow') : this.t('trick_' + T2.id + '_d', { farmer }))); row.append(t); row.dataset.trick = T2.id;      // (what it is; once today's lesson is had, when the next is)
        if (!T2.open) row.append(el('span', 'gtrick-lock', this.t('trick_lock', { level: this.t('trust_lv' + T2.trust) })));
        else if (state !== 'night' && !T2.today) { const go = el('button', 'gbtn gsmallbtn', T2.learned ? this.t('trick_try') : '🎓 ' + this.t('trick_teach', { n: T2.lesson })); go.type = 'button'; go.dataset.try = T2.id; go.addEventListener('click', () => { if (this.o.trick) this.o.trick(b.id, T2.id); }); row.append(go); }
        kc.append(row);
      }
      P.tricks.append(kc);
    }
    // race training (29 Nov 2026, the training ground "Yes, as drawn"): her fitness as five bolts, then Train her (h.train,
    // her laps left today), or why not (not Friendly yet, trained today, night)
    if (trainOn) {
      const rc = el('div', 'gtrain');
      rc.append(this.skillEl(b));      // (her two levels and her energy: 3 Dec 2026, "Yes, as drawn")
      rc.append(this.formEl(b, true));      // (her form for the Sunday games: 30 Nov 2026)
      if (lv < FETE.train.trust) rc.append(el('p', 'gnote', this.t('tr_need')));
      else if (state === 'night') rc.append(el('p', 'gnote', this.t('tr_day')));
      else { const row = el('div', 'gtrick'), tt = el('div', 'gtrick-t'); tt.append(el('p', 'gnote', this.t('sk_counts'))); row.append(tt);      // (every run counts: 7 Dec 2026)
        const go = el('button', 'gbtn gsmallbtn', this.t('tr_btn')); go.type = 'button'; go.dataset.train = b.id; go.addEventListener('click', () => { if (this.o.train) this.o.train(b.id); }); row.append(go); rc.append(row); }
      P.train.append(rc);
    }
    // shows: her rosettes (by show and place), a champion, the show she's entered in
    if (b.crowns && P.shows) P.shows.append(el('p', 'gtext gfd-sash', this.t('sg_crowns', { n: b.crowns })));      // (her champion's sash from the Sunday games: 30 Nov 2026)
    if (g.barnBuilt() && !duck && P.shows) {      // (the Show barn: 18 Dec 2026)
      const sc = P.shows, why = g.barnCan(b.id), row = el('div', 'gtrick gbarn-row'), tt = el('div', 'gtrick-t');
      if (why === 'in') { tt.append(el('p', 'gtrick-n', this.t('barn_at'))); row.append(tt); const bk = el('button', 'gbtn gsmallbtn galt', this.t('barn_back', { name: b.name })); bk.type = 'button'; bk.dataset.barn = 'home'; bk.addEventListener('click', () => { if (this.o.barnHome) this.o.barnHome(b.id); }); row.append(bk); }
      else { tt.append(el('p', 'gtrick-n', '🎀 ' + this.t('barn_name')), el('p', 'gnote', why === 'shut' ? this.t(new Date().getHours() >= SHOWBARN.close ? 'barn_shut_eve' : 'barn_why_shut') : why === 'full' ? this.t('barn_why_full') : why ? this.t('barn_why_busy', { name: b.name }) : this.t('barn_hours'))); row.append(tt);
        if (!why) { const go = el('button', 'gbtn gsmallbtn', this.t('barn_go')); go.type = 'button'; go.dataset.barn = 'go'; go.setAttribute('aria-label', this.t('barn_go_l', { name: b.name })); go.addEventListener('click', () => { if (this.o.barnGo) this.o.barnGo(b.id); }); row.append(go); } }
      sc.append(row);
    }
    { const sc = P.shows, ros = g.rosettesOf(b), ent = g.showOf(b.id);
      if (ros.some(n => n > 0)) {
        SHOW_TIERS.forEach((tier, ti) => {
          if (!ros.slice(ti * 3, ti * 3 + 3).some(n => n > 0)) return;
          const row = el('div', 'grosrow'); row.append(el('span', 'grostier', this.t('tier_' + tier)));
          for (let p = 1; p <= 3; p++) { const n = ros[ti * 3 + p - 1]; if (!n) continue; const r = el('span', 'gros'), ic = el('span', 'gros-i'); ic.innerHTML = rosette(p, p === 1 && tier !== 'v'); r.append(ic, el('span', 'gros-n', '×' + n)); r.setAttribute('aria-label', g.place(p, f) + ' ×' + n); row.append(r); }
          sc.append(row);
        });
        if (champ) sc.append(el('p', 'gtext gchamp', '🏆 ' + this.t('champ_' + champ, {}, f)));
      }
      if (b.bis) sc.append(el('p', 'gtext gchamp gbis', '🎗️ ' + this.t('bis_sash') + (b.bis > 1 ? ' ×' + b.bis : '')));      // (Best in show at the fête: her sash)
      { const F = g.data.fd; if (F && F.bis && F.bis.b === b.id && !F.bis.p && g.feteDayOn()) sc.append(el('p', 'gtext gfound', '🏆 ' + this.t('fd_bis_card_in'))); }
      if (ent) sc.append(el('p', 'gtext gfound', this.t('show_card_in', { show: g.showName(ent.id), when: g.howLong(Math.max(60e3, g.showJudgedAt(ent.id) - Date.now())) })));
      else if (!ros.some(n => n > 0) && !b.bis) sc.append(el('p', 'gnote', this.t('ros_none', {}, f))); }
  }
  // ---- a brood (27 Dec 2026, Audrey: "Make it more obvious when the chicken is laying babies as my sister said one morning she had baby
  // chicks and she had no clue where it came from"): a hen on her eggs: when they hatch, what comes next in four little pictures, and
  // Look after her (h.care: her little ones born better); hatched: whose they are and where they came from
  broodCard(coop, h) {
    const g = this.g, br = coop.brood, mum = g.bird(br.hen), name = mum ? mum.name : '', born = br.hatched, kind = g.kindOf(coop.breed);
    const b = this.open('brood', (born ? '🐣 ' : '🪺 ') + this.t(born ? 'born_t' : 'brood_t', { name, n: br.n }), true); this.bird = null; this.sheet.classList.add('gtip');
    const row = el('div', 'gtip-row'), pic = el('div', 'gtip-pic gtip-brood'), side = el('div', 'gbrood-side');
    if (kind) pic.append(el('span', 'gtip-emo', born ? '🐣' : '🪺')); else { const im = el('img'); im.alt = ''; im.decoding = 'async'; im.src = 'tips/' + (born ? 'born' : 'sitting') + '.webp' + (this.o.bust || ''); pic.append(im); }
    if (born) side.append(el('p', 'gtext', this.t('born_b', { n: br.n, name })), el('p', 'gtext gbrood-n' + (br.care ? ' on' : ''), (br.care ? '💛 ' : '💡 ') + this.t(br.care ? 'born_care' : 'born_tip')));
    else {
      const ms = Math.max(60e3, g.hatchAt(coop) - Date.now()), bar = el('div', 'gbar-xp gfeedbar'), fill = el('div', 'gbar-fill'); fill.style.width = Math.round(100 * Math.max(0.03, Math.min(1, 1 - ms / 86400e3))) + '%'; bar.append(fill);
      side.append(el('p', 'gtext', this.t('brood_when', { when: g.howLong(ms) })), bar, el('p', 'gtext gbrood-n' + (br.care ? ' on' : ''), '💛 ' + this.t(br.care ? 'brood_done' : 'brood_gain')));
    }
    row.append(pic, side);
    const way = el('div', 'gwway gbrood-way'), I = born ? ['🪺', '🐣', '🐔', 'C'] : ['🪺', '💛', '🐣', 'C']; this.t(born ? 'born_way' : 'brood_way').split('|').forEach((w, i) => { const s = el('div', 'gwway-s' + (!born && i === 1 && br.care ? ' done' : '')); s.append(I[i] === 'C' ? el('span', 'gwway-e gcoin') : el('span', 'gwway-e', I[i]), el('span', 'gwway-t', w)); if (i) way.append(el('span', 'gwway-a', '›')); way.append(s); });
    const st = el('div', 'gstick'), btn = (cls, text, k, f) => { const e = el('button', 'gbtn' + cls, text); e.type = 'button'; e.dataset.brood = k; e.addEventListener('click', f); st.append(e); };
    const care = !born && !br.care;
    btn(' galt', this.t(born ? 'born_see' : 'brood_see'), 'see', () => h.see());
    if (care) btn('', '💛 ' + this.t('brood_care', { name }), 'care', () => h.care()); else btn('', this.t('tip_ok'), 'ok', () => this.close());
    b.append(row, way, st);
  }
  // several broods born: one card, a row for each mum, her little ones as eggs hatched, 💛 if she was looked after
  bornAll(L, h) {
    const g = this.g, b = this.open('brood', '🐣 ' + this.t('born_ts', { n: L.reduce((a, c) => a + c.brood.n, 0) }), true); this.bird = null; this.sheet.classList.add('gtip');
    const row = el('div', 'gtip-row'), pic = el('div', 'gtip-pic gtip-brood'), im = el('img'), side = el('div', 'gbrood-side'), list = el('div', 'gborn'); im.alt = ''; im.decoding = 'async'; im.src = 'tips/born.webp' + (this.o.bust || ''); pic.append(im);
    for (const c of L) { const s = el('span', 'gborn-m'), mum = g.bird(c.brood.hen); s.append(el('b', '', mum ? mum.name : ''), el('span', 'gborn-k', '🐣'.repeat(Math.min(6, c.brood.n)))); if (c.brood.care) s.append(el('span', 'gborn-h', '💛')); list.append(s); }
    side.append(list, el('p', 'gtext gbrood-n', '💛 ' + this.t('born_cares'))); row.append(pic, side);
    const st = el('div', 'gstick'); for (const [cls, k, f, text] of [[' galt', 'see', () => h.see(), 'born_see'], ['', 'ok', () => this.close(), 'tip_ok']]) { const e = el('button', 'gbtn' + cls, this.t(text)); e.type = 'button'; e.dataset.brood = k; e.addEventListener('click', f); st.append(e); }
    b.append(row, st);
  }
  // ---- a chick: whose she is, when she's grown and off to a new farm
  chickCard(name, coop, mum, ms, rare) {
    const g = this.g, body = this.open('chick', name);
    this.bird = null;
    const duck = g.kindOf(coop.breed);      // (a call duckling, a peachick)
    body.append(el('p', 'gsub', this.t(g.dk('chick_of', duck), { breed: g.breedName(coop.breed), name: mum ? mum.name : '' })));
    if (rare) body.append(el('p', 'gtext grare', this.t('rare_chick', { line: g.breedName(rare) })));
    const cc = el('div', 'gcard');
    cc.append(el('div', 'glabel', this.t(duck === 'duck' ? 'duckling' : duck === 'pea' ? 'peachick' : 'chick')), el('p', 'gtext', ms > 1800e3 ? this.t(g.dk('chick_grows', duck), { when: g.howLong(ms) }) : this.t(g.dk('chick_soon', duck))));
    body.append(cc);
  }
  // ---- a young hen or rooster (a day after hatching): whose, when off to a new farm (the rating then: congratsCard)
  youngCard(name, sex, coop, mum, ms, rare) {
    const g = this.g, body = this.open('chick', name), f = sex === 'h';
    this.bird = null;
    body.append(el('p', 'gsub', this.t('young_of', { breed: g.breedName(coop.breed), name: mum ? mum.name : '', kid: this.t(f ? 'daughter' : 'son') })));
    if (rare) body.append(el('p', 'gtext grare', this.t(f ? 'rare_young_h' : 'rare_young_r', { line: g.breedName(rare) })));
    const cc = el('div', 'gcard'), ch = el('div', 'gcard-h'), duck = g.kindOf(coop.breed);
    ch.append(el('span', 'gemoji', duck === 'duck' ? '🦆' : duck === 'pea' ? '🦚' : f ? '🐔' : '🐓'), el('span', 'gcard-t', this.t(g.dk(f ? 'young_h' : 'young_r', duck))));
    cc.append(ch, el('p', 'gtext', ms > 1800e3 ? this.t(f ? 'young_leaves' : 'young_leaves_r', { when: g.howLong(ms) }) : this.t('young_soon')));
    body.append(cc);
  }
  // ---- congratulations: a brood grown up and gone to a new farm (game.js news): each young hen and rooster with its rating
  // and coins, the total, and the parents' experience (better chicks next time). Seen when it's closed
  congratsCard(n, away) {
    const g = this.g, mum = g.bird(n.hen), dad = n.dad ? g.bird(n.dad) : null, body = this.open('congrats', '🎉 ' + this.t('congrats'));
    this.bird = null; this.news = n;
    body.append(el('p', 'gsub', this.t(away ? 'congrats_away' : 'congrats_sub', { name: mum ? mum.name : '' })));
    const list = el('div', 'gcard gkids');
    for (const k of n.kids) {
      const row = el('div', 'gkid' + (k.rare ? ' gkid-rare' : '')), st = el('span', 'gstars gsmall');
      st.setAttribute('aria-label', k.stars + ' / ' + MAX_STARS);
      for (let i = 0; i < MAX_STARS; i++) st.append(el('span', i < k.stars ? 'on' : '', i < k.stars ? '★' : '☆'));
      const c = el('span', 'gkid-c'); c.append(el('span', 'gcoin gcoin-s'), document.createTextNode('+' + k.coins));
      const duck = g.kindOf((g.coop(n.coop) || {}).breed || (mum && mum.breed)), what = k.rare ? '✨ ' + g.breedName(k.rare) : this.t(g.dk(k.sex === 'h' ? 'young_h' : 'young_r', duck));
      row.append(this.kidPic(k.rare || (g.coop(n.coop) || {}).breed || (mum && mum.breed), k.sex === 'h'), el('span', 'gkid-t', what), st, k.wait ? el('span', 'gkid-c') : c);
      list.append(row);
      // a rare one: kept or sold for you (its trio complete), or yours to choose now (still waiting)
      if (k.rare && k.full) list.append(el('p', 'gnote gkid-n', this.t('rare_full', { line: g.breedName(k.rare) })));
      const e = k.wait && g.rareWaiting().find(x => x.id === k.wait);
      if (e && this.o.rare) list.append(this.rareChoice(e, () => this.congratsCard(n, away)));
    }
    body.append(list, el('p', 'gtotal', this.t('congrats_total', { c: n.coins, xp: n.xp }))); if (n.care) body.append(el('p', 'gtext gbrood-n on gcenter', '💛 ' + this.t('congrats_care', { c: n.care })));
    const dk = k => g.dk(k, g.kindOf(mum && mum.breed));
    if (mum) body.append(el('p', 'gnote', dad ? this.t(dk('congrats_exp'), { mum: mum.name, dad: dad.name }) : this.t(dk('congrats_exp1'), { mum: mum.name })));
    const ok = el('button', 'gbtn', this.t('congrats_ok')); ok.type = 'button';
    ok.addEventListener('click', () => this.close());
    body.append(ok);
  }
  // several broods grown up and gone (29 Dec 2026): one card, a row for each mum: her young ones' pictures and what they fetched; a rare
  // one waiting has its own choice under it
  congratsAll(L, away) {
    const g = this.g, body = this.open('congrats', '🎉 ' + this.t('congrats')), sum = k => L.reduce((a, n) => a + (n[k] || 0), 0); this.bird = null; this.news = L;
    body.append(el('p', 'gsub', this.t(away ? 'congrats_aways' : 'congrats_subs', { n: L.reduce((a, n) => a + n.kids.length, 0) })));
    const list = el('div', 'gcard gkids');
    for (const n of L) {
      const mum = g.bird(n.hen), line = k => k.rare || (g.coop(n.coop) || {}).breed || (mum && mum.breed), row = el('div', 'gkid'), pics = el('span', 'gkid-ps'), c = el('span', 'gkid-c');
      for (const k of n.kids.slice(0, 6)) pics.append(this.kidPic(line(k), k.sex === 'h'));
      c.append(el('span', 'gcoin gcoin-s'), document.createTextNode('+' + n.coins)); row.append(el('span', 'gkid-t', (mum ? mum.name : '') + (n.care ? ' 💛' : '')), pics, c); list.append(row);
      for (const k of n.kids) { if (!k.rare) continue; const e = k.wait && g.rareWaiting().find(x => x.id === k.wait);
        if (k.full) list.append(el('p', 'gnote gkid-n', this.t('rare_full', { line: g.breedName(k.rare) })));
        else if (e && this.o.rare) list.append(el('p', 'gnote gkid-n', '✨ ' + g.breedName(k.rare)), this.rareChoice(e, () => this.congratsAll(L, away))); }
    }
    body.append(list, el('p', 'gtotal', this.t('congrats_total', { c: sum('coins'), xp: sum('xp') })));
    const ok = el('button', 'gbtn', this.t('congrats_ok')); ok.type = 'button'; ok.addEventListener('click', () => this.close()); body.append(ok);
  }
  // ---- a rare baby, grown (release 2 step 2): keep (the basket by the farmhouse fire) or sell (main.js: this.o.rare)
  rareChoice(e, then) {
    const row = el('div', 'grow grare-row'), f = e.sex === 'h';
    const keep = el('button', 'gbtn gsmallbtn grare-keep', this.t(f ? 'rare_keep_h' : 'rare_keep_r')); keep.type = 'button';
    const sell = el('button', 'gbtn galt gsmallbtn grare-sell', this.t('rare_sell', { c: rarePrice(e.stars).toLocaleString(this.g.locale()) })); sell.type = 'button';
    keep.addEventListener('click', () => { this.o.rare.keep(e.id); if (then) then(); });
    sell.addEventListener('click', () => { this.o.rare.sell(e.id); if (then) then(); });
    row.append(keep, sell);
    return row;
  }
  // ---- a first-time tip (14 Dec 2026, Audrey: "When you start the game, are all the features guided? Like this is fishing,
  // find rare fish bla bla, this is the gold egg, hidden randomly", her "First-time tip cards"): a picture beside two or three
  // lines, and Got it; each shown once (game.js tips). id: rarefish, goldegg, tricks, apple, honey, jobs, mile; v: the names
  tipCard(id, v = {}, then = null) {
    const PIC = { barnnew: 'tips/barn.webp', barn: 'tips/barn.webp', rarefish: 'fish/big_bertha.webp', tricks: 'tips/tricks.webp', honey: 'decor/beehives.webp', jobs: 'jobs/cuddle.webp' }, EGG = { goldegg: 'gold', apple: 'apple' }, EMO = { mile: '🏅' };
    const b = this.open('tip', this.t('tip_' + id + '_t', v), true); this.bird = null; this.sheet.classList.add('gtip');
    const row = el('div', 'gtip-row'), pic = el('div', 'gtip-pic gtip-' + id);
    if (PIC[id]) { const im = el('img'); im.alt = ''; im.decoding = 'async'; im.src = PIC[id] + (this.o.bust || ''); pic.append(im); }
    else if (EGG[id]) pic.innerHTML = eggSvg(EGG[id]);
    else pic.append(el('span', 'gtip-emo', EMO[id] || '💡'));
    row.append(pic, el('p', 'gtext gtip-t', this.t('tip_' + id + '_b', v)));
    const st = el('div', 'gstick'), ok = el('button', 'gbtn', this.t('tip_ok')); ok.type = 'button'; ok.dataset.tip = id;
    ok.addEventListener('click', () => { this.close(); if (then) then(); }); st.append(ok);
    if (id === 'barnnew' && this.o.showBarn) { const go = el('button', 'gbtn galt', this.t('barn_see')); go.type = 'button'; go.dataset.barn = 'see'; go.addEventListener('click', () => { this.close(); this.o.showBarn(); }); st.append(go); }      // (the Show barn's news: a look at it)
    b.append(row, st);
  }
  rareCard(e) {
    const g = this.g, coop = g.coop(e.coop), body = this.open('rare', this.t('rare_card_t', { line: g.breedName(e.line) })), f = e.sex === 'h';
    this.bird = null;
    const st = el('p', 'gstars'); for (let i = 0; i < MAX_STARS; i++) st.append(el('span', i < e.stars ? 'on' : '', i < e.stars ? '★' : '☆'));
    body.append(el('p', 'gsub', this.t('rare_of', { line: g.breedName(e.line), kind: this.t(f ? 'young_h' : 'young_r') })), st,
      el('p', 'gtext', this.t(f ? 'rare_card_body' : 'rare_card_body_r', { coop: coop ? g.coopName(coop) : '' })));
    if (this.o.rare) body.append(this.rareChoice(e, () => this.close()));
  }
  // ---- a coop's feeder: how full, how long it lasts, fill it (main.js sends the farmer)
  // a coop's feeder (29 Nov 2026, Audrey: "We should not have to scroll, a touch too wordy. Add an option feed + treats at the
  // same time"): how full, how long it lasts and the grain in store on one line, its bar; then side by side Fill it and
  // Fill + their favourite (three of the breed's favourite vegetable mixed in as it's filled: one more egg a day each for
  // three days, game.js FEEDS); under them, one short line on the favourite (or how long it's on for, or its level)
  feederSheet(coop, onFill, onFav) {
    const g = this.g, q = g.fillQuote(coop), left = g.feedLeft(coop), h = g.feedHours(coop);
    const b = this.open('feeder', this.t('feeder_title', { coop: g.coopName(coop) }));
    this.feederCoop = coop.id;
    const pct = Math.round(left * 100), top = el('div', 'gfeed-top');
    top.append(el('p', 'gtext gfeedpct', (pct >= 99 ? this.t('feed_full') : pct <= 0 ? this.t('feed_empty') : this.t('feed_pct', { p: pct })) + (left > 0 ? ' · ' + this.t('feed_h', { h: Math.max(1, Math.round(h)) }) : '')));
    if (g.data.grain >= 0.5) top.append(el('span', 'gfeed-grain', '🌾 ' + Math.floor(g.data.grain).toLocaleString(g.locale())));
    const bar = el('div', 'gbar-xp gfeedbar' + (left < 0.25 ? ' low' : '')); const fill = el('div', 'gbar-fill'); fill.style.width = Math.max(0, Math.min(100, pct)) + '%'; bar.append(fill);
    b.append(top, bar);
    const grain = q.grain >= 0.01 && !q.full && !q.broke && !q.scraps, row = el('div', 'gfeed-row');
    const go = el('button', 'gbtn', q.full ? this.t('fill_full') : q.broke ? this.t('fill_broke') : q.scraps ? this.t('fill_scraps') : grain && !q.cost ? this.t('fill_free') : grain && !q.partial ? this.t('fill_grain_c', { c: q.cost }) : this.t(q.partial ? 'fill_part' : 'fill_btn', { c: q.cost }));
    go.type = 'button'; go.disabled = !!(q.full || q.broke); if (go.disabled) go.classList.add('galt'); go.dataset.fill = '1';
    go.addEventListener('click', () => { if (!go.disabled) onFill(); });
    row.append(go); b.append(row);
    // (its breed's own feed: Fill + 3 of it, beside Fill it; mixed in even when the feeder is full)
    const fs = g.favState(coop);
    if (fs && (g.gardenOpen() || fs.state === 'on')) {
      const C = CROPS[fs.crop], name = this.t('crop_l_' + fs.crop);
      if (fs.state !== 'on' && fs.state !== 'level') {
        const mix = el('button', 'gbtn' + (fs.state === 'can' ? ' gfeed-fav' : ' galt'), C.e + ' ' + this.t('fill_fav', { crop: name })); mix.type = 'button'; mix.disabled = fs.state !== 'can'; mix.dataset.mix = fs.crop;
        mix.addEventListener('click', () => { if (!mix.disabled && onFav) onFav(); }); row.append(mix);
      }
      const line = el('p', 'gnote gfav-l'); line.dataset.fav = fs.state;
      line.textContent = fs.state === 'on' ? C.e + ' ' + this.t('fav_on', { t: this.dur(fs.left) }) : fs.state === 'level' ? C.e + ' ' + this.t('fav_lock', { crop: this.t('crop_' + fs.crop), l: fs.level }) : C.e + ' ' + this.t('fav_short');
      b.append(line);
      if (fs.state !== 'level') { const st = top.querySelector('.gfeed-grain') || top.appendChild(el('span', 'gfeed-grain', '')); st.textContent = (st.textContent ? st.textContent + ' · ' : '') + C.e + ' ' + fs.have; }      // (the stores beside how full it is: the grain, their favourite)
    }
  }
  // ---- eggs flying from the nest to the coins, then the coins counted up
  flyEggs(from, n, colour, done, cls = 'gegg') {
    const to = ((cls === 'gegg' || cls === 'gjar') && this.panBtn.offsetWidth ? this.panBtn : this.coins).getBoundingClientRect(), tx = to.left + 18, ty = to.top + to.height / 2;      // (eggs and jars: to the pantry, 10 Nov 2026)
    const k = Math.max(1, Math.min(6, n)); let left = k;
    for (let i = 0; i < k; i++) {
      const e = el('div', cls); if (colour) e.style.background = colour; e.style.left = (from.x - 9) + 'px'; e.style.top = (from.y - 11) + 'px'; document.body.append(e);
      const dx = tx - from.x, dy = ty - from.y, lift = -40 - 20 * (i % 3);
      const a = e.animate ? e.animate([
        { transform: 'translate(0,0) scale(0.6) rotate(0deg)', opacity: 0 },
        { transform: `translate(${dx * 0.35}px,${dy * 0.35 + lift}px) scale(1.15) rotate(${i % 2 ? 40 : -40}deg)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${dx}px,${dy}px) scale(0.55) rotate(${i % 2 ? 120 : -120}deg)`, opacity: 0.9 }],
        { duration: 720, delay: i * 90, easing: 'cubic-bezier(0.4, 0, 0.6, 1)', fill: 'both' }) : null;
      const end = () => { e.remove(); if (--left === 0) { this.refresh(); this.bumpCoins(); if (done) done(); } };
      if (a) a.onfinish = end; else setTimeout(end, 720 + i * 90);
    }
  }
  // coins just come in, their "+15" rising by the counter
  coinsPlus(n) {
    if (!(n > 0)) return; const r = this.coins.getBoundingClientRect(), e = el('div', 'gplus'); e.textContent = '+' + n.toLocaleString(this.g.locale()); e.style.left = (r.right + 8) + 'px'; e.style.top = (r.top + r.height / 2 - 13) + 'px'; document.body.append(e); this.bumpCoins();
    const a = e.animate ? e.animate([{ transform: 'translateY(10px) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.12 }, { transform: 'none', opacity: 1, offset: 0.8 }, { transform: 'translateY(-8px)', opacity: 0 }], { duration: 3200, fill: 'both' }) : null;
    if (a) a.onfinish = () => e.remove(); else setTimeout(() => e.remove(), 3200);
  }
  bumpCoins() { this.coins.classList.remove('gbump'); void this.coins.offsetWidth; this.coins.classList.add('gbump'); }
  levelSheet() {
    const g = this.g, L = g.level, d = g.data;
    const b = this.open('level', this.t('level_title', { n: L }));
    if (L >= TOP_LEVEL) { b.append(el('p', 'gtext', this.t('level_top'))); return; }
    const lo = xpFor(L), hi = xpFor(L + 1);
    const bar = el('div', 'gbar-xp'); const fill = el('div', 'gbar-fill'); fill.style.width = Math.round(100 * (d.xp - lo) / Math.max(1, hi - lo)) + '%'; bar.append(fill);
    b.append(bar, el('p', 'gtext', this.t('level_xp', { xp: d.xp - lo, need: hi - lo, next: L + 1 })), el('p', 'gnote', this.t('level_how')));
    // the land: how much, and what the next level brings
    const n = g.landNext(), lc = el('div', 'gcard'), lh = el('div', 'gcard-h');
    lh.append(el('span', 'gemoji', '🌱'), el('span', 'gcard-t', d.land.length === 1 ? this.t('land_count1') : this.t('land_count', { n: d.land.length })));
    lc.append(lh, el('p', 'gtext', !n ? this.t('land_all') : g.level >= n.level ? this.t('land_new', { c: n.price }) : this.t('level_next_land', { n: n.level })));
    b.append(lc);
  }
  // ---- a moment to celebrate, over the farm (7 Dec 2026, Audrey: "Create an animation for when a new level is reached", her
  // choice "Both" (this, and the farmer cheering on the farm: main.js); and "One of my chicken layed a special heart egg. I
  // need it to have an animation / statement too"): in the middle a showpiece, golden rays turning slowly behind it, a burst
  // of confetti and feathers (hearts for a heart egg), its title and a line, a little fanfare; a tap, or a few seconds, and
  // on (o.then). A level: a golden rosette flies in from the level ring at the top, growing, and its number turns over from
  // the last level to the new one. An egg: it drops in with a bounce and a wobble. o: { kind: 'level' | 'egg', from, to,
  // fromEl, egg (its id: sp dy fy gold apple ht, or a breed's), title, line, secs, sound(), then() }
  celebrate(o = {}) {
    if (this.cele) this.cele.end(true);
    const lv = o.kind === 'level', root = el('div', 'gcele ' + (lv ? 'gcele-lv' : 'gcele-egg')), rays = el('div', 'gce-rays'), burst = el('div', 'gce-burst'), piece = el('div', 'gce-piece');
    const title = el('div', 'gce-t', o.title || ''), line = el('div', 'gce-s', o.line || ''), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.setAttribute('role', 'status'); root.setAttribute('aria-live', 'polite'); root.dataset.cele = o.kind || '';
    let num = null;
    if (lv) { piece.innerHTML = ROSETTE_SVG; num = el('span', 'gce-num', String(o.from != null ? o.from : o.to)); piece.append(num); }
    else { piece.innerHTML = eggSvg(o.egg); piece.classList.add('gce-egg-' + (o.egg || 'x')); }
    root.append(rays, burst, piece, title, line); document.body.append(root);
    const timers = [], later = (ms, f) => timers.push(setTimeout(f, reduce ? Math.min(ms, 120) : ms));
    const pop = () => {                                    // (the burst, the words, the sound)
      root.classList.add('gce-on');
      if (!reduce) {
        const cols = o.kind === 'egg' && o.egg === 'ht' ? ['#e46a86', '#f59ab0', '#ffd1dc', '#ffffff'] : ['#ffc93c', '#f08a5d', '#7fc1e8', '#8cc084', '#f59ab0', '#ffffff'];
        const n = window.innerWidth < 500 ? 26 : 38;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + Math.random() * 0.3, d = 110 + Math.random() * 150, heart = o.egg === 'ht' && i % 3 === 0, feather = !heart && i % 4 === 0;
          const c = el('span', 'gce-c' + (heart ? ' gce-heart' : feather ? ' gce-feather' : ''), heart ? '❤' : undefined);
          c.style.setProperty('--x', (Math.cos(a) * d).toFixed(0) + 'px'); c.style.setProperty('--y', (Math.sin(a) * d * 0.62 - 40).toFixed(0) + 'px');
          c.style.setProperty('--r', ((Math.random() - 0.5) * 540).toFixed(0) + 'deg'); c.style.setProperty('--d', (Math.random() * 0.12).toFixed(2) + 's');
          c.style.setProperty('--c', cols[i % cols.length]); burst.append(c);
        }
      }
      if (o.sound) try { o.sound(); } catch (e) { /* */ }
    };
    if (lv) {
      const from = o.fromEl && o.fromEl.getBoundingClientRect(), p = piece.getBoundingClientRect();
      if (from && from.width && !reduce && piece.animate) {
        const dx = from.left + Math.min(from.width, from.height) / 2 - (p.left + p.width / 2), dy = from.top + from.height / 2 - (p.top + p.height / 2), sc = Math.max(0.12, from.height / p.height);
        piece.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${sc})`, opacity: 0.5 }, { transform: 'translate(0, 0) scale(1.1)', opacity: 1, offset: 0.78 }, { transform: 'none', opacity: 1 }], { duration: 720, easing: 'cubic-bezier(0.25, 0.8, 0.3, 1)', fill: 'both' });
      }
      later(820, () => {                                   // (the number turns over to the new level)
        if (!num) return;
        if (reduce || !num.animate) { num.textContent = String(o.to); pop(); return; }
        num.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)' }], { duration: 150, fill: 'forwards' }).onfinish = () => {
          num.textContent = String(o.to); num.animate([{ transform: 'rotateX(-90deg) scale(1.3)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(0.2, 1.6, 0.4, 1)', fill: 'forwards' });
          piece.animate && piece.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' });
          pop();
        };
      });
    } else later(560, pop);                               // (the egg: as it lands)
    let done = false;
    const end = (now) => {
      if (done) return; done = true; timers.forEach(clearTimeout); this.cele = null;
      const out = () => { root.remove(); if (o.then) o.then(); };
      if (now || reduce) out(); else { root.classList.add('gce-out'); setTimeout(out, 260); }
    };
    root.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (root.classList.contains('gce-on')) end(); }, { passive: false });
    later((o.secs || (lv ? 3.3 : 3.8)) * 1000, () => end());
    this.cele = { end, kind: o.kind };
    return this.cele;
  }
  get celebrating() { return !!this.cele; }
  // ---- a new level: what it brings (the next patch of land for sale; onShow: the view to it, the player's tap)
  levelUpCard(L, sale, onShow, trios = [], onPlace = null) {
    const body = this.open('levelup', '🎉 ' + this.t('level_up', { n: L }));
    this.bird = null; this.levelShown = L;
    // (what each level since the last card brings, not only this one's: since 7 Nov 2026 the first levels come quickly,
    // two at once at times, and the pond's fishing at 2 mustn't be missed by a card for 3)
    const road = !!this.g.data.roadNew, from = road && (this.g.data.lvSeen || 1) >= L ? L : Math.min(L - 1, this.g.data.lvSeen || 1), since = n => n > from && n <= L;      // (a farm just moved onto the road of 50 with no new level: its card says so, and nothing as new)
    body.append(el('p', 'gsub', this.t('level_up_sub')));
    const ring = el('div', 'glevelbig'); ring.append(el('span', null, String(L))); body.append(ring);
    if (road) body.append(el('p', 'gnote gcenter groad50', '✨ ' + this.t('road50')));
    const gift = this.g.levelGiftDue();                // (coins for the new level: given as the card closes)
    if (gift) body.append(el('p', 'glvgift', '🎁 ' + this.t('level_gift', { c: gift.toLocaleString(this.g.locale()) })));
    this.giftSaid = false;
    for (const b of trios) {                           // a new breed first, the biggest news (1 Nov: sideways it was out of sight under the rest)
      const c = el('div', 'gcard gnewcoop'), h = el('div', 'gcard-h');
      h.append(this.breedPic(b), el('span', 'gcard-t', this.g.trioTitle(b)));      // (their picture from the Breed Book, 7 Nov 2026, Audrey: "Add a photo of the chickens breed instead of a generic icon")
      c.append(h, el('p', 'gtext', this.t(this.g.dk('trio_body', this.g.kindOf(b)))));
      body.append(c);
    }
    const sn = this.g.shelfNew(L, from);
    if (sn.length) {        // (the breeds come onto the collector's shelf: a look at them in the Book; two or more in one card, 22 Nov 2026)
      const c = el('div', 'gcard gnewcoop gshelfnew'), hd = el('div', 'gcard-h'); c.dataset.shelf = sn.join();
      for (const b of sn) hd.append(this.breedPic(b));
      hd.append(el('span', 'gcard-t', this.t('shelf_new', { breed: sn.map(b => this.g.bookName(b)).join(', ') }))); c.append(hd);
      if (this.o.shelf) { const go = el('button', 'gbtn galt gsmallbtn', this.t('shelf_see')); go.type = 'button'; go.dataset.shelfsee = sn[0]; go.addEventListener('click', () => { this.close(); this.o.shelf(); }); c.append(go); }
      body.append(c);
    }
    if (since(DECOR.training_ground.level) && !this.g.decorOwned('training_ground')) { const c = el('div', 'gcard gordnew gtgnew'), hd = el('div', 'gcard-h'), ic = el('img', 'gdec-i'); ic.alt = ''; ic.src = 'runs/hurdles.webp' + (this.o.bust || ''); hd.append(ic, el('span', 'gcard-t', this.t('tg_new_t'))); c.append(hd, el('p', 'gnote', this.t('tg_new_b'))); body.append(c); }      // (25 Dec 2026: it came without a word)
    const decs = Object.keys(DECOR).filter(id => !DECOR[id].keep && since(DECOR[id].level));      // (a decoration to buy now: the shop, the coins at the top)
    if (decs.length) { const c = el('div', 'gcard gdecnew'), hd = el('div', 'gcard-h'), ic = el('img', 'gdec-i'); ic.alt = ''; ic.src = 'decor/' + decs[0] + '.webp' + (this.o.bust || ''); hd.append(ic, el('span', 'gcard-t', this.t('dec_new', { names: decs.map(id => this.g.decorName(id)).join(', ') }))); c.append(hd, el('p', 'gnote', this.t('dec_new_where'))); body.append(c); }
    for (const id of Object.keys(ANIMALS).filter(k => since(ANIMALS[k].level) && !this.g.animalOwned(k))) {      // (an animal to buy now: the shop's Animals shelf)
      const c = el('div', 'gcard gdecnew'), hd = el('div', 'gcard-h'), ic = el('img', 'gdec-i'); c.dataset.animal = id; ic.alt = ''; ic.src = 'decor/' + id + '.webp' + (this.o.bust || '');
      hd.append(ic, el('span', 'gcard-t', this.t('dec_new', { names: this.g.animalName(id) }))); c.append(hd); body.append(c);
      if (!decs.length) c.append(el('p', 'gnote', this.t('dec_new_where')));
      else { const n = body.querySelector('.gdecnew .gnote'); if (n) { n.remove(); c.append(n); } }      // (where to buy them said once, under the last)
    }
    if (since(HUNT.level)) { const c = el('div', 'gcard gordnew'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '🥚'), el('span', 'gcard-t', this.t('hunt_lv_t'))); c.append(hd, el('p', 'gnote', this.t('hunt_lv_b'))); body.append(c); }      // (the daily golden egg starts)
    if (since(ORDERS.level)) { const c = el('div', 'gcard gordnew'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '🧺'), el('span', 'gcard-t', this.t('ord_lv_t'))); c.append(hd, el('p', 'gnote', this.t('ord_lv_b'))); body.append(c); }      // (village orders start)
    if (since(SHOWBARN.level) && !this.g.barnBuilt()) {      // (the Show barn: 18 Dec 2026)
      const c = el('div', 'gcard gordnew gbarnnew'), hd = el('div', 'gcard-h'), ic = el('img', 'gdec-i'); ic.alt = ''; ic.src = 'tips/barn.webp' + (this.o.bust || ''); hd.append(ic, el('span', 'gcard-t', this.t('barn_lv_t'))); c.append(hd, el('p', 'gnote', this.t('barn_lv_b', { c: SHOWBARN.price.toLocaleString(this.g.locale()) })));
      if (this.o.showBarn) { const go = el('button', 'gbtn galt gsmallbtn', this.t('barn_see')); go.type = 'button'; go.dataset.barn = 'see'; go.addEventListener('click', () => { this.close(); this.o.showBarn(); }); c.append(go); }
      body.append(c); this.g.tipMark('barnnew');
    }
    if (since(GARDEN.level)) { const c = el('div', 'gcard gordnew ggardennew'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '🥕'), el('span', 'gcard-t', this.t('garden_lv_t'))); c.append(hd, el('p', 'gnote', this.t('garden_lv_b'))); body.append(c); }      // (the vegetable garden opens)
    if (since(FOX.level)) { const c = el('div', 'gcard gfoxnew'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '🦊'), el('span', 'gcard-t', this.t('fox_new'))); c.append(hd); body.append(c); }      // (Rusty's visits start)
    for (const w of ['pond', 'river']) if (since(FISHING[w])) {              // (fishing opens: the pond at 2, the river at 8; a look at it)
      const c = el('div', 'gcard gfishnew'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '🎣'), el('span', 'gcard-t', this.t(w === 'pond' ? 'fish_new' : 'fish_new_river'))); c.append(hd);
      if (w === 'pond' && !(this.g.data.fish && this.g.data.fish.gift)) { c.append(el('p', 'gtext', this.t('fish_gift', { n: FISHING.gift }))); this.giftSaid = true; }      // (a tin to start with)
      const show = w === 'pond' ? this.o.showPond : this.o.showRiver;
      if (show) { const b = el('button', 'gbtn galt gsmallbtn', this.t(w === 'pond' ? 'fish_show' : 'fish_show_river')); b.type = 'button'; b.dataset.fish = 'show'; b.addEventListener('click', () => { this.close(); show(); }); c.append(b); }
      body.append(c);
    }
    const outs = Object.keys(OUTFITS).filter(id => since(OUTFITS[id].level) && OUTFITS[id].level > 1);      // (a new outfit for the farmer: the shop too)
    if (outs.length) { const lk = this.g.data.farmer.look === 'f' ? 'f' : 'm', c = el('div', 'gcard gdecnew'), hd = el('div', 'gcard-h'), ic = el('img', 'gdec-i'); ic.alt = ''; ic.src = 'outfits/card_' + lk + '_' + outs[0] + '.webp' + (this.o.bust || ''); hd.append(ic, el('span', 'gcard-t', this.t('out_new', { farmer: this.g.farmerName(), names: outs.map(id => this.g.outfitName(id)).join(', ') }))); c.append(hd, el('p', 'gnote', this.t('dec_new_where'))); body.append(c); }
    for (const tier of ['c', 'n']) if (since(SHOWS[tier].level)) { const c = el('div', 'gcard'), hd = el('div', 'gcard-h'), ic = el('span', 'gros-i'); ic.innerHTML = rosette(1, true); hd.append(ic, el('span', 'gcard-t', this.t('show_new_' + tier, { f: SHOWS[tier].fee, p: SHOWS[tier].prize[0].toLocaleString(this.g.locale()) }))); c.append(hd); body.append(c); }
    if (trios.length) {                                // a new breed: place its coop now, or later (Your coops)
      if (sale) { const c = el('div', 'gcard'), h = el('div', 'gcard-h'); h.append(el('span', 'gemoji', '🌱'), el('span', 'gcard-t', this.t('land_new', { c: sale.price }))); c.append(h); body.append(c); }
      const go = el('button', 'gbtn', this.t('place_now')); go.type = 'button';
      go.addEventListener('click', () => { this.close(); if (onPlace) onPlace(trios[0]); });
      const later = el('button', 'gbtn galt', this.t('later')); later.type = 'button';
      later.addEventListener('click', () => this.close());
      const row = el('div', 'gstick'); row.append(go, later);            // (always in sight, the card scrolling under them)
      body.append(el('p', 'gnote gcenter', this.t('later_note')), row);
    } else if (sale) {
      const c = el('div', 'gcard'), h = el('div', 'gcard-h');
      h.append(el('span', 'gemoji', '🌱'), el('span', 'gcard-t', this.t('level_new')));
      c.append(h, el('p', 'gtext', this.t('land_new', { c: sale.price })));
      body.append(c);
      const go = el('button', 'gbtn', this.t('land_show')); go.type = 'button';
      go.addEventListener('click', () => { this.close(); if (onShow) onShow(); });
      body.append(go);
    } else {
      const ok = el('button', 'gbtn', this.t('congrats_ok')); ok.type = 'button'; ok.addEventListener('click', () => this.close()); body.append(ok);
    }
    // (sideways: the level small on the left, what's new on the right, all in sight, the buttons under both: 25 Dec 2026, the test
    // players: only "Level 3!" and the coins were in sight, the new breed under the fold)
    const lv = el('div', 'glv'), side = el('div', 'glv-l'), news = el('div', 'glv-r'), foot = [];
    for (const x of [...body.children]) { if (x.matches('.gsub, .glevelbig, .glvgift, .groad50')) side.append(x); else if (x.matches('.gstick, .gbtn, .gnote')) { if (x.matches('.gnote')) x.classList.add('glv-note'); foot.push(x); } else news.append(x); }
    for (const c of news.querySelectorAll('.gcard')) {      // (a picture, then its name and its words beside it)
      const h = c.querySelector('.gcard-h'), t = h.querySelector('.gcard-t'), pics = [...h.children].filter(x => x !== t), tx = el('div', 'glv-tx'), more = [...c.children].filter(x => x !== h);
      if (t.textContent === this.t('level_new')) { const x = more.find(q => q.matches('.gtext')); if (x) { t.textContent = x.textContent; more.splice(more.indexOf(x), 1); } }      // (a field to restore: just that)
      tx.append(t, ...more); c.replaceChildren(...pics.slice(0, 1), tx);
    }
    lv.append(side, news); body.append(lv, ...foot); this.sheet.classList.toggle('glv2', news.children.length > 2);
  }
  // ---- a field for sale: buy it (onBuy), or not enough coins yet
  landCard(n, onBuy) {
    const g = this.g, body = this.open('land', this.t('land_title'));
    this.bird = null;
    body.append(el('p', 'gtext', this.t('land_body')));
    const broke = g.data.coins < n.price, go = el('button', 'gbtn' + (broke ? ' galt' : ''), broke ? this.t('land_broke', { c: n.price }) : this.t('land_buy', { c: n.price }));
    go.type = 'button'; go.disabled = broke;
    go.addEventListener('click', () => { if (!go.disabled) onBuy(); });
    body.append(go);
  }

  // a coop's look after its breed: its name (release 4: a coop with its five looks), else "rustic" while it's new
  lookTag(coop) { if (coop.theme) return ' · ' + this.g.themeName(coop.theme, this.g.baseOf(coop.breed)); return UPGRADES.includes(this.g.baseOf(coop.breed)) ? ' · ' + this.g.lookName(coop) : coop.tier === 0 ? ' · ' + this.t('rustic') : ''; }
  // ---- a coop: who lives there; its next look (release 4: what it brings, its price; up.onUpgrade(): main.js tryUpgrade,
  // 'ok', or why not: 'room' (its bigger pen doesn't fit there: move it first), 'coins', 'busy'); move it (onMove:
  // main.js startMove)
  // (16 Nov 2026, Audrey, of the card as it was (a list to scroll: who lives there, a long button, the next look in words,
  // the themed buildings, a note, Move): "it's not clear too wordy and you don't get to the info you need straight away";
  // of this one, as a mock-up: "The coop details are perfect": everything on one screen: its breed's picture and where it
  // is on its five looks; each bird with its cuddle (ready, or how long); the next look and each themed building as a
  // picture with its price (the words only when the picture is tapped); three buttons: Cuddle all, Look inside, Move)
  coopCard(coop, onMove, up) {
    const g = this.g, body = this.open('coop', g.coopName(coop)), fmt = n => n.toLocaleString(g.locale()), base = g.baseOf(coop.breed);
    this.bird = null;
    const btn = (cls, text) => { const b = el('button', cls, text); b.type = 'button'; return b; };
    // its breed, its look
    const top = el('div', 'gcoop-top'), tw = el('div', 'gcoop-tw'); top.append(this.breedPic(coop.breed), tw);
    tw.append(el('p', 'gsub', g.breedName(coop.breed)));
    if (UPGRADES.includes(base)) { const st = el('div', 'gcoop-steps'), own = g.ownLook(coop); for (let k = 0; k < 5; k++) st.append(el('i', k <= own ? 'on' : null)); st.append(el('span', null, coop.theme ? g.themeName(coop.theme, base) : g.lookName(coop))); tw.append(st); }
    body.append(top);
    // who lives there, and each one's cuddle
    const birds = g.birdsIn(coop.id).sort((a, b) => (b.sex === 'r') - (a.sex === 'r')), kind = g.kindOf(coop.breed);
    if (birds.length) { const row = el('div', 'gcoop-birds');
      for (const b of birds) { const c = el('div', 'gcoop-bird'), left = g.happyLeft(b); c.dataset.bird = b.id;
        c.append(el('span', 'gcoop-be', kind === 'pea' ? '🦚' : g.isDuck(coop.breed) ? '🦆' : b.sex === 'r' ? '🐓' : '🐔'), el('span', 'gcoop-bn', b.name), el('span', 'gcoop-bh' + (left > 0 ? ' wait' : ''), left > 0 ? '♥ ' + g.howLong(left) : '♥'));
        row.append(c); }
      body.append(row); }
    // the next look, the themed buildings: pictures side by side
    const tiles = el('div', 'gcoop-tiles'), notes = el('div', 'gcoop-notes');
    const tile = (cls, src, label, name, more) => { const c = el('div', 'gcard gcoop-tile ' + cls), pic = btn('gtheme-pic'), img = el('img'), side = el('div', 'gcoop-ts'), m = el('p', 'gnote gcoop-more', more);
      img.alt = name; img.loading = 'lazy'; img.src = src + (this.o.bust || ''); img.addEventListener('error', () => { pic.hidden = true; }); pic.append(img);
      m.hidden = true; pic.addEventListener('click', () => { const was = m.hidden; for (const x of notes.querySelectorAll('.gcoop-more')) x.hidden = true; m.hidden = !was; if (was) m.scrollIntoView({ block: 'nearest' }); });
      side.append(el('div', 'glabel', label), el('p', 'gtext gtheme-n', name)); c.append(pic, side); notes.append(m); tiles.append(c); return side; };
    const n = up && g.coopNext(coop);
    if (n) {
      const side = tile('gup', 'looks/' + base + '_' + n.tier + '.webp', this.t('up_next_l'), this.t('look_' + n.look), this.t('up_' + base + '_' + n.look) + ' ' + this.t('upfx_' + n.look));
      side.append(el('p', 'gcoop-fx', this.t('upic_' + n.look)));
      const broke = g.data.coins < n.price, b = this.coinFill(btn('gbtn gsmallbtn' + (broke ? ' galt' : '')), n.price); b.disabled = broke; b.setAttribute('aria-label', broke ? this.t('up_broke', { c: fmt(n.price) }) : this.t('up_btn', { c: fmt(n.price) }));
      const why = el('div', 'gcoop-why gup-why'); why.hidden = true; why.append(el('p', 'gnote', this.t('up_room')));
      b.addEventListener('click', () => { if (b.disabled) return; const r = up.onUpgrade(); if (r === 'room') { why.hidden = false; why.scrollIntoView({ block: 'nearest' }); } });
      side.append(b); notes.append(why);
    }
    // (themed buildings, 13 Nov 2026: this breed's, each bought in its season, then moved into or left whenever she likes)
    const TH = up && up.onTheme ? g.themesFor(coop) : [];
    if (TH.length) {
      // (15 Nov 2026, the test players: no room here for its Deluxe garden: said on the card too; nothing is paid)
      const why = el('div', 'gcoop-why gtheme-why'); why.hidden = true; { const wb = btn('gbtn gsmallbtn', this.t('move_btn')); wb.dataset.thememove = '1'; wb.addEventListener('click', () => onMove()); why.append(el('p', 'gnote', this.t('theme_room')), wb); }
      const noRoom = () => { if (up.themeWhy && up.themeWhy() === 'room') { why.hidden = false; why.scrollIntoView({ block: 'nearest' }); } };
      for (const T of TH) { const name = g.themeName(T.id, base), side = tile('gtheme gtheme-r', 'themes/' + T.key + '.webp', this.t('theme_' + T.id + '_l'), (T.on ? '✓ ' : '') + name, this.t('themel_' + T.key)), btns = el('div', 'gtheme-b'); side.parentNode.dataset.theme = T.id; side.append(btns);
        if (T.owned) { const bt = btn('gbtn gsmallbtn' + (T.on ? ' galt' : ''), this.t(T.on ? 'theme_out' : 'theme_in')); bt.dataset.themego = T.on ? 'off' : 'on'; bt.setAttribute('aria-label', this.t(T.on ? 'theme_off' : 'theme_on', { name })); bt.addEventListener('click', () => up.onTheme(T.on ? null : T.id, false)); btns.append(bt); }
        else if (T.season) { const broke = g.data.coins < T.price, bt = this.coinFill(btn('gbtn gsmallbtn' + (broke ? ' galt' : '')), T.price); bt.disabled = broke; bt.dataset.themego = 'buy'; bt.setAttribute('aria-label', this.t(broke ? 'theme_broke' : 'theme_buy', { name, c: fmt(T.price) })); bt.addEventListener('click', () => { if (!bt.disabled) { up.onTheme(T.id, true); noRoom(); } }); btns.append(bt);
          const pr = up.pay && g.level >= PAY_LEVEL ? up.pay.price(T.key) : null;      // (in the app: for money too, at Apple's price in the player's own money)
          if (pr) { const pb = btn('gbtn gsmallbtn gpay', pr); pb.dataset.themego = 'pay'; pb.setAttribute('aria-label', this.t('pay_buy', { p: pr })); pb.addEventListener('click', () => { up.pay.onPay(T.id); noRoom(); }); btns.append(pb); } }
        else btns.append(el('p', 'gnote', this.t('theme_when_' + T.id)));
        // the nine together, beside its own buttons (29 Nov 2026, Audrey: "Fit the “all nine” CTa next to the one to buy 1 coop. So there is not scroll")
        const all = up.pay && up.pay.on && T.season && g.level >= PAY_LEVEL && g.themeLeft(T.id) > 1 ? up.pay.all(T.id) : null;
        if (all) { const ab = btn('gbtn gsmallbtn gpay', this.t('pay_all_s', { p: all, n: THEMES.winter.breeds.length })); ab.dataset.themego = 'all'; ab.setAttribute('aria-label', this.t('pay_all', { p: all, n: THEMES.winter.breeds.length })); ab.addEventListener('click', () => up.pay.onAll(T.id)); btns.append(ab); } }
      notes.append(why);
    }
    // a seasonal dress owned (1 Dec 2026, Audrey: "What is the Christmas dress?"): its own picture tile beside the buildings, what it is
    // (its picture tapped: the words), "✓ Christmas dress" while worn, Put it on / Take it off
    for (const id of (up && up.onDress ? g.data.dresses || [] : [])) {
      const on = coop.dress === id, nm = g.dressName(id), Nm = nm.charAt(0).toUpperCase() + nm.slice(1);
      const side = tile('gtheme gtheme-r gdress', 'decor/' + id + '.webp', this.t('dress_l_' + id), (on ? '✓ ' : '') + Nm, this.t('dressl_' + id));
      const d = btn('gbtn gsmallbtn' + (on ? ' galt' : ''), this.t(on ? 'dress_off_s' : 'dress_on_s')); d.dataset.dress = id; d.setAttribute('aria-label', this.t(on ? 'dress_off' : 'dress_on', { name: nm }));
      d.addEventListener('click', () => up.onDress(on ? null : id)); side.append(d);
    }
    if (tiles.childNodes.length) { tiles.classList.add('gn' + tiles.childNodes.length); body.append(tiles); }      // (gn3: three side by side, made smaller on a short screen)
    if (!n && up && UPGRADES.includes(base) && !TH.length) notes.append(el('p', 'gnote', this.t('up_top')));
    body.append(notes);
    // small extras: a seasonal dress owned ("Restore purchases" in Settings only: 28 Nov 2026, Audrey's choice "Settings
    // only", the coop's card simpler; the nine together beside the building's own buttons since 29 Nov 2026)
    const extra = el('div', 'gcoop-extra');
    if (extra.childNodes.length) body.append(extra);
    // what to do: cuddle them all (or when: no button that can do nothing), look inside at night, move it
    const acts = el('div', 'gcoop-acts gstick');
    if (up && birds.length > 1) {
      const lefts = birds.map(x => g.happyLeft(x));
      if (up.asleep) acts.append(el('p', 'gcoop-wait gcuddlenight', this.t('cuddle_sleep')));      // (no cuddle button at night: said instead, Audrey 22:28)
      else if (up.onCuddleAll && lefts.every(l => l > 0)) acts.append(el('p', 'gcoop-wait ghappy gcuddlewait', this.t('cuddle_in', { when: g.howLong(Math.min(...lefts)) })));      // (15 Nov 2026, Audrey: "Don't let me click on cuddle them if I can't… say when it will be possible again")
      else if (up.onCuddleAll) { const ca = btn('gbtn gcuddleall', this.t('cuddle_short')); ca.addEventListener('click', () => up.onCuddleAll()); acts.append(ca); }
    }
    if (up && up.onInside) { const ib = btn('gbtn galt', '🌙 ' + this.t('inside_short')); ib.dataset.inside = '1'; ib.addEventListener('click', () => up.onInside()); acts.append(ib); }
    const go = btn('gbtn galt', '✥ ' + this.t('move_short')); go.dataset.move = '1'; go.addEventListener('click', () => onMove()); acts.append(go);
    body.append(acts);
  }
  // ---- moving a coop: what the spot's like, and Turn, Cancel, Put it here (h: { turn(), cancel(), place() })
  moveBar(on, h) {
    if (!this.mbar) {
      const b = this.mbar = el('section', 'gmove'); b.hidden = true;
      this.mtext = el('p', 'gmove-t');
      const row = el('div', 'gmove-row');
      this.mturn = el('button', 'gbtn galt gmove-b'); this.mcancel = el('button', 'gbtn galt gmove-b'); this.mplace = el('button', 'gbtn gmove-b gmove-go');
      for (const x of [this.mturn, this.mcancel, this.mplace]) { x.type = 'button'; row.append(x); }
      b.append(this.mtext, row); document.body.append(b);
      this.mturn.addEventListener('click', () => this.mh && this.mh.turn());
      this.mcancel.addEventListener('click', () => this.mh && this.mh.cancel());
      this.mplace.addEventListener('click', () => { if (this.mh && !this.mplace.disabled) this.mh.place(); });
    }
    this.mh = on ? h : null; this.mbar.hidden = !on; document.body.classList.toggle('gmoving', !!on);
    if (on) this.mturn.hidden = !h.turn;                 // (a decoration always faces you: no Turn)
    if (on) { this.mturn.textContent = '↻ ' + this.t('move_turn'); this.mcancel.textContent = this.t('move_cancel'); this.mplace.textContent = '✓ ' + this.t('move_place'); }
  }
  moveStatus(text, ok) { if (!this.mbar) return; this.mtext.textContent = text; this.mtext.classList.toggle('bad', !ok); this.mplace.disabled = !ok; }
  moveTop() { return this.mbar && !this.mbar.hidden ? this.mbar.offsetTop : innerHeight; }      // (where the bar starts: the farm above it)

  // a breed's picture (the Breed Book's: the trio, see-through), for a card's heading; its emoji if the picture won't load
  // one hen alone (30 Nov 2026, Audrey: "a photo of the single chicken as it's 1 name"): book/hen/, drawn by bookpics.mjs HEN=1;
  // the breed's pair if there's none
  henPic(breed) {
    const im = el('img', 'gbreed-i ghen-i'); im.alt = ''; im.decoding = 'async'; im.src = 'book/hen/' + breed + '.webp' + (this.o.bust || '');
    im.addEventListener('error', () => im.replaceWith(this.breedPic(breed)), { once: true });
    return im;
  }
  // a grown chick's picture (8 Dec 2026, Audrey: "Can this be photos of the actual breed instead of random emoji ?"): its breed's
  // hen or rooster alone (book/hen/, book/roo/: bookpics.mjs HEN=1, ROO=1); the breed's pair if there's none
  kidPic(line, hen) {
    const im = el('img', 'gbreed-i gkid-i'); im.alt = ''; im.decoding = 'async'; im.src = 'book/' + (hen ? 'hen' : 'roo') + '/' + line + '.webp' + (this.o.bust || '');
    im.addEventListener('error', () => { const b = this.breedPic(line); b.classList.add('gkid-i'); im.replaceWith(b); }, { once: true });
    return im;
  }
  breedPic(breed) {
    const g = this.g, im = el('img', 'gbreed-i'); im.alt = ''; im.decoding = 'async'; im.src = 'book/' + breed + '.webp' + (this.o.bust || '');
    im.addEventListener('error', () => im.replaceWith(el('span', 'gemoji', g.isDuck(breed) ? '🦆' : g.kindOf(breed) === 'pea' ? '🦚' : '🐔')), { once: true });
    return im;
  }
  // ---- a rare trio just bought (28 Nov 2026, Audrey: "After spending money for these I should be offered to immediately add
  // them in the game"): its picture, its birds, "Put down their Pagoda" (h.place) or Later; how many more trios are waiting
  arrivedCard(line, h = {}) {
    const g = this.g, b = this.open('arrived', this.t('arr_t', { line: g.breedName(line) }), true), birds = g.basket().filter(y => y.breed === line).sort((a2, b2) => (b2.sex === 'r') - (a2.sex === 'r'));
    this.bird = null;
    const top = el('div', 'garr-top'), pic = this.breedPic(line); pic.classList.add('garr-pic');
    top.append(pic, el('p', 'gtext', (h.thanks ? this.dt('thanks_t') + ' ' : '') + this.t('arr_l', { names: g.andList(birds.map(x => x.name)) }))); b.append(top);
    const more = g.rareCoops().filter(l => l !== line && g.coopFree(l)).length;
    if (more) b.append(el('p', 'gnote gcenter', this.t('arr_more', { n: more })));
    const row = el('div', 'gfox-row'), go = el('button', 'gbtn', this.t('arr_go')), later = el('button', 'gbtn galt', this.t('later'));
    go.type = later.type = 'button'; go.dataset.arrived = line;
    go.addEventListener('click', () => { this.close(); if (h.place) h.place(line); });
    later.addEventListener('click', () => this.close());
    row.append(go, later); b.append(row);
  }
  // ---- Your coops: a new breed's coop waiting to be placed (h.place(breed)), each coop on the farm (h.move(id)), the next breed
  coopsSheet(h) {
    const g = this.g, b = this.open('coops', this.t('coops_title'));
    this.bird = null;
    for (const breed of g.waitingCoops()) {
      const c = el('div', 'gcard gnewcoop'), hd = el('div', 'gcard-h');
      hd.append(this.breedPic(breed), el('span', 'gcard-t', g.trioTitle(breed)), el('span', 'gbadge', this.t('coops_new')));
      c.append(hd, el('p', 'gtext', this.t(g.dk('trio_body', g.kindOf(breed)))));
      const go = el('button', 'gbtn', this.t('place_btn')); go.type = 'button'; go.addEventListener('click', () => h.place(breed));
      c.append(go); b.append(c);
    }
    // rare babies waiting for your choice, and the basket by the fire (release 2 step 2)
    for (const e of g.rareWaiting()) {
      const c = el('div', 'gcard grarecard'), hd = el('div', 'gcard-h');
      hd.append(el('span', 'gemoji', '✨'), el('span', 'gcard-t', this.t('rare_card_t', { line: g.breedName(e.line) })), el('span', 'gbadge', this.t('coops_new')));
      c.append(hd, el('p', 'gnote', this.t('rare_waiting')));
      if (this.o.rare) c.append(this.rareChoice(e, () => this.coopsSheet(h)));
      b.append(c);
    }
    if (g.basket().length) {                            // (each rare colour's: its birds, and its own coop to build: release 2 step 3)
      // (28 Nov 2026, Audrey: "This is really bad page and experience": each colour a tile, its picture, its name, its three
      // birds' names in one line, and its button; two or three a row)
      const c = el('div', 'gcard gbasket'), hd = el('div', 'gcard-h'), price = RARE.coop.toLocaleString(g.locale()), tiles = el('div', 'gbk-tiles');
      hd.append(el('span', 'gemoji', '🧺'), el('span', 'gcard-t', this.t('basket_t')));
      c.append(hd);
      for (const line of [...new Set(g.basket().map(x => x.breed))]) {
        const t = el('div', 'gbk-tile'), birds = g.basket().filter(y => y.breed === line).sort((a2, b2) => (b2.sex === 'r') - (a2.sex === 'r'));
        t.dataset.line = line;
        t.append(this.breedPic(line), el('p', 'gbk-tn', g.breedName(line)), el('p', 'gnote gbk-tb', g.andList(birds.map(x => x.name))));
        if (g.rareCoops().includes(line) && h.place) {
          const free = g.coopFree(line), can = free || g.data.coins >= RARE.coop, go = el('button', 'gbtn gsmallbtn grare-build', free ? this.t('place_btn') : this.t(can ? 'rare_build' : 'rare_build_no', { c: price })); go.type = 'button'; go.disabled = !can; go.dataset.line = line;
          go.addEventListener('click', () => h.place(line)); t.append(go);
        }
        tiles.append(t);
      }
      c.append(tiles);
      if (g.rareCoops().some(l => !g.coopFree(l))) c.append(el('p', 'gnote', this.t('basket_note', { c: price })));
      b.append(c);
    }
    for (const coop of g.data.coops) {
      const row = el('div', 'gcard gcooprow'), info = el('div', 'gcoopinfo');
      info.append(el('span', 'gcard-t', g.coopName(coop)), el('span', 'gnote', g.breedName(coop.breed) + this.lookTag(coop)));
      const mv = el('button', 'gbtn galt gsmallbtn', this.t('move_short')); mv.type = 'button'; mv.addEventListener('click', () => h.move(coop.id));
      row.append(info, mv); b.append(row);
    }
    const nx = g.nextBreed();
    b.append(el('p', 'gnote', nx ? this.t('coops_next', { n: nx.level, breed: nx.breeds.map(k => g.breedName(k)).join(', ') }) : this.t('coops_all')));
    if (h.book) { const bk = el('button', 'gbtn galt gbookbtn', this.t('book_btn')); bk.type = 'button'; bk.addEventListener('click', () => h.book()); b.append(bk); }
  }

  // ---- the Breed Book (release 1 step 8; on the farmhouse shelf): a page for each breed in level order, its picture (made
  // from the game's own birds: bookpics.mjs) beside its words. Found (its coop on the farm): who lives there; not yet: the
  // picture a dark silhouette, and the level it comes at (or, its level come, waiting in Your coops: h.place(breed)). Its
  // eggs (h.egg: their colours, main.js) and its coop. Names set as text, never as HTML
  bookSheet(h = {}) {
    const PAY = this.payOn();                         // (the store app's shop for real money: store.js)
    const g = this.g, pages = g.bookPages(), found = pages.filter(x => x.found).length;
    const b = this.open('book', this.t('book_title'));
    this.bird = null; b.scrollTop = 0;
    // (the breeds, the fish once fishing's open, the milestones: tabs)
    {
      const tabs = el('div', 'gbooktabs'), tab = (k, label, dot) => { const t = el('button', 'gchip' + ((this.bookTab || 'birds') === k ? ' on' : ''), label); t.type = 'button'; t.dataset.tab = k; if (dot) { const d = el('span', 'gdot'); t.append(d); } t.addEventListener('click', () => { this.bookTab = k; this.bookSheet(h); }); return t; };
      tabs.append(tab('birds', '🐔 ' + this.t('book_tab_birds')), tab('eggs', '🥚 ' + this.t('book_tab_eggs')));      // (the egg collection, 28 Nov 2026)
      if (g.level >= PAY_LEVEL) tabs.append(tab('shelf', '✨ ' + this.t('book_tab_shelf')));      // (the collector's shelf, 21 Nov 2026: from level 3, its first breed at 8)
      if (g.fishOpen('pond')) tabs.append(tab('fish', '🐟 ' + this.t('book_tab_fish')));
      tabs.append(tab('miles', '🏅 ' + this.t('mile_tab'), g.milesReady() > 0)); b.append(tabs);
      if (this.bookTab === 'shelf' && g.level >= PAY_LEVEL) { this.shelfPages(b, h); return; }
      if (this.bookTab === 'fish' && g.fishOpen('pond')) { this.fishPages(b); return; }
      if (this.bookTab === 'miles') { this.milePages(b, h); return; }
      if (this.bookTab === 'eggs') { this.eggPages(b); return; }
    }
    // (what used to wait under the Coops button: a new breed's coop to place, a rare baby to choose for, the basket by the fire)
    for (const breed of g.waitingCoops()) {
      const c = el('div', 'gcard gnewcoop gbook-wait'), hd = el('div', 'gcard-h'), go = el('button', 'gbtn', this.t('place_btn')); go.type = 'button'; go.dataset.place = breed;
      hd.append(el('span', 'gemoji', '🏠'), el('span', 'gcard-t', this.t('book_coop_wait', { breed: g.breedName(breed) }))); go.addEventListener('click', () => h.place && h.place(breed));
      c.append(hd, go); b.append(c);
    }
    if ((g.rareWaiting().length || g.basket().length) && h.coops) {
      const c = el('div', 'gcard gbook-wait'), hd = el('div', 'gcard-h'), go = el('button', 'gbtn gsmallbtn', this.t('book_see')); go.type = 'button'; go.dataset.coops = '1';
      hd.append(el('span', 'gemoji', '🧺'), el('span', 'gcard-t', this.t(g.rareWaiting().length ? 'rare_waiting' : 'basket_t'))); go.addEventListener('click', () => h.coops());
      c.append(hd, go); b.append(c);
    }
    b.append(el('p', 'gsub', this.t(found === 1 ? 'book_found1' : 'book_found', { n: found, all: pages.length })));
    const list = names => this.g.andList(names);
    let allShown = false;
    for (const pg of pages) {
      if ((IAP_DEMO || (PAY && PAY.price('trios'))) && pg.rare && !allShown && pages.filter(x => x.rare && !x.found && TRIO_LINES.includes(x.breed)).length >= 2) {      // (the four together, before the first rare page)
        allShown = true;
        const card = el('div', 'gcard gpage giap-all'), info = el('div', 'gpage-i');
        info.append(el('span', 'gcard-t', '✨ ' + this.dt('all_t')), el('p', 'gnote gpage-l', this.dt('all_l')));
        const go = el('button', 'gbtn gsmallbtn gpage-go gpay giap-adopt-all', this.dt('all', { p: PAY ? PAY.price('trios') : this.money(RARE_ALL) })); go.type = 'button';
        go.addEventListener('click', () => this.payFor('trios', { what: this.dt('all_t'), price: RARE_ALL, done: () => this.thanksDemo(this.dt('thanks_all')) }));
        info.append(go); card.append(info); b.append(card);
      }
      const card = el('div', 'gcard gpage' + (pg.found || (pg.rare && TRIO_LINES.includes(pg.breed) && (IAP_DEMO || (PAY && !!PAY.price('trio:' + pg.breed)))) ? '' : ' gpage-no')); card.dataset.breed = pg.breed;
      const pic = el('div', 'gpic'), img = el('img');
      img.alt = ''; img.width = img.height = 320; img.decoding = 'async'; img.src = 'book/' + pg.breed + '.webp' + (this.o.bust || '');
      const sold = !pg.found && pg.rare && TRIO_LINES.includes(pg.breed) && (IAP_DEMO || (PAY && !!PAY.price('trio:' + pg.breed)));      // (a rare colour to adopt: shown as it is, not as a shape to find)
      if (pg.found || sold) pic.append(img);
      else { const sil = el('div', 'gsil'), u = 'url("book/' + pg.breed + '.webp' + (this.o.bust || '') + '")'; sil.style.webkitMaskImage = u; sil.style.maskImage = u; pic.append(sil); }      // (not found yet: its dark shape, by a mask: the darkened picture came out blank on her iPhone, 10 Nov 2026: "Why is there no image")
      const info = el('div', 'gpage-i');
      info.append(el('span', 'gcard-t', g.bookName(pg.breed)));
      info.append(el('p', 'gpage-s' + (pg.found ? ' gfound' : '') + (pg.rare ? ' grare' : ''), pg.found ? this.t('book_on_farm', { names: list(pg.names) }) : pg.rare ? this.t('book_rare', { from: pg.from.map(k => g.breedName(k)).join(this.t('book_or')) }) : pg.waiting ? this.t('book_waiting') : this.t('book_at_level', { n: pg.level })));
      const eggs = el('p', 'gnote gpage-l'), ei = el('span', 'gegg-i'), et = el('span');
      if (h.egg && h.egg[pg.base]) ei.style.setProperty('--egg', h.egg[pg.base]);
      et.append(el('span', 'gpage-k', this.t('egg_' + pg.base)), document.createTextNode(' · ' + this.t(g.dk('book_price', g.kindOf(pg.breed)), { p: pg.price })));
      eggs.append(ei, et);
      const coop = el('p', 'gnote gpage-l'), ci = el('span', 'gpage-c');
      ci.innerHTML = BARN;                              // (the little barn of Your coops: a fixed drawing, nothing of the save)
      coop.append(ci, el('span', null, this.t('book_coop', { coop: g.coopName({ breed: pg.breed, name: '' }) })));
      info.append(eggs, coop);
      if (pg.waiting && h.place) { const go = el('button', 'gbtn gsmallbtn gpage-go', this.t('place_btn')); go.type = 'button'; go.addEventListener('click', () => h.place(pg.breed)); info.append(go); }
      if ((IAP_DEMO || (PAY && PAY.price('trio:' + pg.breed))) && pg.rare && !pg.found && TRIO_LINES.includes(pg.breed)) {
        const go = el('button', 'gbtn gsmallbtn gpage-go gpay giap-adopt', this.dt('adopt', { p: PAY ? PAY.price('trio:' + pg.breed) : this.money(RARE_PRICE) })); go.type = 'button'; go.dataset.adopt = pg.breed;
        go.addEventListener('click', () => this.payFor('trio:' + pg.breed, { what: g.bookName(pg.breed), price: RARE_PRICE, done: () => this.thanksDemo(this.dt('thanks_rare', { breed: g.bookName(pg.breed) })) }));
        info.append(go, el('p', 'gnote gpage-l', this.dt('adopt_note')));
      }
      {      // (10 Nov 2026, Audrey: "add a little paragraph about the history of the breed where it comes from etc. Could be under a learn more": folded away under "Learn more")
        const hk = 'hist_' + pg.base, ht = this.t(hk);
        if (ht && ht !== hk) {
          const more = el('button', 'glink ghist-b', this.t('hist_more') + ' ▾'), tx = el('p', 'gnote ghist', ht); more.type = 'button'; tx.hidden = true; more.dataset.hist = pg.breed;
          more.addEventListener('click', () => { tx.hidden = !tx.hidden; more.textContent = this.t(tx.hidden ? 'hist_more' : 'hist_less') + (tx.hidden ? ' ▾' : ' ▴'); });
          info.append(more, tx);
        }
      }
      card.append(pic, info); b.append(card);
    }
    b.append(el('p', 'gnote gcenter', this.t('book_more')));
  }
  // ---- the collector's shelf (21 Nov 2026, Audrey: "The collector's shelf"; simple and visual): its breeds side by side, each
  // its picture (the Book's: the trio as it is), its name, and from its level the coins (greyed when there aren't enough:
  // h.shelf(breed)) and, in the app, Apple's price (h.got(breed) once bought); had: on the farm, or its coop to place. Before
  // its level: the level and no button (her rule: never a button that can't do anything). Its eggs and coop: a tap on it
  // ---- the shop's Chickens shelf (24 Nov 2026, Audrey: "For the chickens create 3 pills at the top for special breeds and
  // rare breeds please and all"): All, Special breeds (the collector's shelf), Rare breeds (the rare Silkie trios), the one
  // picked kept while the game's open; with no rare trios to be had here (the website), no pills: the special breeds alone
  // the breeds that come free with a level (24 Dec 2026, Audrey: "for new players in the store they should see the chickens that
  // they will be able to [have] in the future, not too sure why the tab doesn't show"): the shelf there from level 1, first of
  // all these: the next ones first, their pictures and "🎁 Level 3"; waiting for its coop: Place it. Those on the farm: not here
  comingTiles(b, h) {
    const g = this.g, L = g.comingBreeds().filter(x => !x.placed); if (!L.length) return;
    b.append(el('p', 'gsub gshelf-h', this.t('come_t')), el('p', 'gnote gshelf-l', this.t('come_l')));
    this.breedTiles(b, h, L);
  }
  // those already on the farm, after them (30 Dec 2026, Audrey: "Seems that we only show the chickens to come, can you also show the ones
  // that are owned"): each its picture, its name and how many there are; the special and rare ones say so on their own shelves
  ownedTiles(b, h) {
    const g = this.g, L = g.comingBreeds().filter(x => x.placed), said = new Set([...g.comingBreeds().map(x => x.breed), ...g.shelfList().map(x => x.breed), ...this.rareLines()]);
    for (const c of g.data.coops) if (!said.has(c.breed)) { said.add(c.breed); L.push({ breed: c.breed, placed: true }); }      // (a rare colour bred here)
    if (!L.length) return;
    b.append(el('p', 'gsub gshelf-h', '✓ ' + this.t('shelf_had'))); this.breedTiles(b, h, L);
  }
  breedTiles(b, h, L) {
    const g = this.g, tiles = el('div', 'gcoop-tiles gcshelf gcome');
    for (const x of L) {
      const name = x.placed ? g.bookName(x.breed) : g.breedName(x.breed), c = el('div', 'gcard gcoop-tile gshelf-t'), pic = el('div', 'gtheme-pic'), img = el('img'), side = el('div', 'gcoop-ts');
      c.dataset[x.placed ? 'mine' : 'come'] = x.breed; img.alt = name; img.decoding = 'async'; img.src = 'book/' + x.breed + '.webp' + (this.o.bust || ''); pic.append(img);
      side.append(el('p', 'gtext gtheme-n', name));
      if (x.placed) side.append(el('p', 'gcoop-fx', ({ duck: '🦆', pea: '🦚' }[g.kindOf(x.breed)] || '🐔') + ' × ' + g.data.birds.filter(q => q.breed === x.breed).length));
      else if (x.wait) { const go = el('button', 'gbtn gsmallbtn', this.t('place_btn')); go.type = 'button'; go.dataset.place = x.breed; go.addEventListener('click', () => h.place && h.place(x.breed)); side.append(go); }
      else side.append(el('p', 'gnote gshelf-lv', this.t('come_lv', { n: x.level })));
      c.append(pic, side); tiles.append(c);
      this.viewable(c, h, { pv: ['trio', x.breed], pic: 'book/' + x.breed + '.webp', name, words: this.t('egg_' + g.baseOf(x.breed)) + ' · ' + this.t('book_coop', { coop: g.coopName({ breed: x.breed, name: '' }) }), facts: [this.t('prev_trio')] });
    }
    b.append(tiles);
  }
  hensShelf(b, h) {
    const rare = this.rareLines().length > 0, pick = rare ? (this.hensPick || 'all') : 'all';
    if (rare) {
      const row = el('div', 'gchips ghens-pills');
      for (const k of ['all', 'special', 'rare']) {
        const c = el('button', 'gchip' + (pick === k ? ' on' : ''), this.t('hens_' + k)); c.type = 'button'; c.dataset.hens = k;
        c.addEventListener('click', () => { if (this.hensPick !== k) { this.hensPick = k; this.shopSheet(h, 'hens'); } });
        row.append(c);
      }
      b.append(row);
    }
    if (pick === 'all') { this.comingTiles(b, h); this.ownedTiles(b, h); }
    if (pick !== 'rare') this.shelfPages(b, h, pick === 'all');
    if (pick !== 'special') this.rareTiles(b, h, pick === 'all');
  }
  shelfPages(b, h, head = true) {
    const g = this.g, PAY = this.payOn(), fmt = n => n.toLocaleString(g.locale());
    if (head) b.append(el('p', 'gsub gshelf-h', this.t('shelf_t')));
    b.append(el('p', 'gnote gshelf-l', this.t('shelf_l')));
    const tiles = el('div', 'gcoop-tiles gcshelf'), notes = el('div', 'gcoop-notes');      // (gcshelf: the milestones' keepsake shelf has .gshelf)
    for (const S of g.shelfList()) {
      const name = g.bookName(S.breed), c = el('div', 'gcard gcoop-tile gshelf-t' + (S.open || S.had ? '' : ' glocked')), pic = el('button', 'gtheme-pic'), img = el('img'), side = el('div', 'gcoop-ts');
      c.dataset.shelf = S.breed; pic.type = 'button'; img.alt = name; img.decoding = 'async'; img.src = 'book/' + S.breed + '.webp' + (this.o.bust || ''); pic.append(img);
      const m = el('p', 'gnote gcoop-more', this.t('egg_' + g.baseOf(S.breed)) + ' · ' + this.t('book_coop', { coop: g.coopName({ breed: S.breed, name: '' }) })); m.hidden = true;
      pic.addEventListener('click', () => { const was = m.hidden; for (const x of notes.querySelectorAll('.gcoop-more')) x.hidden = true; m.hidden = !was; });
      side.append(el('p', 'gtext gtheme-n', name));
      if (S.placed) side.append(el('p', 'gcoop-fx', '✓ ' + this.t('shelf_had')));
      else if (S.had) { const go = el('button', 'gbtn gsmallbtn', this.t('place_btn')); go.type = 'button'; go.dataset.place = S.breed; go.addEventListener('click', () => h.place && h.place(S.breed)); side.append(go); }
      else if (!S.open) side.append(el('p', 'gnote gshelf-lv', '🔒 ' + this.t('shelf_lv', { n: S.level })));
      else {
        const btns = el('div', 'gtheme-b gbuy-row'), broke = g.data.coins < S.price, bt = this.coinFill(el('button', 'gbtn gsmallbtn' + (broke ? ' galt' : '')), S.price);
        bt.type = 'button'; bt.disabled = broke; bt.dataset.shelfgo = 'coins'; bt.setAttribute('aria-label', this.t(broke ? 'theme_broke' : 'theme_buy', { name, c: fmt(S.price) }));
        bt.addEventListener('click', () => { if (!bt.disabled && h.shelf) h.shelf(S.breed); }); btns.append(bt);
        const pr = IAP_DEMO ? this.money(SHELF[S.breed].money) : PAY ? PAY.price('shelf:' + S.breed) : null;      // (in the app: for money too, at Apple's price in the player's own money)
        if (pr) { const pb = el('button', 'gbtn gsmallbtn gpay', pr); pb.type = 'button'; pb.dataset.shelfgo = 'pay'; pb.setAttribute('aria-label', this.t('pay_buy', { p: pr }));
          pb.addEventListener('click', () => this.payFor('shelf:' + S.breed, { what: name, price: SHELF[S.breed].money, done: () => { if (h.got) h.got(S.breed); else this.thanksDemo(this.t('shelf_paid', { breed: name })); } })); btns.append(pb); }
        side.append(btns);
      }
      c.append(pic, side); tiles.append(c); notes.append(m);
      this.viewable(c, h, { pv: ['trio', S.breed], pic: 'book/' + S.breed + '.webp', name, words: this.t('egg_' + g.baseOf(S.breed)) + ' · ' + this.t('book_coop', { coop: g.coopName({ breed: S.breed, name: '' }) }), facts: [this.t('prev_trio')] });
    }
    b.append(tiles, notes, el('p', 'gnote gcenter gshelf-more', this.t('shelf_more')));
  }
  // the rare Silkie trios as the shop's tiles (23 Nov 2026, the shop's Chickens shelf): only where they can be had (Apple's
  // price in the app, or the preview), each its picture, its name and its price; the four together; once had: on the farm
  rareLines() {      // (the rare Silkie trios to be had here: in the app at Apple's price, or the preview)
    const PAY = this.payOn(); if (!(IAP_DEMO || (PAY && PAY.price('trios')))) return [];
    const pages = this.g.bookPages(); return TRIO_LINES.filter(l => pages.some(p => p.breed === l));
  }
  rareTiles(b, h = {}, head = true) {
    const g = this.g, PAY = this.payOn(), lines = this.rareLines(), pages = g.bookPages();
    if (!lines.length) return;
    if (head) b.append(el('p', 'gsub gshelf-h', '✨ ' + this.dt('all_t')));
    b.append(el('p', 'gnote gshelf-l', this.dt('adopt_note')));
    const tiles = el('div', 'gcoop-tiles gcshelf grare-tiles');
    for (const line of lines) {
      const pg = pages.find(p => p.breed === line), name = g.bookName(line), c = el('div', 'gcard gcoop-tile gshelf-t'), pic = el('div', 'gtheme-pic'), img = el('img'), side = el('div', 'gcoop-ts');
      c.dataset.rare = line; img.alt = name; img.decoding = 'async'; img.src = 'book/' + line + '.webp' + (this.o.bust || ''); pic.append(img);
      side.append(el('p', 'gtext gtheme-n', name));
      const pr = PAY ? PAY.price('trio:' + line) : this.money(RARE_PRICE);
      if (g.coopFree(line)) { const go = el('button', 'gbtn gsmallbtn', this.t('place_btn')); go.type = 'button'; go.dataset.place = line; go.addEventListener('click', () => h.place && h.place(line)); side.append(go); }      // (bought, its Pagoda not down yet: put it down from here, Audrey 29 Nov 2026)
      else if (pg.found) side.append(el('p', 'gcoop-fx', '✓ ' + this.t('shelf_had')));
      else if (pr) { const bs = el('div', 'gtheme-b'), go = el('button', 'gbtn gsmallbtn gpay giap-adopt', pr); go.type = 'button'; go.dataset.adopt = line; go.setAttribute('aria-label', this.dt('adopt', { p: pr }));
        go.addEventListener('click', () => this.payFor('trio:' + line, { what: name, price: RARE_PRICE, done: () => this.thanksDemo(this.dt('thanks_rare', { breed: name })) })); bs.append(go); side.append(bs); }
      c.append(pic, side); tiles.append(c);
      this.viewable(c, h, { pv: ['trio', line], pic: 'book/' + line + '.webp', name, words: this.t('egg_' + g.baseOf(line)) + ' · ' + this.t('book_coop', { coop: g.coopName({ breed: line, name: '' }) }), facts: [this.t('prev_trio')] });
    }
    b.append(tiles);
    if (lines.filter(l => !pages.find(p => p.breed === l).found).length >= 2) {
      const all = el('button', 'gbtn gsmallbtn gpay giap-adopt-all', this.dt('all', { p: PAY ? PAY.price('trios') : this.money(RARE_ALL) })); all.type = 'button';
      all.addEventListener('click', () => this.payFor('trios', { what: this.dt('all_t'), price: RARE_ALL, done: () => this.thanksDemo(this.dt('thanks_all')) }));
      const row = el('div', 'gcenter grare-all'); row.append(all); b.append(row);
    }
  }
  // ---- the Book's fish pages (release 5): the pond's seven and the river's, each its picture (dark till you've caught one),
  // its name, how rare it is, how many you've caught and your biggest (or where and from what level), its sizes, its price
  fishPages(b) {
    const g = this.g, got = FISH_IDS.filter(id => g.fishGot(id)).length;
    b.append(el('p', 'gsub', this.t('book_fish_found', { n: got, all: FISH_IDS.length })));
    for (const w of ['pond', 'river']) {
      b.append(el('div', 'glabel gbookwater', this.t(w === 'pond' ? 'book_fish_pond' : 'book_fish_river')));
      for (const id of FISH_IDS.filter(k => FISH_RULES[k].water === w)) {
        const R = FISH_RULES[id], c = g.fishGot(id), open = g.fishOpen(w);
        const card = el('div', 'gcard gpage gfishpage' + (c ? '' : ' gpage-no')); card.dataset.fish = id;
        const pic = this.picOf('fish/' + id + '.webp' + (this.o.bust || ''), !c);
        const info = el('div', 'gpage-i');
        info.append(el('span', 'gcard-t', g.fishName(id)), el('p', 'gnote gpage-l gfishrare', this.t('fish_rare' + R.rare)));
        info.append(el('p', 'gpage-s' + (c ? ' gfound' : ''), c ? (c.n === 1 ? this.t('book_fish_caught1', { cm: c.best }) : this.t('book_fish_caught', { n: c.n, cm: c.best })) : open ? this.t('book_fish_not') : this.t('book_fish_level', { n: FISHING[w] })));
        info.append(el('p', 'gnote gpage-l', this.t('book_fish_size', { a: R.cm[0], b: R.cm[1] }) + ' · ' + (R.rare === 2 ? this.t('book_fish_photo', { c: R.price }) : this.t('book_fish_price', { c: fishPrice(id, Math.round((R.cm[0] + R.cm[1]) / 2)) }))));
        if (!c && open && (R.when || R.rare === 2)) info.append(el('p', 'gnote gpage-l gfishwhen', '🕒 ' + this.t(R.rare === 2 ? 'book_fish_legend' : R.when[0] < 11 ? 'book_fish_am' : R.when[0] < 16 ? 'book_fish_noon' : 'book_fish_eve') + (R.rare === 2 ? '' : this.t('book_fish_wkd'))));      // (any hour at weekends: 13 Dec 2026)      // (not caught yet: when it bites)
        card.append(pic, info); b.append(card);
      }
    }
  }

  // ---- Shows (release 1 step 9): today's shows (the Village, then from level 4 the County and from 9 the National), who may
  // enter, when the results come, the prizes; your best bird for each with her chance of a rosette and "Enter Clover · 10"
  // (h.enter(id, bird)), or the others to choose from; a bird entered: when her results come; how shows work
  // the shows (3 Dec 2026, Audrey: "Make the show progression harder and the popup less wordy"): the three side by side, each a
  // tile: its rosette and level (Village, County, National) and its place, when it's judged (⏰), who may enter, the prizes
  // (🥇 🥈 🥉), your best bird for it (her picture, her name, her chance of a rosette: 🎀 n%; a tap: the next of your birds), Enter
  // and the fee; locked: its level; entered: ✓ her name. How shows work behind the "?" by the title. `more`: kept for old calls
  showsSheet(h = {}, more = null) {
    // (11 Dec 2026, Audrey: "When I first wanted to open that popup it was blank I had to close it and repeat": not seen here; in
    // case something goes wrong while it's made, it's made again a moment later rather than left empty)
    try { this.showsSheet0(h, more); } catch (e) { console.error('shows card', e); }
    if (!this.body.querySelector('.gsh, .gshh')) setTimeout(() => { if (this.kind === 'shows' && !this.body.querySelector('.gsh, .gshh')) { try { this.showsSheet0(h, more); } catch (e) { console.error('shows card', e); } } }, 120);
  }
  showsSheet0(h = {}, more = null) {
    const g = this.g, now = Date.now(), b = this.open('shows', this.t('shows_title'));
    this.bird = null; this.showAt = this.showAt || {};
    const q = el('button', 'gsh-q', '?'); q.type = 'button'; q.dataset.showhow = '1'; q.setAttribute('aria-label', '?');
    q.classList.toggle('on', !!this.showHow);
    q.addEventListener('click', () => { this.showHow = !this.showHow; this.showsSheet(h); });
    this.title.append(q);
    if (this.showHow) {                                // (how shows work: a tap on "?" again, back to the shows)
      // four pictures with a few words each, side by side, nothing to scroll (8 Dec 2026, Audrey of the three paragraphs it was:
      // "This should be more visual"): what the judge looks at (⭐ ♥ 🧽; a Diva 👑), judged the next morning at 7, the top three's
      // rosettes (coins, XP, kept on her card), a County or National win: the champion's rosette
      const row = el('div', 'gshh-row');
      const tile = (k, pic) => { const c = el('div', 'gshh'); c.dataset.how = k; const v = el('div', 'gshh-v'); if (typeof pic === 'string') v.textContent = pic; else v.append(...pic); c.append(v, el('b', 'gshh-t', this.t('shh_' + k)), el('span', 'gshh-l', this.t('shh_' + k + '_l'))); row.append(c); };
      const ros = (n, champ) => { const r = el('span', 'gshh-ros' + (champ ? ' gshh-champ' : '')); r.innerHTML = rosette(n, champ); return r; };
      tile('judge', '⭐ ❤️ 🧽');
      const clock = el('span', 'gshh-clock'); clock.append('⏰', el('b', '', this.t('shh_seven')));
      tile('when', [clock]);
      tile('prize', [ros(1), ros(2), ros(3)]);
      tile('champ', [ros(1, true)]);
      b.append(row); return;
    }
    const row = el('div', 'gsh-row'), MED = ['🥇', '🥈', '🥉'];
    for (const s of g.openShows(now)) {
      const T = SHOWS[s.tier], c = el('div', 'gsh gshow' + (s.locked ? ' off' : '')); c.dataset.show = s.id;
      const top = el('div', 'gsh-top'), ic = el('span', 'gros-i gsh-ros'); ic.innerHTML = rosette(1, s.tier !== 'v');
      const nm = el('div', 'gsh-nm'); nm.append(el('b', 'gsh-tier', this.t('tier_' + s.tier)), el('span', 'gsh-place', g.showPlace(s.id) || '\u00a0'));
      top.append(ic, nm); c.append(top);
      if (s.locked) { c.append(el('p', 'gsh-lock', '🔒 ' + this.t('show_locked', { n: s.level }))); row.append(c); continue; }
      const when = g.howLong(Math.max(60e3, s.judged - now)), chips = el('div', 'gsh-chips');
      chips.append(el('span', 'gsh-chip', '⏰ ' + when));
      if (s.breed) chips.append(el('span', 'gsh-chip gsh-only', this.t('show_only', { breed: g.kindName(s.breed) })));
      c.append(chips);
      const pz = el('div', 'gsh-prize'); T.prize.forEach((v, k) => { const x = el('span', 'gsh-p'); x.append(MED[k] + ' ' + v.toLocaleString(g.locale())); pz.append(x); }); pz.append(el('span', 'gcoin gcoin-s'));
      c.append(pz);
      const ent = g.shows().in.find(e => e.id === s.id);
      if (ent) {
        const eb = g.bird(ent.bird), who = el('div', 'gsh-bird gsh-in'); if (eb) who.append(this.henPic(eb.breed));
        who.append(el('span', 'gsh-bn', '✓ ' + (eb ? eb.name : ''))); c.append(who); row.append(c); continue;
      }
      const list = g.showBirds(s);
      if (!list.length) { c.append(el('p', 'gnote gsh-none', s.breed && !g.data.birds.some(x => g.baseOf(x.breed) === s.breed) ? this.t('show_none_breed', { breed: g.kindName(s.breed) }) : this.t('show_none_busy'))); row.append(c); continue; }
      const k = Math.min(list.length - 1, this.showAt[s.id] || 0), x = list[k], broke = g.data.coins < T.fee;
      const who = el(list.length > 1 ? 'button' : 'div', 'gsh-bird'); who.dataset.showbird = x.b.id;
      const p = Math.round(x.ch.rosette * 100), pc = el('span', 'gsh-ch gsh-w' + x.ch.word, '🎀 ' + this.pct(p));
      const bn = el('span', 'gsh-bt'); bn.append(el('span', 'gsh-bn', x.b.name), pc);
      who.append(this.henPic(x.b.breed), bn);
      if (list.length > 1) { who.type = 'button'; who.append(el('span', 'gsh-sw', '⇄')); who.addEventListener('click', () => this.showPickSheet(s, h)); }      // (all her birds to pick from, with their chances: 4 Dec 2026)
      c.append(who);
      const go = el('button', 'gbtn gsh-go'); go.type = 'button'; go.dataset.showgo = s.id;
      const r = el('span', 'gcoin-r'); r.append(this.t('show_pick') + ' · ', el('span', 'gcoin gcoin-s'), document.createTextNode(T.fee.toLocaleString(g.locale()))); go.append(r);
      if (broke) { go.classList.add('gshort'); go.disabled = true; } else go.addEventListener('click', () => { if (h.enter) h.enter(s.id, x.b.id); });
      c.append(go); row.append(c);
    }
    b.append(row);
  }
  pct(p) { return p + (this.g.lang === 'fr' ? '\u202f%' : this.g.lang === 'de' || this.g.lang === 'es' ? '\u00a0%' : '%'); }
  // who goes to a show (4 Dec 2026, Audrey: "For the nationals when I click to change the chicken I should have a panel to pick the
  // one I want with the info of the performance prediction"): every bird who may go, the likeliest first, each a small tile: her
  // picture, her name, her stars and how much she trusts the farmer, her chance of a rosette (🎀, in its colour) and of winning
  // (🥇); the one picked for it ringed. A tap: she's the one, back to the shows; ‹ back without changing
  showPickSheet(s, h = {}) {
    const g = this.g, list = g.showBirds(s), cur = Math.min(list.length - 1, (this.showAt || {})[s.id] || 0);
    const b = this.open('showpick', this.t('tier_' + s.tier) + ' · ' + this.t('show_pick_t'));
    this.backTo(() => this.showsSheet(h)); this.bird = null;
    b.append(el('p', 'gnote gsp-leg', this.t('show_pick_leg')));
    const tiles = el('div', 'gtg-hens gsp-hens');
    list.forEach((x, i) => {
      const t = el('button', 'gtg-hen gsp-hen' + (i === cur ? ' on' : '')); t.type = 'button'; t.dataset.showpick = x.b.id;
      const info = el('span', 'gtg-i'), st = Math.floor(g.stars(x.b)), tl = g.trustLevel(x.b);
      info.append(el('span', 'gtg-n', x.b.name), el('span', 'gsp-me', '⭐ ' + st + '  ' + '♥'.repeat(tl) + '♡'.repeat(Math.max(0, 3 - tl))));
      const pr = el('span', 'gsp-pr'); pr.append(el('b', 'gsh-w' + x.ch.word, '🎀 ' + this.pct(Math.round(x.ch.rosette * 100))), el('span', 'gsp-win', '🥇 ' + this.pct(Math.round(x.ch.win * 100)))); info.append(pr);
      t.append(this.henPic(x.b.breed), info);
      t.setAttribute('aria-label', x.b.name + ' · 🎀 ' + Math.round(x.ch.rosette * 100) + '% · 🥇 ' + Math.round(x.ch.win * 100) + '%');
      t.addEventListener('click', () => { this.showAt[s.id] = i; this.showsSheet(h); });
      tiles.append(t);
    });
    b.append(tiles);
  }
  // ---- Today's jobs (release 1 step 9c): each job, how far along it is, its reward; done: "Collect" (h.claim(i))
  // a card's picture; dark: not yours yet (a level to come): its shape alone, drawn with a mask (the darkened picture, a
  // CSS filter, came out blank on Audrey's iPhone: 10 Nov "Why is there no image", 11 Nov the shop: "Missing images")
  // a coin price on its button: "🪙 3,000", or, not enough yet, how close: "🪙 1,203 / 3,000" (23 Nov 2026, Audrey's choice
  // "Both changes": the coins' way kept in sight and worth earning, the money button beside it calm)
  short(btn, price) { if (Math.max(0, this.g.data.coins) < price) btn.classList.add('gshort'); return btn; }
  coinLabel(price) { return price.toLocaleString(this.g.locale()); }
  // a coin price on a button (23 Nov 2026, Audrey: "Review the CTA they do take a lot of space maybe we need to get rid of
  // the progression bar CTA"): the game's own gold coin and the price, nothing else; short of coins, a quiet button
  // (29 Nov 2026, Audrey: "The colour of the CTa when I don't have enough money is confusing"; her choice "Grey": short of coins,
  // a quiet grey button. 2 Dec 2026, of the shop's seasonal coops: "Text out of the CTa plus no need to say how much left to go":
  // no padlock and no "n more" under it any more, the coin and the price only, on one line, always inside the button)
  coinFill(btn, price) {
    const r = el('span', 'gcoin-r'); r.append(el('span', 'gcoin gcoin-s'), document.createTextNode(this.coinLabel(price)));
    btn.replaceChildren(r); btn.classList.add('gcoinbtn'); this.short(btn, price);
    return btn;
  }
  picOf(src, dark) {
    const pic = el('div', 'gpic');
    if (dark) { const sil = el('div', 'gsil'), u = 'url("' + src + '")'; sil.style.webkitMaskImage = u; sil.style.maskImage = u; sil.dataset.src = src; pic.append(sil); }
    else { const img = el('img'); img.alt = ''; img.decoding = 'async'; img.src = src; pic.append(img); }
    return pic;
  }
  // ---- the pantry (10 Nov 2026; game.js PANTRY): a shelf for each thing collected: how many of how many, those the open
  // orders still want, Sell (the rest; "Sell anyway" when only wanted ones are left): h.sell(k, all). h.note: said on top
  // (a shelf found full). The bigger shelves for real money: with the shop's preview only (IAP_DEMO)
  pantrySheet(h = {}) {
    const g = this.g, b = this.open('pantry', '🧺 ' + this.t('pantry_title')), fmt = n => n.toLocaleString(g.locale()), rows = g.pantry(), first = !g.pantryBag().seen;
    this.bird = null; g.pantrySeen(); this.refresh();
    const icon = { eggs: '🥚', fish: '🐟', honey: '🍯', grain: '🌾', apple: '🍎', ...Object.fromEntries(CROP_IDS.map(k => [k, CROPS[k].e])) };
    if (h.note) b.append(el('p', 'gtext gpan-note', h.note));
    b.append(el('p', 'gnote', first && g.pantryBag().eggs ? this.t('pantry_first') : this.t('pantry_sub')));
    const list = el('div', 'gcatch gpan');
    for (const r of rows) {
      const row = el('div', 'gcatch-r gpan-r' + (r.n >= r.max ? ' gpan-full' : '')), info = el('span', 'gtext gcatch-n'); row.dataset.shelf = r.k;
      info.append(el('b', '', this.t('ord_' + r.k)), ' ' + fmt(r.n) + ' / ' + fmt(r.max) + (r.n >= r.max ? ' · ' + this.t('pantry_full') : ''));
      if (r.kept) info.append(el('span', 'gcatch-w', this.t('pantry_orders', { n: fmt(r.kept) })));
      else if (r.k === 'grain' && r.n) info.append(el('span', 'gcatch-w gpan-g', this.t('pantry_grain')));
      if (r.k === 'fish' && r.n) { const C = new Map(); for (const q of g.fishBox()) C.set(q[0], (C.get(q[0]) || 0) + 1); info.append(el('span', 'gcatch-w gpan-g gpan-fish', [...C].map(([id, n]) => g.fishName(id) + (n > 1 ? ' ×' + n : '')).join(', '))); }      // (which fish: Audrey 12 Nov 2026, "if I click sell I am not too sure what I am selling")
      row.append(el('span', 'gemoji gpan-e', icon[r.k]), info);
      const spare = r.n - r.kept;
      if (spare > 0) {
        // (18 Nov 2026, Audrey: "Would be good to sell just a certain number instead of everything or nothing": how many, less or
        // more (held down: on and on, faster), all of them to begin with; the button says how many and what they fetch)
        let n = spare; const sb = el('button', 'gbtn gsmallbtn'); sb.type = 'button'; sb.dataset.sell = r.k;
        const q = el('span', 'gpan-q'), less = el('button', 'gpan-s', '−'), more = el('button', 'gpan-s', '+'), num = el('span', 'gpan-n');
        const show = () => { num.textContent = fmt(n); sb.textContent = this.t('pantry_sell', { n: fmt(n), c: fmt(g.shelfValue(r.k, n)) }); sb.dataset.n = n; less.disabled = n <= 1; more.disabled = n >= spare; };
        const step = d => { n = Math.max(1, Math.min(spare, n + d)); show(); };
        for (const [bt, d] of [[less, -1], [more, 1]]) { bt.type = 'button'; bt.dataset.step = d; bt.setAttribute('aria-label', d < 0 ? '−1' : '+1');
          let tm = 0, k = 0; const stop = () => { clearTimeout(tm); tm = 0; };
          const again = () => { k++; step(d * (k > 25 ? 5 : 1)); if ((d < 0 ? n > 1 : n < spare)) tm = setTimeout(again, k > 8 ? 60 : 130); };
          bt.addEventListener('pointerdown', e => { e.preventDefault(); stop(); k = 0; step(d); tm = setTimeout(again, 380); });
          for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) bt.addEventListener(ev, stop);
          bt.addEventListener('click', e => { if (e.detail === 0) step(d); }); }      // (a keyboard's press)
        q.append(less, num, more); show();
        sb.addEventListener('click', () => h.sell && h.sell(r.k, false, n));
        const act = el('span', 'gpan-act'); if (spare > 1) act.append(q); act.append(sb); row.append(act); }
      else if (r.n > 0) { const sb = el('button', 'gbtn gsmallbtn galt', this.t('pantry_sell_kept', { c: fmt(r.all) })); sb.type = 'button'; sb.dataset.sell = r.k; sb.dataset.all = '1'; sb.addEventListener('click', () => h.sell && h.sell(r.k, true)); row.append(sb); }
      else row.append(el('span', 'gnote gpan-0', this.t('pantry_empty')));
      list.append(row);
    }
    b.append(list);
    if (g.data.shelves) b.append(el('p', 'gnote gcenter', this.t('pantry_big_on')));
    else if (g.shelvesForCoins()) {      // (for coins, and for money beside it where Apple's price is had: 29 Nov 2026)
      const card = el('div', 'gcard giap'), btns = el('div', 'gtheme-b gbuy-row'), broke = g.data.coins < PANTRY.coins, bt = this.coinFill(el('button', 'gbtn gsmallbtn' + (broke ? ' galt' : '')), PANTRY.coins);
      bt.type = 'button'; bt.disabled = broke; bt.dataset.shelvesgo = 'coins'; bt.addEventListener('click', () => { if (!bt.disabled && h.bigCoins) h.bigCoins(); }); btns.append(bt);
      if (IAP_DEMO || (this.payOn() && this.o.pay.price('shelves'))) {
        const go = el('button', 'gbtn gsmallbtn gpay', this.o.pay && this.o.pay.price('shelves') ? this.o.pay.price('shelves') : this.money(1.99)); go.type = 'button'; go.dataset.shelves = '1'; go.setAttribute('aria-label', this.t('pay_buy', { p: go.textContent }));
        go.addEventListener('click', () => this.payFor('shelves', { what: this.t('pantry_big_t'), price: 1.99, done: () => this.thanksDemo(this.t('pantry_big_on')) })); btns.append(go);
      }
      card.append(el('span', 'gcard-t', '✨ ' + this.t('pantry_big_t')), el('p', 'gnote', this.t('pantry_big_d')), btns); b.append(card);
    }
    b.append(el('p', 'gnote gcenter', this.t('pantry_grow')));
  }
  // ---- the milestones (10 Nov 2026; game.js MILES): the keepsakes won on their shelf, then each milestone: its name, what
  // it counts, how far along (the number, the next step's), its steps as stars (won ones gold), Collect when a step's
  // reached (h.mile(id): main.js); the secret one unnamed till it's won
  // ---- the egg collection (28 Nov 2026, Audrey: "each breed lays specific eggs"; drawn first, "Yes, as drawn"): each
  // breed's egg in the order the breeds come, found (its shell, its breed) or a dashed outline; the rare finds, found with
  // how many, or an outline; a tap on a found one says what it is
  eggPages(b) {
    const g = this.g, got = g.eggsFound(), rares = RARE_IDS.filter(k => g.rareFound(k) > 0);
    const RARE_LOOK = { sp: { c: '#d9b48c', dots: '#7a4a2c' }, dy: { c: '#dcae7f', s: 1.25 }, fy: { c: '#efe4cf', s: 0.6 }, gold: { c: 'linear-gradient(160deg, #ffe58a, #e2a92a)' }, apple: { c: 'linear-gradient(160deg, #ff8a7a, #d8402e)' }, ht: { c: '#f3e6d6', heart: true } };
    const egg = (look, name, on, tip) => {
      const e = el('button', 'gxegg' + (on ? '' : ' miss')), sh = el('span', 'gxegg-shell');
      e.type = 'button'; e.disabled = !on;
      if (look.s) sh.style.setProperty('--s', look.s);
      if (on) { sh.style.background = look.dots ? `radial-gradient(circle at 30% 32%, ${look.dots} 0 1.6px, transparent 2.4px), radial-gradient(circle at 64% 52%, ${look.dots} 0 1.6px, transparent 2.4px), radial-gradient(circle at 44% 74%, ${look.dots} 0 1.2px, transparent 2px), radial-gradient(circle at 70% 24%, ${look.dots} 0 1.1px, transparent 1.9px), ${look.c}` : look.c; if (look.heart) sh.append(el('span', 'gxegg-heart', '♥')); }
      e.append(sh, el('span', 'gxegg-n', on ? name : '?'));
      if (on && tip) e.addEventListener('click', () => { if (this.o.say) this.o.say(tip); });
      return e;
    };
    const card = (emoji, title, list) => { const c = el('div', 'gcard'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', emoji), el('span', 'gcard-t', title)); c.append(hd); const row = el('div', 'gxeggs'); row.append(...list); c.append(row); return c; };
    b.append(card('🧺', this.t('eggs_hens', { n: got.length, all: EGG_IDS.length }), EGG_IDS.map(k => egg(EGG_LOOK[k], g.kindName(k), got.includes(k), g.kindName(k) + ': ' + this.t('egg_' + k)))));
    const rc = card('✨', this.t('eggs_rare', { n: rares.length, all: RARE_IDS.length }), RARE_IDS.map(k => { const n = g.rareFound(k); return egg(RARE_LOOK[k], this.t('rare_' + k) + (n > 1 ? ' ×' + n.toLocaleString(g.locale()) : ''), n > 0, this.t('rare_' + k) + ': ' + this.t('rare_' + k + '_d')); }));
    rc.querySelector('.gcard-h').after(el('p', 'gnote', this.t('eggs_rare_note')));
    b.append(rc, el('p', 'gnote gcenter', '🪺 ' + this.t('eggs_keep')));
  }
  milePages(b, h = {}) {
    const g = this.g, fmt = n => n.toLocaleString(g.locale());
    const kept = MILE_IDS.filter(id => g.mileClaimed(id) >= MILES[id].at.length);
    b.append(el('p', 'gsub', this.t('mile_sub', { n: kept.length, all: MILE_IDS.length })));
    const shelf = el('div', 'gshelf'); shelf.setAttribute('aria-label', this.t('mile_shelf'));
    for (const id of MILE_IDS) { const won = kept.includes(id), k = el('span', 'gkeep' + (won ? ' on' : ''), MILES[id].secret && !g.mileReached(id) ? '❔' : MILES[id].e); k.dataset.keep = id; shelf.append(k); }      // (each keepsake's picture always in its place, pale till it's won: Audrey 10 Nov 2026 22:24, "The shelve icon should not disappear when the shelve is empty")
    b.append(shelf);
    for (const id of MILE_IDS) {
      const M = MILES[id], v = g.mileValue(id), got = g.mileClaimed(id), reached = g.mileReached(id), N = M.at.length, hid = M.secret && !reached;
      const c = el('div', 'gcard gmile' + (reached > got ? ' gmile-ready' : got >= N ? ' gmile-done' : '')), hd = el('div', 'gcard-h'); c.dataset.mile = id;
      const stars = el('span', 'gmile-stars'); for (let k = 0; k < N; k++) stars.append(el('span', k < got ? 'on' : '', '★'));
      hd.append(el('span', 'gemoji', hid ? '❔' : M.e), el('span', 'gcard-t', hid ? this.t('mile_secret') : this.t('mile_' + id)), stars);
      c.append(hd);
      const next = M.at[Math.min(got, N - 1)], row = el('div', 'gjobrow');
      if (N > 1 || hid) { const bar = el('div', 'gbar-xp'), fill = el('div', 'gbar-fill'); fill.style.width = Math.round(100 * Math.min(1, v / next)) + '%'; bar.append(fill); c.append(bar); }
      row.append(el('span', 'gnote', hid ? this.t('mile_secret_d') : this.t('mile_' + id + '_d') + (N > 1 ? ' · ' + fmt(Math.min(v, got >= N ? v : 1e12)) + (got < N ? ' / ' + fmt(next) : '') : '')));
      if (reached > got) { const P = g.milePay(id, got), go = el('button', 'gbtn gsmallbtn', this.t('mile_collect', { c: fmt(P.coins) })); go.type = 'button'; go.dataset.collect = id; go.addEventListener('click', () => h.mile && h.mile(id)); row.append(go); }
      else if (got >= N) row.append(el('span', 'gjob-ok', this.t('mile_all')));
      c.append(row); b.append(c);
    }
    const ready = b.querySelector('.gmile-ready'); if (ready) ready.scrollIntoView({ block: 'center' });      // (one to collect: brought into view, "clicking on the milestone button scrolls down to the next milestone completed")
  }
  jobsSheet(h = {}) {
    const g = this.g, J = g.jobs(), r = g.jobReward(), b = this.open('jobs', this.t('jobs_title'));
    this.bird = null;
    J.list.forEach((j, i) => {
      const c = el('div', 'gcard gjob' + (j.paid ? ' gjob-paid' : j.got >= j.n ? ' gjob-done' : '')), hd = el('div', 'gcard-h');
      hd.append(el('span', 'gemoji', { eggs: '🥚', cuddle: '♥', feed: '🌾', show: '🎀' }[j.k] || '✓'), el('span', 'gcard-t', g.jobText(j)), el('span', 'gjob-n', j.got + ' / ' + j.n));      // (how far beside it; the bar and what it pays under; Collect at the side: the three in sight on a phone, 29 Dec 2026)
      const m = el('div', 'gjob-m'); m.append(hd); c.append(m);
      const bar = el('div', 'gbar-xp'), fill = el('div', 'gbar-fill'); fill.style.width = Math.round(100 * Math.min(1, j.got / j.n)) + '%'; bar.append(fill);
      m.append(bar, el('p', 'gnote', this.t('job_reward', { c: r.coins, xp: r.xp })));
      if (j.paid) c.append(el('span', 'gjob-ok', this.t('job_paid')));
      else if (j.got >= j.n) { const go = el('button', 'gbtn gsmallbtn', this.t('job_claim')); go.type = 'button'; go.addEventListener('click', () => h.claim && h.claim(i)); c.append(go); }
      b.append(c);
    });
    if (g.jobsReady() >= 2) { const all = el('button', 'gbtn', this.t('job_claim_all')); all.type = 'button'; all.dataset.jobs = 'all'; all.addEventListener('click', () => h.claimAll && h.claimAll()); b.append(all); }
    b.append(el('p', 'gnote gcenter', this.t('jobs_note') + (g.fishOpen('pond') && !J.bonus ? ' ' + this.t('jobs_note2', { n: JOBS_BONUS }) : '')));
    if (g.feteOpen() && h.fete) {      // (the Sunday fête: this week's goals, a tap away; 28 Nov 2026)
      const c = el('div', 'gcard gfete-line'), hd = el('div', 'gcard-h'); c.dataset.fete = '1';
      hd.append(el('span', 'gemoji', '🎪'), el('span', 'gcard-t', this.t('fete_jobs', { n: g.feteCount() })));
      const go = el('button', 'gbtn galt gsmallbtn', this.t('fete_see')); go.type = 'button'; go.dataset.fetesee = '1'; go.addEventListener('click', () => h.fete());
      c.append(hd, go); b.append(c);
    }
  }
  // ---- the Sunday fête (28 Nov 2026, Audrey's "Yes, as drawn"): this week's five goals, each with how far it's got, a ✓
  // once done; the week's keepsake (its picture; won: "Put it down", h.put, until it's on the farm) or, all had, its coins;
  // a week missed loses nothing
  feteCard(h = {}) {
    const g = this.g, b = this.open('fete', '🎪 ' + this.t('fete_title')), F = g.fete(), list = g.feteGoals(), done = list.filter(x => x.done).length;
    this.bird = null;
    const left = 7 - ((new Date(Date.now()).getDay() + 6) % 7);      // (days left, today too: Monday 7, Sunday 1)
    b.append(el('p', 'gtext gfete-sub', this.t('fete_sub') + ' ' + (left > 1 ? this.t('fete_left', { n: left }) : this.t('fete_last')) + '.'));
    const box = el('div', 'gcard gfete-goals');
    for (const x of list) {
      const r = el('div', 'gfete-g' + (x.done ? ' done' : '')); r.dataset.goal = x.k;
      const top = el('div', 'gfete-top'); top.append(el('span', 'gfete-e', x.e), el('span', 'gfete-t', g.feteText(x)), el('span', 'gfete-n', (x.done ? '✓ ' : '') + x.have.toLocaleString(g.locale()) + ' / ' + x.n.toLocaleString(g.locale())));
      const bar = el('div', 'gfete-bar'), fill = el('div', 'gfete-fill'); fill.style.width = Math.round(100 * Math.min(1, x.have / x.n)) + '%'; bar.append(fill);
      r.append(top, bar); box.append(r);
    }
    b.append(box);
    const ks = F.won ? (g.data.keeps || []).slice(-1)[0] : g.feteKeep(), kc = el('div', 'gcard gfete-keep' + (F.won ? ' won' : ''));
    if (ks && (!F.won || (g.data.keeps || []).includes(ks))) {
      const pic = el('img', 'gfete-kpic'); pic.alt = ''; pic.src = 'decor/' + ks + '.webp' + (this.o.bust || '');
      const tx = el('div', 'gfete-ktx'); tx.append(el('b', null, this.t('fete_keep_t', { name: g.decorName(ks) })), el('span', 'gnote', F.won ? this.t('fete_won') : this.t('fete_keep_l', { n: FETE.need })));
      kc.append(pic, tx);
      if (F.won && !g.decorOwned(ks) && h.put) { const go = el('button', 'gbtn gsmallbtn', this.t('fete_put')); go.type = 'button'; go.dataset.feteput = ks; go.addEventListener('click', () => h.put(ks)); kc.append(go); }
    } else {
      const tx = el('div', 'gfete-ktx'); tx.append(el('b', null, '🪙 ' + this.t('fete_prize_t', { c: FETE.prize(g.level).toLocaleString(g.locale()) })), el('span', 'gnote', F.won ? this.t('fete_won') : this.t('fete_prize_l', { n: FETE.need })));
      kc.append(tx);
    }
    b.append(kc, el('p', 'gnote gcenter', this.t('fete_note')));
    if (!F.seen) { F.seen = true; g.save(); }
    b.dataset.done = String(done);
  }
  // ---- the fête day (29 Nov 2026, Audrey's "Yes, as drawn"): Sundays, "The fête is on!": the hen race (Pick a runner,
  // h.race; run today: her medal and name); a runner picked from her hens, the quickest first (h.pick(id)); the race's
  // result (her medal, her place, what it paid; closed: back to the farm, main.js)
  feteDayCard(h = {}) {
    const g = this.g, b = this.open('feteday', '🎪 ' + this.t('fd_title')), F = g.fd(), MEDAL = ['🥇', '🥈', '🥉', '🎀'];
    this.bird = null;
    b.append(el('p', 'gnote gfete-sub gsg-sub', this.t('sg_sub_day')));
    // the Sunday games (30 Nov 2026, as drawn): the race, the obstacle course, the track dash, each its picture, her hens in it today
    // (name, class, medal and score) and + Enter a hen (h.enter(game)); then Best in show; the two bonuses under them
    const tiles = el('div', 'gsg-tiles'), S = g.sun(), PIC = { race: 'race', course: 'agility', dash: 'arcade' }, IC = { race: '🏃', course: '🚧', dash: '🕹️' };
    for (const k of SUNDAY.games) {
      const t = el('div', 'gsg-tile'); t.dataset.sg = k;
      const im = el('img', 'gsg-pic'); im.decoding = 'async'; im.src = 'runs/' + PIC[k] + '.webp' + (this.o.bust || ''); im.alt = ''; const pw = el('div', 'gsg-pw'); pw.append(im); t.append(pw, el('p', 'gsg-n', IC[k] + ' ' + this.t('sg_' + k)));      // (+ Enter a hen on the picture: room for her hens under)
      const ents = S[k].filter(e => g.bird(e.b)); if (ents.length > 2) t.querySelector('.gsg-n').append(el('span', 'gsg-more', ' +' + (ents.length - 2)));      // (the last two; how many more before them, by the game's name)
      for (const e of ents.slice(-2)) { const bd = g.bird(e.b); if (!bd) continue; const r = el('div', 'gsg-ent'), top = el('div', 'gsg-et'); top.append(el('span', 'gsg-en', (MEDAL[e.pl - 1] || '') + ' ' + bd.name), el('span', 'gsg-sc', e.s + '/100')); r.append(top, el('div', 'gsg-es', this.t('sg_row', { p: this.t('sg_p' + e.pl), cls: this.t('tier_' + e.c) }))); t.append(r); }      // (23:37, Audrey: "not too sure what the different chickens mean": her medal and name, her score out of 100; her place and class said under)
      if (!ents.length) { t.classList.add('gsg-empty'); t.append(el('p', 'gnote gsg-l', this.t(k === 'race' ? 'fd_race_l' : 'sg_' + k + '_l'))); }      // (no hen in it yet: its picture bigger, filling the tile: 13 Dec 2026, Audrey: "if no hen is enrolled make the photo bigger")      // (no hen in it yet: what it is, 13 Dec 2026, Audrey: "Boxes on this windows aren't great": no empty tiles)
      if (h.enter && g.sunFull(k)) t.append(el('p', 'gnote gsg-l gsg-full', '✓ ' + this.t('sg_full')));      // (all three classes run today: no button, 13 Dec 2026)
      else if (h.enter && ents.length && !g.sunCanAny(k)) {      // (no hen of hers can go in for the classes left today: what the next asks, no button that can't do anything: 13 Dec 2026)
        const nc = SUNDAY.classes.find(c => !g.sunTaken(k, c)), C = SUNDAY.cls[nc], LV = ['', 'trust_lv1', 'trust_lv2', 'trust_lv3'];
        t.append(el('p', 'gnote gsg-l gsg-next', '✓ ' + this.t('sg_next', { cls: this.t('tier_' + nc) }) + ' · ' + this.t('sg_need', { b: (k === 'race' ? '🏃🚧 ' : k === 'dash' ? '🏃 ' : '🚧 ') + this.t('ar_lv', { n: C.lv }), love: this.t(LV[C.trust]) })));
      }
      else if (h.enter) { const go = el('button', 'gbtn gsmallbtn gsg-add', '+ ' + this.t('sg_enter')); go.type = 'button'; go.dataset.sgenter = k; go.addEventListener('click', () => h.enter(k)); t.append(go); }      // (at the tile's foot, as Best in show's: 13 Dec 2026; on the picture before)
      tiles.append(t);
    }
    const bon = el('div', 'gsg-bonus');
    for (const [k, won] of [['crown', !!S.tc], ['sweep', !!S.cs]]) { const c = el('div', 'gsg-bo' + (won ? ' won' : '')); c.append(el('span', 'gsg-boi', k === 'crown' ? '🏆' : '🎪'), el('span', '', ''));
      c.lastChild.append(el('b', '', this.t('sg_' + k + '_t')), ' · ' + this.t(won ? 'sg_' + k + '_got' : 'sg_' + k + '_l')); bon.append(c); }
    const tiles2 = tiles;      // (Best in show: the fourth tile, beside the games)
    // Best in show (as drawn): "Judged at 4 pm", "Enter <her best bird>" (h.bis); entered: who, and when; judged: her medal
    // and place; past 4 and not entered: next Sunday
    const t2 = el('div', 'gsg-tile gsg-bistile'), bz = F.bis, bd2 = bz && g.bird(bz.b), best = !bz && g.bisOpen() ? g.bisBirds()[0] : null, BM = ['🏆', '🥈', '🥉', '🎗️'];
    t2.dataset.fd = 'bis';
    t2.append(el('div', 'gfd-e', bz && bz.p ? BM[bz.p - 1] : '🏆'), el('p', 'gbk-tn', this.t('fd_bis')));
    if (bz && bz.p && bd2) t2.append(el('p', 'gnote gbk-tb', this.t('fd_bis_' + bz.p, { name: bd2.name })));
    else if (bz && bd2) t2.append(el('p', 'gnote gbk-tb', this.t('fd_bis_in', { name: bd2.name })));
    else if (best) {
      t2.append(el('p', 'gnote gbk-tb', this.t('fd_bis_l')));
      if (h.bis) { const go = el('button', 'gbtn gsmallbtn', this.t('fd_bis_go', { name: best.name })); go.type = 'button'; go.dataset.fdbis = best.id; go.addEventListener('click', () => h.bis(best.id)); t2.append(go); }
    } else t2.append(el('p', 'gnote gbk-tb', this.t('fd_bis_late')));
    tiles2.append(t2);
    // (never played: how it goes in three pictures, the special prizes left for later: 25 Dec 2026)
    const newTo = !g.learnt('fete');
    if (newTo) { const way = el('div', 'gwway gtg-way gfd-way'); this.t('fd_s').split('|').forEach((w, i) => { const s = el('div', 'gwway-s'); s.append(el('span', 'gwway-e', ['🐔', '🎮', '🏅'][i]), el('span', 'gwway-t', w)); if (i) way.append(el('span', 'gwway-a', '›')); way.append(s); }); b.querySelector('.gsg-sub').replaceWith(way); }
    b.append(tiles); if (!newTo) b.append(bon);
    // (with her hens in the games, each tile taller: the pictures shorter, then the buttons onto them, till nothing scrolls)
    requestAnimationFrame(() => { const sc = this.body; if (!tiles.isConnected) return; for (const k of ['gsg-tight', 'gsg-tighter']) if (sc.scrollHeight > sc.clientHeight + 1) tiles.classList.add(k); });
    // (14 Dec 2026, the iPhone's sides kept clear: "Recorrido de obstáculos" cut on its one line. The names of the games with no
    // hen yet a little smaller until they all fit, all the same size, so their pictures stay one size; again once the fonts are in)
    const fitNames = () => { if (!tiles.isConnected) return; const ns = [...tiles.querySelectorAll('.gsg-empty .gsg-n')]; if (!ns.length) return; ns.forEach(n => { n.style.fontSize = ''; });
      for (let px = 14; px >= 10.5; px -= 0.5) { ns.forEach(n => { n.style.fontSize = px + 'px'; }); if (ns.every(n => n.scrollWidth <= n.clientWidth)) return; } };
    requestAnimationFrame(fitNames); try { document.fonts.ready.then(() => requestAnimationFrame(fitNames)); } catch (e) { /* */ }
  }
  // who's going in a Sunday game (30 Nov 2026, as drawn): her hens (Friendly or more; the best form first; one already in it: ✓),
  // each with her form; the three classes (Village free; County and National their fee, their ⚡ and love, the first's prize, the
  // rivals' usual score; one she can't go in: why); Enter her (h.go(id, cls))
  sunEnterSheet(game, h = {}) {
    const g = this.g, IC = { race: '🏃', course: '🚧', dash: '🕹️' }, b = this.open('sunenter', IC[game] + ' ' + this.t('sg_' + game) + ' · ' + this.t('sg_who'));
    this.bird = null;
    this.backTo(h.back);
    const hens = g.sunHens().sort((x, y) => g.sunEntered(x.id, game) - g.sunEntered(y.id, game)).slice(0, 6);
    if (!hens.length) { b.append(el('p', 'gtext gcenter', this.t('sg_none'))); return; }
    b.append(el('p', 'gnote gfete-sub', this.t('sg_mix')));
    const wrap = el('div', 'gsg-in'), left = el('div', 'gsg-hens'), right = el('div', 'gsg-cls-l');
    let pick = hens.find(x => !g.sunEntered(x.id, game)) || null, cls = 'v';
    const LOVE = ['', 'trust_lv1', 'trust_lv2', 'trust_lv3'];
    const draw = () => {
      for (const t of left.children) t.classList.toggle('on', !!pick && t.dataset.sghen === pick.id);
      right.textContent = '';
      for (const c of SUNDAY.classes) {
        const C = SUNDAY.cls[c], why = pick ? g.sunWhy(pick, game, c) : 'no', row = el(why ? 'div' : 'button', 'gsg-c' + (cls === c && !why ? ' on' : '') + (why ? ' off' : '')); row.dataset.sgcls = c;
        const P = g.sunPay(c, 1);
        row.append(el('span', 'gsg-cls gsg-k' + c, this.t('tier_' + c)), el('span', 'gsg-ct', C.fee ? this.t('sg_fee', { c: C.fee.toLocaleString(g.locale()) }) : this.t('sg_free')), el('span', 'gsg-cp', this.t('sg_first', { c: P.coins.toLocaleString(g.locale()) })));
        const need = c === 'v' ? this.t('sg_riv', { n: C.mean }) : this.t('sg_riv', { n: C.mean }) + ' · ' + this.t('sg_need', { b: (game === 'race' ? '🏃🚧 ' : game === 'dash' ? '🏃 ' : '🚧 ') + this.t('ar_lv', { n: C.lv }), love: this.t(LOVE[C.trust]) });      // (her level in that game: 3 Dec 2026)
        row.append(el('span', 'gsg-cd', (why === 'fit' || why === 'love' ? '🔒 ' : why === 'taken' ? '✓ ' : '') + need + (why && !['no', 'done', 'fit', 'love'].includes(why) ? ' · ' + this.t('sg_why_' + why) : '')));      // (shut for her: a padlock; no coins, or not the day: said)
        if (!why) { row.type = 'button'; row.addEventListener('click', () => { cls = c; draw(); }); }
        right.append(row);
      }
      if (pick && g.sunWhy(pick, game, cls)) cls = SUNDAY.classes.find(c => !g.sunWhy(pick, game, c)) || cls;
      for (const r of right.querySelectorAll('[data-sgcls]')) r.classList.toggle('on', r.dataset.sgcls === cls && !g.sunWhy(pick, game, cls));
      const can = pick && !g.sunWhy(pick, game, cls), go = el('button', 'gbtn gsg-go', can ? this.t('sg_go', { name: pick.name, cls: this.t('tier_' + cls) }) : this.t(pick && g.sunEntered(pick.id, game) ? 'sg_in' : 'sg_pick'));
      go.type = 'button'; go.dataset.sggo = '1'; if (can) go.addEventListener('click', () => h.go && h.go(pick.id, cls)); else go.disabled = true;
      right.append(go);
    };
    for (const bd of hens) {
      const inIt = g.sunEntered(bd.id, game), t = el(inIt ? 'div' : 'button', 'gsg-hen' + (inIt ? ' off' : '')); t.dataset.sghen = bd.id;
      const lvT = game === 'race' ? '🏃 ' + g.skillLv(bd, 'd') + ' 🚧 ' + g.skillLv(bd, 'c') : game === 'dash' ? '🏃 ' + g.skillLv(bd, 'd') : '🚧 ' + g.skillLv(bd, 'c'), fm = this.formEl(bd), fn = fm.querySelector('.gform-n'), en = g.energy(bd); if (fn) fn.after(el('span', 'gsg-enr' + (en < FETE.skill.tired ? ' low' : ''), '🔋 ' + en + '%'));      // (her level in this game, her love; her energy by her form: 3 Dec 2026)
      const info = el('div', 'gsg-hi'); info.append(el('div', 'gsg-hn', bd.name + (inIt ? ' ✓' : '')), el('div', 'gsg-lv', lvT + ' · ' + this.t('trust_lv' + g.trustLevel(bd))));      // (23:37, Audrey: "doesn't give me the level of my chicken": her ⚡ and her love, what the classes ask)
      t.append(this.henPic(bd.breed), info, fm);      // (20 Dec 2026, Audrey, "Broken screen": her form, her energy and the five bars spilt out of a narrow tile; now under her picture and name, the tile's whole width, wrapping)
      if (!inIt) { t.type = 'button'; t.addEventListener('click', () => { pick = bd; cls = 'v'; draw(); }); }
      left.append(t);
    }
    wrap.append(left, right); b.append(wrap);
    draw();
  }
  // a Sunday game's result (as drawn): the game and class, her score out of 100 (her play, her form), her medal and pay; the four
  // in order (the village's three with their owners, hers); the Triple crown or the Clean sweep if they've just been won
  sunResult(r = {}, name = '') {
    const g = this.g, IC = { race: '🏃', course: '🚧', dash: '🕹️' }, MEDAL = ['🥇', '🥈', '🥉', '🎀'], b = this.open('sunres', IC[r.game] + ' ' + this.t('sg_' + r.game), true);
    if (r.place === 1) this.wonShown = true;      // (a Sunday game won: the rating stars may follow, main.js)
    this.bird = null;
    const top = el('div', 'gsg-rtop'), sc = el('div', 'gsg-big'); sc.append(String(r.score), el('small', '', ' / 100'));
    const mid = el('div', 'gsg-rmid'); mid.append(sc, el('p', 'gnote gsg-mix', this.t('sg_res', { p: r.play, f: r.form })));
    const md = el('div', 'gsg-rmed'); md.append(el('div', 'gsg-medal', MEDAL[r.place - 1]), el('p', 'gnote', '+' + (r.coins || 0).toLocaleString(g.locale()) + ' 🪙 · +' + (r.xp || 0) + ' XP'));
    top.append(el('span', 'gsg-cls gsg-k' + r.cls, this.t('tier_' + r.cls)), mid, md); b.append(top);
    const tb = el('div', 'gsg-table'), rows = [...(r.rivals || []).map(x => ({ n: x.name + ' · ' + this.t('vil_' + x.who), s: x.s })), { n: name + ' · ' + this.t('sg_you'), s: r.score, me: true }].sort((a, c) => c.s - a.s || (c.me ? 1 : 0) - (a.me ? 1 : 0));
    rows.forEach((x, i) => { const row = el('div', 'gsg-tr' + (x.me ? ' me' : '')); row.append(el('span', 'gsg-tp', String(i + 1)), el('span', 'gsg-tn', x.n), el('span', 'gsg-ts', String(x.s))); tb.append(row); });
    b.append(tb);
    if (r.crown) b.append(el('p', 'gtext gcenter gsg-won', '🏆 ' + this.t('sg_crown_won', { name: (g.bird(r.crown.b) || {}).name || '', c: r.crown.coins.toLocaleString(g.locale()) })));
    if (r.sweep) {      // (the Clean sweep: its coins; the first, the trophy for the farm, to put down now; later ones, a new star on it, up to five: 2 Dec 2026)
      b.append(el('p', 'gtext gcenter gsg-won', '🎪 ' + this.t('sg_sweep_won', { c: r.sweep.coins.toLocaleString(g.locale()) })));
      if (r.sweep.trophy) b.append(el('p', 'gtext gcenter gsg-won gsg-trophy', this.t('sg_sweep_trophy')));
      else if (r.sweep.n <= 5) b.append(el('p', 'gtext gcenter gsg-won', this.t('sg_sweep_star', { n: r.sweep.n })));
      if (r.sweep.put && this.o.putTrophy) { const put = el('button', 'gbtn', '🏆 ' + this.t('fete_put')); put.type = 'button'; put.dataset.trophy = '1'; put.addEventListener('click', () => { this.close(); this.o.putTrophy(); }); b.append(put); }
    }
    const ok = el('button', 'gbtn', this.t('fd_ok')); ok.type = 'button'; ok.dataset.sunok = '1'; ok.addEventListener('click', () => this.close()); b.append(ok);
  }
  // Best in show's result (as the show's: her medal, her place, what it paid; the sash for a winner; closed: back to the farm)
  bisResult(r = {}) {
    const b = this.open('bisres', '🏆 ' + this.t('fd_bis'), true), bd = this.g.bird(r.b), name = bd ? bd.name : '';
    this.bird = null;
    b.append(el('div', 'gfd-medal', ['🏆', '🥈', '🥉', '🎗️'][(r.p || 4) - 1]), el('p', 'gtext gcenter', this.t('fd_bis_' + (r.p || 4), { name })));
    if (r.p === 1) b.append(el('p', 'gtext gcenter gfd-sash', this.t('fd_bis_sash', { name })));
    if (r.c) b.append(el('p', 'gnote gcenter', this.t('fd_paid', { c: r.c.toLocaleString(this.g.locale()), xp: r.xp })));
    const ok = el('button', 'gbtn', this.t('fd_ok')); ok.type = 'button'; ok.dataset.bisok = '1'; ok.addEventListener('click', () => this.close()); b.append(ok);
  }
  runnerSheet(h = {}) {
    const g = this.g, b = this.open('runner', '🏁 ' + this.t('fd_pick')), list = g.raceRunners().slice(0, 9), fast = list.length ? g.raceSpeed(list[0]) : 1;
    this.bird = null;
    b.append(el('p', 'gtext gfete-sub', this.t(list.length ? 'fd_pick_l' : 'fd_pick_none')));
    b.append(el('p', 'gnote gfete-sub', '🏁 ' + this.t('fd_pick_train')));      // (training makes them faster: the training ground, or their card)
    const tiles = el('div', 'gbk-tiles gtg-tiles');      // (small tiles, as the training ground's: big pictures had the buttons below the fold on a phone, QA of 29 Nov 2026)
    for (const bd of list) {
      const t = el('div', 'gbk-tile'); t.dataset.runner = bd.id;
      const n = Math.max(1, Math.min(5, Math.round(1 + 4 * (g.raceSpeed(bd) - 0.42) / 0.36)));
      t.append(this.henPic(bd.breed), el('p', 'gbk-tn', bd.name), el('p', 'gnote gbk-tb gfd-pace', '⚡'.repeat(n)));      // (her own picture: one name, one hen)
      const go = el('button', 'gbtn gsmallbtn', this.t('fd_go_her')); go.type = 'button'; go.dataset.pick = bd.id; go.addEventListener('click', () => h.pick && h.pick(bd.id)); t.append(go);
      tiles.append(t);
    }
    b.append(tiles);
    void fast;
  }
  // the training ground on the farm tapped (29 Nov 2026, Audrey: "the farmer can click on it and choose which chicken to
  // train"): her hens as tiles (those who can train today first, then the fittest), each with her fitness and Train her, or
  // why not (not Friendly yet, her laps done today); Move it (h: { train(id), move() })
  trainPickSheet(h = {}) {
    const g = this.g, b = this.open('trainpick', '🏁 ' + this.t('tg_pick_t'));
    this.bird = null;
    // (30 Nov 2026, Audrey: "Why can I train only selected chickens?" (six were shown), her choice "All hens, small tiles", and
    // "a photo of the single chicken as it's 1 name": every hen, those who can train today first, the fittest first; each a
    // small tile with her own picture, her name and her fitness, the whole tile tapped to train her; one who can't today: why)
    const list = g.raceHens().sort((x, y) => (g.canTrain(y) - g.canTrain(x)) || (g.energy(y) - g.energy(x)) || (g.fitness(y) - g.fitness(x)));
    const top = el('div', 'gtg-top'); top.append(el('p', 'gnote gfete-sub', list.some(x => g.trustLevel(x) >= FETE.train.trust) ? this.t('tg_tap') : this.t('tg_none', { level: this.t('trust_lv' + FETE.train.trust) }))); b.append(top);      // (Move beside it: room for a row more of hens)
    // (4 Dec 2026, Audrey: "Add simple filters there": All, the dash still to do today, the course still to do today, rested (half
    // her energy or more); the one picked kept while the game's open)
    // (7 Dec 2026: every run counts now, so no "to do today": all, or the rested)
    // (how it works, in four pictures, till a first run is done; then a line's tap to How to play: 25 Dec 2026, Audrey: "Est-ce que tu
    // peux t'assurer que le terrain d'entraînement vienne avec une explication")
    if (!g.data.birds.some(x => x.sk || x.skd)) {
      const none = !list.some(x => g.canTrain(x)), way = el('div', 'gwway gtg-way'); this.t(none ? 'tg_s0' : 'tg_s').split('|')      // (none Friendly yet: the cuddles first)
       .forEach((w, i) => { const s = el('div', 'gwway-s'); s.append(el('span', 'gwway-e', [none ? '❤️' : '🐔', '🏁', '⚡', '🏅'][i]), el('span', 'gwway-t', w)); if (i) way.append(el('span', 'gwway-a', '›')); way.append(s); });
      top.querySelector('.gfete-sub').textContent = '💛 ' + this.t(none ? 'tg_shy' : 'tg_love'); b.insertBefore(way, top);
    } else { const how = el('button', 'gbtn galt gsmallbtn gtg-move', '💡'); how.type = 'button'; how.dataset.tghow = '1'; how.setAttribute('aria-label', this.t('tg_how')); how.addEventListener('click', () => this.howTo('run', () => this.trainPickSheet(h))); top.append(how); }
    const F = { all: () => true, e: bd => g.energy(bd) >= FETE.skill.tired }, pick = F[this.tgPick] ? this.tgPick : 'all';
    const row = el('div', 'gchips ghens-pills gtg-pills');
    for (const k of Object.keys(F)) { const c = el('button', 'gchip' + (pick === k ? ' on' : ''), k === 'all' ? this.t('hens_all') : this.t('tg_f_' + k)); c.type = 'button'; c.dataset.tgf = k; c.addEventListener('click', () => { if (this.tgPick !== k) { this.tgPick = k; this.trainPickSheet(h); } }); row.append(c); }
    if (g.data.birds.some(x => x.sk || x.skd)) b.append(row);      // (nothing to sort before a first run)
    const shown = list.filter(F[pick]);
    if (!shown.length) b.append(el('p', 'gnote gtg-none', this.t('tg_f_none')));
    const tiles = el('div', 'gtg-hens');
    for (const bd of shown) {
      const can = g.canTrain(bd), friendly = g.trustLevel(bd) >= FETE.train.trust, t = el(friendly ? 'button' : 'div', 'gtg-hen' + (can ? '' : ' gtg-off')); t.dataset.trainee = bd.id;      // (trained today: still tapped, for the arcade run's practice)
      const info = el('span', 'gtg-i'), e = g.energy(bd), sk = el('span', 'gtg-sk'), en = el('span', 'gtg-en' + (e < FETE.skill.tired ? ' low' : '')), ei = el('i');      // (her two levels and her energy: 3 Dec 2026)
      sk.append('🏃 ' + g.skillLv(bd, 'd') + '  🚧 ' + g.skillLv(bd, 'c'));
      const eb = el('span', 'gtg-enb'); ei.style.setProperty('--w', Math.max(3, e) + '%'); eb.append(ei); en.append('🔋', eb);
      info.append(el('span', 'gtg-n', bd.name), can ? sk : el('span', 'gtg-why', '❤️ ' + Math.min(TRUST_AT[1], bd.trust || 0) + ' / ' + TRUST_AT[1]));
      if (can) info.append(en);      // (🕹️: the arcade run still, for practice)
      t.append(this.henPic(bd.breed), info);
      if (can) { t.type = 'button'; t.dataset.train = bd.id; t.setAttribute('aria-label', this.t('tr_btn') + ' · ' + bd.name + ' · 🔋 ' + e + '%'); t.addEventListener('click', () => h.train && h.train(bd.id)); }
      tiles.append(t);
    }
    b.append(tiles);
    if (h.move) { const mv = el('button', 'gbtn galt gsmallbtn gtg-move', this.t('dec_move')); mv.type = 'button'; mv.dataset.tgmove = '1'; mv.addEventListener('click', () => h.move()); top.append(mv); }
  }
  // ---- the Show barn (18 Dec 2026, Audrey's "Show barn", her yes to its picture; game.js BARN), tapped: not built yet, what
  // it is and Build it (or the coins it needs); built, today's pens as tiles (a bird shown: her picture and name, a tap: her
  // card; a free pen: a tap, who goes in; another pen to buy), today's visitors, and the box (Take them).
  // h: { buy(), pick(i), bird(id), addPen(), take() }
  barnSheet(h = {}) {
    const g = this.g, now = Date.now();
    if (!g.barnBuilt()) {
      const b = this.open('barn', this.t('barn_buy_t')); this.bird = null;
      const row = el('div', 'gtip-row'), pic = el('div', 'gtip-pic gtip-barn'), im = el('img'); im.alt = ''; im.decoding = 'async'; im.src = 'tips/barn.webp' + (this.o.bust || ''); pic.append(im);
      row.append(pic, el('p', 'gtext gtip-t', this.t('barn_buy_b'))); b.append(row);
      const c = SHOWBARN.price.toLocaleString(g.locale()), st = el('div', 'gstick');
      if (g.data.coins >= SHOWBARN.price) { const go = el('button', 'gbtn', this.t('barn_buy_go', { c })); go.type = 'button'; go.dataset.barn = 'buy'; go.addEventListener('click', () => h.buy && h.buy()); st.append(go); }
      else st.append(el('p', 'gnote gcenter gbarn-broke', this.t('barn_broke', { c })));
      b.append(st); return;
    }
    const b = this.open('barn', this.t('barn_title')); this.bird = null;
    const B = g.data.barn, open = g.barnHours(now), P = g.barnPens(now), d = new Date(now), we = d.getDay() === 0 || d.getDay() === 6;
    const top = el('div', 'gbarn-top'), n = g.barnVisitsToday(now).length;
    top.append(el('p', 'gnote', (open ? this.t(we ? 'barn_visits_we' : 'barn_visits', { n }) + ' · ' + this.t('barn_hours') : d.getHours() >= SHOWBARN.close ? this.t('barn_shut_eve') : this.t('barn_why_shut'))));
    const box = el('div', 'gbarn-box');
    if (B.box > 0) { box.append(el('span', 'gbarn-coins', this.t('barn_box', { c: B.box.toLocaleString(g.locale()) }))); const t = el('button', 'gbtn gsmallbtn', this.t('barn_take')); t.type = 'button'; t.dataset.barn = 'take'; t.addEventListener('click', () => h.take && h.take()); box.append(t); }
    else box.append(el('span', 'gnote', this.t('barn_box_none')));
    top.append(box); b.append(top);
    const tiles = el('div', 'gtg-hens gbarn-pens');
    P.forEach((x, i) => {
      const bd = x && g.bird(x.b);
      if (bd) { const t = el('button', 'gtg-hen gbarn-pen'); t.type = 'button'; t.dataset.pen = i; t.dataset.shown = bd.id; const info = el('span', 'gtg-i'), st = el('span', 'gtg-sk', '★ ' + g.stars(bd)); info.append(el('span', 'gtg-n', bd.name), st); t.append(this.henPic(bd.breed), info); t.setAttribute('aria-label', bd.name); t.addEventListener('click', () => h.bird && h.bird(bd.id)); tiles.append(t); return; }      // (her stars as a number: five don't fit a tile)
      const free = el(open ? 'button' : 'div', 'gtg-hen gbarn-pen gbarn-free' + (open ? '' : ' gtg-off')); free.dataset.pen = i;
      free.append(el('span', 'gbarn-plus', open ? '+' : '🌙'), el('span', 'gtg-i gtg-n', this.t('barn_empty')));
      if (open) { free.type = 'button'; free.setAttribute('aria-label', this.t('barn_empty_l')); free.addEventListener('click', () => h.pick && h.pick(i)); }
      tiles.append(free);
    });
    const nx = g.barnPenNext();
    if (nx) { const c = nx.price.toLocaleString(g.locale()), can = g.data.coins >= nx.price, t = el(can ? 'button' : 'div', 'gtg-hen gbarn-pen gbarn-add' + (can ? '' : ' gtg-off')); t.dataset.barn = 'addpen'; t.append(el('span', 'gbarn-plus', '🎀'), el('span', 'gtg-i gtg-n', can ? this.t('barn_add', { c }) : this.t('barn_add_broke', { c }))); if (can) { t.type = 'button'; t.setAttribute('aria-label', this.t('barn_add_l', { c })); t.addEventListener('click', () => h.addPen && h.addPen()); } tiles.append(t); }
    b.append(tiles);
  }
  // who goes into pen i today: the farm's chickens as tiles, those who can go first (the most stars first); one who can't: why
  // (h: { show(id, pen), back() })
  barnPickSheet(pen, h = {}) {
    const g = this.g, b = this.open('barnpick', '🎀 ' + this.t('barn_pick_t')); this.bird = null; this.backTo(h.back);
    const list = g.data.birds.filter(x => !g.kindOf(x.breed) && !g.barnIn(x.id)).map(x => ({ x, why: g.barnCan(x.id) })).sort((u, v) => (!u.why - !v.why) * -1 || g.stars(v.x) - g.stars(u.x));
    if (!list.some(o => !o.why)) b.append(el('p', 'gnote', this.t('barn_pick_none')));
    const tiles = el('div', 'gtg-hens');
    for (const { x, why } of list) {
      const t = el(why ? 'div' : 'button', 'gtg-hen' + (why ? ' gtg-off' : '')), info = el('span', 'gtg-i'), st = el('span', 'gtg-sk', '★ ' + g.stars(x)); t.dataset.pick = x.id;
      info.append(el('span', 'gtg-n', x.name), why ? el('span', 'gtg-why', this.t('barn_why_busy', { name: x.name })) : st);
      t.append(this.henPic(x.breed), info);
      if (!why) { t.type = 'button'; t.setAttribute('aria-label', this.t('barn_go_l', { name: x.name })); t.addEventListener('click', () => h.show && h.show(x.id, pen)); }
      tiles.append(t);
    }
    b.append(tiles);
  }
  // which run (30 Nov 2026, Audrey's new runs, "Opened by her ⚡, pay more"): the four as picture tiles, how hard and how long; one
  // her fitness doesn't open yet: the ⚡ it needs; her best medal on each (h: { go(kind) })
  runPickSheet(bd, h = {}, group = null) {
    // (30 Nov 2026, 22:41, Audrey: "the race and the obstacle thing needs to be 2 different entries and after that we need sub entries"):
    // first two: the arcade run and the obstacle course; the obstacle course opens its four runs; each step a back button (h.back: the
    // hen picker)
    const g = this.g, b = this.open('runpick', '🏁 ' + this.t('rn_pick_t', { name: bd.name }));
    this.bird = null;
    this.backTo(h.back);
    const tile = (k, pk, name, tagK, tagT, sub, meta, open, click) => {
      const t = el(open ? 'button' : 'div', 'grun' + (open ? '' : ' grun-off')); t.dataset.run = k;
      const pic = el('img', 'grun-pic'); pic.alt = ''; pic.decoding = 'async'; pic.src = 'runs/' + pk + '.webp' + (this.o.bust || '');
      const info = el('span', 'grun-i'); info.append(el('span', 'grun-n', name), el('span', 'grun-s', sub), el('span', 'grun-m', meta));
      const pw = el('span', 'grun-pw'); pw.append(pic); if (tagT) pw.append(el('span', 'grun-lv grun-' + tagK, tagT));
      t.append(pw, info);
      if (open) { t.type = 'button'; t.setAttribute('aria-label', name); t.addEventListener('click', click); }
      return t;
    };
    // (3 Dec 2026, "Yes, as drawn": the Dash and the Obstacle course, each her level in it and whether today's first run is done)
    // (7 Dec 2026: each its energy a run; not enough left for a whole one: said, she'd run out on the way; none left: resting till tomorrow)
    // (18 Dec 2026, Audrey: "I need to know the % left for the chicken"): her energy left beside the title, as on a run's result
    const e = g.energy(bd);
    { const c = el('span', 'gsk-chip gsk-en ' + (e >= 50 ? 'ok' : e >= 25 ? 'mid' : 'low')), bar = el('span', 'gsk-bar'), i = el('i'); i.style.setProperty('--w', Math.max(3, e) + '%'); bar.append(i);
      c.append(el('span', 'gsk-l', '🔋 ' + this.t('rn_left', { e })), bar); if (e < FETE.skill.tired) { const z = el('span', 'gsk-tired', '😴'); z.title = this.t('en_low'); c.append(z); }
      c.setAttribute('aria-label', this.t('rn_left_l', { name: bd.name, e })); c.setAttribute('role', 'img'); this.pill.append(c); this.pill.hidden = false; }
    const tiles = el('div', 'grun-tiles grun-two'), meta = k => e <= 0 ? this.t('rn_worn_s') : e < g.runCost(bd, k) ? this.t('rn_low') : this.t('rn_cost', { c: g.runCost(bd, k) });
    tiles.append(tile('arcade', 'arcade', this.t('rn_arcade'), 'easy', '🏃 ' + this.t('ar_lv', { n: g.skillLv(bd, 'd') }), this.t('ar_lvs', { n: g.skillLv(bd, 'd') }), meta('d'), e > 0, () => h.go && h.go('arcade')));
    tiles.append(tile('course', 'hurdles', this.t('sg_course'), 'easy', '🚧 ' + this.t('ar_lv', { n: g.skillLv(bd, 'c') }), this.t('ar_lvs', { n: g.skillLv(bd, 'c') }), meta('c'), e > 0, () => h.go && h.go('course')));
    tiles.querySelectorAll('.grun').forEach((t, i) => { const k = i ? 'c' : 'd'; if (e > 0 && e < g.runCost(bd, k)) t.classList.add('grun-low'); });
    b.append(tiles);
  }
  // her form (game.js FORM): "Form 78" and its five parts as little bars (♥ ⚡ 🌾 🥕 🛡️; a part not open yet left out, a low one
  // orange); tip: the line to raise her lowest one
  formEl(b, tip = false) {
    const g = this.g, P = g.formParts(b), w = el('div', 'gform'), row = el('div', 'gform-row'), bars = el('span', 'gform-bars');
    const IC = { love: '♥', train: '⚡', food: '🌾', treat: '🥕', safe: '🛡️' };
    for (const k of FORM.parts) { if (P[k] === null) continue; const f = el('span', 'gform-b'), i = el('i', P[k] < 50 ? 'low' : ''); i.style.setProperty('--w', Math.max(4, P[k]) + '%'); f.append(IC[k], i); bars.append(f); }
    row.append(el('span', 'gform-n', this.t('fm_title', { n: g.form(b) })), bars); w.append(row);
    if (tip) { const low = FORM.parts.filter(k => P[k] !== null && P[k] < 100).sort((x, y) => P[x] - P[y])[0]; if (low) w.append(el('p', 'gnote gform-tip', this.t('fm_' + low))); }
    return w;
  }
  // her two levels and her energy (3 Dec 2026, as drawn): 🏃 the Dash and 🚧 the Obstacle course, each its level and a bar to the next
  // (✓: today's counted), 🔋 her energy (orange when she's tired)
  skillEl(b) {
    const g = this.g, w = el('div', 'gsk');
    const row = (ic, name, val, frac, tag, low) => { const r = el('div', 'gsk-row' + (low ? ' gsk-low' : '')), bar = el('span', 'gsk-bar'), i = el('i'); i.style.setProperty('--w', Math.max(3, Math.round(frac * 100)) + '%'); bar.append(i); r.append(el('span', 'gsk-i', ic), el('span', 'gsk-n', name), el('span', 'gsk-v', val), bar, el('span', 'gsk-t', tag)); return r; };
    for (const [k, ic, nk] of [['d', '🏃', 'rn_arcade'], ['c', '🚧', 'sg_course']]) w.append(row(ic, this.t(nk), this.t('ar_lv', { n: g.skillLv(b, k) }), g.skillTo(b, k), '', false));
    const e = g.energy(b); w.append(row('🔋', this.t('en_t'), e + '%', e / 100, '', e < FETE.skill.tired));
    return w;
  }
  // (7 Dec 2026) her level in a run and her way to the next ("🏃 Level 3 · 24 to level 4"); not enough energy for a whole run: the warning
  skillLine(bd, k) {
    const g = this.g, L = g.skillLv(bd, k), e = g.energy(bd);
    const s = (k === 'd' ? '🏃 ' : '🚧 ') + this.t('ar_lv', { n: L }) + ' · ' + (L >= FETE.skill.max ? this.t('sk_top') : this.t('sk_next', { n: g.skillLeft(bd, k), m: L + 1 }));
    return e > 0 && e < g.runCost(bd, k) ? s + ' · ' + this.t('rn_low') : s;
  }
  // the obstacle course's ten levels (3 Dec 2026, "Yes, as drawn"): as the arcade's, each its run, her best out of 100; up to her
  // Course level open, the others a padlock and the level she needs (h: { go(n), back })
  courseLevelSheet(bd, h = {}) {
    const g = this.g, b = this.open('crslv', '🚧 ' + this.t('ar_pick_t', { name: bd.name })), open = g.skillLv(bd, 'c');
    this.bird = null;
    this.backTo(h.back);
    b.append(el('p', 'gnote gfete-sub', this.skillLine(bd, 'c')));      // (her way to her next level; not enough energy for a whole run: said)
    const tiles = el('div', 'garc-tiles');
    for (let n = 1; n <= 10; n++) {
      const ok = n <= open, rate = g.courseBest(bd, n), run = FETE.course[n - 1].run, t = el(ok ? 'button' : 'div', 'garc' + (ok ? '' : ' garc-off')); t.dataset.level = n;
      t.append(el('span', 'garc-n', String(n)), el('span', 'garc-st', ok ? (rate ? String(rate) : '—') : '🔒'), el('span', 'garc-b', ok ? this.t('rn_' + run) : this.t('sk_needs', { n })));
      if (ok) { t.type = 'button'; t.setAttribute('aria-label', this.t('ar_lv', { n }) + ' · ' + this.t('rn_' + run) + (rate ? ' · ' + rate + ' / 100' : '')); t.addEventListener('click', () => h.go && h.go(n)); }
      tiles.append(t);
    }
    b.append(tiles);
  }
  // the arcade run's ten levels (30 Nov 2026, Audrey's "10 levels, a target each"): each a tile, its number, its stars and her best (or
  // its target); those not open yet: a padlock and the target on the one before (h: { go(n) }). Since 30 Nov, 21:52: out of 100, her ⚡ needed
  arcLevelSheet(bd, h = {}) {
    const g = this.g, b = this.open('arclv', '🕹️ ' + this.t('ar_pick_t', { name: bd.name })), open = g.arcOpen(bd);
    this.bird = null;
    this.backTo(h.back);
    b.append(el('p', 'gnote gfete-sub', this.skillLine(bd, 'd') + ' · ' + this.t('ar_note')));      // (her way to her next level; out of 100: 3 Dec 2026)
    const tiles = el('div', 'garc-tiles');
    for (let n = 1; n <= 10; n++) {      // (each: her best out of 100; locked: her Dash level it needs, 3 Dec 2026)
      const ok = n <= open, rate = g.arcRated(n, bd), t = el(ok ? 'button' : 'div', 'garc' + (ok ? '' : ' garc-off')); t.dataset.level = n;
      const sub = ok ? (rate ? this.t('ar_bestw') : '') : this.t('sk_needs', { n });
      t.append(el('span', 'garc-n', String(n)), el('span', 'garc-st', ok ? (rate ? String(rate) : '—') : '🔒'), el('span', 'garc-b', sub));
      const R = g.arcRec(n); if (R.rate) t.append(el('span', 'garc-rec', '🏆 ' + R.rate + (R.name ? ' · ' + R.name : '')));      // (the farm's best on it, and whose: 1 Dec 2026)
      if (ok) { t.type = 'button'; t.setAttribute('aria-label', this.t('ar_lv', { n }) + ' · ' + (rate ? rate + ' / 100' : sub)); t.addEventListener('click', () => h.go && h.go(n)); }
      tiles.append(t);
    }
    b.append(tiles);
  }
  // before her first race (29 Nov 2026, Audrey: "Before the first one the player plays, add a popup to explain"): what
  // happens and what to do, three lines with their pictures; Let's race! (h.go)
  raceHelpCard(h = {}) {
    const b = this.open('racehelp', '🏁 ' + this.t('fd_help_t'), true);
    this.bird = null;
    for (const [e, k] of [['🐔', 'fd_help_1'], ['👆', 'fd_help_2'], ['🏆', 'fd_help_3']]) { const r = el('div', 'gfd-help'); r.append(el('span', 'gfd-help-e', e), el('p', 'gtext', this.t(k))); b.append(r); }
    const go = el('button', 'gbtn', this.t('fd_help_go')); go.type = 'button'; go.dataset.racego = '1'; go.addEventListener('click', () => h.go && h.go()); b.append(go);
  }
  // the training ground's How it works (before her first session) and a session's result (her clean jumps, her fitness
  // before and after as bolts, the XP)
  trainHelpCard(h = {}) {
    const run = h.run && h.run !== 'hurdles' ? h.run : null, b = this.open('trainhelp', '🏁 ' + (run ? this.t('rn_' + run) : this.t('tr_help_t')), true);
    this.bird = null;
    const L = run === 'arcade' ? [['👆', 'ar_help_1'], ['✊', 'ar_help_2'], ['👇', 'ar_help_4'], ['🔋', 'ar_help_3']] : run ? [['🐔', 'rn_' + run + '_1'], [{ slalom: '👆', stones: '💦', agility: '✋' }[run], 'rn_' + run + '_2'], ['🥇', 'rn_help_3']] : [['🐔', 'tr_help_1'], ['🟢', 'tr_help_2'], ['⚡', 'tr_help_3']];      // (each new run its own: 30 Nov 2026)
    for (const [e, k] of L) { const r = el('div', 'gfd-help'); r.append(el('span', 'gfd-help-e', e), el('p', 'gtext', this.t(k))); b.append(r); }
    const go = el('button', 'gbtn', this.t('tr_help_go')); go.type = 'button'; go.dataset.traingo = '1'; go.addEventListener('click', () => h.go && h.go()); b.append(go);
  }
  trainResult(r = {}) {
    const b = this.open('trainres', (r.run === 'arcade' ? '🏁 ' + this.t('rn_arcade') + ' · ' + this.t('ar_lv', { n: (r.arc && r.arc.level) || r.level || 1 }) : '🚧 ' + this.t('sg_course')), true), S = r.sk;      // (the arcade: its level in the title, 3 Dec 2026)
    this.bird = null;
    if (r.run !== 'arcade') b.append(el('p', 'gtext gcenter gtrain-res', this.t(r.run && r.run !== 'hurdles' ? 'rn_res' : 'tr_res', { name: r.name || '', c: r.clean || 0, n: r.jumps || 0 })));      // (the arcade: her name with the level, her jumps under her score: 3 Dec 2026)
    if (r.run === 'arcade') {      // (the arcade run: its level, corn and eggs, her score out of 100, the next level opened (or how many more to pass), her best; practice: no ⚡)
      const A = r.arc || {};
      if (A.level) { const row = el('p', 'gcenter garc-row'), col = el('span', 'garc-col'), L = el('span', 'gnote garc-line'), R = el('span', 'garc-rate'); R.append(String(A.rate), el('small', '', ' / 100')); col.append(L); row.append(R, col);      // (what it opens, and the farm's best under it: beside her score, no taller)      // (out of 100 and what it opens, one line)
        L.textContent = A.opened ? '🔓 ' + this.t('ar_unlocked', { n: A.opened }) : A.rate < A.pass ? '🎯 ' + this.t(A.level === 10 ? 'ar_togo10' : 'ar_togo', { n: A.pass - A.rate, m: A.level + 1 }) : A.newBest ? '⭐ ' + this.t('ar_newbest') : this.t('ar_best', { n: A.best });
        if (A.rec) col.append(el('span', 'garc-recl', '🏆 ' + (A.newRec ? this.t('ar_newrec') : this.t('ar_rec', { n: A.rec }) + (A.recName ? ' · ' + A.recName : ''))));      // (the farm's best on this level: 1 Dec 2026)
        b.append(row); }
    } else if (S) {      // (the course: its level and run, her score out of 100, her best: 3 Dec 2026)
      b.append(el('p', 'gcenter gtrain-score', this.t('ar_lv', { n: S.level }) + ' · ' + this.t('rn_' + (r.run || 'hurdles'))));
      const row = el('p', 'gcenter garc-row'), col = el('span', 'garc-col'), R = el('span', 'garc-rate'); R.append(String(S.rate), el('small', '', ' / 100'));
      col.append(el('span', 'gnote garc-line', S.newBest ? '⭐ ' + this.t('ar_newbest') : this.t('ar_best', { n: S.best }))); row.append(R, col); b.append(row);
    }
    if (S) {      // (3 Dec 2026, as drawn: her medal and the XP; then her level (a bar to the next, +points; a new level said) and her energy after it)
      { const m = el('p', 'gcenter gtrain-medal'); if (S.medal) m.append(['', '🥉', '🥈', '🥇'][S.medal] + ' ' + this.t('rn_m' + S.medal));
        if (r.total) m.append(el('span', 'garc-parts', (S.medal ? ' · ' : '') + '🚧 ' + this.t('ar_pj') + ' ' + (r.clean || 0) + ' / ' + r.total));      // (what made her score: the things cleared; the corn and golden eggs gone, 26 Dec 2026)
        if (m.childNodes.length) b.append(m); }
      // (26 Dec 2026, Audrey: "each race should make players win some xp to progress level at game level": what the run won the farm,
      // its bar growing as hers does)
      let farm = null; if (S.farm) { const F = S.farm, F0 = S.farm0 || F, c = el('span', 'gsk-chip gsk-run gsk-farm'), bar = el('span', 'gsk-bar'), i = el('i'), pts = el('span', 'gsk-g', '+' + S.xp + ' XP'), w1 = Math.max(3, Math.round(F.to * 100)), w0 = F.lv > F0.lv ? 0 : Math.min(w1, Math.max(3, Math.round(F0.to * 100)));
        i.style.setProperty('--w', w1 + '%'); bar.append(i);
        if (S.xp > 0 && w1 > w0) { i.style.setProperty('--w', w0 + '%'); const more = el('i', 'gsk-more'); more.style.setProperty('--w0', w0 + '%'); more.style.setProperty('--w', (w1 - w0) + '%'); bar.append(more); c.classList.add('gsk-grow'); }
        c.append(el('span', 'gsk-l', '🏡 ' + this.t('sk_farm', { n: F.lv })), bar, pts); farm = c; }
      const up = S.lv > S.lv0, row = el('div', 'gtrain-sk'), a = el('span', 'gsk-chip' + (up ? ' up gsk-lvup' : ''));
      // (7 Dec 2026, Audrey: "The progression needs to be clear": every run's points, "Level 3 → 4!" when she goes up, a bar and how
      // far to the next; her love's bonus; run out of energy on the way: said, with what it cost)
      // (9 Dec 2026, Audrey: "When a chicken goes a level up create a little animation for that": her bar fills to the end, a
      // burst of stars round it, the new level pops in ("Level 5 → 6!"), the bar starts again from nothing to where she is now;
      // a chime. CSS only (index.html .gsk-lvup), so it plays the same on every phone, and still with less motion asked for)
      { const bar = el('span', 'gsk-bar'), i = el('i'); i.style.setProperty('--w', Math.max(3, Math.round(S.to * 100)) + '%'); bar.append(i);
        const l = el('span', 'gsk-l', (S.k === 'd' ? '🏃 ' : '🚧 ') + (r.name ? r.name + ' · ' : ''));      // (whose level: the farm's is under it)
       
        if (up) { const [pre, post = ''] = this.t('sk_upto', { a: S.lv0, b: '\u0001' }).split('\u0001'), pop = el('span', 'gsk-pop', S.lv + post); l.append(pre, pop);
          i.style.setProperty('--w0', Math.max(3, Math.round((S.to0 || 0) * 100)) + '%');
          const burst = el('span', 'gsk-burst'); burst.setAttribute('aria-hidden', 'true');
          for (let k = 0; k < 10; k++) { const st = el('i');      /* (its star drawn by the CSS: nothing in her chip's words) */ st.style.setProperty('--a', (k * 36 + 8) + 'deg'); st.style.setProperty('--d', (k % 2 ? 44 : 62) + 'px'); burst.append(st); }
          pop.append(burst); if (r.chime) setTimeout(() => { if (this.isOpen && this.kind === 'trainres') r.chime(); }, 900); }
        else l.append(this.t('ar_lv', { n: S.lv }));
        // (23 Dec 2026, Audrey: "It would be good to see the progression bar going up at the end of a race": from where she was,
        // the points she's just won grow on in bright green as "+23" counts up, then turn the bar's own green)
        const pts = el('span', 'gsk-g', '+' + S.gain), w1 = Math.max(3, Math.round(S.to * 100)), w0 = Math.min(w1, Math.max(3, Math.round((S.to0 || 0) * 100)));
        a.classList.add('gsk-run');
        if (!up && S.gain > 0 && w1 > w0) {
          i.style.setProperty('--w', w0 + '%'); const more = el('i', 'gsk-more'); more.style.setProperty('--w0', w0 + '%'); more.style.setProperty('--w', (w1 - w0) + '%'); bar.append(more); a.classList.add('gsk-grow');
          if (!matchMedia('(prefers-reduced-motion: reduce)').matches) countUp(pts, S.gain, 500, 1300);
        }
        a.append(l, bar, pts);
        a.append(el('span', 'gsk-next', S.lv >= FETE.skill.max ? this.t('sk_top') : this.t('sk_next', { n: S.left, m: S.lv + 1 })));
        if (S.bonus > 0) a.append(el('span', 'gsk-love', this.t('sk_love', { n: S.bonus }))); }
      // (her energy, big and in its colour: 3 Dec 2026, Audrey: "the energy left for the chicken is a critical information it needs to be more dominant")
      const e = el('span', 'gsk-chip gsk-en ' + (S.e1 >= 50 ? 'ok' : S.e1 >= 25 ? 'mid' : 'low')), eb = el('span', 'gsk-bar'), ei = el('i'); ei.style.setProperty('--w', Math.max(3, S.e1) + '%'); eb.append(ei);
      e.append(el('span', 'gsk-l', '🔋 ' + S.e1 + '%'), eb); if (S.e1 < FETE.skill.tired) { const z = el('span', 'gsk-tired', '😴'); z.title = this.t('en_low'); e.append(z); }
      row.append(a); b.append(row); const two = el('div', 'gtrain-sk'); if (farm) two.append(farm); two.append(e); b.append(two);
      if (S.out) b.append(el('p', 'gnote gsk-out', this.t('sk_out')));
    }
    b.append(this.trainBtns(r));
  }
  // Back to the farm; after an arcade run, beside it the next level when it's open to her, else the same one again (2 Dec
  // 2026, Audrey: "I should have an option for next level"): r.again(n) (main.js arcadeAgain), r.againLv the level
  trainBtns(r) {
    const row = el('div', 'gtrain-btns'), ok = el('button', 'gbtn' + (r.again ? ' galt' : ''), this.t('fd_ok')); ok.type = 'button'; ok.dataset.trainok = '1'; ok.addEventListener('click', () => this.close()); row.append(ok);
    if (r.again && r.againLv) { const nx = r.againLv > ((r.arc && r.arc.level) || (r.sk && r.sk.level) || r.level || 1); const go = el('button', 'gbtn', (nx ? '▶ ' : '↻ ') + this.t('ar_lv', { n: r.againLv })); go.type = 'button'; go.dataset.arcnext = String(r.againLv); go.addEventListener('click', () => r.again(r.againLv)); row.append(go); }
    return row;
  }
  raceResult(r = {}) {
    const b = this.open('feterace', '🏁 ' + this.t('fd_race'), true), MEDAL = ['🥇', '🥈', '🥉', '🎀'];
    this.bird = null;
    b.append(el('div', 'gfd-medal', MEDAL[(r.place || 4) - 1]), el('p', 'gtext gcenter', this.t('fd_place_' + (r.place || 4), { name: r.name || '' })));
    if (r.coins) b.append(el('p', 'gnote gcenter', this.t('fd_paid', { c: r.coins.toLocaleString(this.g.locale()), xp: r.xp })));
    const ok = el('button', 'gbtn', this.t('fd_ok')); ok.type = 'button'; ok.dataset.raceok = '1'; ok.addEventListener('click', () => this.close()); b.append(ok);
  }
  // ---- Mrs Potts' basket (28 Nov 2026, Audrey's "Yes, as drawn"): the seven in a row, the ones taken faded, today's lit,
  // the seventh's golden egg shown ahead; Take (h.take: main.js); a day missed loses nothing
  basketCard(h = {}) {
    const g = this.g, b = this.open('basket', '🧺 ' + this.t('bk_title')), n = BASKET.gifts.length, cur = g.basketNext();
    this.bird = null;
    const E = { coins: '🪙', worms: '🪱', carrot: '🥕', straw: '🍓', grain: '🌾', gold: '🥚' }, row = el('div', 'gbk-days');
    b.append(el('p', 'gtext', this.t('bk_text')));
    for (let i = 0; i < n; i++) {
      const gi = g.basketGift(i), show = i <= cur || i === n - 1;
      const d = el('div', 'gbk-day' + (i < cur ? ' done' : i === cur ? ' today' : '') + (i === n - 1 ? ' big' : ''));
      d.append(el('span', 'gbk-d', this.t('bk_day', { n: i + 1 })), el('b', 'gbk-e', show ? E[gi.k] : '🧺'),
        el('span', 'gbk-n', !show ? '' : gi.k === 'gold' ? this.t('bk_t_gold') : (gi.k === 'coins' ? gi.c : gi.n).toLocaleString(g.locale())));
      row.append(d);
    }
    const now = g.basketGift(cur), go = el('button', 'gbtn', E[now.k] + ' ' + this.t('bk_take', { what: g.basketWords(now) }));
    go.type = 'button'; go.dataset.basket = 'take'; go.addEventListener('click', () => { if (h.take) h.take(); });
    b.append(row, go, el('p', 'gnote gcenter', this.t('bk_note')));
  }
  // ---- Christmas (9 Dec 2026, Audrey's "Winter surprises", as drawn): the stocking on the farmhouse porch: the 24 days in two
  // rows (opened ones ticked, today's lit, Christmas Eve's golden egg ahead), today's gift on its button (h.take: main.js); a day
  // missed loses nothing. Christmas morning's present: what's in it (the snowman to keep the first time, the coins, an egg more
  // from every hen), Open it (h.open), then what came out of it: the snowman to put down now (h.put) or Later
  adventCard(h = {}) {
    const g = this.g, n = ADVENT.days, cur = g.adventNext(), b = this.open('advent', '🎄 ' + this.t('xa_title'));
    this.bird = null;
    const E = { coins: '🪙', worms: '🪱', carrot: '🥕', straw: '🍓', grain: '🌾', gold: '🥚', lettuce: '🥬', pump: '🎃' }, row = el('div', 'gxa-days');
    b.append(el('p', 'gtext gcenter', this.t('xa_text', { n: cur + 1 })));
    for (let i = 0; i < n; i++) row.append(el('span', 'gxa-day' + (i < cur ? ' done' : i === cur ? ' today' : '') + (i === n - 1 ? ' big' : ''), i < cur ? '✓' : i === n - 1 ? '🥚' : String(i + 1)));
    const now = g.adventGift(cur), go = el('button', 'gbtn', (E[now.k] || '🎁') + ' ' + this.t('xa_take', { what: g.basketWords(now) }));
    go.type = 'button'; go.dataset.advent = 'take'; go.addEventListener('click', () => { if (h.take) h.take(); });
    b.append(row, go, el('p', 'gnote gcenter', this.t('xa_note')));
  }
  xmasCard(h = {}, r = null) {
    const g = this.g, b = this.open('xmas', '🎁 ' + this.t('xm_title')), fmt = n => n.toLocaleString(g.locale());
    this.bird = null;
    const tile = (pic, e, words) => { const t = el('div', 'gxm-tile'); if (pic) { const im = el('img', 'gxm-pic'); im.alt = ''; im.decoding = 'async'; im.src = pic + (this.o.bust || ''); t.append(im); } else t.append(el('b', 'gxm-e', e)); t.append(el('span', 'gxm-l', words)); return t; };
    if (!r) {
      const row = el('div', 'gxm-row');
      if (!g.keepWon('snowman')) row.append(tile('decor/snowman.webp', '', this.t('xm_snowman')));
      row.append(tile(null, '🪙', '+' + fmt(XMAS.coins)), tile(null, '🥚', this.t('xm_eggs')));
      const go = el('button', 'gbtn', '🎁 ' + this.t('xm_open')); go.type = 'button'; go.dataset.xmas = 'open'; go.addEventListener('click', () => { if (h.open) h.open(); });
      b.append(el('p', 'gtext gcenter', this.t('xm_text')), row, go);
      return;
    }
    b.append(el('p', 'gtext gcenter', this.t('xm_got', { c: fmt(r.coins) })));
    if (r.snowman && !g.decorOwned('snowman')) {
      b.append(el('div', 'gxm-row', '')); b.lastChild.append(tile('decor/snowman.webp', '', this.t('dec_snowman')));
      const put = el('button', 'gbtn', '⛄ ' + this.t('xm_put')); put.type = 'button'; put.dataset.xmas = 'put'; put.addEventListener('click', () => { if (h.put) h.put(); });
      const later = el('button', 'gbtn galt', this.t('xm_later')); later.type = 'button'; later.dataset.xmas = 'later'; later.addEventListener('click', () => { this.close(); if (h.later) h.later(); });
      const btns = el('div', 'grow gxm-btns'); btns.append(put, later); b.append(btns);
    } else { const ok = el('button', 'gbtn', this.t('congrats_ok')); ok.type = 'button'; ok.dataset.xmas = 'ok'; ok.addEventListener('click', () => this.close()); b.append(ok); }
  }
  // ---- village orders (7 Nov 2026): each villager's basket, what's in it and what's still wanted, what it pays (and a
  // surprise, if it hides one); a ready one delivered (h.deliver(id): main.js, the farmer takes it to the stall), or one
  // turned down (h.decline(id)); none: when the next comes
  ordersSheet(h = {}) {
    const g = this.g, b = this.open('orders', this.t('ord_title')), fmt = n => n.toLocaleString(g.locale());
    this.bird = null;
    const list = g.orders(), icon = { eggs: '🥚', fish: '🐟', honey: '🍯', grain: '🌾', apple: '🍎', ...Object.fromEntries(CROP_IDS.map(k => [k, CROPS[k].e])) }, store = k => k !== 'fish' && k !== 'apple';      // (the grain and the vegetables come from their store when it goes; an apple egg is set aside as it's tapped)
    if (((g.data.orders || {}).done || 0) < 3) b.append(el('p', 'gnote', this.t('ord_sub')));      // (how it goes: the first few times)
    for (const o of list) {
      const ready = g.orderReady(o), P = g.orderPayOf(o); let c = el('div', 'gcard gorder' + (ready ? ' gorder-ready' : '')); const hd = el('div', 'gcard-h');
      c.dataset.order = o.id;
      hd.append(el('span', 'gemoji', g.villagerEmoji(o.who)), el('span', 'gcard-t', g.villagerName(o.who) + ' · ' + this.t('vil_' + o.who + '_r')));
      // (29 Dec 2026: who and what on the left, what it pays and the buttons on the right: "Deliver" was under the fold on a phone)
      const card = c, side = el('div', 'gorder-s'); { const m = el('div', 'gorder-m'); m.append(hd, el('p', 'gnote gorder-l', this.t('ord_q', { l: this.t('vil_' + o.who + '_l') }))); c.append(m, side); c = m; }
      if (Object.keys(o.items).length >= 3) { const mx = el('p', 'gtext gfound gorder-mix', '🧺 ' + this.t('ord_mix')); c.append(mx); card.dataset.mix = '1'; }      // (a mixed basket, 15 Nov 2026)      // (in the language's own quotation marks)
      for (const k of ORDER_ITEMS) {
        if (!o.items[k]) continue;
        const n = o.items[k], have = k === 'fish' ? Math.min(n, (o.got.fish || 0) + g.fishBox().length) : store(k) ? Math.min(n, (o.got[k] || 0) + g.storeOf(k)) : Math.min(n, o.got[k] || 0);
        const row = el('div', 'gorder-i'), bar = el('div', 'gbar-xp'), fill = el('div', 'gbar-fill'); fill.style.width = Math.round(100 * have / n) + '%'; bar.append(fill);
        row.append(el('span', 'gtext', icon[k] + ' ' + this.t('ord_' + k) + ' ' + fmt(have) + ' / ' + fmt(n) + (have >= n ? ' ✓' : '')), bar);
        c.append(row);
        if (k === 'apple' && have < n) c.append(el('p', 'gnote gorder-how', this.t('ord_apple_how')));      // (where one comes from)
      }
      side.append(el('p', 'gorder-pay', '🪙 ' + this.t('ord_pay', { c: fmt(P.coins), x: P.xp }))); if (P.surprise) side.append(el('p', 'gnote', this.t('ord_surprise')));
      const btns = el('div', 'gorder-b');
      if (ready) { const go = el('button', 'gbtn gsmallbtn', '🧺 ' + this.t('ord_deliver')); go.type = 'button'; go.dataset.ord = 'deliver'; go.addEventListener('click', () => { if (!go.disabled && h.deliver) h.deliver(o.id); }); btns.append(go); }
      const no = el('button', 'gbtn galt gsmallbtn gorder-no', this.t('ord_decline')); no.type = 'button'; no.dataset.ord = 'decline'; no.addEventListener('click', () => h.decline && h.decline(o.id)); btns.append(no);
      side.append(btns); b.append(card);
    }
    if (!list.length) b.append(el('p', 'gtext', this.t('ord_none')));
    const next = g.orderNextIn(); if (next > 0 && list.length < g.ordersMost()) b.append(el('p', 'gnote gcenter', this.t('ord_next', { t: this.dur(next) })));
  }
  // ---- a visitor at the farm stall (farm moments, 21 Nov 2026): who, what she'd like and how much of it you have, the pay
  // (double), how long she can wait; Give her it (only when you have it all; else how many more are needed: no button that
  // can't do anything), Not today
  visitCard(m, h = {}) {
    const g = this.g, fmt = n => n.toLocaleString(g.locale()), icon = { eggs: '🥚', fish: '🐟', honey: '🍯', grain: '🌾', apple: '🍎', ...Object.fromEntries(CROP_IDS.map(k => [k, CROPS[k].e])) }[m.item] || '🧺';
    const b = this.open('visit', g.villagerEmoji(m.who) + ' ' + g.villagerName(m.who) + ' · ' + this.t('vil_' + m.who + '_r'));
    this.bird = null;
    const have = g.storeOf(m.item), P = g.visitPay(m), c = el('div', 'gcard gvisit');
    c.append(el('p', 'gtext', this.t('vis_ask')));
    const row = el('div', 'gorder-i'), bar = el('div', 'gbar-xp'), fill = el('div', 'gbar-fill'); fill.style.width = Math.round(100 * Math.min(1, have / m.n)) + '%'; bar.append(fill);
    row.append(el('span', 'gtext gvisit-i', icon + ' ' + this.t('ord_' + m.item) + ' × ' + fmt(m.n) + ' · ' + this.t('vis_have', { n: fmt(have) })), bar);
    c.append(row, el('p', 'gnote', this.t('vis_pay', { c: fmt(P.coins), x: P.xp })), el('p', 'gnote gvisit-t', this.t('vis_wait', { t: this.dur(m.until - Date.now()) })));
    b.append(c);
    if (have < m.n) b.append(el('p', 'gtext gfound gvisit-need', this.t('vis_need', { n: fmt(m.n - have), i: icon })));
    const btns = el('div', 'gvisit-b');
    if (have >= m.n) { const go = el('button', 'gbtn gsmallbtn', '🧺 ' + this.t('vis_give', { n: fmt(m.n), i: icon })); go.type = 'button'; go.dataset.visit = 'give'; go.addEventListener('click', () => h.give && h.give()); btns.append(go); }
    const no = el('button', 'gbtn galt gsmallbtn gorder-no', this.t('vis_no')); no.type = 'button'; no.dataset.visit = 'no'; no.addEventListener('click', () => h.no && h.no()); btns.append(no);
    b.append(btns);
  }
  // ---- show day: the results are in; watch the judging (onWatch: the scene) or just the results (onSkip)
  showDayCard(show, onWatch, onSkip, o = {}) {
    const body = this.open('showday', o.title || '🎀 ' + this.t('showday_title'));
    this.bird = null;
    body.append(el('p', 'gtext', o.body || this.t('showday_body', { show })));
    const go = el('button', 'gbtn', this.t('showday_watch')); go.type = 'button';
    go.addEventListener('click', () => { this.close(); onWatch(); });
    const no = el('button', 'gbtn galt', this.t('showday_results')); no.type = 'button';
    no.addEventListener('click', () => { this.close(); onSkip(); });
    body.append(go, no);
  }
  // a Skip button over the farm (the show day)
  skipBtn(on, onSkip) {
    if (!this.skip) { this.skip = el('button', 'gskip'); this.skip.type = 'button'; this.skip.hidden = true; document.body.append(this.skip); this.skip.addEventListener('click', () => this.onSkip && this.onSkip()); }
    this.skip.textContent = this.t('skip') + ' ⏭'; this.skip.hidden = !on; this.onSkip = on ? onSkip : null;
  }
  // ---- the show results (after the show day): each bird's place, her rosette, the prizes; seen once closed
  showResults(list) {
    const g = this.g, body = this.open('showres', '🏆 ' + this.t('results_title'));
    this.bird = null;
    let coins = 0, xp = 0;
    for (const r of list) {
      const b = g.bird(r.bird), f = b && b.sex === 'h', name = b ? b.name : '', c = el('div', 'gcard gresult'), hd = el('div', 'gcard-h');
      const ic = el('span', 'gros-i gros-big'); ic.innerHTML = rosette(r.place <= 3 ? r.place : 9, r.place === 1 && r.id[0] !== 'v');
      hd.append(ic, el('span', 'gtext', r.place <= 3 ? this.t('res_place', { name, place: g.place(r.place, true), show: g.showName(r.id) }) : this.t('res_none', { name, show: g.showName(r.id), place: g.place(r.place, f), of: r.of }, f)));
      c.append(hd);
      if (r.place === 1) this.wonShown = true;      // (a rosette: Apple's rating stars may follow once this card is closed, main.js)
      const won1 = r.place === 1 && r.id[0] !== 'v' && b && g.rosettesOf(b)[SHOW_TIERS.indexOf(r.id[0]) * 3] === 1;      // (her first win there: a champion now)
      if (won1) c.append(el('p', 'gtext gchamp', '🏆 ' + this.t('res_champ', { name }, f)));
      if (r.dress) c.append(el('p', 'gtext gchamp', '🎄 ' + this.t('res_dress', { name: g.dressName(r.dress) })));
      body.append(c); coins += r.coins; xp += r.xp;
    }
    body.append(el('p', 'gtotal', this.t('congrats_total', { c: coins, xp })));
    const ok = el('button', 'gbtn', this.t('congrats_ok')); ok.type = 'button'; ok.addEventListener('click', () => this.close());
    body.append(ok);
  }

  // ---- the shop (the coins at the top: "Decorate your farm", the 2D game's eight decorations): each with its picture, what
  // it brings, and Buy and place (h.buy: placed on the farm, paid for once put down), or its level to come, or not enough
  // coins yet; one on the farm: Move (h.move). The duck house goes straight onto the pond
  shopSheet(h, tab = 'decor') {
    // (23 Nov 2026, Audrey: "I think seasons should go into decorations": the season's dresses on the Decorations shelf, after
    // the decorations; asked for the Seasons shelf: that shelf, at the dresses)
    const toDress = tab === 'seasons'; if (toDress) tab = 'decor';
    const g = this.g, body = this.open('shop', this.t('shop_title'));
    this.bird = null; body.scrollTop = 0; this.shopTab = tab;
    const fmt = n => n.toLocaleString(g.locale());
    // (23 Nov 2026, Audrey: "Everything is a bit bulky in this popup can you rethink it for better navigation. Also we need
    // to add the coops": the shelves down the left, always in sight, your coins at their top; the things beside them as
    // small tiles, two or three a row, their words when the picture is tapped; a shelf for your coops' next looks and the
    // season's buildings)
    const wrap = el('div', 'gshop-wrap'), rail = el('div', 'gshop-rail'), b = el('div', 'gshop-main');
    const pill = el('span', 'gshop-c'); pill.append(el('span', 'gcoin gcoin-s'), document.createTextNode(fmt(g.data.coins))); rail.append(pill);
    if (h.outfits) {
      const tabs = el('div', 'gchips gshop-tabs');
      for (const [k, label, icon] of [...(IAP_DEMO || this.payOn() || this.adsOn() ? [['coins', '', '🪙']] : []), ['hens', 'shop_hens', '🐔'], ...(h.coops ? [['coops', 'shop_coops', themeInSeason('winter') ? '❄️' : '🏠']] : []), ['decor', 'shop_decor', '🌷'], ['animals', 'shop_animals', '🐾'], ['outfits', 'shop_outfits', '👒']]) {
        const c = el('button', 'gchip' + (tab === k ? ' on' : ''), icon + ' ' + (k === 'coins' ? this.dt('tab') : this.t(label))); c.type = 'button'; c.dataset.tab = k;
        if (k === 'coins') c.replaceChildren(el('span', 'gcoin gcoin-s'), document.createTextNode(' ' + this.dt('tab')));      // (the game's own gold coin, not the phone's silver one)
        c.addEventListener('click', () => { if (this.shopTab !== k) this.shopSheet(h, k); });
        tabs.append(c);
      }
      rail.append(tabs);
    }
    wrap.append(rail, b); body.append(wrap);
    // (a tile's words: shown when its picture is tapped, one at a time)
    b.addEventListener('click', e => { const pic = e.target.closest('.gpage > .gpic'); if (!pic || pic.closest('.gviewable')) return; const card = pic.parentNode, was = card.classList.contains('gsay'); for (const x of b.querySelectorAll('.gsay')) x.classList.remove('gsay'); card.classList.toggle('gsay', !was); });
    if (tab === 'coins' && (IAP_DEMO || this.payOn() || this.adsOn())) { this.coinCards(b); return; }
    if (tab === 'hens') { this.hensShelf(b, h); return; }
    if (tab === 'coops' && h.coops) { this.coopTiles(b, h); return; }
    if (tab === 'outfits') { this.outfitCards(b, h, fmt); return; }
    if (tab === 'animals') { this.animalCards(b, h, fmt); return; }
    for (const id of Object.keys(DECOR)) {
      if (DECOR[id].keep) { this.keepCard(b, h, id); continue; }      // (the Sunday fête's keepsakes: not sold)
      const D = DECOR[id], own = g.decorOwned(id), lock = g.level < D.level, broke = !own && !lock && g.data.coins < D.price;
      const card = el('div', 'gcard gpage gdec' + (lock ? ' glock' : '') + (own ? ' gdec-own' : '')); card.dataset.decor = id;      // (23 Nov 2026, Audrey: things to come not greyed, "it can make people excited to progress": in colour, with their level)
      const pic = this.picOf('decor/' + id + '.webp' + (this.o.bust || ''), false);
      const info = el('div', 'gpage-i');
      info.append(el('span', 'gcard-t', g.decorName(id)), el('p', 'gnote gdec-l', this.t('decl_' + id)));
      if (own) info.append(el('p', 'gpage-s gfound', '✓ ' + this.t('dec_owned')));
      else if (lock) info.append(el('p', 'gpage-s glock-lv', '🔒 ' + this.t('dec_level', { n: D.level })));
      else {
        const pr = el('p', 'gpage-s gdec-p'); pr.append(el('span', 'gcoin gcoin-s'), document.createTextNode(fmt(D.price) + ' · ' + this.t('dec_xp', { xp: decorXp(id) }))); info.append(pr);
      }
      if (own && !D.pond) { const mv = el('button', 'gbtn galt gsmallbtn gpage-go', this.t('dec_move')); mv.type = 'button'; mv.addEventListener('click', () => h.move(id)); info.append(mv); }
      if (!own && !lock) {
        const go = this.coinFill(el('button', 'gbtn gsmallbtn gpage-go' + (broke ? ' gdec-broke' : '')), D.price); go.setAttribute('aria-label', this.t(D.pond ? 'dec_buy_pond' : 'dec_buy', { c: fmt(D.price) })); go.type = 'button'; go.disabled = broke;
        go.addEventListener('click', () => { if (!go.disabled) h.buy(id); });
        if (broke && IAP_DEMO) this.getCoins(go, h);
        info.append(go);
      }
      card.append(pic, info); b.append(card);
      this.viewable(card, h, { pv: ['decor', id], pic: 'decor/' + id + '.webp', name: g.decorName(id), words: this.t('decl_' + id), facts: own ? [] : ['⭐ ' + this.t('dec_xp', { xp: decorXp(id) })] });
    }
    this.dressCards(b, h, fmt);
    if (toDress) requestAnimationFrame(() => { const d = b.querySelector('.gdress-h'); if (d) b.scrollTop = Math.max(0, d.offsetTop - 4); });
  }
  // a keepsake from the Sunday fête on the Decorations shelf: won (put it down free, or on the farm: move it), or still to
  // win ("Win it at the Sunday fête", no button); its 3D view as any decoration's
  keepCard(b, h, id) {
    const g = this.g; if (DECOR[id].xmas ? !g.keepWon(id) : !g.feteOpen() && !g.keepWon(id)) return;      // (the snowman: only once he's come, 9 Dec 2026)
    const own = g.decorOwned(id), won = g.keepWon(id), card = el('div', 'gcard gpage gdec gdec-keep' + (own ? ' gdec-own' : '')); card.dataset.decor = id;      // (not 'gkeep': the Milestones' little keepsake squares, 29 Nov 2026: the card had been squashed small and grey)
    const pic = this.picOf('decor/' + id + '.webp' + (this.o.bust || ''), false), info = el('div', 'gpage-i');
    info.append(el('span', 'gcard-t', g.decorName(id)), el('p', 'gnote gdec-l', this.t('decl_' + id)), el('p', 'gpage-s' + (won ? ' gfound' : ' glock-lv'), won ? (DECOR[id].sweep ? this.t('sw_kept', { n: g.sweepStars() }) : this.t(DECOR[id].xmas ? 'xm_kept' : DECOR[id].free ? 'tg_free' : 'fete_kept')) : this.t(DECOR[id].sweep ? 'sw_win_it' : 'fete_win_it')));
    if (own) { const mv = el('button', 'gbtn galt gsmallbtn gpage-go', this.t('dec_move')); mv.type = 'button'; mv.addEventListener('click', () => h.move(id)); info.append(mv); }
    else if (won) { const go = el('button', 'gbtn gsmallbtn gpage-go', this.t('fete_put')); go.type = 'button'; go.dataset.feteput = id; go.addEventListener('click', () => h.buy(id)); info.append(go); }
    card.append(pic, info); b.append(card);
    this.viewable(card, h, { pv: ['decor', id], pic: 'decor/' + id + '.webp', name: g.decorName(id), words: this.t('decl_' + id), facts: [] });
  }
  // the shop's Coops shelf (23 Nov 2026, Audrey: "we need to add the coops", then, of it: "Only the seasonal coops should be in
  // there and when you click on it you should have a bigger picture ideally 3D/ 360 and some copy"): the season's collection,
  // a building for each breed's coop: hers to buy (its coins, and Apple's price in the app), hers already, for a breed still
  // to come (its level), or out of season (when it's back). A tile's picture: the building in 3D, its words, its buttons
  seasonDay(md) { const now = new Date(Date.now()); return new Date(now.getFullYear(), md[0] - 1, md[1]).toLocaleDateString(this.g.locale(), { day: 'numeric', month: 'long' }); }
  seasonCoops() {
    const g = this.g, out = [];
    for (const t of Object.keys(THEMES)) {
      const TH = THEMES[t], season = themeInSeason(t), coops = id => g.data.coops.filter(c => g.baseOf(c.breed) === id);
      const shelfLv = b => { const L = Object.keys(SHELF).filter(k => k === b || (k.startsWith(b + '_'))).map(k => SHELF[k].level); return L.length ? Math.min(...L) : 0; };      // (a breed from the collector's shelf: its level there, 21 Dec 2026)
      const list = TH.breeds.map(b => ({ t, b, key: t + '_' + b, price: TH.price, season, owned: g.themeOwned(t, b), coops: coops(b), level: BREED_LEVEL[b] || shelfLv(b) || 1, shelf: !BREED_LEVEL[b] && shelfLv(b) > 0 }));
      list.sort((x, y) => (y.coops.length > 0) - (x.coops.length > 0) || x.level - y.level);      // (her own breeds' first, then the rest as they come)
      out.push(...list);
    }
    return out;
  }
  coopTiles(b, h) {
    const g = this.g, PAY = this.payOn(), list = this.seasonCoops();
    if (!list.length) return;
    const T0 = THEMES[list[0].t];
    // (23 Nov 2026, Audrey: "the coops should have a special coops mention somehow and make it more obvious that's the seasonal
    // one": the collection's own banner, frosty, and its season on each building's picture)
    const ban = el('div', 'gcoops-ban'); ban.dataset.theme = list[0].t;
    // (27 Nov 2026, Audrey: "Winter collection message takes too much space on the screen. Shorten it we need to see
    // products": one slim line, the collection and its date; what a seasonal coop is stays on each building's own page)
    ban.append(el('div', 'gcoops-ban-t', this.t('coops_coll_' + list[0].t)), el('p', 'gcoops-ban-d', '⏳ ' + this.t(list[0].season ? 'coops_until' : 'coops_back', { d: this.seasonDay(list[0].season ? T0.to : T0.from) })));      // (⏳: a calendar's picture shows a date of its own, 17 July)
    // the whole collection for money, in its season, while more than one is left to have (4 Dec 2026, Audrey: "I am missing the option to buy all of them")
    const allP = PAY && PAY.all && list[0].season && g.themeLeft(list[0].t) > 1 ? PAY.all(list[0].t) : null;
    if (allP) { const ab = el('button', 'gbtn gsmallbtn gpay gcoops-all', this.t('pay_all_s', { p: allP, n: THEMES[list[0].t].breeds.length })); ab.type = 'button'; ab.dataset.themego = 'all'; ab.setAttribute('aria-label', this.t('pay_all', { p: allP, n: THEMES[list[0].t].breeds.length })); ab.addEventListener('click', () => PAY.buyAll(list[0].t)); ban.append(ab); }
    b.append(ban);
    for (const S of list) {
      const name = g.themeName(S.t, S.b), card = el('div', 'gcard gpage gdec gshopcoop' + (!S.coops.length || !S.season ? ' glock' : '') + (S.owned ? ' gdec-own' : '')), info = el('div', 'gpage-i');
      card.dataset.coop = S.key;
      const pic = this.picOf('themes/' + S.key + '.webp' + (this.o.bust || ''), false); pic.setAttribute('aria-label', name + ' · ' + this.t('prev_360')); pic.append(el('span', 'gcoop-ribbon', this.t('theme_' + S.t + '_l')));
      info.append(el('span', 'glabel', g.bookName(S.b)), el('span', 'gcard-t', name));
      this.coopState(info, h, S, PAY, true);
      card.append(pic, info); b.append(card);
      // (23 Nov 2026, Audrey: "add something to let the user know the 360 view is available": a "360° view" pill on its picture,
      // and the whole tile opens it, its buttons apart)
      if (h.preview) { card.classList.add('gviewable'); pic.classList.add('gprev-open'); const badge = el('span', 'gprev-badge'); badge.innerHTML = PREV_360_SVG; badge.append(document.createTextNode(this.t('prev_360'))); pic.append(badge);
        card.addEventListener('click', e => { if (!e.target.closest('button')) this.coopView(h, S, card); }); }
    }
  }
  // what a seasonal building's tile (or its own page) says or offers: yours (and Move in, none of its coops living there);
  // the breed to come; out of season; or its coins and Apple's price
  coopState(box, h, S, PAY, tile) {
    const g = this.g, name = g.themeName(S.t, S.b), target = S.coops.find(c => !c.theme) || S.coops[0];
    if (S.owned) {
      box.append(el('p', 'gpage-s gfound', '✓ ' + this.t('shop_yours')));
      if (target && !S.coops.some(c => c.theme === S.t)) { const go = el('button', 'gbtn galt gsmallbtn', this.t('theme_in')); go.type = 'button'; go.dataset.themego = 'on'; go.addEventListener('click', () => h.theme(target.id, S.t, false)); box.append(go); }
      return;
    }
    if (!S.coops.length) { box.append(el('p', 'gpage-s glock-lv', '🔒 ' + (g.level < S.level ? this.t('dec_level', { n: S.level }) : this.t(S.shelf ? 'coops_shelf' : 'coops_place')))); return; }      // (21 Dec 2026, the read of every card: a shelf breed not yours said "Place its coop first")
    if (!S.season) { box.append(el('p', 'gpage-s glock-lv', '⏳ ' + this.t('coops_back', { d: this.seasonDay(THEMES[S.t].from) }))); return; }
    const row = el('div', 'gtheme-b gbuy-row'), broke = g.data.coins < S.price, go = this.coinFill(el('button', 'gbtn gsmallbtn' + (broke ? ' galt' : '')), S.price);
    go.type = 'button'; go.disabled = broke; go.dataset.themego = 'buy'; go.setAttribute('aria-label', this.t(broke ? 'theme_broke' : 'theme_buy', { name, c: this.coinLabel(S.price) }));
    go.addEventListener('click', () => { if (!go.disabled) h.theme(target.id, S.t, true); }); row.append(go);
    const pr = PAY && PAY.price ? PAY.price('theme:' + S.key) : null;
    if (pr) { const pb = el('button', 'gbtn gsmallbtn gpay', pr); pb.type = 'button'; pb.dataset.themego = 'pay'; pb.setAttribute('aria-label', this.t('pay_buy', { p: pr })); pb.addEventListener('click', () => h.theme(target.id, S.t, 'pay')); row.append(pb); }
    box.append(row);
  }
  // a thing in the shop with its 3D page (23 Nov 2026, Audrey: "This 360 view works very well. Offer it for all items ... We
  // should have the same preview in big when you click for all items"): a "360° view" pill on its picture, and the tile (its
  // buttons apart) opens its page. d: pv [kind, id, t] for main.js shopPreview, pic, name, label, words, facts, acts (what
  // offers it: built there, or else the tile's own status and buttons moved onto the page)
  viewable(card, h, d) {
    if (!h || !h.preview) return;
    const pic = card.querySelector(':scope > .gpic, :scope > .gtheme-pic'); if (!pic) return;
    card.classList.add('gviewable'); pic.classList.add('gprev-open');
    const badge = el('span', 'gprev-badge'); badge.innerHTML = PREV_360_SVG; badge.append(document.createTextNode(this.t('prev_360'))); pic.append(badge);
    card.addEventListener('click', e => { const bt = e.target.closest('button'); if (bt && !bt.classList.contains('gtheme-pic')) return; e.stopPropagation(); this.itemView(h, d, card); });
  }
  coopView(h, S, card) {
    const g = this.g, facts = [this.t('prev_garden'), this.t('prev_keep')];
    if (S.season && !S.owned) facts.push('⏳ ' + this.t('coops_until', { d: this.seasonDay(THEMES[S.t].to) }));
    this.itemView(h, { pv: ['theme', S.b, S.t], pic: 'themes/' + S.key + '.webp', label: this.t('theme_' + S.t + '_l') + ' · ' + g.bookName(S.b), name: g.themeName(S.t, S.b), words: this.t('themel_' + S.key), facts,
      acts: box => this.coopState(box, h, S, this.payOn(), false) }, card);
  }
  // its own page in the shop: the thing in 3D to turn all the way round (main.js shopPreview; its picture until it's drawn,
  // or where it can't be), its name, its buttons, its words, what comes with it; back to its shelf where it was
  itemView(h, d, card) {
    const main = this.body.querySelector('.gshop-main'); if (!main) return;
    const tab = this.shopTab, y = main.scrollTop;
    this.dropPreview(); main.replaceChildren(); main.scrollTop = 0; this.body.scrollTop = 0; main.classList.add('gprev-on');
    const tabName = (this.body.querySelector('.gshop-tabs .gchip.on') || {}).textContent || '';
    const back = el('button', 'gshop-back', '‹ ' + tabName.replace(/^\W+/u, '').trim()); back.type = 'button';
    back.addEventListener('click', () => { this.shopSheet(h, tab); const m = this.body.querySelector('.gshop-main'); if (m) m.scrollTop = y; });
    const page = el('div', 'gprev'), stage = el('div', 'gprev-stage'), img = el('img'), info = el('div', 'gprev-i');
    img.alt = d.name; img.decoding = 'async'; if (d.pic) img.src = d.pic.includes('?') || !this.o.bust ? d.pic : d.pic + this.o.bust; stage.append(img);
    const tip = el('span', 'gprev-tip', '↻ ' + this.t('prev_turn')), hand = el('span', 'gprev-hand', '👆'); hand.setAttribute('aria-hidden', 'true'); stage.append(tip, hand);      // (a finger swiping over it until it's turned once: it can be turned)
    const acts = el('div', 'gprev-b');      // (its buttons right under its name: in sight on a phone on its side)
    if (typeof d.acts === 'function') d.acts(acts);
    else if (card) for (const n of [...card.querySelectorAll(':scope > .gpage-i > *, :scope > .gcoop-ts > *')]) if (!n.matches('.gcard-t, .glabel, .gdec-l, .gdec-p, .gtheme-n')) acts.append(n);      // (the tile's own: they keep their doings)
    if (d.label) info.append(el('span', 'glabel', d.label));
    info.append(el('h3', 'gprev-n', d.name), acts);
    if (d.words) info.append(el('p', 'gprev-l', d.words));
    if (d.facts && d.facts.length) { const f = el('ul', 'gprev-f'); for (const x of d.facts) f.append(el('li', null, x)); info.append(f); }
    page.append(stage, info); main.append(back, page);
    const pv = h.preview ? h.preview(...d.pv) : null;
    if (pv) {
      this.preview = pv; pv.el.classList.add('gprev-cv'); stage.append(pv.el);
      pv.start(() => { stage.classList.add('gprev-live'); }, () => { tip.classList.add('gone'); stage.classList.add('gprev-touched'); });
    } else { tip.hidden = true; hand.hidden = true; }
  }
  dropPreview() { const p = this.preview; this.preview = null; if (p) try { p.dispose(); } catch (e) { /* */ } const m = this.body && this.body.querySelector('.gprev-on'); if (m) m.classList.remove('gprev-on'); }
  // ---- the real-money preview (IAP_DEMO): its words, a price in the phone's money (the stores give the real one), a pile of
  // coins for a bag's picture, the Coins shelf, the iPhone's payment (shown as a stand-in), and the thank-you
  getCoins(go, h) { const gc = el('button', 'gbtn gsmallbtn giap-get', '🪙 ' + this.dt('get')); gc.type = 'button'; gc.addEventListener('click', () => this.shopSheet(h, 'coins')); queueMicrotask(() => go.after(gc)); }      // (beside its button, once that's on the card)
  dt(k, v = {}) { const T = DEMO_T[this.g.lang] || DEMO_T.en; return (T[k] || DEMO_T.en[k]).replace(/\{(\w+)\}/g, (m, x) => v[x] !== undefined ? v[x] : m); }
  money(p) { try { return new Intl.NumberFormat(this.g.locale(), { style: 'currency', currency: 'GBP' }).format(p); } catch (e) { return '£' + p; } }
  coinPile(n) {      // (15 Nov 2026: a last row that isn't full sits in the middle, and a big pile keeps inside its picture)
    const pic = el('div', 'gpic giap-pile');
    for (let i = 0; i < n; i++) { const c = el('span', 'gcoin giap-c'), row = Math.floor(Math.sqrt(2 * i + 0.25) - 0.5), k = i - row * (row + 1) / 2, inRow = Math.min(row + 1, n - row * (row + 1) / 2); c.style.left = (50 + (k - (inRow - 1) / 2) * (n > 8 ? 17 : 22)) + '%'; c.style.bottom = (18 + (n > 6 ? 6 : 10) * (Math.floor(Math.sqrt(2 * n) - 1) - row) + row * 2) + '%'; c.style.setProperty('--d', (i * 37 % 13) + 'deg'); pic.append(c); }
    return pic;
  }
  coinCards(b, again = false) {
    const fmt = n => n.toLocaleString(this.g.locale());
    if (!again) b.append(el('p', 'gnote', this.dt('note')));
    const PAY = this.o.pay || null;
    // free coins for a short video (24 Nov 2026, Audrey: "Ads before launch"): in the app, the real one (ads.js: Google's
    // video, chosen by the player, never forced; ADS.day a day); the preview's stand-in otherwise
    if (this.adsOn()) b.append(this.freeCard());
    else if (!PAY) { const card = el('div', 'gcard gpage gdec giap giap-ad'), info = el('div', 'gpage-i'), pic = el('div', 'gpic giap-adpic', '🎬');
      info.append(el('span', 'gcard-t', this.dt('ad_t')), el('p', 'gnote gdec-l', this.dt('ad_l', { n: AD_COINS })), el('p', 'gpage-s', adsLeft ? this.dt('ad_left', { n: adsLeft }) : this.dt('ad_none')));
      const go = el('button', 'gbtn gsmallbtn gpage-go giap-watch', this.dt('ad_btn')); go.type = 'button'; go.disabled = !adsLeft; if (!adsLeft) go.classList.add('galt');
      go.addEventListener('click', () => { if (adsLeft) this.adDemo(); });
      info.append(go); card.append(pic, info); b.append(card); }
    for (const B of COIN_BAGS) {
      if (!PAY && !IAP_DEMO) break;                        // (the app's free-coins videos without Apple's shop: no bags, never the preview's stand-in)
      if (PAY && !PAY.price('bag:' + B.id)) continue;      // (Apple hasn't given its price: not offered)
      const card = el('div', 'gcard gpage gdec giap'); card.dataset.bag = B.id;
      const info = el('div', 'gpage-i'), t = el('span', 'gcard-t', this.dt(B.id));
      info.append(t);
      if (B.tag && !PAY) info.append(el('span', 'gbadge giap-tag giap-' + B.tag, this.dt(B.tag)));
      const amt = el('p', 'gpage-s gdec-p'); amt.append(el('span', 'gcoin gcoin-s'), document.createTextNode(this.dt('coins', { n: fmt(B.coins) }))); info.append(amt);
      const go = el('button', 'gbtn gsmallbtn gpage-go gpay giap-buy', PAY ? PAY.price('bag:' + B.id) : this.money(B.price)); go.type = 'button';
      go.addEventListener('click', () => this.payFor('bag:' + B.id, { what: this.dt(B.id), price: B.price, done: () => this.thanksDemo(this.dt('thanks_coins', { n: fmt(B.coins) })) }));
      info.append(go); const pic = el('div', 'gpic giap-bag'); pic.innerHTML = BAG_ART[B.id] || ''; card.append(BAG_ART[B.id] ? pic : this.coinPile(B.pile), info); b.append(card);
    }
    // (18 Nov 2026, Audrey, the shelf empty in TestFlight: "I thought the game was ready for me to test buying things ?": Apple
    // has given no prices: said, with a way to ask again, in place of an empty shelf)
    if (PAY && !b.querySelector('.giap:not(.gfree)')) { const c = el('div', 'gcard giap-off'), go = el('button', 'gbtn gsmallbtn galt', this.t('shop_again')); go.type = 'button'; go.dataset.again = '1';
      go.addEventListener('click', () => { go.disabled = true; Promise.resolve(PAY.reload ? PAY.reload() : null).then(() => { if (this.kind === 'shop' && go.isConnected) { c.remove(); this.coinCards(b, true); } }); });
      c.append(el('p', 'gtext', this.t('shop_noapple')), go);
      const D = PAY.diag ? PAY.diag() : null;      // (22 Nov 2026: what Apple answered, small, to find why: "Apple: 0 / 28 · GBR")
      c.append(el('p', 'gnote giap-diag', 'Apple: ' + (!D ? 'not asked' : (D.wait ? 'waiting for an answer…' : D.err ? D.err : D.found + ' / ' + D.asked) + (D.store ? ' · ' + D.store : '') + (D.app ? ' · app ' + D.app : ''))));
      b.append(c); }
  }
  coinFly() { this.flyEggs({ x: innerWidth / 2, y: innerHeight * 0.55 }, 6, null, null, 'gcoin giap-fly'); }      // (coins flying up to the purse)
  adsOn() { const A = this.o.ads; return !!(A && A.on && this.g.level >= PAY_LEVEL); }
  // the free-coins card (ads.js): how many are left today; Watch (none left: no button, "Come back tomorrow"); while Google
  // gets a video ready, "Getting a video…"; after: the coins said, or why there were none
  freeCard() {
    const A = this.o.ads, card = el('div', 'gcard gpage gdec giap giap-ad gfree'), info = el('div', 'gpage-i'), pic = el('div', 'gpic giap-adpic', '🎬');
    const left = A.left(), line = el('p', 'gpage-s gfree-left', left ? this.t('free_left', { n: left }) : this.t('free_none'));
    const amt = el('p', 'gpage-s gdec-p gfree-n'); amt.append(el('span', 'gcoin gcoin-s'), document.createTextNode('+' + ADS.coins.toLocaleString(this.g.locale())));      // (the coins, as a bag's; the words when its picture is tapped)
    const kids = this.o.age && this.o.age.noVideos();      // (under 13 in Canada: no videos, a line saying so instead of the count and the button: age.js)
    info.append(el('span', 'gcard-t', this.t('free_t')), el('p', 'gnote gdec-l', this.t('free_l', { n: ADS.coins })), amt, ...(kids ? [el('p', 'gnote gfree-kids', this.t('free_kids'))] : [line]));
    if (left && !kids) {
      const go = el('button', 'gbtn gsmallbtn gpage-go giap-watch', this.t('free_btn')); go.type = 'button';
      go.addEventListener('click', async () => {
        if (go.disabled) return;
        const G = this.o.age;
        if (G && !G.band()) {                              // (the age group not known yet: the question first, then the video: age.js)
          const q = this.ageAsk(() => { const c2 = this.freeCard(); card.replaceWith(c2); const g2 = c2.querySelector('.giap-watch'); if (g2) g2.click(); });
          go.replaceWith(q); requestAnimationFrame(() => q.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); return;
        }
        go.disabled = true; go.textContent = this.t('free_wait');
        const r = await A.watch();
        if (r === 'stopped' && this.o.say) this.o.say(this.t('free_stop'));
        if (r === 'none' && this.o.say) this.o.say(this.t('free_noad'));
        if (card.isConnected) card.replaceWith(this.freeCard());
        const pill = this.body && this.body.querySelector('.gshop-c');      // (the shop's own count of coins, beside its shelves)
        if (pill) pill.replaceChildren(el('span', 'gcoin gcoin-s'), document.createTextNode(this.g.data.coins.toLocaleString(this.g.locale())));
      });
      info.append(go);
    }
    card.append(pic, info);
    return card;
  }
  // a purchase: in the store app, Apple's own payment (o.pay.buy: done once Apple confirms it); in the preview, its stand-in
  payOn() { return this.o.pay && this.g.level >= PAY_LEVEL ? this.o.pay : null; }
  payFor(what, o) { if (this.o.pay) this.o.pay.buy(what, o.done); else this.payDemo(o); }
  payDemo(o) {
    const b = this.open('paydemo', '🔒 ' + this.dt('pay_t'));
    const box = el('div', 'gcard giap-pay'); box.append(el('span', 'gcard-t', 'Feather & Field'), el('p', 'gtext', o.what), el('p', 'giap-price', this.money(o.price)));
    b.append(box, el('p', 'gnote', this.dt('pay_how')));
    const row = el('div', 'gfox-row'), ok = el('button', 'gbtn giap-ok', this.dt('pay_ok', { p: this.money(o.price) })), no = el('button', 'gbtn galt', this.dt('cancel'));
    ok.type = no.type = 'button'; ok.addEventListener('click', () => o.done()); no.addEventListener('click', () => this.close());
    row.append(ok, no); b.append(row);
  }
  adDemo() {
    const b = this.open('addemo', '🎬 ' + this.dt('ad_play_t'));
    const screen = el('div', 'giap-adscreen'), bar = el('div', 'giap-adbar'), fill = el('div', 'giap-adfill'); bar.append(fill); screen.append(el('span', null, '▶'));
    b.append(screen, bar, el('p', 'gnote', this.dt('ad_play')));
    const a = fill.animate ? fill.animate([{ width: '0%' }, { width: '100%' }], { duration: 3000, fill: 'both' }) : null;
    const end = () => { if (this.kind !== 'addemo') return; adsLeft = Math.max(0, adsLeft - 1); this.thanksDemo(this.dt('ad_done', { n: AD_COINS })); };
    if (a) a.onfinish = end; else setTimeout(end, 3000);
  }
  thanksDemo(line) {
    if (this.kind === 'arrived') return;      // (a rare trio bought: its own card says thank you, with its Pagoda to put down)
    const b = this.open('thanksdemo', '🎉 ' + this.dt('thanks_t'));
    b.append(el('p', 'gtext', line)); if (!this.o.pay) b.append(el('p', 'gnote', this.dt('preview')));
    const r = this.coins.getBoundingClientRect(), from = { x: innerWidth / 2, y: innerHeight * 0.55 };
    this.flyEggs(from, 6, null, null, 'gcoin giap-fly');      // (the coins flying up to the purse: the eggs' flight; nothing counted)
    const ok = el('button', 'gbtn', 'OK'); ok.type = 'button'; ok.addEventListener('click', () => this.close()); b.append(ok);
  }
  // ---- the dog's own card (29 Nov 2026, Audrey: "When I click on the dog house it should open something about the dog, not
  // the shop"): his picture and name; Play fetch and Pat him with the farmer (by day, him awake: h.fetch, h.pat), or that
  // he's asleep; See him, Rename, Move his kennel
  dogCard(h = {}) {
    const g = this.g, name = h.name || 'Biscuit', b = this.open('dog', '🐕 ' + this.t('ani_dog', { name }));
    this.bird = null;
    const top = el('div', 'gdog-top'), pic = this.picOf('decor/dog.webp' + (this.o.bust || ''), false);
    const side = el('div', 'gdog-side'); side.append(el('p', 'gtext', this.t(h.asleep ? 'dog_asleep' : 'dog_line', { name })));
    const row = el('div', 'gdog-play'), mk = (cls, k, f, e) => { const x = el('button', cls, (e ? e + ' ' : '') + this.t(k, { name })); x.type = 'button'; x.addEventListener('click', f); return x; };
    if (!h.asleep) { const f = mk('gbtn gsmallbtn', 'dog_fetch', () => h.fetch && h.fetch(), '🎾'); f.dataset.dog = 'fetch'; const p = mk('gbtn gsmallbtn', 'dog_pat', () => h.pat && h.pat(), '♥'); p.dataset.dog = 'pat'; row.append(f, p); side.append(row); }
    top.append(pic, side); b.append(top);
    const more = el('div', 'gani-btns gdog-more');
    for (const [k, f, e] of [['ani_see_dog', h.see, '👀'], ['ani_rename', h.rename, '✏️'], ['ani_move_kennel', h.move, '✥']]) if (f) { const x = mk('gbtn galt gsmallbtn', k, f, e); x.dataset.dog = k; more.append(x); }
    b.append(more);
  }
  // the animals (the shop's second shelf, release 3: the guardians): each with its picture, what it is, and Buy (h.buyAnimal:
  // the geese come at once; the dog's kennel is placed first, like a decoration), or its level to come, or not enough coins
  // yet; one on the farm: where it lives, See (h.see); the dog: Move his kennel (h.moveKennel), Rename (h.rename)
  animalCards(b, h, fmt) {
    const g = this.g;
    for (const id of Object.keys(ANIMALS)) {
      const A = ANIMALS[id], own = g.animalOwned(id), lock = !own && g.level < A.level, broke = !own && !lock && g.data.coins < A.price;
      const card = el('div', 'gcard gpage gdec gani' + (lock ? ' glock' : '') + (own ? ' gdec-own' : '')); card.dataset.animal = id;
      const pic = this.picOf('decor/' + id + '.webp' + (this.o.bust || ''), false);
      const info = el('div', 'gpage-i');
      info.append(el('span', 'gcard-t', g.animalName(id)), el('p', 'gnote gdec-l', this.t('anil_' + id)));
      if (own) info.append(el('p', 'gpage-s gfound', '✓ ' + this.t(A.kennel ? 'ani_dog_owned' : 'ani_owned')));
      else if (lock) info.append(el('p', 'gpage-s glock-lv', '🔒 ' + this.t('dec_level', { n: A.level })));
      else { const pr = el('p', 'gpage-s gdec-p'); pr.append(el('span', 'gcoin gcoin-s'), document.createTextNode(fmt(A.price) + ' · ' + this.t('dec_xp', { xp: animalXp(id) }))); info.append(pr); }
      if (own) {
        const row = el('div', 'gani-btns'), btn = (k, f) => { const b = el('button', 'gbtn galt gsmallbtn', this.t(k)); b.type = 'button'; b.addEventListener('click', f); row.append(b); };
        if (h.see) btn(A.kennel ? 'ani_see_dog' : 'ani_see', () => h.see(id));
        if (A.kennel && h.moveKennel) btn('ani_move_kennel', () => h.moveKennel());
        if (A.kennel && h.rename) btn('ani_rename', () => h.rename());
        info.append(row);
      }
      if (!own && !lock) {
        const go = this.coinFill(el('button', 'gbtn gsmallbtn gpage-go' + (broke ? ' gdec-broke' : '')), A.price); go.setAttribute('aria-label', this.t(A.kennel ? 'dec_buy' : 'ani_buy', { c: fmt(A.price) })); go.type = 'button'; go.disabled = broke;
        go.addEventListener('click', () => { if (!go.disabled) h.buyAnimal(id); });
        if (broke && IAP_DEMO) this.getCoins(go, h);
        info.append(go);
      }
      card.append(pic, info); b.append(card);
      this.viewable(card, h, { pv: ['animal', id], pic: 'decor/' + id + '.webp', name: g.animalName(id), words: this.t('anil_' + id), facts: own ? [] : ['⭐ ' + this.t('dec_xp', { xp: animalXp(id) })] });
    }
  }
  // ---- the farmer's own card (29 Nov 2026, Audrey: "The farmer should be able to change outfits by me clicking on the farmer
  // directly, it should give me a popup with options"): his outfits as tiles, each its picture and name: Wear (h.wear) or
  // ✓ Wearing; one not bought: its price (h.buyOutfit), or the level it comes at
  farmerCard(h = {}) {
    const g = this.g, look = g.data.farmer.look === 'f' ? 'f' : 'm', fmt = n => n.toLocaleString(g.locale());
    // (2 Dec 2026, Audrey: "Click on the farmer and select go to cuddle them all or feed them all… clicking on the farmer
    // should offer to go and play with the dog or the geese"; her "Jobs first, wardrobe tab"): his card in two tabs, Jobs first
    const J = h.jobs, b = this.open('farmer', '🧑‍🌾 ' + g.farmerName());
    this.bird = null;
    const tabs = el('div', 'gbooktabs gbird-tabs gfar-tabs'), panes = el('div', 'gbird-panes'), P = {};
    const T = [...(J ? [['jobs', '✅ ' + this.t('fj_tab')]] : []), ['wear', '👒 ' + this.t('fj_tab_wear')]];
    const cur = T.some(x => x[0] === this.farmerTab) ? this.farmerTab : T[0][0];
    for (const [k, label] of T) {
      const sp = label.indexOf(' '), t = el('button', 'gchip' + (k === cur ? ' on' : '')); t.append(el('span', 'gbt-i', label.slice(0, sp)), el('span', 'gbt-t', label.slice(sp))); t.setAttribute('aria-label', label.slice(sp + 1)); t.type = 'button'; t.dataset.tab = k;
      const pn = el('div', 'gbird-pane'); pn.dataset.pane = k; pn.hidden = k !== cur; panes.append(pn); P[k] = pn;
      t.addEventListener('click', () => { this.farmerTab = k; for (const x of tabs.children) x.classList.toggle('on', x === t); for (const x of panes.children) x.hidden = x !== pn; if (k === 'jobs' && this.fitJobs) this.fitJobs(); });
      tabs.append(t);
    }
    if (h.find) { const f = el('button', 'gchip gfar-find', '📍 ' + this.t('find_farmer', { farmer: g.farmerName() })); f.type = 'button'; f.dataset.findfarmer = '1'; f.addEventListener('click', () => h.find()); tabs.append(f); }      // (3 Dec 2026: the corner button opens this card; Find him from here)
    if (T.length > 1 || h.find) b.append(tabs);
    b.append(panes);
    if (J) P.jobs.append(this.farmJobs(J, fmt));
    // (13 Dec 2026, Audrey on her Mac: "On this popup I feel we shouldn't have to scroll to see the CTa"): the jobs' pictures
    // shorter till the card has nothing to scroll (they start a little taller than wide: 14 Dec 2026, her "Idea 1")
    const fitJobs = () => { const w = P.jobs && P.jobs.querySelector('.gfjobs'); if (!w || P.jobs.hidden || !w.isConnected) return; w.style.removeProperty('--fja');
      let a = parseFloat(getComputedStyle(w).getPropertyValue('--fja')) || 0.9; const sc = this.body, im = w.querySelector('.gfj-i');
      // (the pictures made just as much shorter as the card has to scroll: all of them the same, so the row goes up by as much)
      for (let k = 0; k < 6 && im && sc.scrollHeight > sc.clientHeight + 1 && a < 3.6; k++) {
        const iw = im.getBoundingClientRect().width; if (!iw) break;
        const h = iw / a, nh = Math.max(iw / 3.6, h - (sc.scrollHeight - sc.clientHeight) - 1); a = +(iw / nh).toFixed(3); w.style.setProperty('--fja', a);
      }
      // (each button's words on one line, whole: a little smaller where a language's word is long, all the buttons alike)
      const bs = [...w.querySelectorAll('.gfj-t .gbtn')]; for (const x of bs) { x.style.removeProperty('font-size'); x.style.removeProperty('padding-left'); x.style.removeProperty('padding-right'); }
      const cut = () => bs.some(x => x.scrollWidth > x.clientWidth + 1);
      if (cut()) for (const x of bs) { x.style.paddingLeft = '3px'; x.style.paddingRight = '3px'; }
      let fs = bs.length ? parseFloat(getComputedStyle(bs[0]).fontSize) : 0; for (let k = 0; k < 10 && fs > 10 && cut(); k++) { fs -= 0.5; for (const x of bs) x.style.fontSize = fs + 'px'; } };
    requestAnimationFrame(fitJobs); this.fitJobs = fitJobs; const again = () => { if (this.fitJobs === fitJobs) fitJobs(); };
    for (const ms of [180, 500]) setTimeout(again, ms); if (document.fonts && document.fonts.ready) document.fonts.ready.then(again);
    if (P.jobs) for (const x of P.jobs.querySelectorAll('.gfj-i')) if (!x.complete) x.addEventListener('load', again, { once: true });      // (again once the card is up and its pictures are in: a small phone's card had 10 px to scroll, 14 Dec 2026)
    const tiles = el('div', 'gbk-tiles gward');
    const ids = Object.keys(OUTFITS).sort((a, c) => (g.outfitOwned(c) ? 1 : 0) - (g.outfitOwned(a) ? 1 : 0));      // (his own first)
    for (const id of ids) {
      const O = OUTFITS[id], own = g.outfitOwned(id), on = g.outfitWorn() === id, lock = !own && g.level < O.level, broke = !own && !lock && g.data.coins < O.price;
      const t = el('div', 'gbk-tile gward-t' + (on ? ' on' : '') + (lock ? ' glock' : '')); t.dataset.outfit = id;
      const pic = el('img', 'gward-i'); pic.alt = ''; pic.decoding = 'async'; pic.src = 'outfits/card_' + look + (id === 'classic' ? '' : '_' + id) + '.webp' + (this.o.bust || '');
      t.append(pic, el('p', 'gbk-tn', g.outfitName(id)));
      if (on) t.append(el('p', 'gnote gfound', '✓ ' + this.t('out_wearing')));
      else if (own) { const w = el('button', 'gbtn gsmallbtn', this.t('out_wear')); w.type = 'button'; w.dataset.wear = id; w.addEventListener('click', () => h.wear && h.wear(id)); t.append(w); }
      else if (lock) t.append(el('p', 'gnote', '🔒\u00a0' + this.t('dec_level', { n: O.level })));
      else { const go = this.coinFill(el('button', 'gbtn gsmallbtn' + (broke ? ' galt' : '')), O.price); go.type = 'button'; go.disabled = broke; go.dataset.buyout = id; go.setAttribute('aria-label', this.t('out_buy', { c: fmt(O.price) })); go.addEventListener('click', () => { if (!go.disabled && h.buyOutfit) h.buyOutfit(id); }); t.append(go); }
      tiles.append(t);
    }
    P.wear.append(tiles);
  }
  // the farmer's jobs (2 Dec 2026): a tile each, its picture, what it is, how things stand, one button (none when there's
  // nothing to do: no button that can't do anything). Cuddle everyone and Fill every feeder from five coops (before: 🔒 and
  // how many coops); Biscuit's fetch and the geese once they're on the farm (before: the level they come at)
  farmJobs(J, fmt) {
    const g = this.g, wrap = el('div', 'gbk-tiles gfjobs');
    // each job: its picture with what's waiting written at its foot (badge), its name, then one button, or where there's
    // nothing to do, a pale label the same size saying why (act: a button, or the label's words) (14 Dec 2026, Audrey on her
    // Mac: "CTa need to be all the same size. It doesn't works the images are too small now"; her "Idea 1: one row")
    const tile = (k, pic, name, badge, act, lock) => {
      const t = el('div', 'gbk-tile gfj-t' + (lock ? ' glock' : '')); t.dataset.job = k;
      const pw = el('div', 'gfj-pw'), im = el('img', 'gfj-i'); im.alt = ''; im.decoding = 'async'; im.src = pic + (this.o.bust || ''); pw.append(im);
      if (badge) { const c = el('span', 'gfj-b gfj-l'); if (Array.isArray(badge)) c.append(badge[0], el('span', 'gfj-w', badge[1])); else c.textContent = badge; pw.append(c); }      // ([hearts, words]: the hearts alone on a small phone)
      t.append(pw, el('p', 'gbk-tn', name), typeof act === 'string' ? el('p', 'gfj-s gfj-l' + (lock ? ' glock-lv' : ''), act) : act);
      wrap.append(t); return t;
    };
    const go = (label, f) => { const x = el('button', 'gbtn gsmallbtn', label); x.type = 'button'; x.addEventListener('click', () => { if (!x.disabled) f(); }); return x; };
    const lock = '🔒\u00a0' + this.t('fj_lock_s', { n: J.need }), night = '💤 ' + this.t('fj_night');
    // cuddle everyone
    if (!J.open) tile('cuddle', 'jobs/cuddle.webp', this.t('fj_cuddle'), null, lock, true);
    else if (J.night) tile('cuddle', 'jobs/cuddle.webp', this.t('fj_cuddle'), null, night);
    else if (!J.due) tile('cuddle', 'jobs/cuddle.webp', this.t('fj_cuddle'), J.again || null, '✓ ' + this.t('fj_cuddle_none'));
    else tile('cuddle', 'jobs/cuddle.webp', this.t('fj_cuddle'), '♥ ' + this.t('fj_b_cuddle', { n: J.due }), go('♥ ' + this.t('fj_cuddle_go'), J.cuddleAll));
    // fill every feeder: its coins (the coin and the price), or the wheat field's grain alone, or as far as the coins go
    const F = J.feed;
    if (!J.open) tile('feed', 'jobs/feed.webp', this.t('fj_feed'), null, lock, true);
    else if (!F.n) tile('feed', 'jobs/feed.webp', this.t('fj_feed'), null, '✓ ' + this.t('fj_feed_none'));
    else {
      const btn = F.cost && !F.short ? this.coinFill(go('', J.feedAll), F.cost) : go('🌾 ' + this.t(F.short ? 'fj_feed_some' : 'fj_feed_go'), J.feedAll);
      if (F.cost && !F.short) { btn.classList.remove('gshort'); btn.setAttribute('aria-label', this.t('fj_feed') + ' · ' + fmt(F.cost)); }
      tile('feed', 'jobs/feed.webp', this.t('fj_feed'), '🌾 ' + this.t('fj_b_feed', { n: F.n }), btn);
    }
    // treats for everyone (13 Dec 2026, Audrey: "Maybe we need a shortcut to feed the treats too"): each coop without one today
    // gets a treat from the pantry; none: why (all had one, or no vegetables to give)
    const TQ = J.treat;
    if (TQ) {
      if (!J.open) tile('treat', 'jobs/treat.webp', this.t('fj_treat'), null, lock, true);
      else if (!TQ.due) tile('treat', 'jobs/treat.webp', this.t('fj_treat'), null, '✓ ' + this.t('fj_s_done'));
      else if (!TQ.n) tile('treat', 'jobs/treat.webp', this.t('fj_treat'), null, '🌱 ' + this.t('fj_s_veg'));
      else tile('treat', 'jobs/treat.webp', this.t('fj_treat'), '🥕 ' + this.t(TQ.n === 1 ? 'fj_b_treat1' : 'fj_b_treat', { n: TQ.n }), go('🥕 ' + this.t('fj_treat_go'), J.treatAll));
    }
    // worms from everyone (13 Dec 2026, the test players: asked bird by bird; her "Worms in one go"): every bird's worms for the
    // day into the tin at once; none: why (all given, the tin full, no fishing yet)
    const WQ = J.worms;
    if (WQ) {
      if (!J.open) tile('worms', 'jobs/worms.webp', this.t('fj_worms'), null, lock, true);
      else if (!WQ.open) tile('worms', 'jobs/worms.webp', this.t('fj_worms'), null, '🔒\u00a0' + this.t('fj_worms_lock'), true);
      else if (J.night) tile('worms', 'jobs/worms.webp', this.t('fj_worms'), null, night);
      else if (!WQ.n) tile('worms', 'jobs/worms.webp', this.t('fj_worms'), null, '✓ ' + this.t('fj_worms_none'));
      else if (!WQ.room) tile('worms', 'jobs/worms.webp', this.t('fj_worms'), null, '🪱 ' + this.t('fj_s_full'));
      else tile('worms', 'jobs/worms.webp', this.t('fj_worms'), '🪱 ' + this.t('fj_b_worms', { n: Math.min(WQ.n, WQ.room) }), go('🪱 ' + this.t('fj_worms_go'), J.wormsAll));
    }
    // a game of fetch with Biscuit; not yet his: from his level, where to find him (13 Dec 2026: "Comes at level 10" was still
    // said at level 16; her "Dog: clearer")
    if (!J.dog && J.dogShop && g.level >= J.dogLv) tile('dog', 'jobs/dog.webp', this.t('fj_dog0'), '🪙 ' + fmt(J.dogPrice), go('🐾 ' + this.t('fj_dog_see'), J.dogShop));      // (his price on his picture; the button to the shop)
    else if (!J.dog) tile('dog', 'jobs/dog.webp', this.t('fj_dog0'), null, '🔒\u00a0' + this.t('dec_level', { n: J.dogLv }), true);
    else if (J.dog.asleep || J.night) tile('dog', 'jobs/dog.webp', this.t('fj_dog', { name: J.dog.name }), null, '💤 ' + this.t('fj_dog_asleep', { name: J.dog.name }));
    else tile('dog', 'jobs/dog.webp', this.t('fj_dog', { name: J.dog.name }), null, go('🎾 ' + this.t('fj_play'), J.dogPlay));
    // the geese: a visit (as their own card's), a cuddle once they're friends
    const G = J.geese;
    if (!G && J.geeseShop && g.level >= J.geeseLv && !g.animalOwned('geese')) tile('geese', 'jobs/geese.webp', this.t('fj_geese_get'), '🪙 ' + fmt(J.geesePrice), go('🐾 ' + this.t('fj_dog_see'), J.geeseShop));      // (21 Dec 2026, the read of every card: "🔒 Comes at level 5" was still said at level 10; their price and the shop, as the dog's)
    else if (!G) tile('geese', 'jobs/geese.webp', this.t('fj_geese0'), null, '🔒\u00a0' + this.t('dec_level', { n: J.geeseLv }), true);
    else {
      const hearts = '♥'.repeat(G.level) + '♡'.repeat(3 - G.level), name = this.t('fj_geese0');
      // (their love fading, 8 Dec 2026: hearts gone while he was away, or today the last day before one goes: 💔 and a word)
      const sad = !G.today && (G.lost > 0 || G.fadeIn === 1) ? '💔 ' + this.t('geese_fade_s') + ' · ' : '';
      if (J.night) tile('geese', 'jobs/geese.webp', name, null, night);
      else if (G.level === 3) tile('geese', 'jobs/geese.webp', this.t('fj_geese_play'), sad ? ['💔 ' + hearts, ' ' + this.t('geese_fade_s')] : null, go('🪿 ' + this.t('fj_play'), J.geesePlay));      // (friends: a game of chase, 2 Dec 2026)
      else tile('geese', 'jobs/geese.webp', name, sad ? ['💔 ' + hearts, ' ' + this.t('geese_fade_s')] : [hearts, ' ' + this.t('geese_lv' + G.level)], go('👋 ' + this.t('fj_visit'), J.geeseGo));
    }
    wrap.style.setProperty('--n', wrap.children.length);      // (all in one row: five with the treats, 13 Dec 2026)
    return wrap;
  }
  // the first new outfit: how to change any time (tap the farmer)
  outfitTipCard() {
    const b = this.open('outfittip', '👕 ' + this.t('outfit_tip_t'), true);
    this.bird = null;
    b.append(el('p', 'gtext gcenter', this.t('outfit_tip', { farmer: this.g.farmerName() })));
    const ok = el('button', 'gbtn', 'OK'); ok.type = 'button'; ok.dataset.tipok = '1'; ok.addEventListener('click', () => this.close()); b.append(ok);
  }
  // the farmer's outfits (the shop's third shelf): each with its picture (the 2D game's, for the farm's farmer), what it is,
  // and Buy and wear (h.buyOutfit), Wear (h.wear), "Wearing", or the level it comes at
  outfitCards(b, h, fmt) {
    const g = this.g, look = g.data.farmer.look === 'f' ? 'f' : 'm', who = g.farmerName();
    b.append(el('p', 'gnote', this.t('outfits_note', { farmer: who })));
    for (const id of Object.keys(OUTFITS)) {
      const O = OUTFITS[id], own = g.outfitOwned(id), on = g.outfitWorn() === id, lock = !own && g.level < O.level, broke = !own && !lock && g.data.coins < O.price;
      const card = el('div', 'gcard gpage gdec gout' + (lock ? ' glock' : '') + (on ? ' gout-on' : '')); card.dataset.outfit = id;
      const pic = this.picOf('outfits/card_' + look + (id === 'classic' ? '' : '_' + id) + '.webp' + (this.o.bust || ''), false);
      const info = el('div', 'gpage-i');
      info.append(el('span', 'gcard-t', g.outfitName(id)), el('p', 'gnote gdec-l', this.t('ofd_' + id)));
      if (on) info.append(el('p', 'gpage-s gfound', '✓ ' + this.t('out_wearing')));
      else if (lock) info.append(el('p', 'gpage-s glock-lv', '🔒 ' + this.t('dec_level', { n: O.level })));
      else if (!own) { const pr = el('p', 'gpage-s gdec-p'); pr.append(el('span', 'gcoin gcoin-s'), document.createTextNode(fmt(O.price) + ' · ' + this.t('dec_xp', { xp: outfitXp(id) }))); info.append(pr); }
      if (own && !on) { const w = el('button', 'gbtn galt gsmallbtn gpage-go', this.t('out_wear')); w.type = 'button'; w.addEventListener('click', () => h.wear(id)); info.append(w); }
      if (!own && !lock) {
        const go = this.coinFill(el('button', 'gbtn gsmallbtn gpage-go' + (broke ? ' gdec-broke' : '')), O.price); go.setAttribute('aria-label', this.t('out_buy', { c: fmt(O.price) })); go.type = 'button'; go.disabled = broke;
        go.addEventListener('click', () => { if (!go.disabled) h.buyOutfit(id); });
        if (broke && IAP_DEMO) this.getCoins(go, h);
        info.append(go);
      }
      card.append(pic, info); b.append(card);
      this.viewable(card, h, { pv: ['outfit', id], pic: pic.querySelector('img') && pic.querySelector('img').getAttribute('src'), name: g.outfitName(id), words: this.t('ofd_' + id), facts: own ? [] : ['⭐ ' + this.t('dec_xp', { xp: outfitXp(id) })] });
    }
  }
  // the seasons' dresses for the coops (the shop's fourth shelf, release 4): each with its picture, what it is, and Buy
  // (h.buyDress) in its season, or when it's on sale; one owned: yours for good (dressed from a coop's card)
  dressCards(b, h, fmt) {
    const g = this.g, cap = x => x.charAt(0).toUpperCase() + x.slice(1);
    b.append(el('p', 'gsub gdress-h', '🎄 ' + this.t('shop_seasons')), el('p', 'gnote', this.t('seasons_note')));
    for (const id of Object.keys(DRESSES)) {
      const D = DRESSES[id], own = g.dressOwned(id), on = inSeason(id), broke = !own && on && g.data.coins < D.price;
      const card = el('div', 'gcard gpage gdec gdress' + (!own && !on ? ' glock' : '') + (own ? ' gdec-own' : '')); card.dataset.dress = id;
      const pic = this.picOf('decor/' + id + '.webp' + (this.o.bust || ''), false);
      const info = el('div', 'gpage-i');
      info.append(el('span', 'gcard-t', cap(g.dressName(id))), el('p', 'gnote gdec-l', this.t('dressl_' + id)));
      if (own) info.append(el('p', 'gpage-s gfound', '✓ ' + this.t('dress_owned')));
      else if (!on) info.append(el('p', 'gpage-s glock-lv', '📅 ' + this.t('dress_when_' + id)));
      else {
        const pr = el('p', 'gpage-s gdec-p'); pr.append(el('span', 'gcoin gcoin-s'), document.createTextNode(fmt(D.price) + ' · ' + this.t('dec_xp', { xp: dressXp(id) }))); info.append(pr);
        const go = this.coinFill(el('button', 'gbtn gsmallbtn gpage-go' + (broke ? ' gdec-broke' : '')), D.price); go.setAttribute('aria-label', this.t('dress_buy', { c: fmt(D.price) })); go.type = 'button'; go.disabled = broke;
        go.addEventListener('click', () => { if (!go.disabled) h.buyDress(id); });
        info.append(go);
      }
      card.append(pic, info); b.append(card);
      this.viewable(card, h, { pv: ['dress', id], pic: 'decor/' + id + '.webp', name: cap(g.dressName(id)), words: this.t('dressl_' + id) });
    }
  }
  // a time to wait, in hours and minutes ("3 h 59 min", "25 min")
  dur(ms) { const m = Math.max(1, Math.ceil(ms / 60e3)), h = Math.floor(m / 60), r = m % 60; return h ? this.t('h', { n: h }) + (r ? ' ' + this.t('min', { n: r }) : '') : this.t('min', { n: m }); }
  // ---- the pictures before the first day (release 1 step 10; Audrey: "Scenes from the 3D farm"): five, one at a time, a
  // picture made from the game's own farm (intro/1-5.webp), a title and a line or two; Next, Let's go! on the last, Skip; a
  // swipe anywhere on the card goes on or back (6 Nov 2026, Audrey on her iPhone: "we need to allow people to scroll left /
  // right to go next and backwards"), the card following the finger; then done()
  introCards(done) {
    // (five since 6 Nov 2026, Audrey: "Text + a fox card": the fox's, scene 5, shown fourth, so the shows' card, "a little each
    // day", still ends it)
    const ORDER = [1, 2, 3, 5, 4], N = ORDER.length; let i = 0;
    const src = k => 'intro/' + ORDER[k] + (ORDER[k] === 3 && INTRO_PIC.includes(this.g.lang) ? '-' + this.g.lang : '') + '.webp' + (this.o.bust || '');
    this.introPics = Array.from({ length: N }, (_, k) => { const im = new Image(); im.decoding = 'async'; im.src = src(k); return im; });      // (all four on their way at once: the next one there when Next is tapped)
    const finish = () => { this.introNav = null; this.introDone = done; this.close(); };
    const draw = dir => {
      const b = this.open('intro', this.t('intro_' + ORDER[i]), true);
      this.bird = null; this.dim.hidden = true; this.sheet.classList.add('gintro');
      const pic = el('div', 'gintro-pic'), img = el('img'); img.alt = ''; img.decoding = 'async'; img.src = src(i);      // (the third has words on its sign: À VENDRE in French)
      img.draggable = false; img.addEventListener('error', () => pic.classList.add('none')); pic.append(img);
      const dots = el('div', 'gdots'); for (let k = 0; k < N; k++) dots.append(el('span', k === i ? 'on' : ''));
      b.append(pic, el('p', 'gtext gintro-t', this.t('intro_' + ORDER[i] + 'b')), dots);
      const row = el('div', 'gstick'), next = el('button', 'gbtn', this.t(i < N - 1 ? 'intro_next' : 'intro_go')); next.type = 'button';
      next.addEventListener('click', () => { if (Date.now() - (this.swiped || 0) < 450) return; if (i < N - 1) { i++; draw(1); } else finish(); });      // (not the end of a swipe)
      const skip = el('button', 'gbtn galt', this.t('intro_skip')); skip.type = 'button'; skip.addEventListener('click', () => { if (Date.now() - (this.swiped || 0) >= 450) finish(); });
      row.append(next); if (i < N - 1) row.append(skip); b.append(row);
      b.classList.remove('gin-l', 'gin-r'); if (dir) { void b.offsetWidth; b.classList.add(dir > 0 ? 'gin-l' : 'gin-r'); }      // (the new card slides in from the side it came from)
    };
    this.introNav = d => { const j = i + d; if (j < 0 || j >= N) return false; i = j; draw(d); return true; };
    if (!this.swipeOn) { this.swipeOn = true; this.swipe(this.body); }
    draw(0);
  }
  // a swipe across the intro's card (introNav: on or back): the card follows the finger sideways, a little; let go past
  // 40 px (more across than up and down) and it goes on (to the left) or back (to the right). Up and down stays the
  // sheet's own scrolling. A finger's touches (a phone's own scrolling can't cancel them, as it would its pointer events:
  // once a swipe is seen going sideways, the sheet doesn't scroll); a mouse's pointer events
  swipe(b) {
    let s = null;
    const reset = () => { b.style.transform = ''; b.style.opacity = ''; };
    const start = (x, y, id) => { if (this.kind !== 'intro' || !this.introNav) return; s = { x, y, id, h: null }; };
    const move = (x, y) => {
      const dx = x - s.x, dy = y - s.y;
      if (s.h === null && Math.hypot(dx, dy) > 8) s.h = Math.abs(dx) > Math.abs(dy);
      if (s.h) { b.style.transform = `translateX(${(dx * 0.5).toFixed(1)}px)`; b.style.opacity = (1 - Math.min(0.35, Math.abs(dx) / 700)).toFixed(3); }
    };
    const end = x => {
      const dx = x - s.x, across = s.h; s = null; reset();
      if (across && Math.abs(dx) > 40 && this.introNav && this.introNav(dx < 0 ? 1 : -1)) this.swiped = Date.now();
    };
    b.addEventListener('touchstart', e => { if (e.touches.length !== 1) { if (s) { s = null; reset(); } return; } const t = e.touches[0]; start(t.clientX, t.clientY, 'touch'); }, { passive: true });
    b.addEventListener('touchmove', e => { if (!s || s.id !== 'touch') return; const t = e.touches[0]; move(t.clientX, t.clientY); if (s.h && e.cancelable) e.preventDefault(); }, { passive: false });
    b.addEventListener('touchend', e => { if (!s || s.id !== 'touch') return; end(e.changedTouches[0].clientX); }, { passive: true });
    b.addEventListener('touchcancel', () => { if (s && s.id === 'touch') { s = null; reset(); } });
    b.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch' && e.isPrimary) start(e.clientX, e.clientY, e.pointerId); });
    b.addEventListener('pointermove', e => { if (s && e.pointerId === s.id) move(e.clientX, e.clientY); });
    b.addEventListener('pointerup', e => { if (s && e.pointerId === s.id) end(e.clientX); });
    b.addEventListener('pointercancel', e => { if (s && e.pointerId === s.id) { s = null; reset(); } });
  }
  // a long time away ("2 days 3 h", "9 h 12 min")
  longDur(ms) { const d = Math.floor(ms / 86400e3); if (!d) return this.dur(ms); const h = Math.floor((ms - d * 86400e3) / 3600e3); return (d === 1 ? this.t('days1') : this.t('days', { n: d })) + (h ? ' ' + this.t('h', { n: h }) : ''); }
  // ---- the welcome-back summary (release 1 step 9f): how long you were away, then what's waiting, one line each with
  // its picture; "Collect all eggs (14)" (h.collectAll) when there are eggs; "Off to the farm"
  awayCard(sum, h) {
    const b = this.open('away', this.t('away_title'));
    this.bird = null;
    b.append(el('p', 'gsub gaway-for', this.t('away_for', { t: this.longDur(sum.away) })));
    if (sum.paused) b.append(el('p', 'gnote', this.t('away_paused')));
    const IC = { eggs: '🥚', full: '🪺', brood: '🪺', hatched: '🐣', grown: '🎉', honey: '🍯', feathers: '🦚', apple_egg: '🍎', wheat: '🌾', wheat_grow: '🌱', garden: '🥕', feed: '🌾', feed_low: '🌾', show: '🎀', jobs: '📋', jobs_ready: '📋' };
    const list = el('div', 'gcard gaway');
    for (const it of sum.items) {
      const one = it.n === 1 && ['eggs', 'full', 'honey', 'feathers', 'apple_egg', 'jobs_ready', 'garden'].includes(it.k), txt = this.t(this.g.dk('away_' + it.k + (it.many ? 's' : one ? '1' : ''), it.duck), { n: it.n, name: it.name, coop: it.coop, t: it.ms ? this.dur(it.ms) : '' });
      const row = el('div', 'gaway-r' + (it.k === 'feed' || it.k === 'full' ? ' gwarn' : '')); row.dataset.k = it.k;
      row.append(el('span', 'gaway-i', IC[it.k] || '•'), el('span', 'gaway-t', txt)); list.append(row);
      if (it.k === 'brood' && h.brood) { const go = el('button', 'gbtn gsmallbtn gaway-go', '💛'); go.type = 'button'; go.setAttribute('aria-label', this.t(it.many ? 'care_short_all' : 'care_short')); go.addEventListener('click', () => h.brood(it.ids)); row.append(go); }
    }
    if (sum.items.length) b.append(list); list.classList.toggle('g2', sum.items.length > 3);      // (more than three: two columns sideways, all in sight: 29 Dec 2026)
    const row = el('div', 'gstick gstick-wrap');      // (always in sight, the card scrolling under them)
    if (sum.eggs) { const c = el('button', 'gbtn', this.t('away_collect', { n: sum.eggs })); c.type = 'button'; c.addEventListener('click', () => h.collectAll()); row.append(c); }
    const ok = el('button', 'gbtn' + (sum.eggs ? ' galt' : ''), this.t('away_ok')); ok.type = 'button'; ok.addEventListener('click', () => this.close()); row.append(ok);
    b.append(row);
  }
  // ---- the wheat field (tapped, not ripe): how far it's grown and when it's ripe, what it gives, the grain in store; Sow
  // (h.sow) or, ripe, Harvest (h.harvest); Move the field (h.move)
  wheat2Sheet(h) {      // (the second wheat field, not yours yet, 16 Nov 2026: its own card)
    const g = this.g, nx = g.wheatNext(), b = this.open('wheat', '🔒 ' + this.t('wheat2_more_t')), fmt = n => n.toLocaleString(g.locale()); this.bird = null; if (!nx) return;
    if (nx.locked) b.append(el('p', 'gtext', this.t('bed_more_lv', { l: nx.level, c: fmt(nx.price) })));
    else { const go = el('button', 'gbtn' + (nx.broke ? ' galt' : ''), this.t(nx.broke ? 'wheat2_more_broke' : 'wheat2_more', { c: fmt(nx.price) })); go.type = 'button'; go.disabled = nx.broke; go.dataset.buywheat = '1'; go.addEventListener('click', () => { if (!go.disabled && h.buy) h.buy(); }); b.append(go); }
  }
  wheatSheet(h, k = 0) {      // (k: 1 the second field, once bought, 12 Nov 2026)
    const g = this.g, st = g.wheatStage(undefined, k), b = this.open('wheat', this.t(k ? 'wheat2_title' : 'wheat_title'));
    this.bird = null;
    // what the field's for, in four little pictures, till she's harvested three times (24 Dec 2026, Audrey: "the field of wheat
    // also needs to be introduced"; 17 Nov: "This popup is too wordy", so not for ever)
    const learn = ((g.data.tally || {}).wheat || 0) < 3, few = learn && st === 'soil';      // (few: nothing sown and nothing in store worth a line: the button in sight on a phone)
    if (learn) {
      const way = el('div', 'gwway'); ['🌱 wl_sow', '⏳ wl_wait', '🌾 wl_cut', '🐔 wl_feed'].forEach((x, i) => { const [e, k] = x.split(' '), s = el('div', 'gwway-s'); s.append(el('span', 'gwway-e', e), el('span', 'gwway-t', this.t(k))); if (i) way.append(el('span', 'gwway-a', '›')); way.append(s); });
      b.append(way);
    }
    if (!few) b.append(el('p', 'gtext gwheat-s', this.t('wheat_' + st)));
    if (st !== 'soil' && st !== 'ripe') {
      const left = g.wheatLeft(undefined, k), u = 1 - left / WHEAT.grow, bar = el('div', 'gbar-xp gfeedbar'), fill = el('div', 'gbar-fill'); fill.style.width = Math.round(100 * Math.max(0.03, u)) + '%'; bar.append(fill);
      b.append(bar, el('p', 'gtext', this.t('wheat_left', { t: this.dur(left) })));
    }
    // (17 Nov 2026, Audrey: "This popup is too wordy": how it works and the second field's card gone from here: the button says the price, the wild field has its own card)
    if (!few) b.append(el('p', 'gnote gfound', '🌾 ' + this.t('wheat_store', { n: Math.floor(g.data.grain || 0), max: g.shelf('grain') })));
    if (st === 'soil') {
      const broke = g.data.coins < WHEAT.sow, go = el('button', 'gbtn' + (broke ? ' galt' : ''), broke ? this.t('wheat_broke') : this.t('wheat_sow', { c: WHEAT.sow })); go.type = 'button'; go.disabled = broke;
      go.addEventListener('click', () => { if (!go.disabled) h.sow(); }); b.append(go);
    } else if (st === 'ripe') { const go = el('button', 'gbtn', this.t('wheat_harvest')); go.type = 'button'; go.addEventListener('click', () => { if (!go.disabled) h.harvest(); }); b.append(go); }
  }
  // ---- the sunflower field (7 Dec 2026, game.js SUNFIELD): how far it's grown, its seeds in the pantry; Sow (its price) or Cut them
  sunfSheet(h) {
    const g = this.g, st = g.sunfStage(), b = this.open('sunfield', '🌻 ' + this.t('sunf_title'));
    this.bird = null;
    b.append(el('p', 'gtext gwheat-s', this.t('sunf_' + st)));
    if (st !== 'soil' && st !== 'ripe') {
      const left = g.sunfLeft(), u = 1 - left / SUNFIELD.grow, bar = el('div', 'gbar-xp gfeedbar'), fill = el('div', 'gbar-fill'); fill.style.width = Math.round(100 * Math.max(0.03, u)) + '%'; bar.append(fill);
      b.append(bar, el('p', 'gtext', this.t('sunf_left', { t: this.dur(left) })));
    }
    b.append(el('p', 'gnote gfound', '🌻 ' + this.t('sunf_store', { n: g.vegBasket().sunf || 0, max: g.shelf('sunf') })));
    if (st === 'soil') {
      const broke = g.data.coins < SUNFIELD.sow, go = el('button', 'gbtn' + (broke ? ' galt' : ''), broke ? this.t('sunf_broke') : this.t('sunf_sow', { c: SUNFIELD.sow })); go.type = 'button'; go.disabled = broke; go.dataset.sunfsow = '1';
      go.addEventListener('click', () => { if (!go.disabled) h.sow(); }); b.append(go);
    } else if (st === 'ripe') { const go = el('button', 'gbtn', this.t('sunf_cut')); go.type = 'button'; go.dataset.sunfcut = '1'; go.addEventListener('click', () => { if (!go.disabled) h.cut(); }); b.append(go); }
  }
  // ---- the vegetable garden (7 Nov 2026): each bed, what's in it and how far it's grown (empty: sow carrots, strawberries
  // or pumpkins, h.sow(i, crop); ripe: Pick, h.pick(i)); the basket; Move the garden (h.move). o.busy: the farmer's at work
  // there (the words for it)
  gardenSheet(h, o = {}) {
    // (o.only: one bed's own card, 12 Nov 2026, Audrey: "They are grouped under 1 entry while really it should be 1 per bed")
    const g = this.g, nbeds = g.garden().beds.length, fmt = n => n.toLocaleString(g.locale());
    if (Number.isInteger(o.only) && o.only >= nbeds && o.only < GARDEN.beds + GARDEN.more.length) {      // (a bed not yours yet, 16 Nov 2026: its own card: its level, its price; the next one: to buy)
      const i = o.only, m = GARDEN.more[i - GARDEN.beds], b = this.open('garden', '🔒 ' + this.t('bed_n', { n: i + 1 })), nx = g.bedNext(); this.bird = null;
      if (nx && nx.n === i + 1 && !nx.locked) { const go = el('button', 'gbtn' + (nx.broke ? ' galt' : ''), this.t(nx.broke ? 'bed_more_broke' : 'bed_more', { c: fmt(nx.price) })); go.type = 'button'; go.disabled = nx.broke; go.dataset.buybed = '1'; go.addEventListener('click', () => { if (!go.disabled && h.buy) h.buy(); }); b.append(go); }
      else b.append(el('p', 'gtext', this.t('bed_more_lv', { l: m.level, c: fmt(m.price) })));
      return;
    }
    const one = Number.isInteger(o.only) && g.garden().beds[o.only] ? o.only : null, B = g.vegBasket();
    const b = this.open('garden', '🥕 ' + (one === null ? this.t('garden_title') : this.t('bed_n', { n: one + 1 })));
    this.bird = null;
    if (one === null) b.append(el('p', 'gnote', this.t('garden_how')));
    g.garden().beds.forEach((bed, i) => {
      if (one !== null && i !== one) return;
      const st = g.bedStage(i), c = el('div', 'gcard gbed'), hd = el('div', 'gcard-h'); c.dataset.bed = i; c.dataset.stage = st;
      hd.append(el('span', 'gemoji', bed.crop ? CROPS[bed.crop].e : '🟫'), el('span', 'gcard-t', this.t('bed_n', { n: i + 1 }) + (bed.crop ? ' · ' + this.t('crop_' + bed.crop) : '')));
      c.append(hd);
      if (st === 'empty') {
        c.append(el('p', 'gnote', this.t('bed_empty')));
        const row = el('div', 'gbed-sow');
        for (const k of BED_CROPS.filter(k => g.cropOpen(k))) {      // (those its level has opened; the next one said under them; not the greenhouse's)
          const C = CROPS[k], broke = g.data.coins < C.seed, go = el('button', 'gbtn gsmallbtn' + (broke ? ' galt' : ''), C.e + ' ' + this.t('crop_' + k));
          go.append(el('small', '', this.t('bed_sow', { c: C.seed, t: this.dur(C.grow) })));      // (its seeds and its time on a line of their own: eight to a card)
          { const have = (g.data.garden && g.data.garden.veg && g.data.garden.veg[k]) || 0, bd = el('span', 'gbed-have' + (have ? '' : ' none'), '🧺 ' + have); bd.dataset.have = have; bd.setAttribute('aria-label', this.t('crop_' + k) + ': ' + have); go.append(bd); }      // (18 Nov 2026, Audrey: "It would be helpful to know how much I have in stock already here to help to know what to plant": what the pantry holds of it, in the button's corner)
          go.type = 'button'; go.disabled = broke; go.dataset.sow = k; go.addEventListener('click', () => { if (!go.disabled) h.sow(i, k); }); row.append(go);
        }
        c.append(row);
        const cn = g.cropNext(); if (cn) { const nx = el('p', 'gnote gcropnext', CROPS[cn.crop].e + ' ' + this.t('crop_next', { crop: this.t('crop_' + cn.crop), l: cn.level })); nx.dataset.next = cn.crop; c.append(nx); }
      } else if (st === 'ripe') {
        c.append(el('p', 'gtext gfound', this.t('bed_ripe', { n: CROPS[bed.crop].n })));
        const go = el('button', 'gbtn gsmallbtn', '🧺 ' + this.t('bed_pick')); go.type = 'button'; go.dataset.pick = i; go.addEventListener('click', () => { if (!go.disabled) h.pick(i); }); c.append(go);
      } else {
        const left = g.bedLeft(i), u = 1 - left / CROPS[bed.crop].grow, bar = el('div', 'gbar-xp gfeedbar'), fill = el('div', 'gbar-fill'); fill.style.width = Math.round(100 * Math.max(0.03, u)) + '%'; bar.append(fill);
        c.append(el('p', 'gnote', this.t('bed_' + st)), bar, el('p', 'gtext', this.t('wheat_left', { t: this.dur(left) })));
      }
      b.append(c);
    });
    if (one === null) {
    b.append(el('p', 'gtext gbasket', '🧺 ' + this.t('basket_title') + ' · ' + CROP_IDS.filter(k => g.cropOpen(k) || B[k]).map(k => CROPS[k].e + ' ' + fmt(B[k] || 0)).join('   ')));
    b.append(el('p', 'gnote', this.t('basket_how')));
    } else { const all = el('button', 'glink', this.t('garden_all')); all.type = 'button'; all.dataset.all = '1'; all.addEventListener('click', () => h.all && h.all()); b.append(all); return; }
    // (a bed more, 12 Nov 2026, her choice "Buy more, by level": the next one, its price; before its level, when it comes)
    const nx = g.bedNext();
    if (nx) {
      const c = el('div', 'gcard gbed gbedmore'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '🟫'), el('span', 'gcard-t', this.t('bed_more_t', { n: nx.n }))); c.append(hd);
      if (nx.locked) c.append(el('p', 'gnote', this.t('bed_more_lv', { l: nx.level, c: fmt(nx.price) })));
      else { const go = el('button', 'gbtn gsmallbtn' + (nx.broke ? ' galt' : ''), this.t(nx.broke ? 'bed_more_broke' : 'bed_more', { c: fmt(nx.price) })); go.type = 'button'; go.disabled = nx.broke; go.dataset.buybed = '1'; go.addEventListener('click', () => { if (!go.disabled && h.buy) h.buy(); }); c.append(go); }
      b.append(c);
    }

  }
  // ---- a treat from the garden for a coop's birds (7 Nov 2026): what each vegetable does, how many are in the basket,
  // Give (h.give(crop)); had today: tomorrow
  treatSheet(coopId, h) {
    const g = this.g, c = g.coop(coopId), B = g.vegBasket(), b = this.open('treat', '🍓 ' + this.t('treat_title', { coop: g.coopName(c) })), fmt0 = n => n.toLocaleString(g.locale());
    this.bird = null;
    b.append(el('p', 'gtext', this.t('treat_body')));
    if (g.treatToday(c)) { b.append(el('p', 'gtext gfound', this.t('treat_had'))); return; }
    for (const k of CROP_IDS.filter(k => g.cropOpen(k) || B[k])) {
      const C = CROPS[k], n = B[k] || 0, can = g.treatCan(c, k), card = el('div', 'gcard gtreatk'), hd = el('div', 'gcard-h'); card.dataset.crop = k;
      hd.append(el('span', 'gemoji', C.e), el('span', 'gcard-t', this.t('crop_' + k)));
      card.append(hd, el('p', 'gtext', this.t('treat_' + k)), el('p', 'gnote', this.t('treat_have', { n: fmt0(n), need: C.treat })));
      const go = el('button', 'gbtn gsmallbtn' + (can ? '' : ' galt'), this.t('treat_give')); go.type = 'button'; go.disabled = !can; go.dataset.give = k;
      go.addEventListener('click', () => { if (!go.disabled) h.give(k); }); card.append(go); b.append(card);
    }
    if (!g.vegCount()) b.append(el('p', 'gnote gcenter', this.t('treat_none')));
  }
  // ---- a decoration on the farm (tapped): what it is; Move (onMove; not the duck house, on the pond)
  // ---- a coop's new look, just put up (24 Nov 2026, Audrey: "some explanation about the toys (if any) and how the chicken will
  // interact with them"): its picture and what it brings; each new play thing and how the birds play with it; "Watch them
  // play" only when one can go there and then (onWatch)
  upgradedCard(coop, toys, onWatch) {
    const g = this.g, body = this.open('upgraded', g.coopName(coop)), look = ['rustic', 'mended', 'snug', 'cosy', 'deluxe'][Math.max(0, Math.min(4, coop.tier))];
    this.bird = null; this.sheet.classList.add('gbird');      // (sideways: on the right half, the coop in view on the left, as a bird's card)
    const top = el('div', 'gupd-top'), pic = el('img', 'gupd-pic'), side = el('div', 'gupd-side');
    pic.alt = ''; pic.src = 'looks/' + g.baseOf(coop.breed) + '_' + coop.tier + '.webp' + (this.o.bust || ''); pic.addEventListener('error', () => { pic.hidden = true; });
    side.append(el('p', 'gupd-look', '✨ ' + g.lookName(coop)), el('p', 'gcoop-fx', this.t('upic_' + look)));
    top.append(pic, side); body.append(top);
    if (toys.length) {
      body.append(el('p', 'gsub gupd-h', this.t('up_toys')));
      const list = el('div', 'gupd-toys');
      const ICON = { swing: '', dust: '🏖️', cabbage: '🥬', ladder: '🪜', xylo: '🎶', ball: '🏐' };      // (the swing: its own little picture, SWING_ICON: there's no swing among the phone's emoji, and the knot didn't read as one: Audrey, 26 Nov 2026)
      for (const k of toys) { const r = el('div', 'gupd-toy'), h = el('p', 'gupd-tn'); r.dataset.toy = k; const ic = el('span', 'gupd-ti', ICON[k] || '✨'); if (k === 'swing') ic.innerHTML = SWING_ICON; h.append(ic, document.createTextNode(this.t('toy_' + k))); r.append(h, el('p', 'gupd-tl', this.t('toyl_' + k))); list.append(r); }
      body.append(list);
    }
    if (onWatch) { const b = el('button', 'gbtn', this.t('up_watch')); b.type = 'button'; b.addEventListener('click', () => onWatch()); body.append(b); }
  }
  // ---- a play thing in a coop's garden, tapped (8 Dec 2026, Audrey: "Each toy should be clickable and provide a little side
  // popup about what it is and you can ask the farmer to encourage a chicken to play it, that should trigger an animation but
  // the chicken would only do it if it likes the farmer enough"): on the right half, the coop in view: its picture and name,
  // what the birds do with it, then who'll have a go: each grown bird of the coop, her picture, name and hearts; one who
  // doesn't trust the farmer enough yet greyed with 🔒 (still there to try: she won't). o: { k, name, line, need, night,
  // birds: [{ id, name, breed, lv, ok, busy }] }; h.cheer(id)
  toyCard(o, h = {}) {
    const g = this.g, body = this.open('toy', o.name);
    this.bird = null; this.sheet.classList.add('gbird');
    const ICON = { swing: '', dust: '🏖️', cabbage: '🥬', ladder: '🪜', xylo: '🎶', ball: '🏐', ice: '🧊', igloo: '🛖', den: '🎂', spin: '🎠', bounce: '🤸', chute: '🛝', train: '🚂', roll: '⛄', soak: '♨️', lift: '🚡', striker: '🔔', mirror: '🪞' };
    const top = el('div', 'gtoy-top'), ic = el('span', 'gtoy-i', ICON[o.k] || '✨'); if (o.k === 'swing') ic.innerHTML = SWING_ICON;
    top.append(ic, el('p', 'gtext gtoy-l', o.line)); body.append(top);
    if (o.night) { body.append(el('p', 'gnote gcenter', this.t('toy_night'))); return; }
    if (!o.birds.length) { body.append(el('p', 'gnote gcenter', this.t('toy_none'))); return; }
    body.append(el('p', 'gsub gtoy-who', this.t('toy_who')));
    const tiles = el('div', 'gtg-hens gtoy-hens');
    for (const x of o.birds) {
      const t = el('button', 'gtg-hen gtoy-hen' + (x.ok ? '' : ' glock')); t.type = 'button'; t.dataset.cheer = x.id;
      const info = el('span', 'gtg-i'); info.append(el('span', 'gtg-n', x.name), el('span', 'gtoy-h', (x.ok ? '' : '🔒 ') + '♥'.repeat(x.lv) + '♡'.repeat(Math.max(0, 3 - x.lv))));
      t.append(this.henPic(x.breed), info); t.setAttribute('aria-label', x.name + ' · ' + this.t('trust_lv' + x.lv));
      t.addEventListener('click', () => { if (h.cheer) h.cheer(x.id); });
      tiles.append(t);
    }
    body.append(tiles, el('p', 'gnote gtoy-need', this.t('toy_need', { lv: this.t('trust_lv' + o.need) })));
  }
  // ---- the whole collection bought (6 Dec 2026, Audrey: "When you buy the bundle, you need a thank you popup that also offer
  // to move all of them to winter style or to cherry pick … it needs to be neat"): thanks; each of her coops that can move in
  // as the building it gets (its picture, its name, the breed under it); "Move them all in", or a tap on the ones she wants
  // (ticked, the rest faded) and "Move in · n"; Later. Every tile in view, no scrolling. coops: [{ id, key, name, breed }]
  themeThanks(t, coops, h = {}) {
    const g = this.g, n = THEMES[t] ? THEMES[t].breeds.length : 0, b = this.open('wthanks', this.t('wt_t'), true);
    this.bird = null;
    const side = el('div', 'gwt-side'), row = el('div', 'gwt-row');      // (sideways: the words and buttons on the left, the coops on the right)
    side.append(el('p', 'gtext gwt-l', this.t('wt_l', { n }) + (coops.length ? ' ' + this.t('wt_q') : '')));
    b.append(side);
    if (!coops.length) {
      side.classList.add('gwt-alone'); side.append(el('p', 'gnote gwt-pick', this.t('wt_none')));
      const ok = el('button', 'gbtn', this.t('wt_ok')); ok.type = 'button'; ok.dataset.wt = 'ok'; ok.addEventListener('click', () => this.close()); row.append(ok); side.append(row); return;
    }
    const picked = new Set(), tiles = el('div', 'gwt-tiles'), note = el('p', 'gnote gwt-pick', this.t('wt_pick'));
    const go = el('button', 'gbtn gwt-go'), later = el('button', 'gbtn galt', this.t('later'));
    go.type = later.type = 'button'; go.dataset.wt = 'go'; later.dataset.wt = 'later';
    const sync = () => {
      const k = picked.size;
      go.textContent = k ? this.t('wt_go', { n: k }) : this.t(coops.length === 1 ? 'wt_one' : 'wt_all');
      tiles.classList.toggle('gwt-some', k > 0);
      note.hidden = coops.length < 2;
      note.classList.toggle('gwt-gone', k > 0);      // (its room kept: nothing jumps)
    };
    for (const c of coops) {
      const tl = el('button', 'gwt-tile'), pic = el('img', 'gwt-pic'), tick = el('span', 'gwt-tick', '✓');
      tl.type = 'button'; tl.dataset.coop = c.id; tl.setAttribute('aria-pressed', 'false');
      pic.alt = ''; pic.src = 'themes/' + c.key + '.webp' + (this.o.bust || ''); pic.addEventListener('error', () => { pic.style.visibility = 'hidden'; });
      tl.append(pic, tick, el('span', 'gwt-n', c.name), el('span', 'gwt-b', c.breed));
      if (coops.length > 1) tl.addEventListener('click', () => { if (picked.has(c.id)) picked.delete(c.id); else picked.add(c.id); tl.classList.toggle('on', picked.has(c.id)); tl.setAttribute('aria-pressed', String(picked.has(c.id))); sync(); });
      else { tl.tabIndex = -1; tl.classList.add('gwt-only'); }
      tiles.append(tl);
    }
    side.append(note, row); b.append(tiles);
    go.addEventListener('click', () => { const ids = picked.size ? coops.filter(c => picked.has(c.id)).map(c => c.id) : coops.map(c => c.id); if (h.go) h.go(ids); else this.close(); });
    later.addEventListener('click', () => this.close());
    row.append(go, later); sync();
    // (every coop in view, none scrolled to: as many a row as lets the tiles be as big as they can while all of them fit)
    const fit = () => {
      const n2 = coops.length, Wd = tiles.clientWidth || 600, head = this.sheet.querySelector('.gsheet-head'), maxH = parseFloat(getComputedStyle(this.sheet).maxHeight) || window.innerHeight - 20, Hd = Math.max(160, maxH - (head ? head.offsetHeight : 50) - 24 - (matchMedia('(orientation: portrait)').matches ? 220 : 0));      // (the card's own height, in its own size: a tablet's cards are a third bigger)
      const small = n2 > 8, txt = small ? 26 : 44; tiles.classList.toggle('gwt-small', small);      // (many: the building's name only)
      let best = n2, tw = 0, score = -1e9;
      for (let cols = 1; cols <= n2; cols++) {      // (the biggest tiles that all fit; a row left half empty counts a little against it)
        const rows = Math.ceil(n2 / cols), w = Math.min(230, (Wd - (cols - 1) * 8) / cols, ((Hd - (rows - 1) * 8) / rows - txt) * 16 / 9), sc = w - (rows * cols - n2) * 6;
        if (sc > score) { score = sc; best = cols; tw = Math.floor(w); }
      }
      tiles.style.setProperty('--cols', best); tiles.style.setProperty('--tw', tw + 'px');
      // (then as it really lays out: still scrolling (a tablet's bigger words, say): a little smaller, as many a row as fit, till none scrolls)
      for (let k = 0; k < 24 && b.scrollHeight > b.clientHeight + 1 && tw > 56; k++) {
        tw = Math.floor(tw * 0.93); best = Math.max(1, Math.min(n2, Math.floor((Wd + 8) / (tw + 8))));
        tiles.style.setProperty('--cols', best); tiles.style.setProperty('--tw', tw + 'px');
      }
    };
    fit();
  }
  decorCard(id, onMove, onPick, onPlay) {
    const g = this.g, body = this.open('decor', g.decorName(id));
    this.bird = null;
    const card = el('div', 'gcard gpage gdec gdec-own'), pic = el('div', 'gpic'), img = el('img'); img.alt = ''; img.src = 'decor/' + id + '.webp' + (this.o.bust || ''); pic.append(img);
    const info = el('div', 'gpage-i'); info.append(el('p', 'gtext', this.t('decl_' + id)));
    if (id === 'greenhouse' && g.data.tomato) {      // (29 Nov 2026: its tomatoes, ripe or the next one's time; Pick them)
      const n = g.tomatoAt(); info.append(el('p', 'gpage-s gfound', '🍅 ' + (n ? (n === 1 ? this.t('gh_ripe1') : this.t('gh_ripe', { n })) + (n >= GREENHOUSE.max ? ' · ' + this.t('gh_full') : '') : this.t('gh_none', { t: this.dur(g.tomatoNext()) }))));
    }
    if (id === 'beehives' && g.data.honey) { const n = g.honeyAt(); info.append(el('p', 'gpage-s gfound', '🍯 ' + (n ? (n === 1 ? this.t('honey_jar') : this.t('honey_jars', { n })) : this.t('honey_none', { t: this.dur(g.honeyNext()) })))); }
    if (!DECOR[id].pond) info.append(el('p', 'gnote', this.t('dec_card_body')));
    card.append(pic, info); body.append(card);
    const pick = (onPick && g.tomatoAt() > 0) || onPlay, row = pick ? el('div', 'gfox-row gdec-pick') : body;      // (the greenhouse's Pick them, the bandstand's A tune, beside Move: no scrolling)
    if (onPick && g.tomatoAt() > 0) { const pk = el('button', 'gbtn', '🍅 ' + this.t('gh_pick')); pk.type = 'button'; pk.addEventListener('click', () => onPick()); row.append(pk); }
    if (onPlay) { const pl = el('button', 'gbtn', this.t('band_play')); pl.type = 'button'; pl.dataset.band = 'play'; pl.addEventListener('click', () => onPlay()); row.append(pl); }
    if (onMove && !DECOR[id].pond) { const go = el('button', 'gbtn galt', this.t('dec_move')); go.type = 'button'; go.addEventListener('click', () => onMove()); row.append(go); }
    if (pick) body.append(row);
  }
  // ---- fishing (release 5): the dock's card (tapped): the pond's fish (those caught in colour, the others dark), the worms
  // in the bag (and where they come from: the chickens who love the farmer), Go fishing; a tin of worms. o: { open, worms, state: 'ok'|'night'|'on' }; h: { go, buy }
  dockCard(o, h) {
    const g = this.g, w = o.water === 'river' ? 'river' : 'pond', body = this.open('dock', this.t(w === 'river' ? 'river_title' : 'dock_title')), farmer = g.farmerName();
    this.bird = null;
    const row = el('div', 'gfishrow'); row.dataset.water = w;
    for (const id of FISH_IDS.filter(k => FISH_RULES[k].water === w)) { const src = 'fish/' + id + '.webp' + (this.o.bust || ''); if (g.fishGot(id)) { const im = el('img', 'got'); im.alt = ''; im.src = src; row.append(im); } else { const sl = el('span', 'gfishsil'), u = 'url("' + src + '")'; sl.style.webkitMaskImage = u; sl.style.maskImage = u; row.append(sl); } }
    // (17 Nov 2026, Audrey: "This popup is too wordy": the fish, the worms in the bag (of what it holds) with the day's tin
    // beside them, Go fishing; where worms come from only when there are none)
    body.append(row);
    if (!o.open) { body.append(el('p', 'gnote', this.t('fish_level', { n: FISHING[w] }))); return; }
    const n = o.worms, full = n >= FISHING.maxWorms, line = el('div', 'gdock-w');
    line.append(el('p', 'gtext gfound', '🪱 ' + n + ' / ' + FISHING.maxWorms));
    const T = FISHING.tin, broke = g.data.coins < T.price, had = g.tinToday();
    const bb = el('button', 'gbtn gsmallbtn' + (n || broke || had || full ? ' galt' : ''), full ? this.t('fish_full') : had ? '🥫 ' + this.t('tin_tomorrow') : '🥫 +' + T.n + ' · 🪙 ' + T.price); bb.type = 'button'; bb.disabled = broke || had || full; bb.dataset.fish = 'tin';
    bb.setAttribute('aria-label', had ? this.t('fish_tin_tomorrow') : this.t('fish_tin', { n: T.n }) + ' · ' + this.t('fish_tin_buy', { c: T.price }));
    bb.addEventListener('click', () => { if (!bb.disabled) h.buy(); });
    line.append(bb); body.append(line);
    if (!n) body.append(el('p', 'gnote', this.t('fish_hens', { farmer })));
    if (o.state === 'night') body.append(el('p', 'gnote', this.t('fish_night', { farmer })));
    else if (o.state === 'on') body.append(el('p', 'gnote', this.t('fish_busy', { farmer }, g.data.farmer.look === 'f')));
    else if (n) { const b = el('button', 'gbtn', '🎣 ' + this.t('fish_go')); b.type = 'button'; b.dataset.fish = 'go'; b.addEventListener('click', () => { if (!b.disabled) h.go(); }); body.append(b); this.busyNote([b]); }
    if ((g.fishNet().length || g.fishBox().length) && h.net) { const nb = el('button', 'gbtn galt', this.t('dock_pantry', { n: g.fishNet().length + g.fishBox().length, max: g.shelf('fish') })); nb.type = 'button'; nb.dataset.fish = 'net'; nb.addEventListener('click', () => h.net()); body.append(nb); }
  }
  // ---- how to fish (9 Nov 2026, Audrey: "there is no instruction as of how it works. I just tried and failed twice with
  // still no idea of what to do to get the fish out of the water"): cast, strike, reel in, the gauge drawn as it looks with
  // what each part means; by itself the first time he's ready to cast while no fish is in yet (first: an easy first catch
  // said), and from the "?" on the fishing panel
  fishHelp(first) {
    const body = this.open('fishhelp', '🎣 ' + this.t('fhelp_title'));
    this.bird = null;
    const c = el('div', 'gcard ghow gfhelp');      // (the three steps in one small card: all in sight sideways, no scrolling)
    for (const [e, k] of [['👆', 1], ['❗', 2], ['🎯', 3]]) {
      const r = el('div', 'gfstep'), tx = el('p', 'gtext'); r.dataset.step = k;
      const st = el('b', '', this.t('fhelp_' + k + 't')); tx.append(st, ' ' + this.t('fhelp_' + k));
      r.append(el('span', 'gemoji', e), tx); c.append(r);
    }
    const demo = el('div', 'fishdemo'), tr = el('div', 'fishtrack'), gr = el('div', 'fishgreen'), nd = el('div', 'fishneedle ok');      // (the bar as it looks: the marker in the green)
    gr.style.left = '46%'; gr.style.width = '30%'; nd.style.left = '58%'; tr.append(gr, nd); demo.append(tr); c.append(demo);
    body.append(c);
    if (first) body.append(el('p', 'gnote gcenter', '✨ ' + this.t('fhelp_first')));
    const row = el('div', 'gstick'), ok = el('button', 'gbtn', this.t('fhelp_ok')); ok.type = 'button'; ok.dataset.fhelp = 'ok'; ok.addEventListener('click', () => this.close()); row.append(ok); body.append(row);      // (kept in sight at the bottom: sideways the card scrolls)
  }
  // ---- a fish caught (fishing.js): its picture, its name and size, new to you or your biggest yet, sold live to the
  // village aquarium shop (or a legendary one's photo, and back into the water), the coins and XP; Keep fishing, or Stop.
  // then(keep): once it's closed
  fishCard(r, then) {
    const g = this.g, body = this.open('fish', g.fishName(r.id));
    this.bird = null; this.fishThen = then;
    const card = el('div', 'gcard gpage gdec gfishcard' + (r.legend ? ' glegend' : '')), pic = el('div', 'gpic'), img = el('img'); img.alt = ''; img.src = 'fish/' + r.id + '.webp' + (this.o.bust || ''); pic.append(img);
    const info = el('div', 'gpage-i');
    info.append(el('p', 'gfishsize', this.t('fish_size', { cm: r.cm })));
    if (r.first) info.append(el('p', 'gtext gfishnew', '✨ ' + this.t('fish_first')));
    else if (r.best) info.append(el('p', 'gtext gfishnew', '🏆 ' + this.t('fish_best')));
    info.append(el('p', 'gtext', r.legend ? this.t('fish_photo_' + r.id, { c: r.coins }) : r.coins ? this.t('fish_sold', { c: r.coins }) : this.t('fish_netted', { c: r.worth, n: r.net })), el('p', 'gnote gfound', this.t('fish_xp', { xp: r.xp }) + ' · ' + this.t(r.n === 1 ? 'fish_caught_1' : 'fish_caught_n', { n: r.n })));
    card.append(pic, info); body.append(card);
    const left = g.worms(), row = el('div', 'gstick gfishbtns');
    const done = keep => { const f = this.fishThen; this.fishThen = null; this.close(); if (f) f(keep); };
    if (left) { const k = el('button', 'gbtn', '🎣 ' + this.t('fish_keep') + ' · 🪱 ' + left); k.type = 'button'; k.dataset.fish = 'keep'; k.addEventListener('click', () => done(true)); row.append(k); }
    const s = el('button', 'gbtn' + (left ? ' galt' : ''), this.t(left ? 'fish_stop1' : 'fish_stop')); s.type = 'button'; s.dataset.fish = 'stop'; s.addEventListener('click', () => done(false)); row.append(s);
    body.append(row);
    this.refresh(); this.bumpCoins();
  }
  // ---- the keep net at the end of a trip (9 Nov 2026, Audrey's choice "Keep net, sell at the end"): each fish with its
  // size and price and a Keep button (into the fish box, for the villagers' orders, while there's room); Sell: the rest
  // sold (h.sell(keep): the places kept). The fish box: how many, and Sell the box (h.sellBox)
  catchSheet(h) {
    const g = this.g, net = g.fishNet(), box = g.fishBox(), body = this.open('catch', '🧺 ' + this.t('catch_title')), fmt = n => n.toLocaleString(g.locale());
    this.bird = null;
    const keep = new Set(), room = () => g.shelf('fish') - box.length - keep.size;
    if (net.length) {
      body.append(el('p', 'gsub', this.t('catch_sub')));
      const want = g.fishWanted(), wanted = new Set(net.map((q, i) => [fishPrice(q[0], q[1]), i]).sort((a, b) => a[0] - b[0]).slice(0, Math.min(want, room())).map(x => x[1]));      // (10 Nov 2026, Audrey: "I should have next to the relevant fish if they are wanted in an order or not so I know which ones to keep or sell": the cheapest ones, as many as the orders still need)
      body.append(el('p', 'gnote gcatch-o', this.t(want === 0 ? 'catch_orders0' : want === 1 ? 'catch_orders1' : 'catch_orders', { n: want })));
      const sell = el('button', 'gbtn', ''); sell.type = 'button'; sell.dataset.catch = 'sell';
      const total = () => net.reduce((a, q, i) => a + (keep.has(i) ? 0 : fishPrice(q[0], q[1])), 0);
      const btns = [], fresh = () => { sell.textContent = keep.size === net.length ? this.t('catch_sell0') : this.t('catch_sell', { c: fmt(total()) }); btns.forEach((b, i) => { b.textContent = keep.has(i) ? this.t('catch_kept') : this.t('catch_keep'); b.classList.toggle('galt', !keep.has(i)); b.disabled = !keep.has(i) && room() <= 0; }); };
      const list = el('div', 'gcatch');
      net.forEach((q, i) => {
        const row = el('div', 'gcatch-r'), im = el('img'); im.alt = ''; im.src = 'fish/' + q[0] + '.webp' + (this.o.bust || '');
        const kb = el('button', 'gbtn gsmallbtn galt', ''); kb.type = 'button'; kb.dataset.keep = i; kb.addEventListener('click', () => { if (keep.has(i)) keep.delete(i); else if (room() > 0) keep.add(i); fresh(); }); btns.push(kb);
        const nm = el('span', 'gtext gcatch-n', g.fishName(q[0]) + ' · ' + this.t('fish_size', { cm: q[1] })); if (wanted.has(i)) { row.dataset.want = '1'; nm.append(el('span', 'gcatch-w', this.t('catch_want'))); }
        row.append(im, nm, el('span', 'gtext gcatch-c', '🪙 ' + fishPrice(q[0], q[1])), kb); list.append(row);
      });
      body.append(list);
      sell.addEventListener('click', () => h.sell([...keep])); fresh();
      body.append(el('p', 'gtext gbasket', '🐟 ' + this.t('catch_box', { n: box.length, max: g.shelf('fish') }) + (box.length ? ' · ' + [...new Set(box.map(q => q[0]))].map(id => g.fishName(id)).join(', ') : '')), el('p', 'gnote', this.t('catch_box_note')));      // (before the button kept at the bottom: nothing under it, Audrey 10 Nov: "broken text at the bottom of the popup")
      const st = el('div', 'gstick'); st.append(sell); body.append(st);
    } else { body.append(el('p', 'gnote gcenter', this.t('catch_none'))); body.append(el('p', 'gtext gbasket', '🐟 ' + this.t('catch_box', { n: box.length, max: g.shelf('fish') }) + (box.length ? ' · ' + [...new Set(box.map(q => q[0]))].map(id => g.fishName(id)).join(', ') : '')), el('p', 'gnote', this.t('catch_box_note'))); }
    if (box.length && !net.length) { const sb = el('button', 'gbtn galt', this.t('catch_box_sell', { c: fmt(box.reduce((a, q) => a + fishPrice(q[0], q[1]), 0)) })); sb.type = 'button'; sb.dataset.catch = 'box'; sb.addEventListener('click', () => h.sellBox()); body.append(sb); }
  }
  // ---- Gertrude and Hector (release 3): who they are, their trust (cross .. friends: hearts, what it means, days of visits to
  // the next), a visit (h.visit; friends: a cuddle, or how long they're happy after one; at night, in the morning)
  geeseCard(state, h) {
    const g = this.g, T = g.geeseTrust(), farmer = g.farmerName(), f = !!(g.data.farmer && g.data.farmer.look === 'f');
    if (!T) return;
    const card = this.open('geese', g.animalName('geese'));
    this.bird = null;
    // (wide, in two columns: what to do on the left, their trust on the right, nothing to scroll: 8 Dec 2026, with their love
    // fading the card had grown past a phone held sideways)
    const cols = el('div', 'ggeese'), body = el('div', 'ggeese-l'); card.append(cols); cols.append(body);
    body.append(el('p', 'gsub', this.t('geese_sub')));
    // (their love fading, 8 Dec 2026: hearts gone while he was away; or today the last day before one goes)
    if (T.lost > 0 && !T.today) body.append(el('p', 'gtext gfade', this.t(T.lost === 1 ? 'geese_lost1' : 'geese_lost', { farmer, n: T.lost })));
    else if (T.fadeIn === 1 && !T.today) body.append(el('p', 'gtext gfade', this.t('geese_fade_today')));
    if (T.level === 3 && T.happy > 0) body.append(el('p', 'gtext ghappy', '♥ ' + this.t('geese_happy', { when: g.howLong(T.happy) })));
    else if (state === 'night') body.append(el('p', 'gnote', this.t(T.level === 3 ? 'cuddle_night' : 'geese_night', { farmer })));
    else { const b = el('button', 'gbtn gcuddle', this.t(T.level === 3 ? 'cuddle_btn' : 'geese_visit')); b.type = 'button'; b.addEventListener('click', () => { if (!b.disabled) h.visit(); }); body.append(b); this.busyNote([b]); }
    const tc = el('div', 'gcard'), th = el('div', 'gcard-h'), hearts = el('span', 'ghearts');
    for (let i = 1; i <= 3; i++) hearts.append(el('span', i <= T.level ? 'on' : '', i <= T.level ? '♥' : '♡'));
    th.append(hearts, el('span', 'gcard-t', this.t('geese_lv' + T.level)));
    tc.append(el('div', 'glabel', this.t('trust')), th, el('p', 'gtext', this.t('geese_b' + T.level, { farmer }, f)));
    if (T.level < 3) {
      tc.append(el('p', 'gtext', this.t(T.next === 1 ? 'geese_next1' : 'geese_next', { n: T.next, level: this.t('geese_lv' + (T.level + 1)) })));
      tc.append(el('p', 'gnote', this.t(T.today ? 'geese_today' : 'geese_how')));
    }
    if (T.level > 0) tc.append(el('p', 'gnote gfade-rule', this.t('geese_fade_rule')));      // (how their love fades: 💔 3 days without a visit: −1 ♥)
    tc.classList.add('ggeese-r'); cols.append(tc);
  }
  // ---- last night's visit (release 3): what Rusty did, a tip when the eggs were taken, the film (h.watch)
  foxCard(l, h) {
    const body = this.open('fox', '🦊 ' + this.t('fox_title'));
    this.bird = null;
    body.append(el('p', 'gtext gfox-story', this.g.foxStory(l)));
    if (l.open && !l.by) body.append(el('p', 'gnote', this.t('fox_tip')));
    const row = el('div', 'gfox-row'), w = el('button', 'gbtn', this.t('fox_watch')), ok = el('button', 'gbtn galt', this.t('fox_ok'));
    w.type = ok.type = 'button';
    w.addEventListener('click', () => { this.close(); h.watch(); }); ok.addEventListener('click', () => this.close());
    row.append(w, ok); body.append(row);
  }
  coinSheet() {
    const b = this.open('coins', this.t('coins') + ' · ' + this.g.data.coins.toLocaleString(this.g.locale()));
    b.append(el('p', 'gtext', this.t('coins_body')));
  }
  // when, in words: today's time ("14:05"), or the day and time ("28 Oct, 14:05")
  when(ms) {
    if (!ms) return '–';
    const d = new Date(ms), L = this.g.locale(), time = d.toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit' });
    return d.toDateString() === new Date().toDateString() ? time : d.toLocaleDateString(L, { day: 'numeric', month: 'short' }) + ', ' + time;
  }
  // ---- My account (release 7: account.js). Signed out: what it's for, Sign in with Google, where the farm's kept. Signed
  // in: whose account, the farm's last save online, Sign out, and Delete my account (two taps, then Google asks who it is)
  accountCard() {
    const A = this.o.account, card = el('div', 'gcard gacct');
    const draw = () => {
      card.replaceChildren();
      const hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '☁️'), el('span', 'gcard-t', this.t('acct_t'))); card.append(hd);
      const kid = !A.user && this.o.age && this.o.age.noAccount();      // (a player under 13, under 14 in Canada: only the line saying the farm stays here: age.js)
      if (kid) card.append(el('p', 'gnote gacct-kids', this.t('acct_kids', { n: this.o.age.accountAge() })));
      else if (!A.user) {
        card.append(el('p', 'gnote', this.t(A.native ? 'acct_how_app' : 'acct_how')));
        const ins = el('div', 'gacct-ins'); ins.append(...this.signInBtns(A, 'gbtn gsmallbtn', null, () => draw())); card.append(ins);
      } else {
        const nm = A.name();
        card.append(el('p', 'gtext gacct-who', A.by() === 'apple' ? (nm ? this.t('acct_who_apple', { name: nm }) : this.t('acct_in_apple')) : this.t('acct_who', { name: nm })));
        const S = A.status, line = S === 'saved' ? this.t('acct_saved', { when: this.when(A.savedAt) }) : S === 'syncing' ? this.t('acct_saving') : S === 'offline' ? this.t('acct_offline') : S === 'empty' ? this.t('acct_empty') : '';
        if (line) card.append(el('p', 'gnote gacct-state', line));
        const row = el('div', 'gacct-row');
        const out = el('button', 'gbtn galt gsmallbtn gacct-out', this.t('acct_out')); out.type = 'button';
        out.addEventListener('click', () => A.signOut());
        const del = el('button', 'gbtn galt gsmallbtn gacct-del', this.t('acct_del')); del.type = 'button';
        let sure = false;
        del.addEventListener('click', () => {
          if (!sure) { sure = true; del.textContent = this.t('acct_del_sure'); del.classList.add('gdanger'); setTimeout(() => { sure = false; del.textContent = this.t('acct_del'); del.classList.remove('gdanger'); }, 4000); return; }
          A.drop();
        });
        row.append(out, del); card.append(row);
      }
      if (!kid) card.append(el('p', 'gnote gacct-privacy', this.t(A.native ? 'acct_privacy_app' : 'acct_privacy')));
      card.append(this.privacyLink());
    };
    draw();
    const stop = A.watch(() => { if (!card.isConnected) { stop(); return; } draw(); });
    return card;
  }
  // a different farm on this phone and online, both changed since: which one to keep (it has to be chosen: no ✕; left
  // open when another card takes its place, it's asked again later). Resolves 'here', 'online' or null
  twoFarms(here, online) {
    return new Promise(resolve => {
      const b = this.open('twofarms', this.t('two_t'), true);
      this.twoResolve = resolve;
      const tab = Math.min(screen.width, screen.height) >= 600;      // (an iPad or another tablet: "this tablet", not "this phone")
      b.append(el('p', 'gtext', this.t(tab ? 'two_how_tab' : 'two_how')));
      for (const [k, f] of [['here', here], ['online', online]]) {
        const c = el('div', 'gcard gtwo gtwo-' + k), hd = el('div', 'gcard-h');
        hd.append(el('span', 'gemoji', k === 'here' ? '📱' : '☁️'), el('span', 'gcard-t', this.t(k === 'here' ? (tab ? 'two_here_tab' : 'two_here') : 'two_online'))); c.append(hd);
        c.append(el('p', 'gtext gtwo-name', this.t('two_farmer', { name: f.name || this.g.defaultFarmer(f.look) })));
        c.append(el('p', 'gnote', this.t('two_sum', { lv: f.lv, c: f.coins.toLocaleString(this.g.locale()) })));
        c.append(el('p', 'gnote', this.t('two_when', { when: this.when(k === 'online' && f.at ? f.at : f.seen) })));
        const keep = el('button', 'gbtn gsmallbtn gtwo-keep', this.t('two_keep')); keep.type = 'button';
        keep.addEventListener('click', () => { this.twoResolve = null; this.close(); resolve(k); });
        c.append(keep); b.append(c);
      }
    });
  }
  // the sign-in buttons: Google's; in the app (account.js A.native), Sign in with Apple first, in Apple's black with its logo
  // (as Apple asks), then Google's. Each ready once the online side is (Google's window opens straight from the tap);
  // then(ok) after its tap
  // A player under 13 (age.js): no buttons, a line saying the farm stays on this phone; the age group not known yet: the
  // question first (ageAsk), the buttons (or that line) once it's answered (asked(): the card drawn again instead)
  signInBtns(A, cls, then, asked) {
    const G = this.o.age;
    if (G && G.noAccount()) return [el('p', 'gnote gacct-kids', this.t('acct_kids', { n: G.accountAge() }))];
    if (G && !G.band()) { const q = this.ageAsk(() => { if (asked) asked(); else q.replaceWith(...this.signInBtns(A, cls, then)); }); return [q]; }
    return (A.native ? ['apple', 'google'] : ['google']).map(k => {
      const b = el('button', cls + ' gacct-in' + (k === 'apple' ? ' gacct-apple' : ' gacct-google')); b.type = 'button';
      if (k === 'apple') { b.innerHTML = APPLE_LOGO; b.append(el('span', '', this.t('acct_apple'))); } else b.textContent = this.t('acct_google');
      // (6 Dec 2026, the release check: Audrey's first tap on Sign in with Apple "seemed to do nothing, the second worked": the
      // button was greyed while the online side loaded, and looked ready enough to tap. In the app nothing has to open
      // straight from the tap, so the buttons are never greyed: a tap while it loads waits for it, a little wheel turning; on
      // the website Google's window must open from the tap itself, so its button waits, the wheel turning till it's ready.
      // A second tap meanwhile: nothing more)
      const busy = on => { b.classList.toggle('gbusy', !!on); b.setAttribute('aria-busy', on ? 'true' : 'false'); };
      let going = false;
      if (!A.cloud) { if (!A.native) { b.disabled = true; busy(true); } A.prepare().then(() => { b.disabled = false; if (!going) busy(false); }, () => { b.disabled = false; if (!going) busy(false); }); }
      b.addEventListener('click', async () => { if (going) return; going = true; busy(true); let ok = false; try { ok = await A.signIn(k); } finally { going = false; busy(false); } if (then) then(ok); });
      return b;
    });
  }
  // the age question (age.js), before a first sign-in or video: the year they were born, from a list with none picked to
  // begin with; nothing says which answer opens what. then(band) once answered
  ageAsk(then) {
    const box = el('div', 'gage'), row = el('div', 'gage-row'), sel = el('select', 'ginput gage-y'), go = el('button', 'gbtn gsmallbtn gage-ok', this.t('age_ok'));
    go.type = 'button'; go.disabled = true; sel.setAttribute('aria-label', this.t('age_q'));
    const none = el('option', '', this.t('age_year')); none.value = ''; none.disabled = true; none.selected = true; sel.append(none);
    const Y = new Date().getFullYear();
    for (let y = Y; y >= Y - 100; y--) { const o = el('option', '', String(y)); o.value = String(y); sel.append(o); }
    sel.addEventListener('change', () => { go.disabled = !sel.value; });
    go.addEventListener('click', () => { if (!sel.value) return; const b = this.o.age.fromYear(+sel.value); if (b) then(b); });
    row.append(sel, go); box.append(el('p', 'gtext gage-q', this.t('age_q')), row, el('p', 'gnote gage-note', this.t('age_note')));
    return box;
  }
  // the privacy page (privacy.mjs), in the game's language, opened beside the game
  // (in the store app, the site's copy: a new window there opens in Safari, which can't reach the app's own files)
  licencesLink() { const a = el('a', 'glink glicences', this.t('licences')); a.href = (window.__ffApp === true ? LICENCES_ONLINE : 'licences.html') + '?lang=' + this.g.lang; a.target = '_blank'; a.rel = 'noopener'; return a; }
  privacyLink() { const a = el('a', 'glink gprivacy', this.t('privacy')); a.href = (window.__ffApp === true ? PRIVACY_ONLINE : 'privacy.html') + '?lang=' + this.g.lang; a.target = '_blank'; a.rel = 'noopener'; return a; }
  // the once-only suggestion, a few days into a farm (main.js showNews; account.js nudgeDue)
  accountNudge() {
    const A = this.o.account, b = this.open('acctask', '☁️ ' + this.t('nudge_t'));
    b.append(el('p', 'gtext', this.t(A.native ? 'nudge_how_app' : 'nudge_how')));
    const row = el('div', 'gfox-row gacct-nudge' + (A.native ? ' gacct-nudge2' : '')), later = el('button', 'gbtn galt', this.t('nudge_later'));
    later.type = 'button';
    later.addEventListener('click', () => this.close());
    row.append(...this.signInBtns(A, 'gbtn', ok => { if (ok && this.kind === 'acctask') this.close(); }), later); b.append(row, el('p', 'gnote', this.t('nudge_note')));
  }
  // the store app's reminders (notify.js), asked once the first day's guide is done: yes, and the phone asks the player
  notesAsk() {
    const N = this.o.notes, b = this.open('notesask', '🔔 ' + this.t('notes_ask_t'));
    N.setPref('off');                                     // (asked: closed or "Not now" leaves them off; Settings turns them on)
    b.append(el('p', 'gtext', this.t('notes_ask')));
    const row = el('div', 'gfox-row'), yes = el('button', 'gbtn gnotes-yes', this.t('notes_yes')), later = el('button', 'gbtn galt gnotes-no', this.t('notes_no'));
    yes.type = later.type = 'button';
    yes.addEventListener('click', async () => { yes.disabled = true; await N.ask(); if (this.kind === 'notesask') this.close(); });
    later.addEventListener('click', () => this.close());
    row.append(yes, later); b.append(row, el('p', 'gnote', this.t('notes_ask_note')));
  }
  // Settings: Reminders On / Off, and which (Audrey, 1 Nov: "choose which ones you want, for example eggs only"): eggs,
  // chicks, the wheat and honey, the shows; none left: Off (and all four again next time it's turned on). On: the phone
  // asked, if it hasn't been; turned off in the phone's own settings: said so
  notesRow() {
    const N = this.o.notes, row = el('div', 'grow gnotes'), ch = el('div', 'gchips'), note = el('p', 'gnote gnotes-note', this.t('notes_note'));
    const pick = el('div', 'gchips gnotes-kinds');
    row.append(el('span', 'glabel', this.t('settings_notes')));
    const show = on => { for (const x of ch.children) x.classList.toggle('on', (x.dataset.on === '1') === on); pick.hidden = !on; const K = N.kinds(); for (const x of pick.children) x.classList.toggle('on', K.includes(x.dataset.k)); };
    for (const on of [true, false]) {
      const c = el('button', 'gchip', this.t(on ? 'music_on' : 'music_off')); c.type = 'button'; c.dataset.on = on ? '1' : '0';
      c.addEventListener('click', async () => {
        if (!on) { N.setPref('off'); show(false); note.textContent = this.t('notes_note'); return; }
        if (!N.kinds().length) N.setKinds(Object.keys(NOTE_KINDS));
        show(true); const ok = await N.ask(); show(ok);
        note.textContent = this.t(ok ? 'notes_note' : 'notes_denied');
      });
      ch.append(c);
    }
    for (const [k, icon] of Object.entries(NOTE_KINDS)) {
      const c = el('button', 'gchip gnotes-kind', icon + ' ' + this.t('notes_' + k)); c.type = 'button'; c.dataset.k = k;
      c.addEventListener('click', () => {
        const K = N.kinds(), now = K.includes(k) ? K.filter(x => x !== k) : [...K, k];
        if (!now.length) { N.setKinds(Object.keys(NOTE_KINDS)); N.setPref('off'); show(false); return; }      // (none left: off)
        N.setKinds(now); show(true);
      });
      pick.append(c);
    }
    show(N.pref() === 'on'); row.append(ch);
    if (N.pref() === 'on') N.allowed().then(ok => { if (!ok) { show(false); note.textContent = this.t('notes_denied'); } });
    return [row, pick, note];
  }
  // (27 Nov 2026, Audrey: "Review the setting popup to organise it better please": it had become one long narrow column,
  // seven screenfuls sideways. Now the shop's wide card: four sections, their names down the left (a tap goes to it; the one
  // in view lit up as you scroll), each section's things grouped in cards: the game (language, music and sounds, reminders),
  // my account (sign-in, the farm code, purchases), my farm (its story, the first game, starting again), about (ad choices,
  // privacy, licences, thanks, the version). Everything is still there, in one scroll, so nothing is ever a tab away.)
  // ---- How to play (24 Dec 2026, Audrey: "Create the how to play please"; "simple and visual"): from Settings, any time: eight
  // things down the left; each a picture, its steps in little pictures, one line, and "Show me" (the arrow on the farm itself)
  howTo(k = 'feed', back = null) {
    const g = this.g, body = this.open('howto', '💡 ' + this.t('how_t')); this.bird = null; this.backTo(back || (() => this.settings()));
    const T = { feed: ['🌾', 'howto/feed.webp', '👆 🌾 🐔 🥚', 1], wheat: ['🌱', 'howto/wheat.webp', '🌱 ⏳ 🌾 🐔', 1], eggs: ['🥚', 'howto/eggs.webp', '👆 🧺 🏡 C', 1], love: ['❤️', 'jobs/cuddle.webp', '👆 ❤️ 🤝 ⭐', 1], chicks: ['🐥', 'intro/2.webp', '🪺 💛 🐥 C', 0], new: ['🎁', 'intro/3' + (g.lang === 'en' ? '' : '-' + g.lang) + '.webp', '✨ ⬆️ 🏞️ 🎁', 1], run: ['🏁', 'runs/hurdles.webp', '👆 🐔 ⚡ 🏅', !!(g.data.decor || []).some(d => d.id === 'training_ground')], fox: ['🦊', 'intro/5.webp', '🌙 🚪 🦊', 0], more: ['🏆', 'intro/4.webp', '🎣 🧺 🏆 🎪', 0] };
    const wrap = el('div', 'gshop-wrap ghow-wrap'), rail = el('div', 'gshop-rail'), tabs = el('div', 'gchips gshop-tabs ghow-tabs'), main = el('div', 'gshop-main ghow');
    for (const x of Object.keys(T)) { const c = el('button', 'gchip' + (x === k ? ' on' : ''), T[x][0] + ' ' + this.t('hw_' + x)); c.type = 'button'; c.dataset.tab = x; c.addEventListener('click', () => { if (x !== k) this.howTo(x, back); }); tabs.append(c); }
    const [, pic, icons, show] = T[k], top = el('div', 'ghow-top'), im = el('img', 'ghow-pic'), side = el('div', 'ghow-side'); im.alt = ''; im.decoding = 'async'; im.src = pic + (this.o.bust || '');
    side.append(el('p', 'gtext ghow-n', this.t('hn_' + k)));
    if (show && this.o.howShow) { const go = el('button', 'gbtn gsmallbtn', '👉 ' + this.t('guide_show')); go.type = 'button'; go.dataset.how = k; go.addEventListener('click', () => this.o.howShow(k)); side.append(go); }
    const way = el('div', 'gwway ghow-way'), I = icons.split(' '); this.t('hs_' + k).split('|').forEach((w, i) => { const s = el('div', 'gwway-s'); s.append(I[i] === 'C' ? el('span', 'gwway-e gcoin') : el('span', 'gwway-e', I[i]), el('span', 'gwway-t', w)); if (i && k !== 'more') way.append(el('span', 'gwway-a', '›')); way.append(s); });
    top.append(im, side); main.append(top, way); rail.append(tabs); wrap.append(rail, main); body.append(wrap);
    const on = tabs.querySelector('.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  settings(at) {
    const g = this.g, body = this.open('settings', this.t('settings'));
    const wrap = el('div', 'gshop-wrap gset-wrap'), rail = el('div', 'gshop-rail'), main = el('div', 'gshop-main gset-main'), tabs = el('div', 'gchips gshop-tabs gset-tabs');
    const SEC = [['game', '⚙️', 'set_sec_game'], ['acct', '☁️', 'acct_t'], ['farm', '🏡', 'set_sec_farm'], ['about', 'ℹ️', 'set_sec_about']], sec = {};
    for (const [k, icon, word] of SEC) {
      const c = el('button', 'gchip' + (k === (at || 'game') ? ' on' : '')); c.type = 'button'; c.dataset.tab = k; c.append(el('span', 'gset-ic', icon), el('span', 'gset-w', ' ' + this.t(word)));      // (upright, the picture over the name: four tabs in a row on every phone)
      c.addEventListener('click', () => { const S = sec[k]; if (S) { this.setScroll = true; S.scrollIntoView({ block: 'start' }); for (const x of tabs.children) x.classList.toggle('on', x === c); setTimeout(() => { this.setScroll = false; }, 120); } });
      tabs.append(c);
      const S = sec[k] = el('section', 'gset-sec gset-' + k); S.dataset.sec = k; S.append(el('h3', 'gset-h', icon + ' ' + this.t(word))); main.append(S);
    }
    rail.append(tabs); wrap.append(rail, main); body.append(wrap);
    const lit = () => {                                    // (the section in view: its name lit up on the left)
      if (this.setScroll) return;
      const box = (main.scrollHeight > main.clientHeight + 4 && getComputedStyle(main).overflowY !== 'visible' ? main : body).getBoundingClientRect();
      const by = box.top + (getComputedStyle(rail).position === 'sticky' && rail.parentElement && !main.contains(rail) && main.scrollHeight <= main.clientHeight + 4 ? rail.getBoundingClientRect().height : 0);      // (upright the names sit on top: count from under them)
      let cur = SEC[0][0]; for (const [k] of SEC) if (sec[k].getBoundingClientRect().top <= by + Math.min(60, box.height * 0.3)) cur = k;
      if (main.scrollTop + main.clientHeight >= main.scrollHeight - 4 && main.scrollHeight > main.clientHeight + 4) cur = SEC[SEC.length - 1][0];
      for (const x of tabs.children) x.classList.toggle('on', x.dataset.tab === cur);
    };
    main.addEventListener('scroll', lit, { passive: true }); body.addEventListener('scroll', lit, { passive: true });
    { const hb = el('button', 'gbtn ghow-btn', '💡 ' + this.t('how_t')); hb.type = 'button'; hb.dataset.howto = '1'; hb.addEventListener('click', () => this.howTo()); sec.game.append(hb); }
    let b = sec.game;
    const group = (where, cls, icon, title) => { const c = el('div', 'gcard gset-card ' + cls); if (title) { const hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', icon), el('span', 'gcard-t', title)); c.append(hd); } where.append(c); return c; };
    b = group(sec.game, 'gset-lang', '🌍', '');
    const langRow = el('div', 'grow'); langRow.append(el('span', 'glabel', this.t('settings_lang')));
    langRow.append(langPicker(g.lang, l => { g.setLang(l); if (this.o.reload) this.o.reload(); })); b.append(langRow);
    // the music and the farm's sounds (sound.js): each on or off, at once (Audrey, 28 Oct: the music "Now and then"; 29 Oct:
    // her own hens chatting)
    b = group(sec.game, 'gset-sound', '🎵', '');
    for (const [key, cls, isOn, set, tell] of [['settings_music', 'gmusic', () => g.musicOn(), on => g.setMusic(on), 'music'], ['settings_sounds', 'gsounds', () => g.soundsOn(), on => g.setSounds(on), 'sounds']]) {
      const row = el('div', 'grow ' + cls); row.append(el('span', 'glabel', this.t(key)));
      const ch = el('div', 'gchips');
      for (const on of [true, false]) {
        const c = el('button', 'gchip' + (isOn() === on ? ' on' : ''), this.t(on ? 'music_on' : 'music_off')); c.type = 'button';
        c.addEventListener('click', () => { if (isOn() === on) return; set(on); for (const x of ch.children) x.classList.toggle('on', x === c); if (this.o[tell]) this.o[tell](on); });
        ch.append(c);
      }
      row.append(ch); b.append(row);
    }
    b.append(el('p', 'gnote gsound-note', this.t('settings_music_note')));
    { const tb = el('button', 'gbtn galt gsmallbtn gsound-test', '🔊 ' + this.t('sound_test')), tn = el('p', 'gnote gsound-res'); tb.type = 'button'; tn.hidden = true;      // (a way to check the sound is alive: two notes, and a word on what to look at if they aren't heard)
      tb.addEventListener('click', () => { const r = this.o.soundTest ? this.o.soundTest() : 'none'; tn.textContent = this.t(r === 'running' ? 'sound_test_ok' : r === 'none' ? 'sound_test_none' : 'sound_test_wait'); tn.hidden = false; dg.textContent = ''; setTimeout(() => { if (dg.isConnected) dg.textContent = this.o.soundDiag ? this.o.soundDiag() : ''; }, 1200); });
      const dg = el('p', 'gnote gsound-diag'); b.append(tb, tn, dg); }
    // Easier timing (13 Dec 2026, the January update): more time for every timed tap (easy.js); on or off, at once
    { const c = group(sec.game, 'gset-easy', '⏱️', ''), row = el('div', 'grow geasy'), ch = el('div', 'gchips'); row.append(el('span', 'glabel', this.t('settings_easy')));
      for (const on of [true, false]) { const x = el('button', 'gchip' + (g.easyOn() === on ? ' on' : ''), this.t(on ? 'music_on' : 'music_off')); x.type = 'button'; x.dataset.easy = on ? '1' : '0';
        x.addEventListener('click', () => { if (g.easyOn() === on) return; g.setEasy(on); for (const y of ch.children) y.classList.toggle('on', y === x); if (this.o.easy) this.o.easy(on); }); ch.append(x); }
      row.append(ch); c.append(row, el('p', 'gnote geasy-note', this.t('settings_easy_note'))); }
    if (this.o.notes && this.o.notes.on) group(sec.game, 'gset-notes', '🔔', '').append(...this.notesRow());      // (the store app: its reminders, notify.js)
    if (IAP_DEMO || this.o.pay) { const c = el('div', 'gcard giap-restore'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '🧾'), el('span', 'gcard-t', this.dt('restore_t'))); const r = el('button', 'gbtn galt gsmallbtn', this.dt('restore')); r.type = 'button'; if (this.o.pay) r.addEventListener('click', () => this.o.pay.restore()); c.append(hd, el('p', 'gnote', this.dt(this.o.pay ? 'restore_real' : 'restore_note')), r); this.restoreCard = c; } else this.restoreCard = null;
    if (this.o.ads && this.o.ads.on && this.o.ads.privacy) {      // (the free-coins videos: Google's ad privacy choices, where the law asks Google to offer them)
      const c = el('div', 'gcard gadchoices'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '🎬'), el('span', 'gcard-t', this.t('ad_choices_t')));
      const go = el('button', 'gbtn galt gsmallbtn', this.t('ad_choices')); go.type = 'button';
      go.addEventListener('click', async () => { go.disabled = true; await this.o.ads.choices(); go.disabled = false; });
      c.append(hd, el('p', 'gnote', this.t('ad_choices_l')), go); sec.about.append(c);
    }
    b = sec.acct;
    if (this.o.account && this.o.account.on) b.append(this.accountCard());
    b.append(el('p', 'gnote gset-here', this.t('saved_here')));
    // the farm code: copy it (iPhone only lets a page copy straight from the tap, so the clipboard is handed a promise of
    // the code rather than waiting for it); shown to select by hand if copying isn't allowed; paste one and load it (two
    // taps: it replaces this farm)
    const card = el('div', 'gcard gcode'), hd = el('div', 'gcard-h'); hd.append(el('span', 'gemoji', '🔑'), el('span', 'gcard-t', this.t('code_t'))); card.append(hd, el('p', 'gnote', this.t(window.__ffApp === true ? 'code_how_app' : 'code_how')));
    const copy = el('button', 'gbtn gsmallbtn gcode-copy', this.t('code_copy')); copy.type = 'button'; card.append(copy);
    const shown = el('textarea', 'gcodebox gcode-out'); shown.readOnly = true; shown.rows = 3; shown.hidden = !this.codeShown; shown.value = this.codeShown || ''; shown.setAttribute('aria-label', this.t('code_t'));
    shown.addEventListener('focus', () => shown.select()); card.append(shown);
    copy.addEventListener('click', async () => {
      let copied = false; const pc = g.farmCode();
      try {
        if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': pc.then(c => new Blob([c], { type: 'text/plain' })) })]);
        else await navigator.clipboard.writeText(await pc);
        copied = true;
      } catch (e) { try { await navigator.clipboard.writeText(await pc); copied = true; } catch (e2) { /* (shown to copy by hand) */ } }
      this.codeShown = await pc; shown.value = this.codeShown; shown.hidden = false;
      if (this.o.say) this.o.say(this.t(copied ? 'code_copied' : 'code_select'));
    });
    const paste = el('textarea', 'gcodebox gcode-in'); paste.rows = 3; paste.placeholder = this.t('code_paste'); paste.setAttribute('aria-label', this.t('code_paste'));
    paste.autocomplete = 'off'; paste.setAttribute('autocapitalize', 'off'); paste.spellcheck = false; paste.value = this.codeDraft || '';
    paste.addEventListener('input', () => { this.codeDraft = paste.value; });
    let loadSure = false;
    const load = el('button', 'gbtn gsmallbtn gcode-load', this.t('code_load')); load.type = 'button';
    load.addEventListener('click', async () => {
      if (!paste.value.trim()) return;
      if (!loadSure) { loadSure = true; load.textContent = this.t('code_load_sure'); load.classList.add('gdanger'); setTimeout(() => { loadSure = false; load.textContent = this.t('code_load'); load.classList.remove('gdanger'); }, 4000); return; }
      const r = await g.loadCode(paste.value);
      if (!r) { if (this.o.say) this.o.say(this.t('code_bad')); return; }
      if (r.old) { if (this.o.say) this.o.say(this.t('code_old')); return; }
      this.codeDraft = ''; if (this.o.loaded) this.o.loaded();
    });
    card.append(paste, load, el('p', 'gnote', this.t('code_note'))); b.append(card);
    if (this.restoreCard) b.append(this.restoreCard);
    b = sec.farm;
    // the first game (only if its farm is on this phone): the way to it, in classic/ beside the 3D game's own folder
    if (firstGameKept()) {
      const fc = el('div', 'gcard gfirst'), fh = el('div', 'gcard-h'); fh.append(el('span', 'gemoji', '🐔'), el('span', 'gcard-t', this.t('first_t'))); fc.append(fh, el('p', 'gnote', this.t('first_how')));
      const open = el('button', 'gbtn gsmallbtn gfirst-open', this.t('first_open')); open.type = 'button';
      open.addEventListener('click', () => { location.href = new URL('../classic/', document.baseURI).href; });
      fc.append(open); b.append(fc);
    }
    const st = el('button', 'gbtn galt gstory-again', this.t('settings_story')); st.type = 'button';
    st.addEventListener('click', () => { this.close(); this.story(); });
    sec.farm.insertBefore(st, sec.farm.children[1] || null);
    b = group(sec.farm, 'gset-again', '🌱', '');
    if (g.edited) b.append(el('p', 'gnote gwarn', this.t('settings_edited')));
    let sure = false;
    const fresh = el('button', 'gbtn galt', this.t('settings_new')); fresh.type = 'button'; fresh.dataset.fresh = '1';      // (gametest.mjs finds it by this: Settings' four sections put other buttons first)
    fresh.addEventListener('click', () => {
      const A = this.o.account && this.o.account.user ? this.o.account : null;      // (signed in: the new farm replaces the one online too)
      if (!sure) { sure = true; fresh.textContent = this.t(A ? 'acct_new_sure' : 'settings_new_sure'); fresh.classList.add('gdanger'); setTimeout(() => { sure = false; fresh.textContent = this.t('settings_new'); fresh.classList.remove('gdanger'); }, 4000); return; }
      if (A) A.freshFarm();
      g.wipe(); if (this.o.reload) this.o.reload();
    });
    b.append(fresh);
    b = group(sec.about, 'gset-info', 'ℹ️', '');
    if (this.o.version) { const v = el('p', 'gnote gver', this.t('settings_version', { v: this.o.version })); let taps = 0, at = 0;      // (three quick taps on it: the smoothness readout, to check the frame rate on a phone: 2 Dec 2026)
      v.addEventListener('click', () => { const t = performance.now(); taps = t - at < 600 ? taps + 1 : 1; at = t; if (taps >= 3 && this.o.fps) { taps = 0; this.o.fps(); } }); b.append(v); }
    if (this.o.picDiag) { const pd = el('p', 'gnote gsound-diag gpic-diag', this.o.picDiag()); b.append(pd); }      // (how sharp the picture is drawn just now, and how smoothly: for telling Claude, 13 Nov 2026)
    const links = el('p', 'gnote glinks'); links.append(this.privacyLink(), document.createTextNode(' · '), this.licencesLink());
    b.prepend(links); b.append(this.credits());
    if (at && at !== 'game' && sec[at]) requestAnimationFrame(() => { this.setScroll = true; sec[at].scrollIntoView({ block: 'start' }); setTimeout(() => { this.setScroll = false; }, 120); });
  }
  // thanks to whose music and sounds these are (audio/CREDITS.txt); the peacock's recording (CC BY 4.0) asks for its
  // credit where players see it: its recordist and the licence, each a link
  credits() {
    const p = el('p', 'gnote gcredits'), link = (txt, href) => { const a = el('a', 'glink', txt); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; };
    const parts = { music: 'Komiku, Rafael Krux', sounds: 'Joseph Sardin (BigSoundBank), U.S. National Park Service',
      peacock: link('Keith Selmes', 'https://freesound.org/s/397357/'), lic: link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/') };
    for (const bit of this.t('credits').split(/(\{\w+\})/)) {
      const k = bit.match(/^\{(\w+)\}$/); p.append(k ? (parts[k[1]] ?? '') : bit);
    }
    return p;
  }
}

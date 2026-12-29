// The game's languages (release 7; Audrey, 29 Oct: "Go for your recommendation but I will not have any native speaker
// reviewing it": German, Spanish, Portuguese (Brazil) and Italian after English and French; Japanese next, then Korean
// and Chinese). English and French are written in the code itself, beside each other ([English, French] pairs and
// game.js TEXT.en / TEXT.fr); each other language is a pack (lang/<code>.js: text and textF, game.js's words by key;
// words, every [English, French] pair's by its id; pers, the personalities). A word missing from a pack is English.
// Every pair is registered here with an id (register), so tr(lang, id) finds it in any language, and the translation
// catalogue (lang/catalogue.mjs) can list them all.
import de from './lang/de.js';
import es from './lang/es.js';
import pt from './lang/pt.js';
import it from './lang/it.js';

export const LANGS = ['en', 'fr', 'de', 'es', 'pt', 'it'];
export const LANG_NAME = { en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português', it: 'Italiano' };
export const LOCALE = { en: 'en-GB', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', pt: 'pt-BR', it: 'it-IT' };
export const PACKS = { de, es, pt, it };
// the languages there are words for (a pack still empty isn't offered)
export const READY = LANGS.filter(l => l === 'en' || l === 'fr' || (PACKS[l] && PACKS[l].text && Object.keys(PACKS[l].text).length));
export const langOk = l => (READY.includes(l) ? l : 'en');
// the phone's own language, if the game speaks it (else English)
export function phoneLang() {
  const list = typeof navigator !== 'undefined' ? (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language]) : [];
  for (const l of list) { const c = String(l || '').toLowerCase().slice(0, 2); if (READY.includes(c)) return c; }
  return 'en';
}
// a page's language from its address (the test pages: ?lang=de)
export const urlLang = () => (typeof location !== 'undefined' ? langOk(new URLSearchParams(location.search).get('lang') || 'en') : 'en');

const REG = {};
// a table of [English, French] pairs (or nested tables of them) under a prefix: 'say' + { hi: [...] } -> 'say.hi'
export function register(prefix, table) {
  for (const [k, v] of Object.entries(table)) {
    const id = prefix + '.' + k;
    if (Array.isArray(v) && typeof v[0] === 'string') REG[id] = v;
    else if (v && typeof v === 'object' && !Array.isArray(v)) register(id, v);
  }
  return table;
}
// a word in a language: the pack's, or the pair's French, or its English
// (14 Dec 2026: the farmer's sayings, say.*, are kept with a language's text, not its words: looked for there too. Before,
// German, Spanish, Italian and Portuguese players saw his bubbles in English)
export function tr(lang, id, vars) {
  const a = REG[id];
  let s = !a ? id : lang === 'fr' ? (a[1] ?? a[0]) : lang === 'en' ? a[0] : ((PACKS[lang] && ((PACKS[lang].words && PACKS[lang].words[id]) ?? (PACKS[lang].text && PACKS[lang].text[id]))) ?? a[0]);
  if (vars) s = elide(lang, s, vars).replace(/\{(\w+)\}/g, (m, x) => (vars[x] !== undefined ? vars[x] : m));
  return lang === 'fr' ? frSpaces(s) : lang === 'de' ? deIn(s) : s;
}
// German: a time after "in" takes the dative ("Reif in einer Stunde", "in 2 Tagen", not "in eine Stunde", "in 2 Tage"): 28 Nov
// 2026, the tablet play-through (Greta): "♥ in eine Stunde" on a coop's card; howLong's words are said bare elsewhere
export function deIn(w) { return w.replace(/\bin eine Stunde\b/g, 'in einer Stunde').replace(/\bin 1 Tag\b/g, 'in einem Tag').replace(/\bin (\d+) Tage\b/g, 'in $1 Tagen'); }
// French: the space before ! ? : ; » and after « that never breaks, so a "!" is never left alone on a line (28 Nov 2026,
// the tablet play-through: "Nouvelle race : Poule soie blanche" then "!" by itself under it)
// (the automated checks read the plain spaces their words were written with, unless the page asks with ?nbsp, as the
// play-through, the card audit and hintcheck.mjs do; nothing to draw outside a browser)
const NBSP = typeof document !== 'undefined' && (!navigator.webdriver || /[?&]nbsp\b/.test(location.search));
export function frSpaces(w) { return NBSP ? w.replace(/ ([!?:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0') : w; }
// French before a name that starts with a vowel or an h: "d’Olive", "d’Arthur", "qu’Ivy", not "de Olive" (8 Nov 2026,
// from the play-through): "de {name}" / "que {name}" in the phrase become "d’{name}" / "qu’{name}" for such a name
export function elide(lang, s, vars) {
  if (lang !== 'fr' || !vars) return s;
  return s.replace(/(^|[\s«(])(de|que) \{(\w+)\}/g, (m, a, w, k) => (typeof vars[k] === 'string' && /^[aeiouyàâéèêîôûh]/i.test(vars[k]) ? a + w.slice(0, -1) + '’{' + k + '}' : m));
}
export const registered = () => REG;
// an ordinal ("1st", "1er", "1.", "1.º"): in each language, for a hen (sexF) or a rooster
export function ordinal(lang, n, sexF = false) {
  if (lang === 'fr') return n === 1 ? (sexF ? '1re' : '1er') : n + 'e';
  if (lang === 'de') return n + '.';
  if (lang === 'es') return n + (sexF ? '.ª' : '.º');
  if (lang === 'pt' || lang === 'it') return n + (sexF ? 'ª' : 'º');
  return n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');
}

// (29 Dec 2026: French numbers are spaced with a very thin space the game's lettering doesn't have, "1217": an ordinary one, "1 217")
{ const f = Number.prototype.toLocaleString; if (!f.ff) { const g = function (...a) { return f.apply(this, a).replace(/\u202f/g, '\u00a0'); }; g.ff = true; Object.defineProperty(Number.prototype, 'toLocaleString', { value: g, configurable: true, writable: true }); } }

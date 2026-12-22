// The player's age band (26 Nov 2026, the launch review; Audrey: "Fix all 4, then UK + US"): the US app store age laws
// (Texas since 4 June 2026, California from 1 January 2027), COPPA (players under 13) and the UK Children's code.
// What it decides: a player under 13 gets no sign-in (no name or email collected: My account says it's for 13 and over)
// and only child-directed videos (ads.js); everyone plays everything else the same.
// Where it comes from, in this order:
//   - in the app, where the law asks for it here (the US states' app store laws), Apple's age range
//     (app/ios/App/App/FFAgePlugin.swift), at each start (atStart): under 13 / 13-17 / adult from its bounds; not shared
//     there: under 13 (the safe side) until it is;
//   - else a neutral question (gameui.js ageAsk), asked only when it's first needed (before a sign-in or a video): the year
//     they were born, no year picked to begin with, nothing saying which answer opens what. A year that may make them 13:
//     under 13 (the safe side).
// Kept on this phone apart from the farm (AGE_KEY: a new farm doesn't ask again, so a child can't answer again to get
// round it), as the band only, never the year; checked when read. window.__fakeAge stands in for Apple's in the tests.
// Apple's answer is never kept (22 Dec 2026, Audrey: "Yes, next version": Texas asks age data from the store to be
// deleted once used): held in memory for this run only (this.apple), asked again at each start; one kept by an older
// version is wiped when read.
// The US safety net (22 Dec 2026, Audrey: "Yes"): California's law starts on 1 January 2027 and Apple hasn't said that its
// "the law asks for it here" covers it. So from US_FROM, in the app on the American App Store, when Apple says nothing is
// required, its age range is asked for all the same (inUS): the App Store's country is all the app knows, not the state.
// Not shared there: nothing assumed (the year is asked when it's needed), and not asked again for 30 days (US_KEY: a date
// only). Take it out once Apple says California is covered.
// Players in Canada (13 Dec 2026, the January update; Audrey, 6 Dec: "Ok with your recommendation"): Quebec's law asks a
// parent's consent under 14, and bans adverts aimed at children under 13. So in Canada no sign-in under 14 (a fourth band,
// 'young': 13, or a year that may still make them 13) and no free-coins videos at all under 13. In Canada: the App Store's
// country (the app: store.js, its storefront), or the phone's time zone or region set to Canada; once seen, kept (`ca`
// with the band), so a changed clock can't get round it. Where they are is never sent anywhere.
export const AGE_KEY = 'ff3d.age';
export const US_KEY = 'ff3d.ageus', US_FROM = Date.UTC(2027, 0, 1), US_AGAIN = 30 * 864e5;
const BANDS = ['child', 'young', 'teen', 'adult'];
function read() {
  try {
    const v = JSON.parse(localStorage.getItem(AGE_KEY) || 'null');
    if (!v || typeof v !== 'object') return null;
    const ca = v.ca === true;                           // (seen in Canada once: kept even before an age is known)
    if (!BANDS.includes(v.b) || !['apple', 'asked', 'law'].includes(v.by)) return ca ? { b: null, by: null, ca } : null;
    return ca ? { b: v.b, by: v.by, ca } : { b: v.b, by: v.by };
  } catch (e) { return null; }
}
function plugin() {
  if (typeof window === 'undefined') return null;
  if (window.__fakeAge) return window.__fakeAge;      // (the tests: { hello(), required(), range() })
  const C = window.Capacitor;
  if (window.__ffApp !== true || !C || !C.isNativePlatform || !C.isNativePlatform() || !C.nativePromise) return null;
  const call = m => o => C.nativePromise('FFAge', m, o || {});
  return { hello: call('hello'), required: call('required'), range: call('range') };
}
// an age from a birth year, on the safe side: born this year minus 13 may still be 12, so a child; minus 14 may be 13
// (young: under 14 for Canada); minus 18 may be 17
export const bandOfYear = (y, now = new Date()) => { const a = now.getFullYear() - y; return a <= 13 ? 'child' : a <= 14 ? 'young' : a <= 18 ? 'teen' : 'adult'; };
export const bandOfRange = r => (r.lower == null || r.lower < 13 ? 'child' : r.lower < 14 ? 'young' : r.lower >= 18 ? 'adult' : 'teen');
// Canada from the phone itself (the website, or the app before the App Store answers): its time zone, or its region
const CA_ZONES = /^(America\/(Toronto|Montreal|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Glace_Bay|Goose_Bay|Whitehorse|Dawson|Dawson_Creek|Fort_Nelson|Creston|Cambridge_Bay|Inuvik|Iqaluit|Rankin_Inlet|Resolute|Swift_Current|Thunder_Bay|Nipigon|Rainy_River|Pangnirtung|Yellowknife|Atikokan|Blanc-Sablon|Coral_Harbour)|Canada\/.+)$/;
export function phoneInCanada() {
  if (typeof Intl === 'undefined' || typeof navigator === 'undefined') return false;
  let tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* */ }
  const langs = [...(navigator.languages || []), navigator.language || ''];
  return CA_ZONES.test(tz) || langs.some(l => /^[a-z]{2,3}[-_]CA$/i.test(String(l)));
}

export class Age {
  constructor() { this.started = new Promise(ok => { this.didStart = ok; }); this.usAsked = false; this.law = false; this.P = plugin(); this.st = read(); this.apple = null; if (this.st && this.st.by === 'apple') { this.st = this.st.ca ? { b: null, by: null, ca: true } : null; this.save(); } this.api = false; this.ready = this.P ? this.P.hello().then(r => { this.api = !!(r && r.api); }, () => {}) : Promise.resolve(); if (phoneInCanada()) this.where(true); }
  band() { return this.apple || (this.st ? this.st.b : null); }
  child() { return this.band() === 'child'; }
  // in Canada (seen once: kept); where(true) from the App Store's country or the phone's own settings
  canada() { return !!(this.st && this.st.ca); }
  where(ca) { if (!ca || this.canada()) return; this.st = { ...(this.st || { b: null, by: null }), ca: true }; this.save(); }
  // what the band decides: no sign-in under 13 (under 14 in Canada); no free-coins videos under 13 in Canada
  noAccount() { const b = this.band(); return b === 'child' || (b === 'young' && this.canada()); }
  noVideos() { return this.canada() && this.child(); }
  accountAge() { return this.canada() ? 14 : 13; }
  save() { try { if (this.st) localStorage.setItem(AGE_KEY, JSON.stringify(this.st)); else localStorage.removeItem(AGE_KEY); } catch (e) { /* */ } }
  keep(b, by) { if (by === 'apple') { this.apple = b; return b; } this.st = this.canada() ? { b, by, ca: true } : { b, by }; this.save(); return b; }      // (Apple's: this run only)
  // at the app's start: where the law asks for it here, Apple's age range now (the system's own sheet); where it isn't
  // shared there, under 13 (the safe side, until Apple shares it)
  async atStart() { try { await this.start(); } finally { this.didStart(); } }
  async start() {
    await this.ready;
    if (!this.P || !this.api) return;                   // (asked at every start there: Apple's answer may have changed; it keeps it, so no sheet each time)
    const r = await this.P.required().catch(() => null);
    if (!r || !r.required) return;
    this.law = true;
    const b = await this.fromApple();
    if (!b && !this.band()) this.keep('child', 'law');
  }
  // on the American App Store, Apple silent about the law here (after atStart): asked all the same, from 2027; true if asked
  async inUS(now = Date.now()) {
    await this.started;                                  // (never two of Apple's sheets at once)
    if (!this.P || !this.api || this.law || this.apple || this.usAsked || now < US_FROM) return false;
    this.usAsked = true;                                // (once a run: the shop's "Try again" asks the country again)
    let no = 0; try { no = +localStorage.getItem(US_KEY) || 0; } catch (e) { /* */ }
    if (no > 0 && no <= now && now - no < US_AGAIN) return false;
    const r = await this.P.range().catch(() => null);
    if (r && r.status === 'sharing') { this.keep(bandOfRange(r), 'apple'); try { localStorage.removeItem(US_KEY); } catch (e) { /* */ } }
    else if (r && r.status === 'declined') try { localStorage.setItem(US_KEY, String(now)); } catch (e) { /* */ }
    return true;
  }
  async fromApple() {
    if (!this.P || !this.api) return null;
    const r = await this.P.range().catch(() => null);
    return r && r.status === 'sharing' ? this.keep(bandOfRange(r), 'apple') : null;
  }
  fromYear(y) { return Number.isInteger(y) && y > 1900 && y <= new Date().getFullYear() ? this.keep(bandOfYear(y), 'asked') : null; }
}

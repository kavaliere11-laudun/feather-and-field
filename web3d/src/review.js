// Apple's own rating stars ("Enjoying Feather & Field?", one to five stars), asked for after a win (14 Dec 2026, Audrey:
// "Ask for a rating after a win", her yes to the rules): a rosette at a show or a first place at the Sunday games, once
// its card is closed, never during a game; once the farm has been played on 3 different days; at most once in 4 months
// (game.js REVIEW; Apple itself shows it at most 3 times a year, and may not show it at all); never for a player under 13
// (age.js); the iPhone and iPad app only (the website has no store). Nothing about the answer comes back to the game.
function plugin() {
  if (typeof window === 'undefined') return null;
  if (window.__fakeReview) return window.__fakeReview;      // (the tests: { ask() })
  const C = window.Capacitor;
  if (window.__ffApp !== true || !C || !C.isNativePlatform || !C.isNativePlatform() || !C.nativePromise) return null;
  return { ask: () => C.nativePromise('FFReview', 'ask', {}) };
}
export function makeReview(game, age) {
  let asking = false;
  return {
    // a win's card just closed: the stars if they're due (true when asked)
    async won(now = Date.now()) {
      const P = plugin();
      if (!P || asking || !game.data || !game.reviewDue(now)) return false;
      try { if (age && age.band && age.band() === 'child') return false; } catch (e) { return false; }
      asking = true;
      try { game.reviewAsked(now); await P.ask(); return true; } catch (e) { return false; } finally { asking = false; }
    },
  };
}

// Easier timing (13 Dec 2026; Audrey, 6 Dec: an "Easier timing" setting for the first update, for players who need more time):
// a switch in Settings (game.js easyOn, saved with the farm as `easy`, checked); when on, more time for every timed tap:
// the track dash runs at 0.8 of its speed (slow motion, the same course), the obstacle course's green moment wider, fishing's
// green bigger and its marker slower, the grooming game's places 15 seconds each (10)
let src = () => false;      // (where the switch is read: the farm's save, set by main.js, so a farm loaded later counts at once)
export const EASY = { get on() { try { return !!src(); } catch (e) { return false; } }, arcade: 0.8, train: [0.16, 0.08], fish: { green: 1.45, sweep: 1.35, gMax: 0.62 }, groom: 1.5 };
export const easyFrom = fn => { src = fn; };
// (each game asks here, so the change is in one place and the tests can read it)
export const easyFight = f => EASY.on ? { ...f, green: Math.min(EASY.fish.gMax, Math.max(f.green, f.green * EASY.fish.green)), sweep: f.sweep * EASY.fish.sweep } : f;      // fishing: { green, sweep }
export const easyGreen = g => EASY.on ? [Math.max(0.35, g[0] - EASY.train[0]), g[1] + EASY.train[1]] : g;      // a run's green moment [from, to]
export const easyDt = dt => EASY.on ? dt * EASY.arcade : dt;      // the track dash's time
export const easyGroom = secs => EASY.on ? Math.round(secs * EASY.groom) : secs;      // the grooming game's seconds a place

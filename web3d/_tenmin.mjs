// A new player's first ten minutes, by the game's own rules (src/game.js): every XP and where it came from (25 Dec 2026: Audrey's
// sister at level 6 in about ten minutes). node _tenmin.mjs [verbose]
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
let NOW = Date.UTC(2026, 11, 25, 14, 0); Date.now = () => NOW;
const G = await import('./src/game.js'); const g = new G.Game(null); g.newFarm({ lang: 'fr', look: 'f', name: 'Sim' });
const D = g.data, by = {}; D.wheat.x = 0; D.wheat.z = 0;
const real = D.xp || 0; let last = real;
const did = (k, f) => { let r; try { r = f(); } catch (e) { r = 'ERR ' + e.message; } const d = g.data.xp - last; if (d) by[k] = Math.round((by[k] || 0) + d); last = g.data.xp; NOW += 4000; return r; };
console.log('birds', D.birds.map(b => b.name + ' trust ' + b.trust + ' lv ' + g.trustLevel(b) + ' train ' + g.canTrain(b)).join(' | '), '| coins', D.coins, '| eggs', D.coops[0].eggs);
console.log(Object.getOwnPropertyNames(G.Game.prototype).filter(n => /guide|collect|fill|feed|sow|claim|job|mile|fish|enter|train|run|trick|teach|hunt|cuddle|order|gift|find|egg/i.test(n)).join(' '));
export { g, D, by, did, G }; export const fwd = ms => { NOW += ms; };
import fs from 'fs';
const day = NOW, L = () => g.level, log = [];
const mark = s => log.push(`${s}: ${Math.round(g.data.xp)} XP, niveau ${L()}, ${g.data.coins} pièces`);
const C = () => g.data.coops[0], hens = () => g.data.birds.filter(b => b.sex === 'h');
const job = (k, n) => did('job-count', () => g.job && g.job(k, n)), jobsClaim = () => { g.jobs().list.forEach((j, i) => { if (j.got >= j.n && !j.paid) did('jobs', () => g.claimJob(i)); }); };
const miles = () => { for (const id of G.MILE_IDS) while (g.mileReached(id) > g.mileClaimed(id)) { const r = did('goals', () => g.claimMile(id)); if (!r || typeof r === 'string') { console.log('mile', id, r); break; } } };
const guide = k => did('first-day guide', () => g.guideDid(k)), gifts = () => { for (let i = 2; i <= L(); i++) { if ((g.data._g || 1) < i) { g.data.coins += G.levelGift(i); g.data._g = i; } } };
const eggs = n => { C().eggs += n; const r = did('eggs', () => g.collect(C().id)); job('eggs', n); return r; };
console.log('jobs of the day', JSON.stringify(g.jobs().list));
g.guideStart(); eggs(1); guide('eggs'); did('feeding', () => g.fillFeeder(C().id)); job('feed', 1); guide('feed');
const sw = did('wheat', () => g.sowWheat()); job('sow', 1); guide('sow'); for (const b of g.data.birds) { const r = did('cuddles', () => g.cuddle(b.id)); job('cuddle', 1); } guide('cuddle'); guide('jobs'); guide('shop'); mark('first day guide done (~3 min)'); gifts();
jobsClaim(); miles(); mark('day\'s jobs and goals'); gifts();
eggs(1);
did('fishing', () => g.fishGift()); const FN = +(process.env.FISH || 8); let kinds = 0, nf = 0;
const ids = G.FISH_IDS.filter(k => G.FISH_RULES[k].water === 'pond' && G.FISH_RULES[k].rare === 0), W = ids.map(k => G.FISH_RULES[k].w), tot = W.reduce((a, b) => a + b, 0);
if (L() >= 2) for (let n = 0; n < FN; n++) { let x = Math.random() * tot, k = 0; while (x >= W[k] && k < ids.length - 1) x -= W[k++]; g.bite = { id: ids[k], cm: 20, water: 'pond', rare: 0 }; const r = did('fishing', () => g.landFish()); if (r.first) kinds++; nf++; if (g.tallyAdd) g.tallyAdd('fish', 1, false); g.data.coins += r.worth; }
did('assisted tasks', () => g.learnDid('fish', true)); miles(); gifts(); mark(nf + ' fish, ' + kinds + ' kinds');
const h = hens()[0]; did('assisted tasks', () => g.learnDid('show', true)); did('hunt', () => g.huntOpen() && g.huntFind && (g.data.xp += 3)); gifts(); mark('a show, the hunt');
for (const id of ['flowers']) if (L() >= G.DECOR[id].level && g.data.coins >= G.DECOR[id].price) { g.data.coins -= G.DECOR[id].price; did('decorations', () => { g.data.xp += G.decorXp(id); }); } jobsClaim(); miles(); gifts(); mark('decorations');
console.log(log.join('\n')); console.log(by, 'niveau 6 à', G.xpFor(6), 'XP');

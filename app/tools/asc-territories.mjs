// New countries for the game (14 Dec 2026, Audrey: "Australia + New Zealand now (Recommended)", after the check of each
// country's rules): app/store/territories.json "add" (Apple's three-letter codes) made available in App Store Connect, the
// app itself; then, read only, whether each thing to buy is sold there too. Run in the workflow's asc-territories job (a
// push whose message has [asc-territories]) with the key from the repository's secrets; prints only states, never the key;
// takes nothing away, submits nothing.
import crypto from 'node:crypto';
import fs from 'node:fs';
const { ASC_KEY_ID: kid, ASC_ISSUER_ID: iss, ASC_KEY_P8: p8 } = process.env;
const ADD = JSON.parse(fs.readFileSync(new URL('../store/territories.json', import.meta.url), 'utf8')).add.filter(x => /^[A-Z]{3}$/.test(x));
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const head = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: now, exp: now + 900, aud: 'appstoreconnect-v1' });
const token = head + '.' + crypto.sign('sha256', Buffer.from(head), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url');
const api = async (path, method = 'GET', body) => {
  const r = await fetch(path.startsWith('http') ? path : 'https://api.appstoreconnect.apple.com' + path, { method, headers: { Authorization: 'Bearer ' + token, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = r.status === 204 ? {} : await r.json(); if (!r.ok) throw new Error(path.replace(/^https:\/\/[^/]+/, '') + ' ' + r.status + ' ' + JSON.stringify(j.errors?.map(e => e.detail || e.title)));
  return j;
};
const all = async path => { let out = [], inc = [], next = path; while (next) { const j = await api(next); out = out.concat(j.data || []); inc = inc.concat(j.included || []); next = j.links && j.links.next; } return { data: out, included: inc }; };
console.log('to add:', ADD.join(', ') || 'none');
const app = (await api('/v1/apps?filter[bundleId]=com.featherandfield.game')).data[0];
if (!app) { console.log('no app'); process.exit(1); }
const av = await api(`/v1/apps/${app.id}/appAvailabilityV2`);
const tas = await all(`/v2/appAvailabilities/${av.data.id}/territoryAvailabilities?include=territory&limit=200`);
const terr = ta => ta.relationships?.territory?.data?.id;
console.log('the app: listed in', tas.data.length, 'countries, available in', tas.data.filter(x => x.attributes.available).map(terr).join(', '));
for (const code of ADD) {
  const ta = tas.data.find(x => terr(x) === code);
  if (!ta) { console.log(code + ': not in the list: NOT done'); continue; }
  if (ta.attributes.available) { console.log(code + ': already available'); continue; }
  try { await api(`/v1/territoryAvailabilities/${ta.id}`, 'PATCH', { data: { type: 'territoryAvailabilities', id: ta.id, attributes: { available: true } } }); console.log(code + ': made available: done'); }
  catch (e) { console.log(code + ': NOT done:', e.message.slice(0, 300)); }
}
const after = await all(`/v2/appAvailabilities/${av.data.id}/territoryAvailabilities?include=territory&limit=200`);
console.log('the app now available in:', after.data.filter(x => x.attributes.available).map(x => terr(x) + (x.attributes.contentStatuses ? ' (' + x.attributes.contentStatuses.join(' ') + ')' : '')).join(', '));
// the things to buy, read only: sold in the new countries too?
const iaps = await all(`/v1/apps/${app.id}/inAppPurchasesV2?limit=200`);
let missing = 0;
for (const p of iaps.data) {
  try {
    const a = await api(`/v2/inAppPurchases/${p.id}/inAppPurchaseAvailability`);      // (its countries read in pages: Apple gives 50 at most at a time)
    const tl = await all(`/v1/inAppPurchaseAvailabilities/${a.data.id}/availableTerritories?limit=200`);
    const t = new Set(tl.data.map(x => x.id)), lack = ADD.filter(c => !t.has(c));
    if (lack.length) { missing++; console.log('to buy:', p.attributes.productId, '| not sold in', lack.join(', '), '| new countries automatically:', a.data?.attributes?.availableInNewTerritories); }
  } catch (e) { console.log('to buy:', p.attributes.productId, 'could not be read:', e.message.slice(0, 160)); }
}
console.log(iaps.data.length, 'things to buy;', missing ? missing + ' not sold in every new country' : 'all sold in the new countries');

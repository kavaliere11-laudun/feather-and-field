// What each thing to buy costs in each country the game is sold in (14 Dec 2026, Audrey: "What about the prices in
// suisse ?"): read only. For each in-app purchase, its price where it was set by hand (the base country) and the price
// Apple works out for every other country (local money, with that country's tax), from App Store Connect. Run in the
// workflow's asc-status job; prints prices only, never the key; changes nothing.
import crypto from 'node:crypto';
const { ASC_KEY_ID: kid, ASC_ISSUER_ID: iss, ASC_KEY_P8: p8 } = process.env;
if (!kid || !iss || !p8) { console.log('no key in this run'); process.exit(1); }
const WHERE = (process.env.WHERE || 'GBR,USA,AUS,NZL,CHE').split(',');
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
let token = '', tokenAt = 0;
const auth = () => {
  const now = Math.floor(Date.now() / 1000); if (token && now - tokenAt < 600) return token;
  const head = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: now, exp: now + 1100, aud: 'appstoreconnect-v1' });
  token = head + '.' + crypto.sign('sha256', Buffer.from(head), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url'); tokenAt = now; return token;
};
const api = async p => {
  const r = await fetch(p.startsWith('http') ? p : 'https://api.appstoreconnect.apple.com' + p, { headers: { Authorization: 'Bearer ' + auth() } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${p.split('?')[0]} ${r.status} ${JSON.stringify((j.errors || []).map(e => e.detail || e.title))}`);
  return j;
};
const app = (await api('/v1/apps?filter[bundleId]=com.featherandfield.game')).data[0];
const cur = {};
for (const t of WHERE) { try { cur[t] = (await api(`/v1/territories?filter[id]=${t}`)).data?.[0]?.attributes?.currency || '?'; } catch (e) { cur[t] = '?'; } }
console.log('money:', WHERE.map(t => t + ' ' + cur[t]).join(', '));
let iaps = [], next = `/v1/apps/${app.id}/inAppPurchasesV2?limit=50`;
while (next) { const j = await api(next); iaps = iaps.concat(j.data); next = j.links?.next || null; }
const price = (j, t) => {      // (a price list's entry for one country: its price point's customer price)
  const pp = Object.fromEntries((j.included || []).filter(x => x.type === 'inAppPurchasePricePoints').map(x => [x.id, x.attributes]));
  const e = (j.data || []).find(x => x.relationships?.territory?.data?.id === t);
  return e ? pp[e.relationships?.inAppPurchasePricePoint?.data?.id]?.customerPrice : undefined;
};
for (const p of iaps.sort((a, b) => a.attributes.productId.localeCompare(b.attributes.productId))) {
  const row = [];
  try {
    const s = await api(`/v2/inAppPurchases/${p.id}/iapPriceSchedule?include=baseTerritory`);
    const base = s.data?.relationships?.baseTerritory?.data?.id, sid = s.data.id;
    const man = await api(`/v1/inAppPurchasePriceSchedules/${sid}/manualPrices?include=inAppPurchasePricePoint,territory&limit=50`);
    for (const t of WHERE) {
      let v = price(man, t);
      if (v === undefined) { try { v = price(await api(`/v1/inAppPurchasePriceSchedules/${sid}/automaticPrices?filter[territory]=${t}&include=inAppPurchasePricePoint,territory&limit=5`), t); } catch (e) { v = 'error'; } }
      row.push(`${t} ${v ?? 'none'}${t === base ? '*' : ''}`);
    }
  } catch (e) { row.push('could not be read: ' + e.message.slice(0, 160)); }
  console.log('price:', p.attributes.productId, '|', row.join(' | '));
}
console.log('(* the country whose price was set by hand; the others are Apple\'s, in local money with tax)');

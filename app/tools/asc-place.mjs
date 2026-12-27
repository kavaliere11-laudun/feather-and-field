// The approved search results video placed on the next version (VERSION), in each of its languages (24 Dec 2026, Audrey: "yes" to
// showing it in App Store search): so it goes on showing once that version is out. The live version's own page can't be changed
// with the key (Apple: only a version being prepared): that's App Store Connect's Browse Assets > Publish. A push whose message has
// [asc-place]; again is harmless; prints states, never the key; never submits.
import crypto from 'node:crypto';
const { ASC_KEY_ID: kid, ASC_ISSUER_ID: iss, ASC_KEY_P8: p8 } = process.env, VERSION = process.env.VERSION || '1.5';
const REF = 'Search results: Arthur hugs his hens (Dec 2026)', TYPE = 'APP_STORE_SEARCH_RESULTS_ASSET';
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url'), now = Math.floor(Date.now() / 1000);
const head = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: now, exp: now + 900, aud: 'appstoreconnect-v1' }), token = head + '.' + crypto.sign('sha256', Buffer.from(head), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url');
const api = async (method, p, data) => { const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: data ? JSON.stringify({ data }) : undefined }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${method} ${p.split('?')[0]} ${r.status} ${JSON.stringify((j.errors || []).map(e => (e.source && e.source.pointer || '') + ' ' + e.code + ' ' + (e.detail || e.title)))}`); return j; };
const app = (await api('GET', '/v1/apps?filter[bundleId]=com.featherandfield.game')).data[0], lib = (await api('GET', `/v1/apps/${app.id}/assetLibrary`)).data;
let vid = null; for (const rel of ['appAssetLibraryVideos', 'videos']) try { vid = (await api('GET', `/v1/appAssetLibraries/${lib.id}/${rel}?limit=200`)).data.find(x => x.attributes.referenceName === REF); break; } catch (e) { /* the other name */ }
console.log('video', vid && vid.attributes.state); if (!vid || vid.attributes.state !== 'APPROVED') process.exit(1);
for (const x of (await api('GET', `/v1/apps/${app.id}/appStoreVersions?limit=3`)).data) console.log('version', x.attributes.versionString, x.attributes.appStoreState || x.attributes.appVersionState);
const v = (await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[versionString]=${VERSION}`)).data[0]; if (!v) { console.log('no version', VERSION); process.exit(1); }
let bad = 0;
for (const l of (await api('GET', `/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations?limit=50`)).data) {
  const make = a => api('POST', '/v1/appAssetLibraryPlacements', { type: 'appAssetLibraryPlacements', attributes: { placementType: TYPE, ...a }, relationships: { video: { data: { type: 'appAssetLibraryVideos', id: vid.id } }, appStoreVersionLocalization: { data: { type: 'appStoreVersionLocalizations', id: l.id } } } });
  try { let j; try { j = await make({}); } catch (e) { if (!/placementGroup/i.test(e.message)) throw e; j = await make({ placementGroup: 'DEFAULT_PROFILE' }); } console.log(l.attributes.locale, 'placed', JSON.stringify(j.data.attributes)); }
  catch (e) { bad++; console.log(l.attributes.locale, 'not placed:', e.message.slice(0, 400)); }
}
console.log(bad ? bad + ' not placed' : 'all placed');
// (27 Dec 2026: placed on 1.5, made today)

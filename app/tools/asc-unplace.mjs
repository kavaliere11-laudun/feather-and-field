// The search results video taken off the store pages (28 Dec 2026, Audrey: "I don't like the current video of the game there is too much
// clipping … Can we hide it for now ?"): its placements deleted, in every language; the video itself stays in the Asset Library, nothing else
// touched. A push whose message has [asc-unplace]. Prints states, never the key.
import crypto from 'node:crypto';
const { ASC_KEY_ID: kid, ASC_ISSUER_ID: iss, ASC_KEY_P8: p8 } = process.env, VERSION = process.env.VERSION || '1.5';
const REF = 'Search results: Arthur hugs his hens (Dec 2026)', TYPE = 'APP_STORE_SEARCH_RESULTS_ASSET';
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url'), now = Math.floor(Date.now() / 1000);
const head = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: now, exp: now + 900, aud: 'appstoreconnect-v1' }), token = head + '.' + crypto.sign('sha256', Buffer.from(head), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url');
const api = async (method, p, data) => { const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: data ? JSON.stringify({ data }) : undefined }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${method} ${p.split('?')[0]} ${r.status} ${JSON.stringify((j.errors || []).map(e => (e.source && e.source.pointer || '') + ' ' + e.code + ' ' + (e.detail || e.title)))}`); return j; };
const app = (await api('GET', '/v1/apps?filter[bundleId]=com.featherandfield.game')).data[0], lib = (await api('GET', `/v1/apps/${app.id}/assetLibrary`)).data;
let vid = null; for (const rel of ['appAssetLibraryVideos', 'videos']) try { vid = (await api('GET', `/v1/appAssetLibraries/${lib.id}/${rel}?limit=200`)).data.find(x => x.attributes.referenceName === REF); break; } catch (e) { /* the other name */ }
console.log('video', vid && vid.attributes.state); if (!vid) process.exit(1);
for (const x of (await api('GET', `/v1/apps/${app.id}/appStoreVersions?limit=3`)).data) console.log('version', x.attributes.versionString, x.attributes.appStoreState || x.attributes.appVersionState);
const v = (await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[versionString]=${VERSION}`)).data[0]; if (!v) { console.log('no version', VERSION); process.exit(1); }
let left = 0, gone = 0; const seen = new Set();
const drop = async (x, where) => { if (seen.has(x.id) || x.attributes.placementType !== TYPE) return; seen.add(x.id); try { await api('DELETE', `/v1/appAssetLibraryPlacements/${x.id}`); gone++; console.log(where, 'video taken off'); } catch (e) { left++; console.log(where, 'not taken off:', e.message.slice(0, 300)); } };
for (const rel of ['placements', 'appAssetLibraryPlacements']) try { for (const x of (await api('GET', `/v1/appAssetLibraryVideos/${vid.id}/${rel}?limit=200`)).data) await drop(x, 'of the video:'); break; } catch (e) { console.log('(video', rel + ':', e.message.slice(0, 200) + ')'); }
for (const l of (await api('GET', `/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations?limit=50`)).data) for (const rel of ['appAssetLibraryPlacements', 'assetLibraryPlacements', 'placements']) try { const P = (await api('GET', `/v1/appStoreVersionLocalizations/${l.id}/${rel}?limit=50`)).data; for (const x of P) await drop(x, l.attributes.locale); break; } catch (e) { if (l.attributes.locale === 'en-GB') console.log('(' + rel + ':', e.message.slice(0, 200) + ')'); }
console.log('taken off:', gone, '| still there:', left);

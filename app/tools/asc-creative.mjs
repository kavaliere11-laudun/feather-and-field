// The App Store's search results video (22 Dec 2026, 09:3x, Audrey: "Yes, send it (Recommended)"): iOS 27 shows a 3:2
// video in search in place of the first screenshots. Run in the workflow's asc-creative job (a push whose message has
// [asc-creative]) with the key from the repository's secrets; prints only what it did and the states, never the key.
// 1. The video (FILE, app/store/search/search-results.mp4: 1920 x 1280, 8 s, 30 fps, silent, looping; web3d/_searchfilm.mjs
//    and _searchloop.py) put in the app's Asset Library as a creative asset (App Store Connect API 4.5.1: reserve, upload,
//    commit), unless one with the same reference name is there already (VIDEO_ID: use that one).
// 2. Waited on until Apple has processed it; its poster frame set (POSTER, 00:00:02:00: Arthur facing us, hearts up).
// 3. Sent for review on its own (no app version: Apple allows it), in the open review submission if there is one, unless
//    SUBMIT=0. Stops, sending nothing, if a submission is already with Apple or the video can't be added.
// After Apple's approval it is chosen on the live version's page (Header and Search Results > Browse Assets > Publish):
// App Store Connect's own step, with Audrey's yes; or placed on the next version's languages (appAssetLibraryPlacements,
// APP_STORE_SEARCH_RESULTS_ASSET) when there is one being prepared.
import crypto from 'node:crypto';
import fs from 'node:fs';
const { ASC_KEY_ID: kid, ASC_ISSUER_ID: iss, ASC_KEY_P8: p8 } = process.env;
if (!kid || !iss || !p8) { console.log('no key in this run'); process.exit(1); }
const FILE = process.env.FILE || 'app/store/search/search-results.mp4';
const REF = process.env.REF || 'Search results: Arthur hugs his hens (Dec 2026)';
const POSTER = process.env.POSTER || '00:00:02:00', SUBMIT = process.env.SUBMIT !== '0';
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
let token = '', tokenAt = 0;
const auth = () => {
  const now = Math.floor(Date.now() / 1000); if (token && now - tokenAt < 600) return token;
  const head = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: now, exp: now + 1100, aud: 'appstoreconnect-v1' });
  token = head + '.' + crypto.sign('sha256', Buffer.from(head), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url'); tokenAt = now; return token;
};
const api = async (method, p, body) => {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: 'Bearer ' + auth(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 204) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${p.split('?')[0]} ${r.status} ${JSON.stringify((j.errors || []).map(e => (e.source && e.source.pointer ? e.source.pointer + ': ' : '') + (e.code ? e.code + ' ' : '') + (e.detail || e.title)))}`);
  return j;
};
const stop = m => { console.log('STOPPED:', m); process.exit(1); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const app = (await api('GET', '/v1/apps?filter[bundleId]=com.featherandfield.game')).data[0];
if (!app) stop('no app');
const lib = (await api('GET', `/v1/apps/${app.id}/assetLibrary`)).data;
if (!lib) stop('no asset library');
console.log('asset library', lib.id.slice(0, 8), JSON.stringify(lib.attributes || {}));

// 1. the video in the library (one already there with this name: that one)
let vid = null;
if (process.env.VIDEO_ID) vid = (await api('GET', `/v1/appAssetLibraryVideos/${process.env.VIDEO_ID}`)).data;
if (!vid) for (const rel of ['appAssetLibraryVideos', 'videos']) {      // (the relationship's name isn't in Apple's reference yet: both tried)
  try { const l = (await api('GET', `/v1/appAssetLibraries/${lib.id}/${rel}?limit=200`)).data; console.log('videos in the library:', l.length, l.map(x => x.attributes.referenceName + ' ' + x.attributes.state).join(' | ')); vid = l.find(x => x.attributes.referenceName === REF && x.attributes.state !== 'FAILED') || null; break; }
  catch (e) { console.log('(library list', rel, 'not read:', e.message.slice(0, 160) + ')'); }
}
if (vid) console.log('video already in the library:', vid.id.slice(0, 8), vid.attributes.state);
else {
  const bytes = fs.readFileSync(FILE);
  console.log('video', FILE, bytes.length, 'bytes');
  try {
    vid = (await api('POST', '/v1/appAssetLibraryVideos', { data: { type: 'appAssetLibraryVideos', attributes: { fileName: FILE.split('/').pop(), fileSize: bytes.length, category: 'CREATIVE_ASSETS', referenceName: REF }, relationships: { assetLibrary: { data: { type: 'appAssetLibraries', id: lib.id } } } } })).data;
  } catch (e) { stop(e.message); }
  const ops = vid.attributes.uploadOperations || [];
  console.log('reserved', vid.id.slice(0, 8), '|', vid.attributes.state, '|', ops.length, 'parts');
  for (const o of ops) {
    const h = {}; for (const x of o.requestHeaders || []) h[x.name] = x.value;
    const r = await fetch(o.url, { method: o.method || 'PUT', headers: h, body: bytes.subarray(o.offset, o.offset + o.length) });      // (pre-signed: no key sent there)
    if (!r.ok) stop(`part at ${o.offset} not uploaded: ${r.status}`);
  }
  try { vid = (await api('PATCH', `/v1/appAssetLibraryVideos/${vid.id}`, { data: { type: 'appAssetLibraryVideos', id: vid.id, attributes: { uploaded: true } } })).data; } catch (e) { stop(e.message); }
  console.log('uploaded |', vid.attributes.state);
}

// 2. Apple's processing (a few minutes), then its poster frame
for (let i = 0; i < 90; i++) {
  const s = vid.attributes.state; if (!['AWAITING_UPLOAD', 'UPLOAD_COMPLETE', 'PROCESSING'].includes(s)) break;
  await wait(10000); vid = (await api('GET', `/v1/appAssetLibraryVideos/${vid.id}`)).data;
}
const A = vid.attributes;
console.log('processed |', A.state, '| spec', A.specId || '?', '| details', JSON.stringify(A.stateDetails || null));
if (A.state === 'FAILED') stop('Apple could not use the video');
try { await api('PATCH', `/v1/appAssetLibraryVideos/${vid.id}`, { data: { type: 'appAssetLibraryVideos', id: vid.id, attributes: { previewFrameTimeCode: POSTER } } }); console.log('poster frame', POSTER); }
catch (e) { console.log('poster frame not set:', e.message); }
if (!SUBMIT) { console.log('not sent for review (SUBMIT=0)'); process.exit(0); }

// 3. sent for review on its own
const subs = (await api('GET', `/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&limit=20`)).data;
for (const s of subs) console.log('review submission', s.id.slice(0, 8), '|', s.attributes.state, '|', s.attributes.submittedDate || '');
if (subs.some(s => ['WAITING_FOR_REVIEW', 'IN_REVIEW', 'UNRESOLVED_ISSUES'].includes(s.attributes.state))) stop('a submission is already with Apple: the video waits in the library');
let sub = subs.find(s => s.attributes.state === 'READY_FOR_REVIEW'), made = false;
try {
  if (!sub) { sub = (await api('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data; made = true; console.log('review submission made'); }
  else console.log('review submission reused');
} catch (e) { stop(e.message); }
try {
  await api('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.id } }, appAssetLibraryVideo: { data: { type: 'appAssetLibraryVideos', id: vid.id } } } } });
  console.log('video added to the submission');
} catch (e) {
  if (made) { try { await api('PATCH', `/v1/reviewSubmissions/${sub.id}`, { data: { type: 'reviewSubmissions', id: sub.id, attributes: { canceled: true } } }); } catch (e2) { /* left */ } }
  stop('the video could not be added for review (it waits in the library, for App Store Connect\'s own Submit): ' + e.message);
}
try { await api('PATCH', `/v1/reviewSubmissions/${sub.id}`, { data: { type: 'reviewSubmissions', id: sub.id, attributes: { submitted: true } } }); console.log('SUBMITTED for review'); }
catch (e) { stop(e.message); }
await wait(15000);
const s2 = (await api('GET', `/v1/reviewSubmissions/${sub.id}`)).data, v2 = (await api('GET', `/v1/appAssetLibraryVideos/${vid.id}`)).data;
console.log('now: submission', s2.attributes.state, '| video', v2.attributes.state);

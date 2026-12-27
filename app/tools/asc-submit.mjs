// Sent to Apple for review: 1.1 (14 Dec 2026, 18:38, Audrey, after "Your part: add
// version 1.1 for review, add the Sunday fête 20 Dec 2026 event to it, then press Submit": "do it"). Run in the workflow's
// asc-submit job (a push whose message has [asc-submit]) with the key from the repository's secrets; prints only what it
// did and the states, never the key. Checks first and stops, submitting nothing, if anything isn't as expected: the
// version (VERSION, "1.1") waiting to be submitted, with the build (BUILD, "319") in it and that build ready. Then one
// review submission with the version and, if it is still a draft, the event (EVENT, its reference name); submitted.
// 1.2 with build 335 (18 Dec 2026, 09:37, Audrey: "Yes, send it now (Recommended)"); no event (paused).
// The version keeps its release by hand: once Apple approves it, it waits for Audrey to release it.
import crypto from 'node:crypto';
const { ASC_KEY_ID: kid, ASC_ISSUER_ID: iss, ASC_KEY_P8: p8 } = process.env;
if (!kid || !iss || !p8) { console.log('no key in this run'); process.exit(1); }
const VERSION = process.env.VERSION || '1.5', BUILD = process.env.BUILD || '384', EVENT = process.env.EVENT || '';      // (1.2, 17 Dec 2026; no event: paused) // (1.3, 343: 20 Dec 2026, Audrey: "Yes, send it now (Recommended)")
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
  if (!r.ok) throw new Error(`${method} ${p.split('?')[0]} ${r.status} ${JSON.stringify((j.errors || []).map(e => (e.source && e.source.pointer ? e.source.pointer + ': ' : '') + (e.code ? e.code + ' ' : '') + (e.detail || e.title) + (e.meta && e.meta.associatedErrors ? ' | why: ' + JSON.stringify(e.meta.associatedErrors) : '')))}`);
  return j;
};
const stop = m => { console.log('STOPPED, nothing submitted:', m); process.exit(1); };
const app = (await api('GET', '/v1/apps?filter[bundleId]=com.featherandfield.game')).data[0];
if (!app) stop('no app');

// 1. the version, waiting to be submitted
const vs = (await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&filter[versionString]=${VERSION}`)).data;
const v = vs[0];
if (!v) stop(`no version ${VERSION}`);
const vState = v.attributes.appVersionState || v.attributes.appStoreState;
console.log('version', VERSION, '|', vState, '| release:', v.attributes.releaseType);
const vSent = ['WAITING_FOR_REVIEW', 'IN_REVIEW'].includes(vState);      // (sent at 18:40: the event then goes on its own)
if (vSent) console.log('version already with Apple: left as it is');
else if (!['PREPARE_FOR_SUBMISSION', 'READY_FOR_REVIEW', 'DEVELOPER_REJECTED', 'REJECTED', 'METADATA_REJECTED'].includes(vState)) stop(`version ${VERSION} is ${vState}`);

// 2. its build, ready
const b = (await api('GET', `/v1/appStoreVersions/${v.id}/build`)).data;
if (!b) stop('no build in the version');
console.log('build', b.attributes.version, '| processing:', b.attributes.processingState, '| expired:', b.attributes.expired, '| encryption answered:', b.attributes.usesNonExemptEncryption);
if (b.attributes.version !== BUILD) stop(`the version holds build ${b.attributes.version}, not ${BUILD}`);
if (b.attributes.processingState !== 'VALID' || b.attributes.expired) stop('the build is not ready');

// 3. its words in each language (what's new): said, not judged here (Apple's own check comes with the submission)
const locs = (await api('GET', `/v1/appStoreVersions/${v.id}/appStoreVersionLocalizations?limit=50`)).data;
for (const l of locs) console.log('words', l.attributes.locale, '| what\'s new:', (l.attributes.whatsNew || '').length, 'letters | keywords:', (l.attributes.keywords || '').length);

// 4. the event
const evs = (await api('GET', `/v1/apps/${app.id}/appEvents?limit=50`)).data;
const ev = evs.find(x => x.attributes.referenceName === EVENT);
console.log('event', EVENT, '|', ev ? ev.attributes.eventState : 'not found');
if (ev) {      // (its words and pictures, each language: what Apple needs before it can be reviewed)
  const a = ev.attributes; console.log('event', '| badge', a.badge, '| purpose', a.purpose, '| priority', a.priority, '| needs', a.purchaseRequirement, '| primary', a.primaryLocale, '| deep link', a.deepLink || 'none', '| schedules', JSON.stringify(a.territorySchedules));
  const el = (await api('GET', `/v1/appEvents/${ev.id}/localizations?limit=50`)).data;
  for (const l of el) {
    const x = l.attributes; let pics = '';
    try { pics = (await api('GET', `/v1/appEventLocalizations/${l.id}/appEventScreenshots`)).data.map(p => p.attributes.appEventAssetType + ':' + (p.attributes.assetDeliveryState?.state || '?') + (p.attributes.assetDeliveryState?.errors?.length ? JSON.stringify(p.attributes.assetDeliveryState.errors) : '')).join(' '); } catch (e) { pics = 'not read: ' + e.message; }
    let vids = ''; try { vids = (await api('GET', `/v1/appEventLocalizations/${l.id}/appEventVideoClips`)).data.length + ' videos'; } catch (e) { vids = ''; }
    console.log('event words', x.locale, '| name', (x.name || '').length, '| short', (x.shortDescription || '').length, '| long', (x.longDescription || '').length, '|', pics, vids);
  }
}

// 5. one review submission: an open one reused; one already sent: stop
const subs = (await api('GET', `/v1/reviewSubmissions?filter[app]=${app.id}&filter[platform]=IOS&limit=20`)).data;
for (const s of subs) console.log('review submission', s.id.slice(0, 8), '|', s.attributes.state, '|', s.attributes.submittedDate || '');
if (!vSent && subs.some(s => ['WAITING_FOR_REVIEW', 'IN_REVIEW'].includes(s.attributes.state))) stop('a submission is already with Apple');
if (vSent && !(ev && ['DRAFT', 'READY_FOR_REVIEW'].includes(ev.attributes.eventState))) { console.log('nothing more to send'); process.exit(0); }
let sub = subs.find(s => s.attributes.state === 'READY_FOR_REVIEW');
try {
  if (!sub) { sub = (await api('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data; console.log('review submission made'); }
  else console.log('review submission reused');
} catch (e) { stop(e.message); }
let items = [];
try { items = (await api('GET', `/v1/reviewSubmissions/${sub.id}/items?include=appStoreVersion,appEvent`)).data; } catch (e) { console.log('items not read:', e.message); }
const has = rel => items.some(i => i.relationships?.[rel]?.data);
const add = async (rel, type, id) => {
  if (has(rel)) { console.log(rel, 'already in it'); return true; }
  try { await api('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.id } }, [rel]: { data: { type, id } } } } }); console.log(rel, 'added'); return true; }
  catch (e) { console.log(rel, 'NOT added:', e.message); return false; }
};
if (!vSent && !(await add('appStoreVersion', 'appStoreVersions', v.id))) stop('the version could not be added');
let evIn = false;
if (ev && ['DRAFT', 'READY_FOR_REVIEW'].includes(ev.attributes.eventState)) evIn = await add('appEvent', 'appEvents', ev.id);
else console.log('event not added (', ev ? ev.attributes.eventState : 'not found', ')');
if (vSent && !evIn) {      // (an empty submission isn't left open)
  try { await api('PATCH', `/v1/reviewSubmissions/${sub.id}`, { data: { type: 'reviewSubmissions', id: sub.id, attributes: { canceled: true } } }); console.log('empty submission cancelled'); } catch (e) { console.log('empty submission left:', e.message); }
  stop('the event could not be added');
}

// 6. sent
try { await api('PATCH', `/v1/reviewSubmissions/${sub.id}`, { data: { type: 'reviewSubmissions', id: sub.id, attributes: { submitted: true } } }); console.log('SUBMITTED for review'); }
catch (e) { stop(e.message); }
await new Promise(r => setTimeout(r, 15000));
const s2 = (await api('GET', `/v1/reviewSubmissions/${sub.id}`)).data;
const v2 = (await api('GET', `/v1/appStoreVersions/${v.id}`)).data;
console.log('now: submission', s2.attributes.state, '| version', v2.attributes.appVersionState || v2.attributes.appStoreState);
if (ev) { const e2 = (await api('GET', `/v1/appEvents/${ev.id}`)).data; console.log('now: event', e2.attributes.eventState); }
// (21 Dec 2026: 1.4 / 350, Audrey: "Sent all the latest changes to apple")
// (27 Dec 2026, 09:10: 1.5 / 384, Audrey: "Send it")

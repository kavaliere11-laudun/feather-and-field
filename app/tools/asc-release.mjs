// Version 1.1 released to players (15 Dec 2026, 08:25, Audrey, after Apple's approval at 03:21: "Yes, you release it now
// (Recommended)"). Run in the workflow's asc-release job (a push whose message has [asc-release]) with the key from the
// repository's secrets; prints only states, never the key. Checks first and stops, releasing nothing, unless the version
// (VERSION, "1.2") is approved and waiting for its release.
import crypto from 'node:crypto';
const { ASC_KEY_ID: kid, ASC_ISSUER_ID: iss, ASC_KEY_P8: p8 } = process.env;
if (!kid || !iss || !p8) { console.log('no key in this run'); process.exit(1); }
const VERSION = process.env.VERSION || '1.2';
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000);
const head = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: now, exp: now + 1100, aud: 'appstoreconnect-v1' });
const token = head + '.' + crypto.sign('sha256', Buffer.from(head), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url');
const api = async (method, p, body) => {
  const r = await fetch('https://api.appstoreconnect.apple.com' + p, { method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 204) return null;
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${p.split('?')[0]} ${r.status} ${JSON.stringify((j.errors || []).map(e => e.detail || e.title))}`);
  return j;
};
const app = (await api('GET', '/v1/apps?filter[bundleId]=com.featherandfield.game')).data[0];
const v = (await api('GET', `/v1/apps/${app.id}/appStoreVersions?filter[platform]=IOS&filter[versionString]=${VERSION}`)).data[0];
if (!v) { console.log('STOPPED: no version', VERSION); process.exit(1); }
const st = x => x.attributes.appVersionState || x.attributes.appStoreState;
console.log('version', VERSION, '|', st(v), '| release:', v.attributes.releaseType);
try { const ph = (await api('GET', `/v1/appStoreVersions/${v.id}/appStoreVersionPhasedRelease`)).data; console.log('phased release:', ph ? ph.attributes.phasedReleaseState : 'none'); } catch (e) { console.log('phased release: none'); }
if (!['PENDING_DEVELOPER_RELEASE'].includes(st(v))) { console.log('STOPPED, nothing released: the version is', st(v)); process.exit(st(v) === 'READY_FOR_DISTRIBUTION' || st(v) === 'PROCESSING_FOR_DISTRIBUTION' ? 0 : 1); }
await api('POST', '/v1/appStoreVersionReleaseRequests', { data: { type: 'appStoreVersionReleaseRequests', relationships: { appStoreVersion: { data: { type: 'appStoreVersions', id: v.id } } } } });
console.log('RELEASED: release asked for');
for (let i = 0; i < 6; i++) {
  await new Promise(r => setTimeout(r, 20000));
  const v2 = (await api('GET', `/v1/appStoreVersions/${v.id}`)).data;
  console.log('now: version', VERSION, '|', st(v2));
  if (st(v2) === 'READY_FOR_DISTRIBUTION') break;
}

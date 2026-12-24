// The Family testers on TestFlight (23 Dec 2026, Audrey, for her sister in France, where the game isn't sold: "Can you do it for
// me"): an external group "Family", at most 10 people by its public link; the build in family.json added to it, and sent for the
// testers' check (Apple's beta review: not the App Store's). Run by a push whose message has [asc-family]; again is harmless.
// This repository's logs are public: only states are printed, never her details; nor the link.
import crypto from 'node:crypto'; import fs from 'node:fs';
const { BUILD, GROUP, LIMIT, about, whatsNew, email } = JSON.parse(fs.readFileSync('app/store/family.json', 'utf8'));
const { ASC_KEY_ID: kid, ASC_ISSUER_ID: iss, ASC_KEY_P8: p8 } = process.env;
const b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000), head = b64({ alg: 'ES256', kid, typ: 'JWT' }) + '.' + b64({ iss, iat: now, exp: now + 900, aud: 'appstoreconnect-v1' });
const token = head + '.' + crypto.sign('sha256', Buffer.from(head), { key: p8, dsaEncoding: 'ieee-p1363' }).toString('base64url');
const api = async (path, method = 'GET', data) => {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, { method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: data ? JSON.stringify({ data }) : undefined });
  const t = await r.text(), j = t ? JSON.parse(t) : {}; if (!r.ok) throw new Error(method + ' ' + path.split('?')[0] + ' ' + r.status + ' ' + JSON.stringify(j.errors?.map(e => e.code + ': ' + (e.detail || e.title)))); return j;
};
const app = (await api('/v1/apps?filter[bundleId]=com.featherandfield.game')).data[0];
const build = (await api(`/v1/builds?filter[app]=${app.id}&filter[version]=${BUILD}&include=buildBetaDetail`)).data[0]; if (!build) throw new Error('no build ' + BUILD);
console.log('build', BUILD, build.attributes.processingState, '| encryption answered:', build.attributes.usesNonExemptEncryption);
// the group and its link
const link = { publicLinkEnabled: true, publicLinkLimitEnabled: true, publicLinkLimit: LIMIT };
let g = (await api(`/v1/betaGroups?filter[app]=${app.id}`)).data.find(x => x.attributes.name === GROUP && !x.attributes.isInternalGroup);
if (!g) { g = (await api('/v1/betaGroups', 'POST', { type: 'betaGroups', attributes: { name: GROUP, ...link, feedbackEnabled: true }, relationships: { app: { data: { type: 'apps', id: app.id } } } })).data; console.log('group made:', GROUP); } else console.log('group there already:', GROUP);
if (!g.attributes.publicLinkEnabled || g.attributes.publicLinkLimit !== LIMIT) g = (await api(`/v1/betaGroups/${g.id}`, 'PATCH', { type: 'betaGroups', id: g.id, attributes: link })).data;
console.log('its link on:', g.attributes.publicLinkEnabled, '| at most:', g.attributes.publicLinkLimit);
// what testers read: about the game (where to write: the game's own public email), and what to test
const L = (await api(`/v1/apps/${app.id}/betaAppLocalizations`)).data;
for (const [locale, description] of Object.entries(about)) { const x = L.find(y => y.attributes.locale === locale);
  if (!x) await api('/v1/betaAppLocalizations', 'POST', { type: 'betaAppLocalizations', attributes: { locale, description, feedbackEmail: email }, relationships: { app: { data: { type: 'apps', id: app.id } } } });
  else if (!x.attributes.description || !x.attributes.feedbackEmail) await api(`/v1/betaAppLocalizations/${x.id}`, 'PATCH', { type: 'betaAppLocalizations', id: x.id, attributes: { description: x.attributes.description || description, feedbackEmail: x.attributes.feedbackEmail || email } });
  console.log('about the game', locale, x ? 'there' : 'made'); }
const N = (await api(`/v1/builds/${build.id}/betaBuildLocalizations`)).data;
for (const [locale, t] of Object.entries(whatsNew)) { const x = N.find(y => y.attributes.locale === locale);
  if (!x) await api('/v1/betaBuildLocalizations', 'POST', { type: 'betaBuildLocalizations', attributes: { locale, whatsNew: t }, relationships: { build: { data: { type: 'builds', id: build.id } } } });
  else if (!x.attributes.whatsNew) await api(`/v1/betaBuildLocalizations/${x.id}`, 'PATCH', { type: 'betaBuildLocalizations', id: x.id, attributes: { whatsNew: t } });
  console.log('what to test', locale, 'there'); }
// the contact Apple's testers use: if it's empty, the one she gave for the App Store's check, copied inside her account (her "Yes",
// 23 Dec 2026, 19:59); only whether it's filled in is printed, never what it says (nor Apple's own words if it's refused)
const KEYS = ['contactFirstName', 'contactLastName', 'contactPhone', 'contactEmail'], missing = x => KEYS.filter(k => !x.attributes[k]);
let d = (await api(`/v1/apps/${app.id}/betaAppReviewDetail`)).data;
if (missing(d).length) {
  const vs = (await api(`/v1/apps/${app.id}/appStoreVersions?limit=10`)).data; let from = null;
  for (const v of vs) { let r = null; try { r = (await api(`/v1/appStoreVersions/${v.id}/appStoreReviewDetail`)).data; } catch (e) { /* none */ } if (r && !missing(r).length) { from = r; console.log('a whole contact on version', v.attributes.versionString); break; } }
  if (from) try { d = (await api(`/v1/betaAppReviewDetails/${d.id}`, 'PATCH', { type: 'betaAppReviewDetails', id: d.id, attributes: { ...Object.fromEntries(KEYS.map(k => [k, from.attributes[k]])), demoAccountRequired: false } })).data; } catch (e) { console.log('the contact: refused by Apple'); }
}
const need = missing(d); console.log('contact for the check:', need.length ? 'MISSING ' + need.join(', ') : 'filled in');
if (need.length) { console.log('STOPPED before the check: the contact is hers to fill in'); process.exit(0); }
if (d.attributes.demoAccountRequired !== false) await api(`/v1/betaAppReviewDetails/${d.id}`, 'PATCH', { type: 'betaAppReviewDetails', id: d.id, attributes: { demoAccountRequired: false } });
// the build to the group, testers told by themselves once it's through, and off for the check
await api(`/v1/betaGroups/${g.id}/relationships/builds`, 'POST', [{ type: 'builds', id: build.id }]).then(() => console.log('build in the group'), e => console.log('build in the group?', e.message));
const bd = build.relationships.buildBetaDetail.data.id; await api(`/v1/buildBetaDetails/${bd}`, 'PATCH', { type: 'buildBetaDetails', id: bd, attributes: { autoNotifyEnabled: true } });
await api('/v1/betaAppReviewSubmissions', 'POST', { type: 'betaAppReviewSubmissions', relationships: { build: { data: { type: 'builds', id: build.id } } } }).then(j => console.log('sent for the testers\' check:', j.data.attributes.betaReviewState), e => console.log('the check:', e.message));
console.log('external testing now:', (await api(`/v1/buildBetaDetails/${bd}`)).data.attributes.externalBuildState);
// (where the other builds of the group stand, states only)
for (const x of (await api(`/v1/builds?filter[app]=${app.id}&sort=-uploadedDate&limit=6&include=buildBetaDetail`)).data) { const q = await api(`/v1/buildBetaDetails/${x.relationships.buildBetaDetail.data.id}`); console.log('build', x.attributes.version, q.data.attributes.externalBuildState); }

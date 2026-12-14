// The Sunday fête as an In-App Event (14 Dec 2026, Audrey: "Sunday fête as an In-App Event", her "Yes, 20 December
// (Recommended)"): app/store/event.json and its two pictures (the card 16:9, the page 9:16) into App Store Connect: the event
// (its reference name, badge, times per region), its words in six languages and its pictures in each. Run in the workflow's
// asc-event job (a push whose message has [asc-event]) with the key from the repository's secrets; prints only what it did
// and the states, never the key. Never submits anything: Audrey sends it for review with the version.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
const { ASC_KEY_ID: kid, ASC_ISSUER_ID: iss, ASC_KEY_P8: p8 } = process.env;
if (!kid || !iss || !p8) { console.log('no key in this run'); process.exit(1); }
const HERE = path.dirname(new URL(import.meta.url).pathname), STORE = path.join(HERE, '../store');
const E = JSON.parse(fs.readFileSync(path.join(STORE, 'event.json'), 'utf8'));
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
  if (!r.ok) throw new Error(`${method} ${p.split('?')[0]} ${r.status} ${JSON.stringify((j.errors || []).map(e => (e.source && e.source.pointer ? e.source.pointer + ': ' : '') + (e.detail || e.title)))}`);
  return j;
};
const all = async p => { let out = [], next = p; while (next) { const j = await api('GET', next); out = out.concat(j.data || []); next = j.links && j.links.next ? j.links.next.replace('https://api.appstoreconnect.apple.com', '') : null; } return out; };
const app = (await api('GET', '/v1/apps?filter[bundleId]=com.featherandfield.game')).data[0];
if (!app) { console.log('no app'); process.exit(1); }
const schedules = E.schedules.map(s => ({ territories: s.territories, publishStart: s.publishStart, eventStart: s.eventStart, eventEnd: s.eventEnd }));
const attrs = { referenceName: E.referenceName, badge: E.badge, purpose: E.purpose, priority: E.priority, purchaseRequirement: E.purchaseRequirement, primaryLocale: E.primaryLocale, territorySchedules: schedules };
// the event: made, or (same reference name, still a draft) brought up to date
const events = await all(`/v1/apps/${app.id}/appEvents?limit=50`);
let ev = events.find(x => x.attributes.referenceName === E.referenceName);
try {
  if (!ev) { ev = (await api('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: app.id } } } } })).data; console.log('event made:', E.referenceName); }
  else { const { primaryLocale, ...rest } = attrs; await api('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: rest } }); console.log('event brought up to date:', E.referenceName, '|', ev.attributes.eventState); }
} catch (e) { console.log('event: NOT done:', e.message); process.exit(1); }
// its words and pictures, each language
const locs = await all(`/v1/appEvents/${ev.id}/localizations`);
const pics = [['EVENT_CARD', E.card], ['EVENT_DETAILS_PAGE', E.page]].map(([t, f]) => [t, path.basename(f), fs.readFileSync(path.join(STORE, f))]);
for (const [loc, w] of Object.entries(E.words)) {
  let l = locs.find(x => x.attributes.locale === loc);
  try {
    const a = { name: w.name, shortDescription: w.short, longDescription: w.long };
    if (l) await api('PATCH', `/v1/appEventLocalizations/${l.id}`, { data: { type: 'appEventLocalizations', id: l.id, attributes: a } });
    else l = (await api('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale: loc, ...a }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } })).data;
    console.log(loc, 'words: done');
  } catch (e) { console.log(loc, 'words: NOT done:', e.message); continue; }
  try {
    const have = await all(`/v1/appEventLocalizations/${l.id}/appEventScreenshots`);
    for (const [type, name, buf] of pics) {
      for (const old of have.filter(x => x.attributes.appEventAssetType === type)) await api('DELETE', `/v1/appEventScreenshots/${old.id}`);
      const made = (await api('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: `${loc}-${name}`, fileSize: buf.length, appEventAssetType: type }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
      for (const op of made.attributes.uploadOperations || []) {
        const r = await fetch(op.url, { method: op.method, headers: Object.fromEntries((op.requestHeaders || []).map(h => [h.name, h.value])), body: buf.subarray(op.offset, op.offset + op.length) });
        if (!r.ok) throw new Error(`upload ${name} ${r.status}`);
      }
      await api('PATCH', `/v1/appEventScreenshots/${made.id}`, { data: { type: 'appEventScreenshots', id: made.id, attributes: { uploaded: true } } });
    }
    console.log(loc, 'pictures: done');
  } catch (e) { console.log(loc, 'pictures: NOT done:', e.message); }
}
await new Promise(r => setTimeout(r, 15000));
const now = (await api('GET', `/v1/appEvents/${ev.id}`)).data;
console.log('event state:', now.attributes.eventState, '| nothing submitted');

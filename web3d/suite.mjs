// The test suite (4 Dec 2026, Audrey: "I need you to run a different type of QA, not a persona more a functional one where you
// will test different scenarios and logic for each functionality. Like a test suite"). Every *test.mjs here, each a feature's
// scenarios checked one by one (its PASS / FAIL lines), grouped by area of the game, run in English and, where the test
// knows French, in French too.
//   node suite.mjs plan                                   what would run: each test, its area, its languages
//   node suite.mjs run [--shard 3/20] [--only a,b] [--area Coops] [--lang en|fr|both] [--port 8800] [--out results]
//                                                        runs them (each with the built game served: ./withserver.sh), one
//                                                        results/<shard>.json; needs dist/ built first (./build.sh)
//   node suite.mjs report [results] [--md summary.md]     all the results together: results/all.json, all.csv, summary.md
// On GitHub: .github/workflows/tests.yml runs it in twenty parts at once on every change to the game, and keeps the results on
// the branch test-results.
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
const HERE = path.dirname(new URL(import.meta.url).pathname);

// each test's area of the game, in Audrey's words (a test not listed goes under "Other", so a new one is never left out)
export const AREAS = {
  'Start, story and settings': ['gametest', 'easytest', 'canadatest', 'storytest', 'firstdaytest', 'learntest', 'groundtest', 'moretasktest', 'geesevisittest', 'geesehugtest', 'duckdecktest', 'treeroomtest', 'promisetest', 'sidewaystest', 'turntest', 'herotest', 'awaytest', 'codetest', 'agetest', 'ageustest', 'accounttest', 'langtest', 'soundtest', 'notetest'],
  'Coops: building, moving, looks': ['toytest', 'movetest', 'movealwaystest', 'fittest', 'growtest', 'deluxetest', 'captest', 'upgradetest', 'looktest', 'doortest', 'dusktest', 'dechoptest', 'rarecooptest'],
  'Seasonal buildings and dresses': ['themetest', 'wintertest', 'gingertest', 'icetest', 'lifttest', 'obstest', 'patistest', 'pavtest', 'posttest', 'dresstest', 'snowtest', 'snowchecktest', 'xmastest'],
  'Hens: eggs, chicks, cuddles, breeds': ['eggtest', 'chicktest', 'broodtest', 'cuddletest', 'birdtabstest', 'breedtest', 'silktest', 'raretest', 'poltest', 'shelftest', 'booktest', 'eggbooktest', 'favtest', 'wormtest', 'appletest', 'playtest', 'tricktest'],
  'Ducks, peafowl, geese and the dog': ['geesefadetest', 'calltest', 'ducklingtest', 'duckfarmertest', 'ducktest', 'peatest', 'peacocktest', 'dogplaytest', 'dogfartest'],
  'The farmer': ['farmertest', 'pentest', 'busytest', 'outfittest', 'farmjobstest'],
  'Shop and real money': ['storetest', 'store2test', 'paytest', 'seasonpaytest', 'wthankstest', 'noappletest', 'adtest', 'shophenstest', 'pantrytest'],
  'Shows, training and games': ['showtest', 'showdaytest', 'showgroundtest', 'groomtest', 'tgtest', 'traintest', 'arctest', 'arcpacetest', 'runstest', 'lvuptest', 'formtest', 'suntest', 'sweeptest', 'fetetest', 'fetedaytest'],
  'Garden, fields and land': ['gardentest', 'bedstest', 'bedtaptest', 'vegtest', 'soldtest', 'ghtest', 'wheattest', 'wheat2test', 'fixedtest', 'landtest', 'meadowtest', 'roadtest'],
  'Farm moments, pond and nature': ['appletreetest', 'hunttest', 'momenttest', 'losttest', 'raintest', 'visitortest', 'milestest', 'foxtest', 'visittest', 'replaytest', 'frogtest', 'lovetest', 'fishtest', 'strongtest', 'rivertest', 'jettytest', 'nettest', 'baskettest'],
  'Orders, jobs and decorations': ['ordertest', 'ordmixtest', 'staytest', 'jobtest', 'dectest', 'decortest', 'grandtest', 'bandtest', 'nighttorchtest'],
  'Screens and controls': ['screenstest', 'bubbletest', 'hinttest', 'touchtest', 'viewtest'],
};
// not run here: they need something the suite doesn't start (Firebase's emulators; two sites side by side)
const APART = { emutest: 'needs the Firebase emulators', rulestest: 'needs the Firebase emulators', switchtest: 'needs the old and the new site',
  decortest: 'the old test village\'s decorations, no longer placed there: the game\'s own, bought, are in dectest and grandtest (5 Dec)' };

// (their first argument is something else: how long a day, which cases or coops; they keep their pictures where they like)
const NO_OUT = new Set(['ducktest', 'farmertest', 'replaytest', 'pentest']);
// (slow ones: longer than the usual half hour before they're stopped)
const LONG = { runstest: 70, snowchecktest: 60, duckfarmertest: 70, arctest: 50, fishtest: 50, traintest: 45, tgtest: 45, suntest: 45 };
const areaOf = t => Object.keys(AREAS).find(a => AREAS[a].includes(t)) || 'Other';
export function plan() {
  const files = fs.readdirSync(HERE).filter(f => /^[a-z0-9]+test\.mjs$/.test(f)).sort();
  return files.map(f => { const t = f.replace(/\.mjs$/, ''), src = fs.readFileSync(path.join(HERE, f), 'utf8');
    return { test: t, area: areaOf(t), fr: /process\.env\.LANG === 'fr'/.test(src), apart: APART[t] || null, about: src.split('\n')[0].replace(/^\/\/\s*/, '').slice(0, 160) }; });
}
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };

function runOne(job, port, outDir, maxMin) {
  return new Promise(res => {
    const t0 = Date.now(), env = { W: '874', H: '402', ...process.env, PORT: String(port), LANG: job.lang === 'fr' ? 'fr' : 'en' };      // (sideways, as the game is played: Audrey's rule for every test)
    const out = path.join(outDir, 'shots', job.test + '_' + job.lang); fs.mkdirSync(out, { recursive: true });
    const p = spawn('./withserver.sh', ['node', job.test + '.mjs', ...(NO_OUT.has(job.test) ? [] : [out])], { cwd: HERE, env, detached: true });
    let log = ''; const keep = d => { log += d.toString(); if (log.length > 400000) log = log.slice(-400000); };
    p.stdout.on('data', keep); p.stderr.on('data', keep);
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; try { process.kill(-p.pid, 'SIGKILL'); } catch (e) { /* */ } }, maxMin * 60000);
    p.on('close', code => {
      clearTimeout(timer);
      // (the tests' own ways of saying it: "PASS name · what was seen", "ok   name", "FAIL name · …")
      const checks = log.split('\n').filter(l => /^(PASS|ok|FAIL)\s+\S/.test(l)).map(l => { const ok = !l.startsWith('FAIL'), body = l.replace(/^(PASS|ok|FAIL)\s+/, ''), cut = body.indexOf(' · ');
        return { ok, name: (cut > 0 ? body.slice(0, cut) : body).trim().slice(0, 400), info: ok || cut < 0 ? undefined : body.slice(cut + 3, cut + 3 + 600) }; });
      const status = timedOut ? 'timeout' : checks.some(c => !c.ok) ? 'fail' : code !== 0 ? 'error' : 'pass';
      fs.writeFileSync(path.join(outDir, 'logs', job.test + '_' + job.lang + '.log'), log);
      res({ ...job, status, code, secs: Math.round((Date.now() - t0) / 1000), checks, tail: status === 'error' || status === 'timeout' ? log.split('\n').slice(-12).join('\n').slice(-1500) : undefined });
    });
  });
}

async function run() {
  const outDir = arg('out', path.join(HERE, 'results')), lang = arg('lang', 'both'), only = arg('only', null), area = arg('area', null);
  const [k, n] = (arg('shard', '1/1')).split('/').map(Number), port = +arg('port', 8800), maxMin = +arg('max', 30);
  fs.mkdirSync(path.join(outDir, 'logs'), { recursive: true });
  let jobs = [];
  for (const t of plan()) {
    if (t.apart) continue;
    if (only && !only.split(',').includes(t.test)) continue;
    if (area && t.area !== area) continue;
    for (const l of lang === 'both' ? ['en', 'fr'] : [lang]) if (l === 'en' || t.fr) jobs.push({ test: t.test, area: t.area, lang: l });
  }
  // (the slow ones spread out: each part takes every n-th, from the times last kept, the longest first)
  let times = {}; try { times = JSON.parse(fs.readFileSync(path.join(HERE, 'suite-times.json'), 'utf8')); } catch (e) { /* */ }      // (from a run's results/times.json)
  const tOf = j => times[j.test + '_' + j.lang] || (LONG[j.test] ? LONG[j.test] * 40 : 240);
  jobs.sort((a, b) => tOf(b) - tOf(a) || a.test.localeCompare(b.test) || a.lang.localeCompare(b.lang));
  { const load = Array(n).fill(0), part = jobs.map(j => { let m = 0; for (let i = 1; i < n; i++) if (load[i] < load[m]) m = i; load[m] += tOf(j); return m; });      // (the longest first, each to the part with least to do)
    jobs = jobs.filter((j, i) => part[i] === k - 1); }
  console.log(`part ${k}/${n}: ${jobs.length} runs`);
  const results = [];
  for (const j of jobs) {
    const r = await runOne(j, port, outDir, LONG[j.test] || maxMin); results.push(r);
    const bad = r.checks.filter(c => !c.ok).length;
    console.log(`${r.status.toUpperCase().padEnd(7)} ${r.test} ${r.lang} · ${r.checks.length - bad}/${r.checks.length} · ${r.secs}s`);
    fs.writeFileSync(path.join(outDir, `part-${k}.json`), JSON.stringify({ shard: k, of: n, at: new Date().toISOString(), results }, null, 1));
  }
}

function report() {
  const dir = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : path.join(HERE, 'results');
  const parts = fs.readdirSync(dir).filter(f => /^part-\d+\.json$/.test(f)).map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')));
  const all = parts.flatMap(p => p.results).sort((a, b) => a.area.localeCompare(b.area) || a.test.localeCompare(b.test) || a.lang.localeCompare(b.lang));
  const P = plan(), ran = new Set(all.map(r => r.test));
  const at = new Date().toISOString();
  fs.writeFileSync(path.join(dir, 'all.json'), JSON.stringify({ at, commit: process.env.GITHUB_SHA || null, results: all, apart: P.filter(t => t.apart).map(t => ({ test: t.test, why: t.apart })) }, null, 1));
  // one line a scenario, for the sheet
  const q = s => '"' + String(s).replace(/"/g, '""') + '"';
  const rows = [['Area', 'Test', 'Language', 'Scenario', 'Result', 'Detail'].join(',')];
  for (const r of all) {
    if (!r.checks.length || r.status === 'timeout' || r.status === 'error') rows.push([r.area, r.test, r.lang, '(the test as a whole)', r.status, (r.tail || '').replace(/\s+/g, ' ').slice(0, 300)].map(q).join(','));
    for (const c of r.checks) rows.push([r.area, r.test, r.lang, c.name, c.ok ? 'pass' : 'FAIL', c.info ? c.info.replace(/\s+/g, ' ').slice(0, 300) : ''].map(q).join(','));
  }
  fs.writeFileSync(path.join(dir, 'all.csv'), rows.join('\n') + '\n');
  // the summary: each area, how many scenarios passed, and every one that didn't
  const by = {};
  for (const r of all) { const a = by[r.area] || (by[r.area] = { pass: 0, fail: 0, runs: 0, bad: [] }); a.runs++;
    for (const c of r.checks) c.ok ? a.pass++ : (a.fail++, a.bad.push(`${r.test} (${r.lang}): ${c.name}`));
    if (r.status === 'timeout' || r.status === 'error') { a.fail++; a.bad.push(`${r.test} (${r.lang}): ${r.status === 'timeout' ? 'took too long' : 'stopped with an error'}`); } }
  const tot = Object.values(by).reduce((s, a) => ({ pass: s.pass + a.pass, fail: s.fail + a.fail }), { pass: 0, fail: 0 });
  let md = `# Test suite\n\n${tot.pass} scenarios passed, ${tot.fail} failed, in ${all.length} runs (${ran.size} tests, English and French).\n\n| Area | Passed | Failed |\n|---|---|---|\n`;
  for (const a of Object.keys(by).sort()) md += `| ${a} | ${by[a].pass} | ${by[a].fail || ''} |\n`;
  for (const a of Object.keys(by).sort()) if (by[a].bad.length) md += `\n## ${a}\n` + by[a].bad.map(b => `- ${b}`).join('\n') + '\n';
  const apart = P.filter(t => t.apart); if (apart.length) md += `\nNot run here: ${apart.map(t => `${t.test} (${t.apart})`).join(', ')}.\n`;
  fs.writeFileSync(arg('md', path.join(dir, 'summary.md')), md);
  // the times, so the next run spreads the slow ones out
  const times = {}; for (const r of all) times[r.test + '_' + r.lang] = r.secs; fs.writeFileSync(path.join(dir, 'times.json'), JSON.stringify(times, null, 1));
  console.log(md);
}

const cmd = process.argv[2];
if (cmd === 'plan') { const P = plan(); for (const t of P) console.log(`${t.area.padEnd(36)} ${t.test.padEnd(16)} ${t.fr ? 'en+fr' : 'en   '} ${t.apart ? '(apart: ' + t.apart + ')' : ''}`); console.log(P.length + ' tests'); }
else if (cmd === 'run') await run();
else if (cmd === 'report') report();
else if (cmd) { console.log('node suite.mjs plan | run | report'); process.exit(1); }

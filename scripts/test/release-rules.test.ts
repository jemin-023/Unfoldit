import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { ALLOWED } from '../apk-rules.ts';
import { manifestValue, ready, releaseLines, type ApkFacts, type Facts, type OpenItem } from '../release-rules.ts';

const repo = join(import.meta.dirname, '../..'), read = (p: string) => readFileSync(join(repo, p), 'utf8');
const commit = 'ab'.repeat(20), older = 'cd'.repeat(20), cert = '6'.repeat(64), sha = '5'.repeat(64);
const apk: ApkFacts = { ok: true, problems: [], appId: 'com.unfoldit.app.pilot', versionCode: 2, buildId: `${commit.slice(0, 10)}-202612310900`, apkSha256: sha, certSha256: cert, feedHost: 'https://updates.example.org', proofScreens: false };
const proof = { by: 'Asha R', on: '2026-12-30', result: 'passed' as const, note: 'Followed the whole page, nothing left out' };
const review: OpenItem = { id: 'security-review', stage: '14a', what: 'Review', who: 'a reviewer', for: 'commit', independent: true, proof: { ...proof, commit } };
const install: OpenItem = { id: 'clean-install', stage: '14a', what: 'Clean install', who: 'a phone', for: 'apk', proof: { ...proof, apkSha256: sha } };
const decide: OpenItem = { id: 'decision', stage: '14b', what: 'The decision', who: 'the owner', for: 'decision', proof };
const good: Facts = { today: '2026-12-31', commit, clean: true, onMain: true, team: ['Jemin', 'Tarun'], sameCode: (c) => commit.startsWith(c), apk, certSha256: cert, released: { versionCode: 1, certSha256: cert, on: '2026-12-01' }, studies: [{ id: 'whole-case', verdict: 'passed' }, { id: 'voice', verdict: 'reported' }], items: [review, install, decide] };
const not = (f: Partial<Facts>, stage: '14a' | '14b' = '14a') => releaseLines({ ...good, ...f }, stage).filter((l) => l.state !== 'met').map((l) => `${l.state}: ${l.name}`);

test('with everything there it is ready, for both steps', () => {
  assert.deepEqual([not({}), not({}, '14b')], [[], []]);
  assert.equal(ready([]), false, 'nothing checked is not ready');
});
test('a build that is not this one, or that phones would refuse, fails', () => {
  const a = (x: Partial<ApkFacts>, stage?: '14a' | '14b') => not({ apk: { ...apk, ...x } }, stage);
  assert.deepEqual(a({ buildId: `${older.slice(0, 10)}-202612310900` }), ['failed: Built from this code']);
  for (const buildId of ['', 'dev', 'ab', `${commit.slice(0, 4)}-202612310900`]) assert.deepEqual(a({ buildId }), ['failed: Built from this code'], buildId);
  assert.deepEqual(a({ certSha256: '7'.repeat(64) }), ['failed: Signed as before, so phones can update']);
  assert.deepEqual(a({ versionCode: 1 }), ['failed: The version number has gone up']);
  assert.deepEqual(a({ proofScreens: true }), ['failed: The app is the one for people']);
  assert.deepEqual(a({ appId: 'com.unfoldit.app.selftest' }), ['failed: The app is the one for people']);
  assert.deepEqual(a({ ok: false, problems: ['debuggable'] }), ['failed: The APK itself']);
  // The cable is fine for a release candidate on our own phone, never for everybody.
  assert.deepEqual(a({ feedHost: 'http://127.0.0.1:8765' }), []);
  for (const feedHost of ['http://127.0.0.1:8765', 'http://updates.example.org', '']) assert.deepEqual(a({ feedHost }, '14b'), ['failed: It asks a public server for updates']);
});
test('without an APK the build is open, and so is every proof about an APK', () => {
  assert.deepEqual(not({ apk: null }), ['open: A signed release build', 'open: Clean install']);
});
test('changed files, and code that is not on main, fail', () => {
  assert.deepEqual(not({ clean: false }), ['failed: The code is the one on main, with nothing changed']);
  assert.deepEqual(not({ onMain: false }), ['failed: The code is the one on main, with nothing changed']);
});
test('a proof counts only with a name, a day and what was done, for exactly this code or this APK', () => {
  const r = (x: object) => not({ items: [{ ...review, proof: { ...review.proof!, ...x } }] }), i = (x: object) => not({ items: [{ ...install, proof: { ...install.proof!, ...x } }] });
  for (const x of [{ by: ' ' }, { on: 'yesterday' }, { on: '2027-01-01' }, { note: 'ok' }, { commit: older }, { commit: undefined }]) assert.deepEqual(r(x), ['open: Review'], JSON.stringify(x));
  for (const x of [{ apkSha256: '4'.repeat(64) }, { apkSha256: undefined }]) assert.deepEqual(i(x), ['open: Clean install'], JSON.stringify(x));
  assert.deepEqual(not({ items: [{ ...review, proof: null }] }), ['open: Review']);
  assert.deepEqual(r({ result: 'failed' }), ['failed: Review']);
});
test('who works on the code cannot be the independent reviewer', () => {
  for (const by of ['Tarun', 'tarun a.', 'Jemin M']) assert.deepEqual(not({ items: [{ ...review, proof: { ...review.proof!, by } }] }), ['open: Review'], by);
  assert.deepEqual(not({ items: [{ ...install, proof: { ...install.proof!, by: 'Tarun' } }] }), [], 'an install may be done by the team');
});
test('a safety stop fails both steps, whatever else is met', () => {
  for (const stage of ['14a', '14b'] as const) assert.ok(not({ studies: [{ id: 'whole-case', verdict: 'passed' }, { id: 'approvals', verdict: 'stopped' }] }, stage).includes('failed: No study was ended by a safety stop'));
});
test('for everybody, the studies must be run and the gate passed', () => {
  assert.deepEqual(not({ studies: [{ id: 'whole-case', verdict: 'not-run' }] }, '14b'), ['open: The studies']);
  assert.deepEqual(not({ studies: [{ id: 'whole-case', verdict: 'failed' }] }, '14b'), ['failed: The studies']);
  assert.deepEqual(not({ studies: [{ id: 'whole-case', verdict: 'incomplete' }] }, '14b'), ['failed: The studies']);
  assert.deepEqual(not({ studies: [{ id: 'whole-case', verdict: 'not-run' }] }), [], 'a release candidate does not wait for them');
});
test('the entries of the manifest are read as aapt2 prints them', () => {
  const line = (name: string, value: string) => `      E: meta-data (line=40)\n        A: http://schemas.android.com/apk/res/android:name(0x01010003)="${name}" (Raw: "${name}")\n        A: http://schemas.android.com/apk/res/android:value(0x01010024)="${value}" (Raw: "${value}")\n`;
  const tree = line('com.unfoldit.BUILD_ID', 'ab01-1') + line('com.unfoldit.FEED_HOST', 'https://x.example');
  assert.deepEqual([manifestValue(tree, 'com.unfoldit.BUILD_ID'), manifestValue(tree, 'com.unfoldit.FEED_HOST'), manifestValue(tree, 'com.unfoldit.OTHER')], ['ab01-1', 'https://x.example', '']);
});

const list = JSON.parse(read('docs/release/open-items.json')) as { certSha256: string; team: string[]; items: OpenItem[] };
test('the list in the repository is whole, and today nothing is ready', () => {
  assert.equal(new Set(list.items.map((i) => i.id)).size, list.items.length);
  for (const id of ['security-review', 'clean-install', 'upgrade', 'phone-checks', 'two-year-on-phone', 'privacy', 'support', 'incident-owner', 'signing-key', 'rollback', 'decision']) assert.ok(list.items.some((i) => i.id === id), id);
  assert.ok(list.items.find((i) => i.id === 'security-review')!.independent);
  assert.ok(list.team.length);
  assert.ok(read('docs/signoff/phase-06.md').includes(list.certSha256), 'the certificate is the one of the signed-off builds');
  const r = spawnSync(process.execPath, [join(repo, 'scripts/release-check.ts'), '--public'], { encoding: 'utf8' });
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stdout, /OPEN {4}Independent security review/); assert.match(r.stdout, /not run: .*whole-case/); assert.match(r.stdout, /Not ready: \d+ open/);
});
test('the privacy page names every permission and every address in the code', () => {
  const page = read('docs/release/privacy.md'), named = (h: string) => new Set([...page.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]!).filter((x) => h === 'permission' ? /[A-Z_]{4,}$/.test(x) : !/[A-Z_]{4,}$/.test(x)));
  assert.deepEqual([...named('permission')].sort(), [...ALLOWED].sort());
  const files = execFileSync('git', ['ls-files', 'apps/mobile', 'packages/core/src', 'packages/store/src'], { cwd: repo, encoding: 'utf8' }).split('\n').filter((f) => /\.(ts|tsx|js|kt|java|xml|gradle)$/.test(f) && !f.includes('/test/'));
  // Names of file formats, not addresses that anything is sent to.
  const formats = ['schemas.android.com', 'schemas.openxmlformats.org', 'purl.oclc.org'];
  const found = new Set(files.flatMap((file) => {
    const source = read(file);
    const literalHosts = [...source.matchAll(/https?:\/\/([a-z0-9][a-z0-9.:-]*[a-z0-9])/gi)].map((m) => m[1]!);
    const loopbackRules = [...source.matchAll(/\.hostname === '127\.0\.0\.1' && \w+\.port === '(\d+)'/g)]
      .map((m) => '127.0.0.1:' + m[1]);
    return [...literalHosts, ...loopbackRules];
  }).filter((host) => !formats.includes(host)));
  assert.ok(found.size >= 3, 'the search really finds addresses');
  assert.deepEqual([...found].filter((h) => !named('address').has(h)), []);
  assert.deepEqual([...named('address')].filter((h) => !found.has(h)), [], 'and none that is gone');
});

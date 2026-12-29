import assert from 'node:assert/strict';
import { test } from 'node:test';
import { REQUIRED_SUBTESTS, checkReport, phaseGate, type InstallManifest, type ProofReport, type Trial } from '../src/index.ts';

const manifest: InstallManifest = {
  sessionCode: 'K7Q2MX', appId: 'com.unfoldit.app.pilot', buildId: 'b1', versionCode: 1,
  apkSha256: 'a'.repeat(64), certSha256: 'c'.repeat(64), installedAt: '2026-12-29T10:00:00Z',
};
const trial = (workId: string, kind: Trial['kind'], workerProcess: string): Trial => ({
  workId, kind, appId: manifest.appId, settings: 'default', queuedProcess: 'p1', workerProcess,
  queued: { at: 1_000, boot: 5 }, left: { at: 2_000, boot: 5 }, started: { at: 32_000, boot: 5 },
  finished: { at: 33_000, boot: 5 }, firstReturn: { at: 300_000, boot: 5 }, returnProcessStart: { at: 500, boot: 5 },
});
const ok = (names: readonly string[]) => Object.fromEntries(names.map((n) => [n, { ok: true, reason: 'ok' }]));
const report = (over: Partial<ProofReport> = {}): ProofReport => ({
  schema: 1, runId: 'r1', sessionCode: 'K7Q2MX', appId: manifest.appId, buildId: 'b1', versionCode: 1,
  apkSha256: manifest.apkSha256, createdAt: '2026-12-29T11:00:00Z', now: { at: 400_000, boot: 5 },
  subtests: { database: ok(REQUIRED_SUBTESTS.database), pdf: ok(REQUIRED_SUBTESTS.pdf), share: ok(REQUIRED_SUBTESTS.share) },
  trials: [trial('w1', 'background', 'p1'), trial('w2', 'process-death', 'p2')],
  voice: { localVoiceFound: true, airplaneMode: true, playback: 'completed', fallbackReadable: true, listener: 'heard', language: 'en-IN' },
  ...over,
});
const check = (r: ProofReport, used: string[] = []) => checkReport(r, manifest, { usedRunIds: used });

test('a complete report passes', () => {
  const c = check(report());
  assert.deepEqual(c.errors, []);
  assert.equal(c.accepted, true);
});
test('a report from another session is rejected even with the right APK hash', () => {
  assert.match(check(report({ sessionCode: 'OLD111' })).errors.join(), /session/);
  assert.match(check(report({ sessionCode: null })).errors.join(), /session/);
});
test('a used report is rejected', () => assert.match(check(report(), ['r1']).errors.join(), /already used/));
test('another run than the one seen on screen is rejected', () => {
  assert.match(checkReport(report(), manifest, { usedRunIds: [], expectedRunId: 'r2' }).errors.join(), /run ID/);
});
test('any other app, build, version or APK is rejected', () => {
  for (const over of [{ appId: 'x' }, { buildId: 'b0' }, { versionCode: 2 }, { apkSha256: 'b'.repeat(64) }]) {
    assert.equal(check(report(over)).accepted, false, JSON.stringify(over));
  }
});
test('a missing or failed subtest is never a pass', () => {
  const missing = report(); delete missing.subtests.database['wrong-key-rejected'];
  assert.match(check(missing).errors.join(), /database: wrong-key-rejected missing/);
  const failed = report(); failed.subtests.pdf['not-blank'] = { ok: false, reason: 'blank' };
  assert.equal(check(failed).status.pdf, 'blocked');
  const one = report(); delete one.subtests.share['cold-share'];
  assert.equal(check(one).accepted, false);
});
test('interrupted history does not fail a report with a valid later try', () => {
  const early = { ...trial('w0', 'background', 'p1'), firstReturn: { at: 20_000, boot: 5 } };
  assert.equal(check(report({ trials: [early, ...report().trials] })).accepted, true);
});
test('only an ordinary background trial is not enough', () => {
  const c = check(report({ trials: [trial('w1', 'background', 'p1')] }));
  assert.equal(c.accepted, false);
  assert.match(c.errors.join(), /process-death/);
});
test('a self-test may leave only the listener outstanding', () => {
  const r = report(); r.voice.listener = 'not-asked';
  assert.equal(check(r).accepted, false);
  assert.equal(checkReport(r, manifest, { usedRunIds: [], allowMissingListener: true }).accepted, true);
  r.voice.playback = 'failed';
  assert.equal(checkReport(r, manifest, { usedRunIds: [], allowMissingListener: true }).accepted, false);
});
test('unexpected fields are rejected, so private text cannot slip in', () => {
  assert.match(check({ ...report(), fileName: 'x.pdf' } as ProofReport).errors.join(), /unexpected field/);
});
test('reasons must be short codes, not sentences', () => {
  const r = report(); r.subtests.pdf['not-blank'] = { ok: true, reason: 'My private file.pdf' };
  assert.match(check(r).errors.join(), /short code/);
});
test('sign-off needs a valid report and the user', () => {
  const accepted = check(report());
  assert.equal(phaseGate(accepted, { sawNoticeDate: true, voice: 'heard', said: 'passed' }), 'signed-off');
  assert.equal(phaseGate(accepted, { sawNoticeDate: true, voice: 'heard', said: null }), 'waiting-for-user');
  assert.equal(phaseGate(accepted, null), 'waiting-for-user');
  assert.equal(phaseGate(check(report({ buildId: 'b0' })), { sawNoticeDate: true, voice: 'heard', said: 'passed' }), 'blocked');
  assert.equal(phaseGate(accepted, { sawNoticeDate: false, voice: 'heard', said: 'passed' }), 'waiting-for-user');
});

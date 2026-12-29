import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  OBSERVATION_LIMIT_MS, backgroundStatus, evaluateTrial, voiceStatus, type Trial, type VoiceEvidence,
} from '../src/index.ts';

const APP = 'com.unfoldit.app.pilot';
const good = (over: Partial<Trial> = {}): Trial => ({
  workId: 'w1', kind: 'background', appId: APP, settings: 'default',
  queued: { at: 1_000, boot: 5 }, left: { at: 2_000, boot: 5 }, started: { at: 32_000, boot: 5 },
  finished: { at: 33_000, boot: 5 }, firstReturn: { at: 300_000, boot: 5 },
  queuedProcess: 'p1', workerProcess: 'p1', returnProcessStart: { at: 500, boot: 5 }, ...over,
});
const without = (key: 'left' | 'started' | 'finished' | 'firstReturn', over: Partial<Trial> = {}): Trial => {
  const t = good(over); delete t[key]; return t;
};
const killed = (over: Partial<Trial> = {}) => good({ workId: 'w2', kind: 'process-death', workerProcess: 'p2', ...over });

test('correct order passes', () => assert.equal(evaluateTrial(good()).outcome, 'passed'));

test('returning before the job finishes is interrupted for good', () => {
  const t = good({ firstReturn: { at: 20_000, boot: 5 } });
  assert.deepEqual(evaluateTrial(t), { outcome: 'interrupted', reason: 'returned-early' });
  // Still interrupted long afterwards, whatever happens later.
  assert.equal(evaluateTrial(t, { at: 9_999_999, boot: 5 }).outcome, 'interrupted');
});

test('returning between start and finish is also interrupted', () => {
  assert.equal(evaluateTrial(good({ firstReturn: { at: 32_500, boot: 5 } })).outcome, 'interrupted');
});

test('job starting before the user leaves is not evidence', () => {
  assert.equal(evaluateTrial(good({ left: { at: 32_500, boot: 5 } })).reason, 'started-before-leaving');
});

test('equal times do not prove an order', () => {
  assert.notEqual(evaluateTrial(good({ firstReturn: { at: 33_000, boot: 5 } })).outcome, 'passed');
  assert.notEqual(evaluateTrial(good({ left: { at: 32_000, boot: 5 } })).outcome, 'passed');
});

test('a finish without a later opening is still pending', () => {
  assert.equal(evaluateTrial(without('firstReturn')).outcome, 'pending');
});

test('a job starting sooner than 30 seconds is not accepted', () => {
  assert.equal(evaluateTrial(good({ started: { at: 10_000, boot: 5 }, finished: { at: 11_000, boot: 5 } })).reason, 'started-too-soon');
});

test('fifteen quiet minutes without a finish is blocked', () => {
  const t = without('firstReturn'); delete t.finished; delete t.started;
  assert.equal(evaluateTrial(t, { at: 2_000 + OBSERVATION_LIMIT_MS - 1, boot: 5 }).outcome, 'pending');
  assert.deepEqual(evaluateTrial(t, { at: 2_000 + OBSERVATION_LIMIT_MS, boot: 5 }), { outcome: 'blocked', reason: 'limit-expired' });
  const back = { ...t, firstReturn: { at: 2_000 + OBSERVATION_LIMIT_MS, boot: 5 } };
  assert.equal(evaluateTrial(back).outcome, 'blocked');
});

test('a finish after the limit cannot pass', () => {
  const late = 2_000 + OBSERVATION_LIMIT_MS + 1;
  const t = good({ started: { at: late - 5, boot: 5 }, finished: { at: late, boot: 5 }, firstReturn: { at: late + 10, boot: 5 } });
  assert.equal(evaluateTrial(t).outcome, 'blocked');
});

test('a restart makes timing invalid', () => {
  assert.equal(evaluateTrial(good({ finished: { at: 33_000, boot: 6 } })).reason, 'restarted');
  assert.equal(evaluateTrial(without('firstReturn'), { at: 1, boot: 6 }).reason, 'restarted');
});

test('process death needs a new process', () => {
  assert.equal(evaluateTrial(killed()).outcome, 'passed');
  assert.equal(evaluateTrial(killed({ workerProcess: 'p1' })).reason, 'process-survived');
});

// Real times from the Redmi Note 14 5G on 29 December 2026: opening the app started the job, 0.05 s before the screen.
test('a job set off by opening the app itself never passes', () => {
  const t = killed({ left: { at: 3_280, boot: 5 }, started: { at: 72_630, boot: 5 }, finished: { at: 72_640, boot: 5 }, firstReturn: { at: 72_680, boot: 5 }, returnProcessStart: { at: 72_100, boot: 5 } });
  assert.deepEqual(evaluateTrial(t), { outcome: 'interrupted', reason: 'started-by-opening' });
});
test('a job that ran in its own process long before the opening still passes', () => {
  assert.equal(evaluateTrial(killed({ returnProcessStart: { at: 31_800, boot: 5 } })).outcome, 'passed');
  assert.equal(evaluateTrial(killed({ returnProcessStart: { at: 299_500, boot: 5 } })).outcome, 'passed');
});
test('a return without its process start is not accepted', () => {
  const t = good(); delete t.returnProcessStart;
  assert.equal(evaluateTrial(t).outcome, 'blocked');
});
test('opening at the limit without a finish is still blocked', () => {
  const back = 2_000 + OBSERVATION_LIMIT_MS + 5_000;
  const t = killed({ started: { at: back - 50, boot: 5 }, finished: { at: back - 40, boot: 5 }, firstReturn: { at: back, boot: 5 }, returnProcessStart: { at: back - 600, boot: 5 } });
  assert.deepEqual(evaluateTrial(t), { outcome: 'blocked', reason: 'limit-expired' });
});

test('a worker error is blocked', () => assert.equal(evaluateTrial(good({ error: 'io' })).outcome, 'blocked'));

test('both kinds of trial are required', () => {
  const s = backgroundStatus([good()], APP);
  assert.equal(s.status, 'pending');
  assert.deepEqual(s.outstanding, ['process-death']);
  assert.equal(backgroundStatus([good(), killed()], APP).status, 'pass');
});

test('force stop is recorded but never counts', () => {
  assert.deepEqual(backgroundStatus([good(), good({ workId: 'w3', kind: 'force-stop' })], APP).outstanding, ['process-death']);
});

test('trials from another app never fill a gap', () => {
  const s = backgroundStatus([good(), killed({ appId: 'com.unfoldit.app.selftest' })], APP);
  assert.equal(s.status, 'pending');
});

test('a retry counts and the interrupted try stays in history', () => {
  const early = good({ workId: 'w0', firstReturn: { at: 20_000, boot: 5 } });
  const s = backgroundStatus([early, good(), killed()], APP);
  assert.equal(s.status, 'pass');
  assert.equal(s.history.find((h) => h.workId === 'w0')?.outcome, 'interrupted');
});

test('an interrupted try alone leaves the proof pending, a blocked one blocks it', () => {
  assert.equal(backgroundStatus([good({ firstReturn: { at: 20_000, boot: 5 } })], APP).status, 'pending');
  assert.equal(backgroundStatus([good({ error: 'io' }), killed()], APP).status, 'blocked');
});

test('a pass that needed changed phone settings is disclosed', () => {
  assert.equal(backgroundStatus([good(), killed()], APP).neededChangedSettings, false);
  assert.equal(backgroundStatus([good({ settings: 'changed' }), killed()], APP).neededChangedSettings, true);
});

test('reusing a work ID is rejected', () => {
  assert.equal(backgroundStatus([good(), killed({ workId: 'w1' })], APP).status, 'blocked');
});

const voice = (over: Partial<VoiceEvidence> = {}): VoiceEvidence => ({
  localVoiceFound: true, airplaneMode: true, playback: 'completed', fallbackReadable: true, listener: 'heard', language: 'en-IN', ...over,
});
test('voice needs a listener', () => {
  assert.equal(voiceStatus(voice()).status, 'pass');
  assert.deepEqual(voiceStatus(voice({ listener: 'not-asked' })), { status: 'pending', reason: 'listener-outstanding' });
  assert.equal(voiceStatus(voice({ listener: 'not-heard' })).status, 'blocked');
});
test('voice must be tested in airplane mode', () => assert.equal(voiceStatus(voice({ airplaneMode: false })).status, 'pending'));
test('no local voice is allowed only with a readable fallback', () => {
  assert.equal(voiceStatus(voice({ localVoiceFound: false, playback: 'not-run' })).status, 'unavailable');
  assert.equal(voiceStatus(voice({ localVoiceFound: false, playback: 'not-run', fallbackReadable: false })).status, 'blocked');
});
test('a broken player blocks even when a fallback exists', () => {
  assert.equal(voiceStatus(voice({ playback: 'failed' })).status, 'blocked');
  assert.equal(voiceStatus(voice({ localVoiceFound: false, playback: 'failed' })).status, 'blocked');
});

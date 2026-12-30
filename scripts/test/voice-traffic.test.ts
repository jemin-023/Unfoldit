import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { added, readCount, verdict, type Interval, type Reading, type Step } from '../voice-traffic-core.ts';

const dump = (rows: string, status = 'OK') => `BPF map status:\n  mAppUidStatsMap: ${status}\n\nBPF map content:\n  mAppUidStatsMap:\n    uid rxBytes rxPackets txBytes txPackets\n${rows}  mStatsMapA:\n    10200 1 1 1 1\n`;
test('the list: a row, no row, and a list that cannot be trusted are three things', () => {
  assert.deepEqual(readCount(dump('    10320 5 1 6 2\n    10200 191 4 152 3\n'), 10200), { count: { rx: 191, rxPackets: 4, tx: 152, txPackets: 3 } });
  assert.deepEqual(readCount(dump('    10320 5 1 6 2\n'), 10200), { count: null });
  assert.deepEqual(readCount(dump('    -253 5 1 6 2\n    10200 7 1 6 2\n'), 10200), { count: { rx: 7, rxPackets: 1, tx: 6, txPackets: 2 } });
  for (const bad of ['', dump('    10320 5 1 x 2\n    10200 7 1 6 2\n'), dump('    10200 1 1 1 1\n', 'ERROR'), dump(''), dump('    10200 1 1 1 1\n    10200 1 1 1 1\n'), dump('    10200 1 1 1 1\n').replace('rxPackets', 'x')]) assert.equal(readCount(bad, 10200), null);
});
const at = (n: number | null, more: Partial<Reading> = {}): Reading => ({ boot: 'b', uid: 10200, version: '1', count: n === null ? null : { rx: n, rxPackets: n, tx: n, txPackets: n }, ...more });
const STEPS: Step[] = ['control-1', 'quiet', 'online-en', 'online-hi', 'offline-en', 'offline-hi', 'back-online', 'control-2'];
/** `at[n]` is the count after step n. */
const run = (counts: (number | null)[], change: (l: Interval[]) => Interval[] = (l) => l) => change(STEPS.map((step, i) => ({ step, from: at(i ? counts[i - 1]! : null), to: at(counts[i]!), ok: true })));
const clean = [9, 9, 9, 9, 9, 9, 9, 20], both = (l: Interval[]) => [verdict(l, 'en').verdict, verdict(l, 'hi').verdict];
test('approved only when nothing was added and both controls were seen', () => assert.deepEqual(both(run(clean)), ['approved', 'approved']));
test('one byte is enough to refuse, and only the language it belongs to when that is clear', () => {
  assert.deepEqual(both(run([9, 9, 10, 10, 10, 10, 10, 20])), ['traffic-seen', 'approved']);
  assert.deepEqual(both(run([9, 9, 9, 9, 9, 10, 10, 20])), ['approved', 'traffic-seen']);
  assert.deepEqual(both(run([9, 10, 10, 10, 10, 10, 10, 20])), ['traffic-seen', 'traffic-seen']); // quiet
  assert.deepEqual(both(run([9, 9, 9, 9, 9, 9, 10, 20])), ['traffic-seen', 'traffic-seen']); // sent later
  assert.deepEqual(both(run(clean, (l) => l.map((i) => (i.step === 'offline-en' ? { ...i, from: at(10), to: at(10) } : i)))), ['inconclusive', 'inconclusive']); // a count that went back
  for (const k of ['rx', 'rxPackets', 'tx', 'txPackets'] as const) assert.equal(verdict(run(clean, (l) => l.map((i) => ({ ...i, ...(STEPS.indexOf(i.step) >= 2 ? { to: { ...i.to, count: { ...i.to.count!, [k]: i.to.count![k] + 1 } } } : {}), ...(STEPS.indexOf(i.step) >= 3 ? { from: { ...i.from, count: { ...i.from.count!, [k]: i.from.count![k] + 1 } } } : {}) }))), 'en').verdict, 'traffic-seen', k);
});
test('a control that is not seen, a missing row, a restart or an update prove nothing', () => {
  for (const l of [run([null, null, null, null, null, null, null, null]), run([null, null, null, null, null, null, null, 20]), run([9, 9, 9, 9, 9, 9, 9, 9]), run([9, 9, null, 9, 9, 9, 9, 20]),
    run(clean, (x) => x.slice(0, -1)), run(clean, (x) => [x[1]!, x[0]!, ...x.slice(2)]), run(clean, (x) => x.map((i) => (i.step === 'back-online' ? { ...i, to: at(9, { boot: 'c' }) } : i))), run(clean, (x) => x.map((i) => (i.step === 'online-hi' ? { ...i, to: at(9, { version: '2' }) } : i))), run(clean, (x) => x.map((i) => (i.step === 'control-1' ? { ...i, ok: false } : i)))]) assert.deepEqual(both(l), ['inconclusive', 'inconclusive']);
  assert.deepEqual(both(run(clean, (x) => x.map((i) => (i.step === 'online-hi' ? { ...i, ok: false } : i)))), ['approved', 'inconclusive']);
  assert.equal(added({ from: at(5), to: at(4) }), null);
});
test('the approvals in the app are exactly what the recorded run proved', () => {
  const j = (p: string) => JSON.parse(readFileSync(join(import.meta.dirname, '../..', p), 'utf8'));
  const run = j('docs/signoff/phase-04-voice-traffic.json'), { approvals } = j('packages/fixtures/speech/voice-approvals.json') as { approvals: { language: 'en' | 'hi'; voice: string; versionCode: number; signer: string; phone: string }[] };
  assert.equal(new Set(approvals.map((a) => a.language)).size, approvals.length);
  for (const a of approvals) {
    assert.equal(run[a.language].verdict, 'approved');
    for (const s of ['online', 'offline']) { const i = run.intervals.find((x: { step: string }) => x.step === `${s}-${a.language}`); assert.equal(i.said, `DONE ${a.voice} 12 of 12`); assert.deepEqual(i.added, { rx: 0, rxPackets: 0, tx: 0, txPackets: 0 }); }
    assert.deepEqual([a.versionCode, a.signer, a.phone], [run.engine.versionCode, run.engine.signers.at(-1), run.phone]);
  }
});

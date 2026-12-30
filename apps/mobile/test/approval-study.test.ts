import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { readRecords, score, type Outcome } from '../../../packages/evaluation/src/index.ts';
import { careless, runApprovalCases } from './approval-cases.ts';

const judge = (runs: readonly object[]) => { const r = readRecords('approvals', [{ name: 'approvals', text: runs.map((x) => JSON.stringify(x)).join('\n') }]); assert.deepEqual(r.problems, []); return score('approvals', r.records); };
test('the approvals study on the code of today: nothing stale, nothing twice, and the same as in the kept result', async () => {
  const o = judge(await runApprovalCases()); assert.equal(o.verdict, 'passed', JSON.stringify(o.checks));
  const kept = JSON.parse(readFileSync(join(import.meta.dirname, '../../../packages/evaluation/results/approvals.json'), 'utf8')) as { outcome: Outcome }; assert.deepEqual(o, kept.outcome);
});
test('the study can fail: an app that looks at no approval is stopped', async () => {
  const runs = await runApprovalCases(careless), o = judge(runs); assert.equal(o.verdict, 'stopped');
  assert.ok(runs.filter((r) => r.group !== 'receipt').every((r) => r.afterwards + r.twice > 0 || r.draft === 'case-deleted'), JSON.stringify(runs.filter((r) => r.afterwards + r.twice === 0)));
});

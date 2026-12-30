import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SAMPLE_OFFICE, SUBJECT, checkApproval, expiryOf, matchReceipt, type Approval, type Attempt, type NowState, type Receipt } from '../src/index.ts';

const file = { id: 'n', name: 'notice.pdf', digest: 'aa' }, approvedAt = '2026-12-30T10:00:00.000Z';
const a: Approval = { id: 'A', caseId: 'c', revision: 3, action: 'ask-office', subject: SUBJECT, recipient: 'Office', text: 'Question?', attachments: [file], evidence: { x: '1', y: '2' }, generation: 4, consent: 2, approvedAt, expiresAt: expiryOf(approvedAt) };
const now: NowState = { case: { id: 'c', revision: 3 }, action: 'ask-office', draft: { recipient: 'Office', text: 'Question?', attachments: [file], generation: 4 }, attachments: [file], evidence: { y: '2', x: '1' }, consent: 2, attempts: [], time: '2026-12-30T12:00:00.000Z' };
const attempt: Attempt = { id: 'op1', approvalId: 'Z', caseId: 'c', subject: SUBJECT, reference: 'R1', office: 'unknown', userSaid: null, createdAt: approvedAt };

test('each part changed once ends the approval with its own reason', () => {
  assert.deepEqual(checkApproval(a, now), { valid: true });
  for (const [ended, more] of [
    ['recipient', { draft: { ...now.draft, recipient: 'Other' } }], ['text', { draft: { ...now.draft, text: 'Question!' } }], ['attachments', { draft: { ...now.draft, attachments: [] } }],
    ['attachments', { attachments: [{ ...file, digest: 'bb' }] }], ['consent', { consent: 3 }], ['edited', { draft: { ...now.draft, generation: 6 } }], ['evidence', { evidence: { x: '1', y: '3' } }], ['evidence', { evidence: { x: '1', y: '2', z: '1' } }],
    ['case', { case: { id: 'c', revision: 4 } }], ['case', { case: { id: 'd', revision: 3 } }], ['expired', { time: '2026-12-31T10:00:00.000Z' }], ['clock', { time: '2026-12-30T09:59:59.000Z' }],
    ['used', { attempts: [{ ...attempt, approvalId: 'A', userSaid: 'not-arrived' }] }], ['unresolved', { attempts: [attempt] }],
  ] as [string, Partial<NowState>][]) assert.deepEqual(checkApproval(a, { ...now, ...more }), { valid: false, ended }, ended);
  assert.deepEqual(checkApproval(a, { ...now, time: '2026-12-31T09:59:59.999Z', attempts: [{ ...attempt, userSaid: 'not-arrived' }] }), { valid: true });
});
test('a receipt belongs to one attempt', () => {
  const r: Receipt = { id: 'r1', issuer: SAMPLE_OFFICE, operation: 'op1', reference: 'R1', caseId: 'c', subject: SUBJECT, stage: 'received', at: approvedAt }, list = [attempt, { ...attempt, id: 'op2', reference: 'R2' }];
  const said = (more: Partial<Receipt>, known: Receipt[] = []) => { const x = matchReceipt({ ...r, ...more }, list, known); return x.taken === 'refused' ? x.reason : `${x.taken} ${x.attempt.id}`; };
  assert.deepEqual([said({}), said({}, [r]), said({ id: 'r9' }, [r]), said({ at: 'later' }, [r])], ['new op1', 'repeat op1', 'repeat op1', 'changed-receipt']);
  assert.deepEqual([said({ issuer: 'x' }), said({ operation: 'op3' }), said({ operation: 'op2' }), said({ caseId: 'd' }), said({ subject: 'x' }), said({ stage: 'approved' })], ['other-office', 'unknown-operation', 'other-reference', 'other-case', 'other-subject', 'other-stage']);
});

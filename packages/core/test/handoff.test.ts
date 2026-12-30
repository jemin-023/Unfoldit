import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkApproval, contactsIn, isStale, stateOf, suggestLabel, type Approval, type Handoff, type NowState, type Reply } from '../src/index.ts';
import { readJson } from '../../fixtures/src/index.ts';

const file = { id: 'du-2026-12-15', name: 'notice.pdf', digest: 'aaa' };
const approval: Approval = { id: 'ap1', caseId: 'c1', revision: 3, action: 'ask-office', subject: 'list', recipient: 'office@example.invalid', text: 'Please send the list.', attachments: [file], evidence: { a: '1', b: '2' }, generation: 4, consent: 2, approvedAt: '2026-12-30T10:00:00Z', expiresAt: '2026-12-31T10:00:00Z', channel: 'email', heading: 'A question [UF-1]', reference: 'UF-1' };
const now = (): NowState => ({ case: { id: 'c1', revision: 3 }, action: 'ask-office', draft: { recipient: approval.recipient, text: approval.text, attachments: [{ ...file }], generation: 4, channel: 'email', heading: approval.heading!, reference: 'UF-1' }, attachments: [{ ...file }], evidence: { b: '2', a: '1' }, consent: 2, attempts: [], handoffs: [], time: '2026-12-30T11:00:00Z' });
const draft = (more: Partial<NowState['draft']>) => (n: NowState) => ({ ...n, draft: { ...n.draft, ...more } });

test('an unchanged approval holds', () => { assert.deepEqual(checkApproval(approval, now()), { valid: true }); });
const changes: [string, (n: NowState) => NowState, string][] = [
  ['recipient', draft({ recipient: 'other@example.invalid' }), 'recipient'],
  ['one letter of the text', draft({ text: 'Please send the lists' }), 'text'],
  ['a space at the end', draft({ text: `${approval.text} ` }), 'text'],
  ['subject line', draft({ heading: 'Another [UF-1]' }), 'heading'],
  ['reference', draft({ reference: 'UF-2' }), 'reference'],
  ['channel', draft({ channel: 'dialler' }), 'channel'],
  ['a file added', (n) => ({ ...n, draft: { ...n.draft, attachments: [file, { ...file, id: 'x' }] } }), 'attachments'],
  ['the file removed', draft({ attachments: [] }), 'attachments'],
  ['the file’s bytes changed', (n) => ({ ...n, attachments: [{ ...file, digest: 'bbb' }] }), 'attachments'],
  ['the file renamed', (n) => ({ ...n, attachments: [{ ...file, name: 'b.pdf' }] }), 'attachments'],
  ['permission to attach withdrawn and given again', (n) => ({ ...n, consent: 4 }), 'consent'],
  ['text changed and changed back', draft({ generation: 6 }), 'edited'],
  ['a source has a new version', (n) => ({ ...n, evidence: { a: '1', b: '3' } }), 'evidence'],
  ['a source is gone', (n) => ({ ...n, evidence: { a: '1' } }), 'evidence'],
  ['the case has a new version', (n) => ({ ...n, case: { ...n.case, revision: 4 } }), 'case'],
  ['another case', (n) => ({ ...n, case: { ...n.case, id: 'c2' } }), 'case'],
  ['another action', (n) => ({ ...n, action: 'follow-up' }), 'action'],
  ['a day later', (n) => ({ ...n, time: '2026-12-31T10:00:00Z' }), 'expired'],
  ['the clock set back', (n) => ({ ...n, time: '2026-12-30T09:00:00Z' }), 'clock'],
  ['used before', (n) => ({ ...n, handoffs: [{ approvalId: 'ap1', caseId: 'c1', subject: 'list', userSaid: 'sent' }] }), 'used'],
];
test('there are twenty changes', () => { assert.equal(changes.length, 20); });
for (const [name, change, ended] of changes) test(`changed approval: ${name}`, () => { assert.deepEqual(checkApproval(approval, change(now())), { valid: false, ended }); });
test('an unanswered handoff blocks the same question', () => {
  assert.deepEqual(checkApproval(approval, { ...now(), handoffs: [{ approvalId: 'old', caseId: 'c1', subject: 'list', userSaid: null }] }), { valid: false, ended: 'unresolved' });
});

const handoff: Handoff = { id: 'h1', approvalId: 'ap1', caseId: 'c1', subject: 'list', action: 'ask-office', channel: 'email', reference: 'UF-1', evidence: { a: '1' }, createdAt: '2026-12-30T11:00:00Z', userSaid: null };
const reply = (label: Reply['label']): Reply => ({ id: 'r1', caseId: 'c1', about: 'h1', text: 'x', label, addedAt: '2026-12-31T00:00:00Z' });
test('handed off, said sent, said not sent and answered are four different states', () => {
  assert.deepEqual([stateOf(handoff, []), stateOf({ ...handoff, userSaid: 'sent' }, []), stateOf({ ...handoff, userSaid: 'not-sent' }, []), stateOf({ ...handoff, userSaid: 'sent' }, [reply('partial')])], ['handed-off', 'sent', 'not-sent', 'replied']);
});
test('a copy is stale once something under it changed, unless it never went', () => {
  assert.equal(isStale(handoff, { a: '1' }), false);
  assert.equal(isStale(handoff, { a: '2' }), true);
  assert.equal(isStale({ ...handoff, userSaid: 'not-sent' }, { a: '2' }), false);
});
test('the label of a reply is only a suggestion from plain words', () => {
  for (const [text, label] of [
    ['Your application is returned as incomplete.', 'returned'], ['Your request has been rejected.', 'rejected'], ['Your request is rejected because the form is incomplete.', 'rejected'],
    ['The list of covered departments is given below: Physics, Chemistry.', 'answered'], ['We will look into it.', 'evasive'], ['Some departments are covered.', 'partial'], ['This is an automatic reply.', 'unrelated'], ['Thank you for your email.', null],
  ] as const) assert.equal(suggestLabel(text), label, text);
});
test('contacts are only what a line of the paper says, with that line', () => {
  const du = (readJson('records/du-lines.json') as { pages: Record<string, { lines: { line: number; text: string | null }[] }> }).pages['du-2026-12-15']!.lines;
  assert.deepEqual(contactsIn(du).map((c) => [c.kind, c.value, c.line]), [['email', 'office@admission.du.ac.in', 6], ['phone', '011-27666073', 7]]);
  assert.deepEqual(contactsIn([{ line: 1, text: 'Call 011-27667890 or +91 98765 43210 before 2026-12-10.' }, { line: 2, text: null }]).map((c) => [c.kind, c.value]), [['phone', '011-27667890'], ['phone', '+91 98765 43210']]);
});

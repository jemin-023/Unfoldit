import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WEEKENDS, compareEducation, educationGrievanceClocks } from '@unfoldit/core';
import { educationExamples } from '../src/selftest/education-review.ts';

test('the historical DU and UGC examples preserve scope and keep the live pack disabled', () => {
  const example = educationExamples();
  const refund = example.refund;
  assert.equal(refund.status, 'conditional');
  assert.deepEqual(refund.local.map(({ percent, when, dates }) => [percent, when, dates]), [
    ['50', 'not-covered', ['2026-12-10']],
    ['100', 'covered', ['2026-12-20']],
  ]);
  assert.deepEqual([refund.national, refund.applicability, refund.depositMinor, refund.deductionMinor], [['80', '90'], 'unresolved', 20_000, null]);
  assert.ok(refund.noticeRoles.some((notice) => notice.role === 'replaced' || notice.role === 'replaced-within-scope'));
  assert.equal(example.certificate.status, 'differs');
  assert.equal(example.cautionMoney.status, 'missing');
  assert.equal(example.turnaround.status, 'differs');
  assert.equal(example.advanceFees.status, 'differs');
  assert.equal(example.prospectus.status, 'optional');
  assert.deepEqual(example.unsupported, { status: 'unsupported', passage: 'This product manual specifies a 12-month service interval.' });
  assert.equal(example.pack.kind, 'unavailable');
});

test('scope, receipts, silence and missing amounts stay distinct', () => {
  const clause = { documents: ['original marksheet'], retention: false };
  assert.equal(compareEducation({ kind: 'certificate', document: 'original marksheet', action: 'inspect', clause }).status, 'matches');
  assert.equal(compareEducation({ kind: 'certificate', document: 'leaving certificate', action: 'retain', clause }).status, 'missing');
  assert.equal(compareEducation({ kind: 'certificate', document: 'copy', action: 'inspect', clause }).status, 'missing');
  assert.deepEqual(compareEducation({ kind: 'caution-money', depositMinor: 20_000, receiptMinor: 10_000 }), { status: 'differs', paidMinor: 10_000 });
  assert.equal(compareEducation({ kind: 'caution-money', depositMinor: 20_000, receiptMinor: 20_000 }).status, 'matches');
  assert.deepEqual(compareEducation({ kind: 'turnaround', requestReceived: '2026-12-18', confirmedPayment: null, days: 15 }), { status: 'missing', target: '2027-01-02' });
  assert.equal(compareEducation({ kind: 'advance-fees', courseMonths: 9, chargedMonths: 12, permittedMonths: 12 }).status, 'differs');
  assert.equal(compareEducation({ kind: 'prospectus', purchase: 'silent' }).status, 'missing');
  assert.equal(compareEducation({ kind: 'prospectus', purchase: 'compulsory' }).status, 'compulsory');
});

test('the three grievance clocks start from their own receipts and use their own calendars', () => {
  const clocks = educationGrievanceClocks({
    committeeReceived: '2026-12-14', studentReceivedDecision: '2026-12-18', ombudspersonReceived: '2027-01-04',
  }, WEEKENDS);
  assert.deepEqual(clocks, {
    committee: { strength: 'preferred', unit: 'working-days', date: '2027-01-04' },
    appeal: { strength: 'limit', unit: 'calendar-days', date: '2027-01-02' },
    ombudsperson: { strength: 'handling-example', unit: 'calendar-days', date: '2027-02-03' },
  });
  const noReceipt = educationGrievanceClocks({ committeeReceived: '2026-12-14', ombudspersonReceived: '2027-01-04' }, WEEKENDS);
  assert.equal(noReceipt.appeal.date, null);
  assert.equal(educationGrievanceClocks({ committeeReceived: '2026-12-14' }, null).committee.date, null);
});

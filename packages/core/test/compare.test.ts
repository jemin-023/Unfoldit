import assert from 'node:assert/strict';
import { test } from 'node:test';
import { officeFile, toPackage, unzip } from '../../fixtures/src/office.ts';
import { amountsIn, checkInvoice, compareCase, compareChecklist, comparePapers, daysIn, lengthsIn, readDocx } from '../src/index.ts';

const file = (n: string) => { const d = readDocx(toPackage(unzip(officeFile(n)))); if (d.kind !== 'read') throw new Error(d.reason); return d.text; };
const one = (a: string, b: string) => { const r = comparePapers(a, b).rows[0]!; return [r.label, r.reason]; };
const label = (a: string, b: string) => one(a, b)[0];

test('the offer and the agreement of the phone check: one difference, one exception, one not mentioned', () => {
  const v = compareCase('promise', file('promise.docx'), file('contract.docx'), '2026-12-30');
  assert.deepEqual(v.rows.map((r) => [r.label, r.from, r.to]), [['differs', '₹1,200', '₹1,350'], ['exception', undefined, undefined], ['agrees', undefined, undefined], ['not-mentioned', undefined, undefined]]);
  assert.equal(v.rows[1]!.exception, 'except in the first three months'); assert.equal(v.rows[3]!.b, null); assert.ok(v.rows.slice(0, 3).every((r) => r.b?.words));
  assert.deepEqual([v.onlyB.map((p) => p.words), v.skipped.map((p) => p.words)], [['The agreement starts on 1 April 2026.'], ['Offer of 3 March 2026']]);
});
test('silence is never shown as "not allowed"', () => {
  const contract = 'Terms\n\nThe rent is ₹20,000 per month.\n\nThe tenant must not smoke in the flat.\n\nNo parties are allowed after 10 pm.';
  for (const a of ['You may keep a small dog.', 'Parking is included.', 'You can sublet the flat.', 'The lift works on Sundays.']) assert.equal(label(a, contract), 'not-mentioned', a);
});
test('only words that forbid give "not allowed"', () => {
  assert.equal(label('You can cancel at any time.', 'The customer may not cancel at any time.'), 'not-allowed');
  assert.equal(label('You may keep pets.', 'Pets are not allowed.'), 'not-allowed'); assert.equal(label('The deposit is refundable.', 'The deposit is non-refundable.'), 'not-allowed');
  assert.notEqual(label('Pets are not allowed.', 'Pets are not allowed.'), 'not-allowed');
});
test('an exception is never dropped, wherever it stands', () => {
  for (const b of ['You can cancel at any time, except in December.', 'Except in December, you can cancel at any time.', 'You can cancel at any time unless a payment is late.', 'You can cancel at any time. This does not apply in December.', 'You can cancel at any time. However, a payment must not be late.', 'You can cancel at any time, but not in the first year.', 'You can cancel only if no payment is late.']) {
    const r = comparePapers('You can cancel at any time.', b).rows[0]!; assert.equal(r.label, 'exception', b); assert.ok(r.exception && b.includes(r.exception), b);
  }
  // In a clause of its own, further down.
  const far = comparePapers('You can cancel at any time.', '1. You can cancel at any time.\n\n2. The fee is ₹500.\n\n3. Cancelling is not allowed in December.').rows[0]!; assert.ok(['exception', 'check'].includes(far.label)); assert.match(far.also!.words, /not allowed in December/);
  // Beside another difference it is still shown.
  const both = comparePapers('The monthly fee is ₹500.', 'The monthly fee is ₹600, except in May.').rows[0]!; assert.deepEqual([both.label, both.exception], ['differs', 'except in May']);
});
test('amounts: written in other ways, another currency, another length of time', () => {
  assert.equal(label('The fee is ₹1,200 per month.', 'The fee is Rs. 1200.00 per month.'), 'agrees'); assert.deepEqual(one('The fee is £30.', 'The fee is £35.'), ['differs', 'amount']);
  assert.deepEqual(one('The fee is ₹100 per month.', 'The fee is ₹1,200 per year.'), ['check', 'per']); assert.deepEqual(one('The fee is ₹100 per month.', 'The fee is ₹100 per year.'), ['check', 'per']); assert.deepEqual(one('The fee is ₹100 a month.', 'The fee is ₹100.'), ['check', 'per']);
  assert.deepEqual(one('The fee is £30.', 'The fee is €30.'), ['check', 'currency']); assert.deepEqual(one('The fee is £30.', 'The fee is set by the seller.'), ['check', 'no-amount']);
  assert.deepEqual(one('Installation is free.', 'Installation costs ₹500.'), ['differs', 'free']); assert.deepEqual(one('Installation is free.', 'Installation is included in the price.'), ['agrees', 'same']); assert.deepEqual(one('Late payment costs 2% interest.', 'Late payment costs 3% interest.'), ['differs', 'amount']);
});
test('dates and lengths of time', () => {
  assert.equal(label('Delivery is on 3 March 2026.', 'Delivery is on March 3, 2026.'), 'agrees'); assert.deepEqual(one('Delivery is on 3 March 2026.', 'Delivery is on 5 March 2026.'), ['differs', 'date']);
  assert.deepEqual(one('Delivery is on 3 April 2026.', 'Delivery is on 03/04/2026.'), ['check', 'unclear-date'], 'a date that can be read in two ways is asked about');
  assert.deepEqual(one('Refunds arrive within 14 days.', 'Refunds arrive within 30 days.'), ['differs', 'length']); assert.equal(label('Refunds arrive within 14 days.', 'Refunds arrive within two weeks.'), 'agrees'); assert.deepEqual(one('Refunds arrive within 30 days.', 'Refunds arrive within one month.'), ['check', 'length']);
  assert.deepEqual(one('Refunds arrive within 10 days.', 'Refunds arrive within 10 working days.'), ['differs', 'length']); assert.deepEqual(one('You can cancel at any time.', 'You can cancel with 30 days notice.'), ['check', 'extra']);
});
test('a loose match is a question, and two passages that disagree are both shown', () => {
  assert.equal(label('The boiler has a warranty of two years.', 'The boiler is cleaned every winter.'), 'check');
  const r = comparePapers('The fee is ₹500.', '1. The fee is ₹500.\n\n2. The fee is ₹700.').rows[0]!; assert.deepEqual([r.label, r.reason], ['check', 'several']); assert.ok(r.b && r.also);
});
test('amounts, dates and lengths are read apart', () => {
  assert.deepEqual(amountsIn('Pay ₹1,20,000.50 by 3 March 2026, then 12.5% or US$40 a month within 14 days, clause 7, in 2026.').map((a) => [a.value, a.currency, a.per]), [['120000.5', 'INR', null], ['12.5', '%', null], ['40', 'USD', 'month']]);
  assert.deepEqual(amountsIn('−5.00 and (10.00) and -£3').map((a) => a.value), ['-5', '-10', '-3']);
  assert.deepEqual(daysIn('3rd of March 2026, 2026-03-04, 25/12/2026, 31 February 2026').map((d) => d.date), ['2026-03-03', '2026-03-04', '2026-12-25', null]); assert.deepEqual(lengthsIn('₹500 a month for the first three months').map((l) => l.months), [3]);
});

const sum = (t: string) => { const v = checkInvoice(t); return [v.state, v.difference, v.problem?.kind ?? null]; };
test('the invoice of the phone check: 0.02 too much, and clear with 90.02', () => {
  const bill = (due: string) => `Invoice 1042\n\nTotal including tax: 100.02\nPrepaid: 10.00\nAmount due: ${due}`;
  const v = checkInvoice(bill('90.04')); assert.deepEqual([v.state, v.expected, v.difference, v.absent], ['difference', '90.02', '0.02', ['rounding']]); assert.deepEqual(sum(bill('90.02')), ['fits', '0', null]);
  assert.deepEqual(sum('Total 100.02, prepaid 10.00, due 90.04'), ['difference', '0.02', null]); assert.deepEqual(sum('Total | 100.02\n\nPaid | 10.00\n\nDue | 90.02'), ['fits', '0', null]);
});
test('rounding, exact decimals, and lines that are not the total', () => {
  assert.deepEqual(sum('Subtotal ₹90.00\nTax ₹10.40\nGrand total ₹100.40\nRounding off -₹0.40\nBalance due ₹100.00'), ['fits', '0', null]); assert.deepEqual(sum('Total £0.30\nDeposit £0.10\nTo pay £0.20'), ['fits', '0', null]);
  assert.deepEqual(sum('Total before tax 80.00\nTotal including VAT 100.00\nPaid (20.00)\nDue date 3 March 2026\nAmount due 80.00'), ['fits', '0', null]); assert.deepEqual(sum('Total 1,00,000.10\nAdvance 50,000.05\nBalance due 50,000.05'), ['fits', '0', null]);
});
test('no result without the amounts, with two of them, or with two currencies', () => {
  assert.deepEqual(sum('Prepaid 10.00\nAmount due 90.02'), ['no-result', null, 'missing']); assert.deepEqual(sum('Total 100.02\nPrepaid 10.00'), ['no-result', null, 'missing']); assert.deepEqual(sum(''), ['no-result', null, 'missing']);
  assert.deepEqual(sum('Total £100.02\nPrepaid €10.00\nAmount due £90.02'), ['no-result', null, 'currency']); assert.deepEqual(sum('Total 100.02\nGrand total 110.02\nAmount due 90.02'), ['no-result', null, 'several']); assert.deepEqual(sum('Total 100.02\nInvoice total 100.02\nAmount due 100.02'), ['fits', '0', null]);
});
test('a checklist: supplied, missing, or the wrong form', () => {
  const v = compareChecklist('Documents needed:\n- Original passport\n- Two passport photos\n- Bank statement\n- Certified copy of the birth certificate\n- Marriage certificate, if applicable\n- Application form', '- Passport (copy)\n- 2 photographs\n- Birth certificate, certified copy\n- Bank statement to follow\n- Library card\n- Application form');
  assert.deepEqual(v.rows.map((r) => [r.a.words, r.label, r.reason]), [['Original passport', 'check', 'form'], ['Two passport photos', 'check', 'loose'], ['Bank statement', 'missing', 'said-missing'], ['Certified copy of the birth certificate', 'supplied', 'found'], ['Marriage certificate, if applicable', 'missing', 'nothing-found'], ['Application form', 'supplied', 'found']]);
  assert.equal(v.rows[4]!.exception, 'if applicable'); assert.deepEqual(v.onlyB.map((p) => p.words), ['Library card']);
});
test('a lease with headings: the clause is found by its heading, and nothing is lost', () => {
  const lease = "LEASE AGREEMENT\n\n1. Rent. The Tenant shall pay ₹18,500 per month by the 5th day of each month. Water is charged separately.\n2. Deposit. The Tenant shall pay a security deposit of ₹37,000. The deposit shall be refunded within 45 days after the Tenant leaves.\n3. Notice. Either party may end the lease with one month's written notice, provided that no notice may be given in the first six months.\n4. Animals. No pets may be kept in the flat without the written consent of the Landlord.\n5. The Tenant shall not sublet the flat.";
  const at = (a: string) => comparePapers(a, lease).rows[0]!;
  assert.deepEqual([at('The rent is ₹18,500 per month.').label, at('The rent is ₹18,000 per month.').label], ['agrees', 'differs']); assert.deepEqual([at('The deposit is refunded within 15 days.').label, at('The deposit is refunded within 15 days.').to], ['differs', '45 days']);
  const n = at("The tenant may leave with one month's notice."); assert.deepEqual([n.label, n.exception], ['exception', 'provided that no notice may be given in the first six months']);
  const pets = at('Pets can be kept in the flat.'); assert.deepEqual([pets.label, pets.exception], ['not-allowed', 'without the written consent of the Landlord']); assert.equal(at('Parking for one car is included.').label, 'not-mentioned');
});
test('empty and odd papers give nothing, and never fail', () => {
  assert.equal(compareCase('promise', 'Hello', '', '2026-12-30').rows.length, 0);
  for (const t of ['.', '1.', '???', 'except', 'Except,', '₹', '(((', 'a\n\nb', '- ']) for (const p of ['promise', 'checklist', 'invoice'] as const) assert.equal(compareCase(p, t, t, 'x').kind, 'compare');
});

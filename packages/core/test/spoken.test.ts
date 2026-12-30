import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HI_SMALL, addDays, parseDate, spoken, spokenDate, writtenIn } from '../src/index.ts';

test('0 to 100: every number has its own words in both languages', () => {
  for (const l of ['en', 'hi'] as const) {
    const all = Array.from({ length: 101 }, (_, n) => spoken(l, `x ${n}`));
    assert.ok(all.every((w) => w)); assert.equal(new Set(all).size, 101);
  }
  assert.equal(HI_SMALL.length, 100);
  // Written out by hand, where Hindi is easily mixed up.
  const hi: Record<number, string> = { 16: 'सोलह', 18: 'अठारह', 25: 'पच्चीस', 27: 'सत्ताईस', 29: 'उनतीस', 38: 'अड़तीस', 39: 'उनतालीस', 48: 'अड़तालीस', 49: 'उनचास', 50: 'पचास', 58: 'अट्ठावन', 59: 'उनसठ', 62: 'बासठ', 65: 'पैंसठ', 68: 'अड़सठ', 69: 'उनहत्तर', 75: 'पचहत्तर', 78: 'अठहत्तर', 79: 'उन्यासी', 80: 'अस्सी', 85: 'पचासी', 89: 'नवासी', 90: 'नब्बे', 95: 'पचानवे', 99: 'निन्यानवे' };
  for (const [n, w] of Object.entries(hi)) assert.equal(HI_SMALL[Number(n)], w);
  assert.deepEqual([spoken('en', '50% or 100%'), spoken('hi', '50% या 100%'), spoken('en', '0%')], ['fifty percent or one hundred percent', 'पचास प्रतिशत या एक सौ प्रतिशत', 'zero percent']);
});
test('dates and years', () => {
  assert.deepEqual([spokenDate('en', '2026-12-18'), spokenDate('hi', '2026-12-18'), spokenDate('en', '1995-01-01'), spokenDate('en', '2005-03-02'), spokenDate('en', '1905-03-02'), spokenDate('hi', '1995-01-01'), spokenDate('en', '2000-01-31')],
    ['eighteenth December twenty twenty-six', 'अठारह दिसंबर दो हज़ार छब्बीस', 'first January nineteen ninety-five', 'second March two thousand five', 'second March nineteen oh five', 'एक जनवरी उन्नीस सौ पचानवे', 'thirty-first January two thousand']);
  assert.equal(spokenDate('en', '2026-02-30'), null);
  const said = new Set<string>(); let d = parseDate('2026-01-01'), n = 0;
  while (d && d < '2027-01-01') { said.add(spokenDate('en', d)! + spokenDate('hi', d)!); n++; d = addDays(d, 1); }
  assert.deepEqual([said.size, n], [365, 365]);
  assert.equal(spoken('en', 'moves from 20 to 21 December 2026.'), 'moves from twentieth to twenty-first December twenty twenty-six.');
  assert.equal(spoken('en', 'admissions for 2026-27'), 'admissions for twenty twenty-six to twenty-seven');
  // Could be a year or an amount, so it is said in the way that fits both.
  assert.equal(spoken('en', '2024 people'), 'two thousand twenty-four people');
});
test('money, decimals and large numbers', () => {
  const same: [string, string, string][] = [['₹1,25,000', 'one lakh twenty-five thousand rupees', 'एक लाख पच्चीस हज़ार रुपये'], ['₹50.50', 'fifty rupees fifty paise', 'पचास रुपये पचास पैसे'], ['₹1', 'one rupee', 'एक रुपया'], ['£3', 'three pounds', 'तीन पाउंड'], ['3.05 x', 'three point zero five x', 'तीन दशमलव शून्य पाँच x']];
  for (const [t, en, hi] of same) assert.deepEqual([spoken('en', t), spoken('hi', t)], [en, hi]);
  assert.equal(spoken('en', '£1.5 million'), 'one point five million pounds');
  assert.equal(spoken('en', '1,234,567 people'), 'one million two hundred thirty-four thousand five hundred sixty-seven people');
});
test('what cannot be said safely is not said at all', () => {
  for (const t of ['5-10 people', '-5 degrees', '12/5', 'a@b.com', 'https://x.org/1', '1.2.3', '007', 'A4 paper', '5kg', '1,23', '31 February 2026', '2026-02-30', '2026-12-185', '₹50.5', '$5', '5 × 3', '٣ x', '१२ लोग', '50%-60%', '1,234,567,890', '5+5', '42nd', '2nt', '', '…', '18 December 2026/27', '🙂 yes']) assert.equal(spoken('en', t), null, t);
  assert.equal(spoken('en', 'One bad part, 5-10, spoils 50% too'), null);
});
test('the language of the user’s own words', () => assert.deepEqual([writtenIn('In 2024, 62%'), writtenIn('यह ONS का है'), writtenIn('12 %')], ['en', 'hi', null]));

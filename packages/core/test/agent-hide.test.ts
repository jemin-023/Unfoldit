import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { Hider, partsOfPaper, pastedPaper } from '../src/index.ts';

test('the Hider replaces contact and identifying strings and restores their exact spellings', () => {
  const cases = [
    ['Phone +91 (98765) 01234', 'PHONE', '+91 (98765) 01234'],
    ['Mail one+test@example.test', 'EMAIL', 'one+test@example.test'],
    ['UPI पात्र @ ybl', 'UPI', 'पात्र @ ybl'],
    ['Aadhaar ३४५६ ७८९० १२३४', 'ID', '३४५६ ७८९० १२३४'],
    ['PAN ABCDE १२३४ F', 'ID', 'ABCDE १२३४ F'],
    ['Account no. 00-1234-5678-9012', 'ID', '00-1234-5678-9012'],
    ['Card 5555 5555 5555 4444', 'ID', '5555 5555 5555 4444'],
    ['Vehicle DL ०१ AB १२३४', 'ID', 'DL ०१ AB १२३४'],
    ['Reference 1122334455', 'ID', '1122334455'],
  ] as const;
  const hider = new Hider();
  for (const [text, label, secret] of cases) {
    const preview = hider.hideText(text);
    assert.ok(preview.includes(`[${label}_`), preview);
    assert.ok(!preview.includes(secret), preview);
    assert.equal(hider.back(preview), text);
  }
});

test('the same written value uses the same token in a question, while amounts and dates remain readable', () => {
  const hider = new Hider();
  const text = '21/12/2026 · 2027-01-25 · 30/12/26 · 2027 · Rs. 9234567890.00 · ₹1,00,000 · INR 500';
  assert.equal(hider.hideText(text), text);
  const record = hider.hideText('Reference 998877665544');
  const token = record.slice('Reference '.length);
  assert.ok(token.startsWith('['));
  assert.equal(hider.hideText('Is 998877665544 my reference?'), `Is ${token} my reference?`);
  assert.equal(hider.back(hider.hideText(`Literally printed here ${token}`)), `Literally printed here ${token}`);
});

test('a user-hidden line leaves every batch and its text and OCR alternatives stay local', async () => {
  const paper = await pastedPaper('Call 9876501234\nA name and street address\nBalance ₹200.00',
    async (text) => createHash('sha256').update(text).digest('hex'));
  const hider = new Hider();
  const preview = hider.hidePaper(paper, ['p1.2']);
  const parts = partsOfPaper(preview, 1);
  assert.deepEqual(parts.flatMap((part) => part.rows.flatMap((row) => row.cells.map((cell) => cell.alias))),
    ['p1.1', 'p1.3']);
  assert.ok(parts.every((part) => !part.refs.has('p1.2') && !part.words.has('p1.2')));
  assert.match(preview.words.get('p1.1')?.text ?? '', /\[PHONE_\d+\]/);
  assert.equal(preview.unread, 1);
  assert.equal(preview.digest, paper.digest);
  assert.equal(paper.words.get('p1.2')?.text, 'A name and street address');
});

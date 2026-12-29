import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseReply } from '../drafts-by-ai.ts';

const one = (n: number, text = 'A [[62%]] and 51%.\r\nThen [[62%]] again, [[a majority]].') => `=== draft ${n} | pair ${(n % 4) + 1} ===\n${text}\n\n`;
const eight = (text?: string) => Array.from({ length: 8 }, (_, i) => one(i + 1, text)).join('');
test('a reply is split into drafts, with each highlight at its own place', () => {
  const { drafts, problems } = parseReply(`Here you go\n${eight()}=== end ===\nHope this helps`);
  assert.deepEqual(problems, []);
  assert.equal(drafts.length, 8);
  assert.equal(drafts[7]!.text, 'A 62% and 51%.\nThen 62% again, a majority.\n');
  assert.deepEqual(drafts[0]!.highlights, [{ text: '62%', occurrence: 1 }, { text: '62%', occurrence: 2 }, { text: 'a majority', occurrence: 1 }]);
});
test('a broken reply is refused, without repeating its text', () => {
  const { problems } = parseReply(one(1, 'secret [[62% and 51%]] and [[open'));
  assert.equal(problems.length, 3);
  assert.doesNotMatch(problems.join(), /secret|62/);
});
test('a comparison with the writer\'s own limit is highlighted whole, as the brief says', () => {
  const texts = (text: string) => parseReply(one(1, text)).drafts[0]!.highlights.map((h) => h.text);
  assert.deepEqual(texts('It is [[₹710]], well above our [[₹500]] affordability benchmark, and [[62%]] agree.'), ['₹710', 'well above our ₹500 affordability benchmark', '62%']);
  assert.deepEqual(texts('It exceeds our [[30-minute benchmark]] and our [[20%]] is fine.'), ['exceeds our 30-minute benchmark', '20%']);
  assert.deepEqual(texts('It is [[below our 15% limit]].'), ['below our 15% limit']);
});

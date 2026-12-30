import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import reviews from '@unfoldit/fixtures/records/language-reviews.json' with { type: 'json' };
import { gu } from '../src/i18n/gu.ts';
import { sayReason } from '../src/i18n/reasons.ts';
import { sayDate, tables, translate, type Key } from '../src/i18n/index.ts';
import { noteLanguage, offeredLanguages, startLanguage, wordsDigest, type LanguageReview } from '../src/i18n/languages.ts';

const keys = Object.keys(tables.en) as Key[], full = Object.fromEntries(keys.map((k) => [k, `${tables.en[k]} ક`])) as Record<Key, string>;
const review = (words: Partial<Record<Key, string>>): LanguageReview => ({ language: 'gu', reviewer: 'A speaker', on: '2027-01-02', words: wordsDigest(words), speech: 'not-offered' });
const names = (o: ReturnType<typeof offeredLanguages>) => o.map((x) => `${x.language}${x.draft ? ' draft' : ''}`);
test('nobody is offered a language that no speaker has approved', () => {
  assert.deepEqual(names(offeredLanguages(false, [])), ['en', 'hi']);
  assert.deepEqual(names(offeredLanguages(false, reviews.reviews as LanguageReview[])), reviews.reviews.length ? ['en', 'hi', 'gu'] : ['en', 'hi']);
  assert.deepEqual(names(offeredLanguages(true, [])), ['en', 'hi', 'gu draft'], 'only the self-test app shows the draft');
});
test('an approval holds for exactly the words the speaker saw, and for all of them', () => {
  assert.deepEqual(names(offeredLanguages(false, [review(full)], full)), ['en', 'hi', 'gu']);
  assert.deepEqual(names(offeredLanguages(false, [review(full)], { ...full, 'common.no': `${full['common.no']}.` })), ['en', 'hi']);
  const { 'common.no': _, ...less } = full;
  assert.deepEqual(names(offeredLanguages(false, [review(less)], less)), ['en', 'hi'], 'half a language is not a language');
  for (const bad of [{ reviewer: ' ' }, { on: 'soon' }, { language: 'hi' as const }]) assert.deepEqual(names(offeredLanguages(false, [{ ...review(full), ...bad } as LanguageReview], full)), ['en', 'hi']);
});
test('a saved draft language does not stay on in an app that does not offer it', () => {
  const pub = offeredLanguages(false, []), own = offeredLanguages(true, []);
  assert.deepEqual([startLanguage('gu', 'en-IN', pub), startLanguage('gu', 'en-IN', own), startLanguage('hi', 'en-IN', pub), startLanguage(null, 'hi-IN', pub), startLanguage(null, 'gu-IN', pub), startLanguage(null, 'gu-IN', own), startLanguage('xx', 'fr', pub)], ['en', 'gu', 'hi', 'hi', 'en', 'en', 'en']);
});
const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort(), numbers = (s: string) => [...s.replace(/\{\w+\}/g, '').matchAll(/\d+(?:[,.-]\d+)*/g)].map((m) => m[0]).sort();
test('drafted sentences keep their values, numbers and every "not", "only" and "if"', () => {
  const done = Object.entries(gu) as [Key, string][];
  assert.ok(done.length > 200);
  for (const [k, s] of done) {
    const e = tables.en[k];
    assert.ok(e, `${k} is not a sentence of the app`); assert.deepEqual(slots(s), slots(e), k); assert.deepEqual(numbers(s), numbers(e), k);
    assert.doesNotMatch(s, /[૦-૯०-९\u0900-\u0963]/u, `${k}: ordinary digits, and no Hindi letters`);
    if (/\b(?:not|no|none|cannot|never|nothing|nobody|no longer|unable)\b|n’t\b/i.test(e)) assert.match(s, /ન(?:થી|હીં|હોત|હોય)|(?:^|\s)ન |કંઈ જ|ના(?:$|[ ,.])/u, `${k}: ${s}`);
    if (/\bonly\b/i.test(e)) assert.match(s, /ફક્ત/u, k);
    if (/\bif\b/i.test(e)) assert.match(s, /જો(?=\s)/u, k);
  }
});
test('what is not drafted is English, never blank, and a value can never be lost', () => {
  for (const k of keys) assert.equal(tables.gu[k], (gu as Partial<Record<Key, string>>)[k] ?? tables.en[k]);
  assert.throws(() => translate('gu', 'home.open')); assert.equal(sayDate('gu', '2026-12-18'), '18 ડિસેમ્બર 2026'); assert.equal(sayDate('gu', 'soon'), 'soon');
});
test('public notes, meanings, reasons and speech have no Gujarati and stay English', () => {
  assert.deepEqual([noteLanguage('en'), noteLanguage('hi'), noteLanguage('gu')], ['en', 'hi', 'en']);
  assert.equal(sayReason('gu', 'The source corrected this figure.'), 'The source corrected this figure.');
});
test('the review sheet holds every sentence and the number of exactly these words', () => {
  const out = execFileSync(process.execPath, ['--no-warnings', join(import.meta.dirname, '../../../scripts/language-review.ts'), 'gu', '--print'], { encoding: 'utf8' });
  assert.ok(out.includes(wordsDigest(gu)) && out.includes('No speaker has checked these words') && out.includes(`${keys.length - Object.keys(gu).length} sentences are not translated yet`));
  for (const k of Object.keys(gu)) assert.ok(out.includes(`| ${k} |`), k);
});

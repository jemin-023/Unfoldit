import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { linkDraft, readDraft, readSources, type SourceEntry } from '@unfoldit/core';
import { orList, sayDate, sayPercents, tables, translate, type Key } from '../src/i18n/index.ts';
import { REASONS, sayReason } from '../src/i18n/reasons.ts';

const keys = Object.keys(tables.en) as Key[], repo = join(import.meta.dirname, '../../..');
const slots = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]!).sort();
const numbers = (s: string) => [...s.replace(/\{\w+\}/g, '').matchAll(/\d+(?:[,.-]\d+)*/g)].map((m) => m[0]).sort();

test('both languages have the same sentences, values and numbers', () => {
  assert.deepEqual(Object.keys(tables.hi).sort(), [...keys].sort());
  for (const k of keys) {
    assert.deepEqual(slots(tables.hi[k]), slots(tables.en[k]), k);
    assert.deepEqual(numbers(tables.hi[k]), numbers(tables.en[k]), k);
    assert.ok(tables.hi[k].trim() && tables.en[k].trim(), k);
    assert.doesNotMatch(tables.hi[k], /[०-९]/, `${k}: ordinary digits in both languages`);
  }
});
test('a missing value is an error, never a blank', () => {
  assert.throws(() => translate('en', 'home.open'));
  assert.equal(translate('hi', 'home.open', { count: 2 }), '2 बाकी');
});
test('dates and answers', () => {
  assert.deepEqual([sayDate('en', '2026-12-18'), sayDate('hi', '2026-12-18')], ['18 December 2026', '18 दिसंबर 2026']);
  assert.deepEqual([sayPercents('en', ['50', '100']), sayPercents('hi', ['50', '100']), orList('hi', ['a'])], ['50% or 100%', '50% या 100%', 'a']);
});
/** Fixed by hand: losing one of these words would turn the sentence around. */
const NOT: Key[] = ['say.unread', 'say.coverageUnknown', 'listen.notVerified', 'listen.noVoice', 'listen.noRecording', 'listen.notSpoken', 'listen.setText', 'listen.unapproved', 'draft.notMine', 'du.warning.older-date-not-used', 'du.warning.assumed-steps', 'du.nationalText', 'du.hypothetical', 'du.unreadDate', 'du.role.replaced', 'du.role.conditional', 'du.askText', 'du.answer.no', 'du.whatIf', 'code.notBackup', 'code.newDone', 'code.notDone', 'code.newNotDone', 'lost.text', 'add.notKept', 'add.tooLong', 'add.goalText', 'add.covered', 'draft.status.no-link', 'draft.warning.sample-sources', 'draft.reasonUnknown', 'updates.text', 'set.languageText', 'set.privacyLimits', 'set.deleteAllAsk', 'lock.wrongCode', 'broken.damaged', 'broken.key', 'plan.nothing', 'page.unread', 'case.old', 'common.failed', 'common.full', 'updates.sends', 'updates.nothingNew', 'updates.unable', 'updates.keepsLast', 'updates.irrelevant', 'demo.text', 'review.clash', 'review.moved', 'review.gone', 'export.failed', 'export.unverified', 'export.locked', 'export.changed', 'office.simulatedText', 'office.officeUnknown', 'office.youNot', 'office.sayNot', 'office.goalOpen', 'office.blocked', 'office.notSent', 'office.unknownText', 'office.fileCovered', 'ended.used', 'draft.warning.your-choice', 'file.unread', 'file.intro', 'problem.too-large', 'problem.password', 'problem.macros', 'problem.old-format', 'problem.wrong-kind', 'problem.damaged', 'problem.unreadable', 'problem.empty', 'copy.none', 'copy.left', 'copy.noWriter', 'own.removeAsk', 'compare.note', 'compare.listNote', 'compare.skipped', 'compare.notFound', 'compare.empty', 'compare.partly', 'label.not-mentioned', 'label.not-allowed', 'why.nothing-found', 'why.no-amount', 'why.no-date', 'why.no-length', 'why.per', 'why.currency', 'why.loose', 'why.several', 'why.form', 'bill.none', 'bill.missing', 'bill.several', 'bill.currency', 'bill.absentPaid', 'bill.absentRounding', 'bill.note', 'left.moved', 'ask.text', 'ask.doubtful', 'ask.notVerified', 'ask.notVerifiedText', 'ask.notFound', 'ask.near', 'ask.notDecision', 'dates.doubt', 'dates.unread', 'status.standing.no-change-known', 'status.standing.unknown-version', 'status.incomplete', 'status.byUs', 'lang.no', 'lang.draft', 'lang.draftText', 'drive.later', 'drive.off', 'drive.offPartly', 'drive.state.gone', 'drive.state.no-access', 'drive.state.unknown'];
const IF: Key[] = ['say.result', 'du.whenNotCovered', 'du.whenCovered', 'du.forDate', 'code.why', 'lost.text', 'add.keepText'];
const ONLY: Key[] = ['listen.setText', 'du.role.conditional', 'du.nationalFigures', 'code.write', 'code.why', 'draft.warning.sample-sources', 'add.goalText', 'lock.promptText', 'drive.text', 'dates.counted'];
test('no "not", "if", "only" or "or" is lost', () => {
  for (const k of NOT) { assert.match(tables.en[k], /\b(?:not|no|none|cannot|could not|unable|neither|nothing|never|no longer)\b|n’t\b/i, k); assert.match(tables.hi[k], /नहीं|न |कोई मेल नहीं/, k); }
  for (const k of IF) { assert.match(tables.en[k], /\bif\b/i, k); assert.match(tables.hi[k], /अगर/, k); }
  for (const k of ONLY) { assert.match(tables.en[k], /\bonly\b/i, k); assert.match(tables.hi[k], /केवल/, k); }
  assert.ok(sayPercents('hi', ['0', '50']).includes(' या '));
});

const J = (p: string) => JSON.parse(readFileSync(join(repo, 'packages/fixtures', p), 'utf8')) as { sources: SourceEntry[] };
test('every reason in the frozen files is known, checked against the code itself', () => {
  const src = (f: string) => readFileSync(join(repo, 'packages/core/src', f), 'utf8'), found = new Set<string>();
  /** Any sentence written in the code: starts with a capital or a quotation mark and ends with a full stop. */
  for (const f of ['linker.ts', 'propagate.ts', 'link-choices.ts', 'supplied.ts']) for (const line of src(f).split('\n')) {
    if (/^\s*(?:\/\/|\*|\/\*)/.test(line) || /passage-not-found|comparison-does-not-hold|differs-from-source/.test(line)) continue;
    for (const m of line.matchAll(/'((?:[A-Z“])[^'\n]{8,}\.)'|`((?:[A-Z“])(?:[^`$]|\$\{(?:[^{}`]|`[^`]*`)*\})*)`/g)) { const s = (m[1] ?? m[2])!; if (/ /.test(s) && /[.}]$/.test(s)) found.add(s); }
  }
  for (const m of src('draft.ts').matchAll(/(?:out\.push\(|doubts: \[|\? \[)'([^']+)'/g)) found.add(`Read as ${m[1]}.`);
  assert.ok(found.size > 60, `only ${found.size} sentences were found`);
  for (const s of found) {
    if (s === 'Read as ${d}.') continue;
    const sample = s.replace(/\$\{(?:[^{}`]|`[^`]*`)*\}/g, 'X');
    assert.notEqual(sayReason('hi', sample), null, s);
  }
  // Control: a sentence that is not in the list is not guessed at.
  assert.equal(sayReason('hi', 'A brand new reason.'), null); assert.equal(sayReason('en', 'A brand new reason.'), null);
});
test('every reason the linker gave on all practice drafts is known, with its values unchanged', () => {
  const { claims, evidence } = readSources([...J('records/ons-claims.json').sources, ...J('records/source-pool.json').sources]), folder = join(repo, 'packages/fixtures/drafts');
  const seen = new Set<string>();
  for (const f of readdirSync(folder, { recursive: true }) as string[]) if (f.endsWith('.txt')) {
    const d = readDraft(readFileSync(join(folder, f), 'utf8').replaceAll('\r\n', '\n'), 'x');
    if (d.kind === 'read') for (const l of linkDraft(d, claims, evidence, [])) for (const r of l.reasons) seen.add(r);
  }
  assert.ok(seen.size > 100);
  for (const r of seen) {
    const h = sayReason('hi', r);
    assert.ok(h, r);
    assert.deepEqual(numbers(h).sort(), numbers(r).sort(), r);
    for (const q of r.match(/“[^”]*”/g) ?? []) assert.ok(h.includes(q), r);
  }
});
test('the Hindi reasons keep every value and every "not"', () => {
  for (const [e, h] of REASONS) { assert.deepEqual(slots(h), slots(e), e); if (/\b(?:not|no|cannot|nothing)\b/i.test(e)) assert.match(h, /नहीं|न |कोई/, e); }
});

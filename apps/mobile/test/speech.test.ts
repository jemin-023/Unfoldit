import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { draftAnswerLines, duAnswerLines, duCase, duEvidenceLines, pageLines, releaseLine, spokenDate, stillPublic, textLines, type DuView, type Recording, type ScriptEntry, type SpeechLine } from '@unfoldit/core';
import script from '@unfoldit/fixtures/speech/public-script.json' with { type: 'json' };
import feed from '@unfoldit/fixtures/feed/feed.json' with { type: 'json' };
import { duInput, newTextCase, onsText } from '../src/case/build.ts';
import { COVERED_ID, madeUpPage, page, pages } from '../src/case/example.ts';
import { sayDate, translate, type Key, type Language } from '../src/i18n/index.ts';
import { asked, wording } from '../src/listen-lines.ts';

const entries = script.entries as ScriptEntry[], L = ['en', 'hi'] as const;
const du = (date: string, coverage: 'yes' | 'no' | 'not-answered' = 'not-answered', covered = false): DuView => duCase(duInput({ date, coverage, covered, moved: [] }, []));
const said = (l: SpeechLine[]) => l.map((x) => x.spoken).join('\n');
const W = { en: { p50: 'fifty percent', p100: 'one hundred percent', or: ' or ' }, hi: { p50: 'पचास प्रतिशत', p100: 'एक सौ प्रतिशत', or: ' या ' } };

for (const l of L) test(`18 December in ${l}: each figure with its own date, never one range`, () => {
  const lines = duAnswerLines(du('2026-12-18'), wording(l)), by = (id: string) => lines.find((x) => x.id === id)!.spoken!, w = W[l], tenth = spokenDate(l, '2026-12-10')!, twentieth = spokenDate(l, '2026-12-20')!;
  assert.deepEqual(lines.map((x) => x.id), ['result', 'reason-not-covered', 'reason-covered', 'coverage', 'warning', 'national', 'action']);
  assert.ok(by('result').includes(w.p50 + w.or + w.p100)); assert.ok(by('result').includes(spokenDate(l, '2026-12-18')!));
  assert.ok(by('reason-not-covered').includes(w.p50) && by('reason-not-covered').includes(tenth) && !by('reason-not-covered').includes(w.p100) && !by('reason-not-covered').includes(twentieth));
  assert.ok(by('reason-covered').includes(w.p100) && by('reason-covered').includes(twentieth) && !by('reason-covered').includes(w.p50) && !by('reason-covered').includes(tenth));
  assert.doesNotMatch(said(lines), /fifty percent to|fifty to|पचास से|eighty|ninety|अस्सी|नब्बे/);
  assert.match(by('national'), l === 'en' ? /never settled.*not part of the answer/ : /कभी तय नहीं हुआ/);
  assert.ok(lines.every((x) => x.origin === 'private' && x.spoken && !/\d/.test(x.spoken)));
});
test('other days, and what the user says about coverage', () => {
  for (const l of L) for (const d of ['2026-11-20', '2026-12-05', '2026-12-15', '2026-12-18', '2026-12-25', '2027-01-05', 'nonsense']) for (const c of ['yes', 'no', 'not-answered'] as const) {
    const v = du(d, c), lines = duAnswerLines(v, wording(l));
    assert.ok(lines.every((x) => x.spoken), `${l} ${d} ${c}: ${lines.find((x) => !x.spoken)?.shown}`);
    assert.equal(lines.some((x) => x.id === 'hypothetical'), v.hypothetical);
    assert.ok(duEvidenceLines(v, wording(l), new Set()).every((x) => x.spoken));
  }
});
test('covered page: no date and no percentage, spoken or shown, in the case or on the page', () => {
  for (const l of L) {
    const v = du('2026-12-18', 'not-answered', true), p = pageLines(asked(page(COVERED_ID, true)), l, entries, []);
    const all: SpeechLine[] = [...duAnswerLines(v, wording(l)), ...duEvidenceLines(v, wording(l), new Set()), ...p];
    assert.deepEqual(p.map((x) => x.id), [`du-2026-12-15.covered.15.${l}`]); assert.deepEqual(p[0]!.entry.lines, [15, 16]);
    for (const x of all) assert.doesNotMatch(`${x.id.startsWith('du-') ? '' : x.id} ${x.shown} ${x.spoken}`, /\d|December|November|दिसंबर|नवंबर|percent|प्रतिशत|%|Sunday|रविवार|tenth|twentieth/, x.shown);
  }
});
test('48 entries: 40 clear, 2 covered, 6 notes; sharing words never shares an entry', () => {
  assert.deepEqual([entries.length, entries.filter((e) => e.kind === 'page' && !e.covered).length, entries.filter((e) => e.covered).length, entries.filter((e) => e.kind === 'release').length], [48, 40, 2, 6]);
  assert.equal(new Set(entries.map((e) => e.scriptDigest)).size, 48); assert.equal(new Set(entries.map((e) => e.id)).size, 48);
  for (const l of L) for (const p of pages(false)) assert.deepEqual(pageLines(asked(p), l, entries, []).map((x) => x.entry.lines), p.meanings.map((m) => m.lines));
  execFileSync(process.execPath, [join(import.meta.dirname, '../../../scripts/make-script.ts'), '--check']);
});
test('both languages say the same dates, figures, "not", "only", "or" and "if"', () => {
  const DAYS: [RegExp, RegExp][] = [[/\bnot\b/, /नहीं/], [/\bonly\b/, /केवल/], [/percent/g, /प्रतिशत/g], [/December/g, /दिसंबर/g], [/November/g, /नवंबर/g], [/made up for this demo/i, /इस डेमो के लिए बनाया गया/], [/Phase one/, /Phase one/], [/sixty-two percent/g, /बासठ प्रतिशत/g], [/sixty-five percent/g, /पैंसठ प्रतिशत/g], [/tenth/, /दस दिसंबर/], [/twentieth/, /(?<!\S)बीस(?!\S)/], [/twenty-first/, /इक्कीस/]];
  for (const e of entries.filter((x) => x.language === 'en')) {
    const h = entries.find((x) => x.id === e.id.replace(/en$/, 'hi'))!;
    for (const [en, hi] of DAYS) assert.equal(e.spoken.match(en)?.length ?? 0, h.spoken.match(hi)?.length ?? 0, `${e.id} ${en}`);
  }
  const count = (l: Language, re: RegExp) => said(duAnswerLines(du('2026-12-18'), wording(l))).match(re)?.length;
  assert.equal(count('en', /percent/g), count('hi', /प्रतिशत/g)); assert.equal(count('en', /\bif\b/gi), count('hi', /अगर/g)); assert.equal(count('en', /December/g), count('hi', /दिसंबर/g));
});
test('an entry fits only its own page version, words and script', () => {
  const clear = asked(page(COVERED_ID, false)), covered = asked(page(COVERED_ID, true));
  const recordings = entries.map((e): Recording => ({ id: e.id, scriptDigest: e.scriptDigest, file: 'x.mp3', soundDigest: 'x', seconds: 1, approvedOn: '2026-12-30', model: 'm', speaker: 's', pace: 1, words: e.shown }));
  assert.ok(pageLines(clear, 'en', entries, recordings).every((x) => x.recording));
  const clearIds = new Set(pageLines(clear, 'en', entries, recordings).map((x) => x.id));
  assert.ok(pageLines(covered, 'en', entries, recordings).every((x) => !clearIds.has(x.id)));
  assert.deepEqual(pageLines({ ...clear, version: 'other' }, 'en', entries, recordings), []);
  assert.deepEqual(pageLines({ ...covered, version: clear.version }, 'en', entries, recordings), []);
  assert.equal(pageLines({ ...clear, meanings: clear.meanings.map((m) => ({ ...m, en: `${m.en} ` })) }, 'en', entries, recordings).length, 0);
  assert.ok(pageLines(clear, 'en', entries, recordings.map((r) => ({ ...r, scriptDigest: 'old' }))).every((x) => x.recording === null));
  const made = JSON.parse(feed.releases['demo-du.2026-12-16']) as { change: { notice: Parameters<typeof madeUpPage>[0] } };
  assert.deepEqual(pageLines(asked(madeUpPage(made.change.notice)), 'en', entries, recordings), []);
});
test('an update note is public only with its exact release, and says when it is made up', () => {
  for (const [id, text] of Object.entries(feed.releases)) {
    const r = JSON.parse(text) as { note: { en: string; hi: string }; simulated: boolean }, digest = Object.values(feed.bundles).flat().find((e) => e.release === id)!.digest;
    for (const l of L) {
      const x = releaseLine({ id, digest, note: r.note }, l, entries, []);
      assert.ok(x); assert.equal(/Made up|डेमो के लिए बनाया/.test(x.spoken!), r.simulated);
      assert.equal(releaseLine({ id, digest: '0'.repeat(64), note: r.note }, l, entries, []), null);
      assert.equal(releaseLine({ id, digest, note: { en: 'Your case', hi: 'आपका केस' } }, l, entries, []), null);
    }
  }
});
test('a withdrawn source stops its pages, and never the note that says so', () => {
  const none = { sources: new Set<string>(), releases: new Set<string>() }, p = entries.find((e) => e.source === COVERED_ID)!, h = entries.find((e) => e.release === 'harbour-2025.withdrawn')!;
  assert.deepEqual([stillPublic(p, none), stillPublic(p, { ...none, sources: new Set([COVERED_ID]) }), stillPublic(h, { ...none, sources: new Set(['harbour-2025']) }), stillPublic(h, { ...none, releases: new Set(['harbour-2025.withdrawn']) })], [true, false, true, false]);
});
test('the user’s own words stay in their own language, and nothing of them is public', () => {
  const lines = textLines('In 2024, 62% of supervisors agreed. About 5-10 did not.\n\nयह 50% है। Ask Ph.D. students.', 'en');
  assert.deepEqual(lines.map((x) => [x.language, x.spoken]), [['en', 'In two thousand twenty-four, sixty-two percent of supervisors agreed.'], ['en', null], ['hi', 'यह पचास प्रतिशत है।'], ['en', 'Ask P H D students.']]);
  const c = newTextCase('c', 'text', 'check', 'My title', 'd', onsText), v = c.evaluation.result as Parameters<typeof draftAnswerLines>[0];
  for (const l of L) { const a = draftAnswerLines(v, wording(l)); assert.ok(a.every((x) => x.origin === 'private' && x.spoken), l); assert.doesNotMatch(said(a), /My title/); }
  assert.equal(textLines(onsText, 'en').map((x) => x.shown).join(' ').replace(/\s+/g, ' '), onsText.replace(/\s+/g, ' ').trim());
});
test('the words on the screen are those of the language that is heard', () => {
  assert.ok(duAnswerLines(du('2026-12-18'), wording('hi'))[0]!.shown.includes(sayDate('hi', '2026-12-18')));
  assert.ok(translate('hi', 'listen.phone' as Key));
});

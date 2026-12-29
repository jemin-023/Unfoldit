import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, draftCase, duCase, fieldRule, linkWithChoices, parseDate, resolveNotices, whenAnswerChanges, type DuInput, type Notice, type RulePack } from '../src/index.ts';
import { readJson, type NationalComparison, type SourceRecord } from '../../fixtures/src/index.ts';
import { claims, evidence, read } from './sources.ts';

const file = readJson('records/du-notices.json') as { event: string; phase: string; notices: Notice[] };
const rules = readJson('records/du-rules.json') as RulePack, national = readJson('records/national-comparison.json') as NationalComparison;
const boundaries = (readJson('records/du-withdrawal.json') as { boundaries: { from: string | null; to: string | null; general: number; extended: number; askCoverage: boolean }[] }).boundaries;
const base: DuInput = { ...file, rules, national, withdrawalDate: '2026-12-18', coverage: 'not-answered', history: [], checkedOn: '2026-12-29' };
const view = (more: Partial<DuInput> = {}) => duCase({ ...base, ...more });
/** The 15 December notice with one part that nobody could read. */
const cover = (name: string, id = 'du-2026-12-15') => file.notices.map((n): Notice => { if (n.id !== id) return n; const { [name]: _, ...fields } = n.fields; return { ...n, fields, unread: [name] }; });

test('18 December: both answers, each with its reason', () => {
  const v = view();
  assert.deepEqual([v.status, v.percents, v.level, v.question, v.action, v.asOf], ['split', ['50', '100'], 'decided', 'officialCoverage', 'ask-coverage', '2026-12-29']);
  assert.deepEqual(v.reasons, [{ percent: '50', when: 'not-covered', dates: ['2026-12-10'] }, { percent: '100', when: 'covered', dates: ['2026-12-20'] }]);
  assert.deepEqual(v.source, { noticeId: 'du-2026-12-15', field: 'lastAdmissionDate' });
});
test('the same case with the date unread: no percentage, and the place is named', () => {
  for (const withdrawalDate of ['2026-12-18', '2026-12-22', '2027-01-05', '2026-12-01']) for (const coverage of ['not-answered', 'yes', 'dont-know'] as const) {
    const v = view({ notices: cover('lastAdmissionDate'), withdrawalDate, coverage });
    assert.deepEqual([v.status, v.percents, v.reasons, v.level, v.action, v.warning, v.question], ['needs-evidence', [], [], 'found', 'show-clear-page', 'older-date-not-used', null], `${withdrawalDate} ${coverage}`);
    assert.deepEqual(v.unread, [{ noticeId: 'du-2026-12-15', field: 'lastAdmissionDate' }]);
    assert.ok(!JSON.stringify(v).includes('2026-12-20'), 'the covered date appears nowhere');
    assert.deepEqual(v.national, { state: 'unresolved', alternatives: [] }, 'with no answer, no other figure can be taken for one');
  }
});
test('an unread contact does not stop the date', () => {
  const v = view({ notices: cover('contact') });
  assert.deepEqual([v.status, v.percents, v.unread], ['split', ['50', '100'], []]);
});
test('unread, not mentioned and known are three different things', () => {
  const r = (notices: readonly Notice[]) => resolveNotices(notices, { knownAsOf: parseDate('2026-12-29')!, event: file.event, phase: file.phase }).alternatives;
  const at = (notices: readonly Notice[], id: string, name: string) => r(notices).find((a) => a.noticeId === id)!.fields[name]!;
  assert.deepEqual(at(cover('lastAdmissionDate'), 'du-2026-12-15', 'lastAdmissionDate'), { here: { state: 'unread' }, effective: { state: 'unread' }, from: 'du-2026-12-15' });
  assert.equal(at(file.notices, 'du-2026-11-27', 'contact').effective.state, 'absent');
  assert.equal(at(cover('venue'), 'du-2026-12-15', 'venue').effective.state, 'unread', 'a part nobody else mentions is still listed');
  // The notice says nothing about the date, and the one it extends could not be read.
  const silent = cover('lastAdmissionDate', 'du-2026-11-27').map((n) => (n.id === 'du-2026-12-15' ? { ...n, fields: {} } : n));
  assert.deepEqual(at(silent, 'du-2026-12-15', 'lastAdmissionDate'), { here: { state: 'unmentioned' }, effective: { state: 'unread' }, from: 'du-2026-11-27' });
  // A genuine omission still falls back to the notice it extends.
  const omits = file.notices.map((n) => (n.id === 'du-2026-12-15' ? { ...n, fields: {} } : n));
  assert.equal(at(omits, 'du-2026-12-15', 'lastAdmissionDate').from, 'du-2026-11-27');
  const both = file.notices.map((n) => (n.id === 'du-2026-12-15' ? { ...n, unread: ['lastAdmissionDate'] } : n));
  assert.equal(at(both, 'du-2026-12-15', 'lastAdmissionDate').effective.state, 'unread', 'unread wins over a value that slipped in');
  assert.equal(fieldRule(resolveNotices(both, { knownAsOf: parseDate('2026-12-29')!, event: file.event, phase: file.phase }), 'lastAdmissionDate').facts['unread:lastAdmissionDate']!.state, 'unread');
});
test('an unread older notice matters only to those it covers', () => {
  const notices = cover('lastAdmissionDate', 'du-2026-11-27');
  assert.equal(view({ notices }).status, 'needs-evidence');
  assert.equal(view({ notices, coverage: 'yes' }).status, 'settled');
});
test('all 47 days match the worked example', () => {
  let days = 0;
  for (let d = parseDate('2026-11-25')!; d <= '2027-01-10'; d = addDays(d, 1)!) {
    const b = boundaries.find((x) => (!x.from || d >= x.from) && (!x.to || d <= x.to))!, v = view({ withdrawalDate: d }), want = [...new Set([b.general, b.extended])].sort((x, y) => x - y).map(String);
    assert.deepEqual([v.percents, v.question !== null], [want, b.askCoverage], d);
    assert.deepEqual(v.reasons.map((r) => [r.percent, r.when]), b.general === b.extended ? [[String(b.general), 'everyone']] : [[String(b.general), 'not-covered'], [String(b.extended), 'covered']], d);
    days++;
  }
  assert.equal(days, 47);
});
test('the papers are taken as they stood on the day they were checked', () => {
  const du = (readJson('records/sources.json') as SourceRecord[]).filter((s) => s.id.startsWith('du-'));
  assert.ok(du.length && du.every((s) => s.fetchedAt.startsWith(base.checkedOn)));
  const early = view({ checkedOn: '2026-12-14' });
  assert.deepEqual([early.asOf, early.percents, early.notices.find((n) => n.id === 'du-2026-12-15')!.role], ['2026-12-14', ['50'], 'not-yet-known']);
});
test('the national rule stays unresolved, outside the answer, and has figures for one day only', () => {
  assert.deepEqual(view().national, { state: 'unresolved', alternatives: ['80', '90'] });
  for (const withdrawalDate of ['2026-12-17', '2026-12-19', '2027-01-05']) assert.deepEqual(view({ withdrawalDate }).national, { state: 'unresolved', alternatives: [] });
  assert.ok(!view().percents.some((p) => p === '80' || p === '90'));
});
test('what the user says about coverage is marked as only theirs', () => {
  assert.deepEqual([view({ coverage: 'yes' }).percents, view({ coverage: 'yes' }).hypothetical, view({ coverage: 'yes' }).reasons], [['100'], true, [{ percent: '100', when: 'covered', dates: ['2026-12-20'] }]]);
  assert.deepEqual([view({ coverage: 'no' }).percents, view({ coverage: 'no' }).hypothetical], [['50'], true]);
  assert.equal(view({ coverage: 'yes', withdrawalDate: '2026-12-22' }).hypothetical, false, 'it makes no difference that day');
  const twice = view({ coverage: 'dont-know', history: [{ fact: 'officialCoverage', reply: 'dont-know' }, { fact: 'officialCoverage', reply: 'dont-know' }] });
  assert.deepEqual([twice.percents, twice.question, twice.action], [['50', '100'], null, 'ask-office']);
});
test('an impossible date is refused by name', () => assert.deepEqual([view({ withdrawalDate: '2026-02-30' }).status, view({ withdrawalDate: '2026-02-30' }).action], ['refused', 'fix-date']));
test('the days on which the answer changes', () => {
  const { withdrawalDate: _, ...rest } = base;
  assert.deepEqual(whenAnswerChanges(rest, '2026-11-25', '2027-01-10').map((t) => [t.date, t.percents.join('/')]), [['2026-11-25', '100'], ['2026-12-11', '50/100'], ['2026-12-21', '50'], ['2026-12-26', '0/50'], ['2027-01-05', '0']]);
  assert.deepEqual(whenAnswerChanges({ ...rest, notices: cover('lastAdmissionDate') }, '2026-11-25', '2027-01-10').map((t) => [t.date, t.status]), [['2026-11-25', 'needs-evidence']]);
});
test('a draft shows each figure with a state, an offer or neither', () => {
  const text = 'The Office for National Statistics found that supervisors rated 65% of staff management time as very important. That is above our 60% cutoff.\n\n62%', draft = read(text), links = linkWithChoices(draft, claims, evidence, new Map());
  const v = draftCase({ draft, links, claims, evidence, checkedOn: '2026-12-29' });
  assert.deepEqual([v.status, v.linked, v.open, v.action, v.attention, v.warning], ['read', 2, 1, 'answer-suggestions', true, 'sample-sources']);
  assert.deepEqual(v.rows.map((r) => [r.status, r.linked?.value ?? null, r.offer !== null]), [['automatic', '65', false], ['automatic', '65', false], ['not-sure', null, true]]);
  assert.deepEqual(draftCase({ draft: { kind: 'refused', reason: 'too-long' }, links: [], claims, evidence, checkedOn: 'x' }).status, 'too-long');
  assert.deepEqual(draftCase({ draft: read('Nothing here.'), links: [], claims, evidence, checkedOn: 'x' }).status, 'no-figures');
});

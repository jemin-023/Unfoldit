import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { addDays, parseDate, resolveNotices, runScenario, type Facts, type Notice, type RulePack, type ScenarioInput } from '../src/index.ts';
import { readJson } from '../../fixtures/src/index.ts';

const file = readJson('records/du-notices.json') as { event: string; phase: string; notices: (Notice & { file: { path: string; sha256: string } })[] };
const rules = readJson('records/du-rules.json') as RulePack;
const expected = readJson('records/du-withdrawal.json') as { boundaries: { from: string | null; to: string | null; general: number; extended: number; askCoverage: boolean }[] };

const freeze = <T>(x: T): T => { if (typeof x === 'object' && x !== null) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const base: Omit<ScenarioInput, 'withdrawalDate'> = freeze({ notices: file.notices, rules, facts: {}, event: file.event, phase: file.phase, knownAsOf: '2027-01-31', goal: 'refund', history: [] });
const run = (withdrawalDate: string, more: Partial<ScenarioInput> = {}) => {
  const r = runScenario({ ...base, withdrawalDate, ...more });
  assert.equal(r.kind, 'result');
  if (r.kind !== 'result') throw new Error();
  return r;
};
const coverage = (value: boolean): Facts => ({ officialCoverage: { state: 'known', value: { type: 'boolean', value }, evidence: ['official list'] } });
const answers = (r: ReturnType<typeof run>) => r.outcomes.answers.map((a) => Number(a.value));
/** General, extended and whether it asks, for one day. */
const row = (day: string, more: Partial<ScenarioInput> = {}) => {
  const open = run(day, more);
  return { general: answers(run(day, { ...more, facts: coverage(false) })), extended: answers(run(day, { ...more, facts: coverage(true) })), ask: open.question.ask, open: answers(open).sort((a, b) => a - b) };
};
const days: string[] = [];
for (let d = parseDate('2026-11-25')!; d <= '2027-01-10'; d = addDays(d, 1)!) days.push(d);
const moved = file.notices.map((n) => (n.id === 'du-2026-12-15' ? { ...n, fields: { lastAdmissionDate: { value: { type: 'date' as const, value: parseDate('2026-12-21')! }, quote: 'made-up' } } } : n));

test('the notice files are the ones that were read', () => {
  for (const n of file.notices) assert.equal(createHash('sha256').update(readFileSync(new URL(`../../../${n.file.path}`, import.meta.url))).digest('hex'), n.file.sha256, n.id);
  assert.equal(file.notices[0]!.file.path, 'UnfoldIt_Final/Sources/evidence/inputs/du_phd_notice.pdf');
  assert.equal(file.notices[0]!.file.sha256, '2c14ac511ce39302114b307bbc853ed1c38f6435318d104a96b504b8ef1f02ae');
});
test('the app code never reads the expected answers', () => {
  for (const name of ['notices', 'scenario', 'outcomes', 'rules']) assert.doesNotMatch(readFileSync(new URL(`../src/${name}.ts`, import.meta.url), 'utf8'), /du-withdrawal|boundaries/);
});
test('all 47 days from 25 November to 10 January match the worked example', () => {
  assert.equal(days.length, 47);
  for (const day of days) {
    const b = expected.boundaries.find((x) => (!x.from || x.from <= day) && (!x.to || day <= x.to))!;
    const r = row(day);
    assert.deepEqual({ general: r.general, extended: r.extended, ask: r.ask }, { general: [b.general], extended: [b.extended], ask: b.askCoverage ? ['officialCoverage'] : [] }, day);
    assert.deepEqual(r.open, [...new Set([b.general, b.extended])].sort((x, y) => x - y), day);
  }
});
test('moving one cutoff by a day changes exactly two days, and the original is untouched', () => {
  const before = JSON.stringify([base, days.map((d) => run(d))]);
  const changed = days.filter((d) => JSON.stringify(row(d)) !== JSON.stringify(row(d, { notices: freeze(moved) })));
  assert.deepEqual(changed, ['2026-12-21', '2027-01-05']);
  assert.deepEqual(row('2026-12-21', { notices: moved }), { general: [50], extended: [100], ask: ['officialCoverage'], open: [50, 100] });
  assert.deepEqual(row('2027-01-05', { notices: moved }), { general: [0], extended: [50], ask: ['officialCoverage'], open: [0, 50] });
  assert.equal(JSON.stringify([base, days.map((d) => run(d))]), before);
});
test('a view for 14 December does not know the notice of 15 December', () => {
  const r = run('2026-12-18', { knownAsOf: '2026-12-14' });
  assert.deepEqual(answers(r), [50]);
  assert.deepEqual(r.question.ask, []);
  assert.equal(r.resolution.considered.find((c) => c.id === 'du-2026-12-15')?.role, 'not-yet-known');
});
test('every notice gets a role and a reason, in any order', () => {
  const at = { knownAsOf: parseDate('2027-01-31')!, event: file.event, phase: file.phase };
  const r = resolveNotices(file.notices, at);
  assert.deepEqual(r.considered.map((c) => [c.id, c.role]), [['du-2026-11-16', 'replaced'], ['du-2026-11-27', 'replaced-within-scope'], ['du-2026-12-15', 'conditional']]);
  assert.ok(r.considered.every((c) => c.reason.length > 10));
  assert.deepEqual(resolveNotices([...file.notices].reverse(), at), r);
  const redated = file.notices.map((n) => ({ ...n, file: { ...n.file, modified: '1999-01-01' } }));
  assert.deepEqual(resolveNotices(redated, at), r);
});
test('what a notice says and what it inherits are kept apart, with both pieces of evidence', () => {
  const at = { knownAsOf: parseDate('2027-01-31')!, event: file.event, phase: file.phase };
  const silent = file.notices.map((n) => (n.id === 'du-2026-11-27' ? { ...n, fields: {} } : n));
  const f = resolveNotices(silent, at).alternatives.find((a) => !a.when)!.fields['lastAdmissionDate']!;
  assert.deepEqual(f, { here: { state: 'unmentioned' }, effective: { state: 'known', value: { type: 'date', value: '2026-11-25' }, evidence: ['du-2026-11-16', 'du-2026-11-27'] }, from: 'du-2026-11-16' });
  const contact = resolveNotices(file.notices, at).alternatives.find((a) => !a.when)!.fields['contact']!;
  assert.deepEqual(contact, { here: { state: 'unmentioned' }, effective: { state: 'absent' }, from: null });
});
test('a department name settles nothing', () => {
  const named: Facts = { departmentName: { state: 'known', value: { type: 'text', value: 'Department of History' }, evidence: ['user'] } };
  const r = run('2026-12-18', { facts: named }), plain = run('2026-12-18');
  assert.deepEqual([r.outcomes, r.question], [plain.outcomes, plain.question]);
  assert.equal(r.nameIsNotEnough, true);
});
test('"I don\'t know" keeps both answers, and after two tries it stops asking', () => {
  const asked = { fact: 'officialCoverage', reply: 'dont-know' } as const;
  assert.deepEqual(answers(run('2026-12-18', { history: [asked] })).sort(), [100, 50]);
  assert.deepEqual(run('2026-12-18', { history: [asked, asked] }).question, { ask: [], reason: 'asked-enough' });
});
test('when coverage itself is the goal, 22 December does ask', () => {
  assert.deepEqual(run('2026-12-22').question, { ask: [], reason: 'answers-agree' });
  assert.deepEqual(run('2026-12-22', { goal: 'coverage' }).question, { ask: ['officialCoverage'] });
});
test('a notice with no phase, another phase or another event changes nothing', () => {
  const extra = (id: string, more: Partial<Notice>): Notice => ({ ...file.notices[2]!, id, extends: 'du-2026-11-27', scope: { kind: 'all' }, ...more });
  const r = run('2026-12-18', { notices: [...file.notices, extra('x-no-phase', { phase: null }), extra('x-phase-2', { phase: 'Phase II' }), extra('x-fee', { event: 'exam-fee' })] });
  assert.deepEqual(r.outcomes, run('2026-12-18').outcomes);
  assert.deepEqual(r.resolution.considered.filter((c) => c.id.startsWith('x-')).map((c) => c.role), ['other-event', 'unknown', 'other-event']);
});
test('two general notices that disagree are a conflict, not a choice', () => {
  const rival: Notice = { ...file.notices[1]!, id: 'x-rival', fields: { lastAdmissionDate: { value: { type: 'date', value: parseDate('2026-12-30')! }, quote: '' } } };
  assert.equal(run('2026-12-18', { notices: [...file.notices, rival], facts: coverage(false) }).outcomes.status, 'conflict');
  const loop = file.notices.map((n) => (n.id === 'du-2026-11-16' ? { ...n, extends: 'du-2026-11-27' } : n));
  assert.deepEqual(run('2026-12-18', { notices: loop, facts: coverage(false) }).outcomes.status, 'needs-evidence');
});
test('the national 80% and 90% stay unresolved and never reach the answer', () => {
  const national = readJson('records/national-comparison.json') as { applicability: string; conditionalAlternatives: { percent: number }[] };
  assert.equal(national.applicability, 'unresolved');
  for (const day of days) for (const a of answers(run(day))) assert.ok(!national.conditionalAlternatives.some((n) => n.percent === a));
});
test('an impossible date gives a refusal and no percentage', () => {
  for (const withdrawalDate of ['', '2026-02-31', '18 December', '2026-13-01']) assert.deepEqual(runScenario({ ...base, withdrawalDate }), { kind: 'refused', reason: 'impossible-date' });
  assert.deepEqual(runScenario({ ...base, withdrawalDate: '2026-12-18', goal: 'constructor' }), { kind: 'refused', reason: 'unknown-goal' });
});

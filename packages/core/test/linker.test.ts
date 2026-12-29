import assert from 'node:assert/strict';
import { test } from 'node:test';
import { linkDraft, scoreDraft, type LinkDecision } from '../src/index.ts';
import { developmentDrafts } from '../../fixtures/src/index.ts';
import { claims, earlier, evidence, link, read } from './sources.ts';

const ONS = '\n\n[1] Office for National Statistics, Time use in the public sector, February 2024.';
const CWP = '\n\n[1] Fenwick Institute, Civic Work Panel 2024.';
const sup = 'ons-tus-2024/staff-management/supervisors', all = 'ons-tus-2024/staff-management/overall';
const notAutomatic = (text: string, status?: string) => { for (const [words, s] of link(text).rows) { assert.notEqual(s, 'automatic', `${words} in: ${text}`); if (status) assert.equal(s, status, text); } };

test('two 62% figures in one sentence go to their own claims, in any order', () => {
  const topic = 'for staff management rated very important';
  for (const [text, want] of [
    [`ONS reported 62% for supervisors and 62% overall ${topic} [1].`, [sup, all]],
    [`ONS reported 62% overall and 62% for supervisors ${topic} [1].`, [all, sup]],
    [`The canteen has moved. The new hours are on the door.\n\nONS reported 62% for supervisors and 62% overall ${topic} [1].`, [sup, all]],
  ] as const) assert.deepEqual(link(text + ONS, { evidence: earlier }).rows.map((r) => [r[1], r[2]]), want.map((w) => ['automatic', w]), text);
});
test('without a measure, the short sentence is asked about, never guessed', () => {
  notAutomatic(`ONS reported 62% for supervisors and 62% overall [1].${ONS}`, 'not-sure');
});
test('another group, place, year, method or wording is never automatic', () => {
  for (const t of [
    'Teachers, 62%, called staff management very important [1].', '62% of teachers called staff management very important [1].', '62% of female supervisors called staff management very important [1].',
    '62% of supervisors in hospitals called staff management very important [1].', '62% of supervisors in Scotland called staff management very important [1].', '62% of supervisors aged 50 called staff management very important [1].',
    'In 2022, 62% of supervisors called staff management very important [1].', 'In June 2024, 62% of supervisors called staff management very important [1].', '62% of supervisors did not call staff management very important [1].', 'If 62% of supervisors called staff management very important [1], so what?',
    '62% of supervisors called staff management fairly important [1].', '62% of supervisors enjoyed their job [1].', '62% of supervisors\' time on staff management was very important [1].', 'An online diary found 62% of supervisors called staff management very important [1].',
    'Nearly 62% of supervisors called staff management very important [1].', '62 points separate supervisors who called staff management very important [1].', 'Our 62% of supervisors called staff management very important [1].',
    '61% of supervisors called staff management very important [1].', '62 supervisors called staff management very important [1].', 'A follow-up to the Civic Work Panel found that 62% of supervisors called staff management very important.',
    'The Civic Work Panel and the ONS agree that 62% of supervisors called staff management very important.',
  ]) notAutomatic(t + CWP);
});
test('a missing group is "not sure", with the figures it could be', () => {
  const r = link(`62% called staff management very important [1].${CWP}`);
  assert.equal(r.links[0]!.status, 'not-sure');
  assert.ok(r.links[0]!.candidates.includes('fenwick-cwp-2024/staff-management/supervisors'));
  assert.match(r.links[0]!.reasons.join(' '), /which group/);
});
test('a group word inside the name of a source is not a group', () => {
  for (const x of ['44% of renters cut back on heating, Northfield University says; the Tenants League says 52%.', 'The Winter Tenants Poll says 52% cut back on heating.', 'The Northfield Household Energy Study says 31% cut back on heating.', 'Tenants League: 52% cut back on heating.', 'Staff at the ONS found that 62% of staff management time was very important.']) assert.equal(link(x).rows.at(-1)![1], 'not-sure', x);
});
test('a citation that disagrees says what the source says', () => {
  const r = link(`Supervisors rated 62% of staff management time as very important [1].${ONS}`);
  assert.deepEqual([r.links[0]!.status, r.links[0]!.candidates[0]], ['not-sure', sup]);
  assert.match(r.links[0]!.reasons.join(' '), /now says 65%.*earlier edition said 62%/);
});
test('no source named is at most "not sure"', () => {
  notAutomatic('62% of supervisors called staff management very important.', 'not-sure');
  notAutomatic('The canteen raised its prices by 62%, to the dismay of regulars.', 'no-link');
  notAutomatic('Our own canteen poll of regulars gave 62%.', 'no-link');
  notAutomatic('62% of supervisors called staff management very important [4].\n\n[4] Zenith Polling, Bosses, 2023', 'no-link');
});
test('a sentence may carry on from the source named just before, unless another source fits too', () => {
  assert.equal(link('The Civic Work Panel asked about meetings. 41% of supervisors attend too many meetings.').rows[0]![1], 'automatic');
  notAutomatic('The Civic Work Panel asked about meetings.\n\n41% of supervisors attend too many meetings.');
  notAutomatic('The Civic Work Panel asked about meetings. So did Zenith Polling. 41% of supervisors attend too many meetings.');
  const both = evidence.map((e) => (e.claimId === 'tenants-poll-2025/cut-heating/overall' ? { ...e, value: evidence.find((x) => x.claimId === 'northfield-2025/cut-heating/renters')!.value } : e));
  assert.equal(link('Northfield University asked about heating. 44% of renters cut back on heating.').rows[0]![1], 'automatic');
  assert.equal(link('Northfield University asked about heating. 44% of renters cut back on heating.', { evidence: both }).rows[0]![1], 'not-sure');
});
test('an edition that is not named is asked about, and a year settles it', () => {
  const t = (year: string) => link(`In the Marlow Bay Travel Survey, 14% of women cycled to work${year}.`).rows[0];
  assert.deepEqual(t('')!.slice(1), ['not-sure', null]);
  assert.deepEqual(t(' in 2023')!.slice(1), ['automatic', 'marlow-2023/cycling/women']);
  assert.deepEqual(t(' in 2021')!.slice(1), ['not-sure', null]);
});
test('a mainly Hindi sentence says the language is not supported, not "no link"', () => {
  const r = link(`सुपरवाइज़रों ने ६२% समय को बहुत महत्वपूर्ण बताया [1]।${ONS}`);
  assert.deepEqual([r.links[0]!.status, r.links[0]!.reasons], ['not-sure', ['This language is not supported yet.']]);
});
test('a comparison follows the figure it rests on', () => {
  const text = `62% of supervisors called staff management very important [1]. That is below our 64% cutoff. It is a majority.${CWP}`;
  assert.deepEqual(link(text).rows.map((r) => r.slice(1)), Array(3).fill(['automatic', 'fenwick-cwp-2024/staff-management/supervisors']));
  notAutomatic('Our own trial missed the 64% target.');
  assert.equal(link(`62% of supervisors called staff management very important [1]. Our own trial missed the 64% target.${CWP}`).rows[1]![1], 'no-link');
  assert.equal(link(`62% of supervisors and 48% of non-supervisors called staff management very important [1]. That is below our 64% cutoff.${CWP}`).rows[2]![1], 'not-sure');
  assert.equal(link(`62% of supervisors called staff management very important [1]. That is above our 64% cutoff.${CWP}`).rows[1]![1], 'not-sure');
});
test('two citations that both support the figure are two alternatives', () => {
  const same = evidence.map((e) => (e.claimId === 'tenants-poll-2025/cut-heating/overall' ? { ...e, value: evidence.find((x) => x.claimId === 'northfield-2025/cut-heating/renters')!.value } : e));
  const refs = '\n\n[1] Northfield Household Energy Study 2025\n[2] Winter Tenants Poll 2025';
  const l = link(`44% of renters cut back on heating [1][2].${refs}`, { evidence: same }).links[0]!;
  assert.deepEqual(l.supportSets.map((s) => s.map((x) => x.claimId)), [['northfield-2025/cut-heating/renters'], ['tenants-poll-2025/cut-heating/overall']]);
  assert.equal(link(`44% of renters cut back on heating [1][2].${refs}`).links[0]!.status, 'not-sure');
});
test('a rejected link stays rejected until the claim has new evidence', () => {
  const text = `Supervisors rated 62% of staff management time as very important [1].${ONS}`, before = link(text, { evidence: earlier });
  assert.equal(before.links[0]!.status, 'automatic');
  const decision: LinkDecision = { statementText: before.draft.text.slice(before.draft.statements[0]!.start, before.draft.statements[0]!.end), useText: '62%', occurrence: 0, claimId: sup, evidenceVersionId: before.links[0]!.supportSets[0]![0]!.evidenceVersionId, choice: 'reject' };
  assert.equal(link(text, { evidence: earlier, decisions: [decision] }).links[0]!.status, 'rejected');
  assert.equal(link(`New first line.\n\n${text}`, { evidence: earlier, decisions: [decision] }).links[0]!.status, 'rejected');
  assert.deepEqual(link(text, { decisions: [decision] }).links[0]!.candidates[0], sup, 'the corrected figure is offered again');
  const yes = link(text, { decisions: [{ ...decision, choice: 'confirm' }] }).links[0]!;
  assert.deepEqual([yes.status, yes.supportSets[0]![0]!.claimId], ['confirmed', sup]);
});
test('the order of claims changes nothing', () => {
  for (const d of developmentDrafts()) assert.deepEqual(linkDraft(read(d.text), [...claims].reverse(), [...evidence].reverse(), []), linkDraft(read(d.text), claims, evidence, []), d.name);
});
test('every use gets one link with a reason, and no percentage of confidence', () => {
  for (const d of developmentDrafts()) {
    const { draft, links } = link(d.text);
    assert.deepEqual(links.map((l) => l.useId), draft.uses.map((u) => u.id));
    for (const l of links) { assert.ok(l.reasons.length > 0 && l.reasons.every((r) => r.length > 8)); assert.doesNotMatch(l.reasons.join(' '), /confiden/i); }
  }
});
test('development drafts: no wrong automatic link', () => {
  let clear = 0, right = 0;
  for (const d of developmentDrafts()) {
    const { draft, links } = link(d.text, d.asOf ? { evidence: earlier } : {}), s = scoreDraft(draft, links, d.marks);
    assert.deepEqual([...s.extra, ...s.marked.filter((m) => m.verdict === 'wrong')], [], d.name);
    clear += d.marks.filter((m) => m.label === 'clear').length; right += s.marked.filter((m) => m.verdict === 'correct').length;
  }
  assert.ok(right * 100 >= clear * 90, `${right} of ${clear}`);
});
test('odd text never breaks the reader or the linker', () => {
  const pieces = ['62%', ' of ', 'supervisors', '\n\n', '[1]', '[1] ONS', '“', '"', '%', '1,2', 'ONS', '. ', '(', ' and ', '६२', 'a majority', 'below our 5% cutoff', '\u200d', '😀', ' respectively', 'Marlow Bay Council', '[9999-1]', '[1-3]', "'"];
  let seed = 7;
  const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648);
  for (let i = 0; i < 400; i++) {
    const text = Array.from({ length: next() % 30 }, () => pieces[next() % pieces.length]).join(''), { draft, links } = link(text);
    assert.equal(links.length, draft.uses.length);
    for (const u of draft.uses) assert.equal(text.slice(u.start, u.end), u.expectedText);
  }
});

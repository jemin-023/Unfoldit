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
test('a figure about something else is never automatic, even with the same group and number', () => {
  const E = '\n\n[1] Northfield Household Energy Study 2025.\n[2] Winter Tenants Poll 2025.', I = '\n\n[1] India Digital Access Survey 2024.\n[2] HomeLink Connectivity Monitor 2024.', M = '\n\n[1] Marlow Bay Travel Survey 2023.';
  for (const [refs, list] of [
    [CWP, ['62% of supervisors enjoyed staff management [1].', '62% of supervisors found staff management easy but pay very important [1].', '41% of supervisors like meetings [1].', '58% of workers want flexible hours [1].', 'Over 10% of supervisors called staff management very important [1].']],
    [E, ['44% of renters have electric heating [1].', '44% of renters cut back on food to pay for heating [1].', '23% of owners are behind on energy bills [1].', '23% of private tenants fell behind on rent [2].', 'The energy bill for renters fell by £128 [1].', 'Renters pay £128 a week in energy costs [1].', '44% of renters will cut back on heating [1].']],
    [I, ['62% of people in India were online every day [1].', '62% of women in India have a feature phone; few own a smartphone [1].', '59% of all households had a television connection at home [2].', 'Urban households spend ₹710 a month on television and internet [2].', '54% of rural households used the internet at work [2].']],
    [M, ['31% of students think cycling to work is dangerous [1].', '18% of all residents cycle to school in 2023 [1].', '14% of women walked to work in 2023; few cycle [1].', 'Among all residents the longest commute was 31 minutes [1].', 'The average commute for all residents was 31 minutes on Mondays [1].']],
  ] as const) for (const t of list) notAutomatic(t + refs);
});
test('a paragraph that moved to another place, time or source does not fall back on a source named elsewhere', () => {
  const start = 'The Marlow Bay Travel Survey 2023, Northfield University and the Civic Work Panel are used here.\n\n';
  for (const t of ['Easthaven is smaller. There, 22% of men cycled to work in 2023.', 'In Dunmere 14% of women cycled to work in 2023.', 'A county estimate for 2023 has 31% of students cycling to work.', 'In 2019, 14% of women cycled to work.', 'Scotland did its own work. 44% of renters cut back on heating.', 'Next winter 44% of renters will cut back on heating.', 'Perhaps 31% of all households cut back on heating.',
    'In hospitals, meetings are worse. 41% of supervisors attend too many meetings.', 'An older panel, from 2018, had 62% of supervisors calling staff management very important.', 'A union leaflet repeats the claim that 41% of supervisors attend too many meetings.', 'My team did a survey. 62% of supervisors called staff management very important.']) notAutomatic(start + t);
});
test('a number without a group is never dismissed when a source has that number', () => {
  const start = 'The India Digital Access Survey asked about smartphones.\n\n';
  for (const t of ['Is 71% right?', 'Priya said the figure was 62%.', 'We put the share at 62%.', '"When the figure is still 62%, nobody can call this universal," said Arun Pillai, who runs a rights group in Kochi.', 'The chair mentioned the 62% on Monday and wants it in the introduction.']) assert.ok(link(start + t).rows.filter((r) => /%/.test(r[0])).every((r) => r[1] === 'not-sure'), t);
});
test('a missing group is "not sure", with the figures it could be', () => {
  const r = link(`62% called staff management very important [1].${CWP}`);
  assert.equal(r.links[0]!.status, 'not-sure');
  assert.ok(r.links[0]!.candidates.includes('fenwick-cwp-2024/staff-management/supervisors'));
  assert.match(r.links[0]!.reasons.join(' '), /which group/);
});
test('a group word inside the name of a source is not a group', () => {
  for (const x of ['44% of renters cut back on heating, Northfield University says; the Tenants League says 52%.', 'The Winter Tenants Poll says 52% cut back on heating.', 'The Northfield Household Energy Study says 31% cut back on heating.', 'Tenants League: 52% cut back on heating.', 'A home connection costs ₹620 a month on average, according to HomeLink.', 'HomeLink says 59% have home internet in India.', 'Staff at the ONS found that 62% of staff management time was very important.']) assert.equal(link(x).rows.at(-1)![1], 'not-sure', x);
});
test('a citation that disagrees says what the source says', () => {
  const r = link(`Supervisors rated 62% of staff management time as very important [1].${ONS}`);
  assert.deepEqual([r.links[0]!.status, r.links[0]!.candidates[0]], ['not-sure', sup]);
  assert.match(r.links[0]!.reasons.join(' '), /now says 65%.*earlier edition said 62%/);
});
test('no source named is at most "not sure"', () => {
  notAutomatic('62% of supervisors called staff management very important.', 'not-sure');
  notAutomatic('The canteen raised its prices by 62%, to the dismay of regulars.');
  notAutomatic('Bread prices rose 9% in bakeries.', 'no-link');
  notAutomatic('Our own canteen poll of regulars gave 62%.', 'no-link');
  notAutomatic('62% of supervisors called staff management very important [4].\n\n[4] Zenith Polling, Bosses, 2023', 'no-link');
});
test('a sentence may carry on from the source named just before, unless another source fits too', () => {
  assert.equal(link('The Civic Work Panel asked about meetings. 41% of supervisors attend too many meetings.').rows[0]![1], 'automatic');
  assert.equal(link('The Civic Work Panel asked about meetings.\n\n41% of supervisors attend too many meetings.').links[0]!.reasons[0], 'It fits one source this draft names elsewhere, and no other.');
  notAutomatic('Northfield University and the Tenants League both asked about heating.\n\n44% cut back on heating.');
  notAutomatic('The Civic Work Panel asked about meetings.\n\nOur own survey asked the same. 41% of supervisors attend too many meetings.');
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
test('practice: a new measure after with needs its own group', () => {
  const r = link('Northfield University found 44% of renters cut back on heating, with average energy bills at £128.');
  assert.equal(r.rows[1]![1], 'not-sure');
});
test('practice: a trailing scope after a range may describe the change rather than both endpoints', () => {
  const r = link('Marlow Bay Travel Survey 2021 and 2023. Average commutes went from 28 minutes to 31 minutes across all residents.');
  assert.deepEqual(r.rows.map(x => x[1]), ['not-sure', 'not-sure']);
});
test('practice: an intervening subject breaks the attachment to a limit', () => {
  const r = link('The Civic Work Panel found 41% of supervisors attend too many meetings, demand is above our 20% target.');
  assert.notEqual(r.rows.at(-1)![1], 'automatic');
});
test('practice: the last named edition survives neutral intervening sentences', () => {
  const value = evidence.find(e => e.claimId === 'marlow-2023/commute-time/men')!.value;
  const both = evidence.map(e => e.claimId === 'marlow-2021/commute-time/men' ? { ...e, value } : e);
  const start = 'The Marlow Bay Travel Survey 2021 covered commuting. The Marlow Bay Travel Survey 2023 followed. The results follow. ';
  const figure = 'The average commute for men was 28 minutes.';
  assert.equal(link(start + figure, { evidence: both }).rows[0]![2], 'marlow-2023/commute-time/men');
  notAutomatic(start + 'Another poll reported 12%. ' + figure);
  notAutomatic(start + 'Average commutes were 28 minutes.', 'not-sure');
});
test('practice: population nouns identify the whole group without guessing from a value', () => {
  for (const [text, id] of [
    ['The Civic Work Panel found 54% of workers called staff management very important.', 'fenwick-cwp-2024/staff-management/overall'],
    ['The India Digital Access Survey found 62% of adults used the internet.', 'idas-2024/internet-use/overall'],
    ['HomeLink reported monthly bills of ₹620 across connected homes.', 'homelink-2024/monthly-cost/overall'],
  ] as const) assert.equal(link(text).rows[0]![2], id, text);
  for (const group of ['younger adults', 'adults aged 30', 'adults with children']) {
    notAutomatic(`The India Digital Access Survey found 62% of ${group} used the internet.`);
  }
  notAutomatic('The Civic Work Panel found 54% called staff management very important.', 'not-sure');
  notAutomatic('Northfield University found average bills were £142. That is above our £120 target.', 'not-sure');
});
test('practice: a majority followed by its own figure cannot borrow the preceding one', () => {
  const r = link('The Civic Work Panel found 54% of all workers called staff management very important, and a majority (62% of supervisors) agreed.');
  assert.notEqual(r.rows[1]![2], r.rows[0]![2]);
});
test('practice: contrasting methods do not uniquely attribute the next figure', () => {
  notAutomatic('ONS and the Civic Work Panel reported. In the polling rather than in the diaries: 36% of all workers reported too many meetings.');
});
test('practice: a source can report a bound without printing the measured value', () => {
  const start = 'The Marlow Bay Travel Survey 2023 found the average commute';
  assert.equal(link(start + ' for women was over our 32-minute target.').rows[0]![2], 'marlow-2023/commute-time/women');
  notAutomatic(start + ' was over our 32-minute target.', 'not-sure');
  notAutomatic(start + ' for women was below our 32-minute target.', 'not-sure');
  notAutomatic('The Marlow Bay Travel Survey 2023 set a 32-minute target.');
});
test('practice: changes in words are visible without inventing a base figure', () => {
  for (const verb of ['went up', 'went down', 'has gone up', 'moved down', 'edged up', 'decreased', 'slipped', 'jumped']) {
    const text = 'Attendance ' + verb + ' last year';
    assert.deepEqual(link(text + '.').rows, [[text, 'not-sure', null]]);
    assert.equal(read('Attendance ' + verb + ' to 37%.').uses.length, 1);
  }
});
test('practice: ownership of a target does not make the measured commute personal', () => {
  const r = link('The average commute for residents was over the 24-minute target in our plan.');
  assert.equal(r.rows[0]![1], 'not-sure');
});
test('practice: comparisons can precede their linked base and respect a rejection', () => {
  const text = 'Above our 35% target, 41% of supervisors attend too many meetings according to the Civic Work Panel.';
  const r = link(text);
  assert.equal(r.links[1]!.status, 'automatic');
  assert.equal(r.links[0]!.status, 'automatic');
  assert.deepEqual(r.links[0]!.supportSets, r.links[1]!.supportSets);
  const support = r.links[1]!.supportSets[0]![0]!;
  const choice: LinkDecision = { ...support, choice: 'reject', occurrence: 0, statementText: text, useText: '41%' };
  assert.equal(link(text, { decisions: [choice] }).links[0]!.status, 'not-sure');
});
test('practice: a comma can attach the comparison after the measured predicate', () => {
  const r = link('The Civic Work Panel found 41% of supervisors attend too many meetings, which is above our 35% threshold.');
  assert.deepEqual(r.rows.map(x => x[1]), ['automatic', 'automatic']);
});
test('practice: a majority with its own group is independent of a later contrasting clause', () => {
  assert.equal(link('The Civic Work Panel found a majority of workers can choose flexible hours, though supervisors recorded 51%.').rows[0]![1], 'automatic');
});
test('practice: a contraction ends its sentence before a new reported figure', () => {
  const text = "The Civic Work Panel asked about meetings. We expected a decline, but there wasn't. 41% of supervisors attend too many meetings.";
  assert.equal(read(text).statements.length, 3);
  assert.equal(link(text).rows[0]![1], 'automatic');
});
test('practice: group phrases stay with their figure across comparison verbs', () => {
  const text = 'The India Digital Access Survey reported internet use at 54% in rural areas lagged behind 78% in urban areas.';
  assert.deepEqual(link(text).rows.map(r => r[2]), ['idas-2024/internet-use/rural', 'idas-2024/internet-use/urban']);
});
test('practice: a distinctive method establishes context before a later explicit group', () => {
  const text = 'Our team discussed budgets. The 2023 postal survey measured average commute times. The results follow. For women it was 34 minutes.';
  assert.equal(link(text).rows[0]![2], 'marlow-2023/commute-time/women');
});
test('practice: editorial expectations and personal targets are not new data sources', () => {
  const start = 'The Marlow Bay Travel Survey covered cycling. ';
  const aside = 'I expected a fall because my own route is slow. ';
  assert.equal(link(start + aside + 'In 2023, 14% of women cycled to work.').rows[0]![1], 'automatic');
  const r = link(start + 'The average commute for all residents in 2023 was over the 27-minute target in our plan. For women it was 34 minutes.');
  assert.equal(r.rows[1]![2], 'marlow-2023/commute-time/women');
});
test('practice: an explicit majority can refer forward to a parenthesised figure', () => {
  const r = link('The Civic Work Panel found 54% of workers called staff management very important, and a majority (62% of supervisors) agreed.');
  assert.equal(r.rows[1]![2], 'fenwick-cwp-2024/staff-management/supervisors');
});
test('practice: the head noun distinguishes a share of time from a share of people', () => {
  assert.equal(link('ONS reported 65% of supervisor management time was very important.').rows[0]![2], sup);
  notAutomatic('ONS reported 65% of supervisors called management very important.');
});
test('practice: no carry across a new survey or a rival finding', () => {
  const start = 'The Civic Work Panel measured meetings. ';
  for (const other of ['I thought my survey would differ.', 'We counted attendance.', 'Another survey reported different results.']) {
    notAutomatic(start + other + ' 41% of supervisors attend too many meetings.');
  }
});
test('practice: reporting verbs after an explicit denominator keep the group', () => {
  for (const text of [
    'The Civic Work Panel found 54% of workers said staff management was very important.',
    'The India Digital Access Survey found 62% of adults said they used the internet.',
  ]) assert.equal(link(text).rows[0]![1], 'automatic', text);
  notAutomatic('The Civic Work Panel found 54% of workers at our company said staff management was very important.');
});
test('practice: a method in a later clause does not override an earlier panel', () => {
  const text = 'The Civic Work Panel and ONS both reported. 36% of respondents in the panel say they attend too many meetings, while supervisors in the diary study rated 65% of management time very important.';
  assert.equal(link(text).rows[0]![2], 'fenwick-cwp-2024/meetings/overall');
});
test('practice: relative movement without a numeric base remains a question', () => {
  for (const text of ['Interest shows gains in participation', 'The trip feels faster than before', 'Demand shifts towards alternatives']) {
    assert.deepEqual(link(text + '.').rows, [[text, 'not-sure', null]]);
  }
});
test('practice: a negated or conditional comparison cannot simply inherit a link', () => {
  const base = 'The Civic Work Panel found 41% of supervisors attend too many meetings. ';
  for (const words of ['This is not above', "That isn't above", 'This might be above']) {
    assert.equal(link(base + words + ' our 35% target.').rows[1]![1], 'not-sure');
  }
});
test('practice: a newly named source replaces an older attribution', () => {
  notAutomatic('The Civic Work Panel measured meetings. Northfield University reported heating costs. 41% of supervisors attend too many meetings.');
});

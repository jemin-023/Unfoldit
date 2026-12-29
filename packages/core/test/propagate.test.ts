import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyChanges, applyEvent, checkConsistency, currentEvidence, dec, parseDate, propagate, rebuild, track, type EditDecision, type Effect, type Period, type SourceEvent } from '../src/index.ts';
import { developmentDrafts, readJson } from '../../fixtures/src/index.ts';
import { claims, earlier, evidence, link } from './sources.ts';

const sup = 'ons-tus-2024/staff-management/supervisors';
const corrected = currentEvidence(evidence, sup)!;
const correction: SourceEvent = { id: 'ons-2024-11-21', kind: 'correction', claimId: sup, version: corrected };
const draftText = (name: string) => developmentDrafts().find((d) => d.name === name)!.text;
/** Plain text through the real reader and linker, with only what was known before the correction. */
const start = (text: string) => { const { draft, links } = link(text, { evidence: earlier }); return { text, draft, links, effects: propagate(draft, links, earlier, correction, []) }; };
const actions = (e: Effect[]) => e.map((x) => x.action);
const ONS = '\n\n[1] Office for National Statistics, Time use in the public sector, February 2024.';
const topic = 'for staff management rated very important';

test('step 6A, the whole path: two changes, one refreshed, two kept, one question, one untouched', () => {
  const s = start(draftText('correction'));
  assert.deepEqual(s.effects.map((e) => [s.draft.uses.find((u) => u.id === e.useId)!.expectedText, e.action, e.newText]), [
    ['62%', 'change', '65%'], ['below our 64% cutoff', 'change', 'above'], ['a majority', 'refresh', null], ['62%', 'keep', null], ['62%', 'keep', null], ['62%', 'ask', null], ['62%', 'untouched', null],
  ]);
  for (const e of s.effects) { assert.ok(e.reason.length > 10); if (e.span) assert.equal(s.text.slice(e.span.start, e.span.end), e.span.text); }
});
test('history: the former figure is labelled, and the quotation keeps its words, edition and reference', () => {
  const s = start(draftText('correction')), quote = s.effects[4]!, change = s.effects[0]!;
  assert.match(change.history!, /documented by the correction notice.*not archived/i);
  assert.equal(quote.reference!.evidenceVersionId, `${sup}@2024-10-21`);
  assert.equal(change.reference!.evidenceVersionId, `${sup}@2024-11-21`);
  const after = applyChanges(s.text, s.effects);
  assert.ok(after.includes('The October 2024 release printed “supervisors stated that 62% of time spent on staff management was ‘very important’” [1].'));
  assert.ok(after.includes('Overall, 62% of staff management time was rated very important [1].'));
  assert.ok(after.includes('rated 65% of staff management time as very important [1]. That is above our 64% cutoff. It is still a majority.'));
  assert.equal(after.slice(after.indexOf('References')), s.text.slice(s.text.indexOf('References')), 'the shared reference line is not replaced');
});
test('two 62% figures: only the supervisor number may change, in every order', () => {
  for (const [text, want] of [
    [`ONS reported 62% for supervisors and 62% overall ${topic} [1].`, `ONS reported 65% for supervisors and 62% overall ${topic} [1].`],
    [`ONS reported 62% overall and 62% for supervisors ${topic} [1].`, `ONS reported 62% overall and 65% for supervisors ${topic} [1].`],
    [`Page 62 is missing.\n\nONS reported 62% overall and 62% for supervisors ${topic} [1].`, `Page 62 is missing.\n\nONS reported 62% overall and 65% for supervisors ${topic} [1].`],
  ] as const) { const s = start(text + ONS); assert.equal(applyChanges(s.text, s.effects), want + ONS); }
});
test('replacing every 62% blindly is caught', () => {
  const s = start(draftText('correction'));
  const blind = s.text.replaceAll('62%', '65%');
  assert.notEqual(blind, applyChanges(s.text, s.effects));
  assert.ok(checkConsistency(blind, track(s.draft, s.links), evidence).some((c) => c.kind === 'differs-from-source' && /now says 62/.test(c.reason)));
});
test('the new number is written the way the old one was', () => {
  for (const [old, want] of [['62 per cent', '65 per cent'], ['sixty-two percent', '65 percent'], ['६२%', '६५%'], ['62.0%', '65%']] as const) {
    const s = start(`Supervisors rated ${old} of staff management time as very important [1].${ONS}`);
    assert.deepEqual([s.effects[0]!.action, s.effects[0]!.newText], ['change', want]);
  }
});

const both = (() => { const s = start(`Supervisors rated 62% of staff management time as very important [1]. That is below our 64% cutoff.${ONS}`); return { ...s, tracked: track(s.draft, s.links) }; })();
const pick = (...i: number[]) => applyChanges(both.text, both.effects.filter((_, k) => i.includes(k)));
const check = (text: string) => checkConsistency(text, both.tracked, evidence);
test('accept both, or a correct edit by hand: no conflict', () => {
  assert.deepEqual(check(pick(0, 1)), []);
  assert.deepEqual(check(`A new opening line, with 62% of something else.\n\nSupervisors now rate 65% of staff management time as very important [1]. That sits above our 64% cutoff.${ONS}`), []);
});
test('accept only one: the conflict shows both passages', () => {
  for (const [i, words] of [[0, ['65%', 'below our 64% cutoff']], [1, ['62%', 'above our 64% cutoff']]] as const) {
    const c = check(pick(i)).find((x) => x.kind === 'comparison-does-not-hold')!;
    assert.deepEqual(c.passages.map((p) => p.text), words);
    for (const p of c.passages) assert.equal(pick(i).slice(p.start, p.end), p.text);
  }
});
test('decline both: the text stays, the proposal does not return, and the difference can still be seen', () => {
  const no: EditDecision[] = both.effects.map((e) => ({ useId: e.useId, evidenceVersionId: corrected.id, newText: e.newText!, choice: 'decline' }));
  const again = propagate(both.draft, both.links, earlier, correction, no);
  assert.deepEqual(actions(again), ['keep', 'keep']);
  assert.match(again[0]!.reason, /declined.*65%.*62%/);
  assert.equal(applyChanges(both.text, again), both.text);
  assert.deepEqual(check(both.text).map((c) => c.kind), ['differs-from-source']);
  assert.deepEqual(both.links.map((l) => l.status), ['automatic', 'automatic'], 'declining an edit does not reject the link');
  const newer: SourceEvent = { ...correction, id: 'next', version: { ...corrected, id: `${sup}@2025-01-01`, value: dec('66') } } as SourceEvent;
  assert.deepEqual(actions(propagate(both.draft, both.links, earlier, newer, no)), ['change', 'change'], 'new evidence may ask again');
});
test('changing your own cutoff is read from the text as it is now', () => {
  assert.deepEqual(check(pick(0).replace('64% cutoff', '70% cutoff')), []);
  assert.deepEqual(check(pick(0, 1).replace('64% cutoff', '70% cutoff')).map((c) => c.kind), ['comparison-does-not-hold']);
});
test('a passage that was deleted is reported, not passed', () => assert.deepEqual(check('Nothing is left.').map((c) => c.kind), ['passage-not-found', 'passage-not-found']));
test('a change is refused if the text moved since it was proposed', () => assert.throws(() => applyChanges(`x${both.text}`, both.effects), RangeError));

const owners = 'northfield-2025/cut-heating/renters', tenants = 'tenants-poll-2025/cut-heating/overall';
const same = evidence.map((e) => (e.claimId === tenants ? { ...e, value: dec('44') } : e));
const twoSupports = link('44% of renters cut back on heating [1][2].\n\n[1] Northfield Household Energy Study 2025\n[2] Winter Tenants Poll 2025', { evidence: same });
test('one of two supports withdrawn keeps the wording; both withdrawn leaves it unsupported', () => {
  const first: SourceEvent = { id: 'w1', kind: 'withdrawal', claimId: owners }, second: SourceEvent = { id: 'w2', kind: 'withdrawal', claimId: tenants };
  const one = propagate(twoSupports.draft, twoSupports.links, same, first, []);
  assert.deepEqual([one[0]!.action, one[0]!.reference!.evidenceVersionId], ['keep', `${tenants}@2025-03-18`]);
  assert.deepEqual(actions(propagate(twoSupports.draft, twoSupports.links, applyEvent(same, first), second, [])), ['unsupported']);
});
test('one of two supports corrected: the disagreement is asked about', () => {
  const event: SourceEvent = { id: 'c', kind: 'correction', claimId: owners, version: { ...currentEvidence(same, owners)!, id: 'new', value: dec('48') } };
  assert.deepEqual(actions(propagate(twoSupports.draft, twoSupports.links, same, event, [])), ['ask']);
});
test('a change of looks gives no alert, and the same event twice adds nothing', () => {
  assert.deepEqual(propagate(both.draft, both.links, earlier, { id: 'c', kind: 'cosmetic', claimId: sup }, []), []);
  const after = applyEvent(earlier, correction);
  assert.deepEqual(propagate(both.draft, both.links, after, correction, []), []);
  assert.deepEqual(applyEvent(after, correction), after);
  const gone: SourceEvent = { id: 'w', kind: 'withdrawal', claimId: owners };
  assert.deepEqual(propagate(twoSupports.draft, twoSupports.links, applyEvent(same, gone), gone, []), []);
});
test('a circle of statements is reported', () => {
  const uses = both.draft.uses.map((u, i) => ({ ...u, upstream: [both.draft.uses[1 - i]!.id] }));
  assert.deepEqual(actions(propagate({ ...both.draft, uses }, both.links, earlier, correction, [])), ['blocked', 'blocked']);
});
test('the partial update equals a full rebuild, for every draft and every claim', () => {
  for (const d of developmentDrafts()) {
    const { draft, links } = link(d.text, { evidence: earlier });
    for (const c of claims) {
      const e = currentEvidence(earlier, c.id);
      if (!e) continue; // not published yet on that day
      const version = { ...e, id: `${c.id}@test`, value: dec(String(Number(e.value) + 9)) };
      for (const event of [{ id: 'a', kind: 'correction', claimId: c.id, version }, { id: 'b', kind: 'withdrawal', claimId: c.id }] as SourceEvent[]) assert.deepEqual(propagate(draft, links, earlier, event, []), rebuild(draft, links, earlier, event, []));
    }
  }
});

test('step 6B, a later year: the 2024 sentence stays, only "currently" is flagged, and a new method blocks a trend', () => {
  const next = readJson('records/later-year.json') as { value: string; published: string; period: Period; sameMethod: { comparable: boolean; difference: string }; changedMethod: { comparable: boolean; difference: string } };
  const text = draftText('later-year'), { draft, links } = link(text), id = 'idas-2024/internet-use/overall';
  const old = claims.find((c) => c.id === id)!, claim = { ...old, id: 'idas-2026/internet-use/overall', sourceId: 'idas-2026', period: next.period };
  const version = { ...currentEvidence(evidence, id)!, id: `${claim.id}@${next.published}`, claimId: claim.id, value: dec(next.value), times: { ...currentEvidence(evidence, id)!.times, published: { state: 'known' as const, value: parseDate(next.published)!, evidence: ['idas-2026'] } } };
  const run = (m: { comparable: boolean; difference: string }) => propagate(draft, links, evidence, { id: 'later', kind: 'later-release', claimId: id, claim, version, ...m }, []);
  assert.deepEqual(actions(run(next.sameMethod)), ['keep', 'flag-current']);
  assert.match(run(next.sameMethod)[1]!.reason, /2026.*65%/);
  const changed = run(next.changedMethod);
  assert.deepEqual(actions(changed), ['keep', 'flag-current', 'blocked']);
  assert.match(changed[2]!.reason, /rise or a fall/);
  assert.equal(applyChanges(text, changed), text);
});

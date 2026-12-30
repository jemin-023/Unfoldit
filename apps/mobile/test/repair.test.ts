import assert from 'node:assert/strict';
import { test } from 'node:test';
import { StoreError } from '@unfoldit/store';
import { acceptChange, declineChange, editText, newTextCase, onsText, relinkFor, textOf, undoChange, type Edited } from '../src/case/build.ts';
import { NEW, OLD, SUP, actions, draft, world } from './world.ts';

async function reviewed(text = onsText, broken = {}) {
  const w = await world(undefined, broken);
  await w.vault.createCase(newTextCase('c', 'text', 'check', 'c', 'Your text', text)); await w.updates.check(); await w.updates.review(w.vault);
  const now = () => w.get('c'), words = async () => textOf((await now()).documents);
  const save = async (e: Edited) => { assert.ok(e.ok, e.ok ? '' : e.problem); const c = await now(); assert.deepEqual(await w.vault.saveText('c', c.revision, e.change), { ok: true, revision: c.revision + 1 }); };
  const offer = async (i = 0) => draft(await now()).effects.filter((e) => e.offer)[i]!;
  const edit = async (from: string, to: string) => { const t = await words(); assert.ok(t.includes(from)); await save(editText(await now(), t.replace(from, to))); };
  const accept = async (i = 0) => save(acceptChange(await now(), await offer(i)));
  return { ...w, now, words, save, offer, edit, accept };
}
const versionOf = (c: Awaited<ReturnType<typeof world>> extends { get: (id: string) => Promise<infer C> } ? C : never, i: number) => c.links[i]!.supportSets[0]?.[0]?.evidenceVersionId ?? null;

test('accept 65% only: nothing else changes by one character, a warning shows both passages, the quotation keeps its old evidence', async () => {
  const w = await reviewed(); await w.accept();
  const c = await w.now(), v = draft(c);
  assert.equal(await w.words(), onsText.replace('rated 62% of staff', 'rated 65% of staff'));
  assert.deepEqual(v.clashes!.map((p) => p.map((u) => c.uses.find((x) => x.id === u)!.words)), [['65%', 'below our 64% cutoff']]);
  assert.deepEqual([versionOf(c, 0), versionOf(c, 1), versionOf(c, 4)], [NEW, OLD, OLD]);
  assert.deepEqual(c.links.map((l) => l.status), ['automatic', 'automatic', 'automatic', 'automatic', 'automatic', 'not-sure', 'no-link']);
  assert.deepEqual(actions(c), ['keep', 'change below above', 'refresh', 'keep', 'keep', 'ask', 'untouched']);
  assert.deepEqual(c.reviews.find((r) => r.passageId === c.uses[0]!.passageId)!.state, 'accepted');
  assert.equal(textOf(await w.vault.documentsAt('c', 1)), onsText, 'the original is in History');
  await w.accept();
  const both = await w.now();
  assert.ok((await w.words()).includes('rated 65% of staff management time as very important [1]. That is above our 64% cutoff.'));
  assert.deepEqual([draft(both).clashes, actions(both)], [[], ['keep', 'keep', 'refresh', 'keep', 'keep', 'ask', 'untouched']]);
  assert.equal(both.links[4]!.status, 'automatic', 'the quotation is not worked out again'); assert.equal((await w.vault.search('above')).length, 1);
  assert.equal(await w.updates.review(w.vault), 0);
});
test('undo takes back one edit and keeps a separate one made by hand', async () => {
  const w = await reviewed(); await w.accept();
  await w.edit('How important is managing staff?', 'Managing staff: how important is it?'); await w.accept();
  let c = await w.now(); assert.equal(c.edits.length, 2);
  await w.save(undoChange(c, c.edits[0]!.seq)); c = await w.now();
  assert.equal(await w.words(), onsText.replace('How important is managing staff?', 'Managing staff: how important is it?').replace('below our', 'above our'));
  assert.deepEqual(c.edits.map((e) => e.undone), [true, false]); assert.equal(versionOf(c, 0), OLD);
  assert.equal((await w.offer()).to, '65%', 'the proposal is open again');
  assert.deepEqual(undoChange(c, c.edits[0]!.seq), { ok: false, problem: 'gone' }, 'not twice');
});
test('decline holds after a restart, after other edits and after another check', async () => {
  const w = await reviewed(), c = await w.now(), d = declineChange(c, await w.offer())!;
  await w.vault.declineEdit('c', c.revision, d.edit, d.change);
  const kept = async () => { const v = draft(await w.now()); assert.equal(v.effects[0]!.to, null); assert.match(v.effects[0]!.reason, /declined/); };
  await kept(); await w.updates.check(); await w.updates.review(w.vault); await kept();
  await w.edit('Harrow Council', 'Barnet Council'); await kept(); assert.equal(await w.words(), onsText.replace('Harrow Council', 'Barnet Council'));
  assert.equal((await w.now()).reviews.find((r) => r.passageId === c.uses[0]!.passageId)!.state, 'declined');
});
test('another subject with the same number asks, and is never changed by itself', async () => {
  for (const [from, to] of [['Supervisors rated', 'Respondents rated'], ['Supervisors rated', 'Our librarians rated'], ['staff management time as very important [1]. That', 'commuting time as very important [1]. That'], ['[1] Office for National Statistics, Time use in the public sector', '[1] Harrow Council, Time use of librarians']] as const) {
    const w = await reviewed(); await w.edit(from, to);
    const c = await w.now();
    assert.deepEqual([c.links[0]!.status, draft(c).effects[0]!.action, draft(c).effects[0]!.to], ['not-sure', 'ask', null], to);
    assert.ok(draft(c).effects.every((e) => e.to === null), 'nothing that rests on it either');
    const offer = draft(c).rows[0]!.offer!; assert.equal(offer.claimId, SUP);
    await w.vault.decideLink('c', c.revision, c.uses[0]!.id, { choice: 'confirm', claimId: offer.claimId, evidenceVersionId: offer.evidenceVersionId }, relinkFor(c, c.uses[0]!.id));
    assert.equal(draft(await w.now()).effects[0]!.to, '65%', 'after a yes it is offered');
    assert.equal((await w.now()).links[4]!.status, to.startsWith('[1]') ? 'not-sure' : 'automatic', to);
  }
});
test('passages that look alike ask when one of them is removed', async () => {
  const line = 'Supervisors rated 62% of staff management time as very important [1].', w = await reviewed(`${line}\n\n${line}\n\n[1] Office for National Statistics, Time use in the public sector, February 2024.`);
  assert.deepEqual(actions(await w.now()), ['change 62% 65%', 'change 62% 65%']);
  await w.edit(`${line}\n\n`, ''); assert.deepEqual(actions(await w.now()), ['ask']);
});
test('the same words changed by hand: all three versions are shown, and only a choice settles it', async () => {
  const w = await reviewed(); await w.edit('rated 62%', 'rated 63%');
  const c = await w.now(), seen = await w.offer();
  assert.deepEqual([seen.original, seen.from, seen.to], ['62%', '63%', '65%']);
  assert.deepEqual(acceptChange(c, seen), { ok: false, problem: 'three-way', original: '62%', yours: '63%', proposed: '65%' });
  await w.save(acceptChange(c, seen, true)); assert.equal(await w.words(), onsText.replace('rated 62%', 'rated 65%'));
  await w.edit('rated 65%', 'rated 64%'); const u = await w.now();
  assert.deepEqual(undoChange(u, u.edits[0]!.seq), { ok: false, problem: 'three-way', original: '65%', yours: '64%', proposed: '63%' }, 'an undo goes back to what stood there just before');
  await w.save(undoChange(u, u.edits[0]!.seq, true)); assert.equal(await w.words(), onsText.replace('rated 62%', 'rated 63%'));
});
test('a proposal from an older screen is refused after the text, the decision or the evidence changed', async () => {
  const w = await reviewed(), old = await w.now(), seen = await w.offer(), stale = acceptChange(old, seen); assert.ok(stale.ok);
  await w.edit('Supervisors rated', 'Respondents rated');
  assert.deepEqual(await w.vault.saveText('c', old.revision, stale.change), { ok: false, reason: 'conflict' }); assert.ok((await w.words()).includes('Respondents rated 62%'));
  assert.deepEqual(acceptChange(await w.now(), seen), { ok: false, problem: 'moved' });
  const x = await reviewed(), c = await x.now(), s = await x.offer();
  await x.vault.decideLink('c', c.revision, c.uses[0]!.id, { choice: 'reject', claimId: SUP, evidenceVersionId: NEW }, relinkFor(c, c.uses[0]!.id));
  assert.deepEqual(acceptChange(await x.now(), s), { ok: false, problem: 'moved' });
  const y = await reviewed(), z = await y.now(), good = await y.offer();
  assert.deepEqual(acceptChange(z, { ...good, offer: { ...good.offer!, evidenceVersionId: 'other' } }), { ok: false, problem: 'moved' });
  assert.deepEqual(acceptChange(z, { ...good, from: '2%' }), { ok: false, problem: 'moved' });
});
test('a failed save leaves the old version whole, at every step', async () => {
  for (const failOn of [/INSERT INTO document_line/, /INSERT INTO statement_use/, /INSERT INTO passage_place/, /INSERT INTO use_link/, /INSERT INTO edit_decision/, /INSERT INTO passage_review/, /INSERT INTO search_index/, /^COMMIT/]) {
    const broken: { failOn?: RegExp } = {}, w = await reviewed(onsText, broken), before = await w.now(), e = acceptChange(before, await w.offer()); assert.ok(e.ok);
    broken.failOn = failOn; await assert.rejects(w.vault.saveText('c', before.revision, e.change), (x) => x instanceof StoreError && x.reason === 'full', String(failOn)); delete broken.failOn;
    assert.deepEqual(await w.now(), before, String(failOn)); await w.accept();
  }
});
test('an edit far from everything keeps every link and every row of the review', async () => {
  const w = await reviewed(), before = await w.now(); await w.edit('A separate staff survey', 'First, a separate staff survey');
  const c = await w.now();
  assert.deepEqual(c.links.map((l) => [l.status, l.supportSets]), before.links.map((l) => [l.status, l.supportSets])); assert.deepEqual(actions(c), actions(before)); assert.deepEqual(c.uses.map((u) => u.passageId), before.uses.map((u) => u.passageId));
  await w.edit('It is still a majority.', 'It is still a majority. Meetings took 25% of nothing.'); assert.equal((await w.now()).uses.length, 8);
});

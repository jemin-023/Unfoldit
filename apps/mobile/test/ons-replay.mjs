import assert from 'node:assert/strict';
import { createPublicKey, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { acceptChange, newTextCase, relinkFor, textOf } from '../src/case/build.ts';
import { SUP, draft, phoneWith } from './world.ts';

const brief = JSON.parse(readFileSync(new URL(`../../../packages/fixtures/drafts/historical/${process.argv[2]}`, import.meta.url), 'utf8'));
const { responses, publicKey, clock } = JSON.parse(readFileSync(0, 'utf8'));
const key = createPublicKey({ key: Buffer.from(publicKey, 'base64'), format: 'der', type: 'spki' });
const bundle = 'public-1';
const phone = await phoneWith({
  bundle: null,
  at: clock,
  get: async (path) => {
    assert.ok(Object.hasOwn(responses, path), path);
    return responses[path];
  },
  verify: async (name, text, signature) => name === 'k1' && verify('sha256', Buffer.from(text), key, Buffer.from(signature, 'base64')),
});

const original = [brief.title, ...brief.passages.map(({ text }) => text)].join('\n\n');
const id = 'ons-historical-brief';
assert.ok((await phone.vault.createCase(newTextCase(id, 'text', 'check', brief.title, brief.title, original))).ok);
assert.equal((await phone.get(id)).events.length, 0);
assert.deepEqual(await phone.updates.receive(bundle), { ok: true, added: 1 });
await phone.updates.review(phone.vault);

const revised = await phone.get(id);
assert.equal(revised.events.length, 1);
assert.equal(textOf(revised.documents), original);
assert.deepEqual(await phone.updates.receive(bundle), { ok: true, added: 0 });
assert.equal(await phone.updates.review(phone.vault), 0);
const repeated = await phone.get(id);
assert.equal(repeated.revision, revised.revision);
assert.deepEqual(repeated.events, revised.events);

const effects = draft(revised).effects;
const marks = brief.passages.map((passage) => {
  const start = original.indexOf(passage.text) + passage.text.indexOf(passage.mark);
  const use = revised.uses.find((item) => item.start === start && item.end === start + passage.mark.length);
  const link = revised.links.find((item) => item.useId === use?.id);
  const effect = effects.find((item) => item.useId === use?.id);
  const suggestion = draft(revised).rows.find((row) => row.useId === use?.id)?.offer;
  return { passage, link, effect, suggestion };
});
for (const { passage, link, effect, suggestion } of marks) {
  console.log(`${passage.id}: expected=${passage.expected}; link=${link?.status ?? 'none'}; action=${effect?.action ?? 'none'}; suggested claim=${suggestion?.claimId ?? 'none'}`);
}

for (const { passage, effect } of marks.filter(({ passage }) => passage.expected === 'preserve')) {
  assert.notEqual(effect?.action, 'change', passage.id);
}
const target = marks.find(({ passage }) => ['change', 'confirm-correction'].includes(passage.expected));
const unclear = marks.find(({ passage }) => passage.expected === 'confirm');
assert.equal(unclear.effect?.action, 'ask', unclear.passage.id);
if (target.effect?.action === 'ask' && target.suggestion?.claimId === SUP) {
  const useId = target.effect.useId;
  const choice = { choice: 'confirm', claimId: SUP, evidenceVersionId: target.suggestion.evidenceVersionId };
  const confirmed = await phone.vault.decideLink(id, revised.revision, useId, choice, relinkFor(revised, useId));
  assert.ok(confirmed.ok);
  console.log('supervisors: automatic link missed; confirmed the suggested supervisors evidence');
  await acceptSupervisors(await phone.get(id));
} else if (target.effect?.action === 'change') {
  await acceptSupervisors(revised);
} else {
  assert.notEqual(target.passage.expected, 'confirm-correction', 'the supervisors correction must be reachable from the suggested evidence');
  console.log('supervisors: missed correction; no safe suggestion to accept');
}

async function acceptSupervisors(ready) {
  const proposal = draft(ready).effects.find((effect) => effect.useId === target.effect?.useId);
  assert.equal(proposal?.action, 'change', target.passage.id);
  assert.equal(proposal.to, target.passage.replacement);
  const accepted = acceptChange(ready, proposal);
  assert.ok(accepted.ok);
  assert.ok((await phone.vault.saveText(id, ready.revision, accepted.change)).ok);
  const { text, mark, replacement } = target.passage;
  assert.equal(textOf((await phone.get(id)).documents), original.replace(text, text.replace(mark, replacement)));
}

import { linkWithChoices, readDraft, type Draft, type LinkChoice } from '@unfoldit/core';
import { claims, evidence } from '../../core/test/sources.ts';
import { useId, type NewCase, type SavedEvaluation, type SavedFact } from '../src/index.ts';

export const evaluation = (more: Partial<SavedEvaluation> = {}): SavedEvaluation => ({ checkedOn: '2026-12-29', rulesVersion: 'r1', sourceVersions: { a: '1' }, status: 'split', attention: true, result: { headline: ['50', '100'] }, ...more });
export const dateFact = (value: string): SavedFact => ({ name: 'withdrawalDate', state: 'known', type: 'date', value, standing: 'actual', source: 'user' });
export const du = (id: string, more: Partial<NewCase> = {}): NewCase => ({
  id, kind: 'du', goal: 'check', title: 'DU withdrawal', facts: [dateFact('2026-12-18')], evaluation: evaluation(),
  documents: [{ id: `${id}/n1`, kind: 'notice', sourceId: 'du-2026-12-15', sourceDigest: 'x', title: 'Extension of last date', lines: [{ line: 1, text: 'University of Delhi', box: '[0,0,1,1]' }, { line: 2, text: null, box: null }] }], ...more,
});
/** A case from the user's own text, with its uses and links, and the way to link it again. */
export function text(id: string, words: string) {
  const documentId = `${id}/text`, draft = readDraft(words, documentId) as Draft;
  const ids = new Map(draft.uses.map((u) => [u.id, useId(documentId, u)]));
  const relink = (choices: ReadonlyMap<string, LinkChoice[]>) => {
    const links = linkWithChoices(draft, claims, evidence, new Map(draft.uses.map((u) => [u.id, choices.get(ids.get(u.id)!) ?? []]))).map((l) => ({ ...l, useId: ids.get(l.useId)! }));
    return { links, evaluation: evaluation({ status: links.map((l) => l.status).join(), attention: links.some((l) => l.status === 'not-sure'), result: links }) };
  };
  const first = relink(new Map());
  const made: NewCase = {
    id, kind: 'text', goal: 'check', title: words.slice(0, 40), facts: [], evaluation: first.evaluation, links: first.links,
    documents: [{ id: documentId, kind: 'text', sourceId: null, sourceDigest: null, title: 'Your text', lines: words.split('\n').map((t, i) => ({ line: i + 1, text: t, box: null })) }],
    uses: draft.uses.map((u) => { const s = draft.statements.find((x) => x.id === u.statementId)!; return { id: ids.get(u.id)!, documentId, start: u.start, end: u.end, operation: u.operation, words: u.expectedText, statement: words.slice(s.start, s.end) }; }),
  };
  return { made, relink, uses: [...ids.values()] };
}
export const version = (claimId: string) => evidence.filter((e) => e.claimId === claimId).at(-1)!.id;
export const yes = (claimId: string): LinkChoice => ({ choice: 'confirm', claimId, evidenceVersionId: version(claimId) });
export const no = (claimId: string): LinkChoice => ({ choice: 'reject', claimId, evidenceVersionId: version(claimId) });

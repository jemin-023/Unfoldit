/** A comparison as a case: two saved papers and what follows from their words. It is worked out again whenever one of them changes. */
import { compareCase, type CompareView } from '@unfoldit/core';
import type { Change, NewCase, OpenCase, Pair, SavedDocument, SavedEvaluation } from '@unfoldit/store';
import { document, plainText, textProblem, type FromFile, type TextProblem } from './text.ts';

export interface Paper { title: string; text: string; from?: FromFile }
export const COMPARE_VERSION = 'compare-1';
export const paperText = (d: SavedDocument | undefined): string | null => (d ? d.lines.map((l) => l.text ?? '').join('\n') : null);
export const sideOf = (documents: readonly SavedDocument[], side: 'a' | 'b'): SavedDocument | undefined => documents[side === 'a' ? 0 : 1];
export const paperProblem = (p: Pick<Paper, 'text' | 'from'>): TextProblem | null => textProblem(p.text, !!p.from);

function evaluation(pair: Pair, a: string, b: string | null, today: string): SavedEvaluation {
  const view = compareCase(pair, a, b, today);
  return { checkedOn: today, rulesVersion: COMPARE_VERSION, sourceVersions: {}, status: view.status, attention: view.attention || (b === null && pair !== 'invoice'), result: view satisfies CompareView };
}
const paper = (id: string, p: Paper) => document(id, p.title, plainText(p.text), p.from && { fileId: p.from.file.id, boxes: p.from.boxes, unread: p.from.unread });
/** The first paper is saved at once, so nothing has to wait in memory while the second one is chosen. */
export const newCompareCase = (id: string, pair: Pair, title: string, a: Paper, today: string): NewCase => ({ id, kind: 'compare', pair, goal: 'check', title, facts: [], documents: [paper(`${id}/a/v1`, a)], evaluation: evaluation(pair, plainText(a.text), null, today), ...(a.from ? { files: [a.from.file] } : {}) });
export function setPaper(c: OpenCase, side: 'a' | 'b', p: Paper, today: string): Change | null {
  if (c.kind !== 'compare' || !c.pair || (side === 'b' && !c.documents.length)) return null;
  const version = c.revision + 1, again = (d: SavedDocument, s: 'a' | 'b'): SavedDocument => ({ ...d, id: `${c.id}/${s}/v${version}` }), [a, b] = c.documents, made = paper(`${c.id}/${side}/v${version}`, p);
  const documents = side === 'a' ? [made, ...(b ? [again(b, 'b')] : [])] : [again(a!, 'a'), made];
  return { note: { kind: 'compared', side }, documents, evaluation: evaluation(c.pair, paperText(documents[0])!, paperText(documents[1]), today), ...(p.from ? { files: [p.from.file] } : {}) };
}

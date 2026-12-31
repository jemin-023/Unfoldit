import type { RunResult } from '../packages/core/src/agent/types.ts';

export type EvidenceExpectation =
  | { kind: 'answer'; value: string; lines: readonly string[] }
  | { kind: 'abstain' };

export type EvidenceVerdict = 'verified' | 'wrong-value' | 'wrong-source' | 'unanswered' | 'unexpected-answer' | 'failed';
export type EvidenceRun = Pick<RunResult, 'status' | 'answer'>;

const normalized = (text: string) => text.normalize('NFKC').replace(/\s+/gu, ' ').trim();

function containsValue(text: string, value: string): boolean {
  const exact = normalized(value);
  if (!exact) return false;
  const escaped = exact.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const boundary = new RegExp('(?<![\\p{L}\\p{N}\\p{Sc}+−-]|\\d[.,])' + escaped
    + '(?![\\p{L}\\p{N}]|[.,]\\d)', 'iu');
  return boundary.test(normalized(text));
}

/** Each verified answer must contain the intended value and cite its particular evidence. */
export function scoreEvidence(run: EvidenceRun, expected: EvidenceExpectation): EvidenceVerdict {
  if (run.status !== 'done') return 'failed';
  if (expected.kind === 'abstain') return run.answer.length ? 'unexpected-answer' : 'verified';
  if (!run.answer.length) return 'unanswered';
  const matching = run.answer.filter(({ text }) => containsValue(text, expected.value));
  if (!matching.length) return 'wrong-value';
  return expected.lines.length && matching.some(({ proof }) => expected.lines.every((line) => proof.includes(line)))
    ? 'verified' : 'wrong-source';
}

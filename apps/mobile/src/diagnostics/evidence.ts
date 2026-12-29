/** Turns raw observations into named subtests. No native code here, so it runs in tests on the PC. */
import { isBlank, similarity, type SubtestGroup } from '@unfoldit/core';

export const MATCH = 0.85;
type Grids = Record<string, number[]>;
interface Page { sha256: string; page: number; grids: Grids }

const say = (ok: boolean, reason: string) => ({ ok, reason: ok ? 'ok' : reason });
const score = (a: Grids, b: Grids, name: string) => similarity(a[name] ?? [], b[name] ?? []);

export function pdfSubtests(notice: Page, other: Page, reference: Page): SubtestGroup {
  const near = (name: string) => score(notice.grids, reference.grids, name) >= MATCH;
  return {
    'source-hash': say(notice.sha256 === reference.sha256 && notice.page === reference.page, 'different-file-or-page'),
    'not-blank': say(!isBlank(notice.grids['page'] ?? []), 'blank'),
    'page-matches': say(near('page'), 'page-differs'),
    'heading-matches': say(near('heading'), 'heading-differs'),
    'date-matches': say(near('date'), 'date-differs'),
    'other-notice-rejected': say(score(other.grids, reference.grids, 'date') < MATCH, 'check-too-weak'),
  };
}

export interface ShareEvidence { cold: boolean; sha256: string; state: string; gone?: boolean }

export function shareSubtests(shares: ShareEvidence[], noticeHash: string): SubtestGroup {
  const group: SubtestGroup = {};
  for (const [name, cold] of [['cold-share', true], ['warm-share', false]] as const) {
    const arrived = shares.filter((s) => s.cold === cold && s.state !== 'cancelled');
    if (arrived.length) group[name] = say(arrived.some((s) => s.sha256 === noticeHash), arrived.some((s) => s.state === 'failed') ? 'copy-failed' : 'different-file');
  }
  const cancelled = shares.filter((s) => s.state === 'cancelled' && s.gone !== undefined);
  if (cancelled.length) group['cancel-leaves-nothing'] = say(cancelled.every((s) => s.gone === true), 'copy-remained');
  return group;
}

/** SQLCipher answers a wrong key with this one error. Any other error proves nothing. */
export const isWrongKeyError = (message: string) => /file is not a database/i.test(message);

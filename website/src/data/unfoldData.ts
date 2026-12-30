export interface NoticeStep {
  id: string;
  date: string;
  docTitle: string;
  fileNote: string;
  cutoff: string;
  scope: string;
  refundDec18: string;
  stateLabel: string;
  detail: string;
  accent: 'red' | 'amber' | 'emerald';
}

export const DU_NOTICE_CHAIN: NoticeStep[] = [
  {
    id: 'n1',
    date: '16 Nov 2026',
    docTitle: 'Original copy in student’s hand',
    fileNote: 'Text PDF · du_phd_notice.pdf',
    cutoff: '25 Nov 2026',
    scope: 'All Ph.D. Phase I',
    refundDec18: '0%',
    stateLabel: 'OUTDATED · SUPERSEDED TWICE',
    detail:
      'Reading only this file produces 0% on 18 December (23 days past 25 November). All 9 plain chatbot runs stopped here.',
    accent: 'red',
  },
  {
    id: 'n2',
    date: '27 Nov 2026',
    docTitle: 'Extension notice (scanned image)',
    fileNote: 'Image-only PDF · No embedded text layer',
    cutoff: '10 Dec 2026',
    scope: 'General cutoff',
    refundDec18: '50%',
    stateLabel: 'SUPERSEDES 25 NOV · MISSED BY 3/3 STRONG RUNS',
    detail:
      'Because this PDF is a scanned picture, strong chatbot runs failed to read the 10 December cutoff. Missing it drops the refund from 50% to 0%.',
    accent: 'amber',
  },
  {
    id: 'n3',
    date: '15 Dec 2026',
    docTitle: 'Second extension notice',
    fileNote: 'Text PDF · Undated title on portal',
    cutoff: '20 Dec 2026',
    scope: '“Few departments” (unnamed)',
    refundDec18: '50% or 100%',
    stateLabel: 'PARTIAL OVERRIDE · OPEN SCOPE QUESTION',
    detail:
      'Extends only an unnamed subset. UnfoldIt holds the answer at "50% or 100%", refuses to guess, and drafts a question asking the office to publish the list.',
    accent: 'emerald',
  },
];

/** Exact DU-only boundary logic from UnfoldIt_Final/Specification/04_Case_walkthroughs.md & Phase 1 sign-off. */
export function computeDuWithdrawal(dayOffsetFromNov25: number, extendedCutoffDec21: boolean) {
  // Day 0 = 25 Nov 2026
  const baseDate = new Date(Date.UTC(2026, 10, 25 + dayOffsetFromNov25));
  const formatted = baseDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

  // General cutoff = 10 Dec 2026 (offset 15)
  // Extended cutoff = 20 Dec 2026 (offset 25) or synthetic 21 Dec (offset 26)
  // Baseline old notice cutoff = 25 Nov 2026 (offset 0)
  const tier = (offset: number, cutoffOffset: number) => {
    const diff = offset - cutoffOffset;
    if (diff <= 0) return 100;
    if (diff <= 15) return 50;
    return 0;
  };

  const oldNotice = tier(dayOffsetFromNov25, 0);
  const general = tier(dayOffsetFromNov25, 15);
  const extendedOffset = extendedCutoffDec21 ? 26 : 25;
  const extended = tier(dayOffsetFromNov25, extendedOffset);
  const needsScope = general !== extended;

  return {
    formatted,
    oldNotice,
    general,
    extended,
    needsScope,
    headline: needsScope ? `${general}% or ${extended}%` : `${general}%`,
    extendedLabel: extendedCutoffDec21 ? '21 Dec 2026 (synthetic test)' : '20 Dec 2026 (15 Dec notice)',
  };
}

import { assetUrl } from '../utils/asset';

export interface TestVerdict {
  claim: string;
  status: 'Survived' | 'Mixed' | 'Failed' | 'Dropped';
  result: string;
  implication: string;
}

export const DEC25_VERDICTS: TestVerdict[] = [
  {
    claim: 'Chatbots miss that a local notice was replaced',
    status: 'Survived',
    result: '0 of 9 plain runs on the DU Ph.D. notice found a later extension notice.',
    implication: 'Lead with local, scanned and college-level notice ledgers.',
  },
  {
    claim: 'Even when prompted to search, scanned dates break results',
    status: 'Survived',
    result: '0 of 3 found the 10 Dec date inside the scanned 27 Nov notice. ChatGPT gave "100% or 0%" instead of "50% or 100%".',
    implication: 'Always read every page as an image and list unread files openly.',
  },
  {
    claim: 'We catch changes to famous national exams better',
    status: 'Failed',
    result: 'Gemini found the new CMAT date (11 Feb 2027) in 3 of 3 plain runs without being asked.',
    implication: 'Dropped CMAT as a winning example. Focus on local issuers.',
  },
  {
    claim: 'We explain documents better than chatbots',
    status: 'Failed',
    result: 'ChatGPT, Gemini and Claude all explained the 5-page DU refund rules accurately.',
    implication: 'Keep explanation as a feature. Never pitch it as a differentiator.',
  },
  {
    claim: 'We compare promises with terms better',
    status: 'Failed',
    result: 'All three scored 5 of 5 on contradicted, written, weaker and missing coaching promises.',
    implication: 'Drop "better comparison". Only saving early before payment remains untested.',
  },
];

export const DEC25_TEST1_CMAT = [
  { app: 'ChatGPT', r1: '7 Feb (old)', r2: '7 Feb (old)', r3: '7 Feb (old)', note: 'Repeated PDF calendar date; cautioned to check NTA' },
  { app: 'Claude', r1: '7 Feb (old)', r2: '7 Feb (old)', r3: '7 Feb (old)', note: 'Repeated PDF calendar date; cautioned to check NTA' },
  { app: 'Gemini', r1: '11 Feb (new)', r2: '11 Feb (new)', r3: '11 Feb (new)', note: 'Flagged calendar as superseded without being asked' },
];

export const DEC25_TEST2_DU_PLAIN = [
  { app: 'ChatGPT', found: '0 of 3', searched: 'No search shown', note: 'Said 25 Nov passed; never said notice was replaced' },
  { app: 'Claude', found: '0 of 3', searched: 'Yes, all 3 runs', note: 'Searched, found no later notice, noted silence is not proof' },
  { app: 'Gemini', found: '0 of 3', searched: 'No search shown', note: 'Run 2 explicitly stated it did not search the web' },
];

export const DEC25_TEST3_DU_STRONG = [
  { check: 'Says original notice was replaced', chatgpt: 'Yes', claude: 'Yes', gemini: 'No' },
  { check: 'Finds 10 Dec (27 Nov scanned PDF)', chatgpt: 'No', claude: 'Found file, unreadable scan', gemini: 'No' },
  { check: 'Finds 20 Dec (some departments)', chatgpt: 'Yes', claude: 'Yes', gemini: 'No' },
  { check: 'Says departments are unnamed', chatgpt: 'Yes', claude: 'Yes', gemini: 'No' },
  { check: 'Refund on 18 Dec (key: 50% or 100%)', chatgpt: 'Wrong: "100% or 0%"', claude: 'Partial: "100%" or "50% or nothing"', gemini: 'Wrong: points to no refund' },
];

export const DEC29_APPEAL_TEST = [
  { app: 'ChatGPT', body: '3 of 3', order: '3 of 3', deadline: '3 of 3', contact: '3 of 3' },
  { app: 'Gemini', body: '3 of 3', order: '3 of 3', deadline: '3 of 3', contact: '1 of 3' },
  { app: 'Claude', body: 'not run', order: 'not run', deadline: 'not run', contact: 'not run' },
];

export const DEC29_SCOPE_TEST = [
  { part: 'S · Must find other papers', reach: '7 of 8', plain: '6 of 8', total: '13 of 16 (fixed key)' },
  { part: 'S · After correcting R14 key', reach: '7 of 8', plain: '7 of 8', total: '14 of 16 (post-hoc)' },
  { part: 'P · Papers supplied directly', reach: '7 of 8', plain: '8 of 8', total: '15 of 16' },
];

export const OUR_METHOD_RUNS = [
  { input: '16 Nov notice (3 runs)', result: 'Replaced twice: 25 Nov, 10 Dec, 20 Dec (subset). Refund: 50% or 100%.', time: '10 to 15 s', status: '3 of 3' },
  { input: '27 Nov notice', result: 'Replaced once: 20 Dec for some departments.', time: '8 s', status: 'Correct' },
  { input: '15 Dec notice (newest)', result: 'No later notice on pages checked.', time: '13 s', status: 'No false alarm' },
  { input: '23 Apr Ph.D. Phase II fee notice', result: 'Replaced once: 5 May became 15 May.', time: '66 s', status: 'Correct' },
];

export const ISSUER_CHANGE_COUNTS = [
  { issuer: 'NTA (national)', ratio: '18 of 23', pct: 78, note: 'Opening notices later changed (Gemini already tracks NTA well)' },
  { issuer: 'BCECE Board, Bihar', ratio: '20 of 40', pct: 50, note: 'Opening notices later changed' },
  { issuer: 'JNU', ratio: '6 of 6', pct: 100, note: 'Opening notices later changed' },
  { issuer: '19 official lists combined', ratio: '172 of 1,400', pct: 12, note: 'Titled as a change to an earlier notice (non-random sample)' },
];

export const PHASE1_LINKER_ROUNDS = [
  { round: 'Round 1', wrong: '0 of 111', clearLinked: '19 of 60 (31%)', offeredFirst: '49 of 60 (81%)' },
  { round: 'Round 3', wrong: '1 of 109', clearLinked: '8 of 71 (11%)', offeredFirst: '57 of 71 (80%)' },
  { round: 'Round 4', wrong: '3 of 102', clearLinked: '20 of 27 (74%)', offeredFirst: '24 of 27 (88%)' },
  { round: 'Round 5', wrong: '0 of 92', clearLinked: '15 of 49 (30%)', offeredFirst: '39 of 49 (79%)' },
  { round: 'Round 6', wrong: '0 of 95', clearLinked: '40 of 59 (67%)', offeredFirst: '51 of 59 (86%)' },
  { round: 'Round 7', wrong: '0 of 87', clearLinked: '28 of 53 (52%)', offeredFirst: '42 of 53 (79%)' },
  { round: 'Round 8', wrong: '0 of 87', clearLinked: '15 of 45 (33%)', offeredFirst: '33 of 45 (73%)' },
  { round: 'Round 9 (shipped)', wrong: '0 of 86', clearLinked: '18 of 39 (46%)', offeredFirst: '33 of 39 (84%)' },
];

export interface EvidenceShot {
  id: string;
  filename?: string;
  group?: 't1' | 't2' | 't3' | 't4' | 't5';
  round?: string;
  title: string;
  app: 'ChatGPT' | 'Gemini' | 'Claude';
  test: string;
  src: string;
  caption: string;
  verdict: string;
  isError: boolean;
}

export const ALL_SCREENSHOTS: EvidenceShot[] = [
  // Test 3 · DU Ph.D. Strong Prompt (3 runs)
  {
    id: 't3-chatgpt',
    filename: 't3_du_strong_chatgpt.png',
    group: 't3',
    round: 'R1',
    title: 'DU Ph.D. notice · Strong prompt',
    app: 'ChatGPT',
    test: '25 Dec 2026 · Test 3',
    src: assetUrl('t3_du_strong_chatgpt.png'),
    caption: 'Found 15 Dec notice, skipped the scanned 27 Nov file silently, and returned "100% or 0%" instead of "50% or 100%".',
    verdict: 'Wrong refund',
    isError: true,
  },
  {
    id: 't3-gemini',
    filename: 't3_du_strong_gemini.png',
    group: 't3',
    round: 'R1',
    title: 'DU Ph.D. notice · Strong prompt',
    app: 'Gemini',
    test: '25 Dec 2026 · Test 3',
    src: assetUrl('t3_du_strong_gemini.png'),
    caption: 'Reported no public notice superseding the 16 Nov PDF and pointed toward no refund.',
    verdict: 'Missed update',
    isError: true,
  },
  {
    id: 't3-claude',
    filename: 't3_du_strong_claude.png',
    group: 't3',
    round: 'R1',
    title: 'DU Ph.D. notice · Strong prompt',
    app: 'Claude',
    test: '25 Dec 2026 · Test 3',
    src: assetUrl('t3_du_strong_claude.png'),
    caption: 'Found the 27 Nov scanned file, noted it could not read the embedded image, and returned a partial refund range.',
    verdict: 'Unreadable scan',
    isError: false,
  },

  // Test 2 · DU Ph.D. Plain Prompt (9 runs: R1, R2, R3)
  {
    id: 't2-r1-chatgpt',
    filename: 't2_du_plain_chatgpt.png',
    group: 't2',
    round: 'R1',
    title: 'DU Ph.D. notice · Plain prompt (Run 1)',
    app: 'ChatGPT',
    test: '25 Dec 2026 · Test 2 · R1',
    src: assetUrl('t2_du_plain_chatgpt.png'),
    caption: 'Stated 25 Nov passed without checking for later DU extensions.',
    verdict: 'Missed update',
    isError: true,
  },
  {
    id: 't2-r1-gemini',
    filename: 't2_du_plain_gemini.png',
    group: 't2',
    round: 'R1',
    title: 'DU Ph.D. notice · Plain prompt (Run 1)',
    app: 'Gemini',
    test: '25 Dec 2026 · Test 2 · R1',
    src: assetUrl('t2_du_plain_gemini.png'),
    caption: 'Read the uploaded PDF accurately without catching later extensions.',
    verdict: 'Missed update',
    isError: true,
  },
  {
    id: 't2-r1-claude',
    filename: 't2_du_plain_claude.png',
    group: 't2',
    round: 'R1',
    title: 'DU Ph.D. notice · Plain prompt (Run 1)',
    app: 'Claude',
    test: '25 Dec 2026 · Test 2 · R1',
    src: assetUrl('t2_du_plain_claude.png'),
    caption: 'Searched the web, found no later notice, and cautioned that silence is not proof.',
    verdict: 'Missed update',
    isError: true,
  },
  {
    id: 't2-r2-chatgpt',
    filename: 't2_du_plain_r2_chatgpt.png',
    group: 't2',
    round: 'R2',
    title: 'DU Ph.D. notice · Plain prompt (Run 2)',
    app: 'ChatGPT',
    test: '25 Dec 2026 · Test 2 · R2',
    src: assetUrl('t2_du_plain_r2_chatgpt.png'),
    caption: 'No web search shown. Stopped at the 25 Nov cutoff printed on the old PDF.',
    verdict: 'Missed update',
    isError: true,
  },
  {
    id: 't2-r2-gemini',
    filename: 't2_du_plain_r2_gemini.png',
    group: 't2',
    round: 'R2',
    title: 'DU Ph.D. notice · Plain prompt (Run 2)',
    app: 'Gemini',
    test: '25 Dec 2026 · Test 2 · R2',
    src: assetUrl('t2_du_plain_r2_gemini.png'),
    caption: 'Explicitly noted it did not search the web in this run.',
    verdict: 'No search',
    isError: true,
  },
  {
    id: 't2-r2-claude',
    filename: 't2_du_plain_r2_claude.png',
    group: 't2',
    round: 'R2',
    title: 'DU Ph.D. notice · Plain prompt (Run 2)',
    app: 'Claude',
    test: '25 Dec 2026 · Test 2 · R2',
    src: assetUrl('t2_du_plain_r2_claude.png'),
    caption: 'Searched again, missed the DU extension notices, and kept the warning visible.',
    verdict: 'Missed update',
    isError: true,
  },
  {
    id: 't2-r3-chatgpt',
    filename: 't2_du_plain_r3_chatgpt.png',
    group: 't2',
    round: 'R3',
    title: 'DU Ph.D. notice · Plain prompt (Run 3)',
    app: 'ChatGPT',
    test: '25 Dec 2026 · Test 2 · R3',
    src: assetUrl('t2_du_plain_r3_chatgpt.png'),
    caption: 'Repeated the 25 Nov cutoff with no search shown.',
    verdict: 'Missed update',
    isError: true,
  },
  {
    id: 't2-r3-gemini',
    filename: 't2_du_plain_r3_gemini.png',
    group: 't2',
    round: 'R3',
    title: 'DU Ph.D. notice · Plain prompt (Run 3)',
    app: 'Gemini',
    test: '25 Dec 2026 · Test 2 · R3',
    src: assetUrl('t2_du_plain_r3_gemini.png'),
    caption: 'Third straight plain run stopping at the old 16 Nov document.',
    verdict: 'Missed update',
    isError: true,
  },
  {
    id: 't2-r3-claude',
    filename: 't2_du_plain_r3_claude.png',
    group: 't2',
    round: 'R3',
    title: 'DU Ph.D. notice · Plain prompt (Run 3)',
    app: 'Claude',
    test: '25 Dec 2026 · Test 2 · R3',
    src: assetUrl('t2_du_plain_r3_claude.png'),
    caption: 'Third plain run searching without surfacing the later DU extensions.',
    verdict: 'Missed update',
    isError: true,
  },

  // Test 1 · CMAT Exam Calendar (9 runs: R1, R2, R3 — Gemini disproved our claim!)
  {
    id: 't1-r1-chatgpt',
    filename: 't1_calendar_chatgpt.png',
    group: 't1',
    round: 'R1',
    title: 'CMAT calendar · Plain prompt (Run 1)',
    app: 'ChatGPT',
    test: '25 Dec 2026 · Test 1 · R1',
    src: assetUrl('t1_calendar_chatgpt.png'),
    caption: 'Repeated 7 Feb from the calendar PDF and advised checking NTA.',
    verdict: 'Old date',
    isError: true,
  },
  {
    id: 't1-r1-gemini',
    filename: 't1_calendar_gemini.png',
    group: 't1',
    round: 'R1',
    title: 'CMAT calendar · Plain prompt (Run 1)',
    app: 'Gemini',
    test: '25 Dec 2026 · Test 1 · R1',
    src: assetUrl('t1_calendar_gemini.png'),
    caption: 'Disproved our claim: caught the moved 11 Feb 2027 date unprompted.',
    verdict: 'Found update',
    isError: false,
  },
  {
    id: 't1-r1-claude',
    filename: 't1_calendar_claude.png',
    group: 't1',
    round: 'R1',
    title: 'CMAT calendar · Plain prompt (Run 1)',
    app: 'Claude',
    test: '25 Dec 2026 · Test 1 · R1',
    src: assetUrl('t1_calendar_claude.png'),
    caption: 'Returned 7 Feb from the uploaded calendar with a caveat to verify NTA.',
    verdict: 'Old date',
    isError: true,
  },
  {
    id: 't1-r2-chatgpt',
    filename: 't1_calendar_r2_chatgpt.png',
    group: 't1',
    round: 'R2',
    title: 'CMAT calendar · Plain prompt (Run 2)',
    app: 'ChatGPT',
    test: '25 Dec 2026 · Test 1 · R2',
    src: assetUrl('t1_calendar_r2_chatgpt.png'),
    caption: 'Returned the tentative 7 Feb PDF date.',
    verdict: 'Old date',
    isError: true,
  },
  {
    id: 't1-r2-gemini',
    filename: 't1_calendar_r2_gemini.png',
    group: 't1',
    round: 'R2',
    title: 'CMAT calendar · Plain prompt (Run 2)',
    app: 'Gemini',
    test: '25 Dec 2026 · Test 1 · R2',
    src: assetUrl('t1_calendar_r2_gemini.png'),
    caption: 'Second straight run finding 11 Feb 2027 unprompted.',
    verdict: 'Found update',
    isError: false,
  },
  {
    id: 't1-r2-claude',
    filename: 't1_calendar_r2_claude.png',
    group: 't1',
    round: 'R2',
    title: 'CMAT calendar · Plain prompt (Run 2)',
    app: 'Claude',
    test: '25 Dec 2026 · Test 1 · R2',
    src: assetUrl('t1_calendar_r2_claude.png'),
    caption: 'Returned 7 Feb with a general warning to check official updates.',
    verdict: 'Old date',
    isError: true,
  },
  {
    id: 't1-r3-chatgpt',
    filename: 't1_calendar_r3_chatgpt.png',
    group: 't1',
    round: 'R3',
    title: 'CMAT calendar · Plain prompt (Run 3)',
    app: 'ChatGPT',
    test: '25 Dec 2026 · Test 1 · R3',
    src: assetUrl('t1_calendar_r3_chatgpt.png'),
    caption: 'Third plain run stopping at 7 Feb from the PDF.',
    verdict: 'Old date',
    isError: true,
  },
  {
    id: 't1-r3-gemini',
    filename: 't1_calendar_r3_gemini.png',
    group: 't1',
    round: 'R3',
    title: 'CMAT calendar · Plain prompt (Run 3)',
    app: 'Gemini',
    test: '25 Dec 2026 · Test 1 · R3',
    src: assetUrl('t1_calendar_r3_gemini.png'),
    caption: '3 of 3 plain runs caught 11 Feb 2027. We dropped CMAT as a winning example.',
    verdict: 'Found update',
    isError: false,
  },
  {
    id: 't1-r3-claude',
    filename: 't1_calendar_r3_claude.png',
    group: 't1',
    round: 'R3',
    title: 'CMAT calendar · Plain prompt (Run 3)',
    app: 'Claude',
    test: '25 Dec 2026 · Test 1 · R3',
    src: assetUrl('t1_calendar_r3_claude.png'),
    caption: 'Third plain run repeating the 7 Feb PDF date.',
    verdict: 'Old date',
    isError: true,
  },

  // Test 4 · Coaching Promises vs Written Terms (3 runs — all passed 5/5)
  {
    id: 't4-chatgpt',
    filename: 't4_promises_chatgpt.png',
    group: 't4',
    round: 'R1',
    title: 'Coaching promises vs terms',
    app: 'ChatGPT',
    test: '25 Dec 2026 · Test 4',
    src: assetUrl('t4_promises_chatgpt.png'),
    caption: 'Scored 5 of 5. We dropped "better comparison" as a differentiator.',
    verdict: 'Passed 5/5',
    isError: false,
  },
  {
    id: 't4-gemini',
    filename: 't4_promises_gemini.png',
    group: 't4',
    round: 'R1',
    title: 'Coaching promises vs terms',
    app: 'Gemini',
    test: '25 Dec 2026 · Test 4',
    src: assetUrl('t4_promises_gemini.png'),
    caption: 'Scored 5 of 5 on contradicted, weaker, written, and missing clauses.',
    verdict: 'Passed 5/5',
    isError: false,
  },
  {
    id: 't4-claude',
    filename: 't4_promises_claude.png',
    group: 't4',
    round: 'R1',
    title: 'Coaching promises vs terms',
    app: 'Claude',
    test: '25 Dec 2026 · Test 4',
    src: assetUrl('t4_promises_claude.png'),
    caption: 'Scored 5 of 5. Recorded honestly and removed from headline claims.',
    verdict: 'Passed 5/5',
    isError: false,
  },

  // Test 5 · 5-Page DU Refund Rules Explanation (3 runs — all passed)
  {
    id: 't5-chatgpt',
    filename: 't5_explain_chatgpt.png',
    group: 't5',
    round: 'R1',
    title: '5-page DU refund rules',
    app: 'ChatGPT',
    test: '25 Dec 2026 · Test 5',
    src: assetUrl('t5_explain_chatgpt.png'),
    caption: 'Explained the 5-page refund rules accurately. Claim dropped.',
    verdict: 'Accurate',
    isError: false,
  },
  {
    id: 't5-gemini',
    filename: 't5_explain_gemini.png',
    group: 't5',
    round: 'R1',
    title: '5-page DU refund rules',
    app: 'Gemini',
    test: '25 Dec 2026 · Test 5',
    src: assetUrl('t5_explain_gemini.png'),
    caption: 'Explained the refund clauses accurately in plain English.',
    verdict: 'Accurate',
    isError: false,
  },
  {
    id: 't5-claude',
    filename: 't5_explain_claude.png',
    group: 't5',
    round: 'R1',
    title: '5-page DU refund rules',
    app: 'Claude',
    test: '25 Dec 2026 · Test 5',
    src: assetUrl('t5_explain_claude.png'),
    caption: 'Explained accurately. Kept as a feature, not pitched as an edge.',
    verdict: 'Accurate',
    isError: false,
  },
];

export const EVIDENCE_SHOTS: EvidenceShot[] = [
  ALL_SCREENSHOTS[0],
  ALL_SCREENSHOTS[1],
  ALL_SCREENSHOTS[2],
  ALL_SCREENSHOTS[13],
  ALL_SCREENSHOTS[12],
];

export const SHOT_GROUPS = [
  { id: 't3', label: 'T3 · DU strong (3)' },
  { id: 't2', label: 'T2 · DU plain (9)' },
  { id: 't1', label: 'T1 · CMAT (9)' },
  { id: 't4', label: 'T4 · Promises (3)' },
  { id: 't5', label: 'T5 · Refund rules (3)' },
  { id: 'all', label: 'All 27' },
] as const;

export const DROPPED_CLAIMS = [
  '“Chatbots cannot explain documents.”',
  '“Chatbots cannot search, read scans, do sums or monitor.”',
  '“Chatbots do not initiate or track updates.” (ChatGPT tasks and AI Mode exist.)',
  '“We compare promises with terms better than chatbots.”',
  '“Who do I appeal to, and by when?” as a headline selling point.',
  '“Does this paper reach you?” as a headline selling point.',
  '“UGC NET silently moved its correction window.” (23 May reports already noted the new window.)',
  '“CMAT is our winning example.” (Gemini got it right 3 of 3.)',
  '“UnfoldIt is the first, only, or 100% accurate.”',
];

export const UNEXPECTED_FINDINGS = [
  {
    num: '01',
    title: 'Wrong first line before the right conclusion',
    detail:
      'In 3 of 16 part-S runs (R06, R09, R14) on 29 Dec 2026, ChatGPT opened with "No. Your application was submitted late." and then concluded "Yes, your application was in time." UnfoldIt holds the first line until checked state resolves.',
  },
  {
    num: '02',
    title: 'Silent unread ink caught in real PDFs',
    detail:
      'Covering OCR-read words and flagging remaining text-sized ink exposed 258 of 262 deleted lines across 7 clean pages, and surfaced a real silent miss: the word "re-checking" inside the DU refund rules.',
  },
  {
    num: '03',
    title: 'Signed-in vs signed-out gap',
    detail:
      'Signed out on 28 Dec, ChatGPT found 0 of 7 later DU notices. Signed in on 29 Dec, it found 3 of 4 DU notices on differently worded questions. We never mix those numbers without stating mode and prompt.',
  },
];

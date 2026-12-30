export type Stage = 'Demo' | 'Pilot' | 'Expansion' | 'Research';

export interface FeatureItem {
  id: string;
  stage: Stage;
  group: 'reading' | 'watching';
  title: string;
  behavior: string;
  guard: string;
}

export const FEATURES: FeatureItem[] = [
  {
    id: 'F01',
    stage: 'Demo',
    group: 'reading',
    title: 'Goal-first intake',
    behavior:
      'Start with a guided case, camera, system share, file or pasted text. Choose Explain, Check, Compare or Track.',
    guard:
      'Separate the user instruction from the source text. Let the user cancel without saving.',
  },
  {
    id: 'F02',
    stage: 'Demo',
    group: 'reading',
    title: 'Page & unread-ink checks',
    behavior:
      'Review page order, cropping, blur, unseen areas, tables, date and weekday conflicts.',
    guard:
      'Show the exact region that needs another view. A blank scan never counts as an empty obligation.',
  },
  {
    id: 'F03',
    stage: 'Demo',
    group: 'reading',
    title: 'Checked-state answer first',
    behavior:
      'See the result, decisive source line, as-of date, one action and one warning before narrative text.',
    guard:
      'Build the first line from checked state. Show unresolved wording before speculative explanation.',
  },
  {
    id: 'F04',
    stage: 'Demo',
    group: 'reading',
    title: 'Three levels of explanation',
    behavior:
      'Expand plain meaning, definitions, original wording, translation and every extracted line.',
    guard:
      'Keep units, exceptions and language visible. Separate document text from outside research.',
  },
  {
    id: 'F05',
    stage: 'Demo',
    group: 'reading',
    title: 'Multi-paper comparison',
    behavior:
      'Compare all relevant papers, effective periods, competing rules, exceptions and omissions.',
    guard:
      'Give a reason for each exclusion. A later or higher document is only a candidate.',
  },
  {
    id: 'F06',
    stage: 'Demo',
    group: 'reading',
    title: 'One deciding question',
    behavior:
      'Answer a single deciding question or supply a targeted crop. "I don’t know" is always a valid answer.',
    guard:
      'If all feasible answers agree, skip the question. If only the issuer knows, offer a request.',
  },
  {
    id: 'F07',
    stage: 'Demo',
    group: 'reading',
    title: 'Hypothetical date explorer',
    behavior:
      'Try another date or fact and compare possible outcomes, latest start and unavailable paths.',
    guard:
      'Label scenarios as hypothetical. Keep discrete branches. Preserve the actual plan until changed.',
  },
  {
    id: 'F08',
    stage: 'Pilot',
    group: 'reading',
    title: 'Checklist & promise check',
    behavior:
      'Compare a promise, invoice, contract, form or eligibility checklist with supplied evidence.',
    guard:
      'Separate mismatch, silence and explicit prohibition. Keep submission or acceptance unconfirmed.',
  },
  {
    id: 'F09',
    stage: 'Pilot',
    group: 'reading',
    title: 'Version photo matching',
    behavior:
      'Match a photo to a stored issuer version and highlight only changed fields.',
    guard:
      'Reject unknown and ambiguous versions. Display last verified source coverage.',
  },
  {
    id: 'F10',
    stage: 'Expansion',
    group: 'reading',
    title: 'Grounded follow-ups & timelines',
    behavior:
      'Ask one grounded follow-up, listen to a short explanation or view a calculated timeline.',
    guard:
      'Keep source anchors and numeric labels. Provide an accessible text alternative.',
  },
  {
    id: 'F11',
    stage: 'Demo',
    group: 'watching',
    title: 'Claim-to-use linking',
    behavior:
      'Attach a fact to uses in a sentence, chart, formula, task or deadline. Inspect or unlink any use.',
    guard:
      'Do the linking at import. A repeated number alone never proves a relationship.',
  },
  {
    id: 'F12',
    stage: 'Pilot',
    group: 'watching',
    title: 'Independent issuer watches',
    behavior:
      'Follow corrections, new releases, withdrawals or rule amendments. Pause or stop independently.',
    guard:
      'Show monitoring scope and gaps. A saved file without a watch generates no alerts.',
  },
  {
    id: 'F13',
    stage: 'Demo',
    group: 'watching',
    title: 'Selective repair preview',
    behavior:
      'Inspect proposed edits, changed conclusions, preserved statements and withdrawn evidence.',
    guard:
      'Accept individually, reject, undo in-app or export a revision. Resolve manual edits before merging.',
  },
  {
    id: 'F14',
    stage: 'Pilot',
    group: 'watching',
    title: 'Recall alerts & dated history',
    behavior:
      'Receive a relevant alert and see a dated history of what was known on each day.',
    guard:
      'Suppress duplicates and cosmetic edits. Warn when support disappears even if the value survives.',
  },
  {
    id: 'F15',
    stage: 'Pilot',
    group: 'watching',
    title: 'Schedules separated from deadlines',
    behavior:
      'Approve a checklist, suggested calendar events and reminders. Mark done, postpone or flag a wrong date.',
    guard:
      'Keep a user’s planned day separate from a moved official deadline.',
  },
  {
    id: 'F16',
    stage: 'Demo',
    group: 'watching',
    title: 'Bound office drafts',
    behavior:
      'Find the responsible office, prepare a precise question or appeal and preview attachments.',
    guard:
      'Use verified contacts. Preview again after any material change. Demo sends nothing.',
  },
  {
    id: 'F17',
    stage: 'Pilot',
    group: 'watching',
    title: 'Five-stage reply receipts',
    behavior:
      'Record replies and receipts. Track sent, acknowledged, replied, answered and confirmed outcomes.',
    guard:
      'A sent draft cannot close an acceptance goal. A timeout needs reconciliation.',
  },
  {
    id: 'F18',
    stage: 'Expansion',
    group: 'watching',
    title: 'Live status link for class groups',
    behavior:
      'Share a public status link, QR label or proposed correction so old forwards mark themselves replaced.',
    guard:
      'Keep private copies, personal results and unverified submissions out of the public feed.',
  },
  {
    id: 'F19',
    stage: 'Pilot',
    group: 'watching',
    title: 'Encrypted recovery & vault key',
    behavior:
      'Manage offline files, encrypted recovery, trusted devices, exports, storage and deletion.',
    guard:
      'Distinguish recoverable index from recoverable original. Rehearse recovery without the old phone.',
  },
  {
    id: 'F20',
    stage: 'Pilot',
    group: 'watching',
    title: 'Privacy route transparency',
    behavior:
      'See deferred checks, privacy route, source freshness and resource settings on every case.',
    guard:
      'A privacy refusal cannot silently change the processing route.',
  },
  {
    id: 'F21',
    stage: 'Demo',
    group: 'watching',
    title: 'Offline voice explanation',
    behavior:
      'Listen to the result, reason, what is unsettled and the next step in English or Hindi, line-highlighted.',
    guard:
      'Numbers, negations, conditions and names match screen, script and speech. Private content stays offline or text.',
  },
];

export const EXPLANATION_LEVELS = [
  {
    level: '01',
    name: 'Find',
    availability: 'Every readable document',
    summary:
      'Text, tables, values, groups, conditions and exceptions, each tied directly to its place on the page.',
    sampleLabel: 'DU Notice · 15 Dec 2026',
    sampleOutput:
      'Located phrase: "last date of admission ... extended till 20 December 2026 for few departments." Page 1, line 14. Missing list: department names not stated.',
    guarantee: 'Anchored to page coordinates. Unread ink is flagged.',
  },
  {
    level: '02',
    name: 'Explain',
    availability: 'Supported sections (checked local logic or tested local model)',
    summary:
      'Plain meaning of a section, how its statements relate across earlier notices, its exceptions and any missing condition.',
    sampleLabel: 'Chain · 16 Nov → 27 Nov → 15 Dec',
    sampleOutput:
      'Your 16 November copy shows 25 November. Two later notices moved the general date to 10 December, and to 20 December for an unnamed subset of departments. If UnfoldIt cannot explain a section, it says so and shows the original text.',
    guarantee: 'Separates issuer text from outside commentary.',
  },
  {
    level: '03',
    name: 'Decide',
    availability: 'Only with a reviewed domain pack',
    summary:
      'A computed answer such as a refund percentage, calculated by deterministic TypeScript rules rather than a model guess.',
    sampleLabel: 'Withdrawal · 18 Dec 2026 (DU-only fixture)',
    sampleOutput:
      '50% (general cutoff: 10 Dec, +8 days) OR 100% (if your department is in the 20 Dec subset). Coverage unknown: draft request prepared.',
    guarantee: 'Assumptions visible. Never averages competing rules.',
  },
];

export const PRIORITY_FIVE = [
  {
    rank: '01',
    name: 'Notice ledger',
    sees: '3 notices found, 3 read. Your paper was replaced twice. 50%, or 100% if your department was extended.',
    gap: 'A chat session starts over every time and keeps no checked issuer list.',
    honesty: 'Medium, temporary. A strong user prompt closes part of this gap.',
  },
  {
    rank: '02',
    name: 'Recall alert',
    sees: 'Your exam moved from 17 to 22 January.',
    gap: 'Scheduled tasks require you to suspect a change first. Here, scanning the paper starts the watch.',
    honesty: 'Medium, temporary. Strongest live demo interaction.',
  },
  {
    rank: '03',
    name: 'Notice board capture',
    sees: 'A newer notice was photographed on the department board. Checked by a person.',
    gap: 'Web tools cannot read paper pinned only to a physical corridor wall.',
    honesty: 'Strong and lasting, but only if offline notices prove common in the board count.',
  },
  {
    rank: '04',
    name: 'Live link for class groups',
    sees: 'A card below the old forwarded notice flips to "Replaced" without resending messages.',
    gap: 'A private chat answer never updates inside everyone else’s phone.',
    honesty: 'Medium. Easy to copy, useful for spreading verified corrections.',
  },
  {
    rank: '05',
    name: 'Status chain with dated copies',
    sees: 'Changed on 14 December. Change withdrawn on 16 December. Original dates apply.',
    gap: 'Stores what a page said last week, not only whatever is currently live.',
    honesty: 'Dated copies last. Chain reasoning is temporary.',
  },
];

export const LIMITS = [
  'No autonomous payment, signing, one-time code entry, acceptance of terms or irreversible form submission.',
  'No scraping personal chats or continuous background scanning of unrelated files.',
  'A camera match, digital signature or popular answer cannot prove a document is true, valid or complete.',
  'Private Sarvam voice inference is proposed and switched off by default until privacy gates pass.',
  'No invented claims of "first", "only", "structurally incapable" or "100% accurate".',
];

export const CONTROLLER_STATES = [
  'IMPORT',
  'CLASSIFY',
  'READ',
  'VERIFY',
  'LINK',
  'EVALUATE',
  'PRESENT',
] as const;

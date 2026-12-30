export interface OnsPassage {
  id: string;
  label: string;
  excerpt: string;
  action: 'Propose edit' | 'Recompute' | 'New evidence' | 'Preserve' | 'Ask user' | 'Untouched';
  tone: 'change' | 'keep' | 'ask' | 'neutral';
  outcome: string;
  reason: string;
}

export const ONS_PASSAGES: OnsPassage[] = [
  {
    id: 'sup-62',
    label: 'Passage 01 · Specific metric',
    excerpt: '“Supervisors rated 62% of staff management time as very important.”',
    action: 'Propose edit',
    tone: 'change',
    outcome: 'Proposed: replace 62% with 65% and attach the 21 Nov 2024 ONS correction anchor.',
    reason: 'Matches subgroup (supervisors), observation and Section 5 metric corrected from 62% to 65%.',
  },
  {
    id: 'cutoff-64',
    label: 'Passage 02 · User threshold',
    excerpt: '“That is below our 64% cutoff.”',
    action: 'Recompute',
    tone: 'change',
    outcome: 'Proposed: change “below” to “above”. Keep 64% unchanged.',
    reason: '64% belongs to your own threshold, not the statistical release. Only the comparison flips.',
  },
  {
    id: 'majority',
    label: 'Passage 03 · Qualitative claim',
    excerpt: '“It is still a majority.”',
    action: 'New evidence',
    tone: 'keep',
    outcome: 'Keep wording unchanged. Attach the revised 65% citation.',
    reason: '65% still satisfies “majority”. Words stay intact while proof updates.',
  },
  {
    id: 'overall-62',
    label: 'Passage 04 · Aggregate figure',
    excerpt: '“Overall, 62% of staff management time.”',
    action: 'Preserve',
    tone: 'keep',
    outcome: 'No edit proposed. Figure 6 remains 62%.',
    reason: 'The overall aggregate is a different group from supervisors. Never blind-replace every "62%".',
  },
  {
    id: 'quote-oct',
    label: 'Passage 05 · Historical quotation',
    excerpt: '“The October 2024 release printed ‘… 62% …’”',
    action: 'Preserve',
    tone: 'keep',
    outcome: 'Keep verbatim with edition label and original reference.',
    reason: 'True statement of what the earlier edition actually printed.',
  },
  {
    id: 'lone-62',
    label: 'Passage 06 · Unlabelled fragment',
    excerpt: 'A lone cropped “62%” without caption or group.',
    action: 'Ask user',
    tone: 'ask',
    outcome: 'Held back. Prompts: “Is it this figure?” with Yes / No / Not sure.',
    reason: 'Ambiguous subject. Leaves the sentence untouched until a person confirms.',
  },
  {
    id: 'librarians',
    label: 'Passage 07 · Separate series',
    excerpt: '“62% of its librarians…” from an unrelated survey.',
    action: 'Untouched',
    tone: 'neutral',
    outcome: 'Ignored cleanly. No false alarm raised.',
    reason: 'A matching number alone never proves a link between two documents.',
  },
];

export interface PromiseRow {
  promise: string;
  source: string;
  termMatch: string;
  verdict: 'Contradicted' | 'Written' | 'Weaker' | 'Missing';
  note: string;
}

export const SAID_VS_SIGNED: PromiseRow[] = [
  {
    promise: 'Full refund any time in the first 30 days',
    source: 'Advert headline',
    termMatch: 'Term 4: ₹8,000 non-refundable; rest within 7 days in writing',
    verdict: 'Contradicted',
    note: 'Direct conflict with signed terms. Show "Hold off" before payment.',
  },
  {
    promise: 'Never more than 40 students in a batch',
    source: 'Advert copy',
    termMatch: 'Term 2: No batch will have more than 40 students',
    verdict: 'Written',
    note: 'Confirmed in writing. Flagging this would be a false alarm.',
  },
  {
    promise: 'Doubt-clearing sessions every day',
    source: 'Advert copy',
    termMatch: 'Term 5: Held when faculty are available',
    verdict: 'Weaker',
    note: 'Promise diluted by conditional language in the signed document.',
  },
  {
    promise: 'Twenty mock tests included',
    source: 'Advert copy',
    termMatch: 'No matching clause found in terms',
    verdict: 'Missing',
    note: 'Silence in terms under clause 6 ("only written terms apply").',
  },
  {
    promise: 'Free shift to another branch',
    source: 'Counsellor chat message',
    termMatch: 'No matching clause found in terms',
    verdict: 'Missing',
    note: 'Verbal/chat promise omitted from contract. Offer draft asking to add it.',
  },
];

export const TESTABLE_CHECKLIST = [
  {
    id: '01',
    area: 'DU withdrawal boundary replay',
    where: 'Android app → Settings → Engine check',
    steps: [
      'Select 18 December 2026: confirm output reads "50% or 100%" and asks about official department coverage.',
      'Select "I don’t know" on the coverage question: confirm both outcomes remain visible.',
      'Select 22 December 2026: confirm output resolves cleanly to "50%" with no question.',
      'Select 5 January 2027: confirm "0%". Toggle the synthetic 21 Dec cutoff on and verify it switches to "0% or 50%".',
    ],
  },
  {
    id: '02',
    area: 'ONS correction selective repair',
    where: 'Android app → Settings → Engine check',
    steps: [
      'Inspect all 7 passages in the correction fixture.',
      'Confirm exactly 2 proposed changes (supervisor 62%→65%, below→above 64%), 1 updated evidence (majority), 2 kept (overall 62%, quoted edition), 1 question (lone 62%) and 1 untouched (librarians).',
    ],
  },
  {
    id: '03',
    area: 'Suggest-and-confirm linker',
    where: 'Android app → Paste your own paragraph',
    steps: [
      'Paste a short paragraph containing a percentage or date.',
      'When UnfoldIt asks "Is it this figure?", test both Yes (links figure) and No (advances to next candidate).',
      'Force-close the app and reopen it: confirm the pasted test text is completely gone from screen and app files.',
    ],
  },
  {
    id: '04',
    area: 'Offline voice & airplane mode',
    where: 'Android app · Airplane mode enabled',
    steps: [
      'Turn on airplane mode before opening UnfoldIt.',
      'Check that the app opens cleanly, renders the DU PDF page showing 20 December, and speaks the result using the phone’s offline voice.',
      'Confirm zero silent fallback to a network voice.',
    ],
  },
];

export const DEMO_SCRIPT_60S = [
  { time: '00–15s', action: 'Scan the real 16 Nov DU Ph.D. notice. Show "Replaced twice."', line: 'These dates have passed. Nine plain chatbot runs missed this. We loaded this issuer in advance.' },
  { time: '15–25s', action: 'Scan our demo test notice. Show "No later notice found. Watching."', line: 'This one we made for the demo.' },
  { time: '25–40s', action: 'Teammate pins up a new version, photographs it, a person confirms it.', line: 'This is not on any website.' },
  { time: '40–52s', action: 'First phone receives recall alert. Reminder date moves.', line: 'This student did not search or ask.' },
  { time: '52–60s', action: 'Open the old class group link on a phone without the app. Card reads "Replaced."', line: 'The old forward now corrects itself.' },
];

export const PHASE_ROADMAP = [
  { phase: 'Phase 0', title: 'Android shell, encrypted DB, PDF, share & offline voice', status: 'Signed off · 30 Dec 2026' },
  { phase: 'Phase 1', title: 'Core engine: DU 47-date rules, ONS repair, suggest-and-confirm linker', status: 'Signed off · 30 Dec 2026' },
  { phase: 'Phase 2', title: 'Recoverable vault key, real local SQLCipher database & i18n strings', status: 'Next in development' },
  { phase: 'Phase 3–7', title: 'Capture, unread-ink verifier, 3-level explanations, live issuer feeds', status: 'Planned' },
  { phase: 'Phase 8', title: 'Two Year Test: controlled publisher, historical replay & live polling', status: 'Key milestone gate' },
  { phase: 'Phase 9–14', title: 'Backup/restore rehearsal, bound actions, full Chapter 17 evaluation', status: 'Planned' },
];

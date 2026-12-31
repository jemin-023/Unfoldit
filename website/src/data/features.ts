export type Stage = 'Device' | 'Online' | 'Sample';

export interface FeatureItem {
  id: string;
  stage: Stage;
  group: 'reading' | 'watching';
  title: string;
  behavior: string;
  guard: string;
}

const rows: [Stage, FeatureItem['group'], string, string, string][] = [
  ['Device','reading','Guided tour','Open the book on Home for a quick tour in English or Hindi.','Replay the guide whenever you need a refresher.'],
  ['Device','reading','Camera and photos','Scan a paper or select an image from your photo album.','Include the whole page so dates and footnotes stay visible.'],
  ['Device','reading','PDF reader','Pick a PDF or share one to UnfoldIt from another app.','Open the original page to check the extracted text.'],
  ['Device','reading','Paste text','Paste the part of a notice you want to check.','Include any exceptions and the date of issue.'],
  ['Device','reading','Office files','Open a Word document, Excel workbook or PowerPoint presentation.','The original DOCX, XLSX or PPTX stays intact.'],
  ['Device','reading','Compare two papers','Put a bill, checklist or agreement beside a second document.','Check both passages before treating a difference as a contradiction.'],
  ['Device','reading','Offline reading','Find lines on a paper even when your connection drops.','Online AI questions need a connection.'],
  ['Online','reading','Ask in English or Hindi','Type a question about a public sample and inspect the source line behind the answer.','If the paper omits a detail, check with the issuer.'],
  ['Online','reading','Voice questions','Speak a question and listen to the explanation.','Online voice needs a connection. Use only public examples.'],
  ['Online','reading','Bill arithmetic','Check whether the printed total matches the sum of the parts.','The phone checks the calculation. Verify the printed digits too.'],
  ['Online','reading','Text review','Preview what the AI will receive and hide individual lines before approving.','The hosted gateway is for public samples only.'],
  ['Device','watching','Case search','Search saved cases by title, quote or date.','Use Needs attention to narrow down the list.'],
  ['Device','watching','Encrypted storage','Keep saved papers in an encrypted store on your phone without an account.','Server backup is offline. Keep your own originals.'],
  ['Device','watching','Dates and reminders','Review a date from your paper and save a reminder.','Check the date and notification permissions on your phone.'],
  ['Online','watching','Track changes','Pick the public web page a paper comes from and see which lines changed.','The app reads it again when you open it, at most every 6 hours. PDFs and some sites cannot be watched.'],
  ['Device','watching','Plan automation','Review suggested next steps and choose which actions to set up.','Check the dates and conditions before enabling an action.'],
  ['Online','watching','Message drafts','Prepare a question about missing information in a public example.','Check the wording and recipient. You decide whether to send.'],
  ['Sample','reading','Conditional answers','In the DU sample, see both possible percentages for 18 December.','The extension covers only some departments.'],
  ['Sample','reading','Evidence timeline','Trace the three admission notices back to the original wording.','A replaced date stays visible for context.'],
  ['Sample','watching','Refund timeline','Compare the date bands in the DU Plan tab.','This example uses the sample rules and dates.'],
  ['Sample','watching','Simulated updates','Load the next revision and revisit the answer.','These revisions are made up for the demo.'],
  ['Sample','watching','Case history','See the earlier result beside the latest version in History.','Use the version date to identify which result you saw.'],
];

export const FEATURES: FeatureItem[] = rows.map(([stage, group, title, behavior, guard], i) => ({
  id: 'F' + String(i + 1).padStart(2, '0'), stage, group, title, behavior, guard,
}));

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
    availability: 'DU sample · Three linked notices',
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
    availability: 'DU sample · Withdrawal rules',
    summary:
      'A computed answer such as a refund percentage, calculated by deterministic TypeScript rules rather than a model guess.',
    sampleLabel: 'Withdrawal · 18 Dec 2026 (DU-only fixture)',
    sampleOutput:
      '50% (general cutoff: 10 Dec, +8 days) OR 100% (if your department is in the 20 Dec subset). Coverage unknown: draft request prepared.',
    guarantee: 'Assumptions visible. Never averages competing rules.',
  },
];

export const PRIORITY_FIVE = [
  { rank: '01', name: 'Follow the notices', gap: 'Tap each DU notice to see how the sample refund changes as new dates appear.', honesty: 'The last notice leaves the department list open.' },
  { rank: '02', name: 'Check a bill', gap: 'Two items cost ₹50 and ₹70. The bill says ₹140. See how the phone checks the arithmetic.', honesty: 'Use public examples when asking online AI.' },
  { rank: '03', name: 'Ask for evidence', gap: 'Ask when admission closes. Check the source line before using the answer.', honesty: 'The DU extension applies to a subset of departments.' },
  { rank: '04', name: 'Review a draft', gap: 'When a condition is missing, prepare a question for the office.', honesty: 'You review the message and choose whether to share it.' },
  { rank: '05', name: 'Plan around a date', gap: 'Explore the DU timeline to see how the sample outcome changes over time.', honesty: 'These examples use the dates in the bundled case.' },
];

export const LIMITS = [
  'Use public examples only with the online AI service. Review the text before approving it.',
  'The signed notice feed and server backup are offline. Demo updates are simulated.',
  'The app cannot verify that a document is genuine or complete. Check important details with the issuer.',
  'You control outgoing messages, payments, signatures and submissions.',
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

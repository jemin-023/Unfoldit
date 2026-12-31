import { assetUrl } from '../utils/asset';

export interface GuideScreen {
  step: string;
  title: string;
  navPath: string;
  src: string;
  alt: string;
  summary: string;
  actions: string[];
}

export const APP_WALKTHROUGH: GuideScreen[] = [
  {
    step: '01', title: 'Start at your desk', navPath: 'Home → Add new',
    src: assetUrl('screen-home.png'), alt: 'Home with Your Desk, Scan, PDF, Compare and Try demo',
    summary: 'Open UnfoldIt and follow the short guide. Your Desk shows how many cases still need attention.',
    actions: ['Tap the book icon to replay the guide.', 'Use Scan for a photo or PDF for a file.', 'Tap Add new to try a public sample first.'],
  },
  {
    step: '02', title: 'Open the DU sample', navPath: 'Add document → Sample cases',
    src: assetUrl('screen-add.png'), alt: 'Add document with DU withdrawal sample and Hidden date sample',
    summary: 'Tap Open beside DU withdrawal sample. It brings together three notices about the last day of admission.',
    actions: ['You can also paste text or choose a saved photo.', 'Select Compare two papers to review them side by side.', 'Use public samples only for online AI. Review the text and hide sensitive lines before sharing.'],
  },
  {
    step: '03', title: 'Check both outcomes', navPath: 'DU admission withdrawal → Answer',
    src: assetUrl('screen-du.png'), alt: 'Two refund outcomes for 18 December and a question about department coverage',
    summary: 'The sample shows 50% or 100% for a withdrawal on 18 December. Which one applies depends on whether the extension covers your department.',
    actions: ['Read the conditions under each percentage.', 'Choose “I don’t know” if you have no official list.', 'Tap Listen to hear the explanation when voice is available.'],
  },
  {
    step: '04', title: 'Read the original lines', navPath: 'DU admission withdrawal → Evidence',
    src: assetUrl('screen-proof.png'), alt: 'Evidence timeline with the replaced 16 November notice and its successor',
    summary: 'The first notice says 25 November. The next one moves the date to 10 December. A third extends it to 20 December for some departments.',
    actions: ['Find the Replaced label on the earliest notice.', 'Tap Open the page to check the wording.', 'Look for the missing department list before relying on the later date.'],
  },
  {
    step: '05', title: 'See when the answer changes', navPath: 'DU admission withdrawal → Plan',
    src: assetUrl('screen-plan.png'), alt: 'Plan timeline with dated refund bands and an open question',
    summary: 'Plan puts each date beside its possible outcomes. Compare the 18 December result with the band starting on 21 December.',
    actions: ['Review the open question below the timeline.', 'Check any proposed reminder before saving it.', 'Review drafts and recipients yourself before sending.'],
  },
  {
    step: '06', title: 'Follow a revision', navPath: 'DU admission withdrawal → History',
    src: assetUrl('screen-history.png'), alt: 'History showing the first version of the DU case and Load next update',
    summary: 'History keeps the earlier result visible. Load next update plays a simulated change in this demo case.',
    actions: ['Read the result recorded under Version 1.', 'Tap Load next update and compare the Answer and History tabs.', 'Live notice checks and server backup are offline in this build.'],
  },
  {
    step: '07', title: 'Find your case again', navPath: 'Cases → Search',
    src: assetUrl('screen-desk.png'), alt: 'Cases with filters and the DU admission withdrawal sample',
    summary: 'Open Cases and search for DU admission withdrawal. You can return to your evidence and plan from here.',
    actions: ['Tap Examples for sample cases.', 'Search for a title, quote or date.', 'Tap the arrow beside a case to reopen it.'],
  },
];

export const TESTABLE_CHECKLIST = [
  { id: '01', area: 'Install the Android app', where: 'Android 7+ · ARM64', steps: [
    'Already using the earlier pilot? This release has a different signing key. Android cannot install it over the earlier build. Uninstalling erases local cases, so preserve anything you need first.',
    'Download the 49.8 MB APK on a compatible phone. Open it from Downloads and choose Install.',
    'Open UnfoldIt and follow the guide. No account is needed.',
  ] },
  { id: '02', area: 'Try the DU sample', where: 'Home → Add new', steps: [
    'Open the DU withdrawal sample and find the 18 December result.',
    'Check the original wording in Evidence and compare dates in Plan.',
    'Load a simulated update and check History for the earlier result.',
  ] },
  { id: '03', area: 'Check a sample bill', where: 'Home → Paste', steps: [
    'Paste a made-up bill with two items of ₹50 and ₹70 and a printed total of ₹140.',
    'Review the public sample text before approving online AI. Ask about the total in English or Hindi.',
    'Compare the printed total with the ₹120 sum and check the source lines.',
  ] },
  { id: '04', area: 'Return to your work', where: 'Cases → Search', steps: [
    'Find DU admission withdrawal by title and reopen it.',
    'Check which questions still need an answer before acting.',
  ] },
];

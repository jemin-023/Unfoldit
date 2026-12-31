import { assetUrl } from '../utils/asset';
import rows from './tour.json';

export const APP_WALKTHROUGH = rows.map(([chapter, id, navPath, title, summary, note], index) => ({
  chapter, id, navPath, title, summary, note,
  step: String(index + 1).padStart(2, '0'),
  src: assetUrl('tour/' + id + '.png'),
  alt: navPath + ' · ' + title,
}));

export const CHAPTERS = [...new Set(APP_WALKTHROUGH.map(item => item.chapter))];
export const STEP_SECONDS = 10;
export const DU_PDF = assetUrl('tour/DU-UnfoldIt-notice.pdf');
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
  { id: '05', area: 'Optional online AI', where: 'Connected builds → Ask about this paper', steps: [
    'On a public sample, open Ask about this paper if available. The pilot shown in the screenshots only offers local search.',
    'Read the question and the preview. Tap a line to hide names or addresses. Choose No, keep it on this phone to decline.',
    'Only confirm It is public, read it for genuinely public material. The approved text goes through the app server to Sarvam AI.',
    'Try Explain it simply or What must I do? Check Show where against the page. Review any proposed step or draft before saving or sharing.',
  ] },
  { id: '06', area: 'Voice and page images', where: 'Connected builds → Online tools', steps: [
    'Ask with your voice sends speech for transcription. Tap to finish and check the words before sending your question.',
    'Read aloud sends the answer for speech generation. Stop reading ends playback. The DU demo also has separate phone voice controls.',
    'Read it more exactly sends page images, including visible text. The app warns that images may be kept for up to 45 days. Use only a public sample.',
    'If the service is unavailable, return to the local reading and check the original paper.',
  ] },
];

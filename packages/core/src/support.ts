/** What works in which language. Each "no" and "partly" here is held to the real behaviour by a test, so the table cannot promise more than the app does. */
export type WrittenLanguage = 'en' | 'hi' | 'gu';
export type Skill = 'words' | 'scan' | 'typed' | 'ask' | 'explain' | 'listen' | 'status';
export type Support = 'yes' | 'partly' | 'no' | 'draft';
export const LANGUAGE_NAMES: Readonly<Record<WrittenLanguage, string>> = { en: 'English', hi: 'हिन्दी', gu: 'ગુજરાતી' };
export const SUPPORT: Readonly<Record<Skill, Readonly<Record<WrittenLanguage, Support>>>> = {
  words: { en: 'yes', hi: 'yes', gu: 'draft' }, scan: { en: 'yes', hi: 'yes', gu: 'no' },
  /** Gujarati: figures and dates in digits, not the words beside them. */
  typed: { en: 'yes', hi: 'yes', gu: 'partly' },
  /** Gujarati: only words that are written the same in the question and in the paper. */
  ask: { en: 'yes', hi: 'yes', gu: 'partly' },
  explain: { en: 'yes', hi: 'yes', gu: 'no' }, listen: { en: 'yes', hi: 'yes', gu: 'no' }, status: { en: 'yes', hi: 'yes', gu: 'no' },
};

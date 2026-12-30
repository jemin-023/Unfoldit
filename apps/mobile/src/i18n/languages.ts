/** Which languages the app offers. A new one comes only after a person who speaks it has read every sentence, and only for exactly those sentences. */
import type { WrittenLanguage } from '@unfoldit/core';
import { tables } from './index.ts';
import { gu } from './gu.ts';

export interface LanguageReview { language: WrittenLanguage; reviewer: string; on: string; /** `wordsDigest` of the sentences the person read. */ words: string; speech: 'approved' | 'not-offered' }
export interface Offer { language: WrittenLanguage; draft: boolean }

/** Shows whether the words are still the ones that were read. It guards against forgetting, not against forging: whoever can write a review can also write the words. */
export function wordsDigest(words: Readonly<Record<string, string>>): string {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (const c of JSON.stringify(Object.entries(words).sort(([x], [y]) => (x < y ? -1 : 1)))) { const n = c.codePointAt(0)!; a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return [b, a].map((n) => (n >>> 0).toString(16).padStart(8, '0')).join('');
}
export function offeredLanguages(testApp: boolean, reviews: readonly LanguageReview[], words: Readonly<Partial<Record<string, string>>> = gu): Offer[] {
  const whole = Object.keys(tables.en).every((k) => words[k]?.trim());
  const approved = whole && reviews.some((r) => r.language === 'gu' && !!r.reviewer.trim() && /^\d{4}-\d{2}-\d{2}$/.test(r.on) && r.words === wordsDigest(words as Record<string, string>));
  return [{ language: 'en', draft: false }, { language: 'hi', draft: false }, ...(approved ? [{ language: 'gu' as const, draft: false }] : testApp ? [{ language: 'gu' as const, draft: true }] : [])];
}
/** What was chosen before, if it is still offered. Otherwise the phone's own language, but never a draft. */
export function startLanguage(saved: string | null, phone: string, offers: readonly Offer[]): WrittenLanguage {
  return offers.find((o) => o.language === saved)?.language ?? offers.find((o) => !o.draft && phone.startsWith(o.language))?.language ?? 'en';
}
/** Public notes, the meanings of example pages, reasons and speech exist in two languages. */
export const noteLanguage = (language: WrittenLanguage): 'en' | 'hi' => (language === 'hi' ? 'hi' : 'en');

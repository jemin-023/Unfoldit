/** One sentence, in one language, with its values filled in. Numbers use the same digits in both languages. */
import type { WrittenLanguage } from '@unfoldit/core';
import { alertsEn } from './alerts.en.ts';
import { alertsHi } from './alerts.hi.ts';
import { backupEn } from './backup.en.ts';
import { backupHi } from './backup.hi.ts';
import { en } from './en.ts';
import { gu } from './gu.ts';
import { hi } from './hi.ts';
import { paperEn } from './paper.en.ts';
import { paperHi } from './paper.hi.ts';
import { planEn } from './plan.en.ts';
import { planHi } from './plan.hi.ts';
import { readEn } from './read.en.ts';
import { readHi } from './read.hi.ts';
import { en6, hi6, type Key6 } from './phase6.ts';
import { en12, hi12, type Key12 } from './phase12.ts';
import { enSimple, hiSimple, type KeySimple } from './simple.ts';
import { watchEn } from './watch.en.ts';
import { watchHi } from './watch.hi.ts';
export type Key = keyof typeof en | keyof typeof readEn | keyof typeof paperEn | keyof typeof watchEn | keyof typeof alertsEn | keyof typeof planEn | keyof typeof backupEn | Key6 | Key12 | KeySimple;
/** Gujarati is a draft. Whether a language is offered is decided in languages.ts. */
export type Language = WrittenLanguage;
export type Values = Readonly<Record<string, string | number>>;
const english: Record<Key, string> = { ...en, ...readEn, ...paperEn, ...watchEn, ...alertsEn, ...planEn, ...backupEn, ...en6, ...en12, ...enSimple };
export const tables: Record<Language, Record<Key, string>> = { en: english, gu: { ...english, ...gu }, hi: { ...hi, ...readHi, ...paperHi, ...watchHi, ...alertsHi, ...planHi, ...backupHi, ...hi6, ...hi12, ...hiSimple } };

export function translate(language: Language, key: Key, values: Values = {}): string {
  return tables[language][key].replace(/\{(\w+)\}/g, (_, name: string) => {
    if (!Object.hasOwn(values, name)) throw new Error(`${key} needs ${name}`); // a missing value must never look like an empty one
    return String(values[name]);
  });
}

const MONTHS: Record<Language, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
  gu: ['જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન', 'જુલાઈ', 'ઑગસ્ટ', 'સપ્ટેમ્બર', 'ઑક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'],
};
/** "18 December 2026". Anything that is not a full date is shown as it is. */
export function sayDate(language: Language, iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${Number(m[3])} ${MONTHS[language][Number(m[2]) - 1]} ${m[1]}` : iso;
}
export const orList = (language: Language, items: readonly string[]): string => items.join(` ${translate(language, 'common.or')} `);
export const sayPercents = (language: Language, percents: readonly string[]): string => orList(language, percents.map((p) => `${p}%`));

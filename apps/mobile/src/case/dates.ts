/** The words of the date line. The drawn line, the table and the screen reader all use the same ones. */
import type { DateRow } from '@unfoldit/core';
import type { Key, Values } from '../i18n/index.ts';

export interface SaidRow { when: string; what: string; how: string; doubt: string | null; label: string }
export interface Sayer { t: (key: Key, values?: Values) => string; date: (iso: string) => string; step: (s: NonNullable<DateRow['step']>) => string }

export function sayRows(rows: readonly DateRow[], { t, date, step }: Sayer): SaidRow[] {
  return rows.map((r) => {
    const when = date(r.date), words = r.step ? step(r.step) : '';
    const what = r.kind === 'today' ? t('dates.today') : r.kind === 'paper' ? (r.words ? t('dates.named', { words: r.words }) : t('dates.paper')) : t(`dates.${r.kind}`, { words });
    const how = r.days === 0 ? t('dates.today') : r.days === 1 ? t('dates.tomorrow') : r.days === -1 ? t('dates.yesterday') : r.days > 0 ? t('dates.in', { days: r.days }) : t('dates.ago', { days: -r.days });
    const doubt = r.doubt ? t('dates.doubt') : null;
    return { when, what, how, doubt, label: [when, what, how, doubt].filter(Boolean).join('. ') };
  });
}

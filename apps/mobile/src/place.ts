/** Says where something stands in a file. */
import type { placeIn } from './case/files.ts';
import type { Key, Values } from './i18n/index.ts';

export function sayPlace(t: (k: Key, v?: Values) => string, p: NonNullable<ReturnType<typeof placeIn>>): string {
  if (p.sheet !== undefined) return p.cell ? t(p.formula ? 'place.formula' : 'place.cell', { sheet: p.sheet, cell: p.cell }) : p.sheet;
  if (p.slide !== undefined) return t('place.slide', { slide: p.slide, shape: p.shape ?? '' });
  return t(`place.${p.where ?? 'body'}`, { number: p.number ?? 0, row: p.row ?? 0 });
}
/** What was not read, for a person. "rest" carries how much was left out and where it begins. */
export function sayUnread(t: (k: Key, v?: Values) => string, code: string): string {
  const rest = /^rest:(\d+):([^]*)$/.exec(code);
  return rest ? t('unread.rest', { count: Number(rest[1]).toLocaleString('en-IN'), words: rest[2]! }) : t(`unread.${code}` as Key);
}

/** The changes that could not be written into a file, for a person to make by hand: where, what, and why not. */
import type { SavedDocument } from '@unfoldit/store';
import { translate, type Key, type Language, type Values } from '../i18n/index.ts';
import { sayPlace } from '../place.ts';
import { placeIn, type FileChange } from './files.ts';
import { textOf } from './text.ts';

export function listOfChanges(name: string, first: SavedDocument, list: readonly FileChange[], language: Language): string {
  const t = (k: Key, v?: Values) => translate(language, k, v), text = textOf([first]);
  const said = (c: FileChange) => (!c.old ? t('copy.insert', { to: c.text, after: text.slice(Math.max(0, c.start - 30), c.start).trim() }) : !c.text ? t('copy.remove', { from: c.old }) : t('copy.change', { from: c.old, to: c.text }));
  return `${t('copy.listName')}: ${name}\n\n${list.map((c, i) => { const p = placeIn(first, c.start), near = text.slice(Math.max(0, c.start - 40), c.end + 40).replace(/\s+/g, ' ').trim(); return `${i + 1}. ${p ? `${sayPlace(t, p)}\n   ` : ''}${said(c)}\n   … ${near} …${c.reason ? `\n   ${t(`left.${c.reason}`)}` : ''}`; }).join('\n\n')}\n`;
}

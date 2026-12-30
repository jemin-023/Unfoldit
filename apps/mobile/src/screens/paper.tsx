/** Adding one paper, pasted or from a file, with a look at what was read before it is saved. Used for cases, for the user's own sources and for comparisons. */
import type { SavedDocument } from '@unfoldit/store';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { titleFrom } from '../case/build';
import { paperProblem, type Paper } from '../case/compare';
import type { FileProblem } from '../case/files';
import { chooseFile, dropFile, takeFile, waitingFile, type Purpose, type Taken } from '../office';
import { sayUnread } from '../place';
import { useApp, useWork } from '../session';
import { Body, Button, Card, Field, Notice, Page, Quote, Status, Strong, Tap } from '../ui';
import { BackButton } from './page';

export const Unread = ({ codes }: { codes: readonly string[] }) => { const { t } = useApp(); return codes.length ? <Card id="unread" tone="attention" title={t('file.unread')}>{codes.map((c) => <Status key={c} sign="▨" words={sayUnread(t, c)} />)}</Card> : null; };
export function FileCard({ d, name }: { d: SavedDocument; name: string | undefined }) {
  const { t } = useApp();
  return name === undefined ? null : <><Card id="file-card"><Strong>{t('file.card', { name })}</Strong><Body>{t('file.kept')}</Body></Card><Unread codes={d.unread ?? []} /></>;
}

export function AddPaper({ title, eyebrow, intro, purpose, paste, naming, extra, saveLabel, canSave = true, save, back, message }: {
  title: string; eyebrow?: string; intro?: ReactNode; purpose: Purpose; paste: boolean; naming?: string; extra?: ReactNode; saveLabel: string; canSave?: boolean;
  /** The text as it was read, and the file it came from. */
  save: (p: Paper) => Promise<void>; back: () => void; message?: string | null;
}) {
  const { t } = useApp(), { busy, message: failed, work } = useWork();
  const [taken, setTaken] = useState<Taken | null>(null), [text, setText] = useState<string | null>(null), [name, setName] = useState(''), [problem, setProblem] = useState<FileProblem | null>(null);
  const take = async () => { const r = await takeFile(); if (!r.ok) { setTaken(null); return setProblem(r.problem); } setProblem(null); setText(null); setTaken(r.value); setName(r.value.read.name.replace(/\.[^.]*$/, '')); };
  const here = useRef(true);
  // The app may lock behind Android's window. Then this screen is gone, and the chosen file waits for the one that comes after the unlock.
  const choose = () => work(async () => { if ((await chooseFile(purpose)) && here.current) await take(); });
  useEffect(() => { here.current = true; if (waitingFile()) work(take); return () => { here.current = false; }; }, []);
  const p: Paper | null = taken ? { title: naming ? name.trim() || taken.read.name : taken.read.name, text: taken.read.text, from: taken.from } : text?.trim() ? { title: naming ? name.trim() || titleFrom(text) : titleFrom(text), text } : null, wrong = p && paperProblem(p);
  return (
    <Page title={title} {...(eyebrow ? { eyebrow } : {})}>
      {busy && <Body id="working">{t('common.working')}</Body>}
      {(failed || message) && <Notice>{message ?? t(failed!)}</Notice>}
      {problem && <Notice id="file-problem">{t(`problem.${problem}`)}</Notice>}
      {intro}
      {!taken && text === null && <Tap id="choose-file" label={`${t('file.choose')}. ${t('file.intro')}`} onPress={() => { if (!busy) choose(); }}><Strong>{t('file.choose')}</Strong><Body>{t('file.intro')}</Body></Tap>}
      {!taken && text === null && paste && <Tap id="paste-text" label={`${t('compare.paste')}. ${t('compare.pasteText')}`} onPress={() => { setProblem(null); setText(''); }}><Strong>{t('compare.paste')}</Strong><Body>{t('compare.pasteText')}</Body></Tap>}
      {text !== null && <><Field id="paper-text" area label={t('add.textLabel')} value={text} onChangeText={setText} /><Body>{t('add.textCount', { count: [...text].length.toLocaleString('en-IN') })}</Body><Notice id="not-kept">{t('add.notKept')}</Notice></>}
      {taken && (
        <>
          <Card id="file-read" title={taken.read.name}>
            <Status sign="✓" words={`${t('file.read')} · ${t(`file.${taken.read.format}`)} · ${t('file.count', { count: taken.read.text.length.toLocaleString('en-IN') })}`} />
            <Strong>{t('file.start')}</Strong><Quote id="file-start">{taken.read.text.slice(0, 700)}{taken.read.text.length > 700 ? '…' : ''}</Quote>
          </Card>
          <Unread codes={taken.read.unread} />
          <Button id="file-other" quiet label={t('file.other')} disabled={busy} onPress={choose} />
        </>
      )}
      {(wrong === 'too-long' || wrong === 'unsupported') && <Notice id="text-problem">{t(wrong === 'too-long' ? 'add.tooLong' : 'add.unsupported')}</Notice>}
      {p && naming && <Field id="paper-name" label={naming} value={name} onChangeText={setName} placeholder={titleFrom(p.text)} maxLength={120} />}
      {p && extra}
      {p && <Button id="paper-save" label={busy ? t('common.working') : saveLabel} disabled={busy || !!wrong || !canSave} onPress={() => work(() => save(p))} />}
      <BackButton back={() => { dropFile(); back(); }} label={t('common.cancel')} />
    </Page>
  );
}

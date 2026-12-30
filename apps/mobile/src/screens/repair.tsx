/** Changing the user's own text: one proposal at a time, and only what the user accepts. */
import { noteLanguage } from '../i18n/languages';
import type { DraftEffect, DraftView } from '@unfoldit/core';
import type { OpenCase } from '@unfoldit/store';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { textOf, type Edited } from '../case/build';
import type { Copy } from '../case/files';
import { dropExport, finishExport, prepareCopy, saveCopy, waitingExport, type ExportKind, type ExportResult } from '../export';
import type { Key } from '../i18n';
import { useApp } from '../session';
import { colour } from '../theme';
import { Body, Button, Card, Field, Notice, Page, Quote, Row, Status, Strong } from '../ui';
import { BackButton } from './page';

const near = (text: string, r: { start: number; end: number }) => ({ before: `${r.start > 60 ? '…' : ''}${text.slice(Math.max(0, r.start - 60), r.start)}`.replace(/\s+/g, ' '), after: `${text.slice(r.end, r.end + 60)}${r.end + 60 < text.length ? '…' : ''}`.replace(/\s+/g, ' ') });
export function Passage({ text, row }: { text: string; row: { start: number; end: number; words: string } }) { const n = near(text, row); return <Text style={s.passage}>{n.before}<Text style={s.words}>{row.words}</Text>{n.after}</Text>; }

export interface Acts { accept: (e: DraftEffect, chosen?: boolean) => void; decline: (e: DraftEffect) => void; undo: (seq: number, chosen?: boolean) => void }
const COUNTED = ['change', 'refresh', 'keep', 'ask', 'untouched', 'unsupported'] as const;

/** What the updates mean for this text. `live` is false in an old version, which can only be read. */
export function Proposals({ c, view, text, live, busy, acts, reason }: { c: OpenCase; view: DraftView; text: string; live: boolean; busy: boolean; acts: Acts; reason: (words: string) => ReactNode }) {
  const { t, date, language } = useApp(), [choosing, setChoosing] = useState<string | null>(null);
  if (!view.effects.length) return null;
  const row = (id: string) => view.rows.find((r) => r.useId === id), usable = live && !!view.updates;
  return (
    <>
      <Card id="effects" title={t('draft.effects')}>
        {view.updates?.map((u) => (
          <View key={u.key} style={s.update}>
            {u.simulated && <Status sign="!" words={t('demo.madeUp')} />}
            <Strong id="update-how">{t(`review.${u.how}` as Key)}</Strong>
            <Body>{`${date(u.published)} · ${u.note[noteLanguage(language)]}`}</Body>
          </View>
        )) ?? <Body>{t('draft.effectsText')}</Body>}
        <Strong id="effect-counts">{COUNTED.map((a) => [a, view.effects.filter((e) => e.action === a).length] as const).filter(([a, n]) => n || a !== 'unsupported').map(([a, n]) => t(`count.${a}`, { count: n })).join(' · ')}</Strong>
      </Card>
      {view.clashes?.map((pair, i) => { const [a, b] = pair.map(row); return a && b ? <Card key={i} id="clash" tone="attention" title={t('review.clash')}><Body>{t('review.clashText', { a: a.words, b: b.words })}</Body><Passage text={text} row={a} /><Passage text={text} row={b} /></Card> : null; })}
      {view.effects.map((e, i) => {
        const r = row(e.useId), done = c.edits.some((x) => x.useId === e.useId && !x.undone) && live, three = e.original !== undefined;
        return (
          <Card key={`${e.useId}-${i}`} id={`effect-${i}`} tone={e.action === 'change' || e.action === 'ask' || e.action === 'unsupported' ? 'attention' : 'card'}>
            {r && <Passage text={text} row={r} />}
            <Status id={`effect-${i}-state`} sign={done && e.action === 'keep' ? '✓' : e.action === 'change' ? '✎' : e.action === 'ask' ? '?' : e.action === 'unsupported' ? '!' : '○'} words={t(done && e.action === 'keep' ? 'review.accepted' : `effect.${e.action}`)} />
            {e.from !== null && e.to !== null && <Strong>{t('draft.becomes', { from: e.from, to: e.to })}</Strong>}
            {reason(e.reason)}{e.history && reason(e.history)}
            {usable && e.offer && !(three && choosing === e.useId) && (
              <Row>
                <Button id={`effect-${i}-accept`} label={t('review.accept')} disabled={busy} onPress={() => (three ? setChoosing(e.useId) : acts.accept(e))} />
                <Button id={`effect-${i}-decline`} quiet label={t('review.decline')} disabled={busy} onPress={() => acts.decline(e)} />
              </Row>
            )}
            {usable && three && choosing === e.useId && r && <ThreeWay original={e.original!} yours={r.words} proposed={`${e.from} → ${e.to}`} busy={busy} mine={() => { setChoosing(null); acts.decline(e); }} theirs={() => { setChoosing(null); acts.accept(e, true); }} />}
          </Card>
        );
      })}
    </>
  );
}
export function ThreeWay({ original, yours, proposed, busy, mine, theirs }: { original: string; yours: string; proposed: string; busy: boolean; mine: () => void; theirs: () => void }) {
  const { t } = useApp();
  return (
    <View testID="three-way" style={s.three}>
      <Body>{t('three.text')}</Body>
      <Strong>{t('three.original')}</Strong><Quote id="three-original">{original}</Quote>
      <Strong>{t('three.yours')}</Strong><Quote id="three-yours">{yours}</Quote>
      <Strong>{t('three.proposed')}</Strong><Quote id="three-proposed">{proposed}</Quote>
      <Row><Button id="three-mine" quiet label={t('three.keep')} disabled={busy} onPress={mine} /><Button id="three-theirs" label={t('three.use')} disabled={busy} onPress={theirs} /></Row>
    </View>
  );
}

/** Accepted changes, each of which can be taken back by itself. */
export function Accepted({ c, busy, undo, three }: { c: OpenCase; busy: boolean; undo: Acts['undo']; three: { seq: number; e: Extract<Edited, { ok: false }> } | null }) {
  const { t } = useApp(), list = c.edits.filter((e) => !e.undone);
  if (!list.length) return null;
  return (
    <Card id="accepted" title={t('review.acceptedTitle')}>
      {list.map((e, i) => (
        <View key={e.seq} style={s.update}>
          <Strong>{t('review.changed', { from: e.oldText, to: e.newText })}</Strong>
          {three?.seq === e.seq ? <ThreeWay original={three.e.original ?? ''} yours={three.e.yours ?? ''} proposed={three.e.proposed ?? ''} busy={busy} mine={() => undo(-1)} theirs={() => undo(e.seq, true)} />
            : <Button id={`undo-${i}`} quiet label={t('review.undo')} disabled={busy || !e.useId} onPress={() => undo(e.seq)} />}
        </View>
      ))}
      <Body>{t('review.undoText')}</Body>
    </Card>
  );
}

export function EditText({ c, busy, message, save, back }: { c: OpenCase; busy: boolean; message: Key | null; save: (text: string) => void; back: () => void }) {
  const { t } = useApp(), first = textOf(c.documents), [text, setText] = useState(first);
  return (
    <Page title={t('edit.title')}>
      {message && <Notice>{t(message)}</Notice>}
      <Body>{t('edit.text')}</Body>
      <Field id="edit-text" area label={t('add.textLabel')} value={text} onChangeText={setText} />
      <Body>{t('add.textCount', { count: [...text].length.toLocaleString('en-IN') })}</Body>
      <Button id="edit-save" label={t(busy ? 'common.working' : 'edit.save')} disabled={busy || text === first} onPress={() => save(text)} />
      <BackButton back={back} label={t('edit.leave')} />
    </Page>
  );
}

export function ExportCard({ c, busy, work }: { c: OpenCase; busy: boolean; work: (f: () => Promise<void>) => void }) {
  const { t, language } = useApp(), [asked, setAsked] = useState<ExportKind | null>(null), [plan, setPlan] = useState<Copy | null>(null), file = c.files.find((f) => f.id === c.documents[0]?.fileId), [result, setResult] = useState<ExportResult | null>(null), waits = waitingExport() === c.id;
  const run = (f: () => Promise<ExportResult>) => work(async () => { setAsked(null); setResult(null); setResult(await f()); });
  const look = () => work(async () => { setResult(null); setPlan((await prepareCopy(c))?.copy ?? null); }), nothing = plan && !plan.done.length && !plan.left.length;
  const change = (x: Copy['done'][number]) => (x.old && x.text ? t('copy.change', { from: x.old, to: x.text }) : x.old ? t('copy.remove', { from: x.old }) : `+ “${x.text}”`);
  return (
    <Card id="export" title={t(file ? 'copy.title' : 'export.title')}>
      {result && <Notice id="export-result">{t(`export.${result}`)}</Notice>}
      {waits ? (
        <><Body>{t('export.waits')}</Body><Row><Button id="export-finish" label={t('export.finish')} disabled={busy} onPress={() => run(finishExport)} /><Button id="export-drop" quiet label={t('common.cancel')} disabled={busy} onPress={() => run(async () => { await dropExport(); return 'cancelled'; })} /></Row></>
      ) : asked ? (
        <><Strong id="export-warning">{t('export.warning')}</Strong><Row><Button id="export-choose" label={t('export.choose')} disabled={busy} onPress={() => run(() => saveCopy(c, asked, language))} /><Button id="export-no" quiet label={t('common.cancel')} onPress={() => setAsked(null)} /></Row></>
      ) : file ? (
        <>
          {file.format !== 'docx' && <Body>{t('copy.noWriter')}</Body>}
          {!plan && <Button id="copy-look" quiet label={t('copy.look')} disabled={busy} onPress={look} />}
          {nothing && <Body id="copy-none">{t('copy.none')}</Body>}
          {plan && plan.done.length > 0 && <><Strong id="copy-word">{t('copy.word', { count: plan.done.length })}</Strong>{plan.done.map((x, i) => <Body key={i}>{change(x)}</Body>)}<Button id="copy-file" label={t('copy.saveFile')} disabled={busy} onPress={() => { setResult(null); setAsked('file'); }} /></>}
          {plan && plan.left.length > 0 && <>{file.format === 'docx' && <Strong id="copy-left">{t('copy.left', { count: plan.left.length })}</Strong>}{plan.left.map((x, i) => <Body key={i}>{`${change(x)} ${t(`left.${x.reason!}`)}`}</Body>)}<Button id="copy-list" quiet label={t('copy.saveList')} disabled={busy} onPress={() => { setResult(null); setAsked('list'); }} /></>}
        </>
      ) : <Button id="export-start" quiet label={t('export.start')} disabled={busy} onPress={() => { setResult(null); setAsked('text'); }} />}
    </Card>
  );
}

const s = StyleSheet.create({
  passage: { fontSize: 16, lineHeight: 26, color: colour.soft },
  words: { fontWeight: '700', color: colour.text, backgroundColor: colour.attention },
  update: { gap: 6 },
  three: { backgroundColor: colour.page, borderRadius: 12, padding: 12, gap: 8 },
});

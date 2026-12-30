/** Two papers side by side: each point with both passages and one label. The words decide, and what is unsure is asked. */
import type { CompareRow, CompareView, InvoiceField, PassageRef } from '@unfoldit/core';
import type { OpenCase, Pair, RevisionRow, SavedDocument } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { newCompareCase, setPaper, sideOf } from '../case/compare';
import { placeIn } from '../case/files';
import type { Key } from '../i18n';
import { waitingFile } from '../office';
import { sayPlace } from '../place';
import { localDay, newId, session, useApp, useWork } from '../session';
import { Big, Body, Button, Card, Choices, Notice, Page, Quote, Row, Status, Strong, type Tone } from '../ui';
import { BackButton } from './page';
import { AddPaper, FileCard } from './add-paper';

const today = () => localDay(Date.now());
/** What the two papers are, then the first one. The second is added from the saved case. */
export function NewCompare({ back, open }: { back: () => void; open: (id: string) => void }) {
  const { t } = useApp(), waiting = waitingFile(), [pair, setPair] = useState<Pair | null>(waiting?.for === 'pair' ? waiting.pair : null), [step, setStep] = useState(waiting?.for === 'pair');
  useEffect(() => { const press = BackHandler.addEventListener('hardwareBackPress', () => { if (step) setStep(false); else back(); return true; }); return () => press.remove(); }, [step]);
  if (step && pair) return (
    <AddPaper eyebrow={t(`compare.${pair}`)} title={t(`compare.${pair}.a`)} purpose={{ for: 'pair', pair }} paste saveLabel={t('compare.saveFirst')} back={() => setStep(false)}
      save={async (p) => { const id = newId(); await session.run((v) => v.createCase(newCompareCase(id, pair, `${t(`compare.${pair}`)}: ${p.title}`, p, today()))); open(id); }} />
  );
  return (
    <Page eyebrow={t('add.eyebrow')} title={t('compare.title')}>
      <Strong>{t('compare.what')}</Strong>
      <Choices id="pair" chosen={pair} onChoose={setPair} items={(['promise', 'invoice', 'checklist'] as const).map((key) => ({ key, label: t(`compare.${key}`) }))} />
      {pair && <Body>{t(`compare.${pair}Text`)}</Body>}
      <Button id="pair-next" label={t('common.continue')} disabled={!pair} onPress={() => setStep(true)} />
      <BackButton back={back} label={t('common.cancel')} />
    </Page>
  );
}

const SIGN: Record<CompareRow['label'], string> = { agrees: '✓', supplied: '✓', differs: '≠', 'not-mentioned': '○', missing: '○', exception: '!', 'not-allowed': '✕', check: '?' };
const TONE = (l: CompareRow['label']): Tone => (l === 'agrees' || l === 'supplied' ? 'good' : l === 'not-mentioned' ? 'card' : 'attention');
const settled = (r: CompareRow) => r.label === 'agrees' || r.label === 'supplied';

function Passage({ d, p, id }: { d: SavedDocument | undefined; p: PassageRef; id?: string }) {
  const { t } = useApp(), at = placeIn(d, p.start);
  return <View><Quote {...(id ? { id } : {})}>{p.words}</Quote>{at && <Body>{sayPlace(t, at)}</Body>}</View>;
}
function Bill({ view }: { view: CompareView }) {
  const { t } = useApp(), v = view.invoice!, sign = { INR: '₹', GBP: '£', EUR: '€', USD: '$', JPY: '¥', AUD: 'A$', CAD: 'C$' }[v.currency ?? ''] ?? '';
  const two = (x: string) => { const [, minus, whole, part = ''] = /^(-?)(\d+)(?:\.(\d+))?$/.exec(x)!; return `${minus}${sign}${whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${part.padEnd(2, '0')}`; }, of = (f: InvoiceField) => two(v.lines.find((l) => l.field === f)?.value ?? '0');
  return (
    <Card id="bill" tone={v.state === 'fits' ? 'good' : 'attention'} eyebrow={t('bill.title')}>
      <Big id="bill-result">{v.state === 'fits' ? t('bill.fits') : v.state === 'difference' ? t('bill.difference', { amount: two(v.difference!.replace('-', '')) }) : t('bill.none')}</Big>
      {v.state === 'difference' && <Strong>{t(v.difference!.startsWith('-') ? 'bill.less' : 'bill.more', { amount: two(v.difference!.replace('-', '')) })}</Strong>}
      {v.problem && <Strong id="bill-problem">{v.problem.kind === 'currency' ? t('bill.currency') : t(`bill.${v.problem.kind}`, { field: t(`bill.${v.problem.field}`) })}</Strong>}
      {v.expected !== null && <Body id="bill-sum">{t('bill.sum', { total: of('total'), paid: of('paid'), rounding: of('rounding'), expected: two(v.expected), due: of('due') })}</Body>}
      {v.expected !== null && v.absent.map((a) => <Body key={a}>{t(a === 'paid' ? 'bill.absentPaid' : 'bill.absentRounding')}</Body>)}
      {v.lines.map((l, i) => <View key={i}><Strong>{t(`bill.${l.field}`)}</Strong><Quote>{l.words}</Quote></View>)}
      <Body>{t('bill.note')}</Body>
    </Card>
  );
}
function Result({ view, documents, pair, unread }: { view: CompareView; documents: readonly SavedDocument[]; pair: Pair; unread: boolean }) {
  const { t } = useApp(), a = sideOf(documents, 'a'), b = sideOf(documents, 'b'), both = documents.length > 1;
  const why = (r: CompareRow) => t(`why.${r.reason}`, { from: r.reason === 'form' ? t(`form.${r.from}` as Key) : r.from ?? '', to: r.to ?? '' });
  return (
    <>
      {view.invoice && <Bill view={view} />}
      {both && (view.rows.length ? <Card id="counts"><Strong id="headline">{t('compare.counts', { agree: view.rows.filter(settled).length, open: view.rows.filter((r) => !settled(r)).length })}</Strong><Body>{t(pair === 'checklist' ? 'compare.listNote' : 'compare.note')}</Body>{unread && <Status id="partly" sign="▨" words={t('compare.partly')} />}</Card> : <Notice id="nothing-compared">{t('compare.empty')}</Notice>)}
      {view.rows.map((r, i) => (
        <Card key={i} id={`point-${i}`} tone={TONE(r.label)}>
          <Status id={`point-${i}-label`} sign={SIGN[r.label]} words={t(`label.${r.label}`)} />
          <Strong>{t(`compare.${pair}.a`)}</Strong><Passage d={a} p={r.a} id={`point-${i}-a`} />
          <Strong>{t(`compare.${pair}.b`)}</Strong>{r.b ? <Passage d={b} p={r.b} id={`point-${i}-b`} /> : <Body id={`point-${i}-b`}>{t('compare.notFound')}</Body>}
          {r.exception && <Strong id={`point-${i}-exception`}>{t('compare.exception', { words: r.exception })}</Strong>}
          <Body id={`point-${i}-why`}>{why(r)}</Body>
          {r.also && <><Strong>{t('compare.also')}</Strong><Passage d={b} p={r.also} /></>}
        </Card>
      ))}
      {both && view.onlyB.length > 0 && <Card id="only-b" title={t('compare.onlyB')}>{view.onlyB.map((p, i) => <Passage key={i} d={b} p={p} />)}</Card>}
      {both && view.skipped.length > 0 && <Card title={t('compare.skipped')}>{view.skipped.map((p, i) => <Body key={i}>{p.words}</Body>)}</Card>}
    </>
  );
}

export function CompareScreen({ c, title, reload, back }: { c: OpenCase; title: string; reload: () => Promise<void>; back: () => void }) {
  const { t, date } = useApp(), { busy, message, say, work } = useWork(), pair = c.pair!, waiting = waitingFile();
  const [side, setSide] = useState<'a' | 'b' | null>(waiting?.for === 'paper' && waiting.caseId === c.id ? waiting.side : null), [tab, setTab] = useState<'answer' | 'history'>('answer'), [old, setOld] = useState<{ row: RevisionRow; documents: SavedDocument[] } | null>(null), [rows, setRows] = useState<RevisionRow[]>([]), [sure, setSure] = useState(false);
  useEffect(() => { const press = BackHandler.addEventListener('hardwareBackPress', () => { if (side) { setSide(null); return true; } if (old) { setOld(null); return true; } return false; }); return () => press.remove(); }, [side, old]);
  useEffect(() => { if (tab === 'history') work(async () => setRows(await session.run((v) => v.history(c.id)))); }, [tab, c]);
  if (side) return (
    <AddPaper eyebrow={title} title={t(`compare.${pair}.${side}`)} purpose={{ for: 'paper', caseId: c.id, side }} paste saveLabel={t('compare.saveSecond')} back={() => setSide(null)} {...(sideOf(c.documents, side) ? { intro: <Body>{t('compare.replaceText')}</Body> } : {})}
      save={async (p) => { const change = setPaper(c, side, p, today()); if (!change) return; const r = await session.run((v) => v.saveRevision(c.id, c.revision, change)); await reload(); setSide(null); if (!r.ok) say('common.conflict'); }} />
  );
  const view = (old?.row.evaluation ?? c.evaluation).result as CompareView, documents = old?.documents ?? c.documents, second = sideOf(documents, 'b');
  return (
    <Page key={`${tab}-${old?.row.revision ?? 'now'}`} title={title}>
      <Row><BackButton back={back} />{old && <Button id="latest" label={t('case.latest')} onPress={() => setOld(null)} />}</Row>
      {old && <Notice id="old-version">{t('case.old', { number: old.row.revision })}</Notice>}
      {message && <Notice>{t(message)}</Notice>}
      <Choices id="view" role="tab" chosen={tab} onChoose={(k) => { setTab(k); if (k === 'history') setOld(null); }} items={(['answer', 'history'] as const).map((key) => ({ key, label: t(`case.${key}`) }))} />
      {tab === 'answer' && (
        <>
          {!second && !old && <Card id="need-second" tone={pair === 'invoice' ? 'card' : 'attention'}><Strong>{t(pair === 'invoice' ? 'compare.optional' : 'compare.needSecond')}</Strong><Button id="add-second" quiet={pair === 'invoice'} label={t('compare.addSecond', { what: t(`compare.${pair}.b`) })} disabled={busy} onPress={() => setSide('b')} /></Card>}
          <Result view={view} documents={documents} pair={pair} unread={documents.some((d) => d.unread?.length)} />
          <Strong>{t('compare.papers')}</Strong>
          {documents.map((d, i) => <View key={d.id} style={{ gap: 8 }}><Card title={t(`compare.${pair}.${i ? 'b' : 'a'}`)}><Body>{d.title}</Body>{!old && <Button id={`replace-${i ? 'b' : 'a'}`} quiet label={t('compare.replace', { what: t(`compare.${pair}.${i ? 'b' : 'a'}`) })} disabled={busy} onPress={() => setSide(i ? 'b' : 'a')} />}</Card><FileCard d={d} name={c.files.find((f) => f.id === d.fileId)?.name} /></View>)}
          <Body>{date(view.asOf)}</Body>
          {!old && (sure ? <Card tone="errorCard"><Strong>{t('case.deleteAsk')}</Strong><Row><Button id="delete-yes" danger label={t('case.deleteYes')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.deleteCase(c.id)); back(); })} /><Button id="delete-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} /></Row></Card> : <Button id="delete" quiet label={t('case.delete')} onPress={() => setSure(true)} />)}
        </>
      )}
      {tab === 'history' && rows.map((r) => { const v = r.evaluation.result as CompareView; return (
        <Card key={r.revision} id={`version-${r.revision}`} eyebrow={`${t('history.version', { number: r.revision })} · ${date(localDay(r.createdAt))}`}>
          <Strong>{t(r.note.kind === 'created' ? 'history.created' : 'history.compared')}</Strong>
          <Body>{v.rows.length ? t('history.compareResult', { agree: v.rows.filter(settled).length, open: v.rows.filter((x) => !settled(x)).length }) : v.invoice ? t(v.invoice.state === 'fits' ? 'bill.fits' : v.invoice.state === 'difference' ? 'bill.difference' : 'bill.none', { amount: v.invoice.difference?.replace('-', '') ?? '' }) : t('compare.waiting')}</Body>
          {r.revision !== c.revision && <Button id={`version-${r.revision}-open`} quiet label={t('history.open')} onPress={() => work(async () => { const documents = await session.run((v) => v.documentsAt(c.id, r.revision)); setOld({ row: r, documents }); setTab('answer'); })} />}
        </Card>
      ); })}
    </Page>
  );
}

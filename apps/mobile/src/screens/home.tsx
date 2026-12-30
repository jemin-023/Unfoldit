import type { Handoff } from '@unfoldit/core';
import type { AlertGroup, CaseRow, Staged } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import type { Route } from '../App';
import { localDay, lowSpace, newId, session, useApp, useWork } from '../session';
import { Body, Button, Card, Notice, Page, Row, Status, Strong, Tap } from '../ui';
import { backup } from '../backup';
import capture, { type Refused, type Waiting } from '../../modules/vault/src/capture';
import { isPaper, sweep } from '../capture';
import { handoffNews, nextStep, type NextStep } from '../case/plan';
import { isReplay } from '../case/text';
import { today, useStepWords } from './plan';
import { useMoment } from './backup';
import { DidYouSend } from './replies';
import { updates, useNews } from '../updates';
import { Alerts } from './alerts';
import { addDemo } from './intake';

export const useTitle = () => { const { t } = useApp(); return (c: Pick<CaseRow, 'kind' | 'title' | 'scenarioId'>) => (c.kind === 'text' && c.scenarioId && !isReplay(c) ? t('demo.survey') : c.kind === 'du' ? t('home.example.du') : c.kind === 'ons' ? t('home.example.ons') : c.title); };

export function CaseCard({ c, go, eyebrow }: { c: CaseRow; go: (r: Route) => void; eyebrow?: string }) {
  const { t, date } = useApp(), title = useTitle()(c);
  const state = t(c.attention ? 'cases.state.attention' : 'cases.state.done'), tag = t(c.scenarioId ? 'demo.tag' : c.form === 'document' ? 'cases.paperTag' : c.kind === 'compare' ? 'cases.compareTag' : c.kind === 'text' ? 'cases.mineTag' : 'cases.example'), changed = t('cases.changed', { date: date(localDay(c.updatedAt)) });
  return (
    <Tap id={`case-${c.scenarioId ? 'demo-' : c.form === 'document' ? 'paper-' : ''}${c.kind}`} tone={c.attention ? 'attention' : 'card'} label={[eyebrow, title, state, tag, c.pinned ? t('cases.pinned') : '', changed].filter(Boolean).join('. ')} onPress={() => go({ at: 'case', id: c.id })}>
      <Strong>{eyebrow ? `${eyebrow} · ${tag}` : tag}</Strong>
      <Strong>{title}</Strong>
      <Status sign={c.attention ? '●' : '✓'} words={state} />
      <Body>{`${c.pinned ? `${t('cases.pinned')} · ` : ''}${changed}`}</Body>
    </Tap>
  );
}

export function Home({ go }: { go: (r: Route) => void }) {
  const { t, date } = useApp(), { busy, message, work } = useWork();
  const [cases, setCases] = useState<CaseRow[] | null>(null), [alerts, setAlerts] = useState<AlertGroup[]>([]), [missed, setMissed] = useState<string[]>([]), [drafts, setDrafts] = useState<Staged<{ text: string }>[]>([]), [waiting, setWaiting] = useState<Waiting[]>([]), [lost, setLost] = useState(false), [refused, setRefused] = useState<Refused | null>(null);
  const [next, setNext] = useState<NextStep | null>(null), [news, setNews] = useState<{ waiting: Handoff[]; stale: string[] }>({ waiting: [], stale: [] }), words = useStepWords(), moment = useMoment(), [restored, setRestored] = useState<string | null>(null);
  const load = async () => { setRestored((await session.run((v) => v.settings()))['restored'] || null); setNext(await session.run((v) => nextStep(v, today()))); setNews(await session.run(handoffNews)); setAlerts(await session.run((v) => v.alerts())); setMissed([...new Set((await session.run((v) => updates.missed(v))).map((m) => m.caseId))]); setDrafts(await session.run((v) => v.staged<{ text: string }>())); setCases(await session.run((v) => v.listCases())); };
  useEffect(() => { work(load); }, []);
  useNews(() => work(load));
  // What came from the share menu, or was still on its way when the app locked.
  useEffect(() => { const look = () => { setWaiting(capture.shares()); const why = capture.shareRefused(); if (why) setRefused(why); }; setLost(capture.shareLost()); look(); const off = capture.onShare(look); return () => off.remove(); }, []);
  const drop = () => work(async () => { for (const w of capture.shares()) await capture.letGo(w.picked); setWaiting([]); });
  const text = waiting.length > 0 && waiting.every((w) => w.kind === 'text');
  if (!cases) return <Page title={t('home.title')}>{message && <Notice>{t(message)}</Notice>}</Page>;

  const newest = [...cases].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0], pinned = cases.filter((c) => c.pinned && c.id !== newest?.id), open = cases.filter((c) => c.attention && !c.pinned && c.id !== newest?.id);
  const demo = () => work(async () => { const { ons } = await addDemo('check', false); go({ at: 'case', id: ons }); });
  return (
    <Page eyebrow={`${t('home.eyebrow')} / ${t('home.open', { count: cases.filter((c) => c.attention).length })}`} title={t('home.title')}>
      {message && <Notice>{t(message)}</Notice>}
      {lowSpace() && <Notice id="low-space">{t('home.lowSpace')}</Notice>}
      {restored && <Card id="restored" tone="attention" title={t('backup.restoredTitle')}><Body>{t('backup.restoredText', { date: moment(restored) })}</Body><Button id="restored-seen" quiet label={t('backup.restoredOk')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.set('restored', '')); setRestored(null); })} /></Card>}
      {lost && <Notice id="share-lost">{t('paper.lost')}</Notice>}
      {refused && <Notice id="share-refused">{t(`paper.no.${refused}`)}</Notice>}
      {waiting.length > 0 && (
        <Card id="share-waiting" tone="attention" title={t('paper.waiting')}>
          <Body>{t('paper.waitingText')}</Body>
          <Row>
            <Button id="share-add" label={t('paper.waitingAdd')} onPress={() => go(text ? { at: 'add', shared: waiting[0]!.picked } : { at: 'paper' })} />
            <Button id="share-drop" quiet label={t('paper.waitingDrop')} disabled={busy} onPress={drop} />
          </Row>
        </Card>
      )}
      {drafts.map((d) => (
        <Card key={d.id} id="draft" tone="attention" title={t(isPaper(d.payload) ? 'paper.resume' : 'home.resume')}>
          <Body>{t(isPaper(d.payload) ? 'paper.resumeText' : 'home.resumeText', { date: date(localDay(d.createdAt)) })}</Body>
          <Row>
            <Button id="draft-open" label={t('home.resumeOpen')} onPress={() => go({ at: isPaper(d.payload) ? 'paper' : 'add', draftId: d.id })} />
            <Button id="draft-drop" quiet label={t('home.resumeDrop')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.cancelStaged(d.id)); await session.run(sweep); await load(); })} />
          </Row>
        </Card>
      ))}
      {news.waiting.slice(0, 1).map((h) => <DidYouSend key={h.id} handoff={h} done={() => work(load)} />)}
      {news.stale.slice(0, 3).map((id) => <Tap key={id} id="home-stale" tone="attention" label={t('home.stale')} onPress={() => go({ at: 'case', id })}><Status sign="!" words={t('home.stale')} /></Tap>)}
      {next && (
        <Tap id="home-next" tone={next.timing.status === 'open' ? 'good' : 'attention'} label={`${t('home.next')}. ${words(next.step)}`} onPress={() => go({ at: 'case', id: next.caseId })}>
          <Strong>{t('home.next')}</Strong>
          <Strong>{words(next.step)}</Strong>
          <Body>{next.timing.official ? t('steps.official', { date: date(next.timing.official) }) : t('steps.officialNone')}</Body>
          <Body>{next.timing.startBy ? t('steps.start', { date: date(next.timing.startBy) }) : t('steps.startNone')}</Body>
          <Body>{next.step.target ? t('steps.target', { date: date(next.step.target) }) : t('steps.targetNone')}</Body>
        </Tap>
      )}
      <Alerts groups={alerts} go={go} />
      {missed.length > 0 && <Notice id="missed">{t('watch.missedHome', { count: missed.length })}</Notice>}
      {cases.filter((c) => missed.includes(c.id)).slice(0, 5).map((c) => <CaseCard key={`missed-${c.id}`} c={c} go={go} />)}
      {newest && <CaseCard c={newest} go={go} eyebrow={t('home.continue')} />}
      {open.length > 0 && <Strong>{t('home.questions')}</Strong>}
      {open.slice(0, 5).map((c) => <CaseCard key={c.id} c={c} go={go} />)}
      {pinned.length > 0 && <Strong>{t('home.pinned')}</Strong>}
      {pinned.map((c) => <CaseCard key={c.id} c={c} go={go} />)}
      {!cases.length && (
        <>
          <Card title={t('home.emptyTitle')}><Body id="home-empty">{t('home.empty')}</Body></Card>
          {!backup.on && <Button id="home-restore" quiet label={t('backup.restore')} onPress={() => go({ at: 'backup' })} />}
        </>
      )}
      <Tap id="try-demo" label={`${t('demo.try')}. ${t('demo.tryText')}`} onPress={demo}><Strong>{t('demo.try')}</Strong><Body>{t('demo.tryText')}</Body></Tap>
      <Button id="add" label={`${t('home.add')}  ›`} onPress={() => go({ at: 'add' })} />
    </Page>
  );
}

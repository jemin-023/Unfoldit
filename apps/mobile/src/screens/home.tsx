import type { Handoff } from '@unfoldit/core';
import type { AlertGroup, CaseRow, Staged } from '@unfoldit/store';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Route } from '../App';
import { localDay, lowSpace, newId, session, useApp, useWork } from '../session';
import { Body, Button, Card, Line, Notice, Page, Pill, Row, Small, Strong, Tap } from '../ui';
import { backup } from '../backup';
import capture, { type Refused, type Waiting } from '../../modules/vault/src/capture';
import { isPaper, sweep } from '../capture';
import { handoffNews, nextStep, type NextStep } from '../case/plan';
import { isReplay } from '../case/text';
import { today, useStepWords } from './plan';
import { useMoment } from './backup';
import { DidYouSend } from './replies';
import { updates, useNews } from '../updates';
import { colour } from '../theme';
import { Alerts } from './alerts';
import { Bar, Frame, PlusMenu, Round, routeOf } from './shell';
import { addDemo } from './intake';

export const useTitle = () => { const { t } = useApp(); return (c: Pick<CaseRow, 'kind' | 'title' | 'scenarioId'>) => (c.kind === 'text' && c.scenarioId && !isReplay(c) ? t('demo.survey') : c.kind === 'du' ? t('home.example.du') : c.kind === 'ons' ? t('home.example.ons') : c.title); };

export function CaseCard({ c, go, eyebrow }: { c: CaseRow; go: (r: Route) => void; eyebrow?: string }) {
  const { t, date } = useApp(), title = useTitle()(c);
  const state = t(c.attention ? 'cases.state.attention' : 'cases.state.done'), tag = t(c.scenarioId ? 'demo.tag' : c.form === 'document' ? 'cases.paperTag' : c.kind === 'compare' ? 'cases.compareTag' : c.kind === 'text' ? 'cases.mineTag' : 'cases.example'), changed = t('cases.changed', { date: date(localDay(c.updatedAt)) });
  return (
    <Tap id={`case-${c.scenarioId ? 'demo-' : c.form === 'document' ? 'paper-' : ''}${c.kind}`} label={[eyebrow, title, state, tag, c.pinned ? t('cases.pinned') : '', changed].filter(Boolean).join('. ')} onPress={() => go({ at: 'case', id: c.id })}>
      {eyebrow && <Small>{eyebrow}</Small>}
      <Strong>{title}</Strong>
      <Pill sign={c.attention ? '●' : '✓'} tone={c.attention ? 'attention' : 'good'} words={state} />
      <Small>{[tag, c.pinned ? t('cases.pinned') : '', changed].filter(Boolean).join(' · ')}</Small>
    </Tap>
  );
}

export function Home({ go, menu, all }: { go: (r: Route) => void; menu: () => void; all: () => void }) {
  const { t, date } = useApp(), { busy, message, work } = useWork();
  const [cases, setCases] = useState<CaseRow[] | null>(null), [alerts, setAlerts] = useState<AlertGroup[]>([]), [missed, setMissed] = useState<string[]>([]), [drafts, setDrafts] = useState<Staged<{ text: string }>[]>([]), [waiting, setWaiting] = useState<Waiting[]>([]), [lost, setLost] = useState(false), [refused, setRefused] = useState<Refused | null>(null);
  const [next, setNext] = useState<NextStep | null>(null), [news, setNews] = useState<{ waiting: Handoff[]; stale: string[] }>({ waiting: [], stale: [] }), words = useStepWords(), moment = useMoment(), titleOf = useTitle(), [restored, setRestored] = useState<string | null>(null);
  const [plus, setPlus] = useState(false), [news0, setNews0] = useState(false), close = useCallback(() => setPlus(false), []);
  const load = async () => { setRestored((await session.run((v) => v.settings()))['restored'] || null); setNext(await session.run((v) => nextStep(v, today()))); setNews(await session.run(handoffNews)); setAlerts(await session.run((v) => v.alerts())); setMissed([...new Set((await session.run((v) => updates.missed(v))).map((m) => m.caseId))]); setDrafts(await session.run((v) => v.staged<{ text: string }>())); setCases(await session.run((v) => v.listCases())); };
  useEffect(() => { work(load); }, []);
  useNews(() => work(load));
  // What came from the share menu, or was still on its way when the app locked.
  useEffect(() => { const look = () => { setWaiting(capture.shares()); const why = capture.shareRefused(); if (why) setRefused(why); }; setLost(capture.shareLost()); look(); const off = capture.onShare(look); return () => off.remove(); }, []);
  const drop = () => work(async () => { for (const w of capture.shares()) await capture.letGo(w.picked); setWaiting([]); });
  const text = waiting.length > 0 && waiting.every((w) => w.kind === 'text');
  if (!cases) return <Page title={t('home.title')}>{message && <Notice>{t(message)}</Notice>}</Page>;

  const recent = [...cases].sort((x, y) => (x.updatedAt < y.updatedAt ? 1 : -1)), mine = recent.filter((c) => !c.scenarioId);
  const demo = () => work(async () => { const { ons } = await addDemo('check', false); go({ at: 'case', id: ons }); });
  const missing = cases.filter((c) => missed.includes(c.id)).slice(0, 5), count = drafts.length + news.waiting.slice(0, 1).length + news.stale.slice(0, 3).length + alerts.length + missing.length;
  return (
    <Frame>
      <Bar left={<Round id="menu" sign="menu" label={t('simple.menu')} onPress={menu} />} title="UnfoldIt" />
      <ScrollView style={s.fill} contentContainerStyle={s.middle} keyboardShouldPersistTaps="handled">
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
        <View style={s.scan}>
          <Text accessibilityRole="header" style={s.hello}>{t('simple.scan')}</Text>
          <Text style={s.under}>{t('simple.scanText')}</Text>
          <View style={s.ways}>
            {([['camera', 'simple.camera', true], ['file', 'simple.files', false], ['photos', 'simple.photos', false]] as const).map(([way, words, first]) => <Pressable key={way} testID={`quick-${way}`} accessibilityRole="button" onPress={() => go(routeOf(way))} style={({ pressed }) => [s.way, first && s.wayFirst, pressed && s.dim]}><Text style={[s.wayText, first && s.wayTextFirst]}>{t(words)}</Text></Pressable>)}
            <Pressable testID="plus" accessibilityRole="button" onPress={() => setPlus(true)} style={({ pressed }) => [s.way, pressed && s.dim]}><Text style={s.wayText}>{t('simple.more')}</Text></Pressable>
          </View>
        </View>
        {next && <>
          <Text accessibilityRole="header" style={s.section}>{t('simple.coming')}</Text>
          <Tap id="home-next" label={`${t('home.next')}. ${words(next.step)}`} onPress={() => go({ at: 'case', id: next.caseId })}>
            <Strong>{words(next.step)}</Strong>
            <Small>{next.timing.official ? t('steps.official', { date: date(next.timing.official) }) : next.timing.startBy ? t('steps.start', { date: date(next.timing.startBy) }) : next.step.target ? t('steps.target', { date: date(next.step.target) }) : t('steps.officialNone')}</Small>
          </Tap>
        </>}
        {mine.length > 0 && <>
          <Text accessibilityRole="header" style={s.section}>{t('simple.papers')}</Text>
          <View style={s.list}>{mine.slice(0, 5).map((c) => <Line key={c.id} id="home-paper" label={titleOf(c)} does="›" onPress={() => go({ at: 'case', id: c.id })}><Strong>{titleOf(c)}</Strong><Small>{t('cases.changed', { date: date(localDay(c.updatedAt)) })}</Small></Line>)}</View>
          {mine.length > 5 && <Pressable testID="home-all" accessibilityRole="button" onPress={all} style={s.news}><Text style={s.allText}>{`${t('simple.all')}  ›`}</Text></Pressable>}
        </>}
        {!mine.length && <Tap id="try-demo" label={`${t('demo.try')}. ${t('demo.tryText')}`} onPress={demo}><Strong>{t('demo.try')}</Strong><Small>{t('demo.tryText')}</Small></Tap>}
        {!cases.length && !backup.on && <Button id="home-restore" quiet label={t('backup.restore')} onPress={() => go({ at: 'backup' })} />}
        {count > 0 && <Pressable testID="home-news" accessibilityRole="button" accessibilityState={{ expanded: news0 }} onPress={() => setNews0(!news0)} style={s.news}><Text style={s.newsText}>{news0 ? t('simple.newsHide') : `●  ${t('simple.news', { count })}  ›`}</Text></Pressable>}
        {news0 && <>
          {drafts.map((d) => (
            <Card key={d.id} id="draft" title={t(isPaper(d.payload) ? 'paper.resume' : 'home.resume')}>
              <Body>{t(isPaper(d.payload) ? 'paper.resumeText' : 'home.resumeText', { date: date(localDay(d.createdAt)) })}</Body>
              <Row>
                <Button id="draft-open" label={t('home.resumeOpen')} onPress={() => go({ at: isPaper(d.payload) ? 'paper' : 'add', draftId: d.id })} />
                <Button id="draft-drop" quiet label={t('home.resumeDrop')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.cancelStaged(d.id)); await session.run(sweep); await load(); })} />
              </Row>
            </Card>
          ))}
          {news.waiting.slice(0, 1).map((h) => <DidYouSend key={h.id} handoff={h} done={() => work(load)} />)}
          {news.stale.slice(0, 3).map((id) => <Tap key={id} id="home-stale" label={t('home.stale')} onPress={() => go({ at: 'case', id })}><Body>{t('home.stale')}</Body></Tap>)}
          <Alerts groups={alerts} go={go} />
          {missed.length > 0 && <Notice id="missed">{t('watch.missedHome', { count: missed.length })}</Notice>}
          {missing.map((c) => <CaseCard key={`missed-${c.id}`} c={c} go={go} />)}
        </>}
      </ScrollView>
      {plus && <PlusMenu close={close} choose={(way) => go(routeOf(way))} />}
    </Frame>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 }, dim: { opacity: 0.6 },
  middle: { padding: 20, paddingTop: 8, gap: 14, paddingBottom: 40 },
  scan: { backgroundColor: colour.action, borderRadius: 26, padding: 22, gap: 8 },
  hello: { fontFamily: 'serif', fontSize: 28, lineHeight: 40, color: colour.actionText },
  under: { fontSize: 16, lineHeight: 25, color: colour.good },
  ways: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  way: { minHeight: 48, justifyContent: 'center', borderRadius: 24, borderWidth: 1.5, borderColor: colour.good, paddingHorizontal: 18, paddingVertical: 8 },
  wayFirst: { flexBasis: '100%', alignItems: 'center', backgroundColor: colour.page, borderColor: colour.page },
  wayText: { fontSize: 16, lineHeight: 25, fontWeight: '700', color: colour.actionText }, wayTextFirst: { fontSize: 18, lineHeight: 28, color: colour.action },
  section: { fontFamily: 'serif', fontSize: 21, lineHeight: 32, color: colour.text, marginTop: 10 },
  list: { backgroundColor: colour.card, borderRadius: 18, borderWidth: 1, borderColor: colour.hair, paddingHorizontal: 16, paddingVertical: 4 },
  news: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', paddingHorizontal: 4 }, newsText: { fontSize: 15, lineHeight: 23, fontWeight: '700', color: colour.attentionText }, allText: { fontSize: 15, lineHeight: 23, fontWeight: '700', color: colour.action },
});

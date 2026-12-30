import type { CaseRow, Staged } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import type { Route } from '../App';
import { localDay, lowSpace, newId, session, useApp, useWork } from '../session';
import { Body, Button, Card, Notice, Page, Row, Status, Strong, Tap } from '../ui';
import { addDemo } from './intake';

export const useTitle = () => { const { t } = useApp(); return (c: Pick<CaseRow, 'kind' | 'title' | 'scenarioId'>) => (c.kind === 'text' && c.scenarioId ? t('demo.survey') : c.kind === 'du' ? t('home.example.du') : c.kind === 'ons' ? t('home.example.ons') : c.title); };

export function CaseCard({ c, go, eyebrow }: { c: CaseRow; go: (r: Route) => void; eyebrow?: string }) {
  const { t, date } = useApp(), title = useTitle()(c);
  const state = t(c.attention ? 'cases.state.attention' : 'cases.state.done'), tag = t(c.scenarioId ? 'demo.tag' : c.form === 'document' ? 'cases.paperTag' : c.kind === 'text' ? 'cases.mineTag' : 'cases.example'), changed = t('cases.changed', { date: date(localDay(c.updatedAt)) });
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
  const [cases, setCases] = useState<CaseRow[] | null>(null), [drafts, setDrafts] = useState<Staged<{ text: string }>[]>([]);
  const load = async () => { setDrafts(await session.run((v) => v.staged<{ text: string }>())); setCases(await session.run((v) => v.listCases())); };
  useEffect(() => { work(load); }, []);
  if (!cases) return <Page title={t('home.title')}>{message && <Notice>{t(message)}</Notice>}</Page>;

  const newest = [...cases].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0], pinned = cases.filter((c) => c.pinned && c.id !== newest?.id), open = cases.filter((c) => c.attention && !c.pinned && c.id !== newest?.id);
  const demo = () => work(async () => { const { ons } = await addDemo('check', false); go({ at: 'case', id: ons }); });
  return (
    <Page eyebrow={`${t('home.eyebrow')} / ${t('home.open', { count: cases.filter((c) => c.attention).length })}`} title={t('home.title')}>
      {message && <Notice>{t(message)}</Notice>}
      {lowSpace() && <Notice id="low-space">{t('home.lowSpace')}</Notice>}
      {drafts.map((d) => (
        <Card key={d.id} id="draft" tone="attention" title={t('home.resume')}>
          <Body>{t('home.resumeText', { date: date(localDay(d.createdAt)) })}</Body>
          <Row>
            <Button id="draft-open" label={t('home.resumeOpen')} onPress={() => go({ at: 'add', draftId: d.id })} />
            <Button id="draft-drop" quiet label={t('home.resumeDrop')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.cancelStaged(d.id)); await load(); })} />
          </Row>
        </Card>
      ))}
      {newest && <CaseCard c={newest} go={go} eyebrow={t('home.continue')} />}
      {open.length > 0 && <Strong>{t('home.questions')}</Strong>}
      {open.slice(0, 5).map((c) => <CaseCard key={c.id} c={c} go={go} />)}
      {pinned.length > 0 && <Strong>{t('home.pinned')}</Strong>}
      {pinned.map((c) => <CaseCard key={c.id} c={c} go={go} />)}
      {!cases.length && (
        <>
          <Card title={t('home.emptyTitle')}><Body id="home-empty">{t('home.empty')}</Body></Card>
        </>
      )}
      <Tap id="try-demo" label={`${t('demo.try')}. ${t('demo.tryText')}`} onPress={demo}><Strong>{t('demo.try')}</Strong><Body>{t('demo.tryText')}</Body></Tap>
      <Button id="add" label={`${t('home.add')}  ›`} onPress={() => go({ at: 'add' })} />
    </Page>
  );
}

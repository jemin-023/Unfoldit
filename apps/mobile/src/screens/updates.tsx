/** What was checked, when, and what it meant for each case. "Checked, no changes" and "unable to check" never look the same. */
import { noteLanguage } from '../i18n/languages';
import type { Cursor, Scenario, UpdateLogRow } from '@unfoldit/store';
import { DEMO_BUNDLE, PUBLIC_BUNDLE, releaseLine } from '@unfoldit/core';
import { Fragment, useEffect, useState } from 'react';
import type { Route } from '../App';
import type { Key } from '../i18n';
import { Listen } from '../listen';
import { RECORDINGS, SCRIPT } from '../listen-lines';
import { localDay, session, useApp, useWork } from '../session';
import { Body, Button, Card, Notice, Page, Status, Strong, Tap } from '../ui';
import { checkNow, updates, useNews } from '../updates';
import { freshness, type Freshness } from '../freshness';
import type { Listing } from '../watch';
import { backup } from '../backup';
import { FreshnessCard } from './freshness';
import { useTitle } from './home';
import { SourceList } from './watch';

interface Shown { cursor: Cursor; log: UpdateLogRow[]; demos: Scenario[]; listing: Listing | null; made: Listing | null; fresh: Freshness }
export function UpdatesScreen({ go }: { go: (r: Route) => void }) {
  const { t, date, language } = useApp(), { busy, message, work } = useWork(), title = useTitle();
  const [shown, setShown] = useState<Shown | null>(null), [result, setResult] = useState<{ sign: string; words: Key; tone: 'good' | 'attention' } | null>(null);
  const load = async () => setShown(await session.run(async (v) => ({ cursor: await updates.state(), log: await v.updateLog(), demos: await v.scenarios(), listing: await updates.listing(), made: await updates.listing(DEMO_BUNDLE), fresh: freshness({ directory: (await updates.listing())?.directory ?? null, cursor: await updates.state(), evaluated: await v.evaluated(PUBLIC_BUNDLE), pausedWaiting: await updates.pausedWaiting(v), backup: backup.on ? { at: (await v.lastBackup())?.made ?? null, failed: (await v.settings())['backup-failed-at'] || null } : null }) })));
  useEffect(() => { work(load); }, []);
  useNews(() => work(load));
  const check = () => work(async () => {
    setResult(null);
    const r = await checkNow(), changed = await session.run((v) => updates.review(v));
    setResult(!r.ok ? { sign: '!', tone: 'attention', words: r.problem === 'unavailable' ? 'updates.unable' : 'updates.refused' } : r.added || changed ? { sign: '●', tone: 'good', words: 'updates.arrived' } : { sign: '✓', tone: 'good', words: 'updates.nothingNew' });
    // The made-up list beside it. Whether it is there says nothing about the real one.
    if (shown?.demos.some((d) => d.bundle === DEMO_BUNDLE)) await updates.receive(DEMO_BUNDLE);
    await load();
  });
  const days = shown ? [...new Set(shown.log.map((r) => localDay(r.at)))] : [], c = shown?.cursor;
  return (
    <Page title={t('updates.title')}>
      {message && <Notice>{t(message)}</Notice>}
      {result && <Card id="check-result" tone={result.tone}><Status id="check-state" sign={result.sign} words={t(result.words)} />{result.tone === 'attention' && <Body>{t('updates.keepsLast')}</Body>}</Card>}
      <Card title={t('updates.public')}>
        <Body id="last-check">{c?.checkedAt ? t('updates.lastGood', { date: date(localDay(c.checkedAt)) }) : t('updates.never')}</Body>
        {c?.failedAt && <Status id="last-failed" sign="!" words={t('updates.lastFailed', { date: date(localDay(c.failedAt)) })} />}
        <Button id="check-updates" label={t(busy ? 'common.working' : 'updates.check')} disabled={busy} onPress={check} />
        <Body>{t('updates.sends')}</Body>
      </Card>
      {shown && <FreshnessCard f={shown.fresh} />}
      <SourceList id="sources" listing={shown?.listing ?? null} />
      {!!shown?.made?.directory.sources.length && <SourceList id="sources-demo" listing={shown.made} madeUp />}
      {days.map((day) => (
        <Card key={day} id={`day-${day}`} title={date(day)}>
          {shown!.log.filter((r) => localDay(r.at) === day).map((r, i, all) => (
            <Fragment key={`${r.caseId}-${r.event.id}`}><Tap id={`update-${r.kind}-${r.event.id}`} tone={r.outcome === 'reviewed' && r.attention ? 'attention' : 'card'} label={[title(r), t(r.outcome === 'reviewed' ? 'updates.reviewed' : 'updates.irrelevant'), r.release.title].join('. ')} onPress={() => go({ at: 'case', id: r.caseId })}>
              <Strong>{title(r)}</Strong>
              {r.event.simulated && <Status sign="!" words={t('demo.madeUp')} />}
              <Status sign={r.outcome === 'reviewed' ? '●' : '○'} words={t(r.outcome === 'reviewed' ? 'updates.reviewed' : 'updates.irrelevant')} />
              <Body>{r.release.note[noteLanguage(language)]}</Body>
            </Tap>
            {/* The fixed public note only. The case beside it is private and is not said. Once per release. */}
            {all.findIndex((x) => x.release.id === r.release.id) === i && <Listen id={`listen-${r.release.id}`} about="public" label={`${t('listen.open')} · ${r.release.title}`} what={`release/${r.release.id}/${r.event.digest}`} lines={(l) => { const x = releaseLine({ id: r.release.id, digest: r.event.digest, note: r.release.note }, l, SCRIPT, RECORDINGS); return x ? [x] : []; }} />}
            </Fragment>
          ))}
        </Card>
      ))}
      {shown && !days.length && !c?.checkedAt && <Card title={t('updates.none')}><Body>{t('updates.text')}</Body></Card>}
    </Page>
  );
}

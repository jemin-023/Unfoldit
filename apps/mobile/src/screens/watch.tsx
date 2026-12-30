/** Which public source a saved paper is watched against, on the paper itself, and the list of all sources on the Updates screen. */
import { watchState, type DirectorySource, type WatchState } from '@unfoldit/core';
import type { OpenCase, WatchRow } from '@unfoldit/store';
import { Fragment, useEffect, useState } from 'react';
import { localDay, session, useApp, useWork } from '../session';
import { Body, Button, Card, Notice, Row, Status, Strong } from '../ui';
import { updates } from '../updates';
import { watchView, type Listing, type WatchItem } from '../watch';

const SIGN: Record<WatchState, string> = { checked: '✓', unable: '!', overdue: '!', stale: '!', paused: '‖', unavailable: '–' };

function Times({ good, failed, next, state }: { good: string | null; failed: string | null; next: string | null; state: WatchState }) {
  const { t, date } = useApp();
  return <Body>{[good ? t('watch.lastGood', { date: date(localDay(good)) }) : t('watch.never'), state === 'unable' && failed ? t('watch.failed', { date: date(localDay(failed)) }) : '', next && (state === 'checked' || state === 'unable') ? t('watch.next', { date: date(localDay(next)) }) : ''].filter(Boolean).join(' ')}</Body>;
}

export function WatchCard({ c }: { c: OpenCase }) {
  const { t } = useApp(), { busy, message, work } = useWork(), [items, setItems] = useState<WatchItem[] | null>(null);
  const load = async () => { const listing = await updates.listing(), rows: WatchRow[] = await session.run((v) => v.watches(c.id)); setItems(watchView(c, rows, listing, new Date().toISOString())); };
  useEffect(() => { work(load); }, [c.id, c.revision]);
  if (!items) return null;
  const start = (source: string, coverage: WatchRow['coverage']) => work(async () => { await session.run((v) => v.watch(c.id, source, coverage)); await load(); });
  const stop = (source: string) => work(async () => { await session.run((v) => v.stopWatch(c.id, source)); await load(); });
  return (
    <Card id="watch" title={t('watch.title')}>
      {message && <Notice>{t(message)}</Notice>}
      {items.map((i, n) => (
        <Fragment key={n}>
          {i.kind === 'watching' && <>
            <Strong id={`watching-${i.source}`}>{t('watch.on', { title: i.title })}</Strong>
            {i.coverage === 'approximate' && <Status sign="◐" words={t('watch.approximate')} />}
            <Status id={`watch-state-${i.source}`} sign={SIGN[i.state]} words={t(`watch.state.${i.state}`)} />
            <Times good={i.lastGood} failed={i.failed} next={i.next} state={i.state} />
            <Button id={`stop-${i.source}`} quiet label={t('watch.stop')} disabled={busy} onPress={() => stop(i.source)} />
          </>}
          {i.kind === 'offer' && <>
            <Body id={`offer-${i.source}`}>{t(i.coverage === 'exact' ? 'watch.found' : 'watch.probably', { title: i.title })}</Body>
            <Row><Button id={`watch-${i.source}`} label={t('watch.start')} disabled={busy} onPress={() => start(i.source, i.coverage)} />{i.coverage === 'approximate' && <Button id={`not-${i.source}`} quiet label={t('watch.notThis')} disabled={busy} onPress={() => stop(i.source)} />}</Row>
          </>}
          {i.kind === 'choose' && <>
            <Body id="watch-which">{t('watch.which')}</Body>
            {i.options.map((o) => <Button key={o.source} id={`watch-${o.source}`} label={t('watch.startThis', { title: o.title })} disabled={busy} onPress={() => start(o.source, 'approximate')} />)}
          </>}
          {i.kind === 'unavailable' && <><Status id="watch-none" sign="–" words={t('watch.none')} /><Body>{t('watch.noneText')}</Body></>}
          {i.kind === 'no-list' && <><Status id="watch-no-list" sign="○" words={t('watch.noList')} /><Body>{t('watch.noListText')}</Body></>}
        </Fragment>
      ))}
      {items.some((i) => i.kind === 'watching') && <Body>{t('watch.when')}</Body>}
    </Card>
  );
}

export function SourceList({ id, listing, madeUp }: { id: string; listing: Listing | null; madeUp?: boolean }) {
  const { t } = useApp(), now = new Date().toISOString();
  if (!listing) return null;
  return (
    <Card id={id} title={t(madeUp ? 'demo.madeUp' : 'watch.sources')}>
      {!madeUp && <Body>{t('watch.sourcesText')}</Body>}
      {listing.directory.sources.map((s: DirectorySource) => { const state = watchState(s, listing.expires, now); return (
        <Fragment key={s.id}><Strong>{`${s.title} · ${s.publisher}`}</Strong><Status id={`source-${s.id}`} sign={SIGN[state]} words={t(`watch.state.${state}`)} /><Times good={s.lastSuccess} failed={s.lastFailure} next={s.nextTry} state={state} /></Fragment>
      ); })}
    </Card>
  );
}

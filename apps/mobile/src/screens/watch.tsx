/** Which public source a saved paper is watched against, on the paper itself, and the list of all sources on the Updates screen. */
import { watchState, type DirectorySource, type WatchState } from '@unfoldit/core';
import type { OpenCase, WatchKinds, WatchRow } from '@unfoldit/store';
import { Fragment, useEffect, useState } from 'react';
import { configuredAgentHost } from '../agent/gateway';
import { localDay, session, useApp, useWork } from '../session';
import { Body, Button, Card, Notice, Row, Status, Strong } from '../ui';
import { updates } from '../updates';
import { BackgroundCard, useBackgroundState } from './freshness';
import { StatusLabel } from './status';
import { firstKinds, watchView, type Listing, type WatchItem } from '../watch';

const SIGN: Record<WatchState, string> = { checked: '✓', unable: '!', overdue: '!', stale: '!', paused: '‖', unavailable: '–' };

function Times({ good, failed, next, state }: { good: string | null; failed: string | null; next: string | null; state: WatchState }) {
  const { t, date } = useApp();
  return <Body>{[good ? t('watch.lastGood', { date: date(localDay(good)) }) : t('watch.never'), state === 'unable' && failed ? t('watch.failed', { date: date(localDay(failed)) }) : '', next && (state === 'checked' || state === 'unable') ? t('watch.next', { date: date(localDay(next)) }) : ''].filter(Boolean).join(' ')}</Body>;
}

const Tick = ({ id, on, label, disabled, press }: { id: string; on: boolean; label: string; disabled: boolean; press: () => void }) => <Button id={id} quiet={!on} label={`${on ? '☑' : '☐'} ${label}`} disabled={disabled} onPress={press} />;

/** `changed`: the paper itself may be another one now, because it caught up. */
export function WatchCard({ c, changed }: { c: OpenCase; changed: () => void }) {
  const { t, date } = useApp(), background = useBackgroundState(), { busy, message, work } = useWork(), [items, setItems] = useState<WatchItem[] | null>(null), [missed, setMissed] = useState<Record<string, { from: number; to: number }>>({}), [held, setHeld] = useState<Record<string, Awaited<ReturnType<typeof updates.held>>>>({});
  const load = async () => { const listing = await updates.listing(updates.bundleOf(c)), rows: WatchRow[] = await session.run((v) => v.watches(c.id));
    setMissed(Object.fromEntries((await session.run((v) => updates.missed(v, updates.bundleOf(c)))).filter((m) => m.caseId === c.id).map((m) => [m.source, m])));
    setHeld(Object.fromEntries(await Promise.all(rows.map(async (r) => [r.source, await session.run((v) => updates.held(v, c, r.source))] as const)))); setItems(watchView(c, rows, listing, new Date().toISOString())); };
  useEffect(() => { work(load); }, [c.id, c.revision]);
  // Without an approved source the card for any web page is the one that helps.
  if (!items || (configuredAgentHost && items.every((i) => i.kind === 'unavailable' || i.kind === 'no-list'))) return null;
  /** A choice may bring in what was left alone until now. */
  const caught = async () => { const n = await session.run((v) => updates.review(v)); await load(); if (n) changed(); };
  const choose = (source: string, kinds: WatchKinds) => work(async () => { await session.run((v) => v.chooseWatch(c.id, source, kinds)); await caught(); });
  const pause = (source: string) => work(async () => { await session.run((v) => v.pauseWatch(c.id, source)); await load(); });
  const resume = (source: string, how: 'catch-up' | 'from-now') => work(async () => { await session.run((v) => v.resumeWatch(c.id, source, how, held[source]?.waiting ?? [])); await caught(); });
  const start = (source: string, coverage: WatchRow['coverage']) => work(async () => { await session.run((v) => v.watch(c.id, source, coverage, firstKinds(c))); await caught(); });
  const stop = (source: string) => work(async () => { await session.run((v) => v.stopWatch(c.id, source)); await load(); });
  return (
    <>
    <Card id="watch" title={t('watch.title')}>
      {message && <Notice>{t(message)}</Notice>}
      {items.map((i, n) => (
        <Fragment key={n}>
          {i.kind === 'watching' && <>
            <Strong id={`watching-${i.source}`}>{t('watch.on', { title: i.title })}</Strong>
            {i.coverage === 'approximate' && <Status sign="◐" words={t('watch.approximate')} />}
            <Status id={`watch-state-${i.source}`} sign={SIGN[i.state]} words={t(`watch.state.${i.state}`)} />
            <Times good={i.lastGood} failed={i.failed} next={i.next} state={i.state} />
            {missed[i.source] && <>
              <Status id={`missed-${i.source}`} sign="!" words={t('watch.missed', { from: missed[i.source]!.from, to: missed[i.source]!.to })} />
              <Button id={`missed-read-${i.source}`} quiet label={t('watch.missedRead')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.readMissed(c.id, i.source, updates.bundleOf(c), missed[i.source]!.to)); await load(); })} />
            </>}
            <Strong>{t('watch.about')}</Strong>
            <Row>
              <Tick id={`corrections-${i.source}`} on={i.corrections} label={t('watch.corrections')} disabled={busy || (i.corrections && !i.releases)} press={() => choose(i.source, { corrections: !i.corrections, releases: i.releases })} />
              <Tick id={`releases-${i.source}`} on={i.releases} label={t('watch.releases')} disabled={busy || (i.releases && !i.corrections)} press={() => choose(i.source, { corrections: i.corrections, releases: !i.releases })} />
            </Row>
            {i.corrections !== i.releases && <Body>{t(i.corrections ? 'watch.oneKind' : 'watch.quiet')}</Body>}
            {i.paused ? <>
              <Status id={`paused-${i.source}`} sign="‖" words={t('watch.paused')} />
              {!!held[i.source]?.waiting.length && <Body id={`waiting-${i.source}`}>{t('watch.waiting', { count: held[i.source]!.waiting.length })}</Body>}
              <Row><Button id={`catch-up-${i.source}`} label={t('watch.catchUp')} disabled={busy} onPress={() => resume(i.source, 'catch-up')} /><Button id={`from-now-${i.source}`} quiet label={t('watch.fromNow')} disabled={busy} onPress={() => resume(i.source, 'from-now')} /></Row>
            </> : <Button id={`pause-${i.source}`} quiet label={t('watch.pause')} disabled={busy} onPress={() => pause(i.source)} />}
            {held[i.source]?.skipped && <Body id={`skipped-${i.source}`}>{t('watch.skipped', { count: held[i.source]!.skipped!.count, date: date(held[i.source]!.skipped!.upTo) })}</Body>}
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
      {items.some((i) => i.kind === 'watching') && <Body id="watch-when">{t(background)}</Body>}
    </Card>
    {items.some((i) => i.kind === 'watching') && <BackgroundCard offer />}
    </>
  );
}

export function SourceList({ id, listing, madeUp }: { id: string; listing: Listing | null; madeUp?: boolean }) {
  const { t } = useApp(), now = new Date().toISOString();
  if (!listing) return null;
  return (
    <Card id={id} title={t(madeUp ? 'demo.madeUp' : 'watch.sources')}>
      {!madeUp && <Body>{t('watch.sourcesText')}</Body>}
      {listing.directory.sources.map((s: DirectorySource) => { const state = watchState(s, listing.expires, now); return (
        <Fragment key={s.id}><Strong>{`${s.title} · ${s.publisher}`}</Strong><Status id={`source-${s.id}`} sign={SIGN[state]} words={t(`watch.state.${state}`)} /><Times good={s.lastSuccess} failed={s.lastFailure} next={s.nextTry} state={state} />{!madeUp && <StatusLabel key={listing.expires} source={s.id} title={s.title} />}</Fragment>
      ); })}
    </Card>
  );
}

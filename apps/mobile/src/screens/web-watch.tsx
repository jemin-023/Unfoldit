/** "Track changes": finding the public page of a saved paper, and showing which of its lines changed. */
import type { WebPage, WebResult } from '@unfoldit/core';
import { Fragment, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { configuredAgentHost } from '../agent/gateway';
import { watchWords, type WatchWord } from '../i18n/web-watch';
import { localDay, session, useApp, useWork } from '../session';
import { Body, Button, Card, Field, Notice, Quote, Row, Status, Strong, Tap } from '../ui';
import { allWatches, asLink, firstWords, readWatch, saveWatch, startWatch, type Saved, type WebWatch } from '../web-watch';
import { lookAtPages, pageReader, readAgain, tellWatches, useWatchNews } from '../web-watching';

/** `top`: only when there is something to do or to read at the moment the paper is opened. `end`: in all other cases. */
export function WebWatchCard({ caseId, place, lines }: { caseId: string; place: 'top' | 'end'; lines: readonly string[] }) {
  const { date, language, t } = useApp(), w = watchWords(language), { busy, message, work } = useWork();
  const [saved, setSaved] = useState<Saved>(null), [here, setHere] = useState(false), [form, setForm] = useState(false);
  const [text, setText] = useState(''), [found, setFound] = useState<WebResult[] | null>(null), [problem, setProblem] = useState<WatchWord | null>(null);
  const searched = useRef<Awaited<ReturnType<typeof pageReader>>>(null);
  const load = async (first: boolean) => {
    const now = await session.run((v) => readWatch(v, caseId)); setSaved(now);
    if (first) { const urgent = now === 'wanted' || (now !== null && now.unseen); setHere(urgent === (place === 'top')); if (now === 'wanted') { setForm(true); setText(firstWords(lines)); } }
  };
  useEffect(() => { if (configuredAgentHost) load(true).catch(() => undefined); }, [caseId]);
  useWatchNews(() => { load(false).catch(() => undefined); });
  if (!here || !configuredAgentHost) return null;

  const put = (next: Saved) => work(async () => { await session.run((v) => saveWatch(v, caseId, next)); setForm(false); setFound(null); setProblem(null); tellWatches(); });
  const take = async (seen: { page: WebPage } | { unread: string } | { failed: string }) => {
    if ('page' in seen) { await session.run((v) => saveWatch(v, caseId, startWatch(seen.page, new Date(), link ? '' : text))); setForm(false); setFound(null); tellWatches(); }
    else setProblem('unread' in seen ? (seen.unread === 'pdf' ? 'pdf' : 'unread') : 'offline');
  };
  const link = asLink(text);
  const search = () => work(async () => {
    setProblem(null); setFound(null);
    if (!link && (!text.trim() || /@|https?:|(?:\d[\s.()+/-]*){7,}/i.test(text))) return setProblem('words');
    const way = searched.current = await pageReader(AbortSignal.timeout(600_000));
    if (!way) return setProblem('offline');
    if (link) return take(await readAgain(way, link, [firstWords(lines)]));
    const r = way.transport.search ? await way.transport.search(text.trim(), null) : { failed: 'off' as const };
    if ('failed' in r) return setProblem('offline');
    if (r.results.length) setFound(r.results); else setProblem('none');
  });
  /** A result can be opened for ten minutes, and only by the run that found it. */
  const choose = (r: WebResult) => work(async () => {
    setProblem(null);
    const way = searched.current;
    if (way?.transport.page) await take(await way.transport.page(r.note)); else setProblem('offline');
  });
  const warn = <>{busy && <Body id="web-watch-busy">{t('common.working')}</Body>}{message && <Notice>{t(message)}</Notice>}{problem && <Notice id="web-watch-problem">{w(problem)}</Notice>}</>;

  if (saved && saved !== 'wanted') return (
    <Card id="web-watch" tone={saved.unseen ? 'attention' : 'card'} title={w(saved.unseen ? 'changed' : 'title')}>
      <Strong id="web-watch-page">{saved.title}</Strong>
      <Body>{w('watching', { host: saved.host })}</Body>
      {saved.changes.length ? <Change change={saved.changes[0]!} /> : <Status id="web-watch-same" sign="✓" words={w('same', { date: date(localDay(saved.since)) })} />}
      <Body id="web-watch-checked">{[w('checked', { date: date(localDay(saved.checkedAt)) }), saved.failedAt ? w('failed', { date: date(localDay(saved.failedAt)) }) : ''].filter(Boolean).join('. ')}</Body>
      {saved.changes.length > 0 && <Body>{w('limit')}</Body>}
      {saved.cut && <Body>{w('cut')}</Body>}
      <Body>{w('when')}</Body>
      {warn}
      <Row>
        <Button id="web-watch-open" label={w('open')} onPress={() => { void Linking.openURL(saved.url).catch(() => undefined); }} />
        {saved.unseen && <Button id="web-watch-seen" quiet label={w('seen')} disabled={busy} onPress={() => put({ ...saved, unseen: false })} />}
      </Row>
      <Row>
        <Button id="web-watch-now" quiet label={w('now')} disabled={busy} onPress={() => work(() => lookAtPages(caseId))} />
        <Button id="web-watch-stop" quiet label={w('stop')} disabled={busy} onPress={() => put(null)} />
      </Row>
    </Card>
  );
  return (
    <Card id="web-watch" title={w('title')}>
      <Body>{w('intro')}</Body>
      {!form ? <Button id="web-watch-start" label={w('start')} onPress={() => { setText(firstWords(lines)); setForm(true); }} /> : <>
        <Field id="web-watch-words" label={w('field')} value={text} onChangeText={(x) => { setText(x); setFound(null); setProblem(null); }} autoCapitalize="none" />
        <Body>{w('sends')}</Body>
        <Row><Button id="web-watch-search" label={w(link ? 'openLink' : 'search')} disabled={busy || !text.trim()} onPress={search} /><Button id="web-watch-cancel" quiet label={w('cancel')} disabled={busy} onPress={() => put(null)} /></Row>
        {warn}
        {found && <Strong>{w('pick')}</Strong>}
        {found?.map((r, i) => <Tap key={r.id} id={`web-watch-pick-${i + 1}`} label={`${r.title}. ${r.host}`} onPress={() => { if (!busy) choose(r); }}><Strong>{r.title}</Strong><Body>{`${r.host} · ${w(r.trust)}`}</Body></Tap>)}
      </>}
    </Card>
  );
}

function Change({ change }: { change: WebWatch['changes'][number] }) {
  const { date, language } = useApp(), w = watchWords(language);
  return (
    <Fragment>
      <Body>{w('seenOn', { date: date(localDay(change.at)) })}</Body>
      {change.added.length > 0 && <><Status sign="+" words={w('added')} />{change.added.map((l, i) => <Quote key={i} id={`web-watch-added-${i + 1}`}>{l}</Quote>)}</>}
      {change.removed.length > 0 && <><Status sign="–" words={w('removed')} />{change.removed.map((l, i) => <Quote key={i} id={`web-watch-removed-${i + 1}`}>{l}</Quote>)}</>}
      {change.more > 0 && <Body>{w('more', { count: change.more })}</Body>}
    </Fragment>
  );
}

/** On the Updates screen: every watched page, those with a change first. */
export function WebWatchList({ go }: { go: (caseId: string) => void }) {
  const { date, language } = useApp(), w = watchWords(language), [rows, setRows] = useState<{ caseId: string; watch: WebWatch }[]>([]);
  const load = () => { session.run((v) => allWatches(v)).then(setRows).catch(() => undefined); };
  useEffect(load, []);
  useWatchNews(load);
  if (!rows.length) return null;
  return (
    <Card id="web-watches" title={w('list')}>
      {[...rows].sort((a, b) => Number(b.watch.unseen) - Number(a.watch.unseen)).map(({ caseId, watch }) => (
        <Tap key={caseId} id={`web-watch-${caseId}`} tone={watch.unseen ? 'attention' : 'card'} label={`${watch.title}. ${watch.unseen ? w('changed') : w('same', { date: date(localDay(watch.since)) })}`} onPress={() => go(caseId)}>
          <Strong>{watch.title}</Strong>
          <Status sign={watch.unseen ? '!' : '✓'} words={watch.unseen ? w('changed') : w('checked', { date: date(localDay(watch.checkedAt)) })} />
        </Tap>
      ))}
    </Card>
  );
}

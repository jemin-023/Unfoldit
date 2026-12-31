/** One saved paper: Answer, Evidence, Plan and History. Private pages are drawn natively via SealedPage, never as base64. */
import { noteLanguage } from '../i18n/languages';
import { mainClaim, type DocumentView, type Finding, type LineRef, type PageBox, type ReadClaim, type ReadLine } from '@unfoldit/core';
import type { OpenCase, RevisionRow, SavedDocument } from '@unfoldit/store';
import { addStep, claimStep } from '../case/plan';
import { AskCard, type Asking } from './ask';
import { PaperHelp } from './helper';
import { forgetAgent } from '../agent/session';
import { DatesCard } from './dates';
import { PlanPart } from './plan';
import { useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SealedPage } from '../../modules/vault/src/capture';
import { showAs } from '../capture';
import { matchPages, openPaper, typeLine, type PageMatch, type PaperPage } from '../case/document';
import { KNOWN, KNOWN_UP_TO } from '../case/example';
import type { Key } from '../i18n';
import { sayExplanation } from '../i18n/explain';
import { localDay, newId, session, useApp, useWork } from '../session';
import { colour } from '../theme';
import { Big, Body, Button, Card, Choices, Field, Notice, Page, Quote, Row, Status, Strong, Tap } from '../ui';
import { useTitle } from './home';
import { BackButton, LEVEL_SIGN } from './page';
import { WatchCard } from './watch';

type View4 = 'help' | 'answer' | 'evidence' | 'plan' | 'history';

const pageOfLine = (id: LineRef): string => id.split('/')[0] ?? '';

const fieldWords = (f: ReadClaim['label'], unknown: string, unread: string): string => {
  if (f.state === 'known') return f.value;
  if (f.state === 'unread') return unread;
  return unknown;
};

const claimHeadline = (c: ReadClaim, unread: string): string => {
  if (c.value.state === 'unread') return unread;
  return c.raw;
};

const findLine = (pages: readonly PaperPage[], ref: LineRef | null): { pageIndex: number; page: PaperPage; line: ReadLine } | null => {
  if (!ref) return null;
  const pid = pageOfLine(ref);
  for (let i = 0; i < pages.length; i += 1) {
    const p = pages[i]!;
    if (p.pageId !== pid && pid !== '') continue;
    const line = p.page.lines.find((l) => l.id === ref);
    if (line) return { pageIndex: i, page: p, line };
  }
  return null;
};

const findingText = (f: Finding, t: (k: Key, v?: Readonly<Record<string, string | number>>) => string, date: (iso: string) => string): { sign: string; text: string } => {
  switch (f.kind) {
    case 'weekday-mismatch':
      return { sign: '!', text: t('doc.finding.weekday', { written: f.written, date: date(f.date), actual: f.actual }) };
    case 'annex-missing':
      return { sign: '!', text: t('doc.finding.annex', { name: f.name }) };
    case 'page-missing':
      return {
        sign: '!',
        text: f.total !== null ? t('doc.finding.pageMissingOf', { expected: f.expected, total: f.total }) : t('doc.finding.pageMissing', { expected: f.expected }),
      };
    case 'page-order':
      return { sign: '?', text: t('doc.finding.pageOrder') };
    case 'page-repeated':
      return { sign: '?', text: t('doc.finding.pageRepeated') };
    case 'hidden-text-differs':
      return { sign: '!', text: t('doc.finding.hiddenDiffers') };
    case 'hidden-text-not-compared':
      return { sign: '?', text: t('doc.finding.hiddenNotCompared') };
    case 'table-misaligned':
      return { sign: '!', text: t('doc.finding.tableMisaligned') };
  }
};

export function DocumentCase({
  c,
  back: leave,
  reload,
  busy,
  message,
  say,
  work,
}: {
  c: OpenCase;
  back: () => void;
  reload: () => Promise<void>;
  busy: boolean;
  message: Key | null;
  say: (k: Key | null) => void;
  work: (f: () => Promise<void>) => void;
}) {
  const { t, date, language } = useApp(), titleOf = useTitle(), { width } = useWindowDimensions();
  const [tab, setTab] = useState<View4>('help');
  const [old, setOld] = useState<{ row: RevisionRow; documents: SavedDocument[] } | null>(null);
  const [asking, setAsking] = useState<Asking>({ typed: '', asked: null });
  const [pageIdx, setPageIdx] = useState(0);
  const [selectedLine, setSelectedLine] = useState<LineRef | null>(null);
  const [wide, setWide] = useState(false);
  const [typing, setTyping] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [sure, setSure] = useState(false);
  const [pictureFailed, setPictureFailed] = useState(false);
  const [ratio, setRatio] = useState<number | null>(null);

  useEffect(() => {
    const press = BackHandler.addEventListener('hardwareBackPress', () => {
      if (typing) { setTyping(false); return true; }
      if (old) { setOld(null); return true; }
      if (tab !== 'help') { setTab('help'); return true; }
      return false;
    });
    return () => press.remove();
  }, [old, typing, tab]);
  const back = () => (tab === 'help' ? leave() : setTab('help'));

  const opened = useMemo(
    () => (old ? openPaper(c, { view: old.row.evaluation.result as DocumentView, documents: old.documents }) : openPaper(c)),
    [c, old],
  );
  const { view, pages } = opened, matches = useMemo(() => matchPages(opened.pages), [opened]);
  const safePageIdx = pages.length === 0 ? 0 : Math.min(pageIdx, pages.length - 1);
  const currentPage = pages[safePageIdx] ?? null;

  useEffect(() => {
    setPictureFailed(false);
    setRatio(null);
  }, [currentPage?.documentId, currentPage?.fileId, currentPage?.filePage]);

  const jumpToLine = (ref: LineRef | null) => {
    if (!ref) { setTab('evidence'); return; }
    const hit = findLine(pages, ref);
    if (hit) {
      setPageIdx(hit.pageIndex);
      setSelectedLine(hit.line.id);
    } else {
      setSelectedLine(ref);
    }
    setTyping(false);
    setTab('evidence');
  };

  const live = old === null;
  const primaryClaim = mainClaim(view);
  const mainText = primaryClaim ? view.sections.find((x) => x.block.id === primaryClaim.block)?.block.text : undefined;
  const meaning = view.sections.flatMap((x) => (x.explanation.state === 'explained' ? sayExplanation(language, x.explanation) : []));
  const sourceRef = view.source ?? primaryClaim?.lines[0] ?? null;
  const sourceHit = findLine(pages, sourceRef);
  const activeLine = currentPage ? (currentPage.page.lines.find((l) => l.id === selectedLine) ?? null) : null;
  const marks: PageBox[] = activeLine ? [activeLine.box] : [];
  const pageWidth = Math.max(200, (width - 40) * (wide ? 2 : 1));
  const pageHeight = ratio ? Math.round(pageWidth * ratio) : Math.round(pageWidth * 1.41);

  const saveTyped = () => {
    if (!currentPage || !activeLine || !typedText.trim()) return;
    work(async () => {
      const args = typeLine(c, { line: activeLine.id, pageId: currentPage.pageId, box: activeLine.box, text: typedText });
      const res = await session.run((v) => v.savePages(args.caseId, args.expected, args.changed, args.change));
      if (!res.ok) {
        await reload();
        say('common.conflict');
        return;
      }
      setTyping(false);
      setTypedText('');
      await reload();
    });
  };

  const pageSections = currentPage
    ? view.sections.filter((sec) => sec.block.lines.some((id) => pageOfLine(id) === currentPage.pageId))
    : [];
  const cov = view.coverage;
  const hasUnreadOrGaps = cov.unread + cov.uncertain + cov.gaps > 0;
  const hiddenKey: Key = view.hidden === 'compared' ? 'doc.hiddenCompared' : view.hidden === 'partly' ? 'doc.hiddenPartly' : 'doc.hiddenPictureOnly';
  const statusSign = view.status === 'read' ? '✓' : view.status === 'partly-read' ? '◐' : '▨';

  if (tab === 'help') {
    const known = primaryClaim?.value.state === 'known' && primaryClaim.value.value.type === 'date' ? date(primaryClaim.value.value.value) : primaryClaim ? claimHeadline(primaryClaim, t('doc.claimUnread')) : null;
    const label = primaryClaim?.label.state === 'known' ? primaryClaim.label.value : null;
    return (
      <PaperHelp key={`${c.id}:${c.revision}`} caseId={c.id} revision={c.revision} title={titleOf(c)} back={leave} view={view} pages={pages.map((p) => p.page)}
        details={() => setTab('answer')} see={() => setTab('evidence')} openLine={jumpToLine}
        main={known && label ? `${label}: ${known}` : known}
        warnings={[...(hasUnreadOrGaps ? [t('simple.partly')] : []), ...view.findings.filter((f) => f.kind !== 'hidden-text-not-compared').map((f) => findingText(f, t, date).text), ...(c.events.some((e) => e.outcome === 'reviewed') ? [t('doc.news')] : [])]} />
    );
  }

  return (
    <Page key={`${tab}-${old?.row.revision ?? 'now'}`} title={titleOf(c)} eyebrow={t('cases.paperTag')}>
      <Row>
        <BackButton back={back} />
        {old && <Button id="latest" label={t('case.latest')} onPress={() => setOld(null)} />}
      </Row>
      {old && <Notice id="old-version">{t('case.old', { number: old.row.revision })}</Notice>}
      {message && <Notice>{t(message)}</Notice>}

      <Choices
        id="view"
        role="tab"
        chosen={tab}
        onChoose={(k) => { setTab(k); setTyping(false); if (k === 'history') setOld(null); }}
        items={(['answer', 'evidence', 'plan', 'history'] as const).map((key) => ({ key, label: t(`case.${key}`) }))}
      />

      {tab === 'answer' && (
        <>
          {live && c.events.filter((e) => e.outcome === 'reviewed').slice(-3).reverse().map((e, i) => (
            <Card key={e.key} id={`doc-news-${i}`} tone="attention" eyebrow={t('doc.news')}>
              <Strong>{e.release.title}</Strong>
              <Body>{t('doc.newsDate', { date: date(e.release.published) })}</Body>
              <Body>{e.release.note[noteLanguage(language)]}</Body>
              <Status sign="?" words={t('doc.newsLimit')} />
            </Card>
          ))}
          {matches.map((m) => <MatchCard key={m.page} m={m} many={pages.length > 1} />)}

          <Card id="doc-answer" tone={view.attention ? 'attention' : 'good'} eyebrow={t('doc.mainFinding')}>
            {primaryClaim ? (
              <>
                <Big id="doc-headline">{primaryClaim.kind === 'date' && primaryClaim.value.state === 'known' && primaryClaim.value.value.type === 'date' ? date(primaryClaim.value.value.value) : claimHeadline(primaryClaim, t('doc.claimUnread'))}</Big>
                {primaryClaim.label.state !== 'absent' && <Body id="doc-claim-label">{t('doc.claimSourceLabel', { label: fieldWords(primaryClaim.label, t('doc.claimUnknown'), t('doc.claimUnread')) })}</Body>}
                {primaryClaim.group.state !== 'absent' && <Body id="doc-claim-group">{t('doc.claimSourceGroup', { group: fieldWords(primaryClaim.group, t('doc.claimUnknown'), t('doc.claimUnread')) })}</Body>}
              </>
            ) : (
              <>
                <Big id="doc-headline">{t(`doc.status.${view.status}` as Key)}</Big>
                <Body id="doc-no-finding">{t('doc.noFinding')}</Body>
              </>
            )}
            <Status id="doc-status" sign={statusSign} words={t(`doc.status.${view.status}` as Key)} />
            <Status id="doc-level" sign={LEVEL_SIGN[view.level]} words={t(`level.${view.level}`)} />
            <Body id="doc-as-of">{t('doc.asOf', { date: date(view.asOf) })}</Body>
          </Card>

          {view.findings.filter((f) => f.kind !== 'hidden-text-not-compared').map((f, i) => {
            const said = findingText(f, t, date);
            return (
              <Card key={`${f.kind}-${i}`} id={`doc-finding-${i}`} tone="attention">
                <Status sign={said.sign} words={said.text} />
              </Card>
            );
          })}

          {meaning.length > 0 && (
            <Card id="doc-meaning" eyebrow={t('doc.meaning')}>
              {meaning.slice(0, 6).map((m, i) => <Pressable key={i} testID={`doc-meaning-${i + 1}`} accessibilityRole="button" accessibilityHint={t('doc.openEvidence')} onPress={() => jumpToLine(m.lines[0] ?? null)}><Body>{`${i + 1}. ${m.text}`}</Body></Pressable>)}
              {meaning.length > 6 && <Body>{t('doc.meaningMore', { count: meaning.length - 6 })}</Body>}
            </Card>
          )}

          <AskCard view={view} pages={pages} asking={asking} set={setAsking} open={jumpToLine} />

          <Card id="doc-not-decision" tone="card">
            <Status sign="○" words={t('doc.notDecision')} />
            <Status id="doc-comparison-not-run" sign="○" words={t('doc.comparisonNotRun')} />
          </Card>

          {sourceHit && (
            <Tap
              id="doc-source-line"
              label={`${t('doc.sourceLine')}. ${t('doc.page', { number: sourceHit.page.position + 1 })}. ${t('doc.openEvidence')}`}
              onPress={() => jumpToLine(sourceHit.line.id)}
            >
              <Strong>{`${t('doc.sourceLine')} · ${t('doc.page', { number: sourceHit.page.position + 1 })}`}</Strong>
              {sourceHit.line.state === 'uncertain' && <Status sign="?" words={t('doc.uncertain')} />}
              {sourceHit.line.state === 'unread' && <Status sign="▨" words={t('doc.unread')} />}
              <Quote id="doc-source-quote">{mainText ?? sourceHit.line.text ?? t('doc.unread')}</Quote>
              <Status sign="›" words={t('doc.openEvidence')} />
            </Tap>
          )}

          <Card id="doc-next-action" eyebrow={t('du.next')}>
            <Strong id="doc-action-text">{t(`doc.action.${view.action}` as Key)}</Strong>
            {view.action !== 'none-needed' && (sourceRef || view.ask) && (
              <Button
                id="doc-open-action"
                quiet
                label={t('doc.openEvidence')}
                onPress={() => {
                  if (sourceRef) jumpToLine(sourceRef);
                  else if (view.ask) {
                    const idx = pages.findIndex((p) => p.pageId === view.ask!.pageId);
                    if (idx >= 0) setPageIdx(idx);
                    setTab('evidence');
                  }
                }}
              />
            )}
          </Card>

          {view.warning !== 'not-a-decision' && <Card id="doc-warning-card" tone="attention" eyebrow={t('doc.warnings')}>
            <Status id="doc-warning" sign="!" words={t(`doc.warning.${view.warning}` as Key)} />
          </Card>}

          {live && (
            <>
              <WatchCard c={c} changed={() => work(reload)} />
              <Button id="pin" quiet label={t(c.pinned ? 'cases.unpin' : 'cases.pin')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.pin(c.id, !c.pinned)); await reload(); })} />
              {sure ? (
                <Card tone="errorCard">
                  <Strong>{t('case.deleteAsk')}</Strong>
                  <Row>
                    <Button id="delete-yes" danger label={t('case.deleteYes')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.deleteCase(c.id)); forgetAgent(c.id); leave(); })} />
                    <Button id="delete-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} />
                  </Row>
                </Card>
              ) : (
                <Button id="delete" quiet label={t('case.delete')} onPress={() => setSure(true)} />
              )}
            </>
          )}
        </>
      )}

      {tab === 'evidence' && (
        <>
          <Card id="doc-coverage" tone={hasUnreadOrGaps ? 'attention' : 'good'} title={t('doc.coverageTitle')}>
            <Status
              id="doc-coverage-status"
              sign={hasUnreadOrGaps ? '▨' : '✓'}
              words={
                hasUnreadOrGaps
                  ? t('doc.coverageCounts', { seen: cov.seen, uncertain: cov.uncertain, unread: cov.unread, gaps: cov.gaps })
                  : t('doc.coverageAll', { seen: cov.seen })
              }
            />
            <Body id="doc-hidden-status">{t(hiddenKey)}</Body>
            {!matches.length && <Body id="doc-match-none">{`${t('doc.match.unknown')} ${t('doc.match.limit', { date: date(KNOWN_UP_TO) })}`}</Body>}
          </Card>

          {pages.length > 1 && (
            <Choices
              id="doc-page"
              chosen={String(safePageIdx)}
              onChoose={(k) => { setPageIdx(Number(k)); setSelectedLine(null); setTyping(false); }}
              items={pages.map((p, i) => ({ key: String(i), label: t('doc.page', { number: i + 1 }) }))}
            />
          )}

          {currentPage && (
            <>
              <Card id="doc-picture-card" eyebrow={t('doc.pageOf', { number: safePageIdx + 1, count: pages.length })}>
                {currentPage.fileId === null ? (
                  <Notice id="doc-no-picture">{t('doc.noPicture')}</Notice>
                ) : pictureFailed ? (
                  <Notice id="doc-picture-failed">{t('doc.pictureFailed')}</Notice>
                ) : (
                  <>
                    <ScrollView horizontal testID="doc-page-scroll">
                      <View style={[s.pictureWrap, { width: pageWidth, height: pageHeight }]}>
                        <SealedPage
                          testID="doc-sealed-page"
                          fileId={currentPage.fileId}
                          page={currentPage.filePage}
                          transform={showAs(currentPage.transform)}
                          marks={marks}
                          style={{ width: pageWidth, height: pageHeight }}
                          onDrawn={(e) => {
                            const { width: pw, height: ph } = e.nativeEvent;
                            if (pw > 0 && ph > 0) setRatio(ph / pw);
                          }}
                          onFailed={() => setPictureFailed(true)}
                        />
                      </View>
                    </ScrollView>
                    <Choices
                      id="doc-zoom"
                      chosen={wide ? 'bigger' : 'smaller'}
                      onChoose={(k) => setWide(k === 'bigger')}
                      items={[{ key: 'smaller', label: t('page.smaller') }, { key: 'bigger', label: t('page.bigger') }]}
                    />
                  </>
                )}
              </Card>

              {activeLine && (
                <Card
                  id="doc-selected-line"
                  tone={activeLine.state === 'read' ? 'good' : 'attention'}
                  eyebrow={t('page.selected', { number: activeLine.number })}
                >
                  <Strong>{t('page.quote')}</Strong>
                  <Quote id="doc-selected-quote">{activeLine.text ?? t('doc.unread')}</Quote>
                  {activeLine.source === 'user' && <Status id="doc-selected-typed" sign="✎" words={t('doc.typedByYou')} />}
                  {activeLine.state === 'uncertain' && <Status sign="?" words={t('doc.uncertain')} />}
                  {activeLine.state === 'unread' && <Status sign="▨" words={t('doc.unread')} />}
                  {activeLine.readings.length > 0 && (
                    <>
                      <Strong>{t('doc.readings')}</Strong>
                      {activeLine.readings.map((r, ri) => (
                        <Body key={`${r.from}-${ri}`}>{`${r.from}: “${r.text}”`}</Body>
                      ))}
                    </>
                  )}
                  <Body>{t('page.original')}</Body>
                  {live && !typing && (
                    <Button
                      id="doc-type-open"
                      quiet
                      label={t('doc.typeLine')}
                      onPress={() => { setTypedText(activeLine.text ?? ''); setTyping(true); }}
                    />
                  )}
                  {live && typing && (
                    <View style={s.typeBox}>
                      <Field id="doc-type-input" label={t('doc.typeLabel')} value={typedText} onChangeText={setTypedText} />
                      <Row>
                        <Button id="doc-type-save" label={t('doc.typeSave')} disabled={busy || !typedText.trim()} onPress={saveTyped} />
                        <Button id="doc-type-cancel" quiet label={t('common.cancel')} onPress={() => setTyping(false)} />
                      </Row>
                    </View>
                  )}
                </Card>
              )}

              {pageSections.length > 0 && (
                <>
                  <Strong>{t('doc.sections')}</Strong>
                  {pageSections.map((sec, si) => {
                    const exp = sec.explanation;
                    if (exp.state === 'explained') {
                      const items = sayExplanation(language, exp);
                      return (
                        <Card key={sec.block.id} id={`doc-section-${si}`} tone="good">
                          <Status sign={LEVEL_SIGN.explained} words={t('level.explained')} />
                          {items.map((item, ji) => (
                            <Tap
                              key={ji}
                              id={`doc-exp-${si}-${ji}`}
                              tone="card"
                              label={item.text}
                              onPress={() => { if (item.lines[0]) jumpToLine(item.lines[0]); }}
                            >
                              <Body>{item.text}</Body>
                              <Status sign="›" words={t('doc.showOriginal')} />
                            </Tap>
                          ))}
                        </Card>
                      );
                    }
                    return (
                      <Card key={sec.block.id} id={`doc-section-${si}`} tone="attention">
                        <Status sign="?" words={t('doc.notExplained')} />
                        <Body>{t(`doc.notExplained.${exp.why}` as Key)}</Body>
                        {sec.block.lines[0] && (
                          <Button id={`doc-orig-${si}`} quiet label={t('doc.showOriginal')} onPress={() => jumpToLine(sec.block.lines[0]!)} />
                        )}
                      </Card>
                    );
                  })}
                </>
              )}

              <Strong>{t('doc.claims')}</Strong>
              {currentPage.claims.length === 0 ? (
                <Card><Body>{t('doc.noClaims')}</Body></Card>
              ) : (
                currentPage.claims.map((cl, ci) => (
                  <Tap
                    key={cl.id}
                    id={`doc-claim-${ci}`}
                    tone={cl.value.state === 'unread' ? 'attention' : 'card'}
                    label={claimHeadline(cl, t('doc.claimUnread'))}
                    onPress={() => { if (cl.lines[0]) jumpToLine(cl.lines[0]); }}
                  >
                    <Strong>{claimHeadline(cl, t('doc.claimUnread'))}</Strong>
                    <Body>{t('doc.claimSourceLabel', { label: fieldWords(cl.label, t('doc.claimUnknown'), t('doc.claimUnread')) })}</Body>
                    <Body>{t('doc.claimSourceGroup', { group: fieldWords(cl.group, t('doc.claimUnknown'), t('doc.claimUnread')) })}</Body>
                    <Body>{t('doc.claimSourcePeriod', { period: fieldWords(cl.period, t('doc.claimUnknown'), t('doc.claimUnread')) })}</Body>
                  </Tap>
                ))
              )}

              <Strong>{t('doc.lines')}</Strong>
              {currentPage.page.lines.map((l) => {
                const words = l.text ?? t('doc.unread');
                const selected = activeLine?.id === l.id;
                return (
                  <Tap
                    key={l.id}
                    id={`doc-line-${safePageIdx + 1}-${l.number}`}
                    tone={selected ? 'good' : l.state !== 'read' ? 'attention' : 'card'}
                    label={`${t('page.line', { number: l.number })}. ${words}`}
                    onPress={() => { setSelectedLine(l.id); setTyping(false); }}
                  >
                    <Strong>{t('page.line', { number: l.number })}</Strong>
                    {l.source === 'user' && <Status sign="✎" words={t('doc.typedByYou')} />}
                    {l.state === 'read' ? (
                      <Quote>{words}</Quote>
                    ) : l.state === 'uncertain' ? (
                      <>
                        <Status sign="?" words={t('doc.uncertain')} />
                        {l.text && <Quote>{l.text}</Quote>}
                      </>
                    ) : (
                      <Status sign="▨" words={words} />
                    )}
                  </Tap>
                );
              })}
            </>
          )}
        </>
      )}

      {tab === 'plan' && <DocumentPlan view={view} c={c} pages={pages} live={live} open={jumpToLine} />}

      {tab === 'history' && (
        <DocumentHistory
          c={c}
          openOld={(row) =>
            work(async () => {
              const documents = await session.run((v) => v.documentsAt(c.id, row.revision));
              setOld({ row, documents });
              setTab('evidence');
            })
          }
        />
      )}
    </Page>
  );
}

function MatchCard({ m: { page, match }, many }: { m: PageMatch; many: boolean }) {
  const { t, date } = useApp(), day = (id: string) => date(KNOWN.find((k) => k.id === id)!.issued);
  return (
    <Card id={`doc-match-${page + 1}`} tone={match.kind === 'same' ? 'good' : 'attention'} eyebrow={many ? `${t('doc.match.title')} · ${t('doc.page', { number: page + 1 })}` : t('doc.match.title')}>
      {match.kind === 'same' && <Status sign="=" words={t('doc.match.same', { date: day(match.version) })} />}
      {match.kind === 'different' && <Status sign="!" words={t('doc.match.different', { date: day(match.version) })} />}
      {match.kind === 'different' && match.differences.map((d, i) => (
        <View key={i} testID={`doc-difference-${i}`} style={s.dateItem}>
          <Strong>{t('doc.match.known')}</Strong>{d.known ? <Quote>{d.known}</Quote> : <Body>{t('doc.match.notThere')}</Body>}
          <Strong>{t('doc.match.seen')}</Strong>{d.seen ? <Quote>{d.seen}</Quote> : <Body>{t('doc.match.notThere')}</Body>}
        </View>
      ))}
      {match.kind === 'unsure' && <Status sign="▨" words={t('doc.match.unsure', { date: day(match.version) })} />}
      {match.kind === 'unsure' && match.unread.map((u, i) => <Quote key={i}>{u === '▨' ? t('doc.unread') : u}</Quote>)}
      {match.kind === 'several' && <Status sign="?" words={t('doc.match.several', { dates: match.versions.map(day).join(', ') })} />}
      <Body>{t('doc.match.limit', { date: date(KNOWN_UP_TO) })}</Body>
    </Card>
  );
}

function DocumentPlan({ view, c, pages, live, open }: { view: DocumentView; c: OpenCase; pages: readonly PaperPage[]; live: boolean; open: (line: LineRef) => void }) {
  const { t } = useApp(), { busy, message, work } = useWork(), [added, setAdded] = useState(0);
  const dates = view.claims.filter((cl) => cl.kind === 'date');
  const add = (d: ReadClaim) => work(async () => {
    const hit = findLine(pages, d.lines[0] ?? null);
    const words = d.label.state === 'known' ? d.label.value : claimHeadline(d, t('doc.claimUnread'));
    const step = claimStep(`own-${newId()}`, d, words, hit ? { id: hit.page.documentId, line: hit.page.page.lines.indexOf(hit.line) + 1 } : null);
    if (step) await session.run((v) => addStep(v, c.id, step));
    setAdded((n) => n + 1);
  });
  return (
    <>
      {message && <Notice>{t(message)}</Notice>}
      <Card id="doc-plan-dates" title={t('doc.planTitle')}>
        {dates.length === 0 ? (
          <Body id="doc-no-dates">{t('doc.noDates')}</Body>
        ) : (
          dates.map((d, i) => (
            <View key={d.id} testID={`doc-date-${i}`} style={s.dateItem}>
              <Strong>{claimHeadline(d, t('doc.claimUnread'))}</Strong>
              <Body>{t('doc.claimSourceLabel', { label: fieldWords(d.label, t('doc.claimUnknown'), t('doc.claimUnread')) })}</Body>
              {live && d.value.state === 'known' && <Button id={`doc-date-add-${i}`} quiet label={t('steps.ownFromPaper')} disabled={busy} onPress={() => add(d)} />}
            </View>
          ))
        )}
      </Card>
      {live ? <PlanPart key={added} c={c} view={view} openDate={open} /> : <DatesCard view={view} steps={[]} facts={{}} open={open} />}
    </>
  );
}

function DocumentHistory({ c, openOld }: { c: OpenCase; openOld: (row: RevisionRow) => void }) {
  const { t, date } = useApp(), { message, work } = useWork();
  const [rows, setRows] = useState<RevisionRow[]>([]);
  useEffect(() => { work(async () => setRows(await session.run((v) => v.history(c.id)))); }, [c]);

  const said = ({ note: n }: RevisionRow): string => {
    if (n.kind === 'created') return t('doc.historyCreated');
    if (n.kind === 'source-news') return t('doc.historyNews');
    if (n.kind === 'pages' && n['action'] === 'typed') return t('doc.historyTyped');
    if (n.kind === 'pages') return t('doc.historyPages');
    return t('doc.historyPages');
  };

  return (
    <>
      {message && <Notice>{t(message)}</Notice>}
      {rows.map((r) => {
        const res = r.evaluation.result as DocumentView;
        return (
          <Card key={r.revision} id={`version-${r.revision}`} eyebrow={`${t('history.version', { number: r.revision })} · ${date(localDay(r.createdAt))}`}>
            <Strong>{said(r)}</Strong>
            <Body id={`version-${r.revision}-result`}>{t('doc.historyResult', { status: t(`doc.status.${res.status}` as Key) })}</Body>
            {r.revision !== c.revision && <Button id={`version-${r.revision}-open`} quiet label={t('history.open')} onPress={() => openOld(r)} />}
          </Card>
        );
      })}
    </>
  );
}

const s = StyleSheet.create({
  pictureWrap: { borderWidth: 1, borderColor: colour.line, backgroundColor: colour.card, borderRadius: 6, overflow: 'hidden' },
  typeBox: { gap: 8, paddingTop: 6 },
  dateItem: { gap: 2, paddingVertical: 4 },
});

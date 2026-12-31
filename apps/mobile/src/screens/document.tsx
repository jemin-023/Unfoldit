/** One saved paper: Answer, Evidence, Plan and History. Private pages are drawn natively via SealedPage, never as base64. */
import { noteLanguage } from '../i18n/languages';
import { mainClaim, type DocumentView, type Finding, type LineRef, type PageBox, type ReadClaim, type ReadLine } from '@unfoldit/core';
import type { OpenCase, RevisionRow, SavedDocument } from '@unfoldit/store';
import { addStep, claimStep } from '../case/plan';
import { AskCard, type Asking } from './ask';
import { AutomationPrompt } from './automation';
import { PaperHelp } from './helper';
import { configuredAgentHost } from '../agent/gateway';
import { forgetAgent } from '../agent/session';
import { DatesCard } from './dates';
import { PlanPart } from './plan';
import { useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { AlertIcon, ChevronDown, ChevronLeft, ChevronRight, FileIcon, InfoIcon, PinIcon, PlusIcon, TrashIcon } from '../icons';
import { SealedPage } from '../../modules/vault/src/capture';
import { showAs } from '../capture';
import { matchPages, openPaper, typeLine, type PageMatch, type PaperPage } from '../case/document';
import { KNOWN, KNOWN_UP_TO } from '../case/example';
import type { Key } from '../i18n';
import { sayExplanation } from '../i18n/explain';
import { localDay, newId, session, useApp, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { ScreenMotion } from '../motion';
import { Big, Body, Button, Card, Choices, Field, Notice, Page, Quote, Row, Status, Strong, Tap } from '../ui';
import { useTitle } from './home';
import { BackButton, LEVEL_SIGN } from './page';
import { WatchCard } from './watch';
import { WebWatchCard } from './web-watch';

type View4 = 'answer' | 'evidence' | 'plan' | 'history';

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
  back,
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
  const [tab, setTab] = useState<View4>('answer');
  const [old, setOld] = useState<{ row: RevisionRow; documents: SavedDocument[] } | null>(null);
  const [asking, setAsking] = useState<Asking>({ typed: '', asked: null });
  const [pageIdx, setPageIdx] = useState(0);
  const [aiOpen, setAiOpen] = useState(false);
  const [unexpOpen, setUnexpOpen] = useState(false);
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
      return false;
    });
    return () => press.remove();
  }, [old, typing]);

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
  const firstLines = pages[0]?.page.lines.flatMap((l) => (l.text ? [l.text] : [])) ?? [];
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

  if (aiOpen && configuredAgentHost && live) {
    const known = primaryClaim?.value.state === 'known' && primaryClaim.value.value.type === 'date' ? date(primaryClaim.value.value.value) : primaryClaim ? claimHeadline(primaryClaim, t('doc.claimUnread')) : null;
    const label = primaryClaim?.label.state === 'known' ? primaryClaim.label.value : null;
    return (
      <PaperHelp key={`${c.id}:${c.revision}`} caseId={c.id} revision={c.revision} title={titleOf(c)} back={() => setAiOpen(false)} view={view} pages={pages.map((p) => p.page)}
        details={() => setAiOpen(false)} see={() => { setAiOpen(false); setTab('evidence'); }} openLine={(ref) => { setAiOpen(false); jumpToLine(ref); }}
        main={known && label ? `${label}: ${known}` : known}
        warnings={[...(hasUnreadOrGaps ? [t('simple.partly')] : []), ...view.findings.filter((f) => f.kind !== 'hidden-text-not-compared').map((f) => findingText(f, t, date).text), ...(c.events.some((e) => e.outcome === 'reviewed') ? [t('doc.news')] : [])]} />
    );
  }

  return (
    <ScrollView key={`${old?.row.revision ?? 'now'}`} style={s.fill} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={s.docHeader}>
        <View style={s.docTopBar}>
          <Pressable testID="back" accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={back} style={s.backCircle} hitSlop={8}>
            <ChevronLeft size={21} color="#FFFFFF" />
          </Pressable>
          <View style={s.docTagPill}>
            <Text style={s.docTagText}>{t('cases.paperTag').toUpperCase()}</Text>
          </View>
        </View>
        <Text numberOfLines={3} accessibilityRole="header" style={s.docHeadline}>{titleOf(c)}</Text>
        <View style={s.docTabs} accessibilityRole="tablist">
          {(['answer', 'evidence', 'plan', 'history'] as const).map((key) => {
            const active = tab === key;
            return (
              <Pressable
                key={key} testID={`view-${key}`} accessibilityRole="tab"
                accessibilityLabel={t(`case.${key}`)} accessibilityState={{ selected: active }}
                onPress={() => { setTab(key); setTyping(false); if (key === 'history') setOld(null); }}
                style={[s.docTab, active && s.docTabOn]}
              >
                <Text numberOfLines={1} style={[s.docTabText, active && s.docTabTextOn]}>{t(`case.${key}`)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={s.docBody}>
      {old && <Button id="latest" label={t('case.latest')} onPress={() => setOld(null)} />}
      {old && <Notice id="old-version">{t('case.old', { number: old.row.revision })}</Notice>}
      {message && <Notice>{t(message)}</Notice>}

      <ScreenMotion key={`${tab}-${old?.row.revision ?? 'now'}`} direction="up">
      <View style={s.docStack}>
      {tab === 'answer' && (
        <>
          {live && <WebWatchCard caseId={c.id} place="top" lines={firstLines} />}
          {live && <AutomationPrompt />}
          {live && c.events.filter((e) => e.outcome === 'reviewed').slice(-3).reverse().map((e, i) => (
            <Card key={e.key} id={`doc-news-${i}`} tone="attention" eyebrow={t('doc.news')}>
              <Strong>{e.release.title}</Strong>
              <Body>{t('doc.newsDate', { date: date(e.release.published) })}</Body>
              <Body>{e.release.note[noteLanguage(language)]}</Body>
              <Status sign="?" words={t('doc.newsLimit')} />
            </Card>
          ))}

          {/* 1. Calm Hero Finding Card */}
          <View testID="doc-answer" style={[s.heroCard, view.attention ? s.heroWarn : s.heroGood]}>
            <Text style={[s.heroEyebrow, { color: view.attention ? colour.attentionText : colour.goodText }]}>
              {t('doc.mainFinding').toUpperCase()}
            </Text>
            {primaryClaim ? (
              <>
                <Text testID="doc-headline" accessibilityRole="header" style={s.heroValue}>
                  {primaryClaim.kind === 'date' && primaryClaim.value.state === 'known' && primaryClaim.value.value.type === 'date'
                    ? date(primaryClaim.value.value.value)
                    : claimHeadline(primaryClaim, t('doc.claimUnread'))}
                </Text>
                {primaryClaim.label.state === 'known' && (
                  <Text testID="doc-claim-label" style={s.heroSub}>{primaryClaim.label.value}</Text>
                )}
                {primaryClaim.group.state === 'known' && (
                  <Text testID="doc-claim-group" style={s.heroMetaLine}>{`For: ${primaryClaim.group.value}`}</Text>
                )}
              </>
            ) : (
              <>
                <Text testID="doc-headline" accessibilityRole="header" style={s.heroValue}>
                  {t(`doc.status.${view.status}` as Key)}
                </Text>
                <Text testID="doc-no-finding" style={s.heroSub}>{t('doc.noFinding')}</Text>
              </>
            )}
            <View style={s.heroFooter}>
              <View style={s.heroPills}>
                <Status id="doc-status" sign={statusSign} words={t(`doc.status.${view.status}` as Key)} />
                <Status id="doc-level" sign={LEVEL_SIGN[view.level]} words={t(`level.${view.level}`)} />
              </View>
              <Text testID="doc-as-of" style={s.heroDate}>{t('doc.asOf', { date: date(view.asOf) })}</Text>
            </View>
          </View>

          {/* 2. Compact Side-by-Side Comparison Alert (if matched against official notice) */}
          {matches.map((m) => <MatchCard key={m.page} m={m} many={pages.length > 1} />)}

          {/* 3. Clean Findings (if any) */}
          {view.findings.filter((f) => f.kind !== 'hidden-text-not-compared').map((f, i) => {
            const said = findingText(f, t, date);
            return (
              <View key={`${f.kind}-${i}`} testID={`doc-finding-${i}`} style={s.quietAlert}>
                <AlertIcon size={15} color={colour.attentionText} />
                <Text style={s.quietAlertText}>{said.text}</Text>
              </View>
            );
          })}

          {/* 4. Clean What It Means Card with Hairlines */}
          {meaning.length > 0 && (
            <View testID="doc-meaning" style={s.cleanCard}>
              <Text style={s.groupEyebrow}>{t('doc.meaning').toUpperCase()}</Text>
              {meaning.slice(0, 6).map((m, i) => (
                <Pressable
                  key={i} testID={`doc-meaning-${i + 1}`} accessibilityRole="button"
                  accessibilityHint={t('doc.openEvidence')}
                  onPress={() => jumpToLine(m.lines[0] ?? null)}
                  style={({ pressed }) => [s.meaningRow, i > 0 && s.rowBorder, pressed && s.dim]}
                >
                  <View style={s.meaningNum}><Text style={s.meaningNumText}>{i + 1}</Text></View>
                  <Text style={s.meaningText}>{m.text}</Text>
                </Pressable>
              ))}
              {meaning.length > 6 && <Text style={s.metaMuted}>{t('doc.meaningMore', { count: meaning.length - 6 })}</Text>}
            </View>
          )}

          {/* 5. Clean Source Quote Card */}
          {sourceHit && (
            <Pressable
              testID="doc-source-line" accessibilityRole="button"
              accessibilityLabel={`${t('doc.sourceLine')}. ${t('doc.page', { number: sourceHit.page.position + 1 })}. ${t('doc.openEvidence')}`}
              onPress={() => jumpToLine(sourceHit.line.id)}
              style={({ pressed }) => [s.sourceCard, pressed && s.dim]}
            >
              <View style={s.sourceTop}>
                <FileIcon size={15} color={colour.teal} />
                <Text style={s.sourceTitle}>{`${t('doc.sourceLine')} · ${t('doc.page', { number: sourceHit.page.position + 1 })}`}</Text>
              </View>
              <View style={s.quoteBlock}>
                <Text testID="doc-source-quote" style={s.quoteText}>{mainText ?? sourceHit.line.text ?? t('doc.unread')}</Text>
              </View>
              <View style={s.sourceLink}>
                <Text style={s.sourceLinkText}>{t('doc.openEvidence')}</Text>
                <ChevronRight size={15} color={colour.teal} />
              </View>
            </Pressable>
          )}

          {/* 6. Next Step Card */}
          <View testID="doc-next-action" style={s.cleanCard}>
            <Text style={s.groupEyebrow}>{t('du.next').toUpperCase()}</Text>
            <Text testID="doc-action-text" style={s.nextText}>{t(`doc.action.${view.action}` as Key)}</Text>
            {view.action !== 'none-needed' && (sourceRef || view.ask) && (
              <Button
                id="doc-open-action" quiet label={t('doc.openEvidence')}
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
          </View>

          {/* 7. Ask this paper */}
          <AskCard view={view} pages={pages} asking={asking} set={setAsking} open={jumpToLine} />
          {configuredAgentHost && live && <Button id="open-ai-help" label={t('simple.askThis')} onPress={() => setAiOpen(true)} />}

          {/* 8. Quiet Disclaimer Note */}
          <View testID="doc-not-decision" style={s.quietInfo}>
            <InfoIcon size={15} color={colour.soft} />
            <Text style={s.quietInfoText}>{`${t('doc.notDecision')} · ${t('doc.comparisonNotRun')}`}</Text>
          </View>

          {view.warning !== 'not-a-decision' && (
            <View testID="doc-warning-card" style={s.quietAlert}>
              <AlertIcon size={15} color={colour.attentionText} />
              <Text testID="doc-warning" style={s.quietAlertText}>{t(`doc.warning.${view.warning}` as Key)}</Text>
            </View>
          )}

          {/* 9. Watch + Compact Side-by-Side Pin / Delete */}
          {live && (
            <View style={s.footerSection}>
              <WatchCard c={c} changed={() => work(reload)} />
              <WebWatchCard caseId={c.id} place="end" lines={firstLines} />
              {sure ? (
                <Card tone="errorCard">
                  <Strong>{t('case.deleteAsk')}</Strong>
                  <Row>
                    <Button id="delete-yes" danger label={t('case.deleteYes')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.deleteCase(c.id)); forgetAgent(c.id); back(); })} />
                    <Button id="delete-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} />
                  </Row>
                </Card>
              ) : (
                <View style={s.footerActions}>
                  <Pressable
                    testID="pin" accessibilityRole="button" disabled={busy}
                    onPress={() => work(async () => { await session.run((v) => v.pin(c.id, !c.pinned)); await reload(); })}
                    style={({ pressed }) => [s.footerBtn, pressed && s.dim]}
                  >
                    <PinIcon size={15} color={c.pinned ? colour.teal : colour.soft} />
                    <Text style={[s.footerBtnText, c.pinned && { color: colour.teal }]}>{t(c.pinned ? 'cases.unpin' : 'cases.pin')}</Text>
                  </Pressable>
                  <Pressable
                    testID="delete" accessibilityRole="button"
                    onPress={() => setSure(true)}
                    style={({ pressed }) => [s.footerBtn, s.footerDanger, pressed && s.dim]}
                  >
                    <TrashIcon size={15} color={colour.error} />
                    <Text style={[s.footerBtnText, { color: colour.error }]}>{t('case.delete')}</Text>
                  </Pressable>
                </View>
              )}
            </View>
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
                  <Quote id="doc-selected-quote">{activeLine.text ?? t('doc.unread')}</Quote>
                  {activeLine.source === 'user' && <Status id="doc-selected-typed" sign="✎" words={t('doc.typedByYou')} />}
                  {activeLine.state === 'unread' && <Status sign="▨" words={t('doc.unread')} />}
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

              {pageSections.length > 0 && (() => {
                const explainedSecs = pageSections.filter((sec) => sec.explanation.state === 'explained');
                const otherSecs = pageSections.filter((sec) => sec.explanation.state !== 'explained');
                return (
                  <View style={s.sectionBlock}>
                    {explainedSecs.length > 0 && <Text style={s.listHeading}>{t('doc.sections').toUpperCase()}</Text>}
                    {explainedSecs.map((sec, si) => {
                      const exp = sec.explanation;
                      if (exp.state !== 'explained') return null;
                      const items = sayExplanation(language, exp);
                      return (
                        <View key={sec.block.id} testID={`doc-section-${si}`} style={s.cleanCard}>
                          {items.map((item, ji) => (
                            <Pressable
                              key={ji} testID={`doc-exp-${si}-${ji}`} accessibilityRole="button"
                              onPress={() => { if (item.lines[0]) jumpToLine(item.lines[0]); }}
                              style={({ pressed }) => [s.meaningRow, ji > 0 && s.rowBorder, pressed && s.dim]}
                            >
                              <Text style={s.meaningText}>{item.text}</Text>
                              <ChevronRight size={15} color={colour.teal} />
                            </Pressable>
                          ))}
                        </View>
                      );
                    })}
                    {/* Collapse unexplained blocks into ONE clean quiet row — kills the yellow error wall! */}
                    {otherSecs.length > 0 && (
                      <View style={s.collapseCard}>
                        <Pressable
                          accessibilityRole="button" onPress={() => setUnexpOpen((v) => !v)}
                          style={({ pressed }) => [s.collapseHead, pressed && s.dim]}
                        >
                          <InfoIcon size={15} color={colour.muted} />
                          <Text style={s.collapseTitle}>{`${otherSecs.length} sections shown as original quotes below`}</Text>
                          <View style={unexpOpen ? s.chevFlip : undefined}>
                            <ChevronDown size={15} color={colour.muted} />
                          </View>
                        </Pressable>
                        {unexpOpen && (
                          <View style={s.collapseList}>
                            {otherSecs.map((sec, oi) => (
                              <Pressable
                                key={sec.block.id} accessibilityRole="button"
                                onPress={() => { if (sec.block.lines[0]) jumpToLine(sec.block.lines[0]); }}
                                style={({ pressed }) => [s.collapseItem, oi > 0 && s.rowBorder, pressed && s.dim]}
                              >
                                <Text style={s.collapseItemText}>{`Jump to section ${oi + 1}`}</Text>
                                <ChevronRight size={14} color={colour.teal} />
                              </Pressable>
                            ))}
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                );
              })()}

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
                    {l.state === 'read' || l.state === 'uncertain' ? (
                      l.text ? <Quote>{l.text}</Quote> : <Status sign="▨" words={words} />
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
      </View>
      </ScreenMotion>
      </View>
    </ScrollView>
  );
}

function MatchCard({ m: { page, match }, many }: { m: PageMatch; many: boolean }) {
  const { t, date } = useApp(), day = (id: string) => date(KNOWN.find((k) => k.id === id)!.issued);
  return (
    <View testID={`doc-match-${page + 1}`} style={[s.matchCard, match.kind === 'same' ? s.matchGood : s.matchWarn]}>
      <View style={s.matchHead}>
        <Text style={[s.matchEyebrow, { color: match.kind === 'same' ? colour.goodText : colour.attentionText }]}>
          {(many ? `${t('doc.match.title')} · ${t('doc.page', { number: page + 1 })}` : t('doc.match.title')).toUpperCase()}
        </Text>
      </View>
      {match.kind === 'same' && <Status sign="=" words={t('doc.match.same', { date: day(match.version) })} />}
      {match.kind === 'different' && <Text style={s.matchTitle}>{t('doc.match.different', { date: day(match.version) })}</Text>}
      {match.kind === 'different' && match.differences.map((d, i) => (
        <View key={i} testID={`doc-difference-${i}`} style={s.diffGrid}>
          <View style={s.diffBox}>
            <Text style={s.diffLbl}>{t('doc.match.known')}</Text>
            <Text style={s.diffVal}>{d.known || t('doc.match.notThere')}</Text>
          </View>
          <View style={s.diffBox}>
            <Text style={s.diffLbl}>{t('doc.match.seen')}</Text>
            <Text style={s.diffVal}>{d.seen || t('doc.match.notThere')}</Text>
          </View>
        </View>
      ))}
      {match.kind === 'unsure' && <Status sign="▨" words={t('doc.match.unsure', { date: day(match.version) })} />}
      {match.kind === 'unsure' && match.unread.map((u, i) => <Quote key={i}>{u === '▨' ? t('doc.unread') : u}</Quote>)}
      {match.kind === 'several' && <Status sign="?" words={t('doc.match.several', { dates: match.versions.map(day).join(', ') })} />}
      <Text style={s.matchFoot}>{t('doc.match.limit', { date: date(KNOWN_UP_TO) })}</Text>
    </View>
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
    <View style={s.docStack}>
      {message && <Notice>{t(message)}</Notice>}
      <View testID="doc-plan-dates" style={s.cleanCard}>
        <Text style={s.groupEyebrow}>{t('doc.planTitle').toUpperCase()}</Text>
        {dates.length === 0 ? (
          <Text testID="doc-no-dates" style={s.metaMuted}>{t('doc.noDates')}</Text>
        ) : (
          dates.map((d, i) => (
            <View key={d.id} testID={`doc-date-${i}`} style={[s.planDateRow, i > 0 && s.rowBorder]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.planDateTitle}>{claimHeadline(d, t('doc.claimUnread'))}</Text>
                {d.label.state === 'known' && <Text style={s.planDateSub}>{d.label.value}</Text>}
              </View>
              {live && d.value.state === 'known' && (
                <Pressable
                  testID={`doc-date-add-${i}`} accessibilityRole="button" disabled={busy}
                  onPress={() => add(d)}
                  style={({ pressed }) => [s.addPill, pressed && s.dim]}
                >
                  <PlusIcon size={13} color="#FFFFFF" />
                  <Text style={s.addPillText}>Add</Text>
                </Pressable>
              )}
            </View>
          ))
        )}
      </View>
      {live ? <PlanPart key={added} c={c} view={view} openDate={open} /> : <DatesCard view={view} steps={[]} facts={{}} open={open} />}
    </View>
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
    <View style={s.tlWrap}>
      {message && <Notice>{t(message)}</Notice>}
      {rows.map((r, idx) => {
        const res = r.evaluation.result as DocumentView;
        const isCurrent = r.revision === c.revision;
        const last = idx === rows.length - 1;
        return (
          <View key={r.revision} style={s.tlRow}>
            <View style={s.tlRail}>
              <View style={[s.tlDot, { backgroundColor: isCurrent ? colour.teal : '#B8C0BC' }]} />
              {!last && <View style={s.tlLine} />}
            </View>
            <View testID={`version-${r.revision}`} style={s.tlCard}>
              <View style={s.tlHead}>
                <View style={[s.tlBadge, { backgroundColor: isCurrent ? colour.good : colour.slateBg }]}>
                  <Text style={[s.tlBadgeText, { color: isCurrent ? colour.goodText : colour.soft }]}>{t('history.version', { number: r.revision }).toUpperCase()}</Text>
                </View>
                <Text style={s.metaMuted}>{date(localDay(r.createdAt))}</Text>
              </View>
              <Text style={s.histTitle}>{said(r)}</Text>
              <View style={s.histRes}>
                <Text testID={`version-${r.revision}-result`} style={s.histResText}>{t('doc.historyResult', { status: t(`doc.status.${res.status}` as Key) })}</Text>
              </View>
              {!isCurrent && (
                <Pressable testID={`version-${r.revision}-open`} accessibilityRole="button" onPress={() => openOld(r)} style={({ pressed }) => [s.sourceLink, pressed && s.dim]}>
                  <Text style={s.sourceLinkText}>{t('history.open')}</Text>
                  <ChevronRight size={15} color={colour.teal} />
                </Pressable>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colour.page },
  scroll: { paddingBottom: 56 },
  docHeader: { backgroundColor: colour.teal, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 16, gap: 14, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, ...shadow.hero },
  docTopBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  docTagPill: { backgroundColor: colour.butter, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  docTagText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.9, color: colour.butterInk },
  docHeadline: { fontSize: 25, lineHeight: 31, fontWeight: '800', letterSpacing: -0.5, color: '#FFFFFF' },
  docTabs: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.16)', borderRadius: 14, padding: 4, gap: 4 },
  docTab: { flex: 1, minHeight: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  docTabOn: { backgroundColor: '#FFFFFF' },
  docTabText: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  docTabTextOn: { color: colour.teal, fontWeight: '800' },
  docBody: { paddingHorizontal: 18, paddingTop: 20, gap: 16 },
  docStack: { gap: 18 },
  dim: { opacity: 0.78 },

  heroCard: { borderRadius: radius.xl, padding: 22, gap: 12, borderWidth: 1 },
  heroGood: { backgroundColor: colour.good, borderColor: colour.accentBorder },
  heroWarn: { backgroundColor: '#FFF7E2', borderColor: colour.attentionBorder },
  heroEyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.0 },
  heroValue: { fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -0.7, color: colour.text },
  heroSub: { fontSize: 15, lineHeight: 21.5, color: colour.text, fontWeight: '600' },
  heroMetaLine: { fontSize: 13.5, color: colour.soft, fontWeight: '500' },
  heroFooter: { gap: 8, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(22,32,29,0.12)' },
  heroPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  heroDate: { fontSize: 12, fontWeight: '600', color: colour.soft },

  matchCard: { borderRadius: radius.lg, padding: 16, gap: 10, borderWidth: 1 },
  matchGood: { backgroundColor: colour.good, borderColor: colour.accentBorder },
  matchWarn: { backgroundColor: '#FFF6E0', borderColor: colour.attentionBorder },
  matchHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  matchEyebrow: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9 },
  matchTitle: { fontSize: 14.5, fontWeight: '700', color: colour.text },
  diffGrid: { flexDirection: 'row', gap: 10 },
  diffBox: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 12, padding: 11, gap: 2, borderWidth: 1, borderColor: colour.attentionBorder },
  diffLbl: { fontSize: 11, fontWeight: '700', color: colour.muted },
  diffVal: { fontSize: 15.5, fontWeight: '800', color: colour.text },
  matchFoot: { fontSize: 12, lineHeight: 17, color: colour.honeyInk },

  cleanCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 18, gap: 10, ...shadow.card },
  groupEyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.0, color: colour.teal },
  listHeading: { fontSize: 11.5, fontWeight: '800', letterSpacing: 1.0, color: colour.muted, paddingHorizontal: 4, marginBottom: -4 },
  meaningRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colour.line },
  meaningNum: { width: 22, height: 22, borderRadius: 11, backgroundColor: colour.good, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  meaningNumText: { fontSize: 11.5, fontWeight: '800', color: colour.goodText },
  meaningText: { flex: 1, fontSize: 14.5, lineHeight: 21, color: colour.text },
  metaMuted: { fontSize: 12.5, color: colour.muted, fontWeight: '500' },

  sourceCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 18, gap: 12, ...shadow.card },
  sourceTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sourceTitle: { flex: 1, fontSize: 13.5, fontWeight: '700', color: colour.text },
  quoteBlock: { borderLeftWidth: 3, borderLeftColor: colour.teal, backgroundColor: colour.subtle, borderTopRightRadius: 10, borderBottomRightRadius: 10, paddingVertical: 10, paddingHorizontal: 13 },
  quoteText: { fontSize: 14, lineHeight: 21, color: colour.text },
  sourceLink: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  sourceLinkText: { fontSize: 13.5, fontWeight: '700', color: colour.teal },
  nextText: { fontSize: 15.5, lineHeight: 22, fontWeight: '700', color: colour.text },

  quietInfo: { flexDirection: 'row', alignItems: 'center', gap: 9, backgroundColor: colour.subtle, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11 },
  quietInfoText: { flex: 1, fontSize: 12.5, lineHeight: 18, color: colour.soft },
  quietAlert: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, backgroundColor: '#FFF5DD', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11 },
  quietAlertText: { flex: 1, fontSize: 13, lineHeight: 18.5, color: colour.attentionText },

  sectionBlock: { gap: 12 },
  collapseCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, overflow: 'hidden' },
  collapseHead: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 15, paddingVertical: 13 },
  collapseTitle: { flex: 1, fontSize: 13.5, fontWeight: '600', color: colour.soft },
  chevFlip: { transform: [{ rotate: '180deg' }] },
  collapseList: { paddingHorizontal: 15, paddingBottom: 10 },
  collapseItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 11 },
  collapseItemText: { fontSize: 13.5, fontWeight: '700', color: colour.teal },

  planDateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 10 },
  planDateTitle: { fontSize: 15.5, fontWeight: '800', color: colour.text },
  planDateSub: { fontSize: 13, lineHeight: 18, color: colour.soft },
  addPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colour.teal, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7 },
  addPillText: { fontSize: 12.5, fontWeight: '800', color: '#FFFFFF' },

  tlWrap: { gap: 4 },
  tlRow: { flexDirection: 'row', alignItems: 'stretch', gap: 12 },
  tlRail: { width: 16, alignItems: 'center' },
  tlDot: { width: 11, height: 11, borderRadius: 5.5, marginTop: 18 },
  tlLine: { flex: 1, width: 2, backgroundColor: '#DFDAD0', marginTop: 6 },
  tlCard: { flex: 1, backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 16, gap: 10, marginBottom: 16, ...shadow.card },
  tlHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tlBadge: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3.5 },
  tlBadgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },
  histTitle: { fontSize: 16, fontWeight: '800', color: colour.text },
  histRes: { backgroundColor: colour.subtle, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 8 },
  histResText: { fontSize: 13.5, fontWeight: '600', color: colour.soft },

  footerSection: { gap: 14, paddingTop: 4 },
  footerActions: { flexDirection: 'row', gap: 10 },
  footerBtn: { flex: 1, minHeight: 46, borderRadius: 14, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  footerDanger: { backgroundColor: colour.errorCard, borderColor: colour.errorBorder },
  footerBtnText: { fontSize: 14, fontWeight: '700', color: colour.text },

  pictureWrap: { borderWidth: 1, borderColor: colour.line, backgroundColor: colour.card, borderRadius: 10, overflow: 'hidden' },
  typeBox: { gap: 8, paddingTop: 6 },
  dateItem: { gap: 2, paddingVertical: 4 },
});

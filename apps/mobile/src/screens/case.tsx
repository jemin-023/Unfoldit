/** One case: Answer, Evidence, Plan and History. What is shown is what was saved; nothing is worked out for the screen alone, except "what if". */
import { addWorkingDays, WEEKENDS, type CivilDate, draftAnswerLines, duAnswerLines, duEvidenceLines, textLines, whenAnswerChanges, type CaseView, type DraftRow, type DraftView, type DuView, type LinkChoice, type Offer } from '@unfoldit/core';
import type { Change, OpenCase, RevisionRow, SavedDocument, SuppliedSource } from '@unfoldit/store';
import { useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AlertIcon, ArrowUpRightIcon, ChevronDown, ChevronLeft, ChevronRight, ClockIcon, FileIcon, InfoIcon, PinIcon, TrashIcon } from '../icons';
import { forgetAgent } from '../agent/session';
import { acceptChange, answerCoverage, askedNow, isReplay, changeDate, changeSource, claims, declineChange, duInput, editText, entries, entriesFor, factsOf, isCovered, movedBy, relinkFor, showClearPages, textOf, undoChange, whatIf, type Edited } from '../case/build';
import { DU, movedPage, page as realPage } from '../case/example';
import type { Paper } from '../case/compare';
import { placeIn } from '../case/files';
import type { Key } from '../i18n';
import { Listen } from '../listen';
import { wording } from '../listen-lines';
import { sayReason } from '../i18n/reasons';
import { localDay, newId, session, useApp, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { ScreenMotion } from '../motion';
import { Big, Body, Button, Card, Divider, Field, Notice, Page, Quote, Row, Status, Strong } from '../ui';
import { updates } from '../updates';
import { DocumentCase } from './document';
import { PaperHelp } from './helper';
import { configuredAgentHost } from '../agent/gateway';
import { waitingFile } from '../office';
import { sayPlace } from '../place';
import { CompareScreen } from './compare';
import { OtherOffers, OwnOffer, OwnSources } from './own';
import { AddPaper, FileCard } from './add-paper';
import { useTitle } from './home';
import { MissingText } from './missing';
import { Office } from './office';
import { BackButton, LEVEL_SIGN, PageCards } from './page';
import { PlanPart, today } from './plan';
import { HandoffWarnings } from './replies';
import { WatchCard } from './watch';
import { WebWatchCard } from './web-watch';
import { Accepted, EditText, ExportCard, Passage, Proposals, type Acts } from './repair';

type View4 = 'answer' | 'evidence' | 'plan' | 'history';
type TextCaseView = DuView | DraftView;
interface Shown { view: TextCaseView; documents: SavedDocument[]; old: number | null }
type Save = (f: (c: OpenCase) => Change | null) => void;
interface OwnActs { add: (s?: SuppliedSource) => void; remove: (s: SuppliedSource) => void }
interface Parts { ask: () => void; c: OpenCase; shown: Shown; busy: boolean; save: Save; openLine: (noticeId: string, lines: number[]) => void }

/** A notice of this case: one of the three real ones, or a made-up one from a demo update. */
const pageFor = (c: OpenCase) => (id: string, covered: boolean) => { const n = movedBy(c.events).find((x) => x.id === id); return n ? movedPage(n) : realPage(id, covered); };

export function CaseScreen({ id, back }: { id: string; back: () => void }) {
  const { t, date } = useApp(), { busy, message, say, work } = useWork(), titleOf = useTitle();
  const [c, setCase] = useState<OpenCase | null>(null), [tab, setTab] = useState<View4 | null>(null), [old, setOld] = useState<{ row: RevisionRow; documents: SavedDocument[] } | null>(null);
  const [line, setLine] = useState<{ notice: string; lines: number[] } | null>(null), [sure, setSure] = useState(false), [demoInfo, setDemoInfo] = useState(false), [aiOpen, setAiOpen] = useState(false);
  const [at, setAt] = useState<'case' | 'edit' | 'office' | 'source'>(waitingFile()?.for === 'source' ? 'source' : 'case'), [newer, setNewer] = useState<string | null>(() => { const w = waitingFile(); return w?.for === 'source' ? w.sourceId ?? null : null; }), [three, setThree] = useState<{ seq: number; e: Extract<Edited, { ok: false }> } | null>(null), [next, setNext] = useState<Key | null>(null);
  const load = async () => { const next = await session.run((v) => v.openCase(id)); if (!next) return back(); setCase(next); setTab((now) => now ?? (next.goal === 'explain' ? 'evidence' : 'answer')); };
  // Opening the paper is what counts as seeing its news.
  useEffect(() => { work(async () => { await load(); await session.run((v) => v.seen(id)); }); }, [id]);
  useEffect(() => {
    const press = BackHandler.addEventListener('hardwareBackPress', () => { if (at !== 'case') { setAt('case'); work(load); return true; } if (line) { setLine(null); return true; } if (old) { setOld(null); return true; } return false; });
    return () => press.remove();
  }, [line, old, at]);
  if (!c) return <Page title={t('common.working')}>{message && <Notice>{t(message)}</Notice>}<BackButton back={back} /></Page>;
  if (c.missing) return <MissingText c={c} title={titleOf(c)} reload={load} back={back} />;
  if (c.form === 'document') return <DocumentCase c={c} back={back} reload={load} busy={busy} message={message} say={say} work={work} />;
  if (aiOpen && configuredAgentHost && c.kind === 'text' && !c.scenarioId) return <PaperHelp key={`${c.id}:${c.revision}`} caseId={c.id} revision={c.revision} text={textOf(c.documents)} title={titleOf(c)} back={() => setAiOpen(false)} details={() => setAiOpen(false)} main={null} warnings={[]} />;
  if (!tab) return <Page title={t('common.working')}>{message && <Notice>{t(message)}</Notice>}<BackButton back={back} /></Page>;

  const rawView = (old ? old.row.evaluation.result : c.evaluation.result) as CaseView;
  if (rawView.kind === 'document') throw new Error('document case reached text case screen');
  const shown: Shown = old ? { view: rawView, documents: old.documents, old: old.row.revision } : { view: rawView, documents: c.documents, old: null };
  /** Saves one change on the version that is on the screen. If the case moved on, it is opened again instead. */
  const after = async (r: { ok: boolean; reason?: string }) => { await load(); if (!r.ok) say('common.conflict'); };
  const save: Save = (f) => work(async () => { const change = f(c); if (change) await after(await session.run((v) => v.saveRevision(c.id, c.revision, change))); });
  const decide = (useId: string, choice: LinkChoice) => work(async () => after(await session.run((v) => v.decideLink(c.id, c.revision, useId, choice, relinkFor(c, useId)))));
  /** A change of the words: worked out from what is on the screen, and saved only if the case is still at that version. */
  const rewrite = (seq: number, e: Edited, done?: () => void) => work(async () => {
    if (!e.ok) { if (e.problem === 'three-way') return setThree({ seq, e }); await load(); return say(e.problem === 'too-long' ? 'add.tooLong' : e.problem === 'unsupported' ? 'add.unsupported' : e.problem === 'gone' ? 'review.gone' : 'review.moved'); }
    setThree(null); await after(await session.run((v) => v.saveText(c.id, c.revision, e.change))); done?.();
  });
  const acts: Acts = {
    accept: (e, chosen) => rewrite(0, acceptChange(c, e, chosen)), undo: (seq, chosen) => (seq < 0 ? setThree(null) : rewrite(seq, undoChange(c, seq, chosen))),
    decline: (e) => work(async () => { const d = declineChange(c, e); if (!d) { await load(); return say('review.moved'); } await after(await session.run((v) => v.declineEdit(c.id, c.revision, d.edit, d.change))); }),
  };
  const parts: Parts = { ask: () => setAt('office'), c, shown, busy, save, openLine: (notice, lines) => setLine({ notice, lines }) };

  /** A source of the user's own, new or a newer version of one. Only this case is compared with it. */
  const addSource = async (p: Paper) => {
    const known = c.supplied.find((s) => s.id === newer), change = changeSource(c, { id: known?.id ?? newId(), title: known?.title ?? p.title, text: p.text, addedOn: localDay(Date.now()), ...(p.from ? { fileId: p.from.file.id } : {}) }, p.from ? [p.from.file] : []);
    if (!change) return;
    const r = await session.run((v) => v.saveRevision(c.id, c.revision, change));
    setAt('case'); await after(r);
  };
  const own: OwnActs = { add: (s) => { setNewer(s?.id ?? null); setAt('source'); }, remove: (s) => save((x) => changeSource(x, { id: s.id, remove: true })) };

  if (c.kind === 'compare') return <CompareScreen c={c} title={titleOf(c)} reload={load} back={back} />;
  if (at === 'source') { const known = c.supplied.find((s) => s.id === newer); return <AddPaper key="source" title={known ? known.title : t('own.add')} intro={<Body>{t(known ? 'own.newerText' : 'own.text')}</Body>} purpose={{ for: 'source', caseId: c.id, ...(known ? { sourceId: known.id } : {}) }} paste {...(known ? {} : { naming: t('own.nameLabel') })} saveLabel={t(known ? 'own.saveNewer' : 'own.save')} save={addSource} back={() => setAt('case')} />; }
  if (at === 'office') return <Office id={c.id} back={() => { setAt('case'); work(load); }} />;
  if (at === 'edit') return <EditText c={c} busy={busy} message={message} back={() => setAt('case')} save={(text) => rewrite(0, editText(c, text), () => setAt('case'))} />;
  if (line) {
    const p = pageFor(c)(line.notice, isCovered(shown.documents));
    return <Page key={`${line.notice}-${line.lines.join()}`} title={t(p.asset ? 'page.title' : 'demo.madeUp', { date: date(p.issued) })}><BackButton back={() => setLine(null)} /><PageCards page={p} selected={line.lines} select={(lines) => setLine({ notice: line.notice, lines })} /></Page>;
  }
  const { view } = shown;
  const tagLabel = t(c.scenarioId ? 'demo.tag' : c.kind === 'text' ? 'cases.mineTag' : 'cases.example');
  const webWatch = !old && tab === 'answer' && c.kind === 'text' && !c.scenarioId, firstLines = webWatch ? textOf(c.documents).split('\n') : [];
  return (
    <ScrollView key={`${old?.row.revision ?? 'now'}`} style={s.fill} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {/* Flagship Emerald-Teal Case Header + Integrated Segmented Tabs */}
      <View style={s.caseHeader}>
        <View style={s.caseTopBar}>
          <Pressable testID="back" accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={back} style={s.backCircle} hitSlop={8}>
            <ChevronLeft size={21} color="#FFFFFF" />
          </Pressable>
          <View style={s.caseTagPill}>
            <Text style={s.caseTagText}>{tagLabel.toUpperCase()}</Text>
          </View>
        </View>
        <Text numberOfLines={3} accessibilityRole="header" style={s.caseHeadline}>{titleOf(c)}</Text>
        <View style={s.caseTabs} accessibilityRole="tablist">
          {(['answer', 'evidence', 'plan', 'history'] as const).map((key) => {
            const active = tab === key;
            return (
              <Pressable
                key={key} testID={`view-${key}`} accessibilityRole="tab"
                accessibilityLabel={t(`case.${key}`)} accessibilityState={{ selected: active }}
                onPress={() => { setTab(key); if (key === 'history') setOld(null); }}
                style={[s.caseTab, active && s.caseTabOn]}
              >
                <Text numberOfLines={1} style={[s.caseTabText, active && s.caseTabTextOn]}>{t(`case.${key}`)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={s.caseBody}>
      {old && <Button id="latest" label={t('case.latest')} onPress={() => setOld(null)} />}
      {old && <Notice id="old-version">{t('case.old', { number: old.row.revision })}</Notice>}
      {message && <Notice>{t(message)}</Notice>}
      {c.scenarioId && (
        <View testID="demo" style={s.demoStrip}>
          <View style={s.demoRow}>
            <Pressable style={s.demoLeft} onPress={() => setDemoInfo((v) => !v)} accessibilityRole="button" accessibilityLabel={t('demo.tag')}>
              <View style={s.demoDot} />
              <Text style={s.demoLabel}>{t('demo.tag')}</Text>
              <Text style={s.demoHint} numberOfLines={1}>Simulated updates</Text>
              <ChevronDown size={13} color={colour.attentionText} />
            </Pressable>
            {!old && !isReplay(c) && (
              <Pressable
                testID="demo-next" accessibilityRole="button" disabled={busy}
                onPress={() => work(async () => { setNext(null); const r = await session.run((v) => updates.nextForDemo(v, c.scenarioId!)); await load(); setNext(r === 'loaded' ? 'demo.loaded' : r === 'no-more' ? 'demo.noMore' : 'updates.refused'); })}
                style={({ pressed }) => [s.demoBtn, pressed && s.dimmed, busy && s.disabled]}
              >
                <Text style={s.demoBtnText}>{t('demo.next')}</Text>
              </Pressable>
            )}
          </View>
          {demoInfo && <Text style={s.demoExpanded}>{t('demo.text')}</Text>}
          {next && <Text testID="demo-next-result" style={s.demoResult}>{t(next)}</Text>}
        </View>
      )}
      {at === 'case' && !old && <HandoffWarnings c={c} changed={() => work(load)} />}
      {(tab === 'answer' || tab === 'evidence') && (
        <Listen compact id="listen" about="private" what={`case/${c.id}/${shown.old ?? c.revision}/${tab}`} lines={(l) => (view.kind === 'du'
          ? tab === 'answer' ? duAnswerLines(view, wording(l)) : duEvidenceLines(view, wording(l), new Set(movedBy(c.events).filter((n) => n.madeUp).map((n) => n.id)))
          : tab === 'answer' ? draftAnswerLines(view, wording(l)) : textLines(textOf(shown.documents), l))} />
      )}
      <ScreenMotion key={`${tab}-${old?.row.revision ?? 'now'}`} direction="up">
      <View style={s.tabStack}>
      {webWatch && <WebWatchCard caseId={c.id} place="top" lines={firstLines} />}
      {tab === 'answer' && (view.kind === 'du' ? <DuAnswer {...parts} view={view} /> : <DraftAnswer {...parts} view={view} decide={decide} acts={acts} three={three} work={work} own={own} edit={() => setAt('edit')} />)}
      {configuredAgentHost && !old && tab === 'answer' && c.kind === 'text' && !c.scenarioId &&
        <Button id="open-ai-help" label={t('simple.askThis')} onPress={() => setAiOpen(true)} />}
      {tab === 'evidence' && (view.kind === 'du' ? <DuEvidence {...parts} view={view} /> : <DraftEvidence {...parts} view={view} />)}
      {tab === 'plan' && <Plan {...parts} />}
      {tab === 'history' && <History c={c} openOld={(row) => work(async () => { const documents = await session.run((v) => v.documentsAt(c.id, row.revision)); setOld({ row, documents }); setTab('answer'); })} />}
      </View>
      </ScreenMotion>
      {!old && tab === 'answer' && (
        <View style={s.footerSection}>
          {(!c.scenarioId || isReplay(c)) && <WatchCard c={c} changed={() => work(load)} />}
          {webWatch && <WebWatchCard caseId={c.id} place="end" lines={firstLines} />}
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
                onPress={() => work(async () => { await session.run((v) => v.pin(c.id, !c.pinned)); await load(); })}
                style={({ pressed }) => [s.footerBtn, pressed && s.dimmed, busy && s.disabled]}
              >
                <PinIcon size={15} color={c.pinned ? colour.teal : colour.soft} />
                <Text style={[s.footerBtnText, c.pinned && { color: colour.teal }]}>{t(c.pinned ? 'cases.unpin' : 'cases.pin')}</Text>
              </Pressable>
              <Pressable
                testID="delete" accessibilityRole="button"
                onPress={() => setSure(true)}
                style={({ pressed }) => [s.footerBtn, s.footerDanger, pressed && s.dimmed]}
              >
                <TrashIcon size={15} color={colour.error} />
                <Text style={[s.footerBtnText, { color: colour.error }]}>{t('case.delete')}</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
      </View>
    </ScrollView>
  );
}

const Level = ({ level }: { level: CaseView['level'] }) => { const { t } = useApp(); return <><Status id="level" sign={LEVEL_SIGN[level]} words={t(`level.${level}`)} /><Body>{t(`level.${level}Text` as Key)}</Body></>; };

// The DU example

function useResult() {
  const { t, percents } = useApp();
  return (v: Pick<DuView, 'status' | 'percents'>): string => (v.percents.length ? percents(v.percents) : t(({ 'needs-evidence': 'du.needsEvidence', conflict: 'du.conflict', refused: 'du.refused' } as Partial<Record<string, Key>>)[v.status] ?? 'du.notResolved'));
}
function Reasons({ view, c }: { view: DuView; c: OpenCase }) {
  const { t, date, language } = useApp(), pageOf = pageFor(c);
  return (
    <>
      {view.reasons.map((r) => <Body key={r.when} id={`reason-${r.when}`}>{t(r.when === 'covered' ? 'du.whenCovered' : r.when === 'not-covered' ? 'du.whenNotCovered' : r.dates.length > 1 ? 'du.whenEveryoneBoth' : 'du.whenEveryone', { percent: r.percent, dates: r.dates.map(date).join(` ${language === 'hi' ? 'या' : 'or'} `) })}</Body>)}
      {view.unread.map((u) => <Body key={u.noticeId} id="reason-unread">{t('du.unreadDate', { date: date(pageOf(u.noticeId, false).issued) })}</Body>)}
      {view.hypothetical && <Strong id="hypothetical">{t('du.hypothetical')}</Strong>}
    </>
  );
}
function DuAnswer({ c, shown, view, busy, save, openLine, ask }: Parts & { view: DuView }) {
  const pageOf = pageFor(c);
  const { t, date, percents } = useApp(), result = useResult(), facts = factsOf(c), live = shown.old === null;
  const [typed, setTyped] = useState(facts.date), [tried, setTried] = useState<string | null>(null), [answering, setAnswering] = useState(false);
  const [tryOpen, setTryOpen] = useState(false), [natOpen, setNatOpen] = useState(false), [lvlOpen, setLvlOpen] = useState(false);
  const trial = useMemo(() => (tried ? whatIf(c, tried) : null), [tried, c]), coveredNow = isCovered(shown.documents);
  const source = view.source, record = source && pageOf(source.noticeId, coveredNow), lines = record && source ? record.fields[source.field] ?? [] : [];
  const asking = live && (view.question !== null || answering);
  const single = view.percents.length === 1;
  const showTry = tryOpen || tried !== null;

  return (
    <View style={s.duStack}>
      {/* 1. Calm, spacious Hero Answer Card */}
      <View testID="answer" style={[s.heroCard, single ? s.heroGood : s.heroWarn]}>
        <Text style={[s.heroEyebrow, { color: single ? colour.goodText : colour.attentionText }]}>
          {t('du.forDate', { date: date(view.withdrawalDate) }).toUpperCase()}
        </Text>
        <Text testID="headline" accessibilityRole="header" style={s.heroValue}>{result(view)}</Text>

        <View style={s.reasonList}>
          {view.reasons.map((r) => (
            <View key={r.when} style={s.reasonRow}>
              <View style={[s.reasonDot, { backgroundColor: r.when === 'covered' ? colour.teal : colour.attentionAccent }]} />
              <Text testID={`reason-${r.when}`} style={s.reasonText}>
                {t(r.when === 'covered' ? 'du.whenCovered' : r.when === 'not-covered' ? 'du.whenNotCovered' : r.dates.length > 1 ? 'du.whenEveryoneBoth' : 'du.whenEveryone', { percent: r.percent, dates: r.dates.map(date).join(` ${c.kind === 'du' ? t('common.or') : 'or'} `) })}
              </Text>
            </View>
          ))}
          {view.unread.map((u) => (
            <View key={u.noticeId} style={s.reasonRow}>
              <View style={[s.reasonDot, { backgroundColor: colour.error }]} />
              <Text testID="reason-unread" style={s.reasonText}>{t('du.unreadDate', { date: date(pageOf(u.noticeId, false).issued) })}</Text>
            </View>
          ))}
          {view.hypothetical && <Text testID="hypothetical" style={s.hypText}>{t('du.hypothetical')}</Text>}
        </View>

        <View style={s.heroMetaBar}>
          <Pressable onPress={() => setLvlOpen((v) => !v)} accessibilityRole="button" style={s.heroLevelTap}>
            <Status id="level" sign={LEVEL_SIGN[view.level]} words={t(`level.${view.level}`)} />
          </Pressable>
          <Text testID="as-of" style={s.heroDate}>{t('du.asOf', { date: date(view.asOf) })}</Text>
        </View>
        {lvlOpen && <Text style={s.heroLevelExplain}>{t(`level.${view.level}Text` as Key)}</Text>}
      </View>

      {/* 2. User Question promoted right below the answer so user immediately sees what unlocks it */}
      {asking && (
        <View testID="question" style={s.questionCard}>
          <View style={s.questionHead}>
            <View style={s.questionBadge}>
              <AlertIcon size={17} color={colour.attentionText} />
            </View>
            <Text style={s.questionTitle}>{t('du.ask')}</Text>
          </View>
          <Text style={s.questionSub}>{t('du.askText')}</Text>
          <View style={s.answerBtnRow}>
            {([['yes', 'common.yes'], ['no', 'common.no'], ['dont-know', 'common.dontKnow']] as const).map(([k, words]) => (
              <Pressable
                key={k} testID={`cover-${k}`} accessibilityRole="button" disabled={busy}
                onPress={() => { setAnswering(false); save((x) => answerCoverage(x, k)); }}
                style={({ pressed }) => [s.answerChoice, k === 'yes' && s.answerChoicePrimary, pressed && s.dimmed, busy && s.disabled]}
              >
                <Text numberOfLines={1} style={[s.answerChoiceText, k === 'yes' && s.answerChoicePrimaryText]}>{t(words)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}

      {live && facts.coverage !== 'not-answered' && !asking && (
        <View style={s.answeredRow}>
          <View style={s.answeredCopy}>
            <Text style={s.groupEyebrow}>{t('du.changeAnswer').toUpperCase()}</Text>
            <Text testID="your-answer" style={s.answeredVal}>{t(`du.answer.${facts.coverage}`)}</Text>
            {view.action === 'ask-office' && <Text style={s.quietBody}>{t('du.askedEnough')}</Text>}
          </View>
          <Pressable testID="change-answer" accessibilityRole="button" onPress={() => setAnswering(true)} style={({ pressed }) => [s.inlinePillBtn, pressed && s.dimmed]}>
            <Text style={s.inlinePillBtnText}>Change</Text>
          </Pressable>
        </View>
      )}

      {/* 3. Next Step (clear, airy single-purpose card) */}
      <View style={s.cleanCard}>
        <Text style={s.groupEyebrow}>{t('du.next').toUpperCase()}</Text>
        <Text testID="action" style={s.nextText}>{t(`du.action.${view.action}`)}</Text>
        {(live && (view.action === 'show-clear-page' || view.status !== 'refused')) && (
          <View style={s.nextBtns}>
            {live && view.action === 'show-clear-page' && <Button id="show-clear" label={t('add.showClear')} disabled={busy} onPress={() => save(showClearPages)} />}
            {live && view.status !== 'refused' && <Button id="ask-office" quiet label={t('office.open')} onPress={ask} />}
          </View>
        )}
      </View>

      {/* 4. Deciding Line (clean source card with Lucide link) */}
      {record && source && (
        <Pressable
          testID="source-line" accessibilityRole="button"
          accessibilityLabel={`${t('du.source')}. ${t('du.notice', { date: date(record.issued) })}. ${t('du.sourceOpen')}`}
          onPress={() => openLine(source.noticeId, lines)}
          style={({ pressed }) => [s.sourceCard, pressed && s.dimmed]}
        >
          <View style={s.sourceTop}>
            <FileIcon size={15} color={colour.teal} />
            <Text style={s.sourceTitle}>{`${t('du.source')} · ${t('du.notice', { date: date(record.issued) })}`}</Text>
          </View>
          <View style={s.quoteBlock}>
            <Text testID="source-quote" style={s.quoteText}>{record.lines.filter((l) => lines.includes(l.line)).map((l) => l.text ?? t('du.sourceCovered')).join(' ')}</Text>
          </View>
          <View style={s.sourceLink}>
            <Text style={s.sourceLinkText}>{t('du.sourceOpen')}</Text>
            <ChevronRight size={15} color={colour.teal} />
          </View>
        </Pressable>
      )}

      {/* 5. Understated Keep-in-mind note (no heavy box border) */}
      <View style={s.quietWarn}>
        <InfoIcon size={15} color={colour.attentionText} />
        <Text testID="warning" style={s.quietWarnText}>{t(`du.warning.${view.warning}`)}</Text>
      </View>

      {/* 6. Grouped Secondary Tools (progressive disclosure kills wall-of-boxes clutter) */}
      <View style={s.disclosureGroup}>
        {live && (
          <>
            <Pressable
              testID="try" accessibilityRole="button"
              onPress={() => setTryOpen((v) => !v)}
              style={({ pressed }) => [s.discRow, pressed && s.discPressed]}
            >
              <View style={[s.discIcon, { backgroundColor: colour.good }]}>
                <ClockIcon size={17} color={colour.teal} />
              </View>
              <View style={s.discCopy}>
                <Text style={s.discTitle}>{t('du.try')}</Text>
                <Text style={s.discSub}>{date(facts.date)}</Text>
              </View>
              <View style={showTry ? s.chevOpen : undefined}>
                <ChevronDown size={16} color={colour.muted} />
              </View>
            </Pressable>
            {showTry && (
              <View style={s.discBody}>
                <Field id="try-date" label={t('du.tryLabel')} value={typed} onChangeText={(v) => { setTyped(v); setTried(null); }} keyboardType="numbers-and-punctuation" maxLength={10} />
                <Button id="try-run" label={t('du.tryRun')} onPress={() => setTried(typed.trim())} />
                {trial && (
                  <View style={s.trial}>
                    <Status id="what-if" sign="?" words={t('du.whatIf')} />
                    <Body>{date(trial.withdrawalDate)}</Body>
                    <TryStart day={trial.withdrawalDate as CivilDate} />
                    <Big id="try-headline">{result(trial)}</Big>
                    <Reasons view={trial} c={c} />
                    <Body id="try-kept">{t('du.tryKept', { date: date(facts.date) })}</Body>
                    {trial.status !== 'refused' && tried !== facts.date && <Button id="use-date" label={t('du.use')} disabled={busy} onPress={() => save((x) => changeDate(x, tried!))} />}
                  </View>
                )}
              </View>
            )}
            <Divider />
          </>
        )}

        <Pressable
          testID="national" accessibilityRole="button"
          onPress={() => setNatOpen((v) => !v)}
          style={({ pressed }) => [s.discRow, pressed && s.discPressed]}
        >
          <View style={[s.discIcon, { backgroundColor: colour.slateBg }]}>
            <InfoIcon size={17} color={colour.slate} />
          </View>
          <View style={s.discCopy}>
            <Text style={s.discTitle}>{t('du.national')}</Text>
            <Text testID="national-state" style={s.discSub}>{t('du.nationalState')}</Text>
          </View>
          <View style={natOpen ? s.chevOpen : undefined}>
            <ChevronDown size={16} color={colour.muted} />
          </View>
        </Pressable>
        {natOpen && (
          <View style={s.discBody}>
            <Body>{t('du.nationalText')}</Body>
            {view.national.alternatives.length > 0 && <Body id="national-figures">{t('du.nationalFigures', { percents: percents(view.national.alternatives) })}</Body>}
          </View>
        )}
      </View>
    </View>
  );
}
function DuEvidence({ c, shown, view, openLine }: Parts & { view: DuView }) {
  const pageOf = pageFor(c), madeUp = new Set(movedBy(c.events).filter((n) => n.madeUp).map((n) => n.id));
  const { t, date } = useApp(), coveredNow = isCovered(shown.documents);

  const badgeFor = (role: DuView['notices'][number]['role'], unread: boolean) => {
    if (unread) return { label: 'Unread date', bg: colour.errorCard, ink: colour.error, dot: colour.error };
    if (role === 'replaced') return { label: 'Replaced', bg: colour.slateBg, ink: colour.soft, dot: '#B4BCB8' };
    if (role === 'conditional') return { label: 'Few depts', bg: colour.attention, ink: colour.attentionText, dot: colour.attentionAccent };
    if (role === 'applies' || role === 'replaced-within-scope') return { label: 'Applies to all', bg: colour.good, ink: colour.goodText, dot: colour.teal };
    return { label: 'Info', bg: colour.slateBg, ink: colour.soft, dot: colour.muted };
  };

  return (
    <View style={s.tlWrap}>
      <Text testID="as-of" style={s.tlMeta}>{t('du.asOf', { date: date(view.asOf) })}</Text>
      {view.notices.map((n, idx) => {
        const p = pageOf(n.id, coveredNow), at = p.fields['lastAdmissionDate'] ?? [], words = n.dateUnread ? t('du.lastDateUnread') : n.date ? t('du.lastDate', { date: date(n.date) }) : '';
        const badge = badgeFor(n.role, n.dateUnread);
        const last = idx === view.notices.length - 1;
        return (
          <View key={n.id} style={s.tlRow}>
            <View style={s.tlRail}>
              <View style={[s.tlDot, { backgroundColor: badge.dot }]} />
              {!last && <View style={s.tlLine} />}
            </View>
            <Pressable
              testID={`notice-${n.id}`} accessibilityRole="button"
              accessibilityLabel={[t('du.notice', { date: date(n.issued) }), words, t(`du.role.${n.role}`), t('du.openPage')].join('. ')}
              onPress={() => openLine(n.id, at)}
              style={({ pressed }) => [s.tlCard, n.dateUnread && s.tlCardWarn, pressed && s.dimmed]}
            >
              <View style={s.tlCardHead}>
                <Text style={s.tlDate}>{t('du.notice', { date: date(n.issued) })}</Text>
                <View style={[s.tlBadge, { backgroundColor: badge.bg }]}>
                  <Text style={[s.tlBadgeText, { color: badge.ink }]}>{badge.label}</Text>
                </View>
              </View>
              {madeUp.has(n.id) && <Status sign="!" words={t('demo.madeUp')} />}
              {words ? <Text style={[s.tlLastDate, n.dateUnread && { color: colour.error }]}>{words}</Text> : null}
              <Text style={s.tlRole}>{t(`du.role.${n.role}`)}</Text>
              <View style={[s.quoteBlock, { borderLeftColor: badge.dot }]}>
                <Text style={s.quoteText}>{p.lines.filter((l) => at.includes(l.line)).map((l) => l.text ?? t('page.unread')).join(' ')}</Text>
              </View>
              <View style={s.sourceLink}>
                <Text style={s.sourceLinkText}>{t('du.openPage')}</Text>
                <ArrowUpRightIcon size={15} color={colour.teal} />
              </View>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}
/** For a day that is only tried: the latest day to start for it, and whether that way is already closed. */
function TryStart({ day }: { day: CivilDate }) {
  const { t, date } = useApp(), now = today(), start = addWorkingDays(day, -1, WEEKENDS);
  if (day < now) return <Status id="try-closed" sign="▨" words={t('steps.status.passed')} />;
  return <><Body id="try-start">{start ? t('steps.start', { date: date(start) }) : t('steps.startNone')}</Body>{start && start < now && <Status sign="!" words={t('steps.status.late-start')} />}</>;
}
function Plan({ c, shown, openLine }: Parts) {
  const { t, date } = useApp(), result = useResult(), { view } = shown;
  const turns = useMemo(() => { if (view.kind !== 'du') return []; const f = factsOf(c), { withdrawalDate: _, ...rest } = duInput({ date: view.withdrawalDate, coverage: 'not-answered', covered: isCovered(shown.documents), moved: f.moved.filter((n) => view.notices.some((x) => x.id === n.id)) }, askedNow(c)); return f ? whenAnswerChanges({ ...rest, checkedOn: view.asOf }, '2026-11-25', '2027-01-10') : []; }, [c, shown]);
  const mine = shown.old === null && <PlanPart key={c.id} c={c} openLine={openLine} />;
  if (view.kind !== 'du') return <View style={s.duStack}><Card><Body>{t('plan.draft')}</Body>{view.action === 'answer-suggestions' && <Strong>{t('plan.offers', { count: view.rows.filter((r) => r.offer).length })}</Strong>}</Card>{mine}</View>;

  const pillTone = (ps: readonly string[]) => {
    if (!ps.length) return { bg: colour.slateBg, ink: colour.soft };
    if (ps.length > 1) return { bg: colour.attention, ink: colour.attentionText };
    const n = Number(ps[0]);
    if (n >= 100) return { bg: colour.good, ink: colour.goodText };
    if (n > 0) return { bg: colour.butter, ink: colour.butterInk };
    return { bg: colour.errorCard, ink: colour.error };
  };

  return (
    <View style={s.duStack}>
      {/* Compact Key Date Row */}
      <View style={s.planDateHero}>
        <View style={s.planDateLeft}>
          <Text style={s.groupEyebrow}>{t('plan.date').toUpperCase()}</Text>
          <Text testID="plan-date" style={s.planDateVal}>{date(view.withdrawalDate)}</Text>
        </View>
        <View style={[s.planResultPill, { backgroundColor: pillTone(view.percents).bg }]}>
          <Text style={[s.planResultText, { color: pillTone(view.percents).ink }]}>{result(view)}</Text>
        </View>
      </View>

      {/* Clean Visual Refund Schedule */}
      <View testID="plan-changes" style={s.scheduleCard}>
        <Text style={[s.groupEyebrow, s.scheduleTitle]}>{t('plan.changes').toUpperCase()}</Text>
        {turns.map((x, idx) => {
          const tone = pillTone(x.percents);
          return (
            <View key={x.date}>
              {idx > 0 && <View style={s.scheduleDivider} />}
              <View style={s.scheduleRow}>
                <Text testID={`turn-${x.date}`} style={s.scheduleDate}>{`From ${date(x.date)}`}</Text>
                <View style={[s.schedulePill, { backgroundColor: tone.bg }]}>
                  <Text style={[s.schedulePillText, { color: tone.ink }]}>{x.percents.length ? result(x) : t('plan.needs')}</Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>

      {/* Open Question Callout */}
      <View style={s.openQBanner}>
        <AlertIcon size={16} color={colour.attentionText} />
        <View style={s.openQCopy}>
          <Text style={s.openQLabel}>{t('plan.open').toUpperCase()}</Text>
          <Text testID="plan-question" style={s.openQText}>{view.question ? t('du.ask') : view.unread.length ? t('add.covered') : t('plan.noQuestion')}</Text>
        </View>
      </View>

      {mine}
      {DU.rules.assumptions.length > 0 && <Text style={s.disclaimer}>{t('du.warning.assumed-steps')}</Text>}
    </View>
  );
}

// Texts

const useOffer = () => {
  const { t } = useApp();
  return (o: Offer) => { const k = claims.find((x) => x.id === o.claimId), e = entries.find((x) => x.id === k?.sourceId); return { figure: t(`unit.${o.unit}`, { value: o.value }), group: k?.group ?? '', metric: k?.metric ?? '', source: e?.title ?? '', madeUp: !!e?.synthetic }; };
};
function Linked({ offer, c }: { offer: Offer; c: OpenCase }) {
  const { t } = useApp(), o = useOffer()(offer);
  if (offer.own) return <OwnOffer offer={offer} c={c} />;
  return (
    <View style={s.linkedBox}>
      <Text style={s.linkedTitle}>{`${o.figure} · ${o.group}`}</Text>
      <Text style={s.linkedMetric}>{o.metric}</Text>
      <Text style={s.linkedSource}>{`${o.source}${o.madeUp ? ` · ${t('draft.madeUp')}` : ''}`}</Text>
    </View>
  );
}
function Place({ d, at }: { d: SavedDocument | undefined; at: number }) { const { t } = useApp(), p = useMemo(() => placeIn(d, at), [d, at]); return p && <Body>{sayPlace(t, p)}</Body>; }
/** In the user's language, or openly not. */
function Reason({ text }: { text: string }) {
  const { t, language } = useApp(), said = sayReason(language, text);
  return said ? <Body>{said}</Body> : <><Body>{t('draft.reasonUnknown')}</Body><Quote>{text}</Quote></>;
}
const SIGNS: Record<DraftRow['status'], string> = { automatic: '✓', confirmed: '✓', rejected: '✕', 'not-sure': '?', 'no-link': '○' };

function DraftAnswer({ c, shown, view, busy, decide, acts, three, work, edit, own }: Parts & { view: DraftView; decide: (useId: string, choice: LinkChoice) => void; acts: Acts; three: { seq: number; e: Extract<Edited, { ok: false }> } | null; work: (f: () => Promise<void>) => void; edit: () => void; own: OwnActs }) {
  const { t, date } = useApp(), text = textOf(shown.documents), live = shown.old === null, d = shown.documents[0];
  return (
    <>
      <Card id="answer" eyebrow={t(c.kind === 'ons' ? 'draft.onsTitle' : 'draft.title')}>
        {view.rows.length > 0 ? (
          <View style={s.summaryGrid}>
            <View style={[s.summaryBox, { backgroundColor: colour.good }]}>
              <Text style={[s.summaryNum, { color: colour.goodText }]}>{view.linked}</Text>
              <Text style={s.summaryLbl}>Matched</Text>
            </View>
            <View style={[s.summaryBox, { backgroundColor: colour.attention }]}>
              <Text style={[s.summaryNum, { color: colour.attentionText }]}>{view.open}</Text>
              <Text style={s.summaryLbl}>Check</Text>
            </View>
            <View style={[s.summaryBox, { backgroundColor: colour.subtle }]}>
              <Text style={[s.summaryNum, { color: colour.soft }]}>{view.none}</Text>
              <Text style={s.summaryLbl}>Unmatched</Text>
            </View>
          </View>
        ) : (
          <Strong id="headline">{t('draft.noFigures')}</Strong>
        )}
        {view.rows.length > 0 && <Text testID="headline" style={s.srOnly}>{t('draft.summary', { linked: view.linked, open: view.open, none: view.none })}</Text>}
        <View style={s.summaryMetaRow}>
          <Strong id="action">{t(`draft.action.${view.action}`)}</Strong>
          <Text testID="as-of" style={s.metaSmall}>{t('draft.asOf', { date: date(view.asOf) })}</Text>
        </View>
        <View style={s.hiddenMeta}><Level level={view.level} /></View>
      </Card>

      <Card tone="attention" eyebrow={t('du.warn')}><Body id="warning">{t(`draft.warning.${view.warning}`)}</Body></Card>
      {d?.fileId && <FileCard d={d} name={c.files.find((f) => f.id === d.fileId)?.name} />}
      {live && c.kind === 'text' && !c.scenarioId && <OwnSources c={c} busy={busy} add={own.add} remove={own.remove} />}
      <Proposals c={c} view={view} text={text} live={live} busy={busy} acts={acts} reason={(x) => <Reason key={x} text={x} />} />
      {live && <Accepted c={c} busy={busy} undo={acts.undo} three={three} />}
      {live && (
        <View style={s.quickPair}>
          {text.length > 20_000 ? <Body id="no-edit">{t('file.noEdit')}</Body> : (
            <Pressable testID="edit" accessibilityRole="button" disabled={busy} onPress={edit} style={s.miniAction}>
              <Text style={s.miniActionText}>{t('edit.open')}</Text>
            </Pressable>
          )}
          <ExportCard key={c.revision} c={c} busy={busy} work={work} />
        </View>
      )}

      {view.rows.map((r, i) => (
        <Card key={r.useId} id={`row-${i}`} tone={r.status === 'not-sure' ? 'attention' : 'card'}>
          <View style={s.rowHead}>
            <Status id={`row-${i}-state`} sign={SIGNS[r.status]} words={t(`draft.status.${r.status}`)} />
            <Text style={s.rowIdx}>{`#${i + 1}`}</Text>
          </View>
          <View style={s.snippetBox}><Passage text={text} row={r} /></View>
          <Place d={d} at={r.start} />
          {r.linked && <Linked offer={r.linked} c={c} />}
          {r.reasons.length > 0 && (
            <View style={s.reasonsBox}>{r.reasons.map((x) => <Reason key={x} text={x} />)}</View>
          )}
          {r.offer && (
            <View style={s.offerBox}>
              <Text testID={`row-${i}-ask`} style={s.offerHeading}>{t('draft.offer')}</Text>
              <Linked offer={r.offer} c={c} />
              {live && (
                <View style={s.actionPair}>
                  <Pressable testID={`row-${i}-yes`} accessibilityRole="button" disabled={busy} onPress={() => decide(r.useId, { choice: 'confirm', claimId: r.offer!.claimId, evidenceVersionId: r.offer!.evidenceVersionId })} style={[s.compactBtn, s.compactBtnYes]}>
                    <Text style={s.compactBtnYesText}>{t('common.yes')}</Text>
                  </Pressable>
                  <Pressable testID={`row-${i}-no`} accessibilityRole="button" disabled={busy} onPress={() => decide(r.useId, { choice: 'reject', claimId: r.offer!.claimId, evidenceVersionId: r.offer!.evidenceVersionId })} style={[s.compactBtn, s.compactBtnQuiet]}>
                    <Text style={s.compactBtnQuietText}>{t('common.no')}</Text>
                  </Pressable>
                </View>
              )}
              {live && <OtherOffers row={r} index={i} busy={busy} decide={decide} show={(o) => <Linked offer={o} c={c} />} />}
            </View>
          )}
          {live && (r.linked && r.status === 'automatic' || r.resettable) && (
            <View style={s.actionPair}>
              {r.linked && r.status === 'automatic' && (
                <Pressable testID={`row-${i}-not-this`} accessibilityRole="button" disabled={busy} onPress={() => decide(r.useId, { choice: 'reject', claimId: r.linked!.claimId, evidenceVersionId: r.linked!.evidenceVersionId })} style={[s.compactBtn, s.compactBtnQuiet]}>
                  <Text numberOfLines={1} style={s.compactBtnQuietText}>{t('draft.notMine')}</Text>
                </Pressable>
              )}
              {r.resettable && (
                <Pressable testID={`row-${i}-reset`} accessibilityRole="button" disabled={busy} onPress={() => decide(r.useId, { choice: 'reset' })} style={[s.compactBtn, s.compactBtnQuiet]}>
                  <Text numberOfLines={1} style={s.compactBtnQuietText}>{t('draft.reset')}</Text>
                </Pressable>
              )}
            </View>
          )}
        </Card>
      ))}
    </>
  );
}
function DraftEvidence({ c, shown, view }: Parts & { view: DraftView }) {
  const { t, date } = useApp(), text = textOf(shown.documents), used = new Set(view.rows.flatMap((r) => (r.linked ? [claims.find((k) => k.id === r.linked!.claimId)?.sourceId] : [])));
  const parts = useMemo(() => { const out: { text: string; on: boolean }[] = []; let at = 0; for (const r of [...view.rows].sort((a, b) => a.start - b.start)) { if (r.start < at) continue; out.push({ text: text.slice(at, r.start), on: false }, { text: text.slice(r.start, r.end), on: true }); at = r.end; } out.push({ text: text.slice(at), on: false }); return out; }, [text, view]);
  return (
    <>
      <Card title={t(c.kind === 'ons' ? 'draft.exampleText' : 'draft.yourText')}><Text testID="full-text" style={s.passage}>{parts.map((p, i) => (p.on ? <Text key={i} style={s.words}>{p.text}</Text> : p.text))}</Text></Card>
      <Strong>{t('draft.sources')}</Strong>
      {entriesFor(c).filter((e) => used.size === 0 || used.has(e.id)).map((e) => <Card key={e.id}><Strong>{e.title}</Strong><Body>{`${e.publisher} · ${date(e.published)}`}</Body>{e.synthetic && <Status sign="!" words={t('draft.madeUp')} />}</Card>)}
      <Body>{t('draft.asOf', { date: date(view.asOf) })}</Body>
    </>
  );
}

function History({ c, openOld }: { c: OpenCase; openOld: (row: RevisionRow) => void }) {
  const { t, date } = useApp(), { message, work } = useWork(), result = useResult(), [rows, setRows] = useState<RevisionRow[]>([]);
  useEffect(() => { work(async () => setRows(await session.run((v) => v.history(c.id)))); }, [c]);
  const said = ({ note: n }: RevisionRow): string => {
    if (n.kind === 'created') return t('history.created');
    if (n.kind === 'pages') return t('history.pages');
    if (n.kind === 'update') return t(n['simulated'] ? 'history.updateMadeUp' : 'history.update');
    if (n.kind === 'edit') return t('history.edit');
    if (n.kind === 'source-added' || n.kind === 'source-newer' || n.kind === 'source-removed') return t(`history.${n.kind}`, { title: String(n['title']) });
    if (n.kind === 'accept' || n.kind === 'decline' || n.kind === 'undo') return t(`history.${n.kind}`, { from: String(n['from']), to: String(n['to']) });
    if (n.kind === 'link') return t(`history.${String(n['choice'])}` as Key, { words: String(n['words']) });
    return n['name'] === 'withdrawalDate' ? t('history.date', { from: date(String(n['from'])), to: date(String(n['to'])) }) : t('history.coverage', { answer: t(`du.answer.${String(n['to'])}` as Key) });
  };
  const then = (v: TextCaseView) => (v.kind === 'du' ? result(v) : t('history.draftResult', { linked: v.linked, open: v.open, none: v.none }));
  return (
    <View style={s.tlWrap}>
      {message && <Notice>{t(message)}</Notice>}
      {rows.map((r, idx) => {
        const isCurrent = r.revision === c.revision;
        const last = idx === rows.length - 1;
        return (
          <View key={r.revision} style={s.tlRow}>
            <View style={s.tlRail}>
              <View style={[s.tlDot, { backgroundColor: isCurrent ? colour.teal : '#B8C0BC' }]} />
              {!last && <View style={s.tlLine} />}
            </View>
            <View testID={`version-${r.revision}`} style={s.tlCard}>
              <View style={s.tlCardHead}>
                <View style={[s.tlBadge, { backgroundColor: isCurrent ? colour.good : colour.slateBg }]}>
                  <Text style={[s.tlBadgeText, { color: isCurrent ? colour.goodText : colour.soft }]}>{t('history.version', { number: r.revision }).toUpperCase()}</Text>
                </View>
                <Text style={s.histDate}>{date(localDay(r.createdAt))}</Text>
              </View>
              <Text style={s.histTitle}>{said(r)}</Text>
              <View style={s.histResultRow}>
                <Text testID={`version-${r.revision}-result`} style={s.histResult}>{t('history.result', { result: then(r.evaluation.result as TextCaseView) })}</Text>
              </View>
              {!isCurrent && (
                <Pressable testID={`version-${r.revision}-open`} accessibilityRole="button" onPress={() => openOld(r)} style={({ pressed }) => [s.sourceLink, pressed && s.dimmed]}>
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
  caseHeader: { backgroundColor: colour.teal, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 16, gap: 14, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, elevation: 6, shadowColor: '#07584A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.18, shadowRadius: 16 },
  caseTopBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  caseTagPill: { backgroundColor: colour.butter, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5 },
  caseTagText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.9, color: colour.butterInk },
  caseHeadline: { fontSize: 26, lineHeight: 32, fontWeight: '800', letterSpacing: -0.5, color: '#FFFFFF' },
  caseTabs: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.16)', borderRadius: 14, padding: 4, gap: 4 },
  caseTab: { flex: 1, minHeight: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  caseTabOn: { backgroundColor: '#FFFFFF' },
  caseTabText: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  caseTabTextOn: { color: colour.teal, fontWeight: '800' },
  caseBody: { paddingHorizontal: 18, paddingTop: 18, gap: 16 },
  tabStack: { gap: 18 },
  duStack: { gap: 18 },

  // Slim Demo Banner
  demoStrip: { backgroundColor: colour.honey, borderWidth: 1, borderColor: colour.attentionBorder, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 9, gap: 8 },
  demoRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  demoLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  demoDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colour.attentionAccent },
  demoLabel: { fontSize: 13, fontWeight: '800', color: colour.attentionText },
  demoHint: { flexShrink: 1, fontSize: 12.5, fontWeight: '500', color: colour.honeyInk },
  demoBtn: { backgroundColor: colour.teal, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  demoBtnText: { fontSize: 12, fontWeight: '800', color: '#FFFFFF' },
  demoExpanded: { fontSize: 12.5, lineHeight: 18, color: colour.attentionText, paddingHorizontal: 2 },
  demoResult: { fontSize: 12.5, fontWeight: '700', color: colour.goodText, paddingHorizontal: 2 },
  dimmed: { opacity: 0.78 },
  disabled: { opacity: 0.45 },

  // Hero Outcome Card (DuAnswer)
  heroCard: { borderRadius: radius.xl, padding: 22, gap: 14, borderWidth: 1 },
  heroGood: { backgroundColor: colour.good, borderColor: colour.accentBorder },
  heroWarn: { backgroundColor: '#FFF7E2', borderColor: colour.attentionBorder },
  heroEyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.0 },
  heroValue: { fontSize: 36, lineHeight: 42, fontWeight: '800', letterSpacing: -0.9, color: colour.text },
  reasonList: { gap: 9 },
  reasonRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  reasonDot: { width: 7, height: 7, borderRadius: 3.5, marginTop: 7 },
  reasonText: { flex: 1, fontSize: 14.5, lineHeight: 21.5, color: colour.text, fontWeight: '500' },
  hypText: { fontSize: 13.5, lineHeight: 19, fontWeight: '700', color: colour.attentionText, marginTop: 2 },
  heroMetaBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(22,32,29,0.12)' },
  heroLevelTap: { flexShrink: 1 },
  heroDate: { fontSize: 12, fontWeight: '600', color: colour.soft },
  heroLevelExplain: { fontSize: 13, lineHeight: 18, color: colour.soft, marginTop: -4 },

  // Question & Answer Cards
  questionCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.attentionBorder, padding: 18, gap: 12, ...shadow.card },
  questionHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  questionBadge: { width: 32, height: 32, borderRadius: 10, backgroundColor: colour.attention, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  questionTitle: { flex: 1, fontSize: 16.5, lineHeight: 22.5, fontWeight: '800', color: colour.text },
  questionSub: { fontSize: 13.5, lineHeight: 20, color: colour.soft },
  answerBtnRow: { flexDirection: 'row', gap: 8, paddingTop: 2 },
  answerChoice: { flex: 1, minHeight: 44, borderRadius: 12, backgroundColor: colour.subtle, borderWidth: 1, borderColor: colour.line, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  answerChoicePrimary: { backgroundColor: colour.teal, borderColor: colour.teal },
  answerChoiceText: { fontSize: 13.5, fontWeight: '700', color: colour.text },
  answerChoicePrimaryText: { color: '#FFFFFF' },

  answeredRow: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, ...shadow.card },
  answeredCopy: { flex: 1, gap: 3 },
  answeredVal: { fontSize: 15.5, fontWeight: '700', color: colour.text },
  inlinePillBtn: { backgroundColor: colour.subtle, borderWidth: 1, borderColor: colour.line, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  inlinePillBtnText: { fontSize: 13, fontWeight: '700', color: colour.text },
  quietBody: { fontSize: 13, lineHeight: 18, color: colour.soft },

  // Next Step & Source
  cleanCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 18, gap: 10, ...shadow.card },
  groupEyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.0, color: colour.teal },
  nextText: { fontSize: 16, lineHeight: 23, fontWeight: '700', color: colour.text },
  nextBtns: { gap: 10, paddingTop: 4 },
  sourceCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 18, gap: 12, ...shadow.card },
  sourceTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sourceTitle: { flex: 1, fontSize: 13.5, fontWeight: '700', color: colour.text },
  quoteBlock: { borderLeftWidth: 3, borderLeftColor: colour.teal, backgroundColor: colour.subtle, borderTopRightRadius: 10, borderBottomRightRadius: 10, paddingVertical: 10, paddingHorizontal: 13 },
  quoteText: { fontSize: 14, lineHeight: 21, color: colour.text },
  sourceLink: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  sourceLinkText: { fontSize: 13.5, fontWeight: '700', color: colour.teal },

  // Understated Warning Note
  quietWarn: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: '#FBF2DC', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
  quietWarnText: { flex: 1, fontSize: 13, lineHeight: 19, color: colour.honeyInk },

  // Grouped Progressive Disclosure Rows
  disclosureGroup: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, overflow: 'hidden', ...shadow.card },
  discRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 15 },
  discPressed: { backgroundColor: colour.subtle },
  discIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  discCopy: { flex: 1, gap: 2 },
  discTitle: { fontSize: 15, fontWeight: '700', color: colour.text },
  discSub: { fontSize: 13, color: colour.soft, fontWeight: '500' },
  discBody: { paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  chevOpen: { transform: [{ rotate: '180deg' }] },

  // Vertical Timeline (Evidence & History)
  tlWrap: { gap: 4 },
  tlMeta: { fontSize: 13, fontWeight: '600', color: colour.muted, paddingHorizontal: 4, marginBottom: 10 },
  tlRow: { flexDirection: 'row', alignItems: 'stretch', gap: 12 },
  tlRail: { width: 16, alignItems: 'center' },
  tlDot: { width: 11, height: 11, borderRadius: 5.5, marginTop: 18 },
  tlLine: { flex: 1, width: 2, backgroundColor: '#DFDAD0', marginTop: 6 },
  tlCard: { flex: 1, backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 16, gap: 10, marginBottom: 16, ...shadow.card },
  tlCardWarn: { borderColor: colour.errorBorder },
  tlCardHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tlDate: { flexShrink: 1, fontSize: 14.5, fontWeight: '800', color: colour.text },
  tlBadge: { borderRadius: 999, paddingHorizontal: 9, paddingVertical: 3.5 },
  tlBadgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },
  tlLastDate: { fontSize: 13.5, fontWeight: '700', color: colour.soft },
  tlRole: { fontSize: 14, lineHeight: 20, color: colour.soft },
  histDate: { fontSize: 12.5, fontWeight: '600', color: colour.muted },
  histTitle: { fontSize: 16, fontWeight: '800', color: colour.text },
  histResultRow: { backgroundColor: colour.subtle, borderRadius: 10, paddingHorizontal: 11, paddingVertical: 8 },
  histResult: { fontSize: 13.5, fontWeight: '600', color: colour.soft },

  // Plan Tab
  planDateHero: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, ...shadow.card },
  planDateLeft: { flex: 1, gap: 3 },
  planDateVal: { fontSize: 21, fontWeight: '800', letterSpacing: -0.4, color: colour.text },
  planResultPill: { borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7 },
  planResultText: { fontSize: 14, fontWeight: '800' },

  scheduleCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, paddingVertical: 14, paddingHorizontal: 18, ...shadow.card },
  scheduleTitle: { marginBottom: 10 },
  scheduleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, paddingVertical: 12 },
  scheduleDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colour.line },
  scheduleDate: { flex: 1, fontSize: 14.5, fontWeight: '600', color: colour.text },
  schedulePill: { borderRadius: 999, paddingHorizontal: 11, paddingVertical: 4.5 },
  schedulePillText: { fontSize: 13, fontWeight: '800' },

  openQBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: 11, backgroundColor: '#FFF5DD', borderRadius: 16, padding: 15 },
  openQCopy: { flex: 1, gap: 3 },
  openQLabel: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9, color: colour.attentionText },
  openQText: { fontSize: 14.5, lineHeight: 20.5, fontWeight: '600', color: colour.text },
  disclaimer: { fontSize: 12.5, lineHeight: 18.5, color: colour.muted, paddingHorizontal: 6, textAlign: 'center' },

  // Footer Pin / Delete
  footerSection: { gap: 14, paddingTop: 6 },
  footerActions: { flexDirection: 'row', gap: 10 },
  footerBtn: { flex: 1, minHeight: 46, borderRadius: 14, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  footerDanger: { backgroundColor: colour.errorCard, borderColor: colour.errorBorder },
  footerBtnText: { fontSize: 14, fontWeight: '700', color: colour.text },
  trial: { backgroundColor: colour.page, borderRadius: 14, padding: 12, gap: 8 },
  summaryGrid: { flexDirection: 'row', gap: 8 },
  summaryBox: { flex: 1, borderRadius: 14, paddingVertical: 11, alignItems: 'center', gap: 1 },
  summaryNum: { fontSize: 22, fontWeight: '800' },
  summaryLbl: { fontSize: 11.5, fontWeight: '700', color: colour.soft },
  summaryMetaRow: { gap: 2 },
  metaSmall: { fontSize: 12.5, color: colour.muted, fontWeight: '500' },
  hiddenMeta: { paddingTop: 2 },
  quickPair: { gap: 10 },
  miniAction: { backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  miniActionText: { fontSize: 14.5, fontWeight: '700', color: colour.text },
  rowHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowIdx: { fontSize: 12, fontWeight: '700', color: colour.muted },
  snippetBox: { backgroundColor: colour.subtle, borderRadius: 12, padding: 11 },
  linkedBox: { gap: 2, paddingLeft: 10, borderLeftWidth: 3, borderLeftColor: colour.teal },
  linkedTitle: { fontSize: 15, fontWeight: '800', color: colour.text },
  linkedMetric: { fontSize: 13.5, lineHeight: 19, color: colour.soft },
  linkedSource: { fontSize: 12.5, color: colour.muted, fontWeight: '500' },
  reasonsBox: { backgroundColor: colour.page, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 7, gap: 3 },
  offerBox: { backgroundColor: colour.card, borderRadius: 14, borderWidth: 1, borderColor: colour.line, padding: 12, gap: 10 },
  offerHeading: { fontSize: 13, fontWeight: '800', color: colour.attentionText, letterSpacing: 0.2 },
  actionPair: { flexDirection: 'row', gap: 8 },
  compactBtn: { flex: 1, minHeight: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  compactBtnYes: { backgroundColor: colour.teal },
  compactBtnYesText: { fontSize: 13.5, fontWeight: '800', color: '#FFFFFF' },
  compactBtnQuiet: { backgroundColor: colour.subtle, borderWidth: 1, borderColor: colour.line },
  compactBtnQuietText: { fontSize: 13, fontWeight: '700', color: colour.text },
  srOnly: { width: 0, height: 0, opacity: 0 },
  passage: { fontSize: 16, lineHeight: 26, color: colour.soft },
  words: { fontWeight: '700', color: colour.text, backgroundColor: colour.attention },
});

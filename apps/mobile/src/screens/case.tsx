/** One case: Answer, Evidence, Plan and History. What is shown is what was saved; nothing is worked out for the screen alone, except "what if". */
import { addWorkingDays, WEEKENDS, type CivilDate, draftAnswerLines, duAnswerLines, duEvidenceLines, textLines, whenAnswerChanges, type CaseView, type DraftRow, type DraftView, type DuView, type LinkChoice, type Offer } from '@unfoldit/core';
import type { Change, OpenCase, RevisionRow, SavedDocument, SuppliedSource } from '@unfoldit/store';
import { useEffect, useMemo, useState } from 'react';
import { BackHandler, StyleSheet, Text, View } from 'react-native';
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
import { colour } from '../theme';
import { Big, Body, Button, Card, Choices, Field, Notice, Page, Quote, Row, Status, Strong, Tap } from '../ui';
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
import { Accepted, EditText, ExportCard, Passage, Proposals, type Acts } from './repair';

type View4 = 'answer' | 'evidence' | 'plan' | 'history';
type TextCaseView = DuView | DraftView;
interface Shown { view: TextCaseView; documents: SavedDocument[]; old: number | null }
type Save = (f: (c: OpenCase) => Change | null) => void;
interface OwnActs { add: (s?: SuppliedSource) => void; remove: (s: SuppliedSource) => void }
interface Parts { ask: () => void; c: OpenCase; shown: Shown; busy: boolean; save: Save; openLine: (noticeId: string, lines: number[]) => void }

/** A notice of this case: one of the three real ones, or a made-up one from a demo update. */
const pageFor = (c: OpenCase) => (id: string, covered: boolean) => { const n = movedBy(c.events).find((x) => x.id === id); return n ? movedPage(n) : realPage(id, covered); };

export function CaseScreen({ id, back: leave }: { id: string; back: () => void }) {
  const { t, date } = useApp(), { busy, message, say, work } = useWork(), titleOf = useTitle();
  const at0 = waitingFile()?.for === 'source' ? 'source' : 'case';
  const [c, setCase] = useState<OpenCase | null>(null), [tab, setTab] = useState<View4 | null>(null), [old, setOld] = useState<{ row: RevisionRow; documents: SavedDocument[] } | null>(null);
  const [line, setLine] = useState<{ notice: string; lines: number[] } | null>(null), [sure, setSure] = useState(false);
  const [at, setAt] = useState<'case' | 'edit' | 'office' | 'source'>(waitingFile()?.for === 'source' ? 'source' : 'case'), [newer, setNewer] = useState<string | null>(() => { const w = waitingFile(); return w?.for === 'source' ? w.sourceId ?? null : null; }), [three, setThree] = useState<{ seq: number; e: Extract<Edited, { ok: false }> } | null>(null), [next, setNext] = useState<Key | null>(null), [talk, setTalk] = useState(at0 === 'case');
  const load = async () => { const next = await session.run((v) => v.openCase(id)); if (!next) return leave(); setCase(next); setTab((now) => now ?? (next.goal === 'explain' ? 'evidence' : 'answer')); };
  /** The user's own words are talked about first. Examples and demos open with their figures, as they are made to show them. */
  const chats = !!c && c.kind === 'text' && !c.scenarioId && !!configuredAgentHost, back = () => (chats && !talk ? setTalk(true) : leave());
  // Opening the paper is what counts as seeing its news.
  useEffect(() => { work(async () => { await load(); await session.run((v) => v.seen(id)); }); }, [id]);
  useEffect(() => {
    const press = BackHandler.addEventListener('hardwareBackPress', () => { if (at !== 'case') { setAt('case'); work(load); return true; } if (line) { setLine(null); return true; } if (old) { setOld(null); return true; } if (chats && !talk) { setTalk(true); return true; } return false; });
    return () => press.remove();
  }, [line, old, at, talk, chats]);
  if (!c) return <Page title={t('common.working')}>{message && <Notice>{t(message)}</Notice>}<BackButton back={back} /></Page>;
  if (c.missing) return <MissingText c={c} title={titleOf(c)} reload={load} back={back} />;
  if (c.form === 'document') return <DocumentCase c={c} back={leave} reload={load} busy={busy} message={message} say={say} work={work} />;
  if (chats && talk) return <PaperHelp key={`${c.id}:${c.revision}`} caseId={c.id} revision={c.revision} text={textOf(c.documents)} title={titleOf(c)} back={leave} details={() => setTalk(false)} main={null} warnings={[]} />;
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
  return (
    <Page key={`${tab}-${old?.row.revision ?? 'now'}`} title={titleOf(c)}>
      <Row><BackButton back={back} />{old && <Button id="latest" label={t('case.latest')} onPress={() => setOld(null)} />}</Row>
      {old && <Notice id="old-version">{t('case.old', { number: old.row.revision })}</Notice>}
      {message && <Notice>{t(message)}</Notice>}
      {c.scenarioId && (
        <Card id="demo" tone="attention" title={t('demo.tag')}>
          <Body>{t('demo.text')}</Body>
          {next && <Notice id="demo-next-result">{t(next)}</Notice>}
          {!old && !isReplay(c) && <Button id="demo-next" label={t('demo.next')} disabled={busy} onPress={() => work(async () => { setNext(null); const r = await session.run((v) => updates.nextForDemo(v, c.scenarioId!)); await load(); setNext(r === 'loaded' ? 'demo.loaded' : r === 'no-more' ? 'demo.noMore' : 'updates.refused'); })} />}
        </Card>
      )}
      <Choices id="view" role="tab" chosen={tab} onChoose={(k) => { setTab(k); if (k === 'history') setOld(null); }} items={(['answer', 'evidence', 'plan', 'history'] as const).map((key) => ({ key, label: t(`case.${key}`) }))} />
      {at === 'case' && !old && <HandoffWarnings c={c} changed={() => work(load)} />}
      {(tab === 'answer' || tab === 'evidence') && (
        <Listen id="listen" about="private" what={`case/${c.id}/${shown.old ?? c.revision}/${tab}`} lines={(l) => (view.kind === 'du'
          ? tab === 'answer' ? duAnswerLines(view, wording(l)) : duEvidenceLines(view, wording(l), new Set(movedBy(c.events).filter((n) => n.madeUp).map((n) => n.id)))
          : tab === 'answer' ? draftAnswerLines(view, wording(l)) : textLines(textOf(shown.documents), l))} />
      )}
      {tab === 'answer' && (view.kind === 'du' ? <DuAnswer {...parts} view={view} /> : <DraftAnswer {...parts} view={view} decide={decide} acts={acts} three={three} work={work} own={own} edit={() => setAt('edit')} />)}
      {tab === 'evidence' && (view.kind === 'du' ? <DuEvidence {...parts} view={view} /> : <DraftEvidence {...parts} view={view} />)}
      {tab === 'plan' && <Plan {...parts} />}
      {tab === 'history' && <History c={c} openOld={(row) => work(async () => { const documents = await session.run((v) => v.documentsAt(c.id, row.revision)); setOld({ row, documents }); setTab('answer'); })} />}
      {!old && tab === 'answer' && (
        <>
          {(!c.scenarioId || isReplay(c)) && <WatchCard c={c} changed={() => work(load)} />}
          <Button id="pin" quiet label={t(c.pinned ? 'cases.unpin' : 'cases.pin')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.pin(c.id, !c.pinned)); await load(); })} />
          {sure ? <Card tone="errorCard"><Strong>{t('case.deleteAsk')}</Strong><Row><Button id="delete-yes" danger label={t('case.deleteYes')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.deleteCase(c.id)); forgetAgent(c.id); leave(); })} /><Button id="delete-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} /></Row></Card>
            : <Button id="delete" quiet label={t('case.delete')} onPress={() => setSure(true)} />}
        </>
      )}
    </Page>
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
  const trial = useMemo(() => (tried ? whatIf(c, tried) : null), [tried, c]), coveredNow = isCovered(shown.documents);
  const source = view.source, record = source && pageOf(source.noticeId, coveredNow), lines = record && source ? record.fields[source.field] ?? [] : [];
  const asking = live && (view.question !== null || answering);
  return (
    <>
      <Card id="answer" tone={view.percents.length === 1 ? 'good' : 'attention'} eyebrow={t('du.forDate', { date: date(view.withdrawalDate) })}>
        <Big id="headline">{result(view)}</Big>
        <Reasons view={view} c={c} />
        <Level level={view.level} />
        <Body id="as-of">{t('du.asOf', { date: date(view.asOf) })}</Body>
      </Card>
      {record && source && (
        <Tap id="source-line" label={`${t('du.source')}. ${t('du.notice', { date: date(record.issued) })}. ${t('du.sourceOpen')}`} onPress={() => openLine(source.noticeId, lines)}>
          <Strong>{`${t('du.source')} · ${t('du.notice', { date: date(record.issued) })}`}</Strong>
          <Quote id="source-quote">{record.lines.filter((l) => lines.includes(l.line)).map((l) => l.text ?? t('du.sourceCovered')).join(' ')}</Quote>
          <Status sign="›" words={t('du.sourceOpen')} />
        </Tap>
      )}
      <Card eyebrow={t('du.next')}>
        <Strong id="action">{t(`du.action.${view.action}`)}</Strong>
        {live && view.action === 'show-clear-page' && <Button id="show-clear" label={t('add.showClear')} disabled={busy} onPress={() => save(showClearPages)} />}
        {live && view.status !== 'refused' && <Button id="ask-office" quiet label={t('office.open')} onPress={ask} />}
      </Card>
      <Card tone="attention" eyebrow={t('du.warn')}><Body id="warning">{t(`du.warning.${view.warning}`)}</Body></Card>
      {asking && (
        <Card id="question" title={t('du.ask')}>
          <Body>{t('du.askText')}</Body>
          <Row>{([['yes', 'common.yes'], ['no', 'common.no'], ['dont-know', 'common.dontKnow']] as const).map(([k, words]) => <Button key={k} id={`cover-${k}`} quiet label={t(words)} disabled={busy} onPress={() => { setAnswering(false); save((x) => answerCoverage(x, k)); }} />)}</Row>
        </Card>
      )}
      {live && facts.coverage !== 'not-answered' && !asking && (
        <Card eyebrow={t('du.changeAnswer')}><Strong id="your-answer">{t(`du.answer.${facts.coverage}`)}</Strong>{view.action === 'ask-office' && <Body>{t('du.askedEnough')}</Body>}<Button id="change-answer" quiet label={t('du.ask')} onPress={() => setAnswering(true)} /></Card>
      )}
      {live && (
        <Card id="try" title={t('du.try')}>
          <Field id="try-date" label={t('du.tryLabel')} value={typed} onChangeText={(v) => { setTyped(v); setTried(null); }} keyboardType="numbers-and-punctuation" maxLength={10} />
          <Button id="try-run" quiet label={t('du.tryRun')} onPress={() => setTried(typed.trim())} />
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
        </Card>
      )}
      <Card id="national" eyebrow={t('du.national')}>
        <Status id="national-state" sign="?" words={t('du.nationalState')} />
        <Body>{t('du.nationalText')}</Body>
        {view.national.alternatives.length > 0 && <Body id="national-figures">{t('du.nationalFigures', { percents: percents(view.national.alternatives) })}</Body>}
      </Card>
    </>
  );
}
function DuEvidence({ c, shown, view, openLine }: Parts & { view: DuView }) {
  const pageOf = pageFor(c), madeUp = new Set(movedBy(c.events).filter((n) => n.madeUp).map((n) => n.id));
  const { t, date } = useApp(), coveredNow = isCovered(shown.documents);
  return (
    <>
      <Body id="as-of">{t('du.asOf', { date: date(view.asOf) })}</Body>
      {view.notices.map((n) => {
        const p = pageOf(n.id, coveredNow), at = p.fields['lastAdmissionDate'] ?? [], words = n.dateUnread ? t('du.lastDateUnread') : n.date ? t('du.lastDate', { date: date(n.date) }) : '';
        return (
          <Tap key={n.id} id={`notice-${n.id}`} tone={n.dateUnread ? 'attention' : 'card'} label={[t('du.notice', { date: date(n.issued) }), words, t(`du.role.${n.role}`), t('du.openPage')].join('. ')} onPress={() => openLine(n.id, at)}>
            <Strong>{t('du.notice', { date: date(n.issued) })}</Strong>
            {madeUp.has(n.id) && <Status sign="!" words={t('demo.madeUp')} />}
            <Status sign={n.dateUnread ? '▨' : '○'} words={words} />
            <Body>{t(`du.role.${n.role}`)}</Body>
            <Quote>{p.lines.filter((l) => at.includes(l.line)).map((l) => l.text ?? t('page.unread')).join(' ')}</Quote>
            <Status sign="›" words={t('du.openPage')} />
          </Tap>
        );
      })}
    </>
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
  if (view.kind !== 'du') return <><Card><Body>{t('plan.draft')}</Body>{view.action === 'answer-suggestions' && <Strong>{t('plan.offers', { count: view.rows.filter((r) => r.offer).length })}</Strong>}</Card>{mine}</>;
  return (
    <>
      <Card eyebrow={t('plan.date')}><Big id="plan-date">{date(view.withdrawalDate)}</Big><Strong>{result(view)}</Strong></Card>
      <Card id="plan-changes" title={t('plan.changes')}>{turns.map((x) => <Body key={x.date} id={`turn-${x.date}`}>{t('plan.from', { date: date(x.date), result: x.percents.length ? result(x) : t('plan.needs') })}</Body>)}</Card>
      <Card title={t('plan.open')}><Body id="plan-question">{view.question ? t('du.ask') : view.unread.length ? t('add.covered') : t('plan.noQuestion')}</Body></Card>
      {mine}
      {DU.rules.assumptions.length > 0 && <Body>{t('du.warning.assumed-steps')}</Body>}
    </>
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
  return <View><Strong>{`${o.figure} · ${o.group}`}</Strong><Body>{o.metric}</Body><Body>{`${o.source}${o.madeUp ? ` · ${t('draft.madeUp')}` : ''}`}</Body></View>;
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
      <Card id="answer" tone={view.attention ? 'attention' : 'good'} eyebrow={t(c.kind === 'ons' ? 'draft.onsTitle' : 'draft.title')}>
        <Strong id="headline">{view.rows.length ? t('draft.summary', { linked: view.linked, open: view.open, none: view.none }) : t('draft.noFigures')}</Strong>
        <Strong id="action">{t(`draft.action.${view.action}`)}</Strong>
        <Level level={view.level} />
        <Body id="as-of">{t('draft.asOf', { date: date(view.asOf) })}</Body>
      </Card>
      <Card tone="attention" eyebrow={t('du.warn')}><Body id="warning">{t(`draft.warning.${view.warning}`)}</Body></Card>
      {d?.fileId && <FileCard d={d} name={c.files.find((f) => f.id === d.fileId)?.name} />}
      {live && c.kind === 'text' && !c.scenarioId && <OwnSources c={c} busy={busy} add={own.add} remove={own.remove} />}
      <Proposals c={c} view={view} text={text} live={live} busy={busy} acts={acts} reason={(x) => <Reason key={x} text={x} />} />
      {live && <Accepted c={c} busy={busy} undo={acts.undo} three={three} />}
      {live && <>{text.length > 20_000 ? <Body id="no-edit">{t('file.noEdit')}</Body> : <Button id="edit" quiet label={t('edit.open')} disabled={busy} onPress={edit} />}<ExportCard key={c.revision} c={c} busy={busy} work={work} /></>}
      {view.effects.length > 0 && <Strong>{t('draft.figures')}</Strong>}
      {view.rows.map((r, i) => (
        <Card key={r.useId} id={`row-${i}`}>
          <Passage text={text} row={r} />
          <Place d={d} at={r.start} />
          <Status id={`row-${i}-state`} sign={SIGNS[r.status]} words={t(`draft.status.${r.status}`)} />
          {r.linked && <Linked offer={r.linked} c={c} />}
          {r.reasons.map((x) => <Reason key={x} text={x} />)}
          {r.offer && (
            <View style={s.trial}>
              <Strong id={`row-${i}-ask`}>{t('draft.offer')}</Strong>
              <Linked offer={r.offer} c={c} />
              {live && <Row>
                <Button id={`row-${i}-yes`} label={t('common.yes')} disabled={busy} onPress={() => decide(r.useId, { choice: 'confirm', claimId: r.offer!.claimId, evidenceVersionId: r.offer!.evidenceVersionId })} />
                <Button id={`row-${i}-no`} quiet label={t('common.no')} disabled={busy} onPress={() => decide(r.useId, { choice: 'reject', claimId: r.offer!.claimId, evidenceVersionId: r.offer!.evidenceVersionId })} />
              </Row>}
              {live && <OtherOffers row={r} index={i} busy={busy} decide={decide} show={(o) => <Linked offer={o} c={c} />} />}
            </View>
          )}
          {live && r.linked && r.status === 'automatic' && <Button id={`row-${i}-not-this`} quiet label={t('draft.notMine')} disabled={busy} onPress={() => decide(r.useId, { choice: 'reject', claimId: r.linked!.claimId, evidenceVersionId: r.linked!.evidenceVersionId })} />}
          {live && r.resettable && <Button id={`row-${i}-reset`} quiet label={t('draft.reset')} disabled={busy} onPress={() => decide(r.useId, { choice: 'reset' })} />}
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
    <>
      {message && <Notice>{t(message)}</Notice>}
      {rows.map((r) => (
        <Card key={r.revision} id={`version-${r.revision}`} eyebrow={`${t('history.version', { number: r.revision })} · ${date(localDay(r.createdAt))}`}>
          <Strong>{said(r)}</Strong>
          <Body id={`version-${r.revision}-result`}>{t('history.result', { result: then(r.evaluation.result as TextCaseView) })}</Body>
          {r.revision !== c.revision && <Button id={`version-${r.revision}-open`} quiet label={t('history.open')} onPress={() => openOld(r)} />}
        </Card>
      ))}
    </>
  );
}

const s = StyleSheet.create({
  trial: { backgroundColor: colour.page, borderRadius: 12, padding: 12, gap: 8 },
  passage: { fontSize: 16, lineHeight: 26, color: colour.soft },
  words: { fontWeight: '700', color: colour.text, backgroundColor: colour.attention },
});

/** One case: Answer, Evidence, Plan and History. What is shown is what was saved; nothing is worked out for the screen alone, except "what if". */
import { whenAnswerChanges, type CaseView, type DraftRow, type DraftView, type DuView, type LinkChoice, type Offer } from '@unfoldit/core';
import type { Change, OpenCase, RevisionRow, SavedDocument } from '@unfoldit/store';
import { useEffect, useMemo, useState } from 'react';
import { BackHandler, StyleSheet, Text, View } from 'react-native';
import { answerCoverage, askedNow, changeDate, claims, duInput, entries, factsOf, isCovered, relinkFor, showClearPages, textOf, whatIf } from '../case/build';
import { DU, page as pageOf } from '../case/example';
import type { Key } from '../i18n';
import { sayReason } from '../i18n/reasons';
import { localDay, session, useApp, useWork } from '../session';
import { colour } from '../theme';
import { Big, Body, Button, Card, Choices, Field, Notice, Page, Quote, Row, Status, Strong, Tap } from '../ui';
import { useTitle } from './home';
import { BackButton, LEVEL_SIGN, PageCards } from './page';

type View4 = 'answer' | 'evidence' | 'plan' | 'history';
interface Shown { view: CaseView; documents: SavedDocument[]; old: number | null }
type Save = (f: (c: OpenCase) => Change | null) => void;
interface Parts { c: OpenCase; shown: Shown; busy: boolean; save: Save; openLine: (noticeId: string, lines: number[]) => void }

export function CaseScreen({ id, back }: { id: string; back: () => void }) {
  const { t, date } = useApp(), { busy, message, say, work } = useWork(), titleOf = useTitle();
  const [c, setCase] = useState<OpenCase | null>(null), [tab, setTab] = useState<View4 | null>(null), [old, setOld] = useState<{ row: RevisionRow; documents: SavedDocument[] } | null>(null);
  const [line, setLine] = useState<{ notice: string; lines: number[] } | null>(null), [sure, setSure] = useState(false);
  const load = async () => { const next = await session.run((v) => v.openCase(id)); if (!next) return back(); setCase(next); setTab((now) => now ?? (next.goal === 'explain' ? 'evidence' : 'answer')); };
  useEffect(() => { work(load); }, [id]);
  useEffect(() => {
    const press = BackHandler.addEventListener('hardwareBackPress', () => { if (line) { setLine(null); return true; } if (old) { setOld(null); return true; } return false; });
    return () => press.remove();
  }, [line, old]);
  if (!c || !tab) return <Page title={t('common.working')}>{message && <Notice>{t(message)}</Notice>}<BackButton back={back} /></Page>;

  const shown: Shown = old ? { view: old.row.evaluation.result as CaseView, documents: old.documents, old: old.row.revision } : { view: c.evaluation.result as CaseView, documents: c.documents, old: null };
  /** Saves one change on the version that is on the screen. If the case moved on, it is opened again instead. */
  const after = async (r: { ok: boolean; reason?: string }) => { await load(); if (!r.ok) say('common.conflict'); };
  const save: Save = (f) => work(async () => { const change = f(c); if (change) await after(await session.run((v) => v.saveRevision(c.id, c.revision, change))); });
  const decide = (useId: string, choice: LinkChoice) => work(async () => after(await session.run((v) => v.decideLink(c.id, c.revision, useId, choice, relinkFor(c)))));
  const parts: Parts = { c, shown, busy, save, openLine: (notice, lines) => setLine({ notice, lines }) };

  if (line) {
    const p = pageOf(line.notice, isCovered(shown.documents));
    return <Page key={`${line.notice}-${line.lines.join()}`} title={t('page.title', { date: date(p.issued) })}><BackButton back={() => setLine(null)} /><PageCards page={p} selected={line.lines} select={(lines) => setLine({ notice: line.notice, lines })} /></Page>;
  }
  const { view } = shown;
  return (
    <Page key={`${tab}-${old?.row.revision ?? 'now'}`} title={titleOf(c)}>
      <Row><BackButton back={back} />{old && <Button id="latest" label={t('case.latest')} onPress={() => setOld(null)} />}</Row>
      {old && <Notice id="old-version">{t('case.old', { number: old.row.revision })}</Notice>}
      {message && <Notice>{t(message)}</Notice>}
      <Choices id="view" role="tab" chosen={tab} onChoose={(k) => { setTab(k); if (k === 'history') setOld(null); }} items={(['answer', 'evidence', 'plan', 'history'] as const).map((key) => ({ key, label: t(`case.${key}`) }))} />
      {tab === 'answer' && (view.kind === 'du' ? <DuAnswer {...parts} view={view} /> : <DraftAnswer {...parts} view={view} decide={decide} />)}
      {tab === 'evidence' && (view.kind === 'du' ? <DuEvidence {...parts} view={view} /> : <DraftEvidence {...parts} view={view} />)}
      {tab === 'plan' && <Plan {...parts} />}
      {tab === 'history' && <History c={c} openOld={(row) => work(async () => { const documents = await session.run((v) => v.documentsAt(c.id, row.revision)); setOld({ row, documents }); setTab('answer'); })} />}
      {!old && tab === 'answer' && (
        <>
          <Button id="pin" quiet label={t(c.pinned ? 'cases.unpin' : 'cases.pin')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.pin(c.id, !c.pinned)); await load(); })} />
          {sure ? <Card tone="errorCard"><Strong>{t('case.deleteAsk')}</Strong><Row><Button id="delete-yes" danger label={t('case.deleteYes')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.deleteCase(c.id)); back(); })} /><Button id="delete-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} /></Row></Card>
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
function Reasons({ view }: { view: DuView }) {
  const { t, date, language } = useApp();
  return (
    <>
      {view.reasons.map((r) => <Body key={r.when} id={`reason-${r.when}`}>{t(r.when === 'covered' ? 'du.whenCovered' : r.when === 'not-covered' ? 'du.whenNotCovered' : r.dates.length > 1 ? 'du.whenEveryoneBoth' : 'du.whenEveryone', { percent: r.percent, dates: r.dates.map(date).join(` ${language === 'hi' ? 'या' : 'or'} `) })}</Body>)}
      {view.unread.map((u) => <Body key={u.noticeId} id="reason-unread">{t('du.unreadDate', { date: date(pageOf(u.noticeId, false).issued) })}</Body>)}
      {view.hypothetical && <Strong id="hypothetical">{t('du.hypothetical')}</Strong>}
    </>
  );
}
function DuAnswer({ c, shown, view, busy, save, openLine }: Parts & { view: DuView }) {
  const { t, date, percents } = useApp(), result = useResult(), facts = factsOf(c), live = shown.old === null;
  const [typed, setTyped] = useState(facts.date), [tried, setTried] = useState<string | null>(null), [answering, setAnswering] = useState(false);
  const trial = useMemo(() => (tried ? whatIf(c, tried) : null), [tried, c]), coveredNow = isCovered(shown.documents);
  const source = view.source, record = source && pageOf(source.noticeId, coveredNow), lines = record && source ? record.fields[source.field] ?? [] : [];
  const asking = live && (view.question !== null || answering);
  return (
    <>
      <Card id="answer" tone={view.percents.length === 1 ? 'good' : 'attention'} eyebrow={t('du.forDate', { date: date(view.withdrawalDate) })}>
        <Big id="headline">{result(view)}</Big>
        <Reasons view={view} />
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
              <Big id="try-headline">{result(trial)}</Big>
              <Reasons view={trial} />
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
function DuEvidence({ shown, view, openLine }: Parts & { view: DuView }) {
  const { t, date } = useApp(), coveredNow = isCovered(shown.documents);
  return (
    <>
      <Body id="as-of">{t('du.asOf', { date: date(view.asOf) })}</Body>
      {view.notices.map((n) => {
        const p = pageOf(n.id, coveredNow), at = p.fields['lastAdmissionDate'] ?? [], words = n.dateUnread ? t('du.lastDateUnread') : n.date ? t('du.lastDate', { date: date(n.date) }) : '';
        return (
          <Tap key={n.id} id={`notice-${n.id}`} tone={n.dateUnread ? 'attention' : 'card'} label={[t('du.notice', { date: date(n.issued) }), words, t(`du.role.${n.role}`), t('du.openPage')].join('. ')} onPress={() => openLine(n.id, at)}>
            <Strong>{t('du.notice', { date: date(n.issued) })}</Strong>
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
function Plan({ c, shown }: Parts) {
  const { t, date } = useApp(), result = useResult(), { view } = shown;
  const turns = useMemo(() => { if (view.kind !== 'du') return []; const f = factsOf(c), { withdrawalDate: _, ...rest } = duInput({ date: view.withdrawalDate, coverage: 'not-answered', covered: isCovered(shown.documents) }, askedNow(c)); return f ? whenAnswerChanges({ ...rest, checkedOn: view.asOf }, '2026-11-25', '2027-01-10') : []; }, [c, shown]);
  if (view.kind !== 'du') return <Card><Body>{t('plan.draft')}</Body>{view.action === 'answer-suggestions' && <Strong>{t('plan.offers', { count: view.rows.filter((r) => r.offer).length })}</Strong>}<Body id="plan-nothing">{t('plan.nothing')}</Body></Card>;
  return (
    <>
      <Card eyebrow={t('plan.date')}><Big id="plan-date">{date(view.withdrawalDate)}</Big><Strong>{result(view)}</Strong></Card>
      <Card id="plan-changes" title={t('plan.changes')}>{turns.map((x) => <Body key={x.date} id={`turn-${x.date}`}>{t('plan.from', { date: date(x.date), result: x.percents.length ? result(x) : t('plan.needs') })}</Body>)}</Card>
      <Card title={t('plan.open')}><Body id="plan-question">{view.question ? t('du.ask') : view.unread.length ? t('add.covered') : t('plan.noQuestion')}</Body></Card>
      <Card><Strong id="plan-nothing">{t('plan.nothing')}</Strong></Card>
      <Body>{t(DU.rules.assumptions.length ? 'du.warning.assumed-steps' : 'plan.nothing')}</Body>
    </>
  );
}

// Texts

const useOffer = () => {
  const { t } = useApp();
  return (o: Offer) => { const k = claims.find((x) => x.id === o.claimId), e = entries.find((x) => x.id === k?.sourceId); return { figure: t(`unit.${o.unit}`, { value: o.value }), group: k?.group ?? '', metric: k?.metric ?? '', source: e?.title ?? '', madeUp: !!e?.synthetic }; };
};
function Linked({ offer }: { offer: Offer }) {
  const { t } = useApp(), o = useOffer()(offer);
  return <View><Strong>{`${o.figure} · ${o.group}`}</Strong><Body>{o.metric}</Body><Body>{`${o.source}${o.madeUp ? ` · ${t('draft.madeUp')}` : ''}`}</Body></View>;
}
/** In the user's language, or openly not. */
function Reason({ text }: { text: string }) {
  const { t, language } = useApp(), said = sayReason(language, text);
  return said ? <Body>{said}</Body> : <><Body>{t('draft.reasonUnknown')}</Body><Quote>{text}</Quote></>;
}
const SIGNS: Record<DraftRow['status'], string> = { automatic: '✓', confirmed: '✓', rejected: '✕', 'not-sure': '?', 'no-link': '○' };
const near = (text: string, r: { start: number; end: number }) => ({ before: `${r.start > 60 ? '…' : ''}${text.slice(Math.max(0, r.start - 60), r.start)}`.replace(/\s+/g, ' '), after: `${text.slice(r.end, r.end + 60)}${r.end + 60 < text.length ? '…' : ''}`.replace(/\s+/g, ' ') });
function Passage({ text, row }: { text: string; row: { start: number; end: number; words: string } }) { const n = near(text, row); return <Text style={s.passage}>{n.before}<Text style={s.words}>{row.words}</Text>{n.after}</Text>; }

function DraftAnswer({ c, shown, view, busy, decide }: Parts & { view: DraftView; decide: (useId: string, choice: LinkChoice) => void }) {
  const { t, date } = useApp(), text = textOf(shown.documents), live = shown.old === null;
  return (
    <>
      <Card id="answer" tone={view.attention ? 'attention' : 'good'} eyebrow={t(c.kind === 'ons' ? 'draft.onsTitle' : 'draft.title')}>
        <Strong id="headline">{view.rows.length ? t('draft.summary', { linked: view.linked, open: view.open, none: view.none }) : t('draft.noFigures')}</Strong>
        <Strong id="action">{t(`draft.action.${view.action}`)}</Strong>
        <Level level={view.level} />
        <Body id="as-of">{t('draft.asOf', { date: date(view.asOf) })}</Body>
      </Card>
      <Card tone="attention" eyebrow={t('du.warn')}><Body id="warning">{t(`draft.warning.${view.warning}`)}</Body></Card>
      {view.rows.map((r, i) => (
        <Card key={r.useId} id={`row-${i}`}>
          <Passage text={text} row={r} />
          <Status id={`row-${i}-state`} sign={SIGNS[r.status]} words={t(`draft.status.${r.status}`)} />
          {r.linked && <Linked offer={r.linked} />}
          {r.reasons.map((x) => <Reason key={x} text={x} />)}
          {r.offer && (
            <View style={s.trial}>
              <Strong id={`row-${i}-ask`}>{t('draft.offer')}</Strong>
              <Linked offer={r.offer} />
              {live && <Row>
                <Button id={`row-${i}-yes`} label={t('common.yes')} disabled={busy} onPress={() => decide(r.useId, { choice: 'confirm', claimId: r.offer!.claimId, evidenceVersionId: r.offer!.evidenceVersionId })} />
                <Button id={`row-${i}-no`} quiet label={t('common.no')} disabled={busy} onPress={() => decide(r.useId, { choice: 'reject', claimId: r.offer!.claimId, evidenceVersionId: r.offer!.evidenceVersionId })} />
              </Row>}
            </View>
          )}
          {live && r.linked && r.status === 'automatic' && <Button id={`row-${i}-not-this`} quiet label={`${t('common.no')}: ${r.words}`} disabled={busy} onPress={() => decide(r.useId, { choice: 'reject', claimId: r.linked!.claimId, evidenceVersionId: r.linked!.evidenceVersionId })} />}
          {live && r.resettable && <Button id={`row-${i}-reset`} quiet label={t('draft.reset')} disabled={busy} onPress={() => decide(r.useId, { choice: 'reset' })} />}
        </Card>
      ))}
      {view.effects.length > 0 && (
        <>
          <Card title={t('draft.effects')}><Body>{t('draft.effectsText')}</Body></Card>
          {view.effects.map((e, i) => {
            const row = view.rows.find((r) => r.useId === e.useId);
            return <Card key={i} id={`effect-${i}`} tone={e.action === 'change' || e.action === 'ask' ? 'attention' : 'card'}>{row && <Passage text={text} row={row} />}<Status sign={e.action === 'change' ? '✎' : e.action === 'ask' ? '?' : '○'} words={t(`effect.${e.action}`)} />{e.from !== null && e.to !== null && <Strong>{t('draft.becomes', { from: e.from, to: e.to })}</Strong>}<Reason text={e.reason} />{e.history && <Reason text={e.history} />}</Card>;
          })}
        </>
      )}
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
      {entries.filter((e) => used.size === 0 || used.has(e.id)).map((e) => <Card key={e.id}><Strong>{e.title}</Strong><Body>{`${e.publisher} · ${date(e.published)}`}</Body>{e.synthetic && <Status sign="!" words={t('draft.madeUp')} />}</Card>)}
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
    if (n.kind === 'link') return t(`history.${String(n['choice'])}` as Key, { words: String(n['words']) });
    return n['name'] === 'withdrawalDate' ? t('history.date', { from: date(String(n['from'])), to: date(String(n['to'])) }) : t('history.coverage', { answer: t(`du.answer.${String(n['to'])}` as Key) });
  };
  const then = (v: CaseView) => (v.kind === 'du' ? result(v) : t('history.draftResult', { linked: v.linked, open: v.open, none: v.none }));
  return (
    <>
      {message && <Notice>{t(message)}</Notice>}
      {rows.map((r) => (
        <Card key={r.revision} id={`version-${r.revision}`} eyebrow={`${t('history.version', { number: r.revision })} · ${date(localDay(r.createdAt))}`}>
          <Strong>{said(r)}</Strong>
          <Body id={`version-${r.revision}-result`}>{t('history.result', { result: then(r.evaluation.result as CaseView) })}</Body>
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

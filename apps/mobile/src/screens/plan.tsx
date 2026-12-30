/** The user's plan for one case: the next step and its three dates, every step, reminders, and steps of their own. */
import { addDays, parseDate, timeline, WEEKENDS, type CivilDate, type DocumentView, type DuView, type LineRef, type PlanStep, type StepSpec, type Timing } from '@unfoldit/core';
import type { OpenCase, SavedPlan } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import native from '../../modules/vault/src';
import { addStep, canPlan, moveStep, ownStep, practiceSteps, savePlanOf, syncPlan } from '../case/plan';
import { clockNow, syncReminders } from '../reminders';
import { newId, session, useApp, useWork } from '../session';
import { DatesCard } from './dates';
import { Big, Body, Button, Card, Choices, Field, Notice, Row, Status, Strong } from '../ui';

export const useStepWords = () => { const { t } = useApp(); return (s: Pick<PlanStep, 'key' | 'params'>) => (s.key === 'own' ? s.params['words']! : t(`steps.what.${s.key}` as 'steps.what.withdraw', s.params)); };
export const today = (): CivilDate => clockNow(new Date()).date;

interface Loaded { plan: SavedPlan; moved: string[]; offered: StepSpec[] }

export function PlanPart({ c, openLine, view = null, openDate }: { c: OpenCase; openLine?: (noticeId: string, lines: number[]) => void; view?: DocumentView | null; openDate?: (line: LineRef) => void }) {
  const { t, date } = useApp(), { busy, message, work } = useWork(), words = useStepWords();
  const [loaded, setLoaded] = useState<Loaded | null>(null), [adding, setAdding] = useState(false), [said, setSaid] = useState(false), [notices, setNotices] = useState(() => native.noticeState());
  const load = async () => {
    const synced = await session.run((v) => syncPlan(v, c));
    const plan = await session.run((v) => v.plan(c.id));
    await session.run((v) => syncReminders(v, native, t('steps.reminderWords'), new Date()));
    setLoaded((old) => ({ plan, moved: synced.moved.length ? synced.moved : (old?.moved ?? []), offered: synced.offered }));
  };
  useEffect(() => { work(load); }, [c]);
  if (!loaded) return <>{message && <Notice>{t(message)}</Notice>}</>;

  const { plan, moved, offered } = loaded, now = today(), times = timeline(plan.steps, plan.facts, now, WEEKENDS), tomorrow = addDays(now, 1)!;
  const change = (f: () => Promise<unknown>) => work(async () => { await f(); await load(); });
  const open = plan.steps.filter((s) => s.state === 'open' && times.get(s.id)!.status !== 'passed');
  const order = (s: PlanStep) => s.target ?? times.get(s.id)!.startBy ?? times.get(s.id)!.official ?? '9999';
  const next = plan.achievedAt ? undefined : [...open].sort((a, b) => (order(a) < order(b) ? -1 : 1))[0];
  const closed = plan.steps.filter((s) => s.state === 'open' && times.get(s.id)!.status === 'passed');
  const calendar = (s: PlanStep, at: CivilDate) => setSaid(native.openCalendar(t('steps.calendarTitle'), at, t('steps.calendarNote')) === 'no-app');

  return (
    <>
      {message && <Notice>{t(message)}</Notice>}
      {said && <Notice id="plan-said">{t('steps.noApp')}</Notice>}
      {moved.length > 0 && <Notice id="plan-moved">{t('steps.movedNow')}</Notice>}
      {plan.steps.length === 0 && canPlan(c) && (
        <Card title={t('steps.title')}>
          <Body>{t('steps.makeText')}</Body>
          <Button id="plan-make" label={t('steps.make')} disabled={busy} onPress={() => change(() => session.run((v) => savePlanOf(v, c)))} />
        </Card>
      )}
      {next && <StepCard id="plan-next" eyebrow={t('steps.next')} step={next} timing={times.get(next.id)!} c={c} busy={busy} openLine={openLine} />}
      {plan.achievedAt && <Card tone="good"><Body id="plan-goal-done">{t('steps.goalDone')}</Body><Button id="plan-goal-undo" quiet label={t('steps.goalUndo')} disabled={busy} onPress={() => change(() => session.run((v) => v.achieveGoal(c.id, false)))} /></Card>}
      <DatesCard view={view} steps={plan.steps} facts={plan.facts} open={openDate} />
      {plan.steps.length > 0 && <Strong>{t('steps.all')}</Strong>}
      {plan.steps.map((s, i) => {
        const at = s.target ?? times.get(s.id)!.startBy ?? times.get(s.id)!.official;
        return (
          <StepCard key={s.id} id={`step-${i}`} step={s} timing={times.get(s.id)!} c={c} busy={busy} openLine={openLine}>
            <StepActs i={i} step={s} timing={times.get(s.id)!} busy={busy}
              set={(patch) => change(() => session.run((v) => v.setStep(c.id, s.id, patch)))}
              tomorrow={tomorrow}
              received={(fact, day) => change(() => session.run((v) => v.setPlanFact(c.id, fact, day)))} />
            {at && s.state === 'open' && <Button id={`step-calendar-${i}`} quiet label={t('steps.calendar')} disabled={busy} onPress={() => calendar(s, at)} />}
            {s.key === 'practice' && s.state === 'open' && <Button id="practice-move" quiet label={t('steps.practiceMove')} disabled={busy} onPress={() => change(() => session.run((v) => v.savePlan(c.id, moveStep(plan.steps, s.id, 3))))} />}
          </StepCard>
        );
      })}
      {closed.length > 0 && <Card id="plan-closed" tone="attention" title={t('steps.closed')}>{closed.map((s) => <Body key={s.id}>{`${words(s)} · ${date(times.get(s.id)!.official!)}`}</Body>)}</Card>}
      {offered.length > 0 && <Card id="plan-offered"><Body>{t('steps.offered')}</Body>{offered.map((s) => <Row key={s.id}><Strong>{words(s)}</Strong><Button id={`offer-${s.id}`} quiet label={t('steps.offerAdd')} disabled={busy} onPress={() => change(() => session.run((v) => addStep(v, c.id, s)))} /></Row>)}</Card>}

      {plan.steps.length > 0 && (
        <Card>
          {notices === 'allowed' ? <Body id="remind-on">{t('steps.remindOn')}</Body> : (
            <>
              {notices === 'refused' && <Body id="remind-off">{t('steps.remindOff')}</Body>}
              <Button id="plan-remind" label={t('steps.remind')} disabled={busy} onPress={() => work(async () => { if (notices === 'refused') native.openAppSettings(); else setNotices(await native.askNotice()); await load(); })} />
            </>
          )}
          <Body>{t('steps.remindText')}</Body>
          <Body>{t('steps.workdays')}</Body>
          {!plan.achievedAt && <Button id="plan-goal" quiet label={t('steps.goal')} disabled={busy} onPress={() => change(() => session.run((v) => v.achieveGoal(c.id, true)))} />}
        </Card>
      )}
      {c.kind === 'du' && !plan.steps.some((s) => s.key === 'practice') && (
        <Card><Body>{t('steps.practiceText')}</Body><Button id="plan-practice" quiet label={t('steps.practice')} disabled={busy} onPress={() => change(() => session.run(async (v) => { await addStep(v, c.id, practiceSteps(now)[0]!); }))} /></Card>
      )}
      {adding ? <OwnForm busy={busy} add={(s, received) => { setAdding(false); change(() => session.run(async (v) => { await addStep(v, c.id, s); if (received && s.due.kind === 'after') await v.setPlanFact(c.id, s.due.fact, received); })); }} />
        : <Button id="plan-own" quiet label={t('steps.own')} disabled={busy} onPress={() => setAdding(true)} />}
      {plan.steps.length === 0 && <Card><Strong id="plan-nothing">{t('plan.nothing')}</Strong></Card>}
    </>
  );
}

/** One step: what it is, its three dates on three lines, where the date comes from, and what proves it. */
function StepCard({ id, eyebrow, step, timing, c, openLine, children }: { id: string; eyebrow?: string; step: PlanStep; timing: Timing; c: OpenCase; busy: boolean; openLine: ((noticeId: string, lines: number[]) => void) | undefined; children?: React.ReactNode }) {
  const { t, date } = useApp(), words = useStepWords(), next = id === 'plan-next';
  const source = step.due.kind === 'none' ? null : step.due.source;
  const state = step.state === 'open' ? t(`steps.status.${timing.status}`) : t(`steps.state.${step.state}`);
  const checked = c.kind === 'du' && source && !source.madeUp ? (c.evaluation.result as DuView).asOf : null;
  const notice = source && /^du-(\d{4}-\d{2}-\d{2})$/.exec(source.id);
  return (
    <Card id={id} {...(eyebrow ? { eyebrow } : {})} tone={step.state !== 'open' ? 'card' : timing.status === 'open' ? 'good' : 'attention'}>
      <Strong id={`${id}-words`}>{words(step)}</Strong>
      <Status id={`${id}-state`} sign={step.state === 'done' ? '✓' : step.state === 'open' ? '○' : '▨'} words={state} />
      {next ? <Big id="plan-official">{timing.official ? t('steps.official', { date: date(timing.official) }) : t('steps.officialNone')}</Big> : <Body>{timing.official ? t('steps.official', { date: date(timing.official) }) : t('steps.officialNone')}</Body>}
      <Body {...(next ? { id: 'plan-start' } : {})}>{timing.startBy ? t('steps.start', { date: date(timing.startBy) }) : t('steps.startNone')}</Body>
      <Body {...(next ? { id: 'plan-target' } : {})}>{step.target ? t('steps.target', { date: date(step.target) }) : t('steps.targetNone')}</Body>
      {timing.targetTooLate && <Status sign="!" words={t('steps.targetLate')} />}
      {timing.unknownWait && <Body>{t('steps.unknownWait')}</Body>}
      {step.movedFrom && <Status id={`${id}-moved`} sign="!" words={t('steps.moved', { date: date(step.movedFrom) })} />}
      <Body>{`${t(`steps.owner.${step.owner}`)} · ${t(`steps.proof.${step.proof}`)}`}</Body>
      {source && (source.madeUp ? <Status sign="!" words={t('steps.sourceMadeUp')} />
        : notice && source.line !== null ? <><Body>{t('steps.sourceNotice', { date: date(notice[1]!), line: source.line })}</Body>{openLine && <Button id={`${id}-line`} quiet label={t('steps.showLine')} onPress={() => openLine(source.id, [source.line!])} />}</>
          : source.line !== null ? <Body>{t('steps.sourcePaper', { line: source.line })}</Body> : null)}
      {step.due.kind !== 'none' && !source && <Body>{t('steps.sourceYou')}</Body>}
      {checked && <Body>{t('steps.checked', { date: date(checked) })}</Body>}
      {children}
    </Card>
  );
}

function StepActs({ i, step, timing, busy, set, tomorrow, received }: { i: number; step: PlanStep; timing: Timing; busy: boolean; set: (patch: { state?: PlanStep['state']; target?: CivilDate | null }) => void; tomorrow: CivilDate; received: (fact: string, day: CivilDate) => void }) {
  const { t } = useApp();
  const [typing, setTyping] = useState<'target' | 'received' | null>(null), [text, setText] = useState(''), [bad, setBad] = useState(false);
  if (step.state !== 'open') return step.state === 'source-gone' ? null : <Button id={`step-reopen-${i}`} quiet label={t('steps.reopen')} disabled={busy} onPress={() => set({ state: 'open' })} />;
  const use = () => {
    const day = parseDate(text.trim());
    if (!day) return setBad(true);
    if (typing === 'received' && step.due.kind === 'after') received(step.due.fact, day); else set({ target: day });
    setTyping(null); setText(''); setBad(false);
  };
  return (
    <>
      <Row>
        <Button id={`step-done-${i}`} quiet label={t('steps.done')} disabled={busy} onPress={() => set({ state: 'done' })} />
        <Button id={`step-tomorrow-${i}`} quiet label={t('steps.tomorrow')} disabled={busy} onPress={() => set({ target: tomorrow })} />
        <Button id={`step-another-${i}`} quiet label={t('steps.another')} disabled={busy} onPress={() => setTyping('target')} />
        {step.due.kind !== 'none' && <Button id={`step-wrong-${i}`} quiet label={t('steps.wrong')} disabled={busy} onPress={() => set({ state: 'wrong-date' })} />}
        <Button id={`step-stop-${i}`} quiet label={t('steps.stop')} disabled={busy} onPress={() => set({ state: 'stopped' })} />
      </Row>
      {timing.status === 'needs-receipt-date' && typing !== 'received' && <Button id={`step-received-${i}`} label={t('steps.receivedSave')} disabled={busy} onPress={() => setTyping('received')} />}
      {typing && <><Field id={`step-date-${i}`} label={t('steps.dateLabel', { example: '2027-01-31' })} value={text} onChangeText={setText} maxLength={10} keyboardType="numbers-and-punctuation" />{bad && <Status sign="!" words={t('steps.badDate')} />}<Button id={`step-date-use-${i}`} label={t('steps.setDate')} disabled={busy} onPress={use} /></>}
    </>
  );
}

function OwnForm({ busy, add }: { busy: boolean; add: (s: StepSpec, received: CivilDate | null) => void }) {
  const { t } = useApp();
  const [how, setHow] = useState<'fixed' | 'after'>('fixed'), [words, setWords] = useState(''), [day, setDay] = useState(''), [days, setDays] = useState(''), [lead, setLead] = useState(''), [bad, setBad] = useState(false);
  const count = (s: string) => (/^\d{1,3}$/.test(s.trim()) ? Number(s.trim()) : null);
  const save = () => {
    const at = day.trim() ? parseDate(day.trim()) : null, need = lead.trim() ? count(lead) : 0, after = count(days);
    if (!words.trim() || need === null || (day.trim() && !at) || (how === 'fixed' ? !at : after === null)) return setBad(true);
    const id = `own-${newId()}`;
    add(ownStep(id, words.trim(), how === 'fixed' ? { date: at! } : { days: after!, fact: `received-${id}` }, need), how === 'after' ? at : null);
  };
  return (
    <Card title={t('steps.own')}>
      <Field id="own-words" label={t('steps.ownWords')} value={words} onChangeText={setWords} maxLength={120} />
      <Choices id="own-how" chosen={how} onChoose={setHow} items={[{ key: 'fixed' as const, label: t('steps.ownFixed') }, { key: 'after' as const, label: t('steps.ownAfter') }]} />
      {how === 'after' && <Field id="own-days" label={t('steps.ownDays')} value={days} onChangeText={setDays} maxLength={3} keyboardType="number-pad" />}
      <Field id="own-date" label={how === 'fixed' ? t('steps.dateLabel', { example: '2027-01-31' }) : t('steps.ownReceived')} value={day} onChangeText={setDay} maxLength={10} keyboardType="numbers-and-punctuation" />
      <Field id="own-lead" label={t('steps.ownLead')} value={lead} onChangeText={setLead} maxLength={3} keyboardType="number-pad" />
      {bad && <Status sign="!" words={t('steps.badDate')} />}
      <Button id="own-add" label={t('steps.ownAdd')} disabled={busy} onPress={save} />
    </Card>
  );
}


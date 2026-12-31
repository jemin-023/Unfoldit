/** The user's plan for one case: smart best-date automation, app handoff tiles, clean steps, reminders, and custom steps. */
import { addDays, parseDate, timeline, WEEKENDS, type CivilDate, type DocumentView, type DuView, type LineRef, type PlanStep, type StepSpec, type Timing } from '@unfoldit/core';
import type { OpenCase, SavedPlan } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import native from '../../modules/vault/src';
import { autoPrefs } from '../automation';
import { addStep, canPlan, moveStep, ownStep, practiceSteps, savePlanOf, syncPlan } from '../case/plan';
import { BellRingIcon, CalendarPlusIcon, CheckIcon, ChevronRight, ClockIcon, LockIcon, PlusIcon, ShareIcon } from '../icons';
import { clockNow, syncReminders } from '../reminders';
import { newId, session, useApp, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { AutomationPrompt } from './automation';
import { DatesCard } from './dates';
import { Body, Button, Card, Choices, Divider, Field, Notice, Row, Status, Strong } from '../ui';

export const useStepWords = () => { const { t } = useApp(); return (s: Pick<PlanStep, 'key' | 'params'>) => (s.key === 'own' ? s.params['words']! : t(`steps.what.${s.key}` as 'steps.what.withdraw', s.params)); };
export const today = (): CivilDate => clockNow(new Date()).date;

interface Loaded { plan: SavedPlan; moved: string[]; offered: StepSpec[] }

export function PlanPart({ c, openLine, view = null, openDate }: { c: OpenCase; openLine?: (noticeId: string, lines: number[]) => void; view?: DocumentView | null; openDate?: (line: LineRef) => void }) {
  const { t, date, language } = useApp(), { busy, message, work } = useWork(), words = useStepWords();
  const hi = language === 'hi';
  const [loaded, setLoaded] = useState<Loaded | null>(null), [adding, setAdding] = useState(false), [said, setSaid] = useState(false), [notices, setNotices] = useState(() => native.noticeState());
  const [autoOn, setAutoOn] = useState(() => autoPrefs.remindersOn());
  const [autoAdded, setAutoAdded] = useState(false);

  const load = async () => {
    const synced = await session.run((v) => syncPlan(v, c));
    const plan = await session.run((v) => v.plan(c.id));
    const allowedNow = native.noticeState();
    setNotices(allowedNow);
    const shouldAuto = autoPrefs.remindersOn() && allowedNow === 'allowed' && plan.steps.length > 0;
    setAutoOn(autoPrefs.remindersOn());
    await session.run((v) => syncReminders(v, native, t('steps.reminderWords'), new Date()));
    if (shouldAuto) setAutoAdded(true);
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
  const calendar = (s: PlanStep, at: CivilDate) => setSaid(native.openCalendar(words(s), at, t('steps.calendarNote')) === 'no-app');
  const shareDate = (s: PlanStep, at: CivilDate) => {
    void Share.share({
      title: words(s),
      message: `${words(s)}\n${t('steps.official', { date: date(at) })}\n\nUnfoldIt`,
    }).catch(() => undefined);
  };
  const showPractice = c.kind === 'du' && !plan.steps.some((s) => s.key === 'practice');

  const enableReminders = () => work(async () => {
    if (notices === 'refused') {
      native.openAppSettings();
    } else {
      const nextState = await native.askNotice();
      setNotices(nextState);
      if (nextState === 'allowed') {
        autoPrefs.setReminders(true);
        setAutoOn(true);
        setAutoAdded(true);
      }
    }
    await load();
  });

  const nextTime = next ? times.get(next.id)! : null;
  const nextAt = next && nextTime ? (next.target ?? nextTime.startBy ?? nextTime.official) : null;

  return (
    <View style={ps.wrap}>
      {message && <Notice>{t(message)}</Notice>}
      {said && <Notice id="plan-said">{t('steps.noApp')}</Notice>}
      {moved.length > 0 && <Notice id="plan-moved">{t('steps.movedNow')}</Notice>}

      {/* One-time automation permission prompt */}
      <AutomationPrompt onChanged={() => { void load(); }} />

      {plan.steps.length === 0 && canPlan(c) && (
        <View style={ps.heroCard}>
          <View style={ps.heroHead}>
            <Text style={ps.sectionEyebrow}>{t('steps.title').toUpperCase()}</Text>
            <Text style={ps.heroSub}>{t('steps.makeText')}</Text>
          </View>
          <Button id="plan-make" label={t('steps.make')} disabled={busy} onPress={() => change(() => session.run((v) => savePlanOf(v, c)))} />
        </View>
      )}

      {/* Smart Best-Date Hero Card with Auto-Reminder & App Icon Picker */}
      {next && nextTime && (
        <View testID="plan-next" style={ps.bestCard}>
          <View style={ps.bestTopRow}>
            <Text style={ps.bestEyebrow}>{hi ? 'सबसे सही तारीख' : 'BEST DATE TO ACT'}</Text>
            {autoAdded && autoOn && notices === 'allowed' ? (
              <View style={ps.autoChip}>
                <CheckIcon size={11} color={colour.goodText} />
                <Text style={ps.autoChipText}>{hi ? 'रिमाइंडर सेट' : 'Auto-added'}</Text>
              </View>
            ) : (
              <Status id="plan-next-state" sign="○" words={t(`steps.status.${nextTime.status}`)} />
            )}
          </View>
          <Text testID="plan-official" style={ps.bestDate}>
            {nextTime.official ? date(nextTime.official) : t('steps.officialNone')}
          </Text>
          <Text testID="plan-next-words" style={ps.bestTitle}>{words(next)}</Text>
          <View style={ps.bestMetaPills}>
            {nextTime.startBy && (
              <View style={ps.metaPill}>
                <Text testID="plan-start" style={ps.metaPillText}>{t('steps.start', { date: date(nextTime.startBy) })}</Text>
              </View>
            )}
            {next.target && (
              <View style={ps.metaPill}>
                <Text testID="plan-target" style={ps.metaPillText}>{t('steps.target', { date: date(next.target) })}</Text>
              </View>
            )}
          </View>

          {/* Branded 1-tap App Picker Bar for this deadline */}
          {nextAt && (
            <View style={ps.appBar}>
              <Pressable accessibilityRole="button" onPress={enableReminders} style={({ pressed }) => [ps.appTile, pressed && ps.dim]}>
                <View style={[ps.appIconBox, { backgroundColor: colour.teal }]}>
                  <BellRingIcon size={17} color="#FFFFFF" />
                </View>
                <Text style={ps.appTileLbl}>{notices === 'allowed' ? (hi ? 'सेट है' : 'Reminders') : (hi ? 'रिमाइंडर' : 'Remind')}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => calendar(next, nextAt)} style={({ pressed }) => [ps.appTile, pressed && ps.dim]}>
                <View style={[ps.appIconBox, { backgroundColor: '#1A73E8' }]}>
                  <CalendarPlusIcon size={17} color="#FFFFFF" />
                </View>
                <Text style={ps.appTileLbl}>{hi ? 'कैलेंडर' : 'Calendar'}</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => shareDate(next, nextAt)} style={({ pressed }) => [ps.appTile, pressed && ps.dim]}>
                <View style={[ps.appIconBox, { backgroundColor: '#47524E' }]}>
                  <ShareIcon size={17} color="#FFFFFF" />
                </View>
                <Text style={ps.appTileLbl}>{hi ? 'शेयर' : 'More apps'}</Text>
              </Pressable>
            </View>
          )}

          {openLine && next.due.kind !== 'none' && next.due.source && !next.due.source.madeUp && next.due.source.line !== null && (
            <Pressable
              testID="plan-next-line" accessibilityRole="button"
              onPress={() => openLine(next.due.kind !== 'none' && next.due.source ? next.due.source.id : '', [next.due.kind !== 'none' && next.due.source?.line ? next.due.source.line : 1])}
              style={({ pressed }) => [ps.lineLink, pressed && ps.dim]}
            >
              <Text style={ps.lineLinkText}>{t('steps.showLine')}</Text>
              <ChevronRight size={14} color={colour.teal} />
            </Pressable>
          )}
        </View>
      )}

      {plan.achievedAt && <Card tone="good"><Body id="plan-goal-done">{t('steps.goalDone')}</Body><Button id="plan-goal-undo" quiet label={t('steps.goalUndo')} disabled={busy} onPress={() => change(() => session.run((v) => v.achieveGoal(c.id, false)))} /></Card>}
      <DatesCard view={view} steps={plan.steps} facts={plan.facts} open={openDate} />

      {plan.steps.length > 0 && <Text style={ps.listHeading}>{t('steps.all').toUpperCase()}</Text>}
      {plan.steps.map((s, i) => {
        const tm = times.get(s.id)!;
        const at = s.target ?? tm.startBy ?? tm.official;
        return (
          <StepCard key={s.id} id={`step-${i}`} step={s} timing={tm} c={c} busy={busy} openLine={openLine}>
            <StepActs i={i} step={s} timing={tm} busy={busy}
              set={(patch) => change(() => session.run((v) => v.setStep(c.id, s.id, patch)))}
              tomorrow={tomorrow}
              received={(fact, day) => change(() => session.run((v) => v.setPlanFact(c.id, fact, day)))} />
            {at && s.state === 'open' && (
              <View style={ps.miniActionRow}>
                <Pressable testID={`step-calendar-${i}`} accessibilityRole="button" disabled={busy} onPress={() => calendar(s, at)} style={({ pressed }) => [ps.miniChip, pressed && ps.dim]}>
                  <CalendarPlusIcon size={13} color="#1A73E8" />
                  <Text style={ps.miniChipText}>{t('steps.calendar')}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" disabled={busy} onPress={() => shareDate(s, at)} style={({ pressed }) => [ps.miniChip, pressed && ps.dim]}>
                  <ShareIcon size={13} color={colour.soft} />
                  <Text style={ps.miniChipText}>{hi ? 'शेयर' : 'Share'}</Text>
                </Pressable>
              </View>
            )}
            {s.key === 'practice' && s.state === 'open' && <Button id="practice-move" quiet label={t('steps.practiceMove')} disabled={busy} onPress={() => change(() => session.run((v) => v.savePlan(c.id, moveStep(plan.steps, s.id, 3))))} />}
          </StepCard>
        );
      })}
      {closed.length > 0 && (
        <View testID="plan-closed" style={ps.closedBox}>
          <Text style={ps.closedTitle}>{t('steps.closed')}</Text>
          {closed.map((s) => <Text key={s.id} style={ps.closedRow}>{`${words(s)} · ${date(times.get(s.id)!.official!)}`}</Text>)}
        </View>
      )}
      {offered.length > 0 && <Card id="plan-offered"><Body>{t('steps.offered')}</Body>{offered.map((s) => <Row key={s.id}><Strong>{words(s)}</Strong><Button id={`offer-${s.id}`} quiet label={t('steps.offerAdd')} disabled={busy} onPress={() => change(() => session.run((v) => addStep(v, c.id, s)))} /></Row>)}</Card>}

      {plan.steps.length > 0 && (
        <View style={ps.remindCard}>
          {notices === 'allowed' ? (
            <View style={ps.remindOnRow}>
              <CheckIcon size={15} color={colour.goodText} />
              <Text testID="remind-on" style={ps.remindOnText}>{t('steps.remindOn')}</Text>
            </View>
          ) : (
            <>
              {notices === 'refused' && <Body id="remind-off">{t('steps.remindOff')}</Body>}
              <Button id="plan-remind" icon={<BellRingIcon size={16} color="#FFFFFF" />} label={t('steps.remind')} disabled={busy} onPress={enableReminders} />
            </>
          )}
          <Text style={ps.meta}>{t('steps.remindText')}</Text>
          {!plan.achievedAt && <Button id="plan-goal" quiet label={t('steps.goal')} disabled={busy} onPress={() => change(() => session.run((v) => v.achieveGoal(c.id, true)))} />}
        </View>
      )}

      {adding ? (
        <OwnForm busy={busy} onCancel={() => setAdding(false)} add={(s, received) => { setAdding(false); change(() => session.run(async (v) => { await addStep(v, c.id, s); if (received && s.due.kind === 'after') await v.setPlanFact(c.id, s.due.fact, received); })); }} />
      ) : (
        <View style={ps.toolsCard}>
          {showPractice && (
            <>
              <Pressable
                testID="plan-practice" accessibilityRole="button" disabled={busy}
                onPress={() => change(() => session.run(async (v) => { await addStep(v, c.id, practiceSteps(now)[0]!); }))}
                style={({ pressed }) => [ps.toolRow, pressed && ps.toolPressed]}
              >
                <View style={[ps.toolIcon, { backgroundColor: colour.attention }]}>
                  <ClockIcon size={17} color={colour.attentionText} />
                </View>
                <View style={ps.toolCopy}>
                  <Text style={ps.toolTitle}>{t('steps.practice')}</Text>
                  <Text style={ps.toolSub}>{t('steps.practiceText')}</Text>
                </View>
                <ChevronRight size={16} color={colour.muted} />
              </Pressable>
              <Divider />
            </>
          )}
          <Pressable
            testID="plan-own" accessibilityRole="button" disabled={busy}
            onPress={() => setAdding(true)}
            style={({ pressed }) => [ps.toolRow, pressed && ps.toolPressed]}
          >
            <View style={[ps.toolIcon, { backgroundColor: colour.good }]}>
              <PlusIcon size={17} color={colour.teal} />
            </View>
            <View style={ps.toolCopy}>
              <Text style={ps.toolTitle}>{t('steps.own')}</Text>
              <Text style={ps.toolSub}>{hi ? 'अपनी कोई तारीख या रिमाइंडर जोड़ें' : 'Track a personal date or follow-up'}</Text>
            </View>
            <ChevronRight size={16} color={colour.muted} />
          </Pressable>
        </View>
      )}

      {plan.steps.length === 0 && (
        <View style={ps.quietNote}>
          <LockIcon size={14} color={colour.muted} />
          <Text testID="plan-nothing" style={ps.quietNoteText}>{t('plan.nothing')}</Text>
        </View>
      )}
    </View>
  );
}

/** Clean compact step card without giant stacked button walls. */
function StepCard({ id, step, timing, c, openLine, children }: { id: string; step: PlanStep; timing: Timing; c: OpenCase; busy: boolean; openLine: ((noticeId: string, lines: number[]) => void) | undefined; children?: React.ReactNode }) {
  const { t, date } = useApp(), words = useStepWords();
  const source = step.due.kind === 'none' ? null : step.due.source;
  const state = step.state === 'open' ? t(`steps.status.${timing.status}`) : t(`steps.state.${step.state}`);
  const checked = c.kind === 'du' && source && !source.madeUp ? (c.evaluation.result as DuView).asOf : null;
  const notice = source && /^du-(\d{4}-\d{2}-\d{2})$/.exec(source.id);
  const open = step.state === 'open' && timing.status === 'open';
  return (
    <View testID={id} style={[ps.stepCard, open ? ps.stepGood : step.state === 'open' ? ps.stepWarn : null]}>
      <View style={ps.stepTop}>
        <Text testID={`${id}-words`} style={ps.stepTitle}>{words(step)}</Text>
        <Status id={`${id}-state`} sign={step.state === 'done' ? '✓' : step.state === 'open' ? '○' : '▨'} words={state} />
      </View>
      <View style={ps.dateLines}>
        <Text style={ps.dateLineText}>{timing.official ? t('steps.official', { date: date(timing.official) }) : t('steps.officialNone')}</Text>
        {timing.startBy && <Text style={ps.dateSubText}>{t('steps.start', { date: date(timing.startBy) })}</Text>}
        {step.target && <Text style={ps.dateSubText}>{t('steps.target', { date: date(step.target) })}</Text>}
      </View>
      {timing.targetTooLate && <Status sign="!" words={t('steps.targetLate')} />}
      {step.movedFrom && <Status id={`${id}-moved`} sign="!" words={t('steps.moved', { date: date(step.movedFrom) })} />}
      {source && (source.madeUp ? <Status sign="!" words={t('steps.sourceMadeUp')} />
        : notice && source.line !== null && openLine ? (
          <Pressable testID={`${id}-line`} accessibilityRole="button" onPress={() => openLine(source.id, [source.line!])} style={ps.lineLink}>
            <Text style={ps.lineLinkText}>{`${t('steps.showLine')} · ${date(notice[1]!)}`}</Text>
            <ChevronRight size={14} color={colour.teal} />
          </Pressable>
        ) : null)}
      {checked && <Text style={ps.meta}>{t('steps.checked', { date: date(checked) })}</Text>}
      {children}
    </View>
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
      <View style={ps.miniActionRow}>
        <Pressable testID={`step-done-${i}`} accessibilityRole="button" disabled={busy} onPress={() => set({ state: 'done' })} style={[ps.miniChip, ps.miniChipTeal]}>
          <CheckIcon size={12} color="#FFFFFF" />
          <Text style={ps.miniChipTealText}>{t('steps.done')}</Text>
        </Pressable>
        <Pressable testID={`step-tomorrow-${i}`} accessibilityRole="button" disabled={busy} onPress={() => set({ target: tomorrow })} style={ps.miniChip}>
          <Text style={ps.miniChipText}>{t('steps.tomorrow')}</Text>
        </Pressable>
        <Pressable testID={`step-another-${i}`} accessibilityRole="button" disabled={busy} onPress={() => setTyping('target')} style={ps.miniChip}>
          <Text style={ps.miniChipText}>{t('steps.another')}</Text>
        </Pressable>
        {step.due.kind !== 'none' && (
          <Pressable testID={`step-wrong-${i}`} accessibilityRole="button" disabled={busy} onPress={() => set({ state: 'wrong-date' })} style={ps.miniChip}>
            <Text style={ps.miniChipText}>{t('steps.wrong')}</Text>
          </Pressable>
        )}
        <Pressable testID={`step-stop-${i}`} accessibilityRole="button" disabled={busy} onPress={() => set({ state: 'stopped' })} style={ps.miniChip}>
          <Text style={[ps.miniChipText, { color: colour.error }]}>{t('steps.stop')}</Text>
        </Pressable>
      </View>
      {timing.status === 'needs-receipt-date' && typing !== 'received' && <Button id={`step-received-${i}`} label={t('steps.receivedSave')} disabled={busy} onPress={() => setTyping('received')} />}
      {typing && <><Field id={`step-date-${i}`} label={t('steps.dateLabel', { example: '2027-01-31' })} value={text} onChangeText={setText} maxLength={10} keyboardType="numbers-and-punctuation" />{bad && <Status sign="!" words={t('steps.badDate')} />}<Button id={`step-date-use-${i}`} label={t('steps.setDate')} disabled={busy} onPress={use} /></>}
    </>
  );
}

function OwnForm({ busy, add, onCancel }: { busy: boolean; add: (s: StepSpec, received: CivilDate | null) => void; onCancel: () => void }) {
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
      <Row>
        <Button id="own-add" label={t('steps.ownAdd')} disabled={busy} onPress={save} />
        <Button id="own-cancel" quiet label={t('common.cancel')} onPress={onCancel} />
      </Row>
    </Card>
  );
}

const ps = StyleSheet.create({
  wrap: { gap: 18 },
  dim: { opacity: 0.78 },
  heroCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 20, gap: 16, ...shadow.card },
  heroHead: { gap: 6 },
  sectionEyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.0, color: colour.teal },
  heroSub: { fontSize: 14.5, lineHeight: 21, color: colour.soft },

  // Smart Best-Date Hero Card
  bestCard: { backgroundColor: colour.good, borderRadius: radius.xl, borderWidth: 1, borderColor: colour.accentBorder, padding: 20, gap: 12 },
  bestTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  bestEyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.0, color: colour.goodText },
  autoChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFFFFF', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  autoChipText: { fontSize: 11.5, fontWeight: '800', color: colour.goodText },
  bestDate: { fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -0.7, color: colour.text },
  bestTitle: { fontSize: 15.5, lineHeight: 21.5, fontWeight: '700', color: colour.text },
  bestMetaPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metaPill: { backgroundColor: 'rgba(255,255,255,0.75)', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5 },
  metaPillText: { fontSize: 12.5, fontWeight: '700', color: colour.soft },

  // App picker row inside Best-Date card
  appBar: { flexDirection: 'row', gap: 9, paddingTop: 4 },
  appTile: { flex: 1, backgroundColor: '#FFFFFF', borderRadius: 14, paddingVertical: 11, alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colour.accentBorder },
  appIconBox: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  appTileLbl: { fontSize: 12, fontWeight: '800', color: colour.text },
  lineLink: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingTop: 2 },
  lineLinkText: { fontSize: 13.5, fontWeight: '700', color: colour.teal },

  listHeading: { fontSize: 11.5, fontWeight: '800', letterSpacing: 1.0, color: colour.muted, paddingHorizontal: 4, marginTop: 4, marginBottom: -6 },

  // Clean compact Step Card
  stepCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 16, gap: 10, ...shadow.card },
  stepGood: { borderColor: colour.accentBorder },
  stepWarn: { backgroundColor: '#FFFDF7', borderColor: colour.attentionBorder },
  stepTop: { gap: 7 },
  stepTitle: { fontSize: 15.5, lineHeight: 21, fontWeight: '800', color: colour.text },
  dateLines: { gap: 3 },
  dateLineText: { fontSize: 14, fontWeight: '700', color: colour.text },
  dateSubText: { fontSize: 13, color: colour.soft },
  miniActionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, paddingTop: 2 },
  miniChip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colour.subtle, borderWidth: 1, borderColor: colour.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  miniChipTeal: { backgroundColor: colour.teal, borderColor: colour.teal },
  miniChipText: { fontSize: 12.5, fontWeight: '700', color: colour.text },
  miniChipTealText: { fontSize: 12.5, fontWeight: '800', color: '#FFFFFF' },

  closedBox: { backgroundColor: '#FFF6E0', borderRadius: 16, padding: 15, gap: 6 },
  closedTitle: { fontSize: 14, fontWeight: '800', color: colour.attentionText },
  closedRow: { fontSize: 13.5, lineHeight: 19, color: colour.honeyInk },

  remindCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 16, gap: 10, ...shadow.card },
  remindOnRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  remindOnText: { fontSize: 14, fontWeight: '700', color: colour.goodText },
  meta: { fontSize: 12.5, lineHeight: 18, color: colour.muted },

  toolsCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, overflow: 'hidden', ...shadow.card },
  toolRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 15 },
  toolPressed: { backgroundColor: colour.subtle },
  toolIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  toolCopy: { flex: 1, gap: 2 },
  toolTitle: { fontSize: 15, fontWeight: '700', color: colour.text },
  toolSub: { fontSize: 13, lineHeight: 18, color: colour.soft },
  quietNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingVertical: 4 },
  quietNoteText: { fontSize: 13, fontWeight: '600', color: colour.muted },
});

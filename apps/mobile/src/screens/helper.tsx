/** One paper and what can be done with it: its facts, the check of its sums, its dates, a few things to ask for, and a line for any other question. */
import { askPaper, checkWords, type CivilDate, type DocumentView, type Fact, type LineRef, type PaperAnswer, type ReadPage } from '@unfoldit/core';
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Keyboard, Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import type { AgentSession, Exchange } from '../agent/session';
import { addStep, ownStep } from '../case/plan';
import { agentLocale, agentWords, KINDS, SIGNS, STOPS } from '../i18n/agent';
import type { Key } from '../i18n';
import { localDay, newId, session, useApp, useWork } from '../session';
import { colour } from '../theme';
import { Body, Button, Field, Line, Notice, Quote, Row, Small, Strong } from '../ui';
import capture from '../../modules/vault/src/capture';
import { factsToShow, labelOf, lineOf, onlyPublic, reachAgent, sumsOf, useAgent } from './agent';
import { Bar, Composer, Frame, Round } from './shell';

type Props = {
  caseId: string; revision: number; title: string; back: () => void; details: () => void; see?: () => void; openLine?: ((line: LineRef) => void) | undefined;
  main: string | null; warnings: readonly string[]; view?: DocumentView;
} & ({ pages: readonly ReadPage[]; text?: never } | { text: string; pages?: never });
type Open = ((line: LineRef) => void) | undefined;

const Section = ({ children }: { children: string }) => <Text accessibilityRole="header" style={s.section}>{children}</Text>;
const Reply = ({ children, id }: { children: ReactNode; id?: string }) => <View testID={id} style={s.reply}>{children}</View>;
const Where = ({ onPress, words, id }: { onPress: () => void; words: string; id?: string }) => <Pressable testID={id} accessibilityRole="button" onPress={onPress} hitSlop={8} style={s.where}><Text style={s.whereText}>{words}</Text></Pressable>;

/** Speaks one answer, and stops when the screen is left. Only for a paper that the user has already allowed. */
function useVoice(agent: AgentSession | null, locale: 'en' | 'hi') {
  const [speaking, setSpeaking] = useState<string | null>(null), turn = useRef(0);
  const quiet = () => { turn.current += 1; capture.stopSound(); setSpeaking(null); };
  useEffect(() => { const over = capture.onSoundOver(() => setSpeaking(null)); return () => { over.remove(); turn.current += 1; capture.stopSound(); }; }, []);
  const read = async (id: string, text: string) => {
    if (speaking === id) return quiet();
    quiet(); const mine = turn.current; setSpeaking(id);
    const way = agent?.approved ? await reachAgent(AbortSignal.timeout(40_000), agent.approved.isPrivate) : null;
    const made = way && !('failed' in way) && way.senses ? await way.senses.speak(text.slice(0, 900), locale) : null;
    if (mine !== turn.current) return;
    if (made && 'sound' in made) await capture.playSound(made.sound).catch(() => setSpeaking(null)); else setSpeaking(null);
  };
  return { speaking, read };
}
type Voice = ReturnType<typeof useVoice>;

export function PaperHelp({ caseId, revision, title, back, details, see, openLine, main, warnings, view, pages, text }: Props) {
  const { t, language } = useApp(), locale = agentLocale(language), { agent, mode } = useAgent({ caseId, revision, ...(pages ? { pages } : { text: text! }) }), voice = useVoice(agent, locale);
  // `asking` is what waits for the yes. An empty text only asks for the main facts.
  const [typed, setTyped] = useState(''), [asking, setAsking] = useState<string | null>(null), [local, setLocal] = useState<{ goal: string; answer: PaperAnswer }[]>([]), [ear, setEar] = useState<'off' | 'on' | 'writing'>('off'), [heard, setHeard] = useState<Key | null>(null);
  useSyncExternalStore((f) => agent?.subscribe(f) ?? (() => undefined), () => agent?.version ?? 0);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null), work = useRef(0), answers = useRef(0), ends = useRef<ReturnType<typeof setTimeout> | null>(null);
  const usesAi = !!agent && !!mode && mode !== 'off', approved = usesAi && !!agent.approved, reading = usesAi ? agent.reading : null;
  const show = () => { setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, work.current - 10), animated: true }), 60); };
  // A new answer stands below everything else, so the page goes there by itself.
  const answered = (usesAi ? agent.exchanges.length : 0) + local.length, before = useRef(answered);
  useEffect(() => { if (answered > before.current) setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, answers.current - 10), animated: true }), 120); before.current = answered; }, [answered]);
  const lookHere = (goal: string) => { if (view && pages) { setLocal((all) => [{ goal, answer: askPaper(view, pages, goal) }, ...all]); } else details(); };
  const send = (goal: string) => {
    if (!goal.trim()) return;
    Keyboard.dismiss(); setTyped(''); setHeard(null);
    if (!usesAi) return lookHere(goal.trim());
    if (agent.approved) void agent.ask(goal.trim()); else setAsking(goal.trim());
    show();
  };
  const allow = (isPrivate: boolean) => { const goal = asking || agent!.waiting; setAsking(null); void agent!.approve(isPrivate, goal || null); show(); };
  const stay = () => { const goal = asking || agent?.waiting; setAsking(null); if (goal) lookHere(goal); };

  const finish = async () => {
    if (ends.current) clearTimeout(ends.current);
    setEar('writing');
    try {
      const sound = await capture.micStop(), way = sound && agent?.approved ? await reachAgent(AbortSignal.timeout(40_000), agent.approved.isPrivate) : null;
      const got = sound && way && !('failed' in way) && way.senses ? await way.senses.hear(sound, locale) : null;
      if (got && 'text' in got && got.text) { setTyped(got.text); setHeard('simple.voiceText'); } else setHeard('simple.notHeard');
    } catch { setHeard('simple.notHeard'); } finally { setEar('off'); }
  };
  const press = async () => {
    if (ear === 'on') return finish();
    if (await capture.micAllowed() !== 'yes') return setHeard('simple.noMic');
    if (!await capture.micStart()) return setHeard('simple.notHeard');
    setHeard(null); setEar('on'); ends.current = setTimeout(() => { void finish(); }, 29_000);
  };
  useEffect(() => () => { if (ends.current) clearTimeout(ends.current); void capture.micCancel(); }, []);

  const [publicOnly, setPublicOnly] = useState(false);
  useEffect(() => { if (mode) onlyPublic(mode).then(setPublicOnly, () => undefined); }, [mode]);
  const tiles = [['simple.do1', 'simple.do1Ask'], ['simple.do2', 'simple.do2Ask'], ['simple.do3', 'simple.do3Ask']] as const;
  return (
    <Frame>
      <Bar left={<Round id="back" sign="‹" label={t('common.back')} onPress={back} />} title={title}
        right={<Pressable testID="chat-details" accessibilityRole="button" onPress={details} style={s.details}><Text style={s.whereText}>{t('simple.details')}</Text></Pressable>} />
      <ScrollView ref={scroll} style={s.fill} contentContainerStyle={s.thread} keyboardShouldPersistTaps="handled">
        {warnings.map((words) => <Notice key={words} id="chat-warning">{words}</Notice>)}
        {reading ? <Found agent={agent!} openLine={openLine} caseId={caseId} /> : (
          <>
            {main && <View style={s.paper}><Small>{t('simple.main')}</Small><Text style={s.main}>{main}</Text></View>}
            {usesAi && asking === null && !agent.busy && !agent.problem && <View style={s.start}><Text style={s.startTitle}>{t('simple.start')}</Text><Text style={s.startText}>{t('simple.startText')}</Text><Pressable testID="chat-start" accessibilityRole="button" onPress={() => { setAsking(''); show(); }} style={({ pressed }) => [s.startGo, pressed && s.dim]}><Text style={s.startGoText}>{t('simple.startGo')}</Text></Pressable></View>}
          </>
        )}
        <View onLayout={(e) => { work.current = e.nativeEvent.layout.y; }} style={s.pair}>
          {usesAi && <Working agent={agent} asking={asking} allow={allow} stay={stay} publicOnly={publicOnly} />}
        </View>
        {asking === null && !agent?.busy && <>
          <Section>{t('simple.help')}</Section>
          <View style={s.tiles}>
            {usesAi && tiles.map(([words, goal]) => <Pressable key={words} testID={words} accessibilityRole="button" onPress={() => send(t(goal))} style={({ pressed }) => [s.tile, pressed && s.dim]}><Text style={s.tileText}>{t(words)}</Text></Pressable>)}
            <Pressable testID="simple.do4" accessibilityRole="button" onPress={see ?? details} style={({ pressed }) => [s.tile, pressed && s.dim]}><Text style={s.tileText}>{t('simple.do4')}</Text></Pressable>
          </View>
        </>}
        <View onLayout={(e) => { answers.current = e.nativeEvent.layout.y; }}>{answered > 0 && <Section>{t('simple.answers')}</Section>}</View>
        {usesAi && [...agent.exchanges].reverse().map((exchange) => <Answer key={exchange.id} exchange={exchange} agent={agent} caseId={caseId} openLine={openLine} voice={voice} />)}
        {local.map(({ goal, answer }, i) => (
          <View key={i} style={s.box} testID="chat-local">
            <Small>{goal}</Small>
            {answer.kind === 'answer' ? answer.passages.slice(0, 3).map((p, k) => <View key={k} style={s.part}><Quote>{p.quote}</Quote>{openLine && <Where words={t('simple.showWhere')} onPress={() => openLine(p.best)} />}</View>) : <Body>{t('simple.notFound')}</Body>}
            <Small>{t('simple.fromPhone')}</Small>
          </View>
        ))}
        {approved && !agent.busy && asking === null && <View style={s.last}><Small>{agentWords(language).w('warning')}</Small><Where words={agentWords(language).w('changeText')} onPress={() => { setAsking(agent.waiting ?? ''); show(); }} /></View>}
      </ScrollView>
      {(ear !== 'off' || heard) && <Text accessibilityLiveRegion="polite" testID="chat-ear" style={s.ear}>{t(ear === 'on' ? 'simple.listening' : ear === 'writing' ? 'simple.writing' : heard!)}</Text>}
      <Composer hint={t('simple.askThis')} value={typed} change={(words) => { setTyped(words); setHeard(null); }} send={() => send(typed)} busy={!!agent?.busy || asking !== null || ear === 'writing'} mic={approved ? { on: ear === 'on', press: () => { void press(); } } : undefined} />
    </Frame>
  );
}

/** What is going on right now: the yes, the work, a question back, or why it stopped. */
function Working({ agent, asking, allow, stay, publicOnly }: { agent: AgentSession; asking: string | null; allow: (isPrivate: boolean) => void; stay: () => void; publicOnly: boolean }) {
  const { t, language } = useApp(), { w, pick, trace } = agentWords(language), [typed, setTyped] = useState('');
  const { phase, question, permission, problem, approved, busy } = agent;
  return (
    <>
      {asking !== null && <Consent agent={agent} goal={asking || agent.waiting || ''} allow={allow} stay={stay} publicOnly={publicOnly} />}
      {busy && !question && permission === null && (
        <Reply id="chat-busy">
          <Strong>{w(phase === 'reading' ? 'reading' : 'answering')}</Strong>
          {agent.trace.slice(-2).map((row, i) => { const words = trace(row); return words && <Small key={i}>{words}</Small>; })}
          <Where words={w('stop')} onPress={() => agent.stop()} />
        </Reply>
      )}
      {question && (
        <Reply id="chat-question">
          <Strong>{question.text}</Strong><Small>{question.why}</Small>
          <Row>{question.answers.map((answer, i) => <Button key={i} quiet label={answer} onPress={() => agent.answer(answer)} />)}</Row>
          <Field label={w('yourAnswer')} id="chat-reply" value={typed} onChangeText={setTyped} maxLength={300} />
          <Row><Button label={w('send')} disabled={!typed.trim()} onPress={() => { agent.answer(typed); setTyped(''); }} /><Button quiet label={w('skip')} onPress={() => agent.answer(null)} /></Row>
        </Reply>
      )}
      {permission !== null && (
        <Reply id="chat-search"><Body>{w('search')}</Body><Quote>{permission}</Quote><Row><Button label={w('searchYes')} onPress={() => agent.allow(true)} /><Button quiet label={w('searchNo')} onPress={() => agent.allow(false)} /></Row></Reply>
      )}
      {problem && !busy && asking === null && (problem === 'public-only'
        ? <Reply id="chat-public-only"><Body>{t('simple.publicOnly')}</Body><Button id="chat-public" label={t('simple.public')} onPress={() => allow(false)} /><Button id="chat-stay" quiet label={t('simple.no')} onPress={() => { stay(); agent.forget(); }} /></Reply>
        : <Reply id="chat-problem"><Notice>{pick(STOPS[problem])}</Notice>{approved && <Button id="chat-go-on" quiet label={w('goOn')} onPress={() => { void agent.goOn(); }} />}</Reply>)}
    </>
  );
}

/** Exactly the text that a yes sends, in a box that can be scrolled, with the question above it. */
function Consent({ agent, goal, allow, stay, publicOnly }: { agent: AgentSession; goal: string; allow: (isPrivate: boolean) => void; stay: () => void; publicOnly: boolean }) {
  const { t } = useApp(), sent = agent.sentQuestion(goal), shown = new Map(agent.sent.rows.flatMap((row) => row.cells).map((cell) => [cell.alias, cell.text]));
  return (
    <Reply id="chat-consent">
      <Strong>{t('simple.consent')}</Strong>
      <Small>{t('simple.consentText')}</Small>
      {goal !== '' && <Quote>{sent}</Quote>}
      <ScrollView nestedScrollEnabled style={s.sent} testID="chat-sent">
        {agent.paper.rows.flatMap((row) => row.cells).map(({ alias }) => {
          const hidden = agent.isHidden(alias), words = hidden ? '▨▨▨▨' : shown.get(alias) || '▨';
          return <Pressable key={alias} testID={`agent-${alias}`} accessibilityRole="checkbox" accessibilityState={{ checked: !hidden }} accessibilityLabel={words} onPress={() => agent.toggle(alias)} style={s.sentLine}><Text style={[s.sentText, hidden && s.soft]}>{words}</Text></Pressable>;
        })}
      </ScrollView>
      {publicOnly && <Strong>{t('simple.publicFirst')}</Strong>}
      {!publicOnly && <Button id="chat-yes" label={t('simple.yes')} disabled={!shown.size} onPress={() => allow(true)} />}
      {publicOnly && <Button id="chat-public" label={t('simple.public')} disabled={!shown.size} onPress={() => allow(false)} />}
      <Button id="chat-stay" quiet label={t('simple.no')} onPress={stay} />
    </Reply>
  );
}

/** The reading as parts that a person looks for: does it add up, which dates, which facts. */
function Found({ agent, openLine, caseId }: { agent: AgentSession; openLine: Open; caseId: string }) {
  const { t, language, date } = useApp(), { w, pick } = agentWords(language), locale = agentLocale(language), [more, setMore] = useState(false), [saved, setSaved] = useState<readonly string[]>([]), { busy, message, work } = useWork();
  const all = factsToShow(agent, locale), sums = sumsOf(agent, language), today = localDay(Date.now());
  const dates = all.filter(({ fact }) => fact.value?.type === 'date'), facts = all.filter(({ fact }) => fact.value?.type !== 'date');
  const nameOf = (fact: Fact) => labelOf(fact) ?? pick(KINDS[fact.kind]);
  // A day that is not certain gives no reminder. It is shown, and can be compared with the page.
  const remind = (fact: Fact, day: string) => work(async () => { await session.run((v) => addStep(v, caseId, ownStep(newId(), nameOf(fact), { date: day as CivilDate }, 2))); setSaved((ids) => [...ids, fact.id]); });
  const kind = agent.reading!.record.kind.trim();
  return (
    <View testID="chat-found" style={s.pair}>
      {message && <Notice>{t(message)}</Notice>}
      {kind !== '' && kind.length <= 60 && !checkWords(kind, new Map(), { label: true }) && <Text style={s.kind}>{kind[0]!.toUpperCase() + kind.slice(1)}</Text>}
      {sums.length > 0 && <><Section>{t('simple.checks')}</Section>{sums.map(({ holds, words }) => <View key={words} testID="chat-sum" style={[s.sum, holds ? s.sumGood : s.sumBad]}><Text style={[s.sumText, !holds && s.sumBadText]}>{`${holds ? '✓' : '!'}  ${words}`}</Text></View>)}</>}
      {dates.length > 0 && <><Section>{t('simple.dates')}</Section><View style={s.list}>{dates.map(({ fact, words }) => {
        const day = (fact.value as { value: string }).value, at = lineOf(agent.paper, fact.at);
        return (
          <View key={fact.id} style={s.dateRow}>
            <Pressable accessibilityRole="button" disabled={!at || !openLine} onPress={() => openLine?.(at!)} style={s.dateWords}><Small>{nameOf(fact)}</Small><Strong>{words}</Strong>{fact.standing === 'doubtful' && <Small>{`? ${w('doubtful')}`}</Small>}</Pressable>
            {saved.includes(fact.id) ? <Small>{`✓ ${t('simple.reminded')}`}</Small> : day <= today ? <Small>{t('simple.passed')}</Small> : fact.standing === 'checked' && <Pressable testID="chat-remind" accessibilityRole="button" accessibilityLabel={`${t('simple.remind')}. ${nameOf(fact)}, ${date(day)}`} disabled={busy} onPress={() => remind(fact, day)} style={({ pressed }) => [s.remind, pressed && s.dim]}><Text style={s.remindText}>{t('simple.remind')}</Text></Pressable>}
          </View>
        );
      })}</View></>}
      {facts.length > 0 && <><Section>{t('simple.facts')}</Section><View style={s.list}>
        {(more ? facts : facts.slice(0, 5)).map(({ fact, words }) => {
          const at = lineOf(agent.paper, fact.at), name = nameOf(fact);
          return <Line key={fact.id} label={`${name}: ${words}`} does={at && openLine ? '›' : undefined} onPress={at && openLine ? () => openLine(at) : undefined}><Small>{name}</Small><Strong>{words}</Strong>{fact.standing === 'doubtful' && <Small>{`? ${w('doubtful')}`}</Small>}</Line>;
        })}
        {facts.length > 5 && !more && <Where words={t('simple.moreFound')} onPress={() => setMore(true)} />}
      </View></>}
      {!all.length && <Body>{w('noFacts')}</Body>}
      {agent.reading!.unread > 0 && <Small>{w('unread')}</Small>}
    </View>
  );
}

function Answer({ exchange, agent, caseId, openLine, voice }: { exchange: Exchange; agent: AgentSession; caseId: string; openLine: Open; voice: Voice }) {
  const { t, language, date } = useApp(), { w, pick } = agentWords(language), { busy, message, work } = useWork();
  const { goal, answer, steps, savedSteps, result: { why, open, draft } } = exchange;
  const key = String(exchange.id), aloud = [...answer.map((part) => part.text), ...(answer.length ? [] : open)].join(' ');
  const save = (index: number) => work(async () => { const step = steps[index]!; await session.run((v) => addStep(v, caseId, ownStep(newId(), step.words, { date: step.date }, step.daysBefore))); agent.markSaved(exchange.id, index); });
  return (
    <View style={s.box} testID="chat-answer">
        <Small>{goal}</Small>
        {message && <Notice>{t(message)}</Notice>}
        {why && <Notice>{pick(STOPS[why])}</Notice>}
        {answer.map((part, i) => {
          const at = lineOf(agent.paper, part.proof), hosts = new Set(part.sources?.map(({ host }) => host));
          return (
            <View key={i} style={s.part}>
              <Text style={s.answer}>{part.text}</Text>
              <View style={s.proof}><Small>{`${part.sign === 'website' ? '?' : '✓'} ${pick(SIGNS[part.sign])}`}</Small>{at && openLine && <Where words={t('simple.showWhere')} onPress={() => openLine(at)} />}</View>
              {part.sign === 'website' && hosts.size === 1 && <Small>{`! ${w('oneSite')}`}</Small>}
              {part.sources?.map((source) => <Where key={source.url} words={`${source.host}, ${source.published ? date(source.published.slice(0, 10)) : w('readOn', { date: date(source.readAt.slice(0, 10)) })}`} onPress={() => { void Linking.openURL(source.url).catch(() => undefined); }} />)}
            </View>
          );
        })}
        {steps.map((step, i) => (
          <View key={i} style={s.inner}>
            <Small>{w('step')}</Small><Strong>{w('stepText', { words: step.words, date: date(step.date) })}</Strong>
            {step.daysBefore > 0 && <Body>{w('stepBefore', { days: step.daysBefore })}</Body>}
            {step.understood && <Body>{w('understood')}</Body>}
            {step.fact.from === 'paper' && <Small>{w('stepFrom', { label: labelOf(step.fact) ?? pick(KINDS.date) })}</Small>}
            {savedSteps.includes(i) ? <Strong>{`✓ ${w('stepSaved')}`}</Strong> : <Button id={`agent-step-save-${i}`} label={w('stepSave')} disabled={busy} onPress={() => save(i)} />}
          </View>
        ))}
        {draft && <View style={s.inner}><Small>{w('draft')}</Small><Strong>{draft.subject}</Strong><Text selectable style={s.answer}>{draft.text}</Text><Small>{w('draftText')}</Small><Button id="agent-share" label={w('share')} onPress={() => { void Share.share({ title: draft.subject, message: draft.text }).catch(() => undefined); }} /></View>}
        {open.map((line, i) => (answer.length ? <Small key={i}>{t('simple.partLeft')}</Small> : steps.length || draft ? null : <Text key={i} style={s.answer}>{line}</Text>))}
        {aloud !== '' && <Where id="chat-read" words={t(voice.speaking === key ? 'simple.quiet' : 'simple.read')} onPress={() => { void voice.read(key, aloud); }} />}
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 }, dim: { opacity: 0.6 }, soft: { color: colour.soft },
  thread: { padding: 20, paddingTop: 6, gap: 14, paddingBottom: 32 }, pair: { gap: 12 }, part: { gap: 4 },
  section: { fontFamily: 'serif', fontSize: 21, lineHeight: 32, color: colour.text, marginTop: 8 }, kind: { fontFamily: 'serif', fontSize: 28, lineHeight: 40, color: colour.text },
  details: { minHeight: 44, minWidth: 44, justifyContent: 'center', paddingHorizontal: 6 },
  paper: { backgroundColor: colour.card, borderRadius: 20, borderWidth: 1, borderColor: colour.hair, padding: 18, gap: 4 }, main: { fontFamily: 'serif', fontSize: 26, lineHeight: 38, color: colour.text },
  start: { backgroundColor: colour.action, borderRadius: 24, padding: 20, gap: 6 }, startTitle: { fontFamily: 'serif', fontSize: 23, lineHeight: 34, color: colour.actionText }, startText: { fontSize: 16, lineHeight: 25, color: colour.good },
  startGo: { minHeight: 48, marginTop: 8, borderRadius: 24, backgroundColor: colour.page, alignItems: 'center', justifyContent: 'center' }, startGoText: { fontSize: 17, lineHeight: 26, fontWeight: '700', color: colour.action },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, tile: { flexGrow: 1, flexBasis: '45%', minHeight: 76, borderRadius: 18, borderWidth: 1, borderColor: colour.line, backgroundColor: colour.mine, padding: 14, justifyContent: 'flex-end' }, tileText: { fontSize: 16, lineHeight: 24, fontWeight: '700', color: colour.action },
  reply: { gap: 10, backgroundColor: colour.card, borderRadius: 20, borderWidth: 1, borderColor: colour.hair, padding: 18 }, answer: { fontSize: 18, lineHeight: 29, color: colour.text },
  where: { minHeight: 34, justifyContent: 'center', alignSelf: 'flex-start' }, whereText: { fontSize: 15, lineHeight: 23, fontWeight: '700', color: colour.action },
  sent: { maxHeight: 230, borderWidth: 1, borderColor: colour.line, borderRadius: 14 }, sentLine: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderBottomWidth: 1, borderBottomColor: colour.hair }, sentText: { fontSize: 15, lineHeight: 23, color: colour.text },
  proof: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 14 },
  sum: { borderRadius: 16, padding: 16 }, sumGood: { backgroundColor: colour.good }, sumBad: { backgroundColor: colour.attention }, sumText: { fontSize: 17, lineHeight: 27, fontWeight: '700', color: colour.action }, sumBadText: { color: colour.attentionText },
  list: { backgroundColor: colour.card, borderRadius: 18, borderWidth: 1, borderColor: colour.hair, paddingHorizontal: 16, paddingVertical: 4 },
  dateRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 }, dateWords: { flex: 1 }, remind: { minHeight: 44, justifyContent: 'center', borderRadius: 22, backgroundColor: colour.action, paddingHorizontal: 16 }, remindText: { fontSize: 15, lineHeight: 23, fontWeight: '700', color: colour.actionText },
  box: { gap: 8, padding: 18, borderRadius: 20, borderWidth: 1, borderColor: colour.hair, backgroundColor: colour.card }, inner: { gap: 8, padding: 14, borderRadius: 14, backgroundColor: colour.page }, last: { gap: 2 },
  ear: { fontSize: 14, lineHeight: 21, color: colour.soft, textAlign: 'center', paddingHorizontal: 24, paddingTop: 6 },
});

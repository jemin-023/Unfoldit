/** The AI card of one paper: what will be sent, the yes, the work as it happens, questions back, and an answer that opens its proof. */
import { checkWords, dec, parseDate, pastedPaper, sayFact, toAgentPaper, type AgentPaper, type Fact, type LineRef, type ReadPage } from '@unfoldit/core';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Linking, Share } from 'react-native';
import { configuredAgentHost, connectAgent, type TokenPlace } from '../agent/gateway';
import { agentMode, agentSession, forgetAgents, type AgentMode, type AgentSession, type Exchange } from '../agent/session';
import { addStep, ownStep } from '../case/plan';
import { agentLocale, agentWords, KINDS, SIGNS, STOPS, SUMS } from '../i18n/agent';
import { localDay, newId, session, useApp, useWork } from '../session';
import { Body, Button, Card, Choices, Field, Notice, Quote, Row, Status, Strong } from '../ui';

const MODE = 'agent.mode', CODE = 'agent.code', TOKEN = 'agent.token';
const hash = (text: string) => digestStringAsync(CryptoDigestAlgorithm.SHA256, text);
const saved = async (name: string) => (await session.run((vault) => vault.settings()))[name] ?? '';
const keep = (name: string, value: string) => session.run((vault) => vault.set(name, value));
/** In the vault and in no backup. "Delete everything" removes it with the rest. */
const tokens: TokenPlace = { read: async () => await saved(TOKEN) || null, write: (token) => keep(TOKEN, token ?? '') };
const PAGE = 24, SHOWN = 8;

type Props = {
  caseId: string;
  revision: number;
  openLine?: (line: LineRef) => void;
} & ({ pages: readonly ReadPage[]; text?: never } | { text: string; pages?: never });

export function AgentCard({ caseId, revision, pages, text, openLine }: Props) {
  const { language } = useApp(), locale = agentLocale(language);
  const [mode, setMode] = useState<AgentMode | null>(null), [agent, setAgent] = useState<AgentSession | null>(null);
  // The screen makes a new list each time it is drawn. Only another reading of a page is another paper.
  const paperKey = pages ? pages.map((page) => `${page.pageId}:${page.reading}`).join() : text;
  useEffect(() => {
    let here = true;
    void (async () => {
      const [chosen, paper] = await Promise.all([saved(MODE), pages ? toAgentPaper(pages, hash) : pastedPaper(text ?? '', hash)]);
      if (!here || !configuredAgentHost) return;
      setMode(agentMode(chosen));
      setAgent(agentSession(caseId, paper, {
        connect: async (signal, isPrivate) => connectAgent(configuredAgentHost!, signal, fetch, { private: isPrivate, installationCode: await saved(CODE), tokens }),
        today: () => parseDate(localDay(Date.now())), language: () => locale,
        current: async () => (await session.run((vault) => vault.openCase(caseId)))?.revision === revision,
      }));
    })().catch(() => undefined);
    return () => { here = false; };
  }, [caseId, revision, paperKey, locale]);
  if (!configuredAgentHost || !agent || !mode || mode === 'off') return null;
  return <Talk agent={agent} mode={mode} caseId={caseId} openLine={openLine} />;
}

function Talk({ agent, mode, caseId, openLine }: { agent: AgentSession; mode: AgentMode; caseId: string; openLine?: ((line: LineRef) => void) | undefined }) {
  const { language } = useApp(), { w, pick, trace } = agentWords(language);
  useSyncExternalStore((listener) => agent.subscribe(listener), () => agent.version);
  const [goal, setGoal] = useState(''), [preview, setPreview] = useState(false), [typed, setTyped] = useState('');
  const { phase, reading, question, permission, problem, approved, busy } = agent;
  const sentGoal = agent.sentQuestion(goal);
  const ask = () => { void agent.ask(goal); setGoal(''); };
  const allow = (isPrivate: boolean) => { setPreview(false); void agent.approve(isPrivate, goal.trim() || null); setGoal(''); };
  return (
    <Card title={w('title')} id="agent-card">
      {!approved && !preview && <>
        <Body>{w('offer')}</Body>
        <Field label={w('question')} id="agent-goal" value={goal} onChangeText={setGoal} maxLength={300} area />
        <Button id="agent-preview" label={w('preview')} onPress={() => setPreview(true)} />
      </>}
      {preview && <Preview agent={agent} goal={sentGoal} mode={mode} allow={allow} leave={() => setPreview(false)} />}

      {busy && <Status id="agent-state" sign="…" words={w(phase === 'reading' ? 'reading' : 'answering')} />}
      {busy && agent.trace.map((row, i) => { const words = trace(row); return words && <Body key={i}>{words}</Body>; })}
      {question && (
        <Card id="agent-question" title={w('asks')} tone="attention">
          <Quote>{question.text}</Quote>
          <Body>{w('why', { why: question.why })}</Body>
          <Row>{question.answers.map((answer, i) => <Button key={i} id={`agent-answer-${i}`} quiet label={`“${answer}”`} onPress={() => agent.answer(answer)} />)}</Row>
          <Field label={w('yourAnswer')} id="agent-reply" value={typed} onChangeText={setTyped} maxLength={300} />
          <Row>
            <Button id="agent-reply-send" label={w('send')} disabled={!typed.trim()} onPress={() => { agent.answer(typed); setTyped(''); }} />
            <Button id="agent-reply-skip" quiet label={w('skip')} onPress={() => agent.answer(null)} />
          </Row>
        </Card>
      )}
      {permission !== null && (
        <Card id="agent-search" tone="attention">
          <Body>{w('search')}</Body>
          <Quote>{permission}</Quote>
          <Row><Button id="agent-search-yes" label={w('searchYes')} onPress={() => agent.allow(true)} /><Button id="agent-search-no" quiet label={w('searchNo')} onPress={() => agent.allow(false)} /></Row>
        </Card>
      )}
      {busy && <Button id="agent-stop" quiet label={w('stop')} onPress={() => agent.stop()} />}
      {problem && !busy && <><Notice id="agent-problem">{pick(STOPS[problem])}</Notice>{approved && <Button id="agent-go-on" quiet label={w('goOn')} onPress={() => { void agent.goOn(); }} />}</>}

      {reading && <Found agent={agent} openLine={openLine} />}
      {agent.exchanges.map((exchange) => <Answer key={exchange.id} exchange={exchange} agent={agent} caseId={caseId} openLine={openLine} />)}
      {approved && !busy && reading && <>
        <Field label={w('another')} id="agent-follow" value={goal} onChangeText={setGoal} maxLength={300} area />
        {goal.trim() !== '' && sentGoal !== goal.trim() && <><Body>{w('sentAs')}</Body><Quote>{sentGoal}</Quote></>}
        <Button id="agent-ask" label={w('ask')} disabled={!goal.trim()} onPress={ask} />
        <Body>{w('asked')}</Body>
      </>}
      {approved && !busy && !preview && <Button id="agent-change" quiet label={w('changeText')} onPress={() => setPreview(true)} />}
      {(reading || agent.exchanges.length > 0) && <Body id="agent-warning">{w('warning')}</Body>}
    </Card>
  );
}

/** Exactly the text that a yes sends, line by line. */
function Preview({ agent, goal, mode, allow, leave }: { agent: AgentSession; goal: string; mode: AgentMode; allow: (isPrivate: boolean) => void; leave: () => void }) {
  const { language } = useApp(), { w } = agentWords(language), [page, setPage] = useState(0);
  const all = agent.paper.rows.flatMap((row) => row.cells), shown = new Map(agent.sent.rows.flatMap((row) => row.cells).map((cell) => [cell.alias, cell.text]));
  return (
    <>
      <Body>{w('consent')}</Body>
      {goal !== '' && <Quote>{goal}</Quote>}
      {all.slice(page * PAGE, (page + 1) * PAGE).map(({ alias }) => (
        <Row key={alias}>
          <Quote>{agent.isHidden(alias) ? w('hidden') : shown.get(alias) || '▨'}</Quote>
          <Button quiet id={`agent-${alias}`} label={w(agent.isHidden(alias) ? 'hidden' : 'hide')} onPress={() => agent.toggle(alias)} />
        </Row>
      ))}
      <Row>
        {page > 0 && <Button quiet label={w('back')} onPress={() => setPage(page - 1)} />}
        {(page + 1) * PAGE < all.length && <Button quiet label={w('next')} onPress={() => setPage(page + 1)} />}
      </Row>
      {mode === 'ask' && <Button id="agent-consent" label={w('yes')} disabled={!shown.size} onPress={() => allow(true)} />}
      <Body>{w('publicHint')}</Body>
      <Button quiet id="agent-public-consent" label={w('yesPublic')} disabled={!shown.size} onPress={() => allow(false)} />
      <Button quiet id="agent-leave" label={w('no')} onPress={leave} />
    </>
  );
}

/** The name that the model gave a value, if it holds no value of its own. */
const labelOf = ({ label }: Fact) => label.trim() !== '' && label.length <= 60 && !checkWords(label, new Map(), { label: true }) ? label : null;
const lineOf = (paper: AgentPaper, at: readonly string[]): LineRef | undefined => at.map((alias) => paper.refs.get(alias)).find((ref) => ref !== undefined);
/** Every value here was worked out by code from the characters on the page. The reading is already paid, so looking at it costs nothing. */
function Found({ agent, openLine }: { agent: AgentSession; openLine?: ((line: LineRef) => void) | undefined }) {
  const { language } = useApp(), { w, pick } = agentWords(language), locale = agentLocale(language), [more, setMore] = useState(false);
  const { record, unread } = agent.reading!;
  const facts = record.facts.filter((fact) => fact.value !== null && fact.at.length > 0), listed = more ? facts : facts.slice(0, SHOWN);
  const name = (fact: Fact) => labelOf(fact) ?? pick(KINDS[fact.kind]);
  // A sum is written in the unit of the total it belongs to.
  const amount = (index: number, value: string) => {
    const total = record.facts.find(({ id }) => id === record.sums[index]?.equals);
    return total?.value?.type === 'number' ? sayFact({ ...total, value: { ...total.value, value: dec(value) } }, locale) : value;
  };
  return (
    <Card id="agent-found" title={w('says')}>
      {record.kind.length <= 60 && record.kind.trim() !== '' && !checkWords(record.kind, new Map(), { label: true }) && <Body>{w('kind', { kind: record.kind })}</Body>}
      {record.sumResults.map(({ result, found, printed }, i) => result !== 'unknown' && (
        <Status key={i} id={`agent-sum-${i}`} sign={result === 'holds' ? '✓' : '!'} words={pick(SUMS[result], { found: amount(i, found), printed: amount(i, printed) })} />
      ))}
      {facts.length === 0 && <Body>{w('noFacts')}</Body>}
      {listed.map((fact) => {
        const ref = lineOf(agent.paper, fact.at);
        return (
          <Row key={fact.id}>
            <Strong>{`${name(fact)}: ${agent.shown(sayFact(fact, locale))}`}</Strong>
            {fact.standing === 'doubtful' && <Status sign="?" words={w('doubtful')} />}
            {ref && openLine && <Button quiet id={`agent-open-${fact.id}`} label={w('open')} onPress={() => openLine(ref)} />}
          </Row>
        );
      })}
      {facts.length > SHOWN && !more && <Button quiet id="agent-more" label={w('next')} onPress={() => setMore(true)} />}
      {unread > 0 && <Status sign="▨" words={w('unread')} />}
    </Card>
  );
}

function Answer({ exchange, agent, caseId, openLine }: { exchange: Exchange; agent: AgentSession; caseId: string; openLine?: ((line: LineRef) => void) | undefined }) {
  const { language, date, t } = useApp(), { w, pick } = agentWords(language), { busy, message, work } = useWork();
  const { goal, answer, steps, savedSteps, result: { why, open, draft } } = exchange;
  const save = (index: number) => work(async () => {
    const step = steps[index]!;
    await session.run((vault) => addStep(vault, caseId, ownStep(newId(), step.words, { date: step.date }, step.daysBefore)));
    agent.markSaved(exchange.id, index);
  });
  return (
    <Card id={`agent-exchange-${exchange.id}`} title={`“${goal}”`}>
      {message && <Notice>{t(message)}</Notice>}
      {why && <Notice>{pick(STOPS[why])}</Notice>}
      {answer.map((part, i) => {
        const ref = lineOf(agent.paper, part.proof), hosts = new Set(part.sources?.map(({ host }) => host));
        return (
          <Card key={i} tone="good">
            <Status sign={part.sign === 'website' ? '?' : '✓'} words={pick(SIGNS[part.sign])} />
            <Body>{part.text}</Body>
            {part.sign === 'website' && hosts.size === 1 && <Status sign="!" words={w('oneSite')} />}
            {part.sources?.map((source) => (
              <Row key={source.url}>
                <Body>{`${source.host}, ${source.published ? date(source.published.slice(0, 10)) : w('readOn', { date: date(source.readAt.slice(0, 10)) })}`}</Body>
                <Button quiet label={w('openPage')} onPress={() => { void Linking.openURL(source.url).catch(() => undefined); }} />
              </Row>
            ))}
            {ref && openLine && <Button quiet label={w('open')} onPress={() => openLine(ref)} />}
          </Card>
        );
      })}
      {steps.map((step, i) => (
        <Card key={i} id={`agent-step-${i}`} title={w('step')} tone="attention">
          <Strong>{w('stepText', { words: step.words, date: date(step.date) })}</Strong>
          {step.daysBefore > 0 && <Body>{w('stepBefore', { days: step.daysBefore })}</Body>}
          {step.understood && <Body>{w('understood')}</Body>}
          {step.fact.from === 'paper' && <Body>{w('stepFrom', { label: labelOf(step.fact) ?? pick(KINDS.date) })}</Body>}
          {openLine && lineOf(agent.paper, step.at) && <Button quiet label={w('open')} onPress={() => openLine(lineOf(agent.paper, step.at)!)} />}
          {savedSteps.includes(i) ? <Status sign="✓" words={w('stepSaved')} /> : <Button id={`agent-step-save-${i}`} label={w('stepSave')} disabled={busy} onPress={() => save(i)} />}
        </Card>
      ))}
      {draft && (
        <Card id="agent-draft" title={w('draft')}>
          <Strong>{draft.subject}</Strong>
          <Quote>{draft.text}</Quote>
          <Body>{w('draftText')}</Body>
          <Button id="agent-share" label={w('share')} onPress={() => { void Share.share({ title: draft.subject, message: draft.text }).catch(() => undefined); }} />
        </Card>
      )}
      {open.length > 0 && <Strong>{w('unconfirmed')}</Strong>}
      {open.map((line, i) => <Body key={i}>{line}</Body>)}
    </Card>
  );
}

/** One card in Settings. Without an AI address in the build there is none. */
export function AgentSettings() {
  const { language } = useApp(), { w } = agentWords(language), { busy, work } = useWork();
  const [mode, setMode] = useState<AgentMode | null>(null), [code, setCode] = useState(''), [stored, setStored] = useState(false);
  useEffect(() => { if (configuredAgentHost) void Promise.all([saved(MODE), saved(CODE)]).then(([chosen, held]) => { setMode(agentMode(chosen)); setCode(held); }).catch(() => undefined); }, []);
  if (!configuredAgentHost || !mode) return null;
  return (
    <Card id="agent-settings" title={w('settings')}>
      <Body>{w('settingsText')}</Body>
      <Choices id="agent-mode" chosen={mode} onChoose={(next) => work(async () => { await keep(MODE, next); forgetAgents(); setMode(next); })}
        items={[{ key: 'ask', label: w('modeAsk') }, { key: 'public', label: w('modePublic') }, { key: 'off', label: w('modeOff') }]} />
      <Field label={w('code')} id="agent-code" value={code} onChangeText={(next) => { setCode(next); setStored(false); }} maxLength={200} secureTextEntry />
      {/* Another code needs another token, so the old one goes. */}
      <Button id="agent-code-save" quiet label={w(stored ? 'codeSaved' : 'codeSave')} disabled={busy} onPress={() => work(async () => { await keep(CODE, code.trim()); await keep(TOKEN, ''); setStored(true); })} />
      <Body>{w('sends')}</Body>
    </Card>
  );
}

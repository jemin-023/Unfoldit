/** The AI behind one paper: the way to the gateway, the session of the paper, what is worth showing of a reading, and the card in Settings. */
import { checkWords, dec, parseDate, pastedPaper, sayFact, toAgentPaper, type AgentPaper, type Fact, type LineRef, type ReadPage } from '@unfoldit/core';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { useEffect, useState } from 'react';
import { configuredAgentHost, connectAgent, takesPrivate, type TokenPlace } from '../agent/gateway';
import { agentMode, agentSession, forgetAgents, type AgentMode, type AgentSession } from '../agent/session';
import { agentLocale, agentWords, SUMS } from '../i18n/agent';
import type { Language } from '../i18n';
import { localDay, session, useApp, useWork } from '../session';
import { Body, Button, Card, Choices, Field } from '../ui';

const MODE = 'agent.mode', CODE = 'agent.code', TOKEN = 'agent.token';
const hash = (text: string) => digestStringAsync(CryptoDigestAlgorithm.SHA256, text);
const saved = async (name: string) => (await session.run((vault) => vault.settings()))[name] ?? '';
const keep = (name: string, value: string) => session.run((vault) => vault.set(name, value));
/** In the vault and in no backup. "Delete everything" removes it with the rest. */
const tokens: TokenPlace = { read: async () => await saved(TOKEN) || null, write: (token) => keep(TOKEN, token ?? '') };
/** The way to the gateway for one paper, with the token of this phone. */
export const reachAgent = async (signal: AbortSignal, isPrivate: boolean) => configuredAgentHost
  ? connectAgent(configuredAgentHost, signal, fetch, { private: isPrivate, installationCode: await saved(CODE), tokens }) : { failed: 'off' as const };
/** True if only papers without anything private can be read: by the user's own choice, or because the service takes no others. */
export const onlyPublic = async (mode: AgentMode): Promise<boolean> => mode === 'public' || (mode === 'ask' && configuredAgentHost !== null && await takesPrivate(configuredAgentHost) === false);
export const chosenMode = async (): Promise<AgentMode> => configuredAgentHost ? agentMode(await saved(MODE)) : 'off';

type Props = {
  caseId: string;
  revision: number;
  openLine?: (line: LineRef) => void;
} & ({ pages: readonly ReadPage[]; text?: never } | { text: string; pages?: never });

/** The talk with AI about one paper, and what the user allows in general. Without an AI address in the build the mode is off. */
export function useAgent({ caseId, revision, pages, text }: Props): { agent: AgentSession | null; mode: AgentMode | null } {
  const { language } = useApp(), locale = agentLocale(language);
  const [mode, setMode] = useState<AgentMode | null>(configuredAgentHost ? null : 'off'), [agent, setAgent] = useState<AgentSession | null>(null);
  // The screen makes a new list each time it is drawn. Only another reading of a page is another paper.
  const paperKey = pages ? pages.map((page) => `${page.pageId}:${page.reading}`).join() : text;
  useEffect(() => {
    let here = true;
    void (async () => {
      const [chosen, paper] = await Promise.all([saved(MODE), pages ? toAgentPaper(pages, hash) : pastedPaper(text ?? '', hash)]);
      if (!here || !configuredAgentHost) return;
      setMode(agentMode(chosen));
      setAgent(agentSession(caseId, paper, {
        connect: reachAgent,
        today: () => parseDate(localDay(Date.now())), language: () => locale,
        current: async () => (await session.run((vault) => vault.openCase(caseId)))?.revision === revision,
      }));
    })().catch(() => undefined);
    return () => { here = false; };
  }, [caseId, revision, paperKey, locale]);
  return { agent, mode };
}

/** The name that the model gave a value, if it holds no value of its own. */
export const labelOf = ({ label }: Fact) => label.trim() !== '' && label.length <= 60 && !checkWords(label, new Map(), { label: true }) ? label : null;
export const lineOf = (paper: AgentPaper, at: readonly string[]): LineRef | undefined => at.map((alias) => paper.refs.get(alias)).find((ref) => ref !== undefined);
type Seen = { fact: Fact; words: string };
/** What is worth showing of a reading. A table gives the same amount a second time, and the word beside it as a value of its own. Once is enough. */
export function factsToShow(agent: AgentSession, locale: 'en' | 'hi'): Seen[] {
  const { facts } = agent.reading!.record, seen = new Set<string>(), labels = new Set(facts.map((fact) => fact.label.trim().toLowerCase())), out: Seen[] = [];
  for (const fact of facts) {
    if (fact.value === null || !fact.at.length || (fact.kind === 'text' && labels.has(fact.raw.trim().toLowerCase()))) continue;
    const words = sayFact(fact, locale), key = JSON.stringify([words, fact.at]);
    if (!seen.has(key)) { seen.add(key); out.push({ fact, words: agent.shown(words) }); }
  }
  return out;
}
/** A sum is written in the unit of the total it belongs to. */
export function sumsOf(agent: AgentSession, language: Language): { holds: boolean; words: string }[] {
  const { record } = agent.reading!, { pick } = agentWords(language), locale = agentLocale(language);
  return record.sumResults.flatMap(({ result, found, printed }, i) => {
    if (result === 'unknown') return [];
    const total = record.facts.find(({ id }) => id === record.sums[i]?.equals);
    const say = (value: string) => total?.value?.type === 'number' ? sayFact({ ...total, value: { ...total.value, value: dec(value) } }, locale) : value;
    return [{ holds: result === 'holds', words: pick(SUMS[result], { found: say(found), printed: say(printed) }) }];
  });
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

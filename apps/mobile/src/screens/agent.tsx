import { Hider, parseDate, pastedPaper, runPaperAgent, toAgentPaper, type AgentPaper, type LineRef, type ReadPage, type RunResult } from '@unfoldit/core';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { configuredAgentHost, connectAgent } from '../agent/gateway';
import { localDay, session, useApp } from '../session';
import { Body, Button, Card, Field, Notice, Quote, Row } from '../ui';

const words = {
  en: {
    title: 'Ask AI about this paper', question: 'Your question', preview: 'Review text for AI',
    consent: 'The text shown here and your question will go through the UnfoldIt gateway to Sarvam AI. Select a line to hide it.',
    send: 'Allow and ask AI', sendPublic: 'Allow AI to read this public paper', cancel: 'Keep on this phone', stop: 'Stop', running: 'Checking the paper…',
    publicPaper: 'Choose the public option only if the paper and your question contain public or made-up information.',
    hidden: 'Line hidden. Show it', hide: 'Hide this line', back: 'Previous lines', next: 'More lines',
    unavailable: 'AI reading is unavailable. You can keep using the local reader.',
    incomplete: 'AI could verify only part of this paper or question.',
    cited: 'Open the source line', warning: 'Read by AI. Check it before you act.',
    paper: 'On your paper', calculated: 'Worked out from your paper',
    sumMatches: 'The sum matches the printed value.',
    sumDiffers: 'The sum differs from the printed value.',
    sumDoubtful: 'The sum may differ. Check the uncertain lines.',
    sumWords: (found: string, printed: string) => `Worked out ${found}. Printed ${printed}.`,
  },
  hi: {
    title: 'इस दस्तावेज़ के बारे में AI से पूछें', question: 'आपका सवाल', preview: 'AI को जाने वाला पाठ देखें',
    consent: 'यहाँ दिखाया गया पाठ और आपका सवाल UnfoldIt के गेटवे से Sarvam AI को जाएगा। किसी पंक्ति को छिपाने के लिए उसे चुनें।',
    send: 'अनुमति दें और पूछें', sendPublic: 'इस सार्वजनिक दस्तावेज़ को पढ़ने की अनुमति दें', cancel: 'इस फ़ोन पर रखें', stop: 'रोकें', running: 'दस्तावेज़ जाँचा जा रहा है…',
    publicPaper: 'सार्वजनिक विकल्प तभी चुनें जब दस्तावेज़ और सवाल में केवल सार्वजनिक या काल्पनिक जानकारी हो।',
    hidden: 'पंक्ति छिपी है। दिखाएँ', hide: 'इस पंक्ति को छिपाएँ', back: 'पिछली पंक्तियाँ', next: 'और पंक्तियाँ',
    unavailable: 'AI से पढ़ना उपलब्ध नहीं है। फ़ोन का स्थानीय रीडर उपलब्ध है।',
    incomplete: 'AI इस दस्तावेज़ या सवाल के कुछ हिस्सों की ही पुष्टि कर सका।',
    cited: 'स्रोत की पंक्ति खोलें', warning: 'AI ने पढ़ा है। कार्रवाई से पहले जाँच लें।',
    paper: 'आपके दस्तावेज़ में', calculated: 'आपके दस्तावेज़ से गणना',
    sumMatches: 'जोड़ छपे हुए मान से मिलता है।',
    sumDiffers: 'जोड़ छपे हुए मान से अलग है।',
    sumDoubtful: 'जोड़ अलग हो सकता है। संदिग्ध पंक्तियाँ जाँचें।',
    sumWords: (found: string, printed: string) => `गणना ${found}। छपा मान ${printed}।`,
  },
} as const;

const hash = (text: string) => digestStringAsync(CryptoDigestAlgorithm.SHA256, text);
const pageSize = 24;

type Props = {
  caseId: string;
  revision: number;
  openLine?: (line: LineRef) => void;
} & ({ pages: readonly ReadPage[]; text?: never } | { text: string; pages?: never });

export function AgentCard({ caseId, revision, pages, text, openLine }: Props) {
  const { language } = useApp();
  const locale = language === 'hi' ? 'hi' : 'en', w = words[locale];
  const [goal, setGoal] = useState('');
  const [paper, setPaper] = useState<AgentPaper | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const [preview, setPreview] = useState(false);
  const [page, setPage] = useState(0);
  const [running, setRunning] = useState(false);
  const [notice, setNotice] = useState(false);
  const [answer, setAnswer] = useState<RunResult | null>(null);
  const active = useRef<AbortController | null>(null);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const onLeave = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        active.current?.abort();
        setAnswer(null);
        setPreview(false);
      }
    });
    return () => {
      mounted.current = false;
      active.current?.abort();
      onLeave.remove();
    };
  }, []);

  const prepared = useMemo(() => {
    if (!paper || !preview) return null;
    const hider = new Hider();
    const redacted = hider.hidePaper(paper, hidden);
    return { paper: redacted, goal: hider.hideText(goal.trim()) };
  }, [goal, hidden, paper, preview]);

  const prepare = async () => {
    setNotice(false);
    try {
      const input = pages ? await toAgentPaper(pages, hash) : await pastedPaper(text ?? '', hash);
      if (!mounted.current) return;
      setPaper(input);
      setPage(0);
      setPreview(true);
    } catch {
      if (mounted.current) setNotice(true);
    }
  };

  const send = async (privatePaper: boolean) => {
    if (!configuredAgentHost || !prepared || !prepared.paper.rows.length || active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setRunning(true);
    setAnswer(null);
    setNotice(false);
    const current = async () => (await session.run((vault) => vault.openCase(caseId)))?.revision === revision;
    try {
      if (!await current() || controller.signal.aborted) return;
      const gateway = await connectAgent(configuredAgentHost, controller.signal, fetch, { private: privatePaper });
      if ('failed' in gateway) { if (!controller.signal.aborted) setNotice(true); return; }
      const today = parseDate(localDay(Date.now()));
      if (today === null) { setNotice(true); return; }
      const answer = await runPaperAgent({
        ...prepared, today, language: locale, signal: controller.signal,
      }, gateway.transport);
      if (!controller.signal.aborted && await current() && mounted.current) {
        setAnswer(answer);
        setPreview(false);
      }
    } catch {
      if (!controller.signal.aborted && mounted.current) setNotice(true);
    } finally {
      active.current = null;
      if (mounted.current) setRunning(false);
    }
  };

  if (!configuredAgentHost) return null;
  const all = paper?.rows.flatMap((row) => row.cells) ?? [];
  const shown = new Map(prepared?.paper.rows.flatMap((row) => row.cells).map((cell) => [cell.alias, cell.text]));
  const editGoal = (value: string) => { setGoal(value); setPreview(false); };
  return (
    <Card title={w.title} id="agent-card">
      <Field label={w.question} id="agent-goal" value={goal} onChangeText={editGoal} maxLength={500} editable={!running} area />
      {!preview && !running && <Button id="agent-preview" label={w.preview} disabled={!goal.trim()} onPress={() => { void prepare(); }} />}
      {prepared && (
        <>
          <Body>{w.consent}</Body>
          <Quote>{prepared.goal}</Quote>
          {all.slice(page * pageSize, (page + 1) * pageSize).map((cell) => (
            <Row key={cell.alias}>
              <Quote>{shown.get(cell.alias) || (hidden.includes(cell.alias) ? w.hidden : '▨')}</Quote>
              <Button quiet id={`agent-${cell.alias}`} disabled={running} label={hidden.includes(cell.alias) ? w.hidden : w.hide}
                onPress={() => setHidden((old) => old.includes(cell.alias) ? old.filter((id) => id !== cell.alias) : [...old, cell.alias])} />
            </Row>
          ))}
          <Row>
            {page > 0 && <Button quiet label={w.back} onPress={() => setPage(page - 1)} />}
            {(page + 1) * pageSize < all.length && <Button quiet label={w.next} onPress={() => setPage(page + 1)} />}
          </Row>
          {!running && <>
            <Row>
              <Button id="agent-consent" label={w.send} disabled={!prepared.paper.rows.length} onPress={() => { void send(true); }} />
              <Button quiet label={w.cancel} onPress={() => setPreview(false)} />
            </Row>
            <Body>{w.publicPaper}</Body>
            <Button quiet id="agent-public-consent" label={w.sendPublic} disabled={!prepared.paper.rows.length}
              onPress={() => { void send(false); }} />
          </>}
        </>
      )}
      {running && <><Notice>{w.running}</Notice><Button quiet label={w.stop} onPress={() => active.current?.abort()} /></>}
      {notice && <Notice>{w.unavailable}</Notice>}
      {answer && (
        <>
          {answer.why && <Notice>{w.incomplete}</Notice>}
          {answer.reading?.sumResults.filter(({ result }) => result !== 'unknown').map(({ result, found, printed }, index) => (
            <Card key={`sum-${index}`} title={result === 'holds' ? w.sumMatches : result === 'differs' ? w.sumDiffers : w.sumDoubtful}>
              <Body>{w.sumWords(found, printed)}</Body>
            </Card>
          ))}
          {answer.answer.map((part, index) => {
            const ref = part.proof.length && paper?.refs.get(part.proof[0]!);
            return <Card key={index} title={part.sign === 'worked-out' ? w.calculated : w.paper}>
              <Body>{part.text}</Body>
              {ref && openLine && <Button quiet label={w.cited} onPress={() => openLine(ref)} />}
            </Card>;
          })}
          {answer.open.map((line, index) => <Body key={index}>{line}</Body>)}
          <Body>{w.warning}</Body>
        </>
      )}
    </Card>
  );
}

import type { Asked, LinkDecision, RulePack } from '@unfoldit/core';
import notices from '@unfoldit/fixtures/records/du-notices.json';
import rules from '@unfoldit/fixtures/records/du-rules.json';
import ons from '@unfoldit/fixtures/records/ons-claims.json';
import demo from '@unfoldit/fixtures/records/ons-demo.json';
import pool from '@unfoldit/fixtures/records/source-pool.json';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import native from '../../modules/native-proof/src';
import { colour } from '../theme';
import { Body, Button, Card, Page } from '../ui';
import { duView, loadSources, onsView, pasteView, type Coverage, type NoticeFile, type Row } from './engine-view';

const du = notices as unknown as NoticeFile, pack = rules as unknown as RulePack;
const sources = loadSources(ons, pool);
const SCRIPT_BUILD = process.env.EXPO_PUBLIC_BUILD_ID ?? 'dev';

function Rows({ rows, id, decide }: { rows: Row[]; id: string; decide?: (d: LinkDecision) => void }) {
  return (
    <View testID={id} style={s.rows}>
      {rows.map((r, i) => (
        <View key={i} style={s.item}>
          <Text style={s.passage}>{r.before}<Text style={s.words}>{r.text}</Text>{r.after}</Text>
          <Text style={s.state}>{r.state}</Text>
          {r.claim && <Text style={s.claim}>{r.claim}</Text>}
          <Text style={s.reason}>{r.reason}</Text>
          {decide && r.suggestion && (
            <View style={s.ask}>
              <Text testID={`${id}-ask-${i}`} style={s.claim}>{`Is it this figure? ${r.suggestion.words}`}</Text>
              <View style={s.wrap}>
                <Button id={`${id}-yes-${i}`} label="Yes" onPress={() => decide(r.suggestion!.yes)} />
                <Button id={`${id}-no-${i}`} quiet label="No" onPress={() => decide(r.suggestion!.no)} />
              </View>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

function DuCard() {
  const [date, setDate] = useState('2026-12-18');
  const [coverage, setCoverage] = useState<Coverage>('not-answered');
  const [department, setDepartment] = useState('');
  const [moved, setMoved] = useState(false);
  const [history, setHistory] = useState<Asked[]>([]);
  const view = duView(du, pack, { date, coverage, department, moved, history });
  const pickDate = (d: string) => { setDate(d); setCoverage('not-answered'); setHistory([]); };
  const answer = (c: Coverage) => { setCoverage(c); setHistory([...history, { fact: 'officialCoverage', reply: c === 'dont-know' ? 'dont-know' : 'answered' }]); };
  return (
    <Card title="DU withdrawal">
      <Body>A test example, not refund advice.</Body>
      {pack.assumptions.map((a) => <Body key={a}>{`Assumed: ${a}`}</Body>)}
      <Text style={s.label}>Withdrawal date (year-month-day)</Text>
      <TextInput testID="du-date" accessibilityLabel="Withdrawal date" value={date} onChangeText={pickDate} style={s.input} autoCorrect={false} keyboardType="numbers-and-punctuation" />
      <View style={s.wrap}>
        {[['2026-12-18', '18 Dec'], ['2026-12-22', '22 Dec'], ['2027-01-05', '5 Jan']].map(([d, words]) => <Button key={d} id={`du-${d}`} quiet label={words!} onPress={() => pickDate(d!)} />)}
      </View>
      <Text style={s.label}>Department name (optional)</Text>
      <TextInput testID="du-department" accessibilityLabel="Department name" value={department} onChangeText={setDepartment} style={s.input} autoCorrect={false} />
      <Button id="du-moved" quiet label={moved ? 'Made-up date is ON: 21 December. Turn off' : 'Move extended date to 21 December (made-up)'} onPress={() => { setMoved(!moved); setCoverage('not-answered'); setHistory([]); }} />
      <View style={s.result}>
        {view.headline && <Text testID="du-answer" style={s.big}>{view.headline}</Text>}
        <Body id="du-message">{view.message}</Body>
        {view.notes.map((n) => <Body key={n}>{n}</Body>)}
      </View>
      {(view.question || coverage !== 'not-answered') && (
        <>
          <Text testID="du-question" style={s.label}>{view.question ?? 'Your answer about official coverage'}</Text>
          <View style={s.wrap}>
            {([['yes', 'Yes'], ['no', 'No'], ['dont-know', 'I don’t know']] as const).map(([c, words]) => <Button key={c} id={`du-cover-${c}`} quiet={coverage !== c} label={words} onPress={() => answer(c)} />)}
          </View>
        </>
      )}
      <Body id="du-notices">{view.notices.join('\n')}</Body>
    </Card>
  );
}

function OnsCard() {
  const [corrected, setCorrected] = useState(false);
  const view = useMemo(() => onsView(sources, demo.text), []);
  return (
    <Card title="ONS correction">
      <Body>{corrected ? 'After the correction of 21 November 2024. The supervisor figure moved from 62% to 65%.' : 'These links were made from plain text, with only what was known before the correction.'}</Body>
      {corrected && <Text testID="ons-summary" style={s.label}>{view.summary}</Text>}
      <Rows id="ons-rows" rows={corrected ? view.effects : view.links} />
      <Button id="ons-apply" label={corrected ? 'Show the links again' : 'Apply correction'} onPress={() => setCorrected(!corrected)} />
    </Card>
  );
}

function PasteCard() {
  const [text, setText] = useState('');
  const [decisions, setDecisions] = useState<LinkDecision[] | null>(null); // null until "Check" is pressed
  const view = useMemo(() => (decisions ? pasteView(sources, text, decisions) : null), [decisions, text]);
  return (
    <Card title="Paste a paragraph">
      <Body>Your text stays in memory and is gone when the app closes. It is compared only with these sources, and all but the first are made up:</Body>
      <Body>{sources.entries.map((e) => `• ${e.title}`).join('\n')}</Body>
      <TextInput testID="paste-text" accessibilityLabel="Your paragraph" multiline value={text} onChangeText={(t) => { setText(t); setDecisions(null); }} style={[s.input, s.area]} autoCorrect={false} autoComplete="off" importantForAutofill="no" placeholder="Paste or write here" placeholderTextColor={colour.soft} />
      <Button id="paste-check" label="Check" onPress={() => setDecisions([])} />
      <Button id="paste-clear" quiet label="Clear" onPress={() => { setText(''); setDecisions(null); }} />
      {view?.message && <Body id="paste-message">{view.message}</Body>}
      {view && <Rows id="paste-rows" rows={view.rows} decide={(d) => setDecisions([...(decisions ?? []), d])} />}
    </Card>
  );
}

/** Only in the self-test app. The words are typed backwards, so typing them does not itself leave what is searched for. */
function ScanCard() {
  const [text, setText] = useState('');
  const [result, setResult] = useState('Not run');
  const scan = async () => {
    setResult('Searching');
    try {
      const r = await native.scanPrivateFiles([...text.trim()].reverse().join(''));
      setResult(r.control ? `${r.found.length ? `FOUND in ${r.found.join(', ')}` : 'Not found'}. ${r.files} files read, ${r.unreadable} unreadable. Planted control found.` : 'The search is blind: the planted control was not found.');
    } catch { setResult('The search failed.'); }
  };
  return (
    <Card title="Self-test: search the app’s own files" tone="attention">
      <TextInput testID="scan-text" accessibilityLabel="Marker, backwards" value={text} onChangeText={setText} style={s.input} autoCorrect={false} autoCapitalize="none" autoComplete="off" importantForAutofill="no" />
      <Button id="scan-run" label="Search" disabled={text.trim().length < 8} onPress={() => { void scan(); }} />
      <Body id="scan-result">{result}</Body>
    </Card>
  );
}

export function EngineScreen() {
  const [identity, setIdentity] = useState({ appId: '', buildId: '' });
  useEffect(() => { native.appIdentity().then(setIdentity, () => undefined); }, []);
  return (
    <Page title="Engine check">
      <Body id="engine-build">{identity.buildId ? `Build ${identity.buildId}${SCRIPT_BUILD === identity.buildId ? '' : ' with OLD JavaScript'}` : 'Reading the build'}</Body>
      {identity.appId.endsWith('.selftest') && <ScanCard />}
      <DuCard />
      <OnsCard />
      <PasteCard />
    </Page>
  );
}

const s = StyleSheet.create({
  label: { fontSize: 16, fontWeight: '700', color: colour.text, marginTop: 6 },
  input: { minHeight: 48, borderWidth: 1.5, borderColor: colour.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 17, color: colour.text, backgroundColor: colour.card },
  area: { minHeight: 140, textAlignVertical: 'top' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  result: { backgroundColor: colour.good, borderRadius: 12, padding: 14, gap: 4 },
  big: { fontSize: 30, fontWeight: '700', color: colour.text },
  rows: { gap: 12 },
  ask: { backgroundColor: colour.page, borderRadius: 12, padding: 12, gap: 8, marginTop: 4 },
  item: { borderLeftWidth: 3, borderLeftColor: colour.line, paddingLeft: 12, gap: 3 },
  passage: { fontSize: 16, lineHeight: 23, color: colour.soft },
  words: { fontWeight: '700', color: colour.text, backgroundColor: colour.attention },
  state: { fontSize: 16, fontWeight: '700', color: colour.action },
  claim: { fontSize: 15, lineHeight: 21, color: colour.text },
  reason: { fontSize: 15, lineHeight: 21, color: colour.soft },
});

import {
  REQUIRED_SUBTESTS, backgroundStatus, subtestStatus, voiceStatus,
  type GridRegion, type ProofReport, type ProofStatus, type SubtestGroup, type Trial, type VoiceEvidence,
} from '@unfoldit/core';
import regions from '@unfoldit/fixtures/records/notice-regions.json';
import reference from '@unfoldit/fixtures/records/notice-2026-12-15.reference.json';
import { randomUUID } from 'expo-crypto';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Image, StyleSheet, TextInput, View } from 'react-native';
import native, { type AppIdentity, type RenderedPage, type Share } from '../../modules/native-proof/src';
import { colour } from '../theme';
import { Body, Button, Card, Page } from '../ui';
import { databaseSubtests } from './database';
import { pdfSubtests, shareSubtests } from './evidence';
import { loadResults, saveResults } from './results';

export { EngineScreen } from './engine';
export const diagnosticsAvailable = true;

const NOTICE = '2026-12-15_extension.pdf';
const OTHER = '2026-11-27_extension.pdf';
/** Stamped in by the build script. If it differs from the app's own build ID, the JavaScript is old. */
const SCRIPT_BUILD = process.env.EXPO_PUBLIC_BUILD_ID ?? 'dev';
const SENTENCE = 'The last date moved to 20 December for a few departments.';
const readShares = () => JSON.parse(native.shares()) as Share[];
const readTrials = () => JSON.parse(native.trials()) as Trial[];
export const hasWaitingShare = () => readShares().some((s) => s.state === 'received');

const WORDS: Record<ProofStatus, string> = { pass: '✓ pass', pending: '… pending', blocked: '✕ blocked', unavailable: '– unavailable' };
const TONES = { pass: 'good', pending: 'card', blocked: 'errorCard', unavailable: 'attention' } as const;
const NO_VOICE: VoiceEvidence = { localVoiceFound: false, airplaneMode: false, playback: 'not-run', fallbackReadable: true, listener: 'not-asked', language: null };

export function ProofScreen() {
  const [saved, setSaved] = useState(loadResults);
  const [shares, setShares] = useState(readShares);
  const [trials, setTrials] = useState(readTrials);
  const [now, setNow] = useState(() => native.now());
  const [identity, setIdentity] = useState<AppIdentity | null>(null);
  const [picture, setPicture] = useState<RenderedPage | null>(null);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [code, setCode] = useState('');
  const latest = useRef(saved);

  const store = useCallback((change: Partial<typeof saved>) => {
    latest.current = { ...latest.current, ...change };
    saveResults(latest.current);
    setSaved(latest.current);
  }, []);
  const refresh = useCallback(() => { setShares(readShares()); setTrials(readTrials()); setNow(native.now()); }, []);

  useEffect(() => {
    native.appIdentity().then(setIdentity, () => setMessage('Could not read the app identity.'));
    const share = native.addListener('onShare', refresh);
    const state = AppState.addEventListener('change', (s) => { if (s === 'active') refresh(); });
    const timer = setInterval(refresh, 3000);
    return () => { share.remove(); state.remove(); clearInterval(timer); };
  }, [refresh]);

  const during = (label: string, work: () => Promise<void>) => () => {
    setBusy(label); setMessage('');
    work().catch(() => setMessage(`${label} stopped with an error.`)).finally(() => { setBusy(''); refresh(); });
  };

  const run = during('Database and PDF check', async () => {
    let database: SubtestGroup;
    try { database = await databaseSubtests(); } catch { database = { 'cipher-present': { ok: false, reason: 'unexpected-error' } }; }
    store({ database });
    try {
      const notice = await native.renderPage(NOTICE, 1, 1250, regions as GridRegion[]);
      setPicture(notice);
      store({ pdf: pdfSubtests(notice, await native.renderPage(OTHER, 1, 1250, regions as GridRegion[]), reference) });
    } catch { store({ pdf: { 'not-blank': { ok: false, reason: 'render-error' } } }); }
  });

  const play = during('Voice', async () => {
    const voice = (await native.voices())[0];
    if (!voice) return store({ voice: NO_VOICE });
    const airplaneMode = native.airplaneMode();
    const playback = await native.speak(SENTENCE, voice.name);
    store({ voice: { localVoiceFound: true, airplaneMode, playback, fallbackReadable: true, listener: 'not-asked', language: voice.language } });
  });

  const exportReport = during('Export', async () => {
    const id = identity ?? (await native.appIdentity());
    const report: ProofReport = {
      schema: 1, runId: randomUUID(), sessionCode: code.trim().toUpperCase() || null,
      appId: id.appId, buildId: SCRIPT_BUILD === id.buildId ? id.buildId : 'old-javascript', versionCode: id.versionCode, apkSha256: id.apkSha256,
      createdAt: new Date().toISOString(), now: native.now(),
      subtests: { database: latest.current.database, pdf: latest.current.pdf, share: shareSubtests(readShares(), reference.sha256) },
      trials: readTrials(), voice: latest.current.voice ?? NO_VOICE,
    };
    const ok = await native.saveReport(`unfoldit-proof-${report.sessionCode ?? 'nocode'}-${report.runId.slice(0, 8)}.json`, JSON.stringify(report, null, 2));
    setMessage(ok ? `Saved. Run ${report.runId}` : 'Not saved.');
  });

  const waiting = shares.find((s) => s.state === 'received');
  const status = {
    database: subtestStatus(REQUIRED_SUBTESTS.database, saved.database),
    pdf: subtestStatus(REQUIRED_SUBTESTS.pdf, saved.pdf),
  };
  const shareGroup = shareSubtests(shares, reference.sha256);
  const share = subtestStatus(REQUIRED_SUBTESTS.share, shareGroup);
  const job = backgroundStatus(trials, identity?.appId ?? '', now);
  const voice = saved.voice ? voiceStatus(saved.voice) : { status: 'pending' as const, reason: 'not-played' };
  const lines = (g: SubtestGroup, names: readonly string[]) => names.map((n) => `${g[n] ? (g[n].ok ? '✓' : '✕') : '…'} ${n.replaceAll('-', ' ')}${g[n] && !g[n].ok ? ` (${g[n].reason})` : ''}`).join('\n');

  return (
    <Page title="Proof screen">
      {waiting && (
        <Card title="A PDF was shared with UnfoldIt" tone="attention">
          <Body>{waiting.sha256 === reference.sha256 ? 'It is the public test notice.' : 'It is not the test notice, so it cannot pass.'} The temporary copy is deleted either way.</Body>
          <Button id="share-accept" label="Use for the test" onPress={during('Share', () => native.decideShare(waiting.id, true))} />
          <Button id="share-cancel" quiet label="Cancel" onPress={during('Share', () => native.decideShare(waiting.id, false))} />
        </Card>
      )}
      <Button id="run" label="Run" disabled={!!busy} onPress={run} />
      <Body id="message">{busy ? `${busy} running` : message || 'Ready'}</Body>

      <Card title={`Encrypted database: ${WORDS[status.database]}`} tone={TONES[status.database]}>
        <Body id="database-lines">{lines(saved.database, REQUIRED_SUBTESTS.database)}</Body>
      </Card>
      <Card title={`PDF page: ${WORDS[status.pdf]}`} tone={TONES[status.pdf]}>
        <Body id="pdf-lines">{lines(saved.pdf, REQUIRED_SUBTESTS.pdf)}</Body>
        {picture && <Image accessibilityLabel="Page 1 of the 15 December 2026 notice" source={{ uri: picture.uri }} style={[s.page, { aspectRatio: picture.width / picture.height }]} />}
      </Card>
      <Card title={`Share: ${WORDS[share]}`} tone={TONES[share]}>
        <Body id="share-lines">{lines(shareGroup, REQUIRED_SUBTESTS.share)}</Body>
        <Body>Cold means UnfoldIt was closed. Warm means it was open. After Cancel, leave and reopen the app to finish that check.</Body>
      </Card>
      <Card title={`Background job: ${WORDS[job.status]}`} tone={TONES[job.status]}>
        <Body id="job-lines">{job.history.length ? job.history.map((h) => `${h.kind.replace('-', ' ')}: ${h.outcome} (${h.reason.replaceAll('-', ' ')})`).join('\n') : 'No job started yet.'}</Body>
        <Body>Start a job, leave the app at once and stay away for 5 minutes.</Body>
        <Button id="start-background" label="Start background job" disabled={!!busy} onPress={during('Start job', async () => { await native.startTrial('background', saved.settings); })} />
        <Button id="start-process-death" quiet label="Start job for process kill test" disabled={!!busy} onPress={during('Start job', async () => { await native.startTrial('process-death', saved.settings); })} />
        <Button id="start-force-stop" quiet label="Start job for force stop test" disabled={!!busy} onPress={during('Start job', async () => { await native.startTrial('force-stop', saved.settings); })} />
        <Button id="settings-kind" quiet label={`Phone settings: ${saved.settings}`} onPress={() => store({ settings: saved.settings === 'default' ? 'changed' : 'default' })} />
      </Card>
      <Card title={`Offline voice: ${WORDS[voice.status]}`} tone={TONES[voice.status]}>
        <Body id="voice-text">{SENTENCE}</Body>
        <Body id="voice-lines">{`${voice.reason.replaceAll('-', ' ')}${saved.voice?.language ? `, ${saved.voice.language}` : ''}`}</Body>
        <Button id="play" label="Play voice" disabled={!!busy} onPress={play} />
        {saved.voice?.playback === 'completed' && (
          <View style={s.row}>
            <Button id="heard" quiet label="I heard it" onPress={() => store({ voice: { ...saved.voice!, listener: 'heard' } })} />
            <Button id="not-heard" quiet label="I did not" onPress={() => store({ voice: { ...saved.voice!, listener: 'not-heard' } })} />
          </View>
        )}
      </Card>
      <Card title="Report">
        <Body id="identity">{identity ? `${identity.appId}\nBuild ${identity.buildId}${SCRIPT_BUILD === identity.buildId ? '' : ' with OLD JavaScript'}` : 'Reading app identity'}</Body>
        <TextInput testID="session-code" accessibilityLabel="Session code" placeholder="Session code (later, from the PC)" placeholderTextColor={colour.soft} autoCapitalize="characters" autoCorrect={false} maxLength={8} value={code} onChangeText={setCode} style={s.input} />
        <Button id="export" label="Export proof report" disabled={!!busy} onPress={exportReport} />
        <Body>The report has test results and this app's identity. It has no document text, file names or phone serial.</Body>
      </Card>
    </Page>
  );
}

const s = StyleSheet.create({
  page: { width: '100%', borderWidth: 1, borderColor: colour.line },
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  input: { minHeight: 48, borderWidth: 1.5, borderColor: colour.line, borderRadius: 12, paddingHorizontal: 14, fontSize: 17, color: colour.text },
});

/** The Listen bar. Every line is on the screen as text, whether or not it can be heard. */
import { noteLanguage } from './i18n/languages';
import { stillPublic, type PublicLine, type SpeechLanguage, type SpeechLine } from '@unfoldit/core';
import approvalFile from '@unfoldit/fixtures/speech/voice-approvals.json' with { type: 'json' };
import gone from '@unfoldit/fixtures/speech/withdrawn.json' with { type: 'json' };
import * as SecureStore from 'expo-secure-store';
import { useEffect, useId, useState, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import native, { type VoiceApproval, type VoiceState } from '../modules/vault/src';
import type { Key } from './i18n';
import { Listener, type HeardLine, type Way } from './listen-core';
import { session, useApp } from './session';
import { colour } from './theme';
import { ChevronDown, VolumeIcon } from './icons';
import { Body, Button, Card, Choices, Divider, Notice, Row, SettingsRow, Status, Strong } from './ui';
import { updates } from './updates';

const APPROVALS = approvalFile.approvals as readonly VoiceApproval[];
const approvalFor = (l: SpeechLanguage) => APPROVALS.find((a) => a.language === l);
const start = (after: number, way: Way, speed: number): number => {
  if (way.kind === 'recording') return native.playRecording(after, way.file, way.soundDigest, speed);
  const a = approvalFor(way.language);
  return a ? native.playPhone(after, way.text, a, speed) : -1;
};
export const listener = new Listener({ play: start, silence: () => native.silence() });
native.addListener('onSound', (e) => listener.event(e));

// What everything rests on. Android has already stopped the sound when the app is left or locked; this covers what only the app knows.
let withdrawn = { sources: new Set<string>(gone.sources), releases: new Set<string>(gone.releases) }, generation = session.generation;
const reread = () => updates.here().then((l) => { withdrawn = { sources: new Set([...gone.sources, ...l.filter((e) => e.event.type === 'withdrawal' && !e.event.simulated).map((e) => e.event.source)]), releases: new Set(gone.releases) }; }, () => undefined);
updates.onChange(() => { listener.interrupt('changed'); void reread(); });
session.subscribe(() => { if (session.generation !== generation) { generation = session.generation; listener.interrupt('changed'); } });

/** Not about any case, so it is kept beside the language. */
const SPEED = 'listen-speed', NOTED = 'listen-noted';
export const SPEEDS = { slow: 0.8, normal: 1, fast: 1.25 } as const;
export type SpeedName = keyof typeof SPEEDS;
const saved = (k: string) => { try { return SecureStore.getItem(k); } catch { return null; } };
const keep = (k: string, v: string) => { try { SecureStore.setItem(k, v); } catch { /* it holds until the app closes */ } };
export const speedName = (): SpeedName => (Object.keys(SPEEDS) as SpeedName[]).find((k) => SPEEDS[k] === listener.speed) ?? 'normal';
export const setSpeed = (k: SpeedName) => { listener.setSpeed(SPEEDS[k]); keep(SPEED, k); };
{ const s = saved(SPEED); if (s && Object.hasOwn(SPEEDS, s)) listener.setSpeed(SPEEDS[s as SpeedName]); }
export const useListener = () => { useSyncExternalStore((f) => listener.subscribe(f), () => listener.version); return listener; };

export type States = Partial<Record<SpeechLanguage, VoiceState>>;
/** Asked anew each time, because the speech app can update itself at any moment. */
export function useVoiceStates(when: boolean): States | null {
  const [states, set] = useState<States | null>(null);
  useEffect(() => { if (!when) return; let here = true; native.voiceStates(APPROVALS).then((s) => { if (here) set(s); }, () => { if (here) set({}); }); return () => { here = false; }; }, [when]);
  return states;
}

export const publicWays = (lines: readonly PublicLine[]): HeardLine[] => lines.map((l) => ({ id: l.id, shown: l.shown, language: l.language, way: l.recording && stillPublic(l.entry, withdrawn) ? { kind: 'recording', file: l.recording.file, soundDigest: l.recording.soundDigest } : 'no-recording' }));
export const privateWays = (lines: readonly SpeechLine[], states: States | null): HeardLine[] => lines.map((l) => ({ id: l.id, shown: l.shown, language: l.language, way: l.spoken === null ? 'not-spoken' : states?.[l.language] === 'approved' ? { kind: 'phone', text: l.spoken, language: l.language } : 'not-verified' }));

/** Only one bar is open at a time. */
let owner = ''; const owners = new Set<() => void>();
const take = (id: string) => { owner = id; for (const f of [...owners]) f(); };
const useOwner = () => useSyncExternalStore((f) => { owners.add(f); return () => { owners.delete(f); }; }, () => owner);

interface Props {
  id: string;
  /** The exact page version, release or case revision. */
  what: string; label?: string; about: 'public' | 'private'; compact?: boolean;
  lines: (language: SpeechLanguage) => readonly SpeechLine[]; onHeard?: (id: string | null) => void;
}
export function Listen({ id, what, label, about, compact, lines, onHeard }: Props) {
  const { t, language: own } = useApp(), me = useId(), open = useOwner() === me, l = useListener();
  const [language, setLanguage] = useState<SpeechLanguage>(noteLanguage(own)), [ask, setAsk] = useState(false), states = useVoiceStates(open && about === 'private');
  const ready = about === 'public' || states !== null, key = `${what}@${language}@${about === 'private' ? JSON.stringify(states) : ''}`;
  const made = open && ready ? (about === 'public' ? publicWays(lines(language) as readonly PublicLine[]) : privateWays(lines(language), states)) : [];
  useEffect(() => {
    if (!open || !ready) return;
    const g = session.generation, entries = new Map(about === 'public' ? (lines(language) as readonly PublicLine[]).map((x) => [x.id, x.entry]) : []);
    void reread();
    listener.open({ key, lines: made, still: (x) => session.generation === g && session.phase.at === 'open' && (about === 'private' || (entries.has(x.id) && stillPublic(entries.get(x.id)!, withdrawn))) });
    return () => listener.close(key);
  }, [open, ready, key]);
  useEffect(() => () => { if (owner === me) take(''); }, []);
  const mine = open && l.queue?.key === key, heard = mine ? l.heard : null;
  useEffect(() => { onHeard?.(heard); }, [heard]);

  if (!open) {
    if (compact) {
      return (
        <Pressable
          testID={id} accessibilityRole="button" accessibilityLabel={label ?? t('listen.open')}
          onPress={() => take(me)}
          style={({ pressed }) => [s.compactPill, pressed && s.compactPressed]}
        >
          <VolumeIcon size={14} color={colour.teal} />
          <Text style={s.compactText}>{label ?? t('listen.open')}</Text>
        </Pressable>
      );
    }
    return <Button id={id} quiet icon={<VolumeIcon size={17} color={colour.teal} />} label={label ?? t('listen.open')} onPress={() => take(me)} />;
  }
  const line = mine ? l.line : null, busy = mine && (l.state === 'starting' || l.state === 'playing'), sound = made.some((x) => typeof x.way === 'object');
  const play = () => { if (saved(NOTED) !== 'yes') return setAsk(true); listener.play(); };
  const missing = [...new Set(made.filter((x) => x.way === 'not-verified').map((x) => x.language))], none = missing.filter((x) => states?.[x] === 'no-voice');
  const said: Key | null = !mine ? null : l.state === 'starting' ? 'listen.starting' : l.state === 'failed' ? 'listen.failed' : l.state === 'stopped' ? (l.why === 'changed' ? 'listen.changed' : 'listen.stopped') : null;
  return (
    <Card id={`${id}-bar`} title={t('listen.title')}>
      <Choices id="listen-language" chosen={language} onChoose={setLanguage} items={[{ key: 'en', label: 'English' }, { key: 'hi', label: 'हिन्दी' }]} />
      {!ready && <Body>{t('common.working')}</Body>}
      {sound && line && <Status id="listen-voice" sign="♪" words={t(typeof line.way === 'object' && line.way.kind === 'phone' ? 'listen.phone' : 'listen.recording')} />}
      {missing.length > 0 && <Notice id="listen-not-verified">{none.length ? t('listen.noVoice', { language: none.map((x) => t(x === 'en' ? 'listen.english' : 'listen.hindi')).join(', ') }) : t('listen.notVerified')}</Notice>}
      {none.length > 0 && <Button id="listen-voices" quiet label={t('listen.openVoices')} onPress={() => { native.openVoiceSettings(); }} />}
      {ready && about === 'public' && !sound && <Notice id="listen-no-recording">{t('listen.noRecording')}</Notice>}
      {ask && <View style={s.ask}><Strong id="listen-first">{t('listen.first')}</Strong><Row><Button id="listen-first-ok" label={t('listen.firstOk')} onPress={() => { keep(NOTED, 'yes'); setAsk(false); listener.play(); }} /><Button id="listen-first-no" quiet label={t('common.cancel')} onPress={() => setAsk(false)} /></Row></View>}
      {sound && mine && !ask && (
        <>
          <Body id="listen-at">{t('listen.at', { number: l.index + 1, count: made.length })}</Body>
          {said && <Status id="listen-state" sign={l.state === 'starting' ? '…' : '!'} words={t(said)} />}
          <Row>
            <Button id="listen-previous" quiet label={`‹ ${t('listen.previous')}`} disabled={!l.canStep(-1)} onPress={() => listener.previous()} />
            {busy ? <Button id="listen-pause" label={t('listen.pause')} hint={t('listen.pauseHint')} onPress={() => listener.pause()} /> : <Button id="listen-play" label={t('listen.play')} onPress={play} />}
            <Button id="listen-next" quiet label={`${t('listen.next')} ›`} disabled={!l.canStep(1)} onPress={() => listener.next()} />
          </Row>
        </>
      )}
      {/* The line that is heard, always beside the controls. In the list below it may be out of sight. A screen reader finds it only there. */}
      {heard !== null && line && <View testID="now" importantForAccessibility="no-hide-descendants" style={[s.line, s.now]}><Text testID="now-line" style={[s.words, s.nowWords]}>{line.shown}</Text></View>}
      {made.map((x) => (
        <View key={x.id} testID={`heard-${x.id}`} style={[s.line, heard === x.id && s.now]}>
          <Text testID={heard === x.id ? 'heard-now' : undefined} accessibilityState={{ selected: heard === x.id }} style={[s.words, heard === x.id && s.nowWords]}>{`${heard === x.id ? '▶ ' : ''}${x.shown}`}</Text>
          {x.way === 'not-spoken' && <Status sign="–" words={t('listen.notSpoken')} />}
          {sound && x.way === 'no-recording' && <Status sign="–" words={t('listen.noRecording')} />}
        </View>
      ))}
      {sound && <SpeedChoice />}
      <Button id="listen-close" quiet label={t('listen.stop')} onPress={() => take('')} />
    </Card>
  );
}
export function SpeedChoice() {
  const { t } = useApp(); useListener();
  return <><Strong>{t('listen.speed')}</Strong><Choices id="listen-speed" role="tab" chosen={speedName()} onChoose={setSpeed} items={(['slow', 'normal', 'fast'] as const).map((key) => ({ key, label: t(`listen.${key}`) }))} /></>;
}
export function ListenSettings() {
  const { t } = useApp(), states = useVoiceStates(true), [open, setOpen] = useState(false);
  return (
    <View style={s.groupCard}>
      <SettingsRow
        icon={<VolumeIcon size={17} color={colour.indigo} />}
        iconBg={colour.indigoBg}
        title={t('listen.set')}
        subtitle={(['en', 'hi'] as const).map((x) => `${t(x === 'en' ? 'listen.english' : 'listen.hindi')}: ${t(!states ? 'listen.checking' : states[x] === 'approved' ? 'listen.approved' : 'listen.unapproved')}`).join(' · ')}
      />
      <View style={s.hidden}>
        {(['en', 'hi'] as const).map((x) => <Body key={x} id={`listen-set-${x}`}>{t('listen.setVoice', { language: t(x === 'en' ? 'listen.english' : 'listen.hindi'), state: t(!states ? 'listen.checking' : states[x] === 'approved' ? 'listen.approved' : 'listen.unapproved') })}</Body>)}
      </View>
      <View style={s.pad}>
        <SpeedChoice />
      </View>
      <Divider />
      <SettingsRow
        title={t('listen.openVoices')}
        subtitle="Manage installed phone speech voices"
        onPress={() => { native.openVoiceSettings(); }}
      />
      <Divider />
      <SettingsRow
        title="How private voice works"
        right={<ChevronDown size={15} color={colour.muted} />}
        onPress={() => setOpen((v) => !v)}
      />
      {open && <View style={s.expand}><Body id="listen-set-text">{t('listen.setText')}</Body></View>}
    </View>
  );
}
const s = StyleSheet.create({
  line: { borderRadius: 10, padding: 8, borderLeftWidth: 4, borderLeftColor: 'transparent' },
  now: { backgroundColor: colour.attention, borderLeftColor: colour.attentionText },
  words: { fontSize: 16, lineHeight: 26, color: colour.soft },
  nowWords: { fontWeight: '700', color: colour.text },
  ask: { gap: 8 },
  groupCard: { backgroundColor: colour.card, borderRadius: 20, borderWidth: 1, borderColor: colour.line, overflow: 'hidden', elevation: 2, shadowColor: '#0C2131', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8 },
  pad: { paddingHorizontal: 14, paddingBottom: 14, gap: 8 },
  expand: { paddingHorizontal: 14, paddingBottom: 14, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colour.line, backgroundColor: colour.subtle },
  hidden: { width: 0, height: 0, opacity: 0 },
  compactPill: { alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6.5, marginTop: -4, marginBottom: -4 },
  compactPressed: { opacity: 0.78, transform: [{ scale: 0.96 }] },
  compactText: { fontSize: 13, fontWeight: '700', color: colour.teal },
});

/** Unlocking, the recovery code, and what to say when the vault cannot be opened. */
import { useEffect, useRef, useState } from 'react';
import { Phase11Card } from '#selftest';
import { StyleSheet, Text, View } from 'react-native';
import native, { type KeyFailure } from '../../modules/vault/src';
import type { Key } from '../i18n';
import { deleteAll, session, useApp, useSession, useWork } from '../session';
import type { Broken } from '../session-core';
import { colour } from '../theme';
import { Body, Button, Card, Field, Notice, Page, Row, Strong } from '../ui';

/** Typed without suggestions, and never kept anywhere else. */
const CodeField = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => { const { t } = useApp(); return <Field id="code-field" label={t('lock.codeLabel')} value={value} onChangeText={onChange} autoCapitalize="characters" keyboardType="visible-password" maxLength={60} />; };

export function LockedScreen({ problem }: { problem: KeyFailure | null }) {
  const { t, covered } = useApp(), [code, setCode] = useState(''), [byCode, setByCode] = useState(false), [busy, setBusy] = useState(false), asked = useRef(false);
  // Asks once by itself. After a cancel it waits for the button.
  useEffect(() => { if (!covered && !asked.current && problem === null) { asked.current = true; void session.unlock(); } }, [covered, problem]);
  const typing = byCode || problem === 'key-destroyed' || problem === 'wrong-code';
  useEffect(() => { native.secureScreen(typing); return () => native.secureScreen(false); }, [typing]);
  const words: Partial<Record<KeyFailure, Key>> = { cancelled: 'lock.cancelled', 'key-destroyed': 'lock.lostKey', unavailable: 'lock.unavailable', 'wrong-code': 'lock.wrongCode', 'invalid-state': 'broken.damaged' };
  return (
    <Page title={t('lock.title')}>
      {problem && <Notice id="lock-problem">{t(words[problem]!)}</Notice>}
      {problem !== 'key-destroyed' && <Card><Body>{t('lock.text')}</Body><Button id="unlock" label={t('lock.open')} onPress={() => { void session.unlock(); }} /></Card>}
      {typing
        ? <Card title={t('lock.useCode')}><CodeField value={code} onChange={setCode} /><Button id="open-with-code" label={t('lock.openWithCode')} disabled={!code.trim() || busy} onPress={() => { setBusy(true); void session.recover(code).finally(() => setBusy(false)); }} /></Card>
        : <Button id="use-code" quiet label={t('lock.useCode')} onPress={() => setByCode(true)} />}
    </Page>
  );
}

export function BrokenScreen({ why }: { why: Broken }) {
  const { t } = useApp(), { busy, message, work } = useWork(), [sure, setSure] = useState(false);
  return (
    <Page title={t('broken.title')}>
      <Card tone="errorCard"><Body id="broken">{t(`broken.${why}`)}</Body></Card>
      {message && <Notice>{t(message)}</Notice>}
      <Button id="retry" label={t('broken.retry')} disabled={busy} onPress={() => work(() => session.start())} />
      <Phase11Card />
      {/* Never offered where updating the app would help instead. */}
      {why !== 'newer' && why !== 'cipher' && (sure
        ? <Card tone="errorCard"><Strong>{t('set.deleteAllAsk')}</Strong><Row><Button id="restart-yes" danger label={t('set.deleteAllYes')} disabled={busy} onPress={() => work(deleteAll)} /><Button id="restart-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} /></Row></Card>
        : <Button id="restart" quiet label={t('broken.restart')} onPress={() => setSure(true)} />)}
    </Page>
  );
}

/** Shows a new code, takes it back in full, and only then says that the lock is on. */
export function CodeSetup({ mode, done, leave }: { mode: 'lock' | 'new-code'; done: () => void; leave: () => void }) {
  const { t } = useApp(), [code, setCode] = useState<string | null>(null), [typing, setTyping] = useState(false), [typed, setTyped] = useState(''), [problem, setProblem] = useState<Key | null>(null), [busy, setBusy] = useState(false), [finished, setFinished] = useState(false);
  const not: Key = mode === 'lock' ? 'code.notDone' : 'code.newNotDone';
  useEffect(() => {
    let here = true;
    native.secureScreen(true);
    void (mode === 'lock' ? session.prepareLock() : session.prepareCode()).then((r) => { if (!here) return; if (r.ok) setCode(r.value); else setProblem(r.failure === 'unavailable' ? 'lock.unavailable' : not); });
    return () => { here = false; native.secureScreen(false); void session.dropCode(); };
  }, []);
  const check = async () => {
    setBusy(true); setProblem(null);
    const r = await session.confirmCode(typed);
    setBusy(false);
    if (r.ok) { setCode(null); setTyped(''); setFinished(true); native.secureScreen(false); return; }
    setProblem(r.failure === 'wrong-code' ? 'code.wrong' : r.failure === 'cancelled' ? 'lock.cancelled' : r.failure === 'unavailable' ? 'lock.unavailable' : not);
  };
  if (finished) return <Page title={t('code.done')}><Card tone="good"><Body id="code-done">{t(mode === 'lock' ? 'code.doneText' : 'code.newDone')}</Body><Body>{t('code.notBackup')}</Body></Card><Button id="code-finish" label={t('common.continue')} onPress={done} /></Page>;
  if (!code) return <Page title={t('code.title')}>{problem ? <Notice id="code-problem">{t(problem)}</Notice> : <Body>{t('common.working')}</Body>}<Button id="code-leave" quiet label={t('common.back')} onPress={leave} /></Page>;
  return (
    <Page title={t('code.title')}>
      {problem && <Notice id="code-problem">{t(problem)}</Notice>}
      {typing ? (
        <Card title={t('code.again')}>
          <CodeField value={typed} onChange={setTyped} />
          <Row>
            <Button id="code-check" label={t('code.check')} disabled={!typed.trim() || busy} onPress={() => { void check(); }} />
            <Button id="code-show" quiet label={t('code.showAgain')} onPress={() => setTyping(false)} />
          </Row>
        </Card>
      ) : (
        <>
          <Card><Strong>{t('code.write')}</Strong><View style={s.code}>{code.split('-').map((g, i) => <Text key={i} style={s.group}>{g}</Text>)}</View><Body>{t('code.noScreens')}</Body></Card>
          <Card tone="attention"><Body>{t('code.why')}</Body><Strong>{t('code.notBackup')}</Strong></Card>
          <Button id="code-written" label={t('code.written')} onPress={() => setTyping(true)} />
        </>
      )}
      <Button id="code-leave" quiet label={t('common.cancel')} onPress={leave} />
    </Page>
  );
}

/** Asked once, before the first private text. "Not now" is a full answer. */
export function LockOffer({ done }: { done: () => void }) {
  const { t } = useApp(), { status } = useSession(), [setup, setSetup] = useState(false);
  if (setup) return <CodeSetup mode="lock" done={done} leave={() => setSetup(false)} />;
  const cannot: Key | null = !status.lockSupported ? 'offer.old' : !status.screenLock ? 'offer.noScreenLock' : null;
  return (
    <Page title={t('offer.title')}>
      <Card><Body>{t('offer.text')}</Body><Strong id="offer-without">{t('offer.without')}</Strong></Card>
      {cannot ? <Notice>{t(cannot)}</Notice> : <Button id="offer-on" label={t('offer.on')} onPress={() => setSetup(true)} />}
      <Button id="offer-not-now" quiet label={t('common.notNow')} onPress={done} />
    </Page>
  );
}

/** After a recovery the old way in is gone, so the user decides at once how the vault is protected from now on. */
export function ProtectAgain() {
  const { t } = useApp(), { status } = useSession(), { busy, message, say, work } = useWork(), [setup, setSetup] = useState(false);
  if (setup) return <CodeSetup mode="lock" done={() => undefined} leave={() => setSetup(false)} />;
  return (
    <Page title={t('lock.recovered')}>
      <Card><Body>{t('lock.recoveredText')}</Body></Card>
      {message && <Notice>{t(message)}</Notice>}
      {status.screenLock ? <Button id="protect-on" label={t('lock.recoveredOn')} onPress={() => setSetup(true)} /> : <Notice>{t('offer.noScreenLock')}</Notice>}
      <Card><Body>{t('set.lockOff')}</Body><Button id="protect-off" quiet label={t('lock.recoveredOff')} disabled={busy} onPress={() => work(async () => { if (!(await session.turnLockOff()).ok) say('common.failed'); })} /></Card>
    </Page>
  );
}

const s = StyleSheet.create({
  code: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, paddingVertical: 8 },
  group: { fontSize: 24, lineHeight: 36, fontWeight: '700', fontFamily: 'monospace', letterSpacing: 2, color: colour.text },
});

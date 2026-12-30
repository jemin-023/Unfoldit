/** Only in the self-test app. Nothing here ever shows a key. */
import { useState } from 'react';
import vault, { type Answer } from '../../modules/vault/src';
import { Body, Button, Card } from '../ui';
import { newTextCase, onsText } from '../case/build';
import { newId, session } from '../session';
import { updates } from '../updates';
import { ReaderTrialCard } from './reader-trial';
import { officeChecks, officeTime } from './office-check';
import { TwoYearCard } from './two-year';
import { VoiceTrial } from './voice-trial';
import { Phase11Card } from './phase-11';
export { Phase11Card } from './phase-11';
import { SAMPLE, afterKill, makeSample, openSample, saveUntilKilled, storeChecks, timings } from './store-check';

const sample = require('../../../../packages/fixtures/vaults/phase-02-sample.db') as number;

const got = <T,>(a: Answer<T>): T => { if (!a.ok) throw new Error(a.failure); return a.value; };

/** Uses the phone's real unlock window on a throwaway vault. The recovery code is filled in here, so nobody has to type it. */
async function lockTrial(say: (line: string) => void, next: (what: string) => Promise<void>) {
  const expect = (ok: boolean, what: string) => { say(`${ok ? '✓' : '✕ FAILED:'} ${what}`); if (!ok) throw new Error(what); };
  vault.useTrial(true);
  try {
    await vault.destroy();
    const key = got(await vault.create());
    const code = got(await vault.turnLockOn());
    await next('1 of 5: use your FINGERPRINT');
    got(await vault.confirmCode(code));
    expect(vault.lastUnlock() === 'biometric', 'lock turned on with a fingerprint');
    const closed = await vault.openDevice();
    expect(!closed.ok && closed.failure === 'invalid-state', 'the way in without asking is gone');
    await next('2 of 5: press CANCEL or go back');
    const left = await vault.openLocked();
    expect(!left.ok && left.failure === 'cancelled', `cancel is named as cancel (${left.ok ? 'opened' : left.failure})`);
    await next('3 of 5: use your PIN, not the finger');
    const byPin = await vault.openLocked();
    expect(byPin.ok && byPin.value === key, `opens the same vault${byPin.ok ? '' : ` (${byPin.failure})`}`);
    expect(vault.lastUnlock() === 'credential', 'opened with the PIN');
    got(await vault.removeLockedKey());
    const lost = await vault.openLocked();
    expect(!lost.ok && lost.failure === 'key-destroyed', 'simulated loss of the phone key is named');
    const wrong = await vault.openRecovery(code.replace(/^./, (c) => (c === '0' ? '1' : '0')));
    expect(!wrong.ok && wrong.failure === 'wrong-code', 'a wrong code is refused');
    expect(got(await vault.openRecovery(code)) === key, 'the code opens the same vault');
    const fresh = got(await vault.turnLockOn());
    await next('4 of 5: finger or PIN, to set the lock up again');
    got(await vault.confirmCode(fresh));
    const old = await vault.openRecovery(code);
    expect(!old.ok && old.failure === 'wrong-code', 'the old code no longer works');
    await vault.forget();
    await next('5 of 5: finger or PIN, to turn the lock off');
    got(await vault.turnLockOff());
    expect(got(await vault.openDevice()) === key, 'lock off, same vault');
    say('✓ LOCK TRIAL PASSED');
  } finally { await vault.destroy(); vault.useTrial(false); }
}

/** True in the self-test app: no real address is ever filled in there. */
export const TEST_APP = true;

/** An alarm a short time from now. Its ID starts with "trial", so the plans' own list does not replace it, and it may come at night. */
function ReminderTrialCard() {
  const [shown, setShown] = useState('Not set'), [opened, setOpened] = useState('Not tried');
  /** Made-up words only, so the whole failure may be shown. */
  const tried = (f: () => string) => { try { return f(); } catch (e) { return `FAILED: ${e instanceof Error ? e.message : String(e)}`; } };
  const look = () => { const r = vault.reminderState(); setShown(`Set: ${r.count}. Next: ${r.next ? new Date(r.next).toLocaleTimeString() : 'none'}. Last shown: ${r.lastShown ? new Date(r.lastShown).toLocaleString() : 'never'}. Notifications: ${vault.noticeState()}`); };
  const set = async () => {
    if (vault.noticeState() !== 'allowed') await vault.askNotice();
    const at = new Date(Math.ceil((Date.now() + 120_000) / 60_000) * 60_000), two = (n: number) => String(n).padStart(2, '0');
    vault.setReminders([{ id: `trial-${at.getTime()}`, at: `${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}T${two(at.getHours())}:${two(at.getMinutes())}`, notAfter: null }], 'A reminder is due. Open UnfoldIt.');
    look();
  };
  return (
    <Card title="Self-test: reminders and other apps" tone="attention">
      <Button id="reminder-trial" label="Reminder in 2 minutes" onPress={() => { void set(); }} />
      <Button id="reminder-state" quiet label="Show what is set" onPress={look} />
      <Body id="reminder-result">{shown}</Body>
      <Button id="dialler-trial" quiet label="Open the dialler, no number" onPress={() => { vault.openDialler(''); }} />
      <Button id="mail-trial" quiet label="Open email, made-up words and a notice" onPress={() => { setOpened(tried(() => vault.openEmail('', 'UnfoldIt self-test', 'Made-up words. Do not send.', ['du-2026-12-15']))); }} />
      <Button id="mail-plain" quiet label="Open email, made-up words only" onPress={() => { setOpened(tried(() => vault.openEmail('', 'UnfoldIt self-test', 'Made-up words. Do not send.', []))); }} />
      <Body id="mail-result">{opened}</Body>
    </Card>
  );
}

export function SelfTestCard() {
  const [keys, setKeys] = useState('Not run');
  const [trial, setTrial] = useState('Not run');
  const [step, setStep] = useState<{ what: string; go: () => void } | null>(null);
  const [store, setStore] = useState('Not run'), [kill, setKill] = useState('Not run'), [made, setMade] = useState('Not run'), [net, setNet] = useState('Not run'), [own, setOwn] = useState('Not run'), [office, setOffice] = useState('Not run');
  const run = (set: (s: string) => void, work: () => Promise<string>) => () => { set('Running'); work().then(set, (e: unknown) => set(`FAILED: ${e instanceof Error ? e.message : String(e)}`)); };
  const summary = (r: Record<string, string>) => { const all = Object.entries(r), bad = all.filter(([, v]) => v !== 'ok'); return `${bad.length ? 'FAILED' : 'Passed'}: ${all.length - bad.length} of ${all.length}${bad.map(([k, v]) => `\n✕ ${k}: ${v}`).join('')}`; };
  const runKeys = async () => {
    setKeys('Running');
    try {
      const r = Object.entries(await vault.selfTest()), bad = r.filter(([, v]) => v !== 'ok');
      setKeys(`${bad.length ? 'FAILED' : 'Passed'}: ${r.length - bad.length} of ${r.length}${bad.map(([k, v]) => `\n✕ ${k}: ${v}`).join('')}`);
    } catch (e) { setKeys(`FAILED: ${String(e)}`); }
  };
  const runTrial = async () => {
    const lines: string[] = [], say = (l: string) => { lines.push(l); setTrial(lines.join('\n')); };
    try { await lockTrial(say, (what) => new Promise((go) => setStep({ what, go: () => { setStep(null); go(); } }))); } catch (e) { say(`✕ STOPPED: ${e instanceof Error ? e.message : 'error'}`); }
  };
  return (
    <>
      <Phase11Card />
      <TwoYearCard />
      <ReminderTrialCard />
      <Card title="Self-test: vault keys" tone="attention">
        <Button id="keys-run" label="Test the keys" onPress={() => { void runKeys(); }} />
        <Body id="keys-result">{keys}</Body>
      </Card>
      <Card title="Self-test: saved data" tone="attention">
        <Button id="store-run" label="Test the database" onPress={run(setStore, async () => summary(await storeChecks()))} />
        <Body id="store-result">{store}</Body>
        <Button id="time-run" quiet label="Measure the time" onPress={run(setStore, timings)} />
        <Button id="kill-start" quiet label="Save until stopped" onPress={() => { setKill('Starting'); saveUntilKilled((n) => setKill(`Saved ${n}`)).catch((e: unknown) => setKill(`FAILED: ${String(e)}`)); }} />
        <Button id="kill-check" quiet label="Check after the stop" onPress={run(setKill, afterKill)} />
        <Body id="kill-result">{kill}</Body>
        <Button id="sample-open" quiet label="Open the committed sample vault" onPress={run(setMade, () => openSample(sample))} />
        <Button id="sample-make" quiet label="Make the sample vault" onPress={run(setMade, async () => { await makeSample(); return `Made: ${await vault.exportDatabase(SAMPLE)}`; })} />
        <Body id="sample-result">{made}</Body>
      </Card>
      <Card title="Self-test: files" tone="attention">
        <Button id="office-run" label="Test the files" onPress={run(setOffice, async () => summary(await officeChecks()))} />
        <Button id="office-time" quiet label="Measure a long file" onPress={run(setOffice, officeTime)} />
        <Body id="office-result">{office}</Body>
      </Card>
      <Card title="Self-test: updates" tone="attention">
        <Button id="own-text" label="Save the ONS draft as my own text" onPress={run(setOwn, async () => { await session.run(async (v) => v.createCase(newTextCase(newId(), 'text', 'check', 'ONS draft, own text', 'Your text', onsText, undefined, await updates.here()))); return 'Saved'; })} />
        <Button id="pause" quiet label="Pause private review until the app is closed" onPress={() => { updates.paused = true; setOwn('Paused'); }} />
        <Body id="own-result">{own}</Body>
      </Card>
      <Card title="Self-test: traffic" tone="attention">
        <Button id="traffic-read" label="Read the counters" onPress={() => { const [r, w] = vault.traffic(); setNet(`received ${r} sent ${w}`); }} />
        <Button id="traffic-control" quiet label="Send the empty control request" onPress={run(setNet, async () => `control ${await vault.trafficControl()}`)} />
        <Body id="traffic-result">{net}</Body>
      </Card>
      <ReaderTrialCard />
      <VoiceTrial />
      <Card title="Self-test: lock trial" tone="attention">
        <Body>Uses this phone’s own unlock window on a throwaway vault. Your fingerprint and PIN go to Android, never to this app.</Body>
        <Button id="trial-run" label="Start the lock trial" disabled={!!step} onPress={() => { void runTrial(); }} />
        {step && <><Body id="trial-step">{step.what}</Body><Button id="trial-next" label="Ready, show it" onPress={step.go} /></>}
        <Body id="trial-result">{trial}</Body>
      </Card>
    </>
  );
}

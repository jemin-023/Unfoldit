import { diagnosticsAvailable } from '#diagnostics';
import { SelfTestCard } from '#selftest';
import { useState } from 'react';
import native from '../../modules/vault/src';
import type { Route } from '../App';
import type { Key } from '../i18n';
import { ListenSettings } from '../listen';
import { deleteAll, session, useApp, useSession, useWork } from '../session';
import { VAULT_FILE } from '../store/expo-db';
import { Body, Button, Card, Choices, Notice, Page, Row, Status, Strong } from '../ui';
import { BackgroundCard } from './freshness';
import { CodeSetup } from './unlock';

const mb = (bytes: number) => (bytes / 1024 / 1024 < 10 ? Math.max(0.1, bytes / 1024 / 1024).toFixed(1) : String(Math.round(bytes / 1024 / 1024)));

export function Settings({ go }: { go: (r: Route) => void }) {
  const { t, language, setLanguage } = useApp(), { lockOn, status, graceSeconds } = useSession(), { busy, message, say, work } = useWork();
  const [setup, setSetup] = useState<'lock' | 'new-code' | null>(null), [sure, setSure] = useState(false), [lost, setLost] = useState(false);
  if (setup) return <CodeSetup mode={setup} done={() => setSetup(null)} leave={() => setSetup(null)} />;
  const cannot: Key | null = !status.lockSupported ? 'offer.old' : !status.screenLock ? 'offer.noScreenLock' : null;
  return (
    <Page title={t('set.title')}>
      {message && <Notice>{t(message)}</Notice>}
      <SelfTestCard />
      <Card title={t('set.language')}>
        <Choices id="language" chosen={language} onChoose={setLanguage} items={[{ key: 'en', label: 'English' }, { key: 'hi', label: 'हिन्दी' }]} />
        <Body>{t('set.languageText')}</Body>
      </Card>
      <BackgroundCard />
      <ListenSettings />
      <Card title={t('set.lock')}>
        <Status id="lock-state" sign={lockOn ? '✓' : '○'} words={t(lockOn ? 'set.lockOn' : 'set.lockOff')} />
        {!lockOn && (cannot ? <Notice>{t(cannot)}</Notice> : <Button id="lock-on" label={t('set.turnOn')} onPress={() => setSetup('lock')} />)}
        {lockOn && (
          <>
            <Button id="lock-now" label={t('set.lockNow')} onPress={() => session.lock()} />
            <Strong>{t('set.grace')}</Strong>
            <Choices id="grace" chosen={graceSeconds ? 'minute' : 'now'} onChoose={(k) => work(() => session.setGrace(k === 'minute' ? 60 : 0))} items={[{ key: 'now', label: t('set.graceNow') }, { key: 'minute', label: t('set.graceMinute') }]} />
            <Button id="new-code" quiet label={t('set.newCode')} onPress={() => setSetup('new-code')} />
            <Button id="lost-code" quiet label={t('set.lostCode')} onPress={() => setLost(!lost)} />
            {lost && <Body id="lost-code-text">{t('set.lostCodeText')}</Body>}
            <Body>{t('code.notBackup')}</Body>
            <Button id="lock-off" quiet label={t('set.turnOff')} disabled={busy} onPress={() => work(async () => { const r = await session.turnLockOff(); if (!r.ok) say(r.failure === 'cancelled' ? 'lock.cancelled' : r.failure === 'key-destroyed' ? 'lock.lostKey' : 'common.failed'); })} />
          </>
        )}
      </Card>
      <Card id="lost-phone" tone="attention" title={t('lost.title')}><Body>{t('lost.text')}</Body></Card>
      <Card title={t('set.storage')}><Body id="storage">{t('set.storageText', { used: mb(native.databaseBytes(VAULT_FILE)), free: Math.floor(native.freeBytes() / 1024 / 1024).toLocaleString('en-IN') })}</Body></Card>
      <Card title={t('set.privacy')}><Body>{t('set.privacyText')}</Body><Strong>{t('updates.check')}</Strong><Body id="settings-sends">{t('set.sends')}</Body><Body>{t('set.privacyLimits')}</Body></Card>
      <Card title={t('set.deleteAll')}>
        {sure ? <><Strong>{t('set.deleteAllAsk')}</Strong><Row><Button id="delete-all-yes" danger label={t('set.deleteAllYes')} disabled={busy} onPress={() => work(deleteAll)} /><Button id="delete-all-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} /></Row></>
          : <Button id="delete-all" quiet label={t('set.deleteAll')} onPress={() => setSure(true)} />}
      </Card>
      {diagnosticsAvailable && (
        <Card title={t('set.checks')}>
          <Button id="open-engine" quiet label={t('set.engine')} onPress={() => go({ at: 'engine' })} />
          <Button id="open-proof" quiet label={t('set.proof')} onPress={() => go({ at: 'proof' })} />
        </Card>
      )}
    </Page>
  );
}

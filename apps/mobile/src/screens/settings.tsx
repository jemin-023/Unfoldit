import { diagnosticsAvailable } from '#diagnostics';
import { SelfTestCard } from '#selftest';
import { LANGUAGE_NAMES, SUPPORT, type Skill, type Support, type WrittenLanguage } from '@unfoldit/core';
import { Fragment, useState } from 'react';
import native from '../../modules/vault/src';
import { backup } from '../backup';
import type { Route } from '../App';
import type { Key } from '../i18n';
import { ListenSettings } from '../listen';
import { LANGUAGES, deleteAll, session, useApp, useSession, useWork } from '../session';
import { Body, Button, Card, Choices, Notice, Page, Row, Status, Strong } from '../ui';
import { AgentSettings } from './agent';
import { BackgroundCard } from './freshness';
import { LostCard } from './lost';
import { CodeSetup } from './unlock';

const SKILLS = Object.keys(SUPPORT) as Skill[], LANGUAGE_ORDER = Object.keys(LANGUAGE_NAMES) as WrittenLanguage[];
const SAY: Record<Support, { sign: string; words: Key }> = { yes: { sign: '✓', words: 'lang.yes' }, partly: { sign: '◐', words: 'lang.partly' }, no: { sign: '–', words: 'lang.no' }, draft: { sign: '–', words: 'lang.no' } };

export function Settings({ go }: { go: (r: Route) => void }) {
  const { t, language, setLanguage } = useApp(), { lockOn, status, graceSeconds } = useSession(), { busy, message, say, work } = useWork();
  const [setup, setSetup] = useState<'lock' | 'new-code' | null>(null), [sure, setSure] = useState(false), [lost, setLost] = useState(false), [table, setTable] = useState(false), [more, setMore] = useState(false), [dev, setDev] = useState(false);
  if (setup) return <CodeSetup mode={setup} done={() => setSetup(null)} leave={() => setSetup(null)} />;
  const cannot: Key | null = !status.lockSupported ? 'offer.old' : !status.screenLock ? 'offer.noScreenLock' : null;
  return (
    <Page title={t('set.title')}>
      {message && <Notice>{t(message)}</Notice>}
      <Card title={t('set.language')}>
        <Choices id="language" chosen={language} onChoose={setLanguage} items={LANGUAGES.map((l) => ({ key: l.language, label: LANGUAGE_NAMES[l.language] }))} />
        {LANGUAGES.some((l) => l.draft && l.language === language) && <><Status id="language-draft" sign="◐" words={t('lang.draft')} /><Body>{t('lang.draftText')}</Body></>}
        {table && <Body>{t('set.languageText')}</Body>}
        <Button id="language-table" quiet label={t('lang.works')} onPress={() => setTable(!table)} />
        {table && SKILLS.map((k) => <Fragment key={k}><Strong>{t(`lang.do.${k}`)}</Strong><Body id={`works-${k}`}>{LANGUAGE_ORDER.map((l) => `${LANGUAGE_NAMES[l]}: ${SAY[SUPPORT[k][l]].sign} ${t(SAY[SUPPORT[k][l]].words)}`).join('\n')}</Body></Fragment>)}
      </Card>
      <AgentSettings />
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
      <LostCard id="lost-phone"><Button id="open-backup" label={t('backup.open')} onPress={() => go({ at: 'backup' })} /></LostCard>
      <Button id="open-more" quiet label={t(more ? 'simple.newsHide' : 'simple.more')} onPress={() => setMore(!more)} />
      {more && <><BackgroundCard /><ListenSettings />
      <Card title={t('set.privacy')}><Body>{t('set.privacyText')}</Body><Strong>{t('updates.check')}</Strong><Body id="settings-sends">{t('set.sends')}</Body><Body>{t('set.privacyLimits')}</Body></Card>
      </>}
      <Card title={t('set.deleteAll')}>
        {sure ? <><Strong>{t('set.deleteAllAsk')}</Strong>{backup.on && <Body>{t('backup.offKeepText')}</Body>}<Row><Button id="delete-all-yes" danger label={t('set.deleteAllYes')} disabled={busy} onPress={() => work(deleteAll)} /><Button id="delete-all-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} /></Row></>
          : <Button id="delete-all" quiet label={t('set.deleteAll')} onPress={() => setSure(true)} />}
      </Card>
      {diagnosticsAvailable && <Button id="open-developer" quiet label={t('simple.advanced')} onPress={() => setDev(!dev)} />}
      {dev && <>
      {diagnosticsAvailable && (
        <Card title={t('set.checks')}>
          <Button id="open-engine" quiet label={t('set.engine')} onPress={() => go({ at: 'engine' })} />
          <Button id="open-proof" quiet label={t('set.proof')} onPress={() => go({ at: 'proof' })} />
        </Card>
      )}
      <SelfTestCard />
      </>}
    </Page>
  );
}

import { diagnosticsAvailable } from '#diagnostics';
import { SelfTestCard } from '#selftest';
import { LANGUAGE_NAMES, SUPPORT, type Skill, type Support, type WrittenLanguage } from '@unfoldit/core';
import { Fragment, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Route } from '../App';
import { backup } from '../backup';
import type { Key } from '../i18n';
import { BookOpenIcon, BrandMark, ChevronDown, CloudIcon, GlobeIcon, LockIcon, ShieldIcon, TrashIcon, WrenchIcon } from '../icons';
import { ListenSettings } from '../listen';
import { LANGUAGES, deleteAll, session, useApp, useSession, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { Body, Button, Choices, Divider, Notice, Row, SectionHeader, SettingsRow, Status, Strong } from '../ui';
import { AgentSettings } from './agent';
import { AutomationSettings } from './automation';
import { BackgroundCard } from './freshness';
import { LostCard } from './lost';
import { CodeSetup } from './unlock';

const SKILLS = Object.keys(SUPPORT) as Skill[];
const LANGUAGE_ORDER = Object.keys(LANGUAGE_NAMES) as WrittenLanguage[];
const SAY: Record<Support, { sign: string; words: Key }> = {
  yes: { sign: '✓', words: 'lang.yes' },
  partly: { sign: '◐', words: 'lang.partly' },
  no: { sign: '–', words: 'lang.no' },
  draft: { sign: '–', words: 'lang.no' },
};

export function Settings({ go, onGuide }: { go: (r: Route) => void; onGuide?: () => void }) {
  const { t, language, setLanguage } = useApp();
  const hi = language === 'hi';
  const { lockOn, status, graceSeconds } = useSession();
  const { busy, message, say, work } = useWork();
  const [setup, setSetup] = useState<'lock' | 'new-code' | null>(null);
  const [sure, setSure] = useState(false);
  const [lost, setLost] = useState(false);
  const [table, setTable] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);

  if (setup) return <CodeSetup mode={setup} done={() => setSetup(null)} leave={() => setSetup(null)} />;
  const cannot: Key | null = !status.lockSupported ? 'offer.old' : !status.screenLock ? 'offer.noScreenLock' : null;

  return (
    <ScrollView style={s.fill} contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
      {/* Flagship Deep Forest Security Overview Banner */}
      <View style={s.header}>
        <Text style={s.eyebrow}>{hi ? 'प्राथमिकताएँ' : 'PREFERENCES'}</Text>
        <Text style={s.title}>{t('set.title')}</Text>
        <View style={s.statusBanner}>
          <View style={s.mascotBox}><BrandMark size={44} /></View>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={s.bannerTitle}>UnfoldIt Vault</Text>
            <View style={s.badgeRow}>
              <View style={[s.miniBadge, lockOn ? s.badgeGood : s.badgeWarn]}>
                <LockIcon size={11} color={lockOn ? '#FFFFFF' : colour.butterInk} />
                <Text style={[s.miniBadgeText, lockOn ? { color: '#FFFFFF' } : { color: colour.butterInk }]}>
                  {lockOn ? (hi ? 'लॉक चालू' : 'Locked') : (hi ? 'लॉक बंद' : 'Unlocked')}
                </Text>
              </View>
              <View style={[s.miniBadge, backup.on ? s.badgeGood : s.badgeMuted]}>
                <CloudIcon size={11} color="#FFFFFF" />
                <Text style={[s.miniBadgeText, { color: '#FFFFFF' }]}>
                  {backup.on ? (hi ? 'बैकअप चालू' : 'Backed up') : (hi ? 'लोकल' : 'Local only')}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={s.body}>
        {message && <Notice>{t(message)}</Notice>}
        <SelfTestCard />

        {onGuide && (
          <>
            <SectionHeader title={hi ? 'सहायता' : 'Walkthrough'} />
            <View style={s.groupCard}>
              <SettingsRow
                icon={<BookOpenIcon size={17} color={colour.teal} />}
                iconBg={colour.good}
                title={hi ? 'ऐप गाइड फिर से देखें' : 'Guided app tour'}
                subtitle={hi ? 'हर सुविधा का सरल और तेज़ परिचय' : 'Quick visual guide for first-time visitors'}
                id="settings-guide"
                onPress={onGuide}
              />
            </View>
          </>
        )}

        <SectionHeader title={t('set.language')} />
        <View style={s.groupCard}>
          <View style={s.innerPad}>
            <Choices
              id="language" role="tab" chosen={language} onChoose={setLanguage}
              items={LANGUAGES.map((l) => ({ key: l.language, label: LANGUAGE_NAMES[l.language] }))}
            />
            {LANGUAGES.some((l) => l.draft && l.language === language) && (
              <>
                <Status id="language-draft" sign="◐" words={t('lang.draft')} />
                <Body>{t('lang.draftText')}</Body>
              </>
            )}
          </View>
          <Divider />
          <SettingsRow
            icon={<GlobeIcon size={17} color={colour.sky} />}
            iconBg={colour.skyBg}
            title={t('lang.works')}
            subtitle={t('set.languageText')}
            right={<ChevronDown size={15} color={colour.muted} />}
            id="language-table"
            onPress={() => setTable(!table)}
          />
          {table && (
            <View style={s.expand}>
              {SKILLS.map((k) => (
                <Fragment key={k}>
                  <Strong>{t(`lang.do.${k}`)}</Strong>
                  <Body id={`works-${k}`}>
                    {LANGUAGE_ORDER.map((l) => `${LANGUAGE_NAMES[l]}: ${SAY[SUPPORT[k][l]].sign} ${t(SAY[SUPPORT[k][l]].words)}`).join('\n')}
                  </Body>
                </Fragment>
              ))}
            </View>
          )}
        </View>

        <SectionHeader title={hi ? 'अपडेट और आवाज़' : 'Updates & Voice'} />
        <AutomationSettings />
        <BackgroundCard />
        <AgentSettings />
        <ListenSettings />

        <SectionHeader title={hi ? 'सुरक्षा और बैकअप' : 'Security & Backup'} />
        <View style={s.groupCard}>
          <SettingsRow
            icon={<LockIcon size={17} color={lockOn ? colour.teal : colour.muted} />}
            iconBg={lockOn ? colour.good : colour.slateBg}
            title={t('set.lock')}
            subtitle={t(lockOn ? 'set.lockOn' : 'set.lockOff')}
          />
          <Text testID="lock-state" style={s.srOnly}>{t(lockOn ? 'set.lockOn' : 'set.lockOff')}</Text>
          <View style={s.innerPadTight}>
            {!lockOn && (cannot ? <Notice>{t(cannot)}</Notice> : <Button id="lock-on" label={t('set.turnOn')} onPress={() => setSetup('lock')} />)}
            {lockOn && (
              <>
                <Button id="lock-now" label={t('set.lockNow')} onPress={() => session.lock()} />
                <Strong>{t('set.grace')}</Strong>
                <Choices
                  id="grace" role="tab" chosen={graceSeconds ? 'minute' : 'now'}
                  onChoose={(k) => work(() => session.setGrace(k === 'minute' ? 60 : 0))}
                  items={[{ key: 'now', label: t('set.graceNow') }, { key: 'minute', label: t('set.graceMinute') }]}
                />
                <Button id="new-code" quiet label={t('set.newCode')} onPress={() => setSetup('new-code')} />
                <Button id="lost-code" quiet label={t('set.lostCode')} onPress={() => setLost(!lost)} />
                {lost && <Body id="lost-code-text">{t('set.lostCodeText')}</Body>}
                <Body>{t('code.notBackup')}</Body>
                <Button id="lock-off" quiet label={t('set.turnOff')} disabled={busy} onPress={() => work(async () => { const r = await session.turnLockOff(); if (!r.ok) say(r.failure === 'cancelled' ? 'lock.cancelled' : r.failure === 'key-destroyed' ? 'lock.lostKey' : 'common.failed'); })} />
              </>
            )}
          </View>
        </View>

        <LostCard id="lost-phone">
          <Button id="open-backup" label={t('backup.open')} onPress={() => go({ at: 'backup' })} />
        </LostCard>

        <SectionHeader title={t('set.privacy')} />
        <View style={s.groupCard}>
          <SettingsRow
            icon={<ShieldIcon size={17} color={colour.teal} />}
            iconBg={colour.good}
            title={t('set.privacy')}
            subtitle={t('set.privacyText')}
            right={<ChevronDown size={15} color={colour.muted} />}
            onPress={() => setPrivacyOpen((x) => !x)}
          />
          {privacyOpen && (
            <View style={s.expand}>
              <Strong>{t('updates.check')}</Strong>
              <Body id="settings-sends">{t('set.sends')}</Body>
              <Body>{t('set.privacyLimits')}</Body>
            </View>
          )}
        </View>

        {diagnosticsAvailable && (
          <>
            <SectionHeader title={t('set.checks')} />
            <View style={s.groupCard}>
              <SettingsRow
                id="open-engine"
                icon={<WrenchIcon size={17} color={colour.slate} />}
                iconBg={colour.slateBg}
                title={t('set.engine')}
                subtitle={hi ? 'स्थानीय इंजन जाँचें' : 'Verify local extraction engine'}
                onPress={() => go({ at: 'engine' })}
              />
              <Divider />
              <SettingsRow
                id="open-proof"
                icon={<ShieldIcon size={17} color={colour.indigo} />}
                iconBg={colour.indigoBg}
                title={t('set.proof')}
                subtitle={hi ? 'प्रूफ़ स्क्रीन खोलें' : 'Open verification proof view'}
                onPress={() => go({ at: 'proof' })}
              />
            </View>
          </>
        )}

        <SectionHeader title={hi ? 'सावधानी' : 'Danger Zone'} />
        <View style={s.groupCard}>
          {sure ? (
            <View style={s.innerPad}>
              <Strong>{t('set.deleteAllAsk')}</Strong>
              {backup.on && <Body>{t('backup.offKeepText')}</Body>}
              <Row>
                <Button id="delete-all-yes" danger label={t('set.deleteAllYes')} disabled={busy} onPress={() => work(deleteAll)} />
                <Button id="delete-all-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} />
              </Row>
            </View>
          ) : (
            <SettingsRow
              id="delete-all"
              danger
              icon={<TrashIcon size={17} color={colour.error} />}
              iconBg={colour.errorCard}
              title={t('set.deleteAll')}
              subtitle={hi ? 'सारे केस और सेटिंग हमेशा के लिए हटाएँ' : 'Permanently clear cases and settings'}
              onPress={() => setSure(true)}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colour.page },
  scroll: { paddingBottom: 46 },
  header: { backgroundColor: colour.forest, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 22, gap: 14, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, ...shadow.deck },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: '#9FC6B6' },
  title: { fontSize: 32, lineHeight: 38, fontWeight: '800', letterSpacing: -0.7, color: '#FFFFFF', marginTop: -8 },
  statusBanner: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', borderRadius: 20, padding: 14 },
  mascotBox: { width: 50, height: 50, borderRadius: 16, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  bannerTitle: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  miniBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 3.5, borderRadius: radius.pill },
  badgeGood: { backgroundColor: colour.teal },
  badgeWarn: { backgroundColor: colour.butter },
  badgeMuted: { backgroundColor: 'rgba(255,255,255,0.18)' },
  miniBadgeText: { fontSize: 11, fontWeight: '800' },

  body: { paddingHorizontal: 18, paddingTop: 18, gap: 14 },
  groupCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, overflow: 'hidden', ...shadow.card },
  innerPad: { padding: 14, gap: 10 },
  innerPadTight: { paddingHorizontal: 14, paddingBottom: 14, gap: 10 },
  expand: { paddingHorizontal: 14, paddingBottom: 14, paddingTop: 12, gap: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colour.line, backgroundColor: colour.subtle },
  srOnly: { width: 0, height: 0, opacity: 0 },
});

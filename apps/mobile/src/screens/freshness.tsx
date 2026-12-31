/** The four freshness timestamps as a scannable 2x2 grid, plus compact background check controls. */
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Freshness, Row as Times } from '../freshness';
import type { Key } from '../i18n';
import { BellIcon, ChevronDown, ClockIcon, ShieldIcon } from '../icons';
import { localDay, useApp, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { Body, Button, Card, Divider, Row, SettingsRow, Status } from '../ui';
import { setBackground } from '../updates';
import { isAsleep } from '../background';
import native, { type NoticeState } from '../../modules/vault/src';

const useMoment = () => {
  const { t, date } = useApp();
  return (iso: string | null) => {
    if (!iso) return t('fresh.never');
    const d = new Date(iso);
    return `${date(localDay(iso))}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
};

export function FreshnessCard({ f }: { f: Freshness }) {
  const { t, language } = useApp(), moment = useMoment();
  const hi = language === 'hi';
  const tile = (id: string, title: string, r: Times | null, more: Key | null = null, emptyLabel?: string) => {
    const active = !!r?.at;
    return (
      <View style={s.tile}>
        <View style={s.tileHead}>
          <View style={[s.tileDot, { backgroundColor: r?.failed ? colour.attentionAccent : active ? colour.accentBright : colour.muted }]} />
          <Text numberOfLines={1} style={s.tileLabel}>{title}</Text>
        </View>
        <Text testID={`fresh-${id}`} numberOfLines={2} style={[s.tileVal, !active && s.tileMuted]}>
          {r ? moment(r.at) : (emptyLabel ?? t('fresh.never'))}
        </Text>
        {r?.failed && (
          <View style={s.tileFail}>
            <Text testID={`fresh-${id}-failed`} numberOfLines={2} style={s.tileFailText}>
              {t('fresh.failed', { date: moment(r.failed) })}
            </Text>
          </View>
        )}
        {more && <Status id={`fresh-${id}-waits`} sign="○" words={t(more)} />}
      </View>
    );
  };
  return (
    <View testID="freshness" style={s.grid}>
      <View style={s.gridRow}>
        {tile('source', hi ? 'स्रोत जाँच' : 'Source checked', f.sourceChecked)}
        {tile('downloaded', hi ? 'सूची सिंक' : 'List synced', f.downloaded)}
      </View>
      <View style={s.gridRow}>
        {tile('evaluated', hi ? 'केस मिलान' : 'Cases compared', f.evaluated, f.evaluated.waits ? `fresh.waits.${f.evaluated.waits}` : null)}
        {tile('backup', hi ? 'पिछला बैकअप' : 'Last backup', f.backup, null, t('fresh.noBackup'))}
      </View>
    </View>
  );
}

/** What is really going on, in one sentence. It never promises more than the phone was seen to do. */
export function useBackgroundState(): Key {
  const c = native.checks(), look = native.lastLook();
  return !c.on ? 'back.off' : look && isAsleep(look.at, new Date()) ? 'back.asleep' : 'back.on';
}

/** `offer`: only as long as the user has not decided. It is shown after the first "Watch this source". */
export function BackgroundCard({ offer }: { offer?: boolean }) {
  const { t, language } = useApp(), moment = useMoment(), { busy, work } = useWork(), [, again] = useState(0);
  const hi = language === 'hi';
  const [notice, setNotice] = useState<NoticeState>(() => native.noticeState());
  const [tips, setTips] = useState(false);
  useEffect(() => { const timer = setInterval(() => setNotice(native.noticeState()), 2000); return () => clearInterval(timer); }, []);
  const c = native.checks(), look = native.lastLook();
  const set = (on: boolean, unmeteredOnly = c.unmeteredOnly) => { setBackground(on, unmeteredOnly, t('back.notice')); again((n) => n + 1); };
  if (offer && c.decided) return null;
  if (offer) return (
    <Card id="background-offer" tone="attention" title={t('back.title')}>
      <Body>{t('back.text')}</Body>{c.push && <Body>{t('back.push')}</Body>}<Body>{t('back.noticeText')}</Body>
      <Row>
        <Button id="background-yes" label={t('back.yes')} disabled={busy} onPress={() => work(async () => { set(true); if (native.noticeState() === 'not-asked') setNotice(await native.askNotice()); })} />
        <Button id="background-no" quiet label={t('back.no')} disabled={busy} onPress={() => set(false)} />
      </Row>
    </Card>
  );
  return (
    <View testID="background" style={s.groupCard}>
      <SettingsRow
        icon={<ClockIcon size={17} color={c.on ? colour.action : colour.muted} />}
        iconBg={c.on ? colour.good : colour.slateBg}
        title={t('back.title')}
        subtitle={t(c.on ? 'back.isOn' : 'back.isOff')}
        right={
          <Pressable
            testID="background-switch" accessibilityRole="button" disabled={busy}
            onPress={() => set(!c.on)}
            style={[s.miniBtn, c.on ? s.miniBtnOff : s.miniBtnOn]}
          >
            <Text style={[s.miniBtnText, c.on ? s.miniBtnTextOff : s.miniBtnTextOn]}>
              {t(c.on ? 'back.turnOff' : 'back.turnOn')}
            </Text>
          </Pressable>
        }
      />
      <Text testID="background-state" style={s.srOnly}>{t(c.on ? 'back.isOn' : 'back.isOff')}</Text>
      {c.on && (
        <>
          <Divider />
          <SettingsRow
            title={t('back.wifi')}
            subtitle={look ? `${moment(look.at)} · ${t(`back.look.${look.result}`)}` : t('fresh.never')}
            right={
              <Pressable testID="background-wifi" accessibilityRole="button" onPress={() => set(true, !c.unmeteredOnly)} style={[s.toggle, c.unmeteredOnly && s.toggleOn]}>
                <View style={[s.thumb, c.unmeteredOnly && s.thumbOn]} />
              </Pressable>
            }
          />
          <Text testID="background-look" style={s.srOnly}>{look ? `${moment(look.at)} · ${t(`back.look.${look.result}`)}` : t('fresh.never')}</Text>
        </>
      )}
      <Divider />
      <SettingsRow
        icon={<BellIcon size={17} color={notice === 'allowed' ? colour.indigo : colour.muted} />}
        iconBg={notice === 'allowed' ? colour.indigoBg : colour.slateBg}
        title={t('back.notices')}
        subtitle={t(`back.notice.${notice}`)}
        right={
          notice === 'not-asked' ? (
            <Pressable testID="notice-ask" accessibilityRole="button" disabled={busy} onPress={() => work(async () => setNotice(await native.askNotice()))} style={[s.miniBtn, s.miniBtnOff]}>
              <Text style={[s.miniBtnText, s.miniBtnTextOff]}>{hi ? 'अनुमति दें' : 'Allow'}</Text>
            </Pressable>
          ) : undefined
        }
      />
      <Text testID="notice-state" style={s.srOnly}>{t(`back.notice.${notice}`)}</Text>
      <Divider />
      <SettingsRow
        icon={<ShieldIcon size={17} color={colour.slate} />}
        iconBg={colour.slateBg}
        title={hi ? 'ऐप सेटिंग और ऑटोस्टार्ट' : 'App settings & autostart'}
        subtitle={t('back.noticeText')}
        right={<ChevronDown size={15} color={colour.muted} />}
        onPress={() => setTips((x) => !x)}
      />
      {tips && (
        <View style={s.expand}>
          <Body>{t('back.text')}</Body>
          {c.push && <Body>{t('back.push')}</Body>}
          <Body>{t('back.autostart')}</Body>
          <Button id="app-settings" quiet label={t('back.settings')} onPress={() => { native.openAppSettings(); }} />
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  grid: { gap: 10 },
  gridRow: { flexDirection: 'row', gap: 10 },
  tile: { flex: 1, backgroundColor: colour.card, borderRadius: radius.md, borderWidth: 1, borderColor: colour.line, padding: 14, gap: 6, ...shadow.card },
  tileHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tileDot: { width: 7, height: 7, borderRadius: 3.5 },
  tileLabel: { fontSize: 11.5, fontWeight: '700', color: colour.muted, letterSpacing: 0.3, flexShrink: 1 },
  tileVal: { fontSize: 14, lineHeight: 19, fontWeight: '700', color: colour.text },
  tileMuted: { color: colour.soft, fontWeight: '600' },
  tileFail: { backgroundColor: colour.attention, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, marginTop: 2 },
  tileFailText: { fontSize: 11.5, lineHeight: 15, fontWeight: '600', color: colour.attentionText },
  groupCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, overflow: 'hidden', ...shadow.card },
  miniBtn: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: radius.pill, minHeight: 34, justifyContent: 'center' },
  miniBtnOn: { backgroundColor: colour.action },
  miniBtnOff: { backgroundColor: colour.subtle, borderWidth: 1, borderColor: colour.line },
  miniBtnText: { fontSize: 12.5, fontWeight: '700' },
  miniBtnTextOn: { color: '#FFFFFF' },
  miniBtnTextOff: { color: colour.text },
  toggle: { width: 46, height: 28, borderRadius: 14, backgroundColor: colour.track, padding: 3, justifyContent: 'center' },
  toggleOn: { backgroundColor: colour.action },
  thumb: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF' },
  thumbOn: { alignSelf: 'flex-end' },
  expand: { paddingHorizontal: 14, paddingBottom: 14, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colour.line, paddingTop: 12, backgroundColor: colour.subtle },
  srOnly: { width: 0, height: 0, opacity: 0 },
});

/** What would be lost with this phone, as it is right now. */
import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { backup } from '../backup';
import { openOf } from '../backup-core';
import { CloudIcon } from '../icons';
import { session, useApp } from '../session';
import { colour, radius, shadow } from '../theme';
import { Body, SettingsRow } from '../ui';
import { useMoment } from './backup';

export function LostCard({ id, children }: { id?: string; children?: ReactNode }) {
  const { t } = useApp(), moment = useMoment();
  const [last, setLast] = useState<string | null>(null), [asks, setAsks] = useState(false);
  useEffect(() => {
    if (backup.on) {
      session.run(async (v) => {
        const s = await v.settings(), why = s['backup-problem'];
        setAsks(openOf(s).choices.length > 0);
        return why === 'revoked' || why === 'gone' ? null : v.lastBackup();
      }).then((b) => setLast(b?.made ?? null), () => undefined);
    }
  }, []);
  const safe = !!last && !asks;
  return (
    <View testID={id} style={[s.card, safe ? s.cardSafe : s.cardWarn]}>
      <SettingsRow
        icon={<CloudIcon size={17} color={safe ? colour.action : colour.attentionAccent} />}
        iconBg={safe ? colour.good : '#FDE8C8'}
        title={last ? t('backup.on') : t('lost.title')}
        subtitle={last ? t('lost.backup', { date: moment(last) }) : t('lost.text')}
      />
      {last && asks && <View style={s.pad}><Body>{t('backup.choices')}</Body></View>}
      {children && <View style={s.pad}>{children}</View>}
    </View>
  );
}

const s = StyleSheet.create({
  card: { borderRadius: radius.lg, borderWidth: 1, overflow: 'hidden', ...shadow.card },
  cardSafe: { backgroundColor: colour.card, borderColor: colour.line },
  cardWarn: { backgroundColor: colour.attention, borderColor: colour.attentionBorder },
  pad: { paddingHorizontal: 14, paddingBottom: 14, gap: 8 },
});

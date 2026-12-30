/** The public label of one source, to show or to share. It is about the source alone, and says nothing about the person or a paper. */
import { useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { localDay, useApp, useWork } from '../session';
import { publicLabel, statusHost, type PublicLabel } from '../status-core';
import { Body, Button, Notice, Status, Strong } from '../ui';
import { textHash, updates } from '../updates';

/** Metro writes the value in when the app is built. */
const HOST = statusHost(process.env.EXPO_PUBLIC_STATUS_HOST);

/** Always dark on white with a wide white border, because cameras need both. */
function Code({ code, words }: { code: boolean[][]; words: string }) {
  const side = Math.max(4, Math.floor(232 / code.length));
  return (
    <View testID="status-code" accessible accessibilityRole="image" accessibilityLabel={words} style={[s.code, { padding: side * 4 }]}>
      {code.map((row, y) => <View key={y} style={s.row}>{row.map((dark, x) => <View key={x} style={{ width: side, height: side, backgroundColor: dark ? '#000000' : '#FFFFFF' }} />)}</View>)}
    </View>
  );
}

export function StatusLabel({ source, title }: { source: string; title: string }) {
  const { t, date } = useApp(), { busy, message, work } = useWork(), [label, setLabel] = useState<PublicLabel | null>(null);
  if (!HOST) return null;
  if (!label) return <>{message && <Notice>{t(message)}</Notice>}<Button id={`label-${source}`} quiet label={t('status.show')} hint={title} disabled={busy} onPress={() => work(async () => setLabel(await publicLabel({ host: HOST, now: new Date().toISOString(), listing: await updates.listing(), told: await updates.told(), source, hash: textHash })))} /></>;
  const { status, url, code } = label, good = status.standing === 'no-change-known' && status.check === 'checked';
  return (
    <>
      <Strong>{t('status.title')}</Strong>
      <Body>{t('status.text')}</Body>
      <Status id={`standing-${source}`} sign={good ? '✓' : '!'} words={t(`status.standing.${status.standing}`)} />
      <Body>{t('status.version', { version: status.version || t('status.firstVersion') })}</Body>
      {status.changedOn && <Body>{t('status.changedOn', { date: date(status.changedOn), groups: status.affected.map((a) => (a === 'all' ? t('status.all') : a.replaceAll('-', ' '))).join(', ') })}</Body>}
      {!status.complete && <Body>{t('status.incomplete')}</Body>}
      {status.check === 'stale' ? <Notice>{t('status.stale')}</Notice> : <Body>{t('status.until', { date: date(localDay(status.validUntil)) })}</Body>}
      <Code code={code} words={t('status.code')} />
      <Strong id={`address-${source}`}>{url}</Strong>
      <Body>{t('status.byUs')}</Body>
      {message && <Notice>{t(message)}</Notice>}
      {/* Android's own window. The person picks the app and the receiver, and only the address is handed over. */}
      <Button id={`share-${source}`} label={t('status.share')} disabled={busy} onPress={() => work(async () => { await Share.share({ message: url }); })} />
      <Button id={`hide-${source}`} quiet label={t('status.hide')} onPress={() => setLabel(null)} />
    </>
  );
}

const s = StyleSheet.create({ code: { backgroundColor: '#FFFFFF', alignSelf: 'flex-start' }, row: { flexDirection: 'row' } });

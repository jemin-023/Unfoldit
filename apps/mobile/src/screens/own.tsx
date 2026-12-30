/** Sources that the user added to a case. Always called the user's own, never official. */
import type { DraftRow, LinkChoice, Offer } from '@unfoldit/core';
import type { OpenCase, SuppliedSource } from '@unfoldit/store';
import { useState } from 'react';
import { View } from 'react-native';
import { useApp } from '../session';
import { Body, Button, Card, Quote, Row, Status, Strong } from '../ui';

export function OwnOffer({ offer, c }: { offer: Offer; c: OpenCase }) {
  const { t } = useApp(), own = offer.own!, source = c.supplied.find((s) => offer.claimId.startsWith(`mine-${s.id}/`)), file = source?.versions.some((v) => v.fileId);
  return <View testID="own-offer"><Strong>{t(`unit.${offer.unit}`, { value: offer.value })}</Strong><Quote>{own.sentence}</Quote><Body>{t('own.where', { title: own.title, number: own.paragraph })}</Body><Status sign="◇" words={t(file ? 'own.label' : 'own.pasted')} /></View>;
}
export function OtherOffers({ row, index, busy, decide, show }: { row: DraftRow; index: number; busy: boolean; decide: (useId: string, choice: LinkChoice) => void; show: (o: Offer) => React.ReactNode }) {
  const { t } = useApp();
  return <>{row.more?.map((o, k) => <View key={o.claimId} style={{ gap: 8 }}><Strong>{t('own.other')}</Strong>{show(o)}<Button id={`row-${index}-other-${k}`} quiet label={t('own.this')} disabled={busy} onPress={() => decide(row.useId, { choice: 'confirm', claimId: o.claimId, evidenceVersionId: o.evidenceVersionId })} /></View>)}</>;
}
export function OwnSources({ c, busy, add, remove }: { c: OpenCase; busy: boolean; add: (s?: SuppliedSource) => void; remove: (s: SuppliedSource) => void }) {
  const { t, date } = useApp(), [sure, setSure] = useState<string | null>(null);
  return (
    <Card id="own-sources" title={t('own.title')}>
      <Body>{t('own.text')}</Body>
      {c.supplied.map((s, i) => { const last = s.versions.at(-1)!; return (
        <View key={s.id} style={{ gap: 8 }}>
          <Strong id={`own-${i}`}>{s.title}</Strong>
          <Status sign={s.removed ? '✕' : '◇'} words={s.removed ? t('own.removed') : t('own.version', { number: last.number, date: date(last.addedOn) })} />
          {!s.removed && <Body>{t('own.notOfficial')}</Body>}
          {!s.removed && (sure === s.id
            ? <><Strong>{t('own.removeAsk', { title: s.title })}</Strong><Row><Button id={`own-${i}-yes`} danger label={t('own.removeYes')} disabled={busy} onPress={() => { setSure(null); remove(s); }} /><Button id={`own-${i}-no`} quiet label={t('common.cancel')} onPress={() => setSure(null)} /></Row></>
            : <Row><Button id={`own-${i}-newer`} quiet label={t('own.newer')} disabled={busy} onPress={() => add(s)} /><Button id={`own-${i}-remove`} quiet label={t('own.remove')} disabled={busy} onPress={() => setSure(s.id)} /></Row>)}
        </View>
      ); })}
      <Button id="own-add" quiet label={t('own.add')} disabled={busy} onPress={() => add()} />
    </Card>
  );
}

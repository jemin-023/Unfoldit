/** One notice: its picture with a line highlighted, the exact words, the plain meaning, and every line. */
import { noteLanguage } from '../i18n/languages';
import { useEffect, useState } from 'react';
import { Image, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import native from '../../modules/vault/src';
import type { PageRecord } from '../case/example';
import { pageLines } from '@unfoldit/core';
import { Listen } from '../listen';
import { RECORDINGS, SCRIPT, asked } from '../listen-lines';
import { useApp } from '../session';
import { colour } from '../theme';
import { Body, Button, Card, Choices, Notice, Quote, Status, Strong, Tap } from '../ui';

export const LEVEL_SIGN = { found: '○', explained: '◐', decided: '●' } as const;

export function PagePicture({ page, lines, wide = false }: { page: PageRecord; lines: readonly number[]; wide?: boolean }) {
  const { t, date } = useApp(), { width } = useWindowDimensions();
  const [picture, setPicture] = useState<{ data: string; width: number; height: number } | null>(null), [failed, setFailed] = useState(false);
  useEffect(() => {
    let here = true;
    setPicture(null); setFailed(false);
    native.renderPage(page.asset, page.page, 1240, page.covers).then((p) => { if (here) setPicture(p); }, () => { if (here) setFailed(true); });
    return () => { here = false; };
  }, [page.asset, page.covered]);
  if (failed) return <Notice>{t('page.failed')}</Notice>;
  if (!picture) return <Body>{t('common.working')}</Body>;
  const w = (width - 40) * (wide ? 2.2 : 1), h = (w * picture.height) / picture.width, boxes = page.lines.filter((l) => lines.includes(l.line)).flatMap((l) => l.boxes);
  return (
    <ScrollView horizontal testID="page-scroll">
      <View style={{ width: w, height: h }}>
        <Image testID="page-picture" accessible accessibilityRole="image" accessibilityLabel={t(page.covered ? 'page.imageCovered' : 'page.image', { date: date(page.issued) })} source={{ uri: picture.data }} style={[s.picture, { width: w, height: h }]} />
        {boxes.map(([x, y, bw, bh], i) => <View key={i} testID="page-highlight" pointerEvents="none" style={[s.highlight, { left: x * w - 3, top: y * h - 2, width: bw * w + 6, height: bh * h + 4 }]} />)}
      </View>
    </ScrollView>
  );
}

export function PageCards({ page, selected, select }: { page: PageRecord; selected: number[]; select: (lines: number[]) => void }) {
  const { t, language } = useApp(), [wide, setWide] = useState(false), [heard, setHeard] = useState<string | null>(null);
  const at = page.lines.filter((l) => selected.includes(l.line)), meaning = page.meanings.find((m) => selected.some((n) => m.lines.includes(n))), unread = at.some((l) => l.text === null);
  return (
    <>
      {page.covered && <Notice id="made-up-cover">{t('add.madeUp')}</Notice>}
      {/* While a line is heard, the picture shows that line. A made-up page has no recording and no bar. */}
      {page.asset !== '' && <Listen key={page.digest} id="listen" about="public" what={`page/${page.id}/${page.digest}`} lines={(l) => pageLines(asked(page), l, SCRIPT, RECORDINGS)} onHeard={setHeard} />}
      <PagePicture page={page} lines={SCRIPT.find((e) => e.id === heard)?.lines ?? selected} wide={wide} />
      <Choices id="zoom" chosen={wide ? 'bigger' : 'smaller'} onChoose={(k) => setWide(k === 'bigger')} items={[{ key: 'smaller', label: t('page.smaller') }, { key: 'bigger', label: t('page.bigger') }]} />
      {at.length > 0 && (
        <Card id="selected-line" tone={unread ? 'attention' : 'good'} eyebrow={t('page.selected', { number: at.map((l) => l.line).join(', ') })}>
          <Strong>{t('page.quote')}</Strong>
          <Quote id="page-quote">{at.map((l) => l.text ?? t('page.unread')).join(' ')}</Quote>
          <Strong>{t('page.meaning')}</Strong>
          <Body id="page-meaning">{unread ? t('page.unread') : meaning ? meaning[noteLanguage(language)] : t('page.noMeaning')}</Body>
          <Status sign={LEVEL_SIGN[meaning && !unread ? 'explained' : 'found']} words={t(meaning && !unread ? 'level.explained' : 'level.found')} />
          <Body>{t('page.original')}</Body>
        </Card>
      )}
      <Strong>{t('page.lines')}</Strong>
      {page.lines.map((l) => {
        const m = page.meanings.find((x) => x.lines.includes(l.line)), words = l.text ?? t('page.unread');
        return (
          <Tap key={l.line} id={`line-${l.line}`} tone={selected.includes(l.line) ? 'good' : l.text === null ? 'attention' : 'card'} label={`${t('page.line', { number: l.line })}. ${words}`} onPress={() => select([l.line])}>
            <Strong>{t('page.line', { number: l.line })}</Strong>
            {l.text === null ? <Status sign="▨" words={words} /> : <Quote>{words}</Quote>}
            <Body>{l.text === null ? '' : m ? m[noteLanguage(language)] : t('page.noMeaning')}</Body>
          </Tap>
        );
      })}
    </>
  );
}
export const BackButton = ({ back, label }: { back: () => void; label?: string }) => { const { t } = useApp(); return <Button id="back" quiet label={`‹  ${label ?? t('common.back')}`} onPress={back} />; };

const s = StyleSheet.create({
  picture: { borderWidth: 1, borderColor: colour.line, backgroundColor: colour.card },
  highlight: { position: 'absolute', borderWidth: 2.5, borderColor: colour.attentionText, backgroundColor: '#FFC24A55', borderRadius: 3 },
});

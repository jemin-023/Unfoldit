/** The dates of a paper and its plan in one order, drawn as a line or as a table with the same rows and the same words. */
import { dateLine, type CivilDate, type DocumentView, type LineRef, type PlanStep } from '@unfoldit/core';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sayRows } from '../case/dates';
import { useApp } from '../session';
import { colour } from '../theme';
import { Body, Card, Choices, Status } from '../ui';
import { today, useStepWords } from './plan';

export function DatesCard({ view, steps, facts, open }: { view: Pick<DocumentView, 'claims' | 'findings'> | null; steps: readonly PlanStep[]; facts: Readonly<Record<string, CivilDate>>; open?: ((line: LineRef) => void) | undefined }) {
  const { t, date } = useApp(), step = useStepWords(), [how, setHow] = useState<'line' | 'table'>('line');
  const { rows, unread } = dateLine({ claims: view?.claims ?? [], findings: view?.findings ?? [], steps, facts, today: today() }), said = sayRows(rows, { t, date, step });
  // Today alone is no line.
  if (rows.length < 2) return unread.length ? <Card id="dates" title={t('dates.title')}><Status id="dates-unread" sign="▨" words={t('dates.unread', { count: unread.length })} /></Card> : null;
  return (
    <Card id="dates" title={t('dates.title')}>
      <Choices id="dates-as" chosen={how} onChoose={setHow} items={[{ key: 'line', label: t('dates.line') }, { key: 'table', label: t('dates.table') }]} />
      {how === 'table' && <View accessible={false} style={[s.row, s.head]}>{(['when', 'what', 'how'] as const).map((k) => <Text key={k} style={[s.cell, s.strong]}>{t(`dates.${k}`)}</Text>)}</View>}
      {rows.map((r, i) => {
        const x = said[i]!, line = r.line, now = r.kind === 'today';
        return (
          <Pressable key={i} testID={`date-row-${i}`} accessible accessibilityLabel={x.label} {...(line && open ? { accessibilityRole: 'button' as const, accessibilityHint: t('ask.open'), onPress: () => open(line) } : {})}
            style={how === 'table' ? s.row : [s.point, { marginTop: r.space * 12 }, now && s.now]}>
            {how === 'table' ? (
              <><Text style={s.cell}>{x.when}</Text><Text style={s.cell}>{[x.what, x.doubt].filter(Boolean).join(' ')}</Text><Text style={s.cell}>{x.how}</Text></>
            ) : (
              <><Text style={s.sign}>{now ? '●' : r.days < 0 ? '–' : '○'}</Text><View style={s.fill}><Text style={s.strong}>{now ? x.when : `${x.when} · ${x.how}`}</Text><Text style={s.soft}>{x.what}</Text>{x.doubt && <Text style={s.warn}>{`! ${x.doubt}`}</Text>}</View></>
            )}
          </Pressable>
        );
      })}
      {unread.length > 0 && <Status id="dates-unread" sign="▨" words={t('dates.unread', { count: unread.length })} />}
      <Body>{t('dates.counted')}</Body>
    </Card>
  );
}
const s = StyleSheet.create({
  fill: { flex: 1 },
  point: { flexDirection: 'row', gap: 10, minHeight: 48, borderLeftWidth: 3, borderLeftColor: colour.line, paddingLeft: 10, paddingVertical: 4 },
  now: { borderLeftColor: colour.action, backgroundColor: colour.good },
  row: { flexDirection: 'row', gap: 8, minHeight: 48, borderBottomWidth: 1, borderBottomColor: colour.line, paddingVertical: 6 },
  head: { minHeight: 0 },
  cell: { flex: 1, fontSize: 16, lineHeight: 25, color: colour.text },
  sign: { fontSize: 16, lineHeight: 25, fontWeight: '700', color: colour.action },
  strong: { fontSize: 16, lineHeight: 25, fontWeight: '700', color: colour.text },
  soft: { fontSize: 16, lineHeight: 25, color: colour.soft },
  warn: { fontSize: 16, lineHeight: 25, color: colour.attentionText },
});

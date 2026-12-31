import type { CaseRow, Filter } from '@unfoldit/store';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Route } from '../App';
import { SearchIcon } from '../icons';
import { session, useApp, useWork } from '../session';
import { colour } from '../theme';
import { Button, Card, Choices, EmptyState, Field, Notice, Page, SectionHeader } from '../ui';
import { CaseCard } from './home';

export function Cases({ go }: { go: (r: Route) => void }) {
  const { t } = useApp(), { message, work } = useWork();
  const [filter, setFilter] = useState<Filter>('all'), [text, setText] = useState(''), [found, setFound] = useState<CaseRow[] | null>(null), turn = useRef(0);
  useEffect(() => {
    const mine = ++turn.current;
    work(async () => {
      const listed = await session.run((v) => v.listCases(filter));
      const hits = text.trim() ? new Set((await session.run((v) => v.search(text))).map((c) => c.id)) : null;
      if (mine === turn.current) setFound(listed.filter((c) => !hits || hits.has(c.id)));
    });
  }, [filter, text]);
  const narrowed = filter !== 'all' || !!text.trim();
  return (
    <Page
      eyebrow={t('tab.cases')}
      title={t('cases.title')}
      right={found !== null ? <Text style={s.count}>{found.length}</Text> : undefined}
    >
      <Field
        id="search" search label={t('cases.search')}
        value={text} onChangeText={setText}
        onClear={() => setText('')}
        placeholder={t('cases.searchHint')} returnKeyType="search"
      />
      <Choices
        id="filter" scroll chosen={filter} onChoose={setFilter}
        items={(['all', 'attention', 'examples', 'mine'] as const).map((key) => ({ key, label: t(`cases.${key}`) }))}
      />
      {message && <Notice>{t(message)}</Notice>}
      {found && found.length > 0 && <SectionHeader title={t(`cases.${filter}`)} count={found.length} />}
      {found?.map((c) => <CaseCard key={c.id} c={c} go={go} />)}
      {found?.length === 0 && (
        <Card id="none">
          <EmptyState
            icon={<SearchIcon size={24} color={colour.action} stroke={2.1} />}
            title={t(text.trim() ? 'cases.notFound' : 'cases.none')}
            subtitle={!narrowed ? t('cases.noneText') : undefined}
            action={narrowed ? <Button id="clear" quiet label={t('cases.clear')} onPress={() => { setText(''); setFilter('all'); }} /> : undefined}
          />
        </Card>
      )}
    </Page>
  );
}

const s = StyleSheet.create({
  count: { fontSize: 15, fontWeight: '700', color: colour.muted, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999, overflow: 'hidden', marginBottom: 4 },
});

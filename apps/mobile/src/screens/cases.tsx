import type { CaseRow, Filter } from '@unfoldit/store';
import { useEffect, useRef, useState } from 'react';
import type { Route } from '../App';
import { session, useApp, useWork } from '../session';
import { Body, Button, Card, Choices, Field, Notice, Page } from '../ui';
import { CaseCard } from './home';

export function Cases({ go }: { go: (r: Route) => void }) {
  const { t } = useApp(), { message, work } = useWork();
  const [filter, setFilter] = useState<Filter>('all'), [text, setText] = useState(''), [found, setFound] = useState<CaseRow[] | null>(null), turn = useRef(0);
  useEffect(() => {
    const mine = ++turn.current;
    work(async () => {
      const listed = await session.run((v) => v.listCases(filter)), hits = text.trim() ? new Set((await session.run((v) => v.search(text))).map((c) => c.id)) : null;
      if (mine === turn.current) setFound(listed.filter((c) => !hits || hits.has(c.id))); // an older search may come back late
    });
  }, [filter, text]);
  const narrowed = filter !== 'all' || !!text.trim();
  return (
    <Page title={t('cases.title')}>
      <Field id="search" label={t('cases.search')} value={text} onChangeText={setText} placeholder={t('cases.searchHint')} returnKeyType="search" />
      <Choices id="filter" chosen={filter} onChoose={setFilter} items={(['all', 'attention', 'examples', 'mine'] as const).map((key) => ({ key, label: t(`cases.${key}`) }))} />
      {message && <Notice>{t(message)}</Notice>}
      {found?.map((c) => <CaseCard key={c.id} c={c} go={go} />)}
      {found?.length === 0 && <Card id="none" title={t(text.trim() ? 'cases.notFound' : 'cases.none')}>{!narrowed && <Body>{t('cases.noneText')}</Body>}</Card>}
      {narrowed && <Button id="clear" quiet label={t('cases.clear')} onPress={() => { setText(''); setFilter('all'); }} />}
    </Page>
  );
}

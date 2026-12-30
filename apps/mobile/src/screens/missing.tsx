/** A case that came from an index-only backup: what was kept is shown, and exactly the same text brings the rest back. */
import type { OpenCase } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import native from '../../modules/vault/src';
import { session, useApp, useWork } from '../session';
import { Body, Button, Card, Field, Notice, Page, Quote, Row, Status, Strong } from '../ui';
import { BackButton } from './page';

const digest = async (text: string) => (await native.digestText(text)).sha256;
export function MissingText({ c, title, reload, back }: { c: OpenCase; title: string; reload: () => Promise<void>; back: () => void }) {
  const { t } = useApp(), { busy, message, work } = useWork(), [text, setText] = useState(''), [said, setSaid] = useState<'other-text' | 'some-left' | null>(null), [watched, setWatched] = useState(0), [sure, setSure] = useState(false);
  useEffect(() => { work(async () => setWatched((await session.run((v) => v.watches(c.id))).filter((w) => !w.stoppedAt).length)); }, [c.id]);
  const paper = c.form === 'document', kept = [...new Set(c.uses.map((u) => u.statement))];
  return (
    <Page title={title}>
      <BackButton back={back} />
      {message && <Notice>{t(message)}</Notice>}
      <Card id="missing" tone="attention" title={t('missing.title')}><Body>{t(paper ? 'missing.paper' : 'missing.text')}</Body><Body id="missing-watches">{t('missing.watches', { count: watched })}</Body></Card>
      {!paper && (
        <Card>
          <Field id="missing-text" area label={t('missing.label')} value={text} onChangeText={(x) => { setText(x); setSaid(null); }} />
          {said && <Status id="missing-said" sign="!" words={t(said === 'other-text' ? 'missing.other' : 'missing.some')} />}
          <Button id="missing-use" label={t('missing.use')} disabled={busy || !text.trim()} onPress={() => work(async () => {
            // Pasting may add an empty end, which the saved text never had.
            const words = text.replaceAll('\r\n', '\n'), first = await session.run((v) => v.reconnect(c.id, words, digest)), r = first === 'other-text' && words !== words.trim() ? await session.run((v) => v.reconnect(c.id, words.trim(), digest)) : first;
            if (r === 'done') await reload(); else { setSaid(r); if (r === 'some-left') setText(''); }
          })} />
        </Card>
      )}
      {kept.length > 0 && <Card id="missing-kept" title={t('missing.kept')}>{kept.map((x, i) => <Quote key={i} id={`kept-${i}`}>{x}</Quote>)}</Card>}
      {sure ? <Card tone="errorCard"><Strong>{t('case.deleteAsk')}</Strong><Row><Button id="delete-yes" danger label={t('case.deleteYes')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.deleteCase(c.id)); back(); })} /><Button id="delete-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} /></Row></Card>
        : <Button id="delete" quiet label={t('case.delete')} onPress={() => setSure(true)} />}
    </Page>
  );
}

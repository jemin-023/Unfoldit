/** After a draft left for another app: "Did you send it?", what was handed over, and the replies the user adds. */
import { isStale, REPLY_LABELS, stateOf, suggestLabel, type Handoff, type Reply, type ReplyLabel } from '@unfoldit/core';
import type { OpenCase } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import { onReply, onSent } from '../case/plan';
import { localDay, newId, session, useApp, useWork } from '../session';
import { Body, Button, Card, Choices, Field, Notice, Quote, Row, Status, Strong } from '../ui';

export function DidYouSend({ handoff, done }: { handoff: Handoff; done: () => void }) {
  const { t } = useApp(), { busy, message, work } = useWork(), [later, setLater] = useState(false);
  if (later) return null;
  const say = (said: 'sent' | 'not-sent') => work(async () => {
    await session.run(async (v) => { if ((await v.saySent(handoff.caseId, handoff.id, said)) && said === 'sent') await onSent(v, handoff.caseId, handoff.id); });
    done();
  });
  return (
    <Card id="did-you-send" tone="attention" title={t('send.did')}>
      {message && <Notice>{t(message)}</Notice>}
      <Body>{`${t('send.handoff', { reference: handoff.reference })}. ${t('send.didText')}`}</Body>
      <Row>
        <Button id="sent-yes" label={t('send.yes')} disabled={busy} onPress={() => say('sent')} />
        <Button id="sent-no" quiet label={t('send.no')} disabled={busy} onPress={() => say('not-sent')} />
        <Button id="sent-later" quiet label={t('send.later')} onPress={() => setLater(true)} />
      </Row>
    </Card>
  );
}

const OPEN = (label: ReplyLabel) => (label === 'answered' ? 'reply.open.answered' as const : label === 'partial' ? 'reply.open.partial' as const : label === 'rejected' || label === 'returned' ? 'reply.open.again' as const : 'reply.open.same' as const);

/** One draft that was handed over, with what is known about it. Nothing here is the office's word. */
export function HandoffCard({ i, handoff, replies, stale, done }: { i: number; handoff: Handoff; replies: Reply[]; stale: boolean; done: () => void }) {
  const { t, date } = useApp(), { busy, message, work } = useWork();
  const [adding, setAdding] = useState(false), [text, setText] = useState(''), [chosen, setChosen] = useState<ReplyLabel | null>(null);
  const mine = replies.filter((r) => r.about === handoff.id), state = stateOf(handoff, replies), suggested = text.trim() ? suggestLabel(text) : null, label = chosen ?? suggested;
  const save = () => work(async () => {
    const reply: Reply = { id: newId(), caseId: handoff.caseId, about: handoff.id, text: text.trim(), label: label!, addedAt: new Date().toISOString() };
    await session.run(async (v) => {
      // A reply shows that it went, so the user is not asked again.
      if (handoff.userSaid === null && (await v.saySent(handoff.caseId, handoff.id, 'sent'))) await onSent(v, handoff.caseId, handoff.id);
      await v.addReply(reply);
      await onReply(v, reply);
    });
    setAdding(false); setText(''); setChosen(null); done();
  });
  return (
    <Card id={`handoff-${i}`} tone={stale || state === 'handed-off' ? 'attention' : 'card'} title={t('send.handoff', { reference: handoff.reference })}>
      {message && <Notice>{t(message)}</Notice>}
      <Body>{t('send.handedOff', { date: date(localDay(handoff.createdAt)) })}</Body>
      <Status id={`handoff-${i}-state`} sign={state === 'handed-off' ? '?' : state === 'not-sent' ? '○' : '●'} words={t(state === 'replied' ? 'send.replied' : state === 'sent' ? 'send.sent' : state === 'not-sent' ? 'send.notSent' : 'send.didText')} />
      <Body>{t('send.notOffice')}</Body>
      {stale && <Status id={`handoff-${i}-stale`} sign="!" words={t('send.stale')} />}
      {mine.map((r, n) => (
        <Card key={r.id} id={`reply-${i}-${n}`}>
          <Strong>{t(`reply.label.${r.label}`)}</Strong>
          <Quote>{r.text}</Quote>
          <Body>{t('reply.yours')}</Body>
          <Body id={`reply-${i}-${n}-open`}>{t(OPEN(r.label))}</Body>
        </Card>
      ))}
      {state !== 'not-sent' && !adding && <Button id={`handoff-${i}-reply`} quiet label={t('reply.add')} disabled={busy} onPress={() => setAdding(true)} />}
      {adding && (
        <>
          <Field id="reply-text" area label={t('reply.text')} value={text} onChangeText={setText} maxLength={4000} />
          {text.trim() ? <Body id="reply-suggested">{suggested ? t('reply.suggest', { label: t(`reply.label.${suggested}`) }) : t('reply.none')}</Body> : null}
          <Strong>{t('reply.choose')}</Strong>
          <Choices id="reply-label" chosen={label} onChoose={setChosen} items={REPLY_LABELS.map((key) => ({ key, label: t(`reply.label.${key}`) }))} />
          <Button id="reply-save" label={t('reply.save')} disabled={busy || !text.trim() || !label} onPress={save} />
        </>
      )}
    </Card>
  );
}

/** On the case itself: the open question, and a warning when a paper changed after something was handed over. */
export function HandoffWarnings({ c, changed }: { c: OpenCase; changed: () => void }) {
  const { t } = useApp(), { work } = useWork(), [handoffs, setHandoffs] = useState<Handoff[]>([]);
  const load = async () => setHandoffs(await session.run((v) => v.handoffs(c.id)));
  useEffect(() => { work(load); }, [c]);
  const waiting = handoffs.find((h) => h.userSaid === null);
  return (
    <>
      {waiting && <DidYouSend handoff={waiting} done={() => { work(load); changed(); }} />}
      {handoffs.some((h) => isStale(h, c.evaluation.sourceVersions)) && <Card id="case-stale" tone="attention"><Status sign="!" words={t('send.stale')} /></Card>}
    </>
  );
}

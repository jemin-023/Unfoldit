/** The question to the office: draft, exact preview, approval, a simulated send, and what is known about it afterwards. */
import { unresolved, type Attempt, type Ended, type OfficeContent } from '@unfoldit/core';
import type { OfficeState, OpenCase } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { factsOf } from '../case/build';
import { COVERED_ID, page as pageOf } from '../case/example';
import { approvalFor, contactLine, firstDraft, newContent, reserveSend, sampleReceipt, withFile } from '../case/office';
import { newId, session, useApp, useWork } from '../session';
import { Body, Button, Card, Field, Notice, Page, Quote, Row, Status, Strong } from '../ui';
import { assetDigest, updates } from '../updates';
import { BackButton, PagePicture } from './page';

export function Office({ id, back }: { id: string; back: () => void }) {
  const { t } = useApp(), { busy, message, work } = useWork();
  const [c, setCase] = useState<OpenCase | null>(null), [o, setOffice] = useState<OfficeState | null>(null), [text, setText] = useState(''), [to, setTo] = useState('');
  const [trying, setTrying] = useState(false), [clear, setClear] = useState(false), [said, setSaid] = useState<string | null>(null);
  const load = async () => {
    const next = await session.run((v) => v.openCase(id));
    if (!next) return back();
    if (next.form === 'document') throw new Error('office cannot be used on a document case');
    if (!(await session.run((v) => v.office(id))).draft) { const first = await newContent(next, assetDigest); await session.run((v) => v.saveOffice(id, first, 'edited')); }
    const state = await session.run((v) => v.office(id));
    setCase(next); setOffice(state); setText(state.draft!.text); setTo(state.draft!.recipient);
  };
  useEffect(() => { work(load); }, [id]);
  if (!c || !o?.draft) return <Page title={t('office.title')}>{message && <Notice>{t(message)}</Notice>}<BackButton back={back} /></Page>;

  const draft = o.draft, content: OfficeContent = { recipient: draft.recipient, text: draft.text, attachments: draft.attachments, revealed: draft.revealed }, dirty = text !== draft.text || to !== draft.recipient;
  const open = o.attempts.find(unresolved), approval = o.approval, valid = approval && !approval.ended, covered = factsOf(c).covered;
  /** Typing counts as a change at once. It is saved, and an approval ends, before anything else can happen. */
  const keep = (more: Partial<OfficeContent>, reason: Ended, consent = false) => work(async () => { await session.run((v) => v.saveOffice(id, { ...content, recipient: to, text, ...more }, reason, consent)); await load(); });
  const attach = (on: boolean) => work(async () => { const next = await withFile(c, { ...content, recipient: to, text }, on, clear, assetDigest); if (next) { await session.run((v) => v.saveOffice(id, next, 'attachments', true)); setClear(false); } await load(); });
  const send = (outcome: 'arrived' | 'no-answer') => work(async () => {
    setTrying(false); setSaid(null);
    const operation = newId(), r = await session.run((v) => reserveSend(v, updates, id, { id: operation, reference: `SIM-${operation.slice(0, 8).toUpperCase()}` }, assetDigest));
    // The attempt is saved. From here on, stopping the app leaves it "unknown".
    if (r.ok && outcome === 'arrived') await session.run((v) => v.takeReceipt(sampleReceipt(newId(), r.attempt, new Date().toISOString())));
    if (!r.ok) setSaid(t('office.notSent'));
    await load();
  });
  const late = (a: Attempt) => work(async () => { await session.run((v) => v.takeReceipt(sampleReceipt(newId(), a, new Date().toISOString()))); await load(); });

  return (
    <Page title={t('office.title')} eyebrow={t('office.simulated')}>
      <BackButton back={back} />
      {message && <Notice>{t(message)}</Notice>}{said && <Notice id="office-said">{said}</Notice>}
      <Card tone="attention"><Status sign="!" words={t('office.simulated')} /><Body>{t('office.simulatedText')}</Body></Card>
      {approval && (
        <Card id="approval" tone={valid ? 'good' : 'attention'} title={t(valid ? 'office.approved' : approval.ended === 'used' ? 'office.used' : 'office.ended')}>
          {valid ? <Body>{t('office.approvedText')}</Body> : <Strong id="approval-reason">{t(`ended.${approval.ended!}`)}</Strong>}
          {valid && !trying && <Row><Button id="office-send" label={t('office.send')} disabled={busy || dirty} onPress={() => setTrying(true)} /><Button id="office-withdraw" quiet label={t('office.withdraw')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.withdrawApproval(id)); await load(); })} /></Row>}
          {valid && trying && <><Strong>{t('office.tryWhich')}</Strong><Row><Button id="try-arrived" quiet label={t('office.tryArrived')} disabled={busy} onPress={() => send('arrived')} /><Button id="try-no-answer" quiet label={t('office.tryNoAnswer')} disabled={busy} onPress={() => send('no-answer')} /></Row></>}
        </Card>
      )}
      {[...o.attempts].reverse().map((a, i) => (
        <Card key={a.id} id={`attempt-${i}`} tone={unresolved(a) ? 'attention' : 'card'} title={t('office.attempt', { reference: a.reference })} eyebrow={t('office.simulated')}>
          <Status id={`attempt-${i}-office`} sign={a.office === 'arrived' ? '✓' : '?'} words={t(a.office === 'arrived' ? 'office.officeArrived' : 'office.officeUnknown')} />
          <Status id={`attempt-${i}-user`} sign={a.userSaid ? '●' : '○'} words={t(a.userSaid === 'arrived' ? 'office.youArrived' : a.userSaid === 'not-arrived' ? 'office.youNot' : 'office.youNothing')} />
          {unresolved(a) && <><Body>{t('office.unknownText')}</Body><Row><Button id="say-arrived" quiet label={t('office.sayArrived')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.sayWhatHappened(id, a.id, 'arrived')); await load(); })} /><Button id="say-not" quiet label={t('office.sayNot')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.sayWhatHappened(id, a.id, 'not-arrived')); await load(); })} /></Row></>}
          {a.office === 'unknown' && <Button id={`attempt-${i}-late`} quiet label={t('office.late')} disabled={busy} onPress={() => late(a)} />}
        </Card>
      ))}
      {o.attempts.length > 0 && <Card title={t('office.goal')}><Body id="goal-open">{t('office.goalOpen')}</Body></Card>}
      <Card title={t('office.to')}>
        <Field id="office-to" label={t('office.toLabel')} value={to} onChangeText={setTo} maxLength={200} />
        <Status sign="!" words={t('office.toSample')} />
        <Body>{t('office.toSource')}</Body><Quote>{contactLine()}</Quote>
      </Card>
      <Card title={t('office.text')}>
        <Field id="office-text" area label={t('office.textLabel')} value={text} onChangeText={setText} maxLength={4000} />
        {dirty && <><Body>{t(valid ? 'office.dirtyEnds' : 'office.dirty')}</Body><Button id="office-save" label={t('office.save')} disabled={busy || !text.trim() || !to.trim()} onPress={() => keep({}, text !== draft.text ? 'text' : 'recipient')} /></>}
        {!dirty && draft.text !== firstDraft(c) && <Button id="office-again" quiet label={t('office.again')} disabled={busy} onPress={() => keep({ text: firstDraft(c) }, 'text')} />}
      </Card>
      <Card title={t('office.files')}>
        {draft.attachments.length ? draft.attachments.map((a) => <View key={a.id}><Strong id="office-file">{a.name}</Strong><Body>{t('office.fileDigest', { digest: a.digest.slice(0, 16) })}</Body><PagePicture page={pageOf(COVERED_ID, false)} lines={[]} /><Button id="file-off" quiet label={t('office.fileOff')} disabled={busy} onPress={() => attach(false)} /></View>)
          : covered && !clear ? <><Status id="file-covered" sign="▨" words={t('office.fileCovered')} /><Button id="file-reveal" quiet label={t('office.fileReveal')} onPress={() => setClear(true)} /></>
            : <><Body>{t('office.fileNone')}</Body>{clear && <PagePicture page={pageOf(COVERED_ID, false)} lines={[]} />}<Button id="file-on" quiet label={t('office.fileOn')} disabled={busy} onPress={() => attach(true)} /></>}
      </Card>
      {open ? <Card id="blocked" tone="attention" title={t('office.blocked')}><Body>{t('office.blockedText')}</Body></Card>
        : !valid && <Card title={t('office.approveTitle')}><Body>{t('office.approveText')}</Body><Button id="office-approve" label={t('office.approve')} disabled={busy || dirty} onPress={() => work(async () => { const r = await session.run((v) => v.approve(approvalFor(newId(), c, draft))); setSaid(r === 'approved' ? null : t(r === 'unresolved' ? 'office.blocked' : 'common.conflict')); await load(); })} /></Card>}
    </Page>
  );
}

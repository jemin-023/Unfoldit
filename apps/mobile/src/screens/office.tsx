/** The question to the office: draft, exact preview, approval, a simulated send, and what is known about it afterwards. */
import { isStale, timeline, unresolved, WEEKENDS, type Attempt, type Channel, type CivilDate, type Ended, type Handoff, type OfficeContent, type Reply } from '@unfoldit/core';
import type { OfficeState, OpenCase } from '@unfoldit/store';
import { TEST_APP } from '#selftest';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import native from '../../modules/vault/src';
import { factsOf } from '../case/build';
import { COVERED_ID, page as pageOf } from '../case/example';
import { approvalFor, contactLine, firstDraft, followUpContent, followUpDeadline, followUpFor, forChannel, newContent, officialContacts, reserveSend, sampleReceipt, withFile } from '../case/office';
import { handOver } from '../handoff';
import { sayDate } from '../i18n';
import { today } from './plan';
import { DidYouSend, HandoffCard } from './replies';
import { localDay, newId, session, useApp, useWork } from '../session';
import { useMoment } from './backup';
import { Body, Button, Card, Choices, Field, Notice, Page, Quote, Row, Status, Strong } from '../ui';
import { assetDigest, updates } from '../updates';
import { BackButton, PagePicture } from './page';

export function Office({ id, back }: { id: string; back: () => void }) {
  const { t, language } = useApp(), { busy, message, work } = useWork(), moment = useMoment();
  const [c, setCase] = useState<OpenCase | null>(null), [o, setOffice] = useState<OfficeState | null>(null), [text, setText] = useState(''), [to, setTo] = useState('');
  const [trying, setTrying] = useState(false), [clear, setClear] = useState(false), [said, setSaid] = useState<string | null>(null);
  const [left, setLeft] = useState<{ handoffs: Handoff[]; replies: Reply[]; deadline: CivilDate | null }>({ handoffs: [], replies: [], deadline: null });
  const load = async () => {
    const next = await session.run((v) => v.openCase(id));
    if (!next) return back();
    if (next.form === 'document') throw new Error('office cannot be used on a document case');
    if (!(await session.run((v) => v.office(id))).draft) { const first = await newContent(next, assetDigest); await session.run((v) => v.saveOffice(id, first, 'edited')); }
    const state = await session.run((v) => v.office(id));
    const handoffs = await session.run((v) => v.handoffs(id)), replies = await session.run((v) => v.replies(id)), plan = await session.run((v) => v.plan(id));
    const times = timeline(plan.steps, plan.facts, today(), WEEKENDS);
    setLeft({ handoffs, replies, deadline: followUpDeadline(plan.steps.map((s) => ({ state: s.state, official: times.get(s.id)!.official })), today()) });
    setCase(next); setOffice(state); setText(state.draft!.text); setTo(state.draft!.recipient);
  };
  useEffect(() => { work(load); }, [id]);
  if (!c || !o?.draft) return <Page title={t('office.title')}>{message && <Notice>{t(message)}</Notice>}<BackButton back={back} /></Page>;

  const draft = o.draft, content: OfficeContent = (({ generation: _, consent: __, ...rest }) => rest)(draft), dirty = text !== draft.text || to !== draft.recipient;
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
  const channel: Channel = draft.channel ?? 'simulated', own = channel !== 'simulated', contacts = officialContacts(c), contact = contacts.find((x) => x.kind === (channel === 'dialler' ? 'phone' : 'email'));
  // One follow-up only: once it has left, this draft is not approved again.
  const followed = !!draft.followUpOf && left.handoffs.some((h) => h.action === 'follow-up' && h.userSaid !== 'not-sent');
  const waiting = left.handoffs.find((h) => h.userSaid === null), follow = draft.followUpOf ? null : followUpFor(left.handoffs, left.replies, left.deadline, today());
  const choose = (way: Channel) => keepAll(forChannel(c, { ...content, recipient: to, text }, way, { testApp: TEST_APP, reference: `UF-${newId().slice(0, 8).toUpperCase()}` }), 'channel');
  const keepAll = (next: OfficeContent, reason: Ended) => work(async () => { await session.run((v) => v.saveOffice(id, next, reason)); await load(); });
  const hand = () => work(async () => {
    setSaid(null);
    const r = await session.run((v) => handOver(v, updates, id, newId(), assetDigest, { email: (...a) => native.openEmail(...a), dialler: (n) => native.openDialler(n) }));
    if (!r.ok) setSaid(t(r.reason === 'no-app' ? 'send.noApp' : 'office.notSent'));
    await load();
  });
  const late = (a: Attempt) => work(async () => { await session.run((v) => v.takeReceipt(sampleReceipt(newId(), a, new Date().toISOString()))); await load(); });

  return (
    <Page title={t('office.title')} {...(own ? {} : { eyebrow: t('office.simulated') })}>
      <BackButton back={back} />
      {message && <Notice>{t(message)}</Notice>}{said && <Notice id="office-said">{said}</Notice>}
      {c.restored && <Card id="restored-ask" tone="attention" title={t('backup.restoredTitle')}><Body>{t('backup.caseText', { date: moment(c.restored.cutoff) })}</Body><Button id="restored-ok" label={t('backup.caseOk')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.sayNothingSince(id)); await load(); })} /></Card>}
      {waiting && <DidYouSend key={waiting.id} handoff={waiting} done={() => work(load)} />}
      {!draft.followUpOf ? <Card title={t('send.way')}><Choices id="office-way" chosen={channel} onChoose={(way) => { if (way !== channel) choose(way); }} items={[{ key: 'simulated' as Channel, label: t('send.simulated') }, { key: 'email' as Channel, label: t('send.email') }, ...(contacts.some((x) => x.kind === 'phone') ? [{ key: 'dialler' as Channel, label: t('send.dialler') }] : [])]} /></Card>
        : <Card><Body id="follow-up-note">{t('send.followUpNow')}</Body><Button id="follow-up-back" quiet label={t('send.first')} disabled={busy} onPress={() => work(async () => { const first = await newContent(c, assetDigest); await session.run((v) => v.saveOffice(id, first, 'action')); await load(); })} /></Card>}
      {own ? <Card><Body id="office-own">{t('send.own')}</Body></Card> : <Card tone="attention"><Status sign="!" words={t('office.simulated')} /><Body>{t('office.simulatedText')}</Body></Card>}
      {approval && (
        <Card id="approval" tone={valid ? 'good' : 'attention'} title={t(valid ? 'office.approved' : approval.ended === 'used' ? 'office.used' : 'office.ended')}>
          {valid ? <Body>{t('office.approvedText')}</Body> : <Strong id="approval-reason">{t(`ended.${approval.ended!}`)}</Strong>}
          {valid && own && (
            <>
              <Strong>{t('send.preview')}</Strong>
              {channel === 'email' ? (
                <>
                  <Body id="preview-to">{draft.recipient ? t('send.previewTo', { to: draft.recipient }) : t('send.previewToEmpty')}</Body>
                  <Body id="preview-subject">{t('send.previewSubject', { subject: draft.heading ?? '' })}</Body>
                  <Quote id="preview-text">{draft.text}</Quote>
                  {draft.attachments.length ? draft.attachments.map((a) => <Body key={a.id} id="preview-file">{t('send.previewFile', { name: a.name })}</Body>) : <Body id="preview-file">{t('send.noFile')}</Body>}
                </>
              ) : <Body id="preview-to">{draft.recipient ? t('send.previewTo', { to: draft.recipient }) : t('send.previewToEmpty')}</Body>}
              <Status sign="!" words={t('send.cannotTakeBack')} />
              <Row><Button id="office-open" label={t(channel === 'email' ? 'send.openEmail' : 'send.openDialler')} disabled={busy || dirty} onPress={hand} /><Button id="office-withdraw" quiet label={t('office.withdraw')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.withdrawApproval(id)); await load(); })} /></Row>
            </>
          )}
          {valid && !own && !trying && <Row><Button id="office-send" label={t('office.send')} disabled={busy || dirty} onPress={() => setTrying(true)} /><Button id="office-withdraw" quiet label={t('office.withdraw')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.withdrawApproval(id)); await load(); })} /></Row>}
          {valid && !own && trying && <><Strong>{t('office.tryWhich')}</Strong><Row><Button id="try-arrived" quiet label={t('office.tryArrived')} disabled={busy} onPress={() => send('arrived')} /><Button id="try-no-answer" quiet label={t('office.tryNoAnswer')} disabled={busy} onPress={() => send('no-answer')} /></Row></>}
        </Card>
      )}
      {[...left.handoffs].reverse().map((h, i) => <HandoffCard key={h.id} i={i} handoff={h} replies={left.replies} stale={isStale(h, c.evaluation.sourceVersions)} done={() => work(load)} />)}
      {follow && !waiting && (
        <Card id="follow-up" title={t('send.followUp')}>
          <Body>{t('send.followUpText')}</Body>
          <Body>{t('send.followUpFrom', { date: sayDate(language, follow.on) })}</Body>
          <Button id="follow-up-write" label={t('send.followUp')} disabled={busy} onPress={() => keepAll(followUpContent(channel === follow.first.channel ? { ...content, recipient: to, reference: follow.first.reference } : forChannel(c, { ...content, reference: follow.first.reference }, follow.first.channel, { testApp: TEST_APP, reference: follow.first.reference }), follow.first, sayDate('en', localDay(follow.first.createdAt))), 'action')} />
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
        <Field id="office-to" label={t(channel === 'email' ? 'send.toEmail' : channel === 'dialler' ? 'send.toPhone' : 'office.toLabel')} value={to} onChangeText={setTo} maxLength={200} />
        {!own ? <><Status sign="!" words={t('office.toSample')} /><Body>{t('office.toSource')}</Body><Quote>{contactLine()}</Quote></>
          : <>
            {TEST_APP && <Status id="office-test-app" sign="!" words={t('send.testApp')} />}
            {contact ? <><Body id="office-contact">{t('send.contact', { line: contact.line })}</Body><Quote>{contact.quote}</Quote></>
              : <><Body id="office-no-contact">{t('send.noContact')}</Body><Quote>{contactLine()}</Quote><Body>{t('send.routes')}</Body></>}
          </>}
      </Card>
      <Card title={t('office.text')}>
        <Field id="office-text" area label={t('office.textLabel')} value={text} onChangeText={setText} maxLength={4000} />
        {dirty && <><Body>{t(valid ? 'office.dirtyEnds' : 'office.dirty')}</Body><Button id="office-save" label={t('office.save')} disabled={busy || !text.trim() || (!own && !to.trim())} onPress={() => keep({}, text !== draft.text ? 'text' : 'recipient')} /></>}
        {!dirty && !draft.followUpOf && draft.text !== firstDraft(c) && <Button id="office-again" quiet label={t('office.again')} disabled={busy} onPress={() => keep({ text: firstDraft(c) }, 'text')} />}
      </Card>
      <Card title={t('office.files')}>
        {draft.attachments.length ? draft.attachments.map((a) => <View key={a.id}><Strong id="office-file">{a.name}</Strong><Body>{t('office.fileDigest', { digest: a.digest.slice(0, 16) })}</Body><PagePicture page={pageOf(COVERED_ID, false)} lines={[]} /><Button id="file-off" quiet label={t('office.fileOff')} disabled={busy} onPress={() => attach(false)} /></View>)
          : covered && !clear ? <><Status id="file-covered" sign="▨" words={t('office.fileCovered')} /><Button id="file-reveal" quiet label={t('office.fileReveal')} onPress={() => setClear(true)} /></>
            : <><Body>{t('office.fileNone')}</Body>{clear && <PagePicture page={pageOf(COVERED_ID, false)} lines={[]} />}<Button id="file-on" quiet label={t('office.fileOn')} disabled={busy} onPress={() => attach(true)} /></>}
      </Card>
      {open || waiting ? <Card id="blocked" tone="attention" title={t('office.blocked')}><Body>{t(open ? 'office.blockedText' : 'send.blocked')}</Body></Card>
        : !valid && !followed && !c.restored && <Card title={t('office.approveTitle')}><Body>{t('office.approveText')}</Body><Button id="office-approve" label={t('office.approve')} disabled={busy || dirty} onPress={() => work(async () => { const r = await session.run((v) => v.approve(approvalFor(newId(), c, draft))); setSaid(r === 'approved' ? null : t(r === 'unresolved' ? 'office.blocked' : 'common.conflict')); await load(); })} /></Card>}
    </Page>
  );
}

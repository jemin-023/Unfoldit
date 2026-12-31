/** Ask the office: smart contact finder, editable draft preview, and Android Share-Sheet app picker (Gmail, WhatsApp, Phone, SMS, More). */
import { isStale, timeline, unresolved, WEEKENDS, type Attempt, type Channel, type CivilDate, type Ended, type Handoff, type OfficeContent, type Reply } from '@unfoldit/core';
import type { OfficeState, OpenCase } from '@unfoldit/store';
import { TEST_APP } from '#selftest';
import { useEffect, useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import native from '../../modules/vault/src';
import { factsOf } from '../case/build';
import { COVERED_ID, page as pageOf } from '../case/example';
import { approvalFor, contactLine, firstDraft, followUpContent, followUpDeadline, followUpFor, forChannel, newContent, officialContacts, reserveSend, sampleReceipt, withFile } from '../case/office';
import { handOver } from '../handoff';
import { sayDate } from '../i18n';
import {
  AlertIcon, CheckIcon, ChevronLeft, CloseIcon, FileIcon, MailIcon,
  MessageCircleIcon, MessageSquareIcon, PhoneIcon, SendIcon, ShareIcon,
} from '../icons';
import { localDay, newId, session, useApp, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { Body, Button, Card, Field, Notice, Quote, Row, Status, Strong } from '../ui';
import { assetDigest, updates } from '../updates';
import { useMoment } from './backup';
import { PagePicture } from './page';
import { today } from './plan';
import { DidYouSend, HandoffCard } from './replies';

const cleanDigits = (raw: string) => raw.replace(/[^\d+]/g, '');

export function Office({ id, back }: { id: string; back: () => void }) {
  const { t, language } = useApp(), { busy, message, work } = useWork(), moment = useMoment();
  const hi = language === 'hi';
  const [c, setCase] = useState<OpenCase | null>(null), [o, setOffice] = useState<OfficeState | null>(null), [text, setText] = useState(''), [to, setTo] = useState('');
  const [trying, setTrying] = useState(false), [clear, setClear] = useState(false), [said, setSaid] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [left, setLeft] = useState<{ handoffs: Handoff[]; replies: Reply[]; deadline: CivilDate | null }>({ handoffs: [], replies: [], deadline: null });

  const load = async () => {
    const next = await session.run((v) => v.openCase(id));
    if (!next) return back();
    if (next.form === 'document') throw new Error('office cannot be used on a document case');
    if (!(await session.run((v) => v.office(id))).draft) {
      const first = await newContent(next, assetDigest);
      await session.run((v) => v.saveOffice(id, first, 'edited'));
    }
    const state = await session.run((v) => v.office(id));
    const handoffs = await session.run((v) => v.handoffs(id)), replies = await session.run((v) => v.replies(id)), plan = await session.run((v) => v.plan(id));
    const times = timeline(plan.steps, plan.facts, today(), WEEKENDS);
    setLeft({ handoffs, replies, deadline: followUpDeadline(plan.steps.map((s) => ({ state: s.state, official: times.get(s.id)!.official })), today()) });
    setCase(next); setOffice(state); setText(state.draft!.text); setTo(state.draft!.recipient);
  };
  useEffect(() => { work(load); }, [id]);

  if (!c || !o?.draft) {
    return (
      <View style={s.fill}>
        <View style={s.header}>
          <Pressable testID="back" accessibilityRole="button" onPress={back} style={s.backCircle}>
            <ChevronLeft size={21} color="#FFFFFF" />
          </Pressable>
          <Text style={s.headerTitle}>{t('office.title')}</Text>
        </View>
        <View style={s.body}>{message && <Notice>{t(message)}</Notice>}</View>
      </View>
    );
  }

  const draft = o.draft, content: OfficeContent = (({ generation: _, consent: __, ...rest }) => rest)(draft), dirty = text !== draft.text || to !== draft.recipient;
  const open = o.attempts.find(unresolved), approval = o.approval, valid = approval && !approval.ended, covered = factsOf(c).covered;
  const keep = (more: Partial<OfficeContent>, reason: Ended, consent = false) => work(async () => { await session.run((v) => v.saveOffice(id, { ...content, recipient: to, text, ...more }, reason, consent)); await load(); });
  const attach = (on: boolean) => work(async () => { const next = await withFile(c, { ...content, recipient: to, text }, on, clear, assetDigest); if (next) { await session.run((v) => v.saveOffice(id, next, 'attachments', true)); setClear(false); } await load(); });
  const send = (outcome: 'arrived' | 'no-answer') => work(async () => {
    setTrying(false); setSaid(null);
    const operation = newId(), r = await session.run((v) => reserveSend(v, updates, id, { id: operation, reference: `SIM-${operation.slice(0, 8).toUpperCase()}` }, assetDigest));
    if (r.ok && outcome === 'arrived') await session.run((v) => v.takeReceipt(sampleReceipt(newId(), r.attempt, new Date().toISOString())));
    if (!r.ok) setSaid(t('office.notSent'));
    await load();
  });

  const channel: Channel = draft.channel ?? 'simulated', own = channel !== 'simulated';
  const contacts = officialContacts(c);
  const emailContact = contacts.find((x) => x.kind === 'email');
  const phoneContact = contacts.find((x) => x.kind === 'phone');
  const hasAnyContact = !!(emailContact || phoneContact);
  const contact = contacts.find((x) => x.kind === (channel === 'dialler' ? 'phone' : 'email'));

  const followed = !!draft.followUpOf && left.handoffs.some((h) => h.action === 'follow-up' && h.userSaid !== 'not-sent');
  const waiting = left.handoffs.find((h) => h.userSaid === null), follow = draft.followUpOf ? null : followUpFor(left.handoffs, left.replies, left.deadline, today());
  const keepAll = (next: OfficeContent, reason: Ended) => work(async () => { await session.run((v) => v.saveOffice(id, next, reason)); await load(); });
  const choose = (way: Channel, nextTo?: string) => keepAll(forChannel(c, { ...content, recipient: nextTo ?? to, text }, way, { testApp: TEST_APP, reference: `UF-${newId().slice(0, 8).toUpperCase()}` }), 'channel');
  const hand = () => work(async () => {
    setSaid(null);
    const r = await session.run((v) => handOver(v, updates, id, newId(), assetDigest, { email: (...a) => native.openEmail(...a), dialler: (n) => native.openDialler(n) }));
    if (!r.ok) setSaid(t(r.reason === 'no-app' ? 'send.noApp' : 'office.notSent'));
    await load();
  });
  const late = (a: Attempt) => work(async () => { await session.run((v) => v.takeReceipt(sampleReceipt(newId(), a, new Date().toISOString()))); await load(); });

  const subjectLine = draft.heading ?? t('office.title');
  const activeEmail = emailContact?.value ?? (to.includes('@') ? to.trim() : '');
  const activePhone = phoneContact?.value ?? (/\d{6,}/.test(to) ? to.trim() : '');

  // Real Android app-picker actions
  const launchEmail = async () => {
    setSheetOpen(false);
    setSaid(null);
    try {
      if (valid && channel === 'email' && !dirty) {
        await hand();
        return;
      }
      const mailto = `mailto:${encodeURIComponent(activeEmail)}?subject=${encodeURIComponent(subjectLine)}&body=${encodeURIComponent(text)}`;
      const ok = await Linking.canOpenURL(mailto);
      if (ok) await Linking.openURL(mailto);
      else await Share.share({ title: subjectLine, message: `${activeEmail ? `To: ${activeEmail}\n` : ''}${text}` });
    } catch {
      setSaid(hi ? 'ईमेल ऐप नहीं खुल पाया।' : 'Could not open an email app.');
    }
  };

  const launchWhatsApp = async () => {
    setSheetOpen(false);
    setSaid(null);
    const digits = cleanDigits(activePhone);
    const full = `${subjectLine}\n\n${text}`;
    try {
      const url = digits
        ? `https://wa.me/${digits.replace(/^\+/, '')}?text=${encodeURIComponent(full)}`
        : `whatsapp://send?text=${encodeURIComponent(full)}`;
      const can = await Linking.canOpenURL(url);
      if (can) await Linking.openURL(url);
      else await Share.share({ title: subjectLine, message: full });
    } catch {
      await Share.share({ title: subjectLine, message: full }).catch(() => undefined);
    }
  };

  const launchDial = async () => {
    setSheetOpen(false);
    setSaid(null);
    if (!activePhone) {
      setSaid(hi ? 'पहले फ़ोन नंबर लिखें।' : 'Add a phone number first.');
      return;
    }
    const status = native.openDialler(activePhone);
    if (status === 'no-app') setSaid(t('send.noApp'));
  };

  const launchSms = async () => {
    setSheetOpen(false);
    setSaid(null);
    const digits = cleanDigits(activePhone);
    const url = `sms:${digits}?body=${encodeURIComponent(text)}`;
    try {
      await Linking.openURL(url);
    } catch {
      await Share.share({ title: subjectLine, message: text }).catch(() => undefined);
    }
  };

  const launchShare = async () => {
    setSheetOpen(false);
    try {
      await Share.share({
        title: subjectLine,
        message: `${activeEmail ? `To: ${activeEmail}\n` : activePhone ? `To: ${activePhone}\n` : ''}${subjectLine}\n\n${text}`,
      });
    } catch {
      setSaid(hi ? 'शेयर मेन्यू नहीं खुल पाया।' : 'Could not open the share menu.');
    }
  };

  return (
    <View style={s.fill}>
      <ScrollView style={s.fill} contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Emerald-Teal Header */}
        <View style={s.header}>
          <View style={s.headerTop}>
            <Pressable testID="back" accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={back} style={s.backCircle} hitSlop={8}>
              <ChevronLeft size={21} color="#FFFFFF" />
            </Pressable>
            <View style={[s.headerBadge, hasAnyContact ? s.badgeFound : s.badgeNeed]}>
              <Text style={[s.headerBadgeText, { color: hasAnyContact ? colour.goodText : colour.butterInk }]}>
                {hasAnyContact ? (hi ? 'संपर्क मिला' : 'CONTACT FOUND') : (hi ? 'स्रोत जोड़ें' : 'ADD CONTACT')}
              </Text>
            </View>
          </View>
          <Text style={s.headerTitle}>{t('office.title')}</Text>
          <Text style={s.headerSub}>
            {hi
              ? 'UnfoldIt ने नोटिस से संपर्क ढूँढा और संदेश तैयार किया। भेजने के लिए अपना ऐप चुनें।'
              : 'Found contact details in the notice and drafted your message. Pick your app to send.'}
          </Text>
        </View>

        <View style={s.body}>
          {message && <Notice>{t(message)}</Notice>}
          {said && <Notice id="office-said">{said}</Notice>}
          {c.restored && (
            <Card id="restored-ask" tone="attention" title={t('backup.restoredTitle')}>
              <Body>{t('backup.caseText', { date: moment(c.restored.cutoff) })}</Body>
              <Button id="restored-ok" label={t('backup.caseOk')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.sayNothingSince(id)); await load(); })} />
            </Card>
          )}
          {waiting && <DidYouSend key={waiting.id} handoff={waiting} done={() => work(load)} />}

          {/* Step 1: Smart Contact Finder Card */}
          <View style={[s.card, hasAnyContact ? s.cardGood : s.cardWarn]}>
            <View style={s.cardHeadRow}>
              <View style={[s.iconTile, { backgroundColor: hasAnyContact ? '#FFFFFF' : colour.attention }]}>
                {hasAnyContact ? <CheckIcon size={16} color={colour.teal} /> : <AlertIcon size={16} color={colour.attentionText} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.cardEyebrow}>
                  {hasAnyContact ? (hi ? 'नोटिस से संपर्क मिला' : 'CONTACT FROM NOTICE') : (hi ? 'संपर्क नहीं मिला' : 'CONTACT NOT FOUND')}
                </Text>
                <Text style={s.cardTitle}>
                  {hasAnyContact ? (hi ? 'आधिकारिक जानकारी तैयार' : 'Official contact ready') : (hi ? 'कृपया स्रोत या ईमेल जोड़ें' : 'Add the office email or phone')}
                </Text>
              </View>
            </View>

            {/* Quick Found Contact Pills */}
            {hasAnyContact && (
              <View style={s.contactChips}>
                {emailContact && (
                  <Pressable onPress={() => choose('email', emailContact.value)} style={[s.contactChip, channel === 'email' && s.contactChipOn]}>
                    <MailIcon size={14} color={channel === 'email' ? '#FFFFFF' : '#EA4335'} />
                    <Text numberOfLines={1} style={[s.contactChipText, channel === 'email' && { color: '#FFFFFF' }]}>{emailContact.value}</Text>
                  </Pressable>
                )}
                {phoneContact && (
                  <Pressable onPress={() => choose('dialler', phoneContact.value)} style={[s.contactChip, channel === 'dialler' && s.contactChipOn]}>
                    <PhoneIcon size={14} color={channel === 'dialler' ? '#FFFFFF' : colour.teal} />
                    <Text numberOfLines={1} style={[s.contactChipText, channel === 'dialler' && { color: '#FFFFFF' }]}>{phoneContact.value}</Text>
                  </Pressable>
                )}
              </View>
            )}

            <Field id="office-to" label={hi ? 'प्राप्तकर्ता (ईमेल या फ़ोन)' : 'To (email or phone)'} value={to} onChangeText={setTo} maxLength={200} />

            {contact ? (
              <View style={s.quoteBox}>
                <Text style={s.quoteSmall}>{`Line ${contact.line}: ${contact.quote}`}</Text>
              </View>
            ) : !hasAnyContact ? (
              <Text style={s.helperTxt}>
                {hi ? 'नोटिस में कोई ईमेल या फ़ोन नहीं मिला। ऊपर आधिकारिक ईमेल या नंबर लिखें।' : 'No official email or phone was printed here. Type the contact from your source above.'}
              </Text>
            ) : null}
          </View>

          {/* Step 2: Ready-Made Message */}
          <View style={s.card}>
            <Text style={s.cardEyebrow}>{hi ? 'तैयार संदेश' : 'DRAFT MESSAGE'}</Text>
            <Field id="office-text" area label={t('office.textLabel')} value={text} onChangeText={setText} maxLength={4000} />
            {dirty && (
              <>
                <Text style={s.helperTxt}>{t(valid ? 'office.dirtyEnds' : 'office.dirty')}</Text>
                <Button id="office-save" label={t('office.save')} disabled={busy || !text.trim() || (!own && !to.trim())} onPress={() => keep({}, text !== draft.text ? 'text' : 'recipient')} />
              </>
            )}
            {!dirty && !draft.followUpOf && draft.text !== firstDraft(c) && (
              <Button id="office-again" quiet label={t('office.again')} disabled={busy} onPress={() => keep({ text: firstDraft(c) }, 'text')} />
            )}
          </View>

          {/* Step 3: Compact Attachment Card */}
          <View style={s.card}>
            <View style={s.attachHead}>
              <FileIcon size={17} color={colour.teal} />
              <Text style={s.cardTitle}>{t('office.files')}</Text>
            </View>
            {draft.attachments.length ? draft.attachments.map((a) => (
              <View key={a.id} style={s.attachBody}>
                <Text testID="office-file" style={s.attachName}>{a.name}</Text>
                <Text style={s.attachSub}>{t('office.fileDigest', { digest: a.digest.slice(0, 16) })}</Text>
                <PagePicture page={pageOf(COVERED_ID, false)} lines={[]} />
                <Button id="file-off" quiet label={t('office.fileOff')} disabled={busy} onPress={() => attach(false)} />
              </View>
            )) : covered && !clear ? (
              <>
                <Status id="file-covered" sign="▨" words={t('office.fileCovered')} />
                <Button id="file-reveal" quiet label={t('office.fileReveal')} onPress={() => setClear(true)} />
              </>
            ) : (
              <>
                <Text style={s.helperTxt}>{t('office.fileNone')}</Text>
                {clear && <PagePicture page={pageOf(COVERED_ID, false)} lines={[]} />}
                <Button id="file-on" quiet label={t('office.fileOn')} disabled={busy} onPress={() => attach(true)} />
              </>
            )}
          </View>

          {/* Approval / Practice status (kept intact for full flow compatibility) */}
          {approval && (
            <Card id="approval" tone={valid ? 'good' : 'attention'} title={t(valid ? 'office.approved' : approval.ended === 'used' ? 'office.used' : 'office.ended')}>
              {valid ? <Body>{t('office.approvedText')}</Body> : <Strong id="approval-reason">{t(`ended.${approval.ended!}`)}</Strong>}
              {valid && own && (
                <>
                  <Body id="preview-to">{draft.recipient ? t('send.previewTo', { to: draft.recipient }) : t('send.previewToEmpty')}</Body>
                  <Row>
                    <Button id="office-open" label={t(channel === 'email' ? 'send.openEmail' : 'send.openDialler')} disabled={busy || dirty} onPress={hand} />
                    <Button id="office-withdraw" quiet label={t('office.withdraw')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.withdrawApproval(id)); await load(); })} />
                  </Row>
                </>
              )}
              {valid && !own && !trying && (
                <Row>
                  <Button id="office-send" label={t('office.send')} disabled={busy || dirty} onPress={() => setTrying(true)} />
                  <Button id="office-withdraw" quiet label={t('office.withdraw')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.withdrawApproval(id)); await load(); })} />
                </Row>
              )}
              {valid && !own && trying && (
                <>
                  <Strong>{t('office.tryWhich')}</Strong>
                  <Row>
                    <Button id="try-arrived" quiet label={t('office.tryArrived')} disabled={busy} onPress={() => send('arrived')} />
                    <Button id="try-no-answer" quiet label={t('office.tryNoAnswer')} disabled={busy} onPress={() => send('no-answer')} />
                  </Row>
                </>
              )}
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

          {/* Approve for tracked handoff (collapsed/subtle when using quick share) */}
          {!open && !waiting && !valid && !followed && !c.restored && (
            <Pressable
              testID="office-approve" accessibilityRole="button" disabled={busy || dirty}
              onPress={() => work(async () => { const r = await session.run((v) => v.approve(approvalFor(newId(), c, draft))); setSaid(r === 'approved' ? null : t(r === 'unresolved' ? 'office.blocked' : 'common.conflict')); await load(); })}
              style={({ pressed }) => [s.subtleApprove, pressed && s.dim, (busy || dirty) && s.disabled]}
            >
              <CheckIcon size={15} color={colour.teal} />
              <Text style={s.subtleApproveText}>{hi ? 'ड्राफ़्ट को मंज़ूरी दें' : 'Approve exact draft for 24h'}</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom CTA — Opens the native-style Share App Picker Sheet */}
      <View style={s.stickyBar}>
        <Pressable
          testID="office-choose-app" accessibilityRole="button" disabled={busy}
          onPress={() => setSheetOpen(true)}
          style={({ pressed }) => [s.sendCta, pressed && s.dim]}
        >
          <SendIcon size={17} color="#FFFFFF" />
          <Text style={s.sendCtaText}>{hi ? 'ऐप चुनकर भेजें' : 'Choose app to send'}</Text>
        </Pressable>
      </View>

      {/* Native Android Share-Sheet Style App Picker Modal */}
      <Modal visible={sheetOpen} transparent animationType="slide" onRequestClose={() => setSheetOpen(false)}>
        <View style={s.sheetBackdrop}>
          <Pressable style={s.sheetShade} onPress={() => setSheetOpen(false)} />
          <View style={s.sheet}>
            <View style={s.grip} />
            <View style={s.sheetHead}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.sheetTitle}>{hi ? 'किस ऐप से भेजें?' : 'Send with'}</Text>
                <Text numberOfLines={1} style={s.sheetSub}>
                  {activeEmail || activePhone || subjectLine}
                </Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => setSheetOpen(false)} style={s.sheetClose}>
                <CloseIcon size={16} color={colour.soft} />
              </Pressable>
            </View>

            {/* Branded Icon Grid like Android Share Sheet */}
            <View style={s.appGrid}>
              <Pressable testID="send-gmail" accessibilityRole="button" onPress={() => { void launchEmail(); }} style={({ pressed }) => [s.appItem, pressed && s.dim]}>
                <View style={[s.brandCircle, { backgroundColor: '#EA4335' }]}>
                  <MailIcon size={24} color="#FFFFFF" />
                </View>
                <Text style={s.brandLabel}>Gmail</Text>
              </Pressable>

              <Pressable testID="send-whatsapp" accessibilityRole="button" onPress={() => { void launchWhatsApp(); }} style={({ pressed }) => [s.appItem, pressed && s.dim]}>
                <View style={[s.brandCircle, { backgroundColor: '#25D366' }]}>
                  <MessageCircleIcon size={24} color="#FFFFFF" />
                </View>
                <Text style={s.brandLabel}>WhatsApp</Text>
              </Pressable>

              <Pressable testID="send-sms" accessibilityRole="button" onPress={() => { void launchSms(); }} style={({ pressed }) => [s.appItem, pressed && s.dim]}>
                <View style={[s.brandCircle, { backgroundColor: '#0288D1' }]}>
                  <MessageSquareIcon size={24} color="#FFFFFF" />
                </View>
                <Text style={s.brandLabel}>{hi ? 'संदेश' : 'Messages'}</Text>
              </Pressable>

              <Pressable testID="send-phone" accessibilityRole="button" onPress={() => { void launchDial(); }} style={({ pressed }) => [s.appItem, pressed && s.dim]}>
                <View style={[s.brandCircle, { backgroundColor: colour.teal }]}>
                  <PhoneIcon size={23} color="#FFFFFF" />
                </View>
                <Text style={s.brandLabel}>{hi ? 'कॉल' : 'Phone'}</Text>
              </Pressable>
            </View>

            {/* System Share Sheet & Safe Practice Row */}
            <Pressable testID="send-more" accessibilityRole="button" onPress={() => { void launchShare(); }} style={({ pressed }) => [s.sheetActionRow, pressed && s.dim]}>
              <View style={[s.miniTile, { backgroundColor: colour.slateBg }]}>
                <ShareIcon size={17} color={colour.slate} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.sheetActionTitle}>{hi ? 'अन्य ऐप्स में शेयर करें' : 'More apps (Android share menu)'}</Text>
                <Text style={s.sheetActionSub}>{hi ? 'Outlook, Telegram, Notes और बाक़ी ऐप' : 'Outlook, Telegram, Notes, Copy & more'}</Text>
              </View>
            </Pressable>

            <Pressable
              testID="send-practice" accessibilityRole="button"
              onPress={() => { setSheetOpen(false); choose('simulated'); }}
              style={({ pressed }) => [s.sheetActionRow, s.practiceRow, pressed && s.dim]}
            >
              <View style={[s.miniTile, { backgroundColor: '#FFFFFF' }]}>
                <AlertIcon size={17} color={colour.attentionText} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.sheetActionTitle, { color: colour.attentionText }]}>{t('send.simulated')}</Text>
                <Text style={s.sheetActionSub}>{hi ? 'बिना असली संदेश भेजे डेमो टेस्ट करें' : 'Test safely without sending anything'}</Text>
              </View>
            </Pressable>

            <Text style={s.sheetFooter}>
              {hi ? 'आपका चुना हुआ ऐप तैयार संदेश के साथ खुलता है। भेजना आप खुद दबाएँगे।' : 'Opens your chosen app pre-filled. You always press send yourself.'}
            </Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colour.page },
  scroll: { paddingBottom: 110 },
  header: { backgroundColor: colour.teal, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 20, gap: 10, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, ...shadow.hero },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  headerBadge: { borderRadius: 999, paddingHorizontal: 11, paddingVertical: 4.5 },
  badgeFound: { backgroundColor: colour.good },
  badgeNeed: { backgroundColor: colour.butter },
  headerBadgeText: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.8 },
  headerTitle: { fontSize: 27, lineHeight: 33, fontWeight: '800', letterSpacing: -0.5, color: '#FFFFFF' },
  headerSub: { fontSize: 13.5, lineHeight: 19.5, color: 'rgba(255,255,255,0.88)' },
  body: { paddingHorizontal: 18, paddingTop: 18, gap: 16 },

  card: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, padding: 18, gap: 12, ...shadow.card },
  cardGood: { backgroundColor: colour.good, borderColor: colour.accentBorder },
  cardWarn: { backgroundColor: '#FFF7E2', borderColor: colour.attentionBorder },
  cardHeadRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  iconTile: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  cardEyebrow: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9, color: colour.teal },
  cardTitle: { fontSize: 16, fontWeight: '800', color: colour.text },

  contactChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  contactChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFFFF', borderRadius: 999, borderWidth: 1, borderColor: colour.accentBorder, paddingHorizontal: 12, paddingVertical: 7, maxWidth: '100%' },
  contactChipOn: { backgroundColor: colour.forest, borderColor: colour.forest },
  contactChipText: { fontSize: 13, fontWeight: '700', color: colour.text, flexShrink: 1 },

  quoteBox: { borderLeftWidth: 3, borderLeftColor: colour.teal, backgroundColor: 'rgba(255,255,255,0.75)', borderTopRightRadius: 8, borderBottomRightRadius: 8, paddingVertical: 7, paddingHorizontal: 11 },
  quoteSmall: { fontSize: 13, lineHeight: 18, color: colour.text },
  helperTxt: { fontSize: 13, lineHeight: 19, color: colour.soft },

  attachHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  attachBody: { gap: 8 },
  attachName: { fontSize: 15, fontWeight: '800', color: colour.text },
  attachSub: { fontSize: 12.5, color: colour.muted },

  subtleApprove: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.accentBorder, borderRadius: 14, paddingVertical: 12 },
  subtleApproveText: { fontSize: 14, fontWeight: '700', color: colour.teal },

  stickyBar: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 18, paddingTop: 10, paddingBottom: 18, backgroundColor: 'rgba(247,245,240,0.96)', borderTopWidth: 1, borderTopColor: colour.line },
  sendCta: { height: 54, borderRadius: 16, backgroundColor: colour.coral, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, ...shadow.fab },
  sendCtaText: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },

  sheetBackdrop: { flex: 1, justifyContent: 'flex-end' },
  sheetShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(22,32,29,0.45)' },
  sheet: { backgroundColor: colour.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 26, gap: 16 },
  grip: { alignSelf: 'center', width: 42, height: 4.5, borderRadius: 2.5, backgroundColor: colour.line },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sheetTitle: { fontSize: 20, fontWeight: '800', color: colour.text },
  sheetSub: { fontSize: 13, color: colour.soft },
  sheetClose: { width: 32, height: 32, borderRadius: 16, backgroundColor: colour.subtle, alignItems: 'center', justifyContent: 'center' },

  appGrid: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, gap: 8 },
  appItem: { flex: 1, alignItems: 'center', gap: 8 },
  brandCircle: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  brandLabel: { fontSize: 12.5, fontWeight: '700', color: colour.text },

  sheetActionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colour.subtle, borderRadius: 15, padding: 12 },
  practiceRow: { backgroundColor: colour.attention },
  miniTile: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  sheetActionTitle: { fontSize: 14.5, fontWeight: '700', color: colour.text },
  sheetActionSub: { fontSize: 12.5, color: colour.soft },
  sheetFooter: { fontSize: 12, lineHeight: 17, color: colour.muted, textAlign: 'center' },
  dim: { opacity: 0.78 },
  disabled: { opacity: 0.45 },
});

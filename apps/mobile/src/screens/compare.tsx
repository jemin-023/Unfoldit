/** Two papers side by side: clear visual picker, emerald-teal header, scannable match cards. */
import type { CompareRow, CompareView, InvoiceField, PassageRef } from '@unfoldit/core';
import type { OpenCase, Pair, RevisionRow, SavedDocument } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { newCompareCase, setPaper, sideOf } from '../case/compare';
import { placeIn } from '../case/files';
import type { Key } from '../i18n';
import { ArrowRightIcon, CheckIcon, ChevronLeft, CompareIcon, FileIcon, LayersIcon, SpreadsheetIcon } from '../icons';
import { ScreenMotion } from '../motion';
import { waitingFile } from '../office';
import { sayPlace } from '../place';
import { localDay, newId, session, useApp, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { Big, Body, Button, Card, Notice, Quote, Row, Status, Strong, type Tone } from '../ui';
import { AddPaper, FileCard } from './add-paper';

const today = () => localDay(Date.now());

const PAIRS: readonly {
  key: Pair;
  icon: (color: string) => React.ReactNode;
  bg: string;
  fg: string;
  tag: { en: string; hi: string };
}[] = [
  { key: 'promise', icon: (c) => <CompareIcon size={22} color={c} />, bg: colour.good, fg: colour.teal, tag: { en: 'Offer  ⇄  Contract', hi: 'वादा  ⇄  अनुबंध' } },
  { key: 'invoice', icon: (c) => <SpreadsheetIcon size={22} color={c} />, bg: colour.honey, fg: colour.attentionAccent, tag: { en: 'Bill  ⇄  Order', hi: 'बिल  ⇄  ऑर्डर' } },
  { key: 'checklist', icon: (c) => <LayersIcon size={22} color={c} />, bg: colour.indigoBg, fg: colour.indigo, tag: { en: 'Required  ⇄  Yours', hi: 'ज़रूरी  ⇄  आपके पास' } },
];

/** Visual picker for Compare two papers. Crystal clear what each comparison checks. */
export function NewCompare({ back, open }: { back: () => void; open: (id: string) => void }) {
  const { t, language } = useApp();
  const hi = language === 'hi';
  const waiting = waitingFile();
  const [pair, setPair] = useState<Pair | null>(waiting?.for === 'pair' ? waiting.pair : null);
  const [step, setStep] = useState(waiting?.for === 'pair');

  useEffect(() => {
    const press = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step) setStep(false); else back();
      return true;
    });
    return () => press.remove();
  }, [step]);

  if (step && pair) return (
    <AddPaper
      eyebrow={t(`compare.${pair}`)}
      title={t(`compare.${pair}.a`)}
      purpose={{ for: 'pair', pair }}
      paste
      saveLabel={t('compare.saveFirst')}
      back={() => setStep(false)}
      save={async (p) => {
        const id = newId();
        await session.run((v) => v.createCase(newCompareCase(id, pair, `${t(`compare.${pair}`)}: ${p.title}`, p, today())));
        open(id);
      }}
    />
  );

  return (
    <View style={s.screen}>
      <ScrollView style={s.fill} contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <Pressable testID="back" accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={back} style={s.backCircle} hitSlop={8}>
            <ChevronLeft size={21} color="#FFFFFF" />
          </Pressable>
          <Text style={s.eyebrow}>{hi ? 'चरण 1 • तुलना चुनें' : 'STEP 1 OF 2'}</Text>
          <Text style={s.title}>{t('compare.title')}</Text>
          <Text style={s.sub}>{hi ? 'आप किन दो कागज़ों को मिलाना चाहते हैं?' : 'Pick what you want to compare side by side'}</Text>
        </View>

        <View style={s.body}>
          {PAIRS.map((item) => {
            const active = pair === item.key;
            return (
              <Pressable
                key={item.key}
                testID={`pair-${item.key}`}
                accessibilityRole="radio"
                accessibilityState={{ checked: active, selected: active }}
                onPress={() => setPair(item.key)}
                style={({ pressed }) => [s.optCard, active && s.optCardOn, pressed && s.dim]}
              >
                <View style={[s.optIcon, { backgroundColor: active ? colour.teal : item.bg }]}>
                  {item.icon(active ? '#FFFFFF' : item.fg)}
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={s.optTopRow}>
                    <Text style={s.optTitle}>{t(`compare.${item.key}`)}</Text>
                    <View style={[s.checkRing, active && s.checkRingOn]}>
                      {active && <CheckIcon size={12} color="#FFFFFF" />}
                    </View>
                  </View>
                  <View style={s.pairTag}>
                    <Text style={s.pairTagText}>{hi ? item.tag.hi : item.tag.en}</Text>
                  </View>
                  <Text style={s.optDesc}>{t(`compare.${item.key}Text`)}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      <View style={s.footer}>
        <Pressable accessibilityRole="button" onPress={back} style={s.cancelBtn}>
          <Text style={s.cancelText}>{t('common.cancel')}</Text>
        </Pressable>
        <Pressable
          testID="pair-next"
          accessibilityRole="button"
          disabled={!pair}
          onPress={() => setStep(true)}
          style={({ pressed }) => [s.nextBtn, !pair && s.nextDisabled, pressed && !!pair && s.dim]}
        >
          <Text style={s.nextText}>{t('common.continue')}</Text>
          <ArrowRightIcon size={16} color="#FFFFFF" />
        </Pressable>
      </View>
    </View>
  );
}

const SIGN: Record<CompareRow['label'], string> = { agrees: '✓', supplied: '✓', differs: '≠', 'not-mentioned': '○', missing: '○', exception: '!', 'not-allowed': '✕', check: '?' };
const TONE = (l: CompareRow['label']): Tone => (l === 'agrees' || l === 'supplied' ? 'good' : l === 'not-mentioned' ? 'card' : 'attention');
const settled = (r: CompareRow) => r.label === 'agrees' || r.label === 'supplied';

function Passage({ d, p, id }: { d: SavedDocument | undefined; p: PassageRef; id?: string }) {
  const { t } = useApp(), at = placeIn(d, p.start);
  return <View style={{ gap: 3 }}><Quote {...(id ? { id } : {})}>{p.words}</Quote>{at && <Body>{sayPlace(t, at)}</Body>}</View>;
}

function Bill({ view }: { view: CompareView }) {
  const { t } = useApp(), v = view.invoice!, sign = { INR: '₹', GBP: '£', EUR: '€', USD: '$', JPY: '¥', AUD: 'A$', CAD: 'C$' }[v.currency ?? ''] ?? '';
  const two = (x: string) => { const [, minus, whole, part = ''] = /^(-?)(\d+)(?:\.(\d+))?$/.exec(x)!; return `${minus}${sign}${whole!.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${part.padEnd(2, '0')}`; };
  const of = (f: InvoiceField) => two(v.lines.find((l) => l.field === f)?.value ?? '0');
  return (
    <Card id="bill" tone={v.state === 'fits' ? 'good' : 'attention'} eyebrow={t('bill.title')}>
      <Big id="bill-result">{v.state === 'fits' ? t('bill.fits') : v.state === 'difference' ? t('bill.difference', { amount: two(v.difference!.replace('-', '')) }) : t('bill.none')}</Big>
      {v.state === 'difference' && <Strong>{t(v.difference!.startsWith('-') ? 'bill.less' : 'bill.more', { amount: two(v.difference!.replace('-', '')) })}</Strong>}
      {v.problem && <Strong id="bill-problem">{v.problem.kind === 'currency' ? t('bill.currency') : t(`bill.${v.problem.kind}`, { field: t(`bill.${v.problem.field}`) })}</Strong>}
      {v.expected !== null && <Body id="bill-sum">{t('bill.sum', { total: of('total'), paid: of('paid'), rounding: of('rounding'), expected: two(v.expected), due: of('due') })}</Body>}
      {v.expected !== null && v.absent.map((a) => <Body key={a}>{t(a === 'paid' ? 'bill.absentPaid' : 'bill.absentRounding')}</Body>)}
      {v.lines.map((l, i) => <View key={i}><Strong>{t(`bill.${l.field}`)}</Strong><Quote>{l.words}</Quote></View>)}
      <Body>{t('bill.note')}</Body>
    </Card>
  );
}

function Result({ view, documents, pair, unread }: { view: CompareView; documents: readonly SavedDocument[]; pair: Pair; unread: boolean }) {
  const { t } = useApp(), a = sideOf(documents, 'a'), b = sideOf(documents, 'b'), both = documents.length > 1;
  const why = (r: CompareRow) => t(`why.${r.reason}`, { from: r.reason === 'form' ? t(`form.${r.from}` as Key) : r.from ?? '', to: r.to ?? '' });
  const agreeCount = view.rows.filter(settled).length;
  const openCount = view.rows.filter((r) => !settled(r)).length;
  return (
    <>
      {view.invoice && <Bill view={view} />}
      {both && (view.rows.length ? (
        <Card id="counts">
          <View style={s.statStrip}>
            <View style={[s.statBox, { backgroundColor: colour.good }]}>
              <Text style={[s.statNum, { color: colour.goodText }]}>{agreeCount}</Text>
              <Text style={s.statLbl}>Match</Text>
            </View>
            <View style={[s.statBox, { backgroundColor: colour.attention }]}>
              <Text style={[s.statNum, { color: colour.attentionText }]}>{openCount}</Text>
              <Text style={s.statLbl}>Check</Text>
            </View>
          </View>
          <Text testID="headline" style={s.srOnly}>{t('compare.counts', { agree: agreeCount, open: openCount })}</Text>
          <Body>{t(pair === 'checklist' ? 'compare.listNote' : 'compare.note')}</Body>
          {unread && <Status id="partly" sign="▨" words={t('compare.partly')} />}
        </Card>
      ) : <Notice id="nothing-compared">{t('compare.empty')}</Notice>)}
      {view.rows.map((r, i) => (
        <Card key={i} id={`point-${i}`} tone={TONE(r.label)}>
          <Status id={`point-${i}-label`} sign={SIGN[r.label]} words={t(`label.${r.label}`)} />
          <Strong>{t(`compare.${pair}.a`)}</Strong><Passage d={a} p={r.a} id={`point-${i}-a`} />
          <Strong>{t(`compare.${pair}.b`)}</Strong>{r.b ? <Passage d={b} p={r.b} id={`point-${i}-b`} /> : <Body id={`point-${i}-b`}>{t('compare.notFound')}</Body>}
          {r.exception && <Strong id={`point-${i}-exception`}>{t('compare.exception', { words: r.exception })}</Strong>}
          <Body id={`point-${i}-why`}>{why(r)}</Body>
          {r.also && <><Strong>{t('compare.also')}</Strong><Passage d={b} p={r.also} /></>}
        </Card>
      ))}
      {both && view.onlyB.length > 0 && <Card id="only-b" title={t('compare.onlyB')}>{view.onlyB.map((p, i) => <Passage key={i} d={b} p={p} />)}</Card>}
      {both && view.skipped.length > 0 && <Card title={t('compare.skipped')}>{view.skipped.map((p, i) => <Body key={i}>{p.words}</Body>)}</Card>}
    </>
  );
}

export function CompareScreen({ c, title, reload, back }: { c: OpenCase; title: string; reload: () => Promise<void>; back: () => void }) {
  const { t, date } = useApp(), { busy, message, say, work } = useWork(), pair = c.pair!, waiting = waitingFile();
  const [side, setSide] = useState<'a' | 'b' | null>(waiting?.for === 'paper' && waiting.caseId === c.id ? waiting.side : null);
  const [tab, setTab] = useState<'answer' | 'history'>('answer');
  const [old, setOld] = useState<{ row: RevisionRow; documents: SavedDocument[] } | null>(null);
  const [rows, setRows] = useState<RevisionRow[]>([]);
  const [sure, setSure] = useState(false);

  useEffect(() => {
    const press = BackHandler.addEventListener('hardwareBackPress', () => {
      if (side) { setSide(null); return true; }
      if (old) { setOld(null); return true; }
      return false;
    });
    return () => press.remove();
  }, [side, old]);
  useEffect(() => { if (tab === 'history') work(async () => setRows(await session.run((v) => v.history(c.id)))); }, [tab, c]);

  if (side) return (
    <AddPaper
      eyebrow={title}
      title={t(`compare.${pair}.${side}`)}
      purpose={{ for: 'paper', caseId: c.id, side }}
      paste
      saveLabel={t('compare.saveSecond')}
      back={() => setSide(null)}
      {...(sideOf(c.documents, side) ? { intro: <Body>{t('compare.replaceText')}</Body> } : {})}
      save={async (p) => {
        const change = setPaper(c, side, p, today());
        if (!change) return;
        const r = await session.run((v) => v.saveRevision(c.id, c.revision, change));
        await reload();
        setSide(null);
        if (!r.ok) say('common.conflict');
      }}
    />
  );

  const view = (old?.row.evaluation ?? c.evaluation).result as CompareView;
  const documents = old?.documents ?? c.documents;
  const second = sideOf(documents, 'b');

  return (
    <ScrollView key={`${old?.row.revision ?? 'now'}`} style={s.fill} contentContainerStyle={{ paddingBottom: 46 }} showsVerticalScrollIndicator={false}>
      <View style={s.header}>
        <View style={s.headerTop}>
          <Pressable testID="back" accessibilityRole="button" accessibilityLabel={t('common.back')} onPress={back} style={s.backCircle} hitSlop={8}>
            <ChevronLeft size={21} color="#FFFFFF" />
          </Pressable>
          <View style={s.butterPill}>
            <Text style={s.butterText}>{t('cases.compareTag').toUpperCase()}</Text>
          </View>
        </View>
        <Text numberOfLines={2} style={s.title}>{title}</Text>
        <View style={s.tabs} accessibilityRole="tablist">
          {(['answer', 'history'] as const).map((key) => {
            const active = tab === key;
            return (
              <Pressable key={key} testID={`view-${key}`} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => { setTab(key); if (key === 'history') setOld(null); }} style={[s.tab, active && s.tabOn]}>
                <Text style={[s.tabText, active && s.tabTextOn]}>{t(`case.${key}`)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={s.body}>
        {old && <Button id="latest" label={t('case.latest')} onPress={() => setOld(null)} />}
        {old && <Notice id="old-version">{t('case.old', { number: old.row.revision })}</Notice>}
        {message && <Notice>{t(message)}</Notice>}

        <ScreenMotion key={`${tab}-${old?.row.revision ?? 'now'}`} direction="up">
          {tab === 'answer' && (
            <View style={{ gap: 13 }}>
              {!second && !old && (
                <Card id="need-second" tone={pair === 'invoice' ? 'card' : 'attention'}>
                  <Strong>{t(pair === 'invoice' ? 'compare.optional' : 'compare.needSecond')}</Strong>
                  <Button id="add-second" quiet={pair === 'invoice'} label={t('compare.addSecond', { what: t(`compare.${pair}.b`) })} disabled={busy} onPress={() => setSide('b')} />
                </Card>
              )}
              <Result view={view} documents={documents} pair={pair} unread={documents.some((d) => d.unread?.length)} />
              <Strong>{t('compare.papers')}</Strong>
              {documents.map((d, i) => (
                <View key={d.id} style={{ gap: 8 }}>
                  <Card title={t(`compare.${pair}.${i ? 'b' : 'a'}`)}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <FileIcon size={16} color={colour.teal} />
                      <Body>{d.title}</Body>
                    </View>
                    {!old && <Button id={`replace-${i ? 'b' : 'a'}`} quiet label={t('compare.replace', { what: t(`compare.${pair}.${i ? 'b' : 'a'}`) })} disabled={busy} onPress={() => setSide(i ? 'b' : 'a')} />}
                  </Card>
                  <FileCard d={d} name={c.files.find((f) => f.id === d.fileId)?.name} />
                </View>
              ))}
              <Body>{date(view.asOf)}</Body>
              {!old && (sure ? (
                <Card tone="errorCard">
                  <Strong>{t('case.deleteAsk')}</Strong>
                  <Row>
                    <Button id="delete-yes" danger label={t('case.deleteYes')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.deleteCase(c.id)); back(); })} />
                    <Button id="delete-no" quiet label={t('common.cancel')} onPress={() => setSure(false)} />
                  </Row>
                </Card>
              ) : <Button id="delete" quiet label={t('case.delete')} onPress={() => setSure(true)} />)}
            </View>
          )}
          {tab === 'history' && (
            <View style={{ gap: 12 }}>
              {rows.map((r) => {
                const v = r.evaluation.result as CompareView;
                return (
                  <Card key={r.revision} id={`version-${r.revision}`} eyebrow={`${t('history.version', { number: r.revision })} · ${date(localDay(r.createdAt))}`}>
                    <Strong>{t(r.note.kind === 'created' ? 'history.created' : 'history.compared')}</Strong>
                    <Body>{v.rows.length ? t('history.compareResult', { agree: v.rows.filter(settled).length, open: v.rows.filter((x) => !settled(x)).length }) : v.invoice ? t(v.invoice.state === 'fits' ? 'bill.fits' : v.invoice.state === 'difference' ? 'bill.difference' : 'bill.none', { amount: v.invoice.difference?.replace('-', '') ?? '' }) : t('compare.waiting')}</Body>
                    {r.revision !== c.revision && <Button id={`version-${r.revision}-open`} quiet label={t('history.open')} onPress={() => work(async () => { const documents = await session.run((v) => v.documentsAt(c.id, r.revision)); setOld({ row: r, documents }); setTab('answer'); })} />}
                  </Card>
                );
              })}
            </View>
          )}
        </ScreenMotion>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.page },
  fill: { flex: 1, backgroundColor: colour.page },
  scroll: { paddingBottom: 28 },
  header: { backgroundColor: colour.teal, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 20, gap: 10, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, ...shadow.deck },
  headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, color: '#CBECE4', marginTop: 4 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.6, color: '#FFFFFF' },
  sub: { fontSize: 14, lineHeight: 20, color: '#D3EFE8' },
  butterPill: { backgroundColor: colour.butter, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 5 },
  butterText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.9, color: colour.butterInk },
  tabs: { flexDirection: 'row', backgroundColor: 'rgba(0,0,0,0.16)', borderRadius: 14, padding: 4, gap: 4, marginTop: 4 },
  tab: { flex: 1, minHeight: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tabOn: { backgroundColor: '#FFFFFF' },
  tabText: { fontSize: 13.5, fontWeight: '700', color: 'rgba(255,255,255,0.85)' },
  tabTextOn: { color: colour.teal, fontWeight: '800' },

  body: { paddingHorizontal: 18, paddingTop: 18, gap: 13 },
  optCard: { flexDirection: 'row', gap: 14, backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colour.line, padding: 16, ...shadow.card },
  optCardOn: { borderColor: colour.teal, backgroundColor: '#F6FBF9' },
  optIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  optTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  optTitle: { fontSize: 17, fontWeight: '800', color: colour.text, flex: 1 },
  checkRing: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: colour.line, alignItems: 'center', justifyContent: 'center' },
  checkRingOn: { backgroundColor: colour.teal, borderColor: colour.teal },
  pairTag: { alignSelf: 'flex-start', backgroundColor: colour.subtle, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 3 },
  pairTagText: { fontSize: 11.5, fontWeight: '700', color: colour.soft },
  optDesc: { fontSize: 13.5, lineHeight: 19, color: colour.soft },

  statStrip: { flexDirection: 'row', gap: 10 },
  statBox: { flex: 1, borderRadius: radius.sm, paddingVertical: 12, alignItems: 'center', gap: 2 },
  statNum: { fontSize: 24, fontWeight: '800' },
  statLbl: { fontSize: 12, fontWeight: '700', color: colour.soft },

  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 12, backgroundColor: colour.card, borderTopWidth: 1, borderTopColor: colour.line, ...shadow.bar },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 10 },
  cancelText: { fontSize: 14.5, fontWeight: '700', color: colour.soft },
  nextBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colour.coral, paddingHorizontal: 22, paddingVertical: 13, borderRadius: radius.pill, ...shadow.fab },
  nextDisabled: { opacity: 0.4, elevation: 0 },
  nextText: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  dim: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  srOnly: { width: 0, height: 0, opacity: 0 },
});

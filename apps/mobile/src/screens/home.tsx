import type { Handoff } from '@unfoldit/core';
import type { AlertGroup, CaseRow, Staged } from '@unfoldit/store';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Route, Tab } from '../App';
import { backup } from '../backup';
import { isPaper, sweep } from '../capture';
import { handoffNews, nextStep, type NextStep } from '../case/plan';
import { isReplay } from '../case/text';
import {
  ArrowRightIcon, BellIcon, BookOpenIcon, BrandMark, CameraIcon,
  ChevronRight, ClockIcon, CompareIcon, FileIcon, FilePlusIcon,
  ImageIcon, NotebookPenIcon, PinIcon, PlusIcon, SearchIcon,
} from '../icons';
import { FadeLift } from '../motion';
import { localDay, lowSpace, session, useApp, useWork } from '../session';
import { colour, radius, shadow } from '../theme';
import { Body, Button, Card, EmptyState, Notice, Row, Status, Tap } from '../ui';
import { updates, useNews } from '../updates';
import { Alerts } from './alerts';
import { useMoment } from './backup';
import { addDemo } from './intake';
import { today, useStepWords } from './plan';
import { DidYouSend } from './replies';
import capture, { type Refused, type Waiting } from '../../modules/vault/src/capture';

const HERO_ART = require('../../assets/hero-banner.jpg');

export const useTitle = () => {
  const { t } = useApp();
  return (c: Pick<CaseRow, 'kind' | 'title' | 'scenarioId'>) =>
    c.kind === 'text' && c.scenarioId && !isReplay(c)
      ? t('demo.survey')
      : c.kind === 'du'
        ? t('home.example.du')
        : c.kind === 'ons'
          ? t('home.example.ons')
          : c.title;
};

const greeting = (hi: boolean) => {
  const h = new Date().getHours();
  if (hi) return h < 12 ? 'सुप्रभात' : h < 17 ? 'नमस्ते' : 'शुभ संध्या';
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

export function CaseCard({ c, go, eyebrow }: { c: CaseRow; go: (r: Route) => void; eyebrow?: string }) {
  const { t, date, language } = useApp(), title = useTitle()(c);
  const state = t(c.attention ? 'cases.state.attention' : 'cases.state.done');
  const tag = t(c.scenarioId ? 'demo.tag' : c.form === 'document' ? 'cases.paperTag' : c.kind === 'compare' ? 'cases.compareTag' : c.kind === 'text' ? 'cases.mineTag' : 'cases.example');
  const changed = t('cases.changed', { date: date(localDay(c.updatedAt)) });
  return (
    <Tap
      id={`case-${c.scenarioId ? 'demo-' : c.form === 'document' ? 'paper-' : ''}${c.kind}`}
      accent={c.attention ? 'attention' : 'good'}
      label={[eyebrow, title, state, tag, c.pinned ? t('cases.pinned') : '', changed].filter(Boolean).join('. ')}
      onPress={() => go({ at: 'case', id: c.id })}
    >
      <View style={s.cardTopRow}>
        <View style={s.tagGroup}>
          {eyebrow && <Text style={s.eyebrowBadge}>{eyebrow.toUpperCase()}</Text>}
          <Text style={s.tagText}>{tag.toUpperCase()}</Text>
        </View>
        {c.pinned && <PinIcon size={14} color={colour.teal} />}
      </View>
      <View style={s.cardMainRow}>
        <View style={s.cardTextCol}>
          <Text numberOfLines={2} style={s.caseTitle}>{title}</Text>
          <View style={s.cardMetaRow}>
            <Status sign={c.attention ? '●' : '✓'} words={state} />
            <Text style={s.metaDate}>{changed}</Text>
          </View>
        </View>
        <View style={eyebrow ? s.openPill : s.arrowCircle}>
          {eyebrow
            ? <Text style={s.openPillText}>{language === 'hi' ? 'खोलें' : 'Open'}</Text>
            : <ArrowRightIcon size={15} color="#FFFFFF" />}
        </View>
      </View>
    </Tap>
  );
}

export function Home({ go, onTab, onGuide }: { go: (r: Route) => void; onTab?: (tab: Tab) => void; onGuide?: () => void }) {
  const { t, date, language } = useApp(), { busy, message, work } = useWork();
  const hi = language === 'hi';
  const [cases, setCases] = useState<CaseRow[] | null>(null);
  const [alerts, setAlerts] = useState<AlertGroup[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Staged<{ text: string }>[]>([]);
  const [waiting, setWaiting] = useState<Waiting[]>([]);
  const [lost, setLost] = useState(false);
  const [refused, setRefused] = useState<Refused | null>(null);
  const [next, setNext] = useState<NextStep | null>(null);
  const [news, setNews] = useState<{ waiting: Handoff[]; stale: string[] }>({ waiting: [], stale: [] });
  const words = useStepWords(), moment = useMoment(), [restored, setRestored] = useState<string | null>(null);

  const load = async () => {
    setRestored((await session.run((v) => v.settings()))['restored'] || null);
    setNext(await session.run((v) => nextStep(v, today())));
    setNews(await session.run(handoffNews));
    setAlerts(await session.run((v) => v.alerts()));
    setMissed([...new Set((await session.run((v) => updates.missed(v))).map((m) => m.caseId))]);
    setDrafts(await session.run((v) => v.staged<{ text: string }>()));
    setCases(await session.run((v) => v.listCases()));
  };
  useEffect(() => { work(load); }, []);
  useNews(() => work(load));
  useEffect(() => {
    const look = () => {
      setWaiting(capture.shares());
      const why = capture.shareRefused();
      if (why) setRefused(why);
    };
    setLost(capture.shareLost());
    look();
    const off = capture.onShare(look);
    return () => off.remove();
  }, []);
  const drop = () => work(async () => { for (const w of capture.shares()) await capture.letGo(w.picked); setWaiting([]); });
  const text = waiting.length > 0 && waiting.every((w) => w.kind === 'text');
  if (!cases) return <View style={s.fill}>{message && <Notice>{t(message)}</Notice>}</View>;

  const openCount = cases.filter((c) => c.attention).length;
  const doneCount = Math.max(0, cases.length - openCount);
  const newest = [...cases].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))[0];
  const pinned = cases.filter((c) => c.pinned && c.id !== newest?.id);
  const open = cases.filter((c) => c.attention && !c.pinned && c.id !== newest?.id);
  const demo = () => work(async () => { const { ons } = await addDemo('check', false); go({ at: 'case', id: ons }); });

  return (
    <ScrollView style={s.fill} contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
      {/* Clean Top Bar: Mascot avatar + greeting + Search & Bell */}
      <View style={s.topBar}>
        <View style={s.topLeft}>
          <View style={s.avatar}><BrandMark size={40} /></View>
          <View>
            <Text style={s.greetSmall}>{greeting(hi)}</Text>
            <Text style={s.greetBrand}>UnfoldIt</Text>
          </View>
        </View>
        <View style={s.topIcons}>
          {onGuide && (
            <Pressable testID="home-guide" accessibilityRole="button" accessibilityLabel={hi ? 'गाइड देखें' : 'App guide'} onPress={onGuide} style={({ pressed }) => [s.iconCircle, pressed && s.dim]}>
              <BookOpenIcon size={18} color={colour.teal} />
            </Pressable>
          )}
          <Pressable accessibilityRole="button" accessibilityLabel={t('cases.search')} onPress={() => onTab?.('cases')} style={({ pressed }) => [s.iconCircle, pressed && s.dim]}>
            <SearchIcon size={19} color={colour.text} />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('updates.title')} onPress={() => onTab?.('updates')} style={({ pressed }) => [s.iconCircle, pressed && s.dim]}>
            <BellIcon size={19} color={colour.text} />
            {openCount > 0 && <View style={s.bellDot} />}
          </Pressable>
        </View>
      </View>

      {/* Beloved Split Stacked Deck Hero */}
      <FadeLift delay={0} style={s.deckRow}>
        <View style={s.deckLeft}>
          <Text style={s.deckHeading}>{t('home.title')}</Text>
          <Text style={s.deckHint}>{hi ? 'अपना कागज़ जोड़ें,\nहर बात जाँचें' : 'Add a document,\ncheck every detail'}</Text>
          <Pressable
            testID="add" accessibilityRole="button" accessibilityLabel={t('home.add')}
            onPress={() => go({ at: 'add' })}
            style={({ pressed }) => [s.addCircle, pressed && s.dim]}
          >
            <PlusIcon size={24} color={colour.text} />
          </Pressable>
          <Text style={s.addLabel}>{hi ? 'नया जोड़ें' : 'Add new'}</Text>
        </View>

        <View style={s.deckRight}>
          <View style={s.ghostBack2} />
          <View style={s.ghostBack1} />
          <Pressable
            accessibilityRole="button"
            onPress={() => (newest ? go({ at: 'case', id: newest.id }) : onTab?.('cases'))}
            style={({ pressed }) => [s.tealDeckCard, pressed && s.dim]}
          >
            <View style={s.deckBadge}><BrandMark size={30} /></View>
            <View style={{ gap: 2 }}>
              <Text style={s.deckCardName}>{hi ? 'आपका फ़ोल्डर' : 'Your Desk'}</Text>
              <Text style={s.deckCardSub}>{hi ? 'सुरक्षित और निजी' : 'Stored on phone'}</Text>
            </View>
            <View style={{ gap: 6, marginTop: 12 }}>
              <Text style={s.deckCardLabel}>{hi ? 'बाकी मामले' : 'OPEN CASES'}</Text>
              <Text style={s.deckBigNum}>{openCount}</Text>
              <View style={s.butterChip}>
                <Text style={s.butterChipText}>
                  {hi ? `${doneCount} / ${cases.length} पूरे` : `${doneCount} of ${cases.length} reviewed`}
                </Text>
              </View>
            </View>
          </Pressable>
        </View>
      </FadeLift>

      {/* Crisp Rounded Category Icon Strip */}
      <FadeLift delay={50}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.catStrip}>
          {([
            ['camera', hi ? 'स्कैन' : 'Scan', CameraIcon, true],
            ['file', hi ? 'PDF' : 'PDF', FilePlusIcon, false],
            ['compare', hi ? 'तुलना' : 'Compare', CompareIcon, false],
            ['text', hi ? 'लेख' : 'Paste', NotebookPenIcon, false],
            ['photos', hi ? 'फ़ोटो' : 'Photos', ImageIcon, false],
          ] as const).map(([key, label, Icon, active]) => (
            <Pressable
              key={key} accessibilityRole="button"
              onPress={() => (key === 'photos' ? go({ at: 'add' }) : go({ at: 'add', quick: key }))}
              style={({ pressed }) => [s.catItem, pressed && s.dim]}
            >
              <View style={[s.catBox, active && s.catBoxActive]}>
                <Icon size={22} color={active ? '#FFFFFF' : colour.text} />
              </View>
              <Text style={[s.catLabel, active && s.catLabelActive]}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </FadeLift>

      {/* Sunrise Editorial Landscape Banner with Floating Status Pill */}
      <FadeLift delay={90}>
        <Pressable
          accessibilityRole="button"
          onPress={() => (next ? go({ at: 'case', id: next.caseId }) : newest ? go({ at: 'case', id: newest.id }) : go({ at: 'add' }))}
          style={({ pressed }) => [s.artCard, pressed && s.dim]}
        >
          <Image source={HERO_ART} style={s.artImage} resizeMode="cover" />
          <View style={s.artFloating}>
            <View style={s.artDot} />
            <View style={{ flex: 1 }}>
              <Text style={s.artFloatEyebrow}>{next ? (hi ? 'अगला कदम' : 'NEXT STEP') : (hi ? 'आज की स्थिति' : 'TODAY')}</Text>
              <Text numberOfLines={1} style={s.artFloatTitle}>
                {next ? words(next.step) : openCount > 0 ? (hi ? `${openCount} मामलों पर ध्यान दें` : `${openCount} items waiting for review`) : (hi ? 'सभी मामले पूरे हैं' : 'Everything looks calm today')}
              </Text>
            </View>
            <ChevronRight size={17} color={colour.text} />
          </View>
        </Pressable>
      </FadeLift>

      {/* Asymmetric 2-Card Spotlight */}
      <FadeLift delay={120} style={s.spotRow}>
        <Pressable
          testID="try-demo" accessibilityRole="button"
          onPress={demo}
          style={({ pressed }) => [s.spotLeft, pressed && s.dim]}
        >
          <View style={{ gap: 4 }}>
            <Text style={s.spotEyebrow}>{hi ? 'डेमो' : 'WALKTHROUGH'}</Text>
            <Text style={s.spotTitle}>{t('demo.try')}</Text>
            <Text numberOfLines={2} style={s.spotSub}>{t('demo.tryText')}</Text>
          </View>
          <View style={s.spotArrow}>
            <ArrowRightIcon size={17} color="#FFFFFF" />
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => go({ at: 'add', quick: 'compare' })}
          style={({ pressed }) => [s.spotRight, pressed && s.dim]}
        >
          <View style={s.spotRightIcon}>
            <CompareIcon size={20} color="#FFFFFF" />
          </View>
          <View style={{ gap: 3 }}>
            <Text style={s.spotRightTitle}>{hi ? 'तुलना\nकरें' : 'Compare\npapers'}</Text>
            <Text style={s.spotRightSub}>{hi ? 'बिल और नियम' : 'Spot diffs fast'}</Text>
          </View>
        </Pressable>
      </FadeLift>

      {message && <Notice>{t(message)}</Notice>}
      {lowSpace() && <Notice id="low-space">{t('home.lowSpace')}</Notice>}
      {restored && (
        <Card id="restored" tone="attention" title={t('backup.restoredTitle')}>
          <Body>{t('backup.restoredText', { date: moment(restored) })}</Body>
          <Button id="restored-seen" quiet label={t('backup.restoredOk')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.set('restored', '')); setRestored(null); })} />
        </Card>
      )}
      {lost && <Notice id="share-lost">{t('paper.lost')}</Notice>}
      {refused && <Notice id="share-refused">{t(`paper.no.${refused}`)}</Notice>}
      {waiting.length > 0 && (
        <Card id="share-waiting" tone="attention" title={t('paper.waiting')}>
          <Body>{t('paper.waitingText')}</Body>
          <Row>
            <Button id="share-add" label={t('paper.waitingAdd')} onPress={() => go(text ? { at: 'add', shared: waiting[0]!.picked } : { at: 'paper' })} />
            <Button id="share-drop" quiet label={t('paper.waitingDrop')} disabled={busy} onPress={drop} />
          </Row>
        </Card>
      )}
      {drafts.map((d) => (
        <Card key={d.id} id="draft" tone="attention" title={t(isPaper(d.payload) ? 'paper.resume' : 'home.resume')}>
          <Body>{t(isPaper(d.payload) ? 'paper.resumeText' : 'home.resumeText', { date: date(localDay(d.createdAt)) })}</Body>
          <Row>
            <Button id="draft-open" label={t('home.resumeOpen')} onPress={() => go({ at: isPaper(d.payload) ? 'paper' : 'add', draftId: d.id })} />
            <Button id="draft-drop" quiet label={t('home.resumeDrop')} disabled={busy} onPress={() => work(async () => { await session.run((v) => v.cancelStaged(d.id)); await session.run(sweep); await load(); })} />
          </Row>
        </Card>
      ))}
      {news.waiting.slice(0, 1).map((h) => <DidYouSend key={h.id} handoff={h} done={() => work(load)} />)}
      {news.stale.slice(0, 3).map((id) => <Tap key={id} id="home-stale" tone="attention" label={t('home.stale')} onPress={() => go({ at: 'case', id })}><Status sign="!" words={t('home.stale')} /></Tap>)}

      <Alerts groups={alerts} go={go} />
      {missed.length > 0 && <Notice id="missed">{t('watch.missedHome', { count: missed.length })}</Notice>}
      {cases.filter((c) => missed.includes(c.id)).slice(0, 5).map((c) => <CaseCard key={`missed-${c.id}`} c={c} go={go} />)}

      {newest && (
        <FadeLift delay={160} style={{ gap: 10 }}>
          <Pressable accessibilityRole="button" onPress={() => onTab?.('cases')} style={s.sectionHead}>
            <View>
              <Text style={s.sectionTitle}>{t('home.continue')}</Text>
              <Text style={s.sectionSub}>{hi ? 'हाल में देखे गए मामले' : 'Pick up where you left off'}</Text>
            </View>
            <ArrowRightIcon size={20} color={colour.text} />
          </Pressable>
          <CaseCard c={newest} go={go} eyebrow={t('home.continue')} />
        </FadeLift>
      )}

      {open.length > 0 && (
        <FadeLift delay={190} style={{ gap: 10 }}>
          <View style={s.sectionHead}>
            <View>
              <Text style={s.sectionTitle}>{t('home.questions')}</Text>
              <Text style={s.sectionSub}>{hi ? `${open.length} मामले बाकी हैं` : `${open.length} waiting for you`}</Text>
            </View>
            <ClockIcon size={18} color={colour.attentionAccent} />
          </View>
          {open.slice(0, 5).map((c) => <CaseCard key={c.id} c={c} go={go} />)}
        </FadeLift>
      )}

      {pinned.length > 0 && (
        <FadeLift delay={220} style={{ gap: 10 }}>
          <Text style={s.sectionTitle}>{t('home.pinned')}</Text>
          {pinned.map((c) => <CaseCard key={c.id} c={c} go={go} />)}
        </FadeLift>
      )}

      {!cases.length && (
        <Card>
          <EmptyState
            icon={<FileIcon size={26} color={colour.teal} />}
            title={t('home.emptyTitle')}
            subtitle={t('home.empty')}
            action={!backup.on ? <Button id="home-restore" quiet label={t('backup.restore')} onPress={() => go({ at: 'backup' })} /> : undefined}
          />
          <Text testID="home-empty" style={s.srOnly}>{t('home.empty')}</Text>
        </Card>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colour.page },
  scroll: { paddingHorizontal: 18, paddingTop: 12, paddingBottom: 46, gap: 17 },

  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 4 },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colour.card, borderWidth: 1.5, borderColor: colour.line, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', ...shadow.card },
  greetSmall: { fontSize: 12, fontWeight: '500', color: colour.muted },
  greetBrand: { fontSize: 16.5, fontWeight: '800', letterSpacing: -0.3, color: colour.text },
  topIcons: { flexDirection: 'row', gap: 8 },
  iconCircle: { width: 42, height: 42, borderRadius: 21, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  bellDot: { position: 'absolute', top: 9, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: colour.coral, borderWidth: 1.5, borderColor: '#FFFFFF' },

  deckRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 2 },
  deckLeft: { flex: 0.95, alignItems: 'flex-start', gap: 8 },
  deckHeading: { fontSize: 27, lineHeight: 33, fontWeight: '800', letterSpacing: -0.7, color: colour.text },
  deckHint: { fontSize: 13.5, lineHeight: 19, color: colour.soft },
  addCircle: { width: 54, height: 54, borderRadius: 27, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, alignItems: 'center', justifyContent: 'center', marginTop: 10, ...shadow.card },
  addLabel: { fontSize: 12.5, fontWeight: '700', color: colour.text, paddingLeft: 2 },

  deckRight: { flex: 1.15, position: 'relative', paddingBottom: 12, paddingRight: 4 },
  ghostBack2: { position: 'absolute', left: 24, right: 14, bottom: 0, height: 32, borderRadius: 22, backgroundColor: '#F6CFD6' },
  ghostBack1: { position: 'absolute', left: 12, right: 8, bottom: 6, height: 36, borderRadius: 22, backgroundColor: '#D9E5F2' },
  tealDeckCard: { backgroundColor: colour.teal, borderRadius: 24, padding: 18, gap: 10, ...shadow.deck },
  deckBadge: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  deckCardName: { fontSize: 16.5, fontWeight: '800', color: '#FFFFFF' },
  deckCardSub: { fontSize: 12, color: '#C6EAE1' },
  deckCardLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 1.1, color: '#BCE6DC' },
  deckBigNum: { fontSize: 38, lineHeight: 42, fontWeight: '800', letterSpacing: -1, color: '#FFFFFF' },
  butterChip: { alignSelf: 'flex-start', backgroundColor: colour.butter, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  butterChipText: { fontSize: 11.5, fontWeight: '800', color: colour.butterInk },

  catStrip: { flexDirection: 'row', gap: 12, paddingVertical: 2, paddingRight: 12 },
  catItem: { alignItems: 'center', gap: 6, width: 64 },
  catBox: { width: 58, height: 58, borderRadius: 18, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  catBoxActive: { backgroundColor: colour.forest, borderColor: colour.forest },
  catLabel: { fontSize: 12, fontWeight: '600', color: colour.soft },
  catLabelActive: { color: colour.text, fontWeight: '800' },

  artCard: { borderRadius: radius.xl, overflow: 'hidden', height: 152, backgroundColor: colour.sand, ...shadow.card },
  artImage: { width: '100%', height: '100%' },
  artFloating: {
    position: 'absolute', left: 14, right: 14, top: 14,
    backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 18,
    paddingHorizontal: 14, paddingVertical: 11,
    flexDirection: 'row', alignItems: 'center', gap: 10, ...shadow.card,
  },
  artDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colour.coral },
  artFloatEyebrow: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9, color: colour.attentionAccent },
  artFloatTitle: { fontSize: 14.5, fontWeight: '700', color: colour.text },

  spotRow: { flexDirection: 'row', gap: 11 },
  spotLeft: { flex: 1.35, backgroundColor: colour.sandCard, borderRadius: radius.xl, borderWidth: 1, borderColor: colour.line, padding: 16, justifyContent: 'space-between', minHeight: 138, ...shadow.card },
  spotEyebrow: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1.0, color: colour.teal },
  spotTitle: { fontSize: 19, fontWeight: '800', letterSpacing: -0.4, color: colour.text },
  spotSub: { fontSize: 12.5, lineHeight: 17, color: colour.soft },
  spotArrow: { width: 36, height: 36, borderRadius: 18, backgroundColor: colour.forest, alignItems: 'center', justifyContent: 'center', marginTop: 8 },

  spotRight: { flex: 0.95, backgroundColor: colour.forest, borderRadius: radius.xl, padding: 16, justifyContent: 'space-between', minHeight: 138, ...shadow.deck },
  spotRightIcon: { width: 36, height: 36, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  spotRightTitle: { fontSize: 18, lineHeight: 22, fontWeight: '800', letterSpacing: -0.3, color: '#FFFFFF' },
  spotRightSub: { fontSize: 12, color: '#B5D1C3' },

  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 2 },
  sectionTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.45, color: colour.text },
  sectionSub: { fontSize: 13, color: colour.soft, marginTop: 1 },

  cardTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  tagGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyebrowBadge: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9, color: colour.teal },
  tagText: { fontSize: 10.5, fontWeight: '700', letterSpacing: 0.8, color: colour.muted },
  cardMainRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardTextCol: { flex: 1, gap: 8 },
  caseTitle: { fontSize: 17, lineHeight: 23, fontWeight: '700', letterSpacing: -0.25, color: colour.text },
  cardMetaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  metaDate: { fontSize: 12.5, fontWeight: '500', color: colour.muted },
  openPill: { backgroundColor: colour.coral, borderRadius: radius.pill, paddingHorizontal: 14, paddingVertical: 8 },
  openPillText: { fontSize: 12.5, fontWeight: '800', color: '#FFFFFF' },
  arrowCircle: { width: 34, height: 34, borderRadius: 17, backgroundColor: colour.coral, alignItems: 'center', justifyContent: 'center' },

  dim: { opacity: 0.84, transform: [{ scale: 0.975 }] },
  srOnly: { width: 0, height: 0, opacity: 0 },
});

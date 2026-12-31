/** Friendly first-time guided tour + live step-by-step coach bar for hackathon judges and new users. */
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  ArrowRightIcon, BookOpenIcon, BrandMark, CameraIcon, CheckIcon, ChevronLeft,
  ChevronRight, CloseIcon, CompareIcon, FileIcon, LockIcon, RefreshIcon,
  ScanIcon, ShieldIcon, TypeIcon,
} from '../icons';
import { useApp } from '../session';
import { colour, radius, shadow } from '../theme';

export type CoachStep = 0 | 1 | 2 | 3;

interface Slide {
  badge: { en: string; hi: string };
  title: { en: string; hi: string };
  body: { en: string; hi: string };
  kind: 'welcome' | 'scan' | 'proof' | 'updates' | 'privacy';
}

const SLIDES: readonly Slide[] = [
  {
    badge: { en: 'WELCOME', hi: 'स्वागत है' },
    title: { en: 'Papers, made simple', hi: 'हर कागज़, आसान शब्दों में' },
    body: {
      en: 'Scan any bill, notice, or letter. UnfoldIt finds the dates, checks the facts, and explains what to do next.',
      hi: 'कोई भी बिल, नोटिस या चिट्ठी स्कैन करें। UnfoldIt तारीखें ढूँढता है, बातें जाँचता है और अगला कदम बताता है।',
    },
    kind: 'welcome',
  },
  {
    badge: { en: 'STEP 1 · ADD', hi: 'चरण 1 · जोड़ें' },
    title: { en: 'Scan or pick any paper', hi: 'कागज़ स्कैन करें या चुनें' },
    body: {
      en: 'Tap the coral button at the bottom anytime to take a photo, upload a PDF, compare two papers, or open a sample.',
      hi: 'नीचे लाल बटन दबाकर फ़ोटो लें, PDF चुनें, दो कागज़ मिलाएँ या तैयार उदाहरण खोलें।',
    },
    kind: 'scan',
  },
  {
    badge: { en: 'STEP 2 · PROOF', hi: 'चरण 2 · प्रमाण' },
    title: { en: 'Answers with proof', hi: 'हर जवाब, सही पंक्ति के साथ' },
    body: {
      en: 'Every result shows why it says so and opens the exact line on the original notice so you can verify it yourself.',
      hi: 'हर नतीजा कारण बताता है और असली पन्ने की ठीक वही पंक्ति खोलता है।',
    },
    kind: 'proof',
  },
  {
    badge: { en: 'STEP 3 · LIVE DEMO', hi: 'चरण 3 · लाइव डेमो' },
    title: { en: 'Watch updates & timelines', hi: 'बदलाव और समय-रेखा देखें' },
    body: {
      en: 'Check when refunds change, plan reminders, and tap Load next update inside a Demo case to watch answers update live.',
      hi: 'तारीखें देखें, रिमाइंडर बनाएँ और डेमो केस में अगला अपडेट लोड करके लाइव बदलाव देखें।',
    },
    kind: 'updates',
  },
  {
    badge: { en: 'STEP 4 · TRUST', hi: 'चरण 4 · भरोसा' },
    title: { en: 'Private & honest by design', hi: 'पूरी तरह निजी और भरोसेमंद' },
    body: {
      en: 'Everything stays encrypted on this phone with no account needed. Replay this guide anytime from Home or Settings.',
      hi: 'सब कुछ इसी फ़ोन पर एन्क्रिप्टेड रहता है। इस गाइड को कभी भी होम या सेटिंग से दोबारा देखें।',
    },
    kind: 'privacy',
  },
];

function SlideVisual({ kind, hi }: { kind: Slide['kind']; hi: boolean }) {
  if (kind === 'welcome') {
    return (
      <View style={v.welcomeBox}>
        <View style={v.mascotRing}>
          <BrandMark size={86} />
        </View>
        <Text style={v.welcomeBrand}>UnfoldIt</Text>
        <View style={v.trustRow}>
          {[
            { icon: <LockIcon size={12} color={colour.goodText} />, label: hi ? 'कोई लॉगिन नहीं' : 'No login' },
            { icon: <ShieldIcon size={12} color={colour.goodText} />, label: hi ? 'फ़ोन पर सुरक्षित' : 'On this phone' },
            { icon: <BookOpenIcon size={12} color={colour.goodText} />, label: hi ? 'हिंदी · English' : 'EN · HI' },
          ].map((item) => (
            <View key={item.label} style={v.trustPill}>
              {item.icon}
              <Text style={v.trustText}>{item.label}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  }

  if (kind === 'scan') {
    return (
      <View style={v.mockCard}>
        <View style={v.scanGrid}>
          {[
            { icon: <CameraIcon size={19} color={colour.teal} />, bg: colour.good, label: hi ? 'फ़ोटो' : 'Photo' },
            { icon: <FileIcon size={19} color={colour.sky} />, bg: colour.skyBg, label: 'PDF' },
            { icon: <CompareIcon size={19} color={colour.attentionAccent} />, bg: colour.attention, label: hi ? 'तुलना' : 'Compare' },
            { icon: <TypeIcon size={19} color={colour.indigo} />, bg: colour.indigoBg, label: hi ? 'पेस्ट' : 'Paste' },
          ].map((t) => (
            <View key={t.label} style={v.scanTile}>
              <View style={[v.scanTileIcon, { backgroundColor: t.bg }]}>{t.icon}</View>
              <Text style={v.scanTileLabel}>{t.label}</Text>
            </View>
          ))}
        </View>
        <View style={v.mockNav}>
          <View style={v.mockNavLine} />
          <View style={v.mockFab}>
            <ScanIcon size={20} color="#FFFFFF" />
          </View>
          <View style={v.mockNavLine} />
        </View>
        <Text style={v.mockHint}>{hi ? 'यहाँ से कभी भी कागज़ जोड़ें' : 'Tap this coral button anytime'}</Text>
      </View>
    );
  }

  if (kind === 'proof') {
    return (
      <View style={v.mockCard}>
        <View style={v.proofHero}>
          <Text style={v.proofEyebrow}>{hi ? '18 दिसंबर 2026 को' : 'IF YOU WITHDRAW ON 18 DEC'}</Text>
          <Text style={v.proofBig}>50% or 100%</Text>
          <View style={v.proofBullets}>
            <View style={v.bulletRow}>
              <View style={[v.bulletDot, { backgroundColor: colour.attentionAccent }]} />
              <Text style={v.bulletText}>{hi ? '10 दिसंबर लागू हो तो 50%' : '50% if 10 Dec date applies'}</Text>
            </View>
            <View style={v.bulletRow}>
              <View style={[v.bulletDot, { backgroundColor: colour.teal }]} />
              <Text style={v.bulletText}>{hi ? '20 दिसंबर लागू हो तो 100%' : '100% if 20 Dec date applies'}</Text>
            </View>
          </View>
        </View>
        <View style={v.quotePreview}>
          <Text style={v.quotePreviewText}>
            {hi ? '“Programmes (Phase I) ... extended till Sunday, December 20, 2026.”' : '“...extended till Sunday, December 20, 2026.”'}
          </Text>
          <View style={v.quoteLink}>
            <Text style={v.quoteLinkText}>{hi ? 'पन्ना खोलें' : 'Open the page at this line'}</Text>
            <ChevronRight size={13} color={colour.teal} />
          </View>
        </View>
      </View>
    );
  }

  if (kind === 'updates') {
    return (
      <View style={v.mockCard}>
        <View style={v.demoMockBar}>
          <View style={v.demoMockLeft}>
            <View style={v.demoMockDot} />
            <Text style={v.demoMockTitle}>{hi ? 'डेमो केस' : 'Demo case'}</Text>
          </View>
          <View style={v.demoMockBtn}>
            <RefreshIcon size={11} color="#FFFFFF" />
            <Text style={v.demoMockBtnText}>{hi ? 'अगला अपडेट' : 'Load next update'}</Text>
          </View>
        </View>
        <View style={v.schedPreview}>
          {[
            { d: hi ? '25 नवंबर से' : 'From 25 Nov', p: '100%', bg: colour.good, ink: colour.goodText },
            { d: hi ? '21 दिसंबर से' : 'From 21 Dec', p: '50%', bg: colour.butter, ink: colour.butterInk },
            { d: hi ? '5 जनवरी से' : 'From 5 Jan', p: '0%', bg: colour.errorCard, ink: colour.error },
          ].map((r, i) => (
            <View key={r.d} style={[v.schedRow, i > 0 && v.schedBorder]}>
              <Text style={v.schedDate}>{r.d}</Text>
              <View style={[v.schedPill, { backgroundColor: r.bg }]}>
                <Text style={[v.schedPillText, { color: r.ink }]}>{r.p}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <View style={v.mockCard}>
      {[
        { title: hi ? 'अंदाज़ा नहीं लगाता' : 'Refuses to guess', sub: hi ? 'सबूत न हो तो साफ़ बताता है' : 'Says when a date or fact is unclear', bg: colour.good, color: colour.teal },
        { title: hi ? 'आपकी मंज़ूरी के बाद ही' : 'You stay in control', sub: hi ? 'कोई बदलाव या संदेश अपने आप नहीं' : 'Nothing changes or sends automatically', bg: colour.attention, color: colour.attentionText },
        { title: hi ? 'फ़ोन पर एन्क्रिप्टेड' : 'Encrypted locally', sub: hi ? 'फ़िंगरप्रिंट लॉक और रिकवरी कोड उपलब्ध' : 'App Lock & recovery code in Settings', bg: colour.skyBg, color: colour.sky },
      ].map((item, idx) => (
        <View key={item.title} style={[v.checkRow, idx > 0 && v.schedBorder]}>
          <View style={[v.checkBadge, { backgroundColor: item.bg }]}>
            <CheckIcon size={14} color={item.color} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={v.checkTitle}>{item.title}</Text>
            <Text style={v.checkSub}>{item.sub}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

/** Full-screen visual first-time walkthrough deck. */
export function GuidedTour({ onSkip, onStartLive }: { onSkip: () => void; onStartLive: () => void }) {
  const { language } = useApp();
  const hi = language === 'hi';
  const [idx, setIdx] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;
  const shift = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    fade.setValue(0);
    shift.setValue(18);
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 280, useNativeDriver: true }),
      Animated.spring(shift, { toValue: 0, friction: 8, tension: 80, useNativeDriver: true }),
    ]).start();
  }, [idx, fade, shift]);

  const slide = SLIDES[idx]!;
  const isLast = idx === SLIDES.length - 1;

  return (
    <View style={s.screen}>
      <View style={s.topRow}>
        <View style={s.progressRow}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[s.dot, i === idx && s.dotActive, i < idx && s.dotDone]} />
          ))}
        </View>
        <Pressable accessibilityRole="button" onPress={onSkip} style={({ pressed }) => [s.skipBtn, pressed && s.dim]} hitSlop={8}>
          <Text style={s.skipText}>{hi ? 'छोड़ें' : 'Skip'}</Text>
        </Pressable>
      </View>

      <ScrollView style={s.fill} contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
        <Animated.View style={[s.cardStage, { opacity: fade, transform: [{ translateY: shift }] }]}>
          <SlideVisual kind={slide.kind} hi={hi} />
          <View style={s.copyBlock}>
            <View style={s.badge}>
              <Text style={s.badgeText}>{hi ? slide.badge.hi : slide.badge.en}</Text>
            </View>
            <Text accessibilityRole="header" style={s.title}>{hi ? slide.title.hi : slide.title.en}</Text>
            <Text style={s.desc}>{hi ? slide.body.hi : slide.body.en}</Text>
          </View>
        </Animated.View>
      </ScrollView>

      <View style={s.bottomBar}>
        {isLast ? (
          <View style={s.lastActions}>
            <Pressable
              testID="tour-start-demo" accessibilityRole="button" onPress={onStartLive}
              style={({ pressed }) => [s.ctaCoral, pressed && s.dim]}
            >
              <Text style={s.ctaText}>{hi ? 'लाइव गाइड शुरू करें' : 'Start live guided tour'}</Text>
              <ArrowRightIcon size={17} color="#FFFFFF" />
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onSkip} style={({ pressed }) => [s.ghostLink, pressed && s.dim]}>
              <Text style={s.ghostLinkText}>{hi ? 'अपने आप देखें' : 'Explore on my own'}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={s.navRow}>
            {idx > 0 ? (
              <Pressable accessibilityRole="button" onPress={() => setIdx((n) => Math.max(0, n - 1))} style={({ pressed }) => [s.backBtn, pressed && s.dim]}>
                <ChevronLeft size={19} color={colour.text} />
              </Pressable>
            ) : <View style={s.backSpacer} />}
            <Pressable
              testID="tour-next" accessibilityRole="button" onPress={() => setIdx((n) => Math.min(SLIDES.length - 1, n + 1))}
              style={({ pressed }) => [s.ctaTeal, pressed && s.dim]}
            >
              <Text style={s.ctaText}>{hi ? 'आगे' : 'Next'}</Text>
              <ArrowRightIcon size={17} color="#FFFFFF" />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const COACH_COPY: Record<CoachStep, { title: { en: string; hi: string }; body: { en: string; hi: string } }> = {
  0: {
    title: { en: 'Start on Home', hi: 'होम स्क्रीन से शुरुआत' },
    body: {
      en: 'See open cases here, or tap the coral Scan button below to add a paper. Press Next to view the demo list.',
      hi: 'यहाँ आपके केस दिखते हैं। कागज़ जोड़ने के लिए नीचे लाल बटन दबाएँ, या केस देखने के लिए आगे दबाएँ।',
    },
  },
  1: {
    title: { en: 'Open DU admission withdrawal', hi: 'DU admission withdrawal खोलें' },
    body: {
      en: 'Tap the DU sample case to inspect a real multi-notice example, or press Next to open it for you.',
      hi: 'असली नोटिस वाला उदाहरण देखने के लिए DU केस दबाएँ, या आगे दबाकर सीधे खोलें।',
    },
  },
  2: {
    title: { en: 'Try all four tabs', hi: 'चारों टैब आज़माएँ' },
    body: {
      en: 'Answer Yes / No, check Evidence quotes, view the color-coded Plan, and tap Load next update to test live changes.',
      hi: 'हाँ/नहीं चुनें, प्रमाण में असली पंक्ति देखें, Plan की समय-रेखा देखें और अगला अपडेट लोड करें।',
    },
  },
  3: {
    title: { en: 'Privacy & replay anytime', hi: 'सुरक्षा और गाइड' },
    body: {
      en: 'Switch English or Hindi, turn on fingerprint App Lock, or replay this guide anytime right here.',
      hi: 'यहाँ भाषा बदलें, फ़िंगरप्रिंट लॉक चालू करें या कभी भी गाइड दोबारा चलाएँ।',
    },
  },
};

/** Compact floating coach strip that guides judges across the real live app screens. */
export function CoachBar({ step, onNext, onClose }: { step: CoachStep; onNext: () => void; onClose: () => void }) {
  const { language } = useApp();
  const hi = language === 'hi';
  const copy = COACH_COPY[step];
  const last = step === 3;
  return (
    <View style={c.wrap}>
      <View style={c.top}>
        <View style={c.pill}>
          <Text style={c.pillText}>{`${hi ? 'गाइड' : 'GUIDE'} ${step + 1}/4`}</Text>
        </View>
        <Text numberOfLines={1} style={c.title}>{hi ? copy.title.hi : copy.title.en}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close guide" onPress={onClose} style={c.closeBtn} hitSlop={8}>
          <CloseIcon size={14} color="rgba(255,255,255,0.85)" />
        </Pressable>
      </View>
      <View style={c.bottom}>
        <Text style={c.body}>{hi ? copy.body.hi : copy.body.en}</Text>
        <Pressable accessibilityRole="button" onPress={onNext} style={({ pressed }) => [c.nextBtn, pressed && s.dim]}>
          <Text style={c.nextText}>{last ? (hi ? 'हो गया' : 'Done') : (hi ? 'आगे' : 'Next')}</Text>
          {!last && <ArrowRightIcon size={13} color={colour.forest} />}
        </Pressable>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.page },
  fill: { flex: 1 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 8 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#DDD7CA' },
  dotActive: { width: 26, backgroundColor: colour.teal },
  dotDone: { backgroundColor: '#8BC9BC' },
  skipBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, backgroundColor: colour.sand },
  skipText: { fontSize: 13.5, fontWeight: '700', color: colour.soft },

  body: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 14 },
  cardStage: { gap: 28 },
  copyBlock: { alignItems: 'center', gap: 10, paddingHorizontal: 6 },
  badge: { backgroundColor: colour.butter, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4.5 },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.9, color: colour.butterInk },
  title: { fontSize: 28, lineHeight: 34, fontWeight: '800', letterSpacing: -0.6, color: colour.text, textAlign: 'center' },
  desc: { fontSize: 15.5, lineHeight: 23, color: colour.soft, textAlign: 'center', maxWidth: 330 },

  bottomBar: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  backBtn: { width: 52, height: 52, borderRadius: 16, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, alignItems: 'center', justifyContent: 'center' },
  backSpacer: { width: 0 },
  ctaTeal: { flex: 1, height: 52, borderRadius: 16, backgroundColor: colour.teal, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, ...shadow.card },
  lastActions: { gap: 10 },
  ctaCoral: { height: 54, borderRadius: 16, backgroundColor: colour.coral, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, ...shadow.fab },
  ctaText: { fontSize: 16, fontWeight: '800', color: '#FFFFFF' },
  ghostLink: { alignItems: 'center', paddingVertical: 8 },
  ghostLinkText: { fontSize: 14.5, fontWeight: '700', color: colour.soft },
  dim: { opacity: 0.78 },
});

const v = StyleSheet.create({
  welcomeBox: { alignItems: 'center', gap: 14, paddingVertical: 22 },
  mascotRing: { width: 124, height: 124, borderRadius: 38, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colour.line, ...shadow.deck },
  welcomeBrand: { fontSize: 24, fontWeight: '800', letterSpacing: -0.5, color: colour.forest },
  trustRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 2 },
  trustPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colour.good, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6 },
  trustText: { fontSize: 12, fontWeight: '700', color: colour.goodText },

  mockCard: { backgroundColor: colour.card, borderRadius: radius.xl, borderWidth: 1, borderColor: colour.line, padding: 18, gap: 14, ...shadow.card },
  scanGrid: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  scanTile: { flex: 1, alignItems: 'center', gap: 6 },
  scanTileIcon: { width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  scanTileLabel: { fontSize: 12, fontWeight: '700', color: colour.text },
  mockNav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, paddingTop: 4 },
  mockNavLine: { flex: 1, height: 10, borderRadius: 5, backgroundColor: colour.track },
  mockFab: { width: 52, height: 52, borderRadius: 26, backgroundColor: colour.coral, alignItems: 'center', justifyContent: 'center', ...shadow.fab },
  mockHint: { fontSize: 12, fontWeight: '700', color: colour.coral, textAlign: 'center', marginTop: -4 },

  proofHero: { backgroundColor: '#FFF7E2', borderRadius: 16, borderWidth: 1, borderColor: colour.attentionBorder, padding: 14, gap: 8 },
  proofEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 0.9, color: colour.attentionText },
  proofBig: { fontSize: 26, fontWeight: '800', letterSpacing: -0.6, color: colour.text },
  proofBullets: { gap: 5 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bulletDot: { width: 6, height: 6, borderRadius: 3 },
  bulletText: { fontSize: 13, fontWeight: '600', color: colour.text },
  quotePreview: { borderLeftWidth: 3, borderLeftColor: colour.teal, backgroundColor: colour.subtle, borderTopRightRadius: 10, borderBottomRightRadius: 10, padding: 11, gap: 6 },
  quotePreviewText: { fontSize: 13, lineHeight: 18, color: colour.text },
  quoteLink: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  quoteLinkText: { fontSize: 12.5, fontWeight: '700', color: colour.teal },

  demoMockBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colour.honey, borderWidth: 1, borderColor: colour.attentionBorder, borderRadius: 12, paddingHorizontal: 11, paddingVertical: 8 },
  demoMockLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  demoMockDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colour.attentionAccent },
  demoMockTitle: { fontSize: 12.5, fontWeight: '800', color: colour.attentionText },
  demoMockBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: colour.teal, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  demoMockBtnText: { fontSize: 11.5, fontWeight: '800', color: '#FFFFFF' },
  schedPreview: { gap: 0 },
  schedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 10 },
  schedBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colour.line },
  schedDate: { fontSize: 14, fontWeight: '600', color: colour.text },
  schedPill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  schedPillText: { fontSize: 12.5, fontWeight: '800' },

  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  checkBadge: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  checkTitle: { fontSize: 14.5, fontWeight: '800', color: colour.text },
  checkSub: { fontSize: 12.5, lineHeight: 17, color: colour.soft },
});

const c = StyleSheet.create({
  wrap: { marginHorizontal: 12, marginTop: 6, marginBottom: 4, backgroundColor: colour.forest, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 11, gap: 7, ...shadow.deck },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: { backgroundColor: colour.butter, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2.5 },
  pillText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.7, color: colour.butterInk },
  title: { flex: 1, fontSize: 14, fontWeight: '800', color: '#FFFFFF' },
  closeBtn: { width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  body: { flex: 1, fontSize: 12.5, lineHeight: 17.5, color: 'rgba(255,255,255,0.86)' },
  nextBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#FFFFFF', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  nextText: { fontSize: 12.5, fontWeight: '800', color: colour.forest },
});

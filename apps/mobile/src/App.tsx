import { EngineScreen, ProofScreen } from '#diagnostics';
import * as SecureStore from 'expo-secure-store';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { followBackup } from './backup';
import { sweep } from './capture';
import { refreshPlans } from './case/plan';
import { waitingAll, waitingExport } from './export';
import type { Key } from './i18n';
import { BrandMark, CasesIcon, HomeIcon, ScanIcon, SettingsIcon, UpdatesIcon } from './icons';
import { ScreenMotion } from './motion';
import { waitingFile } from './office';
import { syncReminders } from './reminders';
import { BackupScreen } from './screens/backup';
import { CaseScreen } from './screens/case';
import { Cases } from './screens/cases';
import { Home } from './screens/home';
import { Intake, addDemo, type QuickStart } from './screens/intake';
import { PaperIntake } from './screens/paper';
import { Settings } from './screens/settings';
import { CoachBar, GuidedTour, type CoachStep } from './screens/tour';
import { BrokenScreen, LockedScreen, ProtectAgain } from './screens/unlock';
import { UpdatesScreen } from './screens/updates';
import { AppProvider, session, useApp, useSession } from './session';
import { colour, radius, shadow } from './theme';
import { Roomy } from './ui';
import { followBackground, reviewAfterUnlock, savePublic } from './updates';
import { followWebWatches } from './web-watching';
import native from '../modules/vault/src';

const LEFT_TABS = ['home', 'cases'] as const;
const RIGHT_TABS = ['updates', 'settings'] as const;
export type Tab = 'home' | 'cases' | 'updates' | 'settings';
export type Route =
  | { at: 'case'; id: string }
  | { at: 'add'; draftId?: string; shared?: string; file?: true; quick?: QuickStart }
  | { at: 'paper'; draftId?: string }
  | { at: 'backup' }
  | { at: 'proof' }
  | { at: 'engine' };

export const App = () => <SafeAreaProvider><AppProvider><Frame /></AppProvider></SafeAreaProvider>;

/** Warm, cute loading screen & privacy veil matching the mascot icon. */
function LaunchCover({ starting }: { starting: boolean }) {
  const pop = useRef(new Animated.Value(0.86)).current;
  const bob = useRef(new Animated.Value(0)).current;
  const d1 = useRef(new Animated.Value(0.35)).current;
  const d2 = useRef(new Animated.Value(0.35)).current;
  const d3 = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 6, tension: 65, useNativeDriver: true }).start();
    const bobLoop = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: -6, duration: 950, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 950, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    const dotWave = (v: Animated.Value, delay: number) => Animated.loop(Animated.sequence([
      Animated.delay(delay),
      Animated.timing(v, { toValue: 1, duration: 360, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.3, duration: 360, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.delay(240),
    ]));
    const loops = [bobLoop, dotWave(d1, 0), dotWave(d2, 160), dotWave(d3, 320)];
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [pop, bob, d1, d2, d3]);

  return (
    <View style={s.cover}>
      <Animated.View style={[s.mascotWrap, { transform: [{ scale: pop }, { translateY: bob }] }]}>
        <BrandMark size={108} />
      </Animated.View>
      <Text accessibilityRole="header" style={s.coverName}>UnfoldIt</Text>
      {starting && (
        <View style={s.dots}>
          {[d1, d2, d3].map((v, i) => (
            <Animated.View key={i} style={[s.dot, { backgroundColor: i === 1 ? colour.coral : colour.teal, opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0.3, 1], outputRange: [0.75, 1.1] }) }] }]} />
          ))}
        </View>
      )}
    </View>
  );
}

function Frame() {
  const { covered } = useApp(), { phase, generation } = useSession(), { fontScale } = useWindowDimensions(), [, redraw] = useState(0);
  useEffect(() => { savePublic().catch(() => undefined); const again = () => redraw((n) => n + 1), offs = [reviewAfterUnlock(again), followBackground(again), followWebWatches()]; return () => { for (const off of offs) off(); }; }, []);
  const showCover = covered || phase.at === 'starting';
  return (
    <Roomy.Provider value={fontScale >= 1.4}>
      <StatusBar style="dark" />
      <SafeAreaView style={s.screen} edges={['top', 'left', 'right', 'bottom']}>
        <View style={[s.fill, covered && s.hidden]} importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}>
          {phase.at === 'locked' && <LockedScreen problem={phase.problem} />}
          {phase.at === 'broken' && <BrokenScreen why={phase.why} />}
          {phase.at === 'open' && (phase.mustProtect ? <ProtectAgain key={generation} /> : <Open key={generation} />)}
        </View>
        {showCover && <LaunchCover starting={phase.at === 'starting'} />}
      </SafeAreaView>
    </Roomy.Provider>
  );
}

function TabGlyph({ name, active }: { name: Tab; active: boolean }) {
  const color = active ? colour.text : colour.muted;
  if (name === 'home') return <HomeIcon size={21} color={active ? colour.teal : color} filled={active} />;
  if (name === 'cases') return <CasesIcon size={21} color={active ? colour.teal : color} filled={active} />;
  if (name === 'updates') return <UpdatesIcon size={21} color={active ? colour.teal : color} />;
  return <SettingsIcon size={21} color={active ? colour.teal : color} />;
}

function Open() {
  const { t } = useApp(), { fontScale } = useWindowDimensions();
  const [tab, setTab] = useState<Tab>(() => (native.noticeTapped() ? 'updates' : (native.reminderTapped(), 'home')));
  const [route, setRoute] = useState<Route | null>(() => {
    const id = waitingExport(), file = waitingFile();
    return file ? ('caseId' in file ? { at: 'case', id: file.caseId } : { at: 'add', file: true }) : id ? { at: 'case', id } : waitingAll() ? { at: 'backup' } : null;
  });
  const [showTour, setShowTour] = useState<boolean>(() => {
    try { return SecureStore.getItem('tour.seen') !== 'yes'; } catch { return false; }
  });
  const [coach, setCoach] = useState<CoachStep | null>(null);
  const back = useCallback(() => setRoute(null), []);
  const switchTab = useCallback((next: Tab) => { setTab(next); setRoute(null); }, []);
  const markTourSeen = () => { try { SecureStore.setItem('tour.seen', 'yes'); } catch { /* ok */ } };
  const openTour = useCallback(() => { setCoach(null); setShowTour(true); }, []);
  const skipTour = () => { markTourSeen(); setShowTour(false); };
  const startLiveTour = () => { markTourSeen(); setShowTour(false); setRoute(null); setTab('home'); setCoach(0); };
  const advanceCoach = () => {
    if (coach === null) return;
    if (coach === 0) { setRoute(null); setTab('cases'); setCoach(1); return; }
    if (coach === 1) {
      setCoach(2);
      session.run((v) => v.listCases()).then(async (list) => {
        const du = list.find((x) => x.kind === 'du');
        if (du) return setRoute({ at: 'case', id: du.id });
        const created = await addDemo('check', false);
        setRoute({ at: 'case', id: created.du });
      }).catch(() => undefined);
      return;
    }
    if (coach === 2) { setRoute(null); setTab('settings'); setCoach(3); return; }
    setCoach(null);
  };

  useEffect(() => { const tap = native.addListener('onNoticeTapped', () => { if (native.noticeTapped()) { setRoute(null); setTab('updates'); } }); return () => tap.remove(); }, []);
  useEffect(() => { const tap = native.addListener('onReminderTapped', () => { if (native.reminderTapped()) { setRoute(null); setTab('home'); } }); return () => tap.remove(); }, []);
  useEffect(() => { session.run(async (v) => { await refreshPlans(v); await syncReminders(v, native, t('steps.reminderWords'), new Date()); }).catch(() => undefined); }, [tab, route]);
  useEffect(() => { if (route?.at !== 'backup') session.run(followBackup).catch(() => undefined); }, [tab, route]);
  useEffect(() => { session.run(sweep).catch(() => undefined); }, []);
  useEffect(() => {
    const press = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route) { setRoute(null); return true; }
      if (tab !== 'home') { setTab('home'); return true; }
      return false;
    });
    return () => press.remove();
  }, [route, tab]);

  const large = fontScale >= 1.4;
  const viewKey = route ? `route-${route.at}-${'id' in route ? route.id : 'quick' in route ? route.quick ?? '' : ''}` : `tab-${tab}`;
  const hideNav = route?.at === 'add' || route?.at === 'paper' || route?.at === 'case';

  const renderTab = (name: Tab) => {
    const active = tab === name && !route;
    return (
      <Pressable
        key={name} testID={`tab-${name}`} accessibilityRole="tab"
        accessibilityLabel={t(`tab.${name}` as Key)} accessibilityState={{ selected: active }}
        onPress={() => switchTab(name)}
        style={({ pressed }) => [s.tab, large && s.tabLarge, pressed && s.tabPressed]}
      >
        <TabGlyph name={name} active={active} />
        <Text numberOfLines={1} style={[s.tabText, active && s.tabTextOn]}>{t(`tab.${name}` as Key)}</Text>
        <View style={[s.tabDot, active && s.tabDotOn]} />
      </Pressable>
    );
  };

  if (showTour) return <GuidedTour onSkip={skipTour} onStartLive={startLiveTour} />;

  return (
    <>
      {coach !== null && <CoachBar step={coach} onNext={advanceCoach} onClose={() => setCoach(null)} />}
      <View style={s.fill}>
        <ScreenMotion key={viewKey} direction={route ? 'right' : 'up'}>
          {route?.at === 'case' ? <CaseScreen key={route.id} id={route.id} back={back} />
            : route?.at === 'add' ? <Intake {...(route.draftId ? { draftId: route.draftId } : {})} {...(route.shared ? { shared: route.shared } : {})} {...(route.file ? { file: true } : {})} {...(route.quick ? { quick: route.quick } : {})} back={back} open={(id) => setRoute({ at: 'case', id })} />
              : route?.at === 'paper' ? <PaperIntake {...(route.draftId ? { draftId: route.draftId } : { start: 'waiting' as const })} back={back} open={(id) => setRoute({ at: 'case', id })} />
              : route?.at === 'backup' ? <BackupScreen back={back} />
              : route?.at === 'proof' ? <ProofScreen /> : route?.at === 'engine' ? <EngineScreen />
                : tab === 'home' ? <Home go={setRoute} onTab={switchTab} onGuide={openTour} /> : tab === 'cases' ? <Cases go={setRoute} /> : tab === 'updates' ? <UpdatesScreen go={setRoute} /> : <Settings go={setRoute} onGuide={openTour} />}
        </ScreenMotion>
      </View>

      {!hideNav && (
        <View style={s.barOuter}>
          <View style={[s.tabs, large && s.tabsLarge]} accessibilityRole="tablist">
            {LEFT_TABS.map(renderTab)}
            <View style={s.centerSlot} />
            {RIGHT_TABS.map(renderTab)}
          </View>
          {/* Signature Raised Floating Coral-Rose Scan / Add Button (inspired by reference 2) */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('home.add')}
            onPress={() => setRoute({ at: 'add' })}
            style={({ pressed }) => [s.fab, pressed && s.fabPressed]}
          >
            <ScanIcon size={25} color="#FFFFFF" />
          </Pressable>
        </View>
      )}
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.page },
  fill: { flex: 1 },
  hidden: { display: 'none' },
  cover: { ...StyleSheet.absoluteFill, backgroundColor: colour.cream, alignItems: 'center', justifyContent: 'center', gap: 16 },
  mascotWrap: { borderRadius: 28, ...shadow.deck },
  coverName: { fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.7, color: colour.text },
  dots: { flexDirection: 'row', gap: 8, marginTop: 8 },
  dot: { width: 9, height: 9, borderRadius: 4.5 },

  barOuter: { position: 'relative', backgroundColor: colour.card, borderTopWidth: 1, borderTopColor: colour.line, ...shadow.bar },
  tabs: { flexDirection: 'row', alignItems: 'center', paddingTop: 8, paddingBottom: 6, paddingHorizontal: 8 },
  tabsLarge: { flexWrap: 'wrap' },
  centerSlot: { width: 72 },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabLarge: { flexGrow: 1, flexShrink: 0, flexBasis: '50%', minHeight: 52 },
  tabPressed: { opacity: 0.72, transform: [{ scale: 0.95 }] },
  tabText: { fontSize: 11, lineHeight: 13, fontWeight: '600', color: colour.muted },
  tabTextOn: { color: colour.teal, fontWeight: '800' },
  tabDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: 'transparent', marginTop: 1 },
  tabDotOn: { backgroundColor: colour.coral },

  fab: {
    position: 'absolute',
    alignSelf: 'center',
    top: -22,
    width: 60,
    height: 60,
    borderRadius: radius.pill,
    backgroundColor: colour.coral,
    borderWidth: 4,
    borderColor: colour.card,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.fab,
  },
  fabPressed: { transform: [{ scale: 0.92 }] },
});

import { EngineScreen, ProofScreen } from '#diagnostics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { followBackup } from './backup';
import { sweep } from './capture';
import type { Key } from './i18n';
import { BackupScreen } from './screens/backup';
import { CaseScreen } from './screens/case';
import { Cases } from './screens/cases';
import { waitingAll, waitingExport } from './export';
import { waitingFile } from './office';
import { refreshPlans } from './case/plan';
import { syncReminders } from './reminders';
import { Home } from './screens/home';
import { Intake } from './screens/intake';
import { PaperIntake } from './screens/paper';
import { Settings } from './screens/settings';
import { UpdatesScreen } from './screens/updates';
import { BrokenScreen, LockedScreen, ProtectAgain } from './screens/unlock';
import { AppProvider, session, useApp, useSession } from './session';
import { colour } from './theme';
import { Roomy } from './ui';
import native from '../modules/vault/src';
import { followBackground, reviewAfterUnlock, savePublic } from './updates';

const TABS = ['home', 'cases', 'updates', 'settings'] as const;
type Tab = (typeof TABS)[number];
export type Route = { at: 'case'; id: string } | { at: 'add'; draftId?: string; shared?: string; file?: true } | { at: 'paper'; draftId?: string } | { at: 'backup' } | { at: 'proof' } | { at: 'engine' };

export const App = () => <SafeAreaProvider><AppProvider><Frame /></AppProvider></SafeAreaProvider>;

function Frame() {
  const { covered, t } = useApp(), { phase, generation } = useSession(), { fontScale } = useWindowDimensions(), [, redraw] = useState(0);
  useEffect(() => { savePublic().catch(() => undefined); const again = () => redraw((n) => n + 1), offs = [reviewAfterUnlock(again), followBackground(again)]; return () => { for (const off of offs) off(); }; }, []);
  return (
    <Roomy.Provider value={fontScale >= 1.4}>
      <StatusBar style="dark" />
      <SafeAreaView style={s.screen}>
        {/* While the app is not in front, nothing private is drawn at all, and a screen reader finds nothing either. */}
        <View style={[s.fill, covered && s.hidden]} importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}>
          {phase.at === 'locked' && <LockedScreen problem={phase.problem} />}
          {phase.at === 'broken' && <BrokenScreen why={phase.why} />}
          {/* A new session gets new screens. Nothing typed, opened or found before the lock is left on them. */}
          {phase.at === 'open' && (phase.mustProtect ? <ProtectAgain key={generation} /> : <Open key={generation} />)}
        </View>
        {(covered || phase.at === 'starting') && <View style={s.cover}><Text accessibilityRole="header" style={s.name}>UnfoldIt</Text>{phase.at === 'starting' && <Text style={s.soft}>{t('common.working')}</Text>}</View>}
      </SafeAreaView>
    </Roomy.Provider>
  );
}

function Open() {
  const { t } = useApp(), { fontScale } = useWindowDimensions();
  const [tab, setTab] = useState<Tab>(() => (native.noticeTapped() ? 'updates' : (native.reminderTapped(), 'home'))), [route, setRoute] = useState<Route | null>(() => { const id = waitingExport(), file = waitingFile(); return file ? ('caseId' in file ? { at: 'case', id: file.caseId } : { at: 'add', file: true }) : id ? { at: 'case', id } : waitingAll() ? { at: 'backup' } : null; });
  const back = useCallback(() => setRoute(null), []);

  // The notification was tapped while the app was still open behind it.
  useEffect(() => { const tap = native.addListener('onNoticeTapped', () => { if (native.noticeTapped()) { setRoute(null); setTab('updates'); } }); return () => tap.remove(); }, []);
  useEffect(() => { const tap = native.addListener('onReminderTapped', () => { if (native.reminderTapped()) { setRoute(null); setTab('home'); } }); return () => tap.remove(); }, []);
  // The reminders follow the plans. Every move between screens comes after something that may have changed one: a step, a deleted case, an update taken in.
  useEffect(() => { session.run(async (v) => { await refreshPlans(v); await syncReminders(v, native, t('steps.reminderWords'), new Date()); }).catch(() => undefined); }, [tab, route]);
  // Not while the backup screen is open: there the user is doing it, or stopping it.
  useEffect(() => { if (route?.at !== 'backup') session.run(followBackup).catch(() => undefined); }, [tab, route]);
  // Files that no draft names any more are wiped now, because only an open vault knows them.
  useEffect(() => { session.run(sweep).catch(() => undefined); }, []);
  useEffect(() => {
    // Screens inside add their own steps later, and Android asks the newest one first.
    const press = BackHandler.addEventListener('hardwareBackPress', () => {
      if (route) { setRoute(null); return true; }
      if (tab !== 'home') { setTab('home'); return true; }
      return false;
    });
    return () => press.remove();
  }, [route, tab]);

  const large = fontScale >= 1.4;
  return (
    <>
      <View style={s.fill}>
        {route?.at === 'case' ? <CaseScreen key={route.id} id={route.id} back={back} />
          : route?.at === 'add' ? <Intake {...(route.draftId ? { draftId: route.draftId } : {})} {...(route.shared ? { shared: route.shared } : {})} {...(route.file ? { file: true } : {})} back={back} open={(id) => setRoute({ at: 'case', id })} />
            : route?.at === 'paper' ? <PaperIntake {...(route.draftId ? { draftId: route.draftId } : { start: 'waiting' as const })} back={back} open={(id) => setRoute({ at: 'case', id })} />
            : route?.at === 'backup' ? <BackupScreen back={back} />
            : route?.at === 'proof' ? <ProofScreen /> : route?.at === 'engine' ? <EngineScreen />
              : tab === 'home' ? <Home go={setRoute} /> : tab === 'cases' ? <Cases go={setRoute} /> : tab === 'updates' ? <UpdatesScreen go={setRoute} /> : <Settings go={setRoute} />}
      </View>
      <View style={[s.tabs, large && s.tabsLarge]} accessibilityRole="tablist">
        {TABS.map((name) => (
          <Pressable
            key={name} testID={`tab-${name}`} accessibilityRole="tab" accessibilityLabel={t(`tab.${name}` as Key)} accessibilityState={{ selected: tab === name }}
            onPress={() => { setTab(name); setRoute(null); }} style={[s.tab, large && s.tabLarge, tab === name && s.chosen]}
          >
            <Text style={[s.tabText, tab === name && s.chosenText]}>{t(`tab.${name}` as Key)}</Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.page },
  fill: { flex: 1 },
  hidden: { display: 'none' },
  cover: { ...StyleSheet.absoluteFill, backgroundColor: colour.page, alignItems: 'center', justifyContent: 'center', gap: 10 },
  name: { fontSize: 30, lineHeight: 42, fontWeight: '700', color: colour.action },
  soft: { fontSize: 16, lineHeight: 25, color: colour.soft },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colour.line, backgroundColor: colour.card },
  tabsLarge: { flexWrap: 'wrap' },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', borderTopWidth: 3, borderTopColor: 'transparent', paddingHorizontal: 4 },
  tabLarge: { flexGrow: 1, flexShrink: 0, flexBasis: '50%', minHeight: 48 },
  chosen: { borderTopColor: colour.action },
  tabText: { fontSize: 15, lineHeight: 24, color: colour.soft },
  chosenText: { color: colour.action, fontWeight: '700' },
});

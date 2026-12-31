import { EngineScreen, ProofScreen } from '#diagnostics';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { followBackup } from './backup';
import { sweep } from './capture';
import { BackupScreen } from './screens/backup';
import { CaseScreen } from './screens/case';
import { Cases } from './screens/cases';
import { waitingAll, waitingExport } from './export';
import { waitingFile } from './office';
import { refreshPlans } from './case/plan';
import { syncReminders } from './reminders';
import { Home, useTitle } from './screens/home';
import { Intake } from './screens/intake';
import { Opening } from './screens/opening';
import { PaperIntake } from './screens/paper';
import { Bar, Drawer, Round } from './screens/shell';
import { Settings } from './screens/settings';
import { UpdatesScreen } from './screens/updates';
import { BrokenScreen, LockedScreen, ProtectAgain } from './screens/unlock';
import { AppProvider, session, useApp, useSession } from './session';
import { colour } from './theme';
import { Roomy } from './ui';
import native from '../modules/vault/src';
import { followBackground, reviewAfterUnlock, savePublic } from './updates';

type Tab = 'home' | 'cases' | 'updates' | 'settings';
export type Route = { at: 'case'; id: string } | { at: 'add'; draftId?: string; shared?: string; file?: true; start?: 'camera' | 'file' | 'photos' | 'paste' } | { at: 'paper'; draftId?: string } | { at: 'backup' } | { at: 'proof' } | { at: 'engine' };

export const App = () => <SafeAreaProvider><AppProvider><Frame /></AppProvider></SafeAreaProvider>;

function Frame() {
  const { covered } = useApp(), [opening, setOpening] = useState(true), { phase, generation } = useSession(), { fontScale } = useWindowDimensions(), [, redraw] = useState(0);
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
        {covered ? <View style={s.cover}><Text accessibilityRole="header" style={s.name}>UnfoldIt</Text></View> : (opening || phase.at === 'starting') && <Opening ready={phase.at !== 'starting'} done={() => setOpening(false)} />}
      </SafeAreaView>
    </Roomy.Provider>
  );
}

function Open() {
  const { t } = useApp();
  const [tab, setTab] = useState<Tab>(() => (native.noticeTapped() ? 'updates' : (native.reminderTapped(), 'home'))), [route, setRoute] = useState<Route | null>(() => { const id = waitingExport(), file = waitingFile(); return file ? ('caseId' in file ? { at: 'case', id: file.caseId } : { at: 'add', file: true }) : id ? { at: 'case', id } : waitingAll() ? { at: 'backup' } : null; });
  const [menu, setMenu] = useState(false), [papers, setPapers] = useState<{ id: string; title: string }[]>([]), titleOf = useTitle();
  const back = useCallback(() => { setRoute(null); }, []);
  const openMenu = () => { session.run((v) => v.listCases()).then((all) => { setPapers([...all].sort((a, b) => Number(!!a.scenarioId) - Number(!!b.scenarioId) || (a.updatedAt < b.updatedAt ? 1 : -1)).map((c) => ({ id: c.id, title: titleOf(c) }))); setMenu(true); }).catch(() => undefined); };
  const closeMenu = useCallback(() => setMenu(false), []);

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
      if (route) { back(); return true; }
      if (tab !== 'home') { setTab('home'); return true; }
      return false;
    });
    return () => press.remove();
  }, [route, tab]);

  const other = tab === 'cases' ? <Cases go={setRoute} /> : tab === 'updates' ? <UpdatesScreen go={setRoute} /> : <Settings go={setRoute} />;
  return (
    <View style={s.fill}>
      {route?.at === 'case' ? <CaseScreen key={route.id} id={route.id} back={back} />
        : route?.at === 'add' ? <Intake {...(route.draftId ? { draftId: route.draftId } : {})} {...(route.shared ? { shared: route.shared } : {})} {...(route.file ? { file: true } : {})} {...(route.start ? { start: route.start } : {})} back={back} open={(id) => setRoute({ at: 'case', id })} />
          : route?.at === 'paper' ? <PaperIntake {...(route.draftId ? { draftId: route.draftId } : { start: 'waiting' as const })} back={back} open={(id) => setRoute({ at: 'case', id })} />
          : route?.at === 'backup' ? <BackupScreen back={back} />
          : route?.at === 'proof' ? <ProofScreen /> : route?.at === 'engine' ? <EngineScreen />
            : tab === 'home' ? <Home go={setRoute} menu={openMenu} all={() => setTab('cases')} />
              : <><Bar left={<Round id="menu" sign="menu" label={t('simple.menu')} onPress={openMenu} />} right={<Round id="new-paper" sign="+" label={t('simple.new')} onPress={() => setTab('home')} />} /><View style={s.fill}>{other}</View></>}
      {menu && <Drawer papers={papers} close={closeMenu} open={(id) => { setMenu(false); setRoute({ at: 'case', id }); }} go={(to) => { setMenu(false); setRoute(null); setTab(to); }} />}
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.page },
  fill: { flex: 1 },
  hidden: { display: 'none' },
  cover: { ...StyleSheet.absoluteFill, backgroundColor: colour.page, alignItems: 'center', justifyContent: 'center', gap: 10 },
  name: { fontFamily: 'serif', fontSize: 32, lineHeight: 44, fontWeight: '700', color: colour.action },
});

import { EngineScreen, ProofScreen, hasWaitingShare } from '#diagnostics';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Cases, Home, Settings, Updates } from './screens/tabs';
import { colour } from './theme';

const TABS = ['Home', 'Cases', 'Updates', 'Settings'] as const;
type Tab = (typeof TABS)[number];

export function App() {
  const [tab, setTab] = useState<Tab>('Home');
  const [check, setCheck] = useState<'proof' | 'engine' | null>(null);

  // A shared file opens the proof screen, where the user accepts or cancels it.
  useEffect(() => {
    const look = () => { if (hasWaitingShare()) { setTab('Settings'); setCheck('proof'); } };
    look();
    const timer = setTimeout(look, 1500);
    const active = AppState.addEventListener('change', (state) => { if (state === 'active') setTimeout(look, 500); });
    return () => { clearTimeout(timer); active.remove(); };
  }, []);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (check) { setCheck(null); return true; }
      if (tab !== 'Home') { setTab('Home'); return true; }
      return false;
    });
    return () => back.remove();
  }, [check, tab]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={s.screen}>
        <View style={s.fill}>
          {tab === 'Home' && <Home />}
          {tab === 'Cases' && <Cases />}
          {tab === 'Updates' && <Updates />}
          {tab === 'Settings' && (check === 'proof' ? <ProofScreen /> : check === 'engine' ? <EngineScreen /> : <Settings openProof={() => setCheck('proof')} openEngine={() => setCheck('engine')} />)}
        </View>
        <View style={s.tabs} accessibilityRole="tablist">
          {TABS.map((name) => (
            <Pressable
              key={name} testID={`tab-${name}`} accessibilityRole="tab" accessibilityState={{ selected: tab === name }}
              onPress={() => { setTab(name); setCheck(null); }} style={[s.tab, tab === name && s.chosen]}
            >
              <Text style={[s.tabText, tab === name && s.chosenText]}>{name}</Text>
            </Pressable>
          ))}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colour.page },
  fill: { flex: 1 },
  tabs: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colour.line, backgroundColor: colour.card },
  tab: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', borderTopWidth: 3, borderTopColor: 'transparent' },
  chosen: { borderTopColor: colour.action },
  tabText: { fontSize: 15, color: colour.soft },
  chosenText: { color: colour.action, fontWeight: '700' },
});

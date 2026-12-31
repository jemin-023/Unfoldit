/** The frame of the simple screens: a bar at the top, the menu, and the line to write in with its "+". */
import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Route } from '../App';
import { useApp } from '../session';
import { colour } from '../theme';
import type { Key } from '../i18n';

export function Round({ sign, label, onPress, id, strong, disabled }: { sign: string; label: string; onPress: () => void; id: string; strong?: boolean; disabled?: boolean }) {
  return (
    <Pressable testID={id} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} hitSlop={4}
      style={({ pressed }) => [s.round, strong && s.strong, strong && disabled && s.off, pressed && s.dim]}>
      {sign === 'menu' ? <View style={s.menuIcon}><View style={s.menuLong} /><View style={s.menuShort} /></View> : sign === 'mic' ? <View style={s.mic}><View style={s.micHead} /><View style={s.micFoot} /></View> : <Text style={[s.sign, strong && s.strongSign]}>{sign}</Text>}
    </Pressable>
  );
}
export function Bar({ left, title, right }: { left: ReactNode; title?: string; right?: ReactNode }) {
  return <View style={s.bar}>{left}<Text accessibilityRole="header" numberOfLines={1} style={s.barTitle}>{title ?? ''}</Text>{right ?? <View style={s.gap} />}</View>;
}
/** A page whose last part stays above the keyboard. */
export function Frame({ children }: { children: ReactNode }) {
  // The page begins below the status bar, and the keyboard is measured from the top of the glass.
  const { top } = useSafeAreaInsets();
  return <KeyboardAvoidingView style={s.fill} behavior="padding" keyboardVerticalOffset={top}>{children}</KeyboardAvoidingView>;
}

export function Composer({ hint, value, change, send, plus, busy, mic }: { mic?: { on: boolean; press: () => void } | undefined; hint: string; value: string; change: (text: string) => void; send: () => void; plus?: () => void; busy?: boolean }) {
  const { t } = useApp();
  return (
    <View style={s.composer}>
      {plus && <Round id="plus" sign="+" label={t('simple.addPaper')} onPress={plus} />}
      <TextInput testID="composer" accessibilityLabel={hint} placeholder={hint} placeholderTextColor={colour.soft} value={value} onChangeText={change} multiline maxLength={300} autoComplete="off" importantForAutofill="no" style={s.input} />
      {mic && !value.trim() && <Round id="mic" strong={mic.on} sign={mic.on ? '■' : 'mic'} label={t(mic.on ? 'simple.listening' : 'simple.speak')} disabled={!!busy} onPress={mic.press} />}
      <Round id="send" strong sign="↑" label={t('simple.send')} disabled={!value.trim() || !!busy} onPress={send} />
    </View>
  );
}

const WAYS = [['camera', 'simple.camera'], ['photos', 'simple.photos'], ['file', 'simple.files'], ['paste', 'simple.paste'], ['more', 'simple.more']] as const satisfies readonly (readonly [string, Key])[];
export type Way = (typeof WAYS)[number][0];
export function PlusMenu({ choose, close }: { choose: (way: Way) => void; close: () => void }) {
  const { t } = useApp();
  useEffect(() => { const press = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; }); return () => press.remove(); }, [close]);
  return (
    <View style={s.over}>
      <Pressable style={s.shade} accessibilityRole="button" accessibilityLabel={t('simple.closeMenu')} onPress={close} />
      <View style={s.sheet} accessibilityViewIsModal>
        <View style={s.grip} />
        <Text accessibilityRole="header" style={s.sheetTitle}>{t('simple.addPaper')}</Text>
        {WAYS.map(([way, words]) => (
          <Pressable key={way} testID={`way-${way}`} accessibilityRole="button" onPress={() => choose(way)} style={({ pressed }) => [s.item, pressed && s.dim]}><Text style={s.itemText}>{t(words)}</Text><Text style={s.go}>›</Text></Pressable>
        ))}
      </View>
    </View>
  );
}
export const routeOf = (way: Way): Route => way === 'more' ? { at: 'add' } : way === 'paste' ? { at: 'add', quick: 'text' } : way === 'camera' || way === 'file' ? { at: 'add', quick: way } : { at: 'add' };

export function Drawer({ papers, open, go, close }: { papers: readonly { id: string; title: string }[]; open: (id: string) => void; go: (to: 'home' | 'cases' | 'updates' | 'settings') => void; close: () => void }) {
  const { t } = useApp(), [now] = useState(papers.slice(0, 12));
  useEffect(() => { const press = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; }); return () => press.remove(); }, [close]);
  const item = (id: string, words: string, act: () => void, bold = false) => <Pressable key={id} testID={id} accessibilityRole="button" onPress={act} style={({ pressed }) => [s.item, pressed && s.dim]}><Text numberOfLines={1} style={[s.itemText, bold && s.bold]}>{words}</Text></Pressable>;
  return (
    <View style={s.over}>
      <Pressable style={s.shade} accessibilityRole="button" accessibilityLabel={t('simple.closeMenu')} onPress={close} />
      <View style={s.drawer} accessibilityViewIsModal>
        <Text style={s.brand}>UnfoldIt</Text>
        {item('tab-home', `+  ${t('simple.new')}`, () => go('home'), true)}
        <Text style={s.label}>{t('simple.recent')}</Text>
        <ScrollView style={s.fill}>
          {!now.length && <Text style={s.empty}>{t('simple.none')}</Text>}
          {now.map((paper) => item(`drawer-${paper.id}`, paper.title, () => open(paper.id)))}
          {now.length > 0 && item('tab-cases', `${t('simple.all')}  ›`, () => go('cases'))}
        </ScrollView>
        <View style={s.foot}>
          {now.length === 0 && item('tab-cases', t('simple.papers'), () => go('cases'))}
          {item('tab-updates', t('tab.updates'), () => go('updates'))}
          {item('tab-settings', t('tab.settings'), () => go('settings'))}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 }, dim: { opacity: 0.6 }, gap: { width: 44 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 8 },
  barTitle: { flex: 1, textAlign: 'center', fontSize: 17, lineHeight: 26, fontWeight: '700', color: colour.text },
  round: { minWidth: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colour.card, borderWidth: 1, borderColor: colour.hair },
  strong: { backgroundColor: colour.action, borderColor: colour.action }, off: { backgroundColor: colour.line, borderColor: colour.line },
  sign: { fontSize: 24, lineHeight: 30, color: colour.text }, strongSign: { color: colour.actionText, fontWeight: '700' },
  menuIcon: { width: 18, gap: 5 }, menuLong: { width: 18, height: 2, borderRadius: 1, backgroundColor: colour.text }, menuShort: { width: 12, height: 2, borderRadius: 1, backgroundColor: colour.text },
  mic: { alignItems: 'center' }, micHead: { width: 9, height: 15, borderRadius: 5, backgroundColor: colour.action }, micFoot: { width: 15, height: 7, marginTop: -3, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, borderWidth: 2, borderTopWidth: 0, borderColor: colour.action },
  composer: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginHorizontal: 12, marginTop: 6, marginBottom: 12, padding: 6, borderRadius: 30, backgroundColor: colour.card, borderWidth: 1, borderColor: colour.line, elevation: 2 },
  input: { flex: 1, minHeight: 44, maxHeight: 130, paddingHorizontal: 8, paddingVertical: 10, fontSize: 17, color: colour.text },
  over: { ...StyleSheet.absoluteFill, justifyContent: 'flex-end' }, shade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(20,18,14,0.35)' },
  sheet: { backgroundColor: colour.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 22, paddingTop: 10, paddingBottom: 22 },
  grip: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colour.line, marginBottom: 12 },
  sheetTitle: { fontSize: 20, lineHeight: 30, fontWeight: '700', color: colour.text, marginBottom: 4 },
  item: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  itemText: { flexShrink: 1, fontSize: 17, lineHeight: 26, color: colour.text }, bold: { fontWeight: '700', color: colour.action }, go: { fontSize: 22, color: colour.soft },
  drawer: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '80%', maxWidth: 360, backgroundColor: colour.page, paddingHorizontal: 20, paddingTop: 14, borderTopRightRadius: 24, borderBottomRightRadius: 24 },
  brand: { fontFamily: 'serif', fontSize: 26, lineHeight: 40, fontWeight: '700', color: colour.text, marginBottom: 6 },
  label: { fontSize: 14, lineHeight: 22, color: colour.soft, marginTop: 10 }, empty: { fontSize: 16, lineHeight: 25, color: colour.soft, paddingVertical: 12 },
  foot: { borderTopWidth: 1, borderTopColor: colour.hair, paddingVertical: 6 },
});

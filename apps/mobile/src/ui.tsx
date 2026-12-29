import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colour } from './theme';

export function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ScrollView style={s.fill} contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      <Text accessibilityRole="header" style={s.title}>{title}</Text>
      {children}
    </ScrollView>
  );
}

export function Card({ title, children, tone = 'card' }: { title: string; children?: ReactNode; tone?: 'card' | 'good' | 'attention' | 'errorCard' }) {
  return (
    <View style={[s.card, { backgroundColor: colour[tone] }]}>
      <Text accessibilityRole="header" style={s.cardTitle}>{title}</Text>
      {children}
    </View>
  );
}

export const Body = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} style={s.body}>{children}</Text>;

export function Button({ label, onPress, id, quiet, disabled }: { label: string; onPress: () => void; id?: string; quiet?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      testID={id} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.button, quiet && s.quiet, (pressed || disabled) && s.dim]}
    >
      <Text style={[s.buttonText, quiet && s.quietText]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  fill: { flex: 1 },
  page: { padding: 20, gap: 14, paddingBottom: 32 },
  title: { fontSize: 30, fontWeight: '700', color: colour.text },
  card: { borderRadius: 14, padding: 16, gap: 8 },
  cardTitle: { fontSize: 19, fontWeight: '700', color: colour.text },
  body: { fontSize: 16, lineHeight: 23, color: colour.soft },
  button: { minHeight: 48, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: colour.action, justifyContent: 'center' },
  buttonText: { fontSize: 17, fontWeight: '700', color: colour.actionText },
  quiet: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colour.action },
  quietText: { color: colour.action },
  dim: { opacity: 0.6 },
});

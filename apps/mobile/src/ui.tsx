import { createContext, useContext, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colour } from './theme';

export type Tone = 'card' | 'good' | 'attention' | 'errorCard';
/** Set when the phone's text is very large, so rows become columns. */
export const Roomy = createContext(false);
/** The tone of the card around, so that a warning is never written in the colour of a success. */
const Around = createContext<Tone>('card');
const inkOf = (tone: Tone) => (tone === 'attention' ? colour.attentionText : tone === 'errorCard' ? colour.error : colour.action);

export function Page({ title, eyebrow, children }: { title: string; eyebrow?: string; children: ReactNode }) {
  return (
    <ScrollView style={s.fill} contentContainerStyle={s.page} keyboardShouldPersistTaps="handled">
      {eyebrow && <Text style={s.eyebrow}>{eyebrow}</Text>}
      <Text accessibilityRole="header" style={s.title}>{title}</Text>
      {children}
    </ScrollView>
  );
}
export function Card({ title, eyebrow, children, tone = 'card', id }: { title?: string; eyebrow?: string; children?: ReactNode; tone?: Tone; id?: string }) {
  return (
    <View testID={id} style={[s.card, { backgroundColor: colour[tone] }]}>
      <Around.Provider value={tone}>
        {eyebrow && <Text style={[s.eyebrow, { color: inkOf(tone) }]}>{eyebrow}</Text>}
        {title && <Text accessibilityRole="header" style={s.cardTitle}>{title}</Text>}
        {children}
      </Around.Provider>
    </View>
  );
}

export const Body = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} style={s.body}>{children}</Text>;
export const Strong = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} style={s.strong}>{children}</Text>;
export const Big = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} accessibilityRole="header" style={s.big}>{children}</Text>;
/** The exact words of a paper, always in their own language. */
export const Quote = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} style={s.quote}>{children}</Text>;
/** A state is a sign and a word, never a colour alone. */
export function Status({ sign, words, id }: { sign: string; words: string; id?: string }) {
  const ink = { color: inkOf(useContext(Around)) };
  return <View accessible accessibilityLabel={words} style={s.status}><Text style={[s.sign, ink]}>{sign}</Text><Text testID={id} style={[s.statusText, ink]}>{words}</Text></View>;
}
/** A small label with a sign and words, for lists where a whole coloured card would shout. */
export const Pill = ({ sign, words, tone }: { sign: string; words: string; tone: Tone }) => (
  <View style={[s.pill, { backgroundColor: colour[tone] }]}><Text style={[s.pillText, { color: inkOf(tone) }]}>{`${sign} ${words}`}</Text></View>
);
export const Small = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} style={s.small}>{children}</Text>;
/** One line of a list that can be tapped as a whole. What a tap does stands at its end. */
export function Line({ label, does, onPress, id, children }: { label: string; does?: string | undefined; onPress?: (() => void) | undefined; id?: string; children: ReactNode }) {
  return (
    <Pressable testID={id} accessibilityRole={onPress ? 'button' : 'text'} accessibilityLabel={label} accessibilityHint={does} disabled={!onPress} onPress={onPress} style={({ pressed }) => [s.line, pressed && s.dim]}>
      <View style={s.lineBody}>{children}</View>
      {does && onPress && <Text style={s.does}>{does}</Text>}
    </Pressable>
  );
}
/** Something that has just happened, read out by a screen reader. */
export const Notice = ({ children, id = 'notice' }: { children: ReactNode; id?: string }) => <Text testID={id} accessibilityLiveRegion="polite" style={s.notice}>{children}</Text>;

export function Button({ label, onPress, id, quiet, danger, disabled, hint }: { label: string; onPress: () => void; id?: string; quiet?: boolean; danger?: boolean; disabled?: boolean; hint?: string }) {
  return (
    <Pressable
      testID={id} accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [s.button, quiet && s.quiet, danger && s.danger, (pressed || disabled) && s.dim]}
    >
      <Text style={[s.buttonText, quiet && s.quietText]}>{label}</Text>
    </Pressable>
  );
}
/** A card that is one big button. Everything on it is read as one item. */
export function Tap({ label, onPress, id, tone = 'card', children }: { label: string; onPress: () => void; id?: string; tone?: Tone; children: ReactNode }) {
  return (
    <Pressable testID={id} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [s.card, { backgroundColor: colour[tone] }, pressed && s.dim]}>
      <Around.Provider value={tone}>{children}</Around.Provider>
    </Pressable>
  );
}
/** One of a few. The chosen one has a tick as well as a colour. */
export function Choices<T extends string>({ items, chosen, onChoose, role = 'radio', id }: { items: readonly { key: T; label: string; disabled?: string }[]; chosen: T | null; onChoose: (key: T) => void; role?: 'radio' | 'tab'; id: string }) {
  const tabs = role === 'tab';
  return (
    <View accessibilityRole={tabs ? 'tablist' : 'radiogroup'} style={[s.wrap, tabs && s.segments]}>
      {items.map((x) => (
        <Pressable
          key={x.key} testID={`${id}-${x.key}`} accessibilityRole={role} accessibilityLabel={x.disabled ? `${x.label}. ${x.disabled}` : x.label} disabled={!!x.disabled}
          accessibilityState={{ selected: chosen === x.key, checked: role === 'radio' ? chosen === x.key : undefined, disabled: !!x.disabled }} onPress={() => onChoose(x.key)}
          style={[s.chip, tabs && s.segment, chosen === x.key && (tabs ? s.segmentOn : s.chipOn), !!x.disabled && s.chipOff]}
        >
          <Text style={[s.chipText, chosen === x.key && s.chipTextOn]}>{`${chosen === x.key && !tabs ? '✓ ' : ''}${x.label}`}</Text>
          {x.disabled && <Text style={s.small}>{x.disabled}</Text>}
        </Pressable>
      ))}
    </View>
  );
}
export function Field({ label, id, area, ...more }: { label: string; id: string; area?: boolean } & TextInputProps) {
  return (
    <View style={s.field}>
      <Text style={s.strong}>{label}</Text>
      <TextInput testID={id} accessibilityLabel={label} multiline={!!area} autoCorrect={false} autoComplete="off" importantForAutofill="no" placeholderTextColor={colour.soft} style={[s.input, area && s.area]} {...more} />
    </View>
  );
}
export function Row({ children }: { children: ReactNode }) { return <View style={useContext(Roomy) ? s.column : s.wrap}>{children}</View>; }

const s = StyleSheet.create({
  fill: { flex: 1 },
  page: { padding: 20, gap: 14, paddingBottom: 40 },
  eyebrow: { fontSize: 14, lineHeight: 22, fontWeight: '700', color: colour.action },
  title: { fontSize: 29, lineHeight: 42, fontWeight: '700', color: colour.text },
  card: { borderRadius: 16, padding: 16, gap: 8, borderWidth: 1, borderColor: colour.hair },
  cardTitle: { fontSize: 19, lineHeight: 29, fontWeight: '700', color: colour.text },
  body: { fontSize: 16, lineHeight: 25, color: colour.soft },
  strong: { fontSize: 16, lineHeight: 25, fontWeight: '700', color: colour.text },
  big: { fontSize: 29, lineHeight: 42, fontWeight: '700', color: colour.text },
  quote: { fontSize: 16, lineHeight: 26, color: colour.text, borderLeftWidth: 3, borderLeftColor: colour.action, paddingLeft: 12 },
  small: { fontSize: 13, lineHeight: 20, color: colour.soft },
  status: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  sign: { fontSize: 16, lineHeight: 25, fontWeight: '700', color: colour.action },
  statusText: { fontSize: 16, lineHeight: 25, fontWeight: '700', color: colour.action, flexShrink: 1 },
  notice: { fontSize: 16, lineHeight: 25, color: colour.attentionText, backgroundColor: colour.attention, borderRadius: 12, padding: 12 },
  button: { minHeight: 48, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 11, backgroundColor: colour.action, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 17, lineHeight: 26, fontWeight: '700', color: colour.actionText, textAlign: 'center' },
  quiet: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colour.line },
  quietText: { color: colour.action },
  danger: { backgroundColor: colour.error },
  dim: { opacity: 0.6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  column: { gap: 8 },
  segments: { flexWrap: 'wrap', gap: 4, padding: 4, borderRadius: 14, backgroundColor: colour.hair },
  segment: { flexGrow: 1, minHeight: 44, alignItems: 'center', borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 8, paddingVertical: 8 },
  segmentOn: { backgroundColor: colour.card },
  pill: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2 },
  pillText: { fontSize: 14, lineHeight: 22, fontWeight: '700' },
  line: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colour.hair },
  lineBody: { flex: 1, gap: 2 },
  does: { fontSize: 14, lineHeight: 21, fontWeight: '700', color: colour.action, maxWidth: '35%', textAlign: 'right' },
  chip: { minHeight: 48, borderRadius: 12, borderWidth: 1.5, borderColor: colour.line, backgroundColor: colour.card, paddingHorizontal: 14, paddingVertical: 10, justifyContent: 'center' },
  chipOn: { borderColor: colour.action, backgroundColor: colour.good },
  chipOff: { backgroundColor: colour.page },
  chipText: { fontSize: 16, lineHeight: 25, color: colour.text },
  chipTextOn: { fontWeight: '700', color: colour.action },
  field: { gap: 6 },
  input: { minHeight: 50, borderWidth: 1.5, borderColor: colour.line, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 17, color: colour.text, backgroundColor: colour.card },
  area: { minHeight: 170, textAlignVertical: 'top' },
});

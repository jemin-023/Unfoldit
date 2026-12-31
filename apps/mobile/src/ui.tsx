import { createContext, useContext, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { AlertIcon, CheckIcon, ChevronRight, CloseIcon, SearchIcon } from './icons';
import { colour, radius, shadow } from './theme';

export type Tone = 'card' | 'good' | 'attention' | 'errorCard';
/** Set when the phone's text is very large, so rows become columns. */
export const Roomy = createContext(false);

export function Page({ title, eyebrow, right, children }: { title: string; eyebrow?: string; right?: ReactNode; children: ReactNode }) {
  return (
    <ScrollView style={s.fill} contentContainerStyle={s.page} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <View style={s.pageHeader}>
        <View style={s.pageHeaderText}>
          {eyebrow && <Text style={s.eyebrow}>{eyebrow.toUpperCase()}</Text>}
          <Text accessibilityRole="header" style={s.title}>{title}</Text>
        </View>
        {right}
      </View>
      {children}
    </ScrollView>
  );
}

export function SectionHeader({ title, count }: { title: string; count?: number | string }) {
  return (
    <View style={s.sectionHeader}>
      <Text style={s.sectionTitle}>{title.toUpperCase()}</Text>
      {count !== undefined && <Text style={s.sectionCount}>{count}</Text>}
    </View>
  );
}

export function Card({ title, eyebrow, children, tone = 'card', id }: { title?: string; eyebrow?: string; children?: ReactNode; tone?: Tone; id?: string }) {
  const bordered = tone === 'card' ? s.borderCard : tone === 'good' ? s.borderGood : tone === 'attention' ? s.borderAttention : s.borderError;
  return (
    <View testID={id} style={[s.card, { backgroundColor: colour[tone] }, bordered, tone === 'card' && shadow.card]}>
      {eyebrow && <Text style={[s.cardEyebrow, tone === 'attention' && s.amber, tone === 'good' && s.goodInk, tone === 'errorCard' && s.errInk]}>{eyebrow.toUpperCase()}</Text>}
      {title && <Text accessibilityRole="header" style={s.cardTitle}>{title}</Text>}
      {children}
    </View>
  );
}

export const Body = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} style={s.body}>{children}</Text>;
export const Small = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} style={s.small}>{children}</Text>;
export const Strong = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} style={s.strong}>{children}</Text>;
export const Big = ({ children, id }: { children: ReactNode; id?: string }) => <Text testID={id} accessibilityRole="header" style={s.big}>{children}</Text>;
/** The exact words of a paper, always in their own language. */
export const Quote = ({ children, id }: { children: ReactNode; id?: string }) => (
  <View style={s.quoteWrap}><Text testID={id} style={s.quote}>{children}</Text></View>
);

/** Crisp semantic pill status badge (sign + words, never colour alone). */
export const Status = ({ sign, words, id }: { sign: string; words: string; id?: string }) => {
  const isGood = sign === '✓' || sign === '=';
  const isWarn = sign === '!' || sign === '●' || sign === '▨' || sign === '?';
  const pillBg = isGood ? colour.good : isWarn ? colour.attention : colour.slateBg;
  const ink = isGood ? colour.goodText : isWarn ? colour.attentionText : colour.soft;
  const dot = isGood ? colour.accentBright : isWarn ? colour.attentionAccent : colour.muted;
  return (
    <View accessible accessibilityLabel={words} style={[s.statusPill, { backgroundColor: pillBg }]}>
      {isGood ? <CheckIcon size={12} color={colour.goodText} stroke={2.4} />
        : sign === '!' ? <AlertIcon size={12} color={colour.attentionAccent} />
          : sign === '›' ? <ChevronRight size={12} color={colour.action} stroke={2.2} />
            : <View style={[s.dot, { backgroundColor: dot }]} />}
      <Text testID={id} style={[s.statusText, { color: ink }]}>{words}</Text>
    </View>
  );
};

/** Something that has just happened, read out by a screen reader. */
export const Notice = ({ children, id = 'notice' }: { children: ReactNode; id?: string }) => (
  <View style={s.noticeBox}>
    <AlertIcon size={16} color={colour.attentionAccent} />
    <Text testID={id} accessibilityLiveRegion="polite" style={s.notice}>{children}</Text>
  </View>
);

export function Button({ label, onPress, id, quiet, danger, disabled, hint, icon }: { label: string; onPress: () => void; id?: string; quiet?: boolean; danger?: boolean; disabled?: boolean; hint?: string; icon?: ReactNode }) {
  return (
    <Pressable
      testID={id} accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [
        s.button,
        quiet && s.quiet,
        danger && s.danger,
        pressed && !disabled && s.pressed,
        disabled && s.disabled,
      ]}
    >
      <View style={s.buttonInner}>
        {icon}
        <Text numberOfLines={1} style={[s.buttonText, quiet && s.quietText, danger && s.dangerText]}>{label}</Text>
      </View>
    </Pressable>
  );
}

/** A card that is one big button with subtle press feedback and crisp surface elevation. */
export function Tap({ label, onPress, id, tone = 'card', children, accent }: { label: string; onPress: () => void; id?: string; tone?: Tone; children: ReactNode; accent?: 'action' | 'attention' | 'good' }) {
  const accentColor = accent === 'attention' ? colour.attentionAccent : accent === 'action' || accent === 'good' ? colour.accentBright : null;
  const borderStyle = tone === 'card' ? s.borderCard : tone === 'good' ? s.borderGood : tone === 'attention' ? s.borderAttention : s.borderError;
  return (
    <Pressable
      testID={id} accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => [
        s.card,
        { backgroundColor: colour[tone] },
        borderStyle,
        tone === 'card' && shadow.card,
        accentColor ? s.cardWithAccent : null,
        pressed && s.pressed,
      ]}
    >
      {accentColor && <View style={[s.accentStrip, { backgroundColor: accentColor }]} />}
      {children}
    </Pressable>
  );
}

/** Refined pill chips / segmented tabs. Selected chip gets crisp emerald fill and check icon. */
export function Choices<T extends string>({ items, chosen, onChoose, role = 'radio', id, scroll }: { items: readonly { key: T; label: string; disabled?: string }[]; chosen: T | null; onChoose: (key: T) => void; role?: 'radio' | 'tab'; id: string; scroll?: boolean }) {
  const isTabs = role === 'tab' && items.length >= 2 && items.length <= 4 && items.every((x) => !x.disabled);
  const content = items.map((x) => {
    const active = chosen === x.key;
    return (
      <Pressable
        key={x.key} testID={`${id}-${x.key}`} accessibilityRole={role}
        accessibilityLabel={x.disabled ? `${x.label}. ${x.disabled}` : x.label}
        disabled={!!x.disabled}
        accessibilityState={{ selected: active, checked: role === 'radio' ? active : undefined, disabled: !!x.disabled }}
        onPress={() => onChoose(x.key)}
        style={({ pressed }) => [
          isTabs ? s.segItem : s.chip,
          active && (isTabs ? s.segItemOn : s.chipOn),
          !!x.disabled && s.chipOff,
          pressed && !x.disabled && s.pressed,
        ]}
      >
        {!isTabs && active && <CheckIcon size={13} color={colour.actionText} stroke={2.4} />}
        <Text numberOfLines={1} style={[isTabs ? s.segText : s.chipText, active && (isTabs ? s.segTextOn : s.chipTextOn), !!x.disabled && s.mutedText]}>{x.label}</Text>
        {x.disabled && <Text style={s.small}>{x.disabled}</Text>}
      </Pressable>
    );
  });

  if (isTabs) {
    return <View accessibilityRole="tablist" style={s.segTrack}>{content}</View>;
  }
  if (scroll) {
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.scrollChips} accessibilityRole="radiogroup">
        {content}
      </ScrollView>
    );
  }
  return <View accessibilityRole={role === 'tab' ? 'tablist' : 'radiogroup'} style={s.wrap}>{content}</View>;
}

/** Sleek input field with optional search icon & clear button. */
export function Field({ label, id, area, search, onClear, ...more }: { label: string; id: string; area?: boolean; search?: boolean; onClear?: () => void } & TextInputProps) {
  return (
    <View style={s.field}>
      {!search && <Text style={s.fieldLabel}>{label}</Text>}
      <View style={[s.inputWrap, area && s.areaWrap, search && s.searchWrap]}>
        {search && <SearchIcon size={17} color={colour.muted} />}
        <TextInput
          testID={id} accessibilityLabel={label} multiline={!!area}
          autoCorrect={false} autoComplete="off" importantForAutofill="no"
          placeholderTextColor={colour.muted}
          style={[s.input, area && s.area, search && s.searchInput]}
          {...more}
        />
        {search && !!more.value && onClear && (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear" onPress={onClear} style={s.clearBtn} hitSlop={8}>
            <CloseIcon size={14} color={colour.soft} stroke={2.2} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

/** Compact grouped Settings row with colored icon badge. */
export function SettingsRow({ icon, iconBg = colour.good, title, subtitle, right, onPress, id, danger }: { icon?: ReactNode; iconBg?: string; title: string; subtitle?: string; right?: ReactNode; onPress?: () => void; id?: string; danger?: boolean }) {
  const inner = (
    <View style={s.setRow}>
      {icon && <View style={[s.setIcon, { backgroundColor: iconBg }]}>{icon}</View>}
      <View style={s.setRowBody}>
        <Text style={[s.setRowTitle, danger && s.errInk]}>{title}</Text>
        {subtitle && <Text style={s.setRowSub} numberOfLines={2}>{subtitle}</Text>}
      </View>
      {right ?? (onPress ? <ChevronRight size={16} color={colour.muted} /> : null)}
    </View>
  );
  if (!onPress) return <View testID={id}>{inner}</View>;
  return (
    <Pressable testID={id} accessibilityRole="button" accessibilityLabel={title} onPress={onPress} style={({ pressed }) => [pressed && s.rowPressed]}>
      {inner}
    </Pressable>
  );
}

export const Divider = () => <View style={s.divider} />;

/** Compact list row used by the AI helper view. */
export function Line({ id, title, note, does, onPress, label, children }: { id?: string; title?: string; note?: string; does?: string; onPress?: () => void; label?: string; children?: ReactNode }) {
  const inner = (
    <View style={s.helperLine}>
      <View style={s.helperLineBody}>
        {children ?? (
          <>
            {title ? <Text numberOfLines={2} style={s.strong}>{title}</Text> : null}
            {note ? <Text numberOfLines={2} style={s.small}>{note}</Text> : null}
          </>
        )}
      </View>
      {does ? <Text numberOfLines={1} style={s.helperDoes}>{does}</Text> : null}
    </View>
  );
  if (!onPress) return <View testID={id}>{inner}</View>;
  return (
    <Pressable testID={id} accessibilityRole="button" accessibilityLabel={label ?? title} onPress={onPress} style={({ pressed }) => [pressed && s.rowPressed]}>
      {inner}
    </Pressable>
  );
}

export function EmptyState({ icon, title, subtitle, action }: { icon: ReactNode; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}>{icon}</View>
      <Text style={s.emptyTitle}>{title}</Text>
      {subtitle && <Text style={s.emptySub}>{subtitle}</Text>}
      {action && <View style={s.emptyAction}>{action}</View>}
    </View>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={useContext(Roomy) ? s.column : s.rowWrap}>{children}</View>;
}

const s = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colour.page },
  page: { paddingHorizontal: 18, paddingTop: 18, gap: 14, paddingBottom: 38 },
  pageHeader: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, paddingTop: 4, paddingBottom: 2 },
  pageHeaderText: { flex: 1, gap: 3 },
  eyebrow: { fontSize: 11, lineHeight: 16, fontWeight: '700', letterSpacing: 1.1, color: colour.action },
  cardEyebrow: { fontSize: 11, lineHeight: 15, fontWeight: '700', letterSpacing: 0.9, color: colour.action },
  amber: { color: colour.attentionText },
  goodInk: { color: colour.goodText },
  errInk: { color: colour.error },
  title: { fontSize: 30, lineHeight: 37, fontWeight: '800', letterSpacing: -0.65, color: colour.text },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, marginTop: 6, marginBottom: -4 },
  sectionTitle: { fontSize: 11.5, lineHeight: 16, fontWeight: '700', letterSpacing: 1.0, color: colour.muted },
  sectionCount: { fontSize: 12, fontWeight: '700', color: colour.soft },
  card: { borderRadius: radius.lg, padding: 16, gap: 10 },
  borderCard: { borderWidth: 1, borderColor: colour.line },
  borderGood: { borderWidth: 1, borderColor: colour.accentBorder },
  borderAttention: { borderWidth: 1, borderColor: colour.attentionBorder },
  borderError: { borderWidth: 1, borderColor: colour.errorBorder },
  cardWithAccent: { paddingLeft: 20, overflow: 'hidden' },
  accentStrip: { position: 'absolute', left: 0, top: 18, bottom: 18, width: 4, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  cardTitle: { fontSize: 17.5, lineHeight: 24, fontWeight: '700', letterSpacing: -0.25, color: colour.text },
  body: { fontSize: 14.5, lineHeight: 21.5, color: colour.soft },
  strong: { fontSize: 15, lineHeight: 21, fontWeight: '700', color: colour.text },
  big: { fontSize: 28, lineHeight: 35, fontWeight: '800', letterSpacing: -0.55, color: colour.text },
  quoteWrap: { borderLeftWidth: 3, borderLeftColor: colour.action, backgroundColor: colour.subtle, borderTopRightRadius: 8, borderBottomRightRadius: 8, paddingVertical: 8, paddingHorizontal: 12 },
  quote: { fontSize: 14.5, lineHeight: 22, color: colour.text },
  small: { fontSize: 12, lineHeight: 17, color: colour.soft },
  statusPill: { flexDirection: 'row', gap: 6, alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4.5, borderRadius: radius.pill },
  dot: { width: 6.5, height: 6.5, borderRadius: 3.25 },
  statusText: { fontSize: 12.5, lineHeight: 17, fontWeight: '700', flexShrink: 1 },
  noticeBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: colour.attention, borderWidth: 1, borderColor: colour.attentionBorder, borderRadius: radius.md, padding: 13 },
  notice: { flex: 1, fontSize: 13.5, lineHeight: 20, fontWeight: '500', color: colour.attentionText },
  button: { minHeight: 48, borderRadius: radius.sm, paddingHorizontal: 18, paddingVertical: 12, backgroundColor: colour.action, justifyContent: 'center', alignItems: 'center' },
  buttonInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buttonText: { fontSize: 15.5, lineHeight: 21, fontWeight: '700', letterSpacing: -0.1, color: colour.actionText },
  quiet: { backgroundColor: colour.card, borderWidth: 1.25, borderColor: colour.line },
  quietText: { color: colour.text, fontWeight: '600' },
  danger: { backgroundColor: colour.error },
  dangerText: { color: '#FFFFFF' },
  pressed: { opacity: 0.86, transform: [{ scale: 0.985 }] },
  disabled: { opacity: 0.45 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  scrollChips: { flexDirection: 'row', gap: 7, paddingVertical: 2, paddingRight: 16 },
  column: { gap: 8 },
  segTrack: { flexDirection: 'row', backgroundColor: colour.track, borderRadius: radius.sm, padding: 4, gap: 4 },
  segItem: { flex: 1, minHeight: 40, borderRadius: radius.xs + 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8, paddingVertical: 6 },
  segItemOn: { backgroundColor: colour.card, ...shadow.card },
  segText: { fontSize: 13.5, fontWeight: '600', color: colour.soft },
  segTextOn: { color: colour.text, fontWeight: '700' },
  chip: { minHeight: 38, borderRadius: radius.pill, borderWidth: 1, borderColor: colour.line, backgroundColor: colour.card, paddingHorizontal: 13, paddingVertical: 7, flexDirection: 'row', gap: 5, alignItems: 'center', justifyContent: 'center' },
  chipOn: { borderColor: colour.forest, backgroundColor: colour.forest },
  chipOff: { backgroundColor: colour.subtle, borderColor: colour.line },
  chipText: { fontSize: 13.5, lineHeight: 19, fontWeight: '600', color: colour.text },
  chipTextOn: { fontWeight: '700', color: colour.actionText },
  mutedText: { color: colour.muted },
  field: { gap: 6 },
  fieldLabel: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: colour.text, paddingHorizontal: 2 },
  inputWrap: { minHeight: 48, borderWidth: 1.25, borderColor: colour.line, borderRadius: radius.sm, backgroundColor: colour.card, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, gap: 8 },
  areaWrap: { alignItems: 'flex-start', paddingVertical: 10 },
  searchWrap: { borderRadius: radius.pill, backgroundColor: colour.card, borderColor: colour.line, paddingHorizontal: 15, ...shadow.card },
  input: { flex: 1, minHeight: 44, fontSize: 15.5, color: colour.text, paddingVertical: 8 },
  searchInput: { minHeight: 42, fontSize: 15 },
  area: { minHeight: 140, textAlignVertical: 'top' },
  clearBtn: { width: 26, height: 26, borderRadius: 13, backgroundColor: colour.track, alignItems: 'center', justifyContent: 'center' },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, minHeight: 58 },
  rowPressed: { backgroundColor: colour.subtle },
  setIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  setRowBody: { flex: 1, gap: 2 },
  setRowTitle: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: colour.text },
  setRowSub: { fontSize: 12.5, lineHeight: 17, color: colour.soft },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colour.line, marginLeft: 60 },
  helperLine: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colour.line },
  helperLineBody: { flex: 1, gap: 2 },
  helperDoes: { fontSize: 13, fontWeight: '700', color: colour.action, maxWidth: '35%', textAlign: 'right' },
  empty: { alignItems: 'center', justifyContent: 'center', paddingVertical: 28, paddingHorizontal: 20, gap: 8 },
  emptyIcon: { width: 56, height: 56, borderRadius: 20, backgroundColor: colour.good, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: colour.text, textAlign: 'center' },
  emptySub: { fontSize: 14, lineHeight: 20, color: colour.soft, textAlign: 'center', maxWidth: 280 },
  emptyAction: { marginTop: 8, alignSelf: 'stretch' },
});

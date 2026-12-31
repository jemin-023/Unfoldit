/** Clean one-time permission & automation prompt + Settings control for automatic best-date reminders. */
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import native from '../../modules/vault/src';
import { autoPrefs, type DeadlineApp } from '../automation';
import { BellRingIcon, CalendarPlusIcon, CheckIcon, ChevronRight, LockIcon } from '../icons';
import { useApp } from '../session';
import { colour, radius, shadow } from '../theme';
import { Divider } from '../ui';

/** Shown once after adding/opening a paper until the user chooses Allow or Not now. */
export function AutomationPrompt({ onChanged }: { onChanged?: () => void }) {
  const { language } = useApp();
  const hi = language === 'hi';
  const [hidden, setHidden] = useState(() => autoPrefs.asked());
  const [busy, setBusy] = useState(false);

  if (hidden) return null;

  const enable = async (app: DeadlineApp) => {
    setBusy(true);
    try {
      const state = await native.askNotice();
      autoPrefs.setReminders(state === 'allowed');
      autoPrefs.setDeadlineApp(app);
      setHidden(true);
      onChanged?.();
    } finally {
      setBusy(false);
    }
  };

  const skip = () => {
    autoPrefs.setReminders(false);
    autoPrefs.setDeadlineApp('ask');
    setHidden(true);
    onChanged?.();
  };

  return (
    <View style={s.card}>
      <View style={s.head}>
        <View style={s.iconTile}>
          <BellRingIcon size={18} color={colour.teal} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.eyebrow}>{hi ? 'ऑटोमेशन' : 'SMART AUTOMATION'}</Text>
          <Text style={s.title}>{hi ? 'सही तारीख अपने आप जोड़ें?' : 'Auto-add the best deadline?'}</Text>
        </View>
      </View>
      <Text style={s.sub}>
        {hi
          ? 'अनुमति मिलने पर UnfoldIt सबसे सही आखिरी तारीख के लिए अपने आप रिमाइंडर सेट करेगा। कैलेंडर और ईमेल हमेशा आपके एक टैप से खुलते हैं।'
          : 'When allowed, UnfoldIt automatically sets a local reminder for the best deadline. Calendar, Gmail, and WhatsApp always open with your approval.'}
      </Text>
      <View style={s.btnRow}>
        <Pressable
          testID="auto-allow-reminders" accessibilityRole="button" disabled={busy}
          onPress={() => { void enable('reminders'); }}
          style={({ pressed }) => [s.primaryBtn, pressed && s.dim]}
        >
          <BellRingIcon size={15} color="#FFFFFF" />
          <Text style={s.primaryText}>{hi ? 'रिमाइंडर चालू करें' : 'Allow Reminders'}</Text>
        </Pressable>
        <Pressable
          testID="auto-skip" accessibilityRole="button" disabled={busy}
          onPress={skip}
          style={({ pressed }) => [s.quietBtn, pressed && s.dim]}
        >
          <Text style={s.quietText}>{hi ? 'अभी नहीं' : 'Not now'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

/** Compact grouped Settings card so users can toggle automation anytime. */
export function AutomationSettings() {
  const { language } = useApp();
  const hi = language === 'hi';
  const [on, setOn] = useState(() => autoPrefs.remindersOn());
  const [app, setApp] = useState<DeadlineApp>(() => autoPrefs.deadlineApp());
  const [notice, setNotice] = useState(() => native.noticeState());

  const toggle = async () => {
    if (!on) {
      const state = await native.askNotice();
      setNotice(state);
      const allowed = state === 'allowed';
      autoPrefs.setReminders(allowed);
      setOn(allowed);
    } else {
      autoPrefs.setReminders(false);
      setOn(false);
    }
  };

  const pickApp = (next: DeadlineApp) => {
    autoPrefs.setDeadlineApp(next);
    setApp(next);
  };

  return (
    <View style={s.groupCard}>
      <Pressable accessibilityRole="button" onPress={() => { void toggle(); }} style={({ pressed }) => [s.row, pressed && s.rowPressed]}>
        <View style={[s.rowIcon, { backgroundColor: on ? colour.good : colour.slateBg }]}>
          <BellRingIcon size={17} color={on ? colour.teal : colour.muted} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={s.rowTitle}>{hi ? 'ऑटो रिमाइंडर' : 'Auto-add best deadline'}</Text>
          <Text style={s.rowSub}>
            {on && notice === 'allowed'
              ? (hi ? 'चालू · तारीख मिलते ही रिमाइंडर बनेगा' : 'On · Adds local reminders automatically')
              : (hi ? 'बंद · हर बार आपसे पूछा जाएगा' : 'Off · Ask me before adding')}
          </Text>
        </View>
        <View style={[s.togglePill, on && notice === 'allowed' && s.toggleOn]}>
          {on && notice === 'allowed'
            ? <CheckIcon size={13} color="#FFFFFF" />
            : <ChevronRight size={14} color={colour.muted} />}
        </View>
      </Pressable>
      <Divider />
      <View style={s.appPickWrap}>
        <Text style={s.pickLabel}>{hi ? 'तारीख जोड़ने का पसंदीदा ऐप' : 'Preferred deadline app'}</Text>
        <View style={s.chipRow}>
          {([
            ['reminders', hi ? 'रिमाइंडर' : 'Reminders', <BellRingIcon size={13} color={app === 'reminders' ? '#FFFFFF' : colour.teal} />],
            ['calendar', hi ? 'कैलेंडर' : 'Calendar', <CalendarPlusIcon size={13} color={app === 'calendar' ? '#FFFFFF' : '#1A73E8'} />],
            ['ask', hi ? 'हर बार पूछें' : 'Ask me', <LockIcon size={13} color={app === 'ask' ? '#FFFFFF' : colour.soft} />],
          ] as const).map(([key, label, icon]) => (
            <Pressable
              key={key} accessibilityRole="radio" accessibilityState={{ checked: app === key }}
              onPress={() => pickApp(key)}
              style={[s.chip, app === key && s.chipOn]}
            >
              {icon}
              <Text style={[s.chipText, app === key && s.chipTextOn]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: { backgroundColor: colour.good, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.accentBorder, padding: 16, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  iconTile: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  eyebrow: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.9, color: colour.goodText },
  title: { fontSize: 16, fontWeight: '800', color: colour.text },
  sub: { fontSize: 13.5, lineHeight: 19.5, color: colour.soft },
  btnRow: { flexDirection: 'row', gap: 8 },
  primaryBtn: { flex: 1, minHeight: 44, borderRadius: 12, backgroundColor: colour.teal, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 12 },
  primaryText: { fontSize: 13.5, fontWeight: '800', color: '#FFFFFF' },
  quietBtn: { minHeight: 44, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: colour.accentBorder, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  quietText: { fontSize: 13.5, fontWeight: '700', color: colour.soft },
  dim: { opacity: 0.8 },

  groupCard: { backgroundColor: colour.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colour.line, overflow: 'hidden', ...shadow.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 14 },
  rowPressed: { backgroundColor: colour.subtle },
  rowIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 15, fontWeight: '700', color: colour.text },
  rowSub: { fontSize: 12.5, color: colour.soft },
  togglePill: { width: 30, height: 30, borderRadius: 15, backgroundColor: colour.track, alignItems: 'center', justifyContent: 'center' },
  toggleOn: { backgroundColor: colour.teal },
  appPickWrap: { paddingHorizontal: 14, paddingVertical: 12, gap: 9 },
  pickLabel: { fontSize: 12.5, fontWeight: '700', color: colour.soft },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, borderWidth: 1, borderColor: colour.line, backgroundColor: colour.subtle, paddingHorizontal: 12, paddingVertical: 7 },
  chipOn: { backgroundColor: colour.forest, borderColor: colour.forest },
  chipText: { fontSize: 12.5, fontWeight: '700', color: colour.text },
  chipTextOn: { color: '#FFFFFF' },
});

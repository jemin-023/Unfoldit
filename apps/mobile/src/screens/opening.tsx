import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../session';
import { colour } from '../theme';

/** The paper of the logo, folded shut and then opened. `open` goes from 0 to 1. */
function Paper({ open }: { open: Animated.Value }) {
  const turn = open.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }), shift = open.interpolate({ inputRange: [0, 1], outputRange: [-PAGE / 2, 0] });
  return (
    <View style={s.tile} importantForAccessibility="no-hide-descendants">
      <Animated.View style={[s.pages, { transform: [{ translateX: shift }] }]}>
        <Animated.Image source={require('../../assets/page-left.png')} style={s.page} fadeDuration={0} />
        <Animated.Image source={require('../../assets/page-right.png')} style={[s.page, { transformOrigin: 'left center', transform: [{ perspective: 600 }, { rotateY: turn }] }]} fadeDuration={0} />
      </Animated.View>
    </View>
  );
}

/** Shown at the start of the app. It opens the paper once, waits for the encrypted store if that takes longer, and then fades away. */
export function Opening({ ready, done }: { ready: boolean; done: () => void }) {
  const { t } = useApp(), open = useRef(new Animated.Value(0)).current, words = useRef(new Animated.Value(0)).current, away = useRef(new Animated.Value(1)).current;
  const [opened, setOpened] = useState(false), [slow, setSlow] = useState(false), end = useRef(done);
  end.current = done;
  useEffect(() => {
    let gone = false;
    const late = setTimeout(() => setSlow(true), 2_500);
    // Somebody who switched animations off gets the finished picture at once.
    AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((still) => {
      if (gone) return;
      if (still) { open.setValue(1); words.setValue(1); setOpened(true); return; }
      Animated.stagger(260, [
        Animated.timing(open, { toValue: 1, duration: 620, easing: Easing.out(Easing.back(1.3)), useNativeDriver: true }),
        Animated.timing(words, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start(() => { if (!gone) setOpened(true); });
    });
    return () => { gone = true; clearTimeout(late); };
  }, [open, words]);
  useEffect(() => {
    if (!ready || !opened) return;
    const fade = Animated.timing(away, { toValue: 0, duration: 220, delay: 160, useNativeDriver: true });
    fade.start(({ finished }) => { if (finished) end.current(); });
    return () => fade.stop();
  }, [ready, opened, away]);
  return (
    <Animated.View testID="opening" style={[s.cover, { opacity: away }]}>
      <Paper open={open} />
      <Animated.View style={[s.words, { opacity: words, transform: [{ translateY: words.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }]}>
        <Text accessibilityRole="header" style={s.name}>UnfoldIt</Text>
        <Text style={s.soft}>{t(slow && !ready ? 'common.working' : 'simple.motto')}</Text>
      </Animated.View>
    </Animated.View>
  );
}

const PAGE = 42;
const s = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, backgroundColor: colour.page, alignItems: 'center', justifyContent: 'center' },
  tile: { width: 132, height: 132, borderRadius: 34, backgroundColor: colour.action, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  pages: { flexDirection: 'row' }, page: { width: PAGE, height: (PAGE * 70) / 30 },
  // Outside the flow, so that the logo stays in the middle, where Android has just shown it.
  words: { position: 'absolute', top: '50%', marginTop: 92, left: 24, right: 24, alignItems: 'center', gap: 4 },
  name: { fontFamily: 'serif', fontSize: 34, lineHeight: 48, fontWeight: '700', color: colour.action },
  soft: { fontSize: 16, lineHeight: 25, color: colour.soft, textAlign: 'center' },
});

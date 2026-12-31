/** Lightweight 60fps native-driver animations for smooth screen, tab, and card transitions. */
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';

/** Smooth slide + fade transition whenever a screen, route, or tab changes. */
export function ScreenMotion({
  children,
  direction = 'up',
  style,
}: {
  children: ReactNode;
  direction?: 'up' | 'right' | 'fade';
  style?: StyleProp<ViewStyle>;
}) {
  const progress = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    progress.setValue(0);
    const anim = Animated.timing(progress, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [progress]);

  const opacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const tx = direction === 'right' ? progress.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) : 0;
  const ty = direction === 'up' ? progress.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) : 0;

  return (
    <Animated.View style={[{ flex: 1 }, style, { opacity, transform: [{ translateX: tx }, { translateY: ty }] }]}>
      {children}
    </Animated.View>
  );
}

/** Staggered soft fade + gentle lift for cards and bento tiles. */
export function FadeLift({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode;
  delay?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const anim = Animated.timing(v, {
      toValue: 1,
      duration: 320,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [v, delay]);

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

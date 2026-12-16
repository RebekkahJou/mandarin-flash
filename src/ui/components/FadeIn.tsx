import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { useIsReduceMotionEnabled } from '../hooks/useIsReduceMotionEnabled';
import { spacing } from '../theme';

const FADE_DURATION_MS = 150;

/**
 * Fades its content in once, when it first shows (e.g. a card's answer on reveal), so the change
 * is noticed. Shows at once with reduce motion on.
 */
export function FadeIn({ children }: { children: ReactNode }) {
  const isReduceMotionEnabled = useIsReduceMotionEnabled();
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (isReduceMotionEnabled) {
      opacity.setValue(1);
      return;
    }
    Animated.timing(opacity, {
      toValue: 1,
      duration: FADE_DURATION_MS,
      useNativeDriver: true,
    }).start();
  }, [isReduceMotionEnabled, opacity]);
  const style = [styles.container, { opacity }];
  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.small,
  },
});

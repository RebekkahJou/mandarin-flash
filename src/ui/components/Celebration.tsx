import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { useIsReduceMotionEnabled } from '../hooks/useIsReduceMotionEnabled';
import { colors, fontSizes, spacing } from '../theme';

const BURST_DURATION_MS = 1200;
const BURST_PIECE_COUNT = 10;
const BURST_DISTANCE = 110;
const FULL_TURN_RADIANS = 2 * Math.PI;
/** Pieces fade in fast, stay, then fade out as they reach the end of their flight. */
const BURST_OPACITY_STEPS = { inputRange: [0, 0.15, 0.7, 1], outputRange: [0, 1, 1, 0] };
const SIDE_STAR_SCALE_STEPS = { inputRange: [0, 0.4, 0.6, 1], outputRange: [0, 1.3, 1, 1] };
const BURST_SYMBOLS = ['★', '●'] as const;
/** Orange and cerulean as decoration only: no text sits on them, and nothing depends on them. */
const BURST_COLORS = [colors.accent, colors.primary] as const;

interface BurstPiece {
  key: number;
  x: number;
  y: number;
  symbol: string;
  color: string;
}

const BURST_PIECES: readonly BurstPiece[] = Array.from(
  { length: BURST_PIECE_COUNT },
  (_, index) => {
    const angle = (index / BURST_PIECE_COUNT) * FULL_TURN_RADIANS;
    return {
      key: index,
      x: Math.cos(angle) * BURST_DISTANCE,
      y: Math.sin(angle) * BURST_DISTANCE,
      symbol: BURST_SYMBOLS[index % BURST_SYMBOLS.length],
      color: BURST_COLORS[index % BURST_COLORS.length],
    };
  },
);

interface CelebrationProps {
  /** What's being celebrated, e.g. the winner's badge or "Set complete". */
  children: ReactNode;
  /** Bigger stars, e.g. beside a winner's extra-large badge. */
  isLarge?: boolean;
}

/**
 * Stars on either side of its content, and a short burst of stars and dots from behind it, played
 * once. Drawn with text symbols, so it needs no images or libraries. With reduce motion on, only
 * the still stars show.
 */
export function Celebration({ children, isLarge = false }: CelebrationProps) {
  const isReduceMotionEnabled = useIsReduceMotionEnabled();
  const [progress] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (isReduceMotionEnabled) {
      progress.setValue(1);
      return;
    }
    Animated.timing(progress, {
      toValue: 1,
      duration: BURST_DURATION_MS,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [isReduceMotionEnabled, progress]);

  const burst = isReduceMotionEnabled ? null : <Burst progress={progress} />;
  const starScale = progress.interpolate(SIDE_STAR_SCALE_STEPS);
  const starStyle = [
    styles.sideStar,
    isLarge && styles.largeSideStar,
    { transform: [{ scale: starScale }] },
  ];
  return (
    <View style={styles.row}>
      {burst}
      <Animated.Text style={starStyle} accessibilityElementsHidden importantForAccessibility="no">
        ★
      </Animated.Text>
      <View style={styles.content}>{children}</View>
      <Animated.Text style={starStyle} accessibilityElementsHidden importantForAccessibility="no">
        ★
      </Animated.Text>
    </View>
  );
}

function Burst({ progress }: { progress: Animated.Value }) {
  const opacity = progress.interpolate(BURST_OPACITY_STEPS);
  return (
    <View
      style={styles.burst}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {BURST_PIECES.map((piece) => {
        const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, piece.x] });
        const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, piece.y] });
        const pieceStyle = [
          styles.piece,
          { color: piece.color, opacity, transform: [{ translateX }, { translateY }] },
        ];
        return (
          <Animated.Text key={piece.key} style={pieceStyle}>
            {piece.symbol}
          </Animated.Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.medium,
  },
  content: {
    flexShrink: 1,
    alignItems: 'center',
  },
  sideStar: {
    fontSize: fontSizes.heading,
    color: colors.accent,
  },
  largeSideStar: {
    fontSize: fontSizes.flashcardPhrase,
  },
  burst: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  piece: {
    position: 'absolute',
    fontSize: fontSizes.body,
  },
});

import type { ReactNode } from 'react';
import { createContext, useContext, useState } from 'react';
import type { GestureResponderHandlers, PanResponderGestureState } from 'react-native';
import { Animated, StyleSheet, Text, View } from 'react-native';

import type { SwipeAnswer } from '../../domain/practiceSwipe';
import { swipeAnswerFor } from '../../domain/practiceSwipe';
import { useIsReduceMotionEnabled } from '../hooks/useIsReduceMotionEnabled';
import { usePanGesture } from '../hooks/usePanGesture';
import { colors, fontSizes, radii, spacing } from '../theme';

const PREVIEW_BORDER_WIDTH = 2;

/** What a swipe will answer, shown on the card while it's dragged that way. */
export interface SwipePreview {
  /** e.g. "→ Gotten ✓"; the words carry the meaning, the border color is only extra. */
  label: string;
  color: string;
  /** Shown instead when the answer can't be used on this card, e.g. "Can't mark Learned". */
  disabledLabel?: string;
}

/** Movement (in dp) before a touch counts as a swipe, so taps still reach the card. */
const SWIPE_START_DISTANCE = 10;

interface SwipeableCardProps {
  children: ReactNode;
  onSwipe: (answer: SwipeAnswer) => void;
  /** Swipes that can't be used on this card (e.g. Learned for a Retention word) spring back. */
  disabledAnswers?: readonly SwipeAnswer[];
  /** Labels for the answers a swipe can give; an answer without one shows nothing. */
  previews?: Partial<Record<SwipeAnswer, SwipePreview>>;
}

/**
 * Touch handlers for a drag handle inside the card (its folded corner). The handle takes the
 * touch at once, so the card can be swiped from it even while the card's content scrolls.
 */
const SwipeHandleContext = createContext<GestureResponderHandlers | null>(null);

/** The enclosing SwipeableCard's handle handlers; null outside one (e.g. a game card). */
export function useSwipeHandle(): GestureResponderHandlers | null {
  return useContext(SwipeHandleContext);
}

function isSwipeMovement(gesture: PanResponderGestureState): boolean {
  return Math.abs(gesture.dx) > SWIPE_START_DISTANCE || Math.abs(gesture.dy) > SWIPE_START_DISTANCE;
}

/**
 * Follows the finger; a long enough swipe answers the card, anything shorter springs back (or
 * jumps back when the phone asks for reduced motion).
 */
export function SwipeableCard({
  children,
  onSwipe,
  disabledAnswers = [],
  previews = {},
}: SwipeableCardProps) {
  const [position] = useState(() => new Animated.ValueXY());
  // Updated only when it changes, so following the finger doesn't re-render the card.
  const [draggedAnswer, setDraggedAnswer] = useState<SwipeAnswer | null>(null);
  const isReduceMotionEnabled = useIsReduceMotionEnabled();

  const springBack = () => {
    if (isReduceMotionEnabled) {
      position.setValue({ x: 0, y: 0 });
      return;
    }
    Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
  };

  const endSwipe = (gesture: PanResponderGestureState, isCancelled: boolean) => {
    setDraggedAnswer(null);
    const answer = isCancelled ? null : swipeAnswerFor(gesture.dx, gesture.dy);
    if (!answer || disabledAnswers.includes(answer)) {
      springBack();
      return;
    }
    // The next card replaces this one, so it starts centred rather than flying back in.
    position.setValue({ x: 0, y: 0 });
    onSwipe(answer);
  };

  const followFinger = (gesture: PanResponderGestureState) => {
    position.setValue({ x: gesture.dx, y: gesture.dy });
    setDraggedAnswer(swipeAnswerFor(gesture.dx, gesture.dy));
  };
  const panHandlers = usePanGesture({
    shouldClaimMove: isSwipeMovement,
    onMove: followFinger,
    onEnd: endSwipe,
  });
  const handleHandlers = usePanGesture({
    claimsTouchStart: true,
    shouldClaimMove: () => true,
    onMove: followFinger,
    onEnd: endSwipe,
  });

  const cardStyle = [styles.card, { transform: position.getTranslateTransform() }];
  const previewLabel = swipePreviewLabel(draggedAnswer, previews, disabledAnswers);
  return (
    <Animated.View style={cardStyle} {...panHandlers}>
      <SwipeHandleContext.Provider value={handleHandlers}>{children}</SwipeHandleContext.Provider>
      {previewLabel}
    </Animated.View>
  );
}

/**
 * The label over the card for the answer the drag would give. Screen readers answer with the
 * buttons, so it's hidden from them.
 */
function swipePreviewLabel(
  answer: SwipeAnswer | null,
  previews: Partial<Record<SwipeAnswer, SwipePreview>>,
  disabledAnswers: readonly SwipeAnswer[],
) {
  const preview = answer ? previews[answer] : undefined;
  if (!answer || !preview) return null;
  const isDisabled = disabledAnswers.includes(answer);
  if (isDisabled && !preview.disabledLabel) return null;
  const label = isDisabled ? preview.disabledLabel : preview.label;
  const borderColor = isDisabled ? colors.disabled : preview.color;
  const badgeStyle = [styles.previewBadge, { borderColor }];
  return (
    <View
      style={styles.previewArea}
      pointerEvents="none"
      importantForAccessibility="no-hide-descendants"
    >
      <View style={badgeStyle}>
        <Text style={styles.previewLabel}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
  previewArea: {
    position: 'absolute',
    top: spacing.medium,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  // White with dark text, never text on a colored fill.
  previewBadge: {
    backgroundColor: colors.surface,
    borderWidth: PREVIEW_BORDER_WIDTH,
    borderRadius: radii.medium,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
  },
  previewLabel: {
    fontSize: fontSizes.title,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});

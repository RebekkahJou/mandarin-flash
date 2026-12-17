import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import type { GestureResponderHandlers, PanResponderGestureState } from 'react-native';
import { Animated, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import type { SwipeAnswer } from '../../domain/practiceSwipe';
import { swipeAnswerFor, swipeExitOffset } from '../../domain/practiceSwipe';
import { useIsReduceMotionEnabled } from '../hooks/useIsReduceMotionEnabled';
import { usePanGesture } from '../hooks/usePanGesture';
import { colors, fontSizes, radii, spacing } from '../theme';
import { PaperCard } from './PaperCard';

const PREVIEW_BORDER_WIDTH = 2;
/** How long an answered card takes to fly off the screen. Short, so answering stays quick. */
const EXIT_DURATION_MS = 180;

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
  /** Changes with each new card, so a swipe still flying off never answers the card after it. */
  cardKey: unknown;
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
 * Follows the finger; a long enough swipe sends the card off the screen, showing a blank card
 * underneath until the next one appears, and then answers it. Anything shorter springs back.
 * With reduced motion the card jumps instead.
 */
export function SwipeableCard({
  children,
  cardKey,
  onSwipe,
  disabledAnswers = [],
  previews = {},
}: SwipeableCardProps) {
  const [position] = useState(() => new Animated.ValueXY());
  // Made once: new animated styles each render (e.g. every timer tick) would stop a running move.
  const [movedStyles] = useState(() => ({
    card: { transform: position.getTranslateTransform() },
    blankCard: { opacity: blankCardOpacity(position) },
  }));
  // Updated only when it changes, so following the finger doesn't re-render the card.
  const [draggedAnswer, setDraggedAnswer] = useState<SwipeAnswer | null>(null);
  const isReduceMotionEnabled = useIsReduceMotionEnabled();
  const screen = useWindowDimensions();
  const cardKeyRef = useRef(cardKey);
  const isLeavingRef = useRef(false);
  // Counts swipes answered, so the card comes back into place once the next one has rendered,
  // even when the same word comes straight back.
  const [swipedCount, setSwipedCount] = useState(0);
  useEffect(() => {
    cardKeyRef.current = cardKey;
    isLeavingRef.current = false;
    position.setValue({ x: 0, y: 0 });
  }, [cardKey, swipedCount, position]);

  const springBack = () => {
    if (isReduceMotionEnabled) {
      position.setValue({ x: 0, y: 0 });
      return;
    }
    Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
  };

  const answerSwipe = (answer: SwipeAnswer) => {
    setSwipedCount((count) => count + 1);
    onSwipe(answer);
  };

  const leave = (answer: SwipeAnswer) => {
    if (isReduceMotionEnabled) {
      answerSwipe(answer);
      return;
    }
    isLeavingRef.current = true;
    const answeredCardKey = cardKeyRef.current;
    const exitOffset = swipeExitOffset(answer, { x: screen.width, y: screen.height });
    Animated.timing(position, {
      toValue: exitOffset,
      duration: EXIT_DURATION_MS,
      useNativeDriver: true,
    }).start(() => {
      // Runs even if the flight was cut short. A button may have answered this card while it
      // flew; then the next card stays put.
      if (cardKeyRef.current === answeredCardKey) answerSwipe(answer);
    });
  };

  const endSwipe = (gesture: PanResponderGestureState, isCancelled: boolean) => {
    if (isLeavingRef.current) return;
    setDraggedAnswer(null);
    const answer = isCancelled ? null : swipeAnswerFor(gesture.dx, gesture.dy);
    if (!answer || disabledAnswers.includes(answer)) {
      springBack();
      return;
    }
    leave(answer);
  };

  const followFinger = (gesture: PanResponderGestureState) => {
    if (isLeavingRef.current) return;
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

  const cardStyle = [styles.card, movedStyles.card];
  const blankCardStyle = [styles.blankCard, movedStyles.blankCard];
  const previewLabel = swipePreviewLabel(draggedAnswer, previews, disabledAnswers);
  return (
    <View style={styles.stack}>
      <Animated.View
        style={blankCardStyle}
        pointerEvents="none"
        importantForAccessibility="no-hide-descendants"
      >
        <PaperCard>{null}</PaperCard>
      </Animated.View>
      <Animated.View style={cardStyle} {...panHandlers}>
        <SwipeHandleContext.Provider value={handleHandlers}>{children}</SwipeHandleContext.Provider>
        {previewLabel}
      </Animated.View>
    </View>
  );
}

/**
 * The blank card shows only once the card has moved off it, so it doesn't show through while the
 * card is turned over on reveal.
 */
function blankCardOpacity(position: Animated.ValueXY) {
  const shownWhenMoved = {
    inputRange: [-1, 0, 1],
    outputRange: [1, 0, 1],
    extrapolate: 'clamp',
  } as const;
  const movedAmount = Animated.add(
    position.x.interpolate(shownWhenMoved),
    position.y.interpolate(shownWhenMoved),
  );
  return movedAmount.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' });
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
  stack: {
    flex: 1,
  },
  // The next card waiting underneath, seen while this one is dragged or flies away.
  blankCard: StyleSheet.absoluteFill,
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

import type { ReactNode } from 'react';
import { createContext, useContext, useState } from 'react';
import type { GestureResponderHandlers, PanResponderGestureState } from 'react-native';
import { Animated, StyleSheet } from 'react-native';

import type { SwipeAnswer } from '../../domain/practiceSwipe';
import { swipeAnswerFor } from '../../domain/practiceSwipe';
import { useIsReduceMotionEnabled } from '../hooks/useIsReduceMotionEnabled';
import { usePanGesture } from '../hooks/usePanGesture';

/** Movement (in dp) before a touch counts as a swipe, so taps still reach the card. */
const SWIPE_START_DISTANCE = 10;

interface SwipeableCardProps {
  children: ReactNode;
  onSwipe: (answer: SwipeAnswer) => void;
  /** Swipes that can't be used on this card (e.g. Learned for a Retention word) spring back. */
  disabledAnswers?: readonly SwipeAnswer[];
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
export function SwipeableCard({ children, onSwipe, disabledAnswers = [] }: SwipeableCardProps) {
  const [position] = useState(() => new Animated.ValueXY());
  const isReduceMotionEnabled = useIsReduceMotionEnabled();

  const springBack = () => {
    if (isReduceMotionEnabled) {
      position.setValue({ x: 0, y: 0 });
      return;
    }
    Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: true }).start();
  };

  const endSwipe = (gesture: PanResponderGestureState, isCancelled: boolean) => {
    const answer = isCancelled ? null : swipeAnswerFor(gesture.dx, gesture.dy);
    if (!answer || disabledAnswers.includes(answer)) {
      springBack();
      return;
    }
    // The next card replaces this one, so it starts centred rather than flying back in.
    position.setValue({ x: 0, y: 0 });
    onSwipe(answer);
  };

  const followFinger = (gesture: PanResponderGestureState) =>
    position.setValue({ x: gesture.dx, y: gesture.dy });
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
  return (
    <Animated.View style={cardStyle} {...panHandlers}>
      <SwipeHandleContext.Provider value={handleHandlers}>{children}</SwipeHandleContext.Provider>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },
});

import { useEffect, useState } from 'react';
import { Animated } from 'react-native';

import { useIsReduceMotionEnabled } from './useIsReduceMotionEnabled';

/** Each half of the flip: turning edge-on, then turning back with the answer side up. */
const HALF_FLIP_DURATION_MS = 140;
/** How far away the card seems while it turns; smaller numbers bend it more. */
const FLIP_PERSPECTIVE = 1200;
/** Rotation runs from -1 (edge-on, answer side coming) through 0 (flat) to 1 (edge-on, front going). */
const EDGE_ON_FRONT = 1;
const EDGE_ON_BACK = -1;

/**
 * Turns the card over like a paper flashcard when it's revealed. isFaceRevealed switches only
 * once the card is edge-on, so the answer appears on the far side. Hiding again (a new card) and
 * reduced motion skip the turn.
 */
export function useCardFlip(isRevealed: boolean) {
  const isReduceMotionEnabled = useIsReduceMotionEnabled();
  const [rotation] = useState(() => new Animated.Value(0));
  // Made once: a new style each render (e.g. every timer tick) would stop the running turn.
  const [flipStyle] = useState(() => flipStyleFor(rotation));
  const [isFaceRevealed, setIsFaceRevealed] = useState(isRevealed);
  const isFlipNeeded = isRevealed && !isFaceRevealed && !isReduceMotionEnabled;

  useEffect(() => {
    if (!isFlipNeeded) return;
    let isTurnedEdgeOn = false;
    Animated.timing(rotation, {
      toValue: EDGE_ON_FRONT,
      duration: HALF_FLIP_DURATION_MS,
      useNativeDriver: true,
    }).start(({ finished }) => {
      // Cut short only when the card is hidden again, which already puts it back flat.
      if (!finished) return;
      isTurnedEdgeOn = true;
      setIsFaceRevealed(true);
      rotation.setValue(EDGE_ON_BACK);
      Animated.timing(rotation, {
        toValue: 0,
        duration: HALF_FLIP_DURATION_MS,
        useNativeDriver: true,
      }).start();
    });
    // Stopping stops anything running on the value, so the second half is left to finish.
    return () => {
      if (!isTurnedEdgeOn) rotation.stopAnimation();
    };
  }, [isFlipNeeded, rotation]);

  const isShownAtOnce = !isRevealed || isReduceMotionEnabled;
  if (isShownAtOnce && isFaceRevealed !== isRevealed) {
    // Adjusting state while rendering (React's documented pattern) avoids a frame of the old face.
    setIsFaceRevealed(isRevealed);
    rotation.setValue(0);
  }

  return { isFaceRevealed, flipStyle };
}

function flipStyleFor(rotation: Animated.Value) {
  const rotateY = rotation.interpolate({
    inputRange: [EDGE_ON_BACK, 0, EDGE_ON_FRONT],
    outputRange: ['-90deg', '0deg', '90deg'],
  });
  return { transform: [{ perspective: FLIP_PERSPECTIVE }, { rotateY }] };
}

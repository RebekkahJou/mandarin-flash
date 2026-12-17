import { StyleSheet, View } from 'react-native';

import { MINIMUM_TOUCH_SIZE, colors } from '../theme';
import { useSwipeHandle } from './SwipeableCard';

/** How far the folded corner reaches along each edge of the card. */
export const CARD_FOLD_SIZE = 32;
const FOLD_SIZE = CARD_FOLD_SIZE;
/** A little larger than the fold, and kept clear of the card's Previous card and Skip buttons. */
const TOUCH_SIZE = MINIMUM_TOUCH_SIZE;
/** Covers the card's own border line where the corner is folded away. */
const BORDER_OVERLAP = 1;

/** Which bottom corner of the card is folded. */
export enum CardCorner {
  Left = 'left',
  Right = 'right',
}

/**
 * One of the card's bottom corners, folded up like a paper index card. Inside a SwipeableCard it
 * is a drag handle: the card can be swiped from it even when the card's content scrolls. There is
 * one on each side, so a swipe toward either side has room to travel.
 */
export function CardCornerTab({ corner }: { corner: CardCorner }) {
  const handleHandlers = useSwipeHandle();
  const touchHandlers = handleHandlers ?? {};
  const accessibilityHint = handleHandlers ? 'Drag to answer the card' : undefined;
  const isLeft = corner === CardCorner.Left;
  const touchAreaStyle = isLeft ? styles.leftTouchArea : styles.rightTouchArea;
  const foldStyle = isLeft ? styles.leftFold : styles.rightFold;
  return (
    <View style={touchAreaStyle} accessibilityHint={accessibilityHint} {...touchHandlers}>
      {/* Two border triangles: the folded flap (top half) and the gap it leaves (outer half). */}
      <View style={foldStyle} />
    </View>
  );
}

const styles = StyleSheet.create({
  rightTouchArea: {
    position: 'absolute',
    right: -BORDER_OVERLAP,
    bottom: -BORDER_OVERLAP,
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  leftTouchArea: {
    position: 'absolute',
    left: -BORDER_OVERLAP,
    bottom: -BORDER_OVERLAP,
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
  },
  rightFold: {
    width: 0,
    height: 0,
    borderTopWidth: FOLD_SIZE,
    borderRightWidth: FOLD_SIZE,
    borderTopColor: colors.cardFold,
    borderRightColor: colors.background,
  },
  leftFold: {
    width: 0,
    height: 0,
    borderTopWidth: FOLD_SIZE,
    borderLeftWidth: FOLD_SIZE,
    borderTopColor: colors.cardFold,
    borderLeftColor: colors.background,
  },
});

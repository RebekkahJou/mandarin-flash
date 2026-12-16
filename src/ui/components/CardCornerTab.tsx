import { StyleSheet, View } from 'react-native';

import { MINIMUM_TOUCH_SIZE, colors } from '../theme';
import { useSwipeHandle } from './SwipeableCard';

/** How far the folded corner reaches along each edge of the card. */
export const CARD_FOLD_SIZE = 32;
const FOLD_SIZE = CARD_FOLD_SIZE;
/** A little larger than the fold, and kept clear of the card's Skip button. */
const TOUCH_SIZE = MINIMUM_TOUCH_SIZE;
/** Covers the card's own border line where the corner is folded away. */
const BORDER_OVERLAP = 1;

/**
 * The card's bottom-right corner, folded up like a paper index card. Inside a SwipeableCard it
 * is a drag handle: the card can be swiped from it even when the card's content scrolls.
 */
export function CardCornerTab() {
  const handleHandlers = useSwipeHandle();
  const touchHandlers = handleHandlers ?? {};
  const accessibilityHint = handleHandlers ? 'Drag to answer the card' : undefined;
  return (
    <View style={styles.touchArea} accessibilityHint={accessibilityHint} {...touchHandlers}>
      {/* Two border triangles: the folded flap (top left) and the gap it leaves (bottom right). */}
      <View style={styles.fold} />
    </View>
  );
}

const styles = StyleSheet.create({
  touchArea: {
    position: 'absolute',
    right: -BORDER_OVERLAP,
    bottom: -BORDER_OVERLAP,
    width: TOUCH_SIZE,
    height: TOUCH_SIZE,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  fold: {
    width: 0,
    height: 0,
    borderTopWidth: FOLD_SIZE,
    borderRightWidth: FOLD_SIZE,
    borderTopColor: colors.cardFold,
    borderRightColor: colors.background,
  },
});

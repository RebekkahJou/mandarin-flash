import { StyleSheet, View } from 'react-native';

import { colors, radii } from '../theme';
import { CARD_FOLD_SIZE } from './CardCornerTab';

/** How far below the card its shadow shows. */
const SHADOW_OFFSET = 3;

/**
 * A soft shadow just below the flashcard, with the same folded-away corners, so the shadow ends
 * along each fold's diagonal instead of drawing a square corner past it. Android's own elevation
 * shadow always follows the card's rectangle, which is why this is drawn by hand.
 */
export function CardShadow() {
  return (
    <View style={styles.shadow} pointerEvents="none">
      <View style={styles.leftCornerCut} />
      <View style={styles.rightCornerCut} />
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: {
    position: 'absolute',
    top: SHADOW_OFFSET,
    left: 0,
    right: 0,
    bottom: -SHADOW_OFFSET,
    borderRadius: radii.large,
    backgroundColor: colors.cardShadow,
  },
  // The outer half of each corner square takes the screen's color; the inner half stays shadow,
  // so the shadow's corners are cut on the same diagonals as the card's folds.
  leftCornerCut: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: 0,
    height: 0,
    borderTopWidth: CARD_FOLD_SIZE,
    borderLeftWidth: CARD_FOLD_SIZE,
    borderTopColor: 'transparent',
    borderLeftColor: colors.background,
  },
  rightCornerCut: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 0,
    height: 0,
    borderTopWidth: CARD_FOLD_SIZE,
    borderRightWidth: CARD_FOLD_SIZE,
    borderTopColor: 'transparent',
    borderRightColor: colors.background,
  },
});

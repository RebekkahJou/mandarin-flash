import { StyleSheet, View } from 'react-native';

import { colors, radii } from '../theme';
import { CARD_FOLD_SIZE } from './CardCornerTab';

/** How far below the card its shadow shows. */
const SHADOW_OFFSET = 3;

/**
 * A soft shadow just below the flashcard, with the same folded-away corner, so the shadow ends
 * along the fold's diagonal instead of drawing a square corner past it. Android's own elevation
 * shadow always follows the card's rectangle, which is why this is drawn by hand.
 */
export function CardShadow() {
  return (
    <View style={styles.shadow} pointerEvents="none">
      <View style={styles.cornerCut} />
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
  // The bottom-right half of the corner square takes the screen's color; the top-left half stays
  // shadow, so the shadow's corner is cut on the same diagonal as the card's fold.
  cornerCut: {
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

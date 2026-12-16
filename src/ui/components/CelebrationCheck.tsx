import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes } from '../theme';

const CIRCLE_SIZE = 72;
const CIRCLE_BORDER_WIDTH = 3;

/** A big tick in a cerulean-outlined circle, at the middle of the end-of-set celebration. */
export function CelebrationCheck() {
  return (
    <View style={styles.circle} accessibilityElementsHidden importantForAccessibility="no">
      <Text style={styles.tick}>✓</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    borderWidth: CIRCLE_BORDER_WIDTH,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tick: {
    fontSize: fontSizes.heading,
    fontWeight: '700',
    color: colors.primary,
  },
});

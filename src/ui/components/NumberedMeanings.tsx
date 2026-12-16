import { StyleSheet, Text, View } from 'react-native';

import { ENGLISH_FONT_FAMILY, colors, fontSizes, spacing } from '../theme';

/** A word's meanings in the order cards show them, numbered, since the order matters. */
export function NumberedMeanings({ meanings }: { meanings: readonly string[] }) {
  return (
    <View style={styles.list}>
      {meanings.map((meaning, index) => {
        const number = `${index + 1}.`;
        return (
          <View key={`${index}-${meaning}`} style={styles.row}>
            <Text style={styles.number}>{number}</Text>
            <Text style={styles.meaning}>{meaning}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing.extraSmall,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.small,
  },
  number: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  meaning: {
    flex: 1,
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textPrimary,
  },
});

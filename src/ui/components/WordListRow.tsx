import { Pressable, StyleSheet, Text, View } from 'react-native';

import { formatWordCount } from '../../services/wordCount';

import { colors, fontSizes, radii, ripples, spacing, textStyles } from '../theme';

interface WordListRowProps {
  name: string;
  wordCount: number;
  isSelected?: boolean;
  /** Teal styling for a row that isn't an ordinary list, such as All words. */
  isFeatured?: boolean;
  onPress: () => void;
}

/**
 * One word list with its size; used for choosing a list to practice (the chosen one is filled
 * cerulean) and for browsing lists.
 */
export function WordListRow({
  name,
  wordCount,
  isSelected = false,
  isFeatured = false,
  onPress,
}: WordListRowProps) {
  const accessibilityState = { selected: isSelected };
  const isFilled = isFeatured || isSelected;
  const ripple = isFilled ? ripples.onFilled : ripples.onSurface;
  const rowStyle = [styles.row, isFeatured && styles.featuredRow, isSelected && styles.selectedRow];
  const wordCountLabel = formatWordCount(wordCount);
  const nameStyle = [styles.name, isFilled && styles.filledText];
  const countStyle = [styles.count, isFilled && styles.filledText];
  return (
    <Pressable
      onPress={onPress}
      android_ripple={ripple}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      style={rowStyle}
    >
      <Text style={nameStyle}>{name}</Text>
      <View style={styles.countBadge}>
        <Text style={countStyle}>{wordCountLabel}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // Wraps, so at large font sizes the count moves under the name instead of being cut off.
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    rowGap: spacing.extraSmall,
    columnGap: spacing.small,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.medium,
    padding: spacing.medium,
    overflow: 'hidden',
  },
  featuredRow: {
    borderColor: colors.feature,
    backgroundColor: colors.feature,
  },
  // Filled like the selected item in the side menu, so it isn't shown by color alone.
  selectedRow: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  // White reads on both the teal feature fill and the cerulean selected fill.
  filledText: {
    color: colors.onPrimary,
  },
  name: {
    flexShrink: 1,
    fontSize: fontSizes.body,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  // Space only on the right, so a count wrapped under the name lines up with it.
  countBadge: {
    paddingRight: spacing.small,
  },
  count: textStyles.note,
});

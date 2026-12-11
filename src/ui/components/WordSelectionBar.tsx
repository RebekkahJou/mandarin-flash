import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { ENGLISH_FONT_FAMILY, colors, fontSizes, spacing } from '../theme';
import { CompactButton } from './CompactButton';

interface WordSelectionBarProps {
  /** E.g. "3 words selected". */
  countText: string;
  onCancel: () => void;
  /** The buttons for what to do with the selected words, shown once any are selected. */
  actions: ReactNode;
}

/** Sits above a word list while words are being selected. */
export function WordSelectionBar({ countText, onCancel, actions }: WordSelectionBarProps) {
  return (
    <View style={styles.bar}>
      <View style={styles.header}>
        <Text style={styles.count}>{countText}</Text>
        <CompactButton label="Cancel" onPress={onCancel} isOutlined />
      </View>
      <View style={styles.actions}>{actions}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    gap: spacing.small,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  count: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
});

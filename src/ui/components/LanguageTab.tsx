import type { PressableStateCallbackType } from 'react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { colors, fontSizes, radii, spacing } from '../theme';

const SELECTED_BORDER_WIDTH = 3;

interface LanguageTabProps {
  label: string;
  /** The tab's own strong edge color and pale fill (one of languageTabColors). */
  tabColors: { edge: string; fill: string };
  isSelected: boolean;
  onPress: () => void;
}

/** A language tab on the welcome screen. The selected one has a thicker edge and bold label. */
export function LanguageTab({ label, tabColors, isSelected, onPress }: LanguageTabProps) {
  const borderWidth = isSelected ? SELECTED_BORDER_WIDTH : 1;
  const tabStyle = ({ pressed }: PressableStateCallbackType) => [
    styles.tab,
    { backgroundColor: tabColors.fill, borderColor: tabColors.edge, borderWidth },
    pressed && styles.pressed,
  ];
  const labelStyle = [styles.label, isSelected && styles.selectedLabel];
  return (
    <Pressable
      onPress={onPress}
      style={tabStyle}
      accessibilityRole="tab"
      accessibilityState={{ selected: isSelected }}
    >
      <Text style={labelStyle} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: {
    flexGrow: 1,
    flexBasis: '30%',
    minHeight: 48,
    borderRadius: radii.medium,
    paddingHorizontal: spacing.small,
    paddingVertical: spacing.small,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    fontSize: fontSizes.body,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  selectedLabel: {
    fontWeight: '700',
  },
});

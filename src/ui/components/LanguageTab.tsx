import type { PressableStateCallbackType } from 'react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { MINIMUM_TOUCH_SIZE, colors, fontSizes, spacing } from '../theme';

const SELECTED_UNDERLINE_WIDTH = 4;
/** Unselected tabs keep a thin line in their color, so each language keeps its color. */
const UNSELECTED_UNDERLINE_WIDTH = 1;
const MAXIMUM_LABEL_LINES = 2;
/** With three long names side by side, labels shrink a little rather than being cut off. */
const MINIMUM_LABEL_FONT_SCALE = 0.75;

interface LanguageTabProps {
  label: string;
  /** The tab's own strong edge color and pale fill (one of languageTabColors). */
  tabColors: { edge: string; fill: string };
  isSelected: boolean;
  /** Long names wrap onto two lines within this width, so several tabs show at once. */
  width: number;
  onPress: () => void;
}

/**
 * An underlined language tab on the welcome screen. The selected one is bold in its own color
 * with a thick underline; the others are faded. The bold label is large text, so the tab colors
 * need only 3:1 against the background.
 */
export function LanguageTab({ label, tabColors, isSelected, width, onPress }: LanguageTabProps) {
  const underlineWidth = isSelected ? SELECTED_UNDERLINE_WIDTH : UNSELECTED_UNDERLINE_WIDTH;
  const tabStyle = ({ pressed }: PressableStateCallbackType) => [
    styles.tab,
    { borderBottomColor: tabColors.edge, borderBottomWidth: underlineWidth, width },
    pressed && styles.pressed,
  ];
  const labelStyle = isSelected
    ? [styles.label, styles.selectedLabel, { color: tabColors.edge }]
    : styles.label;
  return (
    <Pressable
      onPress={onPress}
      style={tabStyle}
      accessibilityRole="tab"
      accessibilityState={{ selected: isSelected }}
    >
      <Text
        style={labelStyle}
        numberOfLines={MAXIMUM_LABEL_LINES}
        adjustsFontSizeToFit
        minimumFontScale={MINIMUM_LABEL_FONT_SCALE}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: {
    minHeight: MINIMUM_TOUCH_SIZE,
    paddingHorizontal: spacing.small,
    justifyContent: 'flex-end',
  },
  pressed: {
    opacity: 0.7,
  },
  label: {
    fontSize: fontSizes.title,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  selectedLabel: {
    fontWeight: '700',
  },
});

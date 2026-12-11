import type { PressableStateCallbackType } from 'react-native';
import { Pressable, StyleSheet, Text } from 'react-native';

import { MINIMUM_TOUCH_SIZE, colors, fontSizes, radii, spacing } from '../theme';

interface CompactButtonProps {
  label: string;
  onPress: () => void;
  /** Read aloud instead of the label, for symbol-only buttons such as "+". */
  accessibilityLabel?: string;
  isOutlined?: boolean;
  /** Set on a button that opens and closes a menu: whether the menu is open. */
  isExpanded?: boolean;
  /** Greyed out and not pressable, e.g. Previous card on a set's first card. */
  isDisabled?: boolean;
  /** Smaller label and padding (the tap target stays full size), for rows of several buttons. */
  isSmall?: boolean;
  /** Invisible and not pressable but still taking its space, so the buttons beside it stay put. */
  isHidden?: boolean;
}

/** A button sized to its label, for headings and toolbars where PrimaryButton would stretch. */
export function CompactButton({
  label,
  onPress,
  accessibilityLabel = label,
  isOutlined = false,
  isExpanded,
  isDisabled = false,
  isSmall = false,
  isHidden = false,
}: CompactButtonProps) {
  const accessibilityState = { expanded: isExpanded, disabled: isDisabled || isHidden };
  const accessibilityVisibility = isHidden ? 'no-hide-descendants' : 'auto';
  const buttonStyle = ({ pressed }: PressableStateCallbackType) => [
    styles.button,
    isOutlined && styles.outlinedButton,
    isDisabled && styles.disabledButton,
    isSmall && styles.smallButton,
    pressed && styles.pressed,
    isHidden && styles.hidden,
  ];
  const labelStyle = [
    styles.label,
    isOutlined && styles.outlinedLabel,
    isDisabled && styles.disabledLabel,
    isSmall && styles.smallLabel,
  ];
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled || isHidden}
      importantForAccessibility={accessibilityVisibility}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={accessibilityState}
      style={buttonStyle}
    >
      <Text style={labelStyle}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minWidth: MINIMUM_TOUCH_SIZE,
    minHeight: MINIMUM_TOUCH_SIZE,
    paddingHorizontal: spacing.medium,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.primary,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlinedButton: {
    backgroundColor: colors.surface,
  },
  pressed: {
    opacity: 0.7,
  },
  hidden: {
    opacity: 0,
  },
  label: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.onPrimary,
  },
  outlinedLabel: {
    color: colors.primary,
  },
  disabledButton: {
    borderColor: colors.disabled,
    backgroundColor: colors.surface,
  },
  smallButton: {
    paddingHorizontal: spacing.small,
  },
  smallLabel: {
    fontSize: fontSizes.small,
  },
  disabledLabel: {
    color: colors.textSecondary,
  },
});

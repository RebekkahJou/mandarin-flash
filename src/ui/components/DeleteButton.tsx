import type { PressableStateCallbackType } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MINIMUM_TOUCH_SIZE, colors, fontSizes, radii, spacing } from '../theme';

/** The drawn trash can's parts, in dp. */
const LID_WIDTH = 14;
const LID_HEIGHT = 2;
const HANDLE_WIDTH = 6;
const HANDLE_HEIGHT = 2;
const CAN_WIDTH = 11;
const CAN_HEIGHT = 12;
const LINE_WIDTH = 1.5;
const PRESSED_OPACITY = 0.6;

interface DeleteButtonProps {
  label: string;
  onPress: () => void;
}

/** A small trash can drawn from shapes, so no icon font is needed. */
function TrashIcon() {
  return (
    <View style={styles.icon} accessibilityElementsHidden importantForAccessibility="no">
      <View style={styles.handle} />
      <View style={styles.lid} />
      <View style={styles.can} />
    </View>
  );
}

/**
 * A destructive action, set apart from the screen's main buttons by its square shape and trash
 * icon, so it isn't pressed by mistake.
 */
export function DeleteButton({ label, onPress }: DeleteButtonProps) {
  const buttonStyle = ({ pressed }: PressableStateCallbackType) =>
    pressed ? [styles.button, styles.pressed] : styles.button;
  return (
    <Pressable
      style={buttonStyle}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <TrashIcon />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.small,
    minHeight: MINIMUM_TOUCH_SIZE,
    borderRadius: radii.small,
    borderWidth: LINE_WIDTH,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.medium,
  },
  pressed: {
    opacity: PRESSED_OPACITY,
  },
  label: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.primary,
  },
  icon: {
    alignItems: 'center',
  },
  handle: {
    width: HANDLE_WIDTH,
    height: HANDLE_HEIGHT,
    borderTopLeftRadius: HANDLE_HEIGHT,
    borderTopRightRadius: HANDLE_HEIGHT,
    backgroundColor: colors.primary,
  },
  lid: {
    width: LID_WIDTH,
    height: LID_HEIGHT,
    backgroundColor: colors.primary,
  },
  can: {
    width: CAN_WIDTH,
    height: CAN_HEIGHT,
    marginTop: LINE_WIDTH,
    borderWidth: LINE_WIDTH,
    borderTopWidth: 0,
    borderColor: colors.primary,
    borderBottomLeftRadius: radii.small,
    borderBottomRightRadius: radii.small,
  },
});

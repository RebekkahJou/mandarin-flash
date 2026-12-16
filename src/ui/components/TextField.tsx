import { useState } from 'react';
import type {
  LayoutChangeEvent,
  TextInputContentSizeChangeEvent,
  TextInputProps,
} from 'react-native';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fontSizes, radii, spacing, textStyles } from '../theme';

/** How big the typed text is: ordinary text, pasted Chinese, or a word's characters. */
export enum TextFieldSize {
  Body = 'body',
  Large = 'large',
  Characters = 'characters',
}

const FONT_SIZES: Readonly<Record<TextFieldSize, number>> = {
  [TextFieldSize.Body]: fontSizes.body,
  [TextFieldSize.Large]: fontSizes.title,
  [TextFieldSize.Characters]: fontSizes.heading,
};

interface TextFieldProps extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  /** Shown above the field and read by screen readers, so it's known even after typing starts. */
  label: string;
  /** Hides the label on screen (screen readers still read it), where the screen already says it. */
  isLabelHidden?: boolean;
  size?: TextFieldSize;
  /** Extra layout for the field, e.g. a minimum height for a multi-line box. */
  fieldStyle?: TextInputProps['style'];
}

/** A little slack, so rounding doesn't show the hint when the text just fits. */
const OVERFLOW_TOLERANCE = 2;

/**
 * Whether a multi-line field holds more text than it shows. Android draws no lasting scrollbar
 * in a text field, so the field says so in words.
 */
function useTextOverflow() {
  const [boxHeight, setBoxHeight] = useState(0);
  const [contentHeight, setContentHeight] = useState(0);
  return {
    hasMoreText: boxHeight > 0 && contentHeight > boxHeight + OVERFLOW_TOLERANCE,
    onLayout: (event: LayoutChangeEvent) => setBoxHeight(event.nativeEvent.layout.height),
    onContentSizeChange: (event: TextInputContentSizeChangeEvent) =>
      setContentHeight(event.nativeEvent.contentSize.height),
  };
}

/** A labelled text field, with the same outline, corners and padding everywhere. */
export function TextField({
  label,
  isLabelHidden = false,
  size = TextFieldSize.Body,
  fieldStyle,
  ...inputProps
}: TextFieldProps) {
  const labelText = isLabelHidden ? null : (
    <Text style={styles.label} importantForAccessibility="no">
      {label}
    </Text>
  );
  const overflow = useTextOverflow();
  const inputStyle = [styles.input, { fontSize: FONT_SIZES[size] }, fieldStyle];
  const overflowHint =
    inputProps.multiline && overflow.hasMoreText ? (
      <Text style={styles.overflowHint}>More text below ▾ Scroll inside the box to see it.</Text>
    ) : null;
  return (
    <View style={styles.container}>
      {labelText}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textSecondary}
        style={inputStyle}
        onLayout={overflow.onLayout}
        onContentSizeChange={overflow.onContentSizeChange}
        {...inputProps}
      />
      {overflowHint}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.extraSmall,
  },
  label: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  overflowHint: textStyles.note,
  input: {
    color: colors.textPrimary,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.controlBorder,
    borderRadius: radii.small,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
  },
});

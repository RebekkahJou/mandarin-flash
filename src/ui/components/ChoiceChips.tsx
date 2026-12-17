import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MINIMUM_TOUCH_SIZE, colors, fontSizes, radii, ripples, spacing } from '../theme';

export interface Choice<Value> {
  value: Value;
  label: string;
}

interface ChoiceChipsProps<Value> {
  choices: readonly Choice<Value>[];
  selectedValue: Value;
  onSelect: (value: Value) => void;
}

/** A single-select row of chips, used for set sizes and settings. */
export function ChoiceChips<Value extends string | number>({
  choices,
  selectedValue,
  onSelect,
}: ChoiceChipsProps<Value>) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup">
      {choices.map((choice) => {
        const isSelected = choice.value === selectedValue;
        // TalkBack reads "checked" for radio buttons, not "selected".
        const accessibilityState = { checked: isSelected };
        const ripple = isSelected ? ripples.onFilled : ripples.onSurface;
        const chipStyle = [styles.chip, isSelected && styles.selectedChip];
        const labelStyle = [styles.label, isSelected && styles.selectedLabel];
        return (
          <Pressable
            key={choice.value}
            accessibilityRole="radio"
            accessibilityState={accessibilityState}
            onPress={() => onSelect(choice.value)}
            android_ripple={ripple}
            style={chipStyle}
          >
            <Text style={labelStyle}>{choice.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
  chip: {
    minHeight: MINIMUM_TOUCH_SIZE,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    borderRadius: radii.large,
    paddingHorizontal: spacing.medium,
    paddingVertical: spacing.small,
    overflow: 'hidden',
  },
  selectedChip: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  label: {
    fontSize: fontSizes.body,
    color: colors.primary,
  },
  selectedLabel: {
    color: colors.onPrimary,
  },
});

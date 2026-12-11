import type { ColorValue } from 'react-native';
import { StyleSheet, Text } from 'react-native';

/**
 * The tab bar has a fixed height, so its labels grow with the phone's font size only this far;
 * past it they were cut off. Screens themselves have no limit.
 */
const TAB_LABEL_MAX_FONT_SCALE = 1.3;
/** React Navigation's own size for labels under tab icons, kept so the bar looks the same. */
const TAB_LABEL_FONT_SIZE = 10;

interface TabLabelProps {
  label: string;
  color: ColorValue;
}

/** A tab's name under its icon. */
export function TabLabel({ label, color }: TabLabelProps) {
  return (
    <Text
      style={[styles.label, { color }]}
      maxFontSizeMultiplier={TAB_LABEL_MAX_FONT_SCALE}
      numberOfLines={1}
    >
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: TAB_LABEL_FONT_SIZE,
  },
});

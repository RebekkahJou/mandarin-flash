import { StyleSheet, View } from 'react-native';

import { colors, radii } from '../theme';

const BAR_HEIGHT = 4;

interface ProgressBarProps {
  completed: number;
  total: number;
}

/** A thin bar showing how much of a set is done; the text beside it is what screen readers use. */
export function ProgressBar({ completed, total }: ProgressBarProps) {
  const share = total > 0 ? Math.min(completed / total, 1) : 0;
  const fillStyle = [styles.fill, { flex: share }];
  const restStyle = { flex: 1 - share };
  const accessibilityValue = { min: 0, max: total, now: completed };
  return (
    <View
      style={styles.track}
      accessibilityRole="progressbar"
      accessibilityValue={accessibilityValue}
    >
      <View style={fillStyle} />
      <View style={restStyle} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    height: BAR_HEIGHT,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  fill: {
    backgroundColor: colors.primary,
  },
});

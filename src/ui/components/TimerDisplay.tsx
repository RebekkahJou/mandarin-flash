import { StyleSheet, Text } from 'react-native';

import { formatDuration } from '../../services/savedPracticeText';
import { ENGLISH_FONT_FAMILY, colors, fontSizes } from '../theme';

interface TimerDisplayProps {
  elapsedMs: number;
  /** Big and dark, for a race, where the time is the point. */
  isProminent?: boolean;
}

/** The time so far. It isn't a live region, so screen readers don't read every second. */
export function TimerDisplay({ elapsedMs, isProminent = false }: TimerDisplayProps) {
  const duration = formatDuration(elapsedMs);
  const accessibilityLabel = `Time ${duration}`;
  const style = isProminent ? [styles.timer, styles.prominentTimer] : styles.timer;
  return (
    <Text style={style} accessibilityLabel={accessibilityLabel}>
      {duration}
    </Text>
  );
}

const styles = StyleSheet.create({
  timer: {
    fontFamily: ENGLISH_FONT_FAMILY,
    fontSize: fontSizes.body,
    color: colors.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  prominentTimer: {
    fontSize: fontSizes.heading,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
});

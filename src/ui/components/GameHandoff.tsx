import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, spacing } from '../theme';
import { PrimaryButton } from './PrimaryButton';

interface GameHandoffProps {
  /** Where the game is, e.g. "Round 2 of 3". */
  stepLabel: string;
  /** Who plays next, e.g. "Pass the phone to Kid". */
  title: string;
  /** The next player's badge icon, shown big so a child who can't read yet sees it's their turn. */
  icon?: string;
  /** What just happened or what to do, e.g. "Me took 1:23." */
  note: string | null;
  startLabel: string;
  onStart: () => void;
}

const HANDOFF_BADGE_SIZE = 72;

/** Between turns: tells the players whose turn is next and waits for them to start. */
export function GameHandoff({
  stepLabel,
  title,
  icon,
  note,
  startLabel,
  onStart,
}: GameHandoffProps) {
  const noteText = note ? <Text style={styles.note}>{note}</Text> : null;
  const badge = icon ? (
    <Text style={styles.icon} accessibilityElementsHidden importantForAccessibility="no">
      {icon}
    </Text>
  ) : null;
  return (
    <View style={styles.container}>
      <Text style={styles.step}>{stepLabel}</Text>
      {badge}
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {noteText}
      <View style={styles.buttonRow}>
        <PrimaryButton label={startLabel} onPress={onStart} isProminent />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.large,
  },
  step: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  icon: {
    fontSize: HANDOFF_BADGE_SIZE,
    textAlign: 'center',
  },
  title: {
    fontSize: fontSizes.heading,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  note: {
    fontSize: fontSizes.title,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
  },
});

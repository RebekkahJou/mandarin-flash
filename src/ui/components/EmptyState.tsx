import { StyleSheet, Text, View } from 'react-native';

import { spacing, textStyles } from '../theme';
import type { ModalAction } from './InfoModal';
import { PrimaryButton } from './PrimaryButton';

interface EmptyStateProps {
  title: string;
  /** What to do next, in a sentence. */
  hint?: string;
  /** The suggested next step, filled. */
  primaryAction?: ModalAction;
  /** Another way out (e.g. "Back"), outlined. */
  secondaryAction?: ModalAction;
  /** Fills the screen and centers the message; off where it sits inside a list. */
  isCentered?: boolean;
}

/** A screen or list with nothing in it: what's missing and the next step, never a dead end. */
export function EmptyState({
  title,
  hint,
  primaryAction,
  secondaryAction,
  isCentered = true,
}: EmptyStateProps) {
  const hintText = hint ? <Text style={styles.hint}>{hint}</Text> : null;
  const secondaryButton = secondaryAction ? (
    <PrimaryButton label={secondaryAction.label} onPress={secondaryAction.onPress} isOutlined />
  ) : null;
  const primaryButton = primaryAction ? (
    <PrimaryButton label={primaryAction.label} onPress={primaryAction.onPress} />
  ) : null;
  const hasButtons = primaryAction !== undefined || secondaryAction !== undefined;
  const buttons = hasButtons ? (
    <View style={styles.buttonRow}>
      {secondaryButton}
      {primaryButton}
    </View>
  ) : null;
  const containerStyle = isCentered ? [styles.container, styles.centered] : styles.container;
  return (
    <View style={containerStyle}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {hintText}
      {buttons}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.medium,
    paddingVertical: spacing.medium,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    ...textStyles.title,
    textAlign: 'center',
  },
  hint: {
    ...textStyles.hint,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
});

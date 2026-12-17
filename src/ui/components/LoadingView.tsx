import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, textStyles } from '../theme';

interface LoadingViewProps {
  /** What's loading, e.g. "Loading the word…"; just the spinner when left out. */
  message?: string;
}

/**
 * The one loading screen: a spinner centered in the space, in accentStrong (orange is too pale
 * on cream for a thin line).
 */
export function LoadingView({ message }: LoadingViewProps) {
  const messageText = message ? <Text style={styles.message}>{message}</Text> : null;
  return (
    <View style={styles.container} accessible accessibilityLabel={message ?? 'Loading'}>
      <ActivityIndicator color={colors.accentStrong} size="large" />
      {messageText}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.medium,
  },
  message: {
    ...textStyles.hint,
    textAlign: 'center',
  },
});

import { StyleSheet, Text } from 'react-native';

import { textStyles } from '../theme';

/** A popup's title, marked as a heading so screen readers can jump to it. */
export function PopupTitle({ title }: { title: string }) {
  return (
    <Text style={styles.title} accessibilityRole="header">
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: textStyles.title,
});

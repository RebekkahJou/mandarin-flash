import { StyleSheet, Text } from 'react-native';

import { textStyles } from '../theme';

export function SectionTitle({ title }: { title: string }) {
  return (
    <Text style={styles.title} accessibilityRole="header">
      {title}
    </Text>
  );
}

const styles = StyleSheet.create({
  title: textStyles.title,
});

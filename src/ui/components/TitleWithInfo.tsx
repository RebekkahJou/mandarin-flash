import { StyleSheet, View } from 'react-native';

import { spacing } from '../theme';
import { InfoButton } from './InfoButton';
import { SectionTitle } from './SectionTitle';

interface TitleWithInfoProps {
  title: string;
  /** The explanation, shown in a popup when the info button is touched. */
  hint: string;
}

/** A section title with its explanation behind an info button, keeping long hints off screen. */
export function TitleWithInfo({ title, hint }: TitleWithInfoProps) {
  return (
    <View style={styles.titleRow}>
      <View style={styles.title}>
        <SectionTitle title={title} />
      </View>
      <InfoButton topic={title} text={hint} />
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.extraSmall,
  },
  title: {
    flexShrink: 1,
  },
});

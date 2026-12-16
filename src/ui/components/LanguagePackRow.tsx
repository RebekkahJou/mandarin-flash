import { StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes, radii, spacing, textStyles } from '../theme';
import { CompactButton } from './CompactButton';
import { DeleteButton } from './DeleteButton';

interface LanguagePackRowProps {
  title: string;
  details: string;
  /** The row's button, e.g. Remove for an installed pack or Get for a store pack; none if null. */
  action?: LanguagePackRowAction | null;
}

export interface LanguagePackRowAction {
  label: string;
  onPress: () => void;
  /** Drawn as a DeleteButton, for actions that take something away, such as Remove. */
  isDestructive: boolean;
}

function rowActionButton(action: LanguagePackRowAction | null) {
  if (!action) return null;
  if (action.isDestructive) return <DeleteButton label={action.label} onPress={action.onPress} />;
  return <CompactButton label={action.label} onPress={action.onPress} />;
}

/** One language pack in the Language packs list. */
export function LanguagePackRow({ title, details, action = null }: LanguagePackRowProps) {
  const actionButton = rowActionButton(action);
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.details}>{details}</Text>
      </View>
      {actionButton}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.small,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.medium,
    padding: spacing.medium,
  },
  text: {
    flex: 1,
    gap: spacing.extraSmall,
  },
  title: {
    fontSize: fontSizes.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  details: textStyles.note,
});

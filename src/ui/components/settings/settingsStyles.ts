/** Styles shared by the Settings pages. */
import { StyleSheet } from 'react-native';

import { colors, fontSizes } from '../../theme';

export const settingsStyles = StyleSheet.create({
  hint: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
  },
  body: {
    fontSize: fontSizes.body,
    color: colors.textPrimary,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});

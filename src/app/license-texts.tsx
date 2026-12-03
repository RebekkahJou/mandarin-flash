import { StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '../ui/components/ScreenContainer';
import { SectionTitle } from '../ui/components/SectionTitle';
import licenseTexts from '../ui/licenseTexts.json';
import { colors, fontSizes, spacing } from '../ui/theme';

/**
 * The full license texts that the fonts, code and models the app uses ask to be shipped with it.
 * The texts are copied unchanged from each project (see "source" in licenseTexts.json).
 */
export default function LicenseTextsScreen() {
  const sections = licenseTexts.map((license) => (
    <View key={license.name} style={styles.section}>
      <SectionTitle title={license.name} />
      <Text style={styles.licenseText} selectable>
        {license.text}
      </Text>
    </View>
  ));
  return <ScreenContainer isScrollable>{sections}</ScreenContainer>;
}

const styles = StyleSheet.create({
  section: {
    gap: spacing.small,
  },
  licenseText: {
    fontSize: fontSizes.small,
    color: colors.textPrimary,
  },
});

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { LanguageTab } from '../ui/components/LanguageTab';
import { PrimaryButton } from '../ui/components/PrimaryButton';
import { ScreenContainer } from '../ui/components/ScreenContainer';
import { SectionTitle } from '../ui/components/SectionTitle';
import { useWelcome } from '../ui/hooks/useWelcome';
import { radii, spacing } from '../ui/theme';

/** Each profile button takes about half the width, so two fit side by side, centered. */
const PROFILE_BUTTON_WIDTH = '46%';

export default function WelcomeScreen() {
  const welcome = useWelcome();
  const panelStyle = [
    styles.panel,
    { backgroundColor: welcome.selectedColors.fill, borderColor: welcome.selectedColors.edge },
  ];
  return (
    <ScreenContainer isScrollable>
      <SectionTitle title="Who's practicing?" />
      <View style={styles.tabs} accessibilityRole="tablist">
        {welcome.languageTabs.map((tab) => (
          <LanguageTab
            key={tab.languageId}
            label={tab.label}
            tabColors={tab.colors}
            isSelected={tab.isSelected}
            onPress={() => welcome.selectLanguage(tab.languageId)}
          />
        ))}
      </View>
      <View style={panelStyle}>
        {welcome.profileChoices.map(({ profile, label }) => (
          <View key={profile.id} style={styles.profileButton}>
            <PrimaryButton
              label={label}
              accessibilityLabel={profile.name}
              onPress={() => welcome.selectProfile(profile)}
              isProminent
            />
          </View>
        ))}
      </View>
      <View style={styles.buttonRow}>
        <PrimaryButton
          label="Add a new user"
          onPress={() => router.push('/profiles/add')}
          isOutlined
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.small,
  },
  panel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.medium,
    borderWidth: 2,
    borderRadius: radii.large,
    padding: spacing.medium,
  },
  profileButton: {
    flexDirection: 'row',
    width: PROFILE_BUTTON_WIDTH,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});

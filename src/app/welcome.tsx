import { router } from 'expo-router';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import { LanguageTab } from '../ui/components/LanguageTab';
import { PrimaryButton } from '../ui/components/PrimaryButton';
import { ScreenContainer } from '../ui/components/ScreenContainer';
import { SectionTitle } from '../ui/components/SectionTitle';
import { useWelcome } from '../ui/hooks/useWelcome';
import { radii, spacing } from '../ui/theme';

/** Every profile button has the same width, so the list lines up down the middle. */
const PROFILE_BUTTON_WIDTH = '80%';
/** Up to three language tabs share the screen's width; more scroll sideways. */
const MAXIMUM_TABS_ACROSS_SCREEN = 3;
const TAB_GAP = spacing.medium;
const SCREEN_SIDE_PADDING = spacing.medium;

export default function WelcomeScreen() {
  const welcome = useWelcome();
  const { width: windowWidth } = useWindowDimensions();
  const tabRowWidth = windowWidth - 2 * SCREEN_SIDE_PADDING;
  const tabsAcross = Math.min(Math.max(welcome.languageTabs.length, 1), MAXIMUM_TABS_ACROSS_SCREEN);
  const tabWidth = (tabRowWidth - (tabsAcross - 1) * TAB_GAP) / tabsAcross;
  const panelStyle = [styles.panel, { backgroundColor: welcome.selectedColors.fill }];
  return (
    <ScreenContainer isScrollable>
      <SectionTitle title="Who's practicing?" />
      {/* More languages than fit scroll sideways, as Material Design's scrollable tabs do. */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabs}
        accessibilityRole="tablist"
      >
        {welcome.languageTabs.map((tab) => (
          <LanguageTab
            key={tab.languageId}
            label={tab.label}
            tabColors={tab.colors}
            isSelected={tab.isSelected}
            width={tabWidth}
            onPress={() => welcome.selectLanguage(tab.languageId)}
          />
        ))}
      </ScrollView>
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
        <View style={styles.profileButton}>
          <PrimaryButton
            label="Add a new user"
            onPress={() => router.push('/profiles/add')}
            isOutlined
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabs: {
    gap: TAB_GAP,
  },
  panel: {
    alignItems: 'center',
    gap: spacing.medium,
    borderRadius: radii.large,
    padding: spacing.medium,
  },
  profileButton: {
    flexDirection: 'row',
    width: PROFILE_BUTTON_WIDTH,
  },
});

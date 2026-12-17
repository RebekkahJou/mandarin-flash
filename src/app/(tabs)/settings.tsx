import type { ComponentType } from 'react';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { SETTINGS_PAGE_TITLES, SettingsPage, settingsPagesFor } from '../../domain/settingsPages';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { SectionNav } from '../../ui/components/SectionNav';
import { SectionTitle } from '../../ui/components/SectionTitle';
import { AboutSettings } from '../../ui/components/settings/AboutSettings';
import { AccessibilitySettings } from '../../ui/components/settings/AccessibilitySettings';
import { AddOnListsSettings } from '../../ui/components/settings/AddOnListsSettings';
import { AddOnsSettings } from '../../ui/components/settings/AddOnsSettings';
import { CardDisplaySettings } from '../../ui/components/settings/CardDisplaySettings';
import { NewWordsSettings } from '../../ui/components/settings/NewWordsSettings';
import { OtherProfilesSettings } from '../../ui/components/settings/OtherProfilesSettings';
import { PracticeDefaultsSettings } from '../../ui/components/settings/PracticeDefaultsSettings';
import { PrivacySettings } from '../../ui/components/settings/PrivacySettings';
import { ProfileSettings } from '../../ui/components/settings/ProfileSettings';
import { useComponentsListSetting } from '../../ui/hooks/useComponentsListSetting';
import { useOwnerPermissions } from '../../ui/hooks/useOwnerPermissions';
import { useZhuyinStudy } from '../../ui/hooks/useZhuyinStudy';
import { spacing } from '../../ui/theme';

const PAGE_CONTENT: Readonly<Record<SettingsPage, ComponentType>> = {
  [SettingsPage.Profile]: ProfileSettings,
  [SettingsPage.CardDisplay]: CardDisplaySettings,
  [SettingsPage.Accessibility]: AccessibilitySettings,
  [SettingsPage.PracticeDefaults]: PracticeDefaultsSettings,
  [SettingsPage.NewWords]: NewWordsSettings,
  [SettingsPage.AddOnLists]: AddOnListsSettings,
  [SettingsPage.AddOns]: AddOnsSettings,
  [SettingsPage.OtherProfiles]: OtherProfilesSettings,
  [SettingsPage.Privacy]: PrivacySettings,
  [SettingsPage.About]: AboutSettings,
};

export default function SettingsScreen() {
  const { isOwner } = useOwnerPermissions();
  const componentsList = useComponentsListSetting();
  const zhuyinStudy = useZhuyinStudy();
  const hasAddOnLists = componentsList.isOffered || zhuyinStudy.isOffered;
  const pages = settingsPagesFor({ isOwner, hasAddOnLists });
  const [chosenPage, setChosenPage] = useState(SettingsPage.Profile);
  // A page can disappear (e.g. after switching to a profile that isn't the owner).
  const page = pages.includes(chosenPage) ? chosenPage : SettingsPage.Profile;
  const navItems = pages.map((section) => ({ section, title: SETTINGS_PAGE_TITLES[section] }));
  const pageTitle = SETTINGS_PAGE_TITLES[page];
  const PageContent = PAGE_CONTENT[page];
  return (
    <ScreenContainer isScrollable>
      <View style={styles.layout}>
        <SectionNav items={navItems} selectedSection={page} onSelect={setChosenPage} />
        <View style={styles.page}>
          <SectionTitle title={pageTitle} />
          <PageContent />
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  layout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.medium,
  },
  page: {
    flex: 1,
    gap: spacing.medium,
  },
});

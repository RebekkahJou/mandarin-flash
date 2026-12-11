import { Tabs, useIsFocused } from 'expo-router';
import type { StatusBarStyle } from 'expo-status-bar';
import type { ColorValue } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { useSettings } from '../../ui/AppServicesContext';
import { TabIcon } from '../../ui/components/TabIcon';
import { TabLabel } from '../../ui/components/TabLabel';
import { useProfileBadgeHeader } from '../../ui/hooks/useProfileBadgeHeader';
import { colors, fontSizes, spacing } from '../../ui/theme';

const TAB_ICON_CHARACTERS = {
  practice: '練習',
  lists: '詞',
  games: '賽',
  settings: '設定',
} as const;

/** The default icon slot fits one character; the longest icon here has two. */
const LONGEST_TAB_ICON_LENGTH = 2;
const TAB_ICON_WIDTH = fontSizes.tabIcon * LONGEST_TAB_ICON_LENGTH + spacing.small;

const TAB_SCREEN_OPTIONS = {
  tabBarIconStyle: { width: TAB_ICON_WIDTH },
  tabBarLabel: ({ color, children }: { color: ColorValue; children: string }) => (
    <TabLabel label={children} color={color} />
  ),
  tabBarActiveTintColor: colors.accentStrong,
  tabBarInactiveTintColor: colors.textSecondary,
  headerStyle: { backgroundColor: colors.primary },
  headerTintColor: colors.onPrimary,
  headerRightContainerStyle: { paddingRight: spacing.medium },
  sceneStyle: { backgroundColor: colors.background },
};

export default function TabsLayout() {
  // The cerulean header runs under the status bar, so its icons are light while a tab shows.
  // Pushed screens have cream headers; this mounts after the root StatusBar, so it must hand
  // back the dark style when the tabs are covered.
  const isFocused = useIsFocused();
  const statusBarStyle: StatusBarStyle = isFocused ? 'light' : 'dark';
  const profileBadgeHeader = useProfileBadgeHeader();
  const screenOptions = { ...TAB_SCREEN_OPTIONS, ...profileBadgeHeader };
  // A null href hides the tab while the Challenges add-on is off.
  const gamesHref = useSettings().settings.isGamesAddOnEnabled ? undefined : null;
  return (
    <>
      <StatusBar style={statusBarStyle} />
      <Tabs screenOptions={screenOptions}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Practice',
            tabBarIcon: ({ color }) => (
              <TabIcon character={TAB_ICON_CHARACTERS.practice} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="lists"
          options={{
            title: 'Word lists',
            tabBarIcon: ({ color }) => (
              <TabIcon character={TAB_ICON_CHARACTERS.lists} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="games"
          options={{
            title: 'Challenges',
            href: gamesHref,
            tabBarIcon: ({ color }) => (
              <TabIcon character={TAB_ICON_CHARACTERS.games} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="settings"
          options={{
            title: 'Settings',
            tabBarIcon: ({ color }) => (
              <TabIcon character={TAB_ICON_CHARACTERS.settings} color={color} />
            ),
          }}
        />
      </Tabs>
    </>
  );
}

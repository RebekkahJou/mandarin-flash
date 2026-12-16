import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

import { APP_NAME } from '../services/appName';
import { BUNDLED_CHINESE_FONTS } from '../services/fontRotation';
import { useAppCoreLoader } from '../ui/AppServicesContext';
import { LanguagePacksProvider } from '../ui/LanguagePacksContext';
import { LoadingView } from '../ui/components/LoadingView';
import { useProfileBadgeHeader } from '../ui/hooks/useProfileBadgeHeader';
import { useSharedTextAfterProfileChoice } from '../ui/hooks/useSharedTextAfterProfileChoice';
import { useGetStartedAfterProfileCreation } from '../ui/hooks/useGetStartedAfterProfileCreation';
import { ProfileSessionProvider, useProfileSession } from '../ui/ProfileSessionContext';
import { colors, fontSizes, spacing, textStyles } from '../ui/theme';

const STACK_SCREEN_OPTIONS = {
  headerStyle: { backgroundColor: colors.background },
  headerTintColor: colors.textPrimary,
  contentStyle: { backgroundColor: colors.background },
};

/**
 * Two profiles take turns on a game screen, so the header leaves out the active profile's badge;
 * the screen itself says whose turn it is.
 */
const GAME_SCREEN_OPTIONS = {
  speedRace: { title: 'Speed race', headerRight: () => null },
  meaningMatch: { title: 'Meaning match', headerRight: () => null },
};

/**
 * Each group of screens is only reachable in its state: first run (no profiles yet), the welcome
 * screen (someone must pick a profile) or the app itself. When the state changes, Expo Router
 * leaves the screens that became unreachable and drops them from history.
 */
function RootStack() {
  const { showsFirstRun, showsWelcome } = useProfileSession();
  const isInApp = !showsFirstRun && !showsWelcome;
  const appRedirect = showsFirstRun ? '/first-run' : '/welcome';
  const profileBadgeHeader = useProfileBadgeHeader();
  useSharedTextAfterProfileChoice(isInApp);
  useGetStartedAfterProfileCreation(isInApp);
  const screenOptions = { ...STACK_SCREEN_OPTIONS, ...profileBadgeHeader };
  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Protected guard={isInApp} redirectTo={appRedirect}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="practice/session" options={{ title: 'Practice' }} />
        <Stack.Screen name="lists/[listId]" options={{ title: 'Word list' }} />
        <Stack.Screen name="words/index" options={{ title: 'All words' }} />
        <Stack.Screen name="words/[wordId]" options={{ title: 'Word' }} />
        <Stack.Screen name="words/meanings" options={{ title: 'Edit meanings' }} />
        <Stack.Screen name="words/add-words" options={{ title: 'Add words' }} />
        <Stack.Screen name="words/add" options={{ title: 'Enter a word' }} />
        <Stack.Screen name="words/find-in-text" options={{ title: 'Find words in text' }} />
        <Stack.Screen name="profiles/edit" options={{ title: 'Edit profile' }} />
        <Stack.Screen name="profiles/get-started" options={{ title: 'Get started' }} />
        <Stack.Screen
          name="profiles/more-settings"
          options={{ title: 'Settings', presentation: 'modal' }}
        />
        <Stack.Screen name="games/speed-race" options={GAME_SCREEN_OPTIONS.speedRace} />
        <Stack.Screen name="games/meaning-match" options={GAME_SCREEN_OPTIONS.meaningMatch} />
      </Stack.Protected>
      <Stack.Protected guard={showsWelcome} redirectTo="/">
        <Stack.Screen name="welcome" options={{ title: 'Welcome' }} />
      </Stack.Protected>
      <Stack.Protected guard={showsFirstRun} redirectTo="/">
        <Stack.Screen name="first-run" options={{ title: 'Welcome' }} />
      </Stack.Protected>
      <Stack.Screen name="profiles/add" options={{ title: 'Add a new user' }} />
      <Stack.Screen name="about" options={{ title: 'About & licenses' }} />
      <Stack.Screen name="license-texts" options={{ title: 'License texts' }} />
      <Stack.Screen name="open-source-libraries" options={{ title: 'Open-source libraries' }} />
      <Stack.Screen name="packs/index" options={{ title: 'Language packs' }} />
      <Stack.Screen name="packs/install" options={{ title: 'Install language pack' }} />
    </Stack>
  );
}

export default function RootLayout() {
  const [areFontsLoaded] = useFonts(BUNDLED_CHINESE_FONTS);
  const coreState = useAppCoreLoader();

  if (coreState.status === 'failed') {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorTitle} accessibilityRole="header">
          {START_ERROR_TITLE}
        </Text>
        <Text style={styles.errorMessage}>{coreState.errorMessage}</Text>
      </View>
    );
  }
  if (coreState.status === 'loading' || !areFontsLoaded) {
    return (
      <View style={styles.centered}>
        <LoadingView />
      </View>
    );
  }

  return (
    <LanguagePacksProvider core={coreState.core}>
      <ProfileSessionProvider core={coreState.core}>
        <StatusBar style="dark" />
        <RootStack />
      </ProfileSessionProvider>
    </LanguagePacksProvider>
  );
}

const START_ERROR_TITLE = `Couldn’t start ${APP_NAME}`;

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.large,
    gap: spacing.small,
    backgroundColor: colors.background,
  },
  errorTitle: textStyles.title,
  errorMessage: {
    fontSize: fontSizes.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '../../ui/components/PrimaryButton';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { useOwnerPermissions } from '../../ui/hooks/useOwnerPermissions';
import { PackInstallStatus, usePackInstall } from '../../ui/hooks/usePackInstall';
import { colors, fontSizes, spacing } from '../../ui/theme';

/** Opened from outside, so there may be no screen to go back to. */
function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

const NOT_ALLOWED_MESSAGE =
  "Only this phone's owner can add language packs. Ask them to add it, or to let other profiles get language packs in Settings.";

/**
 * Shown when the user opens a downloaded .mfpack file with the app. Profiles the phone's owner
 * hasn't let get language packs see a note instead.
 */
export default function InstallPackScreen() {
  const { uri } = useLocalSearchParams<{ uri?: string }>();
  const { isLoaded, mayGetLanguages } = useOwnerPermissions();
  const isNotAllowed = isLoaded && !mayGetLanguages;
  // Nothing installs until the owner's permission is known.
  const allowedUri = isLoaded && mayGetLanguages ? uri : undefined;
  const install = usePackInstall(allowedUri, isLoaded);
  const status = isNotAllowed ? PackInstallStatus.Failed : install.status;
  const message = isNotAllowed ? NOT_ALLOWED_MESSAGE : install.message;
  const isInstalling = status === PackInstallStatus.Installing;
  const progress = isInstalling ? <ActivityIndicator color={colors.accent} size="large" /> : null;
  const doneButton = isInstalling ? null : (
    <View style={styles.buttonRow}>
      <PrimaryButton label="Done" onPress={leave} />
    </View>
  );

  return (
    <ScreenContainer>
      {progress}
      <Text style={styles.message}>{message}</Text>
      {doneButton}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  message: {
    fontSize: fontSizes.body,
    color: colors.textPrimary,
    marginVertical: spacing.medium,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});

import { router, useLocalSearchParams } from 'expo-router';

import { EmptyState } from '../../ui/components/EmptyState';
import { LoadingView } from '../../ui/components/LoadingView';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { useOwnerPermissions } from '../../ui/hooks/useOwnerPermissions';
import { PackInstallStatus, usePackInstall } from '../../ui/hooks/usePackInstall';

/** Opened from outside, so there may be no screen to go back to. */
function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

function openLanguagePacks() {
  router.replace('/packs');
}

const NOT_ALLOWED_MESSAGE =
  "Only this phone's owner can add language packs. Ask them to add it, or to let other profiles get language packs in Settings.";

/** The ✓ and ! repeat the words, so success and failure don't look alike. */
const INSTALLED_TITLE = '✓ Pack installed';
const FAILED_TITLE = '! Couldn’t install the pack';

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
  if (status === PackInstallStatus.Installing) {
    return (
      <ScreenContainer>
        <LoadingView message={message} />
      </ScreenContainer>
    );
  }
  const isInstalled = status === PackInstallStatus.Installed;
  const title = isInstalled ? INSTALLED_TITLE : FAILED_TITLE;
  // The owner can try another file from Language packs; others can only go back.
  const nextStep =
    isInstalled || isNotAllowed
      ? undefined
      : { label: 'Open "Language packs"', onPress: openLanguagePacks };
  const doneAction = { label: 'Done', onPress: leave };
  const primaryAction = nextStep ?? doneAction;
  const secondaryAction = nextStep ? doneAction : undefined;
  return (
    <ScreenContainer>
      <EmptyState
        title={title}
        hint={message}
        primaryAction={primaryAction}
        secondaryAction={secondaryAction}
      />
    </ScreenContainer>
  );
}

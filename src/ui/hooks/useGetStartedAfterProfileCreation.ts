import { router, usePathname } from 'expo-router';
import { useEffect } from 'react';

import { GET_STARTED_PATHNAME, getStartedRequest } from '../../services/getStartedRequest';
import { useProfileSession } from '../ProfileSessionContext';

const PROFILE_CHOICE_PATHNAMES = new Set(['/welcome', '/first-run']);

/**
 * Opens Get started once a newly made profile is open in the app. Like shared text, it waits for
 * the redirect away from the welcome or first-run screen, or the screen would be dropped.
 */
export function useGetStartedAfterProfileCreation(isInApp: boolean) {
  const pathname = usePathname();
  const { activeProfile } = useProfileSession();
  const activeProfileId = activeProfile?.id ?? null;

  useEffect(() => {
    const hasLeftProfileChoice = isInApp && !PROFILE_CHOICE_PATHNAMES.has(pathname);
    if (hasLeftProfileChoice && getStartedRequest.take(activeProfileId)) {
      router.push(GET_STARTED_PATHNAME);
    }
  }, [isInApp, pathname, activeProfileId]);
}

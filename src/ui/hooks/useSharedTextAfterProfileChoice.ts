import { router, usePathname } from 'expo-router';
import { useEffect } from 'react';

import { FIND_IN_TEXT_PATHNAME, sharedTextInbox } from '../../services/sharedText';

const PROFILE_CHOICE_PATHNAMES = new Set(['/welcome', '/first-run']);

/**
 * Text shared while the welcome or first-run screen shows can't open Find words in text yet, so
 * it waits in the inbox; this opens the screen once someone is in the app. Choosing a profile
 * remounts the root stack, which then still shows the welcome screen until its redirect into the
 * app; a screen opened before that redirect would be dropped, so this waits for it.
 */
export function useSharedTextAfterProfileChoice(isInApp: boolean) {
  const pathname = usePathname();

  useEffect(() => {
    const hasLeftProfileChoice = isInApp && !PROFILE_CHOICE_PATHNAMES.has(pathname);
    const isShowingFindInText = pathname === FIND_IN_TEXT_PATHNAME;
    if (hasLeftProfileChoice && !isShowingFindInText && sharedTextInbox.hasPending()) {
      router.push(FIND_IN_TEXT_PATHNAME);
    }
  }, [isInApp, pathname]);
}

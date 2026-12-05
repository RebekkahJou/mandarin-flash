/**
 * A newly made profile waiting for its Get started screen. The profile opens first, so the request
 * waits here, in memory only, until the app shows that profile.
 */

/** The Get started screen's route. */
export const GET_STARTED_PATHNAME = '/profiles/get-started';

let pendingProfileId: number | null = null;

export const getStartedRequest = {
  request(profileId: number): void {
    pendingProfileId = profileId;
  },
  /** True once for the requested profile; the request is used up. */
  take(activeProfileId: number | null): boolean {
    if (pendingProfileId === null || pendingProfileId !== activeProfileId) return false;
    pendingProfileId = null;
    return true;
  },
};

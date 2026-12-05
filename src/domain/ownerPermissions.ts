/**
 * The phone's owner is the first profile made on it; its copies in other languages (same name)
 * are the owner too. Getting language packs and turning on Read text in photos are the owner's,
 * unless the owner lets other profiles do them as well.
 */
import type { Profile } from './profileGroups';
import { isOriginalProfile } from './profileGroups';

/** What the owner lets other profiles do; stored with the owner's settings. */
export interface OwnerPermissions {
  othersMayUsePhotoText: boolean;
  othersMayGetLanguages: boolean;
}

export const NO_OWNER_PERMISSIONS: OwnerPermissions = {
  othersMayUsePhotoText: false,
  othersMayGetLanguages: false,
};

export function ownerProfileOf(profiles: readonly Profile[]): Profile | null {
  return profiles.find((profile) => isOriginalProfile(profile, profiles)) ?? null;
}

export function isOwnerProfile(profile: Profile, profiles: readonly Profile[]): boolean {
  const owner = ownerProfileOf(profiles);
  return owner !== null && owner.name.toLowerCase() === profile.name.toLowerCase();
}

export function mayUsePhotoText(isOwner: boolean, permissions: OwnerPermissions): boolean {
  return isOwner || permissions.othersMayUsePhotoText;
}

export function mayGetLanguages(isOwner: boolean, permissions: OwnerPermissions): boolean {
  return isOwner || permissions.othersMayGetLanguages;
}

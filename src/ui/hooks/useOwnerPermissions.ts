import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import type { OwnerPermissions } from '../../domain/ownerPermissions';
import {
  NO_OWNER_PERMISSIONS,
  isOwnerProfile,
  mayGetLanguages,
  mayUsePhotoText,
  ownerProfileOf,
} from '../../domain/ownerPermissions';
import { useAppServices, useSettings } from '../AppServicesContext';
import { useProfileSession } from '../ProfileSessionContext';

/**
 * Whether the active profile is the phone's owner, and what the owner lets it do. The owner's
 * own switches are its settings; other profiles read them from the owner's settings.
 */
export function useOwnerPermissions() {
  const { settingsRepository } = useAppServices();
  const { settings, updateSetting } = useSettings();
  const { profiles, activeProfile } = useProfileSession();
  const ownerId = ownerProfileOf(profiles)?.id ?? null;
  const isOwner = activeProfile !== null && isOwnerProfile(activeProfile, profiles);
  const [ownerPermissions, setOwnerPermissions] = useState<OwnerPermissions | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (isOwner || ownerId === null) return;
      void settingsRepository.loadSettings(ownerId).then(setOwnerPermissions);
    }, [isOwner, ownerId, settingsRepository]),
  );

  const permissions = isOwner ? settings : (ownerPermissions ?? NO_OWNER_PERMISSIONS);
  return {
    isOwner,
    /** False until another profile has read the owner's settings. */
    isLoaded: isOwner || ownerPermissions !== null,
    mayUsePhotoText: mayUsePhotoText(isOwner, permissions),
    mayGetLanguages: mayGetLanguages(isOwner, permissions),
    othersMayUsePhotoText: settings.othersMayUsePhotoText,
    othersMayGetLanguages: settings.othersMayGetLanguages,
    toggleOthersMayUsePhotoText: () =>
      updateSetting('othersMayUsePhotoText', !settings.othersMayUsePhotoText),
    toggleOthersMayGetLanguages: () =>
      updateSetting('othersMayGetLanguages', !settings.othersMayGetLanguages),
  };
}

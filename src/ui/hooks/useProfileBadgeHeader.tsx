import { router } from 'expo-router';
import type { ColorValue } from 'react-native';

import { activeProfileBadge } from '../../domain/profileGroups';
import { ProfileBadgeMenu } from '../components/ProfileBadgeMenu';
import { useProfileSession } from '../ProfileSessionContext';
import { colors } from '../theme';
import { useProfileSwitcher } from './useProfileSwitcher';

interface HeaderRightProps {
  tintColor?: ColorValue;
}

/**
 * Header options that show the active profile's name, when there are several profiles; tapping it
 * offers to switch profiles or edit this one. Hidden
 * while the welcome screen asks who is practicing, since the last profile is still active then.
 */
export function useProfileBadgeHeader() {
  const { profiles, activeProfile, showsWelcome, chooseAnotherProfile } = useProfileSession();
  const badge = activeProfileBadge(profiles, activeProfile);
  const { profileSummary } = useProfileSwitcher();
  if (!badge || showsWelcome) return {};
  const headerRight = ({ tintColor }: HeaderRightProps) => {
    const badgeColor = tintColor ?? colors.textPrimary;
    return (
      <ProfileBadgeMenu
        name={badge.name}
        icon={badge.icon}
        color={badgeColor}
        profileSummary={profileSummary}
        onSwitchProfile={chooseAnotherProfile}
        onEditProfile={() => router.push('/profiles/edit')}
      />
    );
  };
  return { headerRight };
}

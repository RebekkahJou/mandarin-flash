import { useState } from 'react';
import type { ColorValue } from 'react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { MINIMUM_TOUCH_SIZE } from '../theme';
import { InfoModal } from './InfoModal';
import { PopupTitle } from './PopupTitle';
import { PrimaryButton } from './PrimaryButton';
import { ProfileBadge } from './ProfileBadge';

interface ProfileBadgeMenuProps {
  name: string;
  /** An emoji shown before the name; undefined for none. */
  icon?: string;
  /** The header's text color, so the badge reads on both the cerulean and cream headers. */
  color: ColorValue;
  /** Who is practicing and in which language, e.g. "Mei · Mandarin (Taiwan)". */
  profileSummary: string;
  onSwitchProfile: () => void;
  onEditProfile: () => void;
}

/** The profile badge in a screen header; tapping it opens a menu for switching profiles. */
export function ProfileBadgeMenu({
  name,
  icon,
  color,
  profileSummary,
  onSwitchProfile,
  onEditProfile,
}: ProfileBadgeMenuProps) {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const closeMenu = () => setIsMenuVisible(false);
  const switchProfile = () => {
    closeMenu();
    onSwitchProfile();
  };
  const editProfile = () => {
    closeMenu();
    onEditProfile();
  };
  return (
    <>
      <Pressable
        style={styles.touchArea}
        onPress={() => setIsMenuVisible(true)}
        accessibilityRole="button"
        accessibilityHint="Opens a menu to switch or edit profiles"
      >
        <ProfileBadge name={name} icon={icon} color={color} />
      </Pressable>
      <InfoModal isVisible={isMenuVisible} onClose={closeMenu} closeLabel="Cancel">
        <PopupTitle title={profileSummary} />
        <View style={styles.buttonRow}>
          <PrimaryButton label="Switch profile" onPress={switchProfile} />
        </View>
        <View style={styles.buttonRow}>
          <PrimaryButton label="Edit profile" onPress={editProfile} isOutlined />
        </View>
      </InfoModal>
    </>
  );
}

const styles = StyleSheet.create({
  // The badge is short, so the touch area around it is grown to the full size.
  touchArea: {
    minHeight: MINIMUM_TOUCH_SIZE,
    justifyContent: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
  },
});

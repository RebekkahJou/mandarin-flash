import { useState } from 'react';
import type { ColorValue } from 'react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSizes } from '../theme';
import { InfoModal } from './InfoModal';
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
}

/** The profile badge in a screen header; tapping it opens a menu for switching profiles. */
export function ProfileBadgeMenu({
  name,
  icon,
  color,
  profileSummary,
  onSwitchProfile,
}: ProfileBadgeMenuProps) {
  const [isMenuVisible, setIsMenuVisible] = useState(false);
  const closeMenu = () => setIsMenuVisible(false);
  const switchProfile = () => {
    closeMenu();
    onSwitchProfile();
  };
  return (
    <>
      <Pressable
        onPress={() => setIsMenuVisible(true)}
        accessibilityRole="button"
        accessibilityHint="Opens a menu to switch profiles"
      >
        <ProfileBadge name={name} icon={icon} color={color} />
      </Pressable>
      <InfoModal isVisible={isMenuVisible} onClose={closeMenu} closeLabel="Cancel">
        <Text style={styles.summary}>{profileSummary}</Text>
        <View style={styles.buttonRow}>
          <PrimaryButton label="Switch profile" onPress={switchProfile} />
        </View>
      </InfoModal>
    </>
  );
}

const styles = StyleSheet.create({
  summary: {
    fontSize: fontSizes.title,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  buttonRow: {
    flexDirection: 'row',
  },
});
